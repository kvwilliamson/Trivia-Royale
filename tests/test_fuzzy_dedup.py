"""Tests for multi-signal fuzzy question deduplication, prompt avoid-priority, and multi-batch sessions."""

from __future__ import annotations

import asyncio
from pathlib import Path

from src.ai.generator import QuestionGenerator
from src.ai.history import (
    QuestionHistory,
    SessionQuestionGuard,
    are_questions_too_similar,
    build_question_signature,
)
from src.ai.schemas import LLMQuestionItem, TriviaQuestion, normalize_question
from src.config import ConfigManager
from src.game.session import GameSession


def _make_q(
    question: str,
    answer: str,
    *,
    q_type: str = "standard",
    category: str = "History",
    clues: list[str] | None = None,
    choices: list[str] | None = None,
    numeric_answer: float | None = None,
    unit: str | None = None,
    acceptable_answers: list[str] | None = None,
) -> TriviaQuestion:
    item = LLMQuestionItem(
        question_type=q_type,  # type: ignore[arg-type]
        category=category,
        difficulty="Medium",
        question=question,
        clues=clues or [],
        choices=choices or [],
        answer=answer,
        numeric_answer=numeric_answer,
        unit=unit,
        acceptable_answers=acceptable_answers or [],
    )
    norm = normalize_question(item, source="gemini", model_used="gemini-4-hydrogen")
    assert norm is not None
    return norm


def test_fuzzy_head_to_head_and_unit_swaps_caught():
    guard = SessionQuestionGuard()

    q_everest_ft = _make_q(
        "Approximately how tall is Mount Everest above sea level in feet?",
        "29,032 feet",
        q_type="closest_guess",
        category="Geography",
        numeric_answer=29032,
        unit="feet",
    )
    is_dup, _, sig1 = guard.check(q_everest_ft)
    assert not is_dup
    guard.register(q_everest_ft, sig1)

    # Reworded Head-to-Head with slightly different rounding (29,029 vs 29,032)
    q_everest_reword = _make_q(
        "What is the official elevation of Mount Everest in feet?",
        "29,029 feet",
        q_type="closest_guess",
        category="Geography",
        numeric_answer=29029,
        unit="feet",
    )
    assert guard.check(q_everest_reword)[0] is True

    # Same landmark & measurement asked in meters instead of feet
    q_everest_meters = _make_q(
        "How high is Mount Everest above sea level in meters?",
        "8,849 meters",
        q_type="closest_guess",
        category="Geography",
        numeric_answer=8849,
        unit="meters",
    )
    assert guard.check(q_everest_meters)[0] is True

    # Distinct Geography closest-guess question is allowed
    q_mariana = _make_q(
        "Approximately how many feet deep is Challenger Deep in the Mariana Trench?",
        "36,037 feet",
        q_type="closest_guess",
        category="Geography",
        numeric_answer=36037,
        unit="feet",
    )
    assert guard.check(q_mariana)[0] is False


def test_same_answer_flipped_twin_and_three_clue_handling():
    guard = SessionQuestionGuard()

    # Register a 3-clue question on Eiffel Tower
    q_clue_eiffel = _make_q(
        "Name this landmark:",
        "The Eiffel Tower",
        q_type="three_clue",
        category="Landmarks",
        clues=[
            "Built as the entrance arch for the 1889 World's Fair",
            "Designed by engineer Gustave Eiffel",
            "Wrought-iron lattice tower in Paris",
        ],
    )
    guard.register(q_clue_eiffel)

    # Second 3-clue question with the SAME generic header ("Name this landmark:")
    # on a completely different subject MUST be allowed!
    q_clue_machu = _make_q(
        "Name this landmark:",
        "Machu Picchu",
        q_type="three_clue",
        category="Landmarks",
        clues=[
            "15th-century Incan citadel high in the Andes Mountains",
            "Brought to international attention by Hiram Bingham in 1911",
            "Overlooks the Sacred Valley in Peru",
        ],
    )
    assert guard.check(q_clue_machu)[0] is False
    guard.register(q_clue_machu)

    # Completely different wording whose canonical answer is still Eiffel Tower -> blocked!
    q_same_ans = _make_q(
        "Which Parisian monument was nicknamed the Iron Lady?",
        "Eiffel Tower",
        category="Architecture",
    )
    is_dup_ans, reason_ans, _ = guard.check(q_same_ans)
    assert is_dup_ans is True
    assert reason_ans == "same_answer"

    # Flipped twin: asks for the 1889 World's Fair while naming Eiffel Tower in Paris -> blocked!
    q_flipped = _make_q(
        "For which international exposition was Gustave Eiffel's tower built in Paris?",
        "1889 World's Fair",
        category="History",
    )
    is_dup_flip, reason_flip, _ = guard.check(q_flipped)
    assert is_dup_flip is True
    assert reason_flip in ("flipped_twin", "keyword_overlap")


def test_numbered_editions_do_not_false_positive():
    sig_apollo11 = build_question_signature(
        "Which Apollo mission first landed astronauts on the Moon in July 1969?",
        "Apollo 11",
        category="Space Exploration",
    )
    sig_apollo13 = build_question_signature(
        "Which Apollo mission suffered a mid-flight oxygen tank explosion in April 1970?",
        "Apollo 13",
        category="Space Exploration",
    )
    assert are_questions_too_similar(sig_apollo11, sig_apollo13, cross_game=False)[0] is False


def test_session_avoid_items_prioritized_ahead_of_old_history(tmp_path: Path):
    env_file = tmp_path / ".env"
    env_file.write_text("GEMINI_API_KEY=fake\n", encoding="utf-8")
    cfg = ConfigManager(env_path=env_file, config_file=tmp_path / "cfg.json")
    hist = QuestionHistory(history_file=tmp_path / "hist.json")

    # Populate 50 old cross-game history items
    old_qs = [
        _make_q(f"Old history question {i} about topic {i}?", f"Old Answer {i}", category="Movies")
        for i in range(50)
    ]
    hist.record(old_qs)

    gen = QuestionGenerator(cfg, hist)
    session_items = [f"Session Answer {i} (Science: Session prompt {i})" for i in range(20)]
    combined = gen._build_avoid_list(session_items, categories=["Science"])

    # Every single current-session item must appear at the very front of the avoid list
    assert combined[:20] == session_items
    assert len(combined) <= 85


def test_eight_round_multi_batch_session_filters_reworded_duplicates(tmp_path: Path, monkeypatch):
    env_file = tmp_path / ".env"
    env_file.write_text("GEMINI_API_KEY=fake-key\n", encoding="utf-8")
    cfg = ConfigManager(env_path=env_file, config_file=tmp_path / "cfg.json")
    hist = QuestionHistory(history_file=tmp_path / "hist.json")
    gen = QuestionGenerator(cfg, hist)

    # Simulate Gemini returning batches that sneak in reworded Head-to-Head & Standard repeats
    counter = {"n": 0}
    captured_prompts: list[str] = []

    def fake_gemini_batch(*, api_key, model_name, system_instruction, user_prompt, use_search_grounding, is_final=False):
        captured_prompts.append(user_prompt)
        if is_final:
            # First attempt returns a near-duplicate of Q1; second attempt returns a clean Final Question!
            if "Berlin Wall" not in user_prompt or len(captured_prompts) == 1:
                pass
            if user_prompt.count("1989") >= 2:
                return [
                    _make_q(
                        "Which 19th-century mathematician wrote the first algorithm intended for Charles Babbage's Analytical Engine?",
                        "Ada Lovelace",
                        category="Science",
                    )
                ], {"provider": "gemini", "model_used": model_name, "grounded": False, "grounding_queries": []}
            # Deliberately collide with the Berlin Wall question on attempt 1 of final!
            return [
                _make_q(
                    "In what year was the Berlin Wall brought down by cheering crowds?",
                    "1989",
                    category="History",
                )
            ], {"provider": "gemini", "model_used": model_name, "grounded": False, "grounding_queries": []}

        batch: list[TriviaQuestion] = []
        # Always inject a reworded Berlin Wall closest_guess duplicate in every batch!
        batch.append(
            _make_q(
                "In what year did the Berlin Wall fall?"
                if counter["n"] == 0
                else "What year was the Berlin Wall torn down in Germany?",
                "1989",
                q_type="closest_guess",
                category="History",
                numeric_answer=1989,
                unit="year",
            )
        )
        # Fill the rest with genuinely distinct questions
        DistinctSubjects = [
            ("Pacific Ocean", "Geography", "Which ocean covers more surface area than all Earth landmasses combined?"),
            ("Penicillin", "Science", "Which antibiotic was accidentally discovered by Alexander Fleming in 1928?"),
            ("Casablanca", "Movies", "Which 1942 romance film takes place largely inside Rick's Cafe Americain?"),
            ("Mercury", "Science", "Which metallic chemical element remains liquid at standard room temperature?"),
            ("Gutenberg", "History", "Which German goldsmith introduced movable-type printing to Europe around 1440?"),
            ("206", "Science", "How many bones make up a typical adult human skeleton?"),
            ("Kyoto", "Geography", "Which city served as Japan's imperial capital for over a millennium before Tokyo?"),
            ("Parasite", "Movies", "Which South Korean thriller became the first non-English language Best Picture winner?"),
            ("1969", "Space", "In what year did Apollo 11 astronauts walk on the lunar surface?"),
            ("Octopus", "Nature", "Which cephalopod has three hearts and blue copper-based blood?"),
            ("Venus", "Space", "Which planet in our solar system rotates clockwise on its axis?"),
            ("chess", "Games", "En passant and castling are special moves in which classic board game?"),
            ("Brazil", "Sports", "Which nation has won five men's FIFA World Cup titles, the most in history?"),
            ("Beethoven", "Music", "Which composer premiered his Ninth Symphony while profoundly deaf?"),
            (" Greenland", "Geography", "What is the world's largest non-continental island by area?"),
            ("oxygen", "Science", "What is the most abundant chemical element by mass in Earth's crust?"),
            ("citizen kane", "Movies", "Rosebud is the dying word spoken at the start of which 1941 Orson Welles film?"),
            ("42195", "Sports", "Approximately how many meters long is an official Olympic marathon race?"),
            ("Nile", "Geography", "Cairo sits along the banks of which major African river?"),
            ("Mozart", "Music", "Who composed The Magic Flute and Don Giovanni in the late 18th century?"),
            ("Saturn", "Space", "Titan and Enceladus are famous moons orbiting which ringed planet?"),
            ("Marie Curie", "Science", "Who was the first person to win Nobel Prizes in two different scientific fields?"),
        ]
        for _ in range(9):
            ans, cat, q_text = DistinctSubjects[counter["n"] % len(DistinctSubjects)]
            counter["n"] += 1
            batch.append(_make_q(q_text, ans.strip(), category=cat))
        return batch, {"provider": "gemini", "model_used": model_name, "grounded": False, "grounding_queries": []}

    monkeypatch.setattr("src.ai.generator.generate_gemini_batch", fake_gemini_batch)

    async def run_8_rounds():
        session = GameSession(gen, hist)
        await session.start(
            num_rounds=8,
            team_names=["Team A", "Team B"],
            categories=["History", "Geography", "Science", "Movies", "Space", "Music"],
            difficulties=["Medium"],
            format_mode="mixed",
        )
        if session._prefetch_task:
            await session._prefetch_task

        # 8 rounds * 2 teams + 2 spares = 18 regular questions + 1 final question
        assert len(session.regular_questions) >= 18
        assert session.final_question is not None

        # Berlin Wall (1989) must appear AT MOST ONCE across regular + final questions!
        all_qs = [*session.regular_questions, session.final_question]
        berlin_qs = [q for q in all_qs if "berlin" in q.question.lower() or q.answer == "1989"]
        assert len(berlin_qs) == 1
        assert session.final_question.answer == "Ada Lovelace"

    asyncio.run(run_8_rounds())
