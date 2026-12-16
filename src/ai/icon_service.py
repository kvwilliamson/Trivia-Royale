"""AI-generated team mascot emblem service with built-in roster, custom prompts, local caching, and SVG fallback."""

from __future__ import annotations

import asyncio
import base64
import difflib
import hashlib
import html
import io
import json
import logging
import re
import tempfile
import uuid
from pathlib import Path
from threading import Lock
from typing import Any, Optional

from google import genai
from google.genai import types
from PIL import Image

from src.ai.gemini_provider import _is_auth_error, _is_billing_error, _is_model_not_found_error
from src.config import ASSETS_DIR, DEFAULT_MASCOT_THEME, TEAM_ICONS_DIR, ConfigManager

logger = logging.getLogger("trivia_royale.team_icons")

BUILTIN_MASCOTS_DIR: Path = ASSETS_DIR / "images" / "mascots"

BUILTIN_MASCOTS: list[dict[str, str]] = [
    {"id": "cool-maverick", "label": "Cool Maverick", "filename": "cool-maverick.png"},
    {"id": "studio-gent", "label": "Studio Gent", "filename": "studio-gent.png"},
    {"id": "wise-owl", "label": "Professor Hoot", "filename": "wise-owl.png"},
    {"id": "tuxedo-cat", "label": "Sir Whiskers", "filename": "tuxedo-cat.png"},
    {"id": "detective-fox", "label": "Inspector Fox", "filename": "detective-fox.png"},
    {"id": "vinyl-rocker", "label": "Vinyl Rocker", "filename": "vinyl-rocker.png"},
    {"id": "captain-orbit", "label": "Captain Orbit", "filename": "captain-orbit.png"},
    {"id": "triviabot-3000", "label": "TriviaBot 3000", "filename": "triviabot-3000.png"},
    {"id": "viking-champ", "label": "Viking Champ", "filename": "viking-champ.png"},
    {"id": "pirate-captain", "label": "Captain Goldtooth", "filename": "pirate-captain.png"},
    {"id": "groovy-octo", "label": "Disco Octopus", "filename": "groovy-octo.png"},
    {"id": "sir-quizalot", "label": "Sir Quizalot", "filename": "sir-quizalot.png"},
    {"id": "auteur-ace", "label": "Cinema Director", "filename": "auteur-ace.png"},
    {"id": "scholar-badger", "label": "Scholar Badger", "filename": "scholar-badger.png"},
    {"id": "ember-dragon", "label": "Ember Dragon", "filename": "ember-dragon.png"},
]

BUILTIN_MASCOT_MAP: dict[str, dict[str, str]] = {m["id"]: m for m in BUILTIN_MASCOTS}

_SAFE_KEY_RE = re.compile(r"^[a-zA-Z0-9._-]+$")

MASCOT_THEME_PROMPTS: dict[str, str] = {
    "vintage_pub": (
        "1960s mid-century screenprint character illustration on warm aged cream paper, flat matte ink textures, "
        "muted terracotta, olive green, and mustard yellow palette, pure textless editorial portrait."
    ),
    "comic_book": (
        "Bold graphic-novel comic book character panel illustration (textless, no masthead or captions), crisp black ink outlines, "
        "vibrant pop-art colors, expressive halftone shading, and dynamic character personality."
    ),
    "oil_painting": (
        "Regal classical oil-painted portrait in a museum gallery style, visible rich brushwork, "
        "warm Renaissance chiaroscuro lighting, velvet and gold accents."
    ),
    "clay_3d": (
        "Playful tactile 3D matte-clay / collectible vinyl figurine portrait, soft studio key light, "
        "clean pastel or warm charcoal studio backdrop, charming handcrafted feel."
    ),
    "sports_vector": (
        "Clean modern pro-sports franchise textless vector mascot illustration, sharp bold geometry, "
        "strong flat 3-color palette, crisp athletic silhouette with zero lettering."
    ),
    "watercolor": (
        "Expressive hand-painted watercolor and ink wash storybook illustration, "
        "soft paper texture, lively brushstrokes, warm artistic palette."
    ),
    "cinematic_photo": (
        "Hyper-detailed photorealistic cinematic studio portrait photography of the subject, "
        "shallow depth of field, natural rim light, lifelike textures."
    ),
    "neon_scifi": (
        "Vibrant futuristic neon-arcade game-show portrait style, dramatic rim lighting "
        "against a deep midnight navy (#090e26) backdrop."
    ),
}

FALLBACK_IMAGE_MODELS: tuple[str, ...] = (
    "gemini-3-pro-image",
    "gemini-2.5-flash-image",
)

SVG_PALETTES: list[tuple[str, str, str]] = [
    ("#fbbf24", "#d97706", "#38bdf8"),
    ("#38bdf8", "#2563eb", "#fbbf24"),
    ("#e879f9", "#a21caf", "#38bdf8"),
    ("#22c55e", "#15803d", "#fbbf24"),
    ("#fb7185", "#e11d48", "#fde047"),
    ("#a78bfa", "#6d28d9", "#fbbf24"),
]

KEYWORD_EMOJIS: list[tuple[tuple[str, ...], str]] = [
    (("cat", "kitty", "feline", "meow", "tabby", "purr", "whiskers"), "🐱"),
    (("owl", "hoot"), "🦉"),
    (("dog", "pup", "hound", "wolf"), "🐶"),
    (("fox", "detective"), "🦊"),
    (("lion", "king"), "🦁"),
    (("bear", "jazz"), "🐻"),
    (("octopus", "octo", "disco"), "🐙"),
    (("dragon", "ember"), "🐉"),
    (("badger", "scholar"), "🦡"),
    (("france", "paris", "eiffel", "french", "baguette", "chef", "brioche"), "🗼"),
    (("pint", "beer", "brew", "pub", "ale"), "🍺"),
    (("wine", "vino", "champagne", "merlot"), "🍷"),
    (("space", "star", "astro", "apollo", "rocket", "moon", "mars", "galaxy", "orbit"), "🚀"),
    (("music", "rock", "band", "jazz", "pop", "disco", "vinyl"), "🎸"),
    (("movie", "film", "cinema", "oscar", "hollywood", "auteur"), "🎬"),
    (("robot", "triviabot", "bot"), "🤖"),
    (("viking", "norse"), "🛡️"),
    (("pirate", "goldtooth"), "🏴‍☠️"),
    (("wizard", "patronum", "magic"), "🧙"),
    (("scientist", "eureka"), "🧪"),
    (("knight", "quizalot"), "⚔️"),
    (("brain", "quiz", "smart", "nerd", "fact", "genius", "mind", "know"), "🧠"),
    (("fire", "flame", "blaze", "phoenix"), "🔥"),
    (("royal", "crown", "monarch", "prince", "gent"), "👑"),
    (("bolt", "lightning", "storm", "thunder", "spark", "flash"), "⚡"),
    (("coffee", "espresso", "latte", "tea"), "☕"),
    (("maverick", "cool", "man", "guy", "dude"), "😎"),
]

DEFAULT_EMOJIS: tuple[str, ...] = ("🏆", "🛡️", "⭐", "💎", "🎯", "🦁")


def _normalize_fuzzy_name(name: str) -> str:
    """Normalize team name for fuzzy matching across minor typos/spelling variants."""
    text = (name or "").lower().strip()
    text = re.sub(r"^the\s+", "", text)
    text = re.sub(r"[^a-z0-9\s]+", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def _assignment_key(team_name: str) -> str:
    norm = _normalize_fuzzy_name(team_name)
    if norm and not re.fullmatch(r"team\s*\d+", norm):
        return norm
    return (team_name or "Team").strip().lower() or "team"


def slugify_team_name(name: str) -> str:
    """Create a filesystem-safe, collision-free identifier for a team name."""
    cleaned = (name or "team").strip()
    base = re.sub(r"[^a-z0-9]+", "-", cleaned.lower()).strip("-")[:32] or "team"
    digest = hashlib.sha1(cleaned.lower().encode("utf-8")).hexdigest()[:8]
    return f"{base}-{digest}"


def _team_monogram(name: str) -> str:
    words = [w for w in re.split(r"[^A-Za-z0-9]+", (name or "").strip()) if w]
    if not words:
        return "TR"
    if len(words) == 1:
        return words[0][:2].upper()
    return (words[0][0] + words[1][0]).upper()


def _pick_emblem_emoji(name: str, variant: int) -> str:
    lowered = (name or "").lower()
    for keywords, emoji in KEYWORD_EMOJIS:
        if any(kw in lowered for kw in keywords):
            if variant == 0:
                return emoji
            if variant % 2 == 1:
                return DEFAULT_EMOJIS[(variant // 2) % len(DEFAULT_EMOJIS)]
            return emoji
    idx = (int(hashlib.sha1(lowered.encode("utf-8")).hexdigest()[:8], 16) + variant) % len(DEFAULT_EMOJIS)
    return DEFAULT_EMOJIS[idx]


def build_fallback_svg(team_name: str, variant: int = 0) -> bytes:
    """Render a crisp 256x256 broadcast-styled SVG shield emblem for a team name."""
    clean_name = (team_name or "Team").strip() or "Team"
    digest = int(hashlib.sha1(clean_name.lower().encode("utf-8")).hexdigest()[:8], 16)
    ring_a, ring_b, accent = SVG_PALETTES[(digest + variant) % len(SVG_PALETTES)]
    emoji = _pick_emblem_emoji(clean_name, variant)
    monogram = html.escape(_team_monogram(clean_name))
    grad_id = f"ring_{digest}_{variant}"

    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">
  <defs>
    <linearGradient id="{grad_id}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="{ring_a}"/>
      <stop offset="100%" stop-color="{ring_b}"/>
    </linearGradient>
    <radialGradient id="bg_{grad_id}" cx="50%" cy="38%" r="65%">
      <stop offset="0%" stop-color="#1e2d6b"/>
      <stop offset="100%" stop-color="#070b1e"/>
    </radialGradient>
  </defs>
  <rect width="256" height="256" rx="128" fill="url(#bg_{grad_id})"/>
  <circle cx="128" cy="128" r="116" fill="none" stroke="url(#{grad_id})" stroke-width="10"/>
  <circle cx="128" cy="128" r="102" fill="none" stroke="{accent}" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="8 6"/>
  <text x="128" y="128" text-anchor="middle" dominant-baseline="central" font-size="88" font-family="Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif">{emoji}</text>
  <rect x="78" y="178" width="100" height="36" rx="18" fill="#090e26" stroke="url(#{grad_id})" stroke-width="3"/>
  <text x="128" y="198" text-anchor="middle" dominant-baseline="central" fill="{ring_a}" font-size="20" font-weight="900" font-family="Helvetica Neue, Arial, sans-serif" letter-spacing="2">{monogram}</text>
</svg>"""
    return svg.encode("utf-8")


def _extract_image_bytes(raw: Any) -> Optional[bytes]:
    if not raw:
        return None
    if isinstance(raw, (bytes, bytearray)):
        return bytes(raw)
    if isinstance(raw, str):
        payload = raw.split(",", 1)[-1] if raw.startswith("data:") else raw
        try:
            return base64.b64decode(payload)
        except Exception:
            return None
    return None


def _normalize_png(raw_bytes: bytes, size: int = 512) -> bytes:
    with Image.open(io.BytesIO(raw_bytes)) as img:
        rgba = img.convert("RGBA")
        w, h = rgba.size
        side = min(w, h)
        left = (w - side) // 2
        top = (h - side) // 2
        square = rgba.crop((left, top, left + side, top + side))
        resized = square.resize((size, size), Image.LANCZOS)
        out = io.BytesIO()
        resized.save(out, format="PNG", optimize=True)
        return out.getvalue()


class ZeroTokenModeError(PermissionError):
    """Raised when a live AI call is attempted while Zero-Token Mode is active."""


class TeamIconService:
    """Generates, normalizes, assigns, and caches custom mascot emblems for Trivia Royale teams."""

    def __init__(
        self,
        config_manager: ConfigManager,
        icons_dir: Optional[Path] = None,
        builtin_dir: Optional[Path] = None,
    ) -> None:
        self.config_manager = config_manager
        self.icons_dir = icons_dir or TEAM_ICONS_DIR
        self.builtin_dir = builtin_dir or BUILTIN_MASCOTS_DIR
        self._lock = Lock()
        self._key_locks: dict[str, Lock] = {}
        self._mem_cache: dict[str, tuple[bytes, str, str]] = {}
        self._mem_cache_keys: dict[str, str] = {}
        self._variants: dict[str, int] = {}
        self._last_icon_ref: dict[tuple[str, str, str], tuple[str, str]] = {}
        self._preview_cache: dict[str, dict[str, Any]] = {}

    def _get_key_lock(self, cache_key: str) -> Lock:
        with self._lock:
            lock = self._key_locks.get(cache_key)
            if lock is None:
                lock = Lock()
                self._key_locks[cache_key] = lock
            return lock

    def _disk_path(self, slug: str) -> Path:
        return self.icons_dir / f"{slug}.png"

    def _index_path(self) -> Path:
        return self.icons_dir / "index.json"

    def _assignments_path(self) -> Path:
        return self.icons_dir / "assignments.json"

    def _hidden_builtins_path(self) -> Path:
        return self.icons_dir / "hidden_builtins.json"

    def _read_hidden_builtins(self) -> set[str]:
        path = self._hidden_builtins_path()
        try:
            if path.exists():
                data = json.loads(path.read_text(encoding="utf-8"))
                if isinstance(data, list):
                    return {str(item).strip() for item in data if str(item).strip()}
        except Exception as exc:
            logger.debug("Could not read hidden built-in mascots: %s", exc)
        return set()

    def _write_hidden_builtins(self, hidden: set[str]) -> None:
        try:
            self._atomic_write_text(
                self._hidden_builtins_path(), json.dumps(sorted(hidden), indent=2)
            )
        except Exception as exc:
            logger.debug("Could not update hidden built-in mascots: %s", exc)

    def _read_index(self) -> list[dict[str, str]]:
        path = self._index_path()
        try:
            if path.exists():
                data = json.loads(path.read_text(encoding="utf-8"))
                if isinstance(data, list):
                    return [item for item in data if isinstance(item, dict)]
        except Exception as exc:
            logger.debug("Could not read mascot index: %s", exc)
        return []

    def _read_assignments(self) -> dict[str, dict[str, str]]:
        path = self._assignments_path()
        try:
            if path.exists():
                data = json.loads(path.read_text(encoding="utf-8"))
                if isinstance(data, dict):
                    return {
                        str(k): v
                        for k, v in data.items()
                        if isinstance(v, dict)
                    }
        except Exception as exc:
            logger.debug("Could not read mascot assignments: %s", exc)
        return {}

    def _atomic_write_text(self, target: Path, text: str) -> None:
        self.icons_dir.mkdir(parents=True, exist_ok=True)
        tmp_name: Optional[str] = None
        try:
            with tempfile.NamedTemporaryFile(
                mode="w",
                encoding="utf-8",
                dir=str(self.icons_dir),
                prefix=f".{target.stem}_",
                suffix=".tmp",
                delete=False,
            ) as f:
                tmp_name = f.name
                f.write(text)
            Path(tmp_name).replace(target)
        except Exception:
            if tmp_name:
                try:
                    Path(tmp_name).unlink(missing_ok=True)
                except OSError:
                    pass
            raise

    def _write_assignments(self, data: dict[str, dict[str, str]]) -> None:
        try:
            self._atomic_write_text(self._assignments_path(), json.dumps(data, indent=2))
        except Exception as exc:
            logger.debug("Could not update mascot assignments: %s", exc)

    def _invalidate_mem_for_team(self, team_name: str) -> None:
        slug_prefix = f"{slugify_team_name(team_name)}__"
        norm = _normalize_fuzzy_name(team_name)
        with self._lock:
            keys_to_drop = [
                k for k in self._mem_cache
                if k.startswith(slug_prefix) or (norm and norm in k)
            ]
            for k in keys_to_drop:
                self._mem_cache.pop(k, None)
                self._mem_cache_keys.pop(k, None)

    def assign_team_mascot(
        self,
        team_name: str,
        *,
        builtin_id: Optional[str] = None,
        cache_key: Optional[str] = None,
        prompt: str = "",
        clear: bool = False,
    ) -> Optional[dict[str, str]]:
        clean_name = (team_name or "Team").strip() or "Team"
        a_key = _assignment_key(clean_name)

        if clear:
            with self._lock:
                assignments = self._read_assignments()
                removed = assignments.pop(a_key, None)
                self._write_assignments(assignments)
            self._invalidate_mem_for_team(clean_name)
            return removed

        record: Optional[dict[str, str]] = None
        if builtin_id and builtin_id in BUILTIN_MASCOT_MAP and builtin_id not in self._read_hidden_builtins():
            record = {
                "kind": "builtin",
                "id": builtin_id,
                "team_name": clean_name,
                "prompt": prompt.strip(),
            }
        elif cache_key and _SAFE_KEY_RE.match(cache_key) and self._disk_path(cache_key).exists():
            record = {
                "kind": "cache",
                "id": cache_key,
                "team_name": clean_name,
                "prompt": prompt.strip(),
            }

        if record is None:
            return None

        with self._lock:
            assignments = self._read_assignments()
            assignments[a_key] = record
            self._write_assignments(assignments)
        self._invalidate_mem_for_team(clean_name)
        return record

    def get_assigned_prompt(self, team_name: str) -> str:
        clean_name = (team_name or "").strip()
        if not clean_name:
            return ""
        rec = self._read_assignments().get(_assignment_key(clean_name))
        return str(rec.get("prompt") or "") if rec else ""

    def _record_index_entry(
        self,
        subject_name: str,
        theme: str,
        cache_key: str,
        *,
        prompt: str = "",
        team_name: str = "",
    ) -> None:
        try:
            with self._lock:
                entries = self._read_index()
                norm = _normalize_fuzzy_name(subject_name)
                entries = [e for e in entries if e.get("cache_key") != cache_key]
                entries.append(
                    {
                        "name": team_name or subject_name,
                        "prompt": prompt or subject_name,
                        "norm": norm,
                        "theme": theme,
                        "cache_key": cache_key,
                    }
                )
                self._atomic_write_text(self._index_path(), json.dumps(entries, indent=2))
        except Exception as exc:
            logger.debug("Could not update mascot index: %s", exc)

    def _find_fuzzy_disk_cache_entry(
        self, team_name: str, theme: str
    ) -> Optional[tuple[str, bytes]]:
        target = _normalize_fuzzy_name(team_name)
        if len(target) < 3 or re.fullmatch(r"team\s*\d+", target):
            return None
        entries = self._read_index()
        if not entries:
            return None

        target_nums = re.findall(r"\d+", target)
        best_score = 0.0
        best_key: Optional[str] = None
        for entry in entries:
            if entry.get("theme") != theme:
                continue
            cand_norm = entry.get("norm") or _normalize_fuzzy_name(entry.get("name", ""))
            if not cand_norm:
                continue
            if target_nums != re.findall(r"\d+", cand_norm):
                continue
            ratio = difflib.SequenceMatcher(None, target, cand_norm).ratio()
            if ratio >= 0.80 and ratio > best_score:
                key = entry.get("cache_key")
                if key and self._disk_path(key).exists():
                    best_score = ratio
                    best_key = key

        if best_key:
            disk_bytes = self._read_disk_cache(best_key)
            if disk_bytes is not None:
                return best_key, disk_bytes
        return None

    def _find_fuzzy_disk_cache(self, team_name: str, theme: str) -> Optional[bytes]:
        match = self._find_fuzzy_disk_cache_entry(team_name, theme)
        return match[1] if match else None

    def _find_any_theme_disk_cache_entry(self, slug: str) -> Optional[tuple[str, bytes]]:
        """Find an exact-slug cached PNG saved under any mascot theme."""
        if not slug or not _SAFE_KEY_RE.match(slug) or not self.icons_dir.exists():
            return None
        prefix = f"{slug}__"
        candidates: list[tuple[int, str]] = []
        try:
            for png_path in self.icons_dir.glob(f"{prefix}*.png"):
                stem = png_path.stem
                if not stem.startswith(prefix) or not _SAFE_KEY_RE.match(stem):
                    continue
                try:
                    st = png_path.stat()
                except OSError:
                    continue
                if st.st_size > 0:
                    candidates.append((st.st_mtime_ns, stem))
        except OSError as exc:
            logger.debug("Could not scan cross-theme icon cache for %s: %s", slug, exc)
            return None

        candidates.sort(key=lambda item: (item[0], item[1]), reverse=True)
        for _mtime, c_key in candidates:
            disk_bytes = self._read_disk_cache(c_key)
            if disk_bytes is not None:
                return c_key, disk_bytes
        return None

    def _read_disk_cache(self, slug: str) -> Optional[bytes]:
        try:
            if not _SAFE_KEY_RE.match(slug):
                return None
            path = self._disk_path(slug)
            if path.exists() and path.stat().st_size > 0:
                return path.read_bytes()
        except OSError as exc:
            logger.debug("Could not read icon cache for %s: %s", slug, exc)
        return None

    def _write_disk_cache(self, slug: str, png_bytes: bytes) -> None:
        tmp_name: Optional[str] = None
        try:
            self.icons_dir.mkdir(parents=True, exist_ok=True)
            path = self._disk_path(slug)
            with tempfile.NamedTemporaryFile(
                mode="wb",
                dir=str(self.icons_dir),
                prefix=f".{slug}_",
                suffix=".tmp",
                delete=False,
            ) as f:
                tmp_name = f.name
                f.write(png_bytes)
            Path(tmp_name).replace(path)
        except OSError as exc:
            if tmp_name:
                try:
                    Path(tmp_name).unlink(missing_ok=True)
                except OSError:
                    pass
            logger.debug("Could not persist icon cache for %s: %s", slug, exc)

    def get_builtin_icon(self, mascot_id: str) -> Optional[tuple[bytes, str]]:
        if mascot_id in self._read_hidden_builtins():
            return None
        info = BUILTIN_MASCOT_MAP.get(mascot_id)
        if not info:
            return None
        file_path = self.builtin_dir / info["filename"]
        if file_path.exists() and file_path.stat().st_size > 0:
            try:
                return file_path.read_bytes(), "image/png"
            except OSError:
                pass
        return build_fallback_svg(info["label"], variant=0), "image/svg+xml"

    def get_cached_icon(self, cache_key: str) -> Optional[tuple[bytes, str]]:
        data = self._read_disk_cache(cache_key)
        if data:
            return data, "image/png"
        return None

    def delete_cached_icon(self, cache_key: str) -> bool:
        """Delete a saved AI mascot PNG from disk and remove any index/assignment/cache references."""
        clean_key = (cache_key or "").strip()
        if not clean_key or not _SAFE_KEY_RE.match(clean_key):
            return False

        deleted = False
        with self._lock:
            disk_path = self._disk_path(clean_key)
            if disk_path.exists():
                try:
                    disk_path.unlink()
                    deleted = True
                except OSError as exc:
                    logger.warning("Could not delete cached mascot %s: %s", clean_key, exc)

            entries = self._read_index()
            filtered_entries = [e for e in entries if e.get("cache_key") != clean_key]
            if len(filtered_entries) != len(entries):
                deleted = True
                try:
                    self._atomic_write_text(
                        self._index_path(), json.dumps(filtered_entries, indent=2)
                    )
                except Exception as exc:
                    logger.debug("Could not prune mascot index for %s: %s", clean_key, exc)

            assignments = self._read_assignments()
            pruned_assignments = {
                k: v
                for k, v in assignments.items()
                if not (v.get("kind") == "cache" and v.get("id") == clean_key)
            }
            if len(pruned_assignments) != len(assignments):
                deleted = True
                self._write_assignments(pruned_assignments)

            mem_keys_to_drop = [
                k
                for k in self._mem_cache
                if k == clean_key or self._mem_cache_keys.get(k) == clean_key
            ]
            for k in mem_keys_to_drop:
                self._mem_cache.pop(k, None)
                self._mem_cache_keys.pop(k, None)

            ref_keys_to_drop = [
                k for k, v in self._last_icon_ref.items() if v == ("cache", clean_key)
            ]
            for k in ref_keys_to_drop:
                self._last_icon_ref.pop(k, None)

        return deleted

    def delete_builtin_icon(self, mascot_id: str) -> bool:
        """Hide a built-in Studio Mascot from the library and clear any team assignments to it."""
        clean_id = (mascot_id or "").strip()
        if clean_id not in BUILTIN_MASCOT_MAP:
            return False

        with self._lock:
            hidden = self._read_hidden_builtins()
            if clean_id in hidden:
                return False
            hidden.add(clean_id)
            self._write_hidden_builtins(hidden)

            assignments = self._read_assignments()
            pruned_assignments = {
                k: v
                for k, v in assignments.items()
                if not (v.get("kind") == "builtin" and v.get("id") == clean_id)
            }
            if len(pruned_assignments) != len(assignments):
                self._write_assignments(pruned_assignments)

            ref_keys_to_drop = [
                k for k, v in self._last_icon_ref.items() if v == ("builtin", clean_id)
            ]
            for k in ref_keys_to_drop:
                self._last_icon_ref.pop(k, None)

        return True

    def list_library(self) -> dict[str, Any]:
        hidden_builtins = self._read_hidden_builtins()
        builtins = [
            {
                "id": m["id"],
                "label": m["label"],
                "url": f"/api/mascots/builtin/{m['id']}",
            }
            for m in BUILTIN_MASCOTS
            if m["id"] not in hidden_builtins
        ]

        saved: list[dict[str, str]] = []
        seen_keys: set[str] = set()
        for entry in reversed(self._read_index()):
            c_key = str(entry.get("cache_key") or "").strip()
            if not c_key or c_key in seen_keys or not _SAFE_KEY_RE.match(c_key):
                continue
            if not self._disk_path(c_key).exists():
                continue
            seen_keys.add(c_key)
            saved.append(
                {
                    "cache_key": c_key,
                    "name": str(entry.get("name") or ""),
                    "prompt": str(entry.get("prompt") or entry.get("name") or ""),
                    "label": str(entry.get("prompt") or entry.get("name") or c_key),
                    "theme": str(entry.get("theme") or DEFAULT_MASCOT_THEME),
                    "url": f"/api/mascots/cached/{c_key}",
                }
            )

        if self.icons_dir.exists():
            for png_path in sorted(
                self.icons_dir.glob("*.png"),
                key=lambda p: p.stat().st_mtime,
                reverse=True,
            ):
                c_key = png_path.stem
                if c_key in seen_keys or not _SAFE_KEY_RE.match(c_key):
                    continue
                seen_keys.add(c_key)
                human_label = re.sub(r"-[0-9a-f]{8}__.*$", "", c_key).replace("-", " ").title() or c_key
                saved.append(
                    {
                        "cache_key": c_key,
                        "name": human_label,
                        "prompt": human_label,
                        "label": human_label,
                        "theme": "",
                        "url": f"/api/mascots/cached/{c_key}",
                    }
                )

        assignments_map: dict[str, str] = {}
        for a_key, rec in self._read_assignments().items():
            if rec.get("kind") != "cache":
                continue
            c_key = str(rec.get("id") or "").strip()
            if not c_key or not _SAFE_KEY_RE.match(c_key) or not self._disk_path(c_key).exists():
                continue
            team_lower = str(rec.get("team_name") or a_key).strip().lower()
            if team_lower:
                assignments_map[team_lower] = c_key
            if a_key:
                assignments_map[a_key] = c_key

        return {"builtins": builtins, "saved": saved, "assignments": assignments_map}

    def generate_preview_sync(
        self,
        team_name: str,
        *,
        theme: Optional[str] = None,
        prompt: str = "",
    ) -> dict[str, str]:
        """Generate an unsaved AI mascot preview in memory (never writes to disk until saved)."""
        settings = self.config_manager.settings
        if settings.zero_token_mode:
            raise ZeroTokenModeError("Mascot generation is disabled in Zero-Token Mode.")
        if not self.config_manager.gemini_api_key:
            raise ValueError("Gemini API key is not configured.")

        clean_name = (team_name or "Team").strip() or "Team"
        custom_prompt = (prompt or "").strip()
        subject = custom_prompt or clean_name
        raw_theme = (theme or settings.mascot_theme or DEFAULT_MASCOT_THEME).strip()
        clean_theme = raw_theme if raw_theme in MASCOT_THEME_PROMPTS else DEFAULT_MASCOT_THEME

        variant_key = f"preview::{slugify_team_name(subject)}__{clean_theme}"
        with self._lock:
            variant = self._variants.get(variant_key, 0)
            self._variants[variant_key] = variant + 1

        png_bytes = self._generate_ai_icon_sync(subject, variant, theme=clean_theme)
        preview_id = uuid.uuid4().hex[:16]
        with self._lock:
            self._preview_cache[preview_id] = {
                "png_bytes": png_bytes,
                "team_name": clean_name,
                "prompt": custom_prompt,
                "theme": clean_theme,
            }
            while len(self._preview_cache) > 24:
                oldest_key = next(iter(self._preview_cache))
                self._preview_cache.pop(oldest_key, None)

        b64 = base64.b64encode(png_bytes).decode("ascii")
        return {
            "preview_id": preview_id,
            "team_name": clean_name,
            "theme": clean_theme,
            "data_url": f"data:image/png;base64,{b64}",
        }

    async def generate_preview(
        self,
        team_name: str,
        *,
        theme: Optional[str] = None,
        prompt: str = "",
    ) -> dict[str, str]:
        """Asynchronously generate an unsaved AI mascot preview."""
        return await asyncio.to_thread(
            self.generate_preview_sync,
            team_name,
            theme=theme,
            prompt=prompt,
        )

    def save_preview(self, preview_id: str) -> Optional[dict[str, str]]:
        """Persist a previously generated preview to disk, index.json, and team assignment."""
        clean_id = (preview_id or "").strip()
        if not clean_id:
            return None
        with self._lock:
            item = self._preview_cache.pop(clean_id, None)
        if not item:
            return None

        clean_name = str(item["team_name"])
        custom_prompt = str(item.get("prompt") or "")
        clean_theme = str(item.get("theme") or DEFAULT_MASCOT_THEME)
        png_bytes: bytes = item["png_bytes"]

        slug = slugify_team_name(clean_name)
        cache_key = f"{slug}__{clean_theme}"
        self._write_disk_cache(cache_key, png_bytes)
        self._record_index_entry(
            clean_name,
            clean_theme,
            cache_key,
            prompt=custom_prompt or clean_name,
            team_name=clean_name,
        )
        self.assign_team_mascot(clean_name, cache_key=cache_key, prompt=custom_prompt)
        with self._lock:
            self._mem_cache[cache_key] = (png_bytes, "image/png", "ai")
            self._mem_cache_keys[cache_key] = cache_key
        self._set_last_icon_ref(clean_name, clean_theme, custom_prompt, "cache", cache_key)
        return {
            "team_name": clean_name,
            "cache_key": cache_key,
            "theme": clean_theme,
            "url": f"/api/mascots/cached/{cache_key}",
        }

    def _build_icon_prompt(
        self, subject_desc: str, variant: int, theme: str = DEFAULT_MASCOT_THEME
    ) -> str:
        clean_theme = theme if theme in MASCOT_THEME_PROMPTS else DEFAULT_MASCOT_THEME
        theme_desc = MASCOT_THEME_PROMPTS[clean_theme]
        style_twists = (
            "",
            " Playful expressive pose.",
            " Dramatic close-up expression.",
            " Bold, memorable character design.",
        )
        twist = style_twists[variant % len(style_twists)]
        return (
            f"STRICT RULE — ZERO TEXT: Generate pure textless visual character artwork only. "
            f"Do NOT include any text, words, letters, numbers, names, labels, signs, banners, ribbons, nameplates, logos, watermarks, or typography anywhere in the image. "
            f"Create a close-up 1:1 square character portrait visually inspired by this concept: {subject_desc}. "
            f"Treat that description strictly as visual cues for character gender, appearance, clothing, animal, or props — NEVER write or spell any part of it in the artwork. "
            f"The subject fills 85% of the frame with a clear, unmistakable silhouette. "
            f"Art style: {theme_desc} "
            f"Clean borderless text-free composition with no circular frames and zero written characters.{twist}"
        )

    def _call_single_image_model(
        self, client: Any, model_name: str, prompt: str
    ) -> bytes:
        if self.config_manager.settings.zero_token_mode:
            raise ZeroTokenModeError("AI mascot generation is disabled in Zero-Token Mode.")
        # Path A: models.generate_content (standard non-deprecated GenAI image API)
        models_api = getattr(client, "models", None)
        if hasattr(models_api, "generate_content"):
            try:
                config_kwargs: dict[str, Any] = {"response_modalities": ["IMAGE"]}
                if hasattr(types, "ImageConfig"):
                    config_kwargs["image_config"] = types.ImageConfig(aspect_ratio="1:1")
                response = models_api.generate_content(
                    model=model_name,
                    contents=prompt,
                    config=types.GenerateContentConfig(**config_kwargs),
                )
                for cand in getattr(response, "candidates", None) or []:
                    content = getattr(cand, "content", None)
                    for part in getattr(content, "parts", None) or []:
                        inline = getattr(part, "inline_data", None)
                        raw = _extract_image_bytes(getattr(inline, "data", None)) if inline else None
                        if raw:
                            return _normalize_png(raw)
            except Exception as exc:
                if _is_auth_error(exc) or _is_billing_error(exc) or _is_model_not_found_error(exc):
                    raise
                if not hasattr(getattr(client, "interactions", None), "create"):
                    raise
                logger.debug(
                    "generate_content image generation on %s failed (%s); trying interactions fallback.",
                    model_name,
                    exc,
                )

        # Path B: Interactions API fallback (for legacy/mocked clients without models.generate_content)
        interactions_api = getattr(client, "interactions", None)
        if hasattr(interactions_api, "create"):
            interaction = interactions_api.create(
                model=model_name,
                input=prompt,
                response_modalities=["IMAGE"],
                generation_config={"image_config": {"aspect_ratio": "1:1"}},
            )
            out_img = getattr(interaction, "output_image", None)
            raw = _extract_image_bytes(getattr(out_img, "data", None)) if out_img else None
            if raw:
                return _normalize_png(raw)

        raise RuntimeError(f"Model '{model_name}' returned no image bytes.")

    def _generate_ai_icon_sync(
        self, subject_desc: str, variant: int, theme: str = DEFAULT_MASCOT_THEME
    ) -> bytes:
        if self.config_manager.settings.zero_token_mode:
            raise ZeroTokenModeError("AI mascot generation is disabled in Zero-Token Mode.")
        api_key = self.config_manager.gemini_api_key
        if not api_key:
            raise ValueError("Gemini API key is not configured.")

        model_name = self.config_manager.settings.image_model
        prompt = self._build_icon_prompt(subject_desc, variant, theme=theme)
        client = genai.Client(api_key=api_key)

        try:
            return self._call_single_image_model(client, model_name, prompt)
        except Exception as exc:
            if isinstance(exc, ZeroTokenModeError) or not _is_model_not_found_error(exc):
                raise
            for fallback_model in FALLBACK_IMAGE_MODELS:
                if self.config_manager.settings.zero_token_mode:
                    raise ZeroTokenModeError("AI mascot generation is disabled in Zero-Token Mode.")
                if fallback_model == model_name:
                    continue
                try:
                    return self._call_single_image_model(client, fallback_model, prompt)
                except Exception as fb_exc:
                    if isinstance(fb_exc, ZeroTokenModeError) or _is_auth_error(fb_exc) or _is_billing_error(fb_exc):
                        raise
                    continue
            raise

    def _select_builtin_mascot(
        self,
        clean_name: str,
        subject: str,
        clean_theme: str,
        custom_prompt: str,
        variant: int,
        force_regenerate: bool,
    ) -> Optional[tuple[bytes, str, str]]:
        """Pick a deterministic built-in Studio Mascot, honoring hidden items and reroll variants."""
        hidden_builtins = self._read_hidden_builtins()
        active_builtins = [m for m in BUILTIN_MASCOTS if m["id"] not in hidden_builtins]
        if not active_builtins:
            return None
        seed = int(hashlib.md5(subject.lower().encode("utf-8")).hexdigest()[:8], 16)
        for offset in range(len(active_builtins)):
            cand_id = active_builtins[(seed + variant + offset) % len(active_builtins)]["id"]
            res = self.get_builtin_icon(cand_id)
            if res:
                if force_regenerate:
                    self.assign_team_mascot(clean_name, builtin_id=cand_id)
                self._set_last_icon_ref(clean_name, clean_theme, custom_prompt, "builtin", cand_id)
                return res[0], res[1], "builtin"
        return None

    def _set_last_icon_ref(
        self, team_name: str, theme: str, prompt: str, kind: str, icon_id: str
    ) -> None:
        key = ((team_name or "Team").strip().lower() or "team", theme, (prompt or "").strip())
        with self._lock:
            self._last_icon_ref[key] = (kind, icon_id)

    def get_last_icon_ref(
        self, team_name: str, theme: str = "", prompt: str = ""
    ) -> tuple[str, str]:
        """Return the resolved (kind, id) identity for the latest icon lookup."""
        clean_theme = (
            theme.strip() or self.config_manager.settings.mascot_theme or DEFAULT_MASCOT_THEME
        )
        if clean_theme not in MASCOT_THEME_PROMPTS:
            clean_theme = DEFAULT_MASCOT_THEME
        key = ((team_name or "Team").strip().lower() or "team", clean_theme, (prompt or "").strip())
        with self._lock:
            return self._last_icon_ref.get(key, ("", ""))

    def _get_or_generate_sync(
        self,
        team_name: str,
        force_regenerate: bool = False,
        theme: Optional[str] = None,
        prompt: Optional[str] = None,
        allow_ai_generate: bool = True,
    ) -> tuple[bytes, str, str]:
        clean_name = (team_name or "Team").strip() or "Team"
        custom_prompt = (prompt or "").strip()
        subject = custom_prompt or clean_name
        raw_theme = (theme or self.config_manager.settings.mascot_theme or DEFAULT_MASCOT_THEME).strip()
        clean_theme = raw_theme if raw_theme in MASCOT_THEME_PROMPTS else DEFAULT_MASCOT_THEME

        # Check pinned team-to-mascot assignment when no fresh custom prompt or reroll is requested
        if not force_regenerate and not custom_prompt:
            assigned = self._read_assignments().get(_assignment_key(clean_name))
            if assigned:
                if assigned.get("kind") == "builtin":
                    res = self.get_builtin_icon(assigned.get("id", ""))
                    if res:
                        self._set_last_icon_ref(clean_name, clean_theme, custom_prompt, "builtin", assigned.get("id", ""))
                        return res[0], res[1], "builtin"
                elif assigned.get("kind") == "cache":
                    disk_data = self._read_disk_cache(assigned.get("id", ""))
                    if disk_data:
                        self._set_last_icon_ref(clean_name, clean_theme, custom_prompt, "cache", assigned.get("id", ""))
                        return disk_data, "image/png", "ai"

        slug = slugify_team_name(subject)
        cache_key = f"{slug}__{clean_theme}"

        # Serialize concurrent requests for the exact same subject+theme so Nano Banana is never double-called
        with self._get_key_lock(cache_key):
            with self._lock:
                if force_regenerate:
                    self._variants[cache_key] = self._variants.get(cache_key, 0) + 1
                    self._mem_cache.pop(cache_key, None)
                    self._mem_cache_keys.pop(cache_key, None)
                elif cache_key in self._mem_cache:
                    entry = self._mem_cache[cache_key]
                    if not (self.config_manager.settings.zero_token_mode and entry[2] == "fallback"):
                        ref_kind = "fallback" if entry[2] == "fallback" else "cache"
                        resolved_mem_key = self._mem_cache_keys.get(cache_key, cache_key)
                        self._last_icon_ref[(clean_name.lower(), clean_theme, custom_prompt)] = (
                            ref_kind,
                            resolved_mem_key if ref_kind == "cache" else "",
                        )
                        return entry
                variant = self._variants.get(cache_key, 0)

            if not force_regenerate:
                resolved_key = cache_key
                cached_disk = self._read_disk_cache(cache_key)
                if not cached_disk and not custom_prompt:
                    fuzzy = self._find_fuzzy_disk_cache_entry(subject, clean_theme)
                    if fuzzy:
                        resolved_key, cached_disk = fuzzy
                if not cached_disk and not custom_prompt:
                    other_theme = self._find_any_theme_disk_cache_entry(slug)
                    if other_theme:
                        resolved_key, cached_disk = other_theme
                if cached_disk:
                    if custom_prompt and self._disk_path(resolved_key).exists():
                        self.assign_team_mascot(
                            clean_name, cache_key=resolved_key, prompt=custom_prompt
                        )
                    entry = (cached_disk, "image/png", "ai")
                    with self._lock:
                        self._mem_cache[cache_key] = entry
                        self._mem_cache_keys[cache_key] = resolved_key
                    self._set_last_icon_ref(clean_name, clean_theme, custom_prompt, "cache", resolved_key)
                    return entry

            settings = self.config_manager.settings
            if settings.zero_token_mode or not allow_ai_generate:
                builtin_res = self._select_builtin_mascot(
                    clean_name, subject, clean_theme, custom_prompt, variant, force_regenerate
                )
                if builtin_res:
                    return builtin_res
            elif settings.enable_team_icons and self.config_manager.gemini_api_key:
                try:
                    png_bytes = self._generate_ai_icon_sync(subject, variant, theme=clean_theme)
                    self._write_disk_cache(cache_key, png_bytes)
                    self._record_index_entry(
                        subject,
                        clean_theme,
                        cache_key,
                        prompt=custom_prompt,
                        team_name=clean_name,
                    )
                    if custom_prompt or force_regenerate:
                        self.assign_team_mascot(
                            clean_name,
                            cache_key=cache_key,
                            prompt=custom_prompt,
                        )
                    entry = (png_bytes, "image/png", "ai")
                    with self._lock:
                        self._mem_cache[cache_key] = entry
                        self._mem_cache_keys[cache_key] = cache_key
                    self._set_last_icon_ref(clean_name, clean_theme, custom_prompt, "cache", cache_key)
                    return entry
                except ZeroTokenModeError:
                    builtin_res = self._select_builtin_mascot(
                        clean_name, subject, clean_theme, custom_prompt, variant, force_regenerate
                    )
                    if builtin_res:
                        return builtin_res
                except Exception as exc:
                    logger.info(
                        "AI mascot generation fell back to SVG crest for '%s': %s",
                        subject,
                        exc,
                    )

            svg_bytes = build_fallback_svg(subject, variant=variant)
            entry = (svg_bytes, "image/svg+xml", "fallback")
            # Avoid caching transient SVG fallbacks when live AI icon generation is enabled
            if not (settings.enable_team_icons and self.config_manager.gemini_api_key and not settings.zero_token_mode):
                with self._lock:
                    self._mem_cache[cache_key] = entry
                    self._mem_cache_keys.pop(cache_key, None)
            self._set_last_icon_ref(clean_name, clean_theme, custom_prompt, "fallback", "")
            return entry

    async def get_or_generate_icon(
        self,
        team_name: str,
        force_regenerate: bool = False,
        theme: Optional[str] = None,
        prompt: Optional[str] = None,
        allow_ai_generate: bool = True,
    ) -> tuple[bytes, str, str]:
        """Return (image_bytes, media_type, source) asynchronously."""
        return await asyncio.to_thread(
            self._get_or_generate_sync,
            team_name,
            force_regenerate,
            theme,
            prompt,
            allow_ai_generate,
        )
