"""In-memory multi-engine TTS service supporting Gemini 3.8 Flash TTS & offline Kokoro-82M voices."""

from __future__ import annotations

import asyncio
import base64
import io
import logging
import random
import re
import time
import wave
from collections import OrderedDict
from pathlib import Path
from threading import Lock
from typing import Any, Optional

import requests
import soundfile as sf
from google import genai
from google.genai import types

from src.ai.gemini_provider import _is_auth_error, _is_billing_error, _is_model_not_found_error
from src.audio.pronunciation import PronunciationManager
from src.config import DEFAULT_TTS_MODEL, MODELS_DIR, ConfigManager

logger = logging.getLogger("trivia_royale.tts")

EDGE_VOICE = "en-US-AvaNeural"
KOKORO_DEFAULT_VOICE = "af_heart"
PIPER_MODEL_NAME = "en_US-lessac-medium"

FALLBACK_TTS_MODELS: tuple[str, ...] = (
    "gemini-3.8-flash-lite-tts",
    "gemini-2.5-flash-preview-tts",
)

# Maps engine id -> (Gemini voice_name, persona style description, Kokoro fallback voice)
GEMINI_VOICE_PROFILES: dict[str, tuple[str, str, str]] = {
    "gemini-kore": (
        "Kore",
        "Charismatic, articulate TV game-show host with warm clarity.",
        "af_heart",
    ),
    "gemini-puck": (
        "Puck",
        "Upbeat, playful, energetic party-trivia host.",
        "am_michael",
    ),
    "gemini-fenrir": (
        "Fenrir",
        "Bold, resonant prime-time game-show announcer.",
        "am_adam",
    ),
    "gemini-aoede": (
        "Aoede",
        "Warm, expressive, natural storyteller host.",
        "af_bella",
    ),
    "gemini-charon": (
        "Charon",
        "Crisp, authoritative classic quizmaster.",
        "bm_george",
    ),
}

KOKORO_VOICE_MAP: dict[str, str] = {
    "princess": "af_heart",
    "uncle-buck": "am_adam",
    "Kokoro-82M": "am_adam",
    "british-host": "bm_george",
    "piper": "af_bella",
    "Piper": "af_bella",
    "edge-tts": "af_heart",
    **{k: v[2] for k, v in GEMINI_VOICE_PROFILES.items()},
}

_DEFAULT_PRONUNCIATION_MANAGER = PronunciationManager()


def apply_pronunciation_exceptions(text: str) -> str:
    """Rewrite universal configured words (scope='all') for accurate announcer pronunciation."""
    return _DEFAULT_PRONUNCIATION_MANAGER.apply_universal(text)


def normalize_offline_tts_text(text: str) -> str:
    """Normalize comma-numbers, currency, decades, Roman numerals, units, and phonetics for Kokoro/Piper."""
    return _DEFAULT_PRONUNCIATION_MANAGER.apply_offline(text)


def _ensure_playable_audio(raw_bytes: bytes, mime_type: str = "") -> tuple[bytes, str]:
    """Ensure audio bytes are in a browser-playable WAV/MP3/OGG container."""
    if not raw_bytes:
        raise RuntimeError("TTS model returned empty audio bytes.")

    data = bytes(raw_bytes)
    if data[:4] == b"RIFF":
        return data, "audio/wav"

    clean_mime = (mime_type or "").lower().split(";")[0].strip()
    if clean_mime in ("audio/mpeg", "audio/mp3", "audio/ogg"):
        return data, clean_mime

    # Wrap raw 16-bit signed little-endian mono PCM into a standard RIFF WAV container
    sample_rate = 24000
    rate_match = re.search(r"rate=(\d+)", mime_type or "", flags=re.IGNORECASE)
    if rate_match:
        try:
            parsed = int(rate_match.group(1))
            if 8000 <= parsed <= 96000:
                sample_rate = parsed
        except ValueError:
            pass

    buf = io.BytesIO()
    with wave.open(buf, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        wf.writeframes(data)
    return buf.getvalue(), "audio/wav"


def _extract_gemini_audio(response: Any) -> Optional[tuple[bytes, str]]:
    """Extract raw audio bytes and mime_type from a Gemini generate_content response."""
    for cand in getattr(response, "candidates", None) or []:
        content = getattr(cand, "content", None)
        for part in getattr(content, "parts", None) or []:
            inline = getattr(part, "inline_data", None)
            if not inline:
                continue
            raw_data = getattr(inline, "data", None)
            mime_type = str(getattr(inline, "mime_type", "") or "")
            if isinstance(raw_data, (bytes, bytearray)) and raw_data:
                return bytes(raw_data), mime_type
            if isinstance(raw_data, str) and raw_data.strip():
                payload = raw_data.split(",", 1)[-1] if raw_data.startswith("data:") else raw_data
                return base64.b64decode(payload), mime_type
    return None


class TTSService:
    """Thread-safe, temp-file-free TTS synthesizer with Gemini 3.8 AI & Kokoro-82M fallback."""

    def __init__(
        self,
        models_dir: Optional[Path] = None,
        cache_size: int = 128,
        config_manager: Optional[ConfigManager] = None,
        pronunciation_manager: Optional[PronunciationManager] = None,
    ) -> None:
        self.models_dir = models_dir or MODELS_DIR
        self.models_dir.mkdir(parents=True, exist_ok=True)
        self.cache_size = cache_size
        self.config_manager = config_manager
        self.pronunciations = pronunciation_manager or _DEFAULT_PRONUNCIATION_MANAGER

        self._kokoro: Any = None
        self._piper: Any = None
        self.last_model_used: str = ""
        self.last_fallback_reason: str = ""
        self._model_lock = Lock()
        self._cache_lock = Lock()
        self._cache: OrderedDict[tuple[Any, ...], tuple[bytes, str, str]] = OrderedDict()
        self._inflight: dict[tuple[Any, ...], asyncio.Task[tuple[bytes, str, str]]] = {}
        self._unsupported_speech_meta_models: set[str] = set()
        self._gemini_cooldown_until: float = 0.0

    def _is_zero_token_mode(self) -> bool:
        return bool(self.config_manager and self.config_manager.settings.zero_token_mode)

    def reset_cooldown(self) -> None:
        """Clear any active Gemini TTS cooldown (e.g., after updating API settings)."""
        self._gemini_cooldown_until = 0.0
        self.last_fallback_reason = ""

    def clear_cache(self) -> None:
        """Clear cached synthesized audio (e.g., after updating pronunciation rules)."""
        with self._cache_lock:
            self._cache.clear()
        self.reset_cooldown()

    def _get_cached(self, key: tuple[Any, ...]) -> Optional[tuple[bytes, str, str]]:
        with self._cache_lock:
            val = self._cache.get(key)
            if val is not None:
                self._cache.move_to_end(key)
            return val

    def _set_cached(self, key: tuple[Any, ...], data: tuple[bytes, str, str]) -> None:
        with self._cache_lock:
            self._cache[key] = data
            self._cache.move_to_end(key)
            while len(self._cache) > self.cache_size:
                self._cache.popitem(last=False)

    def _download_file(self, url: str, dest_path: Path) -> bool:
        if dest_path.exists() and dest_path.stat().st_size > 0:
            return True
        logger.info("Downloading TTS model asset to %s...", dest_path)
        try:
            response = requests.get(url, stream=True, timeout=60)
            response.raise_for_status()
            tmp_path = dest_path.with_suffix(dest_path.suffix + ".tmp")
            with tmp_path.open("wb") as f:
                for chunk in response.iter_content(chunk_size=8192):
                    if chunk:
                        f.write(chunk)
            tmp_path.replace(dest_path)
            return True
        except Exception as exc:
            logger.error("Model download failed for %s: %s", url, exc)
            return False

    @staticmethod
    def _is_speech_metadata_unsupported(exc: Exception) -> bool:
        msg = str(exc).lower()
        return isinstance(exc, (AttributeError, TypeError)) or any(
            tok in msg
            for tok in (
                "speech_metadata",
                "speechmetadata",
                "unknown name",
                "invalid_argument",
                "cannot find field",
            )
        )

    @staticmethod
    def _is_rate_limit_or_timeout_error(exc: Exception) -> bool:
        if isinstance(exc, TimeoutError):
            return True
        upper = str(exc).upper()
        return bool(
            re.search(r"\b429\b", upper)
            or any(
                tok in upper
                for tok in (
                    "RESOURCE_EXHAUSTED",
                    "TOO MANY REQUESTS",
                    "RATE LIMIT",
                    "RATE_LIMIT",
                    "TIMED OUT",
                    "TIMEOUT",
                )
            )
        )

    def _call_single_gemini_tts_model(
        self,
        *,
        client: Any,
        model_id: str,
        text: str,
        voice_name: str,
        style: str,
    ) -> tuple[bytes, str]:
        if self._is_zero_token_mode():
            raise PermissionError("Gemini TTS is disabled in Zero-Token Mode.")
        gen_config = types.GenerateContentConfig(
            response_modalities=["AUDIO"],
            speech_config=types.SpeechConfig(
                voice_config=types.VoiceConfig(
                    prebuilt_voice_config=types.PrebuiltVoiceConfig(
                        voice_name=voice_name
                    )
                )
            ),
        )

        # Attempt 1: Native Gemini 3.8 SpeechMetadata delivery style + verbatim text
        speech_meta_rejected = False
        if model_id not in self._unsupported_speech_meta_models:
            try:
                styled_part = types.Part(
                    text=text,
                    speech_metadata=types.SpeechMetadata(style=style),
                )
                response = client.models.generate_content(
                    model=model_id,
                    contents=styled_part,
                    config=gen_config,
                )
                extracted = _extract_gemini_audio(response)
                if extracted:
                    return _ensure_playable_audio(extracted[0], extracted[1])
                raise RuntimeError(f"Gemini TTS model '{model_id}' returned no audio data.")
            except Exception as exc:
                if (
                    _is_auth_error(exc)
                    or _is_billing_error(exc)
                    or _is_model_not_found_error(exc)
                    or self._is_rate_limit_or_timeout_error(exc)
                ):
                    raise
                if not self._is_speech_metadata_unsupported(exc):
                    raise
                speech_meta_rejected = True
                logger.info(
                    "Model %s rejected speech_metadata (%s); trying clean verbatim text.",
                    model_id,
                    exc,
                )

        # Attempt 2 (only when speech_metadata is unsupported on this model):
        # Pass ONLY the clean verbatim script — never inject instructions into contents.
        response = client.models.generate_content(
            model=model_id,
            contents=text,
            config=gen_config,
        )
        extracted = _extract_gemini_audio(response)
        if not extracted:
            raise RuntimeError(f"Gemini TTS model '{model_id}' returned no audio data.")
        if speech_meta_rejected:
            self._unsupported_speech_meta_models.add(model_id)
        return _ensure_playable_audio(extracted[0], extracted[1])

    def _synthesize_gemini_with_retries(
        self,
        *,
        client: Any,
        model_id: str,
        text: str,
        voice_name: str,
        style: str,
        max_attempts: int,
    ) -> tuple[bytes, str]:
        last_exc: Optional[Exception] = None
        for attempt in range(max_attempts):
            try:
                self.last_model_used = model_id
                return self._call_single_gemini_tts_model(
                    client=client,
                    model_id=model_id,
                    text=text,
                    voice_name=voice_name,
                    style=style,
                )
            except Exception as exc:
                last_exc = exc
                if (
                    _is_auth_error(exc)
                    or _is_billing_error(exc)
                    or _is_model_not_found_error(exc)
                    or self._is_rate_limit_or_timeout_error(exc)
                ):
                    raise
                if attempt + 1 >= max_attempts:
                    raise
                delay = (0.35 * (2**attempt)) + random.uniform(0.0, 0.15)
                logger.warning(
                    "Gemini TTS (%s) transient failure on attempt %d/%d (%s); retrying in %.2fs.",
                    model_id,
                    attempt + 1,
                    max_attempts,
                    exc,
                    delay,
                )
                time.sleep(delay)
        raise last_exc or RuntimeError(f"Gemini TTS failed on {model_id}.")

    def _synthesize_gemini_tts_sync(self, text: str, engine: str) -> tuple[bytes, str]:
        if self._is_zero_token_mode():
            raise PermissionError("Gemini TTS is disabled in Zero-Token Mode.")
        api_key = self.config_manager.gemini_api_key if self.config_manager else None
        if not api_key:
            raise ValueError("Gemini API key is not configured for Gemini TTS.")
        if time.monotonic() < self._gemini_cooldown_until:
            reason = self.last_fallback_reason or "rate_limit"
            raise RuntimeError(f"Gemini TTS temporarily cooling down ({reason}).")

        tts_model = (
            self.config_manager.settings.tts_model
            if self.config_manager
            else DEFAULT_TTS_MODEL
        )
        voice_name, persona_style, _ = GEMINI_VOICE_PROFILES[engine]
        style = (
            f"{persona_style} Fluent bilingual speaker with seamless code-switching between "
            "American English and authentic native Parisian French phonology (proper nasal vowels, "
            "silent final consonants, and liaisons) for all French words, names, and phrases, "
            "while also pronouncing other foreign words and names in their authentic native accent."
        )

        client = genai.Client(
            api_key=api_key,
            http_options=types.HttpOptions(api_version="v1beta", timeout=15000),
        )
        models_to_try = [tts_model] + [m for m in FALLBACK_TTS_MODELS if m != tts_model]
        last_exc: Optional[Exception] = None

        for idx, candidate_model in enumerate(models_to_try):
            attempts = 3 if idx == 0 else 2
            try:
                result = self._synthesize_gemini_with_retries(
                    client=client,
                    model_id=candidate_model,
                    text=text,
                    voice_name=voice_name,
                    style=style,
                    max_attempts=attempts,
                )
                self._gemini_cooldown_until = 0.0
                self.last_fallback_reason = ""
                return result
            except Exception as exc:
                last_exc = exc
                if _is_billing_error(exc):
                    self._gemini_cooldown_until = time.monotonic() + 60.0
                    self.last_fallback_reason = "billing"
                    logger.warning(
                        "Gemini TTS billing/credits error (%s); cooling down 60s to Kokoro.",
                        exc,
                    )
                    raise
                if _is_auth_error(exc):
                    self._gemini_cooldown_until = time.monotonic() + 60.0
                    self.last_fallback_reason = "auth"
                    logger.warning(
                        "Gemini TTS auth error (%s); cooling down 60s to Kokoro.",
                        exc,
                    )
                    raise
                if self._is_rate_limit_or_timeout_error(exc):
                    self._gemini_cooldown_until = time.monotonic() + 20.0
                    self.last_fallback_reason = "rate_limit"
                    logger.warning(
                        "Gemini TTS rate-limited/timed out (%s); cooling down 20s to Kokoro.",
                        exc,
                    )
                    raise
                self.last_fallback_reason = ""
                logger.warning(
                    "Gemini TTS model '%s' exhausted retries (%s).",
                    candidate_model,
                    exc,
                )
                continue
        raise last_exc or RuntimeError("All Gemini TTS models failed.")

    async def _synthesize_edge_tts(self, text: str) -> tuple[bytes, str]:
        if self._is_zero_token_mode():
            raise PermissionError("Edge Cloud TTS is disabled in Zero-Token Mode.")
        import edge_tts

        communicate = edge_tts.Communicate(text, EDGE_VOICE)
        audio_bytes = bytearray()
        async for chunk in communicate.stream():
            if chunk.get("type") == "audio" and chunk.get("data"):
                audio_bytes.extend(chunk["data"])
        if not audio_bytes:
            raise RuntimeError("edge-tts produced empty audio.")
        return bytes(audio_bytes), "audio/mpeg"

    def _synthesize_piper_sync(self, text: str) -> tuple[bytes, str]:
        import piper

        model_path = self.models_dir / f"{PIPER_MODEL_NAME}.onnx"
        config_path = self.models_dir / f"{PIPER_MODEL_NAME}.onnx.json"
        base_url = "https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/en/en_US/lessac/medium"

        if not self._download_file(f"{base_url}/{PIPER_MODEL_NAME}.onnx", model_path):
            raise RuntimeError("Missing Piper ONNX model file.")
        if not self._download_file(f"{base_url}/{PIPER_MODEL_NAME}.onnx.json", config_path):
            raise RuntimeError("Missing Piper config JSON file.")

        spoken_text = self.pronunciations.apply_offline(text)
        with self._model_lock:
            if self._piper is None:
                logger.info("Loading Piper voice model from %s", model_path)
                self._piper = piper.PiperVoice.load(str(model_path), str(config_path))
            chunks = list(self._piper.synthesize(spoken_text))
        if not chunks:
            raise RuntimeError("Piper synthesis produced zero audio chunks.")

        buf = io.BytesIO()
        with wave.open(buf, "wb") as wav_file:
            first = chunks[0]
            wav_file.setframerate(first.sample_rate)
            wav_file.setsampwidth(first.sample_width)
            wav_file.setnchannels(first.sample_channels)
            for chunk in chunks:
                wav_file.writeframes(chunk.audio_int16_bytes)

        data = buf.getvalue()
        if len(data) <= 44:
            raise RuntimeError("Piper produced empty WAV audio.")
        return data, "audio/wav"

    def _synthesize_kokoro_sync(
        self, text: str, voice_name: str = KOKORO_DEFAULT_VOICE
    ) -> tuple[bytes, str]:
        from kokoro_onnx import Kokoro

        model_path = self.models_dir / "kokoro-v1.0.onnx"
        voices_path = self.models_dir / "voices-v1.0.bin"
        base_url = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0"

        if not self._download_file(f"{base_url}/kokoro-v1.0.onnx", model_path):
            raise RuntimeError("Missing Kokoro ONNX model file.")
        if not self._download_file(f"{base_url}/voices-v1.0.bin", voices_path):
            raise RuntimeError("Missing Kokoro voices bin file.")

        spoken_text = self.pronunciations.apply_offline(text)
        with self._model_lock:
            if self._kokoro is None:
                logger.info("Loading Kokoro model from %s", model_path)
                self._kokoro = Kokoro(str(model_path), str(voices_path))
            # Serialize kokoro.create() so concurrent ONNX/espeak-ng calls never race or corrupt audio
            samples, sample_rate = self._kokoro.create(
                spoken_text, voice=voice_name, speed=1.0, lang="en-us"
            )
        buf = io.BytesIO()
        sf.write(buf, samples, sample_rate, format="WAV")
        data = buf.getvalue()
        if len(data) <= 44:
            raise RuntimeError("Kokoro produced empty WAV audio.")
        return data, "audio/wav"

    async def _run_engine(self, engine: str, text: str) -> tuple[bytes, str]:
        if engine in GEMINI_VOICE_PROFILES:
            return await asyncio.to_thread(
                self._synthesize_gemini_tts_sync, text, engine
            )
        if engine in ("princess", "uncle-buck", "british-host", "Kokoro-82M"):
            voice_name = KOKORO_VOICE_MAP.get(engine, KOKORO_DEFAULT_VOICE)
            return await asyncio.to_thread(
                self._synthesize_kokoro_sync, text, voice_name
            )
        if engine in ("piper", "Piper"):
            return await asyncio.to_thread(self._synthesize_piper_sync, text)
        if engine == "edge-tts":
            return await self._synthesize_edge_tts(text)
        return await asyncio.to_thread(
            self._synthesize_kokoro_sync, text, KOKORO_DEFAULT_VOICE
        )

    async def synthesize_with_meta(
        self, text: str, engine: str = "gemini-kore"
    ) -> tuple[bytes, str, str]:
        """Synthesize text and return (audio_bytes, media_type, source)."""
        cleaned = (text or "").strip()
        if not cleaned:
            raise ValueError("Text to synthesize cannot be empty.")
        if engine == "off":
            raise ValueError("TTS engine is muted ('off').")
        spoken_text = self.pronunciations.apply_universal(cleaned)

        valid_engines = {
            *GEMINI_VOICE_PROFILES.keys(),
            "princess",
            "uncle-buck",
            "british-host",
            "piper",
            "edge-tts",
            "Kokoro-82M",
            "Piper",
        }
        normalized_engine = engine if engine in valid_engines else "gemini-kore"

        zero_token_mode = bool(
            self.config_manager and self.config_manager.settings.zero_token_mode
        )
        tts_model = (
            self.config_manager.settings.tts_model
            if self.config_manager
            else DEFAULT_TTS_MODEL
        )
        has_gemini_key = bool(
            self.config_manager and self.config_manager.gemini_api_key
        )
        is_cloud_engine = normalized_engine in GEMINI_VOICE_PROFILES or normalized_engine == "edge-tts"
        if zero_token_mode and is_cloud_engine:
            cache_key = (normalized_engine, "zero-token-local", spoken_text)
        else:
            cache_key = (
                (normalized_engine, tts_model, has_gemini_key, spoken_text)
                if normalized_engine in GEMINI_VOICE_PROFILES
                else (normalized_engine, "local", spoken_text)
            )

        cached = self._get_cached(cache_key)
        if cached is not None:
            return cached

        inflight = self._inflight.get(cache_key)
        if inflight is not None:
            return await asyncio.shield(inflight)

        async def _produce() -> tuple[bytes, str, str]:
            if zero_token_mode and is_cloud_engine:
                fallback_voice = KOKORO_VOICE_MAP.get(normalized_engine, KOKORO_DEFAULT_VOICE)
                data, mime = await asyncio.to_thread(
                    self._synthesize_kokoro_sync, spoken_text, fallback_voice
                )
                entry = (data, mime, "local")
                self._set_cached(cache_key, entry)
                return entry

            try:
                data, mime = await self._run_engine(normalized_engine, spoken_text)
                source = "ai" if is_cloud_engine else "local"
                if source == "ai":
                    self.last_fallback_reason = ""
                entry = (data, mime, source)
                self._set_cached(cache_key, entry)
                return entry
            except Exception as primary_exc:
                logger.warning(
                    "TTS engine '%s' failed after retries (%s); falling back to Kokoro-82M.",
                    normalized_engine,
                    primary_exc,
                )

            fallback_voice = KOKORO_VOICE_MAP.get(normalized_engine, KOKORO_DEFAULT_VOICE)
            try:
                data, mime = await asyncio.to_thread(
                    self._synthesize_kokoro_sync, spoken_text, fallback_voice
                )
                entry = (data, mime, "fallback")
                # Avoid caching fallback under an active cloud engine so transient network hiccups recover cleanly
                if not (
                    normalized_engine == "edge-tts"
                    or (normalized_engine in GEMINI_VOICE_PROFILES and has_gemini_key)
                ):
                    self._set_cached(cache_key, entry)
                return entry
            except Exception as kokoro_exc:
                if not zero_token_mode and normalized_engine != "edge-tts":
                    try:
                        data, mime = await self._synthesize_edge_tts(spoken_text)
                        return data, mime, "fallback"
                    except Exception:
                        pass
                raise RuntimeError(f"All TTS engines failed: {kokoro_exc}") from kokoro_exc

        task = asyncio.create_task(_produce())
        self._inflight[cache_key] = task
        task.add_done_callback(
            lambda t, key=cache_key: self._inflight.pop(key, None)
            if self._inflight.get(key) is t
            else None
        )
        return await asyncio.shield(task)

    async def synthesize_offline_preview(
        self,
        text: str,
        *,
        engine: str = "uncle-buck",
        extra_rule: Optional[dict[str, str]] = None,
    ) -> tuple[bytes, str, str]:
        """Synthesize a live Kokoro preview with an optional unsaved pronunciation rule applied."""
        cleaned = (text or "").strip()
        if not cleaned:
            raise ValueError("Preview text cannot be empty.")
        preview_spoken = self.pronunciations.apply_offline(cleaned, extra_rule=extra_rule)
        voice_name = KOKORO_VOICE_MAP.get(engine, KOKORO_DEFAULT_VOICE)

        def _synth_raw() -> tuple[bytes, str]:
            from kokoro_onnx import Kokoro

            model_path = self.models_dir / "kokoro-v1.0.onnx"
            voices_path = self.models_dir / "voices-v1.0.bin"
            base_url = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0"
            if not self._download_file(f"{base_url}/kokoro-v1.0.onnx", model_path):
                raise RuntimeError("Missing Kokoro ONNX model file.")
            if not self._download_file(f"{base_url}/voices-v1.0.bin", voices_path):
                raise RuntimeError("Missing Kokoro voices bin file.")
            with self._model_lock:
                if self._kokoro is None:
                    self._kokoro = Kokoro(str(model_path), str(voices_path))
                samples, sample_rate = self._kokoro.create(
                    preview_spoken, voice=voice_name, speed=1.0, lang="en-us"
                )
            buf = io.BytesIO()
            sf.write(buf, samples, sample_rate, format="WAV")
            return buf.getvalue(), "audio/wav"

        data, mime = await asyncio.to_thread(_synth_raw)
        return data, mime, preview_spoken

    async def synthesize(
        self, text: str, engine: str = "gemini-kore"
    ) -> tuple[bytes, str]:
        """Synthesize text using requested voice profile with reliable Kokoro fallback."""
        data, mime, _source = await self.synthesize_with_meta(text, engine)
        return data, mime
