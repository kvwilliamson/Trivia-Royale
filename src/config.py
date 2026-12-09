"""Configuration, paths, model presets, and API key management for Trivia Royale."""

from __future__ import annotations

import json
import logging
import os
import sys
from pathlib import Path
from typing import Any, Literal, Optional

from dotenv import load_dotenv
from pydantic import BaseModel, Field

logger = logging.getLogger("trivia_royale.config")


def resolve_base_dir() -> Path:
    """Resolve project root directory (supports PyInstaller _MEIPASS bundles)."""
    if hasattr(sys, "_MEIPASS"):
        return Path(getattr(sys, "_MEIPASS")).resolve()
    return Path(__file__).resolve().parent.parent


BASE_DIR: Path = resolve_base_dir()
ASSETS_DIR: Path = BASE_DIR / "assets"
MODELS_DIR: Path = BASE_DIR / "models"
STATIC_DIR: Path = BASE_DIR / "src" / "web" / "static"

USER_CONFIG_DIR: Path = Path.home() / ".trivia_royale"
USER_CONFIG_FILE: Path = USER_CONFIG_DIR / "config.json"
HISTORY_FILE: Path = USER_CONFIG_DIR / "history.json"
TEAM_ICONS_DIR: Path = USER_CONFIG_DIR / "team_icons"

DEFAULT_GEMINI_MODEL = "gemini-4-hydrogen"
DEFAULT_MISTRAL_MODEL = "mistral-large-latest"
DEFAULT_IMAGE_MODEL = "gemini-nano-banana-2.1"
DEFAULT_MASCOT_THEME = "vintage_pub"
DEFAULT_HOST_PERSONALITY = "funny"
DEFAULT_TTS_MODEL = "gemini-3.8-flash-tts"

DEFAULT_SFX_PICKS: dict[str, str] = {
    "head_to_head": "H2H-17",
    "correct": "RIGHT-1",
    "wrong": "WRONG-10",
    "format_standard": "STD-14",
    "format_mc": "MC-6",
    "format_three_clue": "3C-4",
    "format_two_truths_lie": "TTL-2",
    "format_rapid_fire_blitz": "BLITZ-3",
}


def _normalize_sfx_picks(
    raw: Any, base: Optional[dict[str, str]] = None
) -> dict[str, str]:
    """Merge user SFX picks onto defaults while ignoring unknown or blank entries."""
    result = dict(DEFAULT_SFX_PICKS)
    if isinstance(base, dict):
        for k, v in base.items():
            if k in DEFAULT_SFX_PICKS and isinstance(v, str) and v.strip():
                result[k] = v.strip()
    if isinstance(raw, dict):
        for k, v in raw.items():
            if k in DEFAULT_SFX_PICKS and isinstance(v, str) and v.strip():
                result[k] = v.strip()
    return result


def _normalize_sfx_hidden_ids(raw: Any) -> list[str]:
    """Normalize and deduplicate hidden SFX variant IDs while preserving order."""
    if not isinstance(raw, (list, tuple)):
        return []
    seen: set[str] = set()
    result: list[str] = []
    for item in raw:
        if not isinstance(item, str):
            continue
        cleaned = item.strip()
        if not cleaned or cleaned in seen:
            continue
        seen.add(cleaned)
        result.append(cleaned)
    return result


HOST_PERSONALITIES: list[dict[str, str]] = [
    {"id": "funny", "label": "😏 Funny & Roasty Host (Default)"},
    {"id": "wildcard", "label": "🎭 Wildcard Chaos (Random Moods)"},
    {"id": "upbeat", "label": "😄 Upbeat & Hype Host"},
    {"id": "stern", "label": "😤 Stern Quizmaster"},
]

MASCOT_THEMES: list[dict[str, str]] = [
    {"id": "vintage_pub", "label": "🎨 Vintage Pub / Retro Poster"},
    {"id": "comic_book", "label": "💥 Bold Comic Book"},
    {"id": "oil_painting", "label": "👑 Royal Oil Painting"},
    {"id": "clay_3d", "label": "🧸 3D Vinyl / Clay Studio"},
    {"id": "sports_vector", "label": "⚡ Modern Sports Vector"},
    {"id": "watercolor", "label": "🖌️ Watercolor & Ink"},
    {"id": "cinematic_photo", "label": "📸 Cinematic Studio Photo"},
    {"id": "neon_scifi", "label": "🤖 Neon Sci-Fi / Arcade"},
]

TTS_MODEL_PRESETS: list[tuple[str, str]] = [
    ("gemini-3.8-flash-tts", "Gemini 3.8 Flash TTS (Recommended — Studio Multilingual)"),
    ("gemini-3.8-flash-lite-tts", "Gemini 3.8 Flash-Lite TTS (Ultra-Low Latency)"),
    ("gemini-2.5-flash-preview-tts", "Gemini 2.5 Flash TTS (Preview Compatibility)"),
]

IMAGE_MODEL_PRESETS: list[tuple[str, str]] = [
    ("gemini-nano-banana-2.1", "Nano Banana 2.1 (Recommended — Fast Mascot Icons)"),
    ("gemini-3-pro-image", "Nano Banana Pro / Gemini 3 Pro Image"),
]

GEMINI_MODEL_PRESETS: list[tuple[str, str]] = [
    ("gemini-4-hydrogen", "Gemini 4 Hydrogen (Recommended — Fast & Grounded)"),
    ("gemini-4-argon", "Gemini 4 Argon (Balanced Reasoning)"),
    ("gemini-4-neon", "Gemini 4 Neon (High Precision)"),
    ("gemini-3.6-flash", "Gemini 3.6 Flash (Ultra-Fast)"),
    ("gemini-3.5-flash-lite", "Gemini 3.5 Flash-Lite (Lightweight)"),
]

MISTRAL_MODEL_PRESETS: list[tuple[str, str]] = [
    ("mistral-large-latest", "Mistral Large (Flagship)"),
    ("mistral-medium-latest", "Mistral Medium (Balanced)"),
    ("mistral-small-latest", "Mistral Small (Fast)"),
]

DEPRECATED_GEMINI_MODELS: set[str] = {
    "gemini-1.5-flash",
    "gemini-1.5-pro",
    "gemini-2.0-flash",
    "gemini-2.0-flash-exp",
    "gemini-2.5-flash",
    "gemini-3-flash-preview",
    "gemini-3-pro-preview",
}

TTSEngineId = Literal[
    "gemini-kore",
    "gemini-puck",
    "gemini-fenrir",
    "gemini-aoede",
    "gemini-charon",
    "princess",
    "uncle-buck",
    "british-host",
    "piper",
    "edge-tts",
    "Kokoro-82M",
    "Piper",
    "off",
]

TTS_ENGINES: list[dict[str, str]] = [
    {"id": "gemini-kore", "label": "✨ Kore — Studio Host (Gemini AI)", "description": "Gemini 3.8 Flash TTS (132 languages & foreign pronunciation)"},
    {"id": "gemini-puck", "label": "✨ Puck — Upbeat MC (Gemini AI)", "description": "Gemini 3.8 Flash TTS (playful, energetic trivia host)"},
    {"id": "gemini-fenrir", "label": "✨ Fenrir — Prime-Time Announcer (Gemini AI)", "description": "Gemini 3.8 Flash TTS (bold, resonant announcer)"},
    {"id": "gemini-aoede", "label": "✨ Aoede — Warm Storyteller (Gemini AI)", "description": "Gemini 3.8 Flash TTS (expressive, warm host)"},
    {"id": "gemini-charon", "label": "✨ Charon — Classic Quizmaster (Gemini AI)", "description": "Gemini 3.8 Flash TTS (crisp, authoritative host)"},
    {"id": "princess", "label": "Princess (Offline Local)", "description": "Warm local studio voice (Kokoro af_heart)"},
    {"id": "uncle-buck", "label": "Uncle Buck (Offline Local)", "description": "Deep local studio voice (Kokoro am_adam)"},
    {"id": "british-host", "label": "Quizmaster George (Offline Local)", "description": "British local host (Kokoro bm_george)"},
    {"id": "piper", "label": "Piper (Offline Local)", "description": "Local voice (Piper ONNX / Kokoro af_bella fallback)"},
    {"id": "edge-tts", "label": "Edge Cloud (Ava)", "description": "Microsoft neural voice (online, Kokoro fallback)"},
    {"id": "off", "label": "Off", "description": "Mute voice narration"},
]


class AppSettings(BaseModel):
    """Persisted user-configurable preferences."""

    primary_provider: Literal["gemini", "mistral"] = "gemini"
    gemini_model: str = DEFAULT_GEMINI_MODEL
    mistral_model: str = DEFAULT_MISTRAL_MODEL
    use_search_grounding: bool = True
    tts_engine: TTSEngineId = "gemini-kore"
    tts_model: str = DEFAULT_TTS_MODEL
    read_fun_facts: bool = True
    default_timer_seconds: int = Field(default=30, ge=0, le=120)
    image_model: str = DEFAULT_IMAGE_MODEL
    mascot_theme: str = DEFAULT_MASCOT_THEME
    host_personality: str = DEFAULT_HOST_PERSONALITY
    enable_team_icons: bool = True
    zero_token_mode: bool = False
    sfx_picks: dict[str, str] = Field(default_factory=lambda: dict(DEFAULT_SFX_PICKS))
    sfx_hidden_ids: list[str] = Field(default_factory=list)


class ConfigManager:
    """Loads .env + ~/.trivia_royale/config.json without mutating .env or leaking secrets."""

    def __init__(
        self,
        env_path: Optional[Path] = None,
        config_file: Optional[Path] = None,
    ) -> None:
        self.env_path = env_path or (BASE_DIR / ".env")
        self.config_file = config_file or USER_CONFIG_FILE
        self._load_env()
        self._raw_config: dict[str, Any] = self._read_config_file()
        self.settings: AppSettings = self._build_settings()

    def _load_env(self) -> None:
        if self.env_path.exists():
            load_dotenv(dotenv_path=self.env_path, override=False)

    def _read_config_file(self) -> dict[str, Any]:
        try:
            if not self.config_file.exists():
                return {}
            with self.config_file.open("r", encoding="utf-8") as f:
                data = json.load(f)
                return data if isinstance(data, dict) else {}
        except Exception as exc:
            logger.warning("Failed to read config file %s: %s", self.config_file, exc)
            return {}

    def _build_settings(self) -> AppSettings:
        # Resolve initial Gemini model from config.json -> env -> default
        explicit_gemini = self._raw_config.get("gemini_model")
        env_gemini = (os.getenv("AI_MODEL") or "").strip()

        if explicit_gemini:
            gemini_model = str(explicit_gemini).strip()
        elif env_gemini:
            if env_gemini in DEPRECATED_GEMINI_MODELS:
                logger.info(
                    "Upgrading deprecated AI_MODEL '%s' from environment to '%s'.",
                    env_gemini,
                    DEFAULT_GEMINI_MODEL,
                )
                gemini_model = DEFAULT_GEMINI_MODEL
            else:
                gemini_model = env_gemini
        else:
            gemini_model = DEFAULT_GEMINI_MODEL

        explicit_mistral = self._raw_config.get("mistral_model")
        env_mistral = (os.getenv("AI_MODEL_BACKUP") or "").strip()
        mistral_model = (
            str(explicit_mistral).strip()
            if explicit_mistral
            else (env_mistral or DEFAULT_MISTRAL_MODEL)
        )

        payload: dict[str, Any] = {
            "primary_provider": self._raw_config.get("primary_provider", "gemini"),
            "gemini_model": gemini_model,
            "mistral_model": mistral_model,
            "use_search_grounding": self._raw_config.get("use_search_grounding", True),
            "tts_engine": self._raw_config.get("tts_engine", "gemini-kore"),
            "tts_model": self._raw_config.get("tts_model", DEFAULT_TTS_MODEL),
            "read_fun_facts": self._raw_config.get("read_fun_facts", True),
            "default_timer_seconds": self._raw_config.get("default_timer_seconds", 30),
            "image_model": self._raw_config.get("image_model", DEFAULT_IMAGE_MODEL),
            "mascot_theme": self._raw_config.get("mascot_theme", DEFAULT_MASCOT_THEME),
            "host_personality": self._raw_config.get("host_personality", DEFAULT_HOST_PERSONALITY),
            "enable_team_icons": self._raw_config.get("enable_team_icons", True),
            "zero_token_mode": self._raw_config.get("zero_token_mode", False),
            "sfx_picks": _normalize_sfx_picks(self._raw_config.get("sfx_picks")),
            "sfx_hidden_ids": _normalize_sfx_hidden_ids(
                self._raw_config.get("sfx_hidden_ids")
            ),
        }
        try:
            return AppSettings(**payload)
        except Exception as exc:
            logger.warning("Invalid config values detected, falling back to defaults: %s", exc)
            return AppSettings()

    @property
    def gemini_api_key(self) -> Optional[str]:
        """Return Gemini API key from config.json override or environment."""
        cfg_val = str(self._raw_config.get("GEMINI_API_KEY") or "").strip()
        if cfg_val:
            return cfg_val
        env_val = (os.getenv("GEMINI_API_KEY") or "").strip()
        return env_val or None

    @property
    def mistral_api_key(self) -> Optional[str]:
        """Return Mistral API key from config.json override or environment."""
        cfg_val = str(self._raw_config.get("MISTRAL_API_KEY") or "").strip()
        if cfg_val:
            return cfg_val
        env_val = (os.getenv("MISTRAL_API_KEY") or "").strip()
        return env_val or None

    def update(self, updates: dict[str, Any]) -> AppSettings:
        """Persist preference and optional API key updates into ~/.trivia_royale/config.json."""
        self.config_file.parent.mkdir(parents=True, exist_ok=True)
        merged = dict(self._raw_config)

        allowed_pref_keys = {
            "primary_provider",
            "gemini_model",
            "mistral_model",
            "use_search_grounding",
            "tts_engine",
            "tts_model",
            "read_fun_facts",
            "default_timer_seconds",
            "image_model",
            "mascot_theme",
            "host_personality",
            "enable_team_icons",
            "zero_token_mode",
            "sfx_picks",
            "sfx_hidden_ids",
        }
        for key in allowed_pref_keys:
            if key in updates and updates[key] is not None:
                if key == "sfx_picks":
                    merged[key] = _normalize_sfx_picks(
                        updates[key], base=self.settings.sfx_picks
                    )
                elif key == "sfx_hidden_ids":
                    merged[key] = _normalize_sfx_hidden_ids(updates[key])
                else:
                    merged[key] = updates[key]

        for secret_key in ("GEMINI_API_KEY", "MISTRAL_API_KEY"):
            if secret_key in updates and updates[secret_key] is not None:
                cleaned = str(updates[secret_key]).strip()
                if cleaned:
                    merged[secret_key] = cleaned
                else:
                    merged.pop(secret_key, None)

        # Validate settings before writing
        candidate_settings = AppSettings(
            **{
                k: merged.get(k, getattr(self.settings, k))
                for k in AppSettings.model_fields
            }
        )

        tmp_path = self.config_file.with_suffix(".tmp")
        with tmp_path.open("w", encoding="utf-8") as f:
            json.dump(merged, f, indent=2)
        tmp_path.replace(self.config_file)

        self._raw_config = merged
        self.settings = candidate_settings
        return self.settings

    def to_public_dict(self, history_count: int = 0) -> dict[str, Any]:
        """Return safe configuration state (never exposes raw API keys)."""
        return {
            "settings": self.settings.model_dump(),
            "has_gemini_key": bool(self.gemini_api_key),
            "has_mistral_key": bool(self.mistral_api_key),
            "gemini_presets": [
                {"id": mid, "label": label} for mid, label in GEMINI_MODEL_PRESETS
            ],
            "mistral_presets": [
                {"id": mid, "label": label} for mid, label in MISTRAL_MODEL_PRESETS
            ],
            "image_presets": [
                {"id": mid, "label": label} for mid, label in IMAGE_MODEL_PRESETS
            ],
            "mascot_themes": MASCOT_THEMES,
            "host_personalities": HOST_PERSONALITIES,
            "tts_model_presets": [
                {"id": mid, "label": label} for mid, label in TTS_MODEL_PRESETS
            ],
            "tts_engines": TTS_ENGINES,
            "default_sfx_picks": dict(DEFAULT_SFX_PICKS),
            "history_count": history_count,
        }
