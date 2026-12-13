"""Tests for Gemini 3.8 Flash TTS synthesis, PCM->WAV wrapping, and Kokoro fallback."""

from __future__ import annotations

import asyncio
import io
import wave
from pathlib import Path
from types import SimpleNamespace

from src.audio import tts_service
from src.audio.tts_service import TTSService, _ensure_playable_audio
from src.config import ConfigManager


def _make_wav_bytes(sample_rate: int = 24000, frames: int = 240) -> bytes:
    buf = io.BytesIO()
    with wave.open(buf, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        wf.writeframes(b"\x01\x00" * frames)
    return buf.getvalue()


def test_ensure_playable_audio_variants():
    # 1. Existing RIFF WAV passes through
    wav_bytes = _make_wav_bytes()
    out1, mime1 = _ensure_playable_audio(wav_bytes, "audio/wav")
    assert mime1 == "audio/wav"
    assert out1 == wav_bytes

    # 2. Raw PCM (audio/L16;rate=24000) gets wrapped in valid RIFF WAV header
    pcm_raw = b"\x02\x00" * 480
    out2, mime2 = _ensure_playable_audio(pcm_raw, "audio/L16;codec=pcm;rate=24000")
    assert mime2 == "audio/wav"
    assert out2[:4] == b"RIFF"
    with wave.open(io.BytesIO(out2), "rb") as wf:
        assert wf.getnchannels() == 1
        assert wf.getsampwidth() == 2
        assert wf.getframerate() == 24000
        assert wf.readframes(480) == pcm_raw

    # 3. MP3 bytes pass through with clean mime
    mp3_bytes = b"ID3-sample-mp3"
    out3, mime3 = _ensure_playable_audio(mp3_bytes, "audio/mpeg; charset=binary")
    assert mime3 == "audio/mpeg"
    assert out3 == mp3_bytes


def test_gemini_tts_styled_plain_and_404_fallbacks(tmp_path: Path, monkeypatch):
    env_file = tmp_path / ".env"
    env_file.write_text("GEMINI_API_KEY=fake-tts-key\n", encoding="utf-8")
    cfg = ConfigManager(env_path=env_file, config_file=tmp_path / "cfg.json")
    svc = TTSService(models_dir=tmp_path / "models", config_manager=cfg)

    pcm_payload = b"\x03\x00" * 300

    # Case A: Styled speech_metadata succeeds cleanly
    captured = []

    class FakeModelsStyled:
        def generate_content(self, *, model, contents, config):
            captured.append((model, contents, config))
            return SimpleNamespace(
                candidates=[
                    SimpleNamespace(
                        content=SimpleNamespace(
                            parts=[
                                SimpleNamespace(
                                    inline_data=SimpleNamespace(
                                        data=pcm_payload,
                                        mime_type="audio/L16;rate=24000",
                                    )
                                )
                            ]
                        )
                    )
                ]
            )

    client_kwargs = []

    def fake_client_styled(**kwargs):
        client_kwargs.append(kwargs)
        return SimpleNamespace(models=FakeModelsStyled())

    monkeypatch.setattr(tts_service.genai, "Client", fake_client_styled)

    audio_bytes, mime, source = asyncio.run(
        svc.synthesize_with_meta("What does haute couture mean in French?", "gemini-kore")
    )
    assert source == "ai"
    assert mime == "audio/wav"
    assert audio_bytes[:4] == b"RIFF"
    assert client_kwargs[0]["http_options"].api_version == "v1beta"
    assert client_kwargs[0]["http_options"].timeout >= 10000
    assert captured[0][0] == "gemini-3.8-flash-tts"
    assert "foreign words" in captured[0][1].speech_metadata.style
    assert captured[0][2].speech_config.voice_config.prebuilt_voice_config.voice_name == "Kore"

    # Case B: speech_metadata rejected -> falls back to plain string contents
    plain_calls = []

    class FakeModelsPlainFallback:
        def generate_content(self, *, model, contents, config):
            plain_calls.append(type(contents).__name__)
            if not isinstance(contents, str):
                raise RuntimeError("speech_metadata unsupported in preview")
            # Verbatim script only — never inject spoken instructions into contents
            assert contents == "Bonjour Paris!"
            assert "fluent bilingual" not in contents.lower()
            return SimpleNamespace(
                candidates=[
                    SimpleNamespace(
                        content=SimpleNamespace(
                            parts=[
                                SimpleNamespace(
                                    inline_data=SimpleNamespace(
                                        data=_make_wav_bytes(),
                                        mime_type="audio/wav",
                                    )
                                )
                            ]
                        )
                    )
                ]
            )

    monkeypatch.setattr(
        tts_service.genai,
        "Client",
        lambda api_key=None, **_kwargs: SimpleNamespace(models=FakeModelsPlainFallback()),
    )

    data_b, mime_b, src_b = asyncio.run(svc.synthesize_with_meta("Bonjour Paris!", "gemini-puck"))
    assert src_b == "ai"
    assert mime_b == "audio/wav"
    assert plain_calls == ["Part", "str"]

    # Case C: 404 model not found recovers to gemini-3.8-flash-lite-tts
    models_tried = []

    class FakeModels404:
        def generate_content(self, *, model, contents, config):
            models_tried.append(model)
            if model == "gemini-3.8-flash-tts":
                raise RuntimeError("404 NOT_FOUND: gemini-3.8-flash-tts not available")
            return SimpleNamespace(
                candidates=[
                    SimpleNamespace(
                        content=SimpleNamespace(
                            parts=[
                                SimpleNamespace(
                                    inline_data=SimpleNamespace(
                                        data=_make_wav_bytes(),
                                        mime_type="audio/wav",
                                    )
                                )
                            ]
                        )
                    )
                ]
            )

    monkeypatch.setattr(
        tts_service.genai,
        "Client",
        lambda api_key=None, **_kwargs: SimpleNamespace(models=FakeModels404()),
    )

    _, _, src_c = asyncio.run(svc.synthesize_with_meta("C'est la vie!", "gemini-charon"))
    assert src_c == "ai"
    assert models_tried[0] == "gemini-3.8-flash-tts"
    assert "gemini-3.8-flash-lite-tts" in models_tried


def test_gemini_tts_falls_back_to_kokoro_without_crashing(tmp_path: Path, monkeypatch):
    env_file = tmp_path / ".env"
    env_file.write_text("", encoding="utf-8")
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    cfg = ConfigManager(env_path=env_file, config_file=tmp_path / "cfg.json")
    svc = TTSService(models_dir=tmp_path / "models", config_manager=cfg)

    kokoro_calls = []

    def fake_kokoro(text: str, voice_name: str = "af_heart"):
        kokoro_calls.append((text, voice_name))
        return _make_wav_bytes(), "audio/wav"

    monkeypatch.setattr(svc, "_synthesize_kokoro_sync", fake_kokoro)

    data, mime, src = asyncio.run(
        svc.synthesize_with_meta("Fallback phrase", "gemini-fenrir")
    )
    assert src == "fallback"
    assert mime == "audio/wav"
    assert data[:4] == b"RIFF"
    assert kokoro_calls == [("Fallback phrase", "am_adam")]


def test_kasha_pronunciation_exception_applied_before_tts(tmp_path: Path, monkeypatch):
    assert (
        tts_service.apply_pronunciation_exceptions("Welcome Kasha! It's Kasha's turn, kasha.")
        == "Welcome Kaysha! It's Kaysha's turn, Kaysha."
    )
    assert tts_service.apply_pronunciation_exceptions("kashan") == "kashan"

    env_file = tmp_path / ".env"
    env_file.write_text("", encoding="utf-8")
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    cfg = ConfigManager(env_path=env_file, config_file=tmp_path / "cfg.json")
    svc = TTSService(models_dir=tmp_path / "models", config_manager=cfg)

    kokoro_calls = []

    def fake_kokoro(text: str, voice_name: str = "af_heart"):
        kokoro_calls.append(text)
        return _make_wav_bytes(), "audio/wav"

    monkeypatch.setattr(svc, "_synthesize_kokoro_sync", fake_kokoro)

    asyncio.run(svc.synthesize_with_meta("Great answer, Kasha!", "uncle-buck"))
    assert kokoro_calls == ["Great answer, Kaysha!"]


def test_gemini_tts_retries_transient_errors_and_coalesces_inflight(tmp_path: Path, monkeypatch):
    env_file = tmp_path / ".env"
    env_file.write_text("GEMINI_API_KEY=fake-tts-key\n", encoding="utf-8")
    cfg = ConfigManager(env_path=env_file, config_file=tmp_path / "cfg.json")
    svc = TTSService(models_dir=tmp_path / "models", config_manager=cfg)
    monkeypatch.setattr(tts_service.time, "sleep", lambda _sec: None)

    attempts = []

    class FakeModelsTransientThenOk:
        def generate_content(self, *, model, contents, config):
            attempts.append((model, type(contents).__name__))
            if len(attempts) < 3:
                raise RuntimeError("503 Service Unavailable")
            return SimpleNamespace(
                candidates=[
                    SimpleNamespace(
                        content=SimpleNamespace(
                            parts=[
                                SimpleNamespace(
                                    inline_data=SimpleNamespace(
                                        data=_make_wav_bytes(),
                                        mime_type="audio/wav",
                                    )
                                )
                            ]
                        )
                    )
                ]
            )

    monkeypatch.setattr(
        tts_service.genai,
        "Client",
        lambda api_key=None, **_kwargs: SimpleNamespace(models=FakeModelsTransientThenOk()),
    )

    # First call hits 2 transient 503s and succeeds on attempt 3 with native SpeechMetadata preserved
    _data, _mime, src = asyncio.run(svc.synthesize_with_meta("Paris question", "gemini-kore"))
    assert src == "ai"
    assert attempts == [
        ("gemini-3.8-flash-tts", "Part"),
        ("gemini-3.8-flash-tts", "Part"),
        ("gemini-3.8-flash-tts", "Part"),
    ]

    # Concurrent calls for a new un-cached phrase coalesce into a single Gemini call
    inflight_calls = []

    class FakeSlowModels:
        def generate_content(self, *, model, contents, config):
            inflight_calls.append(model)
            return SimpleNamespace(
                candidates=[
                    SimpleNamespace(
                        content=SimpleNamespace(
                            parts=[
                                SimpleNamespace(
                                    inline_data=SimpleNamespace(
                                        data=_make_wav_bytes(),
                                        mime_type="audio/wav",
                                    )
                                )
                            ]
                        )
                    )
                ]
            )

    monkeypatch.setattr(
        tts_service.genai,
        "Client",
        lambda api_key=None, **_kwargs: SimpleNamespace(models=FakeSlowModels()),
    )

    async def _run_concurrent():
        return await asyncio.gather(
            svc.synthesize_with_meta("Simultaneous line", "gemini-kore"),
            svc.synthesize_with_meta("Simultaneous line", "gemini-kore"),
        )

    res_a, res_b = asyncio.run(_run_concurrent())
    assert res_a[2] == "ai" and res_b[2] == "ai"
    assert res_a[0] == res_b[0]
    assert len(inflight_calls) == 1


def test_kokoro_synthesis_serializes_concurrent_calls(tmp_path: Path, monkeypatch):
    import threading
    import time
    import numpy as np

    env_file = tmp_path / ".env"
    env_file.write_text("", encoding="utf-8")
    cfg = ConfigManager(env_path=env_file, config_file=tmp_path / "cfg.json")
    models_dir = tmp_path / "models"
    models_dir.mkdir(parents=True, exist_ok=True)
    (models_dir / "kokoro-v1.0.onnx").write_bytes(b"fake")
    (models_dir / "voices-v1.0.bin").write_bytes(b"fake")
    svc = TTSService(models_dir=models_dir, config_manager=cfg)

    active = 0
    max_active = 0
    counter_lock = threading.Lock()

    class FakeKokoro:
        def create(self, text, voice="", speed=1.0, lang="en-us"):
            nonlocal active, max_active
            with counter_lock:
                active += 1
                max_active = max(max_active, active)
            time.sleep(0.06)
            with counter_lock:
                active -= 1
            return np.zeros(480, dtype=np.float32), 24000

    svc._kokoro = FakeKokoro()

    async def _run_three():
        return await asyncio.gather(
            svc.synthesize_with_meta("First up: Kelly!", "uncle-buck"),
            svc.synthesize_with_meta("Question one text.", "uncle-buck"),
            svc.synthesize_with_meta("Answer prewarm text.", "uncle-buck"),
        )

    results = asyncio.run(_run_three())
    assert len(results) == 3
    assert all(r[1] == "audio/wav" and r[2] == "local" and len(r[0]) > 44 for r in results)
    assert max_active == 1


def test_offline_tts_normalizes_comma_numbers_and_phonetics():
    from src.audio.tts_service import apply_pronunciation_exceptions, normalize_offline_tts_text

    # Gemini path only rewrites universal exceptions (Kasha), leaving comma-numbers & English intact
    assert apply_pronunciation_exceptions("Kasha guessed 3,000 for protagonist.") == "Kaysha guessed 3,000 for protagonist."

    # Offline Kokoro/Piper path expands comma numbers and fixes mispronounced words
    out = normalize_offline_tts_text("The protagonist climbed 19,341 feet after visiting 3,000 Louvre exhibits.")
    assert "nineteen thousand three hundred forty-one" in out
    assert "three thousand" in out
    assert "pro-tag-uh-nist" in out
    assert "Loov-ruh" in out


def test_tts_rejects_off_and_preserves_inflight_on_caller_cancel(tmp_path: Path, monkeypatch):
    import time
    import pytest

    env_file = tmp_path / ".env"
    env_file.write_text("", encoding="utf-8")
    cfg = ConfigManager(env_path=env_file, config_file=tmp_path / "config.json")
    svc = TTSService(models_dir=tmp_path / "models", config_manager=cfg)

    with pytest.raises(ValueError, match="muted"):
        asyncio.run(svc.synthesize_with_meta("Hello", "off"))

    calls = 0
    wav = _make_wav_bytes()

    def _slow_kokoro(self, text, voice_name="af_heart"):
        nonlocal calls
        calls += 1
        time.sleep(0.12)
        return wav, "audio/wav"

    monkeypatch.setattr(TTSService, "_synthesize_kokoro_sync", _slow_kokoro)

    async def _scenario():
        t1 = asyncio.create_task(svc.synthesize_with_meta("Coalesce cancel test", "uncle-buck"))
        await asyncio.sleep(0.02)
        t1.cancel()
        try:
            await t1
        except asyncio.CancelledError:
            pass
        # Second caller should still coalesce onto the already-running task (1 total synthesis)
        res = await svc.synthesize_with_meta("Coalesce cancel test", "uncle-buck")
        assert res[0] == wav
        assert calls == 1

    asyncio.run(_scenario())


def test_gemini_tts_billing_402_cools_down_and_falls_back(tmp_path: Path, monkeypatch):
    env_file = tmp_path / ".env"
    env_file.write_text("GEMINI_API_KEY=fake-tts-key\n", encoding="utf-8")
    cfg = ConfigManager(env_path=env_file, config_file=tmp_path / "cfg.json")
    svc = TTSService(models_dir=tmp_path / "models", config_manager=cfg)

    gemini_calls = []

    class FakeModels402:
        def generate_content(self, *, model, contents, config):
            gemini_calls.append(model)
            raise RuntimeError(
                "402 RESOURCE_EXHAUSTED. {'error': {'code': 402, "
                "'message': 'Your prepayment credits are depleted.', 'status': 'RESOURCE_EXHAUSTED'}}"
            )

    monkeypatch.setattr(
        tts_service.genai,
        "Client",
        lambda api_key=None, **_kwargs: SimpleNamespace(models=FakeModels402()),
    )

    kokoro_calls = []

    def fake_kokoro(text: str, voice_name: str = "af_heart"):
        kokoro_calls.append((text, voice_name))
        return _make_wav_bytes(), "audio/wav"

    monkeypatch.setattr(svc, "_synthesize_kokoro_sync", fake_kokoro)

    # First call hits 402 -> no retries, no fallback Gemini model, sets billing cooldown & falls back to Kokoro
    data1, mime1, src1 = asyncio.run(svc.synthesize_with_meta("Line one", "gemini-puck"))
    assert src1 == "fallback"
    assert mime1 == "audio/wav"
    assert data1[:4] == b"RIFF"
    assert gemini_calls == ["gemini-3.8-flash-tts"]
    assert svc.last_fallback_reason == "billing"

    # Second call during cooldown skips outbound Gemini API completely and preserves fallback reason
    _, _, src2 = asyncio.run(svc.synthesize_with_meta("Line two", "gemini-puck"))
    assert src2 == "fallback"
    assert gemini_calls == ["gemini-3.8-flash-tts"]
    assert svc.last_fallback_reason == "billing"
    assert len(kokoro_calls) == 2

    # Fallback audio is NOT cached under active Gemini key, and reset_cooldown() allows recovery
    svc.reset_cooldown()
    assert svc.last_fallback_reason == ""

    class FakeModelsRecovered:
        def generate_content(self, *, model, contents, config):
            gemini_calls.append(model)
            return SimpleNamespace(
                candidates=[
                    SimpleNamespace(
                        content=SimpleNamespace(
                            parts=[
                                SimpleNamespace(
                                    inline_data=SimpleNamespace(
                                        data=_make_wav_bytes(),
                                        mime_type="audio/wav",
                                    )
                                )
                            ]
                        )
                    )
                ]
            )

    monkeypatch.setattr(
        tts_service.genai,
        "Client",
        lambda api_key=None, **_kwargs: SimpleNamespace(models=FakeModelsRecovered()),
    )

    _, _, src3 = asyncio.run(svc.synthesize_with_meta("Line one", "gemini-puck"))
    assert src3 == "ai"
    assert svc.last_fallback_reason == ""
    assert len(gemini_calls) == 2
