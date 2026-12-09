"""Strict zero-network-call verification for Zero-Token / Offline Mode."""

from __future__ import annotations

import asyncio
import io
import wave
from pathlib import Path

from fastapi.testclient import TestClient

from src.ai import generator as gen_mod
from src.ai.generator import QuestionGenerator
from src.ai.history import QuestionHistory
from src.ai.icon_service import TeamIconService, slugify_team_name
from src.audio import tts_service
from src.audio.tts_service import TTSService
from src.config import ConfigManager
from src.web.app import create_app


def _make_wav_bytes(sample_rate: int = 24000, frames: int = 120) -> bytes:
    buf = io.BytesIO()
    with wave.open(buf, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        wf.writeframes(b"\x01\x00" * frames)
    return buf.getvalue()


def _make_fake_png() -> bytes:
    return b"\x89PNG\r\n\x1a\n" + b"\x00" * 64


def _forbid(label: str):
    def _boom(*args, **kwargs):
        raise AssertionError(f"Outbound paid/cloud call forbidden in Zero-Token Mode: {label}")

    return _boom


def _forbid_async(label: str):
    async def _boom(*args, **kwargs):
        raise AssertionError(f"Outbound paid/cloud call forbidden in Zero-Token Mode: {label}")

    return _boom


def test_zero_token_mode_blocks_all_outbound_calls_across_services(tmp_path: Path, monkeypatch):
    env_file = tmp_path / ".env"
    env_file.write_text(
        "GEMINI_API_KEY=fake-gemini-key\nMISTRAL_API_KEY=fake-mistral-key\n",
        encoding="utf-8",
    )
    cfg_file = tmp_path / "config.json"
    cfg = ConfigManager(env_path=env_file, config_file=cfg_file)
    cfg.update({"tts_engine": "gemini-puck", "zero_token_mode": True})

    # Verify persistence across fresh ConfigManager reload
    cfg_reloaded = ConfigManager(env_path=env_file, config_file=cfg_file)
    assert cfg_reloaded.settings.zero_token_mode is True
    assert cfg_reloaded.settings.tts_engine == "gemini-puck"

    # Poison every outbound LLM, image generation, and cloud TTS path
    monkeypatch.setattr(gen_mod, "generate_gemini_batch", _forbid("generate_gemini_batch"))
    monkeypatch.setattr(gen_mod, "generate_gemini_warmup_tidbit", _forbid("generate_gemini_warmup_tidbit"))
    monkeypatch.setattr(gen_mod, "generate_mistral_batch", _forbid("generate_mistral_batch"))
    monkeypatch.setattr(tts_service.genai, "Client", _forbid("genai.Client"))
    monkeypatch.setattr(TeamIconService, "_generate_ai_icon_sync", _forbid("_generate_ai_icon_sync"))
    monkeypatch.setattr(TTSService, "_synthesize_edge_tts", _forbid_async("_synthesize_edge_tts"))

    # 1. Question generation & warm-up tidbit use offline bank with 0 LLM calls
    hist = QuestionHistory(history_file=tmp_path / "history.json")
    gen = QuestionGenerator(cfg_reloaded, hist)
    questions, meta = asyncio.run(
        gen.generate_batch(
            count=4,
            categories=["History", "Science"],
            difficulties=["Easy", "Medium"],
            format_mode="mixed",
            use_default_bank=False,
            use_search_grounding=True,
        )
    )
    assert len(questions) == 4
    assert meta["provider"] == "default"
    assert meta["model_used"] == "zero-token-bank"
    assert meta["errors"] == []

    tidbit = asyncio.run(gen.generate_warmup_tidbit())
    assert tidbit["question"] and tidbit["answer"]

    # 2. Mascots reuse saved disk PNGs and pick built-in Studio Mascots for unseen/rerolled names
    icons_dir = tmp_path / "team_icons"
    icons_dir.mkdir(parents=True, exist_ok=True)
    saved_theme = cfg_reloaded.settings.mascot_theme
    saved_key = f"{slugify_team_name('Saved Squad')}__{saved_theme}"
    saved_png = _make_fake_png()
    (icons_dir / f"{saved_key}.png").write_bytes(saved_png)

    icon_svc = TeamIconService(cfg_reloaded, icons_dir=icons_dir)

    data_saved, mime_saved, src_saved = asyncio.run(icon_svc.get_or_generate_icon("Saved Squad"))
    assert data_saved == saved_png
    assert mime_saved == "image/png"
    assert src_saved == "ai"
    assert icon_svc.get_last_icon_ref("Saved Squad", saved_theme) == ("cache", saved_key)

    data_new, mime_new, src_new = asyncio.run(icon_svc.get_or_generate_icon("Unseen Pioneers"))
    assert data_new.startswith(b"\x89PNG")
    assert mime_new == "image/png"
    assert src_new == "builtin"
    kind_1, id_1 = icon_svc.get_last_icon_ref("Unseen Pioneers", saved_theme)
    assert kind_1 == "builtin" and id_1

    # Reroll cycles to a different built-in mascot without touching AI image gen
    data_reroll, _, src_reroll = asyncio.run(
        icon_svc.get_or_generate_icon("Unseen Pioneers", force_regenerate=True)
    )
    assert src_reroll == "builtin"
    assert data_reroll.startswith(b"\x89PNG")
    kind_2, id_2 = icon_svc.get_last_icon_ref("Unseen Pioneers", saved_theme)
    assert kind_2 == "builtin" and id_2 != id_1

    # 3. Cloud TTS voices route directly to local Kokoro while keeping user's saved voice preference
    tts = TTSService(models_dir=tmp_path / "models", config_manager=cfg_reloaded)
    kokoro_calls: list[tuple[str, str]] = []
    sample_wav = _make_wav_bytes()

    def _fake_kokoro(self, text: str, voice: str) -> tuple[bytes, str]:
        kokoro_calls.append((text, voice))
        return sample_wav, "audio/wav"

    monkeypatch.setattr(TTSService, "_synthesize_kokoro_sync", _fake_kokoro)

    audio_g, mime_g, src_g = asyncio.run(tts.synthesize_with_meta("Welcome teams!", "gemini-puck"))
    assert audio_g == sample_wav
    assert mime_g == "audio/wav"
    assert src_g == "local"

    audio_e, mime_e, src_e = asyncio.run(tts.synthesize_with_meta("Round one!", "edge-tts"))
    assert audio_e == sample_wav
    assert mime_e == "audio/wav"
    assert src_e == "local"
    assert len(kokoro_calls) == 2
    assert cfg_reloaded.settings.tts_engine == "gemini-puck"


def test_zero_token_mode_end_to_end_api(tmp_path: Path, monkeypatch):
    env_file = tmp_path / ".env"
    env_file.write_text(
        "GEMINI_API_KEY=fake-gemini-key\nMISTRAL_API_KEY=fake-mistral-key\n",
        encoding="utf-8",
    )
    cfg = ConfigManager(env_path=env_file, config_file=tmp_path / "config.json")
    hist = QuestionHistory(history_file=tmp_path / "history.json")
    gen = QuestionGenerator(cfg, hist)
    icons = TeamIconService(cfg, icons_dir=tmp_path / "team_icons")
    tts = TTSService(models_dir=tmp_path / "models", config_manager=cfg)

    monkeypatch.setattr(gen_mod, "generate_gemini_batch", _forbid("generate_gemini_batch"))
    monkeypatch.setattr(gen_mod, "generate_gemini_warmup_tidbit", _forbid("generate_gemini_warmup_tidbit"))
    monkeypatch.setattr(gen_mod, "generate_mistral_batch", _forbid("generate_mistral_batch"))
    monkeypatch.setattr(tts_service.genai, "Client", _forbid("genai.Client"))
    monkeypatch.setattr(TeamIconService, "_generate_ai_icon_sync", _forbid("_generate_ai_icon_sync"))
    monkeypatch.setattr(TTSService, "_synthesize_edge_tts", _forbid_async("_synthesize_edge_tts"))
    monkeypatch.setattr(TTSService, "_synthesize_kokoro_sync", lambda self, t, v: (_make_wav_bytes(), "audio/wav"))

    app = create_app(
        config_manager=cfg,
        history=hist,
        generator=gen,
        tts_service=tts,
        icon_service=icons,
    )

    with TestClient(app) as client:
        upd = client.post(
            "/api/config",
            json={"zero_token_mode": True, "tts_engine": "gemini-puck"},
        )
        assert upd.status_code == 200
        assert upd.json()["settings"]["zero_token_mode"] is True
        assert upd.json()["settings"]["tts_engine"] == "gemini-puck"

        icon_res = client.get("/api/team-icon?name=Test%20Knights")
        assert icon_res.status_code == 200
        assert icon_res.headers.get("X-Icon-Source") == "builtin"
        assert icon_res.headers.get("X-Icon-Kind") == "builtin"

        gen_icons_res = client.post(
            "/api/team-icons/generate",
            json={"team_names": ["Test Knights", "Quiz Wizards"], "force": True},
        )
        assert gen_icons_res.status_code == 200
        assert all(i["source"] == "builtin" for i in gen_icons_res.json()["icons"])

        tidbit_res = client.get("/api/trivia-tidbit")
        assert tidbit_res.status_code == 200
        assert tidbit_res.json()["question"]

        tts_res = client.post("/api/tts", json={"text": "Zero tokens spent", "engine": "gemini-puck"})
        assert tts_res.status_code == 200
        assert tts_res.headers.get("X-TTS-Source") == "local"

        # Starting a game even with use_default_bank=False and empty categories succeeds offline
        start_res = client.post(
            "/api/game/start",
            json={
                "num_rounds": 1,
                "team_names": ["Test Knights", "Quiz Wizards"],
                "categories": [],
                "difficulties": ["Medium"],
                "format_mode": "mixed",
                "timer_seconds": 30,
                "use_default_bank": False,
                "use_search_grounding": True,
            },
        )
        assert start_res.status_code == 200
        st = start_res.json()
        assert st["phase"] == "playing"
        assert st["use_default_bank"] is True
        assert st["prefetch"]["active_provider"] == "default"
        assert st["prefetch"]["fallback_errors"] == []

        # Turning off zero_token_mode preserves the user's saved Gemini voice preference
        off_res = client.post("/api/config", json={"zero_token_mode": False})
        assert off_res.status_code == 200
        assert off_res.json()["settings"]["zero_token_mode"] is False
        assert off_res.json()["settings"]["tts_engine"] == "gemini-puck"


def test_offline_warmup_tidbit_uses_standard_bank_and_records_history(tmp_path: Path, monkeypatch):
    """GET /api/trivia-tidbit?offline=true uses 0 AI calls, returns a standard bank question,
    and records it in QuestionHistory so it won't repeat in the immediately started match."""
    env_file = tmp_path / ".env"
    env_file.write_text("GEMINI_API_KEY=fake-gemini-key\n", encoding="utf-8")
    cfg = ConfigManager(env_path=env_file, config_file=tmp_path / "config.json")
    hist = QuestionHistory(history_file=tmp_path / "history.json")
    gen = QuestionGenerator(cfg, hist)
    icons = TeamIconService(cfg, icons_dir=tmp_path / "team_icons")
    tts = TTSService(models_dir=tmp_path / "models", config_manager=cfg)

    # Even with zero_token_mode=False, offline=true must never hit Gemini
    monkeypatch.setattr(gen_mod, "generate_gemini_warmup_tidbit", _forbid("generate_gemini_warmup_tidbit"))
    monkeypatch.setattr(gen_mod, "generate_gemini_batch", _forbid("generate_gemini_batch"))

    app = create_app(
        config_manager=cfg,
        history=hist,
        generator=gen,
        tts_service=tts,
        icon_service=icons,
    )

    with TestClient(app) as client:
        res = client.get("/api/trivia-tidbit?offline=true")
        assert res.status_code == 200
        data = res.json()
        assert data["question"]
        assert data["answer"]
        # Recorded immediately in QuestionHistory
        assert hist.is_duplicate(data["question"], data["answer"])

        # A second offline warm-up call should return a different question
        res2 = client.get("/api/trivia-tidbit?offline=true")
        assert res2.status_code == 200
        assert res2.json()["question"] != data["question"]


def test_zero_token_mode_blocks_config_test_and_live_model_refresh(tmp_path: Path, monkeypatch):
    import src.web.app as web_app_mod

    env_file = tmp_path / ".env"
    env_file.write_text("GEMINI_API_KEY=fake-gemini\nMISTRAL_API_KEY=fake-mistral\n", encoding="utf-8")
    cfg = ConfigManager(env_path=env_file, config_file=tmp_path / "config.json")
    cfg.update({"zero_token_mode": True})
    hist = QuestionHistory(history_file=tmp_path / "history.json")
    gen = QuestionGenerator(cfg, hist)
    icons = TeamIconService(cfg, icons_dir=tmp_path / "team_icons")
    tts = TTSService(models_dir=tmp_path / "models", config_manager=cfg)

    monkeypatch.setattr(web_app_mod, "test_gemini_connection", _forbid("test_gemini_connection"))
    monkeypatch.setattr(web_app_mod, "test_mistral_connection", _forbid("test_mistral_connection"))
    monkeypatch.setattr(web_app_mod, "list_available_models", _forbid("list_available_models"))

    app = create_app(
        config_manager=cfg,
        history=hist,
        generator=gen,
        tts_service=tts,
        icon_service=icons,
    )
    with TestClient(app) as client:
        test_res = client.post("/api/config/test", json={})
        assert test_res.status_code == 200
        assert test_res.json()["gemini"]["ok"] is False
        assert "Zero-Token" in test_res.json()["gemini"]["message"]

        models_res = client.get("/api/models?refresh=true")
        assert models_res.status_code == 200
        assert models_res.json()["live_gemini"] == []
        assert "Zero-Token" in (models_res.json()["live_error"] or "")

