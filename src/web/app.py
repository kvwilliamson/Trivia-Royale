"""FastAPI backend serving Trivia Royale API, static UI, and game assets."""

from __future__ import annotations

import asyncio
import logging
from contextlib import asynccontextmanager
from typing import Any, Literal, Optional
from urllib.parse import quote

from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import FileResponse, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from src.ai.fallback_bank import load_fallback_questions
from src.ai.gemini_provider import list_available_models, test_gemini_connection
from src.ai.generator import QuestionGenerator
from src.ai.history import QuestionHistory
from src.ai.icon_service import TeamIconService
from src.ai.mistral_provider import test_mistral_connection
from src.ai.prompts import FormatMode
from src.audio.tts_service import TTSService
from src.config import (
    ASSETS_DIR,
    GEMINI_MODEL_PRESETS,
    MISTRAL_MODEL_PRESETS,
    STATIC_DIR,
    ConfigManager,
    TTSEngineId,
)
from src.game.categories import ALL_CATEGORIES, CATEGORY_GROUPS
from src.game.session import GameSession

logger = logging.getLogger("trivia_royale.web")


class ConfigUpdateRequest(BaseModel):
    primary_provider: Optional[Literal["gemini", "mistral"]] = None
    gemini_model: Optional[str] = None
    mistral_model: Optional[str] = None
    use_search_grounding: Optional[bool] = None
    tts_engine: Optional[TTSEngineId] = None
    tts_model: Optional[str] = None
    read_fun_facts: Optional[bool] = None
    final_reveal_timing: Optional[Literal["before_wager", "after_wager"]] = None
    display_mode: Optional[Literal["standard", "tv_maximized"]] = None
    default_timer_seconds: Optional[int] = Field(default=None, ge=0, le=120)
    image_model: Optional[str] = None
    mascot_theme: Optional[str] = None
    host_personality: Optional[str] = None
    host_name: Optional[
        Literal["random", "sterling_sliver", "jim_n_aye", "hal_9000", "alexa", "siri"]
    ] = None
    opener_stage_style: Optional[Literal["photo", "svg", "random"]] = None
    enable_team_icons: Optional[bool] = None
    zero_token_mode: Optional[bool] = None
    sfx_picks: Optional[dict[str, str]] = None
    sfx_hidden_ids: Optional[list[str]] = None
    player_bank: Optional[list[str]] = None
    player_groups: Optional[list[dict[str, Any]]] = None
    GEMINI_API_KEY: Optional[str] = None
    MISTRAL_API_KEY: Optional[str] = None


class TeamIconPromptItem(BaseModel):
    name: str
    prompt: Optional[str] = None


class TeamIconsGenerateRequest(BaseModel):
    team_names: list[str] = Field(default_factory=list)
    items: list[TeamIconPromptItem] = Field(default_factory=list)
    force: bool = False
    theme: Optional[str] = None


class MascotAssignRequest(BaseModel):
    team_name: str
    builtin_id: Optional[str] = None
    cache_key: Optional[str] = None
    prompt: str = ""
    clear: bool = False


class MascotPreviewRequest(BaseModel):
    team_name: str
    prompt: str = ""
    theme: Optional[str] = None


class MascotSavePreviewRequest(BaseModel):
    preview_id: str


class ConfigTestRequest(BaseModel):
    gemini_model: Optional[str] = None
    mistral_model: Optional[str] = None
    GEMINI_API_KEY: Optional[str] = None
    MISTRAL_API_KEY: Optional[str] = None


class TTSRequest(BaseModel):
    text: str
    engine: str = "gemini-kore"


class PronunciationRuleRequest(BaseModel):
    source: str
    spoken: str
    scope: str = "offline"


class PronunciationTestRequest(BaseModel):
    text: str = ""
    source: str = ""
    spoken: str = ""
    scope: str = "offline"
    engine: str = "uncle-buck"


class StartGameRequest(BaseModel):
    num_rounds: int = Field(default=5, ge=1, le=25)
    team_names: list[str] = Field(
        default_factory=lambda: ["Team 1", "Team 2"], min_length=1, max_length=6
    )
    team_members: Optional[list[list[str]]] = None
    categories: list[str] = Field(default_factory=list)
    difficulties: list[Literal["Easy", "Medium", "Hard"]] = Field(
        default_factory=lambda: ["Medium"]
    )
    format_mode: FormatMode = "mixed"
    allowed_formats: Optional[list[str]] = None
    timer_seconds: int = Field(default=30, ge=0, le=120)
    use_default_bank: bool = False
    use_search_grounding: Optional[bool] = None


class RevealRequest(BaseModel):
    guesses: Optional[dict[int, float]] = None


class ScoreRequest(BaseModel):
    correct: bool
    winner_indices: Optional[list[int]] = None
    blitz_hits: Optional[int] = None
    challenge_won: bool = False
    blitz_challenge_hits: int = 0
    exact_match: Optional[bool] = None


class BlitzGradeRequest(BaseModel):
    got_it: bool = False
    passed: bool = False
    chosen_answer: Optional[str] = None


class AdjustScoreRequest(BaseModel):
    team_idx: int
    delta: int


class FinalWagersRequest(BaseModel):
    wagers: dict[int, int] = Field(default_factory=dict)


class FinalScoreRequest(BaseModel):
    results: dict[int, bool] = Field(default_factory=dict)


def create_app(
    *,
    config_manager: Optional[ConfigManager] = None,
    history: Optional[QuestionHistory] = None,
    generator: Optional[QuestionGenerator] = None,
    tts_service: Optional[TTSService] = None,
    icon_service: Optional[TeamIconService] = None,
) -> FastAPI:
    """Create and configure the Trivia Royale FastAPI application."""
    cfg = config_manager or ConfigManager()
    hist = history or QuestionHistory()
    gen = generator or QuestionGenerator(cfg, hist)
    tts = tts_service or TTSService(config_manager=cfg)
    icons = icon_service or TeamIconService(cfg)
    session = GameSession(gen, hist)
    prewarm_task: Optional[asyncio.Task[None]] = None

    def _cancel_prewarm_task() -> None:
        nonlocal prewarm_task
        if prewarm_task and not prewarm_task.done():
            prewarm_task.cancel()
        prewarm_task = None

    @asynccontextmanager
    async def lifespan(_app: FastAPI):
        yield
        _cancel_prewarm_task()
        session.reset()

    app = FastAPI(title="Trivia Royale 2.0", version="2.0.0", lifespan=lifespan)

    # Ensure directories exist before mounting
    STATIC_DIR.mkdir(parents=True, exist_ok=True)
    if ASSETS_DIR.exists():
        app.mount("/assets", StaticFiles(directory=str(ASSETS_DIR)), name="assets")
    app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")

    @app.middleware("http")
    async def _no_stale_ui_cache(request, call_next):
        response = await call_next(request)
        path = request.url.path
        if path == "/" or path.startswith("/static/"):
            response.headers["Cache-Control"] = "no-cache, no-store, must-revalidate"
        return response

    @app.get("/")
    async def serve_index() -> FileResponse:
        index_path = STATIC_DIR / "index.html"
        if not index_path.exists():
            raise HTTPException(status_code=404, detail="UI index.html not found.")
        return FileResponse(
            str(index_path),
            headers={"Cache-Control": "no-cache, no-store, must-revalidate"},
        )

    @app.get("/api/health")
    async def health() -> dict[str, str]:
        return {"status": "ok", "version": "2.0.0"}

    @app.get("/api/config")
    async def get_config() -> dict[str, Any]:
        return cfg.to_public_dict(history_count=hist.count())

    @app.post("/api/config")
    async def update_config(req: ConfigUpdateRequest) -> dict[str, Any]:
        try:
            updates = req.model_dump(exclude_none=False)
            filtered = {k: v for k, v in updates.items() if v is not None}
            cfg.update(filtered)
            if hasattr(tts, "reset_cooldown"):
                tts.reset_cooldown()
            return cfg.to_public_dict(history_count=hist.count())
        except Exception as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @app.post("/api/config/test")
    async def test_config_connections(
        req: Optional[ConfigTestRequest] = None,
    ) -> dict[str, Any]:
        if cfg.settings.zero_token_mode:
            msg = "Disabled in Zero-Token Mode (0 API tokens)."
            return {
                "gemini": {"ok": False, "message": msg},
                "mistral": {"ok": False, "message": msg},
            }
        gemini_key = (
            req.GEMINI_API_KEY.strip()
            if req and req.GEMINI_API_KEY and req.GEMINI_API_KEY.strip()
            else cfg.gemini_api_key
        )
        mistral_key = (
            req.MISTRAL_API_KEY.strip()
            if req and req.MISTRAL_API_KEY and req.MISTRAL_API_KEY.strip()
            else cfg.mistral_api_key
        )
        gemini_model = (
            req.gemini_model.strip()
            if req and req.gemini_model and req.gemini_model.strip()
            else cfg.settings.gemini_model
        )
        mistral_model = (
            req.mistral_model.strip()
            if req and req.mistral_model and req.mistral_model.strip()
            else cfg.settings.mistral_model
        )

        gemini_res, mistral_res = await asyncio.gather(
            asyncio.to_thread(test_gemini_connection, gemini_key, gemini_model),
            asyncio.to_thread(test_mistral_connection, mistral_key, mistral_model),
        )
        return {"gemini": gemini_res, "mistral": mistral_res}

    @app.get("/api/models")
    async def get_models(refresh: bool = Query(default=False)) -> dict[str, Any]:
        gemini_presets = [
            {"id": mid, "label": label} for mid, label in GEMINI_MODEL_PRESETS
        ]
        mistral_presets = [
            {"id": mid, "label": label} for mid, label in MISTRAL_MODEL_PRESETS
        ]
        live_gemini: list[dict[str, str]] = []
        live_error: Optional[str] = None

        if refresh:
            if cfg.settings.zero_token_mode:
                live_error = "Live model refresh is disabled in Zero-Token Mode."
            elif not cfg.gemini_api_key:
                live_error = "Gemini API key is not configured."
            else:
                try:
                    live_gemini = await asyncio.to_thread(
                        list_available_models, cfg.gemini_api_key
                    )
                except Exception as exc:
                    live_error = f"Failed to fetch live Gemini models: {exc}"

        return {
            "gemini_presets": gemini_presets,
            "mistral_presets": mistral_presets,
            "live_gemini": live_gemini,
            "live_error": live_error,
        }

    @app.get("/api/categories")
    async def get_categories() -> dict[str, Any]:
        return {
            "groups": CATEGORY_GROUPS,
            "all": ALL_CATEGORIES,
        }

    @app.get("/api/trivia-tidbit")
    async def get_trivia_tidbit(offline: bool = Query(default=False)) -> dict[str, str]:
        return await gen.generate_warmup_tidbit(use_default_bank=offline)

    @app.delete("/api/history")
    async def clear_history() -> dict[str, Any]:
        hist.clear()
        return {"cleared": True, "history_count": hist.count()}

    @app.post("/api/tts")
    async def synthesize_tts(req: TTSRequest) -> Response:
        text = req.text.strip()
        if not text:
            raise HTTPException(status_code=400, detail="Text cannot be empty.")
        if req.engine == "off":
            raise HTTPException(status_code=400, detail="TTS engine is muted.")
        try:
            if hasattr(tts, "synthesize_with_meta"):
                audio_bytes, media_type, source = await tts.synthesize_with_meta(
                    text, req.engine
                )
            else:
                audio_bytes, media_type = await tts.synthesize(text, req.engine)
                source = "local"
            return Response(
                content=audio_bytes,
                media_type=media_type,
                headers={
                    "X-TTS-Source": source,
                    "X-TTS-Model": getattr(tts, "last_model_used", "") if source == "ai" else source,
                    "X-TTS-Fallback-Reason": getattr(tts, "last_fallback_reason", "") if source == "fallback" else "",
                },
            )
        except Exception as exc:
            logger.error("TTS synthesis error: %s", exc)
            raise HTTPException(status_code=503, detail=f"TTS failed: {exc}") from exc

    @app.get("/api/pronunciations")
    async def list_pronunciations() -> dict[str, Any]:
        mgr = getattr(tts, "pronunciations", None)
        if mgr is None:
            return {"user_rules": [], "builtin_offline_count": 0, "builtin_all_count": 0}
        return mgr.list_public()

    @app.post("/api/pronunciations")
    async def save_pronunciation(req: PronunciationRuleRequest) -> dict[str, Any]:
        mgr = getattr(tts, "pronunciations", None)
        if mgr is None:
            raise HTTPException(status_code=503, detail="Pronunciation manager unavailable.")
        try:
            scope_val = "all" if req.scope == "all" else "offline"
            saved = mgr.upsert_rule(req.source, req.spoken, scope=scope_val)
            if hasattr(tts, "clear_cache"):
                tts.clear_cache()
            payload = mgr.list_public()
            payload["saved"] = saved
            return payload
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @app.delete("/api/pronunciations")
    async def delete_pronunciation(source: str = Query(...)) -> dict[str, Any]:
        mgr = getattr(tts, "pronunciations", None)
        if mgr is None:
            raise HTTPException(status_code=503, detail="Pronunciation manager unavailable.")
        deleted = mgr.delete_rule(source)
        if deleted and hasattr(tts, "clear_cache"):
            tts.clear_cache()
        payload = mgr.list_public()
        payload["deleted"] = deleted
        return payload

    @app.post("/api/pronunciations/test")
    async def test_pronunciation(req: PronunciationTestRequest) -> Response:
        if not hasattr(tts, "synthesize_offline_preview"):
            raise HTTPException(status_code=503, detail="Offline pronunciation preview unavailable.")
        sample = (req.text or "").strip() or (req.source or "").strip() or (req.spoken or "").strip()
        if not sample:
            raise HTTPException(status_code=400, detail="Enter a word, phrase, or test sentence to audition.")
        extra = (
            {
                "source": req.source.strip(),
                "spoken": req.spoken.strip(),
                "scope": "all" if req.scope == "all" else "offline",
            }
            if req.source.strip() and req.spoken.strip()
            else None
        )
        try:
            audio_bytes, media_type, spoken_preview = await tts.synthesize_offline_preview(
                sample,
                engine=req.engine or cfg.settings.tts_engine,
                extra_rule=extra,
            )
            return Response(
                content=audio_bytes,
                media_type=media_type,
                headers={"X-Spoken-Preview": quote(spoken_preview)},
            )
        except Exception as exc:
            logger.error("Pronunciation preview failed: %s", exc)
            raise HTTPException(status_code=503, detail=f"Preview failed: {exc}") from exc

    @app.get("/api/team-icon")
    async def get_team_icon(
        name: str = Query(default="Team"),
        prompt: str = Query(default=""),
        refresh: bool = Query(default=False),
        theme: str = Query(default=""),
        v: int = Query(default=0),
    ) -> Response:
        _ = v
        resolved_theme = theme.strip() or cfg.settings.mascot_theme
        data, media_type, source = await icons.get_or_generate_icon(
            name,
            force_regenerate=refresh,
            theme=resolved_theme,
            prompt=prompt,
            allow_ai_generate=False,
        )
        icon_kind, icon_id = icons.get_last_icon_ref(name, resolved_theme, prompt)
        cache_header = "no-store" if (refresh or prompt.strip()) else "public, max-age=300"
        return Response(
            content=data,
            media_type=media_type,
            headers={
                "X-Icon-Source": source,
                "X-Icon-Kind": icon_kind,
                "X-Icon-Id": icon_id,
                "Cache-Control": cache_header,
            },
        )

    @app.get("/api/mascots/library")
    async def list_mascots_library() -> dict[str, Any]:
        return icons.list_library()

    @app.get("/api/mascots/builtin/{mascot_id}")
    async def get_builtin_mascot(mascot_id: str) -> Response:
        res = icons.get_builtin_icon(mascot_id)
        if not res:
            raise HTTPException(status_code=404, detail="Built-in mascot not found.")
        return Response(
            content=res[0],
            media_type=res[1],
            headers={"Cache-Control": "public, max-age=3600"},
        )

    @app.get("/api/mascots/cached/{cache_key}")
    async def get_cached_mascot(cache_key: str) -> Response:
        res = icons.get_cached_icon(cache_key)
        if not res:
            raise HTTPException(status_code=404, detail="Saved mascot not found.")
        return Response(
            content=res[0],
            media_type=res[1],
            headers={"Cache-Control": "public, max-age=3600"},
        )

    @app.delete("/api/mascots/builtin/{mascot_id}")
    async def delete_builtin_mascot(mascot_id: str) -> dict[str, Any]:
        deleted = icons.delete_builtin_icon(mascot_id)
        if not deleted:
            raise HTTPException(status_code=404, detail="Built-in mascot not found.")
        return {"deleted": True, "kind": "builtin", "id": mascot_id}

    @app.delete("/api/mascots/cached/{cache_key}")
    async def delete_cached_mascot(cache_key: str) -> dict[str, Any]:
        deleted = icons.delete_cached_icon(cache_key)
        if not deleted:
            raise HTTPException(status_code=404, detail="Saved mascot not found.")
        return {"deleted": True, "kind": "cache", "id": cache_key}

    @app.post("/api/mascots/preview")
    async def preview_mascot(req: MascotPreviewRequest) -> dict[str, Any]:
        if cfg.settings.zero_token_mode:
            raise HTTPException(
                status_code=403,
                detail="Mascot generation is disabled in Zero-Token Mode.",
            )
        clean_name = (req.team_name or "").strip()
        if not clean_name:
            raise HTTPException(status_code=400, detail="Team name is required.")
        try:
            return await icons.generate_preview(
                clean_name,
                theme=req.theme,
                prompt=req.prompt,
            )
        except PermissionError as exc:
            raise HTTPException(status_code=403, detail=str(exc)) from exc
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc
        except Exception as exc:
            logger.error("Mascot preview generation failed for '%s': %s", clean_name, exc)
            raise HTTPException(status_code=502, detail=f"Mascot generation failed: {exc}") from exc

    @app.post("/api/mascots/save-preview")
    async def save_mascot_preview(req: MascotSavePreviewRequest) -> dict[str, Any]:
        saved = icons.save_preview(req.preview_id)
        if not saved:
            raise HTTPException(status_code=404, detail="Preview not found or expired.")
        return {"saved": saved}

    @app.post("/api/team-icons/assign")
    async def assign_team_icon(req: MascotAssignRequest) -> dict[str, Any]:
        assigned = icons.assign_team_mascot(
            req.team_name,
            builtin_id=req.builtin_id,
            cache_key=req.cache_key,
            prompt=req.prompt,
            clear=req.clear,
        )
        return {
            "assigned": assigned,
            "url": f"/api/team-icon?name={quote(req.team_name.strip() or 'Team')}",
        }

    @app.post("/api/team-icons/generate")
    async def generate_team_icons(req: TeamIconsGenerateRequest) -> dict[str, Any]:
        pairs: list[tuple[str, str]] = []
        if req.items:
            for item in req.items:
                n = item.name.strip()
                if n:
                    pairs.append((n, (item.prompt or "").strip()))
        else:
            for raw_n in req.team_names:
                n = raw_n.strip()
                if n:
                    pairs.append((n, ""))
        if not pairs:
            return {"icons": []}

        resolved_theme = (req.theme or "").strip() or cfg.settings.mascot_theme
        results = await asyncio.gather(
            *(
                icons.get_or_generate_icon(
                    n,
                    force_regenerate=req.force,
                    theme=resolved_theme,
                    prompt=p,
                    allow_ai_generate=bool(req.force) and not cfg.settings.zero_token_mode,
                )
                for n, p in pairs
            )
        )
        payload = []
        for idx, ((name, prompt_val), (_data, _mime, source)) in enumerate(zip(pairs, results)):
            url = f"/api/team-icon?name={quote(name)}&theme={quote(resolved_theme)}&v={idx + 1}"
            if prompt_val:
                url += f"&prompt={quote(prompt_val)}"
            payload.append(
                {
                    "name": name,
                    "prompt": prompt_val,
                    "url": url,
                    "source": source,
                }
            )
        return {"icons": payload}

    def _prewarm_current_answer_tts() -> None:
        engine = cfg.settings.tts_engine
        if not engine or engine == "off":
            return
        q = session.current_question
        if not q or session.phase != "playing" or q.question_type == "rapid_fire_blitz":
            return
        spoken_ans = f"The lie was: {q.answer}" if q.question_type == "two_truths_lie" else q.answer
        speech = (
            f"{spoken_ans}. {q.fun_fact}"
            if (cfg.settings.read_fun_facts and q.fun_fact)
            else spoken_ans
        )
        speech = (speech or "").strip()
        if not speech:
            return

        nonlocal prewarm_task
        _cancel_prewarm_task()

        async def _warm() -> None:
            try:
                if hasattr(tts, "synthesize_with_meta"):
                    await tts.synthesize_with_meta(speech, engine)
                else:
                    await tts.synthesize(speech, engine)
            except asyncio.CancelledError:
                raise
            except Exception:
                pass

        prewarm_task = asyncio.create_task(_warm())

    @app.post("/api/game/start")
    async def start_game(req: StartGameRequest) -> dict[str, Any]:
        try:
            grounding = (
                cfg.settings.use_search_grounding
                if req.use_search_grounding is None
                else req.use_search_grounding
            )
            effective_default_bank = bool(req.use_default_bank or cfg.settings.zero_token_mode)
            state = await session.start(
                num_rounds=req.num_rounds,
                team_names=req.team_names,
                team_members=req.team_members,
                categories=req.categories,
                difficulties=req.difficulties,
                format_mode=req.format_mode,
                allowed_formats=req.allowed_formats,
                timer_seconds=req.timer_seconds,
                use_default_bank=effective_default_bank,
                use_search_grounding=False if cfg.settings.zero_token_mode else grounding,
            )
            _prewarm_current_answer_tts()
            return state
        except Exception as exc:
            logger.exception("Failed to start game")
            raise HTTPException(status_code=500, detail=str(exc)) from exc

    @app.get("/api/game/state")
    async def game_state() -> dict[str, Any]:
        return session.to_client_state()

    @app.post("/api/game/clue")
    async def reveal_clue() -> dict[str, Any]:
        try:
            async with session._state_lock:
                state, new_clue = session.reveal_next_clue()
                return {"state": state, "new_clue": new_clue}
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @app.post("/api/game/blitz/reveal")
    async def reveal_blitz_prompt() -> dict[str, Any]:
        try:
            async with session._state_lock:
                state, prompt_answer = session.reveal_blitz_prompt()
                return {"state": state, "prompt_answer": prompt_answer}
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @app.post("/api/game/blitz/grade")
    async def grade_blitz_prompt(req: BlitzGradeRequest) -> dict[str, Any]:
        try:
            async with session._state_lock:
                state, meta = session.grade_blitz_prompt(
                    got_it=req.got_it,
                    passed=req.passed,
                    chosen_answer=req.chosen_answer,
                )
                return {"state": state, **meta}
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @app.post("/api/game/reveal")
    async def reveal_answer(req: Optional[RevealRequest] = None) -> dict[str, Any]:
        try:
            guesses = req.guesses if req else None
            async with session._state_lock:
                return session.reveal_answer(guesses=guesses)
        except (ValueError, RuntimeError) as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @app.post("/api/game/score")
    async def score_question(req: ScoreRequest) -> dict[str, Any]:
        try:
            state, feedback = await session.score_question(
                correct=req.correct,
                winner_indices=req.winner_indices,
                blitz_hits=req.blitz_hits,
                challenge_won=req.challenge_won,
                blitz_challenge_hits=req.blitz_challenge_hits,
                exact_match=req.exact_match,
            )
            _prewarm_current_answer_tts()
            return {"state": state, "feedback": feedback}
        except (ValueError, RuntimeError) as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @app.post("/api/game/skip")
    async def skip_question() -> dict[str, Any]:
        try:
            state = await session.skip_question()
            _prewarm_current_answer_tts()
            return state
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @app.post("/api/game/undo-score")
    async def undo_last_score() -> dict[str, Any]:
        try:
            async with session._state_lock:
                return session.undo_last_score()
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @app.post("/api/game/adjust-score")
    async def adjust_score(req: AdjustScoreRequest) -> dict[str, Any]:
        try:
            async with session._state_lock:
                return session.adjust_score(req.team_idx, req.delta)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @app.post("/api/game/final/wagers")
    async def submit_final_wagers(req: FinalWagersRequest) -> dict[str, Any]:
        try:
            return await session.submit_final_wagers(req.wagers)
        except (ValueError, RuntimeError) as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @app.post("/api/game/final/reveal")
    async def reveal_final() -> dict[str, Any]:
        try:
            async with session._state_lock:
                return session.reveal_final_answer()
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @app.post("/api/game/final/score")
    async def score_final(req: FinalScoreRequest) -> dict[str, Any]:
        try:
            async with session._state_lock:
                return session.score_final_round(req.results)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @app.post("/api/game/reset")
    async def reset_game() -> dict[str, Any]:
        _cancel_prewarm_task()
        session.reset()
        return session.to_client_state()

    return app


app = create_app()
