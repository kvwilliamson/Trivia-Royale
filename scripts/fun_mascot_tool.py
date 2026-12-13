#!/usr/bin/env python3
"""Audit (and later batch-generate) saved AI mascots for all 201 fun team names."""

from __future__ import annotations

import argparse
import difflib
import io
import json
import re
import shutil
import sys
from pathlib import Path
from typing import Any, Optional

from PIL import Image

REPO_ROOT = Path(__file__).resolve().parent.parent
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from src.ai.icon_service import (
    MASCOT_THEME_PROMPTS,
    TeamIconService,
    _assignment_key,
    _normalize_fuzzy_name,
    _normalize_png,
    slugify_team_name,
)
from src.config import ConfigManager, DEFAULT_MASCOT_THEME

APP_JS_PATH = REPO_ROOT / "src" / "web" / "static" / "app.js"
DEFAULT_QUEUE_PATH = REPO_ROOT / "tmp" / "mascot_queue.json"
DEFAULT_PROMPTS_TXT_PATH = REPO_ROOT / "tmp" / "mascot_prompts.txt"
DEFAULT_DONE_DIR = REPO_ROOT / "tmp" / "mascot_done"
IMAGE_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp"}

STUDIO_PORTRAIT_STYLE = (
    "Expressive hand-drawn ink-and-watercolor editorial character illustration on warm off-white textured watercolor "
    "paper, crisp black brush-ink outlines paired with loose translucent watercolor washes, luminous wet-on-wet blooms "
    "of warm amber gold, coral red, burnt sienna, and subtle teal-sepia shadows, delicate paint splatters and soft "
    "vertical watercolor drips fading naturally into unpainted off-white paper edges, lively upper-body portrait "
    "framing filling 85% of a 1:1 square frame with atmospheric loose watercolor background accents, pure textless "
    "artwork with zero words, letters, numbers, banners, ribbons, watermarks, or circular borders."
)

_WEB_PORTRAIT_FRAMING_SUFFIX = (
    "Lively upper-body portrait framing filling 85% of a 1:1 square frame, pure textless artwork with zero words, "
    "letters, numbers, banners, ribbons, watermarks, or circular borders."
)

_WEB_THEME_LABELS: list[tuple[str, str]] = [
    ("watercolor", "🎨 Ink & Watercolor"),
    ("vintage_pub", "🍺 Vintage Pub Print"),
    ("comic_book", "💥 Comic Book"),
    ("oil_painting", "🖼️ Classical Oil Painting"),
    ("clay_3d", "🧸 3D Vinyl / Clay Studio"),
    ("sports_vector", "⚡ Pro Sports Vector"),
    ("cinematic_photo", "📷 Cinematic Portrait"),
    ("neon_scifi", "🚀 Neon Sci-Fi"),
]


def get_web_style_clause(theme: Optional[str] = None) -> str:
    clean = (theme or "").strip()
    if not clean or clean == "watercolor":
        return STUDIO_PORTRAIT_STYLE
    base = MASCOT_THEME_PROMPTS.get(clean)
    if not base:
        return STUDIO_PORTRAIT_STYLE
    return f"{base} {_WEB_PORTRAIT_FRAMING_SUFFIX}"


WEB_THEME_OPTIONS: list[dict[str, str]] = [
    {
        "id": theme_id,
        "label": label,
        "style": get_web_style_clause(theme_id),
    }
    for theme_id, label in _WEB_THEME_LABELS
]


def load_fun_team_groups(app_js_path: Path = APP_JS_PATH) -> dict[str, list[str]]:
    """Parse FUN_TEAM_MASCOT_GROUPS directly from src/web/static/app.js."""
    src = app_js_path.read_text(encoding="utf-8")
    match = re.search(
        r"const\s+FUN_TEAM_MASCOT_GROUPS\s*=\s*(\{.*?\});",
        src,
        flags=re.DOTALL,
    )
    if not match:
        raise RuntimeError(f"Could not find FUN_TEAM_MASCOT_GROUPS in {app_js_path}")
    raw_obj = re.sub(r",(\s*[}\]])", r"\1", match.group(1))
    data = json.loads(raw_obj)
    if not isinstance(data, dict):
        raise RuntimeError("Parsed FUN_TEAM_MASCOT_GROUPS is not a dict")
    return {str(k): [str(n) for n in v] for k, v in data.items()}


def _find_best_index_match(
    fun_name: str,
    entries: list[dict[str, str]],
    disk_pngs: set[str],
    preferred_theme: str,
) -> Optional[tuple[str, str, float]]:
    """Find exact or fuzzy (>=0.80) match in index.json; prefers active theme."""
    target = _normalize_fuzzy_name(fun_name)
    if len(target) < 3:
        return None
    target_nums = re.findall(r"\d+", target)

    best: Optional[tuple[int, float, str, str]] = None
    for entry in entries:
        c_key = str(entry.get("cache_key") or "").strip()
        if not c_key or c_key not in disk_pngs:
            continue
        cand_norm = str(entry.get("norm") or _normalize_fuzzy_name(entry.get("name", ""))).strip()
        if not cand_norm:
            continue
        if target_nums != re.findall(r"\d+", cand_norm):
            continue
        ratio = difflib.SequenceMatcher(None, target, cand_norm).ratio()
        if ratio < 0.80:
            continue
        theme = str(entry.get("theme") or "")
        theme_rank = 1 if theme == preferred_theme else 0
        score_tuple = (theme_rank, ratio, c_key, theme)
        if best is None or (score_tuple[0], score_tuple[1]) > (best[0], best[1]):
            best = score_tuple

    if best is None:
        return None
    return best[2], best[3], best[1]


def audit_fun_mascots(
    theme: Optional[str] = None,
    icons_dir: Optional[Path] = None,
    config_manager: Optional[ConfigManager] = None,
) -> dict[str, Any]:
    cfg = config_manager or ConfigManager()
    active_theme = (theme or cfg.settings.mascot_theme or DEFAULT_MASCOT_THEME).strip()
    svc = TeamIconService(cfg, icons_dir=icons_dir)

    groups = load_fun_team_groups()
    all_fun_names: list[tuple[str, str]] = [
        (group_id, name) for group_id, names in groups.items() for name in names
    ]

    disk_png_stats: dict[str, tuple[int, int]] = {}
    if svc.icons_dir.exists():
        for p in svc.icons_dir.glob("*.png"):
            st = p.stat()
            if st.st_size > 0:
                disk_png_stats[p.stem] = (st.st_mtime_ns, st.st_size)
    disk_pngs: set[str] = set(disk_png_stats)
    assignments = svc._read_assignments()
    index_entries = svc._read_index()
    index_by_key = {str(e.get("cache_key") or ""): e for e in index_entries}

    slug_to_keys: dict[str, list[tuple[str, str]]] = {}
    for stem in sorted(disk_pngs):
        if "__" in stem:
            slug_part, theme_part = stem.rsplit("__", 1)
            slug_to_keys.setdefault(slug_part, []).append((stem, theme_part))

    matched: list[dict[str, Any]] = []
    missing: list[dict[str, str]] = []
    used_cache_keys: set[str] = set()

    for group_id, name in all_fun_names:
        hit: Optional[dict[str, Any]] = None

        # 1. Pinned cache assignment
        a_rec = assignments.get(_assignment_key(name))
        if a_rec and a_rec.get("kind") == "cache":
            c_key = str(a_rec.get("id") or "")
            if c_key in disk_pngs:
                inferred_theme = c_key.rsplit("__", 1)[1] if "__" in c_key else ""
                indexed_theme = str(index_by_key.get(c_key, {}).get("theme") or "").strip()
                hit = {
                    "name": name,
                    "group": group_id,
                    "match_type": "assigned",
                    "cache_key": c_key,
                    "theme": inferred_theme or indexed_theme,
                }

        # 2. Exact slug match for active theme
        slug = slugify_team_name(name)
        if hit is None:
            exact_key = f"{slug}__{active_theme}"
            if exact_key in disk_pngs:
                hit = {
                    "name": name,
                    "group": group_id,
                    "match_type": "exact_active_theme",
                    "cache_key": exact_key,
                    "theme": active_theme,
                }

        # 3. Exact slug match under another theme
        if hit is None and slug in slug_to_keys:
            other_key, other_theme = slug_to_keys[slug][0]
            hit = {
                "name": name,
                "group": group_id,
                "match_type": "exact_other_theme",
                "cache_key": other_key,
                "theme": other_theme,
            }

        # Exact matches and pinned assignments only (no fuzzy cross-matching)

        if hit:
            mtime_ns, size_bytes = disk_png_stats[hit["cache_key"]]
            hit["version"] = f"{mtime_ns}-{size_bytes}"
            hit["size_bytes"] = size_bytes
            matched.append(hit)
            used_cache_keys.add(hit["cache_key"])
        else:
            missing.append({"name": name, "group": group_id})

    unmatched_saved: list[dict[str, str]] = []
    for stem in sorted(disk_pngs - used_cache_keys):
        entry = index_by_key.get(stem, {})
        unmatched_saved.append(
            {
                "cache_key": stem,
                "name": str(entry.get("name") or ""),
                "prompt": str(entry.get("prompt") or ""),
                "theme": str(entry.get("theme") or (stem.rsplit("__", 1)[1] if "__" in stem else "")),
            }
        )

    return {
        "icons_dir": str(svc.icons_dir),
        "active_theme": active_theme,
        "total_fun_names": len(all_fun_names),
        "total_saved_pngs": len(disk_pngs),
        "matched_count": len(matched),
        "missing_count": len(missing),
        "matched": matched,
        "missing": missing,
        "unmatched_saved": unmatched_saved,
    }


def _print_audit(report: dict[str, Any], show_missing: bool = False) -> None:
    print(f"Icons directory : {report['icons_dir']}")
    print(f"Active theme    : {report['active_theme']}")
    print(f"Total fun names : {report['total_fun_names']}")
    print(f"Saved AI PNGs   : {report['total_saved_pngs']}")
    print(f"Already covered : {report['matched_count']} / {report['total_fun_names']}")
    print(f"Missing         : {report['missing_count']}")
    print(f"Other saved PNGs: {len(report['unmatched_saved'])} (players / custom prompts / non-fun teams)")

    by_type: dict[str, int] = {}
    for item in report["matched"]:
        key = "fuzzy" if item["match_type"].startswith("fuzzy_") else item["match_type"]
        by_type[key] = by_type.get(key, 0) + 1
    if by_type:
        breakdown = ", ".join(f"{k}={v}" for k, v in sorted(by_type.items()))
        print(f"Match breakdown : {breakdown}")

    print("\n--- Already Covered Fun Names ---")
    if not report["matched"]:
        print("  (none)")
    for item in report["matched"]:
        print(
            f"  [x] {item['name']}  <-  {item['cache_key']} "
            f"({item['match_type']}, theme={item['theme'] or 'unknown'})"
        )

    if report["unmatched_saved"]:
        print("\n--- Other Saved AI Mascots (Not Matched to a Fun Name) ---")
        for item in report["unmatched_saved"]:
            label = item["name"] or item["prompt"] or "(unindexed)"
            print(f"  [ ] {item['cache_key']}  (name/prompt: {label})")

    if show_missing:
        print("\n--- Missing Fun Names ---")
        for item in report["missing"]:
            print(f"  [ ] {item['name']}  ({item['group']})")


def build_web_prompt(team_name: str, theme: Optional[str] = None) -> str:
    style_clause = get_web_style_clause(theme)
    return (
        f"STRICT RULE — ZERO TEXT: Generate pure textless visual character artwork only. "
        f"Do NOT include any text, words, letters, numbers, names, labels, signs, banners, or typography anywhere. "
        f"Create a close-up 1:1 square character portrait visually inspired by the trivia team name: {team_name}. "
        f"Use that name strictly as visual cues for character appearance, clothing, animal, or props — NEVER write or spell any part of it. "
        f"Style: {style_clause}"
    )


def export_prompts(
    count: int,
    *,
    theme: Optional[str] = None,
    queue_path: Path = DEFAULT_QUEUE_PATH,
    prompts_txt_path: Path = DEFAULT_PROMPTS_TXT_PATH,
) -> dict[str, Any]:
    report = audit_fun_mascots(theme=theme)
    active_theme = report["active_theme"]
    missing = report["missing"][: max(0, count)]
    items: list[dict[str, Any]] = []
    for idx, entry in enumerate(missing, start=1):
        name = entry["name"]
        items.append(
            {
                "index": idx,
                "name": name,
                "group": entry["group"],
                "slug": slugify_team_name(name),
                "prompt": build_web_prompt(name, theme=active_theme),
            }
        )

    payload = {
        "active_theme": report["active_theme"],
        "total_missing_before": report["missing_count"],
        "items": items,
    }
    queue_path.parent.mkdir(parents=True, exist_ok=True)
    queue_path.write_text(json.dumps(payload, indent=2), encoding="utf-8")

    lines: list[str] = [
        f"# Fun Mascot Prompts ({len(items)} of {report['missing_count']} missing)",
        f"# Save downloaded keepers into tmp/mascot_inbox/ in order (or name them 01.png, 02.png, ...).",
        "",
    ]
    for item in items:
        lines.append(f"=== {item['index']:02d}. {item['name']} ===")
        lines.append(item["prompt"])
        lines.append("")
    prompts_txt_path.write_text("\n".join(lines), encoding="utf-8")

    print(f"Exported {len(items)} prompts ({report['missing_count']} missing total).")
    print(f"Queue manifest : {queue_path}")
    print(f"Prompts file   : {prompts_txt_path}\n")
    for item in items:
        print(f"--- [{item['index']:02d}] {item['name']} ---")
        print(item["prompt"])
        print()
    return payload


def _normalize_web_image(raw_bytes: bytes, trim_margin: float = 0.04, size: int = 512) -> bytes:
    """Optionally trim a small outer margin (removes corner watermarks) and normalize to 512x512 PNG."""
    with Image.open(io.BytesIO(raw_bytes)) as img:
        rgba = img.convert("RGBA")
        w, h = rgba.size
        if 0.0 < trim_margin < 0.25:
            dx = int(round(w * trim_margin))
            dy = int(round(h * trim_margin))
            if (w - 2 * dx) >= 64 and (h - 2 * dy) >= 64:
                rgba = rgba.crop((dx, dy, w - dx, h - dy))
        buf = io.BytesIO()
        rgba.save(buf, format="PNG")
    return _normalize_png(buf.getvalue(), size=size)


def _pair_inbox_files(files: list[Path], queue_items: list[dict[str, Any]]) -> tuple[list[tuple[Path, dict[str, Any]]], list[Path]]:
    """Pair inbox images to queue items by explicit index/slug prefix first, then chronologically."""
    remaining_items = list(queue_items)
    pairs: list[tuple[Path, dict[str, Any]]] = []
    unmatched_files: list[Path] = []

    for path in files:
        stem_lower = path.stem.lower()
        matched_item: Optional[dict[str, Any]] = None

        # 1. Explicit numeric prefix (e.g. 01.png, 01_foo.png, 1-bar.webp)
        m = re.match(r"^0*(\d+)(?:[^0-9].*)?$", stem_lower)
        if m:
            wanted_idx = int(m.group(1))
            for item in remaining_items:
                if int(item["index"]) == wanted_idx:
                    matched_item = item
                    break

        # 2. Exact slug or normalized name in filename
        if matched_item is None:
            for item in remaining_items:
                slug_base = re.sub(r"-[0-9a-f]{8}$", "", str(item["slug"]))
                if str(item["slug"]) in stem_lower or (slug_base and slug_base in stem_lower):
                    matched_item = item
                    break

        if matched_item is not None:
            pairs.append((path, matched_item))
            remaining_items.remove(matched_item)
        else:
            unmatched_files.append(path)

    # 3. Chronological (oldest download first) for remaining files
    unmatched_files.sort(key=lambda p: (p.stat().st_mtime, p.name))
    still_extra: list[Path] = []
    for path in unmatched_files:
        if remaining_items:
            pairs.append((path, remaining_items.pop(0)))
        else:
            still_extra.append(path)

    return pairs, still_extra


def ingest_inbox(
    inbox_dir: Path,
    *,
    queue_path: Path = DEFAULT_QUEUE_PATH,
    done_dir: Path = DEFAULT_DONE_DIR,
    theme: Optional[str] = None,
    trim_margin: float = 0.04,
    dry_run: bool = False,
) -> int:
    if not inbox_dir.exists():
        print(f"Inbox directory not found: {inbox_dir}", file=sys.stderr)
        return 1
    if not queue_path.exists():
        print(f"Queue manifest not found: {queue_path} (run --export-prompts first).", file=sys.stderr)
        return 1

    queue_data = json.loads(queue_path.read_text(encoding="utf-8"))
    queue_items: list[dict[str, Any]] = list(queue_data.get("items") or [])
    if not queue_items:
        print("Queue is empty — run --export-prompts to generate the next batch.")
        return 0

    files = [
        p
        for p in sorted(inbox_dir.iterdir(), key=lambda p: (p.stat().st_mtime, p.name))
        if p.is_file() and p.suffix.lower() in IMAGE_EXTENSIONS and not p.name.startswith(".")
    ]
    if not files:
        print(f"No image files (.png/.jpg/.webp) found in {inbox_dir}")
        return 0

    pairs, extra_files = _pair_inbox_files(files, queue_items)
    cfg = ConfigManager()
    active_theme = (theme or queue_data.get("active_theme") or cfg.settings.mascot_theme or DEFAULT_MASCOT_THEME).strip()
    svc = TeamIconService(cfg)

    mode_label = "DRY RUN" if dry_run else "INGESTING"
    print(f"[{mode_label}] {len(pairs)} image(s) -> theme={active_theme} (trim={trim_margin:.0%}, 512x512 PNG)\n")

    ingested_indices: set[int] = set()
    for src_path, item in pairs:
        name = str(item["name"])
        slug = slugify_team_name(name)
        cache_key = f"{slug}__{active_theme}"
        print(f"  [{int(item['index']):02d}] {src_path.name}  ->  {name}  ({cache_key}.png)")
        if dry_run:
            continue

        raw_bytes = src_path.read_bytes()
        png_bytes = _normalize_web_image(raw_bytes, trim_margin=trim_margin, size=512)
        svc._write_disk_cache(cache_key, png_bytes)
        svc._record_index_entry(
            name,
            active_theme,
            cache_key,
            prompt=name,
            team_name=name,
        )
        svc.assign_team_mascot(name, cache_key=cache_key)

        done_dir.mkdir(parents=True, exist_ok=True)
        dest_archive = done_dir / f"{int(item['index']):02d}_{slug}{src_path.suffix.lower()}"
        shutil.move(str(src_path), str(dest_archive))
        ingested_indices.add(int(item["index"]))

    if extra_files:
        print(f"\nWarning: {len(extra_files)} extra file(s) in {inbox_dir} had no remaining queue slot:")
        for p in extra_files:
            print(f"  - {p.name}")

    if not dry_run and ingested_indices:
        remaining = [it for it in queue_items if int(it["index"]) not in ingested_indices]
        queue_data["items"] = remaining
        queue_path.write_text(json.dumps(queue_data, indent=2), encoding="utf-8")
        print(f"\nDone! Saved {len(ingested_indices)} mascot(s) to {svc.icons_dir}. {len(remaining)} left in current queue.")
    elif dry_run:
        print("\nDry run complete — no files were modified. Remove --dry-run to commit.")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Audit, export prompts, and ingest web-generated mascots for fun team names.")
    parser.add_argument("--audit", action="store_true", help="Run read-only audit of saved mascots.")
    parser.add_argument("--export-prompts", type=int, metavar="N", help="Export the next N missing fun team name prompts.")
    parser.add_argument("--ingest", type=Path, metavar="DIR", help="Ingest downloaded images from DIR using tmp/mascot_queue.json.")
    parser.add_argument("--queue", type=Path, default=DEFAULT_QUEUE_PATH, help="Path to queue manifest JSON.")
    parser.add_argument("--done-dir", type=Path, default=DEFAULT_DONE_DIR, help="Directory to archive ingested raw downloads.")
    parser.add_argument("--trim-margin", type=float, default=0.04, help="Fraction to trim from each edge before 512x512 resize (default: 0.04).")
    parser.add_argument("--dry-run", action="store_true", help="Preview --ingest pairings without writing files.")
    parser.add_argument("--theme", type=str, default=None, help="Override mascot theme to check/save against.")
    parser.add_argument("--list-missing", action="store_true", help="Also print all missing fun names.")
    parser.add_argument("--json", action="store_true", help="Output machine-readable JSON report.")
    args = parser.parse_args()

    if args.export_prompts is not None:
        export_prompts(args.export_prompts, theme=args.theme, queue_path=args.queue)
        return 0
    if args.ingest is not None:
        return ingest_inbox(
            args.ingest,
            queue_path=args.queue,
            done_dir=args.done_dir,
            theme=args.theme,
            trim_margin=args.trim_margin,
            dry_run=args.dry_run,
        )

    report = audit_fun_mascots(theme=args.theme)
    if args.json:
        print(json.dumps(report, indent=2))
    else:
        _print_audit(report, show_missing=args.list_missing)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
