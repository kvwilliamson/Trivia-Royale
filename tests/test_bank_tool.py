"""Tests for scripts/bank_tool.py audit, weighted planning, validation, and atomic merges."""

from __future__ import annotations

import json
from pathlib import Path

from scripts.bank_tool import (
    audit_banks,
    export_avoid_list,
    plan_additions,
    validate_and_merge_batch,
)
from src.ai.fallback_bank import DIFFICULTY_FILES
from src.game.categories import ALL_CATEGORIES


def _seed_mini_banks(tmp_path: Path) -> Path:
    easy = [
        {
            "question_type": "standard",
            "category": "Cycling",
            "difficulty": "Easy",
            "question": "What color jersey is worn by the overall leader of the Tour de France?",
            "clues": [],
            "choices": [],
            "answer": "Yellow",
            "numeric_answer": None,
            "unit": None,
            "acceptable_answers": ["Yellow jersey", "Maillot jaune"],
            "fun_fact": "The yellow jersey debuted in 1919 to match the yellow paper of race sponsor L'Auto.",
        }
    ]
    medium = [
        {
            "question_type": "closest_guess",
            "category": "Geography",
            "difficulty": "Medium",
            "question": "Approximately how tall is Mount Everest above sea level in feet?",
            "clues": [],
            "choices": [],
            "answer": "29,032 feet",
            "numeric_answer": 29032,
            "unit": "feet",
            "acceptable_answers": ["29032"],
            "fun_fact": "Nepal and China jointly announced the revised 29,031.7-foot elevation in December 2020.",
        }
    ]
    hard = [
        {
            "question_type": "three_clue",
            "category": "Wine",
            "difficulty": "Hard",
            "question": "Name this French wine region:",
            "clues": [
                "Its steep terraced vineyards cling to granite hills along the northern Rhone Valley.",
                "Syrah is the sole red grape permitted in its flagship Cote-Rotie appellation.",
                "Its name translates to roasted slope in English.",
            ],
            "choices": [],
            "answer": "Côte-Rôtie",
            "numeric_answer": None,
            "unit": None,
            "acceptable_answers": ["Cote-Rotie"],
            "fun_fact": "Some Côte-Rôtie growers co-ferment small amounts of white Viognier with Syrah to stabilize color and lift aromatics.",
        }
    ]
    for diff, rows in (("Easy", easy), ("Medium", medium), ("Hard", hard)):
        (tmp_path / DIFFICULTY_FILES[diff]).write_text(
            json.dumps(rows, indent=2, ensure_ascii=False) + "\n",
            encoding="utf-8",
        )
    return tmp_path


def test_audit_and_weighted_plan_hit_exact_ratios():
    audit = audit_banks()
    assert audit["total"] >= 800
    assert not audit["unknown_categories"]

    plan = plan_additions(audit["matrix"], target_total=500)
    assert plan["target_total"] == 500
    assert sum(plan["by_type"].values()) == 500
    assert plan["by_type"] == {
        "standard": 150,
        "multiple_choice": 90,
        "three_clue": 80,
        "two_truths_lie": 70,
        "rapid_fire_blitz": 50,
        "closest_guess": 60,
    }
    assert sum(plan["by_difficulty"].values()) == 500
    assert set(plan["by_category"]).issubset(set(ALL_CATEGORIES))


def test_merge_rejects_schema_and_fuzzy_collisions_without_modifying_files(tmp_path: Path):
    assets_dir = _seed_mini_banks(tmp_path)
    before_medium = (assets_dir / DIFFICULTY_FILES["Medium"]).read_text(encoding="utf-8")

    bad_batch = [
        # Fuzzy duplicate of Mount Everest in meters instead of feet
        {
            "question_type": "closest_guess",
            "category": "Geography",
            "difficulty": "Medium",
            "question": "How high is Mount Everest above sea level in meters?",
            "clues": [],
            "choices": [],
            "answer": "8,849 meters",
            "numeric_answer": 8849,
            "unit": "meters",
            "acceptable_answers": [],
            "fun_fact": "Tectonic uplift still raises Mount Everest by a few millimeters per year.",
        },
        # Invalid multiple_choice: A/B/C/D prefix + missing fun_fact
        {
            "question_type": "multiple_choice",
            "category": "Cycling",
            "difficulty": "Easy",
            "question": "Which country hosts the Giro d'Italia?",
            "clues": [],
            "choices": ["A) France", "B) Italy", "C) Spain", "D) Belgium"],
            "answer": "B) Italy",
            "numeric_answer": None,
            "unit": None,
            "acceptable_answers": [],
            "fun_fact": "",
        },
    ]

    ok, report = validate_and_merge_batch(bad_batch, assets_dir=assets_dir, dry_run=False)
    assert ok is False
    assert report["error_count"] >= 3
    assert report["written_files"] == []
    assert (assets_dir / DIFFICULTY_FILES["Medium"]).read_text(encoding="utf-8") == before_medium


def test_merge_dry_run_and_atomic_write_preserve_utf8(tmp_path: Path):
    assets_dir = _seed_mini_banks(tmp_path)
    good_batch = [
        {
            "question_type": "multiple_choice",
            "category": "France & French Culture",
            "difficulty": "Easy",
            "question": "Which museum in Paris houses the Venus de Milo?",
            "clues": [],
            "choices": [
                "Musée d'Orsay",
                "Musée du Louvre",
                "Centre Pompidou",
                "Musée Rodin",
            ],
            "answer": "Musée du Louvre",
            "numeric_answer": None,
            "unit": None,
            "acceptable_answers": ["The Louvre", "Louvre"],
            "fun_fact": "Originally built as a medieval fortress, the Musée du Louvre opened as a public museum in 1793.",
        },
        {
            "question_type": "closest_guess",
            "category": "Cycling",
            "difficulty": "Medium",
            "question": "In what year was the very first Tour de France held?",
            "clues": [],
            "choices": [],
            "answer": "1903",
            "numeric_answer": 1903,
            "unit": "year",
            "acceptable_answers": [],
            "fun_fact": "Maurice Garin won the inaugural 1903 race across six marathon stages totaling 2,428 kilometers.",
        },
    ]

    ok_dry, dry_report = validate_and_merge_batch(good_batch, assets_dir=assets_dir, dry_run=True)
    assert ok_dry is True
    assert dry_report["accepted"] == 2
    assert dry_report["written_files"] == []
    assert len(json.loads((assets_dir / DIFFICULTY_FILES["Easy"]).read_text(encoding="utf-8"))) == 1

    ok_write, write_report = validate_and_merge_batch(
        good_batch, assets_dir=assets_dir, dry_run=False
    )
    assert ok_write is True
    assert len(write_report["written_files"]) == 2

    easy_raw = (assets_dir / DIFFICULTY_FILES["Easy"]).read_text(encoding="utf-8")
    assert "Musée du Louvre" in easy_raw
    easy_items = json.loads(easy_raw)
    assert len(easy_items) == 2

    med_items = json.loads((assets_dir / DIFFICULTY_FILES["Medium"]).read_text(encoding="utf-8"))
    assert len(med_items) == 2
    assert med_items[-1]["numeric_answer"] == 1903
    assert isinstance(med_items[-1]["numeric_answer"], int)

    avoid_text = export_avoid_list(assets_dir, target="sports_outdoors")
    assert "Yellow" in avoid_text
    assert "1903" in avoid_text


def test_merge_validates_two_truths_lie_and_rapid_fire_blitz(tmp_path: Path):
    assets_dir = _seed_mini_banks(tmp_path)

    bad_batch = [
        {
            "question_type": "two_truths_lie",
            "category": "Pets",
            "difficulty": "Easy",
            "question": "Spot the lie:",
            "clues": [],
            "choices": ["1. Dogs sweat through their paws.", "2. Cats have five toes on front paws."],
            "answer": "1. Dogs sweat through their paws.",
            "numeric_answer": None,
            "unit": None,
            "acceptable_answers": [],
            "fun_fact": "Dogs cool down primarily by panting.",
        },
        {
            "question_type": "rapid_fire_blitz",
            "category": "Pets",
            "difficulty": "Easy",
            "question": "Lightning Round: Pets!",
            "clues": ["Baby dog?", "Baby cat?"],
            "choices": ["Puppy", "Kitten"],
            "answer": "Puppy • Kitten",
            "numeric_answer": None,
            "unit": None,
            "acceptable_answers": [],
            "fun_fact": "Puppies are born with their eyes closed.",
        },
    ]
    ok_bad, bad_report = validate_and_merge_batch(bad_batch, assets_dir=assets_dir, dry_run=True)
    assert ok_bad is False
    assert bad_report["error_count"] >= 3

    good_batch = [
        {
            "question_type": "two_truths_lie",
            "category": "Pets",
            "difficulty": "Easy",
            "question": "Spot the lie:",
            "clues": [],
            "choices": [
                "Domestic cats spend roughly two-thirds of their lives asleep.",
                "A dog's nose print is unique, much like a human fingerprint.",
                "Goldfish naturally grow wings if kept in outdoor ponds.",
            ],
            "answer": "Goldfish naturally grow wings if kept in outdoor ponds.",
            "numeric_answer": None,
            "unit": None,
            "acceptable_answers": [],
            "fun_fact": "Goldfish belong to the carp family and have fins rather than wings.",
        },
        {
            "question_type": "rapid_fire_blitz",
            "category": "Pets",
            "difficulty": "Medium",
            "question": "Lightning Round: Pets!",
            "clues": [
                "Baby dog?",
                "Baby cat?",
                "True or False: Dalmations are born with spots.",
                "Rodent famous for running on a wheel?",
                "Bird known for mimicking human speech?",
                "Small aquarium fish native to Thailand?",
            ],
            "choices": ["Puppy", "Kitten", "False", "Hamster", "Parrot", "Betta"],
            "answer": "Puppy • Kitten • False • Hamster • Parrot • Betta",
            "numeric_answer": None,
            "unit": None,
            "acceptable_answers": [],
            "fun_fact": "Dalmatian puppies are born pure white and develop spots after a couple of weeks.",
        },
    ]
    ok_good, good_report = validate_and_merge_batch(good_batch, assets_dir=assets_dir, dry_run=False)
    assert ok_good is True
    assert good_report["accepted"] == 2
    assert good_report["by_type"] == {"two_truths_lie": 1, "rapid_fire_blitz": 1}
