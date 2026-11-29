"""Tests for the upgraded category-tagged, multi-format offline question bank."""

from __future__ import annotations

import json
from collections import Counter, defaultdict

from src.ai.fallback_bank import DIFFICULTY_FILES, load_fallback_questions
from src.ai.schemas import LLMQuestionItem, normalize_question
from src.config import ASSETS_DIR
from src.game.categories import ALL_CATEGORIES


def test_bundled_offline_bank_covers_all_42_categories_and_formats():
    matrix = defaultdict(Counter)
    total = 0

    for diff, filename in DIFFICULTY_FILES.items():
        path = ASSETS_DIR / filename
        assert path.exists(), f"Missing {path}"
        items = json.loads(path.read_text(encoding="utf-8"))
        assert len(items) >= 210
        for raw in items:
            assert raw["category"] in ALL_CATEGORIES, f"Unknown category: {raw['category']}"
            assert raw["difficulty"] == diff
            norm = normalize_question(LLMQuestionItem(**raw), source="default", model_used="offline-bank")
            assert norm is not None
            assert norm.question_type == raw["question_type"], (
                f"Downgraded {raw['question_type']} -> {norm.question_type}: {raw['question']}"
            )
            matrix[(raw["category"], diff)][raw["question_type"]] += 1
            total += 1

    assert total >= 800
    for cat in ALL_CATEGORIES:
        for diff in ("Easy", "Medium", "Hard"):
            counts = matrix[(cat, diff)]
            assert counts["standard"] >= 2, f"Missing standard in ({cat}, {diff})"
            assert counts["multiple_choice"] >= 1, f"Missing multiple_choice in ({cat}, {diff})"
            assert counts["three_clue"] >= 1, f"Missing three_clue in ({cat}, {diff})"
            assert counts["closest_guess"] >= 1, f"Missing closest_guess in ({cat}, {diff})"


def test_offline_bank_filters_by_drafted_categories_and_mixed_format():
    drafted = ["Cycling", "Wine", "France & French Culture"]
    qs = load_fallback_questions(
        ["Easy", "Medium", "Hard"],
        count=12,
        categories=drafted,
        format_mode="mixed",
    )
    assert len(qs) == 12
    assert all(q.category in drafted for q in qs)
    q_types = {q.question_type for q in qs}
    assert "standard" in q_types
    assert "multiple_choice" in q_types
    assert "three_clue" in q_types
    assert "closest_guess" in q_types


def test_offline_bank_classic_mode_and_final_question_return_standard_only():
    classic_qs = load_fallback_questions(
        ["Easy", "Medium", "Hard"],
        count=6,
        categories=["Knitting", "Pets"],
        format_mode="classic",
    )
    assert len(classic_qs) == 6
    assert all(q.category in {"Knitting", "Pets"} for q in classic_qs)
    assert all(q.question_type == "standard" for q in classic_qs)

    final_qs = load_fallback_questions(
        ["Medium", "Hard"],
        count=1,
        categories=["France & French Culture"],
        format_mode="mixed",
        is_final=True,
    )
    assert len(final_qs) == 1
    assert final_qs[0].category == "France & French Culture"
    assert final_qs[0].question_type == "standard"
    assert final_qs[0].is_final is True
    assert not final_qs[0].clues and not final_qs[0].choices
