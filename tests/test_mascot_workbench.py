"""Tests for the Fun Mascot Workbench API, audit metadata, and overwrite flow."""

from __future__ import annotations

import base64
import io
from pathlib import Path

from fastapi.testclient import TestClient
from PIL import Image

from scripts.fun_mascot_tool import load_fun_team_groups
from scripts.mascot_workbench import create_workbench_app
from src.ai.icon_service import TeamIconService, slugify_team_name
from src.config import ConfigManager


def _make_png_bytes(color: tuple[int, int, int], size: tuple[int, int] = (128, 128)) -> bytes:
    img = Image.new("RGB", size, color=color)
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


def _make_png_data_url(color: tuple[int, int, int], size: tuple[int, int] = (128, 128)) -> str:
    b64 = base64.b64encode(_make_png_bytes(color, size=size)).decode("ascii")
    return f"data:image/png;base64,{b64}"


def _make_isolated_env(tmp_path: Path) -> tuple[ConfigManager, Path]:
    env_file = tmp_path / ".env"
    env_file.write_text("", encoding="utf-8")
    cfg = ConfigManager(env_path=env_file, config_file=tmp_path / "cfg.json")
    icons_dir = tmp_path / "team_icons"
    icons_dir.mkdir(parents=True, exist_ok=True)
    return cfg, icons_dir


def _all_fun_names() -> list[str]:
    groups = load_fun_team_groups()
    return [name for names in groups.values() for name in names]


def test_workbench_status_reports_all_201_names_and_match_metadata(tmp_path: Path):
    cfg, icons_dir = _make_isolated_env(tmp_path)
    svc = TeamIconService(cfg, icons_dir=icons_dir)
    fun_names = _all_fun_names()
    assert len(fun_names) == 201

    name_exact_active, name_exact_other, name_assigned, name_missing = fun_names[:4]

    # 1. Exact active theme PNG (no explicit assignment)
    key_active = f"{slugify_team_name(name_exact_active)}__watercolor"
    svc._write_disk_cache(key_active, _make_png_bytes((30, 140, 220)))

    # 2. Exact other theme PNG (no explicit assignment)
    key_other = f"{slugify_team_name(name_exact_other)}__comic_book"
    svc._write_disk_cache(key_other, _make_png_bytes((220, 120, 40)))

    # 3. Assigned PNG under a different theme
    key_assigned = f"{slugify_team_name(name_assigned)}__oil_painting"
    svc._write_disk_cache(key_assigned, _make_png_bytes((80, 190, 90)))
    svc.assign_team_mascot(name_assigned, cache_key=key_assigned)

    app = create_workbench_app(
        theme_override="watercolor",
        icons_dir=icons_dir,
        config_manager=cfg,
    )
    client = TestClient(app)

    res = client.get("/api/status", params={"theme": "watercolor"})
    assert res.status_code == 200
    data = res.json()
    assert data["active_theme"] == "watercolor"
    assert data["total_fun_names"] == 201
    assert data["matched_count"] == 3
    assert data["missing_count"] == 198
    assert len(data["items"]) == 201

    by_name = {it["name"]: it for it in data["items"]}

    item_active = by_name[name_exact_active]
    assert item_active["covered"] is True
    assert item_active["match_type"] == "exact_active_theme"
    assert item_active["theme"] == "watercolor"
    assert item_active["cache_key"] == key_active
    assert item_active["existing_url"].startswith(f"/api/existing/{key_active}?v=")

    item_other = by_name[name_exact_other]
    assert item_other["covered"] is True
    assert item_other["match_type"] == "exact_other_theme"
    assert item_other["theme"] == "comic_book"
    assert item_other["cache_key"] == key_other
    assert item_other["existing_url"].startswith(f"/api/existing/{key_other}?v=")

    item_assigned = by_name[name_assigned]
    assert item_assigned["covered"] is True
    assert item_assigned["match_type"] == "assigned"
    assert item_assigned["theme"] == "oil_painting"
    assert item_assigned["cache_key"] == key_assigned
    assert item_assigned["existing_url"].startswith(f"/api/existing/{key_assigned}?v=")

    item_missing = by_name[name_missing]
    assert item_missing["covered"] is False
    assert item_missing["match_type"] == "missing"
    assert item_missing["theme"] == ""
    assert item_missing["cache_key"] == ""
    assert item_missing["existing_url"] == ""
    assert name_missing in item_missing["default_prompt"]

    # Existing image endpoint returns PNG with strict no-cache headers
    img_res = client.get(item_active["existing_url"])
    assert img_res.status_code == 200
    assert img_res.headers["content-type"] == "image/png"
    cache_hdr = img_res.headers.get("cache-control", "").lower()
    assert "no-store" in cache_hdr and "no-cache" in cache_hdr
    with Image.open(io.BytesIO(img_res.content)) as im:
        assert im.size == (128, 128)


def test_workbench_save_overwrites_existing_and_busts_preview_cache(tmp_path: Path):
    cfg, icons_dir = _make_isolated_env(tmp_path)
    fun_name = _all_fun_names()[0]

    app = create_workbench_app(
        theme_override="watercolor",
        icons_dir=icons_dir,
        config_manager=cfg,
    )
    client = TestClient(app)

    # First save (blue)
    r1 = client.post(
        "/api/save",
        json={
            "team_name": fun_name,
            "image_data_url": _make_png_data_url((20, 90, 230)),
            "trim_margin": 0.0,
            "theme": "watercolor",
        },
    )
    assert r1.status_code == 200
    d1 = r1.json()
    assert d1["saved"] is True
    assert d1["overwrote"] is False
    assert d1["theme"] == "watercolor"
    assert d1["match_type"] == "assigned"
    assert d1["url"].startswith(f"/api/existing/{d1['cache_key']}?v=")

    status1 = client.get("/api/status", params={"theme": "watercolor"}).json()
    assert status1["matched_count"] == 1
    assert status1["missing_count"] == 200
    item1 = next(it for it in status1["items"] if it["name"] == fun_name)
    assert item1["covered"] is True
    assert item1["cache_key"] == d1["cache_key"]
    url1 = item1["existing_url"]

    img1_res = client.get(url1)
    assert img1_res.status_code == 200
    with Image.open(io.BytesIO(img1_res.content)) as im1:
        assert im1.size == (512, 512)
        px1 = im1.convert("RGB").getpixel((256, 256))
        assert px1[2] > 200 and px1[0] < 60

    # Second save overwrites the same fun name + theme with red
    r2 = client.post(
        "/api/save",
        json={
            "team_name": fun_name,
            "image_data_url": _make_png_data_url((235, 35, 35)),
            "trim_margin": 0.0,
            "theme": "watercolor",
        },
    )
    assert r2.status_code == 200
    d2 = r2.json()
    assert d2["saved"] is True
    assert d2["overwrote"] is True
    assert d2["cache_key"] == d1["cache_key"]
    assert d2["version"] != d1["version"]
    assert d2["url"] != d1["url"]

    status2 = client.get("/api/status", params={"theme": "watercolor"}).json()
    assert status2["matched_count"] == 1
    assert status2["missing_count"] == 200
    item2 = next(it for it in status2["items"] if it["name"] == fun_name)
    assert item2["existing_url"] != url1

    img2_res = client.get(item2["existing_url"])
    assert img2_res.status_code == 200
    with Image.open(io.BytesIO(img2_res.content)) as im2:
        assert im2.size == (512, 512)
        px2 = im2.convert("RGB").getpixel((256, 256))
        assert px2[0] > 200 and px2[2] < 60

    # Verify index has no duplicate entries for cache_key and assignment points to it
    svc = TeamIconService(cfg, icons_dir=icons_dir)
    matching_index = [e for e in svc._read_index() if e.get("cache_key") == d2["cache_key"]]
    assert len(matching_index) == 1
    assert matching_index[0]["name"] == fun_name
    assert matching_index[0]["theme"] == "watercolor"


def test_workbench_save_regenerates_existing_fun_name_under_different_theme(tmp_path: Path):
    cfg, icons_dir = _make_isolated_env(tmp_path)
    fun_name = _all_fun_names()[5]

    app = create_workbench_app(
        theme_override="watercolor",
        icons_dir=icons_dir,
        config_manager=cfg,
    )
    client = TestClient(app)

    # Save initially under watercolor
    r1 = client.post(
        "/api/save",
        json={
            "team_name": fun_name,
            "image_data_url": _make_png_data_url((40, 180, 70)),
            "trim_margin": 0.0,
            "theme": "watercolor",
        },
    )
    assert r1.status_code == 200
    key_wc = r1.json()["cache_key"]
    assert key_wc.endswith("__watercolor")

    # Regenerate & overwrite assignment under comic_book
    r2 = client.post(
        "/api/save",
        json={
            "team_name": fun_name,
            "image_data_url": _make_png_data_url((240, 210, 30)),
            "trim_margin": 0.0,
            "theme": "comic_book",
        },
    )
    assert r2.status_code == 200
    d2 = r2.json()
    assert d2["theme"] == "comic_book"
    assert d2["cache_key"].endswith("__comic_book")
    assert d2["cache_key"] != key_wc

    # Status immediately reflects the newly assigned comic_book mascot
    status = client.get("/api/status", params={"theme": "comic_book"}).json()
    assert status["matched_count"] == 1
    item = next(it for it in status["items"] if it["name"] == fun_name)
    assert item["covered"] is True
    assert item["match_type"] == "assigned"
    assert item["theme"] == "comic_book"
    assert item["cache_key"] == d2["cache_key"]

    img_res = client.get(item["existing_url"])
    assert img_res.status_code == 200
    with Image.open(io.BytesIO(img_res.content)) as im:
        px = im.convert("RGB").getpixel((256, 256))
        assert px[0] > 200 and px[1] > 180 and px[2] < 80


def test_workbench_all_201_covered_and_ui_shell(tmp_path: Path):
    cfg, icons_dir = _make_isolated_env(tmp_path)
    svc = TeamIconService(cfg, icons_dir=icons_dir)
    sample_png = _make_png_bytes((120, 90, 200), size=(32, 32))

    for name in _all_fun_names():
        key = f"{slugify_team_name(name)}__watercolor"
        svc._write_disk_cache(key, sample_png)

    app = create_workbench_app(
        theme_override="watercolor",
        icons_dir=icons_dir,
        config_manager=cfg,
    )
    client = TestClient(app)

    status = client.get("/api/status", params={"theme": "watercolor"}).json()
    assert status["total_fun_names"] == 201
    assert status["matched_count"] == 201
    assert status["missing_count"] == 0
    assert all(
        it["covered"]
        and it["match_type"] == "exact_active_theme"
        and it["theme"] == "watercolor"
        and it["cache_key"]
        and it["existing_url"]
        for it in status["items"]
    )

    html_res = client.get("/")
    assert html_res.status_code == 200
    body = html_res.text
    for token in (
        'id="filter-all"',
        'id="filter-missing"',
        'id="filter-saved"',
        'id="filter-regen"',
        'id="fun-sort"',
        'value="regen_first"',
        'id="fun-search"',
        'id="meta-fun-name"',
        'id="meta-match-type"',
        'id="meta-saved-theme"',
        'id="meta-cache-key"',
        'id="btn-save"',
        'id="btn-save-next"',
        'id="btn-open-zoom"',
        'id="btn-toggle-regen"',
        'id="modal-mascot-zoom"',
        'id="mascot-zoom-img"',
        'id="mascot-zoom-name"',
        'id="btn-zoom-prev"',
        'id="btn-zoom-next"',
        'id="btn-zoom-toggle-regen"',
        'id="btn-zoom-mark-next"',
        'min(620px, 68vh, 80vw)',
        'missing_count === 0 ? "all" : "missing"',
    ):
        assert token in body


def test_workbench_regen_queue_persists_and_clears_on_save(tmp_path: Path):
    cfg, icons_dir = _make_isolated_env(tmp_path)
    fun_a, fun_b = _all_fun_names()[:2]

    app1 = create_workbench_app(
        theme_override="watercolor",
        icons_dir=icons_dir,
        config_manager=cfg,
    )
    client1 = TestClient(app1)

    # Initially zero items marked for regeneration
    s0 = client1.get("/api/status", params={"theme": "watercolor"}).json()
    assert s0["regen_count"] == 0
    assert all(it["needs_regen"] is False for it in s0["items"])

    # Mark two fun names for regeneration
    r_mark_a = client1.post("/api/regen-flag", json={"team_name": fun_a, "needs_regen": True})
    assert r_mark_a.status_code == 200
    assert r_mark_a.json()["needs_regen"] is True
    assert r_mark_a.json()["regen_count"] == 1

    r_mark_b = client1.post("/api/regen-flag", json={"team_name": fun_b})
    assert r_mark_b.status_code == 200
    assert r_mark_b.json()["needs_regen"] is True
    assert r_mark_b.json()["regen_count"] == 2

    # Fresh app instance reads persisted regen_queue.json
    app2 = create_workbench_app(
        theme_override="watercolor",
        icons_dir=icons_dir,
        config_manager=cfg,
    )
    client2 = TestClient(app2)

    s1 = client2.get("/api/status", params={"theme": "watercolor"}).json()
    assert s1["regen_count"] == 2
    by_name1 = {it["name"]: it for it in s1["items"]}
    assert by_name1[fun_a]["needs_regen"] is True
    assert by_name1[fun_b]["needs_regen"] is True

    # Regenerating & saving fun_a automatically clears its needs_regen flag
    save_res = client2.post(
        "/api/save",
        json={
            "team_name": fun_a,
            "image_data_url": _make_png_data_url((180, 50, 210)),
            "trim_margin": 0.0,
            "theme": "watercolor",
        },
    )
    assert save_res.status_code == 200
    save_data = save_res.json()
    assert save_data["cleared_regen_flag"] is True
    assert save_data["regen_count"] == 1

    s2 = client2.get("/api/status", params={"theme": "watercolor"}).json()
    assert s2["regen_count"] == 1
    by_name2 = {it["name"]: it for it in s2["items"]}
    assert by_name2[fun_a]["needs_regen"] is False
    assert by_name2[fun_b]["needs_regen"] is True

    # Manual toggle unmarks fun_b
    r_unmark_b = client2.post("/api/regen-flag", json={"team_name": fun_b})
    assert r_unmark_b.status_code == 200
    assert r_unmark_b.json()["needs_regen"] is False
    assert r_unmark_b.json()["regen_count"] == 0

