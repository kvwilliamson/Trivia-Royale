"""Audit, plan, validate, and atomically merge offline TriviaRoyale question banks."""

from __future__ import annotations

import argparse
import json
import math
import os
import re
import sys
import tempfile
from collections import Counter, defaultdict
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Optional, Sequence

REPO_ROOT = Path(__file__).resolve().parent.parent
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from src.ai.fallback_bank import DIFFICULTY_FILES
from src.ai.history import (
    QuestionSignature,
    are_questions_too_similar,
    signature_from_question,
)
from src.ai.schemas import DifficultyLevel, LLMQuestionItem, TriviaQuestion, normalize_question
from src.config import ASSETS_DIR
from src.game.categories import ALL_CATEGORIES, CATEGORY_GROUPS

DIFFICULTIES: tuple[DifficultyLevel, ...] = ("Easy", "Medium", "Hard")
QUESTION_TYPES: tuple[str, ...] = (
    "standard",
    "multiple_choice",
    "three_clue",
    "two_truths_lie",
    "rapid_fire_blitz",
    "closest_guess",
)
MIXED_MODE_RATIOS: dict[str, float] = {
    "standard": 0.30,
    "multiple_choice": 0.18,
    "three_clue": 0.16,
    "two_truths_lie": 0.14,
    "rapid_fire_blitz": 0.10,
    "closest_guess": 0.12,
}
_CHOICE_PREFIX_RE = re.compile(r"^[A-Da-d][\)\.\:\-]\s+")
_TTL_PREFIX_RE = re.compile(
    r"^(?:[1-3A-Ca-c][\)\.\:\-]|(?:true|false)\s*[\:\-])\s+", re.IGNORECASE
)


@dataclass(frozen=True)
class IndexedSignature:
    """Signature paired with human-readable provenance for duplicate diagnostics."""

    sig: QuestionSignature
    source_label: str
    category: str
    answer: str
    question: str


def _format_numeric(val: Optional[float]) -> Optional[int | float]:
    if val is None or not math.isfinite(val):
        return None
    if float(val).is_integer():
        return int(val)
    return float(val)


def serialize_question(q: TriviaQuestion) -> dict[str, Any]:
    """Serialize a normalized TriviaQuestion using the canonical 11-key asset schema."""
    return {
        "question_type": q.question_type,
        "category": q.category,
        "difficulty": q.difficulty,
        "question": q.question,
        "clues": list(q.clues),
        "choices": list(q.choices),
        "answer": q.answer,
        "numeric_answer": _format_numeric(q.numeric_answer),
        "unit": q.unit,
        "acceptable_answers": list(q.acceptable_answers),
        "fun_fact": q.fun_fact,
    }


def load_banks(assets_dir: Path = ASSETS_DIR) -> dict[DifficultyLevel, list[dict[str, Any]]]:
    """Load all three offline difficulty JSON files."""
    banks: dict[DifficultyLevel, list[dict[str, Any]]] = {}
    for diff in DIFFICULTIES:
        path = assets_dir / DIFFICULTY_FILES[diff]
        if not path.exists():
            raise FileNotFoundError(f"Missing question bank file: {path}")
        raw = json.loads(path.read_text(encoding="utf-8"))
        if not isinstance(raw, list):
            raise ValueError(f"Expected JSON list in {path}")
        banks[diff] = raw
    return banks


def _atomic_write_json(path: Path, payload: list[dict[str, Any]]) -> None:
    """Write JSON atomically via a same-directory temp file + fsync + os.replace."""
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp_name = tempfile.mkstemp(
        dir=str(path.parent),
        prefix=f".{path.name}.",
        suffix=".tmp",
    )
    tmp_path = Path(tmp_name)
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as handle:
            json.dump(payload, handle, indent=2, ensure_ascii=False)
            handle.write("\n")
            handle.flush()
            os.fsync(handle.fileno())
        os.replace(tmp_path, path)
    except Exception:
        if tmp_path.exists():
            tmp_path.unlink(missing_ok=True)
        raise


def audit_banks(assets_dir: Path = ASSETS_DIR) -> dict[str, Any]:
    """Compute counts across difficulties, formats, categories, groups, and thin buckets."""
    banks = load_banks(assets_dir)
    by_diff: Counter[str] = Counter()
    by_type: Counter[str] = Counter()
    by_cat: Counter[str] = Counter()
    matrix: dict[tuple[str, str, str], int] = {
        (cat, diff, q_type): 0
        for cat in ALL_CATEGORIES
        for diff in DIFFICULTIES
        for q_type in QUESTION_TYPES
    }
    empty_fun_facts = 0
    unknown_categories: list[str] = []

    for diff, items in banks.items():
        for raw in items:
            cat = str(raw.get("category") or "")
            q_type = str(raw.get("question_type") or "standard")
            by_diff[diff] += 1
            by_type[q_type] += 1
            by_cat[cat] += 1
            if not str(raw.get("fun_fact") or "").strip():
                empty_fun_facts += 1
            if (cat, diff, q_type) in matrix:
                matrix[(cat, diff, q_type)] += 1
            elif cat not in ALL_CATEGORIES:
                unknown_categories.append(cat)

    group_totals: list[dict[str, Any]] = []
    for group in CATEGORY_GROUPS:
        cats = list(group["categories"])  # type: ignore[arg-type]
        group_totals.append(
            {
                "id": str(group["id"]),
                "name": str(group["name"]),
                "category_count": len(cats),
                "total": sum(by_cat[c] for c in cats),
                "min_cat": min((by_cat[c] for c in cats), default=0),
                "max_cat": max((by_cat[c] for c in cats), default=0),
            }
        )

    return {
        "total": sum(by_diff.values()),
        "by_difficulty": dict(by_diff),
        "by_type": dict(by_type),
        "by_category": dict(by_cat),
        "matrix": matrix,
        "group_totals": group_totals,
        "empty_fun_facts": empty_fun_facts,
        "unknown_categories": unknown_categories,
    }


def plan_additions(
    matrix: dict[tuple[str, str, str], int],
    target_total: int = 500,
) -> dict[str, Any]:
    """Allocate `target_total` additions to thinnest cells while holding 30/18/16/14/10/12 format ratios."""
    if target_total <= 0:
        raise ValueError("target_total must be positive")

    std_target = round(target_total * MIXED_MODE_RATIOS["standard"])
    mc_target = round(target_total * MIXED_MODE_RATIOS["multiple_choice"])
    tc_target = round(target_total * MIXED_MODE_RATIOS["three_clue"])
    ttl_target = round(target_total * MIXED_MODE_RATIOS["two_truths_lie"])
    blitz_target = round(target_total * MIXED_MODE_RATIOS["rapid_fire_blitz"])
    cg_target = target_total - (
        std_target + mc_target + tc_target + ttl_target + blitz_target
    )
    format_targets = {
        "standard": std_target,
        "multiple_choice": mc_target,
        "three_clue": tc_target,
        "two_truths_lie": ttl_target,
        "rapid_fire_blitz": blitz_target,
        "closest_guess": cg_target,
    }

    projected = dict(matrix)
    additions: dict[tuple[str, str, str], int] = defaultdict(int)
    cat_index = {cat: idx for idx, cat in enumerate(ALL_CATEGORIES)}
    diff_index = {diff: idx for idx, diff in enumerate(DIFFICULTIES)}

    cat_diff_totals: Counter[tuple[str, str]] = Counter()
    cat_totals: Counter[str] = Counter()
    diff_totals: Counter[str] = Counter()
    for (cat, diff, _q_type), count in projected.items():
        cat_diff_totals[(cat, diff)] += count
        cat_totals[cat] += count
        diff_totals[diff] += count

    for q_type in QUESTION_TYPES:
        for _ in range(format_targets[q_type]):
            best_cell = min(
                ((cat, diff) for cat in ALL_CATEGORIES for diff in DIFFICULTIES),
                key=lambda cd: (
                    projected[(cd[0], cd[1], q_type)],
                    cat_diff_totals[cd],
                    cat_totals[cd[0]],
                    diff_totals[cd[1]],
                    cat_index[cd[0]],
                    diff_index[cd[1]],
                ),
            )
            cat, diff = best_cell
            projected[(cat, diff, q_type)] += 1
            additions[(cat, diff, q_type)] += 1
            cat_diff_totals[(cat, diff)] += 1
            cat_totals[cat] += 1
            diff_totals[diff] += 1

    add_by_diff: Counter[str] = Counter()
    add_by_type: Counter[str] = Counter()
    add_by_cat: Counter[str] = Counter()
    for (cat, diff, q_type), count in additions.items():
        add_by_diff[diff] += count
        add_by_type[q_type] += count
        add_by_cat[cat] += count

    by_group: list[dict[str, Any]] = []
    for group in CATEGORY_GROUPS:
        cats = list(group["categories"])  # type: ignore[arg-type]
        grp_types = {
            qt: sum(additions[(c, d, qt)] for c in cats for d in DIFFICULTIES)
            for qt in QUESTION_TYPES
        }
        grp_diffs = {
            d: sum(additions[(c, d, qt)] for c in cats for qt in QUESTION_TYPES)
            for d in DIFFICULTIES
        }
        by_group.append(
            {
                "id": str(group["id"]),
                "name": str(group["name"]),
                "add_total": sum(add_by_cat[c] for c in cats),
                "by_difficulty": grp_diffs,
                "by_type": grp_types,
            }
        )

    return {
        "target_total": target_total,
        "additions": dict(additions),
        "by_difficulty": dict(add_by_diff),
        "by_type": dict(add_by_type),
        "by_category": dict(add_by_cat),
        "by_group": by_group,
    }


def export_avoid_list(
    assets_dir: Path = ASSETS_DIR,
    *,
    target: str = "all",
) -> str:
    """Export compact existing-question lines for a group id, 'all', or comma-separated categories."""
    group_map = {str(g["id"]): set(g["categories"]) for g in CATEGORY_GROUPS}  # type: ignore[arg-type]
    selected_cats: set[str]
    if target.strip().lower() == "all":
        selected_cats = set(ALL_CATEGORIES)
    elif target.strip() in group_map:
        selected_cats = set(group_map[target.strip()])
    else:
        tokens = [t.strip() for t in target.split(",") if t.strip()]
        invalid = [t for t in tokens if t not in ALL_CATEGORIES]
        if invalid:
            valid_groups = ", ".join(group_map)
            raise ValueError(
                f"Unknown avoid target(s): {invalid}. Use 'all', a group id ({valid_groups}), or exact category names."
            )
        selected_cats = set(tokens)

    banks = load_banks(assets_dir)
    lines: list[str] = []
    for cat in ALL_CATEGORIES:
        if cat not in selected_cats:
            continue
        cat_rows: list[str] = []
        for diff in DIFFICULTIES:
            for raw in banks[diff]:
                if raw.get("category") != cat:
                    continue
                q_type = str(raw.get("question_type") or "standard")
                ans = str(raw.get("answer") or "").strip()
                q_text = str(raw.get("question") or "").strip()
                clues = raw.get("clues") if isinstance(raw.get("clues"), list) else []
                choices = raw.get("choices") if isinstance(raw.get("choices"), list) else []
                if clues:
                    prompt_preview = f"{q_text} {clues[0]}".strip()
                elif q_type == "two_truths_lie" and choices:
                    prompt_preview = f"{q_text} {choices[0]}".strip()
                else:
                    prompt_preview = q_text
                if len(prompt_preview) > 105:
                    prompt_preview = prompt_preview[:102] + "..."
                cat_rows.append(f"  - [{diff[0]}|{q_type}] {ans} :: {prompt_preview}")
        lines.append(f"## {cat} ({len(cat_rows)} existing)")
        lines.extend(cat_rows)
    return "\n".join(lines) + ("\n" if lines else "")


def _build_existing_index(
    banks: dict[DifficultyLevel, list[dict[str, Any]]],
) -> list[IndexedSignature]:
    indexed: list[IndexedSignature] = []
    for diff in DIFFICULTIES:
        for idx, raw in enumerate(banks[diff]):
            try:
                norm = normalize_question(
                    LLMQuestionItem(**raw),
                    source="default",
                    model_used="offline-bank",
                )
            except Exception:
                continue
            if norm is None:
                continue
            indexed.append(
                IndexedSignature(
                    sig=signature_from_question(norm),
                    source_label=f"{DIFFICULTY_FILES[diff]}[{idx}]",
                    category=norm.category,
                    answer=norm.answer,
                    question=norm.question,
                )
            )
    return indexed


def _validate_raw_candidate(
    raw: Any,
    idx: int,
    *,
    require_fun_fact: bool = True,
) -> tuple[Optional[TriviaQuestion], list[str]]:
    errors: list[str] = []
    prefix = f"batch[{idx}]"

    if not isinstance(raw, dict):
        return None, [f"{prefix}: expected JSON object, got {type(raw).__name__}"]

    category = str(raw.get("category") or "").strip()
    if category not in ALL_CATEGORIES:
        errors.append(f"{prefix}: unknown category {category!r}")

    difficulty = str(raw.get("difficulty") or "").strip()
    if difficulty not in DIFFICULTIES:
        errors.append(f"{prefix}: invalid difficulty {difficulty!r}")

    q_type = str(raw.get("question_type") or "").strip()
    if q_type not in QUESTION_TYPES:
        errors.append(f"{prefix}: invalid question_type {q_type!r}")

    question = str(raw.get("question") or "").strip()
    answer = str(raw.get("answer") or "").strip()
    if not question:
        errors.append(f"{prefix}: empty question")
    if not answer:
        errors.append(f"{prefix}: empty answer")

    fun_fact = str(raw.get("fun_fact") or "").strip()
    if require_fun_fact and not fun_fact:
        errors.append(f"{prefix}: missing fun_fact")

    clues = raw.get("clues")
    choices = raw.get("choices")
    raw_num = raw.get("numeric_answer")
    unit = raw.get("unit")
    acceptable = raw.get("acceptable_answers")

    if not isinstance(clues, list):
        errors.append(f"{prefix}: 'clues' must be a list")
        clues = []
    if not isinstance(choices, list):
        errors.append(f"{prefix}: 'choices' must be a list")
        choices = []
    if acceptable is not None and not isinstance(acceptable, list):
        errors.append(f"{prefix}: 'acceptable_answers' must be a list")
        acceptable = []

    if q_type == "standard":
        if clues or choices or raw_num is not None or (unit is not None and str(unit).strip()):
            errors.append(
                f"{prefix}: standard question must have empty clues/choices and null numeric_answer/unit"
            )
    elif q_type == "multiple_choice":
        clean_choices = [str(c).strip() for c in choices if str(c).strip()]
        if len(clean_choices) != 4:
            errors.append(f"{prefix}: multiple_choice must have exactly 4 non-empty choices")
        elif len({c.lower() for c in clean_choices}) != 4:
            errors.append(f"{prefix}: multiple_choice choices must be case-insensitively unique")
        if any(_CHOICE_PREFIX_RE.match(c) for c in clean_choices):
            errors.append(f"{prefix}: multiple_choice choices must not include A/B/C/D prefixes")
        if answer and answer not in clean_choices:
            errors.append(f"{prefix}: multiple_choice answer {answer!r} must match one of choices verbatim")
        if clues or raw_num is not None or (unit is not None and str(unit).strip()):
            errors.append(f"{prefix}: multiple_choice must not set clues, numeric_answer, or unit")
    elif q_type == "three_clue":
        clean_clues = [str(c).strip() for c in clues if str(c).strip()]
        if len(clean_clues) != 3:
            errors.append(f"{prefix}: three_clue must have exactly 3 non-empty clues")
        elif len({c.lower() for c in clean_clues}) != 3:
            errors.append(f"{prefix}: three_clue clues must be distinct")
        if choices or raw_num is not None or (unit is not None and str(unit).strip()):
            errors.append(f"{prefix}: three_clue must not set choices, numeric_answer, or unit")
    elif q_type == "two_truths_lie":
        clean_stmts = [str(c).strip() for c in choices if str(c).strip()]
        if len(clean_stmts) != 3:
            errors.append(f"{prefix}: two_truths_lie must have exactly 3 non-empty statements in choices")
        elif len({s.lower() for s in clean_stmts}) != 3:
            errors.append(f"{prefix}: two_truths_lie statements must be case-insensitively unique")
        if any(_TTL_PREFIX_RE.match(s) for s in clean_stmts):
            errors.append(
                f"{prefix}: two_truths_lie statements must not include 1/2/3, A/B/C, or True/False prefixes"
            )
        if answer and answer not in clean_stmts:
            errors.append(
                f"{prefix}: two_truths_lie answer {answer!r} must match one of choices verbatim"
            )
        if clues or raw_num is not None or (unit is not None and str(unit).strip()):
            errors.append(f"{prefix}: two_truths_lie must not set clues, numeric_answer, or unit")
    elif q_type == "rapid_fire_blitz":
        clean_prompts = [str(c).strip() for c in clues if str(c).strip()]
        clean_answers = [str(c).strip() for c in choices if str(c).strip()]
        if len(clean_prompts) != 6:
            errors.append(f"{prefix}: rapid_fire_blitz must have exactly 6 non-empty prompts in clues")
        elif len({p.lower() for p in clean_prompts}) != 6:
            errors.append(f"{prefix}: rapid_fire_blitz prompts in clues must be case-insensitively unique")
        if len(clean_answers) != 6:
            errors.append(f"{prefix}: rapid_fire_blitz must have exactly 6 non-empty answers in choices")
        expected_joined = " • ".join(clean_answers)
        if clean_answers and answer != expected_joined:
            errors.append(
                f"{prefix}: rapid_fire_blitz answer must equal ' • '.join(choices) ({expected_joined!r})"
            )
        if raw_num is not None or (unit is not None and str(unit).strip()):
            errors.append(f"{prefix}: rapid_fire_blitz must not set numeric_answer or unit")
    elif q_type == "closest_guess":
        is_valid_num = (
            isinstance(raw_num, (int, float))
            and not isinstance(raw_num, bool)
            and math.isfinite(float(raw_num))
        )
        if not is_valid_num:
            errors.append(f"{prefix}: closest_guess requires a finite numeric_answer")
        if not str(unit or "").strip():
            errors.append(f"{prefix}: closest_guess requires a non-empty unit")
        if clues or choices:
            errors.append(f"{prefix}: closest_guess must have empty clues and choices")

    if errors:
        return None, errors

    try:
        item = LLMQuestionItem(
            question_type=q_type,  # type: ignore[arg-type]
            category=category,
            difficulty=difficulty,  # type: ignore[arg-type]
            question=question,
            clues=[str(c).strip() for c in clues],
            choices=[str(c).strip() for c in choices],
            answer=answer,
            numeric_answer=float(raw_num) if raw_num is not None else None,
            unit=str(unit).strip() if unit is not None and str(unit).strip() else None,
            acceptable_answers=[str(a).strip() for a in (acceptable or []) if str(a).strip()],
            fun_fact=fun_fact,
        )
    except Exception as exc:
        return None, [f"{prefix}: schema validation error: {exc}"]

    norm = normalize_question(item, source="default", model_used="offline-bank")
    if norm is None:
        return None, [f"{prefix}: normalize_question returned None"]
    if norm.question_type != q_type:
        return None, [f"{prefix}: downgraded {q_type} -> {norm.question_type}"]
    return norm, []


def validate_and_merge_batch(
    batch_items: Sequence[Any],
    *,
    assets_dir: Path = ASSETS_DIR,
    dry_run: bool = True,
    require_fun_fact: bool = True,
    strict_dedup: bool = True,
) -> tuple[bool, dict[str, Any]]:
    """Validate candidates against schema + existing banks and optionally merge atomically."""
    banks = load_banks(assets_dir)
    existing_index = _build_existing_index(banks) if strict_dedup else []

    errors: list[str] = []
    accepted: list[TriviaQuestion] = []
    batch_index: list[IndexedSignature] = []

    for idx, raw in enumerate(batch_items):
        norm, item_errors = _validate_raw_candidate(
            raw,
            idx,
            require_fun_fact=require_fun_fact,
        )
        if item_errors or norm is None:
            errors.extend(item_errors)
            continue

        if strict_dedup:
            cand_sig = signature_from_question(norm)
            dup_msg: Optional[str] = None
            for ref in existing_index:
                too_close, reason = are_questions_too_similar(
                    cand_sig, ref.sig, cross_game=False
                )
                if too_close:
                    dup_msg = (
                        f"batch[{idx}] ({norm.category} | {norm.answer!r}) collides ({reason}) "
                        f"with {ref.source_label} ({ref.category} | {ref.answer!r}: {ref.question[:70]})"
                    )
                    break
            if dup_msg is None:
                for ref in batch_index:
                    too_close, reason = are_questions_too_similar(
                        cand_sig, ref.sig, cross_game=False
                    )
                    if too_close:
                        dup_msg = (
                            f"batch[{idx}] ({norm.category} | {norm.answer!r}) collides ({reason}) "
                            f"with {ref.source_label} ({ref.category} | {ref.answer!r}: {ref.question[:70]})"
                        )
                        break
            if dup_msg is not None:
                errors.append(dup_msg)
                continue
            batch_index.append(
                IndexedSignature(
                    sig=cand_sig,
                    source_label=f"batch[{idx}]",
                    category=norm.category,
                    answer=norm.answer,
                    question=norm.question,
                )
            )

        accepted.append(norm)

    by_diff: Counter[str] = Counter(q.difficulty for q in accepted)
    by_type: Counter[str] = Counter(q.question_type for q in accepted)
    by_cat: Counter[str] = Counter(q.category for q in accepted)

    report: dict[str, Any] = {
        "submitted": len(batch_items),
        "accepted": len(accepted),
        "error_count": len(errors),
        "errors": errors,
        "by_difficulty": dict(by_diff),
        "by_type": dict(by_type),
        "by_category": dict(by_cat),
        "dry_run": dry_run,
        "written_files": [],
    }

    if errors:
        return False, report

    if not dry_run and accepted:
        additions_by_diff: dict[DifficultyLevel, list[dict[str, Any]]] = defaultdict(list)
        for q in accepted:
            additions_by_diff[q.difficulty].append(serialize_question(q))
        written: list[str] = []
        for diff, new_rows in additions_by_diff.items():
            target_path = assets_dir / DIFFICULTY_FILES[diff]
            merged = list(banks[diff]) + new_rows
            _atomic_write_json(target_path, merged)
            written.append(f"{DIFFICULTY_FILES[diff]} (+{len(new_rows)} -> {len(merged)})")
        report["written_files"] = written

    return True, report


def _print_audit(audit: dict[str, Any], plan: Optional[dict[str, Any]] = None) -> None:
    total = audit["total"]
    print(f"=== Offline Question Bank Audit (total={total}) ===")
    diff_parts = [f"{d}: {audit['by_difficulty'].get(d, 0)}" for d in DIFFICULTIES]
    print("By difficulty: " + " | ".join(diff_parts))
    type_parts = [
        f"{qt}: {audit['by_type'].get(qt, 0)} ({(audit['by_type'].get(qt, 0) / total * 100) if total else 0:.1f}%)"
        for qt in QUESTION_TYPES
    ]
    print("By format:     " + " | ".join(type_parts))
    print(f"Empty fun_fact count: {audit['empty_fun_facts']}")
    if audit["unknown_categories"]:
        print(f"WARNING unknown categories: {audit['unknown_categories']}")

    print("\n--- Category Groups ---")
    for g in audit["group_totals"]:
        print(
            f"  {g['id']:18s} ({g['category_count']:2d} cats) | total={g['total']:3d} "
            f"| per-cat min={g['min_cat']:2d} max={g['max_cat']:2d}"
        )

    matrix = audit["matrix"]
    print("\n--- Per-Category Matrix (Total | E/M/H | std/mc/3c/ttl/blitz/cg) ---")
    for cat in ALL_CATEGORIES:
        cat_tot = audit["by_category"].get(cat, 0)
        e_cnt = sum(matrix[(cat, "Easy", qt)] for qt in QUESTION_TYPES)
        m_cnt = sum(matrix[(cat, "Medium", qt)] for qt in QUESTION_TYPES)
        h_cnt = sum(matrix[(cat, "Hard", qt)] for qt in QUESTION_TYPES)
        t_cnts = [sum(matrix[(cat, d, qt)] for d in DIFFICULTIES) for qt in QUESTION_TYPES]
        add_suffix = ""
        if plan:
            add_c = plan["by_category"].get(cat, 0)
            add_e = sum(plan["additions"].get((cat, "Easy", qt), 0) for qt in QUESTION_TYPES)
            add_m = sum(plan["additions"].get((cat, "Medium", qt), 0) for qt in QUESTION_TYPES)
            add_h = sum(plan["additions"].get((cat, "Hard", qt), 0) for qt in QUESTION_TYPES)
            add_t = [
                sum(plan["additions"].get((cat, d, qt), 0) for d in DIFFICULTIES)
                for qt in QUESTION_TYPES
            ]
            add_suffix = (
                f"  -> +{add_c:2d} (E/M/H {add_e}/{add_m}/{add_h} | "
                f"std/mc/3c/ttl/blitz/cg {'/'.join(str(x) for x in add_t)})"
            )
        print(
            f"  {cat:26s} {cat_tot:3d} | {e_cnt:2d}/{m_cnt:2d}/{h_cnt:2d} | "
            f"{'/'.join(f'{x:2d}' for x in t_cnts)}{add_suffix}"
        )

    if plan:
        print(f"\n=== Weighted Addition Plan (+{plan['target_total']} questions) ===")
        p_diff = [f"{d}: +{plan['by_difficulty'].get(d, 0)}" for d in DIFFICULTIES]
        p_type = [
            f"{qt}: +{plan['by_type'].get(qt, 0)} ({plan['by_type'].get(qt, 0) / plan['target_total'] * 100:.1f}%)"
            for qt in QUESTION_TYPES
        ]
        print("Plan by difficulty: " + " | ".join(p_diff))
        print("Plan by format:     " + " | ".join(p_type))
        print("\n--- Plan by Group ---")
        for g in plan["by_group"]:
            bd = g["by_difficulty"]
            bt = g["by_type"]
            print(
                f"  {g['id']:18s} +{g['add_total']:3d} | "
                f"E/M/H {bd['Easy']:2d}/{bd['Medium']:2d}/{bd['Hard']:2d} | "
                f"std/mc/3c/ttl/blitz/cg {bt['standard']:2d}/{bt['multiple_choice']:2d}/"
                f"{bt['three_clue']:2d}/{bt['two_truths_lie']:2d}/"
                f"{bt['rapid_fire_blitz']:2d}/{bt['closest_guess']:2d}"
            )


def _load_batch_file(path: Path) -> list[Any]:
    data = json.loads(path.read_text(encoding="utf-8"))
    if isinstance(data, list):
        return data
    if isinstance(data, dict) and isinstance(data.get("questions"), list):
        return data["questions"]
    raise ValueError(f"Expected JSON list or {{'questions': [...]}} in {path}")


def main(argv: Optional[Sequence[str]] = None) -> int:
    parser = argparse.ArgumentParser(
        description="Audit, plan, validate, and atomically merge TriviaRoyale offline question banks."
    )
    parser.add_argument("--audit", action="store_true", help="Print full bank coverage audit.")
    parser.add_argument(
        "--plan-target",
        type=int,
        default=0,
        help="Compute a weighted addition plan for N new questions (e.g. 500).",
    )
    parser.add_argument(
        "--export-avoid",
        type=str,
        default="",
        help="Export existing questions for a group id, 'all', or comma-separated categories.",
    )
    parser.add_argument(
        "--out",
        type=Path,
        default=None,
        help="Optional output path when used with --export-avoid (e.g. tmp/avoid_sports.txt).",
    )
    parser.add_argument(
        "--merge",
        type=Path,
        default=None,
        help="Path to staged batch JSON file to validate and merge.",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Validate --merge without modifying assets/ JSON files.",
    )
    parser.add_argument(
        "--allow-empty-fun-fact",
        action="store_true",
        help="Permit empty fun_fact fields during --merge.",
    )
    parser.add_argument(
        "--assets-dir",
        type=Path,
        default=ASSETS_DIR,
        help="Directory containing questions_{easy,medium,hard}.json.",
    )

    args = parser.parse_args(argv)
    ran_action = False

    if args.audit or args.plan_target > 0:
        ran_action = True
        audit = audit_banks(args.assets_dir)
        plan = plan_additions(audit["matrix"], args.plan_target) if args.plan_target > 0 else None
        _print_audit(audit, plan)

    if args.export_avoid:
        ran_action = True
        exported = export_avoid_list(args.assets_dir, target=args.export_avoid)
        if args.out is not None:
            args.out.parent.mkdir(parents=True, exist_ok=True)
            args.out.write_text(exported, encoding="utf-8")
            print(f"Wrote avoid list to {args.out} ({len(exported.splitlines())} lines)")
        else:
            print(exported, end="")

    if args.merge is not None:
        ran_action = True
        batch_items = _load_batch_file(args.merge)
        ok, report = validate_and_merge_batch(
            batch_items,
            assets_dir=args.assets_dir,
            dry_run=args.dry_run,
            require_fun_fact=not args.allow_empty_fun_fact,
        )
        mode_label = "DRY RUN" if args.dry_run else "MERGE"
        print(
            f"=== {mode_label}: submitted={report['submitted']} "
            f"accepted={report['accepted']} errors={report['error_count']} ==="
        )
        if report["by_difficulty"]:
            print("Accepted by difficulty:", report["by_difficulty"])
        if report["by_type"]:
            print("Accepted by format:    ", report["by_type"])
        if report["written_files"]:
            print("Updated files:")
            for line in report["written_files"]:
                print(f"  - {line}")
        if not ok:
            print("\nValidation/dedup failures (no files modified):")
            for err in report["errors"]:
                print(f"  * {err}")
            return 1

    if not ran_action:
        parser.print_help()
        return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
