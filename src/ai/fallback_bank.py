"""Offline fallback question bank loader using assets/questions_*.json."""

from __future__ import annotations

import json
import logging
import random
from collections import defaultdict
from pathlib import Path
from typing import Optional, Sequence

from src.ai.history import QuestionHistory, SessionQuestionGuard, signature_from_question
from src.ai.prompts import ALL_QUESTION_FORMATS, FORMAT_MIX_WEIGHTS, resolve_allowed_formats
from src.ai.schemas import DifficultyLevel, LLMQuestionItem, TriviaQuestion, normalize_question
from src.config import ASSETS_DIR

logger = logging.getLogger("trivia_royale.fallback_bank")

DIFFICULTY_FILES: dict[str, str] = {
    "Easy": "questions_easy.json",
    "Medium": "questions_medium.json",
    "Hard": "questions_hard.json",
}

_VALID_Q_TYPES = {
    "standard",
    "multiple_choice",
    "three_clue",
    "two_truths_lie",
    "rapid_fire_blitz",
    "closest_guess",
}


def _pick_round_robin_by_category(
    items: list[TriviaQuestion],
    limit: int,
    preferred_cats: list[str],
) -> list[TriviaQuestion]:
    """Select up to `limit` items spread evenly across categories."""
    if limit <= 0 or not items:
        return []
    by_cat: dict[str, list[TriviaQuestion]] = defaultdict(list)
    for q in items:
        by_cat[q.category.lower()].append(q)
    for bucket in by_cat.values():
        random.shuffle(bucket)

    ordered_keys: list[str] = []
    if preferred_cats:
        shuffled_pref = list(preferred_cats)
        random.shuffle(shuffled_pref)
        for cat_low in shuffled_pref:
            if cat_low in by_cat and cat_low not in ordered_keys:
                ordered_keys.append(cat_low)
    remaining_keys = [k for k in by_cat if k not in ordered_keys]
    random.shuffle(remaining_keys)
    ordered_keys.extend(remaining_keys)

    picked: list[TriviaQuestion] = []
    while len(picked) < limit and ordered_keys:
        next_keys: list[str] = []
        for k in ordered_keys:
            if len(picked) >= limit:
                break
            bucket = by_cat[k]
            if bucket:
                picked.append(bucket.pop())
                if bucket:
                    next_keys.append(k)
        ordered_keys = next_keys
    return picked


def _select_balanced(
    candidates: list[TriviaQuestion],
    limit: int,
    *,
    format_mode: str,
    allowed_formats: Optional[Sequence[str]] = None,
    is_final: bool,
    preferred_cats: list[str],
) -> list[TriviaQuestion]:
    """Pick `limit` questions respecting enabled format ratios and category spread."""
    if limit <= 0 or not candidates:
        return []
    enabled = ("standard",) if is_final else resolve_allowed_formats(format_mode, allowed_formats)  # type: ignore[arg-type]
    if is_final or len(enabled) <= 1:
        return _pick_round_robin_by_category(candidates, limit, preferred_cats)

    by_type: dict[str, list[TriviaQuestion]] = {qt: [] for qt in ALL_QUESTION_FORMATS}
    for q in candidates:
        by_type.setdefault(q.question_type, []).append(q)

    enabled_set = set(enabled)
    is_full_mix = len(enabled) == len(ALL_QUESTION_FORMATS)

    if is_full_mix:
        # Target ratios for Mixed Mode: ~30% standard, ~18% MC, ~16% 3-clue, ~14% TTL, ~10% blitz, ~12% closest
        targets: dict[str, int] = {
            "closest_guess": max(1, round(limit * 0.12)) if (limit >= 4 and by_type["closest_guess"]) else 0,
            "rapid_fire_blitz": max(1, round(limit * 0.10)) if (limit >= 4 and by_type["rapid_fire_blitz"]) else 0,
            "two_truths_lie": max(1, round(limit * 0.14)) if (limit >= 4 and by_type["two_truths_lie"]) else 0,
            "multiple_choice": max(1, round(limit * 0.18)) if (limit >= 2 and by_type["multiple_choice"]) else 0,
            "three_clue": max(1, round(limit * 0.16)) if (limit >= 3 and by_type["three_clue"]) else 0,
        }
        max_specialty = max(0, limit - 1) if (limit >= 2 and by_type["standard"]) else limit
        trim_order = [
            "closest_guess",
            "rapid_fire_blitz",
            "two_truths_lie",
            "three_clue",
            "multiple_choice",
        ]
        random.shuffle(trim_order)
        while sum(targets.values()) > max_specialty:
            trimmed = False
            for qt in trim_order:
                if targets[qt] > 0 and sum(targets.values()) > max_specialty:
                    targets[qt] -= 1
                    trimmed = True
            if not trimmed:
                break
        targets["standard"] = max(0, limit - sum(targets.values()))
        pick_order = (
            "closest_guess",
            "rapid_fire_blitz",
            "two_truths_lie",
            "multiple_choice",
            "three_clue",
            "standard",
        )
    else:
        available_types = [qt for qt in enabled if by_type.get(qt)]
        if len(available_types) <= 1:
            return _pick_round_robin_by_category(candidates, limit, preferred_cats)
        total_weight = sum(FORMAT_MIX_WEIGHTS.get(qt, 15) for qt in available_types)
        anchor = "standard" if "standard" in available_types else available_types[0]
        non_anchor = [qt for qt in available_types if qt != anchor]
        targets = {qt: 0 for qt in ALL_QUESTION_FORMATS}
        for qt in non_anchor:
            share = FORMAT_MIX_WEIGHTS.get(qt, 15) / total_weight
            targets[qt] = max(1, round(limit * share)) if limit >= 2 else 0
        max_non_anchor = max(0, limit - 1) if limit >= 2 else limit
        trim_order = list(non_anchor)
        random.shuffle(trim_order)
        while sum(targets[qt] for qt in non_anchor) > max_non_anchor:
            trimmed = False
            for qt in trim_order:
                if targets[qt] > 0 and sum(targets[k] for k in non_anchor) > max_non_anchor:
                    targets[qt] -= 1
                    trimmed = True
            if not trimmed:
                break
        targets[anchor] = max(0, limit - sum(targets[qt] for qt in non_anchor))
        pick_order = tuple(non_anchor) + (anchor,)

    chosen: list[TriviaQuestion] = []
    chosen_ids: set[str] = set()

    for q_type in pick_order:
        if q_type not in enabled_set:
            continue
        target = targets.get(q_type, 0)
        if target <= 0:
            continue
        picks = _pick_round_robin_by_category(by_type[q_type], target, preferred_cats)
        for q in picks:
            if q.id not in chosen_ids:
                chosen.append(q)
                chosen_ids.add(q.id)

    if len(chosen) < limit:
        leftovers = [q for q in candidates if q.id not in chosen_ids]
        extra = _pick_round_robin_by_category(leftovers, limit - len(chosen), preferred_cats)
        chosen.extend(extra)

    random.shuffle(chosen)
    return chosen[:limit]


def load_fallback_questions(
    difficulties: Sequence[str],
    count: int,
    *,
    categories: Sequence[str] = (),
    format_mode: str = "classic",
    allowed_formats: Optional[Sequence[str]] = None,
    assets_dir: Optional[Path] = None,
    history: Optional[QuestionHistory] = None,
    session_seen_fps: Optional[set[str]] = None,
    is_final: bool = False,
) -> list[TriviaQuestion]:
    """Load, clean, filter, deduplicate, and balance questions from bundled JSON banks."""
    base = assets_dir or ASSETS_DIR
    chosen_diffs = [d for d in difficulties if d in DIFFICULTY_FILES]
    if not chosen_diffs:
        chosen_diffs = ["Medium"]

    enabled_formats = ("standard",) if is_final else resolve_allowed_formats(format_mode, allowed_formats)  # type: ignore[arg-type]
    enabled_set = set(enabled_formats)
    requested_cats = [c.strip().lower() for c in categories if (c or "").strip()]
    requested_cat_set = set(requested_cats)

    pool: list[TriviaQuestion] = []
    for diff in chosen_diffs:
        file_path = base / DIFFICULTY_FILES[diff]
        if not file_path.exists():
            logger.warning("Default question bank file missing: %s", file_path)
            continue
        try:
            with file_path.open("r", encoding="utf-8") as f:
                raw_items = json.load(f)
            if not isinstance(raw_items, list):
                continue
            for raw in raw_items:
                if not isinstance(raw, dict):
                    continue
                q_text = str(raw.get("question") or "").strip()
                a_text = str(raw.get("answer") or "").strip()
                if not q_text or not a_text:
                    continue

                raw_q_type = str(raw.get("question_type") or "standard").strip()
                if raw_q_type not in _VALID_Q_TYPES:
                    raw_q_type = "standard"
                # Never strip clues/choices off a specialty question to fake a standard/final Q&A
                if raw_q_type not in enabled_set:
                    continue

                raw_cat = str(raw.get("category") or "Classic Bank").strip() or "Classic Bank"
                raw_clues = raw.get("clues") if isinstance(raw.get("clues"), list) else []
                raw_choices = raw.get("choices") if isinstance(raw.get("choices"), list) else []
                raw_acc = (
                    raw.get("acceptable_answers")
                    if isinstance(raw.get("acceptable_answers"), list)
                    else []
                )
                raw_num = raw.get("numeric_answer")
                raw_unit = raw.get("unit")
                raw_fact = str(raw.get("fun_fact") or "").strip()

                typed_diff: DifficultyLevel = (
                    diff if diff in ("Easy", "Medium", "Hard") else "Medium"  # type: ignore[assignment]
                )
                item = LLMQuestionItem(
                    question_type=raw_q_type,  # type: ignore[arg-type]
                    category=raw_cat,
                    difficulty=typed_diff,
                    question=q_text,
                    clues=[str(c) for c in raw_clues if str(c).strip()],
                    choices=[str(c) for c in raw_choices if str(c).strip()],
                    answer=a_text,
                    numeric_answer=float(raw_num) if isinstance(raw_num, (int, float)) else None,
                    unit=str(raw_unit).strip() if raw_unit else None,
                    acceptable_answers=[str(a) for a in raw_acc if str(a).strip()],
                    fun_fact=raw_fact,
                )
                normalized = normalize_question(
                    item,
                    source="default",
                    model_used="offline-bank",
                    grounded=False,
                    is_final=is_final,
                )
                if normalized and normalized.question_type in enabled_set:
                    pool.append(normalized)
        except Exception as exc:
            logger.warning("Failed reading default bank %s: %s", file_path, exc)

    if not pool:
        return []

    random.shuffle(pool)
    seen_fps = session_seen_fps if session_seen_fps is not None else set()
    session_guard = seen_fps if isinstance(seen_fps, SessionQuestionGuard) else None

    def _partition_tier(items: list[TriviaQuestion]) -> tuple[list[TriviaQuestion], list[TriviaQuestion]]:
        unseen_list: list[TriviaQuestion] = []
        seen_list: list[TriviaQuestion] = []
        seen_local_fps: set[str] = set()
        for q in items:
            fp = signature_from_question(q).q_fp
            if fp in seen_local_fps:
                continue
            seen_local_fps.add(fp)
            in_session = (
                session_guard.check(q)[0] if session_guard is not None else (fp in seen_fps)
            )
            in_history = history.is_duplicate_question(q) if history else False
            if in_session or in_history:
                seen_list.append(q)
                continue
            unseen_list.append(q)
        return unseen_list, seen_list

    if requested_cat_set:
        matched_pool = [q for q in pool if q.category.lower() in requested_cat_set]
        other_pool = [q for q in pool if q.category.lower() not in requested_cat_set]
    else:
        matched_pool = pool
        other_pool = []

    matched_unseen, matched_seen = _partition_tier(matched_pool)

    selected: list[TriviaQuestion] = []
    selected_guard = SessionQuestionGuard()
    selected_ids: set[str] = set()

    def _pull_from(tier: list[TriviaQuestion], *, allow_session_repeat: bool = False) -> None:
        if len(selected) >= count or not tier:
            return
        rejected_ids: set[str] = set()
        while len(selected) < count:
            eligible: list[TriviaQuestion] = []
            for q in tier:
                if q.id in selected_ids or q.id in rejected_ids:
                    continue
                if not allow_session_repeat:
                    fp = signature_from_question(q).q_fp
                    in_session = (
                        session_guard.check(q)[0] if session_guard is not None else (fp in seen_fps)
                    )
                    if in_session or selected_guard.check(q)[0]:
                        rejected_ids.add(q.id)
                        continue
                eligible.append(q)
            if not eligible:
                break
            picks = _select_balanced(
                eligible,
                count - len(selected),
                format_mode=format_mode,
                allowed_formats=enabled_formats,
                is_final=is_final,
                preferred_cats=requested_cats,
            )
            if not picks:
                break
            added_any = False
            for q in picks:
                if len(selected) >= count:
                    break
                if q.id in selected_ids or q.id in rejected_ids:
                    continue
                if not allow_session_repeat and selected_guard.check(q)[0]:
                    rejected_ids.add(q.id)
                    continue
                selected.append(q)
                selected_ids.add(q.id)
                selected_guard.register(q)
                added_any = True
            if not added_any:
                break

    # Priority: 1) Unseen in drafted categories, 2) Seen-in-history (not this session) in drafted categories,
    # 3) Unseen in remaining categories (partitioned lazily), 4) Remaining fallbacks
    _pull_from(matched_unseen)
    _pull_from(matched_seen)
    other_unseen: list[TriviaQuestion] = []
    other_seen: list[TriviaQuestion] = []
    if len(selected) < count and other_pool:
        other_unseen, other_seen = _partition_tier(other_pool)
        _pull_from(other_unseen)
        _pull_from(other_seen)
    if len(selected) < count:
        _pull_from(matched_seen, allow_session_repeat=True)
        _pull_from(other_seen, allow_session_repeat=True)

    for q in selected:
        if q.question_type == "two_truths_lie" and len(q.choices) == 3:
            random.shuffle(q.choices)

    return selected
