"""Local anti-repeat question history and multi-signal fuzzy deduplication."""

from __future__ import annotations

import json
import logging
import math
import re
from collections import Counter
from dataclasses import dataclass
from datetime import datetime, timezone
from difflib import SequenceMatcher
from pathlib import Path
from threading import Lock
from typing import Any, Optional, Sequence

from src.ai.schemas import TriviaQuestion
from src.config import HISTORY_FILE

logger = logging.getLogger("trivia_royale.history")

# English stopwords + common trivia question framing/unit words excluded from topic tokens
_STOPWORDS: frozenset[str] = frozenset(
    {
        # Core English function words
        "a", "about", "above", "across", "after", "again", "against", "all", "almost",
        "along", "already", "also", "although", "always", "am", "among", "an", "and",
        "another", "any", "anyone", "anything", "are", "around", "as", "at", "away",
        "back", "be", "became", "because", "become", "becomes", "been", "before",
        "began", "begin", "begins", "begun", "behind", "being", "below", "between",
        "beyond", "both", "bring", "brought", "but", "by", "came", "can", "cannot",
        "come", "comes", "could", "did", "do", "does", "doing", "done", "down",
        "during", "each", "either", "else", "ever", "every", "everyone", "everything",
        "few", "for", "from", "further", "gave", "get", "gets", "getting", "give",
        "given", "gives", "go", "goes", "going", "gone", "got", "had", "has", "have",
        "having", "he", "her", "here", "hers", "herself", "him", "himself", "his",
        "how", "however", "if", "in", "into", "is", "it", "its", "itself", "just",
        "keep", "kept", "know", "known", "later", "least", "less", "let", "like",
        "likely", "made", "make", "makes", "making", "many", "may", "me", "might",
        "more", "most", "mostly", "much", "must", "my", "myself", "near", "nearly",
        "never", "no", "none", "nor", "not", "nothing", "now", "of", "off", "often",
        "on", "once", "one", "only", "onto", "or", "other", "others", "ought", "our",
        "ours", "ourselves", "out", "over", "own", "per", "perhaps", "put", "quite",
        "rather", "really", "said", "same", "saw", "say", "says", "see", "seen",
        "several", "shall", "she", "should", "since", "so", "some", "someone",
        "something", "sometimes", "still", "such", "take", "taken", "takes", "taking",
        "than", "that", "the", "their", "theirs", "them", "themselves", "then",
        "there", "therefore", "these", "they", "this", "those", "though", "through",
        "throughout", "thus", "to", "together", "too", "took", "toward", "towards",
        "under", "until", "up", "upon", "us", "use", "used", "uses", "using",
        "usually", "very", "via", "was", "way", "we", "well", "went", "were", "what",
        "whatever", "when", "where", "whether", "which", "while", "who", "whom",
        "whose", "why", "will", "with", "within", "without", "would", "yet", "you",
        "your", "yours", "yourself",
        # Trivia prompt framing & generic descriptors
        "according", "actual", "actually", "amount", "answer", "approximat",
        "approximately", "average", "base", "based", "belong", "best", "big",
        "biggest", "call", "called", "category", "centuri", "century", "classic",
        "close", "closest", "clue", "common", "commonly", "consist", "contain",
        "count", "countri", "country", "create", "created", "current", "currently",
        "date", "day", "decade", "discover", "discovered", "early", "estimate",
        "estimated", "exact", "exactly", "famous", "fast", "fastest", "feature",
        "featured", "find", "first", "follow", "following", "form", "found",
        "general", "good", "great", "greatest", "group", "held", "high", "highest",
        "histor", "historical", "history", "hold", "human", "identifi", "identify",
        "includ", "include", "included", "including", "invent", "invented", "kind",
        "large", "largest", "last", "late", "lead", "leading", "length", "list",
        "live", "locat", "located", "long", "longest", "low", "lowest", "main",
        "major", "mean", "modern", "name", "named", "nation", "national", "new",
        "newest", "number", "occur", "occurred", "offici", "official", "officially",
        "old", "oldest", "open", "opened", "origin", "original", "originally",
        "part", "people", "person", "place", "play", "played", "point", "popular",
        "present", "primary", "produce", "produced", "question", "record", "refer",
        "releas", "release", "released", "rough", "roughly", "rule", "second",
        "serve", "served", "set", "short", "shortest", "show", "single", "size",
        "small", "smallest", "special", "specific", "stand", "standard", "star",
        "starred", "start", "started", "state", "states", "style", "system", "tall",
        "tallest", "term", "thing", "time", "title", "today", "total", "traditional",
        "true", "type", "unit", "united", "uniqu", "unique", "version", "wide",
        "widest", "win", "winner", "won", "word", "work", "world", "write",
        "written", "wrote", "year",
        # Bare measurement units (so feet vs meters on the same landmark still match)
        "centimet", "centimeter", "celsius", "degree", "dollar", "fahrenheit",
        "feet", "foot", "gallon", "gram", "hour", "inch", "kelvin", "kilogram",
        "kilomet", "kilometer", "lbs", "liter", "meter", "mile", "millimet",
        "millimeter", "million", "minute", "ounce", "percent", "percentage",
        "pound", "ton", "yard",
    }
)

_LEADING_FRAMING_PATTERNS: tuple[re.Pattern[str], ...] = tuple(
    re.compile(pat)
    for pat in (
        r"^(?:in|during|around|by)\s+(?:what|which)\s+(?:year|decade|century)\s+(?:did|was|were|is)\s+",
        r"^(?:what|which)\s+(?:year|decade|century)\s+(?:did|was|were|is)\s+",
        r"^(?:approximately|roughly|about|nearly|around)\s+how\s+(?:many|much|long|tall|old|far|high|deep|fast|wide|heavy)\s+(?:is|are|was|were|do|does|did|can)\s+",
        r"^(?:approximately|roughly|about|nearly|around)\s+how\s+(?:many|much|long|tall|old|far|high|deep|fast|wide|heavy)\s+",
        r"^how\s+(?:many|much|long|tall|old|far|high|deep|fast|wide|heavy)\s+(?:is|are|was|were|do|does|did|can)\s+",
        r"^how\s+(?:many|much|long|tall|old|far|high|deep|fast|wide|heavy)\s+",
        r"^(?:what|which)\s+(?:is|was|are|were)\s+the\s+(?:approximate|exact|estimated|average|official|total)?\s*(?:name|title|number|height|length|distance|population|age|year|value|amount|size|speed|weight|elevation)\s+of\s+(?:the\s+)?",
        r"^(?:what|which)\s+(?:is|was|are|were)\s+(?:the\s+)?",
        r"^which\s+of\s+the\s+following\s+",
        r"^(?:who|whom)\s+(?:is|was|are|were)\s+(?:the\s+)?",
        r"^(?:identify|name)\s+(?:this|the)\s+[a-z\s]{2,28}:\s*",
        r"^(?:identify|name)\s+(?:this|the)\s+",
    )
)

_TRAILING_UNIT_RE = re.compile(
    r"^([+-]?\d+(?:\.\d+)?)\s*"
    r"(?:feet|foot|ft|meters|meter|m|miles|mile|km|kilometers|kilometer|"
    r"years|year|yrs|yr|percent|pct|%|pounds|pound|lbs|lb|kilograms|kilogram|kg|"
    r"inches|inch|in|days|day|hours|hour|minutes|minute|seconds|second)\b.*$"
)


def _decomma_numbers(text: str) -> str:
    return re.sub(r"(?<=\d),(?=\d)", "", text)


def fingerprint_text(text: str) -> str:
    """Normalize text for exact duplicate detection."""
    lowered = _decomma_numbers(text.lower().strip())
    return re.sub(r"[^a-z0-9]+", " ", lowered).strip()


def canonical_answer(answer: str, unit: Optional[str] = None) -> str:
    """Normalize an answer string (stripping articles, commas in numbers, and trailing units)."""
    cleaned = _decomma_numbers((answer or "").lower().strip())
    cleaned = re.sub(r"\([^)]*\)", " ", cleaned)
    cleaned = re.sub(r"^(?:the|a|an)\s+", "", cleaned).strip()
    if unit:
        u_clean = re.escape(unit.lower().strip())
        if u_clean:
            cleaned = re.sub(rf"\s*{u_clean}s?\b.*$", "", cleaned).strip()
    m_unit = _TRAILING_UNIT_RE.match(cleaned)
    if m_unit:
        cleaned = m_unit.group(1)
    return fingerprint_text(cleaned)


def _parse_pure_number(text: str) -> Optional[float]:
    if not text:
        return None
    if re.fullmatch(r"[+-]?\d+(?:\.\d+)?", text):
        try:
            val = float(text)
            return val if math.isfinite(val) else None
        except ValueError:
            return None
    return None


def strip_trivia_framing(text: str) -> str:
    """Strip common trivia question prefixes and articles to isolate the core subject stem."""
    raw = _decomma_numbers((text or "").lower().strip())
    for pat in _LEADING_FRAMING_PATTERNS:
        updated = pat.sub("", raw, count=1).strip()
        if updated != raw and len(updated) >= 4:
            raw = updated
            break
    norm = re.sub(r"[^a-z0-9]+", " ", raw).strip()
    norm = re.sub(r"^(?:the|a|an)\s+", "", norm).strip()
    return norm


def _stem_token(token: str) -> str:
    """Deterministic light stemmer for English content tokens."""
    if not token or token.isdigit():
        return token
    # Normalize ordinals like 19th -> 19, 1st -> 1
    ord_match = re.fullmatch(r"(\d+)(?:st|nd|rd|th)", token)
    if ord_match:
        return ord_match.group(1)
    if len(token) <= 3:
        return token
    if token.endswith("ies") and len(token) >= 5:
        return token[:-3] + "y"
    if token.endswith("ing") and len(token) >= 6:
        return token[:-3]
    if token.endswith("ed") and len(token) >= 6:
        return token[:-2]
    if token.endswith(("ches", "shes", "xes", "zes", "sses")) and len(token) >= 6:
        return token[:-2]
    if token.endswith("s") and not token.endswith(("ss", "us", "is")) and len(token) >= 4:
        return token[:-1]
    return token


def extract_numbers(text: str) -> frozenset[str]:
    """Extract normalized cardinal/ordinal numbers from text."""
    decomma = _decomma_numbers((text or "").lower())
    nums: set[str] = set()
    for match in re.finditer(r"\b(\d+(?:\.\d+)?)(?:st|nd|rd|th)?\b", decomma):
        nums.add(match.group(1))
    return frozenset(nums)


def extract_content_tokens(text: str, category: str = "") -> frozenset[str]:
    """Extract salient stemmed content tokens, excluding stopwords and category words."""
    cat_tokens: set[str] = set()
    if category:
        cat_clean = re.sub(r"'s\b", "", _decomma_numbers(category.lower()))
        for raw_tok in re.findall(r"[a-z0-9]+", cat_clean):
            stemmed_cat = _stem_token(raw_tok)
            if stemmed_cat:
                cat_tokens.add(stemmed_cat)
                cat_tokens.add(raw_tok)

    cleaned = re.sub(r"'s\b", "", _decomma_numbers((text or "").lower()))
    result: set[str] = set()
    for raw_tok in re.findall(r"[a-z0-9]+", cleaned):
        if raw_tok in _STOPWORDS or raw_tok in cat_tokens:
            continue
        stemmed = _stem_token(raw_tok)
        if not stemmed or stemmed in _STOPWORDS or stemmed in cat_tokens:
            continue
        if stemmed.isdigit():
            result.add(stemmed)
        elif len(stemmed) >= 3 or (len(stemmed) == 2 and any(c.isdigit() for c in stemmed)):
            result.add(stemmed)
    return frozenset(result)


def _trigram_cosine(a: str, b: str) -> float:
    if not a or not b:
        return 0.0
    if a == b:
        return 1.0
    pa = f"  {a}  "
    pb = f"  {b}  "
    ca = Counter(pa[i : i + 3] for i in range(len(pa) - 2))
    cb = Counter(pb[i : i + 3] for i in range(len(pb) - 2))
    shared = set(ca) & set(cb)
    if not shared:
        return 0.0
    dot = sum(ca[g] * cb[g] for g in shared)
    na = math.sqrt(sum(v * v for v in ca.values()))
    nb = math.sqrt(sum(v * v for v in cb.values()))
    return dot / (na * nb) if na and nb else 0.0


@dataclass(frozen=True)
class QuestionSignature:
    """Precomputed multi-signal fingerprint of a trivia question and its answer."""

    q_fp: str
    raw_q_fp: str
    stripped_stem: str
    category_fp: str
    canon_answers: frozenset[str]
    numeric_val: Optional[float]
    prompt_numbers: frozenset[str]
    prompt_tokens: frozenset[str]
    answer_tokens: frozenset[str]
    all_tokens: frozenset[str]


def build_question_signature(
    question: str,
    answer: str,
    *,
    category: str = "",
    clues: Sequence[str] = (),
    choices: Sequence[str] = (),
    question_type: str = "",
    acceptable_answers: Sequence[str] = (),
    numeric_answer: Optional[float] = None,
    unit: Optional[str] = None,
) -> QuestionSignature:
    """Build a QuestionSignature from raw fields or a TriviaQuestion's attributes."""
    clean_clues = [c.strip() for c in (clues or ()) if c and c.strip()]
    clean_choices = [c.strip() for c in (choices or ()) if c and c.strip()]
    # For 3-clue and Two Truths & a Lie questions, `question` is often a short header
    # ("Identify this landmark:" / "Spot the lie:"), so clues/statements provide the distinguishing content.
    if clean_clues:
        full_prompt = f"{question} {' '.join(clean_clues)}".strip()
        stem_source = " ".join(clean_clues)
    elif question_type == "two_truths_lie" and clean_choices:
        ordered_choices = sorted(clean_choices, key=str.lower)
        full_prompt = f"{question} {' '.join(ordered_choices)}".strip()
        stem_source = " ".join(ordered_choices)
    else:
        full_prompt = question or ""
        stem_source = question or ""

    raw_q_fp = fingerprint_text(question or "")
    q_fp = fingerprint_text(full_prompt)
    stripped_stem = strip_trivia_framing(stem_source)
    category_fp = fingerprint_text(category or "")

    primary_canon = canonical_answer(answer or "", unit=unit)
    ans_set: set[str] = set()
    if primary_canon:
        ans_set.add(primary_canon)
    for alias in acceptable_answers or ():
        c_alias = canonical_answer(alias, unit=unit)
        if c_alias:
            ans_set.add(c_alias)

    num_val = numeric_answer if (numeric_answer is not None and math.isfinite(numeric_answer)) else None
    if num_val is None and primary_canon:
        num_val = _parse_pure_number(primary_canon)

    prompt_numbers = extract_numbers(stripped_stem)
    prompt_tokens = extract_content_tokens(full_prompt, category=category)
    answer_blob = " ".join([answer or "", *(acceptable_answers or ())])
    answer_tokens = extract_content_tokens(answer_blob, category=category)

    return QuestionSignature(
        q_fp=q_fp,
        raw_q_fp=raw_q_fp,
        stripped_stem=stripped_stem,
        category_fp=category_fp,
        canon_answers=frozenset(ans_set),
        numeric_val=num_val,
        prompt_numbers=prompt_numbers,
        prompt_tokens=prompt_tokens,
        answer_tokens=answer_tokens,
        all_tokens=prompt_tokens | answer_tokens,
    )


def signature_from_question(q: TriviaQuestion) -> QuestionSignature:
    return build_question_signature(
        q.question,
        q.answer,
        category=q.category,
        clues=q.clues,
        choices=q.choices,
        question_type=q.question_type,
        acceptable_answers=q.acceptable_answers,
        numeric_answer=q.numeric_answer,
        unit=q.unit,
    )


def are_questions_too_similar(
    sig_a: QuestionSignature,
    sig_b: QuestionSignature,
    *,
    cross_game: bool = False,
) -> tuple[bool, str]:
    """Return (is_duplicate_or_near_duplicate, reason) using 5 complementary checks."""
    # 1. Exact prompt fingerprint
    if sig_a.q_fp and sig_a.q_fp == sig_b.q_fp:
        return True, "exact_prompt"

    shared_prompt = sig_a.prompt_tokens & sig_b.prompt_tokens

    # 2. Canonical answer / alias / numeric target collision
    shared_ans = {a for a in (sig_a.canon_answers & sig_b.canon_answers) if len(a) >= 2}
    if shared_ans:
        non_num_shared = [a for a in shared_ans if _parse_pure_number(a) is None]
        if non_num_shared:
            if not cross_game:
                return True, "same_answer"
            if (
                shared_prompt
                or (sig_a.category_fp and sig_a.category_fp == sig_b.category_fp)
                or any(len(a.split()) >= 2 for a in non_num_shared)
            ):
                return True, "same_history_answer"
        else:
            # Pure numeric match (e.g. year or count)
            if shared_prompt:
                return True, "same_numeric_answer"
            if (
                not cross_game
                and sig_a.category_fp
                and sig_a.category_fp == sig_b.category_fp
                and sig_a.numeric_val is not None
                and abs(sig_a.numeric_val) >= 100
            ):
                return True, "same_category_numeric"

    if sig_a.numeric_val is not None and sig_b.numeric_val is not None:
        if abs(sig_a.numeric_val - sig_b.numeric_val) < 1e-6 and shared_prompt:
            return True, "same_numeric_value"
        denom = max(abs(sig_a.numeric_val), abs(sig_b.numeric_val))
        if (
            denom >= 50
            and abs(sig_a.numeric_val - sig_b.numeric_val) / denom <= 0.03
            and len(shared_prompt) >= 2
        ):
            return True, "near_numeric_duplicate"

    # Guard: avoid false-positiving on numbered series/editions ("Apollo 11" vs "Apollo 13")
    has_conflicting_numbers = bool(
        sig_a.prompt_numbers
        and sig_b.prompt_numbers
        and sig_a.prompt_numbers.isdisjoint(sig_b.prompt_numbers)
        and sig_a.canon_answers.isdisjoint(sig_b.canon_answers)
    )

    # 3. Fuzzy stripped-stem similarity (reworded duplicates)
    if (
        not has_conflicting_numbers
        and len(sig_a.stripped_stem) >= 10
        and len(sig_b.stripped_stem) >= 10
    ):
        seq_ratio = SequenceMatcher(None, sig_a.stripped_stem, sig_b.stripped_stem).ratio()
        tri_cos = _trigram_cosine(sig_a.stripped_stem, sig_b.stripped_stem)
        seq_thresh = 0.78 if cross_game else 0.72
        tri_thresh = 0.76 if cross_game else 0.70
        if seq_ratio >= seq_thresh or tri_cos >= tri_thresh:
            return True, "fuzzy_stem"

    # 4. Salient content-token overlap (same subject/fact angle, different phrasing or unit)
    if not has_conflicting_numbers and sig_a.prompt_tokens and sig_b.prompt_tokens:
        union_len = len(sig_a.prompt_tokens | sig_b.prompt_tokens)
        min_len = min(len(sig_a.prompt_tokens), len(sig_b.prompt_tokens))
        jaccard = len(shared_prompt) / union_len if union_len else 0.0
        overlap = len(shared_prompt) / min_len if min_len else 0.0
        if not cross_game:
            if len(shared_prompt) >= 3 and (jaccard >= 0.42 or overlap >= 0.65):
                return True, "keyword_overlap"
            if len(shared_prompt) >= 2 and overlap >= 0.66 and jaccard >= 0.48:
                return True, "keyword_overlap"
        else:
            if len(shared_prompt) >= 3 and jaccard >= 0.55 and overlap >= 0.75:
                return True, "history_keyword_overlap"

    # 5. "Flipped twin" check (Question A's specific non-pure-numeric answer is the subject of Question B)
    a_has_word = any(not t.isdigit() for t in sig_a.answer_tokens)
    b_has_word = any(not t.isdigit() for t in sig_b.answer_tokens)
    flipped = (a_has_word and sig_a.answer_tokens <= sig_b.prompt_tokens) or (
        b_has_word and sig_b.answer_tokens <= sig_a.prompt_tokens
    )
    if flipped:
        shared_all = sig_a.all_tokens & sig_b.all_tokens
        min_shared = 4 if cross_game else 3
        if len(shared_all) >= min_shared and len(shared_prompt) >= 1:
            return True, "flipped_twin"

    return False, ""


class SessionQuestionGuard(set):  # type: ignore[type-arg]
    """ Drop-in `set` replacement for `session_seen_fps` that enforces full fuzzy & concept deduplication."""

    def __init__(self) -> None:
        super().__init__()
        self.signatures: list[QuestionSignature] = []
        self.question_ids: set[str] = set()

    def clear(self) -> None:
        super().clear()
        self.signatures.clear()
        self.question_ids.clear()

    def check(self, q: TriviaQuestion) -> tuple[bool, str, QuestionSignature]:
        """Return (is_duplicate, reason, signature) against all questions registered in this session."""
        sig = signature_from_question(q)
        if not sig.q_fp:
            return True, "empty_prompt", sig
        if sig.q_fp in self:
            return True, "exact_prompt", sig
        for existing in self.signatures:
            too_close, reason = are_questions_too_similar(sig, existing, cross_game=False)
            if too_close:
                return True, reason, sig
        return False, "", sig

    def register(self, q: TriviaQuestion, sig: Optional[QuestionSignature] = None) -> QuestionSignature:
        """Record an accepted question's fingerprints and full concept signature."""
        resolved = sig or signature_from_question(q)
        if resolved.q_fp:
            self.add(resolved.q_fp)
        if (
            q.question_type not in ("three_clue", "two_truths_lie", "rapid_fire_blitz")
            and resolved.raw_q_fp
        ):
            self.add(resolved.raw_q_fp)
        if q.id not in self.question_ids:
            self.question_ids.add(q.id)
            self.signatures.append(resolved)
        return resolved


class QuestionHistory:
    """Tracks previously asked questions across games to avoid repeats, near-duplicates, and clichés."""

    def __init__(
        self,
        history_file: Optional[Path] = None,
        max_entries: int = 300,
    ) -> None:
        self.history_file = history_file or HISTORY_FILE
        self.max_entries = max_entries
        self._lock = Lock()
        self._entries: list[dict[str, Any]] = self._load()
        self._signatures: list[QuestionSignature] = [
            self._sig_from_entry(e) for e in self._entries
        ]

    @staticmethod
    def _sig_from_entry(entry: dict[str, Any]) -> QuestionSignature:
        clues = entry.get("clues")
        clues_list = clues if isinstance(clues, list) else []
        choices = entry.get("choices")
        choices_list = choices if isinstance(choices, list) else []
        q_type = str(entry.get("question_type") or "")
        acc = entry.get("acceptable_answers")
        acc_list = acc if isinstance(acc, list) else []
        num_raw = entry.get("numeric_answer")
        num_val = float(num_raw) if isinstance(num_raw, (int, float)) else None
        return build_question_signature(
            str(entry.get("question") or ""),
            str(entry.get("answer") or ""),
            category=str(entry.get("category") or ""),
            clues=[str(c) for c in clues_list],
            choices=[str(c) for c in choices_list],
            question_type=q_type,
            acceptable_answers=[str(a) for a in acc_list],
            numeric_answer=num_val,
            unit=str(entry.get("unit") or "") or None,
        )

    def _load(self) -> list[dict[str, Any]]:
        try:
            if not self.history_file.exists():
                return []
            with self.history_file.open("r", encoding="utf-8") as f:
                data = json.load(f)
                if isinstance(data, list):
                    return [item for item in data if isinstance(item, dict)]
        except Exception as exc:
            logger.warning("Failed to load history from %s: %s", self.history_file, exc)
        return []

    def _save(self) -> None:
        self.history_file.parent.mkdir(parents=True, exist_ok=True)
        tmp_path = self.history_file.with_suffix(".tmp")
        with tmp_path.open("w", encoding="utf-8") as f:
            json.dump(self._entries[-self.max_entries :], f, indent=2)
        tmp_path.replace(self.history_file)

    def count(self) -> int:
        with self._lock:
            return len(self._entries)

    def is_duplicate(
        self,
        question: str,
        answer: str,
        *,
        category: str = "",
        clues: Sequence[str] = (),
        choices: Sequence[str] = (),
        question_type: str = "",
        acceptable_answers: Sequence[str] = (),
        numeric_answer: Optional[float] = None,
        unit: Optional[str] = None,
    ) -> bool:
        cand_sig = build_question_signature(
            question,
            answer,
            category=category,
            clues=clues,
            choices=choices,
            question_type=question_type,
            acceptable_answers=acceptable_answers,
            numeric_answer=numeric_answer,
            unit=unit,
        )
        if not cand_sig.q_fp:
            return False
        with self._lock:
            for entry_sig in self._signatures:
                too_close, _ = are_questions_too_similar(
                    cand_sig, entry_sig, cross_game=True
                )
                if too_close:
                    return True
            return False

    def is_duplicate_question(self, q: TriviaQuestion) -> bool:
        return self.is_duplicate(
            q.question,
            q.answer,
            category=q.category,
            clues=q.clues,
            choices=q.choices,
            question_type=q.question_type,
            acceptable_answers=q.acceptable_answers,
            numeric_answer=q.numeric_answer,
            unit=q.unit,
        )

    @staticmethod
    def _format_avoid_entry(entry: dict[str, Any]) -> str:
        ans = str(entry.get("answer") or "").strip()
        cat = str(entry.get("category") or "").strip()
        q = str(entry.get("question") or "").strip()
        clues = entry.get("clues")
        choices = entry.get("choices")
        if isinstance(clues, list) and clues:
            q_display = f"{q} {clues[0]}".strip()
        elif entry.get("question_type") == "two_truths_lie" and isinstance(choices, list) and choices:
            q_display = f"{q} {choices[0]}".strip()
        else:
            q_display = q
        snippet = q_display[:90] + ("..." if len(q_display) > 90 else "")
        if ans:
            return f"{ans} ({cat}: {snippet})" if cat else f"{ans} ({snippet})"
        return snippet

    def get_recent_avoid_list(
        self,
        limit: int = 40,
        categories: Optional[Sequence[str]] = None,
    ) -> list[str]:
        cat_fps = {fingerprint_text(c) for c in (categories or ()) if c and c.strip()}
        with self._lock:
            recent_reversed = list(reversed(self._entries))

        prioritized: list[dict[str, Any]] = []
        remainder: list[dict[str, Any]] = []
        for entry in recent_reversed:
            entry_cat_fp = fingerprint_text(str(entry.get("category") or ""))
            if cat_fps and entry_cat_fp in cat_fps:
                prioritized.append(entry)
            else:
                remainder.append(entry)

        ordered = (prioritized + remainder)[:limit]
        avoid: list[str] = []
        for entry in ordered:
            formatted = self._format_avoid_entry(entry)
            if formatted:
                avoid.append(formatted)
        return avoid

    def record(self, questions: Sequence[TriviaQuestion]) -> None:
        if not questions:
            return
        now_iso = datetime.now(timezone.utc).isoformat()
        with self._lock:
            existing_fps = {sig.q_fp for sig in self._signatures if sig.q_fp}
            changed = False
            for q in questions:
                sig = signature_from_question(q)
                if not sig.q_fp or sig.q_fp in existing_fps:
                    continue
                existing_fps.add(sig.q_fp)
                entry: dict[str, Any] = {
                    "question": q.question,
                    "answer": q.answer,
                    "category": q.category,
                    "question_type": q.question_type,
                    "asked_at": now_iso,
                }
                if q.clues:
                    entry["clues"] = list(q.clues)
                if q.choices:
                    entry["choices"] = list(q.choices)
                if q.acceptable_answers:
                    entry["acceptable_answers"] = list(q.acceptable_answers)
                if q.numeric_answer is not None:
                    entry["numeric_answer"] = q.numeric_answer
                if q.unit:
                    entry["unit"] = q.unit
                self._entries.append(entry)
                self._signatures.append(sig)
                changed = True
            if changed:
                self._entries = self._entries[-self.max_entries :]
                self._signatures = self._signatures[-self.max_entries :]
                try:
                    self._save()
                except Exception as exc:
                    logger.warning("Failed to save question history: %s", exc)

    def clear(self) -> None:
        with self._lock:
            self._entries = []
            self._signatures = []
            if self.history_file.exists():
                try:
                    self.history_file.unlink()
                except Exception as exc:
                    logger.warning("Failed to delete history file: %s", exc)
