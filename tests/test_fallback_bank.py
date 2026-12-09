"""Tests for the upgraded category-tagged, multi-format offline question bank."""

from __future__ import annotations

import json
from collections import Counter, defaultdict
from pathlib import Path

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
            assert counts["two_truths_lie"] >= 1, f"Missing two_truths_lie in ({cat}, {diff})"
            assert counts["rapid_fire_blitz"] >= 1, f"Missing rapid_fire_blitz in ({cat}, {diff})"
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


def test_offline_bank_supports_two_truths_lie_and_blitz_in_mixed_only(tmp_path: Path):
    from scripts.bank_tool import validate_and_merge_batch

    for diff in ("Easy", "Medium", "Hard"):
        (tmp_path / DIFFICULTY_FILES[diff]).write_text("[]\n", encoding="utf-8")

    seed_items = [
        {
            "question_type": "standard",
            "category": "Knitting",
            "difficulty": "Easy",
            "question": "What small rubber or plastic caps keep stitches from slipping off needle tips during a break?",
            "clues": [],
            "choices": [],
            "answer": "Point protectors",
            "numeric_answer": None,
            "unit": None,
            "acceptable_answers": ["Needle stoppers", "Tip protectors"],
            "fun_fact": "Point protectors also prevent sharp needle tips from poking through project bags.",
        },
        {
            "question_type": "two_truths_lie",
            "category": "Knitting",
            "difficulty": "Easy",
            "question": "Spot the lie:",
            "clues": [],
            "choices": [
                "Knit and purl are the two foundational stitches of knitting.",
                "Circular needles are joined by a flexible cable.",
                "All knitting yarn must be spun from pure titanium wire.",
            ],
            "answer": "All knitting yarn must be spun from pure titanium wire.",
            "numeric_answer": None,
            "unit": None,
            "acceptable_answers": [],
            "fun_fact": "Knitting yarn is typically spun from wool, cotton, alpaca, silk, or acrylic.",
        },
        {
            "question_type": "rapid_fire_blitz",
            "category": "Knitting",
            "difficulty": "Easy",
            "question": "Lightning Round: Knitting!",
            "clues": [
                "Tool pair used to knit?",
                "Soft fiber from sheep?",
                "Basic stitch opposite of purl?",
                "Wound ball of yarn shape?",
                "True or False: Crochet uses one hook.",
                "Warm knitted neck wrap?",
            ],
            "choices": ["Needles", "Wool", "Knit", "Skein", "True", "Scarf"],
            "answer": "Needles • Wool • Knit • Skein • True • Scarf",
            "numeric_answer": None,
            "unit": None,
            "acceptable_answers": [],
            "fun_fact": "A center-pull yarn cake lets you knit without the ball rolling across the floor.",
        },
    ]
    ok, report = validate_and_merge_batch(seed_items, assets_dir=tmp_path, dry_run=False)
    assert ok is True, report

    classic = load_fallback_questions(
        ["Easy"], count=5, categories=["Knitting"], format_mode="classic", assets_dir=tmp_path
    )
    assert [q.question_type for q in classic] == ["standard"]

    mixed = load_fallback_questions(
        ["Easy"], count=3, categories=["Knitting"], format_mode="mixed", assets_dir=tmp_path
    )
    assert {q.question_type for q in mixed} == {
        "standard",
        "two_truths_lie",
        "rapid_fire_blitz",
    }


def test_offline_bank_preserves_distinct_ttl_with_shared_headers_and_shuffles_slots():
    # Hard offline bank shares "Find the false statement:" across all 42 TTL entries;
    # ensure deduplication uses full statement signatures rather than collapsing them to 1.
    hard_mixed = load_fallback_questions(["Hard"], count=25, format_mode="mixed")
    hard_ttl = [q for q in hard_mixed if q.question_type == "two_truths_lie"]
    assert len(hard_ttl) >= 3

    lie_indices: set[int] = set()
    for _ in range(12):
        batch = load_fallback_questions(["Easy", "Medium", "Hard"], count=30, format_mode="mixed")
        for q in batch:
            if q.question_type == "two_truths_lie":
                assert len(q.choices) == 3
                assert q.answer in q.choices
                lie_indices.add(q.choices.index(q.answer))
            elif q.question_type == "rapid_fire_blitz":
                assert len(q.clues) == len(q.choices) == 6
                assert " • ".join(q.choices) == q.answer
    assert lie_indices == {0, 1, 2}


def test_offline_bank_respects_custom_allowed_formats_subset():
    subset = ["standard", "three_clue", "two_truths_lie"]
    qs = load_fallback_questions(
        ["Easy", "Medium", "Hard"],
        count=12,
        categories=["History", "Movies", "General Science"],
        format_mode="mixed",
        allowed_formats=subset,
    )
    assert len(qs) == 12
    q_types = {q.question_type for q in qs}
    assert q_types <= set(subset)
    assert "multiple_choice" not in q_types
    assert "rapid_fire_blitz" not in q_types
    assert "closest_guess" not in q_types
    assert len(q_types) >= 2

    # Final question always remains standard even when standard isn't in allowed_formats
    final_qs = load_fallback_questions(
        ["Medium"],
        count=1,
        categories=["History"],
        format_mode="mixed",
        allowed_formats=["multiple_choice", "three_clue"],
        is_final=True,
    )
    assert len(final_qs) == 1
    assert final_qs[0].question_type == "standard"
