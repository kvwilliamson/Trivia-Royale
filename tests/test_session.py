"""Tests for GameSession state machine, spoiler protection, scoring, and final round."""

from __future__ import annotations

import asyncio
from pathlib import Path

from src.ai.history import QuestionHistory
from src.ai.schemas import TriviaQuestion
from src.config import ConfigManager
from src.game.session import GameSession


class FakeGenerator:
    def __init__(self):
        self.last_meta = {"provider": "gemini", "model_used": "gemini-4-hydrogen", "grounded": True}
        self.calls = []

    async def generate_batch(
        self,
        *,
        categories,
        difficulties,
        count,
        format_mode="mixed",
        session_seen_fps=None,
        session_avoid_items=(),
        use_default_bank=False,
        use_search_grounding=True,
        is_final=False,
    ):
        self.calls.append((count, is_final))
        if is_final:
            q = TriviaQuestion(
                question_type="standard",
                category="History",
                difficulty="Hard",
                question="Final Question Text?",
                answer="Final Secret Answer",
                acceptable_answers=["Secret"],
                fun_fact="Final fun fact!",
                source="gemini",
                model_used="gemini-4-hydrogen",
                grounded=True,
                is_final=True,
            )
            return [q], self.last_meta

        if format_mode == "classic":
            return [
                TriviaQuestion(
                    question_type="standard",
                    category="History",
                    difficulty="Medium",
                    question=f"Classic Question {i + 1}?",
                    answer=f"Classic Answer {i + 1}",
                    source="gemini",
                    model_used="gemini-4-hydrogen",
                    grounded=True,
                )
                for i in range(count)
            ], self.last_meta

        items = [
            TriviaQuestion(
                question_type="three_clue",
                category="Landmarks",
                difficulty="Medium",
                question="Name this landmark:",
                clues=["Clue 1 hard", "Clue 2 medium", "Clue 3 easy"],
                answer="Eiffel Tower",
                fun_fact="It grows taller in summer.",
                source="gemini",
                model_used="gemini-4-hydrogen",
                grounded=True,
            ),
            TriviaQuestion(
                question_type="closest_guess",
                category="Space",
                difficulty="Medium",
                question="What year did Apollo 11 land?",
                answer="1969",
                numeric_answer=1969.0,
                unit="year",
                fun_fact="July 20, 1969.",
                source="gemini",
                model_used="gemini-4-hydrogen",
                grounded=True,
            ),
            TriviaQuestion(
                question_type="multiple_choice",
                category="Science",
                difficulty="Easy",
                question="Which planet has the Great Red Spot?",
                choices=["Mars", "Jupiter", "Saturn", "Neptune"],
                answer="Jupiter",
                fun_fact="It is a giant storm.",
                source="gemini",
                model_used="gemini-4-hydrogen",
                grounded=True,
            ),
            TriviaQuestion(
                question_type="standard",
                category="Music",
                difficulty="Easy",
                question="Who sang Purple Rain?",
                answer="Prince",
                fun_fact="Released in 1984.",
                source="gemini",
                model_used="gemini-4-hydrogen",
                grounded=True,
            ),
        ]
        # Pad if more requested
        while len(items) < count:
            idx = len(items) + 1
            items.append(
                TriviaQuestion(
                    question_type="standard",
                    category="General",
                    difficulty="Medium",
                    question=f"Extra Q {idx}?",
                    answer=f"Extra A {idx}",
                    source="gemini",
                    model_used="gemini-4-hydrogen",
                )
            )
        return items[:count], self.last_meta


def test_full_game_session_spoiler_protection_scoring_and_final(tmp_path: Path):
    async def scenario():
        hist = QuestionHistory(history_file=tmp_path / "hist.json")
        gen = FakeGenerator()
        session = GameSession(gen, hist)

        state = await session.start(
            num_rounds=2,
            team_names=["Alpha", "Beta"],
            categories=["Landmarks", "Space"],
            difficulties=["Medium"],
            format_mode="mixed",
            timer_seconds=30,
        )

        # Wait briefly so background prefetch finishes
        await asyncio.sleep(0.1)

        # Turn 1: 3-clue question — spoiler check! (Always starts at 15 pts)
        assert state["phase"] == "playing"
        q1 = state["question"]
        assert q1["question_type"] == "three_clue"
        assert "answer" not in q1
        assert "fun_fact" not in q1
        assert q1["clues"] == ["Clue 1 hard"]
        assert q1["current_points"] == 15

        # Reveal clue 2 -> points drop to 10
        state, new_clue = session.reveal_next_clue()
        assert new_clue == "Clue 2 medium"
        assert state["question"]["clues"] == ["Clue 1 hard", "Clue 2 medium"]
        assert state["question"]["current_points"] == 10

        # Reveal answer & mark Alpha correct (+10)
        state = session.reveal_answer()
        assert state["question"]["answer"] == "Eiffel Tower"
        assert len(state["question"]["clues"]) == 3

        state, fb = await session.score_question(correct=True)
        assert fb["is_correct"] is True
        assert fb["points_delta"] == 10
        assert state["teams"][0]["score"] == 10

        # Turn 2: closest_guess question (Medium = 15 pts) — Beta (turn owner) wins Head-to-Head (+50% turn bonus = 23)!
        assert state["question"]["question_type"] == "closest_guess"
        assert "numeric_answer" not in state["question"]

        state = session.reveal_answer(guesses={0: 1965, 1: 1968})
        eval_info = state["closest_evaluation"]
        assert eval_info["winner_indices"] == [1]  # 1968 is closer to 1969
        state, fb = await session.score_question(correct=True)
        assert fb["winner_indices"] == [1]
        assert fb["turn_owner_bonus_applied"] is True
        assert fb["points_delta"] == 23
        assert state["teams"][0]["score"] == 10  # Alpha did not win Head-to-Head
        assert state["teams"][1]["score"] == 23  # Beta got 15 base + 8 turn-owner (+50%) bonus

        # Round 2 Turn 1 (Alpha): multiple choice -> skip!
        assert state["current_round"] == 2
        state = await session.skip_question()
        assert state["current_team_idx"] == 1

        # Round 2 Turn 2 (Beta, Easy = 10 pts): mark correct -> enters final_wagers
        session.reveal_answer()
        state, fb = await session.score_question(correct=True)
        assert fb["entering_final"] is True
        assert state["phase"] == "final_wagers"
        assert state["final_question"]["category"] == "History"
        assert "question" not in state["final_question"]
        assert "answer" not in state["final_question"]

        # Submit wagers (clamped to max score: Alpha=10, Beta=15 out of 33)
        state = await session.submit_final_wagers({0: 999, 1: 15})
        assert state["phase"] == "final_question"
        assert state["teams"][0]["wager"] == 10  # Clamped to Alpha's score of 10
        assert state["teams"][1]["wager"] == 15
        assert "answer" not in state["final_question"]

        state = session.reveal_final_answer()
        assert state["phase"] == "final_answer"
        assert state["final_question"]["answer"] == "Final Secret Answer"

        # Alpha correct (+10 => 20), Beta wrong (-15 => 18)
        state = session.score_final_round({0: True, 1: False})
        assert state["phase"] == "winner"
        assert state["is_tie"] is False
        assert state["winners"][0]["name"] == "Alpha"
        assert state["winners"][0]["score"] == 20
        assert state["winners"][0]["members"] == []
        assert hist.count() >= 4

    asyncio.run(scenario())


def test_team_members_preserved_in_state_and_winners(tmp_path: Path):
    async def scenario():
        hist = QuestionHistory(history_file=tmp_path / "hist_members.json")
        gen = FakeGenerator()
        session = GameSession(gen, hist)

        state = await session.start(
            num_rounds=1,
            team_names=["Quantum Quokkas", "Brainy Bunch"],
            team_members=[["Maya", "Jordan", "  "], ["Sam", "Riley"]],
            categories=["Landmarks", "Space"],
            difficulties=["Medium"],
            format_mode="classic",
            timer_seconds=30,
        )
        if session._prefetch_task:
            await session._prefetch_task

        assert state["teams"][0]["members"] == ["Maya", "Jordan"]
        assert state["teams"][1]["members"] == ["Sam", "Riley"]

        session.reveal_answer()
        await session.score_question(correct=True)
        session.reveal_answer()
        await session.score_question(correct=False)

        await session.submit_final_wagers({0: 5, 1: 0})
        session.reveal_final_answer()
        final_state = session.score_final_round({0: True, 1: False})

        assert final_state["phase"] == "winner"
        assert final_state["winners"][0]["name"] == "Quantum Quokkas"
        assert final_state["winners"][0]["members"] == ["Maya", "Jordan"]

    asyncio.run(scenario())


def test_three_clue_points_scale_by_difficulty_ladder(tmp_path: Path):
    class ThreeClueGenerator:
        last_meta = {"provider": "gemini", "model_used": "gemini-4-hydrogen", "grounded": False}

        async def generate_batch(self, *, count, is_final=False, **_kwargs):
            if is_final:
                return [
                    TriviaQuestion(
                        question_type="standard",
                        category="History",
                        difficulty="Hard",
                        question="Final Q?",
                        answer="Final A",
                        is_final=True,
                    )
                ], self.last_meta
            diffs = ["Easy", "Medium", "Hard", "Easy"]
            return [
                TriviaQuestion(
                    question_type="three_clue",
                    category="Science",
                    difficulty=diffs[i % len(diffs)],  # type: ignore[arg-type]
                    question=f"Identify element #{i}:",
                    clues=[f"Hard clue {i}", f"Medium clue {i}", f"Easy clue {i}"],
                    answer=f"Element {i}",
                )
                for i in range(count)
            ], self.last_meta

    async def scenario():
        hist = QuestionHistory(history_file=tmp_path / "hist_3clue.json")
        session = GameSession(ThreeClueGenerator(), hist)  # type: ignore[arg-type]
        state = await session.start(
            num_rounds=4,
            team_names=["Solo"],
            categories=["Science"],
            difficulties=["Easy", "Medium", "Hard"],
            format_mode="mixed",
        )
        if session._prefetch_task:
            await session._prefetch_task

        # Q1 (Easy 3-Clue): Ladder 10 -> 7 -> 3; solved on Clue 1 -> +10 pts (score: 10)
        assert state["question"]["current_points"] == 10
        assert state["question"]["next_clue_points"] == 7
        session.reveal_answer()
        state, fb = await session.score_question(correct=True)
        assert fb["points_delta"] == 10
        assert state["teams"][0]["score"] == 10

        # Q2 (Medium 3-Clue): Ladder 15 -> 10 -> 5; take Clue 2 -> +10 pts (score: 20)
        assert state["question"]["current_points"] == 15
        assert state["question"]["next_clue_points"] == 10
        state, _ = session.reveal_next_clue()
        assert state["question"]["current_points"] == 10
        assert state["question"]["next_clue_points"] == 5
        session.reveal_answer()
        state, fb = await session.score_question(correct=True)
        assert fb["points_delta"] == 10
        assert state["teams"][0]["score"] == 20

        # Q3 (Hard 3-Clue): Ladder 20 -> 14 -> 7; take all 3 clues -> +7 pts (score: 27)
        assert state["question"]["current_points"] == 20
        assert state["question"]["next_clue_points"] == 14
        state, _ = session.reveal_next_clue()
        assert state["question"]["current_points"] == 14
        assert state["question"]["next_clue_points"] == 7
        state, _ = session.reveal_next_clue()
        assert state["question"]["current_points"] == 7
        assert state["question"]["next_clue_points"] is None
        session.reveal_answer()
        state, fb = await session.score_question(correct=True)
        assert fb["points_delta"] == 7
        assert state["teams"][0]["score"] == 27

        # Q4 (Easy 3-Clue): Verify Clue 2 (7 pts) and Clue 3 (3 pts) -> +3 pts (score: 30)
        assert state["question"]["current_points"] == 10
        state, _ = session.reveal_next_clue()
        assert state["question"]["current_points"] == 7
        assert state["question"]["next_clue_points"] == 3
        state, _ = session.reveal_next_clue()
        assert state["question"]["current_points"] == 3
        assert state["question"]["next_clue_points"] is None
        session.reveal_answer()
        state, fb = await session.score_question(correct=True)
        assert fb["points_delta"] == 3
        assert state["teams"][0]["score"] == 30

    asyncio.run(scenario())


def test_head_to_head_winner_scoring_and_15_percent_cap(tmp_path: Path):
    class HeavyClosestGenerator:
        def __init__(self):
            self.last_meta = {"provider": "gemini", "model_used": "gemini-4-hydrogen", "grounded": False}
            self.seq = 0

        async def generate_batch(self, *, count, is_final=False, **_kwargs):
            if is_final:
                return [
                    TriviaQuestion(
                        question_type="standard",
                        category="History",
                        difficulty="Medium",
                        question="Final Showdown Question?",
                        answer="Final Showdown Answer",
                        is_final=True,
                    )
                ], self.last_meta
            out = []
            for _ in range(count * 2):
                self.seq += 1
                n = self.seq
                # Generator tries to flood 50% closest_guess questions!
                if n % 2 == 1:
                    out.append(
                        TriviaQuestion(
                            question_type="closest_guess",
                            category="Geography",
                            difficulty="Medium",
                            question=f"How many miles long is fictional river #{n}?",
                            answer=f"{1000 + n * 50}",
                            numeric_answer=float(1000 + n * 50),
                            unit="miles",
                        )
                    )
                else:
                    out.append(
                        TriviaQuestion(
                            question_type="standard",
                            category="History",
                            difficulty="Medium",
                            question=f"Distinct historical question #{n}?",
                            answer=f"Distinct historical answer {n}",
                        )
                    )
            return out, self.last_meta

    async def scenario():
        hist = QuestionHistory(history_file=tmp_path / "hist_cg.json")
        session = GameSession(HeavyClosestGenerator(), hist)  # type: ignore[arg-type]
        await session.start(
            num_rounds=10,  # 10 rounds * 2 teams = 20 turns -> 15% cap = 3 Head-to-Head max
            team_names=["Kelly", "Sam"],
            categories=["Geography", "History"],
            difficulties=["Medium"],
            format_mode="mixed",
        )
        if session._prefetch_task:
            await session._prefetch_task

        first_20 = session.regular_questions[:20]
        cg_indices = [i for i, q in enumerate(first_20) if q.question_type == "closest_guess"]

        # 1. Capped at <= 15% (3 out of 20 turns) despite 50% generator supply
        assert 1 <= len(cg_indices) <= 3
        # 2. Never opens Turn 1 (index 0) and spaced apart (no consecutive Head-to-Head)
        assert 0 not in cg_indices
        for a, b in zip(cg_indices, cg_indices[1:]):
            assert (b - a) >= 4

        # 3. Verify manual verbal winner award on a Head-to-Head turn gives points ONLY to Sam (idx 1)
        # even when Kelly (idx 0) is current_team_idx!
        first_cg_idx = cg_indices[0]
        session.question_cursor = first_cg_idx
        session.current_team_idx = 0  # Kelly's turn slot
        session.reveal_answer()  # No numeric guesses typed -> verbal host selection
        state, fb = await session.score_question(correct=True, winner_indices=[1])
        assert fb["winner_indices"] == [1]
        assert fb["points_delta"] == 15
        assert state["teams"][0]["score"] == 0   # Kelly gets 0
        assert state["teams"][1]["score"] == 15  # Sam gets 15
        assert fb["exact_match"] is False

    asyncio.run(scenario())


def test_closest_guess_exact_match_150_percent_bonus(tmp_path: Path):
    class ClosestOnlyGenerator:
        def __init__(self):
            self.last_meta = {"provider": "offline", "model_used": "offline", "grounded": False}
            self.seq = 0
            self._planned = [
                TriviaQuestion(
                    question_type="closest_guess",
                    category="Geography",
                    difficulty="Easy",
                    question="How many meters tall is the fictional Silver Spire in Zephyria?",
                    answer="100",
                    numeric_answer=100.0,
                    unit="meters",
                ),
                TriviaQuestion(
                    question_type="closest_guess",
                    category="Geography",
                    difficulty="Hard",
                    question="How many islands make up the uncharted Coral Archipelago of Vaelor?",
                    answer="250",
                    numeric_answer=250.0,
                    unit="islands",
                ),
                TriviaQuestion(
                    question_type="closest_guess",
                    category="Geography",
                    difficulty="Medium",
                    question="How many kilometers long is the frozen Boreal Canyon trench?",
                    answer="500",
                    numeric_answer=500.0,
                    unit="km",
                ),
                TriviaQuestion(
                    question_type="closest_guess",
                    category="Geography",
                    difficulty="Easy",
                    question="How many stone bridges cross the winding River Oakhaven?",
                    answer="42",
                    numeric_answer=42.0,
                    unit="bridges",
                ),
            ]

        async def generate_batch(self, *, count, is_final=False, **_kwargs):
            if is_final:
                return [
                    TriviaQuestion(
                        question_type="standard",
                        category="Science",
                        difficulty="Medium",
                        question="What is the capital city of the fictional realm of Aethelgard?",
                        answer="Solstice",
                        is_final=True,
                    )
                ], self.last_meta
            out = []
            while len(out) < count and self._planned:
                out.append(self._planned.pop(0))
            while len(out) < count:
                self.seq += 1
                n = self.seq
                out.append(
                    TriviaQuestion(
                        question_type="closest_guess",
                        category="Geography",
                        difficulty="Medium",
                        question=f"How many lighthouse steps climb Peak {n * 17 + 3}?",
                        answer=f"{600 + n * 37}",
                        numeric_answer=float(600 + n * 37),
                        unit="steps",
                    )
                )
            return out, self.last_meta

    async def scenario():
        hist = QuestionHistory(history_file=tmp_path / "hist_cg_exact.json")
        session = GameSession(ClosestOnlyGenerator(), hist)  # type: ignore[arg-type]
        await session.start(
            num_rounds=2,
            team_names=["Alpha", "Beta"],
            categories=["Geography"],
            difficulties=["Easy", "Medium", "Hard"],
            format_mode="custom",
            allowed_formats=["closest_guess"],
        )
        if session._prefetch_task:
            await session._prefetch_task

        # 1. Exact numeric match on Easy by turn owner (team 0): base 10 + 5 (exact) + 5 (turn owner) = 20
        rev1 = session.reveal_answer(guesses={0: 100, 1: 95})
        assert rev1["closest_evaluation"]["exact_match"] is True
        assert rev1["closest_evaluation"]["exact_winner_indices"] == [0]
        assert rev1["closest_evaluation"]["entries"][0]["is_exact"] is True
        assert rev1["closest_evaluation"]["entries"][1]["is_exact"] is False
        st1, fb1 = await session.score_question(correct=True, winner_indices=[0])
        assert fb1["exact_match"] is True
        assert fb1["turn_owner_bonus_applied"] is True
        assert fb1["points_delta"] == 20
        assert st1["teams"][0]["score"] == 20
        assert st1["teams"][1]["score"] == 0

        # 1b. Undo numeric exact match -> explicit exact_match=False overrides eval_exact_winners
        undone1 = session.undo_last_score()
        assert undone1["teams"][0]["score"] == 0
        assert undone1["closest_evaluation"]["exact_match"] is True
        st1_no_exact, fb1_no_exact = await session.score_question(
            correct=True, winner_indices=[0], exact_match=False
        )
        assert fb1_no_exact["exact_match"] is False
        assert fb1_no_exact["turn_owner_bonus_applied"] is True
        assert fb1_no_exact["points_delta"] == 15
        assert st1_no_exact["teams"][0]["score"] == 15

        # 1c. Undo again -> challenge_won=True on turn owner stacks challenge + turn owner (no exact)
        session.undo_last_score()
        st1_chal, fb1_chal = await session.score_question(
            correct=True, winner_indices=[0], challenge_won=True
        )
        assert fb1_chal["challenge_won"] is True
        assert fb1_chal["exact_match"] is False
        assert fb1_chal["turn_owner_bonus_applied"] is True
        assert fb1_chal["points_delta"] == 20
        assert st1_chal["teams"][0]["score"] == 20

        # 1d. Undo and restore exact_match=None automatic scoring before Turn 2
        session.undo_last_score()
        st1, fb1 = await session.score_question(correct=True, winner_indices=[0])
        assert fb1["exact_match"] is True
        assert st1["teams"][0]["score"] == 20

        # 2. Exact numeric tie on Hard (turn owner is team 1 -> gets 20 + 10 + 10 = 40; team 0 gets 20 + 10 = 30)
        rev2 = session.reveal_answer(guesses={0: 250, 1: 250})
        assert rev2["closest_evaluation"]["exact_match"] is True
        assert sorted(rev2["closest_evaluation"]["exact_winner_indices"]) == [0, 1]
        st2, fb2 = await session.score_question(correct=True, winner_indices=[0, 1])
        assert fb2["exact_match"] is True
        assert fb2["points_by_team"] == {"0": 30, "1": 40}
        assert fb2["points_delta"] == 40
        assert st2["teams"][0]["score"] == 50
        assert st2["teams"][1]["score"] == 40

        # 3. Non-exact closest guess on Medium won by stealing team (team 1, turn owner is team 0 -> base 15)
        rev3 = session.reveal_answer(guesses={0: 480, 1: 505})
        assert rev3["closest_evaluation"]["exact_match"] is False
        assert rev3["closest_evaluation"]["exact_winner_indices"] == []
        st3, fb3 = await session.score_question(correct=True, winner_indices=[1])
        assert fb3["exact_match"] is False
        assert fb3["turn_owner_bonus_applied"] is False
        assert fb3["points_delta"] == 15
        assert st3["teams"][1]["score"] == 55

        # 4. Verbal exact match on Easy stolen by team 0 (turn owner is team 1 -> base 10 + 5 exact = 15)
        session.reveal_answer()
        st4, fb4 = await session.score_question(correct=True, winner_indices=[0], exact_match=True)
        assert fb4["exact_match"] is True
        assert fb4["turn_owner_bonus_applied"] is False
        assert fb4["points_delta"] == 15
        assert st4["teams"][0]["score"] == 65

    asyncio.run(scenario())


def test_two_truths_lie_spoiler_protection_and_difficulty_scoring(tmp_path: Path):
    class TwoTruthsGenerator:
        last_meta = {"provider": "gemini", "model_used": "gemini-4-hydrogen", "grounded": False}

        async def generate_batch(self, *, count, is_final=False, **_kwargs):
            if is_final:
                return [
                    TriviaQuestion(
                        question_type="standard",
                        category="History",
                        difficulty="Hard",
                        question="Final Q?",
                        answer="Final A",
                        is_final=True,
                    )
                ], self.last_meta
            return [
                TriviaQuestion(
                    question_type="two_truths_lie",
                    category="Rodents",
                    difficulty="Hard",
                    question="Spot the lie:",
                    choices=[
                        "Naked mole-rats are nearly immune to cancer.",
                        "Capybaras are semi-aquatic mammals.",
                        "Porcupines can launch their quills ten feet.",
                    ],
                    answer="Porcupines can launch their quills ten feet.",
                    fun_fact="Porcupines cannot shoot quills; they detach on contact.",
                )
            ], self.last_meta

    async def scenario():
        hist = QuestionHistory(history_file=tmp_path / "hist_ttl.json")
        session = GameSession(TwoTruthsGenerator(), hist)  # type: ignore[arg-type]
        state = await session.start(
            num_rounds=1,
            team_names=["Detectives"],
            categories=["Rodents"],
            difficulties=["Hard"],
            format_mode="mixed",
        )
        if session._prefetch_task:
            await session._prefetch_task

        q = state["question"]
        assert q["question_type"] == "two_truths_lie"
        assert len(q["choices"]) == 3
        assert q["current_points"] == 20
        assert "answer" not in q

        revealed = session.reveal_answer()
        assert revealed["question"]["answer"] == "Porcupines can launch their quills ten feet."

        state, fb = await session.score_question(correct=False)
        assert fb["is_correct"] is False
        assert state["teams"][0]["score"] == 0

        # Simulate Google It challenge overturn: undo 0-pt ruling and award +50% bonus (20 -> 30)
        reverted = session.undo_last_score()
        assert reverted["revealed"] is True
        state, fb = await session.score_question(correct=True, challenge_won=True)
        assert fb["is_correct"] is True
        assert fb["challenge_won"] is True
        assert fb["points_delta"] == 30
        assert state["teams"][0]["score"] == 30

    asyncio.run(scenario())


def test_rapid_fire_blitz_spoiler_protection_step_scoring_and_undo(tmp_path: Path):
    class BlitzGenerator:
        last_meta = {"provider": "gemini", "model_used": "gemini-4-hydrogen", "grounded": False}

        async def generate_batch(self, *, count, is_final=False, **_kwargs):
            if is_final:
                return [
                    TriviaQuestion(
                        question_type="standard",
                        category="History",
                        difficulty="Hard",
                        question="Final Q?",
                        answer="Final A",
                        is_final=True,
                    )
                ], self.last_meta
            return [
                TriviaQuestion(
                    question_type="rapid_fire_blitz",
                    category="The Color Yellow",
                    difficulty="Medium",  # +4 pts per hit
                    question="Lightning Round: Yellow!",
                    clues=[
                        "Yellow fruit monkeys love?",
                        "Yellow Springfield family?",
                        "Sun-tracking yellow flower?",
                        "True or False: Yellow + blue = green.",
                    ],
                    choices=["Banana", "The Simpsons", "Sunflower", "True"],
                    answer="Banana • The Simpsons • Sunflower • True",
                    fun_fact="Bananas are technically berries.",
                )
            ], self.last_meta

    async def scenario():
        hist = QuestionHistory(history_file=tmp_path / "hist_blitz.json")
        session = GameSession(BlitzGenerator(), hist)  # type: ignore[arg-type]
        state = await session.start(
            num_rounds=1,
            team_names=["Sprinters"],
            categories=["The Color Yellow"],
            difficulties=["Medium"],
            format_mode="mixed",
        )
        if session._prefetch_task:
            await session._prefetch_task

        q = state["question"]
        assert q["question_type"] == "rapid_fire_blitz"
        # Strict spoiler protection: choices and blitz.answers are empty until reveal
        assert q["choices"] == []
        assert q["blitz"]["answers"] == []
        assert q["blitz"]["current_answer"] is None
        assert q["blitz"]["points_per_hit"] == 4
        assert "answer" not in q

        # Prompt 1: reveal -> hit (+4)
        state, ans1 = session.reveal_blitz_prompt()
        assert ans1 == "Banana"
        assert state["question"]["blitz"]["current_answer"] == "Banana"
        assert state["question"]["blitz"]["answers"] == []
        state, meta1 = session.grade_blitz_prompt(got_it=True)
        assert meta1["completed"] is False
        assert meta1["hits"] == 1
        assert meta1["total_points"] == 4

        # Prompt 2: pass (0)
        state, meta2 = session.grade_blitz_prompt(got_it=False, passed=True)
        assert meta2["outcome"] == "pass"
        assert meta2["completed"] is False

        # Prompt 3: hit (+4 -> 8)
        assert state["question"]["blitz"]["current_is_true_false"] is False
        session.reveal_blitz_prompt()
        state, meta3 = session.grade_blitz_prompt(got_it=True)
        assert meta3["hits"] == 2
        assert meta3["total_points"] == 8

        # Prompt 4 is True/False: flagged without leaking answer, and graded directly via chosen_answer
        assert state["question"]["blitz"]["current_is_true_false"] is True
        assert state["question"]["blitz"]["current_answer"] is None
        assert state["question"]["blitz"]["answers"] == []

        # Simulate timeout on Prompt 4 -> reveals full recap with 2 hits (8 pts)
        revealed = session.reveal_answer()
        assert revealed["revealed"] is True
        assert revealed["question"]["blitz"]["results"] == ["hit", "pass", "hit", "timeout"]
        assert revealed["question"]["blitz"]["answers"] == ["Banana", "The Simpsons", "Sunflower", "True"]
        assert revealed["question"]["current_points"] == 8

        # Host locks in score with an override (e.g., toggled prompt 4 to hit -> 3 hits = 12 pts)
        state, fb = await session.score_question(correct=True, blitz_hits=3)
        assert fb["is_correct"] is True
        assert fb["points_delta"] == 12
        assert state["teams"][0]["score"] == 12
        assert state["phase"] == "final_wagers"

        # Undo rolls back cleanly to the revealed blitz recap
        undone = session.undo_last_score()
        assert undone["phase"] == "playing"
        assert undone["revealed"] is True
        assert undone["teams"][0]["score"] == 0
        assert undone["question"]["blitz"]["hits"] == 2

    asyncio.run(scenario())


def test_custom_subset_two_truths_and_blitz_not_throttled(tmp_path: Path):
    class CustomTtlBlitzGenerator:
        def __init__(self):
            self.last_meta = {"provider": "gemini", "model_used": "gemini-4-hydrogen", "grounded": False}
            self.seq = 0
            self.calls = []

        async def generate_batch(self, *, count, is_final=False, **kwargs):
            self.calls.append((count, is_final, kwargs.get("allowed_formats")))
            if is_final:
                return [
                    TriviaQuestion(
                        question_type="standard",
                        category="History",
                        difficulty="Medium",
                        question="Final Q?",
                        answer="Final A",
                        is_final=True,
                    )
                ], self.last_meta
            out = []
            # Inject a leaked standard question first to verify defense-in-depth rejection
            self.seq += 1
            out.append(
                TriviaQuestion(
                    question_type="standard",
                    category="History",
                    difficulty="Medium",
                    question=f"Leaked standard #{self.seq}?",
                    answer=f"Leaked answer {self.seq}",
                )
            )
            for idx in range(count):
                self.seq += 1
                n = self.seq
                if idx % 2 == 0:
                    out.append(
                        TriviaQuestion(
                            question_type="two_truths_lie",
                            category="Science",
                            difficulty="Medium",
                            question=f"Spot the lie #{n}:",
                            choices=[f"Truth A {n}", f"Truth B {n}", f"Lie C {n}"],
                            answer=f"Lie C {n}",
                        )
                    )
                else:
                    out.append(
                        TriviaQuestion(
                            question_type="rapid_fire_blitz",
                            category="Science",
                            difficulty="Medium",
                            question=f"Lightning Round #{n}!",
                            clues=[f"P1 {n}?", f"P2 {n}?", f"P3 {n}?", f"P4 {n}?"],
                            choices=[f"A1 {n}", f"A2 {n}", f"A3 {n}", f"A4 {n}"],
                            answer=f"A1 {n} • A2 {n} • A3 {n} • A4 {n}",
                        )
                    )
            return out, self.last_meta

    async def scenario():
        hist = QuestionHistory(history_file=tmp_path / "hist_ttl_blitz.json")
        gen = CustomTtlBlitzGenerator()
        session = GameSession(gen, hist)  # type: ignore[arg-type]
        await session.start(
            num_rounds=5,
            team_names=["Team A", "Team B"],
            categories=["Science", "History"],
            difficulties=["Medium"],
            format_mode="mixed",
            allowed_formats=["two_truths_lie", "rapid_fire_blitz"],
        )
        if session._prefetch_task:
            await session._prefetch_task

        active = session.regular_questions[:10]
        assert len(active) == 10
        types = [q.question_type for q in active]
        assert set(types) == {"two_truths_lie", "rapid_fire_blitz"}
        assert types.count("rapid_fire_blitz") > 1
        assert all(
            allowed == ["two_truths_lie", "rapid_fire_blitz"]
            for _, is_fin, allowed in gen.calls
            if not is_fin
        )

    asyncio.run(scenario())


def test_custom_subset_blitz_and_closest_guess_no_starvation_and_standard_final(tmp_path: Path):
    class BlitzClosestGenerator:
        def __init__(self):
            self.last_meta = {"provider": "gemini", "model_used": "gemini-4-hydrogen", "grounded": False}
            self.seq = 0

        async def generate_batch(self, *, count, is_final=False, **_kwargs):
            if is_final:
                return [
                    TriviaQuestion(
                        question_type="standard",
                        category="Geography",
                        difficulty="Hard",
                        question="Final Standard Q?",
                        answer="Final Standard A",
                        is_final=True,
                    )
                ], self.last_meta
            out = []
            for idx in range(count):
                self.seq += 1
                n = self.seq
                if idx % 2 == 0:
                    out.append(
                        TriviaQuestion(
                            question_type="rapid_fire_blitz",
                            category="Geography",
                            difficulty="Medium",
                            question=f"Blitz Round #{n}!",
                            clues=[f"Q1 {n}?", f"Q2 {n}?", f"Q3 {n}?", f"Q4 {n}?"],
                            choices=[f"A1 {n}", f"A2 {n}", f"A3 {n}", f"A4 {n}"],
                            answer=f"A1 {n} • A2 {n} • A3 {n} • A4 {n}",
                        )
                    )
                else:
                    out.append(
                        TriviaQuestion(
                            question_type="closest_guess",
                            category="Geography",
                            difficulty="Medium",
                            question=f"How tall is peak #{n} in feet?",
                            answer=f"{10000 + n * 100} feet",
                            numeric_answer=float(10000 + n * 100),
                            unit="feet",
                        )
                    )
            return out, self.last_meta

    async def scenario():
        hist = QuestionHistory(history_file=tmp_path / "hist_blitz_cg.json")
        session = GameSession(BlitzClosestGenerator(), hist)  # type: ignore[arg-type]
        await session.start(
            num_rounds=5,
            team_names=["Team A", "Team B"],
            categories=["Geography"],
            difficulties=["Medium"],
            format_mode="mixed",
            allowed_formats=["rapid_fire_blitz", "closest_guess"],
        )
        if session._prefetch_task:
            await session._prefetch_task

        active = session.regular_questions[:10]
        assert len(active) == 10
        types = [q.question_type for q in active]
        assert set(types) == {"rapid_fire_blitz", "closest_guess"}
        assert types.count("rapid_fire_blitz") > 1
        assert types.count("closest_guess") > 1
        assert session.final_question is not None
        assert session.final_question.question_type == "standard"

    asyncio.run(scenario())


def test_session_score_requires_reveal_and_supports_final_undo_and_adjust_preservation(
    tmp_path: Path,
):
    import pytest

    async def scenario():
        hist = QuestionHistory(history_file=tmp_path / "hist_guards.json")
        gen = FakeGenerator()
        session = GameSession(gen, hist)  # type: ignore[arg-type]
        await session.start(
            num_rounds=1,
            team_names=["Alpha", "Beta"],
            categories=["Science"],
            difficulties=["Medium"],
            format_mode="classic",
        )
        if session._prefetch_task:
            await session._prefetch_task

        # Scoring before reveal is rejected
        with pytest.raises(ValueError, match="revealed"):
            await session.score_question(correct=True)

        # Reveal is idempotent
        st1 = session.reveal_answer()
        st2 = session.reveal_answer()
        assert st1["revealed"] is True and st2["revealed"] is True

        # Score Turn 1, then manually adjust Beta +5, then Undo: Beta's +5 adjustment persists
        await session.score_question(correct=True)
        session.adjust_score(1, 5)
        reverted = session.undo_last_score()
        assert reverted["teams"][0]["score"] == 0
        assert reverted["teams"][1]["score"] == 5

        # Complete both turns and enter Final
        await session.score_question(correct=True)
        session.reveal_answer()
        await session.score_question(correct=True)
        await session.submit_final_wagers({0: 5, 1: 5})
        session.reveal_final_answer()

        # Missing team index rejected
        with pytest.raises(ValueError, match="Missing final round results"):
            session.score_final_round({0: True})

        won = session.score_final_round({0: True, 1: False})
        assert won["phase"] == "winner"
        assert won["can_undo_score"] is True
        assert won["final_results"] == {0: True, 1: False}

        # Undo from winner returns cleanly to final_answer
        back = session.undo_last_score()
        assert back["phase"] == "final_answer"
        assert back["final_revealed"] is True

    asyncio.run(scenario())
