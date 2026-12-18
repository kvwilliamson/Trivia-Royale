"""Configuration, paths, model presets, and API key management for Trivia Royale."""

from __future__ import annotations

import json
import logging
import os
import sys
import tempfile
import threading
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
    "show_opener_startup": "START-THEME",
    "podium_placement": "PODIUM-2",
    "head_to_head": "H2H-17",
    "correct": "RIGHT-1",
    "wrong": "WRONG-10",
    "format_standard": "STD-14",
    "format_mc": "MC-6",
    "format_three_clue": "3C-4",
    "format_two_truths_lie": "TTL-2",
    "format_rapid_fire_blitz": "BLITZ-3",
    "trophy_engrave": "ENGRAVE-2",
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


def _normalize_player_names(raw: Any, *, sort_alpha: bool = False) -> list[str]:
    """Normalize and case-insensitively deduplicate a list of player names."""
    if not isinstance(raw, (list, tuple)):
        return []
    seen: set[str] = set()
    result: list[str] = []
    for item in raw:
        if not isinstance(item, str):
            continue
        cleaned = " ".join(item.split()).strip()
        if not cleaned:
            continue
        key = cleaned.lower()
        if key in seen:
            continue
        seen.add(key)
        result.append(cleaned)
    if sort_alpha:
        result.sort(key=lambda s: s.lower())
    return result


def _normalize_player_bank(raw: Any) -> list[str]:
    """Normalize, deduplicate, and alphabetically sort saved player names."""
    return _normalize_player_names(raw, sort_alpha=True)


def _normalize_player_groups(raw: Any) -> list[dict[str, Any]]:
    """Normalize saved player groups ({id, name, players}) while preserving order."""
    if not isinstance(raw, (list, tuple)):
        return []
    seen_ids: set[str] = set()
    seen_names: set[str] = set()
    result: list[dict[str, Any]] = []
    for idx, item in enumerate(raw):
        if not isinstance(item, dict):
            continue
        raw_name = item.get("name")
        if not isinstance(raw_name, str):
            continue
        name = " ".join(raw_name.split()).strip()
        if not name:
            continue
        name_key = name.lower()
        if name_key in seen_names:
            continue
        raw_id = item.get("id")
        gid = (
            " ".join(raw_id.split()).strip()
            if isinstance(raw_id, str) and raw_id.strip()
            else f"group_{idx + 1}"
        )
        base_gid = gid
        suffix = 2
        while gid in seen_ids:
            gid = f"{base_gid}_{suffix}"
            suffix += 1
        players = _normalize_player_names(item.get("players"), sort_alpha=False)
        seen_names.add(name_key)
        seen_ids.add(gid)
        result.append({"id": gid, "name": name, "players": players})
    return result


HOST_PERSONALITIES: list[dict[str, str]] = [
    {"id": "funny", "label": "😏 Funny & Roasty Host (Default)"},
    {"id": "wildcard", "label": "🎭 Wildcard Chaos (Random Moods)"},
    {"id": "upbeat", "label": "😄 Upbeat & Hype Host"},
    {"id": "stern", "label": "😤 Stern Quizmaster"},
]
VALID_HOST_PERSONALITY_IDS: set[str] = {p["id"] for p in HOST_PERSONALITIES}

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
VALID_MASCOT_THEME_IDS: set[str] = {t["id"] for t in MASCOT_THEMES}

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

ShowOpenerHostId = Literal[
    "random",
    "sterling_sliver",
    "jim_n_aye",
    "hal_9000",
    "alexa",
    "siri",
]

SHOW_OPENER_HOST_OPTIONS: list[dict[str, str]] = [
    {"id": "random", "label": "🎲 Random (All 5 Hosts — Default)"},
    {"id": "sterling_sliver", "label": "Sterling Sliver"},
    {"id": "jim_n_aye", "label": 'Jim N. Aye ("Gemini")'},
    {"id": "hal_9000", "label": "HAL 9000"},
    {"id": "alexa", "label": "Alexa"},
    {"id": "siri", "label": "Siri"},
]
VALID_SHOW_OPENER_HOST_IDS: set[str] = {h["id"] for h in SHOW_OPENER_HOST_OPTIONS}

ShowOpenerStageStyle = Literal["photo", "svg", "random"]

SHOW_OPENER_STAGE_OPTIONS: list[dict[str, str]] = [
    {"id": "photo", "label": "📸 Photoreal Studio (Option A — Default)"},
    {"id": "svg", "label": "✨ Dynamic Vector Studio (Option B)"},
    {"id": "random", "label": "🎲 Random (Alternate A & B)"},
]
VALID_SHOW_OPENER_STAGE_STYLES: set[str] = {s["id"] for s in SHOW_OPENER_STAGE_OPTIONS}


class AppSettings(BaseModel):
    """Persisted user-configurable preferences."""

    primary_provider: Literal["gemini", "mistral"] = "gemini"
    gemini_model: str = DEFAULT_GEMINI_MODEL
    mistral_model: str = DEFAULT_MISTRAL_MODEL
    use_search_grounding: bool = True
    tts_engine: TTSEngineId = "gemini-kore"
    tts_model: str = DEFAULT_TTS_MODEL
    read_fun_facts: bool = True
    final_reveal_timing: Literal["before_wager", "after_wager"] = "before_wager"
    display_mode: Literal["standard", "tv_maximized"] = "standard"
    default_timer_seconds: int = Field(default=30, ge=0, le=120)
    image_model: str = DEFAULT_IMAGE_MODEL
    mascot_theme: str = DEFAULT_MASCOT_THEME
    host_personality: str = DEFAULT_HOST_PERSONALITY
    host_name: ShowOpenerHostId = "random"
    opener_stage_style: ShowOpenerStageStyle = "photo"
    enable_team_icons: bool = True
    zero_token_mode: bool = False
    sfx_picks: dict[str, str] = Field(default_factory=lambda: dict(DEFAULT_SFX_PICKS))
    sfx_hidden_ids: list[str] = Field(default_factory=list)
    player_bank: list[str] = Field(default_factory=list)
    player_groups: list[dict[str, Any]] = Field(default_factory=list)


class ConfigManager:
    """Loads .env + ~/.trivia_royale/config.json without mutating .env or leaking secrets."""

    def __init__(
        self,
        env_path: Optional[Path] = None,
        config_file: Optional[Path] = None,
    ) -> None:
        self.env_path = env_path or (BASE_DIR / ".env")
        self.config_file = config_file or USER_CONFIG_FILE
        self._write_lock = threading.Lock()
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
        explicit_gemini = str(self._raw_config.get("gemini_model") or "").strip()
        env_gemini = (os.getenv("AI_MODEL") or "").strip()

        if explicit_gemini:
            if explicit_gemini in DEPRECATED_GEMINI_MODELS:
                logger.info(
                    "Upgrading deprecated gemini_model '%s' from config.json to '%s'.",
                    explicit_gemini,
                    DEFAULT_GEMINI_MODEL,
                )
                gemini_model = DEFAULT_GEMINI_MODEL
            else:
                gemini_model = explicit_gemini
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

        explicit_mistral = str(self._raw_config.get("mistral_model") or "").strip()
        env_mistral = (os.getenv("AI_MODEL_BACKUP") or "").strip()
        mistral_model = explicit_mistral or env_mistral or DEFAULT_MISTRAL_MODEL

        raw_theme = str(self._raw_config.get("mascot_theme") or "").strip()
        mascot_theme = raw_theme if raw_theme in VALID_MASCOT_THEME_IDS else DEFAULT_MASCOT_THEME
        raw_personality = str(self._raw_config.get("host_personality") or "").strip()
        host_personality = (
            raw_personality
            if raw_personality in VALID_HOST_PERSONALITY_IDS
            else DEFAULT_HOST_PERSONALITY
        )

        payload: dict[str, Any] = {
            "primary_provider": self._raw_config.get("primary_provider", "gemini"),
            "gemini_model": gemini_model,
            "mistral_model": mistral_model,
            "use_search_grounding": self._raw_config.get("use_search_grounding", True),
            "tts_engine": self._raw_config.get("tts_engine", "gemini-kore"),
            "tts_model": str(self._raw_config.get("tts_model") or "").strip() or DEFAULT_TTS_MODEL,
            "read_fun_facts": self._raw_config.get("read_fun_facts", True),
            "final_reveal_timing": self._raw_config.get(
                "final_reveal_timing", "before_wager"
            ),
            "display_mode": self._raw_config.get("display_mode", "standard"),
            "default_timer_seconds": self._raw_config.get("default_timer_seconds", 30),
            "image_model": str(self._raw_config.get("image_model") or "").strip()
            or DEFAULT_IMAGE_MODEL,
            "mascot_theme": mascot_theme,
            "host_personality": host_personality,
            "host_name": self._raw_config.get("host_name", "random"),
            "opener_stage_style": self._raw_config.get("opener_stage_style", "photo"),
            "enable_team_icons": self._raw_config.get("enable_team_icons", True),
            "zero_token_mode": self._raw_config.get("zero_token_mode", False),
            "sfx_picks": _normalize_sfx_picks(self._raw_config.get("sfx_picks")),
            "sfx_hidden_ids": _normalize_sfx_hidden_ids(
                self._raw_config.get("sfx_hidden_ids")
            ),
            "player_bank": _normalize_player_bank(
                self._raw_config.get("player_bank")
            ),
            "player_groups": _normalize_player_groups(
                self._raw_config.get("player_groups")
            ),
        }
        try:
            return AppSettings(**payload)
        except Exception as exc:
            logger.warning(
                "Invalid config field detected (%s); validating per-field to preserve valid preferences.",
                exc,
            )
            defaults = AppSettings().model_dump()
            sanitized = dict(defaults)
            for key, value in payload.items():
                trial = dict(defaults)
                trial[key] = value
                try:
                    AppSettings(**trial)
                    sanitized[key] = value
                except Exception:
                    logger.warning("Resetting invalid config field '%s' to default.", key)
            return AppSettings(**sanitized)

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
        with self._write_lock:
            self.config_file.parent.mkdir(parents=True, exist_ok=True)
            merged: dict[str, Any] = self.settings.model_dump()
            for secret_key in ("GEMINI_API_KEY", "MISTRAL_API_KEY"):
                existing_secret = str(self._raw_config.get(secret_key) or "").strip()
                if existing_secret:
                    merged[secret_key] = existing_secret

            allowed_pref_keys = {
                "primary_provider",
                "gemini_model",
                "mistral_model",
                "use_search_grounding",
                "tts_engine",
                "tts_model",
                "read_fun_facts",
                "final_reveal_timing",
                "display_mode",
                "default_timer_seconds",
                "image_model",
                "mascot_theme",
                "host_personality",
                "host_name",
                "opener_stage_style",
                "enable_team_icons",
                "zero_token_mode",
                "sfx_picks",
                "sfx_hidden_ids",
                "player_bank",
                "player_groups",
            }
            for key in allowed_pref_keys:
                if key in updates and updates[key] is not None:
                    val = updates[key]
                    if key == "sfx_picks":
                        merged[key] = _normalize_sfx_picks(
                            val, base=self.settings.sfx_picks
                        )
                    elif key == "sfx_hidden_ids":
                        merged[key] = _normalize_sfx_hidden_ids(val)
                    elif key == "player_bank":
                        merged[key] = _normalize_player_bank(val)
                    elif key == "player_groups":
                        merged[key] = _normalize_player_groups(val)
                    elif key in ("gemini_model", "mistral_model", "tts_model", "image_model"):
                        cleaned_model = str(val).strip()
                        if not cleaned_model:
                            raise ValueError(f"{key} cannot be blank.")
                        if key == "gemini_model" and cleaned_model in DEPRECATED_GEMINI_MODELS:
                            raise ValueError(
                                f"Gemini model '{cleaned_model}' is deprecated and cannot be selected."
                            )
                        merged[key] = cleaned_model
                    elif key == "mascot_theme":
                        cleaned_theme = str(val).strip()
                        if cleaned_theme not in VALID_MASCOT_THEME_IDS:
                            raise ValueError(f"Unknown mascot_theme: '{cleaned_theme}'.")
                        merged[key] = cleaned_theme
                    elif key == "host_personality":
                        cleaned_host = str(val).strip()
                        if cleaned_host not in VALID_HOST_PERSONALITY_IDS:
                            raise ValueError(f"Unknown host_personality: '{cleaned_host}'.")
                        merged[key] = cleaned_host
                    elif key == "host_name":
                        cleaned_host_name = str(val).strip()
                        if cleaned_host_name not in VALID_SHOW_OPENER_HOST_IDS:
                            raise ValueError(f"Unknown host_name: '{cleaned_host_name}'.")
                        merged[key] = cleaned_host_name
                    elif key == "opener_stage_style":
                        cleaned_stage_style = str(val).strip()
                        if cleaned_stage_style not in VALID_SHOW_OPENER_STAGE_STYLES:
                            raise ValueError(
                                f"Unknown opener_stage_style: '{cleaned_stage_style}'."
                            )
                        merged[key] = cleaned_stage_style
                    else:
                        merged[key] = val

            for secret_key in ("GEMINI_API_KEY", "MISTRAL_API_KEY"):
                if secret_key in updates and updates[secret_key] is not None:
                    cleaned = str(updates[secret_key]).strip()
                    if cleaned:
                        merged[secret_key] = cleaned
                    else:
                        merged.pop(secret_key, None)

            # Validate settings before writing
            candidate_settings = AppSettings(
                **{k: merged[k] for k in AppSettings.model_fields}
            )

            tmp_name: Optional[str] = None
            try:
                with tempfile.NamedTemporaryFile(
                    mode="w",
                    encoding="utf-8",
                    dir=str(self.config_file.parent),
                    prefix=".config_",
                    suffix=".tmp",
                    delete=False,
                ) as f:
                    tmp_name = f.name
                    json.dump(merged, f, indent=2)
                Path(tmp_name).replace(self.config_file)
            except Exception:
                if tmp_name:
                    try:
                        Path(tmp_name).unlink(missing_ok=True)
                    except OSError:
                        pass
                raise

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
            "show_opener_hosts": SHOW_OPENER_HOST_OPTIONS,
            "show_opener_stage_styles": SHOW_OPENER_STAGE_OPTIONS,
            "tts_model_presets": [
                {"id": mid, "label": label} for mid, label in TTS_MODEL_PRESETS
            ],
            "tts_engines": TTS_ENGINES,
            "default_sfx_picks": dict(DEFAULT_SFX_PICKS),
            "history_count": history_count,
        }
