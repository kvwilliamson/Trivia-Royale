"""Tests for AI team mascot generation, normalization, disk caching, and SVG fallback."""

from __future__ import annotations

import asyncio
import base64
import io
from pathlib import Path
from types import SimpleNamespace

from PIL import Image

from src.ai import icon_service
from src.ai.icon_service import TeamIconService, build_fallback_svg, slugify_team_name
from src.config import ConfigManager


def _make_sample_png_b64(width: int = 128, height: int = 96, color: tuple[int, int, int] = (250, 180, 40)) -> str:
    img = Image.new("RGB", (width, height), color=color)
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return base64.b64encode(buf.getvalue()).decode("ascii")


def test_slugify_and_fallback_svg():
    s1 = slugify_team_name("Cat Ladies of Paris!")
    s2 = slugify_team_name("Cat Ladies of Paris!")
    assert s1 == s2
    assert s1.startswith("cat-ladies-of-paris-")

    svg_cats = build_fallback_svg("Cat Ladies of Paris", variant=0).decode("utf-8")
    assert "<svg" in svg_cats
    assert "🐱" in svg_cats
    assert "CL" in svg_cats

    svg_france = build_fallback_svg("Team France", variant=0).decode("utf-8")
    assert "🗼" in svg_france

    svg_var1 = build_fallback_svg("Cat Ladies of Paris", variant=1).decode("utf-8")
    assert svg_var1 != svg_cats


def test_team_icon_service_ai_generation_caching_and_reroll(tmp_path: Path, monkeypatch):
    env_file = tmp_path / ".env"
    env_file.write_text("GEMINI_API_KEY=fake-img-key\n", encoding="utf-8")
    cfg = ConfigManager(env_path=env_file, config_file=tmp_path / "cfg.json")
    icons_dir = tmp_path / "icons"
    svc = TeamIconService(cfg, icons_dir=icons_dir)

    calls = []

    class FakeInteractions:
        def create(self, **kwargs):
            calls.append(("interactions", kwargs.get("model"), len(calls)))
            b64 = _make_sample_png_b64(color=(40, 120, 240) if len(calls) == 1 else (220, 60, 180))
            return SimpleNamespace(output_image=SimpleNamespace(data=b64))

    monkeypatch.setattr(
        icon_service.genai,
        "Client",
        lambda api_key=None: SimpleNamespace(interactions=FakeInteractions(), models=SimpleNamespace()),
    )

    # First call hits AI, normalizes to 512x512 PNG, and persists to disk
    data1, mime1, src1 = asyncio.run(svc.get_or_generate_icon("Quiztopher Walken"))
    assert src1 == "ai"
    assert mime1 == "image/png"
    assert len(calls) == 1
    with Image.open(io.BytesIO(data1)) as out_img:
        assert out_img.size == (512, 512)

    # Second instance with empty memory cache hits disk cache (0 additional AI calls)
    svc2 = TeamIconService(cfg, icons_dir=icons_dir)
    data2, mime2, src2 = asyncio.run(svc2.get_or_generate_icon("Quiztopher Walken"))
    assert src2 == "ai"
    assert mime2 == "image/png"
    assert data2 == data1
    assert len(calls) == 1

    # force_regenerate=True calls AI again and updates cache
    data3, mime3, src3 = asyncio.run(svc2.get_or_generate_icon("Quiztopher Walken", force_regenerate=True))
    assert src3 == "ai"
    assert len(calls) == 2
    assert data3 != data1


def test_team_icon_service_generate_content_fallback_and_svg_fallback(tmp_path: Path, monkeypatch):
    env_file = tmp_path / ".env"
    env_file.write_text("GEMINI_API_KEY=fake-img-key\n", encoding="utf-8")
    cfg = ConfigManager(env_path=env_file, config_file=tmp_path / "cfg.json")
    svc = TeamIconService(cfg, icons_dir=tmp_path / "icons")

    b64_png = _make_sample_png_b64(64, 64, (10, 200, 120))

    class FakeInteractionsFail:
        def create(self, **kwargs):
            raise RuntimeError("interactions endpoint unavailable")

    class FakeModelsOK:
        def generate_content(self, **kwargs):
            return SimpleNamespace(
                candidates=[
                    SimpleNamespace(
                        content=SimpleNamespace(
                            parts=[SimpleNamespace(inline_data=SimpleNamespace(data=b64_png))]
                        )
                    )
                ]
            )

    monkeypatch.setattr(
        icon_service.genai,
        "Client",
        lambda api_key=None: SimpleNamespace(interactions=FakeInteractionsFail(), models=FakeModelsOK()),
    )

    data, mime, src = asyncio.run(svc.get_or_generate_icon("Astro Owls"))
    assert src == "ai"
    assert mime == "image/png"
    with Image.open(io.BytesIO(out_img_data := data)) as out_img:
        assert out_img.size == (512, 512)

    # When disabled in settings, returns crisp SVG fallback without calling API
    cfg.update({"enable_team_icons": False})
    svg_data, svg_mime, svg_src = asyncio.run(svc.get_or_generate_icon("Brand New Team"))
    assert svg_src == "fallback"
    assert svg_mime == "image/svg+xml"
    assert b"<svg" in svg_data


def test_team_icon_service_fuzzy_match_reuses_saved_mascot(tmp_path: Path, monkeypatch):
    env_file = tmp_path / ".env"
    env_file.write_text("GEMINI_API_KEY=fake-img-key\n", encoding="utf-8")
    cfg = ConfigManager(env_path=env_file, config_file=tmp_path / "cfg.json")
    icons_dir = tmp_path / "icons"
    svc = TeamIconService(cfg, icons_dir=icons_dir)

    b64_png = _make_sample_png_b64(64, 64, (200, 120, 40))
    calls = []

    class FakeInteractions:
        def create(self, **kwargs):
            calls.append(kwargs.get("input", ""))
            return SimpleNamespace(output_image=SimpleNamespace(data=b64_png))

    monkeypatch.setattr(
        icon_service.genai,
        "Client",
        lambda api_key=None: SimpleNamespace(interactions=FakeInteractions()),
    )

    data1, mime1, src1 = asyncio.run(svc.get_or_generate_icon("Factastic Four", theme="vintage_pub"))
    assert src1 == "ai"
    assert mime1 == "image/png"
    assert len(calls) == 1

    # Fresh service instance + slight spelling variation should fuzzy-match saved PNG
    svc2 = TeamIconService(cfg, icons_dir=icons_dir)
    data2, mime2, src2 = asyncio.run(svc2.get_or_generate_icon("Fantastic Four", theme="vintage_pub"))
    assert src2 == "ai"
    assert mime2 == "image/png"
    assert data2 == data1
    assert len(calls) == 1


def test_custom_mascot_prompt_pins_to_team_name_and_library_lists_builtins(tmp_path: Path, monkeypatch):
    env_file = tmp_path / ".env"
    env_file.write_text("GEMINI_API_KEY=fake-img-key\n", encoding="utf-8")
    cfg = ConfigManager(env_path=env_file, config_file=tmp_path / "cfg.json")
    icons_dir = tmp_path / "icons"
    svc = TeamIconService(cfg, icons_dir=icons_dir)

    b64_man = _make_sample_png_b64(64, 64, (30, 90, 210))
    prompts_sent = []

    class FakeInteractions:
        def create(self, **kwargs):
            prompts_sent.append(kwargs.get("input", ""))
            return SimpleNamespace(output_image=SimpleNamespace(data=b64_man))

    monkeypatch.setattr(
        icon_service.genai,
        "Client",
        lambda api_key=None: SimpleNamespace(interactions=FakeInteractions()),
    )

    # Generate using custom description ("bearded man in sunglasses") while keeping team name "Kelly"
    data1, mime1, src1 = asyncio.run(
        svc.get_or_generate_icon("Kelly", prompt="bearded man in sunglasses", theme="vintage_pub")
    )
    assert src1 == "ai"
    assert mime1 == "image/png"
    assert len(prompts_sent) == 1
    assert "bearded man in sunglasses" in prompts_sent[0]

    # Subsequent lookup for plain "Kelly" (no prompt) returns the pinned custom mascot (0 new API calls)
    svc2 = TeamIconService(cfg, icons_dir=icons_dir)
    data2, mime2, src2 = asyncio.run(svc2.get_or_generate_icon("Kelly", theme="vintage_pub"))
    assert src2 == "ai"
    assert mime2 == "image/png"
    assert data2 == data1
    assert len(prompts_sent) == 1

    # Built-in library & assignment
    lib = svc2.list_library()
    assert len(lib["builtins"]) == 15
    assert any(item["prompt"] == "bearded man in sunglasses" for item in lib["saved"])

    assigned = svc2.assign_team_mascot("Kelly", builtin_id="cool-maverick")
    assert assigned is not None
    assert assigned["id"] == "cool-maverick"

    data3, mime3, src3 = asyncio.run(svc2.get_or_generate_icon("Kelly"))
    assert src3 == "builtin"
    assert mime3 == "image/png"
    assert len(data3) > 100
    assert svc2.get_last_icon_ref("Kelly") == ("builtin", "cool-maverick")

    # Reverting or pinning cache entry exposes cache kind & id
    reverted = svc2.assign_team_mascot("Kelly", cache_key=lib["saved"][0]["cache_key"], prompt="bearded man in sunglasses")
    assert reverted is not None
    data4, _mime4, src4 = asyncio.run(svc2.get_or_generate_icon("Kelly"))
    assert src4 == "ai"
    assert data4 == data1
    assert svc2.get_last_icon_ref("Kelly") == ("cache", lib["saved"][0]["cache_key"])


def test_concurrent_requests_for_same_team_coalesce_to_single_ai_call(tmp_path: Path, monkeypatch):
    import time

    env_file = tmp_path / ".env"
    env_file.write_text("GEMINI_API_KEY=fake-key\n", encoding="utf-8")
    cfg = ConfigManager(env_path=env_file, config_file=tmp_path / "cfg.json")
    svc = TeamIconService(cfg, icons_dir=tmp_path / "icons")

    calls = 0
    fake_png = b"\x89PNG\r\n\x1a\n" + b"\x00" * 64

    def _slow_gen(self, subject: str, variant: int, theme: str = "vintage_pub") -> bytes:
        nonlocal calls
        calls += 1
        time.sleep(0.15)
        return fake_png

    monkeypatch.setattr(TeamIconService, "_generate_ai_icon_sync", _slow_gen)

    async def _run_three():
        return await asyncio.gather(
            svc.get_or_generate_icon("Woodstocks"),
            svc.get_or_generate_icon("Woodstocks"),
            svc.get_or_generate_icon("Woodstocks"),
        )

    results = asyncio.run(_run_three())
    assert calls == 1
    assert all(data == fake_png and src == "ai" for data, _mime, src in results)


def test_cross_team_mascot_reuse_and_strict_no_text_prompt(tmp_path: Path, monkeypatch):
    env_file = tmp_path / ".env"
    env_file.write_text("GEMINI_API_KEY=fake-key\n", encoding="utf-8")
    cfg = ConfigManager(env_path=env_file, config_file=tmp_path / "cfg.json")
    icons_dir = tmp_path / "icons"
    svc = TeamIconService(cfg, icons_dir=icons_dir)

    # 1. Verify future image prompts strictly forbid text/names/banners/typography
    for theme_id in ("vintage_pub", "comic_book", "sports_vector", "oil_painting"):
        prompt = svc._build_icon_prompt("Kelly", 0, theme=theme_id)
        low = prompt.lower()
        assert "zero text" in low
        assert "never write or spell" in low
        assert "no text" in low or "not include any text" in low
        assert "cover illustration" not in low

    # 2. Kelly generates a saved mascot
    kelly_png = b"\x89PNG\r\n\x1a\n" + b"\x11" * 64
    calls = 0

    def _fake_gen(self, subject: str, variant: int, theme: str = "vintage_pub") -> bytes:
        nonlocal calls
        calls += 1
        return kelly_png

    monkeypatch.setattr(TeamIconService, "_generate_ai_icon_sync", _fake_gen)

    data_kelly, _, src_kelly = asyncio.run(svc.get_or_generate_icon("Kelly"))
    assert src_kelly == "ai" and data_kelly == kelly_png and calls == 1

    # 3. Jeff browses saved library and picks Kelly's mascot (0 new AI calls)
    lib = svc.list_library()
    assert len(lib["saved"]) == 1
    kelly_cache_key = lib["saved"][0]["cache_key"]

    assigned = svc.assign_team_mascot("Jeff", cache_key=kelly_cache_key)
    assert assigned is not None
    assert assigned["id"] == kelly_cache_key

    # Fresh service reload: both Kelly and Jeff independently resolve to Kelly's saved PNG with 0 AI calls
    svc2 = TeamIconService(cfg, icons_dir=icons_dir)
    monkeypatch.setattr(
        TeamIconService,
        "_generate_ai_icon_sync",
        lambda *a, **k: (_ for _ in ()).throw(AssertionError("No AI call expected")),
    )
    d_jeff, _, s_jeff = asyncio.run(svc2.get_or_generate_icon("Jeff"))
    d_kelly2, _, s_kelly2 = asyncio.run(svc2.get_or_generate_icon("Kelly"))
    assert s_jeff == "ai" and d_jeff == kelly_png
    assert s_kelly2 == "ai" and d_kelly2 == kelly_png

    # Reassigning Jeff later never overwrites Kelly's saved mascot
    svc2.assign_team_mascot("Jeff", builtin_id="wise-owl")
    d_jeff2, _, s_jeff2 = asyncio.run(svc2.get_or_generate_icon("Jeff"))
    d_kelly3, _, s_kelly3 = asyncio.run(svc2.get_or_generate_icon("Kelly"))
    assert s_jeff2 == "builtin" and d_jeff2 != kelly_png
    assert s_kelly3 == "ai" and d_kelly3 == kelly_png


def test_live_mode_transient_fallback_not_cached_and_fuzzy_icon_ref_preserved(
    tmp_path: Path, monkeypatch
):
    env_file = tmp_path / ".env"
    env_file.write_text("GEMINI_API_KEY=fake-key\n", encoding="utf-8")
    cfg = ConfigManager(env_path=env_file, config_file=tmp_path / "config.json")
    icons_dir = tmp_path / "icons_transient"
    svc = TeamIconService(cfg, icons_dir=icons_dir)

    png_bytes = b"\x89PNG\r\n\x1a\n" + b"\x22" * 64
    attempts = 0

    def _flaky_gen(self, subject: str, variant: int, theme: str = "vintage_pub") -> bytes:
        nonlocal attempts
        attempts += 1
        if attempts == 1:
            raise RuntimeError("transient network error")
        return png_bytes

    monkeypatch.setattr(TeamIconService, "_generate_ai_icon_sync", _flaky_gen)

    # First call falls back to SVG without poisoning _mem_cache
    _d1, mime1, src1 = asyncio.run(svc.get_or_generate_icon("Cosmic Owls"))
    assert src1 == "fallback" and mime1 == "image/svg+xml"

    # Second call retries AI and succeeds
    d2, mime2, src2 = asyncio.run(svc.get_or_generate_icon("Cosmic Owls"))
    assert src2 == "ai" and mime2 == "image/png" and d2 == png_bytes and attempts == 2

    # Fuzzy match preserves resolved disk cache key on repeated lookups
    _df1, _, sf1 = asyncio.run(svc.get_or_generate_icon("Cosmik Owls"))
    kind1, id1 = svc.get_last_icon_ref("Cosmik Owls")
    _df2, _, sf2 = asyncio.run(svc.get_or_generate_icon("Cosmik Owls"))
    kind2, id2 = svc.get_last_icon_ref("Cosmik Owls")
    assert sf1 == "ai" and sf2 == "ai"
    assert kind1 == "cache" and kind2 == "cache" and id1 == id2 and svc._disk_path(id2).exists()


def test_delete_cached_and_builtin_mascots(tmp_path: Path, monkeypatch):
    env_file = tmp_path / ".env"
    env_file.write_text("GEMINI_API_KEY=fake-key\n", encoding="utf-8")
    cfg = ConfigManager(env_path=env_file, config_file=tmp_path / "config.json")
    icons_dir = tmp_path / "icons_delete"
    svc = TeamIconService(cfg, icons_dir=icons_dir)

    png_bytes = b"\x89PNG\r\n\x1a\n" + b"\x33" * 64
    monkeypatch.setattr(TeamIconService, "_generate_ai_icon_sync", lambda *a, **k: png_bytes)

    # Create and assign a saved AI mascot
    _data, _mime, src = asyncio.run(svc.get_or_generate_icon("Delete Me Team"))
    assert src == "ai"
    lib_before = svc.list_library()
    assert len(lib_before["saved"]) == 1
    c_key = lib_before["saved"][0]["cache_key"]
    svc.assign_team_mascot("Other Team", cache_key=c_key)

    # Delete saved AI mascot -> removed from disk, index, assignments, and library
    assert svc.delete_cached_icon(c_key) is True
    assert svc.delete_cached_icon(c_key) is False
    assert not svc._disk_path(c_key).exists()
    assert svc.get_cached_icon(c_key) is None
    assert svc.list_library()["saved"] == []
    assert svc._read_assignments() == {}

    # Delete a built-in Studio Mascot -> hidden from library & assignments cleared
    svc.assign_team_mascot("Brew Crew", builtin_id="pirate-captain")
    assert svc.delete_builtin_icon("pirate-captain") is True
    assert svc.delete_builtin_icon("pirate-captain") is False
    assert svc.delete_builtin_icon("nonexistent-id") is False
    assert svc.get_builtin_icon("pirate-captain") is None
    builtin_ids = [m["id"] for m in svc.list_library()["builtins"]]
    assert "pirate-captain" not in builtin_ids
    assert len(builtin_ids) == 14
    assert svc._read_assignments() == {}

    # Zero-Token Mode rotation never serves the deleted built-in mascot
    cfg.update({"zero_token_mode": True})
    for i in range(20):
        _d, _m, s = asyncio.run(svc.get_or_generate_icon(f"Zero Team {i}"))
        assert s == "builtin"
        assert svc.get_last_icon_ref(f"Zero Team {i}")[1] != "pirate-captain"


def test_preview_and_save_fun_mascot_and_zero_token_block(tmp_path: Path, monkeypatch):
    import pytest

    env_file = tmp_path / ".env"
    env_file.write_text("GEMINI_API_KEY=fake-key\n", encoding="utf-8")
    cfg = ConfigManager(env_path=env_file, config_file=tmp_path / "config.json")
    icons_dir = tmp_path / "icons_preview"
    svc = TeamIconService(cfg, icons_dir=icons_dir)

    png_bytes = b"\x89PNG\r\n\x1a\n" + b"\x44" * 64
    monkeypatch.setattr(TeamIconService, "_generate_ai_icon_sync", lambda *a, **k: png_bytes)

    # Preview generates image in memory without writing to disk or library
    preview = asyncio.run(svc.generate_preview("Mordor Walkers", theme="vintage_pub"))
    assert preview["preview_id"]
    assert preview["team_name"] == "Mordor Walkers"
    assert preview["data_url"].startswith("data:image/png;base64,")
    assert svc.list_library()["saved"] == []

    # Saving commits the preview to disk, index.json, and assignments
    saved = svc.save_preview(preview["preview_id"])
    assert saved is not None
    assert saved["team_name"] == "Mordor Walkers"
    assert svc._disk_path(saved["cache_key"]).exists()
    lib = svc.list_library()
    assert any(item["cache_key"] == saved["cache_key"] for item in lib["saved"])
    assert lib["assignments"].get("mordor walkers") == saved["cache_key"]

    # Re-saving the same preview_id returns None (consumed)
    assert svc.save_preview(preview["preview_id"]) is None

    # Zero-Token Mode strictly blocks preview generation
    cfg.update({"zero_token_mode": True})
    with pytest.raises(PermissionError):
        asyncio.run(svc.generate_preview("The Smart Alecks"))


def test_cross_theme_exact_slug_cache_reuse_and_force_override(tmp_path: Path, monkeypatch):
    env_file = tmp_path / ".env"
    env_file.write_text("GEMINI_API_KEY=fake-key\n", encoding="utf-8")
    cfg = ConfigManager(env_path=env_file, config_file=tmp_path / "cfg.json")
    icons_dir = tmp_path / "icons_cross_theme"
    svc = TeamIconService(cfg, icons_dir=icons_dir)

    vintage_png = b"\x89PNG\r\n\x1a\n" + b"\x55" * 64
    clay_png = b"\x89PNG\r\n\x1a\n" + b"\x66" * 64
    ai_calls: list[tuple[str, str]] = []

    def _fake_gen(self, subject: str, variant: int, theme: str = "vintage_pub") -> bytes:
        ai_calls.append((subject, theme))
        return vintage_png if theme == "vintage_pub" else clay_png

    monkeypatch.setattr(TeamIconService, "_generate_ai_icon_sync", _fake_gen)

    # First generation under vintage_pub writes disk cache without pinning assignments.json
    d1, mime1, src1 = asyncio.run(
        svc.get_or_generate_icon("Quiztopher Walken", force_regenerate=False, theme="vintage_pub")
    )
    assert src1 == "ai" and mime1 == "image/png" and d1 == vintage_png
    assert ai_calls == [("Quiztopher Walken", "vintage_pub")]
    assert svc._read_assignments() == {}

    # Fresh service with active theme switched to clay_3d reuses vintage_pub PNG with 0 AI calls
    cfg.update({"mascot_theme": "clay_3d"})
    svc2 = TeamIconService(cfg, icons_dir=icons_dir)
    d2, mime2, src2 = asyncio.run(
        svc2.get_or_generate_icon("Quiztopher Walken", force_regenerate=False, theme="clay_3d")
    )
    vintage_key = f"{slugify_team_name('Quiztopher Walken')}__vintage_pub"
    assert src2 == "ai" and mime2 == "image/png" and d2 == vintage_png
    assert ai_calls == [("Quiztopher Walken", "vintage_pub")]
    assert svc2.get_last_icon_ref("Quiztopher Walken", "clay_3d") == ("cache", vintage_key)

    # Explicit force_regenerate=True generates fresh artwork in clay_3d and updates subsequent lookups
    d3, mime3, src3 = asyncio.run(
        svc2.get_or_generate_icon("Quiztopher Walken", force_regenerate=True, theme="clay_3d")
    )
    clay_key = f"{slugify_team_name('Quiztopher Walken')}__clay_3d"
    assert src3 == "ai" and mime3 == "image/png" and d3 == clay_png
    assert ai_calls == [("Quiztopher Walken", "vintage_pub"), ("Quiztopher Walken", "clay_3d")]
    assert svc2.get_last_icon_ref("Quiztopher Walken", "clay_3d") == ("cache", clay_key)

    # Reloaded service now serves the newly generated clay_3d mascot with 0 additional AI calls
    svc3 = TeamIconService(cfg, icons_dir=icons_dir)
    d4, _, src4 = asyncio.run(
        svc3.get_or_generate_icon("Quiztopher Walken", force_regenerate=False, theme="clay_3d")
    )
    assert src4 == "ai" and d4 == clay_png
    assert len(ai_calls) == 2


def test_passive_lookup_uses_builtin_bank_without_calling_ai(tmp_path: Path, monkeypatch):
    env_file = tmp_path / ".env"
    env_file.write_text("GEMINI_API_KEY=fake-img-key\n", encoding="utf-8")
    cfg = ConfigManager(env_path=env_file, config_file=tmp_path / "cfg.json")
    svc = TeamIconService(cfg, icons_dir=tmp_path / "icons")

    ai_calls = []

    def fake_ai(subject, variant, theme="vintage_pub"):
        ai_calls.append((subject, theme))
        return base64.b64decode(_make_sample_png_b64(color=(90, 180, 240)))

    monkeypatch.setattr(svc, "_generate_ai_icon_sync", fake_ai)

    # Passive lookup (allow_ai_generate=False) pulls from built-in mascot bank with 0 AI calls
    data1, mime1, src1 = asyncio.run(
        svc.get_or_generate_icon("Brand New Custom Squad", allow_ai_generate=False)
    )
    assert src1 == "builtin"
    assert mime1 in ("image/png", "image/webp", "image/svg+xml")
    assert len(data1) > 100
    assert ai_calls == []

    # Explicit Generate (allow_ai_generate=True) calls AI and caches to disk
    data2, mime2, src2 = asyncio.run(
        svc.get_or_generate_icon(
            "Brand New Custom Squad", force_regenerate=True, allow_ai_generate=True
        )
    )
    assert src2 == "ai"
    assert mime2 == "image/png"
    assert len(ai_calls) == 1

    # Subsequent passive lookup reuses the cached AI mascot with 0 additional AI calls
    data3, mime3, src3 = asyncio.run(
        svc.get_or_generate_icon("Brand New Custom Squad", allow_ai_generate=False)
    )
    assert src3 == "ai"
    assert mime3 == "image/png"
    assert data3 == data2
    assert len(ai_calls) == 1
