---
trigger: glob
description: Guardrails for TTS audio synthesis, pronunciation scoping, and AI mascot generation.
globs: "**/src/audio/**, **/src/ai/icon_service.py"
---

# Audio (TTS) & Mascot Service Rules

- **Kokoro thread safety:** Always serialize `self._kokoro.create(...)` and `self._piper.synthesize(...)` inside `self._model_lock`; concurrent ONNX/espeak-ng calls race and corrupt audio.
- **Pronunciation scoping:** Keep offline normalizers (numbers, currency, decades, Roman numerals, French phonetics) in `scope="offline"` so Gemini AI's native multilingual phonology stays untouched; only use `scope="all"` for universal overrides (e.g., `Kasha`).
- **Gemini TTS fallback:** Never inject style instructions into the verbatim `contents` text when `speech_metadata` is unsupported; pass clean verbatim text only.
- **TTS caching:** Do not cache Kokoro fallback audio under an active Gemini API key so transient network errors recover automatically.
- **Mascot generation:** Preserve the strict zero-text prompt rule in `_build_icon_prompt`, serialize concurrent requests per subject+theme via `_get_key_lock`, and route `zero_token_mode` to `BUILTIN_MASCOTS` instead of SVG fallback when available.
