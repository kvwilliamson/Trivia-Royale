"""FastAPI endpoint and static asset serving tests."""

from __future__ import annotations

from pathlib import Path
import re

from fastapi.testclient import TestClient

from src.ai.generator import QuestionGenerator
from src.ai.history import QuestionHistory
from src.ai.icon_service import TeamIconService
from src.config import ConfigManager
from src.web.app import create_app


class StubTTSService:
    async def synthesize(self, text: str, engine: str = "edge-tts") -> tuple[bytes, str]:
        return b"ID3-fake-mp3-bytes", "audio/mpeg"


def _build_test_client(tmp_path: Path) -> TestClient:
    env_file = tmp_path / ".env"
    env_file.write_text("", encoding="utf-8")
    cfg = ConfigManager(env_path=env_file, config_file=tmp_path / "config.json")
    hist = QuestionHistory(history_file=tmp_path / "history.json")
    gen = QuestionGenerator(cfg, hist)
    icons = TeamIconService(cfg, icons_dir=tmp_path / "team_icons")
    app = create_app(
        config_manager=cfg,
        history=hist,
        generator=gen,
        tts_service=StubTTSService(),  # type: ignore[arg-type]
        icon_service=icons,
    )
    return TestClient(app)


def test_static_and_asset_routes(tmp_path: Path):
    with _build_test_client(tmp_path) as client:
        home_res = client.get("/")
        assert home_res.status_code == 200
        assert 'id="select-voice"' not in home_res.text
        assert "voice-picker" not in home_res.text
        assert 'id="cfg-tts-engine"' in home_res.text
        assert 'value="gemini-kore"' in home_res.text
        assert 'id="btn-draft-players"' in home_res.text
        assert 'id="player-draft-drawer"' in home_res.text
        assert 'id="player-bench-tray"' in home_res.text
        assert 'id="btn-fill-order-teams"' in home_res.text
        assert 'id="draft-players-chips"' not in home_res.text
        assert 'id="overlay-team-intro"' in home_res.text
        assert 'id="winner-champion-hero"' in home_res.text
        assert 'id="overlay-plaque-ceremony"' in home_res.text
        assert client.get("/api/health").json()["status"] == "ok"
        css_res = client.get("/static/styles.css")
        assert css_res.status_code == 200
        assert "championGoldStrobe" in css_res.text
        assert "plaqueLetterDrop" in css_res.text
        assert ".mc-tile.mc-tile-staged-hidden" in css_res.text
        assert ".mc-tile.mc-tile-reveal-in" in css_res.text
        app_js_res = client.get("/static/app.js")
        assert app_js_res.status_code == 200
        assert "select-voice" not in app_js_res.text
        assert "FUN_TEAM_MASCOT_GROUPS" in app_js_res.text
        assert "introducedTeamsKey" in app_js_res.text
        assert "getRecommendedTeamCount" in app_js_res.text
        assert "fillTeamsInOrder" in app_js_res.text
        assert "buildChampionTrophyHtml" in app_js_res.text
        assert "resolveChampionMembers" in app_js_res.text
        assert "runPlaqueCeremony" in app_js_res.text
        assert "buildMcChoiceSpeechText" in app_js_res.text
        assert "runStagedMcQuestionSequence" in app_js_res.text
        assert "mc-tile-staged-hidden" in app_js_res.text
        assert "cancelMcSequence" in app_js_res.text
        banter_js_res = client.get("/static/host_banter.js")
        assert banter_js_res.status_code == 200
        assert "step2OpenersPostIntro" in banter_js_res.text
        gorilla_js_res = client.get("/static/gorilla_cameo.js")
        assert gorilla_js_res.status_code == 200
        assert "window.TriviaGorillaCameo" in gorilla_js_res.text
        gorilla_studio_res = client.get("/static/gorilla_studio.html")
        assert gorilla_studio_res.status_code == 200
        assert "Gorilla Cameo Studio" in gorilla_studio_res.text
        assert "/static/gorilla_cameo.js" in gorilla_studio_res.text
        assert client.get("/assets/TriviaRoyalIcon(2).png").status_code == 200
        assert client.get("/assets/images/backgrounds/TriviaRoyaleScene(2).jpg").status_code == 200
        assert client.get("/assets/audio/TriviaRoyaleTheme(2).mp3").status_code == 200
        assert client.get("/assets/audio/sfx/correct_answer.wav").status_code == 200
        assert client.get("/assets/audio/sfx/head_to_head_alert.wav").status_code == 200
        assert client.get("/assets/audio/sfx/format_standard.wav").status_code == 200
        assert client.get("/assets/audio/sfx/format_mc.wav").status_code == 200
        assert client.get("/assets/audio/sfx/format_three_clue.wav").status_code == 200
        assert client.get("/assets/audio/host-name/hal9000.wav").status_code == 200
        assert 'id="show-opener-host-name"' in home_res.text
        assert 'id="cfg-host-name"' in home_res.text
        assert 'id="btn-test-host-name"' in home_res.text
        assert "STERLING BUZZWORTH" not in home_res.text
        assert "SHOW_OPENER_HOSTS" in app_js_res.text
        assert "resolveShowOpenerHost" in app_js_res.text
        assert "buildHostIntroSegments" in app_js_res.text
        assert "speakPersonaName" in app_js_res.text
        assert "Google US English" in app_js_res.text
        assert "__trActiveUtterance" in app_js_res.text
        assert "testHostNameIntro" in app_js_res.text
        assert "STERLING SLIVER" in app_js_res.text
        assert "JIM N. AYE" in app_js_res.text
        assert "speakSequence" in app_js_res.text
        assert "/assets/audio/host-name/hal9000.wav" in app_js_res.text
        assert "/assets/audio/host-name/alexa.wav" not in app_js_res.text
        assert "/assets/audio/host-name/siri.wav" not in app_js_res.text
        assert "Sterling Buzzworth" not in banter_js_res.text


def test_config_categories_tts_and_offline_game_flow(tmp_path: Path):
    with _build_test_client(tmp_path) as client:
        cfg_res = client.get("/api/config")
        assert cfg_res.status_code == 200
        assert "gemini_presets" in cfg_res.json()

        for voice_id in ("gemini-kore", "gemini-puck", "princess", "uncle-buck", "british-host"):
            upd = client.post("/api/config", json={"tts_engine": voice_id})
            assert upd.status_code == 200
            assert upd.json()["settings"]["tts_engine"] == voice_id

        cats = client.get("/api/categories").json()
        assert "History" in cats["all"]
        assert len(cats["groups"]) >= 5

        tidbit_res = client.get("/api/trivia-tidbit")
        assert tidbit_res.status_code == 200
        tidbit = tidbit_res.json()
        assert tidbit["question"]
        assert tidbit["answer"]

        tts_res = client.post("/api/tts", json={"text": "Hello players", "engine": "gemini-kore"})
        assert tts_res.status_code == 200
        assert tts_res.headers["content-type"].startswith("audio/mpeg")
        assert tts_res.headers.get("X-TTS-Source") == "local"

        # Start 1-round, 2-team game using offline default bank (with drafted team members)
        start_res = client.post(
            "/api/game/start",
            json={
                "num_rounds": 1,
                "team_names": ["Red", "Blue"],
                "team_members": [["Alice", "Bob"], ["Carol", "Dave"]],
                "categories": ["History"],
                "difficulties": ["Easy"],
                "format_mode": "classic",
                "timer_seconds": 30,
                "use_default_bank": True,
            },
        )
        assert start_res.status_code == 200
        st = start_res.json()
        assert st["phase"] == "playing"
        assert "answer" not in st["question"]
        assert st["teams"][0]["members"] == ["Alice", "Bob"]
        assert st["teams"][1]["members"] == ["Carol", "Dave"]

        # Turn 1 reveal & score
        rev1 = client.post("/api/game/reveal", json={}).json()
        assert "answer" in rev1["question"]
        sc1 = client.post("/api/game/score", json={"correct": True}).json()
        assert sc1["state"]["teams"][0]["score"] == 10

        # Turn 2 reveal & score -> enters final_wagers
        client.post("/api/game/reveal", json={})
        sc2 = client.post("/api/game/score", json={"correct": False}).json()
        assert sc2["state"]["phase"] == "final_wagers"

        # Final round
        wagers_res = client.post("/api/game/final/wagers", json={"wagers": {"0": 5, "1": 0}}).json()
        assert wagers_res["phase"] == "final_question"
        fin_rev = client.post("/api/game/final/reveal").json()
        assert fin_rev["phase"] == "final_answer"
        fin_sc = client.post("/api/game/final/score", json={"results": {"0": True, "1": False}}).json()
        assert fin_sc["phase"] == "winner"
        assert fin_sc["winners"][0]["name"] == "Red"
        assert fin_sc["winners"][0]["score"] == 15
        assert fin_sc["winners"][0]["members"] == ["Alice", "Bob"]

        # Play Again directly from winner phase resets scores & starts fresh match
        replay_res = client.post(
            "/api/game/start",
            json={
                "num_rounds": 1,
                "team_names": ["Red", "Blue"],
                "categories": ["History"],
                "difficulties": ["Easy"],
                "format_mode": "classic",
                "timer_seconds": 30,
                "use_default_bank": True,
            },
        )
        assert replay_res.status_code == 200
        replay_state = replay_res.json()
        assert replay_state["phase"] == "playing"
        assert replay_state["current_round"] == 1
        assert [t["score"] for t in replay_state["teams"]] == [0, 0]
        assert [t["name"] for t in replay_state["teams"]] == ["Red", "Blue"]

        # Clear history
        clr = client.delete("/api/history").json()
        assert clr["cleared"] is True
        assert clr["history_count"] == 0
        cfg_after = client.get("/api/config").json()
        assert cfg_after["history_count"] == 0
        assert cfg_after["settings"]["host_personality"] == "funny"


def test_config_test_endpoint_and_fallback_errors(tmp_path: Path, monkeypatch):
    monkeypatch.setattr(
        "src.web.app.test_gemini_connection",
        lambda key, model: {"ok": True, "model": model, "detail": "Connected (OK)"},
    )
    monkeypatch.setattr(
        "src.web.app.test_mistral_connection",
        lambda key, model: {"ok": False, "model": model, "detail": "403 Forbidden"},
    )
    monkeypatch.setattr(
        "src.ai.generator.generate_gemini_batch",
        lambda **kwargs: (_ for _ in ()).throw(RuntimeError("400 API_KEY_INVALID")),
    )
    monkeypatch.setattr(
        "src.ai.generator.generate_mistral_batch",
        lambda **kwargs: (_ for _ in ()).throw(RuntimeError("403 Forbidden")),
    )
    monkeypatch.setenv("GEMINI_API_KEY", "bad-gemini-key")
    monkeypatch.setenv("MISTRAL_API_KEY", "bad-mistral-key")

    with _build_test_client(tmp_path) as client:
        test_res = client.post(
            "/api/config/test",
            json={"gemini_model": "gemini-4-hydrogen", "mistral_model": "mistral-large-latest"},
        )
        assert test_res.status_code == 200
        body = test_res.json()
        assert body["gemini"]["ok"] is True
        assert body["mistral"]["ok"] is False

        start_res = client.post(
            "/api/game/start",
            json={
                "num_rounds": 1,
                "team_names": ["Alpha", "Beta"],
                "categories": ["Cats", "France"],
                "difficulties": ["Medium"],
                "format_mode": "mixed",
                "timer_seconds": 30,
                "use_default_bank": False,
            },
        )
        assert start_res.status_code == 200
        st = start_res.json()
        assert st["prefetch"]["active_provider"] == "default"
        assert len(st["prefetch"]["fallback_errors"]) == 2
        assert "API_KEY_INVALID" in st["prefetch"]["fallback_errors"][0]


def test_team_icon_endpoints(tmp_path: Path):
    with _build_test_client(tmp_path) as client:
        icon_res = client.get("/api/team-icon?name=Cat%20Ladies")
        assert icon_res.status_code == 200
        assert icon_res.headers.get("X-Icon-Source") == "builtin"
        assert icon_res.content.startswith(b"\x89PNG") or b"<svg" in icon_res.content

        batch_res = client.post(
            "/api/team-icons/generate",
            json={"team_names": ["Cat Ladies", "Team France"], "force": True},
        )
        assert batch_res.status_code == 200
        icons_list = batch_res.json()["icons"]
        assert len(icons_list) == 2
        assert icons_list[0]["name"] == "Cat Ladies"
        assert "/api/team-icon?name=" in icons_list[0]["url"]


def test_mascot_delete_endpoints(tmp_path: Path):
    with _build_test_client(tmp_path) as client:
        # Delete a built-in Studio Mascot
        lib1 = client.get("/api/mascots/library").json()
        assert len(lib1["builtins"]) == 15

        del_builtin = client.delete("/api/mascots/builtin/ember-dragon")
        assert del_builtin.status_code == 200
        assert del_builtin.json()["deleted"] is True

        # Deleting again or unknown returns 404
        assert client.delete("/api/mascots/builtin/ember-dragon").status_code == 404
        assert client.get("/api/mascots/builtin/ember-dragon").status_code == 404

        lib2 = client.get("/api/mascots/library").json()
        assert len(lib2["builtins"]) == 14
        assert all(m["id"] != "ember-dragon" for m in lib2["builtins"])

        # Unknown saved mascot returns 404
        assert client.delete("/api/mascots/cached/does-not-exist").status_code == 404


def test_mascot_preview_and_save_endpoints(tmp_path: Path, monkeypatch):
    from src.ai.icon_service import TeamIconService

    png_bytes = b"\x89PNG\r\n\x1a\n" + b"\x55" * 64
    monkeypatch.setattr(TeamIconService, "_generate_ai_icon_sync", lambda *a, **k: png_bytes)

    with _build_test_client(tmp_path) as client:
        # Configure a fake Gemini key for live preview generation
        client.post("/api/config", json={"GEMINI_API_KEY": "fake-key", "zero_token_mode": False})

        prev_res = client.post("/api/mascots/preview", json={"team_name": "Mordor Walkers"})
        assert prev_res.status_code == 200
        prev_data = prev_res.json()
        assert prev_data["preview_id"]
        assert prev_data["data_url"].startswith("data:image/png;base64,")

        # Still not saved to library until explicitly saved
        assert client.get("/api/mascots/library").json()["saved"] == []

        save_res = client.post(
            "/api/mascots/save-preview", json={"preview_id": prev_data["preview_id"]}
        )
        assert save_res.status_code == 200
        saved_key = save_res.json()["saved"]["cache_key"]

        lib = client.get("/api/mascots/library").json()
        assert any(item["cache_key"] == saved_key for item in lib["saved"])
        assert lib["assignments"].get("mordor walkers") == saved_key

        # Zero-Token Mode blocks /api/mascots/preview with 403
        client.post("/api/config", json={"zero_token_mode": True})
        blocked = client.post("/api/mascots/preview", json={"team_name": "The Smart Alecks"})
        assert blocked.status_code == 403


def test_four_and_six_team_full_game_lifecycle(tmp_path: Path):
    """End-to-end check that 4-team and 6-team games play cleanly through final wagers, grading, and winner."""
    with _build_test_client(tmp_path) as client:
        for team_names in (
            ["Team Alpha", "Team Bravo", "Team Charlie", "Team Delta"],
            ["One", "Two", "Three", "Four", "Five", "Six"],
        ):
            n = len(team_names)
            start_res = client.post(
                "/api/game/start",
                json={
                    "num_rounds": 1,
                    "team_names": team_names,
                    "categories": ["History", "Geography", "Movies"],
                    "difficulties": ["Medium"],
                    "format_mode": "classic",
                    "timer_seconds": 30,
                    "use_default_bank": True,
                },
            )
            assert start_res.status_code == 200
            st = start_res.json()
            assert st["phase"] == "playing"
            assert len(st["teams"]) == n
            assert st["total_turns"] == n

            # Complete all turns of Round 1
            for turn_idx in range(n):
                assert st["current_team_idx"] == turn_idx
                rev = client.post("/api/game/reveal", json={})
                assert rev.status_code == 200
                sc = client.post("/api/game/score", json={"correct": turn_idx % 2 == 0})
                assert sc.status_code == 200
                st = sc.json()["state"]

            assert st["phase"] == "final_wagers"

            # Submit wagers for all teams
            wagers = {str(i): min(10, max(0, st["teams"][i]["score"])) for i in range(n)}
            w_res = client.post("/api/game/final/wagers", json={"wagers": wagers})
            assert w_res.status_code == 200
            assert w_res.json()["phase"] == "final_question"

            rev_f = client.post("/api/game/final/reveal")
            assert rev_f.status_code == 200
            assert rev_f.json()["phase"] == "final_answer"

            results = {str(i): (i == 0) for i in range(n)}
            fin_res = client.post("/api/game/final/score", json={"results": results})
            assert fin_res.status_code == 200
            final_state = fin_res.json()
            assert final_state["phase"] == "winner"
            assert len(final_state["teams"]) == n
            assert final_state["winners"]
            assert final_state["winners"][0]["name"] == team_names[0]


def test_undo_last_score_reverts_points_streak_and_final_transition(tmp_path: Path):
    """POST /api/game/undo-score reverts a misclick (either direction) and even rolls back from final_wagers."""
    with _build_test_client(tmp_path) as client:
        st = client.post(
            "/api/game/start",
            json={
                "num_rounds": 1,
                "team_names": ["Kelly", "Kasha"],
                "categories": ["History"],
                "difficulties": ["Medium"],
                "format_mode": "classic",
                "timer_seconds": 30,
                "use_default_bank": True,
            },
        ).json()
        assert st["can_undo_score"] is False
        q1_id = st["question"]["id"]

        # Turn 1 (Kelly): accidentally mark Incorrect, then Undo -> re-score Correct
        client.post("/api/game/reveal", json={})
        sc1 = client.post("/api/game/score", json={"correct": False}).json()["state"]
        assert sc1["current_team_idx"] == 1
        assert sc1["teams"][0]["score"] == 0
        assert sc1["teams"][0]["attempted_count"] == 1
        assert sc1["can_undo_score"] is True
        assert sc1["undo_summary"]["team_label"] == "Kelly"
        assert sc1["undo_summary"]["was_correct"] is False

        undone = client.post("/api/game/undo-score").json()
        assert undone["phase"] == "playing"
        assert undone["current_team_idx"] == 0
        assert undone["revealed"] is True
        assert undone["question"]["id"] == q1_id
        assert undone["teams"][0]["attempted_count"] == 0
        assert undone["can_undo_score"] is False

        # Re-score Kelly as Correct -> points & streak awarded cleanly
        sc1_fixed = client.post("/api/game/score", json={"correct": True}).json()["state"]
        assert sc1_fixed["current_team_idx"] == 1
        assert sc1_fixed["teams"][0]["score"] > 0
        assert sc1_fixed["teams"][0]["streak"] == 1
        assert sc1_fixed["teams"][0]["correct_count"] == 1

        # Turn 2 (Kasha — last turn before final_wagers): accidentally mark Correct -> enters final_wagers
        client.post("/api/game/reveal", json={})
        sc2 = client.post("/api/game/score", json={"correct": True}).json()["state"]
        assert sc2["phase"] == "final_wagers"
        assert sc2["teams"][1]["score"] > 0
        assert sc2["can_undo_score"] is True

        # Undo pulls back from final_wagers directly into Kasha's revealed turn
        undone2 = client.post("/api/game/undo-score").json()
        assert undone2["phase"] == "playing"
        assert undone2["current_team_idx"] == 1
        assert undone2["revealed"] is True
        assert undone2["teams"][1]["score"] == 0

        # Re-score Kasha as Incorrect -> re-enters final_wagers with 0 pts
        sc2_fixed = client.post("/api/game/score", json={"correct": False}).json()["state"]
        assert sc2_fixed["phase"] == "final_wagers"
        assert sc2_fixed["teams"][1]["score"] == 0

        # Locking final wagers clears undo capability
        client.post("/api/game/final/wagers", json={"wagers": {"0": 5, "1": 0}})
        assert client.post("/api/game/undo-score").status_code == 400


def test_rapid_fire_blitz_api_endpoints(tmp_path: Path):
    from src.ai.schemas import TriviaQuestion

    class BlitzOnlyGen:
        last_meta = {"provider": "gemini", "model_used": "gemini-4-hydrogen", "grounded": False}

        async def generate_batch(self, *, count, is_final=False, **_kwargs):
            if is_final:
                return [
                    TriviaQuestion(
                        question_type="standard",
                        category="History",
                        difficulty="Medium",
                        question="Final Q?",
                        answer="Final A",
                        is_final=True,
                    )
                ], self.last_meta
            return [
                TriviaQuestion(
                    question_type="rapid_fire_blitz",
                    category="Rodents",
                    difficulty="Hard",  # +5 pts/hit
                    question="Lightning Round: Rodents!",
                    clues=[
                        "Largest rodent?",
                        "Dam-building rodent?",
                        "True or False: Capybaras are semi-aquatic.",
                        "True or False: Porcupines can shoot their quills.",
                    ],
                    choices=["Capybara", "Beaver", "True", "False"],
                    answer="Capybara • Beaver • True • False",
                )
            ], self.last_meta

    from src.ai.history import QuestionHistory
    from src.config import ConfigManager
    from src.web.app import create_app
    from fastapi.testclient import TestClient

    cfg = ConfigManager(env_path=tmp_path / ".env", config_file=tmp_path / "cfg.json")
    hist = QuestionHistory(history_file=tmp_path / "hist_blitz_api.json")
    app = create_app(
        config_manager=cfg,
        history=hist,
        generator=BlitzOnlyGen(),  # type: ignore[arg-type]
        tts_service=StubTTSService(),  # type: ignore[arg-type]
    )
    with TestClient(app) as client:
        st = client.post(
            "/api/game/start",
            json={
                "num_rounds": 1,
                "team_names": ["Bolt"],
                "categories": ["Rodents"],
                "difficulties": ["Hard"],
                "format_mode": "mixed",
            },
        ).json()
        assert st["question"]["question_type"] == "rapid_fire_blitz"
        assert st["question"]["blitz"]["answers"] == []

        r1 = client.post("/api/game/blitz/reveal")
        assert r1.status_code == 200
        assert r1.json()["prompt_answer"] == "Capybara"

        g1 = client.post("/api/game/blitz/grade", json={"got_it": True})
        assert g1.status_code == 200
        assert g1.json()["hit_points"] == 5
        assert g1.json()["completed"] is False

        # Prompt 2 (standard): reveal + miss
        client.post("/api/game/blitz/reveal")
        g2 = client.post("/api/game/blitz/grade", json={"got_it": False}).json()
        assert g2["state"]["question"]["blitz"]["current_is_true_false"] is True
        assert g2["state"]["question"]["blitz"]["current_answer"] is None

        # Prompt 3 (True/False): single-click True -> hit
        g3 = client.post("/api/game/blitz/grade", json={"chosen_answer": "True"}).json()
        assert g3["outcome"] == "hit"
        assert g3["state"]["question"]["blitz"]["current_is_true_false"] is True

        # Prompt 4 (True/False): single-click False -> hit & completes blitz
        last = client.post("/api/game/blitz/grade", json={"chosen_answer": "False"}).json()
        assert last["outcome"] == "hit"
        assert last["completed"] is True
        assert last["hits"] == 3
        assert last["total_points"] == 15

        scored = client.post("/api/game/score", json={"correct": True, "blitz_hits": 3}).json()
        assert scored["feedback"]["points_delta"] == 15
        assert scored["state"]["teams"][0]["score"] == 15


def test_custom_allowed_formats_end_to_end_offline_and_zero_token(tmp_path: Path):
    with _build_test_client(tmp_path) as client:
        cfg_res = client.post("/api/config", json={"zero_token_mode": True})
        assert cfg_res.status_code == 200
        assert cfg_res.json()["settings"]["zero_token_mode"] is True

        allowed = ["two_truths_lie", "rapid_fire_blitz"]
        start_res = client.post(
            "/api/game/start",
            json={
                "num_rounds": 3,
                "team_names": ["Red", "Blue"],
                "categories": ["Science", "History", "Movies"],
                "difficulties": ["Medium"],
                "format_mode": "mixed",
                "allowed_formats": allowed,
                "timer_seconds": 30,
                "use_default_bank": True,
            },
        )
        assert start_res.status_code == 200
        st = start_res.json()
        assert st["phase"] == "playing"
        assert st["allowed_formats"] == allowed

        seen_types: list[str] = []
        for _ in range(6):
            q = st["question"]
            assert q is not None
            assert q["question_type"] in set(allowed)
            seen_types.append(q["question_type"])
            rev = client.post("/api/game/reveal", json={})
            assert rev.status_code == 200
            sc = client.post("/api/game/score", json={"correct": True})
            assert sc.status_code == 200
            st = sc.json()["state"]

        assert len(seen_types) == 6
        assert st["phase"] == "final_wagers"


def test_sfx_hidden_ids_config_api_round_trip(tmp_path: Path):
    with _build_test_client(tmp_path) as client:
        initial = client.get("/api/config")
        assert initial.status_code == 200
        assert initial.json()["settings"]["sfx_hidden_ids"] == []

        upd = client.post(
            "/api/config",
            json={
                "sfx_picks": {"head_to_head": "H2H-2"},
                "sfx_hidden_ids": [" H2H-1 ", "", "H2H-1", "WRONG-3"],
            },
        )
        assert upd.status_code == 200
        upd_settings = upd.json()["settings"]
        assert upd_settings["sfx_picks"]["head_to_head"] == "H2H-2"
        assert upd_settings["sfx_hidden_ids"] == ["H2H-1", "WRONG-3"]

        persisted = client.get("/api/config")
        assert persisted.status_code == 200
        assert persisted.json()["settings"]["sfx_hidden_ids"] == ["H2H-1", "WRONG-3"]

        restored = client.post("/api/config", json={"sfx_hidden_ids": []})
        assert restored.status_code == 200
        assert restored.json()["settings"]["sfx_hidden_ids"] == []
        assert client.get("/api/config").json()["settings"]["sfx_hidden_ids"] == []

        studio_html = client.get("/static/sfx_studio.html")
        assert studio_html.status_code == 200
        assert "btn-restore-hidden" in studio_html.text
        assert "trivia_royale_sfx_hidden_ids" in studio_html.text

        studio_engine = client.get("/static/sfx_studio_engine.js")
        assert studio_engine.status_code == 200
        assert "setHiddenIds" in studio_engine.text
        assert "getHiddenIds" in studio_engine.text


def test_player_bank_and_groups_config_api_round_trip(tmp_path: Path):
    with _build_test_client(tmp_path) as client:
        initial = client.get("/api/config")
        assert initial.status_code == 200
        assert initial.json()["settings"]["player_bank"] == []
        assert initial.json()["settings"]["player_groups"] == []

        upd = client.post(
            "/api/config",
            json={
                "player_bank": ["Zoe", " Alice ", "alice", "Bob"],
                "player_groups": [
                    {
                        "id": "friday",
                        "name": "Friday Game Night",
                        "players": ["Alice", "Bob", "alice"],
                    }
                ],
            },
        )
        assert upd.status_code == 200
        settings = upd.json()["settings"]
        assert settings["player_bank"] == ["Alice", "Bob", "Zoe"]
        assert settings["player_groups"] == [
            {
                "id": "friday",
                "name": "Friday Game Night",
                "players": ["Alice", "Bob"],
            }
        ]

        persisted = client.get("/api/config")
        assert persisted.status_code == 200
        assert persisted.json()["settings"]["player_bank"] == ["Alice", "Bob", "Zoe"]
        assert persisted.json()["settings"]["player_groups"][0]["name"] == "Friday Game Night"

        home = client.get("/")
        assert home.status_code == 200
        assert "step1-roster-picker" in home.text
        assert "step1-stage-area" in home.text
        assert "btn-step1-play-solo" in home.text
        assert "btn-step1-play-teams" in home.text
        assert "roster-groups-list" in home.text
        assert "roster-bank-pills" in home.text
        assert "roster-staged-pills" in home.text


def test_start_game_validation_and_stage_dom_anchors(tmp_path: Path):
    with _build_test_client(tmp_path) as client:
        # Reject >6 teams
        too_many = client.post(
            "/api/game/start",
            json={
                "team_names": ["T1", "T2", "T3", "T4", "T5", "T6", "T7"],
                "use_default_bank": True,
            },
        )
        assert too_many.status_code == 422

        # Reject invalid difficulty
        bad_diff = client.post(
            "/api/game/start",
            json={
                "team_names": ["T1", "T2"],
                "difficulties": ["Impossible"],
                "use_default_bank": True,
            },
        )
        assert bad_diff.status_code == 422

        # Stage card anchor exists and Search Verified badges are removed from index.html
        html = client.get("/").text
        assert 'id="question-card"' in html
        assert 'id="badge-grounding"' not in html
        assert 'id="final-badge-grounded"' not in html


def test_final_reveal_timing_config_roundtrip_and_ui_anchors(tmp_path: Path):
    with _build_test_client(tmp_path) as client:
        initial = client.get("/api/config")
        assert initial.status_code == 200
        assert initial.json()["settings"]["final_reveal_timing"] == "before_wager"

        upd_after = client.post("/api/config", json={"final_reveal_timing": "after_wager"})
        assert upd_after.status_code == 200
        assert upd_after.json()["settings"]["final_reveal_timing"] == "after_wager"
        assert client.get("/api/config").json()["settings"]["final_reveal_timing"] == "after_wager"

        upd_before = client.post("/api/config", json={"final_reveal_timing": "before_wager"})
        assert upd_before.status_code == 200
        assert upd_before.json()["settings"]["final_reveal_timing"] == "before_wager"

        invalid = client.post("/api/config", json={"final_reveal_timing": "during_wager"})
        assert invalid.status_code == 422

        html = client.get("/").text
        assert 'id="cfg-final-reveal-timing"' in html
        assert 'id="wager-final-reveal-bar"' in html
        assert 'id="wager-badge-gold" class="q-badge badge-gold">🏆 FINAL QUESTION</span>' in html
        assert "FINAL TOPIC" not in html
        assert 'id="wager-badge-cat"' in html
        assert 'id="wager-badge-diff"' in html
        assert 'id="final-wagers-subtitle"' in html
        assert 'id="btn-toggle-wager-mask"' in html
        assert 'class="question-badges wager-final-reveal-bar final-stage-reveal-bar"' in html
        assert 'id="btn-final-reveal" class="btn btn-gold btn-xl btn-gold-strobe"' in html
        assert 'id="btn-crown-winner" class="btn btn-gold btn-xl btn-gold-strobe"' in html

        app_js = client.get("/static/app.js").text
        assert "getFinalRevealTiming" in app_js
        assert "syncFinalWagersRevealUi" in app_js
        assert "finalWagerIntrosRevealed" in app_js

        sync_wager_block = re.search(
            r"function syncWagerCardVisuals\([\s\S]*?\n  \}\n", app_js
        )
        assert sync_wager_block is not None
        assert (
            'inp.classList.toggle("is-masked-input", Boolean(state.wagersMasked))'
            in sync_wager_block.group(0)
        )

        render_wagers_block = re.search(
            r"function renderFinalWagersScreen\(\)[\s\S]*?\n  \}\n", app_js
        )
        assert render_wagers_block is not None
        assert "state.wagersMasked = true;" in render_wagers_block.group(0)
        assert "applyWagerMaskState();" in render_wagers_block.group(0)

        banter_js = client.get("/static/host_banter.js").text
        assert "finalWagerIntrosRevealed" in banter_js

        css = client.get("/static/styles.css").text
        assert ".wager-final-reveal-bar" in css
        bar_rule = re.search(r"(?:^|\n)\.wager-final-reveal-bar\s*\{([^}]*)\}", css)
        assert bar_rule is not None
        assert "justify-content: flex-start;" in bar_rule.group(1)
        assert "flex-wrap: nowrap;" in bar_rule.group(1)
        mask_rule = re.search(
            r"\.final-wager-input\.is-masked-input,\s*\.wager-console\.is-masked\s+\.final-wager-input\s*\{([^}]*)\}",
            css,
        )
        assert mask_rule is not None
        assert "-webkit-text-security: disc;" in mask_rule.group(1)
        assert "text-security: disc;" in mask_rule.group(1)
        assert ".final-stage-card .stage-card-header" in css
        assert ".final-stage-card .final-stage-reveal-bar" in css
        assert ".btn-gold-strobe" in css


def test_display_mode_time_of_day_and_manage_button_ui(tmp_path: Path):
    with _build_test_client(tmp_path) as client:
        initial = client.get("/api/config")
        assert initial.status_code == 200
        assert initial.json()["settings"]["display_mode"] == "standard"

        upd_tv = client.post("/api/config", json={"display_mode": "tv_maximized"})
        assert upd_tv.status_code == 200
        assert upd_tv.json()["settings"]["display_mode"] == "tv_maximized"
        assert client.get("/api/config").json()["settings"]["display_mode"] == "tv_maximized"

        upd_std = client.post("/api/config", json={"display_mode": "standard"})
        assert upd_std.status_code == 200
        assert upd_std.json()["settings"]["display_mode"] == "standard"

        invalid = client.post("/api/config", json={"display_mode": "jumbo"})
        assert invalid.status_code == 422

        html = client.get("/").text
        assert 'id="cfg-display-mode"' in html
        assert 'id="btn-display-mode"' in html
        assert 'id="step1-staged-heading"' in html
        assert 'id="step1-guide-banner"' in html
        assert ">Manage</button>" in html
        assert "🗑 Manage" not in html

        app_js = client.get("/static/app.js").text
        assert "getTimeOfDay" in app_js
        assert "applyDisplayMode" in app_js
        assert "step1-guide-active-gold" in app_js
        assert "step1-guide-active-purple" in app_js
        assert "step1-guide-active-ready" in app_js
        assert "🗑 Manage" not in app_js

        banter_js = client.get("/static/host_banter.js").text
        assert "getTimeOfDayInfo" in banter_js
        assert "adaptTimeOfDay" in banter_js
        assert "step2GameplayIntros" in banter_js

        css = client.get("/static/styles.css").text
        assert "html.display-mode-tv" in css
        assert ".step1-guide-banner" in css


def test_opener_stage_style_config_api_and_ui_anchors(tmp_path: Path):
    with _build_test_client(tmp_path) as client:
        initial = client.get("/api/config")
        assert initial.status_code == 200
        assert initial.json()["settings"]["opener_stage_style"] == "photo"

        upd_svg = client.post("/api/config", json={"opener_stage_style": "svg"})
        assert upd_svg.status_code == 200
        assert upd_svg.json()["settings"]["opener_stage_style"] == "svg"
        assert client.get("/api/config").json()["settings"]["opener_stage_style"] == "svg"

        upd_rand = client.post("/api/config", json={"opener_stage_style": "random"})
        assert upd_rand.status_code == 200
        assert upd_rand.json()["settings"]["opener_stage_style"] == "random"

        invalid = client.post("/api/config", json={"opener_stage_style": "neon_dome"})
        assert invalid.status_code == 422

        html = client.get("/").text
        assert 'id="cfg-opener-stage-style"' in html
        assert 'id="show-opener-photo-fx"' in html

        app_js = client.get("/static/app.js").text
        assert "TriviaRoyaleScene(3).jpg" in app_js
        assert "startOpenerPhotoStageFx" in app_js
        assert "resolveShowOpenerStageStyle" in app_js

        css = client.get("/static/styles.css").text
        assert ".show-opener-overlay.opener-mode-photo" in css
        assert "TriviaRoyaleScene(3).jpg" in css


def test_six_step_setup_wizard_ui_anchors(tmp_path: Path):
    with _build_test_client(tmp_path) as client:
        html = client.get("/").text
        assert 'data-step="4"><span class="step-num">4</span> Difficulty</button>' in html
        assert 'data-step="5"><span class="step-num">5</span> Get Questions</button>' in html
        assert 'data-step="6"><span class="step-num">6</span> Broadcast</button>' in html
        assert 'id="setup-step-5"' in html
        assert 'id="setup-step-6"' in html
        assert 'id="btn-step4-next"' in html
        assert 'id="btn-step5-next"' in html
        assert 'id="broadcast-preview-card"' in html
        assert 'id="step1-show-preview"' not in html
        assert 'class="diff-card" data-diff="Medium"' in html
        assert 'class="diff-card active" data-diff="Medium"' not in html
        assert 'id="btn-random-cats"' in html
        assert "🎲 Roll All" in html
        assert 'id="btn-step1-next" class="btn btn-primary btn-lg" disabled' in html
        assert 'id="btn-step3-next" class="btn btn-primary btn-lg" disabled' in html
        assert 'id="btn-step4-next" class="btn btn-primary btn-lg" disabled' in html
        assert 'id="btn-step5-next" class="btn btn-primary btn-lg hidden" disabled' in html

        app_js = client.get("/static/app.js").text
        assert "enterStep5GetQuestions" in app_js
        assert "launchPreparedGame" in app_js
        assert "renderBroadcastPreview" in app_js
        assert "step6BroadcastIntrosTeams" in app_js
        assert "difficulties: new Set()" in app_js
        assert 'difficulties: new Set(["Medium"])' not in app_js
        assert "WIZARD_NEXT_STROBE_DELAY_MS" in app_js
        assert "scheduleWizardNextStrobe" in app_js
        assert "clearWizardNextStrobe" in app_js
        assert "activateWizardNextStrobe" in app_js
        assert "state.setup.difficulties.size === 0" in app_js
        assert "syncStep3NextButton" in app_js
        assert "ROSTER_CONTINUE_STROBE_DELAY_MS" in app_js
        assert "scheduleRosterContinueStrobe" in app_js
        assert "isStep1Ready" in app_js
        assert "isStep2Ready" in app_js
        assert "syncStep2NextButton" in app_js
        assert "syncStep4NextButton" in app_js

        banter_js = client.get("/static/host_banter.js").text
        assert "step6BroadcastIntros" in banter_js
        assert "step6BroadcastIntrosTeams" in banter_js
        assert "team captain" in banter_js
        show_opener_block = banter_js.split("showOpener:", 1)[1].split("roundTransitions:", 1)[0]
        assert "upbeat:" in show_opener_block
        assert "funny:" in show_opener_block
        assert "stern:" in show_opener_block
        assert "playful:" not in show_opener_block
        assert "classic:" not in show_opener_block

        assert "Show Deck" not in app_js
        assert "Pacing" not in app_js

        css = client.get("/static/styles.css").text
        assert ".step5-prep-box" in css
        assert ".btn.wizard-next-strobe" in css
        assert ".wizard-nav-mid" in css
        assert ".broadcast-roster-grid" in css
        assert "#setup-step-6 .wizard-nav" in css
        assert "min-height: 540px;" in css
        cameo_block = css.split(".winner-stage-cameo {", 1)[1].split("}", 1)[0]
        assert "z-index: 5;" in cameo_block


def test_winner_cameo_sequence_and_loop_anchors(tmp_path: Path):
    with _build_test_client(tmp_path) as client:
        app_js = client.get("/static/app.js").text

        cameo_fn = re.search(
            r"function drawGorillaCigarCameo\([\s\S]*?\n  \}\n\n  function drawIntroSparkle",
            app_js,
        )
        assert cameo_fn is not None
        cameo_body = cameo_fn.group(0)

        # Undefined variables that previously threw ReferenceError are properly declared
        assert "let isCenterBeat = false;" in cameo_body
        assert "let centerCigaretteInHand = false;" in cameo_body
        assert cameo_body.index("let isCenterBeat") < cameo_body.index("cigaretteInMouth")
        assert cameo_body.index("let centerCigaretteInHand") < cameo_body.index("cigaretteInMouth")

        # Beat order: sweep/walk1 -> center puff & smoke -> turn & dance -> exit/walk2
        idx_walk1 = cameo_body.index("if (t < walk1Dur)")
        idx_pause = cameo_body.index("else if (t < walk1Dur + pauseDur)")
        idx_dance = cameo_body.index("else if (danceDur > 0 && t < walk1Dur + pauseDur + danceDur)")
        assert idx_walk1 < idx_pause < idx_dance

        # Confetti floor sweep bridge wired in both launchConfetti and drawGorillaCigarCameo
        assert "winnerConfettiFloor.sweep" in cameo_body
        assert "winnerConfettiFloor.sweep =" in app_js

        # Winner cameo ~30s alternating loop gated by plaque ceremony
        winner_fn = re.search(
            r"function startWinnerStageCameo\(\)[\s\S]*?\n  \}\n\n  // --- Time-of-Day",
            app_js,
        )
        assert winner_fn is not None
        winner_body = winner_fn.group(0)
        assert "initialDelaySec: 10.0" in winner_body
        assert "nextCameoIn = CAMEO_TIMING.initialDelaySec" in winner_body
        assert "intervalSec: 23.0" in winner_body
        assert "durationSec: 25.0" in winner_body
        assert "walkDurSec: 9.0" in winner_body
        assert "withDance: true" in winner_body
        assert "withBroom: true" in winner_body
        assert "cameoWalkDir *= -1" in winner_body
        assert "!state.plaqueCeremonyActive" in winner_body

        # Front-facing dancing gorilla suit includes bare chest/pectorals & gorilla nostrils/brow
        assert "pecGlow" in cameo_body
        assert "Two unmistakable dark oval gorilla nostrils" in cameo_body

        # Articulated IK gait, smooth start/stop walk blend, and independent head bob while walking & dancing
        assert "solveCameoIk" in cameo_body
        assert "walkBlend" in cameo_body
        assert "headBobY" in cameo_body
        assert "danceHeadBobY" in cameo_body

        # Continuous 2.5D yaw rotation into & out of front-facing dance with pivot footwork and cigarette handoff
        assert "turnYaw" in cameo_body
        assert "turnDur" in cameo_body
        assert "drawRotatingFoot" in cameo_body
        assert "turnCigInMouth" in cameo_body

        # Gender-neutral laptop operator phrases replace "to the host" in Closest Guess & Finale
        banter_js = client.get("/static/host_banter.js").text
        for phrase in (
            "the poor sap holding the laptop",
            "the person I suckered into holding the laptop",
            "the brave soul stuck holding the laptop",
            "the poor soul trapped behind the laptop",
            "the unpaid intern",
        ):
            assert phrase in banter_js
        assert "pickLaptopOperator" in banter_js
        assert "to {operator}" in banter_js
        assert "to the host" not in banter_js
        assert "the guy with the laptop" not in banter_js

        assert "pickLaptopOperator" in app_js
        assert "to the host" not in app_js
        assert "the guy with the laptop" not in app_js
