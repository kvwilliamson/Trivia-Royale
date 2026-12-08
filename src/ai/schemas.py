"""AI question schemas and normalization utilities."""

from __future__ import annotations

import math
import re
import uuid
from enum import Enum
from typing import Literal, Optional

from pydantic import BaseModel, Field


class QuestionType(str, Enum):
    STANDARD = "standard"
    MULTIPLE_CHOICE = "multiple_choice"
    THREE_CLUE = "three_clue"
    CLOSEST_GUESS = "closest_guess"
    TWO_TRUTHS_LIE = "two_truths_lie"
    RAPID_FIRE_BLITZ = "rapid_fire_blitz"


DifficultyLevel = Literal["Easy", "Medium", "Hard"]


class LLMQuestionItem(BaseModel):
    """Flat structured output schema compatible with Gemini response_schema & JSON mode."""

    question_type: Literal[
        "standard",
        "multiple_choice",
        "three_clue",
        "closest_guess",
        "two_truths_lie",
        "rapid_fire_blitz",
    ] = "standard"
    category: str = "General Knowledge"
    difficulty: DifficultyLevel = "Medium"
    question: str
    clues: list[str] = Field(default_factory=list)
    choices: list[str] = Field(default_factory=list)
    answer: str
    numeric_answer: Optional[float] = None
    unit: Optional[str] = None
    acceptable_answers: list[str] = Field(default_factory=list)
    fun_fact: str = ""


class LLMQuestionBatch(BaseModel):
    """Container schema returned by LLM structured generation."""

    questions: list[LLMQuestionItem]


class TriviaQuestion(LLMQuestionItem):
    """Runtime question object enriched with provenance and session flags."""

    id: str = Field(default_factory=lambda: uuid.uuid4().hex)
    source: str = "ai"  # "gemini", "mistral", or "default"
    model_used: str = ""
    grounded: bool = False
    grounding_queries: list[str] = Field(default_factory=list)
    is_final: bool = False


def _clean_text(value: Optional[str]) -> str:
    if not value:
        return ""
    return re.sub(r"\s+", " ", str(value)).strip()


def _parse_numeric_from_text(text: str) -> Optional[float]:
    cleaned = _clean_text(text).replace(",", "")
    match = re.search(r"-?\d+(?:\.\d+)?", cleaned)
    if not match:
        return None
    try:
        val = float(match.group(0))
        return val if math.isfinite(val) else None
    except ValueError:
        return None


def normalize_question(
    item: LLMQuestionItem,
    *,
    source: str = "ai",
    model_used: str = "",
    grounded: bool = False,
    grounding_queries: Optional[list[str]] = None,
    is_final: bool = False,
) -> Optional[TriviaQuestion]:
    """Sanitize and validate an LLMQuestionItem into a TriviaQuestion.

    Malformed specialty formats gracefully downgrade to 'standard' rather than
    discarding a valid question/answer pair.
    """
    question_text = _clean_text(item.question)
    answer_text = _clean_text(item.answer)
    if item.question_type == "rapid_fire_blitz" and not answer_text:
        clean_ch = [_clean_text(c) for c in item.choices if _clean_text(c)]
        if clean_ch:
            answer_text = " • ".join(clean_ch[:6])
    if not question_text or not answer_text:
        return None

    category = _clean_text(item.category) or "General Knowledge"
    difficulty: DifficultyLevel = (
        item.difficulty if item.difficulty in ("Easy", "Medium", "Hard") else "Medium"
    )
    fun_fact = _clean_text(item.fun_fact)

    q_type = item.question_type
    clues = [_clean_text(c) for c in item.clues if _clean_text(c)]
    choices = [_clean_text(c) for c in item.choices if _clean_text(c)]
    numeric_answer = item.numeric_answer
    unit = _clean_text(item.unit) or None

    if is_final:
        q_type = "standard"
        clues = []
        choices = []
        numeric_answer = None
        unit = None

    if q_type == "multiple_choice":
        # Deduplicate choices while preserving order
        unique_choices: list[str] = []
        seen_lower: set[str] = set()
        for choice in choices:
            low = choice.lower()
            if low not in seen_lower:
                seen_lower.add(low)
                unique_choices.append(choice)
        if len(unique_choices) == 4:
            matched_choice = next(
                (c for c in unique_choices if c.lower() == answer_text.lower()),
                None,
            )
            if matched_choice is not None:
                choices = unique_choices
                answer_text = matched_choice
                clues = []
                numeric_answer = None
                unit = None
            else:
                q_type = "standard"
                choices = []
        else:
            q_type = "standard"
            choices = []

    elif q_type == "three_clue":
        if len(clues) >= 3:
            clues = clues[:3]
            choices = []
            numeric_answer = None
            unit = None
        else:
            q_type = "standard"
            clues = []

    elif q_type == "two_truths_lie":
        unique_statements: list[str] = []
        seen_lower_ttl: set[str] = set()
        for stmt in choices:
            low = stmt.lower()
            if low not in seen_lower_ttl:
                seen_lower_ttl.add(low)
                unique_statements.append(stmt)
        if len(unique_statements) == 3:
            matched_lie = next(
                (s for s in unique_statements if s.lower() == answer_text.lower()),
                None,
            )
            if matched_lie is None:
                # Allow clean snapping if model returned "1"/"2"/"3" or "A"/"B"/"C"
                key_idx = {
                    "1": 0,
                    "2": 1,
                    "3": 2,
                    "a": 0,
                    "b": 1,
                    "c": 2,
                }.get(answer_text.strip().rstrip(".)").lower())
                if key_idx is not None:
                    matched_lie = unique_statements[key_idx]
            if matched_lie is not None:
                choices = unique_statements
                answer_text = matched_lie
                clues = []
                numeric_answer = None
                unit = None
            else:
                q_type = "standard"
                choices = []
        else:
            q_type = "standard"
            choices = []

    elif q_type == "rapid_fire_blitz":
        paired_prompts: list[str] = []
        paired_answers: list[str] = []
        seen_prompts: set[str] = set()
        for prompt_txt, ans_txt in zip(clues, choices):
            p_low = prompt_txt.lower()
            if prompt_txt and ans_txt and p_low not in seen_prompts:
                seen_prompts.add(p_low)
                paired_prompts.append(prompt_txt)
                paired_answers.append(ans_txt)
            if len(paired_prompts) >= 6:
                break
        if len(paired_prompts) >= 4:
            clues = paired_prompts
            choices = paired_answers
            if not answer_text or answer_text.lower() in ("n/a", "none", "blitz"):
                answer_text = " • ".join(paired_answers)
            numeric_answer = None
            unit = None
        else:
            q_type = "standard"
            clues = []
            choices = []

    elif q_type == "closest_guess":
        if numeric_answer is None or not math.isfinite(numeric_answer):
            numeric_answer = _parse_numeric_from_text(answer_text)
        if numeric_answer is not None and math.isfinite(numeric_answer):
            clues = []
            choices = []
        else:
            q_type = "standard"
            numeric_answer = None
            unit = None

    else:
        q_type = "standard"
        clues = []
        choices = []
        numeric_answer = None
        unit = None

    # Deduplicate acceptable answers and remove exact match to primary answer
    acceptable: list[str] = []
    seen_acc: set[str] = {answer_text.lower()}
    for alias in item.acceptable_answers:
        cleaned_alias = _clean_text(alias)
        if cleaned_alias and cleaned_alias.lower() not in seen_acc:
            seen_acc.add(cleaned_alias.lower())
            acceptable.append(cleaned_alias)

    return TriviaQuestion(
        question_type=q_type,
        category=category,
        difficulty=difficulty,
        question=question_text,
        clues=clues,
        choices=choices,
        answer=answer_text,
        numeric_answer=numeric_answer,
        unit=unit,
        acceptable_answers=acceptable,
        fun_fact=fun_fact,
        source=source,
        model_used=model_used,
        grounded=grounded,
        grounding_queries=list(grounding_queries or []),
        is_final=is_final,
    )
