"""Tests for prompt construction, JSON extraction, and provider fallback chain."""

from __future__ import annotations

import asyncio
from pathlib import Path
from types import SimpleNamespace

from src.ai import gemini_provider
from src.ai.generator import QuestionGenerator
from src.ai.history import QuestionHistory
from src.ai.mistral_provider import parse_llm_json_batch
from src.ai.prompts import build_generation_prompt
from src.config import ConfigManager


def test_build_generation_prompt_modes_and_avoid():
    sys_inst, user_mixed = build_generation_prompt(
        categories=["Space Exploration", "Music"],
        difficulties=["Medium", "Hard"],
        count=6,
        format_mode="mixed",
        avoid_items=["Neil Armstrong (Apollo 11)"],
        is_final=False,
        use_search_grounding=True,
    )
    assert "STRICT CATEGORY RULE" in sys_inst
    assert "ANTI-CLICHÉ RULE" in sys_inst
    assert "ALLOWED CATEGORIES ONLY" in user_mixed
    assert "multiple_choice" in user_mixed
    assert "three_clue" in user_mixed
    assert "two_truths_lie" in user_mixed
    assert "PLAUSIBLE, realistic-sounding FALSE statement" in user_mixed
    assert "rapid_fire_blitz" in user_mixed
    assert "closest_guess" in user_mixed
    assert "Neil Armstrong (Apollo 11)" in user_mixed

    _, user_easy = build_generation_prompt(
        categories=["Animals"],
        difficulties=["Easy"],
        count=4,
        format_mode="mixed",
        avoid_items=[],
        is_final=False,
        use_search_grounding=False,
    )
    assert "plausible-sounding, real-world falsehood" in user_easy
    assert "clearly fishy fabrication" not in user_easy

    _, user_final = build_generation_prompt(
        categories=["Cats", "France"],
        difficulties=["Hard"],
        count=1,
        format_mode="mixed",
        avoid_items=[],
        is_final=True,
        use_search_grounding=False,
    )
    assert "Final Wager Question" in user_final
    assert "ALLOWED CATEGORIES ONLY" in user_final
    assert "Cats, France" in user_final

    _, user_custom = build_generation_prompt(
        categories=["Music", "Movies"],
        difficulties=["Medium"],
        count=6,
        format_mode="mixed",
        allowed_formats=["standard", "three_clue", "two_truths_lie"],
        avoid_items=[],
        is_final=False,
        use_search_grounding=False,
    )
    assert "STRICT FORMAT RULE" in user_custom
    assert "`three_clue`" in user_custom
    assert "`two_truths_lie`" in user_custom
    assert "`rapid_fire_blitz`" not in user_custom
    assert "`closest_guess`" not in user_custom


def test_parse_llm_json_batch_variants():
    fenced = """Here you go:
    ```json
    {"questions": [{"question_type": "standard", "category": "Art", "difficulty": "Easy", "question": "Q1?", "answer": "A1"}]}
    ```"""
    items = parse_llm_json_batch(fenced)
    assert len(items) == 1
    assert items[0].answer == "A1"

    raw_list = '[{"question_type": "standard", "category": "Art", "difficulty": "Easy", "question": "Q2?", "answer": "A2"}]'
    items2 = parse_llm_json_batch(raw_list)
    assert len(items2) == 1
    assert items2[0].question == "Q2?"


def test_gemini_tools_plus_schema_fallback(monkeypatch):
    calls = []

    class FakeModels:
        def generate_content(self, *, model, contents, config):
            calls.append((model, bool(getattr(config, "tools", None)), bool(getattr(config, "response_schema", None))))
            # Fail when both tools and response_schema are set
            if getattr(config, "tools", None) and getattr(config, "response_schema", None):
                raise RuntimeError("400 INVALID_ARGUMENT: cannot mix tools and response_schema")
            return SimpleNamespace(
                text='{"questions": [{"question_type": "standard", "category": "Science", "difficulty": "Medium", "question": "What gas makes Neptune blue?", "answer": "Methane", "fun_fact": "Methane absorbs red light."}]}',
                parsed=None,
                candidates=[SimpleNamespace(grounding_metadata=SimpleNamespace(web_search_queries=["why is Neptune blue"]))],
            )

    monkeypatch.setattr(
        gemini_provider.genai,
        "Client",
        lambda api_key=None: SimpleNamespace(models=FakeModels()),
    )

    qs, meta = gemini_provider.generate_gemini_batch(
        api_key="fake-key",
        model_name="gemini-4-hydrogen",
        system_instruction="sys",
        user_prompt="user",
        use_search_grounding=True,
    )
    assert len(calls) == 2
    assert len(qs) == 1
    assert qs[0].grounded is True
    assert meta["grounding_queries"] == ["why is Neptune blue"]


def test_generator_fallback_chain_gemini_to_mistral_to_default(tmp_path: Path, monkeypatch):
    env_file = tmp_path / ".env"
    env_file.write_text("GEMINI_API_KEY=g-key\nMISTRAL_API_KEY=m-key\n", encoding="utf-8")
    cfg = ConfigManager(env_path=env_file, config_file=tmp_path / "cfg.json")
    hist = QuestionHistory(history_file=tmp_path / "hist.json")
    gen = QuestionGenerator(cfg, hist)

    monkeypatch.setattr(
        "src.ai.generator.generate_gemini_batch",
        lambda **kwargs: (_ for _ in ()).throw(RuntimeError("Gemini down")),
    )
    monkeypatch.setattr(
        "src.ai.generator.generate_mistral_batch",
        lambda **kwargs: (
            [],
            {"provider": "mistral", "model_used": "mistral-large-latest", "grounded": False, "grounding_queries": []},
        ),
    )

    qs, meta = asyncio.run(
        gen.generate_batch(
            categories=["History"],
            difficulties=["Easy"],
            count=3,
            format_mode="mixed",
        )
    )
    assert len(qs) == 3
    assert meta["provider"] == "default"
    assert len(meta["errors"]) == 2


def test_gemini_404_recovers_via_list_models_while_auth_fails_fast(monkeypatch):
    # Case 1: 404 NOT_FOUND recovers automatically via list_available_models
    tried_models = []

    class FakeModels404:
        def generate_content(self, *, model, contents, config):
            tried_models.append(model)
            if model == "gemini-missing-model":
                raise RuntimeError("404 NOT_FOUND: models/gemini-missing-model is not found")
            return SimpleNamespace(
                text='{"questions": [{"question_type": "standard", "category": "Cats", "difficulty": "Medium", "question": "What breed of cat lacks a tail due to a natural spinal mutation?", "answer": "Manx", "fun_fact": "Manx cats originated on the Isle of Man."}]}',
                parsed=None,
                candidates=[],
            )

        def list(self):
            return [
                SimpleNamespace(
                    name="models/gemini-3.6-flash",
                    display_name="Gemini 3.6 Flash",
                    supported_actions=["generateContent"],
                )
            ]

    monkeypatch.setattr(
        gemini_provider.genai,
        "Client",
        lambda api_key=None: SimpleNamespace(models=FakeModels404()),
    )

    qs, meta = gemini_provider.generate_gemini_batch(
        api_key="fake-key",
        model_name="gemini-missing-model",
        system_instruction="sys",
        user_prompt="user",
        use_search_grounding=False,
    )
    assert tried_models == ["gemini-missing-model", "gemini-3.6-flash"]
    assert meta["model_used"] == "gemini-3.6-flash"
    assert qs[0].answer == "Manx"

    # Case 2: 400 API_KEY_INVALID fails immediately without retrying other models
    auth_calls = []

    class FakeModelsAuthErr:
        def generate_content(self, *, model, contents, config):
            auth_calls.append(model)
            raise RuntimeError("400 INVALID_ARGUMENT: API_KEY_INVALID")

        def list(self):
            raise AssertionError("list() should not be called on invalid API key")

    monkeypatch.setattr(
        gemini_provider.genai,
        "Client",
        lambda api_key=None: SimpleNamespace(models=FakeModelsAuthErr()),
    )

    try:
        gemini_provider.generate_gemini_batch(
            api_key="bad-key",
            model_name="gemini-4-hydrogen",
            system_instruction="sys",
            user_prompt="user",
            use_search_grounding=True,
        )
        raise AssertionError("Expected auth failure to raise")
    except RuntimeError as exc:
        assert "API_KEY_INVALID" in str(exc)
        assert auth_calls == ["gemini-4-hydrogen"]


def test_generate_warmup_tidbit_live_and_offline_fallback(tmp_path: Path, monkeypatch):
    env_file = tmp_path / ".env"
    env_file.write_text("GEMINI_API_KEY=g-key\n", encoding="utf-8")
    cfg = ConfigManager(env_path=env_file, config_file=tmp_path / "cfg.json")
    hist = QuestionHistory(history_file=tmp_path / "hist.json")
    gen = QuestionGenerator(cfg, hist)

    monkeypatch.setattr(
        "src.ai.generator.generate_gemini_warmup_tidbit",
        lambda **_kwargs: {
            "question": "Which planet has the shortest day in our solar system?",
            "answer": "Jupiter",
            "difficulty": "Medium",
            "source": "gemini",
        },
    )
    tidbit = asyncio.run(gen.generate_warmup_tidbit())
    assert tidbit["source"] == "gemini"
    assert tidbit["difficulty"] == "Medium"
    assert tidbit["answer"] == "Jupiter"
    assert hist.count() == 1

    # On failure, falls back seamlessly to the saved offline bank
    monkeypatch.setattr(
        "src.ai.generator.generate_gemini_warmup_tidbit",
        lambda **_kwargs: (_ for _ in ()).throw(RuntimeError("Timeout")),
    )
    fallback = asyncio.run(gen.generate_warmup_tidbit())
    assert fallback["source"] == "default"
    assert fallback["question"]
    assert fallback["answer"]


def test_build_generation_prompt_custom_subset_small_batch_no_contradictions():
    _, user_prompt = build_generation_prompt(
        categories=["Science", "History"],
        difficulties=["Medium"],
        count=3,
        format_mode="mixed",
        allowed_formats=["two_truths_lie", "rapid_fire_blitz"],
        avoid_items=[],
        is_final=False,
        use_search_grounding=False,
    )
    assert "STRICT FORMAT RULE" in user_prompt
    assert "`two_truths_lie`" in user_prompt
    assert "`rapid_fire_blitz`" in user_prompt
    assert "do NOT include" not in user_prompt
    assert "EXACTLY 1" not in user_prompt
    for excluded in ("`standard`", "`multiple_choice`", "`three_clue`", "`closest_guess`"):
        assert excluded not in user_prompt


def test_generator_filters_disallowed_formats_and_reports_format_error(tmp_path: Path, monkeypatch):
    from src.ai.schemas import TriviaQuestion

    env_file = tmp_path / ".env"
    env_file.write_text("GEMINI_API_KEY=g-key\n", encoding="utf-8")
    cfg = ConfigManager(env_path=env_file, config_file=tmp_path / "cfg.json")
    hist = QuestionHistory(history_file=tmp_path / "hist.json")
    gen = QuestionGenerator(cfg, hist)

    captured_prompts: list[str] = []

    def fake_gemini_mixed(**kwargs):
        captured_prompts.append(kwargs["user_prompt"])
        return [
            TriviaQuestion(
                question_type="standard",
                category="Science",
                difficulty="Medium",
                question="Disallowed standard question?",
                answer="Nope",
                source="gemini",
            ),
            TriviaQuestion(
                question_type="two_truths_lie",
                category="Science",
                difficulty="Medium",
                question="Spot the lie:",
                choices=["Fact 1", "Fact 2", "Fake 3"],
                answer="Fake 3",
                source="gemini",
            ),
            TriviaQuestion(
                question_type="rapid_fire_blitz",
                category="Science",
                difficulty="Medium",
                question="Lightning Round: Elements!",
                clues=["Q1?", "Q2?", "Q3?", "Q4?"],
                choices=["A1", "A2", "A3", "A4"],
                answer="A1 • A2 • A3 • A4",
                source="gemini",
            ),
        ], {"provider": "gemini", "model_used": "gemini-4-hydrogen", "grounded": False, "grounding_queries": []}

    monkeypatch.setattr("src.ai.generator.generate_gemini_batch", fake_gemini_mixed)

    qs, meta = asyncio.run(
        gen.generate_batch(
            categories=["Science"],
            difficulties=["Medium"],
            count=3,
            format_mode="mixed",
            allowed_formats=["two_truths_lie", "rapid_fire_blitz"],
        )
    )
    assert meta["provider"] == "gemini"
    assert [q.question_type for q in qs] == ["two_truths_lie", "rapid_fire_blitz"]
    assert captured_prompts
    assert "`two_truths_lie`" in captured_prompts[0]
    assert "`rapid_fire_blitz`" in captured_prompts[0]
    assert "`standard`" not in captured_prompts[0]

    # When Gemini returns ONLY disallowed formats, generator reports disallowed allowed_formats
    # (not "duplicate") and falls back to offline bank with ONLY allowed formats.
    def fake_gemini_only_disallowed(**kwargs):
        return [
            TriviaQuestion(
                question_type="standard",
                category="Science",
                difficulty="Medium",
                question="Only standard question?",
                answer="Standard",
                source="gemini",
            )
        ], {"provider": "gemini", "model_used": "gemini-4-hydrogen", "grounded": False, "grounding_queries": []}

    monkeypatch.setattr("src.ai.generator.generate_gemini_batch", fake_gemini_only_disallowed)

    fallback_qs, fallback_meta = asyncio.run(
        gen.generate_batch(
            categories=["Science"],
            difficulties=["Medium"],
            count=4,
            format_mode="mixed",
            allowed_formats=["two_truths_lie", "rapid_fire_blitz"],
        )
    )
    assert fallback_meta["provider"] == "default"
    assert len(fallback_qs) == 4
    assert all(q.question_type in {"two_truths_lie", "rapid_fire_blitz"} for q in fallback_qs)
    assert any(
        "disallowed" in err.lower() and "allowed_formats" in err
        for err in fallback_meta["errors"]
    )
    assert not any("duplicate" in err.lower() for err in fallback_meta["errors"])
