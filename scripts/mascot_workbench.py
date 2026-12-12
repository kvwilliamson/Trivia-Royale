#!/usr/bin/env python3
"""Standalone local web workbench for copying fun-name prompts and pasting Gemini Web mascots."""

from __future__ import annotations

import argparse
import base64
import platform
import subprocess
import sys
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


def create_workbench_app(*, theme_override: Optional[str] = None) -> FastAPI:
    app = FastAPI(title="Trivia Royale — Fun Mascot Workbench")

    def _active_theme(req_theme: Optional[str] = None) -> str:
        cfg = ConfigManager()
        return (
            (req_theme or "").strip()
            or (theme_override or "").strip()
            or cfg.settings.mascot_theme
            or DEFAULT_MASCOT_THEME
        )

    @app.get("/", response_class=HTMLResponse)
    async def index() -> HTMLResponse:
        return HTMLResponse(WORKBENCH_HTML)

    @app.get("/api/status")
    async def get_status(theme: Optional[str] = None) -> dict[str, Any]:
        active_theme = _active_theme(theme)
        report = audit_fun_mascots(theme=active_theme)
        matched_by_name = {item["name"]: item for item in report["matched"]}

        # Preserve canonical FUN_TEAM_MASCOT_GROUPS order
        from scripts.fun_mascot_tool import load_fun_team_groups

        groups = load_fun_team_groups()
        items: list[dict[str, Any]] = []
        for group_id, names in groups.items():
            for name in names:
                hit = matched_by_name.get(name)
                items.append(
                    {
                        "name": name,
                        "group": group_id,
                        "covered": hit is not None,
                        "cache_key": hit["cache_key"] if hit else "",
                        "existing_url": f"/api/existing/{hit['cache_key']}" if hit else "",
                        "default_prompt": build_web_prompt(name, theme=active_theme),
                    }
                )

        return {
            "active_theme": report["active_theme"],
            "icons_dir": report["icons_dir"],
            "total_fun_names": report["total_fun_names"],
            "matched_count": report["matched_count"],
            "missing_count": report["missing_count"],
            "style_clause": get_web_style_clause(active_theme),
            "themes": WEB_THEME_OPTIONS,
            "items": items,
        }

    @app.get("/api/existing/{cache_key}")
    async def get_existing_icon(cache_key: str) -> Response:
        svc = TeamIconService(ConfigManager())
        res = svc.get_cached_icon(cache_key)
        if not res:
            raise HTTPException(status_code=404, detail="Saved mascot not found.")
        return Response(
            content=res[0],
            media_type=res[1],
            headers={"Cache-Control": "no-cache"},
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

        cfg = ConfigManager()
        active_theme = _active_theme(req.theme)
        svc = TeamIconService(cfg)
        slug = slugify_team_name(clean_name)
        cache_key = f"{slug}__{active_theme}"

        svc._write_disk_cache(cache_key, png_bytes)
        svc._record_index_entry(
            clean_name,
            active_theme,
            cache_key,
            prompt=clean_name,
            team_name=clean_name,
        )
        svc.assign_team_mascot(clean_name, cache_key=cache_key)

        return {
            "saved": True,
            "team_name": clean_name,
            "cache_key": cache_key,
            "theme": active_theme,
            "size_bytes": len(png_bytes),
            "url": f"/api/existing/{cache_key}",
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
      z-index: 50;
    }
    .toast.show { opacity: 1; }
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
        <label class="theme-picker" title="Select mascot art style and saved theme tag">
          <span>Theme:</span>
          <select id="theme-select" aria-label="Mascot theme"></select>
        </label>
      </div>
      <div class="progress-track"><div id="progress-fill" class="progress-fill"></div></div>
    </div>

    <div class="card">
      <div class="row">
        <label class="check-label">
          <input type="checkbox" id="chk-missing-only" checked />
          Missing only
        </label>
        <select id="fun-select" aria-label="Fun team name"></select>
        <button type="button" id="btn-prev" class="btn">◀ Prev</button>
        <button type="button" id="btn-next" class="btn">Next ▶</button>
      </div>

      <div class="team-heading">
        <div id="cur-team-name" class="team-name">—</div>
        <span id="cur-status-badge" class="status-badge">Missing</span>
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
          <strong>📋 Press Cmd+V to Paste Image</strong>
          <div class="muted">or drag &amp; drop a PNG / JPG / WebP here, or click to browse</div>
          <div id="source-info" class="muted" style="margin-top: 6px;"></div>
          <input type="file" id="file-input" accept="image/*" style="display:none" />
        </div>

        <div class="preview-box">
          <div class="preview-item">
            <canvas id="canvas-circle" width="256" height="256" class="preview-circle"></canvas>
            <span class="muted">Circle Avatar</span>
          </div>
          <div class="preview-item">
            <canvas id="canvas-square" width="256" height="256" class="preview-square"></canvas>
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
          <button type="button" id="btn-save-next" class="btn btn-gold" disabled>💾 Save &amp; Next</button>
        </div>
      </div>
      <div id="last-saved" class="muted"></div>
    </div>
  </div>

  <div id="toast" class="toast"></div>

  <script>
    const THEME_STORAGE_KEY = "tr_mascot_workbench_theme";

    const state = {
      status: null,
      visibleItems: [],
      selectedName: "",
      selectedTheme: "",
      trimMargin: 0.04,
      stagedDataUrl: null,
      stagedImg: null,
      saving: false,
    };

    const $ = (id) => document.getElementById(id);

    let toastTimer = null;
    function showToast(msg) {
      const el = $("toast");
      el.textContent = msg;
      el.classList.add("show");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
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

    function clearStaged() {
      state.stagedDataUrl = null;
      state.stagedImg = null;
      $("btn-save-next").disabled = true;
      $("btn-clear").disabled = true;
      $("source-info").textContent = "";
      renderCurrentPreviewFallback();
    }

    function renderCurrentPreviewFallback() {
      if (state.stagedImg) {
        drawPreviewImage(state.stagedImg, true);
        return;
      }
      const item = getCurrentItem();
      if (item && item.covered && item.existing_url) {
        const img = new Image();
        img.onload = () => {
          if (!state.stagedImg && getCurrentItem()?.name === item.name) {
            drawPreviewImage(img, false);
          }
        };
        img.src = `${item.existing_url}?t=${Date.now()}`;
      } else {
        clearCanvas();
      }
    }

    function stageFileOrBlob(blob, label = "Pasted image") {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result;
        const img = new Image();
        img.onload = () => {
          state.stagedDataUrl = dataUrl;
          state.stagedImg = img;
          $("source-info").textContent = `${label} (${img.naturalWidth}×${img.naturalHeight})`;
          $("btn-save-next").disabled = false;
          $("btn-clear").disabled = false;
          drawPreviewImage(img, true);
          showToast("Image ready — check circular crop and click Save & Next");
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(blob);
    }

    function renderSelection() {
      const item = getCurrentItem();
      if (!item) {
        $("cur-team-name").textContent = "🎉 All 201 fun names are covered!";
        $("cur-status-badge").textContent = "Complete";
        $("cur-status-badge").classList.add("covered");
        $("prompt-box").value = "";
        $("btn-copy-prompt").disabled = true;
        $("btn-prime-gemini").disabled = true;
        clearStaged();
        return;
      }
      state.selectedName = item.name;
      $("fun-select").value = item.name;
      $("cur-team-name").textContent = item.name;
      const badge = $("cur-status-badge");
      badge.textContent = item.covered ? "☑ Saved (paste to replace)" : "☐ Missing";
      badge.classList.toggle("covered", item.covered);
      $("visual-hint").value = "";
      $("prompt-box").value = buildPromptText(item.name, "");
      $("btn-copy-prompt").disabled = false;
      $("btn-prime-gemini").disabled = false;
      clearStaged();
    }

    function rebuildDropdown(preferredName = null) {
      const allItems = state.status?.items || [];
      const missingOnly = $("chk-missing-only").checked;
      state.visibleItems = missingOnly ? allItems.filter((it) => !it.covered) : allItems;

      const sel = $("fun-select");
      sel.innerHTML = "";
      state.visibleItems.forEach((it) => {
        const opt = document.createElement("option");
        opt.value = it.name;
        opt.textContent = `${it.covered ? "☑" : "☐"} ${it.name}`;
        sel.appendChild(opt);
      });

      if (preferredName && state.visibleItems.some((it) => it.name === preferredName)) {
        state.selectedName = preferredName;
      } else if (state.visibleItems.length) {
        state.selectedName = state.visibleItems[0].name;
      } else {
        state.selectedName = "";
      }
      renderSelection();
    }

    async function loadStatus(preferredName = null) {
      const res = await fetch("/api/status");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      state.status = await res.json();
      const { matched_count, total_fun_names, missing_count, active_theme, themes = [] } = state.status;
      $("pill-progress").textContent = `${matched_count} / ${total_fun_names} covered (${missing_count} left)`;

      const themeSel = $("theme-select");
      themeSel.innerHTML = "";
      themes.forEach((t) => {
        const opt = document.createElement("option");
        opt.value = t.id;
        opt.textContent = t.label;
        themeSel.appendChild(opt);
      });

      const savedTheme = (() => {
        try { return window.localStorage.getItem(THEME_STORAGE_KEY) || ""; } catch (_) { return ""; }
      })();
      const validIds = new Set(themes.map((t) => t.id));
      if (!state.selectedTheme) {
        if (savedTheme && validIds.has(savedTheme)) {
          state.selectedTheme = savedTheme;
        } else if (validIds.has("watercolor")) {
          state.selectedTheme = "watercolor";
        } else if (validIds.has(active_theme)) {
          state.selectedTheme = active_theme;
        } else if (themes.length) {
          state.selectedTheme = themes[0].id;
        }
      }
      if (state.selectedTheme && validIds.has(state.selectedTheme)) {
        themeSel.value = state.selectedTheme;
      }

      const pct = total_fun_names ? Math.round((matched_count / total_fun_names) * 100) : 0;
      $("progress-fill").style.width = `${pct}%`;
      rebuildDropdown(preferredName);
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

    async function saveAndNext() {
      const item = getCurrentItem();
      if (!item || !state.stagedDataUrl || state.saving) return;
      state.saving = true;
      const btn = $("btn-save-next");
      btn.disabled = true;
      btn.textContent = "Saving...";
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
        $("last-saved").textContent = `Last saved: ${data.team_name} → ${data.cache_key}.png (${kb} KB)`;
        await loadStatus(nextName);
        if ($("chk-auto-copy").checked && getCurrentItem()) {
          await copyCurrentPrompt(true);
          showToast(`💾 Saved "${item.name}" • 📋 Copied next: "${state.selectedName}"`);
        } else {
          showToast(`💾 Saved "${item.name}"!`);
        }
      } catch (err) {
        showToast(`⚠️ Save failed: ${err.message}`);
        btn.disabled = false;
      } finally {
        state.saving = false;
        btn.textContent = "💾 Save & Next";
      }
    }

    // Event wiring
    $("theme-select").addEventListener("change", () => {
      state.selectedTheme = $("theme-select").value;
      try { window.localStorage.setItem(THEME_STORAGE_KEY, state.selectedTheme); } catch (_) {}
      const item = getCurrentItem();
      if (item) {
        $("prompt-box").value = buildPromptText(item.name, $("visual-hint").value);
      }
      const label = $("theme-select").selectedOptions[0]?.textContent || state.selectedTheme;
      showToast(`Theme switched to ${label}`);
    });
    $("chk-missing-only").addEventListener("change", () => rebuildDropdown(state.selectedName));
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
    $("btn-save-next").addEventListener("click", saveAndNext);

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
