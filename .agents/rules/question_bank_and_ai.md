---
trigger: glob
description: Guardrails for offline question bank merges, mixed-mode ratios, deduplication, and Gemini provider fallback.
globs: "**/assets/questions_*.json, **/scripts/bank_tool.py, **/src/ai/fallback_bank.py, **/src/ai/gemini_provider.py, **/src/ai/generator.py, **/src/ai/history.py"
---

# Question Bank & AI Generation Rules

- **Atomic bank merges:** All additions to `assets/questions_{easy,medium,hard}.json` must pass `scripts/bank_tool.py --merge <file> --dry-run` with zero schema or fuzzy-dedup errors before writing.
- **Mixed mode ratios:** Preserve the 30% `standard` / 18% `multiple_choice` / 16% `three_clue` / 14% `two_truths_lie` / 10% `rapid_fire_blitz` / 12% `closest_guess` balance in both `bank_tool.py` and `fallback_bank.py`.
- **No specialty stripping:** Never strip clues or choices from specialty questions to fake a `standard` or `is_final` question in `fallback_bank.py`.
- **Deduplication:** Use `SessionQuestionGuard` and `are_questions_too_similar()` for session/history dedup; do not bypass fuzzy checks with exact-string-only comparisons.
- **Gemini 404/auth handling:** Fail fast on auth (`_is_auth_error`) and billing (`_is_billing_error`) errors; only trigger `list_available_models` recovery on 404 (`_is_model_not_found_error`).
