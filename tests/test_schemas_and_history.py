"""Tests for config, schemas, normalization, history, and offline fallback bank."""

from __future__ import annotations

import json
from pathlib import Path

from src.ai.fallback_bank import load_fallback_questions
from src.ai.history import QuestionHistory
from src.ai.schemas import LLMQuestionItem, normalize_question
from src.config import DEFAULT_GEMINI_MODEL, ConfigManager


def test_normalize_valid_multiple_choice_and_case_snap():
    item = LLMQuestionItem(
        question_type="multiple_choice",
        category="Geography",
        difficulty="Easy",
        question="Which river runs through Cairo?",
        choices=["Amazon", "Nile", "Danube", "Thames"],
        answer="nile",
        acceptable_answers=["The Nile", "Nile"],
        fun_fact="The Nile flows northward for over 4,100 miles.",
    )
    norm = normalize_question(item, source="gemini", model_used="gemini-4-hydrogen")
    assert norm is not None
    assert norm.question_type == "multiple_choice"
    assert norm.answer == "Nile"
    assert norm.acceptable_answers == ["The Nile"]


def test_normalize_malformed_mc_downgrades_to_standard():
    item = LLMQuestionItem(
        question_type="multiple_choice",
        category="History",
        difficulty="Medium",
        question="Who invented the printing press in Europe?",
        choices=["Gutenberg", "Da Vinci"],  # Too few choices
        answer="Johannes Gutenberg",
    )
    norm = normalize_question(item)
    assert norm is not None
    assert norm.question_type == "standard"
    assert norm.choices == []


def test_normalize_malformed_three_clue_downgrades():
    item = LLMQuestionItem(
        question_type="three_clue",
        category="Science",
        difficulty="Hard",
        question="Identify this element:",
        clues=["Only one clue provided"],
        answer="Tungsten",
    )
    norm = normalize_question(item)
    assert norm is not None
    assert norm.question_type == "standard"
    assert norm.clues == []


def test_normalize_closest_guess_parses_numeric_or_downgrades():
    good_item = LLMQuestionItem(
        question_type="closest_guess",
        category="Space Exploration",
        difficulty="Medium",
        question="In what year did Voyager 1 launch?",
        answer="1977",
        unit="year",
    )
    good = normalize_question(good_item)
    assert good is not None
    assert good.question_type == "closest_guess"
    assert good.numeric_answer == 1977.0

    bad_item = LLMQuestionItem(
        question_type="closest_guess",
        category="Music",
        difficulty="Medium",
        question="Who won Album of the Year?",
        answer="Taylor Swift",
    )
    bad = normalize_question(bad_item)
    assert bad is not None
    assert bad.question_type == "standard"
    assert bad.numeric_answer is None


def test_question_history_persistence_and_clear(tmp_path: Path):
    hist_file = tmp_path / "history.json"
    hist = QuestionHistory(history_file=hist_file, max_entries=5)

    qs = [
        normalize_question(
            LLMQuestionItem(
                category="Science",
                question=f"Unique question number {i}?",
                answer=f"Answer {i}",
            )
        )
        for i in range(7)
    ]
    valid_qs = [q for q in qs if q is not None]
    hist.record(valid_qs)

    assert hist.count() == 5  # Capped at max_entries=5
    assert hist.is_duplicate("Unique question number 6?", "Answer 6")
    assert not hist.is_duplicate("Brand new question?", "New Answer")
    assert len(hist.get_recent_avoid_list(limit=3)) == 3

    # Reload from disk
    hist2 = QuestionHistory(history_file=hist_file, max_entries=5)
    assert hist2.count() == 5

    hist2.clear()
    assert hist2.count() == 0
    assert not hist_file.exists()


def test_fallback_bank_strips_whitespace_and_loads():
    qs = load_fallback_questions(["Easy", "Medium"], count=8)
    assert len(qs) == 8
    for q in qs:
        assert q.source == "default"
        assert q.question == q.question.strip()
        assert q.answer == q.answer.strip()
        assert q.question_type == "standard"


def test_config_manager_upgrades_deprecated_env_and_hides_secrets(tmp_path: Path, monkeypatch):
    env_file = tmp_path / ".env"
    env_file.write_text(
        "GEMINI_API_KEY=secret-gemini-123\n"
        "MISTRAL_API_KEY=secret-mistral-456\n"
        "AI_MODEL=gemini-2.0-flash\n",
        encoding="utf-8",
    )
    cfg_file = tmp_path / "config.json"
    monkeypatch.setenv("AI_MODEL", "gemini-2.0-flash")
    monkeypatch.setenv("GEMINI_API_KEY", "secret-gemini-123")
    monkeypatch.setenv("MISTRAL_API_KEY", "secret-mistral-456")

    cm = ConfigManager(env_path=env_file, config_file=cfg_file)
    assert cm.settings.gemini_model == DEFAULT_GEMINI_MODEL
    assert cm.gemini_api_key == "secret-gemini-123"

    pub = cm.to_public_dict(history_count=4)
    serialized = json.dumps(pub)
    assert "secret-gemini-123" not in serialized
    assert "secret-mistral-456" not in serialized
    assert pub["has_gemini_key"] is True
    assert pub["has_mistral_key"] is True
    assert pub["history_count"] == 4

    cm.update({"gemini_model": "gemini-4-neon", "use_search_grounding": False})
    assert cfg_file.exists()
    cm_reloaded = ConfigManager(env_path=env_file, config_file=cfg_file)
    assert cm_reloaded.settings.gemini_model == "gemini-4-neon"
    assert cm_reloaded.settings.use_search_grounding is False

    # Legacy preview models also upgrade cleanly when no explicit config.json override exists
    monkeypatch.setenv("AI_MODEL", "gemini-3-flash-preview")
    cm_preview = ConfigManager(env_path=env_file, config_file=tmp_path / "missing.json")
    assert cm_preview.settings.gemini_model == DEFAULT_GEMINI_MODEL
