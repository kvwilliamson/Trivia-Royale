"""Prompt engineering for high-craft, difficulty-calibrated, multi-format trivia generation."""

from __future__ import annotations

from datetime import datetime
from typing import Literal, Optional, Sequence


FormatMode = Literal["mixed", "classic"]

ALL_QUESTION_FORMATS: tuple[str, ...] = (
    "standard",
    "multiple_choice",
    "three_clue",
    "two_truths_lie",
    "rapid_fire_blitz",
    "closest_guess",
)

FORMAT_MIX_WEIGHTS: dict[str, int] = {
    "standard": 30,
    "multiple_choice": 18,
    "three_clue": 16,
    "two_truths_lie": 14,
    "rapid_fire_blitz": 10,
    "closest_guess": 12,
}


def resolve_allowed_formats(
    format_mode: FormatMode = "mixed",
    allowed_formats: Optional[Sequence[str]] = None,
) -> tuple[str, ...]:
    """Resolve the canonical tuple of enabled question types from format_mode + optional allowed_formats."""
    if allowed_formats:
        valid = {fmt.strip() for fmt in allowed_formats if isinstance(fmt, str) and fmt.strip()}
        ordered = tuple(fmt for fmt in ALL_QUESTION_FORMATS if fmt in valid)
        if ordered:
            return ordered
    if format_mode == "classic":
        return ("standard",)
    return ALL_QUESTION_FORMATS


def _build_difficulty_clause(difficulties: Sequence[str]) -> str:
    chosen = set(difficulties) if difficulties else {"Medium"}
    lines: list[str] = ["DIFFICULTY CALIBRATION (STRICT — match the requested difficulty tier accurately):"]
    if "Easy" in chosen:
        lines.append(
            "- `Easy`: Genuinely accessible, fun, family-game-night trivia that 80-90% of everyday casual adults know right away! "
            "Use famous household-name subjects (blockbuster movies, iconic songs, famous landmarks, everyday pop culture, well-known history/animals). "
            "Keep `Easy` questions SHORT, DIRECT, and CLEAR (1 crisp sentence, ideally 10-18 words—NEVER a dense 35-word paragraph stuffed with obscure names, dates, flight numbers, or trivia footnotes). "
            "For `Easy` `three_clue` questions, the answer must be a widely recognized household name and every clue should be short, plain-English, and recognizable. "
            "For `Easy` `two_truths_lie` questions, pair two well-known facts with one plausible-sounding, real-world falsehood (such as a swapped origin, common myth, or tweaked everyday detail) that casual players can still spot—NEVER use silly, cartoonish, sci-fi, or obviously absurd nonsense. "
            "For `Easy` `rapid_fire_blitz` rounds, write 6 super-snappy, everyday 4-to-10-word prompts with unmistakable 1-to-2-word answers."
        )
    if "Medium" in chosen:
        lines.append(
            "- `Medium`: Classic pub-trivia sweet spot—familiar topics with an engaging twist that roughly 50-65% of players can solve or deduce. Keep wording crisp (1-2 concise sentences). "
            "For `Medium` `two_truths_lie` questions, make the lie a convincing, realistic-sounding falsehood (swapped record, tweaked location/era, or believable myth) that makes players pause and debate."
        )
    if "Hard" in chosen:
        lines.append(
            "- `Hard`: True Jeopardy! / championship challenge—deeper cuts, specific records, history, science, or arts that roughly 20-35% of players nail. "
            "For `Hard` `two_truths_lie` questions, craft a subtle, expert-level falsehood (a near-miss detail or plausible false attribution) that blends seamlessly with the two truths."
        )
    return "\n".join(lines)


def build_generation_prompt(
    *,
    categories: Sequence[str],
    difficulties: Sequence[str],
    count: int,
    format_mode: FormatMode = "mixed",
    allowed_formats: Optional[Sequence[str]] = None,
    avoid_items: Sequence[str] = (),
    is_final: bool = False,
    use_search_grounding: bool = True,
) -> tuple[str, str]:
    """Return (system_instruction, user_prompt) tuned for crisp, accurate live trivia."""
    current_year = datetime.now().year
    cats_text = ", ".join(categories) if categories else "General Knowledge"
    diffs_text = ", ".join(difficulties) if difficulties else "Medium"
    difficulty_clause = _build_difficulty_clause(difficulties)

    system_instruction = (
        "You are an engaging television and living-room game-show trivia writer. "
        "Your questions are crisp, fun to read aloud, fair, and have ONE unambiguous, factually verified answer. "
        "STRICT CATEGORY RULE: Every single question MUST belong exclusively to the allowed categories listed in the prompt. "
        "Never drift into unrelated general-knowledge topics, even for unique or niche categories. "
        "STRICT DIFFICULTY RULE: Honor the requested difficulty level faithfully—`Easy` must truly feel easy, short, and mainstream for casual players, "
        "`Medium` is classic pub-trivia level, and `Hard` is championship level. Never write obscure or overly wordy questions when `Easy` is requested. "
        "DISTINCT CONCEPT RULE: Every question in the batch MUST cover a completely distinct person, work, landmark, "
        "event, organism, or statistic. NEVER ask two questions about the same subject—even if worded differently, "
        "measured in different units, asked from the reverse angle, or placed in a different format (`standard`, "
        "`multiple_choice`, `three_clue`, `two_truths_lie`, `rapid_fire_blitz`, `closest_guess`). "
        "ANTI-CLICHÉ RULE: Avoid the handful of most overused stock trivia clichés (the capital of Australia, "
        "the chemical symbol for gold Au, the painter of the Mona Lisa, 'mitochondria is the powerhouse of the cell', or the year the Titanic sank). "
        "FOREIGN SPELLING RULE: Always preserve authentic native accents and diacritics on French and other foreign words, names, and titles "
        "(e.g., Château, Crème Brûlée, Musée du Louvre, Édith Piaf, François, garçon) and wrap quoted foreign phrases in quotation marks so voice narration pronounces them authentically."
    )

    if use_search_grounding:
        grounding_clause = (
            f"Use web search whenever helpful to verify exact dates, records, statistics, winners, and recent events up through {current_year}. "
            "Never guess or invent numbers."
        )
    else:
        grounding_clause = (
            "Rely strictly on high-confidence verified facts. Never fabricate uncertain statistics or obscure dates."
        )

    enabled_formats = ("standard",) if is_final else resolve_allowed_formats(format_mode, allowed_formats)

    if is_final:
        format_clause = (
            "Generate EXACTLY 1 memorable Final Wager Question. "
            "The Final Wager Question MUST belong strictly to one of the ALLOWED CATEGORIES ONLY and match the requested difficulty tier. "
            "Set `question_type` to \"standard\", `clues` to [], `choices` to [], `numeric_answer` to null, and `unit` to null. "
            "A great Final Question is crisp, exciting, and leads to an unmistakable 1-to-4 word answer. "
            "Include `acceptable_answers` (e.g. surname-only or common variants) and a punchy 1-sentence `fun_fact`."
        )
    elif enabled_formats == ("standard",):
        format_clause = (
            f"Generate EXACTLY {count} distinct `standard` trivia questions (`question_type` = \"standard\", `clues` = [], `choices` = [], `numeric_answer` = null)."
        )
    else:
        max_cg = 1 if count >= 4 else 0
        cg_note = (
            f"include AT MOST {max_cg} `closest_guess` question in this batch"
            if max_cg == 1
            else "do NOT include `closest_guess` in this tiny batch unless count >= 4"
        )
        ttl_note = (
            "MUST include at least 1 `two_truths_lie` question in this batch"
            if count >= 4
            else "optional in this tiny batch"
        )
        blitz_note = (
            "MUST include EXACTLY 1 `rapid_fire_blitz` round in this batch"
            if count >= 4
            else "do NOT include `rapid_fire_blitz` in this tiny batch unless count >= 4"
        )
        is_all_six = len(enabled_formats) == len(ALL_QUESTION_FORMATS)
        format_specs: dict[str, str] = {
            "standard": "`standard`: direct, engaging open-ended questions (`clues`: [], `choices`: []).",
            "multiple_choice": "`multiple_choice`: `choices` MUST be an array of 4 plausible distinct strings (do NOT prefix with A/B/C/D), and `answer` MUST match one of those 4 strings verbatim.",
            "three_clue": "`three_clue`: a 'Who / What Am I?' progressive reveal. `question` is the short category prompt (e.g. 'Name this landmark:' or 'Identify this movie:'), and `clues` MUST have EXACTLY 3 concise strings ordered from trickiest (Clue 1) to easiest/most obvious (Clue 3).",
            "two_truths_lie": (
                f"`two_truths_lie` ({ttl_note}): 'Two Truths & a Lie' — `question` is a short prompt (e.g. 'Spot the lie:' or 'Which statement is FALSE?'), `choices` MUST be an array of EXACTLY 3 concise single-sentence statements (2 genuinely TRUE facts and 1 PLAUSIBLE, realistic-sounding FALSE statement; all 3 statements must match in tone, length, and specificity—NEVER use absurd, cartoonish, sci-fi, or jokey lies; randomize which position holds the lie; do NOT prefix with 1/2/3 or A/B/C and do NOT label them True/False), `answer` MUST match the single FALSE statement verbatim, and `fun_fact` briefly explains why that statement is false (and confirms the truth)."
                if is_all_six
                else "`two_truths_lie`: 'Two Truths & a Lie' — `question` is a short prompt (e.g. 'Spot the lie:' or 'Which statement is FALSE?'), `choices` MUST be an array of EXACTLY 3 concise single-sentence statements (2 genuinely TRUE facts and 1 PLAUSIBLE, realistic-sounding FALSE statement; all 3 statements must match in tone, length, and specificity—NEVER use absurd, cartoonish, sci-fi, or jokey lies; randomize which position holds the lie; do NOT prefix with 1/2/3 or A/B/C and do NOT label them True/False), `answer` MUST match the single FALSE statement verbatim, and `fun_fact` briefly explains why that statement is false (and confirms the truth)."
            ),
            "rapid_fire_blitz": (
                f"`rapid_fire_blitz` ({blitz_note}): a 6-prompt lightning round within one category! `question` is a short punchy theme title (e.g. 'Lightning Round: Rodents!' or 'Rapid-Fire Blitz: Space!'), `clues` MUST be an array of EXACTLY 6 crisp, rapid-fire mini-questions (4-12 words each, mix of quick one-word Q&A and crisp True/False), `choices` MUST be an array of EXACTLY 6 matching short answers in the EXACT same index order (`choices[i]` answers `clues[i]`), `answer` is all 6 answers joined by ' • ', and `fun_fact` is a crisp 1-sentence bonus fact tied to the theme."
                if is_all_six
                else "`rapid_fire_blitz`: a 6-prompt lightning round within one category! `question` is a short punchy theme title (e.g. 'Lightning Round: Rodents!' or 'Rapid-Fire Blitz: Space!'), `clues` MUST be an array of EXACTLY 6 crisp, rapid-fire mini-questions (4-12 words each, mix of quick one-word Q&A and crisp True/False), `choices` MUST be an array of EXACTLY 6 matching short answers in the EXACT same index order (`choices[i]` answers `clues[i]`), `answer` is all 6 answers joined by ' • ', and `fun_fact` is a crisp 1-sentence bonus fact tied to the theme."
            ),
            "closest_guess": (
                f"`closest_guess` ({cg_note}): a fun numerical estimation question (year, height, population, distance, percentage, count). "
                "Set `numeric_answer` to the exact float/integer, `unit` to a short unit string (e.g. 'year', 'feet', 'miles', 'million', '%'), and `answer` to the formatted string (e.g. '1969' or '29,032 feet')."
                if is_all_six
                else "`closest_guess`: a fun numerical estimation question (year, height, population, distance, percentage, count). "
                "Set `numeric_answer` to the exact float/integer, `unit` to a short unit string (e.g. 'year', 'feet', 'miles', 'million', '%'), and `answer` to the formatted string (e.g. '1969' or '29,032 feet')."
            ),
        }
        if is_all_six:
            format_clause = (
                f"Generate EXACTLY {count} distinct trivia questions across the requested categories and difficulties, "
                "mixing formats across the batch approximately as:\n"
                f"- ~30-35% {format_specs['standard']}\n"
                f"- ~16-18% {format_specs['multiple_choice']}\n"
                f"- ~14-16% {format_specs['three_clue']}\n"
                f"- ~14-15% {format_specs['two_truths_lie']}\n"
                f"- ~12% {format_specs['rapid_fire_blitz']}\n"
                f"- ~12% {format_specs['closest_guess']}"
            )
        elif len(enabled_formats) == 1:
            only_fmt = enabled_formats[0]
            format_clause = (
                f"Generate EXACTLY {count} distinct trivia questions across the requested categories and difficulties. "
                f"STRICT FORMAT RULE: EVERY single question MUST use `question_type` = \"{only_fmt}\" only:\n"
                f"- 100% {format_specs[only_fmt]}"
            )
        else:
            weight_sum = sum(FORMAT_MIX_WEIGHTS.get(fmt, 15) for fmt in enabled_formats)
            enabled_list = ", ".join(f'"{fmt}"' for fmt in enabled_formats)
            bullet_lines = [
                f"- ~{max(10, round((FORMAT_MIX_WEIGHTS.get(fmt, 15) / weight_sum) * 100))}% {format_specs[fmt]}"
                for fmt in enabled_formats
            ]
            format_clause = (
                f"Generate EXACTLY {count} distinct trivia questions across the requested categories and difficulties. "
                f"STRICT FORMAT RULE: Use ONLY these enabled `question_type` values ({enabled_list}); never output any other format. "
                "Mix the enabled formats across the batch approximately as:\n"
                + "\n".join(bullet_lines)
            )

    avoid_block = ""
    if avoid_items:
        trimmed = list(avoid_items)[:85]
        joined = "\n- ".join(trimmed)
        avoid_block = (
            "\n\nSTRICT ANTI-REPEAT LIST — DO NOT repeat, rephrase, reverse, or ask about the same specific subject, "
            "entity, or statistic as ANY of these already-used questions/answers:\n- "
            f"{joined}"
        )

    schema_reminder = (
        "Output ONLY a valid JSON object matching `{\"questions\": [...]}` where every item has keys: "
        "`question_type`, `category`, `difficulty`, `question`, `clues`, `choices`, `answer`, "
        "`numeric_answer`, `unit`, `acceptable_answers`, `fun_fact`. "
        "`fun_fact` should be a genuinely interesting, concise 1-sentence host commentary for when the answer is revealed."
    )

    user_prompt = (
        f"ALLOWED CATEGORIES ONLY (STRICT — every single question MUST belong exclusively to this exact list; "
        f"distribute evenly across them and set each question's 'category' field to the exact matching category name): {cats_text}\n"
        f"Difficulty levels to target: {diffs_text}\n\n"
        f"{difficulty_clause}\n\n"
        f"{format_clause}\n\n"
        f"{grounding_clause}\n"
        f"{schema_reminder}"
        f"{avoid_block}"
    )

    return system_instruction, user_prompt
