"""Google GenAI (Gemini) question provider with structured outputs & search grounding."""

from __future__ import annotations

import json
import logging
import re
from typing import Any, Optional

from google import genai
from google.genai import types

from src.ai.mistral_provider import extract_json_text, parse_llm_json_batch
from src.ai.schemas import LLMQuestionBatch, LLMQuestionItem, TriviaQuestion, normalize_question
from src.config import DEPRECATED_GEMINI_MODELS

logger = logging.getLogger("trivia_royale.gemini")

KNOWN_FALLBACK_MODELS: tuple[str, ...] = (
    "gemini-3.6-flash",
    "gemini-3.5-flash-lite",
)

# Remember models whose API rejects combining Search tools + response_schema so we don't waste Attempt 1 tokens
_COMBINED_GROUNDING_SCHEMA_UNSUPPORTED: set[str] = set()


def _is_auth_error(exc: Exception) -> bool:
    msg = str(exc)
    upper = msg.upper()
    if re.search(r"\b(401|403)\b", upper):
        return True
    return any(
        tok in upper
        for tok in (
            "API_KEY_INVALID",
            "API KEY NOT VALID",
            "UNAUTHENTICATED",
            "PERMISSION_DENIED",
        )
    )


def _is_billing_error(exc: Exception) -> bool:
    """Detect depleted prepayment credits / HTTP 402 billing stops (no point retrying)."""
    msg = str(exc)
    upper = msg.upper()
    return any(
        tok in upper
        for tok in (
            "402 ",
            "CODE': 402",
            '"CODE": 402',
            "PREPAYMENT CREDITS",
            "CREDITS ARE DEPLETED",
            "SPENDING LIMIT",
        )
    )


def _is_model_not_found_error(exc: Exception) -> bool:
    if _is_auth_error(exc):
        return False
    msg = str(exc)
    upper = msg.upper()
    return any(
        tok in upper
        for tok in (
            "404",
            "NOT_FOUND",
            "IS NOT FOUND",
            "NOT SUPPORTED FOR GENERATECONTENT",
        )
    )


def _extract_grounding_queries(response: Any) -> list[str]:
    """Safely extract Google Search grounding queries from a GenAI response."""
    queries: list[str] = []
    try:
        candidates = getattr(response, "candidates", None) or []
        for cand in candidates:
            meta = getattr(cand, "grounding_metadata", None)
            if meta:
                web_queries = getattr(meta, "web_search_queries", None) or []
                for q in web_queries:
                    if isinstance(q, str) and q.strip() and q.strip() not in queries:
                        queries.append(q.strip())
    except Exception as exc:
        logger.debug("Could not extract grounding metadata: %s", exc)
    return queries


def _extract_items_from_response(response: Any) -> list[LLMQuestionItem]:
    """Extract LLMQuestionItem list from response.parsed or response.text."""
    parsed = getattr(response, "parsed", None)
    if isinstance(parsed, LLMQuestionBatch) and parsed.questions:
        return parsed.questions
    if isinstance(parsed, dict) and "questions" in parsed:
        return LLMQuestionBatch.model_validate(parsed).questions

    raw_text = getattr(response, "text", None) or ""
    if raw_text:
        return parse_llm_json_batch(raw_text)
    raise RuntimeError("Gemini returned an empty response.")


def _normalize_batch(
    items: list[LLMQuestionItem],
    *,
    model_name: str,
    grounded: bool,
    grounding_queries: list[str],
    is_final: bool,
) -> list[TriviaQuestion]:
    results: list[TriviaQuestion] = []
    for item in items:
        norm = normalize_question(
            item,
            source="gemini",
            model_used=model_name,
            grounded=grounded,
            grounding_queries=grounding_queries,
            is_final=is_final,
        )
        if norm:
            results.append(norm)
    return results


def _generate_with_single_model(
    *,
    client: Any,
    model_name: str,
    system_instruction: str,
    user_prompt: str,
    use_search_grounding: bool,
    is_final: bool,
) -> tuple[list[TriviaQuestion], dict[str, Any]]:
    grounding_tool = types.Tool(google_search=types.GoogleSearch())

    if use_search_grounding:
        # Attempt 1: Search grounding + structured schema together (skip if model previously rejected combo)
        if model_name not in _COMBINED_GROUNDING_SCHEMA_UNSUPPORTED:
            try:
                config = types.GenerateContentConfig(
                    system_instruction=system_instruction,
                    tools=[grounding_tool],
                    response_mime_type="application/json",
                    response_schema=LLMQuestionBatch,
                    temperature=0.85,
                )
                response = client.models.generate_content(
                    model=model_name,
                    contents=user_prompt,
                    config=config,
                )
                items = _extract_items_from_response(response)
                queries = _extract_grounding_queries(response)
                grounded = bool(queries) or True
                questions = _normalize_batch(
                    items,
                    model_name=model_name,
                    grounded=grounded,
                    grounding_queries=queries,
                    is_final=is_final,
                )
                if questions:
                    return questions, {
                        "provider": "gemini",
                        "model_used": model_name,
                        "grounded": grounded,
                        "grounding_queries": queries,
                    }
            except Exception as exc:
                if _is_auth_error(exc) or _is_billing_error(exc) or _is_model_not_found_error(exc):
                    raise
                upper = str(exc).upper()
                if any(
                    tok in upper
                    for tok in (
                        "INVALID_ARGUMENT",
                        "CONTROLLED GENERATION",
                        "RESPONSE_SCHEMA",
                        "RESPONSE_MIME_TYPE",
                        "UNSUPPORTED",
                    )
                ):
                    _COMBINED_GROUNDING_SCHEMA_UNSUPPORTED.add(model_name)
                logger.info(
                    "Gemini combined grounding+schema attempt failed on %s (%s); trying fallback modes.",
                    model_name,
                    exc,
                )

        # Attempt 2: Search grounding without response_schema, parse JSON manually
        try:
            config_grounded_json = types.GenerateContentConfig(
                system_instruction=system_instruction,
                tools=[grounding_tool],
                temperature=0.85,
            )
            response = client.models.generate_content(
                model=model_name,
                contents=user_prompt + "\n\nRespond ONLY with valid raw JSON matching {\"questions\": [...]}.",
                config=config_grounded_json,
            )
            items = _extract_items_from_response(response)
            queries = _extract_grounding_queries(response)
            questions = _normalize_batch(
                items,
                model_name=model_name,
                grounded=True,
                grounding_queries=queries,
                is_final=is_final,
            )
            if questions:
                return questions, {
                    "provider": "gemini",
                    "model_used": model_name,
                    "grounded": True,
                    "grounding_queries": queries,
                }
        except Exception as exc:
            if _is_auth_error(exc) or _is_billing_error(exc) or _is_model_not_found_error(exc):
                raise
            logger.info(
                "Gemini grounded-only fallback failed on %s (%s); trying ungrounded structured output.",
                model_name,
                exc,
            )

    # Attempt 3 (or primary when use_search_grounding=False): Structured output without search tools
    config_plain = types.GenerateContentConfig(
        system_instruction=system_instruction,
        response_mime_type="application/json",
        response_schema=LLMQuestionBatch,
        temperature=0.85,
    )
    response = client.models.generate_content(
        model=model_name,
        contents=user_prompt,
        config=config_plain,
    )
    items = _extract_items_from_response(response)
    questions = _normalize_batch(
        items,
        model_name=model_name,
        grounded=False,
        grounding_queries=[],
        is_final=is_final,
    )
    if not questions:
        raise RuntimeError(f"Gemini model '{model_name}' produced no valid questions.")

    return questions, {
        "provider": "gemini",
        "model_used": model_name,
        "grounded": False,
        "grounding_queries": [],
    }


def generate_gemini_batch(
    *,
    api_key: str,
    model_name: str,
    system_instruction: str,
    user_prompt: str,
    use_search_grounding: bool = True,
    is_final: bool = False,
    zero_token_mode: bool = False,
) -> tuple[list[TriviaQuestion], dict[str, Any]]:
    """Generate trivia questions via google-genai with Search Grounding & auto model discovery."""
    if zero_token_mode:
        raise PermissionError("Gemini question generation is disabled in Zero-Token Mode.")
    if not api_key:
        raise ValueError("Gemini API key is not configured.")

    client = genai.Client(api_key=api_key)

    try:
        return _generate_with_single_model(
            client=client,
            model_name=model_name,
            system_instruction=system_instruction,
            user_prompt=user_prompt,
            use_search_grounding=use_search_grounding,
            is_final=is_final,
        )
    except Exception as exc:
        if not _is_model_not_found_error(exc):
            raise

        logger.warning(
            "Requested Gemini model '%s' was not found (%s). Checking available models...",
            model_name,
            exc,
        )
        candidates: list[str] = []
        try:
            for item in list_available_models(api_key):
                cid = item.get("id", "")
                if cid and cid != model_name and cid not in candidates:
                    candidates.append(cid)
        except Exception as list_exc:
            logger.debug("Could not list live models during 404 recovery: %s", list_exc)

        for fallback_id in KNOWN_FALLBACK_MODELS:
            if fallback_id != model_name and fallback_id not in candidates:
                candidates.append(fallback_id)

        if not candidates:
            raise

        last_exc: Exception = exc
        for fallback_model in candidates[:3]:
            logger.info("Retrying Gemini generation with fallback model '%s'.", fallback_model)
            try:
                return _generate_with_single_model(
                    client=client,
                    model_name=fallback_model,
                    system_instruction=system_instruction,
                    user_prompt=user_prompt,
                    use_search_grounding=use_search_grounding,
                    is_final=is_final,
                )
            except Exception as fb_exc:
                last_exc = fb_exc
                if _is_auth_error(fb_exc) or _is_billing_error(fb_exc):
                    raise
                if not _is_model_not_found_error(fb_exc):
                    raise
        raise last_exc


def generate_gemini_warmup_tidbit(
    *,
    api_key: str,
    model_name: str,
    zero_token_mode: bool = False,
) -> Optional[dict[str, str]]:
    """Fetch 1 fast ungrounded Medium general-trivia warm-up Q&A with minimal token cost."""
    if zero_token_mode or not api_key:
        return None
    client = genai.Client(api_key=api_key)
    prompt = (
        "Generate 1 surprising, fun Medium-difficulty general-knowledge trivia question and concise "
        "direct answer for a party warm-up. Keep the question to 1-2 crisp sentences. "
        'Return strict JSON only: {"question": "...", "answer": "..."}.'
    )
    config = types.GenerateContentConfig(
        response_mime_type="application/json",
        temperature=0.9,
        max_output_tokens=180,
    )
    models_to_try = [model_name] + [m for m in KNOWN_FALLBACK_MODELS[:1] if m != model_name]
    for idx, cand_model in enumerate(models_to_try):
        try:
            response = client.models.generate_content(
                model=cand_model,
                contents=prompt,
                config=config,
            )
            raw_text = (getattr(response, "text", None) or "").strip()
            if not raw_text:
                return None
            payload = json.loads(extract_json_text(raw_text))
            q_text = str(payload.get("question") or "").strip()
            a_text = str(payload.get("answer") or "").strip()
            if len(q_text) >= 10 and a_text:
                return {
                    "question": q_text,
                    "answer": a_text,
                    "difficulty": "Medium",
                    "source": "gemini",
                }
            return None
        except Exception as exc:
            if idx == 0 and _is_model_not_found_error(exc) and len(models_to_try) > 1:
                continue
            raise
    return None


def test_gemini_connection(
    api_key: Optional[str],
    model_name: str,
    *,
    zero_token_mode: bool = False,
) -> dict[str, Any]:
    """Run a minimal generate_content ping to verify API key & model access."""
    if zero_token_mode:
        return {"ok": False, "model": model_name, "detail": "Disabled in Zero-Token Mode (0 API tokens)."}
    if not api_key:
        return {"ok": False, "model": model_name, "detail": "Gemini API key is not configured."}
    try:
        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model=model_name,
            contents="Reply with OK.",
            config=types.GenerateContentConfig(max_output_tokens=8, temperature=0.0),
        )
        text = (getattr(response, "text", None) or "OK").strip()
        return {"ok": True, "model": model_name, "detail": f"Connected ({text[:32]})"}
    except Exception as exc:
        detail = str(exc).replace(api_key, "***")
        return {"ok": False, "model": model_name, "detail": detail[:220]}


def list_available_models(
    api_key: Optional[str],
    *,
    zero_token_mode: bool = False,
) -> list[dict[str, str]]:
    """Fetch available Gemini text-generation models dynamically via client.models.list()."""
    if zero_token_mode or not api_key:
        return []

    excluded_substrings = (
        "embedding",
        "imagen",
        "veo",
        "tts",
        "audio",
        "robotics",
        "aqa",
        "computer-use",
        "deep-research",
    )
    client = genai.Client(api_key=api_key)
    models: list[dict[str, str]] = []
    seen: set[str] = set()

    for m in client.models.list():
        raw_name = getattr(m, "name", "") or ""
        model_id = raw_name.removeprefix("models/").strip()
        if not model_id or model_id in seen:
            continue
        low = model_id.lower()
        if "gemini" not in low:
            continue
        if model_id in DEPRECATED_GEMINI_MODELS or low in DEPRECATED_GEMINI_MODELS:
            continue
        if any(bad in low for bad in excluded_substrings):
            continue

        actions = getattr(m, "supported_actions", None) or []
        if actions and "generateContent" not in actions:
            continue

        seen.add(model_id)
        display_name = (getattr(m, "display_name", None) or model_id).strip()
        models.append({"id": model_id, "label": f"{display_name} ({model_id})"})

    def _model_sort_key(item: dict[str, str]) -> tuple[int, int, str]:
        mid = item["id"].lower()
        ver = re.search(r"gemini-(\d+)(?:\.(\d+))?", mid)
        major = int(ver.group(1)) if ver else 0
        minor = int(ver.group(2)) if (ver and ver.group(2)) else 0
        return (major, minor, mid)

    # Sort newest numeric generation first (gemini-4, gemini-3.x, etc.)
    models.sort(key=_model_sort_key, reverse=True)
    return models
