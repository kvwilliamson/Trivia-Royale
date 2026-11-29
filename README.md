# Trivia Royale 2.0 🎮👑

A live AI-powered party trivia game built with Python (FastAPI) and a broadcast game-show Web UI. Questions are generated dynamically at gameplay time so **even the host can play along**, complete with voice narration, countdown timers, sound effects, and a Final Question wagering round.

## ✨ What's New in 2.0

- **Modern AI Engine (`google-genai` + Mistral)**:
  - Default **Gemini 4 Hydrogen** (`gemini-4-hydrogen`) with **Google Search Grounding** to verify answers and include up-to-date events, plus Gemini 4 Argon/Neon and Gemini 3.6/3.5 Flash presets and live model discovery (`client.models.list()`).
  - Automatic fallback from Gemini → **Mistral AI** (`mistral-large-latest` / Medium / Small) → **Offline Classic Question Banks** (`assets/questions_*.json`).
  - **Structured JSON Outputs** with `acceptable_answers` aliases and 1-sentence **"Did You Know?"** host fun facts.
  - **Anti-Repeat History**: Remembers previously served questions in `~/.trivia_royale/history.json` to keep every game night fresh.
  - **Zero-Wait Background Prefetching**: Starts Round 1 immediately while prefetching remaining rounds and the Final Question in the background.
- **4 Engaging Question Formats**:
  - **Standard Q&A** (`10 pts`)
  - **Multiple Choice** (`10 pts`, 2×2 `A/B/C/D` tiles)
  - **3-Clue Progressive ("Who / What Am I?")** (`15 / 10 / 5 pts`)
  - **Closest Guess Estimation** (`10 pts` to the closest numeric team guess, with automatic distance ranking)
- **Broadcast Game-Show Web UI**:
  - Preserves all original Trivia Royale music (`TriviaRoyaleTheme(2).mp3`, `TQ_music_1..7.mp3`, `FinalQuestionRound.mp3`, `TriviaChampion.mp3`), background stage (`TriviaRoyaleScene(2).jpg`), crown icon, and WAV sound effects (`assets/audio/sfx/`).
  - Animated SVG countdown timer ring wired to `timer_tick.wav` and `timer_warning.wav`.
  - Team podium scoreboards with streak badges (`🔥`) and quick host score adjustments.
  - In-app **⚙️ AI & Studio Settings** modal for switching models, toggling Search Grounding, clearing history, or updating API keys.
- **Modern AI Narration (Gemini 3.8 Flash TTS + Offline Studio Fallbacks)**:
  - **Gemini 3.8 Flash TTS (`gemini-3.8-flash-tts`)** voices (**Kore**, **Puck**, **Fenrir**, **Aoede**, **Charon**) pronounce foreign words and names naturally across 132 languages.
  - **Offline Kokoro-82M Studio Voices** (**Princess**, **Uncle Buck**, **Quizmaster George**, **Piper**) work completely offline and act as automatic zero-crash fallbacks.
- **AI Team Mascot Emblems (`gemini-nano-banana-2.1`)**:
  - Automatically generates custom 1:1 broadcast mascot crests from each team's name (with instant stylized SVG fallback when offline) and displays them across setup, scoreboard podiums, active turns, and the finale.

## 🚀 Quick Start

### Prerequisites

- Python 3.11+
- At least one API key for live AI generation (optional — the game also includes an offline classic bank):
  - Gemini API key from Google AI Studio
  - Mistral API key from Mistral AI

### Installation

1. Clone the repository and enter the folder:
```bash
git clone https://github.com/kvwilliamson/trivia-royale.git
cd TriviaRoyale
```

2. Create and activate a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Configure API keys either in `.env` in the project root:
```env
GEMINI_API_KEY=your_gemini_api_key
MISTRAL_API_KEY=your_mistral_api_key
```
   Or launch the app and enter your keys in the **⚙️ AI Settings** modal (saved to `~/.trivia_royale/config.json`).

### Running the Game

```bash
python TriviaRoyale.py
```

This starts the local studio server (default `http://127.0.0.1:8765`) and opens Trivia Royale in your browser.

Optional CLI flags:
- `--port 8765` — Preferred HTTP port (automatically picks the next free port if busy)
- `--host 127.0.0.1` — Interface to bind
- `--no-browser` — Start the server without opening a browser window

## 🎮 Keyboard Controls

| Key | Action |
| --- | --- |
| `Enter` / `Space` | Enter studio (intro) / Reveal answer |
| `C` | Reveal next clue (3-Clue Progressive questions) |
| `Y` | Mark answer correct |
| `N` | Mark answer incorrect / No winner |
| `G` | Copy question & open Google Search for fact-checking |
| `X` | Skip current question |
| `R` | Replay voice narration |
| `P` | Pause / resume countdown timer |
| `M` | Mute / unmute music |
| `F` | Toggle fullscreen |

## 🏗️ Project Structure

```text
TriviaRoyale/
├── TriviaRoyale.py              # CLI launcher & browser opener
├── requirements.txt             # Python dependencies
├── pytest.ini                   # Pytest discovery config
├── assets/                      # Preserved audio, SFX, images & offline question banks
├── models/                      # Local Kokoro-82M & Piper ONNX voice models
├── src/
│   ├── config.py                # Paths, model presets, .env + config.json management
│   ├── ai/                      # google-genai, Mistral, prompts, schemas, history & fallback
│   ├── audio/                   # In-memory TTSService (Kokoro-82M, Piper, Edge)
│   ├── game/                    # Categories & async GameSession state machine
│   └── web/
│       ├── app.py               # FastAPI server & REST endpoints
│       └── static/              # Broadcast HTML/CSS/JS frontend
└── tests/                       # Automated unit, session & API tests
```

## 🧪 Running Tests

```bash
python -m pytest -v
```

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Author

Kelly Williamson ([@kvwilliamson](https://github.com/kvwilliamson))
