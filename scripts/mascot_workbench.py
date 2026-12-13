#!/usr/bin/env python3
"""Standalone local web workbench for copying fun-name prompts and pasting Gemini Web mascots."""

from __future__ import annotations

import argparse
import base64
import json
import platform
import subprocess
import sys
import tempfile
import threading
import time
import webbrowser
from pathlib import Path
from typing import Any, Optional

import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.responses import HTMLResponse, Response
from pydantic import BaseModel, Field

REPO_ROOT = Path(__file__).resolve().parent.parent
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from scripts.fun_mascot_tool import (
    WEB_THEME_OPTIONS,
    _normalize_web_image,
    audit_fun_mascots,
    build_web_prompt,
    get_web_style_clause,
)
from src.ai.icon_service import TeamIconService, slugify_team_name
from src.config import ConfigManager, DEFAULT_MASCOT_THEME


class SaveMascotRequest(BaseModel):
    team_name: str
    image_data_url: str
    trim_margin: float = Field(default=0.04, ge=0.0, le=0.20)
    theme: Optional[str] = None


class PrimeGeminiRequest(BaseModel):
    prompt: str
    auto_paste: bool = False
    paste_delay_sec: float = Field(default=3.2, ge=0.5, le=10.0)


class RegenFlagRequest(BaseModel):
    team_name: str
    needs_regen: Optional[bool] = None


def _regen_queue_path(icons_dir: Path) -> Path:
    return icons_dir / "regen_queue.json"


def _read_regen_queue(icons_dir: Path) -> list[str]:
    path = _regen_queue_path(icons_dir)
    try:
        if path.exists():
            data = json.loads(path.read_text(encoding="utf-8"))
            if isinstance(data, list):
                seen: set[str] = set()
                ordered: list[str] = []
                for entry in data:
                    clean = str(entry or "").strip()
                    if clean and clean not in seen:
                        seen.add(clean)
                        ordered.append(clean)
                return ordered
    except Exception:
        pass
    return []


def _write_regen_queue(icons_dir: Path, names: list[str]) -> None:
    icons_dir.mkdir(parents=True, exist_ok=True)
    target = _regen_queue_path(icons_dir)
    tmp_name: Optional[str] = None
    try:
        with tempfile.NamedTemporaryFile(
            mode="w",
            encoding="utf-8",
            dir=str(icons_dir),
            prefix=".regen_queue_",
            suffix=".tmp",
            delete=False,
        ) as f:
            tmp_name = f.name
            json.dump(names, f, indent=2)
        Path(tmp_name).replace(target)
    except Exception:
        if tmp_name:
            try:
                Path(tmp_name).unlink(missing_ok=True)
            except OSError:
                pass
        raise


def _copy_to_macos_clipboard(text: str) -> bool:
    if platform.system() != "Darwin":
        return False
    try:
        subprocess.run(["pbcopy"], input=text.encode("utf-8"), check=True)
        return True
    except Exception:
        return False


def _trigger_macos_paste(delay_sec: float) -> tuple[bool, str]:
    if platform.system() != "Darwin":
        return False, "Auto-paste is only supported on macOS."
    time.sleep(delay_sec)
    script = 'tell application "System Events" to keystroke "v" using command down'
    try:
        res = subprocess.run(
            ["osascript", "-e", script],
            capture_output=True,
            text=True,
            timeout=5,
        )
        if res.returncode == 0:
            return True, "Pasted into Gemini"
        err = (res.stderr or res.stdout or "").strip()
        return False, err or "macOS Accessibility permission required for auto-paste."
    except Exception as exc:
        return False, str(exc)


def _decode_data_url(data_url: str) -> bytes:
    raw = (data_url or "").strip()
    if not raw:
        raise ValueError("Image data is empty.")
    payload = raw.split(",", 1)[1] if "," in raw else raw
    try:
        return base64.b64decode(payload)
    except Exception as exc:
        raise ValueError(f"Invalid base64 image payload: {exc}") from exc


def create_workbench_app(
    *,
    theme_override: Optional[str] = None,
    icons_dir: Optional[Path] = None,
    config_manager: Optional[ConfigManager] = None,
) -> FastAPI:
    app = FastAPI(title="Trivia Royale — Fun Mascot Workbench")
    save_revisions: dict[str, int] = {}
    regen_lock = threading.Lock()

    def _cfg() -> ConfigManager:
        return config_manager or ConfigManager()

    def _icon_service() -> TeamIconService:
        return TeamIconService(_cfg(), icons_dir=icons_dir)

    def _active_theme(req_theme: Optional[str] = None) -> str:
        cfg = _cfg()
        return (
            (req_theme or "").strip()
            or (theme_override or "").strip()
            or cfg.settings.mascot_theme
            or DEFAULT_MASCOT_THEME
        )

    def _version_token(cache_key: str, base_version: str = "") -> str:
        rev = save_revisions.get(cache_key, 0)
        parts = [p for p in (base_version, str(rev) if rev else "") if p]
        return "-".join(parts)

    @app.get("/", response_class=HTMLResponse)
    async def index() -> HTMLResponse:
        return HTMLResponse(WORKBENCH_HTML)

    @app.get("/api/status")
    async def get_status(theme: Optional[str] = None) -> dict[str, Any]:
        active_theme = _active_theme(theme)
        report = audit_fun_mascots(
            theme=active_theme,
            icons_dir=icons_dir,
            config_manager=config_manager,
        )
        matched_by_name = {item["name"]: item for item in report["matched"]}

        # Preserve canonical FUN_TEAM_MASCOT_GROUPS order
        from scripts.fun_mascot_tool import load_fun_team_groups

        groups = load_fun_team_groups()
        with regen_lock:
            regen_set = set(_read_regen_queue(_icon_service().icons_dir))

        items: list[dict[str, Any]] = []
        for group_id, names in groups.items():
            for name in names:
                hit = matched_by_name.get(name)
                needs_regen = name in regen_set
                if hit:
                    c_key = hit["cache_key"]
                    ver = _version_token(c_key, str(hit.get("version") or ""))
                    existing_url = f"/api/existing/{c_key}?v={ver}" if ver else f"/api/existing/{c_key}"
                    items.append(
                        {
                            "name": name,
                            "group": group_id,
                            "covered": True,
                            "needs_regen": needs_regen,
                            "match_type": hit["match_type"],
                            "theme": hit.get("theme") or "",
                            "cache_key": c_key,
                            "version": ver,
                            "size_bytes": int(hit.get("size_bytes") or 0),
                            "existing_url": existing_url,
                            "default_prompt": build_web_prompt(name, theme=active_theme),
                        }
                    )
                else:
                    items.append(
                        {
                            "name": name,
                            "group": group_id,
                            "covered": False,
                            "needs_regen": needs_regen,
                            "match_type": "missing",
                            "theme": "",
                            "cache_key": "",
                            "version": "",
                            "size_bytes": 0,
                            "existing_url": "",
                            "default_prompt": build_web_prompt(name, theme=active_theme),
                        }
                    )

        return {
            "active_theme": report["active_theme"],
            "icons_dir": report["icons_dir"],
            "total_fun_names": report["total_fun_names"],
            "matched_count": report["matched_count"],
            "missing_count": report["missing_count"],
            "regen_count": sum(1 for it in items if it["needs_regen"]),
            "style_clause": get_web_style_clause(active_theme),
            "themes": WEB_THEME_OPTIONS,
            "items": items,
        }

    @app.get("/api/existing/{cache_key}")
    async def get_existing_icon(cache_key: str) -> Response:
        svc = _icon_service()
        res = svc.get_cached_icon(cache_key)
        if not res:
            raise HTTPException(status_code=404, detail="Saved mascot not found.")
        return Response(
            content=res[0],
            media_type=res[1],
            headers={
                "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
                "Pragma": "no-cache",
            },
        )

    @app.post("/api/save")
    async def save_mascot(req: SaveMascotRequest) -> dict[str, Any]:
        clean_name = (req.team_name or "").strip()
        if not clean_name:
            raise HTTPException(status_code=400, detail="team_name is required.")
        try:
            raw_bytes = _decode_data_url(req.image_data_url)
            png_bytes = _normalize_web_image(raw_bytes, trim_margin=req.trim_margin, size=512)
        except Exception as exc:
            raise HTTPException(status_code=400, detail=f"Could not process image: {exc}") from exc

        active_theme = _active_theme(req.theme)
        svc = _icon_service()
        slug = slugify_team_name(clean_name)
        cache_key = f"{slug}__{active_theme}"

        disk_path = svc._disk_path(cache_key)
        existed_before = disk_path.exists()

        svc._write_disk_cache(cache_key, png_bytes)
        if not disk_path.exists() or disk_path.stat().st_size == 0:
            raise HTTPException(status_code=500, detail="Failed to persist mascot PNG to disk cache.")

        svc._record_index_entry(
            clean_name,
            active_theme,
            cache_key,
            prompt=clean_name,
            team_name=clean_name,
        )
        assigned = svc.assign_team_mascot(clean_name, cache_key=cache_key)
        if assigned is None:
            raise HTTPException(status_code=500, detail="Failed to assign saved mascot to team name.")

        save_revisions[cache_key] = save_revisions.get(cache_key, 0) + 1
        st = disk_path.stat()
        ver = _version_token(cache_key, f"{st.st_mtime_ns}-{st.st_size}")

        # Regenerating & saving a mascot automatically clears its needs_regen flag
        cleared_regen = False
        with regen_lock:
            queue = _read_regen_queue(svc.icons_dir)
            if clean_name in queue:
                queue = [n for n in queue if n != clean_name]
                _write_regen_queue(svc.icons_dir, queue)
                cleared_regen = True
            regen_count = len(queue)

        return {
            "saved": True,
            "overwrote": existed_before,
            "cleared_regen_flag": cleared_regen,
            "regen_count": regen_count,
            "team_name": clean_name,
            "cache_key": cache_key,
            "theme": active_theme,
            "match_type": "assigned",
            "version": ver,
            "size_bytes": len(png_bytes),
            "url": f"/api/existing/{cache_key}?v={ver}",
        }

    @app.post("/api/regen-flag")
    async def set_regen_flag(req: RegenFlagRequest) -> dict[str, Any]:
        clean_name = (req.team_name or "").strip()
        if not clean_name:
            raise HTTPException(status_code=400, detail="team_name is required.")
        svc = _icon_service()
        with regen_lock:
            queue = _read_regen_queue(svc.icons_dir)
            currently_marked = clean_name in queue
            next_state = (not currently_marked) if req.needs_regen is None else bool(req.needs_regen)
            if next_state and not currently_marked:
                queue.append(clean_name)
                _write_regen_queue(svc.icons_dir, queue)
            elif not next_state and currently_marked:
                queue = [n for n in queue if n != clean_name]
                _write_regen_queue(svc.icons_dir, queue)
            regen_count = len(queue)
        return {
            "team_name": clean_name,
            "needs_regen": next_state,
            "regen_count": regen_count,
            "regen_names": queue,
        }

    @app.post("/api/prime-gemini")
    async def prime_gemini(req: PrimeGeminiRequest) -> dict[str, Any]:
        prompt_text = (req.prompt or "").strip()
        if not prompt_text:
            raise HTTPException(status_code=400, detail="Prompt is empty.")
        copied = _copy_to_macos_clipboard(prompt_text)
        pasted = False
        note = "Prompt copied to clipboard — press Cmd+V in Gemini."
        if req.auto_paste:
            pasted, paste_msg = _trigger_macos_paste(req.paste_delay_sec)
            note = (
                "Prompt pasted into Gemini — press Enter to generate."
                if pasted
                else f"Prompt copied (auto-paste skipped: {paste_msg})"
            )
        return {"copied": copied, "pasted": pasted, "note": note}

    return app


WORKBENCH_HTML = r"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Trivia Royale — Fun Mascot Workbench</title>
  <style>
    :root {
      --bg: #070b1e;
      --card: #101836;
      --card-2: #16214a;
      --border: rgba(255, 255, 255, 0.12);
      --gold: #fbbf24;
      --blue: #38bdf8;
      --green: #22c55e;
      --text: #f8fafc;
      --muted: #94a3b8;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: radial-gradient(circle at top, #13204d 0%, var(--bg) 60%);
      color: var(--text);
      padding: 18px 20px 32px;
    }
    .wrap {
      max-width: 980px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 14px 18px;
    }
    .topbar h1 {
      margin: 0;
      font-size: 1.25rem;
      color: var(--gold);
      letter-spacing: 0.01em;
    }
    .meta-pills {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .pill {
      font-size: 0.82rem;
      font-weight: 700;
      padding: 5px 12px;
      border-radius: 999px;
      background: rgba(251, 191, 36, 0.14);
      border: 1px solid rgba(251, 191, 36, 0.35);
      color: var(--gold);
    }
    .pill-blue {
      background: rgba(56, 189, 248, 0.14);
      border-color: rgba(56, 189, 248, 0.35);
      color: var(--blue);
    }
    .theme-picker {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 3px 10px 3px 12px;
      border-radius: 999px;
      background: rgba(56, 189, 248, 0.14);
      border: 1px solid rgba(56, 189, 248, 0.35);
      color: var(--blue);
      font-size: 0.82rem;
      font-weight: 700;
    }
    .theme-picker select {
      flex: 0 0 auto;
      min-width: 0;
      padding: 2px 6px;
      font-size: 0.82rem;
      font-weight: 700;
      color: var(--text);
      background: rgba(6, 10, 28, 0.7);
      border: 1px solid rgba(56, 189, 248, 0.35);
      border-radius: 999px;
      cursor: pointer;
    }
    .progress-track {
      width: 100%;
      height: 8px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.08);
      overflow: hidden;
      margin-top: 8px;
    }
    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, var(--blue), var(--gold));
      width: 0%;
      transition: width 0.25s ease;
    }
    .card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 16px 18px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .row {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .team-heading {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .team-name {
      font-size: 1.65rem;
      font-weight: 900;
      color: var(--gold);
    }
    .status-badge {
      font-size: 0.8rem;
      font-weight: 800;
      padding: 4px 10px;
      border-radius: 8px;
      background: rgba(56, 189, 248, 0.15);
      color: var(--blue);
    }
    .status-badge.covered {
      background: rgba(34, 197, 94, 0.16);
      color: #4ade80;
    }
    .status-badge.warn {
      background: rgba(251, 191, 36, 0.16);
      color: var(--gold);
    }
    .filter-group {
      display: inline-flex;
      align-items: center;
      background: rgba(6, 10, 28, 0.85);
      border: 1px solid rgba(255, 255, 255, 0.16);
      border-radius: 10px;
      padding: 3px;
      gap: 4px;
    }
    .filter-btn {
      border: 1px solid transparent;
      background: transparent;
      color: #cbd5e1;
      border-radius: 8px;
      padding: 6px 11px;
      font-size: 0.84rem;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
      transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    }
    .filter-btn:hover {
      color: var(--text);
      background: rgba(255, 255, 255, 0.06);
    }
    .filter-btn.active {
      background: rgba(251, 191, 36, 0.2);
      border-color: rgba(251, 191, 36, 0.55);
      color: var(--gold);
    }
    .search-input {
      flex: 1;
      min-width: 180px;
      max-width: 280px;
    }
    .position-counter {
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
      font-weight: 700;
    }
    .mascot-meta {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      padding: 9px 12px;
      border-radius: 10px;
      background: rgba(6, 10, 28, 0.6);
      border: 1px solid var(--border);
      font-size: 0.82rem;
    }
    .meta-chip {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      color: #cbd5e1;
      padding: 2px 8px;
      border-radius: 7px;
      background: rgba(255, 255, 255, 0.05);
    }
    .meta-chip strong {
      color: var(--muted);
      font-weight: 600;
    }
    .meta-chip code {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.78rem;
      color: var(--blue);
      word-break: break-all;
    }
    .theme-mismatch-note {
      font-size: 0.83rem;
      color: var(--gold);
      background: rgba(251, 191, 36, 0.1);
      border: 1px solid rgba(251, 191, 36, 0.3);
      border-radius: 10px;
      padding: 7px 11px;
    }
    .empty-banner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      padding: 10px 14px;
      border-radius: 10px;
      background: rgba(56, 189, 248, 0.1);
      border: 1px solid rgba(56, 189, 248, 0.3);
      font-size: 0.88rem;
    }
    .preview-caption {
      width: 100%;
      text-align: center;
      font-size: 0.83rem;
      font-weight: 700;
      color: #cbd5e1;
      padding-bottom: 4px;
      border-bottom: 1px solid var(--border);
    }
    .preview-caption.staged {
      color: var(--gold);
    }
    .preview-caption.saved {
      color: #4ade80;
    }
    .hidden { display: none !important; }
    select, input[type="text"], textarea {
      background: rgba(6, 10, 28, 0.85);
      color: var(--text);
      border: 1px solid rgba(255, 255, 255, 0.18);
      border-radius: 10px;
      padding: 9px 12px;
      font-size: 0.94rem;
      font-family: inherit;
    }
    select:focus, input[type="text"]:focus, textarea:focus {
      outline: none;
      border-color: var(--gold);
    }
    select { flex: 1; min-width: 240px; }
    input[type="text"] { flex: 1; min-width: 220px; }
    textarea {
      width: 100%;
      min-height: 92px;
      resize: vertical;
      line-height: 1.4;
      font-size: 0.88rem;
      color: #e2e8f0;
    }
    .btn {
      border: 1px solid rgba(255, 255, 255, 0.18);
      background: var(--card-2);
      color: var(--text);
      border-radius: 10px;
      padding: 9px 14px;
      font-size: 0.92rem;
      font-weight: 700;
      cursor: pointer;
      transition: transform 0.1s ease, background 0.15s ease, border-color 0.15s ease;
      white-space: nowrap;
    }
    .btn:hover:not(:disabled) {
      border-color: var(--gold);
      transform: translateY(-1px);
    }
    .btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }
    .btn-primary {
      background: linear-gradient(135deg, #2563eb, #1d4ed8);
      border-color: rgba(147, 197, 253, 0.45);
    }
    .btn-gold {
      background: linear-gradient(135deg, #fbbf24, #d97706);
      color: #090e26;
      border-color: #fde68a;
    }
    .btn-active {
      border-color: var(--gold);
      background: rgba(251, 191, 36, 0.2);
      color: var(--gold);
    }
    .grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 14px;
    }
    @media (max-width: 760px) {
      .grid-2 { grid-template-columns: 1fr; }
    }
    .drop-zone {
      border: 2px dashed rgba(56, 189, 248, 0.45);
      border-radius: 14px;
      background: rgba(6, 10, 28, 0.6);
      padding: 20px;
      text-align: center;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 220px;
      transition: border-color 0.15s ease, background 0.15s ease;
    }
    .drop-zone.dragover {
      border-color: var(--gold);
      background: rgba(251, 191, 36, 0.1);
    }
    .drop-zone strong { font-size: 1.05rem; color: var(--blue); }
    .muted { color: var(--muted); font-size: 0.85rem; }
    .preview-box {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 20px;
      flex-wrap: wrap;
      min-height: 220px;
      background: rgba(6, 10, 28, 0.6);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 16px;
    }
    .preview-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
    }
    .preview-circle {
      width: 148px;
      height: 148px;
      border-radius: 50%;
      border: 3px solid var(--gold);
      background: #060a1c;
      object-fit: cover;
      box-shadow: 0 0 24px rgba(251, 191, 36, 0.25);
    }
    .preview-square {
      width: 148px;
      height: 148px;
      border-radius: 16px;
      border: 2px solid rgba(255, 255, 255, 0.2);
      background: #060a1c;
      object-fit: cover;
    }
    label.check-label {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      font-size: 0.88rem;
      color: #cbd5e1;
      cursor: pointer;
      user-select: none;
    }
    .toast {
      position: fixed;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: #0f172a;
      border: 1px solid var(--gold);
      color: var(--text);
      padding: 10px 18px;
      border-radius: 999px;
      font-weight: 700;
      font-size: 0.9rem;
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.6);
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.2s ease;
      z-index: 200;
    }
    .toast.show { opacity: 1; }
    .pill-regen {
      background: rgba(244, 63, 94, 0.16);
      border-color: rgba(251, 113, 133, 0.5);
      color: #fda4af;
      cursor: pointer;
    }
    .pill-regen:hover {
      background: rgba(244, 63, 94, 0.26);
      border-color: #fb7185;
    }
    .sort-select {
      flex: 0 0 auto;
      min-width: 185px;
      padding: 7px 10px;
      font-size: 0.85rem;
      font-weight: 700;
    }
    .btn-regen {
      border-color: rgba(251, 113, 133, 0.45);
      color: #fecdd3;
      background: rgba(244, 63, 94, 0.12);
    }
    .btn-regen:hover:not(:disabled) {
      border-color: #fb7185;
      background: rgba(244, 63, 94, 0.22);
    }
    .btn-regen.marked {
      background: linear-gradient(135deg, #e11d48, #be123c);
      border-color: #fda4af;
      color: #fff;
      box-shadow: 0 0 18px rgba(244, 63, 94, 0.35);
    }
    .preview-circle, .preview-square {
      cursor: zoom-in;
      transition: transform 0.14s ease, box-shadow 0.14s ease;
    }
    .preview-circle:hover, .preview-square:hover {
      transform: scale(1.03);
    }
    /* Full-Size Review Lightbox — matches Trivia Royale's #modal-mascot-zoom exact sizing */
    .modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: 120;
      background: rgba(4, 7, 18, 0.88);
      backdrop-filter: blur(10px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
    .mascot-zoom-card {
      background: radial-gradient(circle at 50% 35%, rgba(28, 42, 94, 0.95), #090e26 78%);
      border: 3px solid var(--gold);
      border-radius: 32px;
      padding: clamp(22px, 3vh, 36px) clamp(26px, 4vw, 48px);
      text-align: center;
      box-shadow:
        0 28px 90px rgba(0, 0, 0, 0.8),
        0 0 56px rgba(251, 191, 36, 0.35);
      max-width: 94vw;
      max-height: 94vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      overflow-y: auto;
    }
    .mascot-zoom-stage {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: clamp(10px, 2vw, 22px);
      margin-bottom: 18px;
    }
    .mascot-zoom-img, .mascot-zoom-placeholder {
      width: min(620px, 68vh, 80vw);
      height: min(620px, 68vh, 80vw);
      border-radius: 30px;
      border: 4px solid var(--gold);
      background: rgba(6, 10, 28, 0.96);
      box-shadow: 0 0 48px rgba(251, 191, 36, 0.5);
    }
    .mascot-zoom-img {
      object-fit: contain;
      display: block;
    }
    .mascot-zoom-placeholder {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 10px;
      color: var(--muted);
      font-size: 1.05rem;
      font-weight: 700;
    }
    .mascot-zoom-nav-btn {
      width: 52px;
      height: 52px;
      border-radius: 50%;
      border: 2px solid rgba(251, 191, 36, 0.55);
      background: rgba(15, 23, 42, 0.85);
      color: var(--gold);
      font-size: 1.35rem;
      font-weight: 900;
      cursor: pointer;
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.14s, background 0.14s, border-color 0.14s;
    }
    .mascot-zoom-nav-btn:hover:not(:disabled) {
      transform: scale(1.1);
      background: rgba(251, 191, 36, 0.18);
      border-color: var(--gold);
    }
    .mascot-zoom-nav-btn:disabled {
      opacity: 0.35;
      cursor: not-allowed;
    }
    .mascot-zoom-name {
      font-size: clamp(1.65rem, 3vw, 2.5rem);
      font-weight: 900;
      color: var(--gold);
      line-height: 1.15;
      max-width: min(660px, 84vw);
      margin-bottom: 8px;
      text-shadow: 0 4px 18px rgba(0, 0, 0, 0.65);
    }
    .mascot-zoom-sub {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      flex-wrap: wrap;
      margin-bottom: 14px;
      font-size: 0.9rem;
      color: #cbd5e1;
    }
    .mascot-zoom-regen-pill {
      padding: 3px 10px;
      border-radius: 999px;
      background: rgba(244, 63, 94, 0.24);
      border: 1px solid #fb7185;
      color: #fecdd3;
      font-weight: 800;
      font-size: 0.82rem;
    }
    .mascot-zoom-actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 12px;
      margin-bottom: 10px;
    }
    .mascot-zoom-hint {
      font-size: 0.82rem;
      color: var(--muted);
    }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="topbar">
      <div>
        <h1>🎨 Fun Mascot Workbench</h1>
        <div class="muted">Zero-API-cost Gemini Web helper — paste with <strong>Cmd+V</strong>, preview circular crop, save straight to Trivia Royale</div>
      </div>
      <div class="meta-pills">
        <span id="pill-progress" class="pill">Loading...</span>
        <button type="button" id="pill-regen" class="pill pill-regen hidden" title="Filter to mascots marked for regeneration">⚑ 0 to regenerate</button>
        <label class="theme-picker" title="Select mascot art style and saved theme tag">
          <span>Theme:</span>
          <select id="theme-select" aria-label="Mascot theme"></select>
        </label>
      </div>
      <div class="progress-track"><div id="progress-fill" class="progress-fill"></div></div>
    </div>

    <div class="card">
      <div class="row" style="justify-content: space-between;">
        <div class="filter-group" role="group" aria-label="Filter fun names">
          <button type="button" id="filter-all" class="filter-btn" data-filter="all" aria-pressed="false">All</button>
          <button type="button" id="filter-missing" class="filter-btn" data-filter="missing" aria-pressed="false">Missing</button>
          <button type="button" id="filter-saved" class="filter-btn" data-filter="saved" aria-pressed="false">Saved</button>
          <button type="button" id="filter-regen" class="filter-btn" data-filter="regen" aria-pressed="false">⚑ Needs Regen (0)</button>
        </div>
        <div class="row">
          <select id="fun-sort" class="sort-select" aria-label="Sort fun names" title="Sort list order">
            <option value="default">Sort: Default order</option>
            <option value="regen_first">Sort: ⚑ Needs Regen first</option>
            <option value="alpha">Sort: Name (A–Z)</option>
          </select>
          <input type="text" id="fun-search" class="search-input" placeholder="Search fun name, theme, or cache key..." autocomplete="off" aria-label="Search fun names" />
        </div>
      </div>

      <div class="row">
        <select id="fun-select" aria-label="Fun team name"></select>
        <span id="nav-counter" class="muted position-counter">—</span>
        <button type="button" id="btn-prev" class="btn">◀ Prev</button>
        <button type="button" id="btn-next" class="btn">Next ▶</button>
        <button type="button" id="btn-open-zoom" class="btn btn-gold" title="Review mascot at Trivia Royale full zoom-in size with next/prev and regeneration flagging">🔍 Full-Size Review</button>
      </div>

      <div class="team-heading">
        <div id="cur-team-name" class="team-name">—</div>
        <div class="row">
          <button type="button" id="btn-toggle-regen" class="btn btn-regen" disabled>⚑ Mark for Regen</button>
          <span id="cur-status-badge" class="status-badge">Missing</span>
        </div>
      </div>

      <div id="mascot-meta" class="mascot-meta">
        <span class="meta-chip"><strong>Fun Name:</strong> <span id="meta-fun-name">—</span></span>
        <span class="meta-chip"><strong>Group:</strong> <span id="meta-group">—</span></span>
        <span class="meta-chip"><strong>Match:</strong> <code id="meta-match-type">missing</code></span>
        <span class="meta-chip"><strong>Saved Theme:</strong> <span id="meta-saved-theme">—</span></span>
        <span class="meta-chip"><strong>Cache Key:</strong> <code id="meta-cache-key">—</code></span>
      </div>

      <div id="theme-mismatch-note" class="theme-mismatch-note hidden"></div>

      <div id="empty-filter-banner" class="empty-banner hidden">
        <span id="empty-filter-text">No fun names in this view.</span>
        <button type="button" id="btn-empty-action" class="btn btn-primary">Browse All Saved Mascots</button>
      </div>

      <div class="row">
        <input type="text" id="visual-hint" placeholder="Optional visual cue (e.g. 'wizard holding espresso cup', 'cheeky fox detective')..." autocomplete="off" />
        <button type="button" id="btn-copy-prompt" class="btn btn-primary">📋 Copy Prompt</button>
        <button type="button" id="btn-prime-gemini" class="btn btn-gold" title="Copy prompt, open/reuse Gemini tab, and optionally auto-paste">🚀 Prime Gemini</button>
      </div>
      <textarea id="prompt-box" spellcheck="false"></textarea>
      <div class="row" style="justify-content: space-between;">
        <div class="row">
          <label class="check-label">
            <input type="checkbox" id="chk-auto-copy" checked />
            Auto-copy next prompt after Save &amp; Next
          </label>
          <label class="check-label" title="After opening Gemini, sends Cmd+V automatically (requires macOS Accessibility permission for Terminal/Python)">
            <input type="checkbox" id="chk-auto-paste" checked />
            Auto-paste into Gemini (macOS)
          </label>
        </div>
        <span class="muted">Tip: Right-click image in Gemini Web → <strong>Copy Image</strong> → click here &amp; press <strong>Cmd+V</strong></span>
      </div>
    </div>

    <div class="card">
      <div class="grid-2">
        <div id="drop-zone" class="drop-zone" tabindex="0">
          <strong id="drop-zone-title">📋 Press Cmd+V to Paste Image</strong>
          <div class="muted">or drag &amp; drop a PNG / JPG / WebP here, or click to browse</div>
          <div id="source-info" class="muted" style="margin-top: 6px;"></div>
          <input type="file" id="file-input" accept="image/*" style="display:none" />
        </div>

        <div class="preview-box">
          <div id="preview-caption" class="preview-caption">Select a fun name to preview its mascot</div>
          <div class="preview-item">
            <canvas id="canvas-circle" width="256" height="256" class="preview-circle" title="Click to open Full-Size Review"></canvas>
            <span class="muted">Circle Avatar</span>
          </div>
          <div class="preview-item">
            <canvas id="canvas-square" width="256" height="256" class="preview-square" title="Click to open Full-Size Review"></canvas>
            <span class="muted">512×512 Square</span>
          </div>
        </div>
      </div>

      <div class="row" style="justify-content: space-between;">
        <div class="row">
          <span class="muted">Edge trim (watermark crop):</span>
          <button type="button" class="btn trim-btn" data-trim="0">0%</button>
          <button type="button" class="btn trim-btn" data-trim="0.02">2%</button>
          <button type="button" class="btn trim-btn btn-active" data-trim="0.04">4%</button>
          <button type="button" class="btn trim-btn" data-trim="0.06">6%</button>
        </div>
        <div class="row">
          <button type="button" id="btn-clear" class="btn" disabled>Clear</button>
          <button type="button" id="btn-save" class="btn btn-primary" disabled>💾 Save</button>
          <button type="button" id="btn-save-next" class="btn btn-gold" disabled>💾 Save &amp; Next</button>
        </div>
      </div>
      <div id="last-saved" class="muted"></div>
    </div>
  </div>

  <!-- Full-Size Mascot Review Modal (matches Trivia Royale zoom-in size) -->
  <div id="modal-mascot-zoom" class="modal-backdrop hidden" role="dialog" aria-modal="true" aria-labelledby="mascot-zoom-name">
    <div id="mascot-zoom-card" class="mascot-zoom-card">
      <div class="mascot-zoom-stage">
        <button type="button" id="btn-zoom-prev" class="mascot-zoom-nav-btn" aria-label="Previous mascot" title="Previous mascot (←)">◀</button>
        <img id="mascot-zoom-img" class="mascot-zoom-img" alt="Full-size team mascot" />
        <div id="mascot-zoom-placeholder" class="mascot-zoom-placeholder hidden">
          <span>No saved mascot image yet</span>
        </div>
        <button type="button" id="btn-zoom-next" class="mascot-zoom-nav-btn" aria-label="Next mascot" title="Next mascot (→)">▶</button>
      </div>
      <div id="mascot-zoom-name" class="mascot-zoom-name">—</div>
      <div class="mascot-zoom-sub">
        <span id="mascot-zoom-counter">0 / 0</span>
        <span id="mascot-zoom-meta">—</span>
        <span id="mascot-zoom-regen-pill" class="mascot-zoom-regen-pill hidden">⚑ Marked for Regeneration</span>
      </div>
      <div class="mascot-zoom-actions">
        <button type="button" id="btn-zoom-toggle-regen" class="btn btn-regen">⚑ Mark for Regeneration</button>
        <button type="button" id="btn-zoom-mark-next" class="btn btn-gold">⚑ Mark &amp; Next ▶</button>
        <button type="button" id="btn-zoom-close" class="btn">✕ Back to Workbench</button>
      </div>
      <div class="mascot-zoom-hint">Keyboard: <strong>← / →</strong> Prev &amp; Next &nbsp;•&nbsp; <strong>R</strong> Toggle Regen &nbsp;•&nbsp; <strong>M</strong> Mark &amp; Next &nbsp;•&nbsp; <strong>ESC</strong> Close</div>
    </div>
  </div>

  <div id="toast" class="toast"></div>

  <script>
    const THEME_STORAGE_KEY = "tr_mascot_workbench_theme";
    const SORT_STORAGE_KEY = "tr_mascot_workbench_sort";

    const state = {
      status: null,
      visibleItems: [],
      filterMode: null,
      filterTouched: false,
      sortMode: (() => {
        try { return window.localStorage.getItem(SORT_STORAGE_KEY) || "default"; } catch (_) { return "default"; }
      })(),
      searchQuery: "",
      selectedName: "",
      selectedTheme: "",
      trimMargin: 0.04,
      stagedDataUrl: null,
      stagedImg: null,
      saving: false,
      previewLoadSeq: 0,
      zoomOpen: false,
      regenBusy: false,
    };

    const $ = (id) => document.getElementById(id);

    let toastTimer = null;
    function showToast(msg) {
      const el = $("toast");
      el.textContent = msg;
      el.classList.add("show");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
    }

    function getThemeLabel(themeId) {
      if (!themeId) return "—";
      const themes = state.status?.themes || [];
      const found = themes.find((t) => t.id === themeId);
      return found ? `${found.label} (${themeId})` : themeId;
    }

    function getThemeStyleClause(themeId) {
      const themes = state.status?.themes || [];
      const found = themes.find((t) => t.id === themeId);
      if (found && found.style) return found.style;
      return state.status?.style_clause || "";
    }

    function buildPromptText(teamName, hint) {
      const style = getThemeStyleClause(state.selectedTheme);
      const cleanHint = (hint || "").trim();
      const cue = cleanHint
        ? `Visual concept: ${cleanHint} (inspired by the trivia team name "${teamName}").`
        : `Create a close-up 1:1 square character portrait visually inspired by the trivia team name: ${teamName}.`;
      return (
        `STRICT RULE — ZERO TEXT: Generate pure textless visual character artwork only. ` +
        `Do NOT include any text, words, letters, numbers, names, labels, signs, banners, or typography anywhere. ` +
        `${cue} ` +
        `Use that strictly as visual cues for character appearance, clothing, animal, or props — NEVER write or spell any part of it. ` +
        `Style: ${style}`
      );
    }

    function getCurrentItem() {
      return state.visibleItems.find((it) => it.name === state.selectedName) || state.visibleItems[0] || null;
    }

    function updateFilterButtons() {
      const total = state.status?.total_fun_names ?? 0;
      const missing = state.status?.missing_count ?? 0;
      const saved = state.status?.matched_count ?? 0;
      const regen = state.status?.regen_count ?? 0;
      $("filter-all").textContent = `All (${total})`;
      $("filter-missing").textContent = `Missing (${missing})`;
      $("filter-saved").textContent = `Saved (${saved})`;
      $("filter-regen").textContent = `⚑ Needs Regen (${regen})`;
      document.querySelectorAll(".filter-btn").forEach((btn) => {
        const active = btn.dataset.filter === state.filterMode;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });
      const pillRegen = $("pill-regen");
      if (regen > 0) {
        pillRegen.textContent = `⚑ ${regen} to regenerate`;
        pillRegen.classList.remove("hidden");
      } else {
        pillRegen.classList.add("hidden");
      }
    }

    function updateRegenControls() {
      const item = getCurrentItem();
      const btn = $("btn-toggle-regen");
      if (!item) {
        btn.disabled = true;
        btn.classList.remove("marked");
        btn.textContent = "⚑ Mark for Regen";
        return;
      }
      btn.disabled = state.regenBusy;
      btn.classList.toggle("marked", Boolean(item.needs_regen));
      btn.textContent = item.needs_regen ? "⚑ Marked for Regen" : "⚑ Mark for Regen";
    }

    function renderZoomModal() {
      if (!state.zoomOpen) return;
      const item = getCurrentItem();
      if (!item) {
        closeZoomModal();
        return;
      }
      const idx = state.visibleItems.findIndex((it) => it.name === item.name);
      $("mascot-zoom-name").textContent = item.name;
      $("mascot-zoom-counter").textContent = `${idx + 1} / ${state.visibleItems.length}`;

      const metaParts = [];
      if (item.covered) {
        metaParts.push(item.match_type || "saved");
        if (item.theme) metaParts.push(item.theme);
      } else {
        metaParts.push("missing");
      }
      if (state.stagedDataUrl) {
        metaParts.push("staged preview");
      }
      $("mascot-zoom-meta").textContent = `• ${metaParts.join(" • ")}`;
      $("mascot-zoom-regen-pill").classList.toggle("hidden", !item.needs_regen);

      const zoomImg = $("mascot-zoom-img");
      const placeholder = $("mascot-zoom-placeholder");
      if (state.stagedDataUrl) {
        zoomImg.src = state.stagedDataUrl;
        zoomImg.classList.remove("hidden");
        placeholder.classList.add("hidden");
      } else if (item.covered && item.existing_url) {
        const sep = item.existing_url.includes("?") ? "&" : "?";
        zoomImg.src = `${item.existing_url}${sep}t=${Date.now()}`;
        zoomImg.classList.remove("hidden");
        placeholder.classList.add("hidden");
      } else {
        zoomImg.removeAttribute("src");
        zoomImg.classList.add("hidden");
        placeholder.classList.remove("hidden");
      }

      const disableNav = state.visibleItems.length <= 1;
      $("btn-zoom-prev").disabled = disableNav;
      $("btn-zoom-next").disabled = disableNav;

      const toggleBtn = $("btn-zoom-toggle-regen");
      toggleBtn.disabled = state.regenBusy;
      toggleBtn.classList.toggle("marked", Boolean(item.needs_regen));
      toggleBtn.textContent = item.needs_regen
        ? "✓ Marked for Regeneration (Unmark)"
        : "⚑ Mark for Regeneration";

      const markNextBtn = $("btn-zoom-mark-next");
      markNextBtn.disabled = state.regenBusy;
      markNextBtn.textContent = state.visibleItems.length > 1
        ? "⚑ Mark & Next ▶"
        : "⚑ Mark for Regeneration";
    }

    function openZoomModal() {
      if (!getCurrentItem()) return;
      state.zoomOpen = true;
      $("modal-mascot-zoom").classList.remove("hidden");
      renderZoomModal();
    }

    function closeZoomModal() {
      if (!state.zoomOpen) return;
      state.zoomOpen = false;
      $("modal-mascot-zoom").classList.add("hidden");
      // Re-apply active filter / sort (e.g. Needs Regen filter or Needs Regen first sort) cleanly after review
      rebuildDropdown(state.selectedName, { preserveStaged: Boolean(state.stagedDataUrl), preserveHint: true });
    }

    async function setRegenFlag(desiredState = null, { advanceInZoom = false } = {}) {
      const item = getCurrentItem();
      if (!item || state.regenBusy) return;
      state.regenBusy = true;
      updateRegenControls();
      if (state.zoomOpen) renderZoomModal();
      let stepped = false;
      try {
        const curIdx = state.visibleItems.findIndex((it) => it.name === item.name);
        const nextItem = state.visibleItems[curIdx + 1] || state.visibleItems[0] || null;
        const nextName = nextItem && nextItem.name !== item.name ? nextItem.name : null;

        const res = await fetch("/api/regen-flag", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            team_name: item.name,
            needs_regen: desiredState,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || `HTTP ${res.status}`);

        // Update local status state immediately
        const marked = Boolean(data.needs_regen);
        const allItems = state.status?.items || [];
        allItems.forEach((it) => {
          if (it.name === item.name) it.needs_regen = marked;
        });
        if (state.status) {
          state.status.regen_count = allItems.filter((it) => it.needs_regen).length;
        }
        updateFilterButtons();
        updateRegenControls();

        // Keep option label in sync even if we defer full re-sort while lightbox is open
        const opt = Array.from($("fun-select").options).find((o) => o.value === item.name);
        if (opt) {
          const i = state.visibleItems.findIndex((it) => it.name === item.name);
          const themeTag = item.covered && item.theme ? ` [${item.theme}]` : "";
          const regenTag = marked ? " ⚑" : "";
          opt.textContent = `${String(i + 1).padStart(3, "0")}. ${item.covered ? "☑" : "☐"}${regenTag} ${item.name}${themeTag}`;
        }

        if (state.zoomOpen) {
          if (advanceInZoom && state.visibleItems.length > 1) {
            showToast(`⚑ Marked "${item.name}" for regeneration`);
            state.regenBusy = false;
            stepped = true;
            stepSelection(1);
            return;
          }
          showToast(marked ? `⚑ Marked "${item.name}" for regeneration` : `Removed "${item.name}" from regeneration list`);
        } else {
          const preferred = (state.filterMode === "regen" && !marked) ? nextName : item.name;
          rebuildDropdown(preferred, { preserveStaged: Boolean(state.stagedDataUrl), preserveHint: true });
          showToast(marked ? `⚑ Marked "${item.name}" for regeneration` : `Removed "${item.name}" from regeneration list`);
        }
      } catch (err) {
        showToast(`⚠️ Could not update regeneration flag: ${err.message}`);
      } finally {
        state.regenBusy = false;
        updateRegenControls();
        if (!stepped && state.zoomOpen) renderZoomModal();
      }
    }

    function updateSaveButtons() {
      const item = getCurrentItem();
      const hasStaged = Boolean(item && state.stagedDataUrl);
      const isCovered = Boolean(item && item.covered);
      const saveBtn = $("btn-save");
      const saveNextBtn = $("btn-save-next");
      if (!state.saving) {
        saveBtn.textContent = isCovered ? "💾 Overwrite" : "💾 Save";
        saveNextBtn.textContent = isCovered ? "💾 Overwrite & Next" : "💾 Save & Next";
      }
      saveBtn.disabled = state.saving || !hasStaged;
      saveNextBtn.disabled = state.saving || !hasStaged;
      $("btn-clear").disabled = state.saving || !hasStaged;
    }

    function clearCanvas() {
      ["canvas-circle", "canvas-square"].forEach((id) => {
        const c = $(id);
        const ctx = c.getContext("2d");
        ctx.clearRect(0, 0, c.width, c.height);
      });
    }

    function drawPreviewImage(img, applyTrim) {
      if (!img) {
        clearCanvas();
        return;
      }
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      const trim = applyTrim ? state.trimMargin : 0;
      const dx = Math.round(w * trim);
      const dy = Math.round(h * trim);
      const tw = Math.max(1, w - 2 * dx);
      const th = Math.max(1, h - 2 * dy);
      const side = Math.min(tw, th);
      const sx = dx + Math.floor((tw - side) / 2);
      const sy = dy + Math.floor((th - side) / 2);

      ["canvas-circle", "canvas-square"].forEach((id) => {
        const c = $(id);
        const ctx = c.getContext("2d");
        ctx.clearRect(0, 0, c.width, c.height);
        ctx.drawImage(img, sx, sy, side, side, 0, 0, c.width, c.height);
      });
    }

    function updatePreviewCaption() {
      const cap = $("preview-caption");
      const item = getCurrentItem();
      cap.classList.remove("staged", "saved");
      if (!item) {
        cap.textContent = "No fun name selected";
        return;
      }
      if (state.stagedImg) {
        cap.classList.add("staged");
        const verb = item.covered ? "Staged Replacement" : "Staged New Mascot";
        cap.textContent = `✨ ${verb} for "${item.name}" → ${state.selectedTheme || state.status?.active_theme || ""}`;
        return;
      }
      if (item.covered) {
        cap.classList.add("saved");
        cap.textContent = `🖼️ Saved Mascot for "${item.name}" • ${item.match_type} • ${item.theme || "unknown"}`;
      } else {
        cap.textContent = `No saved mascot yet for "${item.name}" — paste or drop an image to preview`;
      }
    }

    function clearStaged() {
      state.stagedDataUrl = null;
      state.stagedImg = null;
      $("source-info").textContent = "";
      updateSaveButtons();
      renderCurrentPreviewFallback();
    }

    function renderCurrentPreviewFallback() {
      updatePreviewCaption();
      if (state.stagedImg) {
        drawPreviewImage(state.stagedImg, true);
        return;
      }
      const seq = ++state.previewLoadSeq;
      const item = getCurrentItem();
      clearCanvas();
      if (item && item.covered && item.existing_url) {
        const img = new Image();
        img.onload = () => {
          if (seq === state.previewLoadSeq && !state.stagedImg && getCurrentItem()?.name === item.name) {
            drawPreviewImage(img, false);
          }
        };
        img.onerror = () => {
          if (seq === state.previewLoadSeq && !state.stagedImg && getCurrentItem()?.name === item.name) {
            $("preview-caption").textContent = `⚠️ Could not load saved mascot image (${item.cache_key})`;
          }
        };
        const sep = item.existing_url.includes("?") ? "&" : "?";
        img.src = `${item.existing_url}${sep}t=${Date.now()}`;
      }
    }

    function stageFileOrBlob(blob, label = "Pasted image") {
      const item = getCurrentItem();
      if (!item) {
        showToast("Select a fun name before pasting an image");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result;
        const img = new Image();
        img.onload = () => {
          state.stagedDataUrl = dataUrl;
          state.stagedImg = img;
          $("source-info").textContent = `${label} (${img.naturalWidth}×${img.naturalHeight})`;
          updateSaveButtons();
          updatePreviewCaption();
          drawPreviewImage(img, true);
          const actionHint = item.covered ? "Overwrite or Overwrite & Next" : "Save or Save & Next";
          showToast(`Image ready for "${item.name}" — click ${actionHint}`);
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(blob);
    }

    function renderSelection({ preserveStaged = false, preserveHint = false } = {}) {
      const item = getCurrentItem();
      const totalFun = state.status?.total_fun_names ?? 0;
      const emptyBanner = $("empty-filter-banner");
      const metaBox = $("mascot-meta");
      const mismatchNote = $("theme-mismatch-note");

      if (!item) {
        $("nav-counter").textContent = `0 / 0`;
        $("btn-prev").disabled = true;
        $("btn-next").disabled = true;
        $("btn-open-zoom").disabled = true;
        updateRegenControls();
        metaBox.classList.add("hidden");
        mismatchNote.classList.add("hidden");
        emptyBanner.classList.remove("hidden");

        const badge = $("cur-status-badge");
        badge.classList.remove("covered", "warn");

        if (state.searchQuery) {
          $("cur-team-name").textContent = "No matching fun names";
          badge.textContent = "Filtered";
          $("empty-filter-text").textContent = `No fun names matched "${state.searchQuery}" in this view.`;
          $("btn-empty-action").textContent = "Clear Search";
          $("btn-empty-action").dataset.action = "clear-search";
        } else if (state.filterMode === "regen") {
          $("cur-team-name").textContent = "✅ No mascots marked for regeneration";
          badge.textContent = "Queue Empty";
          badge.classList.add("covered");
          $("empty-filter-text").textContent = "Open Full-Size Review on All or Saved mascots to flag any you want to regenerate.";
          $("btn-empty-action").textContent = `Browse All ${totalFun} Fun Names`;
          $("btn-empty-action").dataset.action = "show-all";
        } else if (state.filterMode === "missing" && (state.status?.missing_count ?? 0) === 0) {
          $("cur-team-name").textContent = `🎉 All ${totalFun} fun names are covered!`;
          badge.textContent = "Complete";
          badge.classList.add("covered");
          $("empty-filter-text").textContent = `Switch to All or Saved to review and regenerate any of the ${totalFun} mascots.`;
          $("btn-empty-action").textContent = `Browse All ${totalFun} Saved Mascots`;
          $("btn-empty-action").dataset.action = "show-all";
        } else if (state.filterMode === "saved") {
          $("cur-team-name").textContent = "No saved mascots yet";
          badge.textContent = "Empty";
          $("empty-filter-text").textContent = "Switch to Missing or All to generate and save mascots.";
          $("btn-empty-action").textContent = "Show All Fun Names";
          $("btn-empty-action").dataset.action = "show-all";
        } else {
          $("cur-team-name").textContent = "No fun names available";
          badge.textContent = "Empty";
          $("empty-filter-text").textContent = "No items available.";
          $("btn-empty-action").textContent = "Show All";
          $("btn-empty-action").dataset.action = "show-all";
        }

        $("prompt-box").value = "";
        $("btn-copy-prompt").disabled = true;
        $("btn-prime-gemini").disabled = true;
        clearStaged();
        if (state.zoomOpen) closeZoomModal();
        return;
      }

      emptyBanner.classList.add("hidden");
      metaBox.classList.remove("hidden");
      state.selectedName = item.name;
      $("fun-select").value = item.name;

      const idx = state.visibleItems.findIndex((it) => it.name === item.name);
      $("nav-counter").textContent = `${idx + 1} / ${state.visibleItems.length}`;
      $("btn-prev").disabled = state.visibleItems.length <= 1;
      $("btn-next").disabled = state.visibleItems.length <= 1;
      $("btn-open-zoom").disabled = false;
      updateRegenControls();

      $("cur-team-name").textContent = item.name;

      const themeDiffers = Boolean(
        item.covered && item.theme && state.selectedTheme && item.theme !== state.selectedTheme
      );
      const badge = $("cur-status-badge");
      badge.classList.remove("covered", "warn");
      if (item.covered) {
        badge.textContent = `☑ Saved · ${item.match_type || "covered"}`;
        badge.classList.add(item.match_type === "exact_other_theme" || themeDiffers ? "warn" : "covered");
      } else {
        badge.textContent = "☐ Missing";
      }

      $("meta-fun-name").textContent = item.name;
      $("meta-group").textContent = item.group || "—";
      $("meta-match-type").textContent = item.match_type || (item.covered ? "covered" : "missing");
      $("meta-saved-theme").textContent = item.covered ? getThemeLabel(item.theme) : "—";
      $("meta-cache-key").textContent = item.cache_key || "—";

      if (themeDiffers) {
        mismatchNote.textContent =
          `Saved mascot uses theme "${item.theme}", while the active generator theme is "${state.selectedTheme}". ` +
          `Copy Prompt / Prime Gemini will generate in "${state.selectedTheme}", and saving will assign "${item.name}" to the new "${state.selectedTheme}" mascot.`;
        mismatchNote.classList.remove("hidden");
      } else {
        mismatchNote.classList.add("hidden");
      }

      $("drop-zone-title").textContent = item.covered
        ? "📋 Paste Replacement Image (Cmd+V)"
        : "📋 Press Cmd+V to Paste Image";

      if (!preserveHint) {
        $("visual-hint").value = "";
      }
      $("prompt-box").value = buildPromptText(item.name, $("visual-hint").value);
      $("btn-copy-prompt").disabled = false;
      $("btn-prime-gemini").disabled = false;

      if (preserveStaged) {
        updateSaveButtons();
        renderCurrentPreviewFallback();
      } else {
        clearStaged();
      }
      if (state.zoomOpen) {
        renderZoomModal();
      }
    }

    function rebuildDropdown(preferredName = null, { preserveStaged = false, preserveHint = false } = {}) {
      const allItems = state.status?.items || [];
      let filtered = allItems;
      if (state.filterMode === "missing") {
        filtered = allItems.filter((it) => !it.covered);
      } else if (state.filterMode === "saved") {
        filtered = allItems.filter((it) => it.covered);
      } else if (state.filterMode === "regen") {
        filtered = allItems.filter((it) => it.needs_regen);
      }

      const q = (state.searchQuery || "").trim().toLowerCase();
      if (q) {
        filtered = filtered.filter((it) =>
          it.name.toLowerCase().includes(q) ||
          (it.group || "").toLowerCase().includes(q) ||
          (it.theme || "").toLowerCase().includes(q) ||
          (it.cache_key || "").toLowerCase().includes(q) ||
          (it.match_type || "").toLowerCase().includes(q) ||
          (it.needs_regen && "regen regenerate".includes(q))
        );
      }

      const sortSel = $("fun-sort");
      if (sortSel) sortSel.value = state.sortMode;
      const ordered = [...filtered];
      if (state.sortMode === "regen_first") {
        ordered.sort((a, b) => Number(Boolean(b.needs_regen)) - Number(Boolean(a.needs_regen)));
      } else if (state.sortMode === "alpha") {
        ordered.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }));
      }

      state.visibleItems = ordered;
      updateFilterButtons();

      const sel = $("fun-select");
      sel.innerHTML = "";
      state.visibleItems.forEach((it, i) => {
        const opt = document.createElement("option");
        opt.value = it.name;
        const themeTag = it.covered && it.theme ? ` [${it.theme}]` : "";
        const regenTag = it.needs_regen ? " ⚑" : "";
        opt.textContent = `${String(i + 1).padStart(3, "0")}. ${it.covered ? "☑" : "☐"}${regenTag} ${it.name}${themeTag}`;
        sel.appendChild(opt);
      });

      if (preferredName && state.visibleItems.some((it) => it.name === preferredName)) {
        state.selectedName = preferredName;
      } else if (state.selectedName && state.visibleItems.some((it) => it.name === state.selectedName)) {
        // Keep current selection when still in filtered list
      } else if (state.visibleItems.length) {
        state.selectedName = state.visibleItems[0].name;
      } else {
        state.selectedName = "";
      }
      renderSelection({ preserveStaged, preserveHint });
    }

    async function fetchStatusPayload(themeId = "") {
      const url = themeId ? `/api/status?theme=${encodeURIComponent(themeId)}` : "/api/status";
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    }

    async function loadStatus(preferredName = null, { preserveStaged = false, preserveHint = false } = {}) {
      let payload = await fetchStatusPayload(state.selectedTheme);
      const themes = payload.themes || [];
      const validIds = new Set(themes.map((t) => t.id));

      if (!state.selectedTheme) {
        const savedTheme = (() => {
          try { return window.localStorage.getItem(THEME_STORAGE_KEY) || ""; } catch (_) { return ""; }
        })();
        if (savedTheme && validIds.has(savedTheme)) {
          state.selectedTheme = savedTheme;
        } else if (validIds.has("watercolor")) {
          state.selectedTheme = "watercolor";
        } else if (validIds.has(payload.active_theme)) {
          state.selectedTheme = payload.active_theme;
        } else if (themes.length) {
          state.selectedTheme = themes[0].id;
        }

        if (state.selectedTheme && state.selectedTheme !== payload.active_theme) {
          payload = await fetchStatusPayload(state.selectedTheme);
        }
      }

      state.status = payload;
      const { matched_count, total_fun_names, missing_count } = state.status;
      $("pill-progress").textContent = `${matched_count} / ${total_fun_names} covered (${missing_count} left)`;

      const themeSel = $("theme-select");
      themeSel.innerHTML = "";
      (state.status.themes || []).forEach((t) => {
        const opt = document.createElement("option");
        opt.value = t.id;
        opt.textContent = t.label;
        themeSel.appendChild(opt);
      });
      if (state.selectedTheme && validIds.has(state.selectedTheme)) {
        themeSel.value = state.selectedTheme;
      }

      if (!state.filterTouched && state.filterMode === null) {
        state.filterMode = missing_count === 0 ? "all" : "missing";
      }

      const pct = total_fun_names ? Math.round((matched_count / total_fun_names) * 100) : 0;
      $("progress-fill").style.width = `${pct}%`;
      rebuildDropdown(preferredName, { preserveStaged, preserveHint });
    }

    async function copyCurrentPrompt(silent = false) {
      const text = $("prompt-box").value.trim();
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        if (!silent) showToast(`📋 Copied prompt for "${state.selectedName}"`);
      } catch (_) {
        $("prompt-box").select();
        document.execCommand("copy");
        if (!silent) showToast(`📋 Copied prompt for "${state.selectedName}"`);
      }
    }

    async function primeGemini() {
      const text = $("prompt-box").value.trim();
      if (!text) return;
      const autoPaste = $("chk-auto-paste").checked;
      await copyCurrentPrompt(true);
      // Open or reuse a single named Gemini tab so tabs don't pile up
      window.open("https://gemini.google.com/app", "gemini_mascot_studio");
      showToast(
        autoPaste
          ? `🚀 Opening Gemini & auto-pasting "${state.selectedName}"...`
          : `🚀 Opened Gemini — press Cmd+V for "${state.selectedName}"`
      );
      try {
        const res = await fetch("/api/prime-gemini", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: text, auto_paste: autoPaste }),
        });
        const data = await res.json();
        if (res.ok && data.note) {
          showToast(data.pasted ? `✨ ${data.note}` : `📋 ${data.note}`);
        }
      } catch (_) {}
    }

    function stepSelection(delta) {
      if (!state.visibleItems.length) return;
      const idx = state.visibleItems.findIndex((it) => it.name === state.selectedName);
      const nextIdx = (Math.max(0, idx) + delta + state.visibleItems.length) % state.visibleItems.length;
      state.selectedName = state.visibleItems[nextIdx].name;
      renderSelection();
    }

    async function saveCurrentMascot({ advance = true } = {}) {
      const item = getCurrentItem();
      if (!item || !state.stagedDataUrl || state.saving) return;
      state.saving = true;
      const saveBtn = $("btn-save");
      const saveNextBtn = $("btn-save-next");
      saveBtn.disabled = true;
      saveNextBtn.disabled = true;
      $("btn-clear").disabled = true;
      (advance ? saveNextBtn : saveBtn).textContent = "Saving...";
      try {
        // Determine next item before refresh
        const curIdx = state.visibleItems.findIndex((it) => it.name === item.name);
        const nextItem = state.visibleItems[curIdx + 1] || state.visibleItems[0] || null;
        const nextName = nextItem && nextItem.name !== item.name ? nextItem.name : null;

        const res = await fetch("/api/save", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            team_name: item.name,
            image_data_url: state.stagedDataUrl,
            trim_margin: state.trimMargin,
            theme: state.selectedTheme || undefined,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || `HTTP ${res.status}`);

        const kb = Math.round((data.size_bytes || 0) / 1024);
        const verb = data.overwrote ? "Overwrote" : "Saved";
        $("last-saved").textContent = `Last saved (${verb.toLowerCase()}): ${data.team_name} → ${data.cache_key}.png [${data.theme}] (${kb} KB)`;

        const targetName = advance
          ? (nextName || item.name)
          : ((state.filterMode === "missing" || state.filterMode === "regen") ? nextName : item.name);
        await loadStatus(targetName);

        const steppedToNew = advance && getCurrentItem() && getCurrentItem().name !== item.name;
        if (steppedToNew && $("chk-auto-copy").checked) {
          await copyCurrentPrompt(true);
          showToast(`💾 ${verb} "${item.name}" • 📋 Copied next: "${state.selectedName}"`);
        } else {
          showToast(`💾 ${verb} "${item.name}" (${data.theme})!`);
        }
      } catch (err) {
        showToast(`⚠️ Save failed: ${err.message}`);
      } finally {
        state.saving = false;
        updateSaveButtons();
      }
    }

    // Event wiring
    $("theme-select").addEventListener("change", async () => {
      state.selectedTheme = $("theme-select").value;
      try { window.localStorage.setItem(THEME_STORAGE_KEY, state.selectedTheme); } catch (_) {}
      const label = $("theme-select").selectedOptions[0]?.textContent || state.selectedTheme;
      try {
        await loadStatus(state.selectedName, { preserveStaged: true, preserveHint: true });
      } catch (_) {
        const item = getCurrentItem();
        if (item) {
          $("prompt-box").value = buildPromptText(item.name, $("visual-hint").value);
        }
      }
      showToast(`Theme switched to ${label}`);
    });

    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.filterMode = btn.dataset.filter || "all";
        state.filterTouched = true;
        rebuildDropdown(state.selectedName);
      });
    });

    $("fun-search").addEventListener("input", () => {
      state.searchQuery = $("fun-search").value;
      rebuildDropdown(state.selectedName);
    });

    $("fun-sort").addEventListener("change", () => {
      state.sortMode = $("fun-sort").value || "default";
      try { window.localStorage.setItem(SORT_STORAGE_KEY, state.sortMode); } catch (_) {}
      rebuildDropdown(state.selectedName, { preserveStaged: Boolean(state.stagedDataUrl), preserveHint: true });
    });

    $("pill-regen").addEventListener("click", () => {
      state.filterMode = "regen";
      state.filterTouched = true;
      rebuildDropdown(state.selectedName);
    });

    $("btn-toggle-regen").addEventListener("click", () => setRegenFlag(null));
    $("btn-open-zoom").addEventListener("click", openZoomModal);
    $("canvas-circle").addEventListener("click", openZoomModal);
    $("canvas-square").addEventListener("click", openZoomModal);

    $("modal-mascot-zoom").addEventListener("click", closeZoomModal);
    $("mascot-zoom-card").addEventListener("click", (e) => e.stopPropagation());
    $("btn-zoom-prev").addEventListener("click", () => stepSelection(-1));
    $("btn-zoom-next").addEventListener("click", () => stepSelection(1));
    $("btn-zoom-toggle-regen").addEventListener("click", () => setRegenFlag(null));
    $("btn-zoom-mark-next").addEventListener("click", () => setRegenFlag(true, { advanceInZoom: true }));
    $("btn-zoom-close").addEventListener("click", closeZoomModal);

    window.addEventListener("keydown", (e) => {
      if (!state.zoomOpen) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Escape") {
        e.preventDefault();
        closeZoomModal();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepSelection(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stepSelection(1);
      } else if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        setRegenFlag(null);
      } else if (e.key === "m" || e.key === "M") {
        e.preventDefault();
        setRegenFlag(true, { advanceInZoom: true });
      }
    });

    $("btn-empty-action").addEventListener("click", () => {
      const action = $("btn-empty-action").dataset.action;
      if (action === "clear-search") {
        state.searchQuery = "";
        $("fun-search").value = "";
        rebuildDropdown(state.selectedName);
      } else {
        state.filterMode = "all";
        state.filterTouched = true;
        rebuildDropdown(state.selectedName);
      }
    });

    $("fun-select").addEventListener("change", () => {
      state.selectedName = $("fun-select").value;
      renderSelection();
    });
    $("btn-prev").addEventListener("click", () => stepSelection(-1));
    $("btn-next").addEventListener("click", () => stepSelection(1));
    $("visual-hint").addEventListener("input", () => {
      const item = getCurrentItem();
      if (item) $("prompt-box").value = buildPromptText(item.name, $("visual-hint").value);
    });
    $("btn-copy-prompt").addEventListener("click", () => copyCurrentPrompt(false));
    $("btn-prime-gemini").addEventListener("click", () => primeGemini());
    $("btn-clear").addEventListener("click", clearStaged);
    $("btn-save").addEventListener("click", () => saveCurrentMascot({ advance: false }));
    $("btn-save-next").addEventListener("click", () => saveCurrentMascot({ advance: true }));

    document.querySelectorAll(".trim-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.trimMargin = parseFloat(btn.dataset.trim || "0.04");
        document.querySelectorAll(".trim-btn").forEach((b) => b.classList.toggle("btn-active", b === btn));
        if (state.stagedImg) drawPreviewImage(state.stagedImg, true);
      });
    });

    // Global Cmd+V paste anywhere on the page
    window.addEventListener("paste", (e) => {
      const items = e.clipboardData?.items || [];
      for (const it of items) {
        if (it.type && it.type.startsWith("image/")) {
          e.preventDefault();
          const blob = it.getAsFile();
          if (blob) stageFileOrBlob(blob, "Clipboard image");
          return;
        }
      }
    });

    // Drag & drop + click browse
    const dropZone = $("drop-zone");
    dropZone.addEventListener("click", () => $("file-input").click());
    $("file-input").addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (file) stageFileOrBlob(file, file.name);
      e.target.value = "";
    });
    dropZone.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropZone.classList.add("dragover");
    });
    dropZone.addEventListener("dragleave", () => dropZone.classList.remove("dragover"));
    dropZone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropZone.classList.remove("dragover");
      const file = e.dataTransfer?.files?.[0];
      if (file && file.type.startsWith("image/")) {
        stageFileOrBlob(file, file.name);
      }
    });

    loadStatus().catch((err) => showToast(`⚠️ Could not load status: ${err.message}`));
  </script>
</body>
</html>
"""


def main() -> int:
    parser = argparse.ArgumentParser(description="Launch the local Fun Mascot Workbench UI.")
    parser.add_argument("--host", type=str, default="127.0.0.1", help="Host to bind (default: 127.0.0.1).")
    parser.add_argument("--port", type=int, default=8766, help="Port to bind (default: 8766).")
    parser.add_argument("--theme", type=str, default=None, help="Override active mascot theme.")
    parser.add_argument("--no-browser", action="store_true", help="Do not auto-open the browser.")
    args = parser.parse_args()

    url = f"http://{args.host}:{args.port}"
    print(f"🎨 Fun Mascot Workbench running at {url}  (Ctrl+C to stop)")

    if not args.no_browser:
        threading.Timer(0.8, lambda: webbrowser.open(url)).start()

    app = create_workbench_app(theme_override=args.theme)
    uvicorn.run(app, host=args.host, port=args.port, log_level="warning")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
