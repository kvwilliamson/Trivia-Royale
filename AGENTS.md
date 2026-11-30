# Trivia Royale — Repository Contract

## 1. Verified Commands
- Test: `venv/bin/python -m pytest -q`
- Run locally: `venv/bin/python TriviaRoyale.py` (supports `--port 8765`, `--host 127.0.0.1`, `--no-browser`)
- Bank audit: `venv/bin/python scripts/bank_tool.py --audit`
- Bank dry-run merge: `venv/bin/python scripts/bank_tool.py --merge <batch.json> --dry-run`

## 2. Hard Invariants (DON'T -> DO)
- **Test runner:** DON'T run bare `pytest` (system Python lacks `fastapi`, `google-genai`, `soundfile`) -> DO run `venv/bin/python -m pytest -q` (53 tests, ~33s).
- **Gemini SDK:** DON'T import deprecated `google.generativeai` or add models in `DEPRECATED_GEMINI_MODELS` -> DO use `from google import genai` and `google.genai.types`.
- **Offline question banks (1,403 questions):** DON'T hand-edit or overwrite `assets/questions_{easy,medium,hard}.json` -> DO validate and atomically merge via `scripts/bank_tool.py --merge` (with `--dry-run` first).
- **Zero-Token Mode:** DON'T allow outbound AI/cloud calls when `settings.zero_token_mode` is `True` -> DO gate Gemini/Mistral/Edge-TTS/Nano Banana behind `zero_token_mode` and fall back to local Kokoro, built-in mascots, and `fallback_bank.py`.
- **User state & secrets:** DON'T hardcode API keys, mutate `.env`, or commit secrets -> DO read/write user overrides only through `ConfigManager` (`~/.trivia_royale/config.json`).
- **Large binaries:** DON'T commit `.onnx` or `.bin` voice model weights to Git -> DO keep them in gitignored `models/` and let runtime download helpers fetch them.

## 3. Off-Limits / Escalation Boundaries
- **Never commit:** `.env`, `~/.trivia_royale/*`, or local ONNX/Kokoro/Piper model weight files.
- **Pause & confirm before changing:**
  - `src/audio/tts_service.py` (Gemini TTS retries, `speech_metadata` fallback, Kokoro thread-safety lock, in-flight coalescing).
  - `src/ai/icon_service.py` (mascot caching, fuzzy reuse, zero-text prompt constraints, key-lock coalescing).
  - `assets/questions_*.json` schema (canonical 11-key format enforced by `scripts/bank_tool.py`).

## 4. Conditional Rules
- `.agents/rules/audio_and_mascots.md` — Loaded automatically for `src/audio/**` and `src/ai/icon_service.py`.
- `.agents/rules/question_bank_and_ai.md` — Loaded automatically for `assets/questions_*.json`, `scripts/bank_tool.py`, and `src/ai/{fallback_bank,gemini_provider,generator,history}.py`.
