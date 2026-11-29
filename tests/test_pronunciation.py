"""Tests for offline TTS pronunciation normalization, preloaded audit rules, and Settings API."""

from __future__ import annotations

from pathlib import Path

from fastapi.testclient import TestClient

from src.ai.generator import QuestionGenerator
from src.ai.history import QuestionHistory
from src.ai.icon_service import TeamIconService
from src.audio.pronunciation import PronunciationManager
from src.audio.tts_service import TTSService
from src.config import ConfigManager
from src.web.app import create_app


def test_offline_structural_normalizers_and_context_safe_homographs(tmp_path: Path):
    mgr = PronunciationManager(rules_file=tmp_path / "pronunciations.json")

    # Currency, comma numbers, decades, units, Roman numerals
    assert mgr.apply_offline("It costs $200,000 or $3.95 and $500 million.") == (
        "It costs two hundred thousand dollars or three dollars and ninety-five cents and five hundred million dollars."
    )
    assert mgr.apply_offline("There are 2,000 fans in the 1990s and 2020s.") == (
        "There are two thousand fans in the nineteen nineties and twenty twenties."
    )
    assert "World War Two" in mgr.apply_offline("During World War II, Elizabeth II and Charles III reigned.")
    assert "Elizabeth the Second" in mgr.apply_offline("Elizabeth II")
    assert "Charles the Third" in mgr.apply_offline("Charles III")
    assert "Super Bowl Eighteen" in mgr.apply_offline("Super Bowl XVIII")
    assert "Super Bowl Five" in mgr.apply_offline("Super Bowl V")
    assert "212 degrees Fahrenheit" in mgr.apply_offline("Water boils at 212 °F or 100 °C.")
    assert "100 degrees Celsius" in mgr.apply_offline("Water boils at 212 °F or 100 °C.")
    assert "two hundred ninety-nine thousand seven hundred ninety-two kilometers per second" in mgr.apply_offline("299,792 km/s")
    assert "750 milliliters" in mgr.apply_offline("750 mL")

    # Acronyms (case-sensitive so normal lowercase words like 'us' / 'si' stay untouched)
    assert "N C A A" in mgr.apply_offline("NCAA championship")
    assert "U C I" in mgr.apply_offline("UCI weight limit")
    assert "U S S" in mgr.apply_offline("USS Enterprise")
    assert mgr.apply_offline("join us now") == "join us now"

    # Homographs are context-safe
    assert "family liv" in mgr.apply_offline("Where does Homer and his family live?")
    assert "booking live bands" in mgr.apply_offline("Clubs preferred booking live bands.")
    assert "led-based" in mgr.apply_offline("Banned lead-based paint.")
    assert "lead singer" in mgr.apply_offline("Who is the lead singer of Queen?")

    # Audited English + French/European words
    assert "pro-tag-uh-nist" in mgr.apply_offline("Who is the protagonist?")
    assert "Shahmz Eh-lee-zay" in mgr.apply_offline("Finish on the Champs-Élysées.")
    assert "bay-shah-mel" in mgr.apply_offline("Béchamel sauce")
    assert "Myol-neer" in mgr.apply_offline("Thor's hammer Mjölnir")
    assert "Jeer-oh dee-Tahl-yah" in mgr.apply_offline("Giro d'Italia")

    # Gemini universal path stays clean (only scope='all' like Kasha)
    assert mgr.apply_universal("Kasha visited 2,000 Louvre exhibits.") == "Kaysha visited 2,000 Louvre exhibits."


def test_pronunciation_api_crud_persistence_and_preview(tmp_path: Path, monkeypatch):
    env_file = tmp_path / ".env"
    env_file.write_text("", encoding="utf-8")
    cfg = ConfigManager(env_path=env_file, config_file=tmp_path / "config.json")
    hist = QuestionHistory(history_file=tmp_path / "history.json")
    gen = QuestionGenerator(cfg, hist)
    icons = TeamIconService(cfg, icons_dir=tmp_path / "team_icons")
    pron_file = tmp_path / "pronunciations.json"
    pron = PronunciationManager(rules_file=pron_file)
    tts = TTSService(models_dir=tmp_path / "models", config_manager=cfg, pronunciation_manager=pron)

    async def _fake_preview(self, text: str, *, engine: str = "uncle-buck", extra_rule=None):
        spoken = self.pronunciations.apply_offline(text, extra_rule=extra_rule)
        return b"RIFF" + b"\x00" * 60, "audio/wav", spoken

    monkeypatch.setattr(TTSService, "synthesize_offline_preview", _fake_preview)

    app = create_app(
        config_manager=cfg,
        history=hist,
        generator=gen,
        tts_service=tts,
        icon_service=icons,
    )

    with TestClient(app) as client:
        res0 = client.get("/api/pronunciations")
        assert res0.status_code == 200
        assert res0.json()["user_rules"] == []
        assert res0.json()["builtin_offline_count"] >= 35

        # Live preview with unsaved rule
        prev = client.post(
            "/api/pronunciations/test",
            json={
                "text": "Where does Kasha live near Izoard?",
                "source": "Izoard",
                "spoken": "Ee-zwahr",
                "scope": "offline",
            },
        )
        assert prev.status_code == 200
        assert prev.headers["content-type"].startswith("audio/wav")
        assert "Ee-zwahr" in prev.headers.get("X-Spoken-Preview", "")

        # Save custom rule & verify persistence across fresh PronunciationManager reload
        saved = client.post(
            "/api/pronunciations",
            json={"source": "Sanglier", "spoken": "Sahn-glee-ay", "scope": "offline"},
        )
        assert saved.status_code == 200
        assert len(saved.json()["user_rules"]) == 1

        reloaded = PronunciationManager(rules_file=pron_file)
        assert "Sahn-glee-ay" in reloaded.apply_offline("Kelly loves his Sanglier.")
        # scope='offline' does NOT alter Gemini universal path
        assert "Sanglier" in reloaded.apply_universal("Kelly loves his Sanglier.")

        # Delete custom rule
        deleted = client.delete("/api/pronunciations?source=Sanglier")
        assert deleted.status_code == 200
        assert deleted.json()["deleted"] is True
        assert deleted.json()["user_rules"] == []


def test_four_digit_year_normalization(tmp_path: Path):
    mgr = PronunciationManager(rules_file=tmp_path / "pronunciations.json")
    assert mgr.apply_offline("Created in 1885 as a tonic.") == "Created in eighteen eighty-five as a tonic."
    assert mgr.apply_offline("What trendy 1975 jewelry item?") == "What trendy nineteen seventy-five jewelry item?"
    assert mgr.apply_offline("In 1905 Einstein published relativity.") == "In nineteen oh five Einstein published relativity."
    assert mgr.apply_offline("The year 1900 began a century.") == "The year nineteen hundred began a century."
    assert mgr.apply_offline("Released in 2000 and 2008 and 2024.") == (
        "Released in two thousand and two thousand eight and twenty twenty-four."
    )
    # Measurement unit guard: do not turn '1975 feet' into 'nineteen seventy-five feet'
    assert "nineteen seventy-five" not in mgr.apply_offline("The cliff rises 1975 feet above sea level.")

