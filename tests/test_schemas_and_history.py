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


def test_normalize_two_truths_lie_and_dedup_header_safety():
    from src.ai.history import are_questions_too_similar, signature_from_question

    item = LLMQuestionItem(
        question_type="two_truths_lie",
        category="Rodents",
        difficulty="Easy",
        question="Spot the lie:",
        choices=[
            "A rodent's front teeth never stop growing.",
            "Capybaras are the world's largest rodents.",
            "Squirrels can breathe underwater for ten minutes.",
        ],
        answer="squirrels can breathe underwater for ten minutes.",
        fun_fact="Squirrels can swim, but they cannot breathe underwater.",
    )
    norm = normalize_question(item)
    assert norm is not None
    assert norm.question_type == "two_truths_lie"
    assert norm.answer == "Squirrels can breathe underwater for ten minutes."
    assert len(norm.choices) == 3

    # Numeric/letter index snapping
    idx_item = LLMQuestionItem(
        question_type="two_truths_lie",
        category="Knitting",
        difficulty="Easy",
        question="Spot the lie:",
        choices=[
            "Wool yarn commonly comes from sheep.",
            "Knitting was invented by NASA in 1969.",
            "Knitting typically uses two needles.",
        ],
        answer="2",
    )
    norm_idx = normalize_question(idx_item)
    assert norm_idx is not None
    assert norm_idx.question_type == "two_truths_lie"
    assert norm_idx.answer == "Knitting was invented by NASA in 1969."

    # Same generic header ("Spot the lie:") with distinct statements must NOT collide
    is_dup, _ = are_questions_too_similar(
        signature_from_question(norm),
        signature_from_question(norm_idx),
    )
    assert not is_dup

    # Malformed (only 2 statements) downgrades cleanly to standard
    bad_item = LLMQuestionItem(
        question_type="two_truths_lie",
        category="Rodents",
        difficulty="Easy",
        question="Spot the lie:",
        choices=["Beavers build dams.", "Mice have wings."],
        answer="Mice have wings.",
    )
    bad = normalize_question(bad_item)
    assert bad is not None
    assert bad.question_type == "standard"
    assert bad.choices == []


def test_normalize_rapid_fire_blitz_and_malformed_downgrade():
    item = LLMQuestionItem(
        question_type="rapid_fire_blitz",
        category="The Color Yellow",
        difficulty="Easy",
        question="Lightning Round: The Color Yellow!",
        clues=[
            "Yellow fruit monkeys love?",
            "Yellow cartoon family from Springfield?",
            "True or False: Yellow and blue make purple.",
            "Tall yellow flower that tracks the sun?",
            "Yellow taxi color in New York City?",
            "Yellow gemstone associated with November?",
        ],
        choices=["Banana", "The Simpsons", "False", "Sunflower", "Yellow", "Topaz"],
        answer="",  # Synthesized automatically if omitted
        fun_fact="Yellow is the most visible color from a distance.",
    )
    norm = normalize_question(item)
    assert norm is not None
    assert norm.question_type == "rapid_fire_blitz"
    assert len(norm.clues) == 6
    assert len(norm.choices) == 6
    assert "Banana" in norm.answer

    # Too few prompts (< 4) downgrades cleanly to standard
    bad_item = LLMQuestionItem(
        question_type="rapid_fire_blitz",
        category="The Color Yellow",
        difficulty="Easy",
        question="Lightning Round: Yellow!",
        clues=["Yellow fruit?", "Yellow flower?"],
        choices=["Banana", "Sunflower"],
        answer="Banana • Sunflower",
    )
    bad = normalize_question(bad_item)
    assert bad is not None
    assert bad.question_type == "standard"
    assert bad.clues == []
    assert bad.choices == []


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

    cm.update({
        "gemini_model": "gemini-4-neon",
        "use_search_grounding": False,
        "sfx_picks": {"format_standard": "STD-11", "unknown_cat": "X-1"},
    })
    assert cfg_file.exists()
    cm_reloaded = ConfigManager(env_path=env_file, config_file=cfg_file)
    assert cm_reloaded.settings.gemini_model == "gemini-4-neon"
    assert cm_reloaded.settings.use_search_grounding is False
    assert cm_reloaded.settings.sfx_picks["format_standard"] == "STD-11"
    assert cm_reloaded.settings.sfx_picks["format_two_truths_lie"] == "TTL-2"
    assert "unknown_cat" not in cm_reloaded.settings.sfx_picks

    # Legacy preview models also upgrade cleanly when no explicit config.json override exists
    monkeypatch.setenv("AI_MODEL", "gemini-3-flash-preview")
    cm_preview = ConfigManager(env_path=env_file, config_file=tmp_path / "missing.json")
    assert cm_preview.settings.gemini_model == DEFAULT_GEMINI_MODEL


def test_question_history_and_guard_handle_two_truths_lie_headers_and_shuffled_choices(
    tmp_path: Path,
):
    from src.ai.history import SessionQuestionGuard

    ttl_1 = normalize_question(
        LLMQuestionItem(
            question_type="two_truths_lie",
            category="Wine",
            difficulty="Medium",
            question="Spot the lie:",
            choices=[
                "Champagne originates from northeastern France.",
                "Riesling is primarily a dark-skinned red wine grape.",
                "Malbec thrives in Argentina.",
            ],
            answer="Riesling is primarily a dark-skinned red wine grape.",
            fun_fact="Riesling is an aromatic white wine grape.",
        )
    )
    ttl_2 = normalize_question(
        LLMQuestionItem(
            question_type="two_truths_lie",
            category="Knitting",
            difficulty="Medium",
            question="Spot the lie:",
            choices=[
                "Knit and purl are foundational knitting stitches.",
                "Wool comes primarily from sheep fleece.",
                "Every knitting needle is carved from solid meteor iron.",
            ],
            answer="Every knitting needle is carved from solid meteor iron.",
            fun_fact="Needles are made from wood, bamboo, aluminum, steel, or plastic.",
        )
    )
    assert ttl_1 is not None and ttl_2 is not None

    guard = SessionQuestionGuard()
    guard.register(ttl_1)
    assert "spot the lie" not in set(guard)
    assert guard.check(ttl_2)[0] is False

    ttl_1_shuffled = ttl_1.model_copy(
        update={"choices": [ttl_1.choices[2], ttl_1.choices[0], ttl_1.choices[1]]}
    )
    assert guard.check(ttl_1_shuffled)[0] is True

    hist_file = tmp_path / "history_ttl.json"
    hist = QuestionHistory(history_file=hist_file, max_entries=20)
    hist.record([ttl_1])

    reloaded = QuestionHistory(history_file=hist_file, max_entries=20)
    assert reloaded.is_duplicate_question(ttl_1_shuffled) is True
    assert reloaded.is_duplicate_question(ttl_2) is False


def test_config_manager_sfx_hidden_ids_normalization_and_persistence(tmp_path: Path):
    env_file = tmp_path / ".env"
    env_file.write_text("", encoding="utf-8")
    cfg_file = tmp_path / "config.json"

    cm = ConfigManager(env_path=env_file, config_file=cfg_file)
    assert cm.settings.sfx_hidden_ids == []
    assert cm.to_public_dict()["settings"]["sfx_hidden_ids"] == []

    updated = cm.update({
        "sfx_hidden_ids": [" H2H-1 ", "", "   ", "WRONG-2", "H2H-1", 123, None, "STD-3 "],  # type: ignore[list-item]
    })
    assert updated.sfx_hidden_ids == ["H2H-1", "WRONG-2", "STD-3"]
    assert cm.to_public_dict()["settings"]["sfx_hidden_ids"] == ["H2H-1", "WRONG-2", "STD-3"]

    reloaded = ConfigManager(env_path=env_file, config_file=cfg_file)
    assert reloaded.settings.sfx_hidden_ids == ["H2H-1", "WRONG-2", "STD-3"]

    # Updating unrelated setting preserves sfx_hidden_ids
    reloaded.update({"use_search_grounding": False})
    assert reloaded.settings.sfx_hidden_ids == ["H2H-1", "WRONG-2", "STD-3"]

    # Clearing with empty list restores all
    cleared = reloaded.update({"sfx_hidden_ids": []})
    assert cleared.sfx_hidden_ids == []
    reloaded_cleared = ConfigManager(env_path=env_file, config_file=cfg_file)
    assert reloaded_cleared.settings.sfx_hidden_ids == []

    # Dirty values directly in config.json are normalized during _build_settings()
    cfg_file.write_text(
        json.dumps({"sfx_hidden_ids": ["  MC-1 ", 42, "", "MC-1", "BLITZ-2"]}),
        encoding="utf-8",
    )
    from_disk = ConfigManager(env_path=env_file, config_file=cfg_file)
    assert from_disk.settings.sfx_hidden_ids == ["MC-1", "BLITZ-2"]


def test_config_manager_player_bank_and_groups_persistence(tmp_path: Path):
    env_file = tmp_path / ".env"
    env_file.write_text("", encoding="utf-8")
    cfg_file = tmp_path / "config.json"

    cm = ConfigManager(env_path=env_file, config_file=cfg_file)
    assert cm.settings.player_bank == []
    assert cm.settings.player_groups == []

    updated = cm.update({
        "player_bank": ["  Kasha ", "kelly", "kasha", "", "  Mary   Ann "],
        "player_groups": [
            {
                "id": "family",
                "name": " Family ",
                "players": ["Kelly", "Kasha", "kelly", "  "],
            },
            {
                "id": "dup_name",
                "name": "family",
                "players": ["Ignored"],
            },
            {"id": "blank", "name": "   ", "players": ["Nobody"]},
        ],
    })
    assert updated.player_bank == ["Kasha", "kelly", "Mary Ann"]
    assert updated.player_groups == [
        {"id": "family", "name": "Family", "players": ["Kelly", "Kasha"]}
    ]

    reloaded = ConfigManager(env_path=env_file, config_file=cfg_file)
    assert reloaded.settings.player_bank == ["Kasha", "kelly", "Mary Ann"]
    assert reloaded.settings.player_groups == [
        {"id": "family", "name": "Family", "players": ["Kelly", "Kasha"]}
    ]

    # Unrelated update preserves roster fields
    reloaded.update({"use_search_grounding": False})
    assert reloaded.settings.player_bank == ["Kasha", "kelly", "Mary Ann"]
    assert len(reloaded.settings.player_groups) == 1

    # Clearing both works cleanly
    cleared = reloaded.update({"player_bank": [], "player_groups": []})
    assert cleared.player_bank == []
    assert cleared.player_groups == []


def test_config_manager_per_field_recovery_preserves_zero_token_and_upgrades_deprecated(
    tmp_path: Path,
):
    env_file = tmp_path / ".env"
    env_file.write_text("", encoding="utf-8")
    cfg_file = tmp_path / "config.json"
    cfg_file.write_text(
        json.dumps(
            {
                "zero_token_mode": True,
                "tts_engine": "corrupted-legacy-engine",
                "gemini_model": "gemini-2.0-flash",
            }
        ),
        encoding="utf-8",
    )

    cm = ConfigManager(env_path=env_file, config_file=cfg_file)
    assert cm.settings.zero_token_mode is True
    assert cm.settings.gemini_model == "gemini-4-hydrogen"
    assert cm.settings.tts_engine == "gemini-kore"

    # Subsequent valid updates succeed instead of failing on stale corrupted keys
    updated = cm.update({"read_fun_facts": False})
    assert updated.zero_token_mode is True
    assert updated.read_fun_facts is False


def test_config_manager_final_reveal_timing_persistence_and_recovery(tmp_path: Path):
    import pytest

    env_file = tmp_path / ".env"
    env_file.write_text("", encoding="utf-8")
    cfg_file = tmp_path / "config.json"

    cm = ConfigManager(env_path=env_file, config_file=cfg_file)
    assert cm.settings.final_reveal_timing == "before_wager"
    assert cm.to_public_dict()["settings"]["final_reveal_timing"] == "before_wager"

    updated = cm.update({"final_reveal_timing": "after_wager"})
    assert updated.final_reveal_timing == "after_wager"
    reloaded = ConfigManager(env_path=env_file, config_file=cfg_file)
    assert reloaded.settings.final_reveal_timing == "after_wager"

    reloaded.update({"final_reveal_timing": "before_wager"})
    assert ConfigManager(env_path=env_file, config_file=cfg_file).settings.final_reveal_timing == "before_wager"

    with pytest.raises(ValueError):
        reloaded.update({"final_reveal_timing": "mid_wager"})

    # Per-field recovery resets invalid final_reveal_timing while preserving valid settings
    cfg_file.write_text(
        json.dumps({"read_fun_facts": False, "final_reveal_timing": "invalid_value"}),
        encoding="utf-8",
    )
    recovered = ConfigManager(env_path=env_file, config_file=cfg_file)
    assert recovered.settings.final_reveal_timing == "before_wager"
    assert recovered.settings.read_fun_facts is False


def test_config_manager_display_mode_persistence_and_recovery(tmp_path: Path):
    import pytest

    env_file = tmp_path / ".env"
    env_file.write_text("", encoding="utf-8")
    cfg_file = tmp_path / "config.json"

    cm = ConfigManager(env_path=env_file, config_file=cfg_file)
    assert cm.settings.display_mode == "standard"
    assert cm.to_public_dict()["settings"]["display_mode"] == "standard"

    updated = cm.update({"display_mode": "tv_maximized"})
    assert updated.display_mode == "tv_maximized"
    reloaded = ConfigManager(env_path=env_file, config_file=cfg_file)
    assert reloaded.settings.display_mode == "tv_maximized"

    reloaded.update({"display_mode": "standard"})
    assert ConfigManager(env_path=env_file, config_file=cfg_file).settings.display_mode == "standard"

    with pytest.raises(ValueError):
        reloaded.update({"display_mode": "cinema_ultra"})

    cfg_file.write_text(
        json.dumps({"read_fun_facts": False, "display_mode": "bad_mode"}),
        encoding="utf-8",
    )
    recovered = ConfigManager(env_path=env_file, config_file=cfg_file)
    assert recovered.settings.display_mode == "standard"
    assert recovered.settings.read_fun_facts is False


def test_config_manager_host_name_persistence_and_recovery(tmp_path: Path):
    import pytest

    env_file = tmp_path / ".env"
    env_file.write_text("", encoding="utf-8")
    cfg_file = tmp_path / "config.json"

    cm = ConfigManager(env_path=env_file, config_file=cfg_file)
    assert cm.settings.host_name == "random"
    public = cm.to_public_dict()
    assert public["settings"]["host_name"] == "random"
    assert [h["id"] for h in public["show_opener_hosts"]] == [
        "random",
        "sterling_sliver",
        "jim_n_aye",
        "hal_9000",
        "alexa",
        "siri",
    ]

    for valid_id in ("sterling_sliver", "jim_n_aye", "hal_9000", "alexa", "siri", "random"):
        updated = cm.update({"host_name": valid_id})
        assert updated.host_name == valid_id
        assert ConfigManager(env_path=env_file, config_file=cfg_file).settings.host_name == valid_id

    with pytest.raises(ValueError):
        cm.update({"host_name": "sterling_buzzworth"})

    cfg_file.write_text(
        json.dumps({"read_fun_facts": False, "host_name": "unknown_host"}),
        encoding="utf-8",
    )
    recovered = ConfigManager(env_path=env_file, config_file=cfg_file)
    assert recovered.settings.host_name == "random"
    assert recovered.settings.read_fun_facts is False


def test_config_manager_opener_stage_style_persistence_and_recovery(tmp_path: Path):
    import pytest

    env_file = tmp_path / ".env"
    env_file.write_text("", encoding="utf-8")
    cfg_file = tmp_path / "config.json"

    cm = ConfigManager(env_path=env_file, config_file=cfg_file)
    assert cm.settings.opener_stage_style == "photo"
    public = cm.to_public_dict()
    assert public["settings"]["opener_stage_style"] == "photo"
    assert [s["id"] for s in public["show_opener_stage_styles"]] == [
        "photo",
        "svg",
        "random",
    ]

    for valid_style in ("svg", "random", "photo"):
        updated = cm.update({"opener_stage_style": valid_style})
        assert updated.opener_stage_style == valid_style
        assert (
            ConfigManager(env_path=env_file, config_file=cfg_file).settings.opener_stage_style
            == valid_style
        )

    with pytest.raises(ValueError):
        cm.update({"opener_stage_style": "hologram"})

    cfg_file.write_text(
        json.dumps({"read_fun_facts": False, "opener_stage_style": "invalid_stage"}),
        encoding="utf-8",
    )
    recovered = ConfigManager(env_path=env_file, config_file=cfg_file)
    assert recovered.settings.opener_stage_style == "photo"
    assert recovered.settings.read_fun_facts is False
