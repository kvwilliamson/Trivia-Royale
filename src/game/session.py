"""Async game session state machine with background prefetching & spoiler protection."""

from __future__ import annotations

import asyncio
import copy
import logging
import math
import random
from dataclasses import dataclass, field
from typing import Any, Literal, Optional, Sequence

from src.ai.fallback_bank import load_fallback_questions
from src.ai.generator import QuestionGenerator
from src.ai.history import QuestionHistory, SessionQuestionGuard, fingerprint_text
from src.ai.prompts import ALL_QUESTION_FORMATS, FormatMode, resolve_allowed_formats
from src.ai.schemas import TriviaQuestion

logger = logging.getLogger("trivia_royale.session")

GamePhase = Literal[
    "idle",
    "playing",
    "final_wagers",
    "final_question",
    "final_answer",
    "winner",
]

THREE_CLUE_LADDER: dict[str, tuple[int, int, int]] = {
    "Easy": (10, 7, 3),
    "Medium": (15, 10, 5),
    "Hard": (20, 14, 7),
}

BLITZ_POINTS_PER_HIT: dict[str, int] = {
    "Easy": 3,
    "Medium": 4,
    "Hard": 5,
}


@dataclass
class TeamState:
    name: str
    members: list[str] = field(default_factory=list)
    score: int = 0
    streak: int = 0
    best_streak: int = 0
    correct_count: int = 0
    attempted_count: int = 0
    wager: int = 0

    def to_dict(self) -> dict[str, Any]:
        accuracy = (
            round((self.correct_count / self.attempted_count) * 100)
            if self.attempted_count > 0
            else 0
        )
        return {
            "name": self.name,
            "members": list(self.members),
            "score": self.score,
            "streak": self.streak,
            "best_streak": self.best_streak,
            "correct_count": self.correct_count,
            "attempted_count": self.attempted_count,
            "accuracy": accuracy,
            "wager": self.wager,
        }


class GameSession:
    """Manages active Trivia Royale match state, prefetching, scoring, and final round."""

    def __init__(
        self,
        generator: QuestionGenerator,
        history: QuestionHistory,
    ) -> None:
        self.generator = generator
        self.history = history

        self.phase: GamePhase = "idle"
        self.num_rounds: int = 0
        self.teams: list[TeamState] = []
        self.categories: list[str] = []
        self.difficulties: list[str] = []
        self.format_mode: FormatMode = "mixed"
        self.allowed_formats: list[str] = list(ALL_QUESTION_FORMATS)
        self.timer_seconds: int = 30
        self.use_default_bank: bool = False
        self.use_search_grounding: bool = True

        self.current_round: int = 1
        self.current_team_idx: int = 0
        self.question_cursor: int = 0
        self.revealed: bool = False
        self.clues_revealed: int = 1
        self.blitz_index: int = 0
        self.blitz_prompt_revealed: bool = False
        self.blitz_results: list[str] = []
        self.closest_guesses: dict[int, float] = {}
        self.closest_evaluation: Optional[dict[str, Any]] = None

        self.regular_questions: list[TriviaQuestion] = []
        self.final_question: Optional[TriviaQuestion] = None
        self.final_revealed: bool = False
        self.final_results: dict[int, bool] = {}

        self._session_seen_fps: SessionQuestionGuard = SessionQuestionGuard()
        self._recorded_question_ids: set[str] = set()
        self._prefetch_task: Optional[asyncio.Task[None]] = None
        self._generation_lock = asyncio.Lock()
        self._state_lock = asyncio.Lock()
        self._session_epoch: int = 0
        self._regular_target_count: int = 0
        self._last_error: Optional[str] = None
        self._last_meta: dict[str, Any] = self._empty_meta()
        self._last_score_snapshot: Optional[dict[str, Any]] = None

    @staticmethod
    def _empty_meta() -> dict[str, Any]:
        return {
            "provider": "none",
            "model_used": "",
            "grounded": False,
            "grounding_queries": [],
            "errors": [],
        }

    def reset(self) -> None:
        """Cancel background prefetching and return session to idle."""
        self._session_epoch += 1
        if self._prefetch_task and not self._prefetch_task.done():
            self._prefetch_task.cancel()
        self._prefetch_task = None
        self.phase = "idle"
        self.num_rounds = 0
        self.teams = []
        self.categories = []
        self.difficulties = []
        self.allowed_formats = list(ALL_QUESTION_FORMATS)
        self.regular_questions = []
        self.final_question = None
        self.final_revealed = False
        self.final_results = {}
        self.current_round = 1
        self.current_team_idx = 0
        self.question_cursor = 0
        self.revealed = False
        self.clues_revealed = 1
        self.blitz_index = 0
        self.blitz_prompt_revealed = False
        self.blitz_results = []
        self.closest_guesses = {}
        self.closest_evaluation = None
        self._session_seen_fps = SessionQuestionGuard()
        self._recorded_question_ids = set()
        self._regular_target_count = 0
        self._last_error = None
        self._last_meta = self._empty_meta()
        self._last_score_snapshot = None

    @staticmethod
    def _format_avoid_item(q: TriviaQuestion) -> str:
        if q.clues:
            detail_hint = f" {q.clues[0][:75]}"
        elif q.question_type == "two_truths_lie" and q.choices:
            detail_hint = f" {q.choices[0][:75]}"
        else:
            detail_hint = ""
        prompt_snip = f"{q.question}{detail_hint}".strip()[:110]
        return f"{q.answer} ({q.category}: {prompt_snip})"

    def _session_avoid_items(self) -> list[str]:
        items: list[str] = []
        if self.final_question:
            items.append(self._format_avoid_item(self.final_question))
        for q in reversed(self.regular_questions):
            items.append(self._format_avoid_item(q))
        return items

    def _has_custom_formats(self) -> bool:
        return self.allowed_formats != ["standard"] and set(self.allowed_formats) != set(
            ALL_QUESTION_FORMATS
        )

    def _max_closest_guess_count(self) -> int:
        if self.format_mode != "mixed" or "closest_guess" not in self.allowed_formats:
            return 0
        if len(self.teams) < 2 and not self._has_custom_formats():
            return 0
        total_turns = max(1, self.num_rounds * max(1, len(self.teams)))
        if self._has_custom_formats():
            return total_turns + 4
        # Keep Head-to-Head around ~12-15% of regular turns (at least 1 in mixed mode)
        return max(1, int(total_turns * 0.15 + 0.3))

    def _max_blitz_count(self) -> int:
        if self.format_mode != "mixed" or "rapid_fire_blitz" not in self.allowed_formats:
            return 0
        total_turns = max(1, self.num_rounds * max(1, len(self.teams)))
        if self._has_custom_formats():
            return total_turns + 4
        return max(1, int(total_turns * 0.15 + 0.3))

    def _accept_unique_questions(
        self,
        questions: Sequence[TriviaQuestion],
        *,
        is_final: bool = False,
    ) -> list[TriviaQuestion]:
        allowed_set = set(self.allowed_formats)
        eligible_questions = [
            q for q in questions if is_final or q.question_type in allowed_set
        ]
        max_cg = 0 if is_final else self._max_closest_guess_count()
        current_cg = sum(
            1 for rq in self.regular_questions if rq.question_type == "closest_guess"
        )
        has_non_cg_option = any(
            q.question_type != "closest_guess" for q in eligible_questions
        ) or bool(self.regular_questions)
        max_blitz = 0 if is_final else self._max_blitz_count()
        current_blitz = sum(
            1 for rq in self.regular_questions if rq.question_type == "rapid_fire_blitz"
        )
        has_non_blitz_option = any(
            q.question_type != "rapid_fire_blitz" for q in eligible_questions
        ) or bool(self.regular_questions)

        accepted: list[TriviaQuestion] = []
        for q in eligible_questions:
            if not is_final and q.question_type == "closest_guess":
                if current_cg >= max_cg and has_non_cg_option:
                    continue
            if not is_final and q.question_type == "rapid_fire_blitz":
                if current_blitz >= max_blitz and has_non_blitz_option:
                    continue
            if q.id in self._session_seen_fps.question_ids:
                if q.question_type == "two_truths_lie" and len(q.choices) == 3:
                    random.shuffle(q.choices)
                accepted.append(q)
                if not is_final and q.question_type == "closest_guess":
                    current_cg += 1
                elif not is_final and q.question_type == "rapid_fire_blitz":
                    current_blitz += 1
                continue
            is_dup, _reason, sig = self._session_seen_fps.check(q)
            if not is_dup:
                if q.question_type == "two_truths_lie" and len(q.choices) == 3:
                    random.shuffle(q.choices)
                self._session_seen_fps.register(q, sig)
                accepted.append(q)
                if not is_final and q.question_type == "closest_guess":
                    current_cg += 1
                elif not is_final and q.question_type == "rapid_fire_blitz":
                    current_blitz += 1
        return accepted

    def _space_unplayed_type(self, q_type: str, start_idx: int) -> None:
        """Ensure unplayed special-format turns don't open Turn 1 or cluster back-to-back."""
        n = len(self.regular_questions)
        if start_idx >= n:
            return

        if start_idx == 0 and n > 1 and self.regular_questions[0].question_type == q_type:
            swap_idx = next(
                (
                    i
                    for i in range(1, n)
                    if self.regular_questions[i].question_type
                    not in ("closest_guess", "rapid_fire_blitz")
                ),
                None,
            )
            if swap_idx is None:
                swap_idx = next(
                    (i for i in range(1, n) if self.regular_questions[i].question_type != q_type),
                    None,
                )
            if swap_idx is not None:
                self.regular_questions[0], self.regular_questions[swap_idx] = (
                    self.regular_questions[swap_idx],
                    self.regular_questions[0],
                )

        min_gap = max(3, len(self.teams) + 1)
        last_idx: Optional[int] = None
        for i in range(0, start_idx):
            if self.regular_questions[i].question_type == q_type:
                last_idx = i

        i = max(0, start_idx)
        while i < n:
            if self.regular_questions[i].question_type == q_type:
                if last_idx is not None and (i - last_idx) <= min_gap:
                    target = next(
                        (
                            j
                            for j in range(min(n - 1, last_idx + min_gap + 1), n)
                            if self.regular_questions[j].question_type != q_type
                        ),
                        None,
                    )
                    if target is None:
                        target = next(
                            (
                                j
                                for j in range(i + 1, n)
                                if self.regular_questions[j].question_type != q_type
                            ),
                            None,
                        )
                    if target is not None and target > i:
                        item = self.regular_questions.pop(i)
                        self.regular_questions.insert(target, item)
                        continue
                last_idx = i
            i += 1

    def _ensure_format_in_active_window(self, q_type: str, start_idx: int) -> None:
        """Promote a specialty format out of the skip-spare tail if none is in the active game turns."""
        if q_type not in self.allowed_formats:
            return
        total_turns = self.num_rounds * max(1, len(self.teams))
        n = len(self.regular_questions)
        if total_turns <= 1 or n <= total_turns:
            return
        if any(q.question_type == q_type for q in self.regular_questions[:total_turns]):
            return
        spare_idx = next(
            (i for i in range(total_turns, n) if self.regular_questions[i].question_type == q_type),
            None,
        )
        if spare_idx is None:
            return
        min_slot = max(start_idx, 1 if q_type in ("closest_guess", "rapid_fire_blitz") else 0)
        swap_idx = next(
            (
                i
                for i in range(total_turns - 1, min_slot - 1, -1)
                if self.regular_questions[i].question_type == "standard"
            ),
            None,
        )
        if swap_idx is None:
            swap_idx = next(
                (
                    i
                    for i in range(total_turns - 1, min_slot - 1, -1)
                    if self.regular_questions[i].question_type
                    not in ("closest_guess", "rapid_fire_blitz", "two_truths_lie")
                ),
                None,
            )
        if swap_idx is None:
            active_counts: dict[str, int] = {}
            for q in self.regular_questions[:total_turns]:
                active_counts[q.question_type] = active_counts.get(q.question_type, 0) + 1
            swap_idx = next(
                (
                    i
                    for i in range(total_turns - 1, min_slot - 1, -1)
                    if self.regular_questions[i].question_type != q_type
                    and active_counts.get(self.regular_questions[i].question_type, 0) >= 2
                ),
                None,
            )
        if swap_idx is not None:
            self.regular_questions[swap_idx], self.regular_questions[spare_idx] = (
                self.regular_questions[spare_idx],
                self.regular_questions[swap_idx],
            )

    def _space_unplayed_closest_guess(self, start_idx: int) -> None:
        """Ensure unplayed Head-to-Head, Blitz, and TTL turns appear in active turns and stay spaced."""
        if "two_truths_lie" in self.allowed_formats:
            self._ensure_format_in_active_window("two_truths_lie", start_idx)
        if "rapid_fire_blitz" in self.allowed_formats:
            self._ensure_format_in_active_window("rapid_fire_blitz", start_idx)
        if "closest_guess" in self.allowed_formats:
            self._ensure_format_in_active_window("closest_guess", start_idx)
            self._space_unplayed_type("closest_guess", start_idx)
        if "rapid_fire_blitz" in self.allowed_formats:
            self._space_unplayed_type("rapid_fire_blitz", start_idx)

    def _record_displayed_question(self, q: Optional[TriviaQuestion]) -> None:
        if not q or q.id in self._recorded_question_ids:
            return
        self._recorded_question_ids.add(q.id)
        self.history.record([q])

    async def start(
        self,
        *,
        num_rounds: int,
        team_names: Sequence[str],
        team_members: Optional[Sequence[Sequence[str]]] = None,
        categories: Sequence[str],
        difficulties: Sequence[str],
        format_mode: FormatMode = "mixed",
        allowed_formats: Optional[Sequence[str]] = None,
        timer_seconds: int = 30,
        use_default_bank: bool = False,
        use_search_grounding: bool = True,
    ) -> dict[str, Any]:
        """Start a new match: generate Batch 1 immediately and prefetch the rest asynchronously."""
        async with self._state_lock:
            self.reset()
            epoch = self._session_epoch

            raw_members = list(team_members) if team_members else []
            paired: list[tuple[str, list[str]]] = []
            for idx, raw_name in enumerate(team_names):
                clean_name = raw_name.strip()
                if not clean_name:
                    continue
                members_for_team = (
                    [m.strip() for m in raw_members[idx] if isinstance(m, str) and m.strip()]
                    if idx < len(raw_members) and raw_members[idx]
                    else []
                )
                paired.append((clean_name, members_for_team))
            if not paired:
                paired = [("Team 1", [])]
            self.teams = [TeamState(name=n, members=m) for n, m in paired]
            self.num_rounds = max(1, min(25, int(num_rounds)))
            self.use_default_bank = bool(use_default_bank)
            self.categories = (
                list(categories)
                if categories
                else ([] if self.use_default_bank else ["General Science", "History", "Movies"])
            )
            self.difficulties = list(difficulties) if difficulties else ["Medium"]
            self.allowed_formats = list(resolve_allowed_formats(format_mode, allowed_formats))
            self.format_mode = "classic" if self.allowed_formats == ["standard"] else "mixed"
            self.timer_seconds = max(0, min(120, int(timer_seconds)))
            self.use_search_grounding = bool(use_search_grounding)

            total_turns = self.num_rounds * len(self.teams)
            self._regular_target_count = total_turns + 2  # +2 skip spares

            initial_batch_size = min(self._regular_target_count, max(len(self.teams), 4))
            format_kwargs: dict[str, Any] = (
                {"allowed_formats": self.allowed_formats} if self._has_custom_formats() else {}
            )
            async with self._generation_lock:
                qs, meta = await self.generator.generate_batch(
                    categories=self.categories,
                    difficulties=self.difficulties,
                    count=initial_batch_size,
                    format_mode=self.format_mode,
                    session_seen_fps=self._session_seen_fps,
                    session_avoid_items=[],
                    use_default_bank=self.use_default_bank,
                    use_search_grounding=self.use_search_grounding,
                    is_final=False,
                    **format_kwargs,
                )
                if self._session_epoch != epoch:
                    raise RuntimeError("Game session was reset before startup completed.")
                if isinstance(meta, dict):
                    self._last_meta = dict(meta)
                self.regular_questions.extend(self._accept_unique_questions(qs))
                self._space_unplayed_closest_guess(0)

            if not self.regular_questions:
                self.reset()
                raise RuntimeError("Could not load any questions to start the game.")

            self.phase = "playing"
            self.current_round = 1
            self.current_team_idx = 0
            self.question_cursor = 0
            self.revealed = False
            self.clues_revealed = 1
            self._record_displayed_question(self.current_question)

            # Spawn background prefetch for remaining questions + dedicated final question
            self._prefetch_task = asyncio.create_task(self._prefetch_remaining(epoch))
            return self.to_client_state()

    async def _prefetch_remaining(self, epoch: int) -> None:
        """Background task that fetches remaining regular batches and the Final Question."""
        try:
            empty_retries = 0
            while (
                self._session_epoch == epoch
                and self.phase == "playing"
                and len(self.regular_questions) < self._regular_target_count
            ):
                remaining = self._regular_target_count - len(self.regular_questions)
                batch_size = min(remaining, 8)
                async with self._generation_lock:
                    if (
                        self._session_epoch != epoch
                        or self.phase != "playing"
                        or len(self.regular_questions) >= self._regular_target_count
                    ):
                        break
                    format_kwargs: dict[str, Any] = (
                        {"allowed_formats": self.allowed_formats}
                        if self._has_custom_formats()
                        else {}
                    )
                    qs, meta = await self.generator.generate_batch(
                        categories=self.categories,
                        difficulties=self.difficulties,
                        count=batch_size,
                        format_mode=self.format_mode,
                        session_seen_fps=self._session_seen_fps,
                        session_avoid_items=self._session_avoid_items(),
                        use_default_bank=self.use_default_bank,
                        use_search_grounding=self.use_search_grounding,
                        is_final=False,
                        **format_kwargs,
                    )
                    if self._session_epoch != epoch or self.phase != "playing":
                        break
                    if isinstance(meta, dict):
                        self._last_meta = dict(meta)
                    accepted = self._accept_unique_questions(qs)
                    if not accepted:
                        empty_retries += 1
                        if empty_retries >= 3:
                            break
                    else:
                        empty_retries = 0
                        self.regular_questions.extend(accepted)
                        self._space_unplayed_closest_guess(self.question_cursor + 1)
                await asyncio.sleep(0.05)

            if (
                self._session_epoch == epoch
                and self.phase not in ("idle", "winner")
                and self.final_question is None
            ):
                async with self._generation_lock:
                    if (
                        self._session_epoch != epoch
                        or self.phase in ("idle", "winner")
                        or self.final_question is not None
                    ):
                        return
                    final_qs, meta = await self.generator.generate_batch(
                        categories=self.categories,
                        difficulties=self.difficulties,
                        count=1,
                        format_mode="classic",
                        session_seen_fps=self._session_seen_fps,
                        session_avoid_items=self._session_avoid_items(),
                        use_default_bank=self.use_default_bank,
                        use_search_grounding=self.use_search_grounding,
                        is_final=True,
                    )
                    if self._session_epoch != epoch or self.phase in ("idle", "winner"):
                        return
                    if isinstance(meta, dict):
                        self._last_meta = dict(meta)
                    accepted_final = self._accept_unique_questions(final_qs, is_final=True)
                    if accepted_final:
                        self.final_question = accepted_final[0]
        except asyncio.CancelledError:
            raise
        except Exception as exc:
            if self._session_epoch == epoch:
                logger.warning("Background prefetch encountered an error: %s", exc)
                self._last_error = str(exc)

    async def ensure_question_ready(self, epoch: Optional[int] = None) -> None:
        """Guarantee regular_questions[question_cursor] exists (generates on demand if needed)."""
        expected_epoch = self._session_epoch if epoch is None else epoch
        if self.question_cursor < len(self.regular_questions):
            return
        async with self._generation_lock:
            if self._session_epoch != expected_epoch:
                return
            if self.question_cursor < len(self.regular_questions):
                return
            needed = max(4, len(self.teams))
            format_kwargs: dict[str, Any] = (
                {"allowed_formats": self.allowed_formats} if self._has_custom_formats() else {}
            )
            qs, meta = await self.generator.generate_batch(
                categories=self.categories,
                difficulties=self.difficulties,
                count=needed,
                format_mode=self.format_mode,
                session_seen_fps=self._session_seen_fps,
                session_avoid_items=self._session_avoid_items(),
                use_default_bank=self.use_default_bank,
                use_search_grounding=self.use_search_grounding,
                is_final=False,
                **format_kwargs,
            )
            if self._session_epoch != expected_epoch:
                return
            if isinstance(meta, dict):
                self._last_meta = dict(meta)
            self.regular_questions.extend(self._accept_unique_questions(qs))
            self._space_unplayed_closest_guess(self.question_cursor)

    async def ensure_final_question_ready(self, epoch: Optional[int] = None) -> None:
        """Guarantee a dedicated Final Question is available before entering final_question phase."""
        expected_epoch = self._session_epoch if epoch is None else epoch
        if self.final_question is not None:
            return
        async with self._generation_lock:
            if self._session_epoch != expected_epoch or self.final_question is not None:
                return
            final_qs, meta = await self.generator.generate_batch(
                categories=self.categories,
                difficulties=self.difficulties,
                count=1,
                format_mode="classic",
                session_seen_fps=self._session_seen_fps,
                session_avoid_items=self._session_avoid_items(),
                use_default_bank=self.use_default_bank,
                use_search_grounding=self.use_search_grounding,
                is_final=True,
            )
            if self._session_epoch != expected_epoch:
                return
            if isinstance(meta, dict):
                self._last_meta = dict(meta)
            accepted_final = self._accept_unique_questions(final_qs, is_final=True)
            if accepted_final:
                self.final_question = accepted_final[0]
                return

            # Only pop a standard-format spare (never a specialty question)
            for idx in range(len(self.regular_questions) - 1, self.question_cursor - 1, -1):
                if self.regular_questions[idx].question_type == "standard":
                    self.final_question = self.regular_questions.pop(idx)
                    return

            # Last resort: load a standard question directly from the offline bank
            fallback_final = load_fallback_questions(
                self.difficulties or ["Medium"],
                1,
                categories=self.categories,
                format_mode="classic",
                allowed_formats=("standard",),
                history=self.history,
                session_seen_fps=self._session_seen_fps,
                is_final=True,
            )
            if fallback_final:
                self.final_question = fallback_final[0]

    @property
    def current_question(self) -> Optional[TriviaQuestion]:
        if 0 <= self.question_cursor < len(self.regular_questions):
            return self.regular_questions[self.question_cursor]
        return None

    def _three_clue_points(self, difficulty: str, clue_count: int) -> int:
        ladder = THREE_CLUE_LADDER.get(difficulty, THREE_CLUE_LADDER["Medium"])
        idx = max(0, min(len(ladder) - 1, clue_count - 1))
        return ladder[idx]

    def _blitz_points_per_hit(self, difficulty: str) -> int:
        return BLITZ_POINTS_PER_HIT.get(difficulty, 4)

    def _blitz_hits(self) -> int:
        return sum(1 for r in self.blitz_results if r == "hit")

    @staticmethod
    def _is_blitz_true_false_prompt(q: TriviaQuestion, idx: int) -> bool:
        if not (0 <= idx < len(q.choices)):
            return False
        return q.choices[idx].strip().lower() in ("true", "false")

    def current_question_points(self) -> int:
        q = self.current_question
        if not q:
            return 10
        if q.question_type == "three_clue":
            return self._three_clue_points(q.difficulty, self.clues_revealed)
        if q.question_type == "rapid_fire_blitz":
            per_hit = self._blitz_points_per_hit(q.difficulty)
            if self.revealed:
                return self._blitz_hits() * per_hit
            return len(q.clues) * per_hit
        base_map = {"Easy": 10, "Medium": 15, "Hard": 20}
        return base_map.get(q.difficulty, 15)

    def next_clue_points(self) -> Optional[int]:
        q = self.current_question
        if self.revealed or not q or q.question_type != "three_clue":
            return None
        if self.clues_revealed >= len(q.clues):
            return None
        return self._three_clue_points(q.difficulty, self.clues_revealed + 1)

    def reveal_next_clue(self) -> tuple[dict[str, Any], Optional[str]]:
        """Reveal the next progressive clue on a three_clue question."""
        if self.phase != "playing" or self.revealed:
            raise ValueError("Cannot reveal clue in current state.")
        q = self.current_question
        if not q or q.question_type != "three_clue":
            raise ValueError("Current question is not a 3-Clue Progressive question.")
        if self.clues_revealed >= len(q.clues):
            return self.to_client_state(), None

        self.clues_revealed += 1
        new_clue = q.clues[self.clues_revealed - 1]
        return self.to_client_state(), new_clue

    def reveal_blitz_prompt(self) -> tuple[dict[str, Any], str]:
        """Reveal the answer for the currently active Rapid-Fire Blitz prompt."""
        if self.phase != "playing" or self.revealed:
            raise ValueError("Cannot reveal blitz prompt in current state.")
        q = self.current_question
        if not q or q.question_type != "rapid_fire_blitz":
            raise ValueError("Current question is not a Rapid-Fire Blitz round.")
        if not (0 <= self.blitz_index < len(q.clues) and self.blitz_index < len(q.choices)):
            raise ValueError("No active blitz prompt remaining.")
        self.blitz_prompt_revealed = True
        return self.to_client_state(), q.choices[self.blitz_index]

    def grade_blitz_prompt(
        self,
        *,
        got_it: bool = False,
        passed: bool = False,
        chosen_answer: Optional[str] = None,
    ) -> tuple[dict[str, Any], dict[str, Any]]:
        """Record hit/miss/pass for the active blitz prompt and advance to the next prompt."""
        if self.phase != "playing" or self.revealed:
            raise ValueError("Cannot grade blitz prompt in current state.")
        q = self.current_question
        if not q or q.question_type != "rapid_fire_blitz":
            raise ValueError("Current question is not a Rapid-Fire Blitz round.")
        if not (0 <= self.blitz_index < len(q.clues)):
            raise ValueError("No active blitz prompt remaining.")

        if passed:
            effective_hit = False
            outcome = "pass"
        else:
            if chosen_answer is not None:
                expected = (
                    q.choices[self.blitz_index].strip().lower()
                    if self.blitz_index < len(q.choices)
                    else ""
                )
                effective_hit = bool(expected) and chosen_answer.strip().lower() == expected
            else:
                effective_hit = bool(got_it)
            outcome = "hit" if effective_hit else "miss"

        self.blitz_results.append(outcome)
        self.blitz_index += 1
        self.blitz_prompt_revealed = False

        if self.blitz_index >= len(q.clues):
            self.revealed = True

        per_hit = self._blitz_points_per_hit(q.difficulty)
        hits = self._blitz_hits()
        meta = {
            "outcome": outcome,
            "got_it": effective_hit,
            "completed": self.revealed,
            "hit_points": per_hit if effective_hit else 0,
            "hits": hits,
            "total_points": hits * per_hit,
            "total_prompts": len(q.clues),
        }
        return self.to_client_state(), meta

    def reveal_answer(
        self, guesses: Optional[dict[int, float]] = None
    ) -> dict[str, Any]:
        """Reveal the answer to the current question and evaluate closest guesses if provided."""
        if self.phase != "playing":
            raise ValueError("Cannot reveal answer outside active gameplay.")
        if self.revealed:
            return self.to_client_state()
        q = self.current_question
        if not q:
            raise RuntimeError("No active question to reveal.")

        self.closest_guesses = {}
        self.closest_evaluation = None

        if q.question_type == "rapid_fire_blitz":
            while len(self.blitz_results) < len(q.clues):
                self.blitz_results.append("timeout")
            self.blitz_index = len(q.clues)
            self.blitz_prompt_revealed = False

        if q.question_type == "closest_guess" and guesses and q.numeric_answer is not None:
            parsed: dict[int, float] = {}
            for k, v in guesses.items():
                idx = int(k)
                if 0 <= idx < len(self.teams):
                    val = float(v)
                    if not math.isfinite(val):
                        raise ValueError("Closest guess values must be finite numbers.")
                    parsed[idx] = val
            self.closest_guesses = parsed

            if parsed:
                raw_entries = []
                for idx, guess_val in parsed.items():
                    dist = abs(guess_val - q.numeric_answer)
                    raw_entries.append((dist, idx, guess_val))
                raw_entries.sort(key=lambda item: item[0])
                min_dist = raw_entries[0][0]
                exact_match = abs(min_dist) < 1e-6
                winners = [idx for dist, idx, _ in raw_entries if abs(dist - min_dist) < 1e-6]
                entries = [
                    {
                        "team_idx": idx,
                        "team_name": self.teams[idx].name,
                        "guess": guess_val,
                        "distance": round(dist, 4),
                        "is_winner": idx in winners,
                        "is_exact": abs(dist) < 1e-6,
                    }
                    for dist, idx, guess_val in raw_entries
                ]
                self.closest_evaluation = {
                    "target": q.numeric_answer,
                    "unit": q.unit,
                    "entries": entries,
                    "winner_indices": winners,
                    "exact_match": exact_match,
                    "exact_winner_indices": winners if exact_match else [],
                }

        self.revealed = True
        return self.to_client_state()

    async def score_question(
        self,
        *,
        correct: bool,
        winner_indices: Optional[list[int]] = None,
        blitz_hits: Optional[int] = None,
        challenge_won: bool = False,
        blitz_challenge_hits: int = 0,
        exact_match: Optional[bool] = None,
    ) -> tuple[dict[str, Any], dict[str, Any]]:
        """Apply scoring for the revealed question and advance to the next turn."""
        async with self._state_lock:
            if self.phase != "playing":
                raise ValueError("Cannot score outside playing phase.")
            if not self.revealed:
                raise ValueError("Cannot score before the answer is revealed.")
            q = self.current_question
            if not q:
                raise RuntimeError("No active question to score.")
            epoch = self._session_epoch

            prev_team_idx = self.current_team_idx
            snapshot: dict[str, Any] = {
                "teams": copy.deepcopy(self.teams),
                "phase": self.phase,
                "current_round": self.current_round,
                "current_team_idx": prev_team_idx,
                "question_cursor": self.question_cursor,
                "clues_revealed": self.clues_revealed,
                "blitz_index": self.blitz_index,
                "blitz_prompt_revealed": self.blitz_prompt_revealed,
                "blitz_results": list(self.blitz_results),
                "closest_guesses": dict(self.closest_guesses),
                "closest_evaluation": copy.deepcopy(self.closest_evaluation),
                "question_id": q.id,
            }

            points_awarded = 0
            streak_milestone = False
            is_correct_feedback = correct
            challenge_applied = False
            exact_match_applied = False

            resolved_winners_out: list[int] = []
            if q.question_type == "closest_guess":
                raw_winners: list[int] = []
                if correct:
                    if winner_indices is not None:
                        raw_winners = [
                            int(i) for i in winner_indices if 0 <= int(i) < len(self.teams)
                        ]
                    elif self.closest_evaluation:
                        raw_winners = list(self.closest_evaluation.get("winner_indices", []))
                    else:
                        raw_winners = [self.current_team_idx]

                resolved_winners = list(dict.fromkeys(raw_winners))
                resolved_winners_out = resolved_winners
                is_correct_feedback = len(resolved_winners) > 0
                all_team_indices = range(len(self.teams))
                if resolved_winners:
                    base_points = self.current_question_points()
                    challenge_applied = bool(challenge_won)
                    eval_exact_winners = (
                        set(self.closest_evaluation.get("exact_winner_indices", []))
                        if self.closest_evaluation and not challenge_applied
                        else set()
                    )
                    if exact_match is None:
                        exact_match_applied = bool(
                            eval_exact_winners
                            and all(idx in eval_exact_winners for idx in resolved_winners)
                        )
                    else:
                        exact_match_applied = bool(exact_match and not challenge_applied)
                    half_bonus = int(base_points * 0.5 + 0.5)
                    exact_or_challenge_bonus = (
                        half_bonus if (challenge_applied or exact_match_applied) else 0
                    )
                    points_by_team: dict[int, int] = {}
                    for idx in resolved_winners:
                        turn_owner_bonus = half_bonus if idx == prev_team_idx else 0
                        points_by_team[idx] = (
                            base_points + exact_or_challenge_bonus + turn_owner_bonus
                        )
                    points_awarded = (
                        max(points_by_team.values()) if points_by_team else base_points
                    )
                    for idx in all_team_indices:
                        team = self.teams[idx]
                        team.attempted_count += 1
                        if idx in resolved_winners:
                            team.score += points_by_team[idx]
                            team.correct_count += 1
                            team.streak += 1
                            team.best_streak = max(team.best_streak, team.streak)
                            if team.streak >= 3:
                                streak_milestone = True
                        else:
                            team.streak = 0
                else:
                    # No team won closest guess
                    for idx in all_team_indices:
                        self.teams[idx].attempted_count += 1
                        self.teams[idx].streak = 0
            elif q.question_type == "rapid_fire_blitz":
                team = self.teams[self.current_team_idx]
                team.attempted_count += 1
                total_prompts = len(q.clues)
                if not correct and blitz_hits is None:
                    hits = 0
                elif blitz_hits is not None:
                    hits = max(0, min(total_prompts, int(blitz_hits)))
                else:
                    hits = self._blitz_hits()
                per_hit = self._blitz_points_per_hit(q.difficulty)
                clamped_challenges = max(0, min(hits, int(blitz_challenge_hits or 0)))
                challenge_applied = clamped_challenges > 0
                bonus_per_challenge = int(per_hit * 0.5 + 0.5)
                points_awarded = (hits * per_hit) + (clamped_challenges * bonus_per_challenge)
                is_correct_feedback = hits > 0
                if hits > 0:
                    team.score += points_awarded
                    team.correct_count += 1
                    team.streak += 1
                    team.best_streak = max(team.best_streak, team.streak)
                    streak_milestone = team.streak >= 3
                else:
                    team.streak = 0
            else:
                team = self.teams[self.current_team_idx]
                team.attempted_count += 1
                if correct:
                    base_points = self.current_question_points()
                    challenge_applied = bool(challenge_won)
                    points_awarded = (
                        int(base_points * 1.5 + 0.5) if challenge_applied else base_points
                    )
                    team.score += points_awarded
                    team.correct_count += 1
                    team.streak += 1
                    team.best_streak = max(team.best_streak, team.streak)
                    streak_milestone = team.streak >= 3
                else:
                    team.streak = 0

            if q.question_type == "closest_guess":
                if resolved_winners_out:
                    team_label = ", ".join(self.teams[i].name for i in resolved_winners_out)
                else:
                    team_label = "Head-to-Head"
            else:
                team_label = (
                    self.teams[prev_team_idx].name
                    if 0 <= prev_team_idx < len(self.teams)
                    else "Team"
                )

            snapshot["summary"] = {
                "team_label": team_label,
                "points_delta": points_awarded,
                "was_correct": is_correct_feedback,
                "question_id": q.id,
            }
            self._last_score_snapshot = snapshot

            prev_round = self.current_round
            self._advance_turn_counters()

            if self.current_round > self.num_rounds:
                await self.ensure_final_question_ready(epoch)
                if self._session_epoch != epoch:
                    raise ValueError("Session was reset during scoring.")
                self.phase = "final_wagers"
                round_changed = True
            else:
                await self.ensure_question_ready(epoch)
                if self._session_epoch != epoch:
                    raise ValueError("Session was reset during scoring.")
                self._record_displayed_question(self.current_question)
                round_changed = self.current_round != prev_round

            feedback = {
                "is_correct": is_correct_feedback,
                "points_delta": points_awarded,
                "points_by_team": (
                    {str(k): v for k, v in points_by_team.items()}
                    if q.question_type == "closest_guess" and resolved_winners_out
                    else {}
                ),
                "turn_owner_bonus_applied": bool(
                    q.question_type == "closest_guess"
                    and prev_team_idx in resolved_winners_out
                ),
                "challenge_won": challenge_applied,
                "exact_match": exact_match_applied,
                "streak_milestone": streak_milestone,
                "winner_indices": resolved_winners_out,
                "round_changed": round_changed,
                "next_round": self.current_round,
                "entering_final": self.phase == "final_wagers",
            }
            return self.to_client_state(), feedback

    async def skip_question(self) -> dict[str, Any]:
        """Skip the current question without altering scores and advance to the next turn."""
        async with self._state_lock:
            if self.phase != "playing" or self.revealed:
                raise ValueError("Cannot skip in current state.")
            epoch = self._session_epoch
            self._last_score_snapshot = None
            self._advance_turn_counters()
            if self.current_round > self.num_rounds:
                await self.ensure_final_question_ready(epoch)
                if self._session_epoch != epoch:
                    raise ValueError("Session was reset during skip.")
                self.phase = "final_wagers"
            else:
                await self.ensure_question_ready(epoch)
                if self._session_epoch != epoch:
                    raise ValueError("Session was reset during skip.")
                self._record_displayed_question(self.current_question)
            return self.to_client_state()

    def undo_last_score(self) -> dict[str, Any]:
        """Revert the previous scoring ruling and return directly to its revealed answer state."""
        if not self._last_score_snapshot or self.phase not in (
            "playing",
            "final_wagers",
            "winner",
        ):
            raise ValueError("No recent scoring ruling available to undo.")
        snap = self._last_score_snapshot
        self.teams = copy.deepcopy(snap["teams"])
        self.phase = snap["phase"]
        if snap["phase"] == "final_answer":
            self.final_revealed = True
            self.final_results = {}
            self._last_score_snapshot = None
            return self.to_client_state()
        self.current_round = snap["current_round"]
        self.current_team_idx = snap["current_team_idx"]
        self.question_cursor = snap["question_cursor"]
        self.clues_revealed = snap["clues_revealed"]
        self.blitz_index = snap.get("blitz_index", 0)
        self.blitz_prompt_revealed = snap.get("blitz_prompt_revealed", False)
        self.blitz_results = list(snap.get("blitz_results", []))
        self.closest_guesses = dict(snap["closest_guesses"])
        self.closest_evaluation = copy.deepcopy(snap["closest_evaluation"])
        self.revealed = True
        self._last_score_snapshot = None
        return self.to_client_state()

    def _advance_turn_counters(self) -> None:
        self.current_team_idx = (self.current_team_idx + 1) % len(self.teams)
        if self.current_team_idx == 0:
            self.current_round += 1
        self.question_cursor += 1
        self.revealed = False
        self.clues_revealed = 1
        self.blitz_index = 0
        self.blitz_prompt_revealed = False
        self.blitz_results = []
        self.closest_guesses = {}
        self.closest_evaluation = None

    def adjust_score(self, team_idx: int, delta: int) -> dict[str, Any]:
        if self.phase == "idle":
            raise ValueError("Cannot adjust score when no match is active.")
        if not (0 <= team_idx < len(self.teams)):
            raise ValueError("Invalid team index.")
        int_delta = int(delta)
        self.teams[team_idx].score += int_delta
        if self.phase in ("final_question", "final_answer"):
            max_wager = max(0, self.teams[team_idx].score)
            self.teams[team_idx].wager = max(0, min(max_wager, self.teams[team_idx].wager))
        if self._last_score_snapshot and 0 <= team_idx < len(self._last_score_snapshot["teams"]):
            self._last_score_snapshot["teams"][team_idx].score += int_delta
        return self.to_client_state()

    async def submit_final_wagers(self, wagers: dict[int, int]) -> dict[str, Any]:
        """Validate and store per-team wagers, then display the Final Question."""
        async with self._state_lock:
            if self.phase != "final_wagers":
                raise ValueError("Session is not awaiting final wagers.")
            epoch = self._session_epoch
            for idx, team in enumerate(self.teams):
                max_wager = max(0, team.score)
                raw_wager = int(wagers.get(idx, 0))
                team.wager = max(0, min(max_wager, raw_wager))

            await self.ensure_final_question_ready(epoch)
            if self._session_epoch != epoch:
                raise ValueError("Session was reset while loading final question.")
            if self.final_question is None:
                raise RuntimeError("Final question is unavailable.")
            self._last_score_snapshot = None
            self.final_revealed = False
            self.final_results = {}
            self.phase = "final_question"
            self._record_displayed_question(self.final_question)
            return self.to_client_state()

    def reveal_final_answer(self) -> dict[str, Any]:
        if self.phase != "final_question":
            raise ValueError("Session is not on the final question.")
        self.final_revealed = True
        self.phase = "final_answer"
        return self.to_client_state()

    def score_final_round(self, results: dict[int, bool]) -> dict[str, Any]:
        """Apply +wager / -wager per team and move to the Champion Finale."""
        if self.phase not in ("final_question", "final_answer"):
            raise ValueError("Session is not ready for final scoring.")
        missing = [idx for idx in range(len(self.teams)) if idx not in results]
        if missing:
            raise ValueError(f"Missing final round results for team indices: {missing}")

        self._last_score_snapshot = {
            "teams": copy.deepcopy(self.teams),
            "phase": "final_answer",
            "summary": {
                "team_label": "Final Question",
                "points_delta": 0,
                "was_correct": any(bool(results.get(i)) for i in range(len(self.teams))),
                "question_id": self.final_question.id if self.final_question else "",
            },
        }
        self.final_revealed = True
        self.final_results = {}
        for idx, team in enumerate(self.teams):
            got_it = bool(results[idx])
            self.final_results[idx] = got_it
            team.attempted_count += 1
            if got_it:
                team.score += team.wager
                team.correct_count += 1
                team.streak += 1
                team.best_streak = max(team.best_streak, team.streak)
            else:
                team.score -= team.wager
                team.streak = 0
        self.phase = "winner"
        return self.to_client_state()

    def _serialize_active_question(self) -> Optional[dict[str, Any]]:
        q = self.current_question
        if not q:
            return None
        is_blitz = q.question_type == "rapid_fire_blitz"
        payload: dict[str, Any] = {
            "id": q.id,
            "question_type": q.question_type,
            "category": q.category,
            "difficulty": q.difficulty,
            "question": q.question,
            "clues": (
                []
                if is_blitz
                else (list(q.clues) if self.revealed else list(q.clues[: self.clues_revealed]))
            ),
            "clues_revealed": self.clues_revealed,
            "clues_total": 0 if is_blitz else len(q.clues),
            "next_clue_points": self.next_clue_points(),
            "choices": [] if is_blitz else list(q.choices),
            "unit": q.unit,
            "current_points": self.current_question_points(),
            "source": q.source,
            "model_used": q.model_used,
            "grounded": q.grounded,
        }
        if is_blitz:
            per_hit = self._blitz_points_per_hit(q.difficulty)
            hits = self._blitz_hits()
            cur_idx = min(self.blitz_index, len(q.clues))
            cur_answer = (
                q.choices[cur_idx]
                if (self.blitz_prompt_revealed and not self.revealed and cur_idx < len(q.choices))
                else None
            )
            payload["blitz"] = {
                "prompts": list(q.clues),
                "total_prompts": len(q.clues),
                "current_index": cur_idx,
                "prompt_revealed": self.blitz_prompt_revealed,
                "current_is_true_false": (
                    self._is_blitz_true_false_prompt(q, cur_idx)
                    if not self.revealed
                    else False
                ),
                "current_answer": cur_answer,
                "results": list(self.blitz_results),
                "points_per_hit": per_hit,
                "hits": hits,
                "total_points": hits * per_hit,
                "max_points": len(q.clues) * per_hit,
                "answers": list(q.choices) if self.revealed else [],
            }
        # Strict spoiler protection before reveal
        if self.revealed:
            payload.update(
                {
                    "answer": q.answer,
                    "numeric_answer": q.numeric_answer,
                    "acceptable_answers": list(q.acceptable_answers),
                    "fun_fact": q.fun_fact,
                    "grounding_queries": list(q.grounding_queries),
                }
            )
        return payload

    def _serialize_final_question(self) -> Optional[dict[str, Any]]:
        fq = self.final_question
        if not fq:
            return None
        if self.phase == "final_wagers":
            return {
                "category": fq.category,
                "difficulty": fq.difficulty,
                "source": fq.source,
                "model_used": fq.model_used,
                "grounded": fq.grounded,
            }
        payload: dict[str, Any] = {
            "id": fq.id,
            "category": fq.category,
            "difficulty": fq.difficulty,
            "question": fq.question,
            "source": fq.source,
            "model_used": fq.model_used,
            "grounded": fq.grounded,
        }
        if self.final_revealed or self.phase in ("final_answer", "winner"):
            payload.update(
                {
                    "answer": fq.answer,
                    "acceptable_answers": list(fq.acceptable_answers),
                    "fun_fact": fq.fun_fact,
                    "grounding_queries": list(fq.grounding_queries),
                }
            )
        return payload

    def to_client_state(self) -> dict[str, Any]:
        """Serialize complete safe state for the frontend (never leaks unrevealed answers)."""
        num_teams = len(self.teams)
        total_turns = self.num_rounds * num_teams
        current_turn_num = min(
            total_turns,
            ((self.current_round - 1) * num_teams) + self.current_team_idx + 1,
        ) if num_teams > 0 else 0

        winners: list[dict[str, Any]] = []
        is_tie = False
        if self.phase == "winner" and self.teams:
            max_score = max(t.score for t in self.teams)
            winners = [t.to_dict() for t in self.teams if t.score == max_score]
            is_tie = len(winners) > 1

        prefetch_active = bool(self._prefetch_task and not self._prefetch_task.done())
        last_meta = self._last_meta
        can_undo = bool(
            self._last_score_snapshot and self.phase in ("playing", "final_wagers", "winner")
        )

        return {
            "phase": self.phase,
            "can_undo_score": can_undo,
            "undo_summary": dict(self._last_score_snapshot["summary"]) if can_undo else None,
            "num_rounds": self.num_rounds,
            "current_round": min(self.current_round, self.num_rounds) if self.num_rounds else 0,
            "current_team_idx": self.current_team_idx,
            "current_turn_num": current_turn_num,
            "total_turns": total_turns,
            "format_mode": self.format_mode,
            "allowed_formats": list(self.allowed_formats),
            "timer_seconds": self.timer_seconds,
            "use_default_bank": self.use_default_bank,
            "use_search_grounding": self.use_search_grounding,
            "teams": [t.to_dict() for t in self.teams],
            "revealed": self.revealed,
            "question": self._serialize_active_question() if self.phase == "playing" else None,
            "closest_evaluation": self.closest_evaluation if self.revealed else None,
            "final_question": (
                self._serialize_final_question()
                if self.phase in ("final_wagers", "final_question", "final_answer", "winner")
                else None
            ),
            "final_revealed": self.final_revealed,
            "final_results": dict(self.final_results),
            "winners": winners,
            "is_tie": is_tie,
            "prefetch": {
                "ready": len(self.regular_questions),
                "needed": self._regular_target_count,
                "final_ready": self.final_question is not None,
                "prefetching": prefetch_active,
                "active_provider": last_meta.get("provider", "none"),
                "active_model": last_meta.get("model_used", ""),
                "grounded": last_meta.get("grounded", False),
                "last_error": self._last_error,
                "fallback_errors": [
                    str(e)[:220] for e in (last_meta.get("errors") or [])
                ],
            },
        }
