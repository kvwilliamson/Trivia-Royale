"""Shared JSON extraction helper and Mistral AI question provider."""

from __future__ import annotations

import json
import logging
import re
from typing import Any, Optional

import httpx
from pydantic import ValidationError

from src.ai.schemas import LLMQuestionBatch, LLMQuestionItem, TriviaQuestion, normalize_question

logger = logging.getLogger("trivia_royale.mistral")

MISTRAL_API_URL = "https://api.mistral.ai/v1/chat/completions"


def extract_json_text(raw_text: str) -> str:
    """Strip markdown code fences and slice to the outer JSON object or array."""
    cleaned = (raw_text or "").strip()
    fence_match = re.search(r"```(?:json)?\s*([\s\S]*?)```", cleaned, flags=re.IGNORECASE)
    if fence_match:
        cleaned = fence_match.group(1).strip()

    obj_idx = cleaned.find("{")
    arr_idx = cleaned.find("[")
    if obj_idx != -1 and (arr_idx == -1 or obj_idx < arr_idx):
        end_idx = cleaned.rfind("}")
        if end_idx != -1:
            cleaned = cleaned[obj_idx : end_idx + 1]
    elif arr_idx != -1:
        end_idx = cleaned.rfind("]")
        if end_idx != -1:
            cleaned = cleaned[arr_idx : end_idx + 1]
    return cleaned


def parse_llm_json_batch(raw_text: str) -> list[LLMQuestionItem]:
    """Robustly extract LLMQuestionItem entries from raw JSON or markdown-fenced text."""
    if not raw_text:
        return []

    data: Any = json.loads(extract_json_text(raw_text))

    def _salvage_items(raw_list: list[Any]) -> list[LLMQuestionItem]:
        valid: list[LLMQuestionItem] = []
        for entry in raw_list:
            if not isinstance(entry, dict):
                continue
            try:
                valid.append(LLMQuestionItem.model_validate(entry))
            except ValidationError:
                continue
        return valid

    if isinstance(data, list):
        salvaged = _salvage_items(data)
        if salvaged:
            return salvaged
        raise ValueError("LLM list contained no valid trivia items.")

    if isinstance(data, dict):
        if "questions" in data and isinstance(data["questions"], list):
            try:
                batch = LLMQuestionBatch.model_validate(data)
                return batch.questions
            except ValidationError:
                salvaged = _salvage_items(data["questions"])
                if salvaged:
                    return salvaged
        for key in ("trivia", "data", "results", "items"):
            if key in data and isinstance(data[key], list):
                salvaged = _salvage_items(data[key])
                if salvaged:
                    return salvaged
        # Single question object fallback
        if "question" in data and "answer" in data:
            return [LLMQuestionItem(**data)]

    raise ValueError("Unrecognized JSON structure from LLM response.")


def generate_mistral_batch(
    *,
    api_key: str,
    model_name: str,
    system_instruction: str,
    user_prompt: str,
    is_final: bool = False,
    timeout: float = 45.0,
) -> tuple[list[TriviaQuestion], dict[str, Any]]:
    """Call Mistral chat completions with JSON mode and normalize into TriviaQuestion list."""
    if not api_key:
        raise ValueError("Mistral API key is not configured.")

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }
    payload = {
        "model": model_name,
        "messages": [
            {"role": "system", "content": system_instruction},
            {"role": "user", "content": user_prompt},
        ],
        "response_format": {"type": "json_object"},
        "temperature": 0.85,
    }

    with httpx.Client(timeout=timeout) as client:
        response = client.post(MISTRAL_API_URL, headers=headers, json=payload)
        response.raise_for_status()
        body = response.json()

    raw_content: Optional[str] = (
        body.get("choices", [{}])[0].get("message", {}).get("content")
    )
    if not raw_content:
        raise RuntimeError("Mistral returned an empty response.")

    raw_items = parse_llm_json_batch(raw_content)
    questions: list[TriviaQuestion] = []
    for item in raw_items:
        norm = normalize_question(
            item,
            source="mistral",
            model_used=model_name,
            grounded=False,
            is_final=is_final,
        )
        if norm:
            questions.append(norm)

    if not questions:
        raise RuntimeError("Mistral produced no valid questions after normalization.")

    return questions, {
        "provider": "mistral",
        "model_used": model_name,
        "grounded": False,
        "grounding_queries": [],
    }


def test_mistral_connection(api_key: Optional[str], model_name: str) -> dict[str, Any]:
    """Run a minimal chat completion ping to verify Mistral API key & model access."""
    if not api_key:
        return {"ok": False, "model": model_name, "detail": "Mistral API key is not configured."}
    try:
        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        }
        payload = {
            "model": model_name,
            "messages": [{"role": "user", "content": "Reply with OK."}],
            "max_tokens": 8,
            "temperature": 0.0,
        }
        with httpx.Client(timeout=15.0) as client:
            response = client.post(MISTRAL_API_URL, headers=headers, json=payload)
            response.raise_for_status()
            body = response.json()
        text = str(
            body.get("choices", [{}])[0].get("message", {}).get("content") or "OK"
        ).strip()
        return {"ok": True, "model": model_name, "detail": f"Connected ({text[:32]})"}
    except Exception as exc:
        detail = str(exc).replace(api_key, "***")
        return {"ok": False, "model": model_name, "detail": detail[:220]}
