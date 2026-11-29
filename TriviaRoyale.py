# -*- coding: utf-8 -*-
"""Trivia Royale 2.0 launcher — starts the local FastAPI server and opens the browser UI."""

from __future__ import annotations

import argparse
import logging
import socket
import threading
import time
import urllib.request
import webbrowser

import uvicorn

from src.config import ConfigManager
from src.web.app import create_app


def find_available_port(host: str, preferred_port: int, max_attempts: int = 20) -> int:
    """Return preferred_port if free, otherwise the next available port on host."""
    for offset in range(max_attempts):
        candidate = preferred_port + offset
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            try:
                sock.bind((host, candidate))
                return candidate
            except OSError:
                continue
    return preferred_port


def _open_browser_when_ready(url: str) -> None:
    health_url = f"{url}/api/health"
    for _ in range(40):
        try:
            with urllib.request.urlopen(health_url, timeout=0.5) as resp:
                if resp.status == 200:
                    webbrowser.open(url)
                    return
        except Exception:
            time.sleep(0.15)
    webbrowser.open(url)


def main() -> None:
    parser = argparse.ArgumentParser(description="Launch Trivia Royale 2.0")
    parser.add_argument("--host", default="127.0.0.1", help="Host interface to bind")
    parser.add_argument("--port", type=int, default=8765, help="Preferred HTTP port")
    parser.add_argument(
        "--no-browser",
        action="store_true",
        help="Start server without automatically opening a browser window",
    )
    args = parser.parse_args()

    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    )

    cfg = ConfigManager()
    port = find_available_port(args.host, args.port)
    url = f"http://{args.host}:{port}"

    print("=" * 60)
    print("  TRIVIA ROYALE 2.0  |  Broadcast Edition")
    print("=" * 60)
    print(f"  Studio URL      : {url}")
    print(f"  Primary AI      : {cfg.settings.primary_provider} ({cfg.settings.gemini_model if cfg.settings.primary_provider == 'gemini' else cfg.settings.mistral_model})")
    print(f"  Search Grounding: {'Enabled' if cfg.settings.use_search_grounding else 'Disabled'}")
    print(f"  Default Voice   : {cfg.settings.tts_engine}")
    print(f"  API Keys Ready  : Gemini={'Yes' if cfg.gemini_api_key else 'No'}, Mistral={'Yes' if cfg.mistral_api_key else 'No'}")
    print("  Press Ctrl+C to close the studio.")
    print("=" * 60)

    if not args.no_browser:
        threading.Thread(
            target=_open_browser_when_ready, args=(url,), daemon=True
        ).start()

    app = create_app(config_manager=cfg)
    uvicorn.run(app, host=args.host, port=port, log_level="warning")


if __name__ == "__main__":
    main()
