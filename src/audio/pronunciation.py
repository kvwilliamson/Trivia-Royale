"""Spoken-only TTS pronunciation normalizer and persistent custom pronunciation dictionary.

UI display text is never modified; only the string passed to TTS engines is rewritten.
Offline rules (comma numbers, currency, decades, units, Roman numerals, homographs,
acronyms, and French/foreign words) apply strictly to local offline voices (Kokoro / Piper)
so Gemini AI's native multilingual pronunciation stays untouched unless a rule has scope="all".
"""

from __future__ import annotations

import json
import logging
import re
from pathlib import Path
from threading import Lock
from typing import Any, Literal, Optional

from src.config import USER_CONFIG_DIR

logger = logging.getLogger("trivia_royale.pronunciation")

PRONUNCIATIONS_FILE: Path = USER_CONFIG_DIR / "pronunciations.json"

RuleScope = Literal["offline", "all"]

_ONES = (
    "", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
    "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen",
    "seventeen", "eighteen", "nineteen",
)
_TENS = ("", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety")
_SCALES = ("", "thousand", "million", "billion", "trillion")

_ROMAN_CARDINALS: dict[str, str] = {
    "II": "Two", "III": "Three", "IV": "Four", "V": "Five", "VI": "Six",
    "VII": "Seven", "VIII": "Eight", "IX": "Nine", "X": "Ten",
    "XI": "Eleven", "XII": "Twelve", "XIII": "Thirteen", "XIV": "Fourteen",
    "XV": "Fifteen", "XVI": "Sixteen", "XVII": "Seventeen", "XVIII": "Eighteen",
    "XIX": "Nineteen", "XX": "Twenty", "XXI": "Twenty-One",
    "L": "Fifty", "LV": "Fifty-Five", "LVIII": "Fifty-Eight", "LIX": "Fifty-Nine", "LX": "Sixty",
}

_ROMAN_ORDINALS: dict[str, str] = {
    "II": "the Second", "III": "the Third", "IV": "the Fourth", "V": "the Fifth",
    "VI": "the Sixth", "VII": "the Seventh", "VIII": "the Eighth", "IX": "the Ninth",
    "X": "the Tenth", "XI": "the Eleventh", "XII": "the Twelfth", "XIII": "the Thirteenth",
    "XIV": "the Fourteenth", "XV": "the Fifteenth", "XVI": "the Sixteenth",
    "XVII": "the Seventeenth", "XVIII": "the Eighteenth",
}

_DECADE_WORDS: dict[int, str] = {
    0: "hundreds", 10: "tens", 20: "twenties", 30: "thirties", 40: "forties",
    50: "fifties", 60: "sixties", 70: "seventies", 80: "eighties", 90: "nineties",
}


def int_to_words(n: int) -> str:
    if n == 0:
        return "zero"
    if n < 0:
        return f"minus {int_to_words(-n)}"

    def _chunk(num: int) -> str:
        parts: list[str] = []
        if num >= 100:
            parts.append(f"{_ONES[num // 100]} hundred")
            num %= 100
        if num >= 20:
            t = _TENS[num // 10]
            o = _ONES[num % 10]
            parts.append(f"{t}-{o}" if o else t)
        elif num > 0:
            parts.append(_ONES[num])
        return " ".join(parts)

    groups: list[str] = []
    scale_idx = 0
    while n > 0 and scale_idx < len(_SCALES):
        chunk = n % 1000
        if chunk:
            words = _chunk(chunk)
            scale = _SCALES[scale_idx]
            groups.append(f"{words} {scale}".strip() if scale else words)
        n //= 1000
        scale_idx += 1
    return " ".join(reversed(groups))


def _number_token_to_words(raw_num: str) -> str:
    cleaned = raw_num.replace(",", "")
    if "." in cleaned:
        whole_s, frac_s = cleaned.split(".", 1)
        whole = int(whole_s) if whole_s else 0
        spoken_frac = " ".join(_ONES[int(d)] if d != "0" else "zero" for d in frac_s if d.isdigit())
        return f"{int_to_words(whole)} point {spoken_frac}".strip()
    return int_to_words(int(cleaned))


# --- Automatic Rule-Based Normalizers (Offline Voices Only) ---

_CURRENCY_SCALE_RE = re.compile(
    r"\$(\d[\d,]*(?:\.\d+)?)\s*(million|billion|trillion)\b",
    re.IGNORECASE,
)
_CURRENCY_RE = re.compile(r"\$(\d[\d,]*)(?:\.(\d{2}))?\b")
_DECADE_RE = re.compile(r"\b(1[0-9]|20)([0-9]0)s\b")
_MONARCH_ROMAN_RE = re.compile(
    r"\b(Elizabeth|Charles|Louis|Henry|Edward|George|Richard|Philip|Napoleon|King|Queen|Pope|Pius|John Paul|Benedict|Leo)\s+"
    r"(II|III|IV|V|VI|VII|VIII|IX|X|XI|XII|XIII|XIV|XV|XVI|XVII|XVIII)\b"
)
_EVENT_ROMAN_RE = re.compile(
    r"\b(World War|Super Bowl|Apollo|Artemis|Voyager|Chapter|Part|Act)\s+"
    r"(II|III|IV|V|VI|VII|VIII|IX|X|XI|XII|XIII|XIV|XV|XVI|XVII|XVIII|XIX|XX|XXI|L|LV|LVIII|LIX|LX)\b"
)
_UNIT_PATTERNS: tuple[tuple[re.Pattern[str], str], ...] = (
    (re.compile(r"(\d[\d,\.]*)\s*°\s*F\b"), r"\1 degrees Fahrenheit"),
    (re.compile(r"(\d[\d,\.]*)\s*°\s*C\b"), r"\1 degrees Celsius"),
    (re.compile(r"(\d[\d,\.]*)\s*km/s\b", re.IGNORECASE), r"\1 kilometers per second"),
    (re.compile(r"(\d[\d,\.]*)\s*km/h\b", re.IGNORECASE), r"\1 kilometers per hour"),
    (re.compile(r"(\d[\d,\.]*)\s*mph\b", re.IGNORECASE), r"\1 miles per hour"),
    (re.compile(r"(\d[\d,\.]*)\s*mL\b"), r"\1 milliliters"),
    (re.compile(r"(\d[\d,\.]*)\s*mm\b"), r"\1 millimeter"),
    (re.compile(r"(\d[\d,\.]*)\s*cm\b"), r"\1 centimeters"),
    (re.compile(r"(\d[\d,\.]*)\s*kg\b"), r"\1 kilograms"),
)
_COMMA_NUMBER_RE = re.compile(r"\b(\d{1,3}(?:,\d{3})+)(?:\.(\d+))?\b")


# Case-sensitive uppercase acronym fixes verified against Kokoro's espeak-ng phonemizer
_CASE_SENSITIVE_OFFLINE_ACRONYMS: tuple[tuple[re.Pattern[str], str], ...] = (
    (re.compile(r"\bNCAA\b"), "N C A A"),
    (re.compile(r"\bUCI\b"), "U C I"),
    (re.compile(r"\bUNESCO\b"), "yoo-NES-koh"),
    (re.compile(r"\bUEFA\b"), "yoo-AY-fuh"),
    (re.compile(r"\bUSGS\b"), "U S G S"),
    (re.compile(r"\bUSS\b"), "U S S"),
    (re.compile(r"\bATP\b"), "A T P"),
    (re.compile(r"\bEMF\b"), "E M F"),
    (re.compile(r"\bESP\b"), "E S P"),
    (re.compile(r"\bNES\b"), "N E S"),
    (re.compile(r"\bCE\b"), "C E"),
    (re.compile(r"\bSI\b"), "S I"),
    (re.compile(r"\bUC\b"), "U C"),
)

# Universal rules applied to ALL voices (including Gemini)
DEFAULT_ALL_VOICE_RULES: list[dict[str, str]] = [
    {"source": "Kasha", "spoken": "Kaysha", "scope": "all"},
]

# Audited preloaded offline rules verified against Kokoro's espeak-ng phonemizer across all 883 questions
DEFAULT_OFFLINE_RULES: list[dict[str, str]] = [
    # Homograph phrase rules (context-safe so "live on stage" / "lead singer" stay intact)
    {"source": "family live", "spoken": "family liv", "scope": "offline"},
    {"source": "actually live", "spoken": "actually liv", "scope": "offline"},
    {"source": "crocodiles live", "spoken": "crocodiles liv", "scope": "offline"},
    {"source": "does he live", "spoken": "does he liv", "scope": "offline"},
    {"source": "does she live", "spoken": "does she liv", "scope": "offline"},
    {"source": "do they live", "spoken": "do they liv", "scope": "offline"},
    {"source": "did they live", "spoken": "did they liv", "scope": "offline"},
    {"source": "alloy of lead", "spoken": "alloy of led", "scope": "offline"},
    {"source": "lead-based", "spoken": "led-based", "scope": "offline"},
    {"source": "blood lead", "spoken": "blood led", "scope": "offline"},
    {"source": "dramatic close of", "spoken": "dramatic cloze of", "scope": "offline"},
    {"source": "close within", "spoken": "cloze within", "scope": "offline"},
    # Mispronounced English words in Kokoro
    {"source": "protagonist", "spoken": "pro-tag-uh-nist", "scope": "offline"},
    {"source": "protagonists", "spoken": "pro-tag-uh-nists", "scope": "offline"},
    # Audited French, European, Cycling, Wine, and Mythology terms from the 883-question bank
    {"source": "Châteauneuf-du-Pape", "spoken": "Shah-toe-nuff doo Pahp", "scope": "offline"},
    {"source": "Champs-Élysées", "spoken": "Shahmz Eh-lee-zay", "scope": "offline"},
    {"source": "Guillain-Barré", "spoken": "Gee-yahn Bah-ray", "scope": "offline"},
    {"source": "Giro d'Italia", "spoken": "Jeer-oh dee-Tahl-yah", "scope": "offline"},
    {"source": "Alpe d'Huez", "spoken": "Alp doo-ez", "scope": "offline"},
    {"source": "Mont Ventoux", "spoken": "Mohn Vahn-too", "scope": "offline"},
    {"source": "Tourmalet", "spoken": "Toor-mah-lay", "scope": "offline"},
    {"source": "départements", "spoken": "day-part-mahn", "scope": "offline"},
    {"source": "Béchamel", "spoken": "bay-shah-mel", "scope": "offline"},
    {"source": "velouté", "spoken": "veh-loo-tay", "scope": "offline"},
    {"source": "apéritif", "spoken": "ah-pair-ih-teef", "scope": "offline"},
    {"source": "Académie", "spoken": "ah-kah-day-mee", "scope": "offline"},
    {"source": "Cinéma", "spoken": "sin-eh-mah", "scope": "offline"},
    {"source": "Reykjavík", "spoken": "Rake-yuh-veek", "scope": "offline"},
    {"source": "Mjölnir", "spoken": "Myol-neer", "scope": "offline"},
    {"source": "Ragnarök", "spoken": "Rag-nah-rock", "scope": "offline"},
    {"source": "Versailles", "spoken": "Vair-sigh", "scope": "offline"},
    {"source": "Croissant", "spoken": "Kwah-sahn", "scope": "offline"},
    {"source": "Château", "spoken": "Shah-toe", "scope": "offline"},
    {"source": "Louvre", "spoken": "Loov-ruh", "scope": "offline"},
    {"source": "Izoard", "spoken": "Ee-zwahr", "scope": "offline"},
    {"source": "Musée", "spoken": "Mew-zay", "scope": "offline"},
    {"source": "Médoc", "spoken": "May-dock", "scope": "offline"},
    {"source": "Fête", "spoken": "feht", "scope": "offline"},
    {"source": "fève", "spoken": "fehv", "scope": "offline"},
]


def _compile_rule(source: str) -> re.Pattern[str]:
    escaped = re.escape(source.strip())
    prefix = r"\b" if source and source[0].isalnum() else ""
    suffix = r"\b" if source and source[-1].isalnum() else ""
    return re.compile(f"{prefix}{escaped}{suffix}", re.IGNORECASE)


def _apply_rule_list(text: str, rules: list[dict[str, str]]) -> str:
    # Longest phrases first so multi-word context rules win over shorter single-word rules
    ordered = sorted(
        (r for r in rules if r.get("source") and r.get("spoken")),
        key=lambda r: len(r["source"]),
        reverse=True,
    )
    out = text
    for rule in ordered:
        pat = _compile_rule(rule["source"])
        out = pat.sub(rule["spoken"], out)
    return out


def _apply_structural_offline_normalizers(text: str) -> str:
    # 1. Currency with scale ($500 million -> five hundred million dollars)
    def _repl_curr_scale(m: re.Match[str]) -> str:
        return f"{_number_token_to_words(m.group(1))} {m.group(2).lower()} dollars"

    out = _CURRENCY_SCALE_RE.sub(_repl_curr_scale, text)

    # 2. Standard currency ($200,000 -> two hundred thousand dollars, $3.95 -> three dollars and ninety-five cents)
    def _repl_curr(m: re.Match[str]) -> str:
        whole_val = int(m.group(1).replace(",", ""))
        cents_s = m.group(2)
        dollar_word = "dollar" if whole_val == 1 else "dollars"
        spoken = f"{int_to_words(whole_val)} {dollar_word}"
        if cents_s:
            cents_val = int(cents_s)
            if cents_val:
                cent_word = "cent" if cents_val == 1 else "cents"
                spoken += f" and {int_to_words(cents_val)} {cent_word}"
        return spoken

    out = _CURRENCY_RE.sub(_repl_curr, out)

    # 3. Decades (1990s -> nineteen nineties, 2020s -> twenty twenties, 1400s -> fourteen hundreds)
    def _repl_decade(m: re.Match[str]) -> str:
        century = int(m.group(1))
        dec = int(m.group(2))
        dec_word = _DECADE_WORDS.get(dec, str(dec))
        return f"{int_to_words(century)} {dec_word}"

    out = _DECADE_RE.sub(_repl_decade, out)

    # 4. Contextual Roman numerals (monarchs -> ordinals, events -> cardinals)
    out = _MONARCH_ROMAN_RE.sub(
        lambda m: f"{m.group(1)} {_ROMAN_ORDINALS.get(m.group(2), m.group(2))}",
        out,
    )
    out = _EVENT_ROMAN_RE.sub(
        lambda m: f"{m.group(1)} {_ROMAN_CARDINALS.get(m.group(2), m.group(2))}",
        out,
    )

    # 5. Units
    for pat, repl in _UNIT_PATTERNS:
        out = pat.sub(repl, out)

    # 6. Remaining comma-formatted numbers (2,000 -> two thousand)
    def _repl_comma_num(m: re.Match[str]) -> str:
        whole = int(m.group(1).replace(",", ""))
        frac = m.group(2)
        spoken_whole = int_to_words(whole)
        if frac:
            spoken_frac = " ".join(_ONES[int(d)] if d != "0" else "zero" for d in frac)
            return f"{spoken_whole} point {spoken_frac}"
        return spoken_whole

    out = _COMMA_NUMBER_RE.sub(_repl_comma_num, out)

    # 7. Standalone 4-digit years (1885 -> eighteen eighty-five, 1975 -> nineteen seventy-five)
    out = _YEAR_RE.sub(
        lambda m: _year_to_words(int(m.group(1)), int(m.group(2))),
        out,
    )

    # 8. Case-sensitive uppercase acronyms
    for pat, repl in _CASE_SENSITIVE_OFFLINE_ACRONYMS:
        out = pat.sub(repl, out)

    return out


_YEAR_RE = re.compile(
    r"(?<![#\$\.\-\d])\b(1[1-9]|20)(\d{2})\b"
    r"(?!\s*(?:feet|foot|ft|meters?|m|miles?|km|kilometers?|pounds?|lbs?|tons?|"
    r"kilograms?|kg|dollars?|cents?|euros?|people|players?|calories?|watts?|volts?|"
    r"degrees?|percent|%|episodes?|songs?|pages?|words?|points?|pts|rpm|mph|kph|mhz|ghz|gb|mb|kb)\b)",
    re.IGNORECASE,
)


def _year_to_words(century: int, yy: int) -> str:
    if century == 20 and yy == 0:
        return "two thousand"
    if century == 20 and yy < 10:
        return f"two thousand {int_to_words(yy)}"
    if yy == 0:
        return f"{int_to_words(century)} hundred"
    if yy < 10:
        return f"{int_to_words(century)} oh {int_to_words(yy)}"
    return f"{int_to_words(century)} {int_to_words(yy)}"


class PronunciationManager:
    """Manages built-in audited pronunciation rules + user-saved custom overrides."""

    def __init__(self, rules_file: Optional[Path] = None) -> None:
        self.rules_file = rules_file or PRONUNCIATIONS_FILE
        self._lock = Lock()
        self._loaded_mtime: Optional[float] = None
        self._user_rules: list[dict[str, str]] = self._load_user_rules()

    def _load_user_rules(self) -> list[dict[str, str]]:
        try:
            if self.rules_file.exists():
                self._loaded_mtime = self.rules_file.stat().st_mtime
                raw = json.loads(self.rules_file.read_text(encoding="utf-8"))
                if isinstance(raw, list):
                    cleaned: list[dict[str, str]] = []
                    for item in raw:
                        if not isinstance(item, dict):
                            continue
                        src = str(item.get("source") or "").strip()
                        spk = str(item.get("spoken") or "").strip()
                        scope = "all" if item.get("scope") == "all" else "offline"
                        if src and spk:
                            cleaned.append({"source": src, "spoken": spk, "scope": scope})
                    return cleaned
            else:
                self._loaded_mtime = None
        except Exception as exc:
            logger.warning("Could not load custom pronunciations from %s: %s", self.rules_file, exc)
        return []

    def _refresh_if_changed_locked(self) -> None:
        try:
            if not self.rules_file.exists():
                if self._loaded_mtime is not None:
                    self._loaded_mtime = None
                    self._user_rules = []
                return
            mtime = self.rules_file.stat().st_mtime
            if self._loaded_mtime != mtime:
                self._user_rules = self._load_user_rules()
        except Exception as exc:
            logger.warning("Could not refresh custom pronunciations from %s: %s", self.rules_file, exc)

    def _save_user_rules(self) -> None:
        self.rules_file.parent.mkdir(parents=True, exist_ok=True)
        tmp = self.rules_file.with_suffix(".tmp")
        tmp.write_text(json.dumps(self._user_rules, indent=2, ensure_ascii=False), encoding="utf-8")
        tmp.replace(self.rules_file)
        try:
            self._loaded_mtime = self.rules_file.stat().st_mtime
        except OSError:
            self._loaded_mtime = None

    def list_public(self) -> dict[str, Any]:
        with self._lock:
            self._refresh_if_changed_locked()
            return {
                "user_rules": list(self._user_rules),
                "builtin_offline_count": len(DEFAULT_OFFLINE_RULES) + len(_CASE_SENSITIVE_OFFLINE_ACRONYMS),
                "builtin_all_count": len(DEFAULT_ALL_VOICE_RULES),
            }

    def upsert_rule(self, source: str, spoken: str, scope: RuleScope = "offline") -> dict[str, str]:
        src = (source or "").strip()
        spk = (spoken or "").strip()
        if not src or not spk:
            raise ValueError("Both 'source' word/phrase and 'spoken' pronunciation are required.")
        norm_scope: RuleScope = "all" if scope == "all" else "offline"
        record = {"source": src, "spoken": spk, "scope": norm_scope}
        with self._lock:
            self._refresh_if_changed_locked()
            self._user_rules = [
                r for r in self._user_rules if r["source"].lower() != src.lower()
            ]
            self._user_rules.append(record)
            self._save_user_rules()
        return record

    def delete_rule(self, source: str) -> bool:
        target = (source or "").strip().lower()
        if not target:
            return False
        with self._lock:
            self._refresh_if_changed_locked()
            before = len(self._user_rules)
            self._user_rules = [r for r in self._user_rules if r["source"].lower() != target]
            changed = len(self._user_rules) != before
            if changed:
                self._save_user_rules()
            return changed

    def _merged_rules(self, *, include_offline: bool, extra_rule: Optional[dict[str, str]] = None) -> list[dict[str, str]]:
        by_key: dict[str, dict[str, str]] = {}
        for r in DEFAULT_ALL_VOICE_RULES:
            by_key[r["source"].lower()] = r
        if include_offline:
            for r in DEFAULT_OFFLINE_RULES:
                by_key[r["source"].lower()] = r
        with self._lock:
            self._refresh_if_changed_locked()
            for r in self._user_rules:
                if include_offline or r["scope"] == "all":
                    by_key[r["source"].lower()] = r
        if extra_rule and extra_rule.get("source") and extra_rule.get("spoken"):
            if include_offline or extra_rule.get("scope") == "all":
                by_key[extra_rule["source"].strip().lower()] = {
                    "source": extra_rule["source"].strip(),
                    "spoken": extra_rule["spoken"].strip(),
                    "scope": "all" if extra_rule.get("scope") == "all" else "offline",
                }
        return list(by_key.values())

    def apply_universal(self, text: str, *, extra_rule: Optional[dict[str, str]] = None) -> str:
        """Apply only 'all'-scope rules (safe for Gemini AI TTS)."""
        return _apply_rule_list(text, self._merged_rules(include_offline=False, extra_rule=extra_rule))

    def apply_offline(self, text: str, *, extra_rule: Optional[dict[str, str]] = None) -> str:
        """Apply full offline normalization + all built-in and user offline rules (for Kokoro/Piper)."""
        # Apply phrase/word rules first (e.g. "1980s" is handled by structural, "family live" before numbers)
        out = _apply_structural_offline_normalizers(text)
        out = _apply_rule_list(out, self._merged_rules(include_offline=True, extra_rule=extra_rule))
        return out
