#!/usr/bin/env python3
"""Audit (and later batch-generate) saved AI mascots for all 201 fun team names."""

from __future__ import annotations

import argparse
import difflib
import json
import re
import sys
from pathlib import Path
from typing import Any, Optional

REPO_ROOT = Path(__file__).resolve().parent.parent
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from src.ai.icon_service import (
    TeamIconService,
    _assignment_key,
    _normalize_fuzzy_name,
    slugify_team_name,
)
from src.config import ConfigManager, DEFAULT_MASCOT_THEME

APP_JS_PATH = REPO_ROOT / "src" / "web" / "static" / "app.js"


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
) -> dict[str, Any]:
    cfg = ConfigManager()
    active_theme = (theme or cfg.settings.mascot_theme or DEFAULT_MASCOT_THEME).strip()
    svc = TeamIconService(cfg, icons_dir=icons_dir)

    groups = load_fun_team_groups()
    all_fun_names: list[tuple[str, str]] = [
        (group_id, name) for group_id, names in groups.items() for name in names
    ]

    disk_pngs: set[str] = (
        {p.stem for p in svc.icons_dir.glob("*.png") if p.stat().st_size > 0}
        if svc.icons_dir.exists()
        else set()
    )
    assignments = svc._read_assignments()
    index_entries = svc._read_index()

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
                hit = {
                    "name": name,
                    "group": group_id,
                    "match_type": "assigned",
                    "cache_key": c_key,
                    "theme": c_key.rsplit("__", 1)[1] if "__" in c_key else "",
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

        # 4. Fuzzy / normalized index.json match
        if hit is None:
            idx_hit = _find_best_index_match(name, index_entries, disk_pngs, active_theme)
            if idx_hit:
                c_key, idx_theme, ratio = idx_hit
                hit = {
                    "name": name,
                    "group": group_id,
                    "match_type": f"fuzzy_{ratio:.2f}",
                    "cache_key": c_key,
                    "theme": idx_theme,
                }

        if hit:
            matched.append(hit)
            used_cache_keys.add(hit["cache_key"])
        else:
            missing.append({"name": name, "group": group_id})

    unmatched_saved: list[dict[str, str]] = []
    index_by_key = {str(e.get("cache_key") or ""): e for e in index_entries}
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


def main() -> int:
    parser = argparse.ArgumentParser(description="Audit saved AI mascots against the 201 fun team names.")
    parser.add_argument("--audit", action="store_true", help="Run read-only audit of saved mascots.")
    parser.add_argument("--theme", type=str, default=None, help="Override mascot theme to check against.")
    parser.add_argument("--list-missing", action="store_true", help="Also print all missing fun names.")
    parser.add_argument("--json", action="store_true", help="Output machine-readable JSON report.")
    args = parser.parse_args()

    report = audit_fun_mascots(theme=args.theme)
    if args.json:
        print(json.dumps(report, indent=2))
    else:
        _print_audit(report, show_missing=args.list_missing)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
