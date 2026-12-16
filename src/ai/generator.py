"""Unified async question generator with provider fallback and fuzzy deduplication."""

from __future__ import annotations

import asyncio
import logging
from typing import Any, Optional, Sequence

from src.ai.fallback_bank import load_fallback_questions
from src.ai.gemini_provider import generate_gemini_batch, generate_gemini_warmup_tidbit
from src.ai.history import QuestionHistory, SessionQuestionGuard, fingerprint_text, signature_from_question
from src.ai.mistral_provider import generate_mistral_batch
from src.ai.prompts import FormatMode, build_generation_prompt, resolve_allowed_formats
from src.ai.schemas import TriviaQuestion
from src.config import ConfigManager

logger = logging.getLogger("trivia_royale.generator")


def _format_rejected_avoid(q: TriviaQuestion) -> str:
    if q.clues:
        detail_hint = f" {q.clues[0][:70]}"
    elif q.question_type == "two_truths_lie" and q.choices:
        detail_hint = f" {q.choices[0][:70]}"
    else:
        detail_hint = ""
    prompt_snip = f"{q.question}{detail_hint}".strip()[:100]
    return f"{q.answer} ({q.category}: {prompt_snip})"


class QuestionGenerator:
    """Orchestrates live question generation across Gemini -> Mistral -> Offline Bank."""

    def __init__(
        self,
        config_manager: ConfigManager,
        history: QuestionHistory,
    ) -> None:
        self.config_manager = config_manager
        self.history = history
        self.last_meta: dict[str, Any] = {
            "provider": "none",
            "model_used": "",
            "grounded": False,
            "grounding_queries": [],
            "errors": [],
        }

    def _deduplicate(
        self,
        questions: list[TriviaQuestion],
        session_seen_fps: set[str],
        *,
        limit: Optional[int] = None,
    ) -> list[TriviaQuestion]:
        unique: list[TriviaQuestion] = []
        session_guard = (
            session_seen_fps if isinstance(session_seen_fps, SessionQuestionGuard) else None
        )
        batch_guard = SessionQuestionGuard()

        for q in questions:
            if limit is not None and len(unique) >= limit:
                break

            if session_guard is not None:
                is_dup, reason, sig = session_guard.check(q)
                if is_dup:
                    logger.debug("Filtered session near-duplicate (%s): %s", reason, q.question)
                    continue
            else:
                is_batch_dup, reason, sig = batch_guard.check(q)
                uses_generic_header = q.question_type in (
                    "three_clue",
                    "two_truths_lie",
                    "rapid_fire_blitz",
                )
                if is_batch_dup or sig.q_fp in session_seen_fps or (
                    not uses_generic_header and sig.raw_q_fp in session_seen_fps
                ):
                    logger.debug("Filtered batch near-duplicate (%s): %s", reason, q.question)
                    continue

            if q.source != "default" and self.history.is_duplicate_question(q):
                logger.debug("Filtered cross-game history duplicate: %s", q.question)
                continue

            if session_guard is not None:
                session_guard.register(q, sig)
            else:
                batch_guard.register(q, sig)
                if sig.q_fp:
                    session_seen_fps.add(sig.q_fp)
                if (
                    q.question_type not in ("three_clue", "two_truths_lie", "rapid_fire_blitz")
                    and sig.raw_q_fp
                ):
                    session_seen_fps.add(sig.raw_q_fp)

            unique.append(q)
        return unique

    @staticmethod
    def _register_fallback_in_session(
        questions: Sequence[TriviaQuestion],
        session_seen_fps: set[str],
    ) -> None:
        if isinstance(session_seen_fps, SessionQuestionGuard):
            for q in questions:
                session_seen_fps.register(q)
        else:
            for q in questions:
                q_fp = signature_from_question(q).q_fp
                if q_fp:
                    session_seen_fps.add(q_fp)

    def _build_avoid_list(
        self,
        session_avoid_items: Sequence[str],
        categories: Sequence[str],
        extra_rejected: Sequence[str] = (),
    ) -> list[str]:
        """Prioritize 100% of current-session items first, then category-matched history."""
        combined: list[str] = []
        seen: set[str] = set()
        for item in (*extra_rejected, *session_avoid_items):
            cleaned = (item or "").strip()
            if cleaned and cleaned not in seen:
                seen.add(cleaned)
                combined.append(cleaned)
        history_items = self.history.get_recent_avoid_list(limit=45, categories=categories)
        for item in history_items:
            cleaned = (item or "").strip()
            if cleaned and cleaned not in seen and len(combined) < 85:
                seen.add(cleaned)
                combined.append(cleaned)
        return combined

    def _generate_sync(
        self,
        *,
        categories: Sequence[str],
        difficulties: Sequence[str],
        count: int,
        format_mode: FormatMode,
        allowed_formats: Optional[Sequence[str]],
        session_seen_fps: set[str],
        session_avoid_items: Sequence[str],
        use_default_bank: bool,
        use_search_grounding: Optional[bool],
        is_final: bool,
    ) -> tuple[list[TriviaQuestion], dict[str, Any]]:
        settings = self.config_manager.settings
        grounding = (
            settings.use_search_grounding
            if use_search_grounding is None
            else use_search_grounding
        )
        enabled_formats = ("standard",) if is_final else resolve_allowed_formats(format_mode, allowed_formats)
        enabled_set = set(enabled_formats)

        if use_default_bank or settings.zero_token_mode:
            qs = load_fallback_questions(
                difficulties,
                count,
                categories=categories,
                format_mode=format_mode,
                allowed_formats=enabled_formats,
                history=self.history,
                session_seen_fps=session_seen_fps,
                is_final=is_final,
            )
            self._register_fallback_in_session(qs, session_seen_fps)
            meta = {
                "provider": "default",
                "model_used": "zero-token-bank" if settings.zero_token_mode else "offline-bank",
                "grounded": False,
                "grounding_queries": [],
                "errors": [],
            }
            self.last_meta = meta
            return qs, meta

        # Light oversample on multi-question batches so filtered near-duplicates don't leave a batch short
        request_count = 1 if is_final else (min(count + 1, 10) if count >= 4 else count)

        providers = (
            ["gemini", "mistral"]
            if settings.primary_provider == "gemini"
            else ["mistral", "gemini"]
        )

        errors: list[str] = []
        extra_rejected: list[str] = []

        for provider in providers:
            if self.config_manager.settings.zero_token_mode:
                break
            if provider == "gemini":
                api_key = self.config_manager.gemini_api_key
                if not api_key:
                    errors.append("Gemini API key not configured.")
                    continue
                try:
                    only_disallowed_formats = False
                    for attempt in range(2):
                        if self.config_manager.settings.zero_token_mode:
                            break
                        avoid_combined = self._build_avoid_list(
                            session_avoid_items, categories, extra_rejected
                        )
                        system_instruction, user_prompt = build_generation_prompt(
                            categories=categories,
                            difficulties=difficulties,
                            count=request_count,
                            format_mode=format_mode,
                            allowed_formats=enabled_formats,
                            avoid_items=avoid_combined,
                            is_final=is_final,
                            use_search_grounding=grounding,
                        )
                        raw_qs, meta = generate_gemini_batch(
                            api_key=api_key,
                            model_name=settings.gemini_model,
                            system_instruction=system_instruction,
                            user_prompt=user_prompt,
                            use_search_grounding=grounding,
                            is_final=is_final,
                        )
                        filtered_qs = [q for q in raw_qs if q.question_type in enabled_set]
                        deduped = self._deduplicate(filtered_qs, session_seen_fps, limit=count)
                        if deduped:
                            meta["errors"] = errors
                            self.last_meta = meta
                            return deduped, meta
                        only_disallowed_formats = bool(raw_qs) and not filtered_qs
                        if not raw_qs or attempt == 1:
                            break
                        extra_rejected.extend(_format_rejected_avoid(q) for q in raw_qs)
                    if self.config_manager.settings.zero_token_mode:
                        break
                    if only_disallowed_formats:
                        errors.append(
                            f"Gemini returned only disallowed formats (allowed_formats: {', '.join(enabled_formats)})."
                        )
                    else:
                        errors.append("Gemini returned only duplicate questions.")
                except Exception as exc:
                    msg = f"Gemini ({settings.gemini_model}) failed: {exc}"
                    logger.warning(msg)
                    errors.append(msg)

            elif provider == "mistral":
                api_key = self.config_manager.mistral_api_key
                if not api_key:
                    errors.append("Mistral API key not configured.")
                    continue
                try:
                    only_disallowed_formats = False
                    for attempt in range(2):
                        if self.config_manager.settings.zero_token_mode:
                            break
                        avoid_combined = self._build_avoid_list(
                            session_avoid_items, categories, extra_rejected
                        )
                        system_instruction, user_prompt = build_generation_prompt(
                            categories=categories,
                            difficulties=difficulties,
                            count=request_count,
                            format_mode=format_mode,
                            allowed_formats=enabled_formats,
                            avoid_items=avoid_combined,
                            is_final=is_final,
                            use_search_grounding=grounding,
                        )
                        raw_qs, meta = generate_mistral_batch(
                            api_key=api_key,
                            model_name=settings.mistral_model,
                            system_instruction=system_instruction,
                            user_prompt=user_prompt,
                            is_final=is_final,
                        )
                        filtered_qs = [q for q in raw_qs if q.question_type in enabled_set]
                        deduped = self._deduplicate(filtered_qs, session_seen_fps, limit=count)
                        if deduped:
                            meta["errors"] = errors
                            self.last_meta = meta
                            return deduped, meta
                        only_disallowed_formats = bool(raw_qs) and not filtered_qs
                        if not raw_qs or attempt == 1:
                            break
                        extra_rejected.extend(_format_rejected_avoid(q) for q in raw_qs)
                    if self.config_manager.settings.zero_token_mode:
                        break
                    if only_disallowed_formats:
                        errors.append(
                            f"Mistral returned only disallowed formats (allowed_formats: {', '.join(enabled_formats)})."
                        )
                    else:
                        errors.append("Mistral returned only duplicate questions.")
                except Exception as exc:
                    msg = f"Mistral ({settings.mistral_model}) failed: {exc}"
                    logger.warning(msg)
                    errors.append(msg)

        # Fallback to bundled offline JSON banks if all LLM providers fail
        logger.warning("Falling back to offline default question bank. Errors: %s", errors)
        fallback_qs = load_fallback_questions(
            difficulties,
            count,
            categories=categories,
            format_mode=format_mode,
            allowed_formats=enabled_formats,
            history=self.history,
            session_seen_fps=session_seen_fps,
            is_final=is_final,
        )
        self._register_fallback_in_session(fallback_qs, session_seen_fps)
        meta = {
            "provider": "default",
            "model_used": "zero-token-bank" if self.config_manager.settings.zero_token_mode else "offline-bank",
            "grounded": False,
            "grounding_queries": [],
            "errors": errors,
        }
        self.last_meta = meta
        return fallback_qs, meta

    async def generate_batch(
        self,
        *,
        categories: Sequence[str],
        difficulties: Sequence[str],
        count: int,
        format_mode: FormatMode = "mixed",
        allowed_formats: Optional[Sequence[str]] = None,
        session_seen_fps: Optional[set[str]] = None,
        session_avoid_items: Sequence[str] = (),
        use_default_bank: bool = False,
        use_search_grounding: Optional[bool] = None,
        is_final: bool = False,
    ) -> tuple[list[TriviaQuestion], dict[str, Any]]:
        """Asynchronously generate a batch of questions in a worker thread."""
        seen = session_seen_fps if session_seen_fps is not None else SessionQuestionGuard()
        return await asyncio.to_thread(
            self._generate_sync,
            categories=categories,
            difficulties=difficulties,
            count=count,
            format_mode=format_mode,
            allowed_formats=allowed_formats,
            session_seen_fps=seen,
            session_avoid_items=session_avoid_items,
            use_default_bank=use_default_bank,
            use_search_grounding=use_search_grounding,
            is_final=is_final,
        )

    async def generate_warmup_tidbit(
        self,
        timeout_seconds: float = 2.5,
        *,
        use_default_bank: bool = False,
    ) -> dict[str, str]:
        """Fetch 1 fast Medium general-knowledge warm-up Q&A from Gemini, falling back to saved bank."""
        api_key = self.config_manager.gemini_api_key
        if api_key and not use_default_bank and not self.config_manager.settings.zero_token_mode:
            try:
                tidbit = await asyncio.wait_for(
                    asyncio.to_thread(
                        generate_gemini_warmup_tidbit,
                        api_key=api_key,
                        model_name=self.config_manager.settings.gemini_model,
                    ),
                    timeout=timeout_seconds,
                )
                if tidbit and tidbit.get("question") and tidbit.get("answer"):
                    q_obj = TriviaQuestion(
                        id=f"warmup-{fingerprint_text(tidbit['question'])[:12]}",
                        question_type="standard",
                        category="General Knowledge",
                        difficulty="Medium",
                        question=tidbit["question"],
                        answer=tidbit["answer"],
                        source="gemini",
                        model_used=self.config_manager.settings.gemini_model,
                    )
                    if not self.history.is_duplicate_question(q_obj):
                        self.history.record([q_obj])
                        return tidbit
            except Exception as exc:
                logger.info("Fast Gemini warm-up skipped (%s); using offline bank fallback.", exc)

        picks = load_fallback_questions(
            ["Medium"], count=1, format_mode="classic", history=self.history
        )
        if not picks:
            picks = load_fallback_questions(
                ["Easy", "Medium", "Hard"], count=1, format_mode="classic", history=self.history
            )
        if not picks:
            return {"question": "", "answer": "", "difficulty": "", "source": "default"}
        q = picks[0]
        # Record immediately so the match that starts right after never repeats the warm-up question
        self.history.record([q])
        return {
            "question": q.question,
            "answer": q.answer,
            "difficulty": q.difficulty,
            "source": "default",
        }
