(() => {
  "use strict";

  // Every fun team name is curated and paired with its best-fit built-in Studio Mascot
  // for instant Zero-Token / Offline Mode (zero guest names ever enter this pool).
  const FUN_TEAM_MASCOT_GROUPS = {
    "auteur-ace": [
      "Quiztopher Walken",
      "Les Quizerables",
      "The Cliffhangers",
      "Spoiler Alert",
      "The Final Jeopardy",
      "Comedy Central",
      "Encore Performers",
      "Standing Ovation",
      "Curtain Call",
      "Center Stage",
      "Spotlight Stealers",
      "Showstoppers",
      "The Headliners",
    ],
    "vinyl-rocker": [
      "Trivia Newton-John",
      "Quizzy Osbourne",
      "Quiz Khalifa",
      "The 80s Flashbacks",
      "90s Nostalgia",
      "Rock and Rollers",
      "The Rolling Stones",
      "Fleetwood Mac and Cheese",
      "Queen Bees",
      "Bohemian Rhapsodists",
      "The Beatles Mania",
      "Abbey Roadies",
      "Purple Rainmakers",
      "Blues Brothers",
      "Country Roads",
      "Hip Hop Horray",
      "Pop Stars",
      "The One Hit Wonders",
    ],
    "groovy-octo": [
      "Let's Get Quizzical",
      "Disco Infernos",
      "Roaring Twenties",
      "Spice Girls of Trivia",
      "Smooth Criminals",
      "Material Girls",
      "Dancing Queens",
      "The Jazz Hands",
      "Good Vibrations",
      "Smiles Per Hour",
      "The Giggle Factory",
      "Laughing Matters",
      "Dad Joke Dynasty",
      "Pun Intended",
    ],
    "wise-owl": [
      "Brainy Bunch",
      "The Know-It-Alls",
      "The Brain Trust",
      "The Think Tank",
      "Master Minds",
      "The Answer Key",
      "The Human Encyclopedias",
      "Walking Wikipedias",
      "The Dewey Decimators",
      "Bookworms United",
      "Page Turners",
      "The Night Owls",
      "Ravenclaw Royalty",
      "Espresso Patronum",
    ],
    "detective-fox": [
      "Agatha Quiztie",
      "Sherlock Homies",
      "The Fact Finders",
      "Fact Checkers",
      "Plot Twisters",
      "Clever Foxes",
      "Silver Foxes",
      "Slytherin Scholars",
      "The Guessing Game",
      "Lucky Guesses",
      "Wildly Accurate",
      "Trivial Matters",
      "Trivia Pursuiters",
    ],
    "tuxedo-cat": [
      "Schrodinger's Cats",
      "Just Here For Snacks",
      "Nacho Average Team",
      "Taco Bout Smart",
      "Brie-lliant Minds",
      "Grate Expectations",
      "Olive You Guys",
      "Caffeinated Geniuses",
      "Tea-Rexes",
      "The Cereal Killers",
      "Avocado Toastmasters",
      "Pizza My Mind",
      "The Crust Fund",
      "Donut Disturb",
      "Smart Cookies",
      "Tough Cookies",
      "Quiznos Subs",
    ],
    "captain-orbit": [
      "Quantum Leapers",
      "Gravity Defiers",
      "Rocket Scientists",
      "Space Cadets",
      "Astro Nuts",
      "The Star Gazers",
      "Moon Walkers",
      "Mars Rovers",
      "Galactic Guardians",
      "Nebula Navigators",
      "Millennium Falcons",
      "Jedi Mind Tricks",
      "May the Facts Be With You",
      "Rebel Alliance",
    ],
    "triviabot-3000": [
      "Ctrl+Alt+Defeat",
      "The Droid Squad",
      "Google It Later",
      "No Phones Allowed",
      "Y2K Survivors",
      "The Time Travelers",
      "Ancient Aliens",
      "The Lab Rats",
      "Periodic Table Dancers",
      "Noble Gases",
      "Ionic Bondage",
      "The Big Bangers",
    ],
    "sir-quizalot": [
      "The Quizard of Oz",
      "Lord of the Thinkers",
      "The Hobbits of Trivia",
      "Fellowship of the Ringers",
      "Mordor Walkers",
      "Gryffindor Geeks",
      "History Buffs",
      "Past Masters",
      "Checkmate Champs",
      "The Renaissance Men",
    ],
    "viking-champ": [
      "Factastic Four",
      "Avengers of Trivia",
      "Justice League of Nerds",
      "The Caped Crusaders",
      "Gotham's Finest",
      "Wakanda Forever",
      "Guardians of the Scoreboard",
      "The Mighty Ducks",
      "Dream Team",
      "The Hall of Famers",
      "Buzzer Beaters",
      "Hail Mary Passers",
      "Home Run Hitters",
      "Grand Slammers",
      "Hat Trick Heroes",
    ],
    "pirate-captain": [
      "Risky Quizness",
      "Smarty Pints",
      "Tequila Mockingbird",
      "E=MC Hammered",
      "Puns of Anarchy",
      "The Brew Crew",
      "Ale Yeah",
      "Hoppy Thinkers",
      "Double Downers",
      "All In Always",
      "Kingpins",
      "Ace in the Hole",
      "Royal Flush",
      "Full House",
    ],
    "studio-gent": [
      "Witty Committee",
      "Wine Not Win",
      "Merlot Expectations",
      "Pinot Grigio Pros",
      "Chardonnay All Day",
      "Victorian Secrets",
      "The Classics",
      "Vintage Vibes",
      "Golden Oldies",
      "Sarcasm Society",
      "The Irony Curtain",
      "Dry Humor Club",
    ],
    "cool-maverick": [
      "Old School Cool",
      "Retro Rebels",
      "Wild Cards",
      "Jack of All Trades",
      "The Jokers",
      "The Smart Alecks",
      "No Clue Crew",
      "Mostly Harmless",
      "We Thought This Was Bingo",
      "The Comeback Kids",
      "Bad News Bears",
      "The Underdogs",
    ],
    "scholar-badger": [
      "Hufflepuff Hustlers",
      "Early Birds",
      "Mind Over Platter",
      "The Gingerbread Men",
      "Salt and Pepper Shakers",
      "Benchwarmers",
      "The Rookies",
      "Last Place Legends",
      "Second Place Champions",
      "Participation Trophies",
      "Wookiee Mistakes",
    ],
    "ember-dragon": [
      "The Hot Sauces",
      "Sizzling Neurons",
      "Cerebral Assassins",
      "Trivia Titans",
      "Solar Flares",
      "Black Hole Sun",
      "Cosmic Rays",
      "Atomic Brains",
      "Winter Is Quizzing",
      "House of Smarts",
      "The Iron Throners",
      "Dark Horse Syndicate",
    ],
  };

  const FUN_TEAM_MASCOT_MAP = {};
  const FUN_TEAM_NAMES = [];
  Object.entries(FUN_TEAM_MASCOT_GROUPS).forEach(([mascotId, names]) => {
    names.forEach((teamName) => {
      FUN_TEAM_NAMES.push(teamName);
      FUN_TEAM_MASCOT_MAP[teamName.toLowerCase()] = mascotId;
    });
  });

  const TEAM_ACCENTS = [
    "#fbbf24", // Gold
    "#38bdf8", // Electric Blue
    "#e879f9", // Magenta
    "#22c55e", // Emerald
    "#fb923c", // Coral Orange
    "#a78bfa", // Violet
  ];

  function getTeamAccent(idx) {
    return TEAM_ACCENTS[idx % TEAM_ACCENTS.length];
  }

  const TIMER_CIRCUMFERENCE = 2 * Math.PI * 27;

  // --- Audio & TTS Controller ---
  class AudioController {
    constructor() {
      this.musicAudio = new Audio();
      this.musicAudio.volume = 0.35;
      this.musicMuted = false;
      this.sfxMuted = false;

      this.ttsAudio = null;
      this.ttsAbort = null;
      this.ttsUrl = null;
      this.ttsSources = [];
      this.ttsTimers = [];
      this.ttsGeneration = 0;
      this.voiceEngine = "gemini-kore";
      this.speakingCallback = null;
      this.prefetched = new Map();
      this.audioCache = new Map();
      this.lastFallbackToastAt = 0;

      this.sfxPaths = {
        button_click: "/assets/audio/sfx/button_click.wav",
        correct: "/assets/audio/sfx/correct_answer.wav?v=3",
        wrong: "/assets/audio/sfx/wrong_answer.wav?v=3",
        round_transition: "/assets/audio/sfx/round_transition.wav",
        achievement: "/assets/audio/sfx/achievement.wav",
        score_change: "/assets/audio/sfx/score_change.wav",
        timer_tick: "/assets/audio/sfx/timer_tick.wav",
        timer_warning: "/assets/audio/sfx/timer_warning.wav",
        head_to_head: "/assets/audio/sfx/head_to_head_alert.wav?v=3",
        format_standard: "/assets/audio/sfx/format_standard.wav?v=1",
        format_mc: "/assets/audio/sfx/format_mc.wav?v=1",
        format_three_clue: "/assets/audio/sfx/format_three_clue.wav?v=1",
        format_two_truths_lie: "/assets/audio/sfx/format_mc.wav?v=1",
        format_rapid_fire_blitz: "/assets/audio/sfx/format_three_clue.wav?v=1",
      };
      this.sfxCtx = null;
      this.sfxBuffers = new Map();
      this.openerThemeSrc = "/assets/audio/show_opener_theme.mp3";
      this.openerThemeBuffer = null;
      this.openerThemeBufferPromise = null;
      this.openerThemeActive = null;
      this.openerThemeEpoch = 0;
    }

    _ensureSfxContext() {
      if (this.sfxCtx) return this.sfxCtx;
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        this.sfxCtx = new Ctx();
      }
      return this.sfxCtx;
    }

    async _resumeSfxContext(ctx, timeoutMs = 120) {
      if (!ctx) return false;
      if (ctx.state === "running") return true;
      if (ctx.state !== "suspended") return false;
      return new Promise((resolve) => {
        let settled = false;
        const done = (ok) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          resolve(ok);
        };
        const timer = setTimeout(() => done(ctx.state === "running"), timeoutMs);
        ctx
          .resume()
          .then(() => done(ctx.state === "running"))
          .catch(() => done(false));
      });
    }

    playSfx(name, { gain = 0.72, resumeAndPlay = false } = {}) {
      if (this.sfxMuted) return;
      if (window.TriviaStudioSfx?.has(name)) {
        try {
          const ctx = this._ensureSfxContext();
          if (ctx) {
            if (ctx.state === "suspended") {
              if (resumeAndPlay) {
                ctx
                  .resume()
                  .then(() => {
                    if (!this.sfxMuted && ctx.state === "running") {
                      window.TriviaStudioSfx.play(ctx, name, Math.min(1.1, gain));
                    }
                  })
                  .catch(() => {});
              } else {
                // Nudge unlock without queueing transient SFX that would burst on next click
                ctx.resume().catch(() => {});
              }
              return;
            }
            if (ctx.state === "running") {
              window.TriviaStudioSfx.play(ctx, name, Math.min(1.1, gain));
              return;
            }
          }
        } catch (_) {}
      }
      const src = this.sfxPaths[name];
      if (!src) return;
      try {
        const audio = new Audio(src);
        audio.volume = Math.min(1, Math.max(0, gain));
        audio.play().catch(() => {});
      } catch (_) {}
    }

    async playSfxAndWait(name, { gain = 1.75, gapMs = 110 } = {}) {
      if (this.sfxMuted) return;
      if (window.TriviaStudioSfx?.has(name)) {
        try {
          const ctx = this._ensureSfxContext();
          if (ctx) {
            if (ctx.state === "suspended") {
              await this._resumeSfxContext(ctx, 120);
            }
            if (ctx.state === "running") {
              const studioVol = gain >= 1.5 ? 1.05 : Math.min(1.05, Math.max(0.65, gain));
              const durationMs = window.TriviaStudioSfx.play(ctx, name, studioVol);
              if (durationMs > 0) {
                await new Promise((resolve) => setTimeout(resolve, durationMs + gapMs));
                return;
              }
            }
          }
        } catch (_) {}
      }
      const src = this.sfxPaths[name];
      if (!src) return;

      // Try Web Audio GainNode first so broadcast dings/buzzers match TTS loudness cleanly
      try {
        const ctx = this._ensureSfxContext();
        if (ctx) {
          if (ctx.state === "suspended") {
            await this._resumeSfxContext(ctx, 120);
          }
          if (ctx.state === "running") {
            let buffer = this.sfxBuffers.get(name);
            if (!buffer) {
              const resp = await fetch(src);
              if (resp.ok) {
                const arr = await resp.arrayBuffer();
                buffer = await ctx.decodeAudioData(arr);
                this.sfxBuffers.set(name, buffer);
              }
            }
            if (buffer) {
              await new Promise((resolve) => {
                let settled = false;
                const finish = () => {
                  if (settled) return;
                  settled = true;
                  setTimeout(resolve, gapMs);
                };
                const source = ctx.createBufferSource();
                source.buffer = buffer;
                const gainNode = ctx.createGain();
                gainNode.gain.value = gain;
                if (typeof ctx.createDynamicsCompressor === "function") {
                  const limiter = ctx.createDynamicsCompressor();
                  limiter.threshold.value = -2;
                  limiter.knee.value = 3;
                  limiter.ratio.value = 12;
                  limiter.attack.value = 0.002;
                  limiter.release.value = 0.1;
                  source.connect(gainNode);
                  gainNode.connect(limiter);
                  limiter.connect(ctx.destination);
                } else {
                  source.connect(gainNode);
                  gainNode.connect(ctx.destination);
                }
                source.onended = finish;
                source.start(0);
                setTimeout(finish, Math.ceil((buffer.duration || 0.72) * 1000) + 180);
              });
              return;
            }
          }
        }
      } catch (_) {}

      // Standard HTMLAudio fallback at full volume
      await new Promise((resolve) => {
        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          setTimeout(resolve, gapMs);
        };
        try {
          const audioEl = new Audio(src);
          audioEl.volume = 1.0;
          audioEl.onended = finish;
          audioEl.onerror = finish;
          audioEl.play().catch(finish);
          setTimeout(finish, 3200);
        } catch (_) {
          finish();
        }
      });
    }

    stopMusic() {
      this.stopOpenerTheme(0);
      try {
        this.musicAudio.pause();
        this.musicAudio.currentTime = 0;
        this.musicAudio.removeAttribute("src");
      } catch (_) {}
    }

    stopOpenerTheme(fadeMs = 0) {
      this.openerThemeEpoch += 1;
      const active = this.openerThemeActive;
      this.openerThemeActive = null;
      if (!active) return;

      if (active.timers && active.timers.length) {
        active.timers.forEach((id) => clearTimeout(id));
        active.timers = [];
      }
      if (active.fadeInterval) {
        clearInterval(active.fadeInterval);
        active.fadeInterval = null;
      }

      if (active.type === "webaudio") {
        try {
          const { ctx, source, duckGain } = active;
          const now = ctx.currentTime;
          const fadeSec = Math.max(0, Number(fadeMs) || 0) / 1000;
          if (fadeSec > 0.02 && duckGain) {
            const cur = Math.max(0.0001, duckGain.gain.value);
            duckGain.gain.cancelScheduledValues(now);
            duckGain.gain.setValueAtTime(cur, now);
            duckGain.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
            setTimeout(() => {
              try {
                source.stop();
              } catch (_) {}
            }, Math.ceil(fadeSec * 1000) + 40);
          } else {
            source.stop();
          }
        } catch (_) {}
      } else if (active.type === "html" && active.el) {
        const el = active.el;
        if (fadeMs > 25 && !el.paused) {
          const startVol = el.volume;
          const steps = 12;
          let step = 0;
          const iv = setInterval(() => {
            step += 1;
            try {
              el.volume = Math.max(0, startVol * (1 - step / steps));
            } catch (_) {}
            if (step >= steps) {
              clearInterval(iv);
              try {
                el.pause();
                el.currentTime = 0;
              } catch (_) {}
            }
          }, Math.max(16, Math.round(fadeMs / steps)));
        } else {
          try {
            el.pause();
            el.currentTime = 0;
          } catch (_) {}
        }
      }
    }

    duckOpenerTheme(targetGain = 0.24, rampMs = 550) {
      const active = this.openerThemeActive;
      if (!active) return;
      const clampedTarget = Math.max(0.02, Math.min(1.0, Number(targetGain) || 0.24));
      if (active.type === "webaudio" && active.ctx && active.duckGain) {
        try {
          const now = active.ctx.currentTime;
          const rampSec = Math.max(0.05, (Number(rampMs) || 550) / 1000);
          const cur = Math.max(0.0001, active.duckGain.gain.value);
          active.duckGain.gain.cancelScheduledValues(now);
          active.duckGain.gain.setValueAtTime(cur, now);
          active.duckGain.gain.linearRampToValueAtTime(clampedTarget, now + rampSec);
        } catch (_) {}
      } else if (active.type === "html" && active.el) {
        const el = active.el;
        if (active.fadeInterval) {
          clearInterval(active.fadeInterval);
          active.fadeInterval = null;
        }
        const startVol = el.volume;
        const steps = 14;
        let step = 0;
        active.fadeInterval = setInterval(() => {
          step += 1;
          const ratio = Math.min(1, step / steps);
          try {
            el.volume = Math.max(0, Math.min(1, startVol + (clampedTarget - startVol) * ratio));
          } catch (_) {}
          if (step >= steps) {
            clearInterval(active.fadeInterval);
            active.fadeInterval = null;
          }
        }, Math.max(16, Math.round((rampMs || 550) / steps)));
      }
    }

    async _loadOpenerThemeBuffer(ctx) {
      if (this.openerThemeBuffer) return this.openerThemeBuffer;
      if (!this.openerThemeBufferPromise) {
        this.openerThemeBufferPromise = fetch(this.openerThemeSrc)
          .then((resp) => {
            if (!resp.ok) return null;
            return resp.arrayBuffer();
          })
          .then((arr) => (arr ? ctx.decodeAudioData(arr) : null))
          .then((buf) => {
            if (buf) this.openerThemeBuffer = buf;
            return buf;
          })
          .catch(() => null)
          .finally(() => {
            this.openerThemeBufferPromise = null;
          });
      }
      return this.openerThemeBufferPromise;
    }

    async playOpenerTheme({ maxDurationSec = 9.0, loops = 2, fadeOutSec = 0.85, gain = 0.9 } = {}) {
      this.stopOpenerTheme(0);
      if (this.musicMuted) return true;
      const myEpoch = this.openerThemeEpoch;
      const hardCapSec = Math.min(9.0, Math.max(0.5, Number(maxDurationSec) || 9.0));
      const loopCount = Math.max(1, Math.min(4, Math.floor(Number(loops) || 1)));
      const peakGain = Math.max(0.05, Math.min(1.0, Number(gain) || 0.9));

      // Preferred path: Web Audio dual-gain chain for sample-accurate 9.0s looping & smooth ducking
      try {
        const ctx = this._ensureSfxContext();
        if (ctx) {
          if (ctx.state === "suspended") {
            await this._resumeSfxContext(ctx, 180);
          }
          if (ctx.state === "running") {
            const buffer = await this._loadOpenerThemeBuffer(ctx);
            if (myEpoch !== this.openerThemeEpoch) return true;
            if (!buffer) return false;

            const now = ctx.currentTime;
            const clipDur = Math.min(hardCapSec, buffer.duration || hardCapSec);
            const totalDur = clipDur * loopCount;
            const fadeDur = Math.min(Math.max(0.15, fadeOutSec), clipDur * 0.4);
            const source = ctx.createBufferSource();
            source.buffer = buffer;
            if (loopCount > 1) {
              source.loop = true;
              source.loopStart = 0;
              source.loopEnd = clipDur;
            }

            const duckGain = ctx.createGain();
            duckGain.gain.setValueAtTime(peakGain, now);

            const envGain = ctx.createGain();
            envGain.gain.setValueAtTime(1.0, now);
            for (let pass = 1; pass < loopCount; pass += 1) {
              const seam = now + clipDur * pass;
              envGain.gain.setValueAtTime(1.0, Math.max(now, seam - 0.025));
              envGain.gain.linearRampToValueAtTime(0.01, seam);
              envGain.gain.linearRampToValueAtTime(1.0, seam + 0.015);
            }
            envGain.gain.setValueAtTime(1.0, now + Math.max(0, totalDur - fadeDur));
            envGain.gain.linearRampToValueAtTime(0.0001, now + totalDur);

            source.connect(duckGain);
            duckGain.connect(envGain);
            if (typeof ctx.createDynamicsCompressor === "function") {
              const limiter = ctx.createDynamicsCompressor();
              limiter.threshold.value = -2;
              limiter.knee.value = 3;
              limiter.ratio.value = 12;
              limiter.attack.value = 0.002;
              limiter.release.value = 0.1;
              envGain.connect(limiter);
              limiter.connect(ctx.destination);
            } else {
              envGain.connect(ctx.destination);
            }

            const active = { type: "webaudio", ctx, source, duckGain, envGain, timers: [] };
            this.openerThemeActive = active;
            source.onended = () => {
              if (this.openerThemeActive === active) {
                this.openerThemeActive = null;
              }
            };
            source.start(now, 0, totalDur);
            return true;
          }
        }
      } catch (_) {}

      // Fallback path: HTMLAudio element with strict 9.0s cap per pass, immediate restart, and tail fade-out
      try {
        const headResp = await fetch(this.openerThemeSrc, { method: "HEAD" });
        if (!headResp.ok || myEpoch !== this.openerThemeEpoch) {
          return headResp.ok;
        }
        const el = new Audio(this.openerThemeSrc);
        el.currentTime = 0;
        el.volume = peakGain;
        const active = { type: "html", el, timers: [], fadeInterval: null };
        this.openerThemeActive = active;

        let pass = 1;
        const restartPass = () => {
          if (this.openerThemeActive !== active || pass >= loopCount) return false;
          pass += 1;
          try {
            el.currentTime = 0;
            el.play().catch(() => {});
          } catch (_) {}
          return true;
        };

        const totalSec = hardCapSec * loopCount;
        const fadeStartMs = Math.max(
          100,
          Math.round((totalSec - Math.min(fadeOutSec, hardCapSec * 0.4)) * 1000)
        );
        const hardStopMs = Math.round(totalSec * 1000);

        el.ontimeupdate = () => {
          if (this.openerThemeActive !== active) return;
          if (el.currentTime >= hardCapSec) {
            if (!restartPass()) {
              this.stopOpenerTheme(0);
            }
          }
        };
        el.onended = () => {
          if (this.openerThemeActive !== active) return;
          if (!restartPass()) {
            this.stopOpenerTheme(0);
          }
        };

        for (let p = 1; p < loopCount; p += 1) {
          active.timers.push(
            setTimeout(() => {
              if (this.openerThemeActive === active && pass === p) {
                restartPass();
              }
            }, Math.round(hardCapSec * p * 1000))
          );
        }
        active.timers.push(
          setTimeout(() => {
            if (this.openerThemeActive === active) {
              this.stopOpenerTheme(Math.max(120, hardStopMs - fadeStartMs));
            }
          }, fadeStartMs)
        );
        active.timers.push(
          setTimeout(() => {
            if (this.openerThemeActive === active) {
              this.stopOpenerTheme(0);
            }
          }, hardStopMs + 40)
        );
        await el.play();
        return true;
      } catch (_) {
        this.stopOpenerTheme(0);
        return false;
      }
    }

    async playMusic(src, loop = false, volume = 0.32) {
      this.stopMusic();
      if (this.musicMuted) return false;
      try {
        this.musicAudio.src = src;
        this.musicAudio.loop = loop;
        this.musicAudio.volume = volume;
        await this.musicAudio.play();
        return true;
      } catch (_) {
        return false;
      }
    }

    playIntroTheme() {
      return this.playMusic("/assets/audio/TriviaRoyaleTheme(2).mp3", false, 0.4);
    }

    playThinkingTheme(volume = 0.25) {
      const idx = Math.floor(Math.random() * 7) + 1;
      return this.playMusic(`/assets/audio/TQ_music_${idx}.mp3`, true, volume);
    }

    playFinalWagerTheme() {
      return this.playMusic("/assets/audio/FinalQuestionRound.mp3", true, 0.35);
    }

    playWinnerTheme() {
      return this.playMusic("/assets/audio/TriviaChampion.mp3", true, 0.42);
    }

    toggleMusicMute() {
      this.musicMuted = !this.musicMuted;
      if (this.musicMuted) {
        this.musicAudio.pause();
        this.stopOpenerTheme(120);
      } else if (this.musicAudio.src) {
        this.musicAudio.play().catch(() => {});
      }
      return this.musicMuted;
    }

    toggleSfxMute() {
      this.sfxMuted = !this.sfxMuted;
      return this.sfxMuted;
    }

    stopTts() {
      this.ttsGeneration += 1;
      if (this.ttsAbort) {
        this.ttsAbort.abort();
        this.ttsAbort = null;
      }
      if (this.ttsTimers && this.ttsTimers.length) {
        this.ttsTimers.forEach((id) => clearTimeout(id));
        this.ttsTimers = [];
      }
      if (this.ttsSources && this.ttsSources.length) {
        this.ttsSources.forEach((src) => {
          try {
            src.onended = null;
            src.stop();
          } catch (_) {}
        });
        this.ttsSources = [];
      }
      if (this.ttsAudio) {
        try {
          this.ttsAudio.pause();
          this.ttsAudio.src = "";
        } catch (_) {}
        this.ttsAudio = null;
      }
      if (this.ttsUrl) {
        URL.revokeObjectURL(this.ttsUrl);
        this.ttsUrl = null;
      }
      try {
        if (typeof window !== "undefined" && window.speechSynthesis) {
          if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
            window.speechSynthesis.cancel();
          }
          window.__trActiveUtterance = null;
        }
      } catch (_) {}
      if (this.speakingCallback) {
        this.speakingCallback(false);
      }
    }

    prefetchTts(text, { engineOverride } = {}) {
      const cleaned = (text || "").trim();
      const targetEngine = engineOverride || this.voiceEngine;
      if (!cleaned || this.voiceEngine === "off" || targetEngine === "off") return;
      const key = `${targetEngine}::${cleaned}`;
      if (this.prefetched.has(key)) return;
      if (this.prefetched.size >= 8) {
        const oldestKey = this.prefetched.keys().next().value;
        this.prefetched.delete(oldestKey);
      }
      const promise = fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: cleaned, engine: targetEngine }),
      })
        .then(async (res) => {
          if (!res.ok) return null;
          const source = res.headers.get("X-TTS-Source") || "";
          const fallbackReason = res.headers.get("X-TTS-Fallback-Reason") || "";
          const blob = await res.blob();
          return { blob, source, fallbackReason };
        })
        .catch(() => null);
      this.prefetched.set(key, promise);
    }

    async speak(text, { onStart, onPlayStart, onDone, engineOverride } = {}) {
      this.stopTts();
      const cleaned = (text || "").trim();
      const targetEngine = engineOverride || this.voiceEngine;
      if (!cleaned || this.voiceEngine === "off" || targetEngine === "off") {
        if (onDone) onDone();
        return;
      }

      const controller = new AbortController();
      this.ttsAbort = controller;
      if (onStart) onStart();
      if (this.speakingCallback) this.speakingCallback(true);

      try {
        const cacheKey = `${targetEngine}::${cleaned}`;
        let blob = null;
        let ttsSource = "";
        let ttsFallbackReason = "";
        if (this.audioCache.has(cacheKey)) {
          const hit = this.audioCache.get(cacheKey);
          this.audioCache.delete(cacheKey);
          this.audioCache.set(cacheKey, hit);
          blob = hit.blob;
          ttsSource = hit.source || "";
        } else if (this.prefetched.has(cacheKey)) {
          const cached = await this.prefetched.get(cacheKey);
          this.prefetched.delete(cacheKey);
          if (cached && cached.blob) {
            blob = cached.blob;
            ttsSource = cached.source || "";
            ttsFallbackReason = cached.fallbackReason || "";
          }
        }
        if (controller.signal.aborted) return;

        if (!blob) {
          let lastErr = null;
          for (let attempt = 0; attempt < 2; attempt++) {
            if (controller.signal.aborted) return;
            try {
              const res = await fetch("/api/tts", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text: cleaned, engine: targetEngine }),
                signal: controller.signal,
              });
              if (!res.ok) {
                throw new Error(`TTS HTTP ${res.status}`);
              }
              ttsSource = res.headers.get("X-TTS-Source") || "";
              ttsFallbackReason = res.headers.get("X-TTS-Fallback-Reason") || "";
              blob = await res.blob();
              if (controller.signal.aborted) return;
              lastErr = null;
              break;
            } catch (fetchErr) {
              if (controller.signal.aborted || fetchErr?.name === "AbortError") {
                return;
              }
              lastErr = fetchErr;
              if (attempt === 0) {
                await new Promise((r) => setTimeout(r, 250));
              }
            }
          }
          if (lastErr || !blob) {
            throw lastErr || new Error("TTS returned empty audio");
          }
        }

        if (blob && ttsSource !== "fallback") {
          if (this.audioCache.has(cacheKey)) {
            this.audioCache.delete(cacheKey);
          } else if (this.audioCache.size >= 8) {
            const oldestKey = this.audioCache.keys().next().value;
            this.audioCache.delete(oldestKey);
          }
          this.audioCache.set(cacheKey, { blob, source: ttsSource });
        }

        if (
          ttsSource === "fallback" &&
          this.voiceEngine.startsWith("gemini-") &&
          Date.now() - this.lastFallbackToastAt > 30000
        ) {
          this.lastFallbackToastAt = Date.now();
          let fallbackMsg = "⚠️ Gemini TTS had a brief outage — using offline fallback voice for this line";
          if (ttsFallbackReason === "billing") {
            fallbackMsg = "⚠️ Gemini API credits depleted (402) — using offline fallback voice";
          } else if (ttsFallbackReason === "auth") {
            fallbackMsg = "⚠️ Gemini API key rejected — using offline fallback voice";
          }
          showToast(fallbackMsg, 3600);
        }

        const url = URL.createObjectURL(blob);
        this.ttsUrl = url;
        const audio = new Audio(url);
        this.ttsAudio = audio;
        if (onPlayStart) onPlayStart(audio);

        await new Promise((resolve) => {
          const finish = () => {
            if (this.speakingCallback) this.speakingCallback(false);
            resolve();
          };
          audio.onended = finish;
          audio.onerror = finish;
          controller.signal.addEventListener("abort", finish, { once: true });
          audio.play().catch(finish);
        });
      } catch (err) {
        if (err && err.name !== "AbortError") {
          console.warn("TTS playback skipped:", err);
        }
      } finally {
        if (this.speakingCallback) this.speakingCallback(false);
        if (!controller.signal.aborted && onDone) {
          onDone();
        }
      }
    }

    async speakUrl(url, { onStart, onPlayStart, onDone } = {}) {
      this.stopTts();
      if (!url || this.voiceEngine === "off") {
        if (onDone) onDone();
        return;
      }
      const controller = new AbortController();
      this.ttsAbort = controller;
      if (onStart) onStart();
      if (this.speakingCallback) this.speakingCallback(true);

      try {
        const audio = new Audio(url);
        this.ttsAudio = audio;
        if (onPlayStart) onPlayStart(audio);

        await new Promise((resolve) => {
          const finish = () => {
            if (this.speakingCallback) this.speakingCallback(false);
            resolve();
          };
          audio.onended = finish;
          audio.onerror = finish;
          controller.signal.addEventListener("abort", finish, { once: true });
          audio.play().catch(finish);
        });
      } catch (err) {
        if (err && err.name !== "AbortError") {
          console.warn("Pre-recorded audio playback skipped:", err);
        }
      } finally {
        if (this.speakingCallback) this.speakingCallback(false);
        if (!controller.signal.aborted && onDone) {
          onDone();
        }
      }
    }

    async _fetchTtsBlob(cleaned, targetEngine, signal) {
      const cacheKey = `${targetEngine}::${cleaned}`;
      let blob = null;
      let ttsSource = "";
      let ttsFallbackReason = "";
      if (this.audioCache.has(cacheKey)) {
        const hit = this.audioCache.get(cacheKey);
        this.audioCache.delete(cacheKey);
        this.audioCache.set(cacheKey, hit);
        blob = hit.blob;
        ttsSource = hit.source || "";
      } else if (this.prefetched.has(cacheKey)) {
        const cached = await this.prefetched.get(cacheKey);
        this.prefetched.delete(cacheKey);
        if (cached && cached.blob) {
          blob = cached.blob;
          ttsSource = cached.source || "";
          ttsFallbackReason = cached.fallbackReason || "";
        }
      }
      if (signal?.aborted) return null;

      if (!blob) {
        let lastErr = null;
        for (let attempt = 0; attempt < 2; attempt++) {
          if (signal?.aborted) return null;
          try {
            const res = await fetch("/api/tts", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ text: cleaned, engine: targetEngine }),
              signal,
            });
            if (!res.ok) {
              throw new Error(`TTS HTTP ${res.status}`);
            }
            ttsSource = res.headers.get("X-TTS-Source") || "";
            ttsFallbackReason = res.headers.get("X-TTS-Fallback-Reason") || "";
            blob = await res.blob();
            if (signal?.aborted) return null;
            lastErr = null;
            break;
          } catch (fetchErr) {
            if (signal?.aborted || fetchErr?.name === "AbortError") {
              return null;
            }
            lastErr = fetchErr;
            if (attempt === 0) {
              await new Promise((r) => setTimeout(r, 250));
            }
          }
        }
        if (lastErr || !blob) {
          throw lastErr || new Error("TTS returned empty audio");
        }
      }

      if (blob && ttsSource !== "fallback") {
        if (this.audioCache.has(cacheKey)) {
          this.audioCache.delete(cacheKey);
        } else if (this.audioCache.size >= 8) {
          const oldestKey = this.audioCache.keys().next().value;
          this.audioCache.delete(oldestKey);
        }
        this.audioCache.set(cacheKey, { blob, source: ttsSource });
      }

      if (
        ttsSource === "fallback" &&
        this.voiceEngine.startsWith("gemini-") &&
        Date.now() - this.lastFallbackToastAt > 30000
      ) {
        this.lastFallbackToastAt = Date.now();
        let fallbackMsg = "⚠️ Gemini TTS had a brief outage — using offline fallback voice for this line";
        if (ttsFallbackReason === "billing") {
          fallbackMsg = "⚠️ Gemini API credits depleted (402) — using offline fallback voice";
        } else if (ttsFallbackReason === "auth") {
          fallbackMsg = "⚠️ Gemini API key rejected — using offline fallback voice";
        }
        showToast(fallbackMsg, 3600);
      }

      return blob;
    }

    _findAudioActiveBounds(buffer, { trimStart = false, trimEnd = false, threshold = 0.0015 } = {}) {
      const sr = buffer.sampleRate || 24000;
      const len = buffer.length || 0;
      if (!len) return { startSec: 0, durationSec: 0 };
      if (!trimStart && !trimEnd) {
        return { startSec: 0, durationSec: buffer.duration || len / sr };
      }
      const channels = [];
      for (let c = 0; c < buffer.numberOfChannels; c++) {
        channels.push(buffer.getChannelData(c));
      }
      let firstIdx = 0;
      let lastIdx = len - 1;
      if (trimStart) {
        let found = -1;
        for (let i = 0; i < len; i++) {
          for (let c = 0; c < channels.length; c++) {
            if (Math.abs(channels[c][i]) > threshold) {
              found = i;
              break;
            }
          }
          if (found !== -1) break;
        }
        if (found !== -1) {
          firstIdx = Math.max(0, found - Math.floor(sr * 0.03));
        }
      }
      if (trimEnd) {
        let found = -1;
        for (let i = len - 1; i >= firstIdx; i--) {
          for (let c = 0; c < channels.length; c++) {
            if (Math.abs(channels[c][i]) > threshold) {
              found = i;
              break;
            }
          }
          if (found !== -1) break;
        }
        if (found !== -1) {
          lastIdx = Math.min(len - 1, found + Math.floor(sr * 0.07));
        }
      }
      const startSec = firstIdx / sr;
      const endSec = Math.max(startSec, (lastIdx + 1) / sr);
      return { startSec, durationSec: Math.max(0.02, endSec - startSec) };
    }

    _waitAbortable(ms, signal) {
      const waitMs = Math.max(0, Number(ms) || 0);
      if (!waitMs || signal?.aborted) return Promise.resolve();
      return new Promise((resolve) => {
        const id = setTimeout(() => {
          signal?.removeEventListener("abort", onAbort);
          resolve();
        }, waitMs);
        const onAbort = () => {
          clearTimeout(id);
          resolve();
        };
        this.ttsTimers.push(id);
        signal?.addEventListener("abort", onAbort, { once: true });
      });
    }

    async _playAudioBlobRun(playable, signal) {
      if (!playable.length || signal?.aborted) return;

      // Prefer Web Audio sample-accurate scheduling so stitched segments have zero gap
      let usedWebAudio = false;
      try {
        const ctx = this._ensureSfxContext();
        if (ctx) {
          if (ctx.state === "suspended") {
            await this._resumeSfxContext(ctx, 150);
          }
          if (ctx.state === "running" && !signal?.aborted) {
            const decoded = await Promise.all(
              playable.map(async ({ seg, blob }) => {
                const arr = await blob.arrayBuffer();
                const buffer = await ctx.decodeAudioData(arr.slice(0));
                return { seg, buffer };
              })
            );
            if (signal?.aborted) return;

            usedWebAudio = true;
            const startAt = ctx.currentTime + 0.06;
            let cursor = startAt;
            const scheduled = [];

            for (const { seg, buffer } of decoded) {
              const { startSec, durationSec } = this._findAudioActiveBounds(buffer, {
                trimStart: !!seg.trimStart,
                trimEnd: !!seg.trimEnd,
              });
              const src = ctx.createBufferSource();
              src.buffer = buffer;
              src.connect(ctx.destination);
              src.start(cursor, startSec, durationSec);
              this.ttsSources.push(src);

              const segEndAt = cursor + durationSec;
              scheduled.push({ seg, src, segEndAt });
              if (typeof seg.onEnd === "function") {
                const delayMs = Math.max(0, Math.round((segEndAt - ctx.currentTime) * 1000));
                const timerId = setTimeout(() => {
                  if (signal?.aborted) return;
                  seg.onEnd();
                }, delayMs);
                this.ttsTimers.push(timerId);
              }
              cursor = segEndAt + (Number(seg.gapAfterMs) || 0) / 1000;
            }

            const lastItem = scheduled[scheduled.length - 1];
            const endAt = lastItem ? lastItem.segEndAt : cursor;
            const totalMs = Math.max(50, Math.ceil((endAt - ctx.currentTime) * 1000) + 180);
            await new Promise((resolve) => {
              let settled = false;
              const finish = () => {
                if (settled) return;
                settled = true;
                resolve();
              };
              if (lastItem && lastItem.src) {
                lastItem.src.onended = finish;
              }
              const safetyId = setTimeout(finish, totalMs);
              this.ttsTimers.push(safetyId);
              signal?.addEventListener("abort", finish, { once: true });
            });
          }
        }
      } catch (webAudioErr) {
        if (signal?.aborted) return;
        console.warn("Web Audio sequence fallback to HTMLAudio:", webAudioErr);
      }

      if (!usedWebAudio && !signal?.aborted) {
        for (let idx = 0; idx < playable.length; idx++) {
          const { seg, blob } = playable[idx];
          if (signal?.aborted) return;
          const url = URL.createObjectURL(blob);
          this.ttsUrl = url;
          const audioEl = new Audio(url);
          this.ttsAudio = audioEl;
          await new Promise((resolve) => {
            let settled = false;
            const finish = () => {
              if (settled) return;
              settled = true;
              resolve();
            };
            audioEl.onended = finish;
            audioEl.onerror = finish;
            signal?.addEventListener("abort", finish, { once: true });
            audioEl.play().catch(finish);
          });
          URL.revokeObjectURL(url);
          if (this.ttsUrl === url) this.ttsUrl = null;
          if (signal?.aborted) return;
          if (typeof seg.onEnd === "function") {
            seg.onEnd();
          }
          if (idx < playable.length - 1 && seg.gapAfterMs > 0) {
            await this._waitAbortable(seg.gapAfterMs, signal);
          }
        }
      }
    }

    async speakSequence(segments, { onStart, onDone, engineOverride, minStartDelayMs = 0 } = {}) {
      this.stopTts();
      const targetEngine = engineOverride || this.voiceEngine;
      const validSegments = Array.isArray(segments)
        ? segments.filter(
            (s) =>
              s &&
              ((s.type === "tts" && (s.text || "").trim()) ||
                (s.type === "url" && s.url) ||
                (s.type === "speech_persona" && s.persona))
          )
        : [];
      if (!validSegments.length || this.voiceEngine === "off" || targetEngine === "off") {
        if (onDone) onDone();
        return;
      }

      const controller = new AbortController();
      this.ttsAbort = controller;
      if (onStart) onStart();
      if (this.speakingCallback) this.speakingCallback(true);

      const delayPromise = this._waitAbortable(minStartDelayMs, controller.signal);

      try {
        const fetched = await Promise.all(
          validSegments.map(async (seg) => {
            if (seg.type === "speech_persona") {
              return { seg, blob: null };
            }
            if (seg.type === "tts") {
              const blob = await this._fetchTtsBlob(seg.text.trim(), targetEngine, controller.signal);
              return { seg, blob };
            }
            try {
              const res = await fetch(seg.url, { signal: controller.signal });
              if (!res.ok) throw new Error(`Audio HTTP ${res.status}`);
              const blob = await res.blob();
              return { seg, blob };
            } catch (urlErr) {
              if (controller.signal.aborted || urlErr?.name === "AbortError") {
                return { seg, blob: null };
              }
              if (seg.fallbackText) {
                const blob = await this._fetchTtsBlob(seg.fallbackText.trim(), targetEngine, controller.signal);
                return { seg, blob };
              }
              throw urlErr;
            }
          })
        );
        await delayPromise;
        if (controller.signal.aborted) return;

        let pendingBlobRun = [];
        const flushBlobRun = async () => {
          if (!pendingBlobRun.length || controller.signal.aborted) {
            pendingBlobRun = [];
            return;
          }
          const run = pendingBlobRun;
          pendingBlobRun = [];
          await this._playAudioBlobRun(run, controller.signal);
        };

        for (const item of fetched) {
          if (controller.signal.aborted) return;
          if (item.seg.type === "speech_persona") {
            await flushBlobRun();
            if (controller.signal.aborted) return;

            const spokePersona = await speakPersonaName(item.seg.persona, {
              signal: controller.signal,
              transitionDelayMs: item.seg.transitionDelayMs ?? 350,
            });
            if (!spokePersona && !controller.signal.aborted && item.seg.fallbackText) {
              const fallbackBlob = await this._fetchTtsBlob(
                item.seg.fallbackText.trim(),
                targetEngine,
                controller.signal
              );
              if (fallbackBlob && !controller.signal.aborted) {
                await this._playAudioBlobRun(
                  [{ seg: { ...item.seg, onEnd: null }, blob: fallbackBlob }],
                  controller.signal
                );
              }
            }
            if (controller.signal.aborted) return;
            if (typeof item.seg.onEnd === "function") {
              item.seg.onEnd();
            }
            if (item.seg.gapAfterMs > 0) {
              await this._waitAbortable(item.seg.gapAfterMs, controller.signal);
            }
          } else if (item.blob) {
            pendingBlobRun.push(item);
          }
        }
        await flushBlobRun();
      } catch (err) {
        if (err && err.name !== "AbortError") {
          console.warn("TTS sequence playback skipped:", err);
        }
      } finally {
        this.ttsSources = [];
        if (this.speakingCallback) this.speakingCallback(false);
        if (!controller.signal.aborted && onDone) {
          onDone();
        }
      }
    }
  }

  let cachedPersonaSpeechVoices = [];

  function refreshPersonaSpeechVoices() {
    if (typeof window === "undefined" || !window.speechSynthesis) return [];
    try {
      const voices = window.speechSynthesis.getVoices();
      if (Array.isArray(voices) && voices.length) {
        cachedPersonaSpeechVoices = voices;
      }
    } catch (_) {}
    return cachedPersonaSpeechVoices;
  }

  if (typeof window !== "undefined" && window.speechSynthesis) {
    refreshPersonaSpeechVoices();
    if (typeof window.speechSynthesis.addEventListener === "function") {
      window.speechSynthesis.addEventListener("voiceschanged", refreshPersonaSpeechVoices);
    } else {
      window.speechSynthesis.onvoiceschanged = refreshPersonaSpeechVoices;
    }
  }

  function resolvePersonaSpeechVoice() {
    const voices = cachedPersonaSpeechVoices.length
      ? cachedPersonaSpeechVoices
      : refreshPersonaSpeechVoices();
    if (!voices.length) return null;
    return (
      voices.find((v) => v.name === "Google US English") ||
      voices.find((v) => typeof v.name === "string" && v.name.includes("Google US English")) ||
      voices.find((v) => v.name === "Google UK English Female") ||
      voices.find((v) => v.name === "Samantha") ||
      voices.find((v) => v.lang === "en-US") ||
      null
    );
  }

  const PERSONA_SPEECH_CONFIGS = {
    alexa: { text: "Alexa.", rate: 1.0, pitch: 1.04, volume: 1.0 },
    siri: { text: "Siri.", rate: 1.05, pitch: 1.08, volume: 1.0 },
  };

  function speakPersonaName(persona, { signal, transitionDelayMs = 350 } = {}) {
    const key =
      typeof persona === "string"
        ? persona.trim().toLowerCase()
        : String(persona?.speechPersona || persona?.id || "").trim().toLowerCase();
    const spec = PERSONA_SPEECH_CONFIGS[key];
    if (
      !spec ||
      typeof window === "undefined" ||
      !window.speechSynthesis ||
      typeof window.SpeechSynthesisUtterance !== "function"
    ) {
      return Promise.resolve(false);
    }
    if (signal?.aborted) {
      return Promise.resolve(true);
    }

    const waitMs = (ms) =>
      ms > 0
        ? new Promise((resolve) => {
            const id = setTimeout(() => {
              signal?.removeEventListener("abort", onAbort);
              resolve();
            }, ms);
            const onAbort = () => {
              clearTimeout(id);
              resolve();
            };
            signal?.addEventListener("abort", onAbort, { once: true });
          })
        : Promise.resolve();

    return (async () => {
      await waitMs(transitionDelayMs);
      if (signal?.aborted) return true;

      const synth = window.speechSynthesis;
      if (synth.speaking || synth.pending) {
        try {
          synth.cancel();
        } catch (_) {}
        await waitMs(60);
        if (signal?.aborted) return true;
      }

      await new Promise((resolve) => {
        let settled = false;
        const utter = new window.SpeechSynthesisUtterance(spec.text);
        utter.lang = "en-US";
        utter.rate = spec.rate;
        utter.pitch = spec.pitch;
        utter.volume = spec.volume;
        const voice = resolvePersonaSpeechVoice();
        if (voice) {
          utter.voice = voice;
        }

        const finish = () => {
          if (settled) return;
          settled = true;
          clearTimeout(failSafeId);
          signal?.removeEventListener("abort", onAbort);
          utter.onend = null;
          utter.onerror = null;
          if (window.__trActiveUtterance === utter) {
            window.__trActiveUtterance = null;
          }
          resolve();
        };

        const onAbort = () => {
          try {
            if (synth.speaking || synth.pending) {
              synth.cancel();
            }
          } catch (_) {}
          finish();
        };

        const failSafeId = setTimeout(finish, 2500);
        signal?.addEventListener("abort", onAbort, { once: true });
        utter.onend = finish;
        utter.onerror = finish;
        window.__trActiveUtterance = utter;

        try {
          synth.resume();
          synth.speak(utter);
        } catch (_) {
          finish();
        }
      });

      return true;
    })();
  }

  const SHOW_OPENER_HOSTS = [
    {
      id: "sterling_sliver",
      displayName: "STERLING SLIVER",
      spokenName: "Sterling Sliver",
      audioUrl: null,
      speechPersona: null,
    },
    {
      id: "jim_n_aye",
      displayName: "JIM N. AYE",
      spokenName: "Gemini",
      audioUrl: null,
      speechPersona: null,
    },
    {
      id: "hal_9000",
      displayName: "HAL 9000",
      spokenName: "HAL 9000",
      audioUrl: "/assets/audio/host-name/hal9000.wav",
      speechPersona: null,
    },
    {
      id: "alexa",
      displayName: "ALEXA",
      spokenName: "Alexa",
      audioUrl: null,
      speechPersona: "alexa",
    },
    {
      id: "siri",
      displayName: "SIRI",
      spokenName: "Siri",
      audioUrl: null,
      speechPersona: "siri",
    },
  ];

  function resolveShowOpenerHost(hostPref = null) {
    const pref = String(hostPref || state.config?.settings?.host_name || "random").trim();
    if (pref && pref !== "random") {
      const matched = SHOW_OPENER_HOSTS.find((h) => h.id === pref);
      if (matched) return matched;
    }
    const idx = Math.floor(Math.random() * SHOW_OPENER_HOSTS.length);
    return SHOW_OPENER_HOSTS[idx] || SHOW_OPENER_HOSTS[0];
  }

  function buildHostIntroSegments(lead, chosenHost, { outro = "", onReveal = null } = {}) {
    const segments = [];
    if (chosenHost?.speechPersona) {
      segments.push({
        type: "tts",
        text: lead,
        trimEnd: true,
        gapAfterMs: 0,
      });
      segments.push({
        type: "speech_persona",
        persona: chosenHost.speechPersona,
        fallbackText: chosenHost.spokenName,
        transitionDelayMs: 350,
        gapAfterMs: outro ? 280 : 0,
        onEnd: onReveal,
      });
    } else if (chosenHost?.audioUrl) {
      segments.push({
        type: "tts",
        text: lead,
        trimEnd: true,
        gapAfterMs: 220,
      });
      segments.push({
        type: "url",
        url: chosenHost.audioUrl,
        fallbackText: chosenHost.spokenName,
        trimStart: false,
        trimEnd: false,
        gapAfterMs: outro ? 280 : 0,
        onEnd: onReveal,
      });
    } else {
      segments.push({
        type: "tts",
        text: `${lead} ${chosenHost.spokenName}.`,
        trimEnd: true,
        gapAfterMs: outro ? 240 : 0,
        onEnd: onReveal,
      });
    }
    if (outro) {
      segments.push({
        type: "tts",
        text: outro,
        trimStart: true,
        gapAfterMs: 0,
      });
    }
    return segments;
  }

  function splitShowOpenerScript(template) {
    const marker = "__HOST_SLOT__";
    const raw = String(template || "");
    const idx = raw.indexOf(marker);
    if (idx === -1) {
      return {
        lead: "Welcome to Trivia Royale! I am your host,",
        outro: "Are you ready to begin?",
      };
    }
    const lead = raw.slice(0, idx).trim();
    const outro = raw
      .slice(idx + marker.length)
      .replace(/^[\s.,!?;:—–-]+/, "")
      .trim();
    return { lead, outro };
  }

  const ALL_QUESTION_FORMATS = [
    "standard",
    "multiple_choice",
    "three_clue",
    "two_truths_lie",
    "rapid_fire_blitz",
    "closest_guess",
  ];

  const QUESTION_FORMAT_LABELS = {
    standard: "Standard Q&A",
    multiple_choice: "Multiple Choice",
    three_clue: "3-Clue",
    two_truths_lie: "Two Truths & a Lie",
    rapid_fire_blitz: "Rapid-Fire Blitz",
    closest_guess: "Closest Guess",
  };

  const SPECIAL_EXPLAIN_FORMATS = [
    "three_clue",
    "two_truths_lie",
    "rapid_fire_blitz",
    "closest_guess",
  ];

  const FORMAT_RULE_SCRIPTS = {
    three_clue: {
      base: "In Three-Clue, you get up to three clues. Answer on the first clue for maximum points. Each clue after that reduces the points scored.",
      withAnd: "And in Three-Clue, you get up to three clues. Answer on the first clue for maximum points. Each clue after that reduces the points scored.",
    },
    two_truths_lie: {
      base: "In Two Truths and a Lie, you'll see three statements — two are real facts, and one is completely made up. Spot the lie to take the points.",
      withAnd: "And in Two Truths and a Lie, you'll see three statements — two are real facts, and one is completely made up. Spot the lie to take the points.",
    },
    rapid_fire_blitz: {
      base: "In Rapid-Fire Blitz, your team gets six questions one at a time against the clock — the next appears only after you answer or pass. Pick one captain to call out answers, not the whole team. Every hit scores, and five or more beats a standard question for the highest payout in the game.",
      withAnd: "And in Rapid-Fire Blitz, your team gets six questions one at a time against the clock — the next appears only after you answer or pass. Pick one captain to call out answers, not the whole team. Every hit scores, and five or more beats a standard question for the highest payout in the game.",
    },
    closest_guess: {
      base: "Closest Guess is a head-to-head showdown where every team plays at once — give your best numerical estimate, and whichever team lands closest takes the points, stealing them right away from the team whose turn it is.",
      withAnd: "And Closest Guess is a head-to-head showdown where every team plays at once — give your best numerical estimate, and whichever team lands closest takes the points, stealing them right away from the team whose turn it is.",
    },
  };

  // --- App State ---
  const audio = new AudioController();
  const state = {
    config: null,
    categoriesData: { groups: [], all: [] },
    setup: {
      step: 1,
      rosterStage: "pick",
      numRounds: 5,
      playMode: "players",
      numTeams: 0,
      teamNames: [],
      teamMembers: [],
      assignedMascots: [],
      unassignedPlayers: [],
      selectedPlayer: null,
      teamCountManualOverride: false,
      mascotPrompts: [],
      pendingMascotPrompts: {},
      draftDrawerOpen: true,
      draftInputExpanded: true,
      draftRawText: "",
      draftShuffled: false,
      introducedTeamsKey: "",
      teamCheckinSpoken: false,
      pendingTeamCheckinLine: "",
      mascotsBatchBusy: false,
      formatMode: "mixed",
      selectedFormats: new Set(ALL_QUESTION_FORMATS),
      timerSeconds: 30,
      useSearchGrounding: true,
      teamPicks: [[], []],
      activeDraftTeam: 0,
      draftSpotlightRevealed: true,
      customCategories: [],
      useDefaultBank: false,
      difficulties: new Set(),
      preparedGameState: null,
      preparedConfigKey: "",
      prepConfigKeyInFlight: "",
      prepRunId: 0,
      prepInFlight: false,
      prepReady: false,
      prepWarmupQuestion: "",
      prepWarmupAnswer: "",
    },
    fallbackBannerDismissed: false,
    game: null,
    pickedMcIndex: null,
    scoringInProgress: false,
    closestWinnerPicks: new Set(),
    closestWinnerPicksQid: null,
    closestExactManual: false,
    closestSpotlightBusy: false,
    dismissClosestWinnerSpotlight: null,
    blitzRecapQid: null,
    blitzRecapFlags: [],
    blitzChallengeIndices: new Set(),
    autoAdvancePaused: false,
    challengeOverturnClosest: false,
    googleChallenge: {
      questionId: null,
      armed: false,
      itemIdx: null,
    },
    finalResults: {},
    wagersMasked: false,
    timer: {
      intervalId: null,
      remaining: 0,
      total: 0,
      paused: false,
    },
    prefetchPollId: null,
    confettiId: null,
    introTimers: [],
    lastQuestionIdSpoken: null,
    teamIconVersions: {},
    mascotLibraryCache: null,
    mascotPickerTeamIdx: 0,
    mascotsGenerated: false,
    funNamesGenerated: false,
    pendingStep1Welcome: null,
    teamIntroRunId: 0,
    teamIntroActive: false,
    plaqueCeremonyRunId: 0,
    plaqueCeremonyActive: false,
    currentPlaqueData: null,
    autoAdvanceTimerId: null,
    roundBannerTimerId: null,
    roundBannerEpoch: 0,
    turnTimerStartedQid: null,
    timerPausedByModal: false,
    blitzPausedByReveal: false,
    settingsCloseTimerId: null,
    previewAudio: null,
    previewAudioUrl: null,
  };

  // --- DOM Helpers ---
  const $ = (id) => document.getElementById(id);

  function showToast(msg, durationMs = 2800) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.add("hidden"), durationMs);
  }

  const _inFlightActions = new Set();

  /**
   * Standard re-entrancy / double-click guard for async UI actions.
   * Guarantees a given action key never executes twice concurrently
   * (from double-clicks, impatient taps, or rapid keyboard shortcuts)
   * and temporarily disables associated buttons until the action settles.
   */
  async function runSingleFlight(key, fn, buttonIds = []) {
    if (_inFlightActions.has(key)) return;
    _inFlightActions.add(key);
    const buttons = (Array.isArray(buttonIds) ? buttonIds : [buttonIds])
      .map((b) => (typeof b === "string" ? $(b) : b))
      .filter(Boolean);
    const prevDisabled = buttons.map((b) => b.disabled);
    buttons.forEach((b) => {
      b.disabled = true;
    });
    try {
      return await fn();
    } finally {
      buttons.forEach((b, i) => {
        if (!prevDisabled[i]) b.disabled = false;
      });
      _inFlightActions.delete(key);
    }
  }

  async function apiJson(url, options = {}) {
    const res = await fetch(url, {
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
      ...options,
    });
    const text = await res.text();
    let data = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch (_) {
      data = { detail: text };
    }
    if (!res.ok) {
      throw new Error(data.detail || `Request failed (${res.status})`);
    }
    return data;
  }

  function syncMusicMuteUi() {
    const muted = Boolean(audio.musicMuted);
    if ($("music-icon")) $("music-icon").textContent = muted ? "🔇" : "🎵";
    if ($("btn-music-toggle")) $("btn-music-toggle").classList.toggle("muted-off", muted);
    if ($("intro-music-icon")) $("intro-music-icon").textContent = muted ? "🔇" : "🎵";
    if ($("btn-intro-music")) $("btn-intro-music").classList.toggle("muted-off", muted);
  }

  // --- Auto-Hide Top HUD (Chrome-style hover-reveal overlay) ---
  let hudHideTimer = null;
  let hudPointerInside = false;
  let hudKeyboardFocusInside = false;
  const HUD_TRIGGER_Y = 14;
  const HUD_HIDE_DELAY_MS = 280;

  function isHudAllowed() {
    const hud = $("studio-hud");
    if (!hud || hud.classList.contains("hidden")) return false;
    const blockingOverlay = document.querySelector(
      ".modal-backdrop:not(.hidden), .fullscreen-overlay:not(.hidden), .plaque-ceremony-overlay:not(.hidden)"
    );
    return !blockingOverlay;
  }

  function clearHudHideTimer() {
    if (hudHideTimer) {
      clearTimeout(hudHideTimer);
      hudHideTimer = null;
    }
  }

  function setHudRevealed(revealed) {
    clearHudHideTimer();
    const hud = $("studio-hud");
    if (!hud) return;
    if (revealed && isHudAllowed()) {
      hud.classList.add("hud-revealed");
    } else {
      hud.classList.remove("hud-revealed");
    }
  }

  function scheduleHudHide(delayMs = HUD_HIDE_DELAY_MS) {
    clearHudHideTimer();
    hudHideTimer = setTimeout(() => {
      hudHideTimer = null;
      if (!hudPointerInside && !hudKeyboardFocusInside) {
        $("studio-hud")?.classList.remove("hud-revealed");
      }
    }, delayMs);
  }

  function initHudAutoHide() {
    const hud = $("studio-hud");
    const hotzone = $("hud-hover-zone");
    if (!hud) return;

    hotzone?.addEventListener("mouseenter", () => {
      if (isHudAllowed()) setHudRevealed(true);
    });

    hud.addEventListener("mouseenter", () => {
      hudPointerInside = true;
      if (isHudAllowed()) setHudRevealed(true);
    });

    hud.addEventListener("mouseleave", (e) => {
      hudPointerInside = false;
      scheduleHudHide(e.clientY <= HUD_TRIGGER_Y ? 360 : HUD_HIDE_DELAY_MS);
    });

    hud.addEventListener("focusin", (e) => {
      if (e.target && typeof e.target.matches === "function" && e.target.matches(":focus-visible")) {
        hudKeyboardFocusInside = true;
        if (isHudAllowed()) setHudRevealed(true);
      }
    });

    hud.addEventListener("focusout", (e) => {
      if (!hud.contains(e.relatedTarget)) {
        hudKeyboardFocusInside = false;
        if (!hudPointerInside) scheduleHudHide(180);
      }
    });

    document.addEventListener(
      "mousemove",
      (e) => {
        if (!isHudAllowed()) {
          if (hud.classList.contains("hud-revealed")) setHudRevealed(false);
          return;
        }
        if (e.clientY <= HUD_TRIGGER_Y) {
          setHudRevealed(true);
          return;
        }
        if (hud.classList.contains("hud-revealed")) {
          const keepOpenBottom = (hud.offsetHeight || 58) + 16;
          if (e.clientY <= keepOpenBottom || hudPointerInside || hudKeyboardFocusInside) {
            clearHudHideTimer();
          } else if (!hudHideTimer) {
            scheduleHudHide();
          }
        }
      },
      { passive: true }
    );

    document.documentElement.addEventListener("mouseleave", () => {
      hudPointerInside = false;
      if (hud.classList.contains("hud-revealed") && !hudKeyboardFocusInside) {
        scheduleHudHide(320);
      }
    });

    document.addEventListener(
      "touchstart",
      (e) => {
        if (!isHudAllowed()) return;
        const touch = e.touches && e.touches[0];
        if (!touch) return;
        if (touch.clientY <= 24) {
          setHudRevealed(true);
        } else if (hud.classList.contains("hud-revealed") && !hud.contains(e.target)) {
          setHudRevealed(false);
        }
      },
      { passive: true }
    );
  }

  function showScreen(screenId) {
    if (screenId !== "screen-setup") {
      stopFormatExplainer({ stopAudio: true });
    }
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    $(screenId).classList.add("active");
    const isIntro = screenId === "screen-intro";
    $("studio-hud").classList.toggle("hidden", isIntro);
    $("hud-hover-zone")?.classList.toggle("hidden", isIntro);
    hudPointerInside = false;
    hudKeyboardFocusInside = false;
    setHudRevealed(false);
    syncMusicMuteUi();
  }

  audio.speakingCallback = null;

  // --- Intro Screen ---
  const introStageFx = {
    rafId: null,
    startTs: 0,
    imgW: 1536,
    imgH: 1024,
    imgLoaded: false,
    motes: [],
  };

  function initIntroStageAssets() {
    if (!introStageFx.imgLoaded) {
      introStageFx.imgLoaded = true;
      const probe = new Image();
      probe.onload = () => {
        if (probe.naturalWidth > 0 && probe.naturalHeight > 0) {
          introStageFx.imgW = probe.naturalWidth;
          introStageFx.imgH = probe.naturalHeight;
        }
      };
      probe.src = "/assets/images/backgrounds/TriviaRoyaleScene(2).jpg";
    }
    if (introStageFx.motes.length === 0) {
      for (let i = 0; i < 28; i++) {
        introStageFx.motes.push({
          u: 0.14 + Math.random() * 0.72,
          v: 0.12 + Math.random() * 0.62,
          vu: (Math.random() - 0.5) * 0.0045,
          vv: -0.004 - Math.random() * 0.007,
          size: 1.1 + Math.random() * 1.9,
          phase: Math.random() * Math.PI * 2,
          warm: Math.random() < 0.45,
        });
      }
    }
  }

  function stopIntroStageFx() {
    if (introStageFx.rafId) {
      cancelAnimationFrame(introStageFx.rafId);
      introStageFx.rafId = null;
    }
    for (const id of ["intro-stage-fx", "intro-stage-cameo"]) {
      const c = $(id);
      if (c) {
        const ctx = c.getContext("2d");
        if (ctx) ctx.clearRect(0, 0, c.width, c.height);
      }
    }
  }

  // Clip backstage gorilla cameo behind the left/right truss towers and both foreground podiums
  function applyIntroCameoOccluderClip(ctx, toX, toY) {
    ctx.beginPath();
    // Outer visible backstage corridor between the left and right truss towers
    ctx.rect(toX(0.155), toY(0.0), toX(0.795) - toX(0.155), toY(0.86) - toY(0.0));

    // Left podium cutout (grid-calibrated cap bevel + molding step + column + base)
    ctx.moveTo(toX(0.295), toY(0.578));
    ctx.lineTo(toX(0.382), toY(0.575));
    ctx.lineTo(toX(0.395), toY(0.589));
    ctx.lineTo(toX(0.391), toY(0.604));
    ctx.lineTo(toX(0.389), toY(0.614));
    ctx.lineTo(toX(0.380), toY(0.625));
    ctx.lineTo(toX(0.379), toY(0.778));
    ctx.lineTo(toX(0.388), toY(0.790));
    ctx.lineTo(toX(0.388), toY(0.845));
    ctx.lineTo(toX(0.300), toY(0.845));
    ctx.lineTo(toX(0.300), toY(0.790));
    ctx.lineTo(toX(0.310), toY(0.778));
    ctx.lineTo(toX(0.310), toY(0.625));
    ctx.lineTo(toX(0.299), toY(0.614));
    ctx.lineTo(toX(0.298), toY(0.600));
    ctx.lineTo(toX(0.293), toY(0.585));
    ctx.closePath();

    // Right podium cutout (grid-calibrated cap bevel + molding step + column + base)
    ctx.moveTo(toX(0.651), toY(0.575));
    ctx.lineTo(toX(0.737), toY(0.577));
    ctx.lineTo(toX(0.741), toY(0.585));
    ctx.lineTo(toX(0.737), toY(0.600));
    ctx.lineTo(toX(0.735), toY(0.614));
    ctx.lineTo(toX(0.725), toY(0.625));
    ctx.lineTo(toX(0.725), toY(0.778));
    ctx.lineTo(toX(0.735), toY(0.790));
    ctx.lineTo(toX(0.735), toY(0.845));
    ctx.lineTo(toX(0.643), toY(0.845));
    ctx.lineTo(toX(0.643), toY(0.790));
    ctx.lineTo(toX(0.649), toY(0.778));
    ctx.lineTo(toX(0.649), toY(0.625));
    ctx.lineTo(toX(0.645), toY(0.614));
    ctx.lineTo(toX(0.643), toY(0.604));
    ctx.lineTo(toX(0.639), toY(0.589));
    ctx.closePath();

    ctx.clip("evenodd");
  }

  function drawCameoLimb(ctx, x1, y1, x2, y2, w1, w2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    ctx.beginPath();
    ctx.moveTo(x1 + nx * w1 * 0.5, y1 + ny * w1 * 0.5);
    ctx.lineTo(x2 + nx * w2 * 0.5, y2 + ny * w2 * 0.5);
    ctx.arc(x2, y2, w2 * 0.5, Math.atan2(ny, nx), Math.atan2(-ny, -nx), true);
    ctx.lineTo(x1 - nx * w1 * 0.5, y1 - ny * w1 * 0.5);
    ctx.arc(x1, y1, w1 * 0.5, Math.atan2(-ny, -nx), Math.atan2(ny, nx), true);
    ctx.closePath();
    ctx.fill();
  }

  function drawCameoShadow(ctx, x, y, rx, ry, alpha = 0.52) {
    const grad = ctx.createRadialGradient(x, y, rx * 0.1, x, y, rx);
    grad.addColorStop(0, `rgba(2, 4, 12, ${alpha})`);
    grad.addColorStop(0.7, `rgba(2, 4, 12, ${(alpha * 0.45).toFixed(3)})`);
    grad.addColorStop(1, "rgba(2, 4, 12, 0)");
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function getGorillaScratchCanvas(w, h) {
    if (!introStageFx._gorillaBuf) {
      introStageFx._gorillaBuf = document.createElement("canvas");
    }
    const buf = introStageFx._gorillaBuf;
    if (buf.width !== w || buf.height !== h) {
      buf.width = w;
      buf.height = h;
    }
    return buf;
  }

  function drawGorillaCigarCameo(ctx, cameo, toX, toY, drawH, dpr) {
    if (window.TriviaGorillaCameo?.drawGorillaCigarCameo) {
      return window.TriviaGorillaCameo.drawGorillaCigarCameo(ctx, cameo, toX, toY, drawH, dpr, {
        sweepFloor: winnerConfettiFloor.sweep,
      });
    }
    const h = drawH * 0.256; // Person-in-gorilla-suit height proportional to stage podiums
    const feetY = toY(0.772);
    const dir = cameo.dir; // 1 = left->right, -1 = right->left
    const hasBroom = Boolean(cameo.withBroom);
    const uStart = dir === 1 ? 0.132 : 0.818;
    const uPause = dir === 1 ? 0.494 : 0.506;
    const uEnd = dir === 1 ? 0.818 : 0.132;

    const walk1Dur = Number(cameo.walkDur) || 4.5;
    const pauseDur = cameo.withDance ? 3.5 : 3.8;
    const danceDur = cameo.withDance ? 3.5 : 0;
    const walk2Dur = Number(cameo.walkDur) || 4.5;
    const strideRate = cameo.walkDur ? 4.4 : 5.0;
    const t = cameo.t;

    const solveCameoIk = (ax, ay, bx, by, l1, l2, bendSign) => {
      const dx = bx - ax;
      const dy = by - ay;
      const rawDist = Math.hypot(dx, dy);
      const minD = Math.abs(l1 - l2) + 0.001;
      const maxD = (l1 + l2) * 0.994;
      const dist = Math.max(minD, Math.min(maxD, rawDist || minD));
      const cosA = Math.max(-1, Math.min(1, (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist)));
      const angle = Math.atan2(dy, dx) + bendSign * Math.acos(cosA);
      return {
        x: ax + Math.cos(angle) * l1,
        y: ay + Math.sin(angle) * l1,
      };
    };

    let u;
    let isWalking = false;
    let walkBlend = 0;
    let isCenterBeat = false;
    let centerCigaretteInHand = false;
    let isDancing = false;
    let danceT = 0;
    let stridePhase = 0;
    let puffFactor = 0; // 0 = arm relaxed, 1 = cigar at mouth
    let emberGlow = 0.42;
    let headTilt = 0;
    let flickAmt = 0;

    if (t < walk1Dur) {
      const p = t / walk1Dur;
      // C2-smooth deceleration into center-stage stop so feet never slide
      let eased;
      if (p <= 0.82) {
        eased = p / 0.91;
        walkBlend = 1;
      } else {
        const s = (p - 0.82) / 0.18;
        eased = (0.82 + 0.09 * (s + Math.sin(Math.PI * s) / Math.PI)) / 0.91;
        walkBlend = 0.5 * (1 + Math.cos(Math.PI * s));
      }
      u = uStart + (uPause - uStart) * eased;
      isWalking = true;
      stridePhase = eased * walk1Dur * strideRate;
      headTilt =
        Math.sin(stridePhase * 2 - 0.85) * 0.075 * walkBlend +
        Math.sin(stridePhase) * 0.028 * walkBlend;
    } else if (t < walk1Dur + pauseDur) {
      u = uPause;
      isCenterBeat = true;
      const pt = (t - walk1Dur) / pauseDur;
      if (pt < 0.14) {
        // Brief beat looking around with cigarette still clenched
        headTilt = 0.05 * Math.sin((pt / 0.14) * Math.PI);
        centerCigaretteInHand = false;
      } else if (pt < 0.32) {
        // Raise hand to muzzle and take cigarette into fingers
        const liftP = (pt - 0.14) / 0.18;
        puffFactor = 0.5 - 0.5 * Math.cos(liftP * Math.PI);
        centerCigaretteInHand = liftP > 0.72;
      } else if (pt < 0.56) {
        // Deep dramatic drag — bright ember flare
        puffFactor = 1;
        centerCigaretteInHand = true;
        const drag = Math.sin(((pt - 0.32) / 0.24) * Math.PI);
        emberGlow = 0.45 + 0.55 * drag;
        headTilt = -0.07 * drag;
      } else if (pt < 0.74) {
        // Lower cigarette & tilt head back to exhale smoke rings
        const lowerP = (pt - 0.56) / 0.18;
        puffFactor = 0.5 + 0.5 * Math.cos(lowerP * Math.PI);
        centerCigaretteInHand = true;
        emberGlow = 0.62 - 0.15 * lowerP;
        headTilt = -0.11 * Math.sin(lowerP * Math.PI);
      } else if (pt < 0.90) {
        // Casual wrist flick to ash the cigarette
        puffFactor = 0.12 * Math.sin(((pt - 0.74) / 0.16) * Math.PI);
        centerCigaretteInHand = true;
        flickAmt = Math.sin(((pt - 0.74) / 0.16) * Math.PI * 2);
      } else {
        centerCigaretteInHand = true;
      }
    } else if (danceDur > 0 && t < walk1Dur + pauseDur + danceDur) {
      u = uPause;
      isDancing = true;
      danceT = t - walk1Dur - pauseDur;
    } else {
      const exitElapsed = t - walk1Dur - pauseDur - danceDur;
      const p = Math.min(1, exitElapsed / walk2Dur);
      let eased;
      if (p < 0.16) {
        const s = p / 0.16;
        eased = (0.08 * (s - Math.sin(Math.PI * s) / Math.PI)) / 0.92;
        walkBlend = 0.5 * (1 - Math.cos(Math.PI * s));
      } else {
        eased = (p - 0.08) / 0.92;
        walkBlend = 1;
      }
      u = uPause + (uEnd - uPause) * eased;
      isWalking = true;
      stridePhase = (walk1Dur + eased * walk2Dur) * strideRate;
      headTilt =
        Math.sin(stridePhase * 2 - 0.85) * 0.075 * walkBlend +
        Math.sin(stridePhase) * 0.028 * walkBlend;
    }

    const cx = toX(u);
    const sweepStroke =
      hasBroom && isWalking
        ? (Math.sin(stridePhase) * 0.52 + Math.sin(stridePhase * 2 - 0.45) * 0.22) * walkBlend
        : 0;
    const danceBeatPhase = danceT * 7.6;
    const turnDur = danceDur > 0 ? Math.min(0.74, danceDur * 0.22) : 0;
    let turnYaw = 0;
    let turnInP = 1;
    let turnOutP = 0;
    if (isDancing && turnDur > 0) {
      if (danceT < turnDur) {
        turnInP = Math.max(0, Math.min(1, danceT / turnDur));
        turnYaw = 0.5 - 0.5 * Math.cos(turnInP * Math.PI);
      } else if (danceT > danceDur - turnDur) {
        turnOutP = Math.max(0, Math.min(1, (danceT - (danceDur - turnDur)) / turnDur));
        turnYaw = 0.5 + 0.5 * Math.cos(turnOutP * Math.PI);
      } else {
        turnYaw = 1;
      }
    }
    const danceGrooveEnv = isDancing ? Math.pow(turnYaw, 1.35) : 0;
    const idleBreath = Math.sin(t * 2.2) * h * 0.006;
    const danceBounce = isDancing
      ? (0.5 - 0.5 * Math.cos(danceBeatPhase * 2)) * h * 0.032 * danceGrooveEnv
      : 0;
    const walkCycleBob = isWalking
      ? (0.5 - 0.5 * Math.cos(stridePhase * 2 - 0.35)) * walkBlend
      : 0;
    const bob = isWalking
      ? walkCycleBob * (hasBroom ? h * 0.024 : h * 0.032)
      : isDancing
      ? danceBounce + idleBreath * (1 - danceGrooveEnv)
      : idleBreath;
    const headBobY = isWalking
      ? Math.sin(stridePhase * 2 - 0.65) * h * 0.024 * walkBlend
      : Math.sin(t * 2.2 - 0.4) * h * 0.006 - puffFactor * h * 0.008;
    const torsoLean = isWalking
      ? 0.02 +
        (hasBroom
          ? 0.095 * walkBlend + sweepStroke * 0.034 + Math.sin(stridePhase * 2) * 0.014 * walkBlend
          : 0.055 * walkBlend + Math.sin(stridePhase * 2) * 0.012 * walkBlend)
      : 0.02 + puffFactor * 0.025;
    const cigaretteInMouth = isWalking || (isCenterBeat && !centerCigaretteInHand);

    const drawPushBroom = (targetCtx, topX, topY, botX, botY, headAngle = 0.10) => {
      targetCtx.save();
      targetCtx.strokeStyle = "#92400e";
      targetCtx.lineWidth = Math.max(2.6, h * 0.018);
      targetCtx.lineCap = "round";
      targetCtx.beginPath();
      targetCtx.moveTo(topX, topY);
      targetCtx.lineTo(botX, botY);
      targetCtx.stroke();

      targetCtx.translate(botX, botY);
      targetCtx.rotate(headAngle);
      targetCtx.fillStyle = "#b45309";
      targetCtx.beginPath();
      targetCtx.roundRect(-h * 0.056, -h * 0.010, h * 0.112, h * 0.020, h * 0.005);
      targetCtx.fill();
      targetCtx.fillStyle = "#f59e0b";
      for (let b = -4; b <= 4; b++) {
        targetCtx.fillRect(b * h * 0.0115 - h * 0.004, h * 0.008, h * 0.008, h * 0.028);
      }
      targetCtx.restore();
    };

    const drawExhaleSmoke = () => {
      const smokeStartT = walk1Dur + pauseDur * 0.54;
      if (t <= smokeStartT || t >= smokeStartT + 3.8) return;
      const exhaleElapsed = t - smokeStartT;
      const pauseBaseX = toX(uPause);
      const mouthOriginX = pauseBaseX + dir * (h * 0.185);
      const mouthOriginY = feetY - h * 0.855;

      ctx.save();
      for (let r = 0; r < 2; r++) {
        const age = exhaleElapsed - r * 0.36;
        if (age <= 0 || age > 2.4) continue;
        const life = age / 2.4;
        const rx = mouthOriginX + dir * (age * h * 0.085 + Math.sin(age * 2.5 + r) * h * 0.018);
        const ry = mouthOriginY - age * h * 0.135;
        const ringRad = h * (0.018 + life * 0.048);
        const alpha = (1 - life) * 0.38;
        ctx.save();
        ctx.translate(rx, ry);
        ctx.rotate(dir * (-0.22 + life * 0.3));
        ctx.scale(1, 0.55);
        ctx.strokeStyle = `rgba(210, 228, 248, ${alpha.toFixed(3)})`;
        ctx.lineWidth = Math.max(1.2, h * (0.014 - life * 0.007));
        ctx.beginPath();
        ctx.arc(0, 0, ringRad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      for (let i = 0; i < 6; i++) {
        const age = exhaleElapsed - i * 0.15;
        if (age <= 0 || age > 2.6) continue;
        const life = age / 2.6;
        const sx = mouthOriginX + dir * (age * h * 0.068 + Math.sin(age * 3.1 + i) * h * 0.028);
        const sy = mouthOriginY - age * h * 0.145;
        const sr = h * (0.022 + life * 0.082);
        const sa = (1 - life) * 0.32;
        const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr);
        sg.addColorStop(0, `rgba(210, 228, 248, ${sa.toFixed(3)})`);
        sg.addColorStop(1, "rgba(180, 205, 235, 0)");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    // Gathered confetti pile swept & accumulated from the winner stage floor
    if (hasBroom) {
      const broomWorldX = cx + dir * (h * 0.26 + sweepStroke * h * 0.045);
      if (isWalking && winnerConfettiFloor.sweep) {
        const collected = winnerConfettiFloor.sweep(cameo.lastBroomX, broomWorldX, dir, h * 0.16);
        cameo.sweptVolume = (cameo.sweptVolume || 0) + collected;
        cameo.lastBroomX = broomWorldX;
      } else {
        cameo.lastBroomX = null;
      }

      const travelProgress = Math.max(0, Math.min(1, (u - uStart) / (uEnd - uStart)));
      const pileFill = Math.min(
        1.35,
        Math.max(0.08, travelProgress * 0.95 + Math.min(0.65, (cameo.sweptVolume || 0) / 140))
      );
      const targetScraps = Math.min(88, Math.max(10, Math.round(10 + pileFill * 58)));
      const pileColors = ["#fbbf24", "#38bdf8", "#f472b6", "#34d399", "#f87171", "#c084fc"];
      if (!Array.isArray(cameo.pileScraps)) cameo.pileScraps = [];
      while (cameo.pileScraps.length < targetScraps) {
        cameo.pileScraps.push({
          nx: Math.random() * 2 - 1,
          ny: Math.random(),
          w: 0.018 + Math.random() * 0.016,
          h: 0.009 + Math.random() * 0.009,
          rot: Math.random() * Math.PI,
          color: pileColors[cameo.pileScraps.length % pileColors.length],
          tumblePhase: Math.random() * Math.PI * 2,
        });
      }

      const pileX = isWalking ? broomWorldX + dir * h * 0.075 : toX(uPause) + dir * h * 0.30;
      const pileBaseY = feetY + h * 0.018;
      const pileRadiusX = h * (0.08 + 0.14 * Math.min(1.2, pileFill));
      const pileHeight = h * (0.022 + 0.068 * Math.min(1.2, pileFill));

      drawCameoShadow(ctx, pileX, pileBaseY + h * 0.006, pileRadiusX * 1.05, h * 0.026, 0.36);

      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 42, 0.32)";
      ctx.beginPath();
      ctx.ellipse(
        pileX,
        pileBaseY - pileHeight * 0.14,
        pileRadiusX * 0.88,
        pileHeight * 0.56,
        0,
        Math.PI,
        Math.PI * 2
      );
      ctx.closePath();
      ctx.fill();

      for (let i = 0; i < cameo.pileScraps.length; i++) {
        const s = cameo.pileScraps[i];
        const sx = pileX + s.nx * pileRadiusX * 0.92;
        const domeEnv = Math.max(0.08, 1 - s.nx * s.nx);
        const tumble = isWalking ? Math.sin(t * 9 + s.tumblePhase) * h * 0.008 * s.ny : 0;
        const sy = pileBaseY - s.ny * pileHeight * domeEnv - tumble;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(s.rot + (isWalking ? Math.sin(t * 7 + s.tumblePhase) * 0.22 : 0));
        ctx.fillStyle = s.color;
        ctx.fillRect(-h * s.w * 0.5, -h * s.h * 0.5, h * s.w, h * s.h);
        ctx.restore();
      }

      if (isWalking && sweepStroke > -0.2) {
        for (let k = 0; k < 5; k++) {
          const kp = ((t * 3.4 + k * 0.21) % 1);
          const kx = broomWorldX + dir * (h * 0.02 + kp * h * 0.10);
          const ky = pileBaseY - Math.sin(kp * Math.PI) * h * 0.055 - k * h * 0.004;
          ctx.save();
          ctx.translate(kx, ky);
          ctx.rotate(kp * Math.PI * 2 + k);
          ctx.fillStyle = pileColors[(k + 2) % pileColors.length];
          ctx.fillRect(-h * 0.009, -h * 0.005, h * 0.018, h * 0.010);
          ctx.restore();
        }
      }
      ctx.restore();
    }

    // Grounded soft floor shadow under his ape feet
    drawCameoShadow(ctx, cx, feetY + h * 0.006, h * (isDancing ? 0.30 : 0.26), h * 0.044, 0.58);

    // Render full articulated figure as one unified opaque silhouette on an offscreen canvas
    const padX = Math.ceil(h * 0.72);
    const padTop = Math.ceil(h * 1.38);
    const padBot = Math.ceil(h * 0.20);
    const bufW = Math.max(4, Math.ceil((padX * 2) * dpr));
    const bufH = Math.max(4, Math.ceil((padTop + padBot) * dpr));
    const buf = getGorillaScratchCanvas(bufW, bufH);
    const g = buf.getContext("2d");
    if (!g) return;

    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, padX * 2, padTop + padBot);
    g.save();
    g.translate(padX, padTop);

    // Uniform solid silhouette fill across all overlapping body parts (zero internal seams)
    const suitColor = "#0b1120";
    g.fillStyle = suitColor;

    if (isDancing) {
      const grooveEnv = danceGrooveEnv;
      const beat = danceBeatPhase;
      const yawRad = turnYaw * (Math.PI / 2);
      const sinT = Math.sin(yawRad);
      const cosT = Math.cos(yawRad);
      const lerp = (a, b, f) => a + (b - a) * f;
      const isTurningIn = danceT < turnDur;
      const isTurningOut = danceT > danceDur - turnDur;
      const armRaise = Math.pow(Math.max(0, Math.min(1, (turnYaw - 0.16) / 0.84)), 1.15);

      const bounceWave = 0.5 - 0.5 * Math.cos(beat * 2);
      const hipShift = -Math.sin(beat) * h * 0.034 * grooveEnv;
      const sway = Math.sin(beat - 0.35) * h * 0.038 * grooveEnv;
      const headSwayX = sway + Math.sin(beat - 0.58) * h * 0.014 * grooveEnv;
      const danceHeadBobY = Math.sin(beat * 2 - 0.65) * h * 0.028 * grooveEnv;
      const headRock = Math.sin(beat - 0.55) * 0.11 * grooveEnv;
      const kneeDip = bounceWave * h * 0.022 * grooveEnv;
      const stepL = Math.pow(Math.max(0, Math.sin(beat)), 1.55) * h * 0.036 * grooveEnv;
      const stepR = Math.pow(Math.max(0, -Math.sin(beat)), 1.55) * h * 0.036 * grooveEnv;

      // Realistic pivot step lift while rotating between profile and front-facing stance
      const pivotLiftL = isTurningIn
        ? Math.sin(turnInP * Math.PI) * h * 0.034
        : isTurningOut
        ? Math.sin(Math.min(1, turnOutP * 1.4) * Math.PI) * h * 0.018
        : 0;
      const pivotLiftR = isTurningOut
        ? Math.sin(turnOutP * Math.PI) * h * 0.032
        : isTurningIn
        ? Math.sin(Math.min(1, turnInP * 1.35) * Math.PI) * h * 0.012
        : 0;

      // Profile standing reference coordinates (exact match at turnYaw = 0)
      const profHipX = -h * 0.025;
      const profHipY = -h * 0.43;
      const profShX = h * 0.042 + 0.02 * h * 0.22;
      const profShY = -h * 0.755;

      // Front dance reference coordinates (exact match at turnYaw = 1)
      const fHipY = -h * 0.415 + kneeDip * 0.35;
      const fShY = -h * 0.74;
      const shBounce = Math.sin(beat * 2 - 0.2) * h * 0.014 * grooveEnv;
      const shRoll = Math.sin(beat) * h * 0.015 * grooveEnv;
      const fLShY = fShY + shBounce - shRoll;
      const fRShY = fShY + shBounce + shRoll;

      // --- LEGS & FEET (3D-rotated from profile stance through 3/4 view to front dance stance) ---
      const profLFootX = profHipX - h * 0.022;
      const profRFootX = profHipX + h * 0.044;
      const profFootY = -h * 0.032;
      const profLKnee = solveCameoIk(profHipX - h * 0.01, profHipY, profLFootX, profFootY, h * 0.242, h * 0.228, -1);
      const profRKnee = solveCameoIk(profHipX + h * 0.008, profHipY, profRFootX, profFootY, h * 0.242, h * 0.228, -1);

      const fLHipX = hipShift - h * 0.092;
      const fRHipX = hipShift + h * 0.092;
      const fLKneeX = fLHipX - h * 0.036 - kneeDip * 0.78;
      const fLKneeY = -h * 0.21 + kneeDip * 0.45 - stepL * 0.5;
      const fRKneeX = fRHipX + h * 0.036 + kneeDip * 0.78;
      const fRKneeY = -h * 0.21 + kneeDip * 0.45 - stepR * 0.5;
      const fLFootX = fLHipX - h * 0.048 - stepL * 0.22;
      const fLFootY = -h * 0.028 - stepL;
      const fRFootX = fRHipX + h * 0.048 + stepR * 0.22;
      const fRFootY = -h * 0.028 - stepR;

      const lHipX = (profHipX - h * 0.01) * cosT + fLHipX * sinT;
      const lHipY = profHipY * cosT + fHipY * sinT;
      const rHipX = (profHipX + h * 0.008) * cosT + fRHipX * sinT;
      const rHipY = profHipY * cosT + fHipY * sinT;

      const lKneeX = profLKnee.x * cosT + fLKneeX * sinT;
      const lKneeY = profLKnee.y * cosT + fLKneeY * sinT - pivotLiftL * 0.5;
      const rKneeX = profRKnee.x * cosT + fRKneeX * sinT;
      const rKneeY = profRKnee.y * cosT + fRKneeY * sinT - pivotLiftR * 0.5;

      const lFootX = profLFootX * cosT + fLFootX * sinT;
      const lFootY = profFootY * cosT + fLFootY * sinT - pivotLiftL;
      const rFootX = profRFootX * cosT + fRFootX * sinT;
      const rFootY = profFootY * cosT + fRFootY * sinT - pivotLiftR;

      const drawRotatingFoot = (fx, fy, sideSign, stepLift, pivotLift) => {
        const toeShift = cosT * h * 0.028 + sinT * (sideSign * h * 0.015);
        const footRx = h * (0.075 * cosT + 0.068 * sinT);
        const footRy = h * (0.027 * cosT + 0.030 * sinT);
        const footRot =
          cosT * (-pivotLift / h) * 3.0 +
          sinT * (sideSign * (0.08 + (stepLift / h) * 3.8));
        g.beginPath();
        g.ellipse(fx + toeShift, fy + h * 0.016, footRx, footRy, footRot, 0, Math.PI * 2);
        g.fill();
      };

      drawCameoLimb(g, lHipX, lHipY, lKneeX, lKneeY, h * 0.155, h * 0.125);
      drawCameoLimb(g, lKneeX, lKneeY, lFootX, lFootY, h * 0.125, h * 0.094);
      drawRotatingFoot(lFootX, lFootY, -1, stepL, pivotLiftL);

      drawCameoLimb(g, rHipX, rHipY, rKneeX, rKneeY, h * 0.155, h * 0.125);
      drawCameoLimb(g, rKneeX, rKneeY, rFootX, rFootY, h * 0.125, h * 0.094);
      drawRotatingFoot(rFootX, rFootY, 1, stepR, pivotLiftR);

      // --- TORSO (continuous morph from hunched profile barrel-chest to broad front silhouette) ---
      const tP = (px, py, fx, fy) => [px * cosT + fx * sinT, py * cosT + fy * sinT];
      const [t0x, t0y] = tP(profHipX - h * 0.112, profHipY + h * 0.035, hipShift - h * 0.158, fHipY + h * 0.025);
      const [t1x, t1y] = tP(profHipX - h * 0.168, -h * 0.54, sway - h * 0.238, -h * 0.56);
      const [t2x, t2y] = tP(profShX - h * 0.195, -h * 0.72, sway - h * 0.245, -h * 0.765);
      const [t3x, t3y] = tP(profShX - h * 0.105, -h * 0.825, sway - h * 0.118, -h * 0.85);
      const [t4x, t4y] = tP(profShX - h * 0.045, -h * 0.875, sway - h * 0.04, -h * 0.882);
      const [t5x, t5y] = tP(profShX + h * 0.048, -h * 0.865, sway + h * 0.04, -h * 0.882);
      const [t6x, t6y] = tP(profShX + h * 0.088, -h * 0.825, sway + h * 0.118, -h * 0.85);
      const [t7x, t7y] = tP(profShX + h * 0.155, -h * 0.75, sway + h * 0.245, -h * 0.765);
      const [t8x, t8y] = tP(profShX + h * 0.158, -h * 0.58, sway + h * 0.238, -h * 0.56);
      const [t9x, t9y] = tP(profHipX + h * 0.132, -h * 0.455, hipShift + h * 0.158, fHipY + h * 0.025);
      const [t10x, t10y] = tP(profHipX + h * 0.095, -h * 0.375, hipShift + h * 0.06, fHipY + h * 0.070);
      const [t11x, t11y] = tP(profHipX - h * 0.045, -h * 0.365, hipShift - h * 0.06, fHipY + h * 0.070);

      g.beginPath();
      g.moveTo(t0x, t0y);
      g.bezierCurveTo(t1x, t1y, t2x, t2y, t3x, t3y);
      g.bezierCurveTo(t4x, t4y, t5x, t5y, t6x, t6y);
      g.bezierCurveTo(t7x, t7y, t8x, t8y, t9x, t9y);
      g.bezierCurveTo(t10x, t10y, t11x, t11y, t0x, t0y);
      g.closePath();
      g.fill();

      // --- ARMS (3D-rotated from profile pose into elliptical front grooves, then broom pickup on turn-out) ---
      const fLShX = sway - h * 0.175;
      const fRShX = sway + h * 0.175;
      const lShX = (profShX + h * 0.015) * cosT + fLShX * sinT;
      const lShY = (profShY + h * 0.015) * cosT + fLShY * sinT;
      const rShX = (profShX - h * 0.015) * cosT + fRShX * sinT;
      const rShY = (profShY + h * 0.015) * cosT + fRShY * sinT;

      const armSinL = Math.sin(beat) * armRaise;
      const armCosL = Math.cos(beat) * armRaise;
      const wristSinL = Math.sin(beat - 0.42) * armRaise;
      const wristCosL = Math.cos(beat - 0.42) * armRaise;

      const armSinR = Math.sin(beat + Math.PI) * armRaise;
      const armCosR = Math.cos(beat + Math.PI) * armRaise;
      const wristSinR = Math.sin(beat + Math.PI - 0.42) * armRaise;
      const wristCosR = Math.cos(beat + Math.PI - 0.42) * armRaise;

      const fLElbX = fLShX - h * (0.098 + 0.034 * armRaise) + armCosL * h * 0.026;
      const fLElbY = fLShY + h * (0.185 - 0.045 * armRaise) - armSinL * h * 0.036;
      const fLHandX = fLElbX + h * (0.036 + 0.032 * armRaise) + wristSinL * h * 0.036 + wristCosL * h * 0.018;
      const fLHandY = fLShY + h * (0.36 - 0.35 * armRaise) - wristSinL * h * 0.052 - Math.abs(wristCosL) * h * 0.012;

      const fRElbX = fRShX + h * (0.098 + 0.034 * armRaise) - armCosR * h * 0.026;
      const fRElbY = fRShY + h * (0.185 - 0.045 * armRaise) - armSinR * h * 0.036;
      const fRHandX = fRElbX - h * (0.036 + 0.032 * armRaise) - wristSinR * h * 0.036 - wristCosR * h * 0.018;
      const fRHandY = fRShY + h * (0.36 - 0.35 * armRaise) - wristSinR * h * 0.052 - Math.abs(wristCosR) * h * 0.012;

      const broomGrabBlend = hasBroom && isTurningOut ? Math.max(0, Math.min(1, (turnOutP - 0.55) / 0.45)) : 0;
      const broomGrabEase = 0.5 - 0.5 * Math.cos(broomGrabBlend * Math.PI);
      const profBroomTopX = profShX + h * 0.075;
      const profBroomTopY = -h * 0.52;
      const profBroomBotX = h * 0.27;
      const profBroomBotY = -h * 0.022;
      const profLHandX = lerp(profShX + h * 0.068, profBroomTopX + (profBroomBotX - profBroomTopX) * 0.24, broomGrabEase);
      const profLHandY = lerp(-h * 0.325, profBroomTopY + (profBroomBotY - profBroomTopY) * 0.24, broomGrabEase);
      const profRHandX = lerp(profShX + h * 0.052, profBroomTopX + (profBroomBotX - profBroomTopX) * 0.44, broomGrabEase);
      const profRHandY = lerp(-h * 0.325, profBroomTopY + (profBroomBotY - profBroomTopY) * 0.44, broomGrabEase);

      const profLElb = solveCameoIk(profShX + h * 0.015, profShY + h * 0.015, profLHandX, profLHandY, h * 0.255, h * 0.235, 1);
      const profRElb = solveCameoIk(profShX - h * 0.015, profShY + h * 0.015, profRHandX, profRHandY, h * 0.255, h * 0.235, 1);

      const lHandX = profLHandX * cosT + fLHandX * sinT;
      const lHandY = profLHandY * cosT + fLHandY * sinT;
      const lElbX = profLElb.x * cosT + fLElbX * sinT;
      const lElbY = profLElb.y * cosT + fLElbY * sinT;

      // During turn-out, right hand briefly arcs up to tuck the cigarette back into his mouth before grabbing broom
      const cigReturnLift =
        isTurningOut && turnOutP > 0.25 && turnOutP < 0.88
          ? Math.sin(((turnOutP - 0.25) / 0.63) * Math.PI)
          : 0;
      const turnCigInMouth = isTurningOut && turnOutP >= 0.62;
      const baseRHandX = profRHandX * cosT + fRHandX * sinT;
      const baseRHandY = profRHandY * cosT + fRHandY * sinT;
      const tuckTargetX = profShX + h * 0.165;
      const tuckTargetY = -h * 0.818;
      const rHandX = lerp(baseRHandX, tuckTargetX, cigReturnLift * 0.88);
      const rHandY = lerp(baseRHandY, tuckTargetY, cigReturnLift * 0.88);
      const baseRElbX = profRElb.x * cosT + fRElbX * sinT;
      const baseRElbY = profRElb.y * cosT + fRElbY * sinT;
      const tuckElb = solveCameoIk(rShX, rShY, rHandX, rHandY, h * 0.255, h * 0.235, 1);
      const rElbX = lerp(baseRElbX, tuckElb.x, cigReturnLift);
      const rElbY = lerp(baseRElbY, tuckElb.y, cigReturnLift);

      drawCameoLimb(g, lShX, lShY, lElbX, lElbY, h * 0.138, h * 0.116);
      drawCameoLimb(g, lElbX, lElbY, lHandX, lHandY, h * 0.116, h * 0.088);
      g.beginPath();
      g.ellipse(lHandX, lHandY - h * 0.006, h * 0.046, h * 0.038, -0.22 + wristCosL * 0.16, 0, Math.PI * 2);
      g.fill();

      drawCameoLimb(g, rShX, rShY, rElbX, rElbY, h * 0.138, h * 0.116);
      drawCameoLimb(g, rElbX, rElbY, rHandX, rHandY, h * 0.116, h * 0.088);
      g.beginPath();
      g.ellipse(rHandX, rHandY - h * 0.006, h * 0.046, h * 0.038, 0.22 - wristCosR * 0.16, 0, Math.PI * 2);
      g.fill();

      // --- HEAD (continuous 2.5D yaw rotation: profile -> 3/4 view -> front -> 3/4 view -> profile) ---
      const headCx = (profShX + h * 0.046) * cosT + headSwayX * sinT;
      const headCy = (-h * 0.862 + headBobY) * cosT + (-h * 0.875 + danceHeadBobY) * sinT;
      const curHeadRot = headRock * sinT + Math.sin(turnYaw * Math.PI) * (isTurningIn ? -0.04 : 0.04);

      const hP = (px, py, fx, fy) => [h * (px * cosT + fx * sinT), h * (py * cosT + fy * sinT)];
      const [h0x, h0y] = hP(-0.075, 0.055, -0.088, 0.055);
      const [h1x, h1y] = hP(-0.105, -0.010, -0.118, 0.008);
      const [h2x, h2y] = hP(-0.088, -0.105, -0.112, -0.072);
      const [h3x, h3y] = hP(-0.018, -0.125, -0.062, -0.112);
      const [h4x, h4y] = hP(0.038, -0.132, -0.035, -0.146);
      const [h5x, h5y] = hP(0.076, -0.095, 0.035, -0.146);
      const [h6x, h6y] = hP(0.096, -0.064, 0.062, -0.112);
      const [h7x, h7y] = hP(0.104, -0.048, 0.094, -0.084);
      const [h8x, h8y] = hP(0.078, -0.038, 0.105, -0.045);
      const [h9x, h9y] = hP(0.112, -0.022, 0.115, -0.020);
      const [h10x, h10y] = hP(0.106, -0.002, 0.114, 0.002);
      const [h11x, h11y] = hP(0.126, 0.008, 0.112, 0.020);
      const [h12x, h12y] = hP(0.122, 0.032, 0.104, 0.036);
      const [h13x, h13y] = hP(0.095, 0.038, 0.096, 0.046);
      const [h14x, h14y] = hP(0.112, 0.048, 0.092, 0.051);
      const [h15x, h15y] = hP(0.092, 0.068, 0.088, 0.055);
      const [h16x, h16y] = hP(0.055, 0.082, 0.035, 0.086);
      const [h17x, h17y] = hP(-0.025, 0.078, -0.035, 0.086);

      g.save();
      g.translate(headCx, headCy);
      g.rotate(curHeadRot);
      g.beginPath();
      g.moveTo(h0x, h0y);
      g.bezierCurveTo(h1x, h1y, h2x, h2y, h3x, h3y);
      g.bezierCurveTo(h4x, h4y, h5x, h5y, h6x, h6y);
      g.quadraticCurveTo(h7x, h7y, h8x, h8y);
      g.quadraticCurveTo(h9x, h9y, h10x, h10y);
      g.bezierCurveTo(h11x, h11y, h12x, h12y, h13x, h13y);
      g.quadraticCurveTo(h14x, h14y, h15x, h15y);
      g.bezierCurveTo(h16x, h16y, h17x, h17y, h0x, h0y);
      g.closePath();
      g.fill();

      // Rotating gorilla ears (left/near ear swings outward first; right/far ear emerges past 3/4 view)
      if (sinT > 0.12) {
        const earLVis = Math.min(1, (sinT - 0.12) / 0.55);
        g.beginPath();
        g.ellipse(-h * (0.068 + 0.038 * earLVis), -h * 0.026, h * 0.024 * earLVis, h * 0.030, -0.15, 0, Math.PI * 2);
        g.fill();
      }
      if (sinT > 0.38) {
        const earRVis = Math.min(1, (sinT - 0.38) / 0.52);
        g.beginPath();
        g.ellipse(h * (0.068 + 0.038 * earRVis), -h * 0.026, h * 0.024 * earRVis, h * 0.030, 0.15, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();

      // Clipped gorilla-suit details: profile rim shading blending smoothly into 3/4 & front chest + mask face
      g.save();
      g.globalCompositeOperation = "source-atop";

      // Profile-angle studio rim & fur highlights fading out smoothly as he rotates toward camera
      if (cosT > 0.02) {
        g.save();
        g.globalAlpha = cosT;
        g.strokeStyle = "rgba(128, 206, 255, 0.34)";
        g.shadowColor = "rgba(96, 188, 255, 0.48)";
        g.shadowBlur = Math.max(3, h * 0.032);
        g.lineWidth = Math.max(1.5, h * 0.015);
        g.lineCap = "round";
        g.beginPath();
        g.moveTo(profShX - h * 0.156, -h * 0.62);
        g.quadraticCurveTo(profShX - h * 0.148, -h * 0.805, profShX - h * 0.022, -h * 0.858);
        g.stroke();

        g.save();
        g.translate(headCx, headCy);
        g.rotate(curHeadRot);
        g.fillStyle = "rgba(182, 226, 255, 0.38)";
        g.beginPath();
        g.ellipse(h * 0.070, -h * 0.043, h * 0.007, h * 0.005, 0, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = "rgba(142, 214, 255, 0.42)";
        g.shadowColor = "rgba(108, 196, 255, 0.55)";
        g.shadowBlur = Math.max(2, h * 0.022);
        g.lineWidth = Math.max(1.2, h * 0.011);
        g.beginPath();
        g.moveTo(-h * 0.068, -h * 0.078);
        g.quadraticCurveTo(-h * 0.004, -h * 0.130, h * 0.082, -h * 0.070);
        g.stroke();
        g.restore();
        g.restore();
      }

      // Subtle shaggy fur-tuft sheen along outer shoulders, arms, and thighs
      if (sinT > 0.12) {
        g.save();
        g.globalAlpha = Math.min(1, sinT * 1.3);
        g.strokeStyle = "rgba(88, 128, 186, 0.22)";
        g.lineWidth = Math.max(1.2, h * 0.009);
        g.lineCap = "round";
        const danceFurStrokes = [
          [lShX - h * 0.025, lShY, lShX + h * 0.015, lShY + h * 0.05],
          [rShX + h * 0.025, rShY, rShX - h * 0.015, rShY + h * 0.05],
          [lElbX, lElbY - h * 0.02, lElbX + h * 0.025, lElbY + h * 0.02],
          [rElbX, rElbY - h * 0.02, rElbX - h * 0.025, rElbY + h * 0.02],
          [lKneeX - h * 0.02, lKneeY - h * 0.04, lKneeX + h * 0.015, lKneeY + h * 0.01],
          [rKneeX + h * 0.02, rKneeY - h * 0.04, rKneeX - h * 0.015, rKneeY + h * 0.01],
        ];
        for (const [fx1, fy1, fx2, fy2] of danceFurStrokes) {
          g.beginPath();
          g.moveTo(fx1, fy1);
          g.lineTo(fx2, fy2);
          g.stroke();
        }
        g.restore();
      }

      // Molded charcoal-grey rubber bare gorilla chest plate wrapping smoothly into view around torso
      if (sinT > 0.08) {
        const chestCenterX = sway * sinT + (profShX + h * 0.105) * cosT;
        const chestHipShift = hipShift * sinT + (profHipX + h * 0.085) * cosT;
        const chestScaleX = Math.max(0.22, sinT);
        const chestTopY = -h * 0.742;

        g.save();
        g.globalAlpha = Math.min(1, (sinT - 0.08) / 0.42);
        g.translate(chestCenterX, 0);
        g.scale(chestScaleX, 1);
        g.translate(-chestCenterX, 0);

        const chestGrad = g.createRadialGradient(
          chestCenterX,
          -h * 0.635,
          h * 0.018,
          chestCenterX,
          -h * 0.615,
          h * 0.185
        );
        chestGrad.addColorStop(0, "#3a475f");
        chestGrad.addColorStop(0.62, "#293346");
        chestGrad.addColorStop(1, "#192131");
        g.fillStyle = chestGrad;
        g.beginPath();
        g.moveTo(chestCenterX, chestTopY + h * 0.024);
        g.bezierCurveTo(
          chestCenterX - h * 0.048,
          chestTopY - h * 0.012,
          chestCenterX - h * 0.138,
          chestTopY + h * 0.004,
          chestCenterX - h * 0.146,
          -h * 0.648
        );
        g.bezierCurveTo(
          chestCenterX - h * 0.150,
          -h * 0.568,
          chestCenterX - h * 0.118,
          -h * 0.535,
          chestHipShift - h * 0.104,
          -h * 0.478
        );
        g.quadraticCurveTo(chestHipShift, -h * 0.442, chestHipShift + h * 0.104, -h * 0.478);
        g.bezierCurveTo(
          chestCenterX + h * 0.118,
          -h * 0.535,
          chestCenterX + h * 0.150,
          -h * 0.568,
          chestCenterX + h * 0.146,
          -h * 0.648
        );
        g.bezierCurveTo(
          chestCenterX + h * 0.138,
          chestTopY + h * 0.004,
          chestCenterX + h * 0.048,
          chestTopY - h * 0.012,
          chestCenterX,
          chestTopY + h * 0.024
        );
        g.closePath();
        g.fill();

        // Left & right bare gorilla pectoral lobes (gorilla breasts) with studio sheen
        for (const side of [-1, 1]) {
          const pecX = chestCenterX + side * h * 0.068;
          const pecY = -h * 0.648;
          const pecGlow = g.createRadialGradient(
            pecX - side * h * 0.010,
            pecY - h * 0.016,
            h * 0.006,
            pecX,
            pecY,
            h * 0.068
          );
          pecGlow.addColorStop(0, "rgba(122, 152, 198, 0.38)");
          pecGlow.addColorStop(0.65, "rgba(74, 96, 134, 0.16)");
          pecGlow.addColorStop(1, "rgba(30, 40, 58, 0)");
          g.fillStyle = pecGlow;
          g.beginPath();
          g.ellipse(pecX, pecY, h * 0.064, h * 0.056, 0, 0, Math.PI * 2);
          g.fill();
        }

        // Sternum cleft & rounded under-pec shadow creases defining the bare gorilla chest
        g.strokeStyle = "rgba(8, 12, 22, 0.78)";
        g.lineWidth = Math.max(1.5, h * 0.012);
        g.lineCap = "round";
        g.beginPath();
        g.moveTo(chestCenterX, -h * 0.718);
        g.lineTo(chestCenterX, -h * 0.592);
        g.stroke();
        g.beginPath();
        g.moveTo(chestCenterX - h * 0.132, -h * 0.625);
        g.quadraticCurveTo(chestCenterX - h * 0.072, -h * 0.578, chestCenterX - h * 0.008, -h * 0.596);
        g.moveTo(chestCenterX + h * 0.132, -h * 0.625);
        g.quadraticCurveTo(chestCenterX + h * 0.072, -h * 0.578, chestCenterX + h * 0.008, -h * 0.596);
        g.stroke();

        // Subtle belly contour line beneath the pecs
        g.strokeStyle = "rgba(10, 15, 26, 0.52)";
        g.lineWidth = Math.max(1.1, h * 0.008);
        g.beginPath();
        g.moveTo(chestHipShift - h * 0.072, -h * 0.522);
        g.quadraticCurveTo(chestHipShift, -h * 0.502, chestHipShift + h * 0.072, -h * 0.522);
        g.stroke();
        g.restore();
      }

      // Molded rubber hand & foot accents fading smoothly with turn angle
      if (sinT > 0.15) {
        g.save();
        g.globalAlpha = Math.min(1, (sinT - 0.15) / 0.5);
        g.fillStyle = "rgba(56, 70, 96, 0.68)";
        for (const [ax, ay, arx, ary, arot] of [
          [lHandX, lHandY - h * 0.006, h * 0.032, h * 0.025, -0.22],
          [rHandX, rHandY - h * 0.006, h * 0.032, h * 0.025, 0.22],
          [lFootX - h * 0.012 * sinT, lFootY + h * 0.014, h * 0.044, h * 0.018, -0.08 * sinT],
          [rFootX + h * 0.012 * sinT, rFootY + h * 0.014, h * 0.044, h * 0.018, 0.08 * sinT],
        ]) {
          g.beginPath();
          g.ellipse(ax, ay, arx, ary, arot, 0, Math.PI * 2);
          g.fill();
        }
        g.restore();
      }

      // 3D-projected molded gorilla mask face rotating smoothly across the turning head
      if (sinT > 0.08) {
        const faceAlpha = Math.min(1, (sinT - 0.08) / 0.36);
        const faceShiftX = cosT * h * 0.068;
        const faceScaleX = 0.32 + 0.68 * sinT;

        g.save();
        g.globalAlpha = faceAlpha;
        g.translate(headCx, headCy);
        g.rotate(curHeadRot);

        // Subtle ear inner hollows matching rotating ears
        g.fillStyle = "#2b364a";
        if (sinT > 0.18) {
          const earLVis = Math.min(1, (sinT - 0.12) / 0.55);
          g.beginPath();
          g.ellipse(-h * (0.066 + 0.038 * earLVis), -h * 0.025, h * 0.013 * earLVis, h * 0.018, -0.15, 0, Math.PI * 2);
          g.fill();
        }
        if (sinT > 0.45) {
          const earRVis = Math.min(1, (sinT - 0.38) / 0.52);
          g.beginPath();
          g.ellipse(h * (0.066 + 0.038 * earRVis), -h * 0.025, h * 0.013 * earRVis, h * 0.018, 0.15, 0, Math.PI * 2);
          g.fill();
        }

        // Cylindrical projection of face mask, brow, recessed eyes, nostrils & muzzle
        g.save();
        g.translate(faceShiftX, 0);
        g.scale(faceScaleX, 1);

        // Inset rubber gorilla face mask (brow, cheeks, wide protruding muzzle/chin)
        const maskGrad = g.createRadialGradient(0, -h * 0.005, h * 0.01, 0, -h * 0.01, h * 0.095);
        maskGrad.addColorStop(0, "#414f69");
        maskGrad.addColorStop(0.65, "#2b364a");
        maskGrad.addColorStop(1, "#1a2232");
        g.fillStyle = maskGrad;
        g.beginPath();
        g.moveTo(-h * 0.064, -h * 0.056);
        g.quadraticCurveTo(-h * 0.032, -h * 0.076, 0, -h * 0.058);
        g.quadraticCurveTo(h * 0.032, -h * 0.076, h * 0.064, -h * 0.056);
        g.bezierCurveTo(h * 0.082, -h * 0.038, h * 0.086, h * 0.014, h * 0.068, h * 0.046);
        g.quadraticCurveTo(0, h * 0.078, -h * 0.068, h * 0.046);
        g.bezierCurveTo(-h * 0.086, h * 0.014, -h * 0.082, -h * 0.038, -h * 0.064, -h * 0.056);
        g.closePath();
        g.fill();

        // Heavy overhanging double-arch gorilla brow ridge + highlight
        g.strokeStyle = "rgba(136, 174, 224, 0.45)";
        g.lineWidth = Math.max(1.4, h * 0.012);
        g.lineCap = "round";
        g.beginPath();
        g.moveTo(-h * 0.058, -h * 0.056);
        g.quadraticCurveTo(-h * 0.030, -h * 0.070, 0, -h * 0.052);
        g.quadraticCurveTo(h * 0.030, -h * 0.070, h * 0.058, -h * 0.056);
        g.stroke();

        // Deep shadowed eye sockets under the brow ridge (far eye emerges smoothly past 3/4 turn)
        for (const side of [-1, 1]) {
          if (side === 1 && sinT < 0.20) continue;
          const ex = side * h * 0.030;
          const ey = -h * 0.036;
          g.fillStyle = "#080c15";
          g.beginPath();
          g.ellipse(ex, ey, h * 0.020, h * 0.014, side * -0.08, 0, Math.PI * 2);
          g.fill();

          // Human-in-suit eye recessed behind the mask hole
          g.fillStyle = "#4b3b34";
          g.beginPath();
          g.ellipse(ex, ey + h * 0.001, h * 0.0085, h * 0.007, 0, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = "#05070c";
          g.beginPath();
          g.arc(ex, ey + h * 0.001, h * 0.0042, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = "rgba(235, 242, 255, 0.62)";
          g.beginPath();
          g.arc(ex + h * 0.0025, ey - h * 0.001, Math.max(0.8, h * 0.0024), 0, Math.PI * 2);
          g.fill();
        }

        // Broad flat gorilla nose bridge & flared nostril wings
        g.fillStyle = "#3c4a64";
        g.beginPath();
        g.ellipse(0, -h * 0.004, h * 0.030, h * 0.017, 0, 0, Math.PI * 2);
        g.fill();

        // Two unmistakable dark oval gorilla nostrils
        g.fillStyle = "#0a0f1a";
        for (const side of [-1, 1]) {
          g.beginPath();
          g.ellipse(side * h * 0.012, -h * 0.001, h * 0.0075, h * 0.0052, side * 0.25, 0, Math.PI * 2);
          g.fill();
        }

        // Protruding gorilla muzzle/lip contour & friendly grin
        g.strokeStyle = "rgba(10, 15, 26, 0.85)";
        g.lineWidth = Math.max(1.4, h * 0.011);
        g.beginPath();
        g.moveTo(-h * 0.042, h * 0.032);
        g.quadraticCurveTo(0, h * 0.048, h * 0.042, h * 0.032);
        g.stroke();
        g.strokeStyle = "rgba(116, 150, 198, 0.24)";
        g.lineWidth = Math.max(1.0, h * 0.007);
        g.beginPath();
        g.moveTo(-h * 0.022, h * 0.056);
        g.quadraticCurveTo(0, h * 0.064, h * 0.022, h * 0.056);
        g.stroke();
        g.restore();

        // Overhead sagittal crest fur rim highlight
        g.strokeStyle = "rgba(130, 196, 248, 0.36)";
        g.lineWidth = Math.max(1.2, h * 0.011);
        g.beginPath();
        g.moveTo(-h * 0.068, -h * 0.092);
        g.quadraticCurveTo(0, -h * 0.142, h * 0.068, -h * 0.092);
        g.stroke();

        g.restore();
      }
      g.restore();

      // Lit cigarette: held in right hand during turn-in & dance, tucked back into mouth during turn-out
      const cosHead = Math.cos(curHeadRot);
      const sinHead = Math.sin(curHeadRot);
      const localMuzzleX = h * 0.102 * cosT;
      const localMuzzleY = h * 0.032;
      const turnMouthX = headCx + localMuzzleX * cosHead - localMuzzleY * sinHead;
      const turnMouthY = headCy + localMuzzleX * sinHead + localMuzzleY * cosHead;

      const dCigAngle = turnCigInMouth
        ? curHeadRot - 0.18
        : -0.22 * cosT + (-0.34 + Math.sin(beat - 0.55) * 0.18 * grooveEnv) * sinT;
      const dCigLen = h * 0.072;
      const dCStartX = turnCigInMouth ? turnMouthX : rHandX + h * (0.016 * cosT + 0.014 * sinT);
      const dCStartY = turnCigInMouth ? turnMouthY : rHandY - h * (0.004 * cosT + 0.010 * sinT);
      const dCTipX = dCStartX + Math.cos(dCigAngle) * dCigLen;
      const dCTipY = dCStartY + Math.sin(dCigAngle) * dCigLen;

      g.strokeStyle = "#f8fafc";
      g.lineWidth = Math.max(2.2, h * 0.015);
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(dCStartX, dCStartY);
      g.lineTo(dCTipX, dCTipY);
      g.stroke();

      const dFilterX = dCStartX + Math.cos(dCigAngle) * (dCigLen * 0.25);
      const dFilterY = dCStartY + Math.sin(dCigAngle) * (dCigLen * 0.25);
      g.strokeStyle = "#d97706";
      g.lineWidth = Math.max(2.4, h * 0.016);
      g.beginPath();
      g.moveTo(dCStartX, dCStartY);
      g.lineTo(dFilterX, dFilterY);
      g.stroke();

      const dEmberGlow = 0.48;
      const dEmberR = Math.max(2.4, h * (0.016 + 0.016 * dEmberGlow));
      const dEmberGrad = g.createRadialGradient(dCTipX, dCTipY, 0, dCTipX, dCTipY, dEmberR * 3.8);
      dEmberGrad.addColorStop(0, "rgba(255, 250, 210, 0.96)");
      dEmberGrad.addColorStop(0.26, "rgba(255, 115, 25, 0.56)");
      dEmberGrad.addColorStop(0.58, "rgba(255, 55, 10, 0.20)");
      dEmberGrad.addColorStop(1, "rgba(255, 45, 0, 0)");
      g.fillStyle = dEmberGrad;
      g.beginPath();
      g.arc(dCTipX, dCTipY, dEmberR * 3.8, 0, Math.PI * 2);
      g.fill();

      for (let i = 0; i < 2; i++) {
        const ph = (t * 0.85 + i * 0.5) % 1;
        const sx = dCTipX + Math.sin(ph * 4.5 + i) * h * 0.008;
        const sy = dCTipY - ph * h * 0.085;
        const sr = h * (0.012 + ph * 0.026);
        const sa = (1 - ph) * 0.22;
        const wg = g.createRadialGradient(sx, sy, 0, sx, sy, sr);
        wg.addColorStop(0, `rgba(205, 224, 245, ${sa.toFixed(3)})`);
        wg.addColorStop(1, "rgba(180, 205, 235, 0)");
        g.fillStyle = wg;
        g.beginPath();
        g.arc(sx, sy, sr, 0, Math.PI * 2);
        g.fill();
      }

      g.restore();

      if (hasBroom) {
        const restBotX = toX(uPause) + dir * h * 0.27;
        const restBotY = feetY - h * 0.022;
        drawPushBroom(ctx, restBotX - dir * h * 0.148, feetY - h * 0.52, restBotX, restBotY, dir * 0.08);
      }

      ctx.save();
      ctx.translate(cx, feetY - bob);
      ctx.scale(dir, 1);
      ctx.shadowColor = "rgba(96, 198, 255, 0.34)";
      ctx.shadowBlur = Math.max(3, h * 0.022);
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = -1;
      ctx.drawImage(buf, -padX, -padTop, padX * 2, padTop + padBot);
      ctx.restore();
      drawExhaleSmoke();
      return;
    }

    const hipX = -h * 0.025;
    const hipY = -h * 0.43;
    const shX = h * 0.042 + torsoLean * h * 0.22;
    const shY = -h * 0.755 + (isWalking ? Math.sin(stridePhase * 2 - 0.25) * h * 0.009 * walkBlend : 0);
    const headBaseX = shX + h * 0.046;
    const headBaseY = -h * 0.862 + headBobY;

    const computeProfileLeg = (phase, restOffsetX, hipOffsetX) => {
      const s = Math.sin(phase);
      const c = Math.cos(phase);
      const swingLift = Math.pow(Math.max(0, c), 1.35) * walkBlend;
      const strideX = isWalking
        ? s * h * 0.175 * walkBlend + restOffsetX * (1 - walkBlend)
        : restOffsetX;
      const ankleX = hipX + strideX + h * 0.008;
      const ankleY = -h * 0.032 - swingLift * h * 0.064;
      const knee = solveCameoIk(hipX + hipOffsetX, hipY, ankleX, ankleY, h * 0.242, h * 0.228, -1);
      const footPitch = isWalking
        ? (-0.22 * Math.max(0, s) * (1 - Math.max(0, c) * 0.55) +
            0.34 * Math.max(0, -s) +
            0.10 * Math.max(0, c)) *
          walkBlend
        : 0;
      return { kneeX: knee.x, kneeY: knee.y, ankleX, ankleY, footPitch };
    };

    // --- 1. FAR LEG (baggy fur-suit trouser + articulated IK knee + pitched rubber foot) ---
    const farLeg = computeProfileLeg(stridePhase + Math.PI, -h * 0.030, -h * 0.01);
    const farKneeX = farLeg.kneeX;
    const farKneeY = farLeg.kneeY;
    const farAnkleX = farLeg.ankleX;
    const farAnkleY = farLeg.ankleY;

    drawCameoLimb(g, hipX - h * 0.01, hipY, farKneeX, farKneeY, h * 0.155, h * 0.125);
    drawCameoLimb(g, farKneeX, farKneeY, farAnkleX, farAnkleY, h * 0.125, h * 0.095);
    g.save();
    g.translate(farAnkleX, farAnkleY);
    g.rotate(farLeg.footPitch);
    g.beginPath();
    g.moveTo(-h * 0.048, h * 0.015);
    g.quadraticCurveTo(h * 0.025, -h * 0.026, h * 0.098, h * 0.008);
    g.quadraticCurveTo(h * 0.108, h * 0.028, h * 0.085, h * 0.032);
    g.lineTo(-h * 0.045, h * 0.032);
    g.closePath();
    g.fill();
    g.restore();

    const broomHandleTopX = shX + h * 0.075 + sweepStroke * h * 0.028;
    const broomHandleTopY = -h * 0.52 + sweepStroke * h * 0.012;
    const broomHeadBotX = h * 0.27 + sweepStroke * h * 0.062;
    const broomHeadBotY = -h * 0.022;

    // --- 2. FAR ARM (2-bone IK gripping upper broom handle when sweeping, or smooth walk swing) ---
    const farSwing = isWalking ? -Math.sin(stridePhase - 0.25) * walkBlend : 0;
    const farHandX =
      hasBroom && isWalking
        ? broomHandleTopX + (broomHeadBotX - broomHandleTopX) * 0.24
        : shX + farSwing * h * 0.145 + h * 0.068;
    const farHandY =
      hasBroom && isWalking
        ? broomHandleTopY + (broomHeadBotY - broomHandleTopY) * 0.24
        : -h * 0.325 - Math.abs(farSwing) * h * 0.022;
    const farElb = solveCameoIk(shX + h * 0.015, shY + h * 0.015, farHandX, farHandY, h * 0.255, h * 0.235, 1);
    const farElbX = farElb.x;
    const farElbY = farElb.y;
    drawCameoLimb(g, shX + h * 0.015, shY + h * 0.015, farElbX, farElbY, h * 0.128, h * 0.112);
    drawCameoLimb(g, farElbX, farElbY, farHandX, farHandY, h * 0.112, h * 0.086);
    g.beginPath();
    g.ellipse(farHandX + h * 0.006, farHandY + h * 0.014, h * 0.042, h * 0.034, 0.25, 0, Math.PI * 2);
    g.fill();

    // --- 3. BULKY GORILLA-SUIT TORSO (barrel chest, hunched back, slight costume belly) ---
    g.beginPath();
    g.moveTo(hipX - h * 0.112, hipY + h * 0.035);
    g.bezierCurveTo(
      hipX - h * 0.168,
      -h * 0.54,
      shX - h * 0.195,
      -h * 0.72,
      shX - h * 0.105,
      -h * 0.825
    );
    g.bezierCurveTo(
      shX - h * 0.045,
      -h * 0.875,
      shX + h * 0.048,
      -h * 0.865,
      shX + h * 0.088,
      -h * 0.825
    );
    g.bezierCurveTo(
      shX + h * 0.155,
      -h * 0.75,
      shX + h * 0.158,
      -h * 0.58,
      hipX + h * 0.132,
      -h * 0.455
    );
    g.bezierCurveTo(
      hipX + h * 0.095,
      -h * 0.375,
      hipX - h * 0.045,
      -h * 0.365,
      hipX - h * 0.112,
      hipY + h * 0.035
    );
    g.closePath();
    g.fill();

    // --- 4. SCULPTED GORILLA MASK HEAD (continuous Bezier profile with independent head bob) ---
    g.save();
    g.translate(headBaseX, headBaseY);
    g.rotate(headTilt);

    g.fillStyle = suitColor;
    g.beginPath();
    g.moveTo(-h * 0.075, h * 0.055);
    g.bezierCurveTo(-h * 0.105, -h * 0.01, -h * 0.088, -h * 0.105, -h * 0.018, -h * 0.125);
    g.bezierCurveTo(h * 0.038, -h * 0.132, h * 0.076, -h * 0.095, h * 0.096, -h * 0.064);
    g.quadraticCurveTo(h * 0.104, -h * 0.048, h * 0.078, -h * 0.038);
    g.quadraticCurveTo(h * 0.112, -h * 0.022, h * 0.106, -h * 0.002);
    g.bezierCurveTo(h * 0.126, h * 0.008, h * 0.122, h * 0.032, h * 0.102, h * 0.036);
    g.lineTo(h * 0.088, h * 0.039);
    g.quadraticCurveTo(h * 0.112, h * 0.048, h * 0.092, h * 0.068);
    g.bezierCurveTo(h * 0.055, h * 0.082, -h * 0.025, h * 0.078, -h * 0.075, h * 0.055);
    g.closePath();
    g.fill();

    g.restore();

    // --- 5. NEAR LEG (baggy fur trouser + articulated IK knee + pitched rubber foot) ---
    const nearLeg = computeProfileLeg(stridePhase, h * 0.036, h * 0.008);
    const nearKneeX = nearLeg.kneeX;
    const nearKneeY = nearLeg.kneeY;
    const nearAnkleX = nearLeg.ankleX;
    const nearAnkleY = nearLeg.ankleY;

    g.fillStyle = suitColor;
    drawCameoLimb(g, hipX + h * 0.008, hipY, nearKneeX, nearKneeY, h * 0.162, h * 0.132);
    drawCameoLimb(g, nearKneeX, nearKneeY, nearAnkleX, nearAnkleY, h * 0.132, h * 0.098);
    g.save();
    g.translate(nearAnkleX, nearAnkleY);
    g.rotate(nearLeg.footPitch);
    g.beginPath();
    g.moveTo(-h * 0.052, h * 0.015);
    g.quadraticCurveTo(h * 0.028, -h * 0.028, h * 0.104, h * 0.008);
    g.quadraticCurveTo(h * 0.115, h * 0.029, h * 0.088, h * 0.033);
    g.lineTo(-h * 0.048, h * 0.033);
    g.closePath();
    g.fill();
    g.restore();

    // --- 6. NEAR ARM (2-bone IK gripping broom handle, swinging naturally, or arcing cigarette to mouth) ---
    const nearSwing = isWalking ? Math.sin(stridePhase - 0.25) * walkBlend : 0;
    const relaxHandX =
      hasBroom && isWalking
        ? broomHandleTopX + (broomHeadBotX - broomHandleTopX) * 0.44
        : shX + nearSwing * h * 0.145 + h * 0.052 + flickAmt * h * 0.018;
    const relaxHandY =
      hasBroom && isWalking
        ? broomHandleTopY + (broomHeadBotY - broomHandleTopY) * 0.44
        : -h * 0.325 - Math.abs(nearSwing) * h * 0.022 - flickAmt * h * 0.014;

    const puffHandX = headBaseX + h * 0.142;
    const puffHandY = headBaseY + h * 0.040;
    const puffArcX = Math.sin(puffFactor * Math.PI) * h * 0.026;

    const nearHandX = relaxHandX + (puffHandX - relaxHandX) * puffFactor + puffArcX;
    const nearHandY = relaxHandY + (puffHandY - relaxHandY) * puffFactor;
    const nearElb = solveCameoIk(shX - h * 0.015, shY + h * 0.015, nearHandX, nearHandY, h * 0.255, h * 0.235, 1);
    const nearElbX = nearElb.x;
    const nearElbY = nearElb.y;

    g.fillStyle = suitColor;
    drawCameoLimb(g, shX - h * 0.015, shY + h * 0.015, nearElbX, nearElbY, h * 0.138, h * 0.118);
    drawCameoLimb(g, nearElbX, nearElbY, nearHandX, nearHandY, h * 0.118, h * 0.092);
    g.beginPath();
    g.ellipse(nearHandX + h * 0.010, nearHandY + h * 0.008, h * 0.044, h * 0.034, 0.22, 0, Math.PI * 2);
    g.fill();

    // --- 6B. SEAMLESS INTERNAL DEPTH & STUDIO LIGHTING (clipped strictly inside silhouette) ---
    g.save();
    g.globalCompositeOperation = "source-atop";

    // Soft barrel-chest / pectoral highlight
    const chestGrad = g.createRadialGradient(
      shX + h * 0.082,
      -h * 0.675,
      h * 0.008,
      shX + h * 0.072,
      -h * 0.665,
      h * 0.13
    );
    chestGrad.addColorStop(0, "rgba(74, 114, 172, 0.32)");
    chestGrad.addColorStop(0.55, "rgba(42, 68, 112, 0.14)");
    chestGrad.addColorStop(1, "rgba(20, 32, 58, 0)");
    g.fillStyle = chestGrad;
    g.beginPath();
    g.arc(shX + h * 0.072, -h * 0.665, h * 0.13, 0, Math.PI * 2);
    g.fill();

    // Soft cool stage rim light hugging the hunched upper back & trapezius
    g.save();
    g.strokeStyle = "rgba(128, 206, 255, 0.34)";
    g.shadowColor = "rgba(96, 188, 255, 0.48)";
    g.shadowBlur = Math.max(3, h * 0.032);
    g.lineWidth = Math.max(1.5, h * 0.015);
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(shX - h * 0.156, -h * 0.62);
    g.quadraticCurveTo(shX - h * 0.148, -h * 0.805, shX - h * 0.022, -h * 0.858);
    g.stroke();
    g.restore();

    // Subtle directional shaggy fur-sheen streaks along upper back & shoulder
    g.strokeStyle = "rgba(96, 148, 208, 0.16)";
    g.lineWidth = Math.max(1.0, h * 0.008);
    g.lineCap = "round";
    const furSheens = [
      [shX - h * 0.125, -h * 0.72, shX - h * 0.085, -h * 0.675],
      [shX - h * 0.105, -h * 0.77, shX - h * 0.055, -h * 0.735],
      [shX - h * 0.125, -h * 0.635, shX - h * 0.085, -h * 0.59],
      [shX + h * 0.035, -h * 0.72, shX + h * 0.072, -h * 0.685],
    ];
    for (const [x1, y1, x2, y2] of furSheens) {
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.stroke();
    }

    // Deltoid / upper shoulder muscle rounding
    const shGrad = g.createRadialGradient(
      shX - h * 0.022,
      shY + h * 0.015,
      h * 0.006,
      shX - h * 0.016,
      shY + h * 0.028,
      h * 0.092
    );
    shGrad.addColorStop(0, "rgba(86, 132, 192, 0.28)");
    shGrad.addColorStop(0.6, "rgba(48, 76, 122, 0.12)");
    shGrad.addColorStop(1, "rgba(20, 32, 58, 0)");
    g.fillStyle = shGrad;
    g.beginPath();
    g.arc(shX - h * 0.016, shY + h * 0.028, h * 0.092, 0, Math.PI * 2);
    g.fill();

    // Soft forearm ridge sheen tracking the near arm
    const foreMidX = (nearElbX + nearHandX) * 0.5 + h * 0.006;
    const foreMidY = (nearElbY + nearHandY) * 0.5 - h * 0.006;
    const foreGrad = g.createRadialGradient(foreMidX, foreMidY, h * 0.005, foreMidX, foreMidY, h * 0.082);
    foreGrad.addColorStop(0, "rgba(78, 122, 180, 0.22)");
    foreGrad.addColorStop(1, "rgba(20, 32, 58, 0)");
    g.fillStyle = foreGrad;
    g.beginPath();
    g.arc(foreMidX, foreMidY, h * 0.082, 0, Math.PI * 2);
    g.fill();

    // Soft near-thigh volume highlight tracking his stride
    const thighMidX = (hipX + nearKneeX) * 0.5 + h * 0.018;
    const thighMidY = (hipY + nearKneeY) * 0.5;
    const thighGrad = g.createRadialGradient(thighMidX, thighMidY, h * 0.006, thighMidX, thighMidY, h * 0.105);
    thighGrad.addColorStop(0, "rgba(72, 112, 168, 0.24)");
    thighGrad.addColorStop(0.6, "rgba(38, 62, 102, 0.10)");
    thighGrad.addColorStop(1, "rgba(20, 32, 58, 0)");
    g.fillStyle = thighGrad;
    g.beginPath();
    g.arc(thighMidX, thighMidY, h * 0.105, 0, Math.PI * 2);
    g.fill();

    // Sculpted gorilla mask head highlights (cranium, brow ridge, cheekbone, eye glint, skull rim)
    g.save();
    g.translate(headBaseX, headBaseY);
    g.rotate(headTilt);

    // Cranium / sagittal crest highlight
    const crownGrad = g.createRadialGradient(h * 0.004, -h * 0.094, h * 0.004, h * 0.004, -h * 0.084, h * 0.072);
    crownGrad.addColorStop(0, "rgba(116, 184, 245, 0.30)");
    crownGrad.addColorStop(0.55, "rgba(62, 100, 154, 0.14)");
    crownGrad.addColorStop(1, "rgba(20, 32, 58, 0)");
    g.fillStyle = crownGrad;
    g.beginPath();
    g.arc(h * 0.004, -h * 0.084, h * 0.072, 0, Math.PI * 2);
    g.fill();

    // Heavy molded brow ridge reflection
    const browGrad = g.createRadialGradient(h * 0.062, -h * 0.064, h * 0.002, h * 0.058, -h * 0.062, h * 0.044);
    browGrad.addColorStop(0, "rgba(132, 198, 252, 0.34)");
    browGrad.addColorStop(0.6, "rgba(68, 110, 166, 0.14)");
    browGrad.addColorStop(1, "rgba(20, 32, 58, 0)");
    g.fillStyle = browGrad;
    g.beginPath();
    g.arc(h * 0.058, -h * 0.062, h * 0.044, 0, Math.PI * 2);
    g.fill();

    // Subtle rubber-mask cheekbone & muzzle contour sheen
    const muzzleGrad = g.createRadialGradient(h * 0.082, h * 0.016, h * 0.002, h * 0.082, h * 0.016, h * 0.038);
    muzzleGrad.addColorStop(0, "rgba(92, 138, 196, 0.28)");
    muzzleGrad.addColorStop(1, "rgba(20, 32, 58, 0)");
    g.fillStyle = muzzleGrad;
    g.beginPath();
    g.arc(h * 0.082, h * 0.016, h * 0.038, 0, Math.PI * 2);
    g.fill();

    // Subtle glint in recessed eye socket
    g.fillStyle = "rgba(182, 226, 255, 0.38)";
    g.beginPath();
    g.ellipse(h * 0.070, -h * 0.043, h * 0.007, h * 0.005, 0, 0, Math.PI * 2);
    g.fill();

    // Feathered overhead rim highlight along top of gorilla skull & brow
    g.save();
    g.strokeStyle = "rgba(142, 214, 255, 0.42)";
    g.shadowColor = "rgba(108, 196, 255, 0.55)";
    g.shadowBlur = Math.max(2, h * 0.022);
    g.lineWidth = Math.max(1.2, h * 0.011);
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(-h * 0.068, -h * 0.078);
    g.quadraticCurveTo(-h * 0.004, -h * 0.130, h * 0.082, -h * 0.070);
    g.stroke();
    g.restore();

    // Warm orange firelight cast strictly onto his muzzle, brow & cigar hand during a drag
    if (puffFactor > 0.35) {
      const glowA = Math.min(0.68, (puffFactor - 0.35) * 0.78 * emberGlow);
      const faceGlow = g.createRadialGradient(h * 0.125, h * 0.025, 0, h * 0.095, h * 0.01, h * 0.125);
      faceGlow.addColorStop(0, `rgba(255, 142, 52, ${glowA.toFixed(3)})`);
      faceGlow.addColorStop(0.55, `rgba(255, 92, 24, ${(glowA * 0.45).toFixed(3)})`);
      faceGlow.addColorStop(1, "rgba(255, 70, 10, 0)");
      g.fillStyle = faceGlow;
      g.beginPath();
      g.arc(h * 0.095, h * 0.01, h * 0.125, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();

    g.restore();

    // --- 7. BROOM (pushed while walking; resting beside him during center puff beat) ---
    if (hasBroom && isWalking) {
      drawPushBroom(g, broomHandleTopX, broomHandleTopY, broomHeadBotX, broomHeadBotY, 0.08 + sweepStroke * 0.05);
    }

    // --- 8. GLOWING CIGARETTE (in mouth while walking; moved to hand to blow smoke at center) ---
    const cosH = Math.cos(headTilt);
    const sinH = Math.sin(headTilt);
    const localMouthX = h * 0.102;
    const localMouthY = h * 0.032;
    const mouthX = headBaseX + localMouthX * cosH - localMouthY * sinH;
    const mouthY = headBaseY + localMouthX * sinH + localMouthY * cosH;

    const cigAngle = cigaretteInMouth
      ? headTilt - 0.18
      : -0.22 - flickAmt * 0.25;
    const cigLen = h * 0.072;
    const cStartX = cigaretteInMouth ? mouthX : nearHandX + h * 0.016;
    const cStartY = cigaretteInMouth ? mouthY : nearHandY - h * 0.004;
    const cTipX = cStartX + Math.cos(cigAngle) * cigLen;
    const cTipY = cStartY + Math.sin(cigAngle) * cigLen;

    g.strokeStyle = "#f8fafc";
    g.lineWidth = Math.max(2.2, h * 0.015);
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(cStartX, cStartY);
    g.lineTo(cTipX, cTipY);
    g.stroke();

    const filterX = cStartX + Math.cos(cigAngle) * (cigLen * 0.25);
    const filterY = cStartY + Math.sin(cigAngle) * (cigLen * 0.25);
    g.strokeStyle = "#d97706";
    g.lineWidth = Math.max(2.4, h * 0.016);
    g.beginPath();
    g.moveTo(cStartX, cStartY);
    g.lineTo(filterX, filterY);
    g.stroke();

    const emberR = Math.max(2.4, h * (0.016 + 0.016 * emberGlow));
    const emberGrad = g.createRadialGradient(cTipX, cTipY, 0, cTipX, cTipY, emberR * 3.8);
    emberGrad.addColorStop(0, `rgba(255, 250, 210, ${(0.92 + 0.08 * emberGlow).toFixed(3)})`);
    emberGrad.addColorStop(0.26, `rgba(255, 115, 25, ${(0.85 * emberGlow + 0.15).toFixed(3)})`);
    emberGrad.addColorStop(0.58, `rgba(255, 55, 10, ${(0.42 * emberGlow).toFixed(3)})`);
    emberGrad.addColorStop(1, "rgba(255, 45, 0, 0)");
    g.fillStyle = emberGrad;
    g.beginPath();
    g.arc(cTipX, cTipY, emberR * 3.8, 0, Math.PI * 2);
    g.fill();

    // Falling glowing ash spark during the flick beat
    const flickStartT = walk1Dur + pauseDur * 0.78;
    if (t > flickStartT && t < flickStartT + 0.85) {
      const fa = (t - flickStartT) / 0.85;
      const fx = cTipX + fa * h * 0.025;
      const fy = cTipY + fa * fa * h * 0.30;
      g.fillStyle = `rgba(255, 145, 55, ${((1 - fa) * 0.85).toFixed(3)})`;
      g.beginPath();
      g.arc(fx, fy, Math.max(1.2, h * 0.008 * (1 - fa * 0.5)), 0, Math.PI * 2);
      g.fill();
    }

    // Soft feathered wisp rising straight from the lit cigar tip
    for (let i = 0; i < 2; i++) {
      const ph = (t * 0.85 + i * 0.5) % 1;
      const sx = cTipX + Math.sin(ph * 4.5 + i) * h * 0.008;
      const sy = cTipY - ph * h * 0.085;
      const sr = h * (0.012 + ph * 0.026);
      const sa = (1 - ph) * 0.22;
      const wg = g.createRadialGradient(sx, sy, 0, sx, sy, sr);
      wg.addColorStop(0, `rgba(205, 224, 245, ${sa.toFixed(3)})`);
      wg.addColorStop(1, "rgba(180, 205, 235, 0)");
      g.fillStyle = wg;
      g.beginPath();
      g.arc(sx, sy, sr, 0, Math.PI * 2);
      g.fill();
    }

    g.restore();

    if (hasBroom && !isWalking) {
      const restBotX = toX(uPause) + dir * h * 0.27;
      const restBotY = feetY - h * 0.022;
      drawPushBroom(ctx, restBotX - dir * h * 0.148, feetY - h * 0.52, restBotX, restBotY, dir * 0.08);
    }

    // Composite the unified solid gorilla silhouette with a subtle cool stage-backlight halo
    ctx.save();
    ctx.translate(cx, feetY - bob);
    ctx.scale(dir, 1);
    ctx.shadowColor = "rgba(96, 198, 255, 0.32)";
    ctx.shadowBlur = Math.max(3, h * 0.022);
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = -1;
    ctx.drawImage(buf, -padX, -padTop, padX * 2, padTop + padBot);
    ctx.restore();

    // World-anchored exhale smoke plume + lazy rings so smoke lingers in place as he turns & exits
    drawExhaleSmoke();
  }

  function drawIntroSparkle(ctx, x, y, radius, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = `rgba(255, 252, 232, ${alpha.toFixed(3)})`;
    ctx.lineWidth = Math.max(1, radius * 0.075);
    ctx.lineCap = "round";
    for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      ctx.moveTo(-radius, 0);
      ctx.lineTo(radius, 0);
      ctx.stroke();
      ctx.rotate(Math.PI / 2);
    }
    ctx.restore();
  }

  function startIntroStageFx() {
    stopIntroStageFx();
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const canvas = $("intro-stage-fx");
    const cameoCanvas = $("intro-stage-cameo");
    if (!canvas) return;
    initIntroStageAssets();
    introStageFx.startTs = 0;

    // Backstage gorilla-suit cameo (rare live-show cadence: ~30s quiet gap between appearances)
    const CAMEO_TIMING = {
      initialDelaySec: 15.0,
      gapMinSec: 28.0,
      gapMaxSec: 36.0,
      durationSec: 12.8,
    };
    let cameoWalkDir = 1;
    let activeCameo = null;
    let nextCameoIn = CAMEO_TIMING.initialDelaySec;

    // Normalized image coordinates for baked-in "TRIVIA" / "ROYALE" letters
    const triviaLetters = [
      { u: 0.405, v: 0.352 }, // T
      { u: 0.448, v: 0.352 }, // R
      { u: 0.483, v: 0.352 }, // I
      { u: 0.514, v: 0.352 }, // V
      { u: 0.549, v: 0.352 }, // I
      { u: 0.584, v: 0.352 }, // A
    ];
    const royaleLetters = [
      { u: 0.389, v: 0.440 }, // R
      { u: 0.436, v: 0.440 }, // O
      { u: 0.479, v: 0.440 }, // Y
      { u: 0.517, v: 0.440 }, // A
      { u: 0.560, v: 0.440 }, // L
      { u: 0.600, v: 0.440 }, // E
    ];

    // Overhead truss fixtures & sweeping volumetric spotlights
    const spotlights = [
      { u: 0.353, v: 0.147, baseDeg: 78, swingDeg: 22, period: 11.4, phase: 0.2, len: 0.78, spread: 0.11, color: [96, 198, 255], alpha: 0.24 },
      { u: 0.647, v: 0.147, baseDeg: 102, swingDeg: 22, period: 13.2, phase: 2.3, len: 0.78, spread: 0.11, color: [96, 198, 255], alpha: 0.24 },
      { u: 0.278, v: 0.075, baseDeg: 66, swingDeg: 18, period: 15.6, phase: 1.1, len: 0.84, spread: 0.13, color: [255, 214, 130], alpha: 0.16 },
      { u: 0.742, v: 0.075, baseDeg: 114, swingDeg: 18, period: 17.4, phase: 4.0, len: 0.84, spread: 0.13, color: [255, 214, 130], alpha: 0.16 },
    ];
    const rigGlints = [
      { u: 0.262, v: 0.075, warm: true, phase: 0.0 },
      { u: 0.341, v: 0.112, warm: false, phase: 1.4 },
      { u: 0.402, v: 0.075, warm: true, phase: 2.6 },
      { u: 0.597, v: 0.075, warm: true, phase: 3.9 },
      { u: 0.654, v: 0.112, warm: false, phase: 5.1 },
      { u: 0.742, v: 0.075, warm: true, phase: 0.8 },
    ];

    let lastTs = 0;

    const frame = (ts) => {
      if (!$("screen-intro")?.classList.contains("active")) {
        stopIntroStageFx();
        return;
      }
      if (!introStageFx.startTs) introStageFx.startTs = ts;
      const elapsed = (ts - introStageFx.startTs) / 1000;
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = canvas.clientWidth || window.innerWidth;
      const ch = canvas.clientHeight || window.innerHeight;
      const targetW = Math.round(cw * dpr);
      const targetH = Math.round(ch * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      if (cameoCanvas && (cameoCanvas.width !== targetW || cameoCanvas.height !== targetH)) {
        cameoCanvas.width = targetW;
        cameoCanvas.height = targetH;
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);

      // Compute exact CSS background-size: cover + background-position: center box
      const coverScale = Math.max(cw / introStageFx.imgW, ch / introStageFx.imgH);
      const drawW = introStageFx.imgW * coverScale;
      const drawH = introStageFx.imgH * coverScale;
      const ox = (cw - drawW) / 2;
      const oy = (ch - drawH) / 2;
      const toX = (u) => ox + u * drawW;
      const toY = (v) => oy + v * drawH;

      // 0. Backstage silhouette cameo reel (rendered on normal-blend canvas behind spotlights)
      if (cameoCanvas) {
        const cctx = cameoCanvas.getContext("2d");
        if (cctx) {
          cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          cctx.clearRect(0, 0, cw, ch);

          if (!activeCameo) {
            nextCameoIn -= dt;
            if (nextCameoIn <= 0) {
              activeCameo = {
                duration: CAMEO_TIMING.durationSec,
                t: 0,
                dir: cameoWalkDir,
              };
              cameoWalkDir *= -1;
            }
          }

          if (activeCameo) {
            activeCameo.t += dt;
            if (activeCameo.t >= activeCameo.duration) {
              activeCameo = null;
              nextCameoIn =
                CAMEO_TIMING.gapMinSec +
                Math.random() * (CAMEO_TIMING.gapMaxSec - CAMEO_TIMING.gapMinSec);
            } else {
              cctx.save();
              applyIntroCameoOccluderClip(cctx, toX, toY);
              drawGorillaCigarCameo(cctx, activeCameo, toX, toY, drawH, dpr);
              cctx.restore();
            }
          }
        }
      }

      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      // 1. Sweeping overhead volumetric spotlights
      for (const sp of spotlights) {
        const sx = toX(sp.u);
        const sy = toY(sp.v);
        const angleRad =
          ((sp.baseDeg + Math.sin((elapsed * Math.PI * 2) / sp.period + sp.phase) * sp.swingDeg) *
            Math.PI) /
          180;
        const beamLen = sp.len * drawH;
        const halfWidth = sp.spread * drawW;
        const tipX = sx + Math.cos(angleRad) * beamLen;
        const tipY = sy + Math.sin(angleRad) * beamLen;
        const perpX = -Math.sin(angleRad);
        const perpY = Math.cos(angleRad);
        const [r, g, b] = sp.color;

        // Outer soft volumetric cone
        const outerGrad = ctx.createLinearGradient(sx, sy, tipX, tipY);
        outerGrad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${(sp.alpha * 1.15).toFixed(3)})`);
        outerGrad.addColorStop(0.35, `rgba(${r}, ${g}, ${b}, ${(sp.alpha * 0.65).toFixed(3)})`);
        outerGrad.addColorStop(0.75, `rgba(${r}, ${g}, ${b}, ${(sp.alpha * 0.18).toFixed(3)})`);
        outerGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

        ctx.fillStyle = outerGrad;
        ctx.beginPath();
        ctx.moveTo(sx - perpX * (drawW * 0.008), sy - perpY * (drawW * 0.008));
        ctx.lineTo(sx + perpX * (drawW * 0.008), sy + perpY * (drawW * 0.008));
        ctx.lineTo(tipX + perpX * halfWidth, tipY + perpY * halfWidth);
        ctx.lineTo(tipX - perpX * halfWidth, tipY - perpY * halfWidth);
        ctx.closePath();
        ctx.fill();

        // Tighter inner core beam
        const coreGrad = ctx.createLinearGradient(sx, sy, tipX, tipY);
        coreGrad.addColorStop(0, `rgba(255, 255, 255, ${(sp.alpha * 0.72).toFixed(3)})`);
        coreGrad.addColorStop(0.3, `rgba(${r}, ${g}, ${b}, ${(sp.alpha * 0.45).toFixed(3)})`);
        coreGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

        ctx.fillStyle = coreGrad;
        ctx.beginPath();
        ctx.moveTo(sx - perpX * (drawW * 0.003), sy - perpY * (drawW * 0.003));
        ctx.lineTo(sx + perpX * (drawW * 0.003), sy + perpY * (drawW * 0.003));
        ctx.lineTo(tipX + perpX * (halfWidth * 0.36), tipY + perpY * (halfWidth * 0.36));
        ctx.lineTo(tipX - perpX * (halfWidth * 0.36), tipY - perpY * (halfWidth * 0.36));
        ctx.closePath();
        ctx.fill();
      }

      // 2. Subtle breathing glints on overhead truss lights
      for (const lamp of rigGlints) {
        const lx = toX(lamp.u);
        const ly = toY(lamp.v);
        const pulse = 0.55 + 0.45 * Math.sin(elapsed * 1.9 + lamp.phase);
        const rad = drawW * (0.018 + 0.007 * pulse);
        const grad = ctx.createRadialGradient(lx, ly, 0, lx, ly, rad);
        if (lamp.warm) {
          grad.addColorStop(0, `rgba(255, 248, 220, ${(0.38 * pulse).toFixed(3)})`);
          grad.addColorStop(0.5, `rgba(251, 191, 36, ${(0.16 * pulse).toFixed(3)})`);
          grad.addColorStop(1, "rgba(251, 191, 36, 0)");
        } else {
          grad.addColorStop(0, `rgba(224, 244, 255, ${(0.42 * pulse).toFixed(3)})`);
          grad.addColorStop(0.5, `rgba(96, 198, 255, ${(0.18 * pulse).toFixed(3)})`);
          grad.addColorStop(1, "rgba(96, 198, 255, 0)");
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(lx, ly, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Slow-drifting studio dust motes catching the stage light
      for (const m of introStageFx.motes) {
        m.u += m.vu * dt;
        m.v += m.vv * dt;
        if (m.v < 0.1) {
          m.v = 0.72;
          m.u = 0.14 + Math.random() * 0.72;
        }
        if (m.u < 0.12) m.u = 0.86;
        if (m.u > 0.88) m.u = 0.14;
        const mx = toX(m.u);
        const my = toY(m.v);
        const twinkle = 0.22 + 0.55 * Math.pow(0.5 + 0.5 * Math.sin(elapsed * 1.4 + m.phase), 2);
        ctx.fillStyle = m.warm
          ? `rgba(254, 240, 178, ${(twinkle * 0.42).toFixed(3)})`
          : `rgba(186, 230, 255, ${(twinkle * 0.42).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, m.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Sequential "TRIVIA" -> "ROYALE" letter-by-letter wave + diagonal sheen
      const cycleLen = 7.4;
      const t = (elapsed + 0.4) % cycleLen;

      const drawLetterFlare = (pt, peakTime) => {
        const local = t - peakTime;
        if (local < -0.18 || local > 0.52) return;
        const env =
          local < 0
            ? Math.pow(1 + local / 0.18, 2)
            : Math.pow(1 - local / 0.52, 2.2);
        if (env <= 0.01) return;

        const lx = toX(pt.u);
        const ly = toY(pt.v);
        const radius = drawW * (0.032 + 0.012 * env);
        const grad = ctx.createRadialGradient(lx, ly, 0, lx, ly, radius);
        grad.addColorStop(0, `rgba(255, 255, 245, ${(0.82 * env).toFixed(3)})`);
        grad.addColorStop(0.32, `rgba(254, 235, 165, ${(0.52 * env).toFixed(3)})`);
        grad.addColorStop(0.68, `rgba(147, 210, 255, ${(0.18 * env).toFixed(3)})`);
        grad.addColorStop(1, "rgba(147, 210, 255, 0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(lx, ly, radius, 0, Math.PI * 2);
        ctx.fill();

        if (env > 0.45) {
          drawIntroSparkle(ctx, lx, ly - drawH * 0.014, drawW * 0.015 * env, (env - 0.4) * 1.15);
        }
      };

      // Top line: T-R-I-V-I-A
      triviaLetters.forEach((pt, idx) => {
        drawLetterFlare(pt, 0.35 + idx * 0.13);
      });
      // Bottom line: R-O-Y-A-L-E after a crisp beat
      royaleLetters.forEach((pt, idx) => {
        drawLetterFlare(pt, 1.38 + idx * 0.13);
      });

      // Diagonal metallic sheen sweep across the full wordmark box
      const sheenStart = 3.1;
      const sheenDur = 0.95;
      if (t >= sheenStart && t <= sheenStart + sheenDur) {
        const p = (t - sheenStart) / sheenDur;
        const boxLeft = toX(0.36);
        const boxRight = toX(0.63);
        const boxTop = toY(0.305);
        const boxBot = toY(0.49);
        const sweepX = boxLeft - drawW * 0.06 + p * (boxRight - boxLeft + drawW * 0.12);
        const bandW = drawW * 0.055;
        const fade = Math.sin(p * Math.PI);

        ctx.save();
        ctx.beginPath();
        ctx.rect(boxLeft, boxTop, boxRight - boxLeft, boxBot - boxTop);
        ctx.clip();

        const slant = drawW * 0.032;
        const sheenGrad = ctx.createLinearGradient(sweepX - bandW, 0, sweepX + bandW, 0);
        sheenGrad.addColorStop(0, "rgba(255, 250, 225, 0)");
        sheenGrad.addColorStop(0.5, `rgba(255, 250, 225, ${(0.42 * fade).toFixed(3)})`);
        sheenGrad.addColorStop(1, "rgba(255, 250, 225, 0)");

        ctx.fillStyle = sheenGrad;
        ctx.beginPath();
        ctx.moveTo(sweepX - bandW + slant, boxTop);
        ctx.lineTo(sweepX + bandW + slant, boxTop);
        ctx.lineTo(sweepX + bandW - slant, boxBot);
        ctx.lineTo(sweepX - bandW - slant, boxBot);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
      introStageFx.rafId = requestAnimationFrame(frame);
    };

    introStageFx.rafId = requestAnimationFrame(frame);
  }

  function clearIntroTimers() {
    state.introTimers.forEach((t) => clearTimeout(t));
    state.introTimers = [];
  }

  async function startIntroSequence() {
    clearIntroTimers();
    showScreen("screen-intro");
    startIntroStageFx();
    $("intro-sub-1").classList.remove("visible");
    $("intro-sub-2").classList.remove("visible");

    const welcomeLine = hostLine("step1Welcomes");
    state.pendingStep1Welcome = welcomeLine || null;
    if (welcomeLine) {
      audio.prefetchTts(welcomeLine);
    }

    syncMusicMuteUi();
    if (!audio.musicMuted) {
      const played = await audio.playIntroTheme();
      $("btn-start-music").classList.toggle("hidden", played);
    } else {
      $("btn-start-music").classList.add("hidden");
    }

    state.introTimers.push(setTimeout(() => $("intro-sub-1").classList.add("visible"), 1400));
    state.introTimers.push(setTimeout(() => $("intro-sub-2").classList.add("visible"), 2900));
  }

  function enterStudioFromIntro() {
    clearIntroTimers();
    stopIntroStageFx();
    audio.stopMusic();
    audio.playSfx("button_click");
    showScreen("screen-setup");
    setWizardStep(1);
  }

  // --- Setup Wizard & Dynamic Host Scripts ---
  function getHostPersonality() {
    return state.config?.settings?.host_personality || "funny";
  }

  function hostLine(category, vars = {}) {
    if (window.HostBanter && typeof window.HostBanter.pick === "function") {
      return window.HostBanter.pick(category, vars, getHostPersonality());
    }
    return "";
  }

  function formatSpokenList(items) {
    const clean = (items || []).filter(Boolean);
    if (clean.length === 0) return "";
    if (clean.length === 1) return clean[0];
    if (clean.length === 2) return `${clean[0]} and ${clean[1]}`;
    return `${clean.slice(0, -1).join(", ")}, and ${clean[clean.length - 1]}`;
  }

  function formatRandomCategorySummary(teamName, topics, { multiTeam = false } = {}) {
    const list = formatSpokenList(topics);
    if (!list) return "";
    const variants = multiTeam
      ? [
          `${teamName} added ${list}`,
          `${teamName}'s picks are ${list}`,
          `${teamName} puts ${list} into the mix`,
        ]
      : [
          `${teamName} added ${list} to the pool`,
          `${teamName}'s picks are ${list}`,
          `${teamName} puts ${list} into the mix`,
        ];
    return variants[Math.floor(Math.random() * variants.length)];
  }

  function speakDifficultySelection() {
    const ordered = ["Easy", "Medium", "Hard"].filter((d) =>
      state.setup.difficulties.has(d)
    );
    if (ordered.length > 1) {
      audio.speak(hostLine("diffMix", { levels: formatSpokenList(ordered) }));
    } else if (ordered.length === 1) {
      const diff = ordered[0];
      audio.speak(hostLine(`diff${diff}`) || diff);
    }
  }

  function buildScoreReactionSpeech({
    isCorrect,
    teamName,
    pointsDelta,
    question,
    streakMilestone = false,
    streakCount = 3,
    challengeWon = false,
    exactMatch = false,
  }) {
    if (window.HostBanter && typeof window.HostBanter.pickScoreReaction === "function") {
      return window.HostBanter.pickScoreReaction({
        isCorrect,
        teamName,
        pointsDelta,
        question,
        streakMilestone,
        streakCount,
        challengeWon,
        exactMatch,
        personality: getHostPersonality(),
      });
    }
    if (isCorrect && challengeWon) {
      return `I stand corrected, ${teamName}! Awarding ${pointsDelta} points.`;
    }
    if (isCorrect && exactMatch) {
      return `Exact match by ${teamName}! Awarding ${pointsDelta} points!`;
    }
    return isCorrect ? `Correct, ${teamName}!` : `Incorrect, ${teamName}.`;
  }

  function isTeamMode() {
    return state.setup.playMode === "teams";
  }

  function getDefaultContestantLabel(idx) {
    return isTeamMode() ? `Team ${idx + 1}` : `Player ${idx + 1}`;
  }

  function getSetupTeamDisplayName(idx) {
    return (state.setup.teamNames[idx] || "").trim() || getDefaultContestantLabel(idx);
  }

  function hasAssignedMascot(idx) {
    return Boolean(state.setup.assignedMascots?.[idx]);
  }

  function getSetupTeamsIntroKey() {
    return Array.from({ length: state.setup.numTeams }, (_, i) =>
      getSetupTeamDisplayName(i).toLowerCase()
    ).join("|");
  }

  function getSelectedFormats() {
    const sel = state.setup.selectedFormats;
    const ordered = ALL_QUESTION_FORMATS.filter((fmt) => sel && sel.has(fmt));
    return ordered.length ? ordered : ["standard"];
  }

  function syncFormatDeckUi() {
    const selected = getSelectedFormats();
    const isAllMixed = selected.length === ALL_QUESTION_FORMATS.length;
    const isClassicOnly = selected.length === 1 && selected[0] === "standard";
    state.setup.formatMode = isClassicOnly ? "classic" : "mixed";

    document.querySelectorAll("#format-tiles-grid .format-tile").forEach((tile) => {
      const active = selected.includes(tile.dataset.qtype);
      tile.classList.toggle("active", active);
      tile.setAttribute("aria-pressed", active ? "true" : "false");
    });

    document.querySelectorAll("#format-preset-switch .format-preset-btn").forEach((btn) => {
      const preset = btn.dataset.preset;
      const isLit =
        (preset === "mixed" && isAllMixed) || (preset === "classic" && isClassicOnly);
      btn.classList.toggle("active", isLit);
    });

    const customBadge = $("format-custom-badge");
    if (customBadge) {
      const isCustom = !isAllMixed && !isClassicOnly;
      customBadge.classList.toggle("hidden", !isCustom);
      if (isCustom) {
        customBadge.textContent = `${selected.length}/${ALL_QUESTION_FORMATS.length} Custom`;
      }
    }

    const hasSpecialFormats = SPECIAL_EXPLAIN_FORMATS.some((fmt) => selected.includes(fmt));
    const explainBtn = $("btn-explain-formats");
    if (explainBtn) {
      explainBtn.classList.toggle("hidden", !hasSpecialFormats);
    }
    if (state.formatExplainMode === "all" || state.formatExplainMode === "preparing") {
      stopFormatExplainer({ stopAudio: true });
    }
    syncStep2NextButton();
  }

  const PRE_RECORDED_ALL_FORMATS_BRIEFING_URL = "/assets/audio/format_briefing_all_gemini_puck.wav";

  function isAllFormatsBriefing(selectedFormats) {
    return ALL_QUESTION_FORMATS.every((fmt) => selectedFormats.includes(fmt));
  }

  let formatExplainToken = 0;
  let formatBriefingPrefetchTimer = null;

  function scheduleFormatBriefingPrefetch(delayMs = 350) {
    if (formatBriefingPrefetchTimer) {
      clearTimeout(formatBriefingPrefetchTimer);
      formatBriefingPrefetchTimer = null;
    }
    const run = () => {
      formatBriefingPrefetchTimer = null;
      if (state.setup.step !== 2 || audio.voiceEngine === "off") return;
      const selected = getSelectedFormats();
      if (isAllFormatsBriefing(selected)) return;
      const briefing = buildFormatBriefingScript(selected);
      if (briefing && briefing.text) {
        audio.prefetchTts(briefing.text, { engineOverride: "uncle-buck" });
      }
    };
    if (delayMs <= 0) {
      run();
    } else {
      formatBriefingPrefetchTimer = setTimeout(run, delayMs);
    }
  }

  function clearFormatTileSpotlights() {
    document.querySelectorAll("#format-tiles-grid .format-tile.is-explaining").forEach((el) => {
      el.classList.remove("is-explaining");
    });
  }

  function highlightFormatTile(qtype) {
    document.querySelectorAll("#format-tiles-grid .format-tile").forEach((el) => {
      el.classList.toggle("is-explaining", Boolean(qtype) && el.dataset.qtype === qtype);
    });
  }

  function updateExplainFormatsButtonUi() {
    const btn = $("btn-explain-formats");
    if (!btn) return;
    const mode = state.formatExplainMode;
    const isBusy = mode === "all" || mode === "preparing";
    btn.classList.toggle("speaking", isBusy);
    if (mode === "preparing") {
      btn.textContent = "⏳ Preparing…";
    } else if (mode === "all") {
      btn.textContent = "⏹ Stop Briefing";
    } else {
      btn.textContent = "🎙️ Explain Formats";
    }
  }

  function stopFormatExplainer({ stopAudio = false } = {}) {
    const wasActive = Boolean(state.formatExplainMode);
    formatExplainToken += 1;
    state.formatExplainMode = null;
    clearFormatTileSpotlights();
    updateExplainFormatsButtonUi();
    if (stopAudio && wasActive) {
      audio.stopTts();
      scheduleFormatBriefingPrefetch(0);
    }
  }

  function buildFormatBriefingScript(selectedFormats) {
    const activeSpecials = SPECIAL_EXPLAIN_FORMATS.filter((fmt) =>
      selectedFormats.includes(fmt)
    );
    if (!activeSpecials.length) return null;

    const hasStandard = selectedFormats.includes("standard");
    const hasMc = selectedFormats.includes("multiple_choice");
    const plural = activeSpecials.length > 1;
    const curveballPhrase = plural ? "are the curveballs" : "is the curveball";

    const tod = getTimeOfDay();
    let intro = "";
    if (hasStandard && hasMc) {
      intro = `Listen up everybody — this is not your grandmother's trivia! ${tod.adverbCap} we're mixing things up with special question formats. You already know Standard Q and A, and Multiple Choice is self-explanatory — so here ${curveballPhrase}.`;
    } else if (hasStandard) {
      intro = `Listen up everybody — this is not your grandmother's trivia! ${tod.adverbCap} we're mixing things up with special question formats. You already know Standard Q and A — so here ${curveballPhrase}.`;
    } else if (hasMc) {
      intro = `Listen up everybody — this is not your grandmother's trivia! ${tod.adverbCap} we're mixing things up with special question formats. Multiple Choice is self-explanatory — so here ${curveballPhrase}.`;
    } else {
      intro = plural
        ? `Listen up everybody — this is not your grandmother's trivia! ${tod.adverbCap} we're playing with special question formats.`
        : `Listen up everybody — this is not your grandmother's trivia! ${tod.adverbCap} we're playing a special question format.`;
    }

    const parts = [intro];
    const segments = [];
    let cursor = intro.length + 1;

    activeSpecials.forEach((fmt, idx) => {
      const useAnd = activeSpecials.length >= 2 && idx === activeSpecials.length - 1;
      const line = useAnd ? FORMAT_RULE_SCRIPTS[fmt].withAnd : FORMAT_RULE_SCRIPTS[fmt].base;
      const startChar = cursor;
      const endChar = startChar + line.length;
      segments.push({ qtype: fmt, startChar, endChar });
      parts.push(line);
      cursor = endChar + 1;
    });

    const outro =
      "Oh, and one more thing — you can challenge any question by Googling it; if you're right, you earn bonus points! That's the lineup — good luck, everybody!";
    parts.push(outro);
    const fullText = parts.join(" ");
    return { text: fullText, totalChars: fullText.length, segments };
  }

  function playFormatBriefing() {
    if (state.formatExplainMode === "all" || state.formatExplainMode === "preparing") {
      stopFormatExplainer({ stopAudio: true });
      return;
    }
    if (audio.voiceEngine === "off") {
      showToast("Announcer voice is off — enable a voice in Settings to hear format rules.");
      return;
    }
    const selected = getSelectedFormats();
    const briefing = buildFormatBriefingScript(selected);
    if (!briefing) return;

    stopFormatExplainer({ stopAudio: true });
    const myToken = ++formatExplainToken;
    state.formatExplainMode = "preparing";
    updateExplainFormatsButtonUi();

    const playbackCallbacks = {
      onPlayStart: (audioEl) => {
        if (myToken !== formatExplainToken) return;
        state.formatExplainMode = "all";
        updateExplainFormatsButtonUi();
        if (!audioEl) return;
        const syncSpotlight = () => {
          if (myToken !== formatExplainToken) return;
          const dur = audioEl.duration;
          if (!Number.isFinite(dur) || dur <= 0) return;
          const progress = audioEl.currentTime / dur;
          const charPos = progress * briefing.totalChars;
          const activeSeg = briefing.segments.find(
            (seg) => charPos >= seg.startChar - 8 && charPos <= seg.endChar + 8
          );
          highlightFormatTile(activeSeg ? activeSeg.qtype : null);
        };
        audioEl.addEventListener("timeupdate", syncSpotlight);
        audioEl.addEventListener("loadedmetadata", syncSpotlight, { once: true });
      },
      onDone: () => {
        if (myToken !== formatExplainToken) return;
        state.formatExplainMode = null;
        clearFormatTileSpotlights();
        updateExplainFormatsButtonUi();
        scheduleFormatBriefingPrefetch(0);
      },
    };

    if (isAllFormatsBriefing(selected)) {
      audio.speakUrl(PRE_RECORDED_ALL_FORMATS_BRIEFING_URL, playbackCallbacks);
    } else {
      audio.speak(briefing.text, { ...playbackCallbacks, engineOverride: "uncle-buck" });
    }
  }

  function playSingleFormatExplanation(qtype) {
    const script = FORMAT_RULE_SCRIPTS[qtype];
    if (!script) return;
    if (state.formatExplainMode === qtype) {
      stopFormatExplainer({ stopAudio: true });
      return;
    }
    if (audio.voiceEngine === "off") {
      showToast("Announcer voice is off — enable a voice in Settings to hear format rules.");
      return;
    }

    stopFormatExplainer({ stopAudio: true });
    const myToken = ++formatExplainToken;
    state.formatExplainMode = qtype;
    updateExplainFormatsButtonUi();
    highlightFormatTile(qtype);

    audio.speak(script.base, {
      onDone: () => {
        if (myToken !== formatExplainToken) return;
        state.formatExplainMode = null;
        clearFormatTileSpotlights();
        updateExplainFormatsButtonUi();
      },
    });
  }

  function getMaxPicksPerTeam(numTeams = state.setup.numTeams) {
    return Number(numTeams) >= 4 ? 2 : 3;
  }

  function getMaxPicksPerTeamWord(numTeams = state.setup.numTeams) {
    return getMaxPicksPerTeam(numTeams) === 2 ? "two" : "three";
  }

  let draftIntroToken = 0;

  function cancelPendingDraftIntro() {
    draftIntroToken += 1;
  }

  const WIZARD_NEXT_STROBE_DELAY_MS = 2500;
  const WIZARD_NEXT_BTN_IDS = {
    2: "btn-step2-next",
    3: "btn-step3-next",
    4: "btn-step4-next",
    5: "btn-step5-next",
  };
  let wizardNextStrobeTimer = null;
  let wizardNextStrobeToken = 0;

  const ROSTER_CONTINUE_STROBE_DELAY_MS = 2000;
  let rosterContinueStrobeTimer = null;
  let rosterContinueStrobeToken = 0;

  function clearRosterContinueStrobe() {
    rosterContinueStrobeToken += 1;
    if (rosterContinueStrobeTimer) {
      clearTimeout(rosterContinueStrobeTimer);
      rosterContinueStrobeTimer = null;
    }
    $("btn-step1-play-teams")?.classList.remove("wizard-next-strobe");
    $("btn-step1-play-solo")?.classList.remove("wizard-next-strobe");
  }

  function scheduleRosterContinueStrobe(targetBtn, delayMs = ROSTER_CONTINUE_STROBE_DELAY_MS) {
    clearRosterContinueStrobe();
    if (!targetBtn || targetBtn.classList.contains("hidden")) return;
    const myToken = rosterContinueStrobeToken;
    rosterContinueStrobeTimer = setTimeout(() => {
      rosterContinueStrobeTimer = null;
      if (
        myToken !== rosterContinueStrobeToken ||
        state.setup.step !== 1 ||
        !isRosterPickPhase() ||
        targetBtn.classList.contains("hidden")
      ) {
        return;
      }
      if ($("screen-setup") && !$("screen-setup").classList.contains("active")) return;
      targetBtn.classList.add("wizard-next-strobe");
    }, delayMs);
  }

  function clearWizardNextStrobe(stepNum = null) {
    wizardNextStrobeToken += 1;
    if (wizardNextStrobeTimer) {
      clearTimeout(wizardNextStrobeTimer);
      wizardNextStrobeTimer = null;
    }
    if (stepNum === null || stepNum === 1) {
      clearRosterContinueStrobe();
    }
    const targetIds =
      stepNum && WIZARD_NEXT_BTN_IDS[stepNum]
        ? [WIZARD_NEXT_BTN_IDS[stepNum]]
        : Object.values(WIZARD_NEXT_BTN_IDS);
    targetIds.forEach((id) => {
      $(id)?.classList.remove("wizard-next-strobe");
    });
  }

  function isStep2Ready() {
    return Number(state.setup.numRounds) >= 1 && (state.setup.selectedFormats?.size || 0) > 0;
  }

  function syncStep2NextButton() {
    const btn = $("btn-step2-next");
    if (!btn) return;
    const ready = isStep2Ready();
    btn.disabled = !ready;
    btn.title = ready ? "" : "Select at least 1 round and 1 question format to continue";
    if (!ready) {
      clearWizardNextStrobe(2);
    }
  }

  function syncStep4NextButton() {
    const btn = $("btn-step4-next");
    if (!btn) return;
    const ready = (state.setup.difficulties?.size || 0) > 0;
    btn.disabled = !ready;
    btn.title = ready ? "" : "Select at least one difficulty tier to continue";
    if (!ready) {
      clearWizardNextStrobe(4);
    }
  }

  function activateWizardNextStrobe(stepNum) {
    if (state.setup.step !== stepNum) return;
    const btn = $(WIZARD_NEXT_BTN_IDS[stepNum]);
    if (!btn || btn.disabled || btn.classList.contains("hidden")) return;
    btn.classList.add("wizard-next-strobe");
  }

  function scheduleWizardNextStrobe(stepNum, delayMs = WIZARD_NEXT_STROBE_DELAY_MS) {
    clearWizardNextStrobe(stepNum);
    const myToken = wizardNextStrobeToken;
    wizardNextStrobeTimer = setTimeout(() => {
      wizardNextStrobeTimer = null;
      if (myToken !== wizardNextStrobeToken || state.setup.step !== stepNum) return;
      activateWizardNextStrobe(stepNum);
    }, delayMs);
  }

  function speakSetupStepPrompt(stepNum, { forceWelcome = false, deferReveal = false } = {}) {
    if (stepNum === 1) {
      const welcome = state.pendingStep1Welcome || hostLine("step1Welcomes");
      state.pendingStep1Welcome = null;
      audio.speak(welcome);
    } else if (stepNum === 2) {
      const myStrobeToken = wizardNextStrobeToken;
      audio.speak(hostLine("step2GameplayIntros"), {
        onDone: () => {
          if (state.setup.step === 2 && myStrobeToken === wizardNextStrobeToken) {
            scheduleWizardNextStrobe(2, WIZARD_NEXT_STROBE_DELAY_MS);
          }
        },
      });
    } else if (stepNum === 3) {
      syncTeamPicksArray();
      const maxPicks = getMaxPicksPerTeam();
      const maxPicksWord = getMaxPicksPerTeamWord();
      const effectiveCount = Math.max(1, state.setup.numTeams);
      const allNames = Array.from({ length: effectiveCount }, (_, i) =>
        getSetupTeamDisplayName(i)
      );
      const hasOpenSlots = state.setup.teamPicks
        .slice(0, state.setup.numTeams)
        .some((picks) => (picks || []).length < maxPicks);
      if (forceWelcome || hasOpenSlots) {
        const firstOpenIdx = state.setup.teamPicks
          .slice(0, state.setup.numTeams)
          .findIndex((picks) => (picks || []).length < maxPicks);
        const targetIdx = firstOpenIdx !== -1 ? firstOpenIdx : state.setup.activeDraftTeam;
        const targetTeam = getSetupTeamDisplayName(targetIdx);
        const alreadyIntroduced = Boolean(
          state.setup.introducedTeamsKey &&
            state.setup.introducedTeamsKey === getSetupTeamsIntroKey()
        );
        let openerLine = "";
        if (alreadyIntroduced) {
          const pool =
            allNames.length === 1 ? "step2OpenersPostIntroSolo" : "step2OpenersPostIntro";
          openerLine = hostLine(pool, { team: targetTeam, maxPicks, maxPicksWord });
        } else {
          const pool = allNames.length === 1 ? "step2OpenersSolo" : "step2Openers";
          openerLine = hostLine(pool, {
            teams: formatSpokenList(allNames),
            maxPicks,
            maxPicksWord,
          });
        }

        if (deferReveal && audio.voiceEngine !== "off") {
          const myIntroToken = ++draftIntroToken;
          const calloutLine = allNames.length > 1 ? `Okay, ${targetTeam}, you're up!` : "";
          if (calloutLine) {
            audio.prefetchTts(calloutLine);
          }
          audio.speak(openerLine, {
            onDone: () => {
              if (state.setup.step !== 3 || myIntroToken !== draftIntroToken) return;
              state.setup.draftSpotlightRevealed = true;
              state.setup.activeDraftTeam = targetIdx;
              renderTeamDraftBoard();
              if (calloutLine) {
                audio.speak(calloutLine);
              }
            },
          });
        } else {
          state.setup.draftSpotlightRevealed = true;
          audio.speak(openerLine);
        }
      } else if (deferReveal) {
        state.setup.draftSpotlightRevealed = true;
        renderTeamDraftBoard();
      }
    } else if (stepNum === 4) {
      audio.speak(hostLine("step3Prompts"));
    } else if (stepNum === 6) {
      const pool = isTeamMode() ? "step6BroadcastIntrosTeams" : "step6BroadcastIntros";
      audio.speak(hostLine(pool));
    }
  }

  const DRAFT_TEAM_ADVANCE_DELAY_MS = 1000;
  const DRAFT_SUMMARY_REVEAL_DELAY_MS = 2000;

  function cancelPendingDraftAdvance() {
    if (state._draftAdvanceTimer) {
      clearTimeout(state._draftAdvanceTimer);
      state._draftAdvanceTimer = null;
    }
  }

  function findNextOpenDraftTeam(excludeTeamIdx = -1) {
    const maxPicks = getMaxPicksPerTeam();
    const n = Math.max(0, state.setup.numTeams || 0);
    for (let i = 0; i < n; i++) {
      if (i === excludeTeamIdx) continue;
      if ((state.setup.teamPicks[i] || []).length < maxPicks) {
        return i;
      }
    }
    return -1;
  }

  function speakCategorySelection(spokenText, prevTeamIdx) {
    cancelPendingDraftAdvance();
    clearWizardNextStrobe(3);
    const myStrobeToken = wizardNextStrobeToken;
    const raw = (spokenText || "").trim();
    if (!raw) return;
    // Ensure terminal punctuation so short 1-word typed categories always synthesize cleanly
    const cleanSpoken = /[.!?]$/.test(raw) ? raw : `${raw}.`;
    const maxPicks = getMaxPicksPerTeam();
    const prevComplete = (state.setup.teamPicks[prevTeamIdx] || []).length >= maxPicks;
    const nextOpen = prevComplete ? findNextOpenDraftTeam(prevTeamIdx) : -1;
    const shouldAdvance =
      prevComplete &&
      nextOpen !== -1 &&
      state.setup.activeDraftTeam === prevTeamIdx;
    const shouldShowSummary =
      prevComplete &&
      nextOpen === -1 &&
      state.setup.activeDraftTeam === prevTeamIdx;

    if (shouldAdvance) {
      audio.speak(cleanSpoken, {
        onDone: () => {
          if (state.setup.step !== 3) return;
          cancelPendingDraftAdvance();
          state._draftAdvanceTimer = setTimeout(() => {
            state._draftAdvanceTimer = null;
            if (state.setup.step !== 3) return;
            if (state.setup.activeDraftTeam !== prevTeamIdx) return;
            if ((state.setup.teamPicks[prevTeamIdx] || []).length < maxPicks) return;
            const targetNext = findNextOpenDraftTeam(prevTeamIdx);
            if (targetNext === -1) return;
            state.setup.activeDraftTeam = targetNext;
            renderTeamDraftBoard();
            const nextName = getSetupTeamDisplayName(targetNext);
            audio.speak(
              hostLine("step2Handoffs", {
                team: nextName,
                maxPicks,
                maxPicksWord: getMaxPicksPerTeamWord(),
              })
            );
          }, DRAFT_TEAM_ADVANCE_DELAY_MS);
        },
      });
    } else if (shouldShowSummary) {
      audio.speak(cleanSpoken, {
        onDone: () => {
          if (state.setup.step !== 3) return;
          if (myStrobeToken === wizardNextStrobeToken) {
            scheduleWizardNextStrobe(3, WIZARD_NEXT_STROBE_DELAY_MS);
          }
          cancelPendingDraftAdvance();
          state._draftAdvanceTimer = setTimeout(() => {
            state._draftAdvanceTimer = null;
            if (state.setup.step !== 3) return;
            if (findNextOpenDraftTeam(-1) !== -1) return;
            state.setup.draftSummaryVisible = true;
            renderTeamDraftBoard();
          }, DRAFT_SUMMARY_REVEAL_DELAY_MS);
        },
      });
    } else {
      audio.speak(cleanSpoken, {
        onDone: () => {
          if (
            state.setup.step === 3 &&
            getSelectedCategories().length > 0 &&
            myStrobeToken === wizardNextStrobeToken
          ) {
            scheduleWizardNextStrobe(3, WIZARD_NEXT_STROBE_DELAY_MS);
          }
        },
      });
    }
  }

  function setWizardStep(stepNum, { speakPrompt = true, fromStep1 = false } = {}) {
    if (stepNum === 6 && !isPreparedGameValid()) {
      showToast("Getting your questions ready first...", 2600);
      stepNum = 5;
    }
    const prevStep = state.setup.step;
    clearWizardNextStrobe();
    if (prevStep === 2 && stepNum !== 2) {
      stopFormatExplainer({ stopAudio: true });
    }
    if (prevStep === 3 && stepNum !== 3) {
      cancelPendingDraftIntro();
      cancelPendingDraftAdvance();
      state.setup.draftSpotlightRevealed = true;
      flushUncommittedDraftInputs({ announce: false });
    }
    if (prevStep === 5 && stepNum !== 5) {
      cancelStep5Prep({ stopAudio: true });
    }
    state.setup.step = stepNum;
    document.querySelectorAll(".step-tab").forEach((tab) => {
      tab.classList.toggle("active", Number(tab.dataset.step) === stepNum);
    });
    document.querySelectorAll(".wizard-step").forEach((sec) => {
      sec.classList.toggle("active", sec.id === `setup-step-${stepNum}`);
    });
    syncBroadcastStepAvailability();
    let deferDraftReveal = false;
    if (stepNum === 2) {
      renderStep1ShowPreview();
      scheduleFormatBriefingPrefetch(0);
      syncStep2NextButton();
    } else if (stepNum === 3) {
      cancelPendingDraftIntro();
      syncTeamPicksArray();
      const hasAnyPicks = state.setup.teamPicks
        .slice(0, state.setup.numTeams)
        .some((picks) => (picks || []).length > 0);
      deferDraftReveal = Boolean(
        speakPrompt &&
          audio.voiceEngine !== "off" &&
          state.setup.numTeams > 0 &&
          (fromStep1 || prevStep === 1 || prevStep === 2) &&
          !hasAnyPicks
      );
      state.setup.draftSpotlightRevealed = !deferDraftReveal;
      renderTeamDraftBoard();
      updateCategoryDraftOfflineLock();
    } else if (stepNum === 4) {
      $("setup-error")?.classList.add("hidden");
      document.querySelectorAll("#difficulty-cards .diff-card").forEach((c) => {
        c.classList.toggle("active", state.setup.difficulties.has(c.dataset.diff));
      });
      syncStep4NextButton();
      renderLaunchSummary();
    } else if (stepNum === 5) {
      enterStep5GetQuestions();
    } else if (stepNum === 6) {
      renderBroadcastPreview();
    }
    if (speakPrompt && stepNum !== 5) {
      speakSetupStepPrompt(stepNum, {
        forceWelcome: fromStep1 || prevStep === 1 || prevStep === 2,
        deferReveal: deferDraftReveal,
      });
    }
  }

  function syncTeamPicksArray() {
    const count = Math.max(1, state.setup.numTeams || 0);
    const maxPicks = getMaxPicksPerTeam(count);
    while (state.setup.teamPicks.length < count) {
      state.setup.teamPicks.push([]);
    }
    for (let t = 0; t < state.setup.teamPicks.length; t++) {
      if (Array.isArray(state.setup.teamPicks[t]) && state.setup.teamPicks[t].length > maxPicks) {
        state.setup.teamPicks[t] = state.setup.teamPicks[t].slice(0, maxPicks);
      }
    }
    if (state.setup.activeDraftTeam >= count) {
      state.setup.activeDraftTeam = 0;
    }
  }

  function isBuiltInCategory(cat) {
    const low = (cat || "").trim().toLowerCase();
    if (!low) return false;
    return (state.categoriesData.all || []).some((c) => c.toLowerCase() === low);
  }

  function findBuiltInCategoryMatch(rawVal, { allowSingleFilterMatch = false } = {}) {
    const clean = (rawVal || "").trim();
    if (!clean) return "";
    const low = clean.toLowerCase();
    const all = state.categoriesData.all || [];
    const exact = all.find((c) => c.toLowerCase() === low);
    if (exact) return exact;
    if (allowSingleFilterMatch) {
      const partial = all.filter((c) => c.toLowerCase().includes(low));
      if (partial.length === 1) return partial[0];
    }
    return "";
  }

  function getSelectedCategories() {
    syncTeamPicksArray();
    const offlineOnly = isEffectiveOfflineBank();
    const result = [];
    const seen = new Set();
    for (let t = 0; t < state.setup.numTeams; t++) {
      for (const cat of state.setup.teamPicks[t]) {
        const clean = (cat || "").trim();
        const low = clean.toLowerCase();
        if (!clean || seen.has(low)) continue;
        if (offlineOnly && !isBuiltInCategory(clean)) continue;
        seen.add(low);
        result.push(clean);
      }
    }
    return result;
  }

  function findCategoryOwner(cat) {
    const target = (cat || "").trim().toLowerCase();
    for (let t = 0; t < state.setup.numTeams; t++) {
      const picks = state.setup.teamPicks[t] || [];
      const idx = picks.findIndex((p) => p.toLowerCase() === target);
      if (idx !== -1) return { teamIdx: t, pickIdx: idx };
    }
    return null;
  }

  function canonicalizeCategoryName(rawVal) {
    const clean = (rawVal || "").trim();
    if (!clean) return "";
    const low = clean.toLowerCase();
    const builtInMatch = (state.categoriesData.all || []).find(
      (c) => c.toLowerCase() === low
    );
    if (builtInMatch) return builtInMatch;
    const customMatch = state.setup.customCategories.find(
      (c) => c.toLowerCase() === low
    );
    if (customMatch) return customMatch;
    state.setup.customCategories.push(clean);
    return clean;
  }

  function addCategoryPick(cat, { targetTeamIdx = null, deferAdvance = false } = {}) {
    const clean = (cat || "").trim();
    if (!clean) return false;
    if (isEffectiveOfflineBank() && !isBuiltInCategory(clean)) {
      showToast("🛡️ Built-in categories only in Offline / Zero-Token Mode — pick a topic below!");
      return false;
    }
    syncTeamPicksArray();

    const existingOwner = findCategoryOwner(clean);
    if (existingOwner) {
      const ownerName = getSetupTeamDisplayName(existingOwner.teamIdx);
      showToast(`"${clean}" is already drafted by ${ownerName}!`);
      return false;
    }

    const maxPicks = getMaxPicksPerTeam();
    let targetTeam =
      targetTeamIdx !== null && targetTeamIdx >= 0 && targetTeamIdx < state.setup.numTeams
        ? targetTeamIdx
        : state.setup.activeDraftTeam;
    if ((state.setup.teamPicks[targetTeam] || []).length >= maxPicks) {
      const openIdx = state.setup.teamPicks
        .slice(0, state.setup.numTeams)
        .findIndex((arr) => arr.length < maxPicks);
      if (openIdx === -1) {
        showToast(`All team slots (${maxPicks} per team) are filled — remove a pick to swap!`);
        return false;
      }
      targetTeam = openIdx;
    }

    cancelPendingDraftIntro();
    cancelPendingDraftAdvance();
    state.setup.draftSpotlightRevealed = true;
    state.setup.teamPicks[targetTeam].push(clean);
    if (!deferAdvance && state.setup.teamPicks[targetTeam].length >= maxPicks) {
      const nextOpen = state.setup.teamPicks
        .slice(0, state.setup.numTeams)
        .findIndex((arr) => arr.length < maxPicks);
      if (nextOpen !== -1) {
        state.setup.activeDraftTeam = nextOpen;
      }
    } else {
      state.setup.activeDraftTeam = targetTeam;
    }
    return true;
  }

  function suppressDraftBlurBriefly() {
    state.suppressDraftBlurCommit = true;
    clearTimeout(state._suppressDraftBlurTimer);
    state._suppressDraftBlurTimer = setTimeout(() => {
      state.suppressDraftBlurCommit = false;
    }, 180);
  }

  function commitDraftSlotInput(
    teamIdx,
    inp,
    { announce = true, rerender = true, nextFocus = null, nextActiveTeam = null, explicitEnter = false } = {}
  ) {
    if (!inp || inp.dataset.committed === "1" || inp.dataset.cancelled === "1") {
      return false;
    }
    const raw = (inp.value || "").trim();
    if (!raw) return false;

    if (isEffectiveOfflineBank()) {
      const matchedBuiltIn = findBuiltInCategoryMatch(raw, {
        allowSingleFilterMatch: explicitEnter,
      });
      if (!matchedBuiltIn) {
        if (explicitEnter) {
          showToast("🛡️ Custom topics are disabled in Offline / Zero-Token Mode — click a built-in category below!");
        }
        inp.value = "";
        state.setup.categoryFilter = "";
        if (rerender) {
          renderCategoryGroupsOnly("");
        }
        return false;
      }
      inp.dataset.committed = "1";
      const deferAdvance = announce && !nextFocus && nextActiveTeam === null;
      const added = addCategoryPick(matchedBuiltIn, { targetTeamIdx: teamIdx, deferAdvance });
      if (added) {
        state.setup.categoryFilter = "";
        if (nextFocus && Number.isInteger(nextFocus.teamIdx)) {
          state.setup.activeDraftTeam = nextFocus.teamIdx;
          state.pendingDraftFocus = nextFocus;
        } else if (nextActiveTeam !== null && nextActiveTeam >= 0 && nextActiveTeam < state.setup.numTeams) {
          state.setup.activeDraftTeam = nextActiveTeam;
        }
        if (rerender) renderCategories();
        if (announce) speakCategorySelection(matchedBuiltIn, teamIdx);
        return true;
      }
      inp.value = "";
      inp.dataset.committed = "";
      state.setup.categoryFilter = "";
      if (rerender) renderCategoryGroupsOnly("");
      return false;
    }

    inp.dataset.committed = "1";

    const canonical = canonicalizeCategoryName(raw);
    const deferAdvance = announce && !nextFocus && nextActiveTeam === null;
    const added = addCategoryPick(canonical, { targetTeamIdx: teamIdx, deferAdvance });
    if (added) {
      state.setup.categoryFilter = "";
      if (nextFocus && Number.isInteger(nextFocus.teamIdx)) {
        state.setup.activeDraftTeam = nextFocus.teamIdx;
        state.pendingDraftFocus = nextFocus;
      } else if (nextActiveTeam !== null && nextActiveTeam >= 0 && nextActiveTeam < state.setup.numTeams) {
        state.setup.activeDraftTeam = nextActiveTeam;
      }
      if (rerender) {
        renderCategories();
      }
      if (announce) {
        speakCategorySelection(canonical, teamIdx);
      }
      return true;
    }

    // Duplicate or slots full — clear dead text & filter so the box stays clean
    inp.value = "";
    inp.dataset.committed = "";
    state.setup.categoryFilter = "";
    if (rerender) {
      renderCategoryGroupsOnly("");
    }
    return false;
  }

  function flushUncommittedDraftInputs({ announce = false } = {}) {
    const board = $("team-draft-board");
    if (!board) return false;
    let committedAny = false;
    board.querySelectorAll(".draft-slot-input").forEach((inp) => {
      const teamIdx = Number(inp.dataset.teamIdx);
      if (Number.isInteger(teamIdx) && inp.value.trim()) {
        if (commitDraftSlotInput(teamIdx, inp, { announce, rerender: false })) {
          committedAny = true;
        }
      }
    });
    return committedAny;
  }

  function removeCategoryPick(teamIdx, pickIdx) {
    cancelPendingDraftAdvance();
    state.setup.draftSummaryVisible = false;
    flushUncommittedDraftInputs({ announce: false });
    if (!state.setup.teamPicks[teamIdx]) return;
    state.setup.teamPicks[teamIdx].splice(pickIdx, 1);
    state.setup.activeDraftTeam = teamIdx;
    renderCategories();
  }

  function syncStep3NextButton() {
    const btn = $("btn-step3-next");
    if (!btn) return;
    const hasSelection = getSelectedCategories().length > 0;
    btn.disabled = !hasSelection;
    btn.title = hasSelection ? "" : "Select at least one category to continue";
    if (!hasSelection) {
      clearWizardNextStrobe(3);
    }
  }

  function renderTeamDraftBoard() {
    if (state.setup.step !== 3) return;
    syncTeamPicksArray();
    syncStep3NextButton();
    const board = $("team-draft-board");
    const announceNavBtn = $("btn-announce-cats");
    if (!board) return;
    board.innerHTML = "";
    const n = state.setup.numTeams;
    if (n <= 0) {
      if (announceNavBtn) announceNavBtn.classList.add("hidden");
      return;
    }

    const maxPicks = getMaxPicksPerTeam();
    const offlineOnly = isEffectiveOfflineBank();
    const teamMode = isTeamMode();
    const activeTeam = Math.max(0, Math.min(n - 1, Number(state.setup.activeDraftTeam) || 0));
    state.setup.activeDraftTeam = activeTeam;
    const spotlightRevealed = state.setup.draftSpotlightRevealed !== false;

    let totalPicks = 0;
    const targetTotal = n * maxPicks;
    for (let i = 0; i < n; i++) {
      totalPicks += (state.setup.teamPicks[i] || []).length;
    }
    const allTeamsComplete = targetTotal > 0 && totalPicks >= targetTotal;
    if (!allTeamsComplete) {
      state.setup.draftSummaryVisible = false;
    }
    const showSummary = Boolean(
      spotlightRevealed && allTeamsComplete && state.setup.draftSummaryVisible
    );

    if (announceNavBtn) {
      const btnTod = getTimeOfDay();
      announceNavBtn.textContent = `🎙️ Announce ${btnTod.possessiveTitle} Categories`;
      announceNavBtn.classList.toggle("hidden", !showSummary);
    }

    const spotlightKey = !spotlightRevealed
      ? "pending"
      : showSummary
        ? "summary"
        : String(activeTeam);
    const prevSpotlightTeam = board.dataset.spotlightTeam;
    const spotlightChanged =
      prevSpotlightTeam !== undefined && prevSpotlightTeam !== spotlightKey;
    board.dataset.spotlightTeam = spotlightKey;

    // 1. Slim Team Switcher Strip
    const switcher = document.createElement("div");
    switcher.className = "draft-switcher-strip";
    switcher.style.setProperty("--draft-team-count", String(n));
    switcher.setAttribute("role", "tablist");
    switcher.setAttribute("aria-label", teamMode ? "Teams" : "Players");

    for (let t = 0; t < n; t++) {
      const picks = state.setup.teamPicks[t] || [];
      const isDone = picks.length >= maxPicks;
      const isActive = spotlightRevealed && !showSummary && activeTeam === t;
      const teamName = (state.setup.teamNames[t] || "").trim() || (teamMode ? `Team ${t + 1}` : `Player ${t + 1}`);

      const pill = document.createElement("button");
      pill.type = "button";
      pill.className =
        "draft-team-pill" +
        (isActive ? " active" : "") +
        (isDone ? " complete" : "");
      pill.style.setProperty("--team-accent", getTeamAccent(t));
      pill.setAttribute("role", "tab");
      pill.setAttribute("aria-selected", String(isActive));
      pill.title = picks.length
        ? `${teamName}: ${picks.join(", ")} (click to edit)`
        : `Switch to ${teamName}`;

      pill.addEventListener("mousedown", () => {
        state.pendingDraftCardTeam = t;
      });
      pill.addEventListener("click", () => {
        state.pendingDraftCardTeam = null;
        audio.playSfx("button_click");
        const committed = flushUncommittedDraftInputs({ announce: true });
        cancelPendingDraftIntro();
        cancelPendingDraftAdvance();
        state.setup.draftSpotlightRevealed = true;
        state.setup.draftSummaryVisible = false;
        state.setup.activeDraftTeam = t;
        if (committed || state.setup.categoryFilter) {
          renderCategories();
        } else {
          renderTeamDraftBoard();
        }
      });

      const pillLeft = document.createElement("span");
      pillLeft.className = "draft-pill-left";
      if (hasAssignedMascot(t)) {
        const miniAvatar = document.createElement("img");
        miniAvatar.className = "draft-pill-avatar";
        miniAvatar.alt = `${teamName} mascot`;
        miniAvatar.dataset.teamAvatar = teamName;
        miniAvatar.src = getTeamIconUrl(teamName, false);
        pillLeft.appendChild(miniAvatar);
      }
      const pillName = document.createElement("span");
      pillName.className = "draft-pill-name";
      pillName.textContent = teamName;
      pillLeft.appendChild(pillName);

      const pillStatus = document.createElement("span");
      pillStatus.className = "draft-pill-status" + (isDone ? " done" : "");
      pillStatus.textContent = isDone
        ? `✓ ${picks.length}/${maxPicks}`
        : `${picks.length}/${maxPicks}`;

      pill.appendChild(pillLeft);
      pill.appendChild(pillStatus);
      switcher.appendChild(pill);
    }
    board.appendChild(switcher);

    if (!spotlightRevealed) {
      const waitingCard = document.createElement("div");
      waitingCard.className = "draft-spotlight-card is-waiting";
      const waitingInner = document.createElement("div");
      waitingInner.className = "draft-waiting-content";
      const waitingTitle = document.createElement("div");
      waitingTitle.className = "draft-waiting-title";
      waitingTitle.textContent = "🎙️ Category Draft";
      const waitingSub = document.createElement("div");
      waitingSub.className = "draft-waiting-sub";
      const tod = getTimeOfDay();
      const catWord = maxPicks === 1 ? "category" : "categories";
      waitingSub.textContent = `Each ${teamMode ? "team" : "player"} picks up to ${maxPicks} ${catWord} for ${tod.possessiveLower} shared pool…`;
      waitingInner.appendChild(waitingTitle);
      waitingInner.appendChild(waitingSub);
      waitingCard.appendChild(waitingInner);
      board.appendChild(waitingCard);
      return;
    }

    if (showSummary) {
      const summaryCard = document.createElement("div");
      summaryCard.className =
        "draft-spotlight-card draft-summary-card" +
        (spotlightChanged ? " spotlight-enter" : "");

      const header = document.createElement("div");
      header.className = "draft-summary-header";

      const tod = getTimeOfDay();
      const titleGroup = document.createElement("div");
      titleGroup.className = "draft-summary-title-group";
      const titleEl = document.createElement("div");
      titleEl.className = "draft-summary-title";
      titleEl.textContent = `${tod.possessiveTitle} Categories`;
      const subEl = document.createElement("div");
      subEl.className = "draft-summary-sub";
      subEl.textContent = `All ${totalPicks} locked in — click any ${teamMode ? "team" : "player"} above to edit`;
      titleGroup.appendChild(titleEl);
      titleGroup.appendChild(subEl);

      const pillsWrap = document.createElement("div");
      pillsWrap.className = "draft-summary-pills";
      for (let idx = 0; idx < n; idx++) {
        const teamPicks = state.setup.teamPicks[idx] || [];
        const ownerName =
          (state.setup.teamNames[idx] || "").trim() ||
          (teamMode ? `Team ${idx + 1}` : `Player ${idx + 1}`);
        for (const cat of teamPicks) {
          const catPill = document.createElement("span");
          catPill.className = "draft-summary-pill";
          catPill.style.setProperty("--team-accent", getTeamAccent(idx));
          catPill.textContent = cat;
          catPill.title = `${cat} — picked by ${ownerName}`;
          pillsWrap.appendChild(catPill);
        }
      }

      header.appendChild(titleGroup);
      summaryCard.appendChild(header);
      summaryCard.appendChild(pillsWrap);
      board.appendChild(summaryCard);
      return;
    }

    // 2. Single "On the Clock" Spotlight Bar (active team only)
    const t = activeTeam;
    const picks = state.setup.teamPicks[t] || [];
    const isTeamFull = picks.length >= maxPicks;
    const teamName = (state.setup.teamNames[t] || "").trim() || (teamMode ? `Team ${t + 1}` : `Player ${t + 1}`);
    const members = teamMode
      ? (state.setup.teamMembers?.[t] || []).map((m) => (m || "").trim()).filter(Boolean)
      : [];

    const spotlight = document.createElement("div");
    spotlight.className =
      "draft-spotlight-card" +
      (isTeamFull ? " complete" : "") +
      (spotlightChanged ? " spotlight-enter" : "");
    spotlight.style.setProperty("--team-accent", getTeamAccent(t));

    // Left: Enlarged Mascot + Identity
    const left = document.createElement("div");
    left.className = "draft-spotlight-left";

    if (hasAssignedMascot(t)) {
      const avatar = document.createElement("img");
      avatar.className = "draft-avatar draft-spotlight-avatar";
      avatar.alt = `${teamName} mascot`;
      avatar.title = "Click to zoom mascot";
      avatar.dataset.teamAvatar = teamName;
      avatar.src = getTeamIconUrl(teamName, false);
      avatar.addEventListener("click", (e) => {
        e.stopPropagation();
        openMascotZoom(teamName);
      });
      left.appendChild(avatar);
    }

    const identity = document.createElement("div");
    identity.className = "draft-spotlight-identity";

    const badgeRow = document.createElement("div");
    badgeRow.className = "draft-spotlight-badge-row";
    const clockBadge = document.createElement("span");
    clockBadge.className = "draft-clock-badge" + (isTeamFull ? " done" : "");
    if (allTeamsComplete) {
      clockBadge.textContent = "✓ ALL PICKS LOCKED";
    } else if (isTeamFull) {
      clockBadge.textContent = "✓ PICKS LOCKED";
    } else {
      const dot = document.createElement("span");
      dot.className = "draft-clock-dot";
      dot.setAttribute("aria-hidden", "true");
      clockBadge.appendChild(dot);
      clockBadge.appendChild(document.createTextNode("ON THE CLOCK"));
    }
    badgeRow.appendChild(clockBadge);
    if (!allTeamsComplete) {
      const progressPill = document.createElement("span");
      progressPill.className = "draft-progress-pill";
      progressPill.textContent = `${picks.length} of ${maxPicks} picked`;
      badgeRow.appendChild(progressPill);
    }
    identity.appendChild(badgeRow);

    const heading = document.createElement("div");
    heading.className = "draft-spotlight-heading";
    const nameEl = document.createElement("span");
    nameEl.className = "draft-team-name";
    nameEl.textContent = teamName;
    heading.appendChild(nameEl);
    if (members.length > 0) {
      const membersEl = document.createElement("span");
      membersEl.className = "draft-team-members";
      membersEl.textContent = `(${members.join(", ")})`;
      heading.appendChild(membersEl);
    }
    identity.appendChild(heading);

    const sub = document.createElement("div");
    sub.className = "draft-spotlight-sub";
    const catWord = maxPicks === 1 ? "category" : "categories";
    if (allTeamsComplete) {
      sub.textContent = `All ${totalPicks} categories locked in — click any ${teamMode ? "team" : "player"} above to swap, or click Next: Difficulty →`;
    } else if (isTeamFull) {
      sub.textContent = `All picks locked — click × to swap a category, or switch ${teamMode ? "teams" : "players"} above`;
    } else if (offlineOnly) {
      sub.textContent = `Pick ${maxPicks} built-in ${catWord} below or type to filter`;
    } else {
      sub.appendChild(document.createTextNode(`Pick ${maxPicks} below — or `));
      const customTip = document.createElement("span");
      customTip.className = "draft-custom-tip";
      customTip.textContent = "✨ type in a box to create a brand-new custom category!";
      sub.appendChild(customTip);
    }
    identity.appendChild(sub);

    left.appendChild(identity);
    spotlight.appendChild(left);

    // Right: Horizontal Pick Slots + Dice Roll
    const controls = document.createElement("div");
    controls.className = "draft-spotlight-controls";

    const slots = document.createElement("div");
    slots.className = "draft-slots" + (maxPicks >= 3 ? " draft-slots-3" : "");
    slots.style.setProperty("--draft-slot-count", String(maxPicks));

    for (let s = 0; s < maxPicks; s++) {
      const slot = document.createElement("div");
      if (picks[s]) {
        slot.className = "draft-slot filled";
        const label = document.createElement("span");
        label.className = "draft-slot-label";
        label.textContent = picks[s];
        label.title = picks[s];
        const rmBtn = document.createElement("button");
        rmBtn.type = "button";
        rmBtn.className = "draft-slot-remove";
        rmBtn.textContent = "×";
        rmBtn.title = `Remove ${picks[s]}`;
        rmBtn.addEventListener("mousedown", () => suppressDraftBlurBriefly());
        rmBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          audio.playSfx("button_click");
          removeCategoryPick(t, s);
        });
        slot.appendChild(label);
        slot.appendChild(rmBtn);
      } else {
        slot.className = "draft-slot empty";
        const inp = document.createElement("input");
        inp.type = "text";
        inp.className = "draft-slot-input";
        inp.dataset.teamIdx = String(t);
        inp.dataset.slotIdx = String(s);
        inp.placeholder = "Click or Type";
        inp.addEventListener("mousedown", (e) => {
          e.stopPropagation();
          state.pendingDraftFocus = { teamIdx: t, slotIdx: s };
        });
        inp.addEventListener("click", (e) => e.stopPropagation());
        inp.addEventListener("focus", () => {
          if (state.setup.activeDraftTeam !== t) {
            state.setup.activeDraftTeam = t;
          }
        });
        inp.addEventListener("input", () => {
          inp.dataset.committed = "";
          inp.dataset.cancelled = "";
          state.setup.categoryFilter = inp.value.trim().toLowerCase();
          renderCategoryGroupsOnly(state.setup.categoryFilter);
        });
        inp.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            const val = inp.value.trim();
            if (!val) return;
            audio.playSfx("button_click");
            state.pendingDraftFocus = null;
            state.pendingDraftCardTeam = null;
            commitDraftSlotInput(t, inp, { announce: true, rerender: true, explicitEnter: true });
          } else if (e.key === "Escape") {
            inp.dataset.cancelled = "1";
            inp.value = "";
            state.setup.categoryFilter = "";
            renderCategoryGroupsOnly("");
            inp.blur();
          }
        });
        inp.addEventListener("blur", () => {
          const nextFocus = state.pendingDraftFocus;
          const nextCardTeam = state.pendingDraftCardTeam;
          state.pendingDraftFocus = null;
          state.pendingDraftCardTeam = null;
          if (state.suppressDraftBlurCommit) return;
          if (inp.dataset.committed === "1" || inp.dataset.cancelled === "1") return;
          if (!inp.value.trim()) return;
          commitDraftSlotInput(t, inp, {
            announce: true,
            rerender: true,
            nextFocus,
            nextActiveTeam: nextCardTeam,
          });
        });
        slot.appendChild(inp);
      }
      slots.appendChild(slot);
    }

    const randBtn = document.createElement("button");
    randBtn.type = "button";
    randBtn.className = "draft-random-btn";
    randBtn.textContent = "🎲 Roll";
    randBtn.disabled = isTeamFull;
    randBtn.title = isTeamFull
      ? "All category slots are filled — remove a pick to roll again"
      : `Randomly fill remaining picks for ${teamName}`;
    randBtn.addEventListener("mousedown", () => suppressDraftBlurBriefly());
    randBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      audio.playSfx("button_click");
      cancelPendingDraftAdvance();
      flushUncommittedDraftInputs({ announce: false });
      const allCats = (state.categoriesData && state.categoriesData.all) || [];
      const available = allCats.filter((c) => !findCategoryOwner(c));
      const newlyPicked = [];
      while (state.setup.teamPicks[t].length < maxPicks && available.length > 0) {
        const pickIdx = Math.floor(Math.random() * available.length);
        const chosen = available.splice(pickIdx, 1)[0];
        state.setup.teamPicks[t].push(chosen);
        newlyPicked.push(chosen);
      }
      state.setup.activeDraftTeam = t;
      renderCategories();
      const quip = hostLine("randomFillQuips");
      const spoken = newlyPicked.length
        ? `${quip} ${formatRandomCategorySummary(teamName, newlyPicked)}.`
        : quip;
      speakCategorySelection(spoken, t);
    });

    controls.appendChild(slots);
    controls.appendChild(randBtn);
    spotlight.appendChild(controls);
    board.appendChild(spotlight);

    if (state.pendingDraftFocus) {
      const target = state.pendingDraftFocus;
      state.pendingDraftFocus = null;
      const exact = board.querySelector(
        `.draft-slot-input[data-team-idx="${target.teamIdx}"][data-slot-idx="${target.slotIdx}"]`
      );
      const fallback = board.querySelector(
        `.draft-slot-input[data-team-idx="${target.teamIdx}"]`
      );
      const toFocus = exact || fallback;
      if (toFocus) {
        setTimeout(() => toFocus.focus(), 0);
      }
    }
  }

  function getMascotHistoryKey(name) {
    const clean = (name || "Team").trim() || "Team";
    const theme = state.setup.mascotTheme || state.config?.settings?.mascot_theme || "vintage_pub";
    return `${clean.toLowerCase()}::${theme}`;
  }

  function getMascotHistory(name) {
    if (!state.teamIconHistory) state.teamIconHistory = {};
    const hKey = getMascotHistoryKey(name);
    if (!state.teamIconHistory[hKey]) {
      state.teamIconHistory[hKey] = { urls: [], entries: [], idx: -1 };
    }
    if (!Array.isArray(state.teamIconHistory[hKey].entries)) {
      state.teamIconHistory[hKey].entries = state.teamIconHistory[hKey].urls.map((u) => ({
        url: u,
        prompt: "",
        iconKind: "",
        iconId: "",
      }));
    }
    return state.teamIconHistory[hKey];
  }

  function updateHistoryNavForTeam(teamName) {
    const clean = (teamName || "").trim();
    if (!clean) return;
    const hist = getMascotHistory(clean);
    const key = clean.toLowerCase();
    document.querySelectorAll("[data-history-nav]").forEach((nav) => {
      if ((nav.dataset.historyNav || "").toLowerCase() === key) {
        nav.classList.toggle("hidden", hist.urls.length < 2);
      }
    });
  }

  function stepMascotHistory(teamIdx, delta) {
    const targetName = getSetupTeamDisplayName(teamIdx);
    const h = getMascotHistory(targetName);
    if (h.urls.length < 2) return;
    audio.playSfx("button_click");
    h.idx = (h.idx + delta + h.urls.length) % h.urls.length;
    if (state.setup.pendingMascotPrompts) {
      state.setup.pendingMascotPrompts[teamIdx] = false;
    }
    refreshTeamAvatarImgs(targetName);
    const chosen = h.entries?.[h.idx];
    if (chosen && chosen.iconId && (chosen.iconKind === "builtin" || chosen.iconKind === "cache")) {
      apiJson("/api/team-icons/assign", {
        method: "POST",
        body: JSON.stringify({
          team_name: targetName,
          builtin_id: chosen.iconKind === "builtin" ? chosen.iconId : null,
          cache_key: chosen.iconKind === "cache" ? chosen.iconId : null,
          prompt: chosen.prompt || "",
        }),
      }).catch(() => {});
    }
  }

  async function fetchAndStoreMascot(teamName, refresh = false, customPrompt = "") {
    const clean = (teamName || "Team").trim() || "Team";
    const promptClean = (customPrompt || "").trim();
    const theme = state.setup.mascotTheme || state.config?.settings?.mascot_theme || "vintage_pub";
    const key = clean.toLowerCase();
    if (!state.inFlightMascotFetches) state.inFlightMascotFetches = new Map();
    const inflightKey = `${key}::${theme}::${promptClean}`;
    if (!refresh && state.inFlightMascotFetches.has(inflightKey)) {
      return state.inFlightMascotFetches.get(inflightKey);
    }

    const ver = (state.teamIconVersions[key] || 0) + (refresh || promptClean ? 1 : 0);
    if (refresh || promptClean) state.teamIconVersions[key] = ver;
    let url = `/api/team-icon?name=${encodeURIComponent(clean)}&theme=${encodeURIComponent(theme)}&v=${ver}${refresh ? "&refresh=true" : ""}`;
    if (promptClean) {
      url += `&prompt=${encodeURIComponent(promptClean)}`;
    }
    const workPromise = (async () => {
      try {
        const res = await fetch(url);
        if (!res.ok) return null;
        const iconKind = (res.headers.get("X-Icon-Kind") || "").trim();
        const iconId = (res.headers.get("X-Icon-Id") || "").trim();
        const blob = await res.blob();
        const hist = getMascotHistory(clean);
        const currentEntry = hist.idx >= 0 ? hist.entries?.[hist.idx] : null;
        if (
          !refresh &&
          currentEntry &&
          iconId &&
          currentEntry.iconKind === iconKind &&
          currentEntry.iconId === iconId
        ) {
          refreshTeamAvatarImgs(clean);
          updateHistoryNavForTeam(clean);
          return currentEntry.url;
        }
        const blobUrl = URL.createObjectURL(blob);
        hist.urls.push(blobUrl);
        hist.entries.push({ url: blobUrl, prompt: promptClean, iconKind, iconId });
        hist.idx = hist.urls.length - 1;
        refreshTeamAvatarImgs(clean);
        updateHistoryNavForTeam(clean);
        return blobUrl;
      } catch (_) {
        return null;
      } finally {
        if (state.inFlightMascotFetches.get(inflightKey) === workPromise) {
          state.inFlightMascotFetches.delete(inflightKey);
        }
      }
    })();

    if (!refresh) {
      state.inFlightMascotFetches.set(inflightKey, workPromise);
    }
    return workPromise;
  }

  function getTeamIconUrl(name, refresh = false) {
    const clean = (name || "Team").trim() || "Team";
    if (!refresh) {
      const hist = getMascotHistory(clean);
      if (hist.idx >= 0 && hist.urls[hist.idx]) {
        return hist.urls[hist.idx];
      }
    }
    const key = clean.toLowerCase();
    const ver = state.teamIconVersions[key] || 0;
    const theme = state.setup.mascotTheme || state.config?.settings?.mascot_theme || "vintage_pub";
    return `/api/team-icon?name=${encodeURIComponent(clean)}&theme=${encodeURIComponent(theme)}&v=${ver}${refresh ? "&refresh=true" : ""}`;
  }

  function renderMascotZoomCandidate() {
    const ctx = state.mascotZoomCandidate;
    if (!ctx || !Array.isArray(ctx.list) || !ctx.list.length) return;
    const item = ctx.list[ctx.idx];
    if (!item) return;
    state.mascotZoomDeleteTarget = null;
    state.mascotZoomPreview = null;
    $("mascot-zoom-delete-actions")?.classList.add("hidden");
    $("mascot-zoom-preview-actions")?.classList.add("hidden");
    $("mascot-zoom-img").src = item.url;
    const nameEl = $("mascot-zoom-name");
    if (nameEl) {
      // Only show generic Studio Mascot character titles; keep saved mascots completely free of old team names
      const showLabel = Boolean(item.builtinId && item.label);
      nameEl.textContent = showLabel ? item.label : "";
      nameEl.classList.toggle("hidden", !showLabel);
    }
    const showNav = ctx.list.length > 1;
    $("btn-mascot-zoom-prev")?.classList.toggle("hidden", !showNav);
    $("btn-mascot-zoom-next")?.classList.toggle("hidden", !showNav);
    $("mascot-zoom-picker-actions")?.classList.remove("hidden");
    const hintEl = $("mascot-zoom-hint");
    if (hintEl) {
      hintEl.textContent = "Use ◀ / ▶ arrows to browse • Click outside or press ESC to go back";
    }
  }

  function closeMascotZoom() {
    state.mascotZoomCandidate = null;
    state.mascotZoomDeleteTarget = null;
    state.mascotZoomPreview = null;
    $("mascot-zoom-delete-actions")?.classList.add("hidden");
    $("mascot-zoom-preview-actions")?.classList.add("hidden");
    $("modal-mascot-zoom")?.classList.add("hidden");
    resumeTimerFromModal();
  }

  function openFunMascotPreviewZoom(previewData, teamIdx) {
    state.mascotZoomCandidate = null;
    state.mascotZoomSetupTeamIdx = null;
    state.mascotZoomDeleteTarget = null;
    state.mascotZoomPreview = {
      previewId: previewData.preview_id,
      teamName: previewData.team_name,
      theme: previewData.theme,
      dataUrl: previewData.data_url,
      teamIdx,
    };
    $("mascot-zoom-img").src = previewData.data_url;
    const nameEl = $("mascot-zoom-name");
    if (nameEl) {
      nameEl.textContent = previewData.team_name;
      nameEl.classList.remove("hidden");
    }
    $("btn-mascot-zoom-prev")?.classList.add("hidden");
    $("btn-mascot-zoom-next")?.classList.add("hidden");
    $("mascot-zoom-picker-actions")?.classList.add("hidden");
    $("mascot-zoom-setup-actions")?.classList.add("hidden");
    $("mascot-zoom-delete-actions")?.classList.add("hidden");
    $("mascot-zoom-preview-actions")?.classList.remove("hidden");
    const saveBtn = $("btn-mascot-zoom-save-preview");
    const regenBtn = $("btn-mascot-zoom-regen-preview");
    if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.textContent = "💾 Save Mascot";
    }
    if (regenBtn) {
      regenBtn.disabled = false;
      regenBtn.textContent = "🔄 Regenerate";
    }
    const hintEl = $("mascot-zoom-hint");
    if (hintEl) {
      hintEl.textContent = "Preview only — click Save Mascot to add to Mascot Studio, or Regenerate for another take";
    }
    $("modal-mascot-zoom").classList.remove("hidden");
  }

  async function generateFunMascotPreview(funName, teamIdx) {
    const cleanName = (funName || "").trim();
    if (!cleanName) return;
    if (isZeroTokenMode()) {
      showToast("🛡️ Switch off Zero-Token Mode in ⚙️ Settings to generate new AI mascots.");
      return;
    }
    const actionBtn = $("btn-mascot-fun-action");
    const regenBtn = $("btn-mascot-zoom-regen-preview");
    const saveBtn = $("btn-mascot-zoom-save-preview");
    const statusEl = $("mascot-fun-status");
    if (actionBtn) {
      actionBtn.disabled = true;
      actionBtn.textContent = "✨ Generating...";
    }
    if (regenBtn) {
      regenBtn.disabled = true;
      regenBtn.textContent = "⏳ Generating...";
    }
    if (saveBtn) saveBtn.disabled = true;
    if (statusEl) {
      statusEl.textContent = `Generating AI mascot preview for "${cleanName}"...`;
    }
    try {
      const theme = state.setup.mascotTheme || state.config?.settings?.mascot_theme || "vintage_pub";
      const preview = await apiJson("/api/mascots/preview", {
        method: "POST",
        body: JSON.stringify({ team_name: cleanName, theme }),
      });
      audio.playSfx("button_click");
      openFunMascotPreviewZoom(preview, teamIdx);
    } catch (err) {
      showToast(`⚠️ ${err.message}`);
      if (statusEl) statusEl.textContent = `Error: ${err.message}`;
      if (regenBtn) {
        regenBtn.disabled = false;
        regenBtn.textContent = "🔄 Regenerate";
      }
      if (saveBtn) saveBtn.disabled = false;
    } finally {
      syncFunWorkshopControls();
    }
  }

  async function saveFunMascotPreview() {
    const preview = state.mascotZoomPreview;
    if (!preview?.previewId) return;
    const saveBtn = $("btn-mascot-zoom-save-preview");
    const regenBtn = $("btn-mascot-zoom-regen-preview");
    if (saveBtn) {
      saveBtn.disabled = true;
      saveBtn.textContent = "Saving...";
    }
    if (regenBtn) regenBtn.disabled = true;
    try {
      await apiJson("/api/mascots/save-preview", {
        method: "POST",
        body: JSON.stringify({ preview_id: preview.previewId }),
      });
      audio.playSfx("button_click");
      state.mascotLibraryCache = null;
      const savedName = preview.teamName;
      const teamIdx = preview.teamIdx;
      const key = savedName.toLowerCase();
      state.teamIconVersions[key] = (state.teamIconVersions[key] || 0) + 1;
      if (state.teamIconHistory?.[key]) {
        delete state.teamIconHistory[key];
      }
      refreshTeamAvatarImgs(savedName);
      closeMascotZoom();
      showToast(`💾 Saved mascot for "${savedName}"!`);
      await openMascotPickerModal(teamIdx, { preserveFunSelection: savedName });
    } catch (err) {
      if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.textContent = "💾 Save Mascot";
      }
      if (regenBtn) regenBtn.disabled = false;
      showToast(`⚠️ Could not save mascot: ${err.message}`);
    }
  }

  function buildFunNameSavedLookup(lib, candidateList) {
    const savedMap = new Map();
    const candidateIdxByCacheKey = new Map();
    (candidateList || []).forEach((cand, idx) => {
      if (cand.cacheKey && !candidateIdxByCacheKey.has(cand.cacheKey)) {
        candidateIdxByCacheKey.set(cand.cacheKey, idx);
      }
    });
    const assignments = lib?.assignments || {};
    (lib?.saved || []).forEach((item) => {
      const lower = (item.name || "").trim().toLowerCase();
      if (lower && FUN_TEAM_MASCOT_MAP[lower] && !savedMap.has(lower)) {
        savedMap.set(lower, {
          cacheKey: item.cache_key,
          url: item.url,
          candidateIdx: candidateIdxByCacheKey.get(item.cache_key) ?? -1,
        });
      }
    });
    FUN_TEAM_NAMES.forEach((name) => {
      const lower = name.toLowerCase();
      if (savedMap.has(lower)) return;
      const norm = lower.replace(/^the\s+/, "").replace(/[^a-z0-9\s]+/g, " ").replace(/\s+/g, " ").trim();
      const cKey = assignments[lower] || assignments[norm] || "";
      if (cKey && candidateIdxByCacheKey.has(cKey)) {
        const candIdx = candidateIdxByCacheKey.get(cKey);
        savedMap.set(lower, {
          cacheKey: cKey,
          url: candidateList[candIdx].url,
          candidateIdx: candIdx,
        });
      }
    });
    return savedMap;
  }

  function syncFunWorkshopControls() {
    const selectEl = $("mascot-fun-select");
    const actionBtn = $("btn-mascot-fun-action");
    const nextBtn = $("btn-mascot-fun-next");
    const statusEl = $("mascot-fun-status");
    if (!selectEl || !actionBtn) return;

    const selectedName = selectEl.value || "";
    const lookup = state.mascotStudioFunLookup || new Map();
    const hit = lookup.get(selectedName.toLowerCase()) || null;
    const zeroToken = isZeroTokenMode();
    const missingCount = FUN_TEAM_NAMES.filter((n) => !lookup.has(n.toLowerCase())).length;

    if (nextBtn) {
      nextBtn.disabled = missingCount === 0;
    }
    if (hit) {
      actionBtn.disabled = false;
      actionBtn.textContent = "👁️ View Mascot";
      actionBtn.title = `Inspect or delete the saved mascot for ${selectedName}`;
      if (statusEl) {
        statusEl.textContent = `☑ "${selectedName}" already has a saved mascot — select it or click View Mascot to inspect or delete.`;
      }
    } else {
      actionBtn.disabled = zeroToken || !selectedName;
      actionBtn.textContent = "✨ Generate Mascot";
      actionBtn.title = zeroToken
        ? "Switch off Zero-Token Mode in ⚙️ Settings to generate new mascots"
        : `Generate a new AI mascot preview for ${selectedName}`;
      if (statusEl) {
        statusEl.textContent = zeroToken
          ? `☐ "${selectedName}" has no saved mascot yet. Switch to Live AI Mode in ⚙️ Settings to generate.`
          : `☐ "${selectedName}" has no saved mascot yet — click Generate Mascot to preview before saving.`;
      }
    }
  }

  function renderFunMascotWorkshop(lib, candidateList, teamIdx, preserveFunSelection = null) {
    const selectEl = $("mascot-fun-select");
    const progressEl = $("mascot-fun-progress");
    if (!selectEl) return;

    const lookup = buildFunNameSavedLookup(lib, candidateList);
    state.mascotStudioCandidates = candidateList;
    state.mascotStudioFunLookup = lookup;
    state.mascotStudioTeamIdx = teamIdx;

    const prevValue = preserveFunSelection || selectEl.value || "";
    selectEl.innerHTML = "";
    let coveredCount = 0;
    let firstMissing = "";
    FUN_TEAM_NAMES.forEach((name) => {
      const hasSaved = lookup.has(name.toLowerCase());
      if (hasSaved) coveredCount += 1;
      else if (!firstMissing) firstMissing = name;
      const opt = document.createElement("option");
      opt.value = name;
      opt.textContent = `${hasSaved ? "☑" : "☐"} ${name}`;
      selectEl.appendChild(opt);
    });

    if (prevValue && FUN_TEAM_NAMES.includes(prevValue)) {
      selectEl.value = prevValue;
    } else if (firstMissing) {
      selectEl.value = firstMissing;
    } else if (FUN_TEAM_NAMES.length) {
      selectEl.value = FUN_TEAM_NAMES[0];
    }

    if (progressEl) {
      progressEl.textContent = `${coveredCount} / ${FUN_TEAM_NAMES.length} covered`;
    }
    syncFunWorkshopControls();
  }

  function openSavedFunMascot(funName) {
    const lookup = state.mascotStudioFunLookup;
    const candidates = state.mascotStudioCandidates;
    if (!lookup || !candidates) return false;
    const hit = lookup.get((funName || "").toLowerCase());
    if (!hit || hit.candidateIdx < 0) return false;
    const teamIdx = state.mascotStudioTeamIdx ?? (state.mascotPickerTeamIdx || 0);
    const teamName = getSetupTeamDisplayName(teamIdx);
    audio.playSfx("button_click");
    openMascotZoom(teamName, hit.url, {
      list: candidates,
      idx: hit.candidateIdx,
      teamIdx,
    });
    return true;
  }

  function openMascotDeleteConfirm(item, teamIdx) {
    state.mascotZoomSetupTeamIdx = null;
    state.mascotZoomDeleteTarget = {
      builtinId: item.builtinId || null,
      cacheKey: item.cacheKey || null,
      label: item.label || "",
      url: item.url,
      teamIdx,
    };
    $("mascot-zoom-img").src = item.url;
    const nameEl = $("mascot-zoom-name");
    if (nameEl) {
      nameEl.textContent = item.builtinId && item.label
        ? `Delete "${item.label}"?`
        : "Delete this saved mascot?";
      nameEl.classList.remove("hidden");
    }
    $("btn-mascot-zoom-prev")?.classList.add("hidden");
    $("btn-mascot-zoom-next")?.classList.add("hidden");
    state.mascotZoomPreview = null;
    $("mascot-zoom-picker-actions")?.classList.add("hidden");
    $("mascot-zoom-setup-actions")?.classList.add("hidden");
    $("mascot-zoom-preview-actions")?.classList.add("hidden");
    $("mascot-zoom-delete-actions")?.classList.remove("hidden");
    const confirmBtn = $("btn-mascot-zoom-confirm-delete");
    if (confirmBtn) {
      confirmBtn.disabled = false;
      confirmBtn.textContent = "🗑️ Confirm Delete";
    }
    const hintEl = $("mascot-zoom-hint");
    if (hintEl) {
      hintEl.textContent = "Confirm to remove this mascot from Mascot Studio, or Cancel to go back";
    }
    $("modal-mascot-zoom").classList.remove("hidden");
  }

  async function confirmMascotZoomDelete() {
    const target = state.mascotZoomDeleteTarget;
    if (!target) return;
    const confirmBtn = $("btn-mascot-zoom-confirm-delete");
    if (confirmBtn) {
      confirmBtn.disabled = true;
      confirmBtn.textContent = "Deleting...";
    }
    try {
      const endpoint = target.builtinId
        ? `/api/mascots/builtin/${encodeURIComponent(target.builtinId)}`
        : `/api/mascots/cached/${encodeURIComponent(target.cacheKey)}`;
      await apiJson(endpoint, { method: "DELETE" });
      audio.playSfx("button_click");
      state.mascotLibraryCache = null;
      const teamIdx = target.teamIdx;
      const ctx = state.mascotZoomCandidate;
      if (ctx && Array.isArray(ctx.list)) {
        ctx.list.splice(ctx.idx, 1);
        if (ctx.list.length > 0) {
          ctx.idx = Math.min(ctx.idx, ctx.list.length - 1);
          renderMascotZoomCandidate();
        } else {
          closeMascotZoom();
        }
      } else {
        closeMascotZoom();
      }

      // Bust cached avatar versions so any team using the deleted mascot refreshes cleanly
      for (let i = 0; i < (state.setup.numTeams || 0); i++) {
        const name = getSetupTeamDisplayName(i);
        const key = name.toLowerCase();
        state.teamIconVersions[key] = (state.teamIconVersions[key] || 0) + 1;
        if (state.teamIconHistory?.[key]) {
          delete state.teamIconHistory[key];
        }
        refreshTeamAvatarImgs(name);
      }
      renderTeamInputs();
      renderTeamDraftBoard();
      showToast(
        target.builtinId && target.label
          ? `🗑️ Removed "${target.label}" from Mascot Studio`
          : "🗑️ Deleted saved mascot"
      );
      await openMascotPickerModal(teamIdx);
    } catch (err) {
      if (confirmBtn) {
        confirmBtn.disabled = false;
        confirmBtn.textContent = "🗑️ Confirm Delete";
      }
      showToast(`⚠️ Could not delete mascot: ${err.message}`);
    }
  }

  function stepMascotZoomCandidate(delta) {
    const ctx = state.mascotZoomCandidate;
    if (!ctx || !Array.isArray(ctx.list) || ctx.list.length < 2) return;
    audio.playSfx("button_click");
    ctx.idx = (ctx.idx + delta + ctx.list.length) % ctx.list.length;
    renderMascotZoomCandidate();
  }

  async function acceptMascotZoomCandidate() {
    const ctx = state.mascotZoomCandidate;
    if (!ctx || !Array.isArray(ctx.list)) return;
    const item = ctx.list[ctx.idx];
    if (!item) return;
    audio.playSfx("button_click");
    if (item.builtinId || item.cacheKey) {
      state.setup.mascotPrompts[ctx.teamIdx] = "";
      const rowInp = document.querySelector(`.team-mascot-prompt-input[data-team-idx="${ctx.teamIdx}"]`);
      if (rowInp) rowInp.value = "";
      if ($("mascot-custom-prompt")) $("mascot-custom-prompt").value = "";
    }
    closeMascotZoom();
    await assignPickedMascot(ctx.teamIdx, {
      builtinId: item.builtinId || null,
      cacheKey: item.cacheKey || null,
      label: item.builtinId ? item.label || "" : "",
    });
  }

  function openMascotZoom(teamName, imgSrc = "", pickerContext = null) {
    state.mascotZoomDeleteTarget = null;
    state.mascotZoomPreview = null;
    $("mascot-zoom-delete-actions")?.classList.add("hidden");
    $("mascot-zoom-preview-actions")?.classList.add("hidden");
    if (pickerContext && Array.isArray(pickerContext.list) && pickerContext.list.length) {
      state.mascotZoomSetupTeamIdx = null;
      $("mascot-zoom-setup-actions")?.classList.add("hidden");
      state.mascotZoomCandidate = {
        list: pickerContext.list,
        idx: Math.max(0, Math.min(pickerContext.idx || 0, pickerContext.list.length - 1)),
        teamIdx: pickerContext.teamIdx ?? (state.mascotPickerTeamIdx || 0),
      };
      renderMascotZoomCandidate();
      $("modal-mascot-zoom").classList.remove("hidden");
      return;
    }

    state.mascotZoomCandidate = null;
    const hasSetupTeam = Number.isInteger(pickerContext?.setupTeamIdx);
    state.mascotZoomSetupTeamIdx = hasSetupTeam ? pickerContext.setupTeamIdx : null;
    const clean = (teamName || "Team").trim() || "Team";
    const safeSrc = imgSrc && !imgSrc.includes("refresh=true") ? imgSrc : getTeamIconUrl(clean, false);
    $("mascot-zoom-img").src = safeSrc;
    const zoomNameEl = $("mascot-zoom-name");
    if (zoomNameEl) {
      zoomNameEl.textContent = clean;
      zoomNameEl.classList.remove("hidden");
    }
    $("btn-mascot-zoom-prev")?.classList.add("hidden");
    $("btn-mascot-zoom-next")?.classList.add("hidden");
    $("mascot-zoom-picker-actions")?.classList.add("hidden");
    $("mascot-zoom-setup-actions")?.classList.toggle("hidden", !hasSetupTeam);
    const hintEl = $("mascot-zoom-hint");
    if (hintEl) hintEl.textContent = "Click anywhere or press ESC to close";
    pauseTimerForModal();
    $("modal-mascot-zoom").classList.remove("hidden");
  }

  async function assignPickedMascot(teamIdx, { builtinId = null, cacheKey = null, label = "" } = {}) {
    const teamName = getSetupTeamDisplayName(teamIdx);
    const statusEl = $("mascot-picker-status");
    if (statusEl) statusEl.textContent = "Applying mascot...";
    try {
      await apiJson("/api/team-icons/assign", {
        method: "POST",
        body: JSON.stringify({
          team_name: teamName,
          builtin_id: builtinId,
          cache_key: cacheKey,
        }),
      });
      const key = teamName.toLowerCase();
      state.teamIconVersions[key] = (state.teamIconVersions[key] || 0) + 1;
      if (state.setup.pendingMascotPrompts) {
        state.setup.pendingMascotPrompts[teamIdx] = false;
      }
      state.setup.assignedMascots[teamIdx] = true;
      state.mascotsGenerated = true;
      updateTeamActionLabels();
      const newUrl = await fetchAndStoreMascot(teamName, false);
      if (newUrl && $("mascot-picker-preview")) {
        $("mascot-picker-preview").src = newUrl;
      }
      renderTeamInputs();
      renderTeamDraftBoard();
      showToast(
        label
          ? `🎨 Mascot set to ${label} for ${teamName}!`
          : `🎨 Mascot updated for ${teamName}!`
      );
      $("modal-mascot-picker")?.classList.add("hidden");
    } catch (err) {
      if (statusEl) statusEl.textContent = `Error: ${err.message}`;
    }
  }

  function syncMascotStudioModalMode() {
    const zeroToken = isZeroTokenMode();
    const promptInput = $("mascot-custom-prompt");
    const genBtn = $("btn-mascot-custom-gen");
    const statusEl = $("mascot-picker-status");
    if (promptInput) {
      promptInput.disabled = zeroToken;
      promptInput.placeholder = zeroToken
        ? "Custom AI descriptions require Live AI Mode — browse Mascot Studio below"
        : "e.g., friendly bearded man in sunglasses, tuxedo cat...";
    }
    if (genBtn) {
      genBtn.textContent = zeroToken ? "🔀 Shuffle" : "✨ Generate";
      genBtn.title = zeroToken
        ? "Shuffle next studio mascot (Zero-Token Mode)"
        : "Generate custom AI mascot from description";
    }
    if (statusEl && !statusEl.dataset.busy) {
      statusEl.textContent = zeroToken
        ? "Browse Mascot Studio below — click any mascot to preview large & select."
        : "Click any mascot below to inspect it large before selecting, or describe your own.";
    }
    syncFunWorkshopControls();
  }

  async function openMascotPickerModal(teamIdx, { preserveFunSelection = null } = {}) {
    state.mascotPickerTeamIdx = teamIdx;
    const teamName = getSetupTeamDisplayName(teamIdx);
    const modal = $("modal-mascot-picker");
    if (!modal) return;
    $("mascot-picker-title").textContent = `Mascot Studio — ${teamName}`;
    const previewEl = $("mascot-picker-preview");
    if (previewEl) {
      if (hasAssignedMascot(teamIdx)) {
        previewEl.src = getTeamIconUrl(teamName, false);
      } else {
        previewEl.removeAttribute("src");
      }
    }
    $("mascot-custom-prompt").value = state.setup.mascotPrompts[teamIdx] || "";
    if ($("mascot-picker-status")) delete $("mascot-picker-status").dataset.busy;
    syncMascotStudioModalMode();
    modal.classList.remove("hidden");

    const builtinGrid = $("mascot-builtin-grid");
    const savedGrid = $("mascot-saved-grid");
    const savedSec = $("mascot-saved-section");
    if (builtinGrid) builtinGrid.innerHTML = `<div class="muted">Loading mascot studio...</div>`;

    try {
      const lib = await apiJson("/api/mascots/library");
      const builtins = lib.builtins || [];
      const savedList = lib.saved || [];
      const candidateList = [
        ...builtins.map((item) => ({
          builtinId: item.id,
          cacheKey: null,
          label: item.label,
          url: item.url,
        })),
        ...savedList.map((item) => ({
          builtinId: null,
          cacheKey: item.cache_key,
          label: "",
          url: item.url,
        })),
      ];

      const builtinSec = $("mascot-builtin-section");
      const builtinTitle = $("mascot-builtin-title");
      if (builtinSec) {
        builtinSec.classList.toggle("hidden", builtins.length === 0);
      }
      if (builtinTitle) {
        builtinTitle.textContent = `🎭 ${builtins.length} Studio Mascot${builtins.length === 1 ? "" : "s"} (Click to Preview Large & Select)`;
      }

      if (builtinGrid) {
        builtinGrid.innerHTML = "";
        builtins.forEach((item, bIdx) => {
          const tile = document.createElement("button");
          tile.type = "button";
          tile.className = "mascot-choice-tile";
          tile.innerHTML = `<img src="${escapeHtml(item.url)}" alt="${escapeHtml(item.label)}" loading="lazy" /><span class="mascot-choice-label">${escapeHtml(item.label)}</span>`;
          tile.addEventListener("click", () => {
            audio.playSfx("button_click");
            openMascotZoom(teamName, item.url, {
              list: candidateList,
              idx: bIdx,
              teamIdx,
            });
          });
          builtinGrid.appendChild(tile);
        });
      }

      if (savedGrid && savedSec) {
        savedSec.classList.toggle("hidden", savedList.length === 0);
        savedGrid.innerHTML = "";
        savedList.forEach((item, sIdx) => {
          const tile = document.createElement("button");
          tile.type = "button";
          tile.className = "mascot-choice-tile mascot-saved-tile";
          tile.title = "Click to preview full screen";
          tile.innerHTML = `<img src="${escapeHtml(item.url)}" alt="Saved mascot" loading="lazy" />`;
          tile.addEventListener("click", () => {
            audio.playSfx("button_click");
            openMascotZoom(teamName, item.url, {
              list: candidateList,
              idx: builtins.length + sIdx,
              teamIdx,
            });
          });
          savedGrid.appendChild(tile);
        });
      }
      renderFunMascotWorkshop(lib, candidateList, teamIdx, preserveFunSelection);
    } catch (err) {
      if (builtinGrid) {
        builtinGrid.innerHTML = `<div class="muted">Could not load mascot library: ${escapeHtml(err.message)}</div>`;
      }
      if (savedGrid) savedGrid.innerHTML = "";
      if (savedSec) savedSec.classList.add("hidden");
    }
  }

  function buildSetupTeamIconItems() {
    const items = [];
    for (let i = 0; i < state.setup.numTeams; i++) {
      items.push({
        teamIdx: i,
        name: getSetupTeamDisplayName(i),
        prompt: (state.setup.mascotPrompts[i] || "").trim(),
        hasPendingPrompt: Boolean(state.setup.pendingMascotPrompts?.[i]),
      });
    }
    return items;
  }

  function refreshTeamAvatarImgs(teamName) {
    const clean = (teamName || "").trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    document.querySelectorAll("[data-team-avatar]").forEach((img) => {
      if ((img.dataset.teamAvatar || "").toLowerCase() === key) {
        img.src = getTeamIconUrl(clean, false);
      }
    });
  }

  async function triggerTeamIconPrefetch(teamEntries, force = false) {
    const normalizedItems = (teamEntries || [])
      .map((entry, idx) =>
        typeof entry === "string"
          ? { teamIdx: idx, name: entry.trim(), prompt: "", hasPendingPrompt: false }
          : {
              teamIdx: Number.isInteger(entry?.teamIdx) ? entry.teamIdx : idx,
              name: (entry?.name || "").trim(),
              prompt: (entry?.prompt || "").trim(),
              hasPendingPrompt: Boolean(entry?.hasPendingPrompt),
            }
      )
      .filter((item) => item.name);
    if (!normalizedItems.length) return;

    const theme = state.setup.mascotTheme || state.config?.settings?.mascot_theme || "vintage_pub";
    const itemsToFetch = force
      ? normalizedItems
      : normalizedItems.filter((item) => {
          const inflightKey = `${item.name.toLowerCase()}::${theme}::${item.prompt}`;
          if (state.inFlightMascotFetches?.has(inflightKey)) {
            return false;
          }
          const hist = getMascotHistory(item.name);
          return hist.urls.length === 0 || item.hasPendingPrompt;
        });

    if (!itemsToFetch.length) {
      normalizedItems.forEach((item) => {
        refreshTeamAvatarImgs(item.name);
        updateHistoryNavForTeam(item.name);
      });
      return;
    }

    if (force) {
      itemsToFetch.forEach((item) => {
        const key = item.name.toLowerCase();
        state.teamIconVersions[key] = (state.teamIconVersions[key] || 0) + 1;
      });
    }
    try {
      const res = await apiJson("/api/team-icons/generate", {
        method: "POST",
        body: JSON.stringify({
          items: itemsToFetch.map(({ name, prompt }) => ({ name, prompt })),
          force,
          theme,
        }),
      });
      await Promise.all(
        itemsToFetch.map(async (item) => {
          if (state.setup.pendingMascotPrompts) {
            state.setup.pendingMascotPrompts[item.teamIdx] = false;
          }
          await fetchAndStoreMascot(item.name, false, item.prompt);
        })
      );
      normalizedItems.forEach((item) => {
        if (!itemsToFetch.includes(item)) {
          refreshTeamAvatarImgs(item.name);
          updateHistoryNavForTeam(item.name);
        }
      });
      if (res.icons?.some((item) => item.source === "ai" || item.source === "builtin")) {
        state.mascotsGenerated = true;
        updateTeamActionLabels();
      }
      if (force && res.icons?.length) {
        const usedAi = res.icons.some((item) => item.source === "ai");
        showToast(
          isZeroTokenMode()
            ? "🛡️ Zero-Token Mode active — using saved & studio mascots (0 API tokens)"
            : usedAi
            ? "✨ Custom AI team mascots generated!"
            : "🛡️ Broadcast team emblems updated (add Gemini key in ⚙️ Settings for AI artwork)"
        );
      }
    } catch (_) {}
  }

  function isZeroTokenMode() {
    return Boolean(state.config?.settings?.zero_token_mode);
  }

  function isEffectiveOfflineBank() {
    return Boolean(state.setup.useDefaultBank || isZeroTokenMode());
  }

  function updateCategoryDraftOfflineLock() {
    const zeroToken = isZeroTokenMode();
    const offlineBank = isEffectiveOfflineBank();

    // Strip any previously typed custom (non-built-in) picks from team slots while in Offline / Zero-Token Mode
    if (offlineBank && (state.categoriesData.all || []).length > 0) {
      let strippedAny = false;
      for (let t = 0; t < state.setup.teamPicks.length; t++) {
        const before = state.setup.teamPicks[t] || [];
        const kept = before.filter((c) => isBuiltInCategory(c));
        if (kept.length !== before.length) {
          state.setup.teamPicks[t] = kept;
          strippedAny = true;
        }
      }
      if (strippedAny && state.setup.step === 3) {
        renderTeamDraftBoard();
      }
    }

    const workspace = $("category-draft-workspace");
    if (workspace) {
      workspace.classList.remove("offline-locked");
      workspace.classList.toggle("offline-builtin-only", offlineBank);
      workspace.inert = false;
      workspace.setAttribute("aria-disabled", "false");
      workspace.querySelectorAll("input, button").forEach((el) => {
        el.disabled = false;
      });
    }

    const customRow = $("custom-cats-row");
    if (customRow && offlineBank) {
      customRow.classList.add("hidden");
    }
  }

  function updateZeroTokenUi() {
    const active = isZeroTokenMode();
    const pill = $("zero-token-pill");
    if (pill) pill.classList.toggle("hidden", !active);

    const defaultBankToggle = $("toggle-default-bank");
    if (defaultBankToggle) {
      defaultBankToggle.checked = active ? true : Boolean(state.setup.useDefaultBank);
      defaultBankToggle.disabled = active;
      defaultBankToggle.title = active
        ? "Managed by Zero-Token Mode (turn off in ⚙️ Settings or top bar)"
        : "";
    }

    const teamList = $("team-names-list");
    if (teamList) {
      teamList.classList.toggle("zero-token-cards", active);
      teamList.querySelectorAll(".avatar-reroll-badge").forEach((btn) => {
        btn.textContent = active ? "🔀" : "🎨";
        const label = active ? "Shuffle next studio mascot" : "Generate new AI mascot";
        btn.title = label;
        btn.setAttribute("aria-label", label);
      });
    }
    updateTeamActionLabels();
    syncMascotStudioModalMode();
    updateCategoryDraftOfflineLock();
    renderStep1ShowPreview();
    renderLaunchSummary();
    updateLlmSummaryPill();
    updateFallbackBanner();
    handleSetupConfigChangedOnLateSteps();
  }

  async function handleZeroTokenPillClick() {
    if (!isZeroTokenMode()) return;
    if (
      !confirm(
        "Turn off Zero-Token Mode and re-enable live AI questions, mascots, and voices?"
      )
    ) {
      return;
    }
    try {
      const updated = await apiJson("/api/config", {
        method: "POST",
        body: JSON.stringify({ zero_token_mode: false }),
      });
      state.config = updated;
      audio.prefetched.clear();
      updateZeroTokenUi();
      showToast("✨ Live AI re-enabled (Zero-Token Mode off)", 3200);
    } catch (err) {
      showToast(`Could not disable Zero-Token Mode: ${err.message}`, 3500);
    }
  }

  function formatModelDisplayName(modelId) {
    const raw = (modelId || "").trim();
    if (!raw) return "Gemini 4 Hydrogen";
    return raw
      .split("-")
      .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ""))
      .join(" ");
  }

  function renderStep1ShowPreview() {
    syncBroadcastStepAvailability();
    renderBroadcastPreview();
  }

  function renderBroadcastPreview() {
    const preview = $("broadcast-preview-card");
    if (!preview) return;
    const s = state.setup;
    const activeCount = Math.max(1, s.numTeams || 0);
    const regularQuestions = s.numRounds * activeCount;
    const totalQuestions = regularQuestions + 1;
    const secPerTurn = s.timerSeconds > 0 ? s.timerSeconds + 20 : 45;
    const estMinutes = Math.max(3, Math.round((totalQuestions * secPerTurn) / 60));
    const cfg = state.config?.settings;
    const zeroToken = isZeroTokenMode();
    const useOfflineBank = !zeroToken && Boolean(s.useDefaultBank);
    const isOfflineMode = zeroToken || useOfflineBank;

    const rawModel =
      cfg?.primary_provider === "mistral"
        ? cfg.mistral_model
        : cfg?.gemini_model || "gemini-4-hydrogen";
    const engineLabel = zeroToken
      ? "🛡️ Zero-Token Bank"
      : useOfflineBank
        ? "📦 Offline Bank"
        : `✦ ${formatModelDisplayName(rawModel)}`;
    const enginePillClass = zeroToken
      ? "broadcast-engine-pill is-zero"
      : useOfflineBank
        ? "broadcast-engine-pill is-bank"
        : "broadcast-engine-pill";

    const formatDotColors = {
      standard: "#38bdf8",
      multiple_choice: "#a78bfa",
      three_clue: "#fbbf24",
      two_truths_lie: "#34d399",
      rapid_fire_blitz: "#fb923c",
      closest_guess: "#22d3ee",
    };
    const selectedFormats = getSelectedFormats();
    const formatDotsHtml = selectedFormats
      .map(
        (fmt) =>
          `<span class="bchip-dot" style="background:${formatDotColors[fmt] || "#38bdf8"};color:${formatDotColors[fmt] || "#38bdf8"}"></span>`
      )
      .join("");
    const formatPillsHtml = selectedFormats
      .map((fmt) => {
        const accent = formatDotColors[fmt] || "#38bdf8";
        const label = QUESTION_FORMAT_LABELS[fmt] || fmt;
        return `<span class="broadcast-fmt-pill" style="--pill-accent:${accent}"><span class="broadcast-fmt-dot" aria-hidden="true"></span>${escapeHtml(label)}</span>`;
      })
      .join("");

    const diffOrder = ["Easy", "Medium", "Hard"];
    const diffStars = { Easy: "⭐", Medium: "⭐⭐", Hard: "⭐⭐⭐" };
    const selectedDiffs = diffOrder.filter((d) => s.difficulties.has(d));
    const diffPillsHtml = (selectedDiffs.length ? selectedDiffs : ["Medium"])
      .map(
        (d) => `<span class="broadcast-diff-pill">${diffStars[d] || "⭐"} ${escapeHtml(d)}</span>`
      )
      .join("");

    const offlineOnly = isEffectiveOfflineBank();
    const catEntries = [];
    const seenCats = new Set();
    for (let t = 0; t < activeCount; t++) {
      const picks = Array.isArray(s.teamPicks?.[t]) ? s.teamPicks[t] : [];
      const accent = getTeamAccent(t);
      for (const rawCat of picks) {
        const clean = (rawCat || "").trim();
        const low = clean.toLowerCase();
        if (!clean || seenCats.has(low)) continue;
        if (offlineOnly && !isBuiltInCategory(clean)) continue;
        seenCats.add(low);
        catEntries.push({ name: clean, accent });
      }
    }
    const categoriesHtml = catEntries.length
      ? catEntries
          .map(
            (c) =>
              `<span class="broadcast-cat-pill" style="--pill-accent:${c.accent}">${escapeHtml(c.name)}</span>`
          )
          .join("")
      : `<span class="broadcast-cat-pill" style="--pill-accent:#34d399">${
          isOfflineMode ? "All 42 Built-In Categories" : "No Categories Drafted"
        }</span>`;

    const clockSub = s.timerSeconds > 0 ? `${s.timerSeconds}s Shot-Clock` : "Untimed Play";
    const teamMode = isTeamMode();
    const teams = Array.from({ length: activeCount }, (_, i) => {
      const name = getSetupTeamDisplayName(i);
      const members =
        teamMode && Array.isArray(s.teamMembers?.[i])
          ? s.teamMembers[i].filter(Boolean)
          : [];
      return {
        name,
        members,
        accent: getTeamAccent(i),
        hasMascot: hasAssignedMascot(i),
        src: hasAssignedMascot(i) ? getTeamIconUrl(name, false) : "",
      };
    });

    const renderPreviewAvatar = (t) =>
      t.hasMascot
        ? `<img class="matchup-avatar" src="${escapeHtml(t.src)}" data-team-avatar="${escapeHtml(t.name)}" alt="${escapeHtml(t.name)}" title="${escapeHtml(t.name)}" style="--team-accent:${t.accent}" />`
        : `<span class="matchup-avatar matchup-avatar-blank" title="${escapeHtml(t.name)}" style="--team-accent:${t.accent}">${escapeHtml((t.name[0] || "?").toUpperCase())}</span>`;

    const unitWord = teamMode
      ? teams.length === 1
        ? "Team"
        : "Teams"
      : teams.length === 1
        ? "Player"
        : "Players";
    const rosterCardsHtml = teams
      .map((t) => {
        const membersHtml = t.members.length
          ? `<div class="broadcast-team-members">${t.members
              .map((m) => `<span class="broadcast-member-pill">${escapeHtml(m)}</span>`)
              .join("")}</div>`
          : "";
        return `
          <div class="broadcast-team-card" style="--team-accent:${t.accent}">
            ${renderPreviewAvatar(t)}
            <div class="broadcast-team-name">${escapeHtml(t.name)}</div>
            ${membersHtml}
          </div>
        `;
      })
      .join("");

    const broadcastTod = getTimeOfDay();
    preview.classList.toggle("is-offline", isOfflineMode);
    preview.innerHTML = `
      <div class="broadcast-header">
        <h3 class="broadcast-title">${escapeHtml(broadcastTod.possessiveTitle)} Broadcast</h3>
        <div class="broadcast-header-pills">
          <span class="broadcast-status-pill">
            <span class="broadcast-dot" aria-hidden="true"></span>
            <span>${isOfflineMode ? "Offline Studio" : "On Air"}</span>
          </span>
          <button type="button" class="${enginePillClass}" data-open-settings="llm" title="Open AI & Studio Settings">
            ${escapeHtml(engineLabel)}
          </button>
        </div>
      </div>

      <div class="broadcast-matchup">
        <div class="matchup-multi">
          <div class="broadcast-roster-grid">${rosterCardsHtml}</div>
          <div class="broadcast-summary-meta"><span>${teams.length} ${unitWord}</span> • ${s.numRounds} ${s.numRounds === 1 ? "Round" : "Rounds"} • Grand Finale</div>
        </div>
      </div>

      <div class="broadcast-detail-grid">
        <div class="broadcast-detail-box">
          <span class="broadcast-detail-label">${escapeHtml(broadcastTod.possessiveTitle)} Categories (${catEntries.length || (isOfflineMode ? "42" : "0")})</span>
          <div class="broadcast-pill-list">${categoriesHtml}</div>
        </div>

        <div class="broadcast-detail-stack">
          <div class="broadcast-detail-box">
            <span class="broadcast-detail-label">Question Formats</span>
            <div class="broadcast-pill-list">${formatPillsHtml}</div>
          </div>

          <div class="broadcast-detail-box">
            <span class="broadcast-detail-label">Difficulty</span>
            <div class="broadcast-pill-list">${diffPillsHtml}</div>
          </div>
        </div>
      </div>
    `;
  }

  function syncPlayModeUi() {
    const teamMode = isTeamMode();
    document.querySelectorAll("#play-mode-switch .play-mode-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.mode === state.setup.playMode);
    });
    const labelEl = $("team-count-label");
    if (labelEl) {
      labelEl.textContent = teamMode ? "How Many Teams?" : "How Many?";
    }
    const introBtn = $("btn-introduce-teams");
    if (introBtn) {
      introBtn.textContent = teamMode ? "🎙️ Introduce Teams" : "🎙️ Introduce Players";
    }
    syncStep1GuidedProgression();
  }

  function setPlayMode(nextMode, { skipRender = false } = {}) {
    const normalized = nextMode === "teams" ? "teams" : "players";
    if (state.setup.playMode === normalized) {
      syncPlayModeUi();
      return;
    }
    state.setup.playMode = normalized;

    for (let i = 0; i < state.setup.teamNames.length; i++) {
      const cur = (state.setup.teamNames[i] || "").trim();
      if (/^(?:team|player)\s*\d+$/i.test(cur)) {
        state.setup.teamNames[i] = normalized === "teams" ? `Team ${i + 1}` : `Player ${i + 1}`;
      }
    }

    if (normalized === "players") {
      state.setup.teamCheckinSpoken = false;
      state.setup.pendingTeamCheckinLine = "";
      const all = getAllRosterPlayers();
      if (all.length > 0) {
        const slotCount = Math.max(1, Math.min(6, all.length));
        state.setup.numTeams = slotCount;
        for (let i = 0; i < slotCount; i++) {
          state.setup.teamNames[i] = all[i];
          state.setup.teamMembers[i] = [];
        }
        state.setup.unassignedPlayers = all.slice(slotCount);
      } else {
        for (let i = 0; i < state.setup.teamMembers.length; i++) {
          state.setup.teamMembers[i] = [];
        }
      }
    } else {
      const all = getAllRosterPlayers();
      if (all.length > 0 && getAssignedPlayerCount() === 0 && (state.setup.unassignedPlayers || []).length === 0) {
        state.setup.unassignedPlayers = [...all];
        for (let i = 0; i < state.setup.numTeams; i++) {
          state.setup.teamNames[i] = `Team ${i + 1}`;
          state.setup.teamMembers[i] = [];
        }
      }
    }

    syncPlayModeUi();
    if (!skipRender) {
      syncTeamCountPillsAndAutoSuggest({ allowAutoSuggest: false });
      renderTeamInputs();
    }
  }

  function isRosterPickPhase() {
    return state.setup.rosterStage !== "stage";
  }

  function syncDraftAddButtonState() {
    const inputEl = $("draft-players-input");
    const addBtn = $("btn-add-draft-players");
    if (!addBtn) return;
    const hasText = Boolean((inputEl?.value || "").trim());
    addBtn.disabled = !hasText;
  }

  function enterStep1Stage(mode) {
    const allPlayers = getAllRosterPlayers();
    if (!allPlayers.length) {
      showToast("Pick or type at least one player first.");
      $("draft-players-input")?.focus();
      return;
    }
    const targetMode = mode === "teams" || allPlayers.length > 6 ? "teams" : "players";
    state.setup.rosterStage = "stage";
    state.setup.teamCountManualOverride = false;
    state.setup.playMode = targetMode;

    if (targetMode === "players") {
      const slotCount = Math.max(1, Math.min(6, allPlayers.length));
      state.setup.numTeams = slotCount;
      state.setup.teamNames = allPlayers.slice(0, slotCount);
      state.setup.teamMembers = Array.from({ length: slotCount }, () => []);
      state.setup.unassignedPlayers = [];
    } else {
      const assignedCount = getAssignedPlayerCount();
      if (assignedCount === 0) {
        const recCount = getRecommendedTeamCount(allPlayers.length);
        state.setup.numTeams = Math.max(2, Math.min(6, Math.min(recCount, allPlayers.length)));
        state.setup.unassignedPlayers = [...allPlayers];
        state.setup.teamNames = Array.from({ length: state.setup.numTeams }, (_, i) => `Team ${i + 1}`);
        state.setup.teamMembers = Array.from({ length: state.setup.numTeams }, () => []);
      } else {
        syncTeamCountPillsAndAutoSuggest({ allowAutoSuggest: false });
      }
    }

    hideUnassignedBanner();
    syncTeamCountPillsAndAutoSuggest({ allowAutoSuggest: false });
    renderTeamInputs();
  }

  function returnToRosterPicker() {
    state.setup.rosterStage = "pick";
    rosterModalManageMode = false;
    rosterEditorOpen = false;
    rosterEditingGroupId = null;
    $("roster-group-editor")?.classList.add("hidden");
    setRosterGroupsExpanded(false);
    renderRosterModal();
    renderTeamInputs();
    syncDraftAddButtonState();
  }

  function renderTeamInputs({ skipAutoMascotFetch = false } = {}) {
    syncTeamPicksArray();
    syncPlayModeUi();

    const pickPhase = isRosterPickPhase();
    const pickerEl = $("step1-roster-picker");
    const stageEl = $("step1-stage-area");
    const navEl = $("step1-wizard-nav");
    const titleEl = $("step1-panel-title");
    const teamCountBar = $("step1-team-count-bar");

    if (pickerEl) pickerEl.classList.toggle("hidden", !pickPhase);
    if (stageEl) stageEl.classList.toggle("hidden", pickPhase);
    if (navEl) navEl.classList.toggle("hidden", pickPhase);
    const step1Tod = getTimeOfDay();
    if (titleEl) {
      titleEl.textContent = pickPhase
        ? `Who's Playing ${step1Tod.title}?`
        : isTeamMode()
        ? "Teams"
        : "Players";
    }
    syncTimeOfDayCopy(step1Tod);
    if (teamCountBar) {
      teamCountBar.classList.toggle("hidden", pickPhase || !isTeamMode());
    }

    const container = $("team-names-list");
    container.innerHTML = "";
    container.classList.remove("two-col", "teams-grid-2col", "compact-teams", "dense-teams");
    container.classList.toggle("zero-token-cards", isZeroTokenMode());

    const count = Math.max(0, Number(state.setup.numTeams) || 0);

    if (pickPhase || count === 0) {
      renderTeamDraftBoard();
      renderStep1ShowPreview();
      updateTeamActionLabels();
      renderDraftPlayersPreview();
      return;
    }

    const teamMode = isTeamMode();
    while (state.setup.teamNames.length < count) {
      state.setup.teamNames.push(getDefaultContestantLabel(state.setup.teamNames.length));
    }
    while (state.setup.teamMembers.length < count) {
      state.setup.teamMembers.push([]);
    }
    while (state.setup.mascotPrompts.length < count) {
      state.setup.mascotPrompts.push("");
    }
    while (state.setup.assignedMascots.length < count) {
      state.setup.assignedMascots.push(false);
    }

    for (let i = 0; i < count; i++) {
      const defaultLabel = getDefaultContestantLabel(i);
      const currentName = (state.setup.teamNames[i] || "").trim() || defaultLabel;
      const currentDesc = (state.setup.mascotPrompts[i] || "").trim();
      const mascotAssigned = hasAssignedMascot(i);

      const row = document.createElement("div");
      row.className = "team-input-row";
      row.dataset.teamIdx = String(i);
      row.style.setProperty("--team-accent", getTeamAccent(i));
      const hasSelectedForAssign =
        teamMode &&
        Boolean(state.setup.selectedPlayer) &&
        state.setup.selectedPlayer.sourceTeamIdx !== i;
      if (hasSelectedForAssign) {
        row.classList.add("assign-ready");
      }

      if (teamMode) {
        row.addEventListener("dragover", (e) => {
          if (!draggedPlayerPayload) return;
          e.preventDefault();
          if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
          row.classList.add("drop-target-active");
        });
        row.addEventListener("dragleave", (e) => {
          if (!row.contains(e.relatedTarget)) {
            row.classList.remove("drop-target-active");
          }
        });
        row.addEventListener("drop", (e) => {
          row.classList.remove("drop-target-active");
          if (!draggedPlayerPayload) return;
          e.preventDefault();
          const { name, sourceTeamIdx } = draggedPlayerPayload;
          draggedPlayerPayload = null;
          if (sourceTeamIdx === i) return;
          movePlayerToTeam(name, sourceTeamIdx, i);
        });
        row.addEventListener("click", (e) => {
          if (!state.setup.selectedPlayer) return;
          if (e.target.closest("input, button")) return;
          const { name, sourceTeamIdx } = state.setup.selectedPlayer;
          if (sourceTeamIdx === i) {
            state.setup.selectedPlayer = null;
            renderTeamInputs();
            return;
          }
          movePlayerToTeam(name, sourceTeamIdx, i);
        });
      }

      const numBadge = document.createElement("span");
      numBadge.className = "team-badge-num";
      numBadge.textContent = String(i + 1);

      const avatarBox = document.createElement("div");
      avatarBox.className = "team-avatar-box" + (mascotAssigned ? "" : " is-blank");

      const genBadge = document.createElement("span");
      genBadge.className = "avatar-gen-badge";
      genBadge.setAttribute("aria-hidden", "true");
      genBadge.textContent = isZeroTokenMode() ? "🛡️ Matching…" : "✨ Creating…";

      const avatar = document.createElement("img");
      avatar.className = "team-avatar-setup" + (mascotAssigned ? "" : " hidden");
      avatar.alt = currentName;
      avatar.dataset.teamAvatar = currentName;

      const blankBtn = document.createElement("button");
      blankBtn.type = "button";
      blankBtn.className = "team-avatar-blank" + (mascotAssigned ? " hidden" : "");
      blankBtn.title = "Choose or generate a mascot";
      blankBtn.setAttribute("aria-label", `Choose mascot for ${currentName}`);
      blankBtn.innerHTML = `<span class="blank-mascot-plus">＋</span><span class="blank-mascot-label">Mascot</span>`;
      blankBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        audio.playSfx("button_click");
        openMascotPickerModal(i);
      });

      const setAvatarGenerating = (active) => {
        avatar.classList.toggle("loading", active);
        avatarBox.classList.toggle("generating", active);
        if (active) {
          avatar.classList.remove("hidden");
          blankBtn.classList.add("hidden");
          avatarBox.classList.remove("is-blank");
          genBadge.textContent = isZeroTokenMode() ? "🛡️ Matching…" : "✨ Creating…";
        }
      };

      const flashInputCommitted = (el) => {
        if (!el) return;
        el.classList.remove("input-committed");
        void el.offsetWidth;
        el.classList.add("input-committed");
      };

      const existingHist = getMascotHistory(currentName);
      if (mascotAssigned) {
        if (skipAutoMascotFetch) {
          if (existingHist.urls.length > 0) {
            avatar.src = existingHist.urls[existingHist.idx];
          }
          setAvatarGenerating(true);
        } else if (existingHist.urls.length > 0) {
          avatar.src = existingHist.urls[existingHist.idx];
        } else {
          setAvatarGenerating(true);
          fetchAndStoreMascot(currentName, false, currentDesc).then(() => {
            setAvatarGenerating(false);
            syncStep1GuidedProgression();
          });
        }
      }

      avatar.title = "Click to zoom mascot large for the room";
      avatar.onclick = () => {
        if (!hasAssignedMascot(i)) {
          audio.playSfx("button_click");
          openMascotPickerModal(i);
          return;
        }
        audio.playSfx("button_click");
        const targetName = getSetupTeamDisplayName(i);
        openMascotZoom(targetName, avatar.src, { setupTeamIdx: i });
      };
      avatar.onload = () => setAvatarGenerating(false);
      avatar.onerror = () => setAvatarGenerating(false);

      const zoomMascotBtn = document.createElement("button");
      zoomMascotBtn.type = "button";
      zoomMascotBtn.className = "avatar-zoom-badge" + (mascotAssigned ? "" : " hidden");
      zoomMascotBtn.textContent = "+";
      zoomMascotBtn.title = "Zoom mascot large for the room";
      zoomMascotBtn.setAttribute("aria-label", `Zoom ${currentName} mascot`);
      zoomMascotBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        audio.playSfx("button_click");
        const targetName = getSetupTeamDisplayName(i);
        openMascotZoom(targetName, avatar.src, { setupTeamIdx: i });
      });

      const rerollMascotBtn = document.createElement("button");
      rerollMascotBtn.type = "button";
      rerollMascotBtn.className = "avatar-reroll-badge";
      const rerollLabel = isZeroTokenMode()
        ? "Shuffle studio mascot"
        : "Generate AI mascot";
      rerollMascotBtn.textContent = isZeroTokenMode() ? "🔀" : "🎨";
      rerollMascotBtn.title = rerollLabel;
      rerollMascotBtn.setAttribute("aria-label", rerollLabel);
      rerollMascotBtn.addEventListener("click", async (e) => {
        e.stopPropagation();
        audio.playSfx("button_click");
        state.setup.assignedMascots[i] = true;
        state.mascotsGenerated = true;
        if (state.setup.pendingMascotPrompts) {
          state.setup.pendingMascotPrompts[i] = false;
        }
        const targetName = getSetupTeamDisplayName(i);
        const targetPrompt = (state.setup.mascotPrompts[i] || "").trim();
        avatar.dataset.teamAvatar = targetName;
        historyNav.dataset.historyNav = targetName;
        zoomMascotBtn.classList.remove("hidden");
        setAvatarGenerating(true);
        updateTeamActionLabels();
        await triggerTeamIconPrefetch([{ teamIdx: i, name: targetName, prompt: targetPrompt }], true);
        setAvatarGenerating(false);
        syncStep1GuidedProgression();
      });

      avatarBox.appendChild(blankBtn);
      avatarBox.appendChild(avatar);
      avatarBox.appendChild(genBadge);
      avatarBox.appendChild(zoomMascotBtn);
      avatarBox.appendChild(rerollMascotBtn);

      const historyNav = document.createElement("div");
      historyNav.className =
        "avatar-history-nav" + (!mascotAssigned || existingHist.urls.length < 2 ? " hidden" : "");
      historyNav.dataset.historyNav = currentName;
      const prevHistBtn = document.createElement("button");
      prevHistBtn.type = "button";
      prevHistBtn.className = "avatar-history-btn";
      prevHistBtn.textContent = "▲";
      prevHistBtn.title = "Previous mascot";
      prevHistBtn.addEventListener("click", () => stepMascotHistory(i, -1));
      const nextHistBtn = document.createElement("button");
      nextHistBtn.type = "button";
      nextHistBtn.className = "avatar-history-btn";
      nextHistBtn.textContent = "▼";
      nextHistBtn.title = "Next mascot";
      nextHistBtn.addEventListener("click", () => stepMascotHistory(i, 1));
      historyNav.appendChild(prevHistBtn);
      historyNav.appendChild(nextHistBtn);

      const nameStack = document.createElement("div");
      nameStack.className = "team-name-stack";

      const isDefaultName = (val) => /^(?:team|player)\s*\d+$/i.test((val || "").trim());

      const input = document.createElement("input");
      input.type = "text";
      input.className = "text-input team-name-input";
      input.value = state.setup.teamNames[i] || defaultLabel;
      input.placeholder = `${defaultLabel} Name`;

      const descInput = document.createElement("input");
      descInput.type = "text";
      descInput.className = "text-input team-mascot-prompt-input";
      descInput.dataset.teamIdx = String(i);
      descInput.value = state.setup.mascotPrompts[i] || "";
      descInput.placeholder = "Mascot description (optional — e.g., bearded man)";

      let lastCommittedName = currentName;
      let lastCommittedDesc = currentDesc;
      let submittedViaEnter = false;

      const commitTeamNameOnly = ({ explicit = false } = {}) => {
        if (!input.value.trim()) {
          input.value = defaultLabel;
          state.setup.teamNames[i] = defaultLabel;
        }
        const nextName = (state.setup.teamNames[i] || "").trim() || defaultLabel;
        if (nextName !== lastCommittedName || explicit) {
          lastCommittedName = nextName;
          avatar.dataset.teamAvatar = nextName;
          historyNav.dataset.historyNav = nextName;
          avatar.alt = nextName;
          if (explicit) flashInputCommitted(input);
          updateTeamActionLabels();
          renderStep1ShowPreview();
        }
      };

      input.addEventListener("focus", () => {
        if (isDefaultName(input.value)) {
          input.value = "";
          state.setup.teamNames[i] = "";
        }
      });
      input.addEventListener("input", (e) => {
        state.setup.teamNames[i] = e.target.value;
        syncStep1GuidedProgression();
      });
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          audio.playSfx("button_click");
          submittedViaEnter = true;
          input.blur();
        }
      });
      input.addEventListener("blur", (e) => {
        const wasEnter = submittedViaEnter;
        submittedViaEnter = false;
        if (!wasEnter && e.relatedTarget === descInput) {
          return;
        }
        commitTeamNameOnly({ explicit: wasEnter });
      });

      let descSubmittedViaEnter = false;
      const runCustomDesc = ({ explicit = false } = {}) => {
        const targetName = getSetupTeamDisplayName(i);
        const customPrompt = (state.setup.mascotPrompts[i] || "").trim();
        if (state.setup.pendingMascotPrompts) {
          state.setup.pendingMascotPrompts[i] = false;
        }
        if (!customPrompt || customPrompt === lastCommittedDesc) {
          if (explicit) flashInputCommitted(descInput);
          if (targetName !== lastCommittedName) {
            commitTeamNameOnly({ explicit });
          }
          return;
        }
        lastCommittedName = targetName;
        lastCommittedDesc = customPrompt;
        state.setup.assignedMascots[i] = true;
        state.mascotsGenerated = true;
        avatar.dataset.teamAvatar = targetName;
        historyNav.dataset.historyNav = targetName;
        avatar.alt = targetName;
        zoomMascotBtn.classList.remove("hidden");
        flashInputCommitted(descInput);
        setAvatarGenerating(true);
        updateTeamActionLabels();
        showToast(
          isZeroTokenMode()
            ? `🛡️ Matching studio mascot for "${targetName}"...`
            : `🎨 Generating custom mascot for "${targetName}"...`,
          2600
        );
        fetchAndStoreMascot(targetName, false, customPrompt).then(() => {
          setAvatarGenerating(false);
          syncStep1GuidedProgression();
        });
      };
      descInput.addEventListener("input", (e) => {
        state.setup.mascotPrompts[i] = e.target.value;
        const trimmed = e.target.value.trim();
        if (state.setup.pendingMascotPrompts) {
          state.setup.pendingMascotPrompts[i] = Boolean(trimmed && trimmed !== lastCommittedDesc);
        }
      });
      descInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          audio.playSfx("button_click");
          descSubmittedViaEnter = true;
          descInput.blur();
        }
      });
      descInput.addEventListener("blur", (e) => {
        const wasEnter = descSubmittedViaEnter;
        descSubmittedViaEnter = false;
        if (!wasEnter && e.relatedTarget === input) {
          return;
        }
        runCustomDesc({ explicit: wasEnter });
      });

      nameStack.appendChild(input);
      if (teamMode) {
        const rosterMembers = Array.isArray(state.setup.teamMembers[i])
          ? state.setup.teamMembers[i].filter(Boolean)
          : [];
        const totalGuests = getAllRosterPlayers().length;
        if (rosterMembers.length > 0 || totalGuests > 0) {
          const rosterZone = document.createElement("div");
          rosterZone.className = "team-roster-dropzone" + (rosterMembers.length === 0 ? " is-empty" : "");
          if (rosterMembers.length > 0) {
            for (const memberName of rosterMembers) {
              rosterZone.appendChild(createPlayerPillEl(memberName, i));
            }
          } else {
            const hint = document.createElement("span");
            hint.className = "team-drop-hint";
            hint.textContent = hasSelectedForAssign
              ? `Click to place ${state.setup.selectedPlayer.name} here`
              : "Drag players here or click a player on the bench";
            rosterZone.appendChild(hint);
          }
          nameStack.appendChild(rosterZone);
        }
      }
      nameStack.appendChild(descInput);

      const rowActions = document.createElement("div");
      rowActions.className = "team-row-actions";

      const pickMascotBtn = document.createElement("button");
      pickMascotBtn.type = "button";
      pickMascotBtn.className = "btn btn-sm btn-ghost reroll-icon-btn team-icon-action-btn team-pick-mascot-btn";
      pickMascotBtn.textContent = "🖼️";
      pickMascotBtn.title = "Open Mascot Studio";
      pickMascotBtn.dataset.tooltip = "Mascot Studio";
      pickMascotBtn.setAttribute("aria-label", "Open Mascot Studio");
      pickMascotBtn.addEventListener("click", () => {
        audio.playSfx("button_click");
        openMascotPickerModal(i);
      });

      if (teamMode) {
        const rerollNameBtn = document.createElement("button");
        rerollNameBtn.type = "button";
        rerollNameBtn.className = "btn btn-sm btn-ghost reroll-icon-btn team-icon-action-btn team-reroll-name-btn";
        rerollNameBtn.textContent = "🎲";
        rerollNameBtn.title = "Shuffle fun team name & mascot";
        rerollNameBtn.dataset.tooltip = "Shuffle name & mascot";
        rerollNameBtn.setAttribute("aria-label", "Shuffle fun team name and mascot");
        let rollToken = 0;
        rerollNameBtn.addEventListener("click", async () => {
          audio.playSfx("button_click");
          const myRollToken = ++rollToken;
          const lib = await getMascotLibrary();
          if (myRollToken !== rollToken) return;
          const savedByFunKey = buildFunTeamSavedMap(lib);
          const usedLower = new Set(
            state.setup.teamNames
              .slice(0, count)
              .map((n) => (n || "").trim().toLowerCase())
              .filter(Boolean)
          );
          const usedMascotKeys = collectUsedTeamMascotKeys(count, i, savedByFunKey);
          const [picked] = pickOfflineMatchedFunTeams(1, lib, {
            excludeNames: usedLower,
            excludeMascotKeys: usedMascotKeys,
          });
          if (!picked) return;
          const newName = picked.name;
          state.setup.teamNames[i] = newName;
          state.funNamesGenerated = true;
          state.setup.assignedMascots[i] = true;
          state.setup.mascotPrompts[i] = "";
          if (state.setup.pendingMascotPrompts) {
            state.setup.pendingMascotPrompts[i] = false;
          }
          input.value = newName;
          lastCommittedName = newName;
          descInput.value = "";
          lastCommittedDesc = "";
          avatar.dataset.teamAvatar = newName;
          historyNav.dataset.historyNav = newName;
          avatar.alt = newName;
          zoomMascotBtn.classList.remove("hidden");
          zoomMascotBtn.setAttribute("aria-label", `Zoom ${newName} mascot`);
          setAvatarGenerating(true);
          updateTeamActionLabels();
          renderStep1ShowPreview();
          try {
            await pinAndPreloadOfflineMascots([picked]);
          } finally {
            if (myRollToken === rollToken && state.setup.teamNames[i] === newName) {
              setAvatarGenerating(false);
              updateHistoryNavForTeam(newName);
              renderStep1ShowPreview();
              syncStep1GuidedProgression();
            }
          }
        });
        rowActions.appendChild(rerollNameBtn);
      }

      rowActions.appendChild(pickMascotBtn);

      row.appendChild(numBadge);
      row.appendChild(avatarBox);
      row.appendChild(historyNav);
      row.appendChild(nameStack);
      row.appendChild(rowActions);
      container.appendChild(row);
    }
    renderTeamDraftBoard();
    renderStep1ShowPreview();
    updateTeamActionLabels();
    renderDraftPlayersPreview();
  }

  // --- Player Draft & Randomize + Team Introductions ---
  const RECOMMENDED_TEAM_COUNTS = {
    1: 1,
    2: 2,
    3: 3,
    4: 2,
    5: 2,
    6: 3,
    7: 3,
    8: 4,
    9: 3,
    10: 5,
    11: 4,
    12: 4,
    13: 4,
    14: 5,
    15: 5,
    16: 4,
    17: 5,
    18: 6,
    19: 5,
    20: 5,
  };

  let draggedPlayerPayload = null;

  function getRecommendedTeamCount(playerCount) {
    if (playerCount <= 0) return state.setup.numTeams || 2;
    if (playerCount >= 21) return 6;
    return RECOMMENDED_TEAM_COUNTS[playerCount] || 4;
  }

  function shuffleArray(items) {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function parsePlayerNames(rawText) {
    const text = (rawText || "").trim();
    if (!text) return [];

    // Comma, semicolon, or newline delimiters preserve multi-word names (e.g. "Mary Ann")
    const rawParts = text
      .split(/[\r\n,;]+/)
      .flatMap((chunk) => {
        const cleaned = chunk.replace(/^\s*(?:[-*•–—]+|\d+[.)])\s*/, "").trim();
        if (!cleaned) return [];
        if (/\s+(?:and|&)\s+/i.test(cleaned)) {
          return cleaned.split(/\s+(?:and|&)\s+/i);
        }
        return [cleaned];
      });

    const seen = new Set();
    const out = [];
    for (const part of rawParts) {
      const name = part
        .replace(/^\s*(?:[-*•–—]+|\d+[.)]|and\s+)\s*/i, "")
        .replace(/[.!?]+$/, "")
        .replace(/\s+/g, " ")
        .trim();
      if (!name) continue;
      const key = name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(name);
    }
    return out;
  }

  function getAllRosterPlayers() {
    if (!isTeamMode()) {
      const slotNames = state.setup.teamNames
        .slice(0, state.setup.numTeams)
        .filter((n) => (n || "").trim() && !/^(?:team|player)\s*\d+$/i.test(n.trim()));
      const bench = Array.isArray(state.setup.unassignedPlayers)
        ? state.setup.unassignedPlayers.filter(Boolean)
        : [];
      return [...slotNames, ...bench];
    }
    const activeTeams = state.setup.teamMembers.slice(0, state.setup.numTeams);
    const assigned = activeTeams.flatMap((arr) => (Array.isArray(arr) ? arr.filter(Boolean) : []));
    const bench = Array.isArray(state.setup.unassignedPlayers)
      ? state.setup.unassignedPlayers.filter(Boolean)
      : [];
    return [...bench, ...assigned];
  }

  function getAssignedPlayerCount() {
    if (!isTeamMode()) {
      return state.setup.teamNames
        .slice(0, state.setup.numTeams)
        .filter((n) => (n || "").trim() && !/^(?:team|player)\s*\d+$/i.test(n.trim())).length;
    }
    return state.setup.teamMembers
      .slice(0, state.setup.numTeams)
      .reduce((sum, arr) => sum + (Array.isArray(arr) ? arr.filter(Boolean).length : 0), 0);
  }

  function hideUnassignedBanner() {
    $("step1-unassigned-banner")?.classList.add("hidden");
  }

  function syncTeamCountPillsAndAutoSuggest({ allowAutoSuggest = false } = {}) {
    const totalPlayers = getAllRosterPlayers().length;
    let nextCount = state.setup.numTeams;

    if (totalPlayers > 0) {
      if (!isTeamMode()) {
        nextCount = Math.max(1, Math.min(6, totalPlayers));
      } else {
        if (allowAutoSuggest && !state.setup.teamCountManualOverride) {
          nextCount = getRecommendedTeamCount(totalPlayers);
        }
        if (nextCount === 0 || nextCount > totalPlayers) {
          nextCount = Math.max(1, Math.min(6, totalPlayers));
        }
      }
    }

    if (nextCount !== state.setup.numTeams) {
      applyTeamCountChange(nextCount, { isManual: false, skipRender: true });
    }

    const unit = isTeamMode() ? "team" : "player";
    document.querySelectorAll("#team-count-pills .choice-pill").forEach((pill) => {
      const n = Number(pill.dataset.teams);
      const isDisabled = isTeamMode() && totalPlayers > 0 && n > totalPlayers;
      pill.disabled = isDisabled;
      pill.classList.toggle("active", state.setup.numTeams > 0 && n === state.setup.numTeams);
      pill.title = isDisabled ? `Add at least ${n} players for ${n} teams` : `${n} ${unit}${n === 1 ? "" : "s"}`;
    });
  }

  function applyTeamCountChange(nextCount, { isManual = true, skipRender = false } = {}) {
    const clamped = Math.max(1, Math.min(6, Number(nextCount) || 2));
    const totalPlayers = getAllRosterPlayers().length;
    if (isTeamMode() && totalPlayers > 0 && clamped > totalPlayers) return;

    if (isManual) {
      state.setup.teamCountManualOverride = true;
    }

    const prevCount = state.setup.numTeams;
    if (clamped < prevCount) {
      if (isTeamMode()) {
        const existingBenchKeys = new Set(
          (state.setup.unassignedPlayers || []).map((n) => n.toLowerCase())
        );
        for (let t = clamped; t < prevCount; t++) {
          const displaced = Array.isArray(state.setup.teamMembers[t]) ? state.setup.teamMembers[t] : [];
          for (const p of displaced) {
            if (p && !existingBenchKeys.has(p.toLowerCase())) {
              state.setup.unassignedPlayers.push(p);
              existingBenchKeys.add(p.toLowerCase());
            }
          }
          state.setup.teamMembers[t] = [];
        }
      } else {
        const existingBenchKeys = new Set(
          (state.setup.unassignedPlayers || []).map((n) => n.toLowerCase())
        );
        for (let t = clamped; t < prevCount; t++) {
          const displacedName = (state.setup.teamNames[t] || "").trim();
          if (
            displacedName &&
            !/^(?:team|player)\s*\d+$/i.test(displacedName) &&
            !existingBenchKeys.has(displacedName.toLowerCase())
          ) {
            state.setup.unassignedPlayers.push(displacedName);
            existingBenchKeys.add(displacedName.toLowerCase());
          }
        }
      }
      if (state.setup.selectedPlayer && state.setup.selectedPlayer.sourceTeamIdx >= clamped) {
        state.setup.selectedPlayer = null;
      }
    }

    state.setup.numTeams = clamped;
    hideUnassignedBanner();
    if (!skipRender) {
      syncTeamCountPillsAndAutoSuggest({ allowAutoSuggest: false });
      renderTeamInputs();
    }
  }

  let rosterModalManageMode = false;
  let rosterEditingGroupId = null;
  let rosterEditorOpen = false;
  let rosterGroupsExpanded = false;

  function setRosterGroupsExpanded(expanded) {
    rosterGroupsExpanded = Boolean(expanded);
    const section = $("step1-groups-section");
    const body = $("roster-groups-body");
    const toggleBtn = $("btn-toggle-saved-groups");
    const chevron = $("roster-groups-chevron");
    if (section) section.classList.toggle("is-collapsed", !rosterGroupsExpanded);
    if (body) body.classList.toggle("hidden", !rosterGroupsExpanded);
    if (toggleBtn) toggleBtn.setAttribute("aria-expanded", String(rosterGroupsExpanded));
    if (chevron) chevron.textContent = rosterGroupsExpanded ? "▾" : "▸";
  }

  function getSavedPlayerBank() {
    const bank = state.config?.settings?.player_bank;
    return Array.isArray(bank) ? bank : [];
  }

  function getSavedPlayerGroups() {
    const groups = state.config?.settings?.player_groups;
    return Array.isArray(groups) ? groups : [];
  }

  async function persistRosterConfig(partial) {
    if (!state.config) {
      state.config = { settings: {} };
    }
    if (!state.config.settings) {
      state.config.settings = {};
    }
    if (Array.isArray(partial.player_bank)) {
      state.config.settings.player_bank = partial.player_bank;
    }
    if (Array.isArray(partial.player_groups)) {
      state.config.settings.player_groups = partial.player_groups;
    }
    const fallbackBank = state.config.settings.player_bank;
    const fallbackGroups = state.config.settings.player_groups;
    try {
      const updated = await apiJson("/api/config", {
        method: "POST",
        body: JSON.stringify(partial),
      });
      if (updated && updated.settings) {
        if (
          ("player_bank" in partial && !Array.isArray(updated.settings.player_bank)) ||
          ("player_groups" in partial && !Array.isArray(updated.settings.player_groups))
        ) {
          updated.settings.player_bank = Array.isArray(fallbackBank) ? fallbackBank : [];
          updated.settings.player_groups = Array.isArray(fallbackGroups) ? fallbackGroups : [];
          showToast("Restart TriviaRoyale server to persist saved roster changes.", true);
        }
        state.config = updated;
      }
    } catch (err) {
      showToast(`Could not save roster: ${err.message}`, true);
    }
  }

  function mergeNamesIntoPlayerBank(names) {
    const cleaned = (names || [])
      .map((n) => String(n || "").replace(/\s+/g, " ").trim())
      .filter(Boolean);
    if (!cleaned.length) return false;
    const current = getSavedPlayerBank();
    const seen = new Set(current.map((n) => n.toLowerCase()));
    const next = [...current];
    let changed = false;
    for (const name of cleaned) {
      const key = name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      next.push(name);
      changed = true;
    }
    if (!changed) return false;
    next.sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
    persistRosterConfig({ player_bank: next });
    return true;
  }

  function addPlayersFromRawText(rawText, { silent = false, saveToBank = true } = {}) {
    const parsed = parsePlayerNames(rawText);
    if (!parsed.length) return 0;

    if (saveToBank) {
      mergeNamesIntoPlayerBank(parsed);
    }

    const existingKeys = new Set(getAllRosterPlayers().map((n) => n.toLowerCase()));
    const freshNames = [];
    for (const name of parsed) {
      const key = name.toLowerCase();
      if (existingKeys.has(key)) continue;
      existingKeys.add(key);
      freshNames.push(name);
    }

    const addedCount = freshNames.length;
    if (addedCount > 0) {
      if (isRosterPickPhase()) {
        for (const name of freshNames) {
          state.setup.unassignedPlayers.push(name);
        }
        hideUnassignedBanner();
        renderRosterModal();
      } else {
        const totalAfter = getAllRosterPlayers().length + addedCount;
        if (!isTeamMode() && totalAfter > 6) {
          setPlayMode("teams", { skipRender: true });
        }

        if (!isTeamMode()) {
          const currentSlots = state.setup.numTeams || 0;
          const targetSlots = Math.min(6, Math.max(currentSlots, totalAfter));
          state.setup.numTeams = targetSlots;
          while (state.setup.teamNames.length < targetSlots) {
            state.setup.teamNames.push(getDefaultContestantLabel(state.setup.teamNames.length));
          }
          let cursor = 0;
          for (let i = 0; i < targetSlots && cursor < freshNames.length; i++) {
            const cur = (state.setup.teamNames[i] || "").trim();
            if (!cur || /^(?:team|player)\s*\d+$/i.test(cur)) {
              state.setup.teamNames[i] = freshNames[cursor++];
            }
          }
          while (cursor < freshNames.length) {
            state.setup.unassignedPlayers.push(freshNames[cursor++]);
          }
        } else {
          for (const name of freshNames) {
            state.setup.unassignedPlayers.push(name);
          }
        }

        state.setup.draftInputExpanded = false;
        hideUnassignedBanner();
        syncTeamCountPillsAndAutoSuggest({ allowAutoSuggest: true });
        renderTeamInputs();
      }
    } else if (!silent) {
      showToast("Those player names are already entered.");
    }
    return addedCount;
  }

  function togglePlayerInTonightRoster(name) {
    const key = (name || "").toLowerCase();
    if (!key) return;
    const allCurrent = getAllRosterPlayers();
    const isPresent = allCurrent.some((p) => p.toLowerCase() === key);
    audio.playSfx("button_click");
    if (isPresent) {
      removePlayerFromLocation(name, null);
      for (let t = 0; t < state.setup.teamMembers.length; t++) {
        removePlayerFromLocation(name, t);
      }
      if (!isTeamMode()) {
        const remaining = state.setup.teamNames
          .slice(0, state.setup.numTeams)
          .filter((n) => (n || "").trim().toLowerCase() !== key);
        state.setup.numTeams = remaining.length;
        state.setup.teamNames = [...remaining];
      }
      if (
        state.setup.selectedPlayer &&
        state.setup.selectedPlayer.name.toLowerCase() === key
      ) {
        state.setup.selectedPlayer = null;
      }
      if (getAllRosterPlayers().length === 0) {
        state.setup.teamCountManualOverride = false;
        state.setup.draftShuffled = false;
        state.setup.draftInputExpanded = true;
      }
      hideUnassignedBanner();
      syncTeamCountPillsAndAutoSuggest({ allowAutoSuggest: true });
      renderTeamInputs();
    } else {
      addPlayersFromRawText(name, { silent: true, saveToBank: false });
    }
    renderRosterModal();
  }

  function clearTonightRoster() {
    if (getAllRosterPlayers().length === 0) return;
    audio.playSfx("button_click");
    state.setup.unassignedPlayers = [];
    for (let t = 0; t < state.setup.teamMembers.length; t++) {
      state.setup.teamMembers[t] = [];
    }
    if (!isTeamMode()) {
      state.setup.numTeams = 0;
      state.setup.teamNames = [];
    }
    state.setup.selectedPlayer = null;
    state.setup.teamCountManualOverride = false;
    state.setup.draftShuffled = false;
    state.setup.draftInputExpanded = true;
    state.setup.teamCheckinSpoken = false;
    state.setup.pendingTeamCheckinLine = "";
    hideUnassignedBanner();
    syncTeamCountPillsAndAutoSuggest({ allowAutoSuggest: true });
    renderTeamInputs();
    renderRosterModal();
  }

  function loadPlayerGroupToBench(group) {
    if (!group || !Array.isArray(group.players) || !group.players.length) {
      showToast("That group has no players yet.");
      return;
    }
    audio.playSfx("button_click");
    const added = addPlayersFromRawText(group.players.join(", "), {
      silent: true,
      saveToBank: true,
    });
    if (added > 0) {
      showToast(`Loaded "${group.name}" (+${added} guest${added === 1 ? "" : "s"}).`);
    } else {
      showToast(`Everyone in "${group.name}" is already on tonight's roster.`);
    }
    renderRosterModal();
  }

  function openRosterGroupEditor(group = null, prefillPlayers = null) {
    setRosterGroupsExpanded(true);
    rosterEditorOpen = true;
    rosterEditingGroupId = group ? group.id : null;
    const editor = $("roster-group-editor");
    const nameInput = $("roster-group-name-input");
    const playersInput = $("roster-group-players-input");
    if (editor) editor.classList.remove("hidden");
    if (nameInput) nameInput.value = group ? group.name : "";
    const initialPlayers = Array.isArray(prefillPlayers)
      ? prefillPlayers
      : group && Array.isArray(group.players)
      ? group.players
      : [];
    if (playersInput) playersInput.value = initialPlayers.join(", ");
    rosterModalManageMode = false;
    renderRosterModal();
    nameInput?.focus();
  }

  function closeRosterGroupEditor() {
    rosterEditorOpen = false;
    rosterEditingGroupId = null;
    $("roster-group-editor")?.classList.add("hidden");
    renderRosterModal();
  }

  function togglePlayerInGroupEditor(name) {
    const playersInput = $("roster-group-players-input");
    if (!playersInput) return;
    const current = parsePlayerNames(playersInput.value);
    const key = name.toLowerCase();
    const exists = current.some((p) => p.toLowerCase() === key);
    const next = exists
      ? current.filter((p) => p.toLowerCase() !== key)
      : [...current, name];
    playersInput.value = next.join(", ");
    audio.playSfx("button_click");
    renderRosterModal();
  }

  async function saveRosterGroupFromEditor() {
    const nameInput = $("roster-group-name-input");
    const playersInput = $("roster-group-players-input");
    const name = (nameInput?.value || "").replace(/\s+/g, " ").trim();
    const players = parsePlayerNames(playersInput?.value || "");
    if (!name) {
      showToast("Enter a group name first.", true);
      nameInput?.focus();
      return;
    }
    if (!players.length) {
      showToast("Add at least one player to the group.", true);
      playersInput?.focus();
      return;
    }

    const groups = getSavedPlayerGroups().map((g) => ({
      id: g.id,
      name: g.name,
      players: [...(g.players || [])],
    }));

    const duplicateName = groups.find(
      (g) =>
        g.name.toLowerCase() === name.toLowerCase() &&
        g.id !== rosterEditingGroupId
    );
    if (duplicateName) {
      showToast(`A group named "${duplicateName.name}" already exists.`, true);
      nameInput?.focus();
      return;
    }

    if (rosterEditingGroupId) {
      const idx = groups.findIndex((g) => g.id === rosterEditingGroupId);
      if (idx >= 0) {
        groups[idx] = { id: rosterEditingGroupId, name, players };
      } else {
        groups.push({ id: rosterEditingGroupId, name, players });
      }
    } else {
      const slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "") || "group";
      groups.push({ id: `${slug}_${Date.now().toString(36)}`, name, players });
    }

    const bank = [...getSavedPlayerBank()];
    const bankKeys = new Set(bank.map((n) => n.toLowerCase()));
    for (const p of players) {
      if (!bankKeys.has(p.toLowerCase())) {
        bankKeys.add(p.toLowerCase());
        bank.push(p);
      }
    }
    bank.sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

    audio.playSfx("button_click");
    await persistRosterConfig({ player_groups: groups, player_bank: bank });
    rosterEditorOpen = false;
    rosterEditingGroupId = null;
    $("roster-group-editor")?.classList.add("hidden");
    showToast(`Saved group "${name}" (${players.length} players).`);
    renderRosterModal();
  }

  async function deleteSavedPlayerGroup(groupId) {
    const groups = getSavedPlayerGroups();
    const target = groups.find((g) => g.id === groupId);
    if (!target) return;
    const next = groups.filter((g) => g.id !== groupId);
    audio.playSfx("button_click");
    if (rosterEditingGroupId === groupId) {
      rosterEditorOpen = false;
      rosterEditingGroupId = null;
      $("roster-group-editor")?.classList.add("hidden");
    }
    await persistRosterConfig({ player_groups: next });
    showToast(`Deleted group "${target.name}".`);
    renderRosterModal();
  }

  async function deletePlayerFromBank(name) {
    const key = (name || "").toLowerCase();
    const next = getSavedPlayerBank().filter((p) => p.toLowerCase() !== key);
    audio.playSfx("button_click");
    await persistRosterConfig({ player_bank: next });
    renderRosterModal();
  }

  function renderRosterModal() {
    const groups = getSavedPlayerGroups();
    const bank = getSavedPlayerBank();
    const tonightPlayers = getAllRosterPlayers();
    const tonightKeys = new Set(tonightPlayers.map((p) => p.toLowerCase()));
    const editorKeys = rosterEditorOpen
      ? new Set(parsePlayerNames($("roster-group-players-input")?.value || "").map((p) => p.toLowerCase()))
      : null;

    const groupsCountEl = $("roster-groups-count");
    if (groupsCountEl) groupsCountEl.textContent = String(groups.length);
    const bankCountEl = $("roster-bank-count");
    if (bankCountEl) bankCountEl.textContent = String(bank.length);

    const saveCurrentBtn = $("btn-roster-save-current");
    if (saveCurrentBtn) {
      saveCurrentBtn.classList.toggle("hidden", tonightPlayers.length === 0);
    }

    const manageBtn = $("btn-roster-manage-bank");
    if (manageBtn) {
      manageBtn.classList.toggle("active", rosterModalManageMode);
      manageBtn.textContent = rosterModalManageMode ? "✓ Done Managing" : "Manage";
      manageBtn.disabled = bank.length === 0;
    }

    const groupsList = $("roster-groups-list");
    if (groupsList) {
      groupsList.innerHTML = "";
      if (!groups.length) {
        const empty = document.createElement("div");
        empty.className = "roster-empty-note";
        empty.textContent = "No saved groups yet. Click \"＋ New Group\" to prep a game night roster ahead of time.";
        groupsList.appendChild(empty);
      } else {
        for (const group of groups) {
          const card = document.createElement("div");
          card.className = "roster-group-card";

          const loadBtn = document.createElement("button");
          loadBtn.type = "button";
          loadBtn.className = "roster-group-load-btn";
          loadBtn.title = `Load ${group.name} into tonight's roster`;
          loadBtn.addEventListener("click", () => loadPlayerGroupToBench(group));

          const titleRow = document.createElement("div");
          titleRow.className = "roster-group-title-row";
          const title = document.createElement("span");
          title.className = "roster-group-name";
          title.textContent = group.name;
          const badge = document.createElement("span");
          badge.className = "roster-group-size";
          badge.textContent = `${group.players.length}`;
          titleRow.appendChild(title);
          titleRow.appendChild(badge);

          const preview = document.createElement("div");
          preview.className = "roster-group-preview";
          preview.textContent = group.players.join(", ");

          loadBtn.appendChild(titleRow);
          loadBtn.appendChild(preview);

          const actions = document.createElement("div");
          actions.className = "roster-group-card-actions";

          const editBtn = document.createElement("button");
          editBtn.type = "button";
          editBtn.className = "btn btn-xs btn-ghost";
          editBtn.textContent = "✎";
          editBtn.title = `Edit ${group.name}`;
          editBtn.setAttribute("aria-label", `Edit ${group.name}`);
          editBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            audio.playSfx("button_click");
            openRosterGroupEditor(group);
          });

          const delBtn = document.createElement("button");
          delBtn.type = "button";
          delBtn.className = "btn btn-xs btn-ghost roster-danger-btn";
          delBtn.textContent = "×";
          delBtn.title = `Delete ${group.name}`;
          delBtn.setAttribute("aria-label", `Delete ${group.name}`);
          delBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            deleteSavedPlayerGroup(group.id);
          });

          actions.appendChild(editBtn);
          actions.appendChild(delBtn);

          card.appendChild(loadBtn);
          card.appendChild(actions);
          groupsList.appendChild(card);
        }
      }
    }

    const bankPillsEl = $("roster-bank-pills");
    const filterText = ($("draft-players-input")?.value || "").trim().toLowerCase();
    if (bankPillsEl) {
      bankPillsEl.innerHTML = "";
      const filtered = filterText
        ? bank.filter((n) => n.toLowerCase().includes(filterText))
        : bank;
      if (!bank.length) {
        const empty = document.createElement("div");
        empty.className = "roster-empty-note";
        empty.textContent = "No saved players yet. Anyone you add above is saved here automatically.";
        bankPillsEl.appendChild(empty);
      } else if (!filtered.length) {
        const empty = document.createElement("div");
        empty.className = "roster-empty-note";
        empty.textContent = `No saved players match "${filterText}". Press Enter or click "＋ Add" to add them.`;
        bankPillsEl.appendChild(empty);
      } else {
        for (const name of filtered) {
          const key = name.toLowerCase();
          const isSelected = rosterEditorOpen ? editorKeys.has(key) : tonightKeys.has(key);
          const pill = document.createElement("button");
          pill.type = "button";
          pill.className =
            "roster-bank-pill" +
            (isSelected ? " selected" : "") +
            (rosterModalManageMode ? " manage-mode" : "");
          pill.title = rosterModalManageMode
            ? `Remove ${name} from Player Bank`
            : rosterEditorOpen
            ? `Toggle ${name} in this group`
            : isSelected
            ? `Remove ${name} from tonight's roster`
            : `Add ${name} to tonight's roster`;

          const label = document.createElement("span");
          label.textContent = name;
          pill.appendChild(label);

          const icon = document.createElement("span");
          icon.className = "roster-bank-pill-icon";
          icon.textContent = rosterModalManageMode ? "×" : isSelected ? "✓" : "＋";
          pill.appendChild(icon);

          pill.addEventListener("click", () => {
            if (rosterModalManageMode) {
              deletePlayerFromBank(name);
            } else if (rosterEditorOpen) {
              togglePlayerInGroupEditor(name);
            } else {
              togglePlayerInTonightRoster(name);
            }
          });
          bankPillsEl.appendChild(pill);
        }
      }
    }

    const stagedSectionEl = $("step1-staged-section");
    if (stagedSectionEl) {
      stagedSectionEl.classList.toggle("hidden", tonightPlayers.length === 0);
    }

    const stagedCountEl = $("roster-staged-count");
    if (stagedCountEl) stagedCountEl.textContent = String(tonightPlayers.length);

    const clearStagedBtn = $("btn-roster-clear-staged");
    if (clearStagedBtn) {
      clearStagedBtn.classList.toggle("hidden", tonightPlayers.length === 0);
    }

    const stagedPillsEl = $("roster-staged-pills");
    if (stagedPillsEl) {
      stagedPillsEl.innerHTML = "";
      for (const name of tonightPlayers) {
        const pill = document.createElement("span");
        pill.className = "roster-staged-pill";

        const label = document.createElement("span");
        label.textContent = name;
        pill.appendChild(label);

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "roster-staged-pill-remove";
        removeBtn.textContent = "×";
        removeBtn.title = `Remove ${name} from tonight's roster`;
        removeBtn.setAttribute("aria-label", `Remove ${name} from tonight's roster`);
        removeBtn.addEventListener("click", () => {
          togglePlayerInTonightRoster(name);
        });
        pill.appendChild(removeBtn);

        stagedPillsEl.appendChild(pill);
      }
    }

    const actionsEl = $("step1-roster-actions");
    const soloBtn = $("btn-step1-play-solo");
    const teamsBtn = $("btn-step1-play-teams");
    const n = tonightPlayers.length;
    if (actionsEl) {
      actionsEl.classList.toggle("hidden", n === 0);
    }
    if (soloBtn && teamsBtn) {
      if (n >= 1 && n <= 3) {
        soloBtn.classList.remove("hidden", "btn-secondary");
        soloBtn.classList.add("btn-primary");
        soloBtn.textContent = `Continue with ${n} Player${n === 1 ? "" : "s"} →`;
        teamsBtn.classList.add("hidden");
      } else if (n >= 4 && n <= 6) {
        soloBtn.classList.remove("hidden", "btn-primary");
        soloBtn.classList.add("btn-secondary");
        soloBtn.textContent = `Play Individually (${n})`;
        teamsBtn.classList.remove("hidden", "btn-secondary");
        teamsBtn.classList.add("btn-primary");
        teamsBtn.textContent = `Play in Teams (${n}) →`;
      } else if (n >= 7) {
        soloBtn.classList.add("hidden");
        teamsBtn.classList.remove("hidden", "btn-secondary");
        teamsBtn.classList.add("btn-primary");
        teamsBtn.textContent = `Continue to Teams (${n}) →`;
      } else {
        soloBtn.classList.add("hidden");
        teamsBtn.classList.add("hidden");
      }
      scheduleRosterContinueStrobe(
        n >= 4 ? teamsBtn : n >= 1 ? soloBtn : null,
        ROSTER_CONTINUE_STROBE_DELAY_MS
      );
    }
    syncDraftAddButtonState();
  }

  function openRosterModal() {
    returnToRosterPicker();
  }

  function closeRosterModal() {
    rosterModalManageMode = false;
    rosterEditorOpen = false;
    rosterEditingGroupId = null;
  }

  function flushDraftInputToBench({ silent = true } = {}) {
    const inputEl = $("draft-players-input");
    if (!inputEl) return 0;
    const raw = (inputEl.value || "").trim();
    if (!raw) return 0;
    const added = addPlayersFromRawText(raw, { silent });
    inputEl.value = "";
    state.setup.draftRawText = "";
    return added;
  }

  function removePlayerFromLocation(name, sourceTeamIdx) {
    const key = (name || "").toLowerCase();
    if (sourceTeamIdx === null || sourceTeamIdx === undefined) {
      state.setup.unassignedPlayers = (state.setup.unassignedPlayers || []).filter(
        (p) => p.toLowerCase() !== key
      );
    } else if (Array.isArray(state.setup.teamMembers[sourceTeamIdx])) {
      state.setup.teamMembers[sourceTeamIdx] = state.setup.teamMembers[sourceTeamIdx].filter(
        (p) => p.toLowerCase() !== key
      );
    }
  }

  function movePlayerToTeam(name, sourceTeamIdx, targetTeamIdx) {
    if (!name || targetTeamIdx < 0 || targetTeamIdx >= state.setup.numTeams) return;
    if (sourceTeamIdx === targetTeamIdx) return;
    audio.playSfx("button_click");
    removePlayerFromLocation(name, sourceTeamIdx);
    while (state.setup.teamMembers.length < state.setup.numTeams) {
      state.setup.teamMembers.push([]);
    }
    if (!state.setup.teamMembers[targetTeamIdx].some((p) => p.toLowerCase() === name.toLowerCase())) {
      state.setup.teamMembers[targetTeamIdx].push(name);
    }
    state.setup.selectedPlayer = null;
    hideUnassignedBanner();
    renderTeamInputs();
  }

  function movePlayerToBench(name, sourceTeamIdx) {
    if (!name || sourceTeamIdx === null || sourceTeamIdx === undefined) return;
    audio.playSfx("button_click");
    removePlayerFromLocation(name, sourceTeamIdx);
    if (!state.setup.unassignedPlayers.some((p) => p.toLowerCase() === name.toLowerCase())) {
      state.setup.unassignedPlayers.push(name);
    }
    state.setup.selectedPlayer = null;
    renderTeamInputs();
  }

  function deletePlayerFromRoster(name) {
    audio.playSfx("button_click");
    removePlayerFromLocation(name, null);
    if (
      state.setup.selectedPlayer &&
      state.setup.selectedPlayer.name.toLowerCase() === (name || "").toLowerCase()
    ) {
      state.setup.selectedPlayer = null;
    }
    if (getAllRosterPlayers().length === 0) {
      state.setup.teamCountManualOverride = false;
      state.setup.draftShuffled = false;
      state.setup.draftInputExpanded = true;
    }
    hideUnassignedBanner();
    syncTeamCountPillsAndAutoSuggest({ allowAutoSuggest: true });
    renderTeamInputs();
  }

  function createPlayerPillEl(name, sourceTeamIdx) {
    const isBench = sourceTeamIdx === null || sourceTeamIdx === undefined;
    const isSelected = Boolean(
      state.setup.selectedPlayer &&
        state.setup.selectedPlayer.name.toLowerCase() === name.toLowerCase() &&
        state.setup.selectedPlayer.sourceTeamIdx === sourceTeamIdx
    );

    const pill = document.createElement("span");
    pill.className =
      "player-pill" +
      (isBench ? " bench-pill" : " assigned-pill") +
      (isSelected ? " selected" : "");
    pill.draggable = true;
    pill.title = isBench
      ? "Drag onto a team card, or click to select and place"
      : "Drag to another team or back to the bench, or click to move";

    const label = document.createElement("span");
    label.className = "player-pill-name";
    label.textContent = name;

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "player-pill-remove";
    removeBtn.textContent = "×";
    removeBtn.title = isBench ? `Remove ${name} from guest list` : `Return ${name} to bench`;
    removeBtn.setAttribute(
      "aria-label",
      isBench ? `Remove ${name}` : `Return ${name} to bench`
    );
    removeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (isBench) {
        deletePlayerFromRoster(name);
      } else {
        movePlayerToBench(name, sourceTeamIdx);
      }
    });

    pill.appendChild(label);
    pill.appendChild(removeBtn);

    pill.addEventListener("click", (e) => {
      e.stopPropagation();
      audio.playSfx("button_click");
      if (isSelected) {
        state.setup.selectedPlayer = null;
      } else {
        state.setup.selectedPlayer = { name, sourceTeamIdx: isBench ? null : sourceTeamIdx };
      }
      renderTeamInputs();
    });

    pill.addEventListener("dragstart", (e) => {
      draggedPlayerPayload = { name, sourceTeamIdx: isBench ? null : sourceTeamIdx };
      pill.classList.add("dragging");
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", name);
      }
      if (!isBench) {
        renderDraftPlayersPreview();
      }
    });
    pill.addEventListener("dragend", () => {
      draggedPlayerPayload = null;
      pill.classList.remove("dragging");
      document
        .querySelectorAll(".drop-target-active")
        .forEach((el) => el.classList.remove("drop-target-active"));
      renderDraftPlayersPreview();
    });

    return pill;
  }

  function formatSplitPreview(playerCount, teamCount) {
    if (playerCount === 0) return "Optional — paste or type guest names";
    const benchCount = (state.setup.unassignedPlayers || []).length;
    const assignedCount = getAssignedPlayerCount();
    const effectiveTeams = Math.min(teamCount, playerCount);

    let distText = "";
    if (playerCount === effectiveTeams) {
      distText = `${effectiveTeams} solo team${effectiveTeams === 1 ? "" : "s"}`;
    } else {
      const base = Math.floor(playerCount / effectiveTeams);
      const rem = playerCount % effectiveTeams;
      const sizes = Array.from({ length: effectiveTeams }, (_, idx) => base + (idx < rem ? 1 : 0));
      const allEqual = sizes.every((s) => s === sizes[0]);
      distText = allEqual
        ? `${effectiveTeams} teams of ${sizes[0]}`
        : `${effectiveTeams} teams (${sizes.join(", ")})`;
    }

    if (assignedCount > 0 && benchCount > 0) {
      return `${playerCount} guests · ${benchCount} on bench`;
    }
    return `${playerCount} player${playerCount === 1 ? "" : "s"} → ${distText}`;
  }

  function renderPlayerBench() {
    const tray = $("player-bench-tray");
    if (!tray) return;
    const bench = state.setup.unassignedPlayers || [];
    const draggingAssigned = Boolean(
      draggedPlayerPayload && draggedPlayerPayload.sourceTeamIdx !== null
    );
    const selectingAssigned = Boolean(
      state.setup.selectedPlayer && state.setup.selectedPlayer.sourceTeamIdx !== null
    );

    tray.innerHTML = "";
    if (bench.length === 0 && !draggingAssigned && !selectingAssigned) {
      tray.classList.add("hidden");
      return;
    }

    tray.classList.remove("hidden");
    tray.classList.toggle("bench-empty-assigned", bench.length === 0);

    if (bench.length > 0) {
      for (const name of bench) {
        tray.appendChild(createPlayerPillEl(name, null));
      }
      if (!state.setup.draftInputExpanded) {
        const addMoreBtn = document.createElement("button");
        addMoreBtn.type = "button";
        addMoreBtn.className = "bench-add-pill-btn";
        addMoreBtn.textContent = "＋";
        addMoreBtn.title = "Add more guests";
        addMoreBtn.setAttribute("aria-label", "Add more guests");
        addMoreBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          audio.playSfx("button_click");
          toggleDraftPlayersDrawer(true);
        });
        tray.appendChild(addMoreBtn);

        const rosterBtn = document.createElement("button");
        rosterBtn.type = "button";
        rosterBtn.className = "bench-add-pill-btn bench-roster-pill-btn";
        rosterBtn.textContent = "👥";
        rosterBtn.title = "Open Saved Roster & Groups";
        rosterBtn.setAttribute("aria-label", "Open Saved Roster and Groups");
        rosterBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          audio.playSfx("button_click");
          openRosterModal();
        });
        tray.appendChild(rosterBtn);
      }
    } else {
      const hint = document.createElement("span");
      hint.className = "bench-empty-hint";
      hint.textContent = selectingAssigned
        ? `Click here to return ${state.setup.selectedPlayer.name} to the bench`
        : "Drop here to move player back to the bench";
      tray.appendChild(hint);
    }
  }

  const DEFAULT_STEP1_TEAM_CHECKIN_LINE =
    "Like your team name and mascot? Ask to reroll, or give us your own custom creation!";

  function prefetchStep1TeamCheckinLine() {
    if (
      state.setup.teamCheckinSpoken ||
      !isTeamMode() ||
      audio.voiceEngine === "off" ||
      getAssignedPlayerCount() === 0 ||
      (state.setup.unassignedPlayers || []).length > 0
    ) {
      return;
    }
    const line =
      state.setup.pendingTeamCheckinLine ||
      hostLine("step1TeamCheckin") ||
      DEFAULT_STEP1_TEAM_CHECKIN_LINE;
    state.setup.pendingTeamCheckinLine = line;
    audio.prefetchTts(line);
  }

  function maybeSpeakStep1TeamCheckin() {
    if (
      state.setup.teamCheckinSpoken ||
      state.setup.mascotsBatchBusy ||
      state.teamIntroActive ||
      state.setup.step !== 1 ||
      $("screen-setup")?.classList.contains("hidden") ||
      document.querySelector("#team-names-list .team-avatar-box.generating")
    ) {
      return;
    }
    state.setup.teamCheckinSpoken = true;
    const line =
      state.setup.pendingTeamCheckinLine ||
      hostLine("step1TeamCheckin") ||
      DEFAULT_STEP1_TEAM_CHECKIN_LINE;
    state.setup.pendingTeamCheckinLine = "";
    if (audio.voiceEngine !== "off") {
      audio.speak(line);
    }
  }

  function isStep1Ready() {
    if (isRosterPickPhase()) return false;
    const teamCount = Math.max(0, Number(state.setup.numTeams) || 0);
    if (teamCount <= 0) return false;
    const teamMode = isTeamMode();
    if (teamMode && (state.setup.unassignedPlayers || []).length > 0) return false;
    const defaultRe = teamMode ? /^team\s*\d+$/i : /^player\s*\d+$/i;
    for (let idx = 0; idx < teamCount; idx++) {
      const val = (state.setup.teamNames[idx] || "").trim();
      if (!val || defaultRe.test(val) || !hasAssignedMascot(idx)) {
        return false;
      }
    }
    return true;
  }

  function syncStep1GuidedProgression() {
    const stageArea = $("step1-stage-area");
    const countBar = document.querySelector("#setup-step-1 .team-count-bar");
    const fillOrderBtn = $("btn-fill-order-teams");
    const randBtn = $("btn-randomize-teams");
    const funNamesBtn = $("btn-fun-names");
    const mascotBtn = $("btn-generate-icons");
    const introBtn = $("btn-introduce-teams");
    const nextBtn = $("btn-step1-next");
    const guideBanner = $("step1-guide-banner");
    const guideStepPill = $("step1-guide-step-pill");
    const guideText = $("step1-guide-text");
    const checkinBanner = $("step1-team-checkin-banner");

    const setCue = (el, cls, active) => {
      if (el) el.classList.toggle(cls, Boolean(active));
    };

    const pickPhase = isRosterPickPhase();
    const teamMode = isTeamMode();
    const teamCount = Math.max(0, Number(state.setup.numTeams) || 0);
    const benchCount = (state.setup.unassignedPlayers || []).length;
    const defaultRe = teamMode ? /^team\s*\d+$/i : /^player\s*\d+$/i;

    const rowHasCustomName = Array.from({ length: teamCount }, (_, idx) => {
      const val = (state.setup.teamNames[idx] || "").trim();
      return Boolean(val) && !defaultRe.test(val);
    });
    const rowHasMascot = Array.from({ length: teamCount }, (_, idx) =>
      hasAssignedMascot(idx)
    );

    let stage = "none";
    if (!pickPhase && teamCount > 0) {
      const allNamesReady = rowHasCustomName.every(Boolean);
      const allMascotsAssigned = rowHasMascot.every(Boolean);

      if (teamMode && benchCount > 0) {
        stage = "deal";
      } else if (!allNamesReady) {
        stage = "names";
      } else if (!allMascotsAssigned) {
        stage = "mascots";
      } else {
        const alreadyIntroduced = Boolean(
          state.setup.introducedTeamsKey &&
            state.setup.introducedTeamsKey === getSetupTeamsIntroKey()
        );
        stage = alreadyIntroduced ? "ready_next" : "checkin_intro";
      }
    }

    const step1Ready = isStep1Ready();

    if (stageArea) {
      stageArea.dataset.guideStage = stage;
    }

    document.querySelectorAll("#team-names-list .team-input-row").forEach((row) => {
      const idx = Number(row.dataset.teamIdx);
      const needsName = stage === "names" && !rowHasCustomName[idx];
      const needsMascot = stage === "mascots" && !rowHasMascot[idx];
      row.classList.toggle("step1-row-needs-name", needsName);
      row.classList.toggle("step1-row-needs-mascot", needsMascot);
    });

    setCue(countBar, "step1-count-highlight", stage === "deal");
    setCue(fillOrderBtn, "step1-guide-active-gold", stage === "deal");
    setCue(randBtn, "step1-guide-active-gold", stage === "deal");
    if (randBtn) {
      randBtn.classList.toggle("btn-gold", stage === "deal");
      randBtn.classList.toggle("btn-ghost", stage !== "deal");
    }

    setCue(funNamesBtn, "step1-guide-active-gold", teamMode && stage === "names");
    setCue(mascotBtn, "step1-guide-active-purple", stage === "mascots");

    setCue(introBtn, "step1-guide-active-ready", teamMode && stage === "checkin_intro");
    if (nextBtn) {
      nextBtn.disabled = !step1Ready;
      if (step1Ready) {
        nextBtn.title = "";
      } else if (stage === "deal") {
        nextBtn.title = "Deal all players into teams before continuing";
      } else if (stage === "names") {
        nextBtn.title = teamMode
          ? "Give every team a name before continuing"
          : "Enter a name for every player before continuing";
      } else {
        nextBtn.title = teamMode
          ? "Pick a mascot for every team before continuing"
          : "Pick a mascot for every player before continuing";
      }
    }
    setCue(nextBtn, "step1-guide-active-ready", step1Ready);
    setCue(nextBtn, "step1-nav-subdued", !step1Ready);

    if (guideBanner && guideStepPill && guideText) {
      if (stage === "deal") {
        guideBanner.dataset.tone = "gold";
        guideStepPill.textContent = "STEP 1 OF 3";
        guideText.innerHTML =
          `Confirm team count (<strong>${teamCount}</strong> selected), then click <strong>Fill in Order</strong> or <strong>Randomize</strong> — or click/drag players into teams.`;
        guideBanner.classList.remove("hidden");
      } else if (stage === "names") {
        guideBanner.dataset.tone = "gold";
        guideStepPill.textContent = teamMode ? "STEP 2 OF 3" : "STEP 1 OF 2";
        guideText.innerHTML = teamMode
          ? `Name your teams — click <strong>🎲 Fun Names</strong> for all at once, type in any box, or roll <strong>🎲</strong> next to a team.`
          : `Name your players — type in any box or roll <strong>🎲</strong> next to a player.`;
        guideBanner.classList.remove("hidden");
      } else if (stage === "mascots") {
        guideBanner.dataset.tone = "purple";
        guideStepPill.textContent = teamMode ? "STEP 3 OF 3" : "STEP 2 OF 2";
        guideText.innerHTML = teamMode
          ? `Pick team mascots — click <strong>🎭 Shuffle Mascots</strong> for everyone, or tap <strong>＋ Mascot</strong> / <strong>🖼️</strong> on any row.`
          : `Pick player mascots — click <strong>🎭 Shuffle Mascots</strong> for everyone, or tap <strong>＋ Mascot</strong> / <strong>🖼️</strong> on any row.`;
        guideBanner.classList.remove("hidden");
      } else {
        guideBanner.classList.add("hidden");
      }
    }

    if (checkinBanner) {
      checkinBanner.classList.toggle("hidden", !(teamMode && stage === "checkin_intro"));
    }
    if (teamMode && stage === "checkin_intro") {
      maybeSpeakStep1TeamCheckin();
    }
  }

  function renderDraftPlayersPreview() {
    const drawer = $("player-draft-drawer");
    const inputRow = $("draft-input-row");
    const addGuestsBtn = $("btn-draft-players");
    const summaryEl = $("draft-split-summary");
    const fillOrderBtn = $("btn-fill-order-teams");
    const randBtn = $("btn-randomize-teams");
    const reshuffleAllBtn = $("btn-reshuffle-all-teams");
    const introBtn = $("btn-introduce-teams");
    const assignHint = $("player-assign-hint");

    syncTeamCountPillsAndAutoSuggest({ allowAutoSuggest: false });

    const totalPlayers = getAllRosterPlayers().length;
    const benchCount = (state.setup.unassignedPlayers || []).length;
    const assignedCount = getAssignedPlayerCount();
    const draggingAssigned = Boolean(
      draggedPlayerPayload && draggedPlayerPayload.sourceTeamIdx !== null
    );
    const selectingAssigned = Boolean(
      state.setup.selectedPlayer && state.setup.selectedPlayer.sourceTeamIdx !== null
    );

    if (totalPlayers === 0) {
      state.setup.draftInputExpanded = true;
    }

    const pickPhase = isRosterPickPhase();
    const teamMode = isTeamMode();
    const showBenchTray = !pickPhase && teamMode && (benchCount > 0 || draggingAssigned || selectingAssigned);

    renderPlayerBench();

    if (drawer) {
      drawer.classList.toggle("hidden", !showBenchTray);
    }

    if (addGuestsBtn) {
      addGuestsBtn.classList.toggle("hidden", pickPhase);
      addGuestsBtn.textContent =
        totalPlayers > 0 ? `👥 Edit Players (${totalPlayers})` : "👥 Edit Players";
    }

    if (summaryEl) {
      if (!teamMode || totalPlayers === 0 || state.setup.numTeams === 0) {
        summaryEl.classList.add("hidden");
      } else {
        summaryEl.textContent = formatSplitPreview(totalPlayers, state.setup.numTeams);
        summaryEl.classList.remove("hidden");
      }
    }

    if (fillOrderBtn) {
      fillOrderBtn.classList.toggle("hidden", !teamMode || benchCount === 0);
    }

    if (randBtn) {
      if (!teamMode || totalPlayers === 0) {
        randBtn.classList.add("hidden");
      } else {
        randBtn.classList.remove("hidden");
        randBtn.disabled = false;
        if (assignedCount > 0 && benchCount > 0) {
          randBtn.textContent = `🎲 Deal Remaining (${benchCount})`;
        } else if (assignedCount > 0 && benchCount === 0) {
          randBtn.textContent = "🔄 Reshuffle All";
        } else {
          randBtn.textContent = "🎲 Randomize";
        }
      }
    }

    if (reshuffleAllBtn) {
      reshuffleAllBtn.classList.toggle("hidden", !teamMode || !(assignedCount > 0 && benchCount > 0));
    }

    if (introBtn) {
      introBtn.classList.toggle("hidden", assignedCount === 0 || state.setup.numTeams === 0);
    }

    if (assignHint) {
      if (state.setup.selectedPlayer) {
        assignHint.textContent = `Click a team to place ${state.setup.selectedPlayer.name} (Esc to cancel)`;
        assignHint.classList.remove("hidden");
      } else {
        assignHint.textContent = "";
        assignHint.classList.add("hidden");
      }
    }

    syncStep1GuidedProgression();
  }

  function toggleDraftPlayersDrawer(forceOpen = null) {
    const nextOpen = forceOpen !== null ? Boolean(forceOpen) : !state.setup.draftInputExpanded;
    state.setup.draftInputExpanded = nextOpen;
    state.setup.draftDrawerOpen = nextOpen;
    renderDraftPlayersPreview();
    if (nextOpen) {
      setTimeout(() => $("draft-players-input")?.focus(), 20);
    }
  }

  function fillTeamsInOrder() {
    flushDraftInputToBench({ silent: true });
    const bench = [...(state.setup.unassignedPlayers || [])];
    const allPlayers = getAllRosterPlayers();
    if (!allPlayers.length) {
      showToast("Add at least one guest name first!");
      return;
    }
    if (!bench.length) return;

    audio.playSfx("button_click");
    const teamCount = Math.max(1, Math.min(6, Math.min(state.setup.numTeams, allPlayers.length)));
    if (teamCount !== state.setup.numTeams) {
      state.setup.numTeams = teamCount;
    }
    while (state.setup.teamMembers.length < teamCount) {
      state.setup.teamMembers.push([]);
    }

    const totalPlayers = allPlayers.length;
    const base = Math.floor(totalPlayers / teamCount);
    const rem = totalPlayers % teamCount;
    const targetSizes = Array.from({ length: teamCount }, (_, idx) => base + (idx < rem ? 1 : 0));

    let benchIdx = 0;
    // Fill each team contiguously in order up to its target size
    for (let t = 0; t < teamCount && benchIdx < bench.length; t++) {
      while (state.setup.teamMembers[t].length < targetSizes[t] && benchIdx < bench.length) {
        state.setup.teamMembers[t].push(bench[benchIdx++]);
      }
    }
    // If any players remain (e.g. another team was manually overloaded), place in smallest team in order
    while (benchIdx < bench.length) {
      let minTeam = 0;
      for (let t = 1; t < teamCount; t++) {
        if (state.setup.teamMembers[t].length < state.setup.teamMembers[minTeam].length) {
          minTeam = t;
        }
      }
      state.setup.teamMembers[minTeam].push(bench[benchIdx++]);
    }

    state.setup.unassignedPlayers = [];
    state.setup.selectedPlayer = null;
    state.setup.draftInputExpanded = false;
    hideUnassignedBanner();
    syncTeamCountPillsAndAutoSuggest({ allowAutoSuggest: false });
    renderTeamInputs();
  }

  async function getMascotLibrary() {
    if (!state.mascotLibraryCache) {
      state.mascotLibraryCache = await apiJson("/api/mascots/library").catch(() => ({
        builtins: [],
        saved: [],
      }));
    }
    return state.mascotLibraryCache || { builtins: [], saved: [] };
  }

  function buildFunTeamSavedMap(lib) {
    // Build lookup of previously saved AI mascots that match an official FUN_TEAM_NAMES entry
    // (personal/guest names in saved cache are strictly ignored).
    const savedByFunKey = new Map();
    (lib?.saved || []).forEach((item) => {
      const key = (item.name || "").trim().toLowerCase();
      if (key && FUN_TEAM_MASCOT_MAP[key] && !savedByFunKey.has(key)) {
        savedByFunKey.set(key, item.cache_key);
      }
    });
    const libAssignments = lib?.assignments || {};
    FUN_TEAM_NAMES.forEach((name) => {
      const key = name.toLowerCase();
      if (savedByFunKey.has(key)) return;
      const norm = key.replace(/^the\s+/, "").replace(/[^a-z0-9\s]+/g, " ").replace(/\s+/g, " ").trim();
      const cKey = libAssignments[key] || libAssignments[norm];
      if (cKey) savedByFunKey.set(key, cKey);
    });
    return savedByFunKey;
  }

  function resolveFunTeamMascotAssignment(name, savedByFunKey) {
    const key = (name || "").trim().toLowerCase();
    const savedKey = savedByFunKey.get(key) || null;
    const builtinId = savedKey ? null : FUN_TEAM_MASCOT_MAP[key] || null;
    const uniqKey = savedKey
      ? `cache:${savedKey}`
      : builtinId
        ? `builtin:${builtinId}`
        : `name:${key}`;
    return { name, builtinId, cacheKey: savedKey, uniqKey };
  }

  function collectUsedTeamMascotKeys(teamCount, skipIdx, savedByFunKey) {
    const used = new Set();
    for (let idx = 0; idx < teamCount; idx++) {
      if (idx === skipIdx) continue;
      const otherName = (state.setup.teamNames[idx] || "").trim();
      if (!otherName) continue;
      const hist = getMascotHistory(otherName);
      const cur = hist.idx >= 0 ? hist.entries?.[hist.idx] : null;
      if (cur?.iconKind && cur?.iconId) {
        used.add(`${cur.iconKind}:${cur.iconId}`);
        continue;
      }
      const mapped = resolveFunTeamMascotAssignment(otherName, savedByFunKey);
      if (mapped.cacheKey || mapped.builtinId) {
        used.add(mapped.uniqKey);
      }
    }
    return used;
  }

  function pickOfflineMatchedFunTeams(count, lib, { excludeNames = null, excludeMascotKeys = null } = {}) {
    const savedByFunKey = buildFunTeamSavedMap(lib);
    const excludedNameSet = excludeNames instanceof Set ? excludeNames : new Set();
    const usedMascotKeys = new Set(excludeMascotKeys instanceof Set ? excludeMascotKeys : []);

    const candidates = shuffleArray(FUN_TEAM_NAMES);
    const chosen = [];

    // Pass 1: select unused fun names whose matched mascot (saved exact match or curated Studio Mascot) is unique in this game
    for (const name of candidates) {
      if (chosen.length >= count) break;
      if (excludedNameSet.has(name.toLowerCase())) continue;
      const entry = resolveFunTeamMascotAssignment(name, savedByFunKey);
      if (usedMascotKeys.has(entry.uniqKey)) continue;
      usedMascotKeys.add(entry.uniqKey);
      chosen.push({ name: entry.name, builtinId: entry.builtinId, cacheKey: entry.cacheKey });
    }

    // Pass 2: allow mascot reuse if needed, still avoiding excluded team names
    for (const name of candidates) {
      if (chosen.length >= count) break;
      if (excludedNameSet.has(name.toLowerCase())) continue;
      if (chosen.some((c) => c.name === name)) continue;
      const entry = resolveFunTeamMascotAssignment(name, savedByFunKey);
      chosen.push({ name: entry.name, builtinId: entry.builtinId, cacheKey: entry.cacheKey });
    }

    // Fallback safety if count somehow exceeds remaining fun names
    for (const name of candidates) {
      if (chosen.length >= count) break;
      if (chosen.some((c) => c.name === name)) continue;
      const entry = resolveFunTeamMascotAssignment(name, savedByFunKey);
      chosen.push({ name: entry.name, builtinId: entry.builtinId, cacheKey: entry.cacheKey });
    }
    return chosen;
  }

  async function pinAndPreloadOfflineMascots(assignments) {
    if (!assignments || !assignments.length) return;
    await Promise.all(
      assignments.map(async ({ name, builtinId, cacheKey }) => {
        if (builtinId || cacheKey) {
          await apiJson("/api/team-icons/assign", {
            method: "POST",
            body: JSON.stringify({
              team_name: name,
              builtin_id: builtinId || null,
              cache_key: cacheKey || null,
            }),
          }).catch(() => {});
        }
        const key = name.toLowerCase();
        state.teamIconVersions[key] = (state.teamIconVersions[key] || 0) + 1;
        await fetchAndStoreMascot(name, false);
      })
    );
    state.mascotsGenerated = true;
    updateTeamActionLabels();
  }

  async function applyShuffledTeamsAndMascots(nextNames, nextMembers, { offlineAssignments = null } = {}) {
    const teamCount = nextNames.length;
    state.setup.teamNames = nextNames;
    state.setup.teamMembers = nextMembers;
    state.setup.assignedMascots = Array.from({ length: teamCount }, () => true);
    state.setup.mascotPrompts = Array.from({ length: teamCount }, () => "");
    state.setup.pendingMascotPrompts = {};
    state.setup.mascotsBatchBusy = true;
    prefetchStep1TeamCheckinLine();

    try {
      let assignments = offlineAssignments;
      if (!assignments) {
        const lib = await getMascotLibrary();
        const bankPool = shuffleArray([
          ...(lib.builtins || []).map((b) => ({ builtinId: b.id, cacheKey: null })),
          ...(lib.saved || []).map((s) => ({ builtinId: null, cacheKey: s.cache_key })),
        ]);
        assignments = nextNames.map((name, idx) => ({
          name,
          builtinId: bankPool.length ? bankPool[idx % bankPool.length].builtinId : null,
          cacheKey: bankPool.length ? bankPool[idx % bankPool.length].cacheKey : null,
        }));
      }
      // Always pull from the mascot bank by default (0 tokens); AI generation is explicit-click only
      await pinAndPreloadOfflineMascots(assignments);
      renderTeamInputs();
    } finally {
      state.setup.mascotsBatchBusy = false;
      syncStep1GuidedProgression();
    }
  }

  function randomizeDraftedTeams({ dealRemainingOnly = false } = {}) {
    flushDraftInputToBench({ silent: true });
    const allPlayers = getAllRosterPlayers();
    if (!allPlayers.length) {
      showToast("Add at least one guest name first!");
      return;
    }

    audio.playSfx("button_click");
    const teamCount = Math.max(1, Math.min(6, Math.min(state.setup.numTeams, allPlayers.length)));
    if (teamCount !== state.setup.numTeams) {
      state.setup.numTeams = teamCount;
    }

    while (state.setup.teamMembers.length < teamCount) {
      state.setup.teamMembers.push([]);
    }

    const bench = [...(state.setup.unassignedPlayers || [])];
    const assignedCount = getAssignedPlayerCount();

    if (dealRemainingOnly && assignedCount > 0 && bench.length > 0) {
      // Deal only unassigned players into the currently smallest teams
      const shuffledBench = shuffleArray(bench);
      for (const player of shuffledBench) {
        let minSize = Infinity;
        for (let t = 0; t < teamCount; t++) {
          const len = (state.setup.teamMembers[t] || []).length;
          if (len < minSize) minSize = len;
        }
        const candidateTeams = [];
        for (let t = 0; t < teamCount; t++) {
          if ((state.setup.teamMembers[t] || []).length === minSize) {
            candidateTeams.push(t);
          }
        }
        const pickIdx = candidateTeams[Math.floor(Math.random() * candidateTeams.length)];
        state.setup.teamMembers[pickIdx].push(player);
      }
      state.setup.unassignedPlayers = [];
    } else {
      // Full shuffle across all active teams
      const shuffled = shuffleArray(allPlayers);
      const buckets = Array.from({ length: teamCount }, () => []);
      shuffled.forEach((player, idx) => {
        buckets[idx % teamCount].push(player);
      });
      for (let t = 0; t < teamCount; t++) {
        state.setup.teamMembers[t] = buckets[t];
      }
      state.setup.unassignedPlayers = [];
    }

    state.setup.selectedPlayer = null;
    state.setup.draftShuffled = true;
    state.setup.draftInputExpanded = false;
    hideUnassignedBanner();
    syncTeamCountPillsAndAutoSuggest({ allowAutoSuggest: false });
    renderTeamInputs();
  }

  function stopTeamIntroductions() {
    if (!state.teamIntroActive) return;
    state.teamIntroRunId += 1;
    state.teamIntroActive = false;
    audio.stopTts();
    $("overlay-team-intro")?.classList.add("hidden");
  }

  async function runTeamIntroductions() {
    const overlay = $("overlay-team-intro");
    const card = $("team-intro-card");
    const kickerEl = $("team-intro-kicker");
    const avatarEl = $("team-intro-avatar");
    const nameEl = $("team-intro-name");
    const rosterEl = $("team-intro-roster");
    if (!overlay || !card || !kickerEl || !avatarEl || !nameEl || !rosterEl) return;

    const count = state.setup.numTeams;
    const teams = Array.from({ length: count }, (_, idx) => {
      const name = getSetupTeamDisplayName(idx);
      const members = Array.isArray(state.setup.teamMembers[idx])
        ? state.setup.teamMembers[idx].filter(Boolean)
        : [];
      const spoken = members.length
        ? `Team ${idx + 1}: ${name}! Welcome to the stage ${formatSpokenList(members)}!`
        : `Team ${idx + 1}: ${name}! Welcome to the stage!`;
      return { idx, name, members, spoken };
    });
    if (!teams.length) return;

    toggleDraftPlayersDrawer(false);
    audio.stopTts();

    const runId = ++state.teamIntroRunId;
    state.teamIntroActive = true;
    overlay.classList.remove("hidden");

    // Prefetch first team's intro audio right away
    if (audio.voiceEngine !== "off") {
      audio.prefetchTts(teams[0].spoken);
    }

    for (let i = 0; i < teams.length; i++) {
      if (state.teamIntroRunId !== runId) return;
      const t = teams[i];

      // Prefetch the next team's voice line while this team is introduced
      if (i + 1 < teams.length && audio.voiceEngine !== "off") {
        audio.prefetchTts(teams[i + 1].spoken);
      }

      card.style.setProperty("--team-accent", getTeamAccent(t.idx));
      kickerEl.textContent = `TEAM ${i + 1} OF ${teams.length}`;
      avatarEl.src = getTeamIconUrl(t.name, false);
      avatarEl.alt = `${t.name} mascot`;
      nameEl.textContent = t.name;

      if (t.members.length > 0) {
        rosterEl.innerHTML = t.members
          .map((m) => `<span class="team-intro-member-pill">${escapeHtml(m)}</span>`)
          .join("");
        rosterEl.classList.remove("hidden");
      } else {
        rosterEl.innerHTML = "";
        rosterEl.classList.add("hidden");
      }

      card.classList.remove("intro-enter");
      void card.offsetWidth;
      card.classList.add("intro-enter");

      audio.playSfx("round_transition", { gain: 0.65 });

      if (audio.voiceEngine !== "off") {
        await audio.speak(t.spoken);
      } else {
        await new Promise((r) => setTimeout(r, 1400));
      }
      if (state.teamIntroRunId !== runId) return;

      if (i === teams.length - 1) {
        state.setup.introducedTeamsKey = getSetupTeamsIntroKey();
        syncStep1GuidedProgression();
      }

      // 1.25s beat between teams (and a brief beat after the final team)
      await new Promise((r) => setTimeout(r, 1250));
      if (state.teamIntroRunId !== runId) return;
    }

    state.teamIntroActive = false;
    overlay.classList.add("hidden");
    syncStep1GuidedProgression();
  }

  function updateTeamActionLabels() {
    const count = Math.max(0, state.setup.numTeams || 0);
    const pickPhase = isRosterPickPhase();
    const mascotBtn = $("btn-generate-icons");
    if (mascotBtn) {
      mascotBtn.classList.toggle("hidden", pickPhase || count === 0);
      if (isZeroTokenMode()) {
        mascotBtn.textContent = "🎭 Shuffle Mascots";
        mascotBtn.title = "Shuffle studio mascots for all players/teams (Zero-Token Mode)";
      } else {
        mascotBtn.textContent = state.mascotsGenerated
          ? "🔄 Regenerate Mascots"
          : "🎨 Generate Mascots";
        mascotBtn.title = "Generate or regenerate AI mascot icons";
      }
    }
    const namesBtn = $("btn-fun-names");
    if (namesBtn) {
      namesBtn.classList.toggle("hidden", !isTeamMode() || count === 0);
      const hasNonDefaultName = state.setup.teamNames
        .slice(0, count)
        .some((n, idx) => (n || "").trim() && (n || "").trim() !== `Team ${idx + 1}`);
      namesBtn.textContent =
        state.funNamesGenerated || hasNonDefaultName
          ? "🔄 Regenerate Names"
          : "🎲 Fun Names";
    }
    syncStep1GuidedProgression();
  }

  function renderCategories() {
    state.setup.categoryFilter = "";
    renderTeamDraftBoard();
    renderCategoryGroupsOnly("");
    updateCategoryDraftOfflineLock();
    syncStep3NextButton();
  }

  function renderCategoryGroupsOnly(filterOverride = null) {
    const filter = (
      filterOverride !== null ? filterOverride : state.setup.categoryFilter || ""
    )
      .trim()
      .toLowerCase();
    const groupsContainer = $("categories-groups");
    groupsContainer.innerHTML = "";

    for (const group of state.categoriesData.groups || []) {
      const matching = (group.categories || []).filter((c) =>
        c.toLowerCase().includes(filter)
      );
      if (!matching.length) continue;

      const box = document.createElement("div");
      box.className = "cat-group-box";

      const titleBtn = document.createElement("button");
      titleBtn.type = "button";
      titleBtn.className = "cat-group-title-btn";
      titleBtn.title = `Randomly draft 1 topic from ${group.name}`;
      const titleText = document.createElement("span");
      titleText.textContent = `${group.icon || ""} ${group.name}`;
      const randHint = document.createElement("span");
      randHint.className = "group-rand-hint";
      randHint.textContent = "🎲";
      titleBtn.appendChild(titleText);
      titleBtn.appendChild(randHint);
      titleBtn.addEventListener("click", () => {
        audio.playSfx("button_click");
        const available = matching.filter((c) => !findCategoryOwner(c));
        if (!available.length) {
          showToast(`All topics in ${group.name} are already drafted!`);
          return;
        }
        const pick = available[Math.floor(Math.random() * available.length)];
        if (addCategoryPick(pick, { deferAdvance: true })) {
          const pickedTeam = state.setup.activeDraftTeam;
          renderCategories();
          speakCategorySelection(pick, pickedTeam);
        }
      });
      box.appendChild(titleBtn);

      const wrap = document.createElement("div");
      wrap.className = "chips-wrap";

      for (const cat of matching) {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "cat-chip";
        const owner = findCategoryOwner(cat);
        if (owner) {
          chip.classList.add("selected");
          chip.style.setProperty("--team-accent", getTeamAccent(owner.teamIdx));
        }
        chip.textContent = cat;
        chip.addEventListener("click", () => {
          audio.playSfx("button_click");
          const currentOwner = findCategoryOwner(cat);
          if (currentOwner) {
            removeCategoryPick(currentOwner.teamIdx, currentOwner.pickIdx);
          } else {
            if (addCategoryPick(cat, { deferAdvance: true })) {
              const pickedTeam = state.setup.activeDraftTeam;
              renderCategories();
              speakCategorySelection(cat, pickedTeam);
            }
          }
        });
        wrap.appendChild(chip);
      }

      box.appendChild(wrap);
      groupsContainer.appendChild(box);
    }

    // Custom categories row (hidden in Offline / Zero-Token Mode)
    const customRow = $("custom-cats-row");
    customRow.innerHTML = "";
    if (!isEffectiveOfflineBank() && state.setup.customCategories.length > 0) {
      customRow.classList.remove("hidden");
      for (const customCat of state.setup.customCategories) {
        const chip = document.createElement("button");
        chip.type = "button";
        const owner = findCategoryOwner(customCat);
        chip.className = "cat-chip" + (owner ? " selected" : "");
        if (owner) {
          chip.style.setProperty("--team-accent", getTeamAccent(owner.teamIdx));
        }
        chip.textContent = `✨ ${customCat}`;
        chip.addEventListener("click", () => {
          audio.playSfx("button_click");
          const currentOwner = findCategoryOwner(customCat);
          if (currentOwner) {
            removeCategoryPick(currentOwner.teamIdx, currentOwner.pickIdx);
          } else {
            if (addCategoryPick(customCat, { deferAdvance: true })) {
              const pickedTeam = state.setup.activeDraftTeam;
              renderCategories();
              speakCategorySelection(customCat, pickedTeam);
            }
          }
        });
        customRow.appendChild(chip);
      }
    } else {
      customRow.classList.add("hidden");
    }
  }

  function getSetupConfigKey() {
    const s = state.setup;
    const effectiveCount = Math.max(1, s.numTeams || 0);
    const teamNames = Array.from({ length: effectiveCount }, (_, i) => getSetupTeamDisplayName(i));
    const teamMembers = teamNames.map((_, idx) =>
      Array.isArray(s.teamMembers?.[idx]) ? s.teamMembers[idx].filter(Boolean) : []
    );
    const cfg = state.config?.settings;
    const zeroToken = isZeroTokenMode();
    const effectiveOfflineBank = isEffectiveOfflineBank();
    return JSON.stringify({
      playMode: s.playMode,
      numRounds: s.numRounds,
      teamNames,
      teamMembers,
      categories: getSelectedCategories(),
      difficulties: Array.from(s.difficulties).sort(),
      formatMode: s.formatMode,
      allowedFormats: getSelectedFormats().slice().sort(),
      timerSeconds: s.timerSeconds,
      effectiveOfflineBank,
      zeroToken,
      useSearchGrounding: zeroToken ? false : s.useSearchGrounding,
      provider: cfg?.primary_provider || "gemini",
      model:
        cfg?.primary_provider === "mistral"
          ? cfg?.mistral_model || ""
          : cfg?.gemini_model || "",
    });
  }

  function isPreparedGameValid() {
    return Boolean(
      state.setup.preparedGameState &&
        state.setup.preparedConfigKey &&
        state.setup.preparedConfigKey === getSetupConfigKey()
    );
  }

  function syncBroadcastStepAvailability() {
    const tab6 = document.querySelector('.step-tab[data-step="6"]');
    if (tab6) {
      tab6.classList.toggle("step-locked", !isPreparedGameValid());
    }
  }

  function invalidatePreparedGame() {
    state.setup.preparedGameState = null;
    state.setup.preparedConfigKey = "";
    state.setup.prepConfigKeyInFlight = "";
    state.setup.prepReady = false;
    state.setup.prepWarmupQuestion = "";
    state.setup.prepWarmupAnswer = "";
    syncBroadcastStepAvailability();
  }

  function handleSetupConfigChangedOnLateSteps() {
    syncBroadcastStepAvailability();
    if (state.setup.step === 5 && !isPreparedGameValid()) {
      const sameInFlight =
        state.setup.prepInFlight &&
        state.setup.prepConfigKeyInFlight === getSetupConfigKey();
      if (!sameInFlight) {
        enterStep5GetQuestions();
      }
    } else if (state.setup.step === 6) {
      renderBroadcastPreview();
    }
  }

  let step5StatusIntervalId = null;
  let step5WarmupBeatTimer = null;
  let step5RevealReadyTimer = null;
  let step5ResolveWarmupBeat = null;
  let step5SkipHandler = null;

  function cancelStep5Prep({ stopAudio = false } = {}) {
    state.setup.prepRunId = (state.setup.prepRunId || 0) + 1;
    state.setup.prepInFlight = false;
    state.setup.prepConfigKeyInFlight = "";
    if (step5StatusIntervalId) {
      clearInterval(step5StatusIntervalId);
      step5StatusIntervalId = null;
    }
    if (step5WarmupBeatTimer) {
      clearTimeout(step5WarmupBeatTimer);
      step5WarmupBeatTimer = null;
    }
    if (step5RevealReadyTimer) {
      clearTimeout(step5RevealReadyTimer);
      step5RevealReadyTimer = null;
    }
    if (step5ResolveWarmupBeat) {
      step5ResolveWarmupBeat();
      step5ResolveWarmupBeat = null;
    }
    const skipBtn = $("btn-step5-skip");
    if (skipBtn && step5SkipHandler) {
      skipBtn.removeEventListener("click", step5SkipHandler);
      step5SkipHandler = null;
    }
    if (stopAudio) {
      audio.stopTts();
      audio.stopMusic();
    }
  }

  async function enterStep5GetQuestions() {
    const prepBox = $("step5-prep-box");
    const spinner = $("step5-spinner");
    const eq = $("step5-eq");
    const titleEl = $("step5-title");
    const subtitleEl = $("step5-subtitle");
    const tidbitCard = $("step5-tidbit-card");
    const tidbitQ = $("step5-tidbit-q");
    const tidbitTimer = $("step5-tidbit-timer");
    const tidbitTimerFill = $("step5-tidbit-timer-fill");
    const tidbitA = $("step5-tidbit-a");
    const skipBtn = $("btn-step5-skip");
    const nextBtn = $("btn-step5-next");
    const errorEl = $("step5-error");

    if (errorEl) errorEl.classList.add("hidden");

    // If questions are already prepared for the exact current setup, show Ready state without re-calling API
    if (isPreparedGameValid()) {
      cancelStep5Prep({ stopAudio: false });
      if (prepBox) prepBox.classList.add("ready");
      if (spinner) spinner.classList.add("hidden");
      if (eq) eq.classList.add("hidden");
      if (tidbitTimer) tidbitTimer.classList.add("hidden");
      if (skipBtn) skipBtn.classList.add("hidden");
      if (titleEl) titleEl.textContent = "Questions Ready!";
      if (subtitleEl) {
        subtitleEl.textContent = "Your questions are locked and loaded. Continue to preview the broadcast!";
      }
      if (state.setup.prepWarmupQuestion && tidbitCard && tidbitQ && tidbitA) {
        tidbitQ.textContent = state.setup.prepWarmupQuestion;
        tidbitA.textContent = state.setup.prepWarmupAnswer ? `Answer: ${state.setup.prepWarmupAnswer}` : "";
        tidbitCard.classList.remove("hidden");
        tidbitA.classList.toggle("hidden", !state.setup.prepWarmupAnswer);
      } else if (tidbitCard) {
        tidbitCard.classList.add("hidden");
      }
      if (nextBtn) {
        nextBtn.classList.remove("hidden");
        nextBtn.disabled = false;
      }
      activateWizardNextStrobe(5);
      syncBroadcastStepAvailability();
      return;
    }

    if (
      state.setup.prepInFlight &&
      state.setup.prepConfigKeyInFlight &&
      state.setup.prepConfigKeyInFlight === getSetupConfigKey()
    ) {
      return;
    }

    cancelStep5Prep({ stopAudio: true });
    const myRunId = state.setup.prepRunId;
    const isStale = () => state.setup.prepRunId !== myRunId || state.setup.step !== 5;

    state.setup.preparedGameState = null;
    state.setup.preparedConfigKey = "";
    state.setup.prepReady = false;
    state.setup.prepWarmupQuestion = "";
    state.setup.prepWarmupAnswer = "";
    syncBroadcastStepAvailability();

    const effectiveCount = Math.max(1, state.setup.numTeams || 0);
    if (state.setup.numTeams === 0) {
      state.setup.numTeams = effectiveCount;
    }
    const teamNames = Array.from({ length: effectiveCount }, (_, i) => getSetupTeamDisplayName(i));
    const teamMembers = teamNames.map((_, idx) =>
      Array.isArray(state.setup.teamMembers?.[idx])
        ? state.setup.teamMembers[idx].filter(Boolean)
        : []
    );
    const categories = getSelectedCategories();
    const difficulties = Array.from(state.setup.difficulties);
    const zeroToken = isZeroTokenMode();
    const effectiveOfflineBank = isEffectiveOfflineBank();

    if (!effectiveOfflineBank && categories.length === 0) {
      const msg = "Please draft at least one category in Step 3 or enable the Offline Default Bank.";
      if (prepBox) prepBox.classList.remove("ready");
      if (spinner) spinner.classList.add("hidden");
      if (eq) eq.classList.add("hidden");
      if (tidbitCard) tidbitCard.classList.add("hidden");
      if (skipBtn) skipBtn.classList.add("hidden");
      if (nextBtn) {
        nextBtn.classList.add("hidden");
        nextBtn.disabled = true;
      }
      if (titleEl) titleEl.textContent = "Categories Needed";
      if (subtitleEl) subtitleEl.textContent = "";
      if (errorEl) {
        errorEl.textContent = msg;
        errorEl.classList.remove("hidden");
      }
      showToast(msg, 4000);
      return;
    }
    if (difficulties.length === 0) {
      const msg = "Please select at least one difficulty tier (or Balanced Mix) in Step 4.";
      if (prepBox) prepBox.classList.remove("ready");
      if (spinner) spinner.classList.add("hidden");
      if (eq) eq.classList.add("hidden");
      if (tidbitCard) tidbitCard.classList.add("hidden");
      if (skipBtn) skipBtn.classList.add("hidden");
      if (nextBtn) {
        nextBtn.classList.add("hidden");
        nextBtn.disabled = true;
      }
      if (titleEl) titleEl.textContent = "Difficulty Needed";
      if (subtitleEl) subtitleEl.textContent = "";
      if (errorEl) {
        errorEl.textContent = msg;
        errorEl.classList.remove("hidden");
      }
      showToast(msg, 4000);
      return;
    }

    const configKeyAtStart = getSetupConfigKey();
    state.setup.prepInFlight = true;
    state.setup.prepConfigKeyInFlight = configKeyAtStart;
    triggerTeamIconPrefetch(buildSetupTeamIconItems(), false);

    if (prepBox) prepBox.classList.remove("ready");
    if (tidbitCard) tidbitCard.classList.add("hidden");
    if (tidbitTimer) tidbitTimer.classList.add("hidden");
    if (tidbitA) tidbitA.classList.add("hidden");
    if (nextBtn) {
      nextBtn.classList.add("hidden");
      nextBtn.disabled = true;
    }
    if (skipBtn) skipBtn.classList.add("hidden");

    const activeProvider = state.config?.settings?.primary_provider || "gemini";
    const activeModel =
      activeProvider === "mistral"
        ? state.config?.settings?.mistral_model
        : state.config?.settings?.gemini_model;

    if (!effectiveOfflineBank) {
      if (spinner) spinner.classList.remove("hidden");
      if (eq) eq.classList.remove("hidden");
      if (titleEl) titleEl.textContent = "Getting Your Questions Ready...";
      const statusPool = [
        `Connecting to ${activeProvider.toUpperCase()} (${activeModel || ""})${
          state.setup.useSearchGrounding ? " with Google Search Grounding" : ""
        }...`,
        "While we're getting your questions prepared...",
        "Consulting the trivia vault...",
        "Fact-checking answers...",
        "Warming up the buzzers...",
      ];
      let statusIdx = 0;
      if (subtitleEl) subtitleEl.textContent = statusPool[0];
      step5StatusIntervalId = setInterval(() => {
        if (isStale()) return;
        statusIdx = (statusIdx + 1) % statusPool.length;
        if (subtitleEl) subtitleEl.textContent = statusPool[statusIdx];
      }, 2600);
    } else {
      if (spinner) spinner.classList.add("hidden");
      if (eq) eq.classList.add("hidden");
      if (titleEl) titleEl.textContent = "🔥 How About a Quick Warm-Up?";
      if (subtitleEl) subtitleEl.textContent = "While we're getting your questions prepared...";
    }

    let gameReady = false;
    let skippedToNext = false;
    let warmupAnswer = "";
    let warmupSpeechPromise = null;
    let gameState = null;

    const runStep5ThinkingBar = (durationMs) => {
      if (!tidbitTimer || !tidbitTimerFill) return;
      tidbitTimer.classList.remove("hidden");
      tidbitTimerFill.style.transition = "none";
      tidbitTimerFill.style.transform = "scaleX(1)";
      void tidbitTimerFill.offsetWidth;
      tidbitTimerFill.style.transition = `transform ${durationMs}ms linear`;
      tidbitTimerFill.style.transform = "scaleX(0)";
    };

    const markStep5ReadyUi = ({ revealNext = true, strobeNext = false } = {}) => {
      if (isStale() || skippedToNext) return;
      state.setup.prepReady = true;
      if (prepBox) prepBox.classList.add("ready");
      if (spinner) spinner.classList.add("hidden");
      if (eq) eq.classList.add("hidden");
      if (tidbitTimer) tidbitTimer.classList.add("hidden");
      if (skipBtn) skipBtn.classList.add("hidden");
      if (titleEl) titleEl.textContent = "Questions Ready!";
      if (subtitleEl) {
        subtitleEl.textContent = "Your questions are locked and loaded. Continue to preview the broadcast!";
      }
      if (nextBtn) {
        const canProceed = Boolean(revealNext && isPreparedGameValid());
        nextBtn.classList.toggle("hidden", !revealNext);
        nextBtn.disabled = !canProceed;
        if (canProceed && strobeNext) {
          activateWizardNextStrobe(5);
        } else {
          nextBtn.classList.remove("wizard-next-strobe");
        }
      }
      syncBroadcastStepAvailability();
    };

    const startWarmupDisplayAndSpeech = (tidbit, { isOffline = false } = {}) => {
      if (isStale() || skippedToNext || !tidbit || !tidbit.question || !tidbit.answer) {
        return;
      }
      warmupAnswer = tidbit.answer;
      state.setup.prepWarmupQuestion = tidbit.question;
      state.setup.prepWarmupAnswer = tidbit.answer;
      if (tidbitQ) tidbitQ.textContent = tidbit.question;
      if (tidbitA) tidbitA.textContent = `Answer: ${tidbit.answer}`;
      if (tidbitCard) tidbitCard.classList.remove("hidden");

      if (isOffline) {
        if (titleEl) titleEl.textContent = "🔥 How About a Quick Warm-Up?";
        if (subtitleEl) subtitleEl.textContent = "While we're getting your questions prepared...";
        if (skipBtn) skipBtn.classList.remove("hidden");
      }

      const leadIn = `While we're getting your questions prepared, how about a quick warm-up? ${tidbit.question}`;
      if (audio.voiceEngine !== "off") {
        warmupSpeechPromise = audio.speak(leadIn, {
          onDone: () => {
            if (!isStale() && !isOffline && !gameReady && !skippedToNext) {
              audio.playThinkingTheme();
            }
          },
        });
      } else if (!isOffline && !gameReady) {
        audio.playThinkingTheme();
      }
    };

    const tidbitPromise = apiJson(
      `/api/trivia-tidbit${effectiveOfflineBank ? "?offline=true" : ""}`
    ).catch(() => null);

    if (!effectiveOfflineBank) {
      tidbitPromise.then((tidbit) => {
        if (isStale()) return;
        if (!gameReady && tidbit) {
          startWarmupDisplayAndSpeech(tidbit, { isOffline: false });
        } else if (!gameReady && !skippedToNext) {
          audio.playThinkingTheme();
        }
      });
    }

    const makeStartGamePromise = () =>
      apiJson("/api/game/start", {
        method: "POST",
        body: JSON.stringify({
          num_rounds: state.setup.numRounds,
          team_names: teamNames,
          team_members: teamMembers,
          categories,
          difficulties,
          format_mode: state.setup.formatMode,
          allowed_formats: getSelectedFormats(),
          timer_seconds: state.setup.timerSeconds,
          use_default_bank: effectiveOfflineBank,
          use_search_grounding: zeroToken ? false : state.setup.useSearchGrounding,
        }),
      });

    try {
      let startGamePromise = null;

      const storePreparedState = (gs) => {
        gameState = gs;
        gameReady = true;
        state.setup.preparedGameState = gs;
        state.setup.preparedConfigKey = configKeyAtStart;
        state.setup.prepInFlight = false;
        state.setup.prepConfigKeyInFlight = "";
        syncBroadcastStepAvailability();
        if (!effectiveOfflineBank && gs?.prefetch?.active_provider === "default") {
          showToast(
            "⚠️ AI keys rejected or unreachable — playing with Offline Bank. Update keys in ⚙️ Settings.",
            5000
          );
        }
        startPrefetchPolling();
      };

      step5SkipHandler = async () => {
        if (skippedToNext || isStale()) return;
        skippedToNext = true;
        audio.stopTts();
        audio.stopMusic();
        audio.playSfx("button_click");
        if (step5WarmupBeatTimer) {
          clearTimeout(step5WarmupBeatTimer);
          step5WarmupBeatTimer = null;
        }
        if (step5RevealReadyTimer) {
          clearTimeout(step5RevealReadyTimer);
          step5RevealReadyTimer = null;
        }
        if (step5ResolveWarmupBeat) {
          step5ResolveWarmupBeat();
          step5ResolveWarmupBeat = null;
        }
        try {
          if (!gameState && startGamePromise) {
            const gs = await startGamePromise;
            if (!isStale()) storePreparedState(gs);
          }
          if (!isStale() && isPreparedGameValid()) {
            setWizardStep(6);
          }
        } catch (err) {
          if (!isStale()) {
            state.setup.prepInFlight = false;
            state.setup.prepConfigKeyInFlight = "";
            const msg = `Could not prepare questions: ${err.message}`;
            if (errorEl) {
              errorEl.textContent = msg;
              errorEl.classList.remove("hidden");
            }
            showToast(msg, 4500);
          }
        }
      };
      if (skipBtn) skipBtn.addEventListener("click", step5SkipHandler);

      if (effectiveOfflineBank) {
        const offlineTidbit = await tidbitPromise;
        if (isStale()) return;

        startGamePromise = makeStartGamePromise();
        startGamePromise.then(
          (gs) => {
            if (!isStale()) storePreparedState(gs);
          },
          () => {}
        );

        if (step5StatusIntervalId) {
          clearInterval(step5StatusIntervalId);
          step5StatusIntervalId = null;
        }
        audio.stopMusic();

        if (offlineTidbit && offlineTidbit.question && offlineTidbit.answer) {
          startWarmupDisplayAndSpeech(offlineTidbit, { isOffline: true });
          const readyLine = `The warm-up answer was ${offlineTidbit.answer}. Your questions are ready!`;

          if (warmupSpeechPromise) {
            await warmupSpeechPromise;
            if (isStale() || skippedToNext) return;
          }
          if (audio.voiceEngine !== "off") {
            audio.prefetchTts(readyLine);
          }
          const beatMs = 5000;
          runStep5ThinkingBar(beatMs);
          await new Promise((res) => {
            step5ResolveWarmupBeat = res;
            step5WarmupBeatTimer = setTimeout(res, beatMs);
          });
          step5WarmupBeatTimer = null;
          step5ResolveWarmupBeat = null;
          if (isStale() || skippedToNext) return;

          if (!gameState) {
            const gs = await startGamePromise;
            if (isStale() || skippedToNext) return;
            storePreparedState(gs);
          }

          if (tidbitTimer) tidbitTimer.classList.add("hidden");

          let revealed = false;
          const revealAnswer = () => {
            if (revealed || isStale() || skippedToNext) return;
            revealed = true;
            if (tidbitA && warmupAnswer) tidbitA.classList.remove("hidden");
          };

          if (audio.voiceEngine !== "off") {
            await audio.speak(readyLine, { onPlayStart: revealAnswer });
          }
          revealAnswer();
          if (!isStale() && !skippedToNext) {
            markStep5ReadyUi({ revealNext: true, strobeNext: true });
          }
        } else {
          const gs = await startGamePromise;
          if (isStale() || skippedToNext) return;
          storePreparedState(gs);
          markStep5ReadyUi({ revealNext: true, strobeNext: true });
        }
      } else {
        startGamePromise = makeStartGamePromise();
        const gs = await startGamePromise;
        if (isStale()) return;
        storePreparedState(gs);
        if (step5StatusIntervalId) {
          clearInterval(step5StatusIntervalId);
          step5StatusIntervalId = null;
        }
        audio.stopMusic();
        markStep5ReadyUi({ revealNext: false, strobeNext: false });

        const readyLine = warmupAnswer
          ? `The warm-up answer was ${warmupAnswer}. Your questions are ready!`
          : "Your questions are locked and loaded! Continue to preview the broadcast.";
        if (warmupSpeechPromise) {
          await warmupSpeechPromise;
          if (isStale() || skippedToNext) return;
          if (audio.voiceEngine !== "off") {
            audio.prefetchTts(readyLine);
          }
          await new Promise((res) => {
            step5ResolveWarmupBeat = res;
            step5WarmupBeatTimer = setTimeout(res, 1500);
          });
          step5WarmupBeatTimer = null;
          step5ResolveWarmupBeat = null;
          if (isStale() || skippedToNext) return;
        }
        let revealed = false;
        const revealAnswer = () => {
          if (revealed || isStale() || skippedToNext) return;
          revealed = true;
          if (tidbitA && warmupAnswer) tidbitA.classList.remove("hidden");
        };
        if (audio.voiceEngine !== "off") {
          await audio.speak(readyLine, { onPlayStart: revealAnswer });
        }
        revealAnswer();
        if (!isStale() && !skippedToNext) {
          markStep5ReadyUi({ revealNext: true, strobeNext: true });
        }
      }
    } catch (err) {
      if (isStale()) return;
      state.setup.prepInFlight = false;
      state.setup.prepConfigKeyInFlight = "";
      if (step5StatusIntervalId) {
        clearInterval(step5StatusIntervalId);
        step5StatusIntervalId = null;
      }
      if (spinner) spinner.classList.add("hidden");
      if (eq) eq.classList.add("hidden");
      if (skipBtn) skipBtn.classList.add("hidden");
      audio.stopTts();
      audio.stopMusic();
      const msg = `Could not prepare questions: ${err.message}`;
      if (titleEl) titleEl.textContent = "Could Not Prepare Questions";
      if (subtitleEl) subtitleEl.textContent = "";
      if (errorEl) {
        errorEl.textContent = msg;
        errorEl.classList.remove("hidden");
      }
      showToast(msg, 4500);
    }
  }

  function launchPreparedGame() {
    if (
      !$("overlay-show-opener")?.classList.contains("hidden") ||
      !$("overlay-round")?.classList.contains("hidden")
    ) {
      return;
    }
    if (document.activeElement && typeof document.activeElement.blur === "function") {
      document.activeElement.blur();
    }
    if (!isPreparedGameValid()) {
      showToast("Settings changed — fetching updated questions...", 3000);
      setWizardStep(5);
      return;
    }
    const gameState = state.setup.preparedGameState;
    state.setup.preparedGameState = null;
    state.setup.preparedConfigKey = "";
    state.setup.prepReady = false;
    syncBroadcastStepAvailability();

    state.fallbackBannerDismissed = false;
    stopConfetti();
    audio.stopTts();
    audio.stopMusic();
    state.lastQuestionIdSpoken = null;
    state.timedOutReveal = false;
    startPrefetchPolling();
    const isFinalRegularRound1 = Boolean(gameState?.num_rounds === 1);
    playShowOpener(
      () => {
        showRoundBanner(
          1,
          () => {
            applyGameState(gameState, { speakQuestion: true });
          },
          isFinalRegularRound1
        );
      },
      { teams: gameState?.teams || [] }
    );
  }

  function renderLaunchSummary() {
    syncBroadcastStepAvailability();
    if (state.setup.step === 6) {
      renderBroadcastPreview();
    }
    const summaryEl = $("launch-summary");
    if (!summaryEl) return;
    const s = state.setup;
    const cfg = state.config?.settings;
    const picked = getSelectedCategories();
    const zeroToken = isZeroTokenMode();
    const offlineBank = Boolean(s.useDefaultBank || zeroToken);
    const activeModel = zeroToken
      ? "🛡️ Zero-Token Mode (0 API Tokens)"
      : s.useDefaultBank
      ? "Offline Classic Bank"
      : cfg?.primary_provider === "mistral"
      ? cfg.mistral_model
      : cfg?.gemini_model || "gemini-4-hydrogen";

    const activeCount = Math.max(1, s.numTeams || 0);
    const unitLabel = isTeamMode()
      ? (activeCount === 1 ? "Team" : "Teams")
      : (activeCount === 1 ? "Player" : "Players");
    const items = [
      `🎯 <strong>${s.numRounds}</strong> Rounds`,
      `👥 <strong>${activeCount}</strong> ${unitLabel}`,
      `📚 <strong>${
        picked.length > 0
          ? `${picked.length} Drafted Topics`
          : offlineBank
          ? "All 42 Offline Topics"
          : "0 Drafted Topics"
      }</strong>`,
      `⭐ <strong>${Array.from(s.difficulties).join(", ")}</strong>`,
      `🎭 <strong>${(() => {
        const fmts = getSelectedFormats();
        if (fmts.length === ALL_QUESTION_FORMATS.length) return "All 6 Formats";
        if (fmts.length === 1) return QUESTION_FORMAT_LABELS[fmts[0]] || fmts[0];
        return `${fmts.length} Custom Formats`;
      })()}</strong>`,
      `⏱️ <strong>${s.timerSeconds === 0 ? "Timer Off" : `${s.timerSeconds}s`}</strong>`,
      `🤖 <strong>${activeModel}</strong>`,
    ];

    let categoriesHtml = "";
    if (picked.length > 0) {
      const modePrefix = zeroToken
        ? "🛡️ Zero-Token Bank — strictly from:"
        : offlineBank
        ? "📦 Offline Bank — strictly from:"
        : "Strictly from:";
      categoriesHtml = `<div class="launch-cat-pills"><span class="muted">${modePrefix}</span>${picked
        .map((c) => `<span class="launch-cat-pill">${escapeHtml(c)}</span>`)
        .join("")}</div>`;
    } else if (zeroToken) {
      categoriesHtml = `<div class="launch-cat-pills"><span class="launch-warn-note">🛡️ Zero-Token Mode active — pulling across all 42 built-in offline categories with saved/studio mascots &amp; local voice (0 API tokens).</span></div>`;
    } else if (offlineBank) {
      categoriesHtml = `<div class="launch-cat-pills"><span class="launch-warn-note">📦 Offline Question Bank enabled — no specific topics drafted, so questions will mix across all 42 built-in categories.</span></div>`;
    } else {
      categoriesHtml = `<div class="launch-cat-pills"><span class="launch-warn-note">No categories drafted yet — go back to Step 3 to pick topics.</span></div>`;
    }

    $("launch-summary").innerHTML = items.map((x) => `<span>${x}</span>`).join("") + categoriesHtml;
  }

  function stopConfetti() {
    if (state.confettiId) {
      cancelAnimationFrame(state.confettiId);
      state.confettiId = null;
    }
    const canvas = $("confetti-canvas");
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  async function launchGame(overrideTeams = null) {
    return runSingleFlight(
      "launchGame",
      () => _launchGameImpl(overrideTeams),
      ["btn-launch-game", "btn-play-again-same", "btn-play-again-new-cats"]
    );
  }

  async function _launchGameImpl(overrideTeams = null) {
    invalidatePreparedGame();
    $("setup-error").classList.add("hidden");
    state.fallbackBannerDismissed = false;
    stopConfetti();

    let teamNames;
    if (Array.isArray(overrideTeams) && overrideTeams.length > 0) {
      teamNames = overrideTeams.map((n, i) => (n || "").trim() || getDefaultContestantLabel(i));
      state.setup.numTeams = teamNames.length;
      state.setup.teamNames = [...teamNames];
    } else {
      const effectiveCount = Math.max(1, state.setup.numTeams || 0);
      if (state.setup.numTeams === 0) {
        state.setup.numTeams = effectiveCount;
      }
      teamNames = Array.from({ length: effectiveCount }, (_, i) => getSetupTeamDisplayName(i));
    }

    const categories = getSelectedCategories();
    const difficulties = Array.from(state.setup.difficulties);
    const zeroToken = isZeroTokenMode();
    const effectiveOfflineBank = isEffectiveOfflineBank();

    if (!effectiveOfflineBank && categories.length === 0) {
      const msg = "Please draft at least one category in Step 3 or enable the Offline Default Bank.";
      $("setup-error").textContent = msg;
      $("setup-error").classList.remove("hidden");
      showToast(msg, 4000);
      return;
    }
    if (difficulties.length === 0) {
      const msg = "Please select at least one difficulty tier (or Balanced Mix) first.";
      $("setup-error").textContent = msg;
      $("setup-error").classList.remove("hidden");
      showToast(msg, 4000);
      return;
    }

    const activeProvider = state.config?.settings?.primary_provider || "gemini";
    const activeModel =
      activeProvider === "mistral"
        ? state.config?.settings?.mistral_model
        : state.config?.settings?.gemini_model;

    const loaderBox = $("loader-box");
    const loadingSpinner = $("loading-spinner");
    const loadingEq = $("loading-eq");
    const tidbitCard = $("loading-tidbit-card");
    const tidbitTimer = $("loading-tidbit-timer");
    const tidbitTimerFill = $("loading-tidbit-timer-fill");
    const readyBtn = $("btn-ready-to-begin");
    const skipWarmupBtn = $("btn-skip-warmup");

    if (loaderBox) {
      loaderBox.classList.remove("ready");
      loaderBox.style.position = "relative";
    }
    if (tidbitCard) tidbitCard.classList.add("hidden");
    if (tidbitTimer) tidbitTimer.classList.add("hidden");
    if ($("loading-tidbit-a")) $("loading-tidbit-a").classList.add("hidden");
    if (readyBtn) readyBtn.classList.add("hidden");
    if (skipWarmupBtn) skipWarmupBtn.classList.add("hidden");

    let statusIntervalId = null;
    if (!effectiveOfflineBank) {
      if (loadingSpinner) loadingSpinner.classList.remove("hidden");
      if (loadingEq) loadingEq.classList.remove("hidden");
      $("loading-title").textContent = "Generating Live Trivia...";
      const statusPool = [
        `Connecting to ${activeProvider.toUpperCase()} (${activeModel || ""})${
          state.setup.useSearchGrounding ? " with Google Search Grounding" : ""
        }...`,
        "Consulting the trivia vault...",
        "Fact-checking answers...",
        "Warming up the buzzers...",
        "Polishing the championship trophy...",
      ];
      let statusIdx = 0;
      $("loading-subtitle").textContent = statusPool[0];
      statusIntervalId = setInterval(() => {
        statusIdx = (statusIdx + 1) % statusPool.length;
        $("loading-subtitle").textContent = statusPool[statusIdx];
      }, 2600);
      $("overlay-loading").classList.remove("hidden");
    } else {
      // Offline / Question Bank mode: skip all spinner/fetching filler completely
      if (loadingSpinner) loadingSpinner.classList.add("hidden");
      if (loadingEq) loadingEq.classList.add("hidden");
    }

    let gameReady = false;
    let readyClicked = false;
    let warmupAnswer = "";
    let warmupSpeechPromise = null;
    let warmupBeatTimer = null;
    let resolveWarmupBeat = null;
    let revealReadyTimer = null;

    const startWarmupDisplayAndSpeech = (tidbit, { isOffline = false } = {}) => {
      if (readyClicked || !tidbit || !tidbit.question || !tidbit.answer) {
        return;
      }
      if (!isOffline && $("overlay-loading").classList.contains("hidden")) {
        return;
      }
      warmupAnswer = tidbit.answer;
      if ($("loading-tidbit-q")) $("loading-tidbit-q").textContent = tidbit.question;
      if ($("loading-tidbit-a")) $("loading-tidbit-a").textContent = `Answer: ${tidbit.answer}`;
      if (tidbitCard) tidbitCard.classList.remove("hidden");

      if (isOffline) {
        $("loading-title").textContent = "🔥 How About a Quick Warm-Up?";
        $("loading-subtitle").textContent = "";
        if (skipWarmupBtn) skipWarmupBtn.classList.remove("hidden");
        $("overlay-loading").classList.remove("hidden");
      }

      const leadIn = isOffline
        ? `Before we kick off Round 1, how about a quick warm-up? ${tidbit.question}`
        : `While we get your custom questions ready, how about a quick warm-up? ${tidbit.question}`;

      if (audio.voiceEngine !== "off") {
        warmupSpeechPromise = audio.speak(leadIn, {
          onDone: () => {
            if (!isOffline && !gameReady && !readyClicked && !$("overlay-loading").classList.contains("hidden")) {
              audio.playThinkingTheme();
            }
          },
        });
      } else if (!isOffline && !gameReady) {
        audio.playThinkingTheme();
      }
    };

    // Fetch a warm-up question for BOTH live AI mode and offline / Zero-Token mode
    const tidbitPromise = apiJson(`/api/trivia-tidbit${effectiveOfflineBank ? "?offline=true" : ""}`).catch(
      () => null
    );

    if (!effectiveOfflineBank) {
      tidbitPromise.then((tidbit) => {
        if (!gameReady && tidbit) {
          startWarmupDisplayAndSpeech(tidbit, { isOffline: false });
        } else if (!gameReady && !readyClicked) {
          audio.playThinkingTheme();
        }
      });
    }

    try {
      const teamMembers = teamNames.map((_, idx) =>
        Array.isArray(state.setup.teamMembers?.[idx])
          ? state.setup.teamMembers[idx].filter(Boolean)
          : []
      );
      const makeStartGamePromise = () =>
        apiJson("/api/game/start", {
          method: "POST",
          body: JSON.stringify({
            num_rounds: state.setup.numRounds,
            team_names: teamNames,
            team_members: teamMembers,
            categories,
            difficulties,
            format_mode: state.setup.formatMode,
            allowed_formats: getSelectedFormats(),
            timer_seconds: state.setup.timerSeconds,
            use_default_bank: effectiveOfflineBank,
            use_search_grounding: zeroToken ? false : state.setup.useSearchGrounding,
          }),
        });

      const transitionToStudioReady = () => {
        if (readyClicked) return;
        if (loaderBox) loaderBox.classList.add("ready");
        if (loadingSpinner) loadingSpinner.classList.add("hidden");
        if (loadingEq) loadingEq.classList.add("hidden");
        if (tidbitTimer) tidbitTimer.classList.add("hidden");
        if (skipWarmupBtn) skipWarmupBtn.classList.add("hidden");
        $("loading-title").textContent = "Studio Ready!";
        $("loading-subtitle").textContent = "Your questions are locked and loaded. Press Ready to Begin!";
        if (readyBtn) readyBtn.classList.remove("hidden");
      };

      const runWarmupThinkingBar = (durationMs) => {
        if (!tidbitTimer || !tidbitTimerFill) return;
        tidbitTimer.classList.remove("hidden");
        tidbitTimerFill.style.transition = "none";
        tidbitTimerFill.style.transform = "scaleX(1)";
        void tidbitTimerFill.offsetWidth;
        tidbitTimerFill.style.transition = `transform ${durationMs}ms linear`;
        tidbitTimerFill.style.transform = "scaleX(0)";
      };

      let resolveLaunchGate = null;
      const launchGatePromise = new Promise((resolve) => {
        resolveLaunchGate = resolve;
      });

      const finishAndStartRound1 = () => {
        if (readyClicked) return;
        readyClicked = true;
        if (warmupBeatTimer) {
          clearTimeout(warmupBeatTimer);
          warmupBeatTimer = null;
        }
        if (revealReadyTimer) {
          clearTimeout(revealReadyTimer);
          revealReadyTimer = null;
        }
        if (resolveWarmupBeat) {
          resolveWarmupBeat();
          resolveWarmupBeat = null;
        }
        audio.stopTts();
        audio.playSfx("button_click");
        if (resolveLaunchGate) resolveLaunchGate();
      };

      if (readyBtn) readyBtn.addEventListener("click", finishAndStartRound1, { once: true });
      if (skipWarmupBtn) skipWarmupBtn.addEventListener("click", finishAndStartRound1, { once: true });

      let gameState = null;

      if (effectiveOfflineBank) {
        // 1) Fetch warm-up tidbit first (~5ms) so it appears immediately & is recorded in history
        //    before Round 1 starts generating in the background.
        const offlineTidbit = await tidbitPromise;
        // 2) Kick off /api/game/start in the background while the warm-up plays!
        const startGamePromise = makeStartGamePromise();
        startGamePromise.then(
          (gs) => {
            gameState = gs;
            gameReady = true;
          },
          () => {}
        );

        if (statusIntervalId) clearInterval(statusIntervalId);
        audio.stopMusic();

        if (offlineTidbit && offlineTidbit.question && offlineTidbit.answer) {
          // Immediately open straight into Quick Warm-Up! & read aloud
          startWarmupDisplayAndSpeech(offlineTidbit, { isOffline: true });

          // Pre-build the exact reveal speech so we can prefetch Kokoro TTS during the thinking pause,
          // ensuring 0ms lag when the progress bar hits zero.
          const readyLine = `The warm-up answer was ${offlineTidbit.answer}. ${hostLine("studioReady")}`;

          (async () => {
            if (warmupSpeechPromise) {
              await warmupSpeechPromise;
              if (readyClicked) return;
            }
            // Start prefetching answer TTS right as the 5.0s thinking bar begins draining
            if (audio.voiceEngine !== "off") {
              audio.prefetchTts(readyLine);
            }
            const beatMs = 5000;
            runWarmupThinkingBar(beatMs);
            await new Promise((res) => {
              resolveWarmupBeat = res;
              warmupBeatTimer = setTimeout(res, beatMs);
            });
            warmupBeatTimer = null;
            resolveWarmupBeat = null;
            if (readyClicked) return;

            // Ensure background /api/game/start has finished before transitioning to Studio Ready
            try {
              if (!gameState) gameState = await startGamePromise;
            } catch (_) {
              return;
            }
            if (readyClicked) return;

            if (tidbitTimer) tidbitTimer.classList.add("hidden");

            let revealed = false;
            const revealAnswerAndReady = () => {
              if (revealed || readyClicked) return;
              revealed = true;
              if ($("loading-tidbit-a") && warmupAnswer) {
                $("loading-tidbit-a").classList.remove("hidden");
              }
              revealReadyTimer = setTimeout(() => {
                revealReadyTimer = null;
                transitionToStudioReady();
              }, 450);
            };

            if (audio.voiceEngine !== "off") {
              await audio.speak(readyLine, { onPlayStart: revealAnswerAndReady });
              revealAnswerAndReady();
            } else {
              revealAnswerAndReady();
            }
          })();
        } else {
          // Fallback if tidbit unavailable
          gameState = await startGamePromise;
          gameReady = true;
          $("overlay-loading").classList.remove("hidden");
          transitionToStudioReady();
        }

        if (readyBtn) {
          await launchGatePromise;
        }
        if (!gameState) {
          gameState = await startGamePromise;
        }
      } else {
        // Live AI Mode: show spinner/status while waiting on Gemini/Mistral
        gameState = await makeStartGamePromise();
        gameReady = true;
        if (statusIntervalId) clearInterval(statusIntervalId);
        audio.stopMusic();

        if ($("overlay-loading").classList.contains("hidden")) {
          $("overlay-loading").classList.remove("hidden");
        }
        transitionToStudioReady();

        (async () => {
          const readyLine = warmupAnswer
            ? `The warm-up answer was ${warmupAnswer}. ${hostLine("studioReady")}`
            : hostLine("studioReady");
          if (warmupSpeechPromise) {
            await warmupSpeechPromise;
            if (readyClicked) return;
            if (audio.voiceEngine !== "off") {
              audio.prefetchTts(readyLine);
            }
            await new Promise((res) => {
              resolveWarmupBeat = res;
              warmupBeatTimer = setTimeout(res, 1500);
            });
            warmupBeatTimer = null;
            resolveWarmupBeat = null;
            if (readyClicked) return;
          }
          let revealed = false;
          const revealAnswer = () => {
            if (revealed || readyClicked) return;
            revealed = true;
            if ($("loading-tidbit-a") && warmupAnswer) {
              $("loading-tidbit-a").classList.remove("hidden");
            }
          };
          if (!readyClicked) {
            if (audio.voiceEngine !== "off") {
              await audio.speak(readyLine, { onPlayStart: revealAnswer });
              revealAnswer();
            } else {
              revealAnswer();
            }
          }
        })();

        if (readyBtn) {
          await launchGatePromise;
        }
      }

      if (readyBtn) readyBtn.removeEventListener("click", finishAndStartRound1);
      if (skipWarmupBtn) skipWarmupBtn.removeEventListener("click", finishAndStartRound1);
      if (skipWarmupBtn) skipWarmupBtn.classList.add("hidden");
      if (tidbitTimer) tidbitTimer.classList.add("hidden");

      audio.stopMusic();
      $("overlay-loading").classList.add("hidden");
      state.lastQuestionIdSpoken = null;
      state.timedOutReveal = false;
      if (!effectiveOfflineBank && gameState.prefetch?.active_provider === "default") {
        showToast("⚠️ AI keys rejected or unreachable — playing with Offline Bank. Update keys in ⚙️ Settings.", 5000);
      }
      startPrefetchPolling();
      const isFinalRegularRound1 = Boolean(gameState?.num_rounds === 1);
      playShowOpener(
        () => {
          showRoundBanner(
            1,
            () => {
              applyGameState(gameState, { speakQuestion: true });
            },
            isFinalRegularRound1
          );
        },
        { teams: gameState?.teams || [] }
      );
    } catch (err) {
      readyClicked = true;
      if (statusIntervalId) clearInterval(statusIntervalId);
      if (warmupBeatTimer) {
        clearTimeout(warmupBeatTimer);
        warmupBeatTimer = null;
      }
      if (revealReadyTimer) {
        clearTimeout(revealReadyTimer);
        revealReadyTimer = null;
      }
      if (resolveWarmupBeat) {
        resolveWarmupBeat();
        resolveWarmupBeat = null;
      }
      if (readyBtn) readyBtn.removeEventListener("click", finishAndStartRound1);
      if (skipWarmupBtn) skipWarmupBtn.removeEventListener("click", finishAndStartRound1);
      audio.stopTts();
      audio.stopMusic();
      $("overlay-loading").classList.add("hidden");
      const msg = `Could not start game: ${err.message}`;
      $("setup-error").textContent = msg;
      $("setup-error").classList.remove("hidden");
      showToast(msg, 4500);
    }
  }

  // --- Prefetch Status Polling ---
  function startPrefetchPolling() {
    stopPrefetchPolling();
    updatePrefetchPill();
    state.prefetchPollId = setInterval(async () => {
      if (!state.game || state.game.phase === "idle" || state.game.phase === "winner") {
        stopPrefetchPolling();
        return;
      }
      try {
        const fresh = await apiJson("/api/game/state");
        state.game.prefetch = fresh.prefetch;
        updatePrefetchPill();
        updateFallbackBanner();
        if (!fresh.prefetch?.prefetching && fresh.prefetch?.final_ready) {
          stopPrefetchPolling();
        }
      } catch (_) {}
    }, 2000);
  }

  function stopPrefetchPolling() {
    if (state.prefetchPollId) {
      clearInterval(state.prefetchPollId);
      state.prefetchPollId = null;
    }
  }

  function updatePrefetchPill() {
    const pill = $("prefetch-pill");
    const pf = state.game?.prefetch;
    if (!pf || !state.game || state.game.phase === "idle") {
      pill.classList.add("hidden");
      return;
    }
    pill.classList.remove("hidden");
    pill.classList.toggle("loading", Boolean(pf.prefetching));
    const groundedTag = pf.grounded ? " • 🔍 Grounded" : "";
    const modelTag = pf.active_model ? ` • ${pf.active_model}` : "";
    if (pf.prefetching) {
      $("prefetch-text").textContent = `Prefetching ${pf.ready}/${pf.needed}${modelTag}`;
    } else {
      $("prefetch-text").textContent = `Ready ${pf.ready}/${pf.needed}${modelTag}${groundedTag}`;
    }
  }

  // --- Countdown Timer ---
  function stopTimer() {
    if (state.timer.intervalId) {
      clearInterval(state.timer.intervalId);
      state.timer.intervalId = null;
    }
    state.timerPausedByModal = false;
    state.blitzPausedByReveal = false;
  }

  function pauseTimerForModal() {
    if (state.timer.intervalId && !state.timer.paused) {
      state.timer.paused = true;
      state.timerPausedByModal = true;
      renderTimerRing();
    }
  }

  function resumeTimerFromModal() {
    if (!state.timerPausedByModal) return;
    const settingsOpen = !$("modal-settings")?.classList.contains("hidden");
    const zoomOpen = !$("modal-mascot-zoom")?.classList.contains("hidden");
    if (settingsOpen || zoomOpen) return;
    state.timerPausedByModal = false;
    if (state.timer.intervalId && state.timer.paused) {
      state.timer.paused = false;
      renderTimerRing();
    }
  }

  function ensureTurnTimerStarted(q) {
    if (
      !q ||
      state.game?.phase !== "playing" ||
      state.game.revealed ||
      state.game.question?.id !== q.id
    ) {
      return;
    }
    if (state.turnTimerStartedQid !== q.id) {
      const isBlitzQ = q.question_type === "rapid_fire_blitz";
      const secs = isBlitzQ
        ? Math.max(35, state.game.timer_seconds || 35)
        : state.game.timer_seconds;
      startTimer(secs);
    }
  }

  function clearAutoAdvanceTimer() {
    if (state.autoAdvanceTimerId) {
      clearTimeout(state.autoAdvanceTimerId);
      state.autoAdvanceTimerId = null;
    }
  }

  function cancelShowOpener() {
    state.showOpenerEpoch = (state.showOpenerEpoch || 0) + 1;
    audio.stopOpenerTheme(160);
    stopOpenerPhotoStageFx();
    if (state.showOpenerTimers) {
      state.showOpenerTimers.forEach((id) => clearTimeout(id));
      state.showOpenerTimers = [];
    }
    if (state.showOpenerCleanup) {
      state.showOpenerCleanup();
      state.showOpenerCleanup = null;
    }
    const overlay = $("overlay-show-opener");
    if (overlay) {
      overlay.classList.add("hidden");
      overlay.classList.remove(
        "opener-active",
        "opener-podiums-active",
        "opener-exiting",
        "opener-camera-jolt",
        "opener-sheen-active",
        "opener-host-cue",
        "opener-mode-photo"
      );
    }
    $("show-opener-host")?.classList.remove("visible");
    const hostNameEl = $("show-opener-host-name");
    if (hostNameEl) hostNameEl.textContent = "";
    const podiumsSvg = $("show-opener-podiums");
    if (podiumsSvg) podiumsSvg.innerHTML = "";
  }

  function cancelRoundBanner() {
    state.roundBannerEpoch = (state.roundBannerEpoch || 0) + 1;
    if (state.roundBannerTimerId) {
      clearTimeout(state.roundBannerTimerId);
      state.roundBannerTimerId = null;
    }
    $("overlay-round")?.classList.add("hidden");
  }

  function cleanupActiveMatchUi() {
    state.scoreTransitionEpoch = (state.scoreTransitionEpoch || 0) + 1;
    clearBadgeStagger();
    cancelMcSequence();
    cancelShowOpener();
    cancelRoundBanner();
    clearAutoAdvanceTimer();
    clearClosestWinnerSpotlight();
    document.getElementById("turn-spotlight-overlay")?.remove();
    stopTimer();
    stopFinalTimer();
    stopPrefetchPolling();
    stopTeamIntroductions();
    stopPlaqueCeremony({ mountResting: false });
    stopWinnerStageCameo();
    stopConfetti();
    audio.stopTts();
    audio.stopMusic();
    state.scoringInProgress = false;
    setScoringActionsLocked(false);
    state.autoScored = null;
    state.timedOutReveal = false;
    state.autoAdvancePaused = false;
    state.challengeOverturnClosest = false;
    state.closestExactManual = false;
    state.pickedMcIndex = null;
    state.closestWinnerPicks = new Set();
    state.closestWinnerPicksQid = null;
    state.blitzRecapQid = null;
    state.blitzRecapFlags = [];
    state.blitzChallengeIndices = new Set();
    state.googleChallenge = { questionId: null, armed: false, itemIdx: null };
    state.turnTimerStartedQid = null;
    state.lastQuestionIdSpoken = null;
    $("google-item-picker")?.classList.add("hidden");
    $("google-recheck-bar")?.classList.add("hidden");
    $("overlay-feedback")?.classList.add("hidden");
    const cgEl = $("closest-guess-inputs");
    if (cgEl) delete cgEl.dataset.qid;
  }

  function renderTimerRing() {
    const { remaining, total } = state.timer;
    const arc = $("timer-arc");
    const val = $("timer-value");
    if (!arc || !val || total <= 0) return;
    const ratio = Math.max(0, Math.min(1, remaining / total));
    arc.style.strokeDashoffset = String(TIMER_CIRCUMFERENCE * (1 - ratio));
    arc.classList.toggle("warning", remaining <= 5);
    val.textContent = state.timer.paused ? "❚❚" : String(remaining);
  }

  function startTimer(seconds) {
    stopTimer();
    state.turnTimerStartedQid = state.game?.question?.id || null;
    const widget = $("timer-widget");
    if (!seconds || seconds <= 0) {
      widget.classList.add("hidden");
      return;
    }
    widget.classList.remove("hidden");
    state.timer.total = seconds;
    state.timer.remaining = seconds;
    state.timer.paused = false;
    renderTimerRing();

    state.timer.intervalId = setInterval(() => {
      if (state.timer.paused) return;
      if (state.timer.remaining <= 0) {
        stopTimer();
        return;
      }
      state.timer.remaining -= 1;
      renderTimerRing();

      if (state.timer.remaining > 3 && state.timer.remaining <= 10) {
        audio.playSfx("timer_tick");
      } else if (state.timer.remaining >= 0 && state.timer.remaining <= 3) {
        audio.playSfx("timer_warning");
      }
      if (state.timer.remaining === 0) {
        stopTimer();
        if (state.game?.question?.question_type === "closest_guess") {
          audio.stopMusic();
          showToast(
            "⏰ Time's up — pens down! Finish entering guesses, then click Reveal Answer.",
            4500
          );
        } else if (state.game?.question?.question_type === "rapid_fire_blitz") {
          audio.stopMusic();
          if (!_inFlightActions.has("blitzStep")) {
            showToast("⚡ Time's up! Rapid-Fire Blitz complete!", 3500);
            handleRevealAnswer({ timedOut: true });
          }
        } else {
          showToast("⏰ Time's up! Defaulting to 0 pts.");
          handleRevealAnswer({ timedOut: true });
        }
      }
    }, 1000);
  }

  function toggleTimerPause() {
    if (!state.timer.intervalId) return;
    state.timer.paused = !state.timer.paused;
    state.timerPausedByModal = false;
    state.blitzPausedByReveal = false;
    renderTimerRing();
  }

  // --- Final Question 60s Timer ---
  function stopFinalTimer() {
    if (state.finalTimer?.intervalId) {
      clearInterval(state.finalTimer.intervalId);
      state.finalTimer.intervalId = null;
    }
    if (state.finalTimer) {
      state.finalTimer.paused = false;
      state.finalTimer.remaining = 0;
    }
    const widget = $("final-timer-widget");
    if (widget) widget.classList.add("hidden");
  }

  function renderFinalTimerRing() {
    const ft = state.finalTimer;
    const arc = $("final-timer-arc");
    const val = $("final-timer-value");
    if (!ft || !arc || !val) return;
    const total = Math.max(1, ft.total || 60);
    const remaining = Math.max(0, ft.remaining ?? 0);
    const ratio = remaining / total;
    arc.style.strokeDashoffset = String(TIMER_CIRCUMFERENCE * (1 - ratio));
    arc.classList.toggle("warning", remaining <= 5);
    val.textContent = ft.paused ? "❚❚" : String(remaining);
  }

  function startFinalTimer(seconds = 60) {
    stopFinalTimer();
    const widget = $("final-timer-widget");
    if (!seconds || seconds <= 0) {
      if (widget) widget.classList.add("hidden");
      return;
    }
    if (widget) widget.classList.remove("hidden");
    state.finalTimer = {
      total: seconds,
      remaining: seconds,
      paused: false,
      intervalId: null,
    };
    renderFinalTimerRing();

    state.finalTimer.intervalId = setInterval(() => {
      const ft = state.finalTimer;
      if (!ft || !ft.intervalId) return;
      if (ft.paused) return;
      if (state.game?.phase !== "final_question" || state.game?.final_revealed) {
        stopFinalTimer();
        return;
      }
      if (ft.remaining <= 0) {
        stopFinalTimer();
        return;
      }
      ft.remaining -= 1;
      renderFinalTimerRing();

      if (ft.remaining >= 1 && ft.remaining <= 5) {
        audio.playSfx("timer_warning");
      }
      if (ft.remaining === 0) {
        stopFinalTimer();
        audio.stopMusic();
        const laptopOp = window.HostBanter?.pickLaptopOperator
          ? window.HostBanter.pickLaptopOperator()
          : "the unpaid intern";
        audio.speak(`It's time to get your answers to ${laptopOp}.`);
      }
    }, 1000);
  }

  function toggleFinalTimerPause() {
    const ft = state.finalTimer;
    if (!ft || !ft.intervalId) return;
    ft.paused = !ft.paused;
    renderFinalTimerRing();
  }

  // --- Gameplay Rendering ---
  function renderScoreboard(containerId) {
    const container = $(containerId);
    const gs = state.game;
    if (!container || !gs) return;
    container.innerHTML = "";

    const teamCount = (gs.teams || []).length;
    container.classList.toggle("sb-teams-3", teamCount === 3);
    container.classList.toggle("sb-teams-4", teamCount === 4);
    container.classList.toggle("sb-teams-5-6", teamCount >= 5);
    const playWrap = container.closest(".play-container");
    if (playWrap) {
      playWrap.classList.toggle("play-wide-teams", teamCount >= 3);
    }

    gs.teams.forEach((team, idx) => {
      const card = document.createElement("div");
      card.className = "team-podium";
      card.dataset.teamIdx = String(idx);
      card.style.setProperty("--team-accent", getTeamAccent(idx));
      if (gs.phase === "playing") {
        if (gs.question?.question_type === "closest_guess") {
          const cgWinners = gs.closest_evaluation?.winner_indices || [];
          if (!gs.revealed || cgWinners.includes(idx)) {
            card.classList.add("active-turn");
          }
        } else if (idx === gs.current_team_idx) {
          card.classList.add("active-turn");
        }
      }

      const adj = document.createElement("div");
      adj.className = "podium-adjust";
      const minusBtn = document.createElement("button");
      minusBtn.className = "adj-btn";
      minusBtn.textContent = "-5";
      minusBtn.title = "Subtract 5 points";
      minusBtn.onclick = () => adjustTeamScore(idx, -5);
      const plusBtn = document.createElement("button");
      plusBtn.className = "adj-btn";
      plusBtn.textContent = "+5";
      plusBtn.title = "Add 5 points";
      plusBtn.onclick = () => adjustTeamScore(idx, 5);
      adj.appendChild(minusBtn);
      adj.appendChild(plusBtn);
      card.appendChild(adj);

      const avatar = document.createElement("img");
      avatar.className = "podium-avatar";
      avatar.alt = team.name;
      avatar.title = "Click to zoom mascot";
      avatar.dataset.teamAvatar = team.name;
      avatar.src = getTeamIconUrl(team.name, false);
      avatar.onclick = () => openMascotZoom(team.name);
      card.appendChild(avatar);

      const info = document.createElement("div");
      info.className = "podium-info";

      const nameEl = document.createElement("div");
      nameEl.className = "podium-name";
      nameEl.textContent = team.name;
      nameEl.title = team.name;
      info.appendChild(nameEl);

      const members = Array.isArray(team.members)
        ? team.members.map((m) => (m || "").trim()).filter(Boolean)
        : [];
      if (members.length > 0) {
        const membersEl = document.createElement("div");
        membersEl.className = "podium-members";
        const memberText = members.join(", ");
        membersEl.textContent = memberText;
        membersEl.title = `${team.name}: ${memberText} (click to expand)`;
        membersEl.addEventListener("click", (e) => {
          e.stopPropagation();
          membersEl.classList.toggle("expanded");
        });
        info.appendChild(membersEl);
      }

      if (team.streak >= 2) {
        const metaEl = document.createElement("div");
        metaEl.className = "podium-meta";
        const sb = document.createElement("span");
        sb.className = "streak-badge";
        sb.textContent = `🔥 ${team.streak} streak`;
        metaEl.appendChild(sb);
        info.appendChild(metaEl);
      }
      card.appendChild(info);

      const scoreEl = document.createElement("div");
      scoreEl.className = "podium-score";
      scoreEl.textContent = String(team.score);
      scoreEl.title = `${team.score} points`;
      card.appendChild(scoreEl);

      container.appendChild(card);
    });
  }

  function getBodyCssZoom() {
    const z = Number(document.body?.currentCSSZoom);
    return Number.isFinite(z) && z > 0 ? z : 1;
  }

  function getElementCenter(el) {
    const zoom = getBodyCssZoom();
    if (el && typeof el.getBoundingClientRect === "function") {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 || rect.height > 0) {
        return {
          x: (rect.left + rect.width / 2) / zoom,
          y: (rect.top + rect.height / 2) / zoom,
        };
      }
    }
    return {
      x: (window.innerWidth || 1280) / (2 * zoom),
      y: Math.round(((window.innerHeight || 720) * 0.72) / zoom),
    };
  }

  function setScoringActionsLocked(locked) {
    [
      "standard-scoring-actions",
      "timeout-scoring-actions",
      "closest-scoring-actions",
      "blitz-scoring-actions",
    ].forEach((id) => {
      const el = $(id);
      if (el) el.classList.toggle("scoring-locked", Boolean(locked));
    });
  }

  function rollPodiumScoreNumber(scoreEl, fromVal, toVal, durationMs = 340) {
    if (!scoreEl) return;
    if (
      fromVal === toVal ||
      typeof requestAnimationFrame !== "function" ||
      typeof performance === "undefined"
    ) {
      scoreEl.textContent = String(toVal);
      scoreEl.title = `${toVal} points`;
      return;
    }
    const startTs = performance.now();
    const diff = toVal - fromVal;
    const step = (now) => {
      const progress = Math.min(1, Math.max(0, (now - startTs) / durationMs));
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(fromVal + diff * eased);
      scoreEl.textContent = String(current);
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        scoreEl.textContent = String(toVal);
        scoreEl.title = `${toVal} points`;
      }
    };
    requestAnimationFrame(step);
  }

  function spawnScoreShockwave(x, y, isImpact = false) {
    if (!document.body) return;
    const ring = document.createElement("div");
    ring.className = isImpact ? "fly-shockwave impact" : "fly-shockwave";
    document.body.appendChild(ring);
    if (typeof ring.animate === "function") {
      const anim = ring.animate(
        [
          {
            transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(0.35)`,
            opacity: 0.95,
          },
          {
            transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${isImpact ? 2.9 : 2.3})`,
            opacity: 0,
          },
        ],
        { duration: isImpact ? 560 : 440, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" }
      );
      anim.onfinish = () => {
        if (ring.parentNode) ring.remove();
      };
    } else if (ring.parentNode) {
      ring.remove();
    }
  }

  function spawnTrailSpark(x, y) {
    if (!document.body) return;
    const spark = document.createElement("div");
    spark.className = "fly-spark";
    const jitterX = (Math.random() - 0.5) * 18;
    const jitterY = (Math.random() - 0.5) * 18;
    const driftX = (Math.random() - 0.5) * 34;
    const driftY = 14 + Math.random() * 26;
    const size = 7 + Math.random() * 8;
    spark.style.width = `${size}px`;
    spark.style.height = `${size}px`;
    document.body.appendChild(spark);
    if (typeof spark.animate === "function") {
      const anim = spark.animate(
        [
          {
            transform: `translate(${x + jitterX}px, ${y + jitterY}px) translate(-50%, -50%) scale(1.1)`,
            opacity: 0.95,
          },
          {
            transform: `translate(${x + jitterX + driftX}px, ${y + jitterY + driftY}px) translate(-50%, -50%) scale(0.15)`,
            opacity: 0,
          },
        ],
        { duration: 380 + Math.random() * 180, easing: "ease-out", fill: "forwards" }
      );
      anim.onfinish = () => {
        if (spark.parentNode) spark.remove();
      };
    } else if (spark.parentNode) {
      spark.remove();
    }
  }

  function spawnImpactBurst(x, y) {
    if (!document.body) return;
    const count = 16;
    for (let i = 0; i < count; i += 1) {
      const spark = document.createElement("div");
      spark.className = "fly-burst-spark";
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
      const dist = 48 + Math.random() * 68;
      const tx = x + Math.cos(angle) * dist;
      const ty = y + Math.sin(angle) * dist;
      const size = 7 + Math.random() * 7;
      spark.style.width = `${size}px`;
      spark.style.height = `${size}px`;
      document.body.appendChild(spark);
      if (typeof spark.animate === "function") {
        const anim = spark.animate(
          [
            {
              transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(1.25)`,
              opacity: 1,
            },
            {
              transform: `translate(${tx}px, ${ty}px) translate(-50%, -50%) scale(0.15)`,
              opacity: 0,
            },
          ],
          { duration: 520 + Math.random() * 200, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" }
        );
        anim.onfinish = () => {
          if (spark.parentNode) spark.remove();
        };
      } else if (spark.parentNode) {
        spark.remove();
      }
    }
  }

  function animateScoreToScoreboard({
    isCorrect,
    pointsDelta,
    pointsByTeam = null,
    targetTeamIndices = [],
    prevScores = [],
    originPoint = null,
    originByTeamIdx = null,
    onImpact = null,
  }) {
    renderScoreboard("scoreboard-bar");
    if (!document.body) return;

    const startFallback = originPoint || {
      x: (window.innerWidth || 1280) / 2,
      y: Math.round((window.innerHeight || 720) * 0.72),
    };

    if (isCorrect && pointsDelta > 0 && targetTeamIndices.length > 0) {
      let impactNotified = false;
      targetTeamIndices.forEach((teamIdx) => {
        const podium = document.querySelector(
          `#scoreboard-bar .team-podium[data-team-idx="${teamIdx}"]`
        );
        const scoreEl = podium?.querySelector(".podium-score");
        const newScore = state.game?.teams?.[teamIdx]?.score ?? 0;
        const oldScore =
          typeof prevScores[teamIdx] === "number" ? prevScores[teamIdx] : newScore;
        const teamPointsDelta =
          pointsByTeam && typeof pointsByTeam[String(teamIdx)] === "number"
            ? pointsByTeam[String(teamIdx)]
            : pointsDelta;

        if (!podium || !scoreEl) return;

        // Hold old score during the flight so players watch the flying number slam in and add up
        scoreEl.textContent = `${oldScore} pts`;

        const startPt =
          (originByTeamIdx && originByTeamIdx[teamIdx]) || startFallback;
        const endPt = getElementCenter(scoreEl);
        const horizontalCurve = endPt.x >= startPt.x ? 95 : -95;
        const ctrlPt = {
          x: (startPt.x + endPt.x) / 2 + horizontalCurve,
          y: Math.max(44, Math.min(startPt.y, endPt.y) - 90),
        };

        spawnScoreShockwave(startPt.x, startPt.y, false);

        const flyer = document.createElement("div");
        flyer.className = "flying-points-hero";
        flyer.textContent = `+${teamPointsDelta}`;
        document.body.appendChild(flyer);

        const applyImpact = () => {
          if (flyer.parentNode) flyer.remove();
          if (!podium.isConnected) return;
          audio.playSfx("score_change");
          spawnScoreShockwave(endPt.x, endPt.y, true);
          spawnImpactBurst(endPt.x, endPt.y);

          podium.classList.remove("score-landed");
          void podium.offsetWidth;
          podium.classList.add("score-landed");

          scoreEl.classList.remove("score-bump");
          void scoreEl.offsetWidth;
          scoreEl.classList.add("score-bump");

          rollPodiumScoreNumber(scoreEl, oldScore, newScore, 440);
          if (!impactNotified && typeof onImpact === "function") {
            impactNotified = true;
            onImpact();
          }
        };

        if (
          typeof requestAnimationFrame === "function" &&
          typeof performance !== "undefined"
        ) {
          const totalDuration = 960;
          const popPhase = 0.18;
          const startTs = performance.now();
          let lastSparkTs = 0;

          const tick = (now) => {
            if (!podium.isConnected) {
              if (flyer.parentNode) flyer.remove();
              return;
            }
            const rawT = Math.min(1, Math.max(0, (now - startTs) / totalDuration));
            let x = startPt.x;
            let y = startPt.y;
            let scale = 1;
            let rotDeg = 0;

            if (rawT < popPhase) {
              const p = rawT / popPhase;
              const easedP = 1 - Math.pow(1 - p, 3);
              x = startPt.x;
              y = startPt.y - 26 * easedP;
              scale = 0.45 + 0.98 * easedP;
            } else {
              const f = (rawT - popPhase) / (1 - popPhase);
              const t = f < 0.5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2;
              const inv = 1 - t;
              const launchY = startPt.y - 26;
              x = inv * inv * startPt.x + 2 * inv * t * ctrlPt.x + t * t * endPt.x;
              y = inv * inv * launchY + 2 * inv * t * ctrlPt.y + t * t * endPt.y;
              scale = 1.43 - 0.55 * t;
              rotDeg = Math.sin(t * Math.PI) * (endPt.x >= startPt.x ? 10 : -10);

              if (now - lastSparkTs >= 34 && t < 0.94) {
                lastSparkTs = now;
                spawnTrailSpark(x, y);
              }
            }

            flyer.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${scale.toFixed(3)}) rotate(${rotDeg.toFixed(1)}deg)`;
            flyer.style.opacity = rawT > 0.94 ? String(Math.max(0.2, (1 - rawT) / 0.06)) : "1";

            if (rawT < 1) {
              requestAnimationFrame(tick);
            } else {
              applyImpact();
            }
          };
          requestAnimationFrame(tick);
        } else {
          applyImpact();
        }
      });
    } else {
      // Incorrect / 0 pts: pulse active podium(s) immediately & show brief 0 PTS chip
      targetTeamIndices.forEach((teamIdx) => {
        const podium = document.querySelector(
          `#scoreboard-bar .team-podium[data-team-idx="${teamIdx}"]`
        );
        if (podium) {
          podium.classList.remove("score-missed");
          void podium.offsetWidth;
          podium.classList.add("score-missed");
        }
      });

      const zeroChip = document.createElement("div");
      zeroChip.className = "flying-zero-badge";
      zeroChip.textContent = "0 PTS";
      document.body.appendChild(zeroChip);
      if (typeof zeroChip.animate === "function") {
        const anim = zeroChip.animate(
          [
            {
              transform: `translate(${startFallback.x}px, ${startFallback.y}px) translate(-50%, -50%) scale(0.85)`,
              opacity: 0.95,
            },
            {
              transform: `translate(${startFallback.x}px, ${startFallback.y - 48}px) translate(-50%, -50%) scale(1.04)`,
              opacity: 1,
              offset: 0.45,
            },
            {
              transform: `translate(${startFallback.x}px, ${startFallback.y - 78}px) translate(-50%, -50%) scale(0.92)`,
              opacity: 0,
            },
          ],
          { duration: 540, easing: "ease-out", fill: "forwards" }
        );
        anim.onfinish = () => {
          if (zeroChip.parentNode) zeroChip.remove();
        };
      } else if (zeroChip.parentNode) {
        zeroChip.remove();
      }
    }
  }

  async function adjustTeamScore(teamIdx, delta) {
    audio.playSfx("score_change");
    try {
      const updated = await apiJson("/api/game/adjust-score", {
        method: "POST",
        body: JSON.stringify({ team_idx: teamIdx, delta }),
      });
      if (state.game && Array.isArray(updated?.teams)) {
        state.game.teams = updated.teams;
        if (state.autoScored?.res?.state) {
          state.autoScored.res.state.teams = updated.teams;
        }
      } else {
        state.game = updated;
      }
      renderScoreboard("scoreboard-bar");
      renderScoreboard("final-scoreboard-bar");
    } catch (err) {
      showToast(err.message);
    }
  }

  const FORMAT_BADGE_META = {
    standard: {
      label: "Standard Q&A",
      cls: "fmt-standard",
      svg: `<svg viewBox="0 0 36 36" fill="none"><rect x="4" y="6" width="28" height="24" rx="6" stroke="currentColor" stroke-width="2.2" fill="currentColor" fill-opacity="0.14" /><path d="M14.2 14.3C14.6 12.4 16.1 11.4 18.2 11.4C20.5 11.4 22 12.6 22 14.5C22 16 21.1 16.9 19.6 17.7C18.5 18.3 18 18.9 18 20.1V20.6" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" /><circle cx="18" cy="24.2" r="1.6" fill="currentColor" /></svg>`,
    },
    multiple_choice: {
      label: "Multiple Choice",
      cls: "fmt-mc",
      svg: `<svg viewBox="0 0 36 36" fill="none"><rect x="4" y="5" width="12.5" height="11.5" rx="3" stroke="currentColor" stroke-width="2" fill="currentColor" fill-opacity="0.32" /><rect x="19.5" y="5" width="12.5" height="11.5" rx="3" stroke="currentColor" stroke-width="2" fill="currentColor" fill-opacity="0.1" /><rect x="4" y="19.5" width="12.5" height="11.5" rx="3" stroke="currentColor" stroke-width="2" fill="currentColor" fill-opacity="0.1" /><rect x="19.5" y="19.5" width="12.5" height="11.5" rx="3" stroke="currentColor" stroke-width="2" fill="currentColor" fill-opacity="0.1" /><text x="10.2" y="13.5" text-anchor="middle" fill="currentColor" font-size="8.2" font-weight="900">A</text><text x="25.7" y="13.5" text-anchor="middle" fill="currentColor" font-size="8.2" font-weight="800" opacity="0.82">B</text><text x="10.2" y="28" text-anchor="middle" fill="currentColor" font-size="8.2" font-weight="800" opacity="0.82">C</text><text x="25.7" y="28" text-anchor="middle" fill="currentColor" font-size="8.2" font-weight="800" opacity="0.82">D</text></svg>`,
    },
    three_clue: {
      label: "3-Clue Progressive",
      cls: "fmt-clue",
      svg: `<svg viewBox="0 0 36 36" fill="none"><rect x="4" y="7" width="28" height="5.5" rx="2.75" fill="currentColor" /><rect x="4" y="15.25" width="22" height="5.5" rx="2.75" fill="currentColor" fill-opacity="0.72" /><rect x="4" y="23.5" width="15" height="5.5" rx="2.75" fill="currentColor" fill-opacity="0.44" /><circle cx="29.5" cy="26.25" r="2.2" fill="currentColor" /></svg>`,
    },
    two_truths_lie: {
      label: "Two Truths & a Lie",
      cls: "fmt-ttl",
      svg: `<svg viewBox="0 0 36 36" fill="none"><path d="M5.5 9.8L8.2 12.4L13 7.2" stroke="#34d399" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" /><rect x="16" y="8.2" width="15" height="3.2" rx="1.6" fill="#34d399" fill-opacity="0.72" /><path d="M5.5 18.2L8.2 20.8L13 15.6" stroke="#34d399" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" /><rect x="16" y="16.6" width="15" height="3.2" rx="1.6" fill="#34d399" fill-opacity="0.72" /><path d="M6.2 24.4L12.2 30.4M12.2 24.4L6.2 30.4" stroke="#fb7185" stroke-width="2.4" stroke-linecap="round" /><rect x="16" y="25.8" width="15" height="3.2" rx="1.6" fill="#fb7185" fill-opacity="0.65" /></svg>`,
    },
    rapid_fire_blitz: {
      label: "Rapid-Fire Blitz",
      cls: "fmt-blitz",
      svg: `<svg viewBox="0 0 36 36" fill="none"><path d="M5 13H11.5M3.5 18.5H9.5M6.5 24H11" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" opacity="0.68" /><path d="M21.5 4.5L12.5 19H19L16 31.5L28 15.5H21L21.5 4.5Z" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" /></svg>`,
    },
    closest_guess: {
      label: "Closest Guess",
      cls: "fmt-closest",
      svg: `<svg viewBox="0 0 36 36" fill="none"><circle cx="17" cy="19" r="11" stroke="currentColor" stroke-width="2.1" opacity="0.48" /><circle cx="17" cy="19" r="6.5" stroke="currentColor" stroke-width="2.1" opacity="0.8" /><circle cx="17" cy="19" r="2.4" fill="currentColor" /><path d="M29.5 6.5L19.2 16.8M24.5 6.5H29.5V11.5" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" /></svg>`,
    },
  };

  function formatLabel(qType) {
    return (FORMAT_BADGE_META[qType] || FORMAT_BADGE_META.standard).label;
  }

  const FORMAT_REVEAL_TIMING = {
    standard: { catStartMs: 1550, playStepTicks: true },
    multiple_choice: { catStartMs: 1550, playStepTicks: true },
    three_clue: { catStartMs: 1600, playStepTicks: true },
    two_truths_lie: { catStartMs: 1700, playStepTicks: true },
    rapid_fire_blitz: { catStartMs: 1700, playStepTicks: true },
    closest_guess: { catStartMs: 1850, playStepTicks: true },
  };

  const SLOT_FALLBACK_CATEGORIES = [
    "Science & Nature",
    "World History",
    "Pop Culture",
    "Geography",
    "Movies & TV",
    "Sports & Games",
    "Music",
    "Food & Drink",
  ];
  const SLOT_DIFFICULTY_LEVELS = ["Easy", "Medium", "Hard"];
  const SLOT_CAT_OFFSETS_MS = [0, 95, 200, 315, 445, 590, 755, 940];
  const SLOT_CAT_LOCK_OFFSET_MS = 1150;
  const SLOT_GAP_AFTER_CAT_MS = 380;
  const SLOT_DIFF_OFFSETS_MS = [0, 90, 190, 300, 425, 565, 725, 905];
  const SLOT_DIFF_LOCK_OFFSET_MS = 1110;
  const SLOT_DONE_SETTLE_MS = 280;
  const FINAL_SLOT_CAT_START_MS = 260;
  const FINAL_SLOT_CAT_OFFSETS_MS = [
    0, 85, 175, 275, 385, 505, 640, 790, 955, 1135, 1330, 1540, 1765,
  ];
  const FINAL_SLOT_CAT_LOCK_OFFSET_MS = 2000;
  const FINAL_SLOT_DIFF_OFFSETS_MS = [
    0, 85, 175, 275, 385, 505, 640, 790, 955, 1135, 1330, 1540, 1765,
  ];
  const FINAL_SLOT_DIFF_LOCK_OFFSET_MS = 2000;

  let badgeStaggerTimers = [];
  let badgeStaggerResolvers = [];
  let badgeRestoreActuals = null;

  function buildSlotCategoryDecoys(actualCategory, count = 4) {
    const actualNorm = String(actualCategory || "").trim().toLowerCase();
    const seen = new Set(actualNorm ? [actualNorm] : []);
    const collectUnique = (items) => {
      const out = [];
      for (const raw of items || []) {
        const label = String(raw || "").trim();
        const key = label.toLowerCase();
        if (!label || seen.has(key)) continue;
        seen.add(key);
        out.push(label);
      }
      return out;
    };
    const shuffle = (arr) => {
      const copy = arr.slice();
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };

    const drafted = collectUnique([
      ...(state.setup?.teamPicks || []).flat(),
      ...(state.setup?.customCategories || []),
    ]);
    const catalog = collectUnique(state.categoriesData?.all || []);
    const fallback = collectUnique(SLOT_FALLBACK_CATEGORIES);

    const pool = [...shuffle(drafted), ...shuffle(catalog), ...shuffle(fallback)];
    return pool.slice(0, count);
  }

  function buildSlotDifficultyDecoys(actualDifficulty, count = 4) {
    const actual = String(actualDifficulty || "Medium").trim();
    const others = SLOT_DIFFICULTY_LEVELS.filter(
      (d) => d.toLowerCase() !== actual.toLowerCase()
    );
    const out = [];
    for (let i = 0; i < count; i += 1) {
      const prev = out[i - 1];
      const candidates = (i === count - 1 ? others : SLOT_DIFFICULTY_LEVELS).filter(
        (d) => d !== prev
      );
      const pickList = candidates.length ? candidates : others;
      out.push(pickList[Math.floor(Math.random() * pickList.length)]);
    }
    return out;
  }

  function clearBadgeStagger() {
    state.finalBadgeRevealEpoch = (state.finalBadgeRevealEpoch || 0) + 1;
    badgeStaggerTimers.forEach((id) => clearTimeout(id));
    badgeStaggerTimers = [];
    if (badgeRestoreActuals) {
      const restore = badgeRestoreActuals;
      badgeRestoreActuals = null;
      restore();
    }
    const pending = badgeStaggerResolvers;
    badgeStaggerResolvers = [];
    pending.forEach((resolve) => resolve());
    const badgeIds = [
      "badge-format",
      "badge-category",
      "badge-difficulty",
      "badge-points",
      "final-badge-cat",
      "final-badge-diff",
      "wager-badge-gold",
      "wager-badge-cat",
      "wager-badge-diff",
    ];
    const badgeEls = badgeIds.map((id) => $(id)).filter(Boolean);
    const finalGoldBadge = document.querySelector("#screen-final-stage .badge-gold");
    if (finalGoldBadge) badgeEls.push(finalGoldBadge);
    badgeEls.forEach((el) => {
      el.classList.remove(
        "badge-staged-hidden",
        "badge-reveal-flash",
        "badge-format-spotlight",
        "badge-slot-rolling",
        "badge-slot-locked"
      );
    });
  }

  function flashBadge(el, animClass = "badge-reveal-flash") {
    if (!el) return;
    el.classList.remove(
      "badge-staged-hidden",
      "badge-reveal-flash",
      "badge-format-spotlight",
      "badge-slot-rolling",
      "badge-slot-locked"
    );
    void el.offsetWidth;
    el.classList.add(animClass);
  }

  function startStaggeredBadgeReveal(
    questionId,
    questionType = "standard",
    actualCategory = "",
    actualDifficulty = "",
    options = {}
  ) {
    clearBadgeStagger();
    const timing = FORMAT_REVEAL_TIMING[questionType] || FORMAT_REVEAL_TIMING.standard;
    const fmtEl = $("badge-format");
    const catEl = $("badge-category");
    const diffEl = $("badge-difficulty");
    const ptsEl = $("badge-points");
    const finalFmtHtml = fmtEl ? fmtEl.innerHTML : "";
    const finalFmtText = (fmtEl?.textContent || "").trim();
    const finalCat = actualCategory || catEl?.textContent || "";
    const finalDiff = actualDifficulty || diffEl?.textContent || "";

    const prefersReducedMotion = Boolean(
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
    if (prefersReducedMotion) {
      if (fmtEl && finalFmtHtml) fmtEl.innerHTML = finalFmtHtml;
      if (catEl && finalCat) catEl.textContent = finalCat;
      if (diffEl && finalDiff) diffEl.textContent = finalDiff;
      if (options.formatSfxName) {
        audio.playSfx(options.formatSfxName, { gain: 1.35 });
      }
      return Promise.resolve();
    }

    badgeRestoreActuals = () => {
      if (fmtEl && finalFmtHtml) fmtEl.innerHTML = finalFmtHtml;
      if (catEl && finalCat) catEl.textContent = finalCat;
      if (diffEl && finalDiff) diffEl.textContent = finalDiff;
    };

    const shuffleFormat = Boolean(options.shuffleFormat && fmtEl);
    const stagedEls = [catEl, diffEl, ptsEl].filter(Boolean);
    if (shuffleFormat) stagedEls.unshift(fmtEl);
    stagedEls.forEach((el) => el.classList.add("badge-staged-hidden"));
    if (!shuffleFormat) {
      flashBadge(fmtEl, "badge-format-spotlight");
    }

    const isCurrentTurn = () =>
      state.game?.phase === "playing" &&
      !state.game?.revealed &&
      state.game?.question?.id === questionId;

    const FMT_OFFSETS_MS = [0, 85, 180, 290, 420];
    const fmtLockMs = shuffleFormat ? 560 : 0;
    const h2hDurationMs =
      questionType === "closest_guess" && window.TriviaStudioSfx?.getDurationMs
        ? window.TriviaStudioSfx.getDurationMs("head_to_head")
        : 0;
    const catStartMs =
      h2hDurationMs > 0
        ? Math.max(timing.catStartMs, h2hDurationMs + 120)
        : shuffleFormat
          ? Math.max(timing.catStartMs, fmtLockMs + 420)
          : timing.catStartMs;
    const catLockMs = catStartMs + SLOT_CAT_LOCK_OFFSET_MS;
    const diffStartMs = catLockMs + SLOT_GAP_AFTER_CAT_MS;
    const diffLockMs = diffStartMs + SLOT_DIFF_LOCK_OFFSET_MS;
    const doneMs = diffLockMs + SLOT_DONE_SETTLE_MS;

    return new Promise((resolve) => {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        badgeRestoreActuals = null;
        resolve();
      };
      badgeStaggerResolvers.push(done);

      if (shuffleFormat) {
        const formatLabels = [
          "Standard",
          "Multiple Choice",
          "3-Clue Progressive",
          "Two Truths & a Lie",
          "Rapid-Fire Blitz",
          "Closest Guess",
        ];
        const decoyPool = formatLabels.filter(
          (lbl) => lbl.toLowerCase() !== finalFmtText.toLowerCase()
        );
        FMT_OFFSETS_MS.forEach((offsetMs, idx) => {
          badgeStaggerTimers.push(
            setTimeout(() => {
              if (!isCurrentTurn() || !fmtEl) return;
              const decoy = decoyPool[idx % decoyPool.length] || formatLabels[0];
              fmtEl.textContent = decoy;
              flashBadge(fmtEl, "badge-slot-rolling");
              audio.playSfx("slot_tick", { gain: 0.54 });
            }, offsetMs)
          );
        });

        // Format lock-in + format-specific SFX
        badgeStaggerTimers.push(
          setTimeout(() => {
            if (!isCurrentTurn() || !fmtEl) return;
            fmtEl.innerHTML = finalFmtHtml;
            flashBadge(fmtEl, "badge-slot-locked");
            if (options.formatSfxName) {
              audio.playSfx(options.formatSfxName, { gain: 1.35 });
            }
          }, fmtLockMs)
        );
      }

      // Stop format hold-flash once the category reel begins
      badgeStaggerTimers.push(
        setTimeout(() => {
          if (!isCurrentTurn()) return;
          fmtEl?.classList.remove("badge-format-spotlight");
        }, catStartMs)
      );

      // Category slot-machine decoys
      if (!prefersReducedMotion) {
        const catDecoys = buildSlotCategoryDecoys(finalCat, SLOT_CAT_OFFSETS_MS.length);
        SLOT_CAT_OFFSETS_MS.forEach((offsetMs, idx) => {
          badgeStaggerTimers.push(
            setTimeout(() => {
              if (!isCurrentTurn() || !catEl) return;
              catEl.textContent = catDecoys[idx] || finalCat;
              flashBadge(catEl, "badge-slot-rolling");
              if (timing.playStepTicks) {
                audio.playSfx("slot_tick", { gain: 0.52 });
              }
            }, catStartMs + offsetMs)
          );
        });
      }

      // Category lock-in CLUNK
      badgeStaggerTimers.push(
        setTimeout(() => {
          if (!isCurrentTurn()) return;
          if (catEl) {
            catEl.textContent = finalCat;
            flashBadge(catEl, "badge-slot-locked");
          }
          if (timing.playStepTicks) {
            audio.playSfx("slot_clunk_category", { gain: 0.72 });
          }
        }, catLockMs)
      );

      // Difficulty slot-machine decoys
      if (!prefersReducedMotion) {
        const diffDecoys = buildSlotDifficultyDecoys(finalDiff, SLOT_DIFF_OFFSETS_MS.length);
        SLOT_DIFF_OFFSETS_MS.forEach((offsetMs, idx) => {
          badgeStaggerTimers.push(
            setTimeout(() => {
              if (!isCurrentTurn() || !diffEl) return;
              diffEl.textContent = diffDecoys[idx] || finalDiff;
              flashBadge(diffEl, "badge-slot-rolling");
              if (timing.playStepTicks) {
                audio.playSfx("slot_tick", { gain: 0.56 });
              }
            }, diffStartMs + offsetMs)
          );
        });
      }

      // Difficulty lock-in CLUNK + Points reveal
      badgeStaggerTimers.push(
        setTimeout(() => {
          if (!isCurrentTurn()) return;
          if (diffEl) {
            diffEl.textContent = finalDiff;
            flashBadge(diffEl, "badge-slot-locked");
          }
          flashBadge(ptsEl, "badge-reveal-flash");
          if (timing.playStepTicks) {
            audio.playSfx("slot_clunk_difficulty", { gain: 0.76 });
          }
        }, diffLockMs)
      );

      badgeStaggerTimers.push(setTimeout(done, doneMs));
    });
  }

  function getFinalRevealTiming() {
    return state.config?.settings?.final_reveal_timing === "after_wager"
      ? "after_wager"
      : "before_wager";
  }

  function lockFinalRevealBarWidth(barEl, goldEl, catEl, diffEl, candidates = []) {
    if (!barEl) return;
    barEl.style.minWidth = "";
    const origGoldText = goldEl ? goldEl.textContent : "";
    const origCatText = catEl ? catEl.textContent : "";
    const origDiffText = diffEl ? diffEl.textContent : "";
    const origBarDisplay = barEl.style.display;
    const origBarVisibility = barEl.style.visibility;
    const origBarTransition = barEl.style.transition;
    const hadHiddenClass = barEl.classList.contains("hidden");

    barEl.style.transition = "none";
    if (hadHiddenClass) barEl.classList.remove("hidden");
    if (getComputedStyle(barEl).display === "none") {
      barEl.style.display = "inline-flex";
    }
    barEl.style.visibility = "hidden";

    let maxWidth = 0;
    const list = candidates.length
      ? candidates
      : [{ cat: origCatText, diff: origDiffText }];

    for (const item of list) {
      if (catEl && item.cat !== undefined) catEl.textContent = item.cat;
      if (diffEl && item.diff !== undefined) diffEl.textContent = item.diff;
      const w = Math.ceil(barEl.getBoundingClientRect().width);
      if (w > maxWidth) maxWidth = w;
    }

    if (goldEl && origGoldText !== null) goldEl.textContent = origGoldText;
    if (catEl) catEl.textContent = origCatText;
    if (diffEl) diffEl.textContent = origDiffText;

    if (hadHiddenClass) barEl.classList.add("hidden");
    barEl.style.display = origBarDisplay;
    barEl.style.visibility = origBarVisibility;
    void barEl.offsetWidth;
    barEl.style.transition = origBarTransition;

    if (maxWidth > 0) {
      barEl.style.minWidth = `${maxWidth}px`;
    }
  }

  function startFinalBadgeReveal(actualCategory = "", actualDifficulty = "", options = {}) {
    clearBadgeStagger();
    const goldEl =
      options.goldEl !== undefined
        ? options.goldEl
        : document.querySelector("#screen-final-stage .badge-gold");
    const catEl = options.catEl || $("final-badge-cat");
    const diffEl = options.diffEl || $("final-badge-diff");
    const barEl =
      options.barEl ||
      goldEl?.closest(".wager-final-reveal-bar") ||
      catEl?.closest(".wager-final-reveal-bar") ||
      null;
    const finalCat = actualCategory || catEl?.textContent || "";
    const finalDiff = actualDifficulty || diffEl?.textContent || "";

    const prefersReducedMotion = Boolean(
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
    if (prefersReducedMotion) {
      if (catEl && finalCat) catEl.textContent = finalCat;
      if (diffEl && finalDiff) diffEl.textContent = finalDiff;
      return Promise.resolve();
    }

    badgeRestoreActuals = () => {
      if (catEl && finalCat) catEl.textContent = finalCat;
      if (diffEl && finalDiff) diffEl.textContent = finalDiff;
    };

    const widthCandidates = [
      { cat: finalCat, diff: finalDiff },
      ...buildSlotCategoryDecoys(finalCat, FINAL_SLOT_CAT_OFFSETS_MS.length).map((c) => ({
        cat: c,
        diff: finalDiff,
      })),
      ...buildSlotDifficultyDecoys(finalDiff, FINAL_SLOT_DIFF_OFFSETS_MS.length).map((d) => ({
        cat: finalCat,
        diff: d,
      })),
      ...SLOT_FALLBACK_CATEGORIES.map((c) => ({ cat: c, diff: "Medium" })),
      ...SLOT_DIFFICULTY_LEVELS.map((d) => ({ cat: finalCat, diff: d })),
    ];
    lockFinalRevealBarWidth(barEl, goldEl, catEl, diffEl, widthCandidates);

    const stagedEls = [catEl, diffEl].filter(Boolean);
    stagedEls.forEach((el) => el.classList.add("badge-staged-hidden"));
    flashBadge(goldEl, "badge-format-spotlight");

    const isCurrentFinal =
      typeof options.isActive === "function"
        ? options.isActive
        : () => state.game?.phase === "final_question" && !state.game?.final_revealed;

    const catStartMs = FINAL_SLOT_CAT_START_MS;
    const catLockMs = catStartMs + FINAL_SLOT_CAT_LOCK_OFFSET_MS;
    const catAnnounceLine = finalCat ? `The final category is: ${finalCat}!` : "";
    const diffAnnounceLine = finalDiff ? `Difficulty level: ${finalDiff}!` : "";
    if (catAnnounceLine) audio.prefetchTts(catAnnounceLine);
    if (diffAnnounceLine) audio.prefetchTts(diffAnnounceLine);

    return new Promise((resolve) => {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        badgeRestoreActuals = null;
        if (barEl) barEl.style.minWidth = "";
        resolve();
      };
      badgeStaggerResolvers.push(done);

      const startDifficultyReel = () => {
        if (settled || !isCurrentFinal()) return;
        const diffDecoys = buildSlotDifficultyDecoys(finalDiff, FINAL_SLOT_DIFF_OFFSETS_MS.length);
        FINAL_SLOT_DIFF_OFFSETS_MS.forEach((offsetMs, idx) => {
          badgeStaggerTimers.push(
            setTimeout(() => {
              if (settled || !isCurrentFinal() || !diffEl) return;
              diffEl.textContent = diffDecoys[idx] || finalDiff;
              flashBadge(diffEl, "badge-slot-rolling");
              audio.playSfx("slot_tick", { gain: 0.56 });
            }, offsetMs)
          );
        });

        // Difficulty lock-in CLUNK -> announce difficulty -> resolve
        badgeStaggerTimers.push(
          setTimeout(() => {
            if (settled || !isCurrentFinal()) return;
            if (diffEl) {
              diffEl.textContent = finalDiff;
              flashBadge(diffEl, "badge-slot-locked");
            }
            audio.playSfx("slot_clunk_difficulty", { gain: 0.76 });

            badgeStaggerTimers.push(
              setTimeout(() => {
                if (settled || !isCurrentFinal()) return;
                const finishAfterDiff = () => {
                  if (settled || !isCurrentFinal()) return;
                  badgeStaggerTimers.push(setTimeout(done, 220));
                };
                if (diffAnnounceLine) {
                  audio.speak(diffAnnounceLine, { onDone: finishAfterDiff });
                } else {
                  finishAfterDiff();
                }
              }, 220)
            );
          }, FINAL_SLOT_DIFF_LOCK_OFFSET_MS)
        );
      };

      // Stop gold badge spotlight once the category reel begins
      badgeStaggerTimers.push(
        setTimeout(() => {
          if (settled || !isCurrentFinal()) return;
          goldEl?.classList.remove("badge-format-spotlight");
        }, catStartMs)
      );

      // Category slot-machine reel (2 full seconds)
      const catDecoys = buildSlotCategoryDecoys(finalCat, FINAL_SLOT_CAT_OFFSETS_MS.length);
      FINAL_SLOT_CAT_OFFSETS_MS.forEach((offsetMs, idx) => {
        badgeStaggerTimers.push(
          setTimeout(() => {
            if (settled || !isCurrentFinal() || !catEl) return;
            catEl.textContent =
              (catDecoys.length ? catDecoys[idx % catDecoys.length] : "") || finalCat;
            flashBadge(catEl, "badge-slot-rolling");
            audio.playSfx("slot_tick", { gain: 0.52 });
          }, catStartMs + offsetMs)
        );
      });

      // Category lock-in CLUNK -> announce category -> start difficulty reel
      badgeStaggerTimers.push(
        setTimeout(() => {
          if (settled || !isCurrentFinal()) return;
          if (catEl) {
            catEl.textContent = finalCat;
            flashBadge(catEl, "badge-slot-locked");
          }
          audio.playSfx("slot_clunk_category", { gain: 0.72 });

          badgeStaggerTimers.push(
            setTimeout(() => {
              if (settled || !isCurrentFinal()) return;
              const proceedToDiff = () => {
                if (settled || !isCurrentFinal()) return;
                badgeStaggerTimers.push(setTimeout(startDifficultyReel, 180));
              };
              if (catAnnounceLine) {
                audio.speak(catAnnounceLine, { onDone: proceedToDiff });
              } else {
                proceedToDiff();
              }
            }, 220)
          );
        }, catLockMs)
      );
    });
  }

  const DIFFICULTY_POINTS = { Easy: 10, Medium: 15, Hard: 20 };

  function pointsLeadIn(q) {
    const pts = DIFFICULTY_POINTS[q?.difficulty];
    return pts ? `For ${pts} points, ` : "";
  }

  const MC_CHOICE_LETTERS = ["A", "B", "C", "D"];

  function buildMcChoiceSpeechText(choiceText, idx) {
    const letter = MC_CHOICE_LETTERS[idx] || String(idx + 1);
    const cleaned = String(choiceText || "").trim();
    return cleaned ? `${letter}: ${cleaned}` : letter;
  }

  function buildQuestionSpeechText(q) {
    if (!q) return "";
    let qText = (q.question || "").trim();
    const lead = pointsLeadIn(q);
    if (lead && qText) {
      // Lowercase the first letter only for ordinary words (keep "I", acronyms, "iPhone"-style as-is)
      const looksOrdinary = /^[A-Z][a-z]/.test(qText) && !/^(I|I'm|I'll)\b/.test(qText);
      qText = `${lead}${looksOrdinary ? qText[0].toLowerCase() + qText.slice(1) : qText}`;
    }
    const sep = /[.!?:]$/.test(qText) ? " " : ". ";
    if (q.question_type === "three_clue" && q.clues?.length) {
      const cluesSpeech = q.clues
        .map((clue, idx) => `Clue ${idx + 1}: ${clue}`)
        .join(" ");
      return `${qText}${sep}${cluesSpeech}`;
    }
    if (q.question_type === "two_truths_lie" && q.choices?.length) {
      const stmts = q.choices
        .map((c, i) => `Statement ${i + 1}: ${c}`)
        .join(" ");
      return `${qText}${sep}${stmts}`;
    }
    if (q.question_type === "rapid_fire_blitz" && q.blitz?.prompts?.length) {
      const idx = Math.min(q.blitz.current_index || 0, q.blitz.prompts.length - 1);
      const activePrompt = q.blitz.prompts[idx] || "";
      if (idx === 0) {
        const perHit = q.blitz.points_per_hit || 4;
        return `${(q.question || "Rapid-Fire Blitz").trim()}. ${perHit} points per answer. Question 1: ${activePrompt}`;
      }
      return `Question ${idx + 1}: ${activePrompt}`;
    }
    return qText;
  }

  let mcSequenceEpoch = 0;
  let mcSequenceTimers = [];
  let mcTurnCompletedQid = null;

  function cancelMcSequence() {
    mcSequenceEpoch += 1;
    mcSequenceTimers.forEach((id) => clearTimeout(id));
    mcSequenceTimers = [];
  }

  function isActiveMcTurn(qId) {
    return Boolean(
      state.game?.phase === "playing" &&
        !state.game.revealed &&
        state.game.question?.id === qId
    );
  }

  function waitMcStep(ms, epoch, expectedGen, qId) {
    return new Promise((resolve) => {
      const timerId = setTimeout(() => {
        mcSequenceTimers = mcSequenceTimers.filter((id) => id !== timerId);
        resolve(
          epoch === mcSequenceEpoch &&
            audio.ttsGeneration === expectedGen &&
            isActiveMcTurn(qId)
        );
      }, ms);
      mcSequenceTimers.push(timerId);
    });
  }

  async function speakMcUtterance(text, { onPlayStart } = {}) {
    const expectedGen = audio.ttsGeneration + 1;
    let doneFired = false;
    await audio.speak(text, {
      onPlayStart,
      onDone: () => {
        doneFired = true;
      },
    });
    return { completed: doneFired, ttsGen: expectedGen };
  }

  function revealMcTile(tileEl) {
    if (!tileEl || !tileEl.classList.contains("mc-tile-staged-hidden")) return;
    tileEl.classList.remove("mc-tile-staged-hidden", "mc-tile-reveal-in");
    tileEl.removeAttribute("aria-hidden");
    tileEl.tabIndex = 0;
    void tileEl.offsetWidth;
    tileEl.classList.add("mc-tile-reveal-in");
  }

  async function runStagedMcQuestionSequence(q, { onComplete = null } = {}) {
    if (!q) return;
    cancelMcSequence();
    const epoch = mcSequenceEpoch;
    const isStillActive = (expectedGen) =>
      isActiveMcTurn(q.id) &&
      epoch === mcSequenceEpoch &&
      (expectedGen === null || audio.ttsGeneration === expectedGen);

    const choices = Array.isArray(q.choices) ? q.choices : [];
    const qRes = await speakMcUtterance(buildQuestionSpeechText(q), {
      onPlayStart: () => {
        if (choices.length > 0) {
          audio.prefetchTts(buildMcChoiceSpeechText(choices[0], 0));
        }
      },
    });
    if (!qRes.completed || !isStillActive(qRes.ttsGen)) return;

    let lastGen = qRes.ttsGen;
    const postQuestionPause = audio.voiceEngine === "off" ? 450 : 150;
    if (!(await waitMcStep(postQuestionPause, epoch, lastGen, q.id))) return;

    for (let idx = 0; idx < choices.length; idx += 1) {
      if (!isStillActive(lastGen)) return;
      const tiles = document.querySelectorAll("#mc-choices-grid .mc-tile");
      revealMcTile(tiles[idx]);

      const optRes = await speakMcUtterance(buildMcChoiceSpeechText(choices[idx], idx), {
        onPlayStart: () => {
          if (idx + 1 < choices.length) {
            audio.prefetchTts(buildMcChoiceSpeechText(choices[idx + 1], idx + 1));
          }
        },
      });
      if (!optRes.completed || !isStillActive(optRes.ttsGen)) return;

      lastGen = optRes.ttsGen;
      if (idx < choices.length - 1) {
        const betweenPause = audio.voiceEngine === "off" ? 420 : 140;
        if (!(await waitMcStep(betweenPause, epoch, lastGen, q.id))) return;
      }
    }

    if (!isStillActive(lastGen)) return;
    mcTurnCompletedQid = q.id;
    if (typeof onComplete === "function") {
      onComplete();
    }
  }

  function updateUndoScoreButton(highlightFresh = false) {
    const btn = $("btn-undo-score");
    if (!btn) return;
    const gs = state.game;
    const canUndo = Boolean(
      gs &&
        gs.can_undo_score &&
        (gs.phase === "playing" || gs.phase === "final_wagers")
    );
    btn.classList.toggle("hidden", !canUndo);
    if (!canUndo) {
      btn.classList.remove("undo-fresh");
      clearTimeout(state.undoFreshTimerId);
      state.lastUndoKey = null;
      return;
    }
    const sum = gs.undo_summary || {};
    const labelEl = $("undo-score-label");
    const teamTag = (sum.team_label || "Last Turn").trim();
    const shortTeam = teamTag.length > 18 ? `${teamTag.slice(0, 17)}…` : teamTag;
    const ptsTag = sum.was_correct ? `+${sum.points_delta || 0}` : "0 pts";
    if (labelEl) {
      labelEl.textContent = `Undo (${shortTeam} • ${ptsTag})`;
    }
    btn.title = `Revert ${teamTag} (${ptsTag}) and re-score the previous question`;

    const undoKey = `${sum.question_id || ""}::${teamTag}::${ptsTag}`;
    if (highlightFresh || state.lastUndoKey !== undoKey) {
      state.lastUndoKey = undoKey;
      btn.classList.add("undo-fresh");
      clearTimeout(state.undoFreshTimerId);
      state.undoFreshTimerId = setTimeout(() => {
        btn.classList.remove("undo-fresh");
      }, 8500);
    }
  }

  function applyGameState(gameState, { speakQuestion = false } = {}) {
    state.game = gameState;
    updatePrefetchPill();
    updateUndoScoreButton();

    if (gameState.phase === "idle") {
      clearBadgeStagger();
      stopTimer();
      cancelMcSequence();
      audio.stopTts();
      audio.stopMusic();
      showScreen("screen-setup");
      return;
    }

    if (gameState.phase === "playing") {
      showScreen("screen-play");
      if ((gameState.prefetch?.prefetching || !gameState.prefetch?.final_ready) && !state.prefetchPollId) {
        startPrefetchPolling();
      }
      renderPlayingScreen(speakQuestion);
      return;
    }

    if (gameState.phase === "final_wagers") {
      clearBadgeStagger();
      stopTimer();
      cancelMcSequence();
      audio.stopTts();
      showScreen("screen-final-wagers");
      renderFinalWagersScreen();
      audio.playFinalWagerTheme();
      return;
    }

    if (gameState.phase === "final_question" || gameState.phase === "final_answer") {
      clearBadgeStagger();
      stopTimer();
      cancelMcSequence();
      showScreen("screen-final-stage");
      renderFinalStageScreen(speakQuestion);
      return;
    }

    if (gameState.phase === "winner") {
      clearBadgeStagger();
      stopTimer();
      cancelMcSequence();
      audio.stopTts();
      showScreen("screen-winner");
      renderWinnerScreen();
    }
  }

  function updateFallbackBanner() {
    const banner = $("ai-fallback-banner");
    const reasonEl = $("ai-fallback-reason");
    if (!banner || !reasonEl) return;

    const gs = state.game;
    const fellBack =
      gs &&
      gs.phase === "playing" &&
      !gs.use_default_bank &&
      !isZeroTokenMode() &&
      gs.prefetch?.active_provider === "default" &&
      !state.fallbackBannerDismissed;

    banner.classList.toggle("hidden", !fellBack);
    if (fellBack) {
      const errors = gs.prefetch?.fallback_errors || [];
      reasonEl.textContent = errors.length
        ? errors.join(" | ")
        : "No valid AI key/model responded — using bundled general trivia instead of drafted categories.";
    }
  }

  function renderPlayingScreen(speakQuestion) {
    const gs = state.game;
    const q = gs.question;
    if (!q) return;

    updateFallbackBanner();
    renderScoreboard("scoreboard-bar");

    const activeTeam = gs.teams[gs.current_team_idx];
    $("turn-indicator").textContent =
      q.question_type === "closest_guess"
        ? `Round ${gs.current_round}/${gs.num_rounds} • ⚔️ Head-to-Head (All Teams)`
        : `Round ${gs.current_round}/${gs.num_rounds} • ${activeTeam.name}'s Turn`;
    $("question-progress-text").textContent = `Turn ${gs.current_turn_num} of ${gs.total_turns}`;
    const pct = gs.total_turns > 0 ? Math.min(100, Math.round((gs.current_turn_num / gs.total_turns) * 100)) : 0;
    $("progress-fill").style.width = `${pct}%`;

    if (gs.revealed) {
      clearBadgeStagger();
      cancelMcSequence();
    }
    const fmtMeta = FORMAT_BADGE_META[q.question_type] || FORMAT_BADGE_META.standard;
    const fmtBadge = $("badge-format");
    if (fmtBadge) {
      fmtBadge.className = `q-badge badge-fmt ${fmtMeta.cls}`;
      fmtBadge.innerHTML = `<span class="q-badge-icon" aria-hidden="true">${fmtMeta.svg}</span><span>${escapeHtml(fmtMeta.label)}</span>`;
    }
    $("badge-category").textContent = q.category;
    $("badge-difficulty").textContent = q.difficulty;
    if (q.question_type === "rapid_fire_blitz" && q.blitz) {
      $("badge-points").textContent = gs.revealed
        ? `+${q.blitz.total_points} pts`
        : `+${q.blitz.points_per_hit}/hit (max ${q.blitz.max_points})`;
    } else {
      $("badge-points").textContent = `${q.current_points} pts`;
    }

    $("question-text").textContent = q.question;

    // Multiple Choice
    const mcGrid = $("mc-choices-grid");
    mcGrid.innerHTML = "";
    if (q.question_type === "multiple_choice" && q.choices?.length) {
      mcGrid.classList.remove("hidden");
      const letters = ["A", "B", "C", "D"];
      const shouldStageMc = Boolean(
        !gs.revealed &&
          speakQuestion &&
          state.lastQuestionIdSpoken !== q.id
      );
      q.choices.forEach((choiceText, idx) => {
        const tile = document.createElement("button");
        tile.type = "button";
        tile.className = "mc-tile";
        if (shouldStageMc) {
          tile.classList.add("mc-tile-staged-hidden");
          tile.setAttribute("aria-hidden", "true");
          tile.tabIndex = -1;
        }
        const isPicked = Boolean(gs.revealed && state.pickedMcIndex === idx);
        if (isPicked) tile.classList.add("picked");
        if (gs.revealed && q.answer) {
          if (choiceText.trim().toLowerCase() === q.answer.trim().toLowerCase()) {
            tile.classList.add("correct-reveal");
          } else if (isPicked) {
            tile.classList.add("wrong-reveal");
          }
        }

        const badge = document.createElement("span");
        badge.className = "mc-letter";
        badge.textContent = letters[idx] || String(idx + 1);
        const span = document.createElement("span");
        span.textContent = choiceText;

        tile.appendChild(badge);
        tile.appendChild(span);
        if (!gs.revealed) {
          tile.addEventListener("click", (e) => {
            audio.playSfx("button_click");
            handleMcPick(idx, e.currentTarget);
          });
        }
        mcGrid.appendChild(tile);
      });
    } else {
      mcGrid.classList.add("hidden");
    }

    // Two Truths & a Lie
    const ttlList = $("ttl-choices-list");
    if (ttlList) {
      ttlList.innerHTML = "";
      if (q.question_type === "two_truths_lie" && q.choices?.length) {
        ttlList.classList.remove("hidden");
        q.choices.forEach((stmtText, idx) => {
          const card = document.createElement("button");
          card.type = "button";
          card.className = "ttl-card";
          const isPicked = Boolean(gs.revealed && state.pickedMcIndex === idx);
          if (isPicked) card.classList.add("picked");

          const isLie = Boolean(
            gs.revealed && q.answer && stmtText.trim().toLowerCase() === q.answer.trim().toLowerCase()
          );
          if (gs.revealed && q.answer) {
            if (isLie) {
              card.classList.add(isPicked ? "lie-picked-correct" : "lie-reveal");
            } else if (isPicked) {
              card.classList.add("truth-picked-wrong");
            } else {
              card.classList.add("truth-reveal");
            }
          }

          const numBadge = document.createElement("span");
          numBadge.className = "ttl-num";
          numBadge.textContent = String(idx + 1);

          const body = document.createElement("span");
          body.className = "ttl-text";
          body.textContent = stmtText;

          card.appendChild(numBadge);
          card.appendChild(body);

          if (gs.revealed && q.answer) {
            const verdict = document.createElement("span");
            verdict.className = `ttl-verdict-pill ${isLie ? "is-lie" : "is-truth"}`;
            verdict.textContent = isLie ? "🎭 THE LIE" : "✓ TRUTH";
            card.appendChild(verdict);
          }

          if (!gs.revealed) {
            card.addEventListener("click", (e) => {
              audio.playSfx("button_click");
              handleMcPick(idx, e.currentTarget);
            });
          }
          ttlList.appendChild(card);
        });
      } else {
        ttlList.classList.add("hidden");
      }
    }

    // 3-Clue Progressive
    const cluesEl = $("clues-container");
    cluesEl.innerHTML = "";
    if (q.question_type === "three_clue" && q.clues?.length && !gs.revealed) {
      cluesEl.classList.remove("hidden");
      q.clues.forEach((clueText, i) => {
        const card = document.createElement("div");
        card.className = "clue-card";
        const tag = document.createElement("span");
        tag.className = "clue-tag";
        tag.textContent = `CLUE ${i + 1}`;
        const body = document.createElement("span");
        body.textContent = clueText;
        card.appendChild(tag);
        card.appendChild(body);
        cluesEl.appendChild(card);
      });
    } else {
      cluesEl.classList.add("hidden");
    }

    // Rapid-Fire Blitz Stage
    const blitzEl = $("blitz-stage-panel");
    if (blitzEl) {
      blitzEl.innerHTML = "";
      if (q.question_type === "rapid_fire_blitz" && q.blitz && !gs.revealed) {
        const b = q.blitz;
        const idx = Math.min(b.current_index || 0, Math.max(0, b.total_prompts - 1));
        const activePrompt = b.prompts?.[idx] || "";
        const pipsHtml = Array.from({ length: b.total_prompts || 0 }, (_, i) => {
          const r = b.results?.[i];
          const cls =
            r === "hit"
              ? "pip-hit"
              : r === "miss" || r === "pass"
              ? "pip-miss"
              : i === idx
              ? "pip-active"
              : "";
          const icon = r === "hit" ? "✓" : r === "miss" ? "✗" : r === "pass" ? "⏭" : String(i + 1);
          return `<span class="blitz-pip ${cls}">${icon}</span>`;
        }).join("");

        blitzEl.innerHTML = `
          <div class="blitz-header">
            <div class="blitz-pips">${pipsHtml}</div>
            <div class="blitz-live-tally">⚡ ${b.hits}/${b.total_prompts} • <strong>+${b.total_points} pts</strong></div>
          </div>
          <div class="blitz-prompt-card">
            <div class="blitz-prompt-kicker">QUESTION ${idx + 1} OF ${b.total_prompts} • +${b.points_per_hit} PTS</div>
            <div class="blitz-prompt-text">${escapeHtml(activePrompt)}</div>
            ${
              b.prompt_revealed && b.current_answer
                ? `<div class="blitz-answer-reveal"><span class="blitz-answer-label">ANSWER</span><span class="blitz-answer-value">${escapeHtml(b.current_answer)}</span></div>`
                : ""
            }
          </div>
          <div class="blitz-actions">
            ${
              b.current_is_true_false && !b.prompt_revealed
                ? `
                  <button type="button" id="btn-blitz-true" class="btn btn-success btn-xl">✓ True <span class="kbd">T</span></button>
                  <button type="button" id="btn-blitz-false" class="btn btn-danger btn-xl">✗ False <span class="kbd">F</span></button>
                  <button type="button" id="btn-blitz-pass" class="btn btn-ghost btn-lg">⏭️ Pass <span class="kbd">X</span></button>
                `
                : b.prompt_revealed
                ? `
                  <button type="button" id="btn-blitz-hit" class="btn btn-success btn-xl">✓ Correct (+${b.points_per_hit} pts) <span class="kbd">Y</span></button>
                  <button type="button" id="btn-blitz-miss" class="btn btn-danger btn-xl">✗ Incorrect <span class="kbd">N</span></button>
                `
                : `
                  <button type="button" id="btn-blitz-reveal" class="btn btn-primary btn-xl">✨ Reveal Answer <span class="kbd">Enter</span></button>
                  <button type="button" id="btn-blitz-pass" class="btn btn-ghost btn-lg">⏭️ Pass <span class="kbd">X</span></button>
                `
            }
          </div>
        `;
        blitzEl.classList.remove("hidden");
        $("btn-blitz-true")?.addEventListener("click", () => handleBlitzGrade(false, false, "True"));
        $("btn-blitz-false")?.addEventListener("click", () => handleBlitzGrade(false, false, "False"));
        $("btn-blitz-reveal")?.addEventListener("click", () => handleBlitzRevealPrompt());
        $("btn-blitz-pass")?.addEventListener("click", () => handleBlitzGrade(false, true));
        $("btn-blitz-hit")?.addEventListener("click", () => handleBlitzGrade(true, false));
        $("btn-blitz-miss")?.addEventListener("click", () => handleBlitzGrade(false, false));
      } else {
        blitzEl.classList.add("hidden");
      }
    }

    // Closest Guess Inputs
    const cgEl = $("closest-guess-inputs");
    if (q.question_type === "closest_guess" && !gs.revealed) {
      if (cgEl.dataset.qid !== q.id) {
        cgEl.dataset.qid = q.id;
        cgEl.innerHTML = `<div class="muted">Optional: Enter each team's numerical guess${q.unit ? ` (${escapeHtml(q.unit)})` : ""} for automatic distance scoring, or judge verbally.</div><div class="closest-inputs-grid"></div>`;
        const grid = cgEl.querySelector(".closest-inputs-grid");
        const cgCount = (gs.teams || []).length;
        grid.classList.toggle("cg-teams-3-4", cgCount === 3 || cgCount === 4);
        grid.classList.toggle("cg-teams-5-6", cgCount >= 5);
        gs.teams.forEach((t, idx) => {
          const box = document.createElement("div");
          box.className = "closest-team-box";
          const lbl = document.createElement("label");
          lbl.textContent = t.name;
          const inp = document.createElement("input");
          inp.type = "number";
          inp.step = "any";
          inp.className = "text-input closest-team-input";
          inp.dataset.teamIdx = String(idx);
          inp.placeholder = q.unit ? `Guess (${q.unit})` : "Numeric guess";
          box.appendChild(lbl);
          box.appendChild(inp);
          grid.appendChild(box);
        });
      }
      cgEl.classList.remove("hidden");
    } else {
      cgEl.classList.add("hidden");
    }

    // Pre-reveal vs Reveal panels
    const preActions = $("pre-reveal-actions");
    const revealPanel = $("reveal-panel");
    const nextClueBtn = $("btn-next-clue");

    if (!gs.revealed) {
      state.scoringInProgress = false;
      setScoringActionsLocked(false);
      state.autoAdvancePaused = false;
      state.challengeOverturnClosest = false;
      state.closestExactManual = false;
      state.closestWinnerPicksQid = null;
      state.googleChallenge = { questionId: null, armed: false, itemIdx: null };
      $("google-item-picker")?.classList.add("hidden");
      $("google-recheck-bar")?.classList.add("hidden");
      const isBlitzTurn = q.question_type === "rapid_fire_blitz";
      preActions.classList.toggle("hidden", isBlitzTurn);
      revealPanel.classList.add("hidden");
      const canMoreClues = q.question_type === "three_clue" && q.clues_revealed < q.clues_total;
      nextClueBtn.classList.toggle("hidden", !canMoreClues);
      if (canMoreClues) {
        const nextPts =
          typeof q.next_clue_points === "number"
            ? q.next_clue_points
            : Math.max(3, (q.current_points || 10) - 5);
        nextClueBtn.innerHTML = `💡 Next Clue (${nextPts} pts) <span class="kbd">C</span>`;
      }
      const isTtlTurn = q.question_type === "two_truths_lie";
      const isMcTurn = q.question_type === "multiple_choice";
      $("btn-replay-tts")?.classList.toggle("hidden", isTtlTurn);
      $("btn-skip-question")?.classList.add("hidden");
      const revealBtn = $("btn-reveal-answer");
      if (revealBtn) {
        if (isTtlTurn || isMcTurn) {
          revealBtn.innerHTML = `🤷 No Idea <span class="kbd">Enter</span>`;
          revealBtn.classList.remove("btn-primary", "btn-xl");
          revealBtn.classList.add("btn-ghost");
        } else {
          revealBtn.innerHTML = `✨ Reveal Answer <span class="kbd">Enter</span>`;
          revealBtn.classList.add("btn-primary", "btn-xl");
          revealBtn.classList.remove("btn-ghost");
        }
      }

      if (speakQuestion && state.lastQuestionIdSpoken !== q.id) {
        state.lastQuestionIdSpoken = q.id;
        mcTurnCompletedQid = null;
        cancelMcSequence();
        state.timedOutReveal = false;
        state.pickedMcIndex = null;
        state.closestWinnerPicks = new Set();
        state.closestWinnerPicksQid = null;
        state.closestExactManual = false;
        state.blitzRecapQid = null;
        state.blitzRecapFlags = [];
        state.blitzChallengeIndices = new Set();
        clearBadgeStagger();
        ["badge-format", "badge-category", "badge-difficulty", "badge-points"].forEach((id) => {
          $(id)?.classList.add("badge-staged-hidden");
        });
        audio.stopMusic();
        const isBlitz = q.question_type === "rapid_fire_blitz";
        const effectiveTimer = isBlitz
          ? Math.max(40, gs.timer_seconds || 40)
          : gs.timer_seconds;
        $("timer-widget").classList.toggle("hidden", effectiveTimer <= 0);
        if (effectiveTimer > 0) {
          state.timer.total = effectiveTimer;
          state.timer.remaining = effectiveTimer;
          state.timer.paused = false;
          renderTimerRing();
        }

        const activeTeamName =
          gs.teams?.[gs.current_team_idx]?.name || `Team ${(gs.current_team_idx || 0) + 1}`;
        const isHeadToHead = q.question_type === "closest_guess";
        const isFirstTurn =
          gs.current_turn_num === 1 || (gs.current_round === 1 && gs.current_team_idx === 0);
        const teamList = (gs.teams || []).map((t) => t.name).filter(Boolean);
        const teamsLabel =
          teamList.length === 2
            ? `${teamList[0]} and ${teamList[1]}`
            : "all teams";
        const formatSpokenMap = {
          standard: "Standard question.",
          multiple_choice: "Multiple choice.",
          three_clue: "Three-clue question.",
          two_truths_lie: "Two truths and a lie. Spot the fake!",
          rapid_fire_blitz: "Rapid-fire blitz! Answer as many as you can before the clock runs out!",
          closest_guess: hostLine("closestGuessIntros", { teams: teamsLabel }),
        };
        const formatCallout = formatSpokenMap[q.question_type] || "Standard question.";
        const introPool = isFirstTurn ? "firstTurnIntros" : "turnIntros";
        const teamIntroSpeech = hostLine(introPool, { team: activeTeamName });
        const introHeadline = isFirstTurn
          ? `🎙️ First up: ${activeTeamName}!`
          : `🎙️ ${activeTeamName}, you're up!`;
        const introLabel = `Calling ${activeTeamName}...`;

        const showMc = !$("mc-choices-grid").classList.contains("hidden");
        const showTtl = Boolean($("ttl-choices-list") && !$("ttl-choices-list").classList.contains("hidden"));
        const showClues = !$("clues-container").classList.contains("hidden");
        const showBlitz = Boolean($("blitz-stage-panel") && !$("blitz-stage-panel").classList.contains("hidden"));
        const showCg = !$("closest-guess-inputs").classList.contains("hidden");

        $("question-text").textContent = introHeadline;
        $("mc-choices-grid").classList.add("hidden");
        if ($("ttl-choices-list")) $("ttl-choices-list").classList.add("hidden");
        $("clues-container").classList.add("hidden");
        if ($("blitz-stage-panel")) $("blitz-stage-panel").classList.add("hidden");
        $("closest-guess-inputs").classList.add("hidden");
        preActions.classList.add("hidden");

        const clearTurnSpotlight = () => {
          clearClosestWinnerSpotlight();
          const existing = document.getElementById("turn-spotlight-overlay");
          if (existing) existing.remove();
        };

        const showTurnSpotlight = (teamIdx, isFirst) => {
          clearTurnSpotlight();
          const team = (gs.teams || [])[teamIdx];
          if (!team) return null;
          const overlay = document.createElement("div");
          overlay.id = "turn-spotlight-overlay";
          overlay.className = "turn-spotlight-overlay";

          const card = document.createElement("div");
          card.className = "turn-spotlight-card";
          card.style.setProperty("--team-accent", getTeamAccent(teamIdx));

          const badge = document.createElement("div");
          badge.className = "turn-spotlight-badge";
          badge.textContent = isFirst ? "🎙️ FIRST UP" : "🎙️ YOU'RE UP";

          const body = document.createElement("div");
          body.className = "turn-spotlight-body";

          const avatar = document.createElement("img");
          avatar.className = "turn-spotlight-avatar";
          avatar.alt = team.name;
          avatar.src = getTeamIconUrl(team.name, false);
          body.appendChild(avatar);

          const textWrap = document.createElement("div");
          textWrap.className = "turn-spotlight-text";

          const nameEl = document.createElement("div");
          nameEl.className = "turn-spotlight-name";
          nameEl.textContent = team.name;
          textWrap.appendChild(nameEl);

          const members = Array.isArray(team.members)
            ? team.members.map((m) => (m || "").trim()).filter(Boolean)
            : [];
          if (members.length > 0) {
            const membersEl = document.createElement("div");
            membersEl.className = "turn-spotlight-members";
            membersEl.textContent = members.join(" • ");
            textWrap.appendChild(membersEl);
          }

          body.appendChild(textWrap);

          const scoreEl = document.createElement("div");
          scoreEl.className = "turn-spotlight-score";
          scoreEl.textContent = String(team.score);
          body.appendChild(scoreEl);

          card.appendChild(badge);
          card.appendChild(body);
          overlay.appendChild(card);
          document.body.appendChild(overlay);
          return { overlay, card, teamIdx };
        };

        const collapseTurnSpotlight = (handle) =>
          new Promise((resolve) => {
            if (!handle || !handle.overlay || !handle.overlay.isConnected) {
              resolve();
              return;
            }
            const { overlay, card, teamIdx } = handle;
            const target = document.querySelector(
              `#scoreboard-bar .team-podium[data-team-idx="${teamIdx}"]`
            );
            if (target && typeof card.getBoundingClientRect === "function") {
              const zoom = getBodyCssZoom();
              const fromRect = card.getBoundingClientRect();
              const toRect = target.getBoundingClientRect();
              const dx = (toRect.left + toRect.width / 2 - (fromRect.left + fromRect.width / 2)) / zoom;
              const dy = (toRect.top + toRect.height / 2 - (fromRect.top + fromRect.height / 2)) / zoom;
              const scale = Math.max(
                0.28,
                Math.min(0.6, toRect.width / Math.max(1, fromRect.width))
              );
              overlay.classList.add("collapsing");
              card.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`;
              card.style.opacity = "0";
              setTimeout(() => {
                overlay.remove();
                resolve();
              }, 420);
            } else {
              overlay.remove();
              resolve();
            }
          });

        const runTurnIntroAndQuestion = async () => {
          clearTurnSpotlight();
          const qCard = $("question-card");
          const isTurnStillActive = () =>
            state.game?.phase === "playing" &&
            !state.game.revealed &&
            state.game.question?.id === q.id;

          const isBlitzIntro =
            q.question_type === "rapid_fire_blitz" && Boolean(q.blitz?.prompts?.length);
          const blitzPerHit = q.blitz?.points_per_hit || 4;
          const blitzBriefingSpeech = isBlitzIntro
            ? `${(q.question || "Rapid-Fire Blitz").trim()}. ${blitzPerHit} points per answer.`
            : "";
          const blitzFirstPromptSpeech = isBlitzIntro
            ? `Question 1: ${q.blitz.prompts[0] || ""}`
            : "";

          const startQuestionStage = () => {
            if (!isTurnStillActive()) return;
            $("question-text").textContent = q.question || "";
            if (showMc) $("mc-choices-grid").classList.remove("hidden");
            if (showTtl && $("ttl-choices-list")) $("ttl-choices-list").classList.remove("hidden");
            if (showClues) $("clues-container").classList.remove("hidden");
            if (showCg) $("closest-guess-inputs").classList.remove("hidden");
            const isBlitzQ = q.question_type === "rapid_fire_blitz";
            if (!isBlitzQ) preActions.classList.remove("hidden");
            const turnTimerSeconds = isBlitzQ
              ? Math.max(40, gs.timer_seconds || 40)
              : gs.timer_seconds;
            if (isBlitzIntro) {
              audio.speak(blitzBriefingSpeech, {
                onPlayStart: () => {
                  audio.prefetchTts(blitzFirstPromptSpeech);
                  if (q.blitz.prompts[1]) audio.prefetchTts(q.blitz.prompts[1]);
                  if (q.blitz.prompts[2]) audio.prefetchTts(q.blitz.prompts[2]);
                },
                onDone: () => {
                  if (!isTurnStillActive()) return;
                  if (showBlitz && $("blitz-stage-panel")) {
                    $("blitz-stage-panel").classList.remove("hidden");
                  }
                  audio.playThinkingTheme(0.125);
                  startTimer(turnTimerSeconds);
                  audio.speak(blitzFirstPromptSpeech);
                },
              });
            } else if (q.question_type === "multiple_choice" && q.choices?.length) {
              runStagedMcQuestionSequence(q, {
                onComplete: () => {
                  if (isActiveMcTurn(q.id)) {
                    audio.playThinkingTheme();
                    startTimer(turnTimerSeconds);
                  }
                },
              });
            } else {
              if (showBlitz && $("blitz-stage-panel")) {
                $("blitz-stage-panel").classList.remove("hidden");
              }
              audio.speak(buildQuestionSpeechText(q), {
                onDone: () => {
                  if (isTurnStillActive()) {
                    audio.playThinkingTheme();
                    startTimer(turnTimerSeconds);
                  }
                },
              });
            }
          };

          // 1. Show Team Spotlight first and announce who's up (even on Closest Guess so players know whose turn slot is at stake)
          const spotlightHandle = showTurnSpotlight(gs.current_team_idx, isFirstTurn);
          await new Promise((resolve) => {
            let done = false;
            let holdTimer = null;
            let speechFinished = false;
            const finishSpotlight = async () => {
              if (done) return;
              done = true;
              if (holdTimer) {
                clearTimeout(holdTimer);
                holdTimer = null;
              }
              await collapseTurnSpotlight(spotlightHandle);
              resolve();
            };
            if (spotlightHandle) {
              spotlightHandle.overlay.addEventListener("click", () => {
                if (speechFinished) {
                  finishSpotlight();
                } else {
                  audio.stopTts();
                  finishSpotlight();
                }
              });
            }
            audio.speak(teamIntroSpeech, {
              onPlayStart: () => {
                audio.prefetchTts(formatCallout);
              },
            }).then(() => {
              speechFinished = true;
              if (done) return;
              if (!isTurnStillActive()) {
                finishSpotlight();
                return;
              }
              holdTimer = setTimeout(finishSpotlight, 1800);
            });
          });

          if (!isTurnStillActive()) return;

          // 2. Spin the slot machine and land on question format, category, and difficulty + format SFX
          const formatSfxMap = {
            standard: "format_standard",
            multiple_choice: "format_mc",
            three_clue: "format_three_clue",
            two_truths_lie: "format_two_truths_lie",
            rapid_fire_blitz: "format_rapid_fire_blitz",
            closest_guess: "head_to_head",
          };
          const cueName = formatSfxMap[q.question_type] || "format_standard";
          if (isHeadToHead) {
            $("question-text").textContent = "⚔️ Head-to-head! Keep your answers secret!";
            if (qCard) {
              qCard.classList.remove("head-to-head-alert-flash");
              void qCard.offsetWidth;
              qCard.classList.add("head-to-head-alert-flash");
            }
          }
          await startStaggeredBadgeReveal(
            q.id,
            q.question_type,
            q.category,
            q.difficulty,
            { shuffleFormat: true, formatSfxName: cueName }
          );
          if (!isTurnStillActive()) return;

          // 3. Speak format callout (including Head-to-Head instructions), then launch the question
          audio.speak(formatCallout, {
            onPlayStart: () => {
              audio.prefetchTts(isBlitzIntro ? blitzBriefingSpeech : buildQuestionSpeechText(q));
            },
            onDone: () => {
              setTimeout(startQuestionStage, 150);
            },
          });
        };

        runTurnIntroAndQuestion();
      }
    } else {
      preActions.classList.add("hidden");
      revealPanel.classList.remove("hidden");
      stopTimer();

      if ($("answer-kicker")) {
        $("answer-kicker").textContent =
          q.question_type === "two_truths_lie"
            ? "🎭 THE LIE"
            : q.question_type === "rapid_fire_blitz"
            ? "⚡ RAPID-FIRE BLITZ RECAP"
            : "OFFICIAL ANSWER";
      }
      $("answer-text").textContent = q.answer || "";

      // Acceptable aliases
      const accWrap = $("acceptable-answers-wrap");
      accWrap.innerHTML = "";
      if (q.acceptable_answers && q.acceptable_answers.length > 0) {
        accWrap.classList.remove("hidden");
        const prefix = document.createElement("span");
        prefix.className = "muted";
        prefix.textContent = "Also accept:";
        accWrap.appendChild(prefix);
        q.acceptable_answers.forEach((alias) => {
          const chip = document.createElement("span");
          chip.className = "alias-chip";
          chip.textContent = alias;
          accWrap.appendChild(chip);
        });
      } else {
        accWrap.classList.add("hidden");
      }

      // Fun Fact & grounding queries
      const ffBox = $("fun-fact-box");
      const showFacts = state.config?.settings?.read_fun_facts ?? true;
      if (showFacts && q.fun_fact) {
        ffBox.classList.remove("hidden");
        $("fun-fact-text").textContent = q.fun_fact;
        const gqWrap = $("grounding-queries-wrap");
        gqWrap.innerHTML = "";
        if (q.grounding_queries && q.grounding_queries.length > 0) {
          gqWrap.classList.remove("hidden");
          gqWrap.textContent = `Verified via Google Search: ${q.grounding_queries.join(" • ")}`;
        } else {
          gqWrap.classList.add("hidden");
        }
      } else {
        ffBox.classList.add("hidden");
      }

      // Closest-guess & Blitz evaluation
      const evalEl = $("closest-eval-table");
      const blitzRecapEl = $("blitz-recap-list");
      const stdScoring = $("standard-scoring-actions");
      const timeoutScoring = $("timeout-scoring-actions");
      const autoScoring = $("auto-graded-scoring-actions");
      const cgScoring = $("closest-scoring-actions");
      const blitzScoring = $("blitz-scoring-actions");

      if (q.question_type === "rapid_fire_blitz" && q.blitz && blitzRecapEl && blitzScoring) {
        evalEl.classList.add("hidden");
        stdScoring.classList.add("hidden");
        if (timeoutScoring) timeoutScoring.classList.add("hidden");
        if (autoScoring) autoScoring.classList.add("hidden");
        cgScoring.classList.add("hidden");
        blitzScoring.classList.remove("hidden");
        blitzRecapEl.classList.remove("hidden");

        const b = q.blitz;
        if (state.blitzRecapQid !== q.id || state.blitzRecapFlags.length !== b.total_prompts) {
          state.blitzRecapQid = q.id;
          state.blitzRecapFlags = Array.from(
            { length: b.total_prompts },
            (_, i) => b.results?.[i] === "hit"
          );
          state.blitzChallengeIndices = new Set();
        }

        const renderBlitzRecap = () => {
          const perHit = b.points_per_hit || 4;
          const challengeBonus = Math.round(perHit * 0.5);
          const hits = state.blitzRecapFlags.filter(Boolean).length;
          const challengeCount = Array.from(state.blitzChallengeIndices).filter((idx) =>
            Boolean(state.blitzRecapFlags[idx])
          ).length;
          const totalPts = hits * perHit + challengeCount * challengeBonus;
          $("answer-text").textContent = `${hits} of ${b.total_prompts} Correct • +${totalPts} pts`;
          if ($("badge-points")) $("badge-points").textContent = `+${totalPts} pts`;
          if ($("btn-blitz-confirm")) {
            $("btn-blitz-confirm").innerHTML = `⚡ Award Blitz Score (+${totalPts} pts) <span class="kbd">Enter</span>`;
          }
          blitzRecapEl.innerHTML = `<div class="blitz-recap-hint">Click any row to toggle Hit / Miss before awarding points.</div>`;
          (b.prompts || []).forEach((promptTxt, i) => {
            const ansTxt = b.answers?.[i] || "";
            const isHit = Boolean(state.blitzRecapFlags[i]);
            const isChallenged = isHit && state.blitzChallengeIndices.has(i);
            const rawOutcome = b.results?.[i] || "timeout";
            const row = document.createElement("button");
            row.type = "button";
            row.className = `blitz-recap-row ${isChallenged ? "is-challenge" : isHit ? "is-hit" : "is-miss"}`;
            row.title = "Click to toggle Hit / Miss before locking in score";
            row.innerHTML = `
              <span class="blitz-recap-idx">${i + 1}</span>
              <span class="blitz-recap-qa">
                <span class="blitz-recap-q">${escapeHtml(promptTxt)}</span>
                <span class="blitz-recap-a">${escapeHtml(ansTxt)}</span>
              </span>
              <span class="blitz-recap-pill ${isChallenged ? "is-challenge" : isHit ? "is-hit" : "is-miss"}">${
                isChallenged
                  ? `⚖️ +${perHit + challengeBonus}`
                  : isHit
                  ? `✓ +${perHit}`
                  : rawOutcome === "timeout"
                  ? "⏱️ 0"
                  : "✗ 0"
              }</span>
            `;
            row.addEventListener("click", () => {
              audio.playSfx("button_click");
              state.blitzRecapFlags[i] = !state.blitzRecapFlags[i];
              if (!state.blitzRecapFlags[i]) {
                state.blitzChallengeIndices.delete(i);
              }
              renderBlitzRecap();
              syncGoogleChallengeUi(q);
            });
            blitzRecapEl.appendChild(row);
          });
        };
        renderBlitzRecap();
      } else if (state.autoScored && autoScoring) {
        if (blitzRecapEl) blitzRecapEl.classList.add("hidden");
        if (blitzScoring) blitzScoring.classList.add("hidden");
        stdScoring.classList.add("hidden");
        if (timeoutScoring) timeoutScoring.classList.add("hidden");
        cgScoring.classList.add("hidden");
        autoScoring.classList.remove("hidden");
        const autoBadge = $("auto-graded-badge");
        if (autoBadge) {
          autoBadge.classList.toggle("correct", Boolean(state.autoScored.isCorrect));
          autoBadge.classList.toggle("wrong", !state.autoScored.isCorrect);
          if (q.question_type === "closest_guess" && state.autoScored.isCorrect && state.autoScored.winnerLabel) {
            const winIndices = gs.closest_evaluation?.winner_indices || [];
            const hasTurnOwnerBonus = winIndices.includes(gs.current_team_idx);
            const bonusSuffix =
              state.autoScored.exactMatch && hasTurnOwnerBonus
                ? " • +50% Exact +50% Turn"
                : state.autoScored.exactMatch
                ? " • +50% Exact"
                : hasTurnOwnerBonus
                ? " • +50% Turn"
                : "";
            autoBadge.textContent = state.autoScored.exactMatch
              ? `🎯 EXACT MATCH! ${state.autoScored.winnerLabel} (+${state.autoScored.pointsDelta} pts${bonusSuffix})`
              : `🏆 ${state.autoScored.winnerLabel} (+${state.autoScored.pointsDelta} pts${bonusSuffix})`;
          } else {
            autoBadge.textContent = state.autoScored.isCorrect
              ? `✓ Correct! (+${state.autoScored.pointsDelta} pts)`
              : "✗ Incorrect (0 pts)";
          }
        }
        if (q.question_type === "closest_guess" && gs.closest_evaluation?.entries?.length) {
          evalEl.classList.remove("hidden");
          evalEl.innerHTML = gs.closest_evaluation.entries
            .map((e) => {
              const isExact = Boolean(e.is_exact || e.distance === 0);
              const rowClass = isExact
                ? "winner-row exact-row"
                : e.is_winner
                ? "winner-row"
                : "";
              const icon = isExact ? "🎯 " : e.is_winner ? "🏆 " : "";
              const distLabel = isExact ? "EXACT MATCH! (+50%)" : `Off by ${e.distance}`;
              return `<div class="closest-eval-row ${rowClass}">
                  <span>${icon}${escapeHtml(e.team_name)}: ${e.guess}${q.unit ? ` ${escapeHtml(q.unit)}` : ""}</span>
                  <span>${distLabel}</span>
                </div>`;
            })
            .join("");
        } else {
          evalEl.classList.add("hidden");
        }
      } else if (q.question_type === "closest_guess") {
        if (blitzRecapEl) blitzRecapEl.classList.add("hidden");
        if (blitzScoring) blitzScoring.classList.add("hidden");
        stdScoring.classList.add("hidden");
        if (timeoutScoring) timeoutScoring.classList.add("hidden");
        if (autoScoring) autoScoring.classList.add("hidden");
        cgScoring.classList.remove("hidden");

        if (gs.closest_evaluation?.entries?.length) {
          evalEl.classList.remove("hidden");
          if (state.challengeOverturnClosest) {
            evalEl.innerHTML =
              `<div class="closest-overturn-banner">⚖️ Official answer overturned — select the real closest team(s) below:</div>` +
              gs.closest_evaluation.entries
                .map(
                  (e) =>
                    `<div class="closest-eval-row">
                      <span>${escapeHtml(e.team_name)}</span>
                      <span>${e.guess}${q.unit ? ` ${escapeHtml(q.unit)}` : ""}</span>
                    </div>`
                )
                .join("");
          } else {
            evalEl.innerHTML = gs.closest_evaluation.entries
              .map((e) => {
                const isExact = Boolean(e.is_exact || e.distance === 0);
                const rowClass = isExact
                  ? "winner-row exact-row"
                  : e.is_winner
                  ? "winner-row"
                  : "";
                const icon = isExact ? "🎯 " : e.is_winner ? "🏆 " : "";
                const distLabel = isExact ? "EXACT MATCH! (+50%)" : `Off by ${e.distance}`;
                return `<div class="closest-eval-row ${rowClass}">
                    <span>${icon}${escapeHtml(e.team_name)}: ${e.guess}${q.unit ? ` ${escapeHtml(q.unit)}` : ""}</span>
                    <span>${distLabel}</span>
                  </div>`;
              })
              .join("");
            if (state.closestWinnerPicksQid !== q.id) {
              state.closestWinnerPicks = new Set(gs.closest_evaluation.winner_indices || []);
              state.closestWinnerPicksQid = q.id;
            }
          }
        } else {
          evalEl.classList.add("hidden");
          if (state.closestWinnerPicksQid !== q.id) {
            state.closestWinnerPicks = new Set();
            state.closestWinnerPicksQid = q.id;
          }
        }

        const exactToggleBtn = $("btn-closest-exact-toggle");
        if (exactToggleBtn) {
          exactToggleBtn.classList.toggle("hidden", Boolean(state.challengeOverturnClosest));
          exactToggleBtn.classList.toggle("selected", Boolean(state.closestExactManual));
        }

        if ($("btn-closest-confirm")) {
          const isExactManual = !state.challengeOverturnClosest && Boolean(state.closestExactManual);
          const baseCg = q.current_points || 10;
          const halfCg = Math.round(baseCg * 0.5);
          const hasTurnOwnerPick = state.closestWinnerPicks.has(gs.current_team_idx);
          const cgPts =
            baseCg +
            (state.challengeOverturnClosest || isExactManual ? halfCg : 0) +
            (hasTurnOwnerPick ? halfCg : 0);
          $("btn-closest-confirm").textContent = state.challengeOverturnClosest
            ? `⚖️ I Stand Corrected (+${cgPts})`
            : isExactManual
            ? `🎯 Award Exact Match (+${cgPts})`
            : `✓ Award Selected (+${cgPts})`;
          $("btn-closest-confirm").classList.toggle(
            "btn-gold",
            Boolean(state.challengeOverturnClosest || isExactManual)
          );
          $("btn-closest-confirm").classList.toggle(
            "btn-success",
            !(state.challengeOverturnClosest || isExactManual)
          );
        }
        const picksContainer = $("closest-winner-buttons");
        picksContainer.innerHTML = "";
        gs.teams.forEach((t, idx) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "cat-chip" + (state.closestWinnerPicks.has(idx) ? " selected" : "");
          btn.textContent = `🏆 ${t.name}`;
          btn.addEventListener("click", () => {
            audio.playSfx("button_click");
            if (state.closestWinnerPicks.has(idx)) {
              state.closestWinnerPicks.delete(idx);
            } else {
              state.closestWinnerPicks.add(idx);
            }
            btn.classList.toggle("selected", state.closestWinnerPicks.has(idx));
            if ($("btn-closest-confirm")) {
              const isExactManual = !state.challengeOverturnClosest && Boolean(state.closestExactManual);
              const baseCg = q.current_points || 10;
              const halfCg = Math.round(baseCg * 0.5);
              const hasTurnOwnerPick = state.closestWinnerPicks.has(gs.current_team_idx);
              const cgPts =
                baseCg +
                (state.challengeOverturnClosest || isExactManual ? halfCg : 0) +
                (hasTurnOwnerPick ? halfCg : 0);
              $("btn-closest-confirm").textContent = state.challengeOverturnClosest
                ? `⚖️ I Stand Corrected (+${cgPts})`
                : isExactManual
                ? `🎯 Award Exact Match (+${cgPts})`
                : `✓ Award Selected (+${cgPts})`;
            }
          });
          picksContainer.appendChild(btn);
        });
      } else {
        evalEl.classList.add("hidden");
        if (blitzRecapEl) blitzRecapEl.classList.add("hidden");
        if (blitzScoring) blitzScoring.classList.add("hidden");
        cgScoring.classList.add("hidden");
        if (autoScoring) autoScoring.classList.add("hidden");
        if (state.timedOutReveal && timeoutScoring) {
          stdScoring.classList.add("hidden");
          timeoutScoring.classList.remove("hidden");
          if ($("timeout-pts-hint")) $("timeout-pts-hint").textContent = `(+${q.current_points})`;
        } else {
          if (timeoutScoring) timeoutScoring.classList.add("hidden");
          stdScoring.classList.remove("hidden");
          $("correct-pts-hint").textContent = `(+${q.current_points})`;
        }
      }
      if (state.googleChallenge.questionId !== q.id) {
        state.googleChallenge = { questionId: q.id, armed: false, itemIdx: null };
        $("google-item-picker")?.classList.add("hidden");
      }
      syncGoogleChallengeUi(q);
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  // --- Gameplay Actions ---
  async function handleNextClue() {
    if (!state.game || state.game.phase !== "playing" || state.game.revealed) return;
    return runSingleFlight(
      "nextClue",
      async () => {
        if (!state.game || state.game.phase !== "playing" || state.game.revealed) return;
        audio.playSfx("button_click");
        const wasTimerRunning = Boolean(state.timer.intervalId) && !state.timer.paused;
        if (wasTimerRunning) {
          state.timer.paused = true;
          renderTimerRing();
        }
        audio.stopMusic();

        try {
          const res = await apiJson("/api/game/clue", { method: "POST" });
          state.game = res.state;
          renderPlayingScreen(false);
          const qId = res.state.question?.id;
          if (res.new_clue) {
            audio.speak(`Clue ${res.state.question.clues_revealed}: ${res.new_clue}`, {
              onDone: () => {
                if (
                  state.game?.phase === "playing" &&
                  !state.game.revealed &&
                  state.game.question?.id === qId
                ) {
                  if (wasTimerRunning) {
                    state.timer.paused = false;
                    renderTimerRing();
                  } else {
                    ensureTurnTimerStarted(state.game.question);
                  }
                  audio.playThinkingTheme();
                }
              },
            });
          } else if (wasTimerRunning) {
            state.timer.paused = false;
            renderTimerRing();
            audio.playThinkingTheme();
          } else {
            ensureTurnTimerStarted(res.state.question);
          }
        } catch (err) {
          if (wasTimerRunning) {
            state.timer.paused = false;
            renderTimerRing();
            audio.playThinkingTheme();
          }
          showToast(err.message);
        }
      },
      ["btn-next-clue"]
    );
  }

  async function handleBlitzRevealPrompt() {
    if (!state.game || state.game.phase !== "playing" || state.game.revealed) return;
    if (state.game.question?.question_type !== "rapid_fire_blitz") return;
    if (_inFlightActions.has("revealAnswer")) return;
    return runSingleFlight("blitzStep", async () => {
      audio.playSfx("button_click");
      const pausedByReveal = Boolean(state.timer.intervalId && !state.timer.paused);
      if (pausedByReveal) {
        state.timer.paused = true;
        state.blitzPausedByReveal = true;
        renderTimerRing();
      }
      try {
        const res = await apiJson("/api/game/blitz/reveal", { method: "POST" });
        state.game = res.state;
        renderPlayingScreen(false);
      } catch (err) {
        if (pausedByReveal && state.timer.intervalId) {
          state.timer.paused = false;
          state.blitzPausedByReveal = false;
          renderTimerRing();
        }
        showToast(err.message);
      }
    });
  }

  async function handleBlitzGrade(gotIt, passed = false, chosenAnswer = null) {
    if (!state.game || state.game.phase !== "playing" || state.game.revealed) return;
    if (state.game.question?.question_type !== "rapid_fire_blitz") return;
    if (_inFlightActions.has("revealAnswer")) return;
    let shouldTimeoutReveal = false;
    await runSingleFlight("blitzStep", async () => {
      if (chosenAnswer === null) {
        audio.playSfx(gotIt ? "correct" : "wrong", { gain: gotIt ? 0.95 : 0.75 });
      }
      try {
        const payload = { got_it: Boolean(gotIt), passed: Boolean(passed) };
        if (chosenAnswer !== null) {
          payload.chosen_answer = String(chosenAnswer);
        }
        const res = await apiJson("/api/game/blitz/grade", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        if (chosenAnswer !== null) {
          const isHit = res.outcome === "hit";
          audio.playSfx(isHit ? "correct" : "wrong", { gain: isHit ? 0.95 : 0.75 });
        }
        state.game = res.state;
        const q = res.state.question;
        if (res.completed) {
          stopTimer();
          audio.stopMusic();
          audio.stopTts();
          applyGameState(res.state);
          const readFacts = state.config?.settings?.read_fun_facts ?? true;
          const summary =
            res.hits > 0
              ? `Blitz complete! Nice work—${res.hits} out of ${res.total_prompts} for ${res.total_points} points!`
              : `Blitz complete! Tough set—0 out of ${res.total_prompts} this time.`;
          audio.speak(readFacts && q?.fun_fact ? `${summary} ${q.fun_fact}` : summary);
        } else if (state.timer.total > 0 && state.timer.remaining <= 0) {
          shouldTimeoutReveal = true;
        } else {
          renderPlayingScreen(false);
          if (state.blitzPausedByReveal && state.timer.intervalId && state.timer.paused) {
            state.timer.paused = false;
            state.blitzPausedByReveal = false;
            renderTimerRing();
          }
          const nextIdx = q?.blitz?.current_index;
          if (q?.blitz?.prompts?.[nextIdx]) {
            audio.speak(q.blitz.prompts[nextIdx], {
              onPlayStart: () => {
                if (q.blitz.prompts[nextIdx + 1]) {
                  audio.prefetchTts(q.blitz.prompts[nextIdx + 1]);
                }
                if (q.blitz.prompts[nextIdx + 2]) {
                  audio.prefetchTts(q.blitz.prompts[nextIdx + 2]);
                }
              },
            });
          }
        }
      } catch (err) {
        showToast(err.message);
      }
    });
    if (shouldTimeoutReveal && state.game?.phase === "playing" && !state.game.revealed) {
      showToast("⚡ Time's up! Rapid-Fire Blitz complete!", 3500);
      handleRevealAnswer({ timedOut: true });
    }
  }

  function handleMcPick(idx, originEl = null) {
    if (!state.game || state.game.phase !== "playing" || state.game.revealed) return;
    if (_inFlightActions.has("revealAnswer")) return;
    const choices = state.game.question?.choices || [];
    if (idx < 0 || idx >= choices.length) return;
    state.pickedMcIndex = idx;
    const selector =
      state.game.question?.question_type === "two_truths_lie"
        ? "#ttl-choices-list .ttl-card"
        : "#mc-choices-grid .mc-tile";
    const tileEl =
      originEl || document.querySelectorAll(selector)?.[idx] || null;
    handleRevealAnswer({ autoMcIdx: idx, originEl: tileEl });
  }

  let closestWinnerSpotlightToken = 0;

  function clearClosestWinnerSpotlight() {
    closestWinnerSpotlightToken += 1;
    state.closestSpotlightBusy = false;
    state.dismissClosestWinnerSpotlight = null;
    const existing = document.getElementById("closest-winner-spotlight-overlay");
    if (existing) existing.remove();
  }

  function showClosestWinnerSpotlight(
    teamIndices,
    teams,
    pointsDelta,
    isExact,
    pointsByTeam = null,
    turnOwnerIdx = null,
    basePoints = null,
    answerText = "",
    closestEvaluation = null
  ) {
    clearClosestWinnerSpotlight();
    const validIndices = (Array.isArray(teamIndices) ? teamIndices : []).filter(
      (idx) => teams && teams[idx]
    );
    if (!validIndices.length) return null;

    const overlay = document.createElement("div");
    overlay.id = "closest-winner-spotlight-overlay";
    overlay.className =
      "turn-spotlight-overlay " +
      (isExact ? "closest-exact-overlay" : "closest-win-overlay");

    const stack = document.createElement("div");
    stack.className =
      "closest-spotlight-stack" + (validIndices.length > 1 ? " is-multi" : "");

    const cards = [];
    validIndices.forEach((teamIdx) => {
      const team = teams[teamIdx];
      const teamDelta =
        pointsByTeam && typeof pointsByTeam[String(teamIdx)] === "number"
          ? pointsByTeam[String(teamIdx)]
          : pointsDelta;
      const isTurnOwner = typeof turnOwnerIdx === "number" && teamIdx === turnOwnerIdx;
      const card = document.createElement("div");
      card.className =
        "turn-spotlight-card closest-spotlight-card " +
        (isExact ? "closest-exact-card" : "closest-win-card");
      card.style.setProperty("--team-accent", getTeamAccent(teamIdx));

      const badge = document.createElement("div");
      badge.className = "turn-spotlight-badge";
      if (isExact && isTurnOwner) {
        badge.textContent = "🎯 EXACT MATCH! • +50% EXACT +50% TURN BONUS";
      } else if (isExact) {
        badge.textContent = "🎯 EXACT MATCH! • +50% BONUS";
      } else if (isTurnOwner) {
        badge.textContent = "🏆 CLOSEST GUESS WINNER • +50% TURN BONUS";
      } else {
        badge.textContent = "🏆 CLOSEST GUESS WINNER";
      }

      const header = document.createElement("div");
      header.className = "closest-card-header";

      const avatar = document.createElement("img");
      avatar.className = "turn-spotlight-avatar";
      avatar.alt = team.name;
      avatar.src = getTeamIconUrl(team.name, false);
      header.appendChild(avatar);

      const textWrap = document.createElement("div");
      textWrap.className = "turn-spotlight-text closest-card-identity";

      const nameEl = document.createElement("div");
      nameEl.className = "turn-spotlight-name";
      nameEl.textContent = team.name;
      textWrap.appendChild(nameEl);

      const members = Array.isArray(team.members)
        ? team.members.map((m) => (m || "").trim()).filter(Boolean)
        : [];
      if (members.length > 0) {
        const membersEl = document.createElement("div");
        membersEl.className = "turn-spotlight-members";
        membersEl.textContent = members.join(" • ");
        textWrap.appendChild(membersEl);
      }

      header.appendChild(textWrap);

      const scoreCol = document.createElement("div");
      scoreCol.className = "turn-spotlight-score-col closest-points-reveal";

      if (teamDelta > 0) {
        const roundPtsEl = document.createElement("div");
        roundPtsEl.className = "turn-spotlight-score";
        roundPtsEl.textContent = `+${teamDelta} PTS`;
        scoreCol.appendChild(roundPtsEl);

        const baseVal =
          typeof basePoints === "number" && basePoints > 0 ? basePoints : null;
        const halfBonus = baseVal ? Math.round(baseVal * 0.5) : 0;
        const breakdownParts = [];
        if (baseVal && teamDelta > baseVal) {
          breakdownParts.push(`+${baseVal} base`);
          if (isExact && halfBonus > 0) breakdownParts.push(`+${halfBonus} exact`);
          if (isTurnOwner && halfBonus > 0) breakdownParts.push(`+${halfBonus} turn`);
          const accounted =
            baseVal + (isExact ? halfBonus : 0) + (isTurnOwner ? halfBonus : 0);
          if (teamDelta > accounted) {
            breakdownParts.push(`+${teamDelta - accounted} bonus`);
          }
        }
        if (breakdownParts.length > 0) {
          const breakdownEl = document.createElement("div");
          breakdownEl.className = "turn-spotlight-breakdown";
          breakdownEl.textContent = breakdownParts.join(" • ");
          scoreCol.appendChild(breakdownEl);
        }
      }

      let detailEl = null;
      const evalEntry = (closestEvaluation?.entries || []).find(
        (e) => Number(e.team_idx) === Number(teamIdx)
      );
      if (answerText || evalEntry) {
        detailEl = document.createElement("div");
        detailEl.className = "turn-spotlight-guess-detail";
        const parts = [];
        if (answerText) parts.push(`Answer: ${answerText}`);
        if (evalEntry) {
          const unitSuffix = closestEvaluation?.unit ? ` ${closestEvaluation.unit}` : "";
          const distText =
            evalEntry.is_exact || evalEntry.distance === 0
              ? "Exact!"
              : `Off by ${evalEntry.distance}`;
          parts.push(`Guessed ${evalEntry.guess}${unitSuffix} (${distText})`);
        }
        detailEl.textContent = parts.join(" • ");
      }

      card.appendChild(badge);
      card.appendChild(header);
      if (teamDelta > 0) {
        card.appendChild(scoreCol);
      }
      if (detailEl) {
        card.appendChild(detailEl);
      }
      stack.appendChild(card);
      cards.push({ card, teamIdx });
    });

    overlay.appendChild(stack);
    document.body.appendChild(overlay);
    return { overlay, cards };
  }

  function collapseClosestWinnerSpotlight(handle) {
    return new Promise((resolve) => {
      if (!handle || !handle.overlay || !handle.overlay.isConnected) {
        resolve();
        return;
      }
      const { overlay, cards } = handle;
      let animatedAny = false;
      overlay.classList.add("collapsing");
      cards.forEach(({ card, teamIdx }) => {
        const target = document.querySelector(
          `#scoreboard-bar .team-podium[data-team-idx="${teamIdx}"]`
        );
        if (target && typeof card.getBoundingClientRect === "function") {
          const zoom = getBodyCssZoom();
          const fromRect = card.getBoundingClientRect();
          const toRect = target.getBoundingClientRect();
          const dx = (toRect.left + toRect.width / 2 - (fromRect.left + fromRect.width / 2)) / zoom;
          const dy = (toRect.top + toRect.height / 2 - (fromRect.top + fromRect.height / 2)) / zoom;
          const scale = Math.max(
            0.28,
            Math.min(0.6, toRect.width / Math.max(1, fromRect.width))
          );
          card.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`;
          card.style.opacity = "0";
          animatedAny = true;
        } else {
          card.style.opacity = "0";
        }
      });
      setTimeout(() => {
        if (overlay.isConnected) overlay.remove();
        resolve();
      }, animatedAny ? 420 : 220);
    });
  }

  async function runClosestWinnerSpotlight({
    teamIndices,
    teams,
    pointsDelta,
    pointsByTeam = null,
    turnOwnerIdx = null,
    basePoints = null,
    answerText = "",
    closestEvaluation = null,
    isExact = false,
    isChallenge = false,
    skipTease = false,
    reactionSpeech = "",
    isActive = () => true,
  }) {
    if (!Array.isArray(teamIndices) || !teamIndices.length || !isActive()) return;
    const myToken = ++closestWinnerSpotlightToken;
    const stillValid = () => closestWinnerSpotlightToken === myToken && isActive();
    const isVoiceOff = audio.voiceEngine === "off";
    state.closestSpotlightBusy = true;
    state.dismissClosestWinnerSpotlight = null;

    try {
      if (reactionSpeech && !isVoiceOff) {
        audio.prefetchTts(reactionSpeech);
      }

      if (isExact) {
        if (!skipTease) {
          const teaseSpeech = hostLine("scoreClosestExactTease");
          if (!isVoiceOff && teaseSpeech) {
            audio.prefetchTts(teaseSpeech);
          }
          // Play the dramatic Head-to-Head horn before announcing the exact match
          await audio.playSfxAndWait("head_to_head", { gain: 1.85, gapMs: 180 });
          if (!stillValid()) return;
          if (!isVoiceOff && teaseSpeech) {
            await audio.speak(teaseSpeech);
            if (!stillValid()) return;
            await new Promise((resolve) => setTimeout(resolve, 400));
          } else {
            await new Promise((resolve) => setTimeout(resolve, 400));
          }
          if (!stillValid()) return;
        }
        audio.playSfx("achievement", { gain: 1.85 });
      } else if (isChallenge) {
        audio.playSfx("achievement", { gain: 1.85 });
      } else {
        audio.playSfx("correct", { gain: 0.9 });
      }

      const handle = showClosestWinnerSpotlight(
        teamIndices,
        teams,
        pointsDelta,
        isExact,
        pointsByTeam,
        turnOwnerIdx,
        basePoints,
        answerText,
        closestEvaluation
      );
      if (!handle) return;
      const shownAt = Date.now();
      const holdMs = 2000;

      await new Promise((resolve) => {
        let done = false;
        let holdTimer = null;
        let speechFinished = isVoiceOff || !reactionSpeech;

        const finish = async () => {
          if (done) return;
          done = true;
          if (closestWinnerSpotlightToken === myToken) {
            state.dismissClosestWinnerSpotlight = null;
          }
          if (holdTimer) {
            clearTimeout(holdTimer);
            holdTimer = null;
          }
          await collapseClosestWinnerSpotlight(handle);
          resolve();
        };

        const dismiss = () => {
          if (!speechFinished) {
            audio.stopTts();
          }
          finish();
        };
        state.dismissClosestWinnerSpotlight = dismiss;
        handle.overlay.addEventListener("click", dismiss);

        if (!isVoiceOff && reactionSpeech) {
          audio.speak(reactionSpeech).then(() => {
            speechFinished = true;
            if (done) return;
            if (!stillValid()) {
              finish();
              return;
            }
            const elapsed = Date.now() - shownAt;
            const remaining = Math.max(2000, holdMs - elapsed);
            holdTimer = setTimeout(finish, remaining);
          });
        } else {
          holdTimer = setTimeout(finish, holdMs);
        }
      });
    } finally {
      if (closestWinnerSpotlightToken === myToken) {
        state.closestSpotlightBusy = false;
        state.dismissClosestWinnerSpotlight = null;
      }
    }
  }

  function advanceAfterAutoScore() {
    clearAutoAdvanceTimer();
    clearClosestWinnerSpotlight();
    const pending = state.autoScored;
    if (!pending || !pending.res) return;
    state.autoScored = null;
    state.scoreTransitionEpoch = (state.scoreTransitionEpoch || 0) + 1;
    const myEpoch = state.scoreTransitionEpoch;
    audio.stopTts();
    const res = pending.res;
    const fb = res.feedback || {};
    if (fb.round_changed && !fb.entering_final) {
      state.scoringInProgress = true;
      setScoringActionsLocked(true);
      const isFinalRegular = Boolean(
        res.state?.num_rounds > 1 && fb.next_round === res.state.num_rounds
      );
      showRoundBanner(
        fb.next_round,
        () => {
          if (state.scoreTransitionEpoch !== myEpoch) return;
          state.scoringInProgress = false;
          setScoringActionsLocked(false);
          applyGameState(res.state, { speakQuestion: true });
        },
        isFinalRegular
      );
    } else {
      applyGameState(res.state, { speakQuestion: true });
    }
  }

  async function handleRevealAnswer(opts = {}) {
    if (!state.game || state.game.phase !== "playing" || state.game.revealed) return;
    if (
      state.game.question?.question_type === "rapid_fire_blitz" &&
      _inFlightActions.has("blitzStep")
    ) {
      return;
    }
    return runSingleFlight(
      "revealAnswer",
      () => _handleRevealAnswerImpl(opts),
      ["btn-reveal-answer"]
    );
  }

  async function _handleRevealAnswerImpl(opts = {}) {
    if (!state.game || state.game.phase !== "playing" || state.game.revealed) return;
    const isDomEvent = Boolean(opts && typeof opts.preventDefault === "function");
    const timedOut = !isDomEvent && Boolean(opts && opts.timedOut === true);
    const autoMcIdx = !isDomEvent && typeof opts?.autoMcIdx === "number" ? opts.autoMcIdx : null;
    const originEl = isDomEvent
      ? opts.currentTarget || $("btn-reveal-answer")
      : opts?.originEl || $("btn-reveal-answer");
    const originPoint = getElementCenter(originEl);
    const prevScores = (state.game.teams || []).map((t) => t.score);
    const originByTeamIdx = {};
    const revealEpoch = state.scoreTransitionEpoch || 0;
    state.timedOutReveal = timedOut;
    state.autoScored = null;
    if (autoMcIdx === null) {
      state.pickedMcIndex = null;
    }
    stopTimer();
    audio.stopMusic();
    audio.stopTts();
    if (autoMcIdx === null) {
      audio.playSfx(timedOut ? "wrong" : "button_click");
    }

    let guesses = null;
    if (state.game.question?.question_type === "closest_guess") {
      const parsed = {};
      document.querySelectorAll(".closest-team-input").forEach((inp) => {
        const tIdx = Number(inp.dataset.teamIdx);
        originByTeamIdx[tIdx] = getElementCenter(inp);
        const val = inp.value.trim();
        if (val !== "" && !Number.isNaN(Number(val))) {
          parsed[tIdx] = Number(val);
        }
      });
      if (Object.keys(parsed).length > 0) guesses = parsed;
    }

    try {
      const updated = await apiJson("/api/game/reveal", {
        method: "POST",
        body: JSON.stringify({ guesses }),
      });
      const q = updated.question;
      let autoScorePayload = null;

      if (
        q &&
        autoMcIdx !== null &&
        (q.question_type === "multiple_choice" || q.question_type === "two_truths_lie")
      ) {
        const pickedChoice = q.choices?.[autoMcIdx] || "";
        const isRight = pickedChoice.trim().toLowerCase() === (q.answer || "").trim().toLowerCase();
        autoScorePayload = { correct: isRight, winner_indices: null };
      } else if (
        q &&
        (q.question_type === "two_truths_lie" || q.question_type === "multiple_choice") &&
        autoMcIdx === null &&
        !timedOut
      ) {
        autoScorePayload = { correct: false, winner_indices: null };
      } else if (q && q.question_type === "closest_guess" && updated.closest_evaluation?.entries?.length) {
        const winners = updated.closest_evaluation.winner_indices || [];
        autoScorePayload = { correct: winners.length > 0, winner_indices: winners };
      }

      let revealSfxPromise = Promise.resolve();
      if (autoScorePayload) {
        const autoWinNames = Array.isArray(autoScorePayload.winner_indices)
          ? autoScorePayload.winner_indices
              .map((idx) => updated.teams?.[idx]?.name)
              .filter(Boolean)
          : [];
        const scoringTeamName =
          autoWinNames.length === 1
            ? autoWinNames[0]
            : autoWinNames.length > 1
            ? ""
            : updated.teams?.[updated.current_team_idx]?.name || "";
        const scoreRes = await apiJson("/api/game/score", {
          method: "POST",
          body: JSON.stringify(autoScorePayload),
        });
        const fb = scoreRes.feedback || {};
        updated.teams = scoreRes.state.teams;
        updated.can_undo_score = Boolean(scoreRes.state?.can_undo_score);
        updated.undo_summary = scoreRes.state?.undo_summary || null;
        state.autoScored = {
          isCorrect: Boolean(fb.is_correct),
          pointsDelta: fb.points_delta || 0,
          pointsByTeam: fb.points_by_team || {},
          turnOwnerIdx: updated.current_team_idx,
          exactMatch: Boolean(fb.exact_match),
          winnerLabel: autoWinNames.length ? formatSpokenList(autoWinNames) : "",
          mascotName: scoringTeamName,
          res: scoreRes,
        };
        if (!fb.is_correct) {
          showVisualFeedback(false, 0, false, scoringTeamName);
        }
        // Play positive ding / negative buzzer between click and speech for non-Head-to-Head questions
        if (q?.question_type !== "closest_guess") {
          const sfxName = fb.is_correct
            ? fb.streak_milestone
              ? "achievement"
              : "correct"
            : "wrong";
          revealSfxPromise = audio.playSfxAndWait(sfxName, {
            gain: sfxName === "achievement" ? 1.85 : 1.05,
            gapMs: 110,
          });
        }
      }

      const closestAutoWinIndices =
        q?.question_type === "closest_guess" &&
        state.autoScored?.isCorrect &&
        updated.closest_evaluation?.winner_indices?.length
          ? updated.closest_evaluation.winner_indices
          : null;

      if (closestAutoWinIndices) {
        const isExactWin = Boolean(state.autoScored.exactMatch);
        const cgWinNames = closestAutoWinIndices
          .map((idx) => updated.teams?.[idx]?.name)
          .filter(Boolean);
        const cgTeamName = cgWinNames.length
          ? formatSpokenList(cgWinNames)
          : updated.teams?.[updated.current_team_idx]?.name || "";
        const cgStreakCount = Math.max(
          3,
          ...closestAutoWinIndices.map(
            (idx) => state.autoScored.res?.state?.teams?.[idx]?.streak || 0
          )
        );
        const cgReaction = buildScoreReactionSpeech({
          isCorrect: true,
          teamName: cgTeamName,
          pointsDelta: state.autoScored.pointsDelta,
          question: q,
          streakMilestone: Boolean(state.autoScored.res?.feedback?.streak_milestone),
          streakCount: cgStreakCount,
          exactMatch: isExactWin,
        });
        const cgCardSpeech = `${q.answer}! ${cgReaction}`;

        // 1. Keep scoreboard & comparison table hidden while winner card plays out
        await runClosestWinnerSpotlight({
          teamIndices: closestAutoWinIndices,
          teams: updated.teams,
          pointsDelta: state.autoScored.pointsDelta,
          pointsByTeam: state.autoScored.pointsByTeam,
          turnOwnerIdx: state.autoScored.turnOwnerIdx,
          basePoints: q.current_points || 10,
          answerText: q.answer || "",
          closestEvaluation: updated.closest_evaluation,
          isExact: isExactWin,
          reactionSpeech: cgCardSpeech,
          isActive: () =>
            Boolean(
              state.scoreTransitionEpoch === revealEpoch &&
                state.autoScored &&
                !state.autoAdvancePaused &&
                state.game?.question?.id === q.id
            ),
        });
        if (state.scoreTransitionEpoch !== revealEpoch || !state.autoScored) return;

        // 2. Now reveal the comparison screen and fly the awarded points up to the scoreboard
        applyGameState(updated);
        const autoFb = state.autoScored.res?.feedback || {};
        animateScoreToScoreboard({
          isCorrect: state.autoScored.isCorrect,
          pointsDelta: state.autoScored.pointsDelta,
          pointsByTeam: state.autoScored.pointsByTeam,
          targetTeamIndices: closestAutoWinIndices,
          prevScores,
          originPoint,
          originByTeamIdx,
          onImpact: autoFb.streak_milestone
            ? () =>
                showVisualFeedback(
                  true,
                  state.autoScored?.pointsDelta || 0,
                  true,
                  state.autoScored?.mascotName || ""
                )
            : null,
        });
        return;
      }

      applyGameState(updated);
      if (state.autoScored) {
        const autoTargets =
          q?.question_type === "closest_guess" &&
          updated.closest_evaluation?.winner_indices?.length
            ? updated.closest_evaluation.winner_indices
            : [updated.current_team_idx];
        const autoFb = state.autoScored.res?.feedback || {};
        animateScoreToScoreboard({
          isCorrect: state.autoScored.isCorrect,
          pointsDelta: state.autoScored.pointsDelta,
          pointsByTeam: state.autoScored.pointsByTeam,
          targetTeamIndices: autoTargets,
          prevScores,
          originPoint,
          originByTeamIdx:
            q?.question_type === "closest_guess" ? originByTeamIdx : null,
          onImpact: autoFb.streak_milestone
            ? () =>
                showVisualFeedback(
                  true,
                  state.autoScored?.pointsDelta || 0,
                  true,
                  state.autoScored?.mascotName || ""
                )
            : null,
        });
      }
      if (q) {
        const readFacts = state.config?.settings?.read_fun_facts ?? true;
        let spokenAnswer = q.answer;
        if (q.question_type === "two_truths_lie") {
          spokenAnswer = `The lie was: ${q.answer}`;
        } else if (q.question_type === "rapid_fire_blitz" && q.blitz) {
          spokenAnswer =
            q.blitz.hits > 0
              ? `Time's up! Nice hustle—you got ${q.blitz.hits} out of ${q.blitz.total_prompts} for ${q.blitz.total_points} points!`
              : `Time's up! Tough blitz round—0 out of ${q.blitz.total_prompts} this time.`;
        }
        const speech = readFacts && q.fun_fact ? `${spokenAnswer}. ${q.fun_fact}` : spokenAnswer;
        if (state.autoScored) {
          const winIndices =
            q.question_type === "closest_guess" &&
            updated.closest_evaluation?.winner_indices?.length
              ? updated.closest_evaluation.winner_indices
              : [updated.current_team_idx];
          let teamName = updated.teams?.[updated.current_team_idx]?.name || "";
          if (
            q.question_type === "closest_guess" &&
            updated.closest_evaluation?.winner_indices?.length
          ) {
            const winNames = winIndices
              .map((idx) => updated.teams?.[idx]?.name)
              .filter(Boolean);
            if (winNames.length) teamName = formatSpokenList(winNames);
          }
          const streakCount = Math.max(
            3,
            ...winIndices.map((idx) => state.autoScored.res?.state?.teams?.[idx]?.streak || 0)
          );
          const reaction = buildScoreReactionSpeech({
            isCorrect: state.autoScored.isCorrect,
            teamName,
            pointsDelta: state.autoScored.pointsDelta,
            question: q,
            streakMilestone: Boolean(state.autoScored.res?.feedback?.streak_milestone),
            streakCount,
          });
          // Pre-fetch reaction while SFX finishes so voice starts cleanly after the ding/buzzer
          audio.prefetchTts(speech);
          audio.prefetchTts(reaction);
          await revealSfxPromise;
          if (!state.autoScored) return;

          if (audio.voiceEngine !== "off") {
            audio.speak(speech, {
              onDone: () => {
                if (!state.autoScored || state.autoAdvancePaused) return;
                audio.speak(reaction);
              },
            });
          }
        } else {
          // Always speak the exact pre-warmed answer+fact string for zero-delay playback
          audio.speak(speech);
        }
      } else if (state.autoScored) {
        advanceAfterAutoScore();
      }
    } catch (err) {
      showToast(err.message);
    }
  }

  async function handleScore(
    correct,
    winnerIndices = null,
    originEl = null,
    blitzHits = null,
    opts = {}
  ) {
    if (
      !state.game ||
      state.game.phase !== "playing" ||
      !state.game.revealed ||
      state.scoringInProgress
    ) {
      return;
    }
    const challengeWon = Boolean(opts?.challengeWon);
    const hasExplicitExact = typeof opts?.exactMatch === "boolean";
    const blitzChallengeHits =
      typeof opts?.blitzChallengeHits === "number" ? opts.blitzChallengeHits : 0;
    state.scoringInProgress = true;
    setScoringActionsLocked(true);
    state.timedOutReveal = false;
    state.challengeOverturnClosest = false;
    state.closestExactManual = false;
    state.closestWinnerPicksQid = null;
    state.googleChallenge = { questionId: null, armed: false, itemIdx: null };
    $("google-item-picker")?.classList.add("hidden");
    $("google-recheck-bar")?.classList.add("hidden");
    state.scoreTransitionEpoch = (state.scoreTransitionEpoch || 0) + 1;
    const myEpoch = state.scoreTransitionEpoch;
    audio.stopTts();

    const fallbackBtn =
      originEl ||
      (state.game.question?.question_type === "rapid_fire_blitz"
        ? $("btn-blitz-confirm")
        : state.game.question?.question_type === "closest_guess"
        ? $(correct ? "btn-closest-confirm" : "btn-closest-none")
        : !$("timeout-scoring-actions")?.classList.contains("hidden")
        ? $(correct ? "btn-give-it-to-them" : "btn-confirm-timeout-zero")
        : $(correct ? "btn-mark-correct" : "btn-mark-wrong"));
    const originPoint = getElementCenter(fallbackBtn);
    const prevScores = (state.game.teams || []).map((t) => t.score);

    const scoredQuestion = state.game.question;
    const isHeadToHead = scoredQuestion?.question_type === "closest_guess";
    const scoringTeamIdx = state.game.current_team_idx;

    // Play positive ding or negative buzzer immediately on click (deferred to spotlight for Head-to-Head wins)
    // and strictly before the host speaks the scoring reaction.
    const hasChallengeWin = challengeWon || blitzChallengeHits > 0;
    const immediateStreak =
      correct && ((state.game.teams?.[scoringTeamIdx]?.streak || 0) + 1 >= 3);
    const sfxName = correct
      ? hasChallengeWin || immediateStreak
        ? "achievement"
        : "correct"
      : "wrong";
    const sfxPromise =
      isHeadToHead && correct
        ? Promise.resolve()
        : audio.playSfxAndWait(sfxName, {
            gain: sfxName === "achievement" ? 1.85 : 1.05,
            gapMs: 110,
          });

    const winNames =
      Array.isArray(winnerIndices) && winnerIndices.length
        ? winnerIndices.map((idx) => state.game.teams?.[idx]?.name).filter(Boolean)
        : [];
    const scoringTeamName = winNames.length
      ? formatSpokenList(winNames)
      : state.game.teams?.[scoringTeamIdx]?.name || "";
    const mascotTeamName =
      winNames.length === 1
        ? winNames[0]
        : winNames.length > 1
        ? ""
        : state.game.teams?.[scoringTeamIdx]?.name || "";

    try {
      const scoreBody = {
        correct,
        winner_indices: winnerIndices,
        challenge_won: challengeWon,
        blitz_challenge_hits: blitzChallengeHits,
      };
      if (hasExplicitExact) {
        scoreBody.exact_match = opts.exactMatch;
      }
      if (typeof blitzHits === "number") {
        scoreBody.blitz_hits = blitzHits;
      }
      const res = await apiJson("/api/game/score", {
        method: "POST",
        body: JSON.stringify(scoreBody),
      });
      const fb = res.feedback || {};
      let scoredAt = Date.now();

      const targetTeamIndices =
        Array.isArray(fb.winner_indices) && fb.winner_indices.length
          ? fb.winner_indices
          : Array.isArray(winnerIndices) && winnerIndices.length
          ? winnerIndices
          : isHeadToHead
          ? (state.game.teams || []).map((_, i) => i)
          : [scoringTeamIdx];

      const streakIndices =
        Array.isArray(winnerIndices) && winnerIndices.length
          ? winnerIndices
          : [scoringTeamIdx];
      const streakCount = Math.max(
        3,
        ...streakIndices.map((idx) => res.state?.teams?.[idx]?.streak || 0)
      );
      const isClosestWin =
        isHeadToHead && Boolean(fb.is_correct) && targetTeamIndices.length > 0;
      const isExactClosest = isClosestWin && Boolean(fb.exact_match);
      const reaction = buildScoreReactionSpeech({
        isCorrect: Boolean(fb.is_correct),
        teamName: scoringTeamName,
        pointsDelta: fb.points_delta || 0,
        question: scoredQuestion,
        streakMilestone: Boolean(fb.streak_milestone),
        streakCount,
        challengeWon: Boolean(fb.challenge_won || hasChallengeWin),
        exactMatch: isExactClosest,
      });

      const applyScoredUiAndFly = () => {
        if (res.state?.teams) {
          state.game.teams = res.state.teams;
        }
        state.game.can_undo_score = Boolean(res.state?.can_undo_score);
        state.game.undo_summary = res.state?.undo_summary || null;
        updateUndoScoreButton(true);

        if (isHeadToHead && Array.isArray(fb.winner_indices)) {
          state.game.closest_evaluation = {
            ...(state.game.closest_evaluation || {}),
            winner_indices: fb.winner_indices,
          };
        }

        animateScoreToScoreboard({
          isCorrect: Boolean(fb.is_correct),
          pointsDelta: fb.points_delta || 0,
          pointsByTeam: fb.points_by_team || null,
          targetTeamIndices,
          prevScores,
          originPoint,
          onImpact: fb.streak_milestone
            ? () => showVisualFeedback(true, fb.points_delta, true, mascotTeamName)
            : null,
        });

        if (hasChallengeWin && fb.is_correct) {
          showToast(`⚖️ I stand corrected! +${fb.points_delta} pts awarded!`, 3400);
        }

        // Visual X overlay on wrong answers (SFX already triggered immediately on click above)
        if (!fb.is_correct) {
          showVisualFeedback(false, 0, false, mascotTeamName);
        }
      };

      const minDisplayMs = isClosestWin
        ? 1450
        : fb.is_correct && fb.points_delta > 0
        ? 1800
        : 750;
      let advanced = false;
      const proceed = () => {
        if (advanced || state.scoreTransitionEpoch !== myEpoch) return;
        const elapsed = Date.now() - scoredAt;
        if (elapsed < minDisplayMs) {
          setTimeout(proceed, minDisplayMs - elapsed);
          return;
        }
        advanced = true;
        if (fb.round_changed && !fb.entering_final) {
          const isFinalRegular = Boolean(
            res.state?.num_rounds > 1 && fb.next_round === res.state.num_rounds
          );
          showRoundBanner(
            fb.next_round,
            () => {
              if (state.scoreTransitionEpoch !== myEpoch) return;
              state.scoringInProgress = false;
              setScoringActionsLocked(false);
              applyGameState(res.state, { speakQuestion: true });
            },
            isFinalRegular
          );
        } else {
          state.scoringInProgress = false;
          setScoringActionsLocked(false);
          applyGameState(res.state, { speakQuestion: true });
        }
      };

      if (isClosestWin) {
        await sfxPromise;
        if (state.scoreTransitionEpoch !== myEpoch) return;
        await runClosestWinnerSpotlight({
          teamIndices: targetTeamIndices,
          teams: res.state?.teams || state.game.teams,
          pointsDelta: fb.points_delta || 0,
          pointsByTeam: fb.points_by_team || {},
          turnOwnerIdx: scoringTeamIdx,
          basePoints: scoredQuestion?.current_points || 10,
          answerText: scoredQuestion?.answer || "",
          closestEvaluation: state.game.closest_evaluation,
          isExact: isExactClosest,
          isChallenge: Boolean(fb.challenge_won || hasChallengeWin),
          reactionSpeech: reaction,
          isActive: () => state.scoreTransitionEpoch === myEpoch,
        });
        if (state.scoreTransitionEpoch !== myEpoch) return;
        scoredAt = Date.now();
        applyScoredUiAndFly();
        proceed();
      } else if (audio.voiceEngine === "off") {
        applyScoredUiAndFly();
        await sfxPromise;
        if (state.scoreTransitionEpoch !== myEpoch) return;
        setTimeout(proceed, minDisplayMs);
      } else {
        applyScoredUiAndFly();
        // Pre-fetch TTS while the ding/buzzer plays so speech begins crisply right after it ends
        audio.prefetchTts(reaction);
        await sfxPromise;
        if (state.scoreTransitionEpoch !== myEpoch) return;
        audio.speak(reaction, {
          onDone: () => setTimeout(proceed, 250),
        });
      }
    } catch (err) {
      state.scoringInProgress = false;
      setScoringActionsLocked(false);
      showToast(err.message);
    }
  }

  async function handleUndoScore() {
    if (!state.game || !state.game.can_undo_score) return;
    return runSingleFlight(
      "undoScore",
      async () => {
        if (!state.game || !state.game.can_undo_score) return;
        state.scoreTransitionEpoch = (state.scoreTransitionEpoch || 0) + 1;
        state.scoringInProgress = false;
        setScoringActionsLocked(false);
        state.autoScored = null;
        state.timedOutReveal = false;
        state.autoAdvancePaused = false;
        state.challengeOverturnClosest = false;
        state.closestExactManual = false;
        state.pickedMcIndex = null;
        state.blitzRecapQid = null;
        state.blitzRecapFlags = [];
        state.blitzChallengeIndices = new Set();
        state.googleChallenge = { questionId: null, armed: false, itemIdx: null };
        $("google-item-picker")?.classList.add("hidden");
        $("google-recheck-bar")?.classList.add("hidden");
        clearAutoAdvanceTimer();
        clearClosestWinnerSpotlight();
        cancelRoundBanner();
        clearBadgeStagger();
        cancelMcSequence();
        stopTimer();
        audio.stopMusic();
        audio.stopTts();
        audio.playSfx("button_click");
        $("overlay-feedback")?.classList.add("hidden");
        try {
          const updated = await apiJson("/api/game/undo-score", { method: "POST" });
          state.lastQuestionIdSpoken = updated.question?.id || null;
          if (updated.question?.question_type === "closest_guess") {
            state.closestExactManual = Boolean(updated.closest_evaluation?.exact_match);
            state.closestWinnerPicks = new Set(updated.closest_evaluation?.winner_indices || []);
            state.closestWinnerPicksQid = updated.question.id;
          } else {
            state.closestWinnerPicksQid = null;
          }
          applyGameState(updated, { speakQuestion: false });
          showToast("↩ Reverted last ruling — choose the new score below.", 3200);
        } catch (err) {
          showToast(err.message);
        }
      },
      ["btn-undo-score"]
    );
  }

  async function handleSkipQuestion() {
    if (!state.game || state.game.phase !== "playing" || state.game.revealed) return;
    return runSingleFlight(
      "skipQuestion",
      async () => {
        if (!state.game || state.game.phase !== "playing" || state.game.revealed) return;
        clearBadgeStagger();
        cancelMcSequence();
        stopTimer();
        audio.stopMusic();
        audio.stopTts();
        audio.playSfx("button_click");
        try {
          const updated = await apiJson("/api/game/skip", { method: "POST" });
          state.lastQuestionIdSpoken = null;
          if (audio.voiceEngine === "off") {
            applyGameState(updated, { speakQuestion: true });
          } else {
            await audio.speak(hostLine("skipQuips"));
            applyGameState(updated, { speakQuestion: true });
          }
        } catch (err) {
          showToast(err.message);
        }
      },
      ["btn-skip-question"]
    );
  }

  function showVisualFeedback(isCorrect, pointsDelta, streakMilestone, teamName = "") {
    const overlay = $("overlay-feedback");
    const mascot = $("feedback-mascot");
    const img = $("feedback-img");
    const txt = $("feedback-text");
    if (mascot) {
      if (isCorrect && teamName) {
        mascot.src = getTeamIconUrl(teamName, false);
        mascot.classList.remove("hidden");
      } else {
        mascot.classList.add("hidden");
      }
    }
    img.src = isCorrect ? "/assets/images/ui/checkmark.png" : "/assets/images/ui/x_mark.png";
    if (isCorrect) {
      txt.textContent = streakMilestone
        ? `🔥 STREAK! +${pointsDelta} PTS`
        : `+${pointsDelta} PTS!`;
    } else {
      txt.textContent = "NO POINTS";
    }
    overlay.classList.remove("hidden");
    clearTimeout(overlay._timer);
    overlay._timer = setTimeout(() => overlay.classList.add("hidden"), 950);
  }

  function escapeSvgAttr(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function buildShowOpenerPodiumsSvg(podiumsSvg, rawTeams) {
    if (!podiumsSvg) return [];
    const teams = Array.isArray(rawTeams)
      ? rawTeams.filter((t) => t && (t.name || typeof t === "string"))
      : [];
    const count = teams.length;
    if (count === 0) {
      podiumsSvg.innerHTML = "";
      return [];
    }

    // 3D arc placement, inward yaw angle (deg), and scale for 1–6 teams on the 1600x900 oval deck
    const layoutByCount = {
      1: { rx: 0, zBack: 10, zArc: 0, maxYawDeg: 0, scale: 1.0 },
      2: { rx: 345, zBack: 78, zArc: 0, maxYawDeg: 44, scale: 1.02 },
      3: { rx: 355, zBack: -32, zArc: 118, maxYawDeg: 42, scale: 0.96 },
      4: { rx: 418, zBack: -28, zArc: 122, maxYawDeg: 44, scale: 0.89 },
      5: { rx: 458, zBack: -36, zArc: 136, maxYawDeg: 45, scale: 0.82 },
      6: { rx: 486, zBack: -32, zArc: 138, maxYawDeg: 46, scale: 0.74 },
    };
    const cfg = layoutByCount[Math.min(count, 6)] || layoutByCount[6];

    // Architectural 2-point perspective camera (verticals stay crisp, depth + yaw converge naturally)
    const camZ = 1520;
    const camY = 224;
    const horizonY = 562;

    const defs = [
      `<filter id="opener-pod-beam-blur" x="-30%" y="-15%" width="160%" height="130%"><feGaussianBlur stdDeviation="14" /></filter>`,
      `<filter id="opener-pod-reflect-blur" x="-25%" y="-35%" width="150%" height="170%"><feGaussianBlur stdDeviation="7" /></filter>`,
      `<linearGradient id="opener-pod-gold-front" x1="0%" y1="0%" x2="100%" y2="0%">`,
      `<stop offset="0%" stop-color="#7d5826" />`,
      `<stop offset="22%" stop-color="#ddb973" />`,
      `<stop offset="50%" stop-color="#fff0c4" />`,
      `<stop offset="78%" stop-color="#ddb973" />`,
      `<stop offset="100%" stop-color="#6e4c1f" />`,
      `</linearGradient>`,
      `<linearGradient id="opener-pod-gold-side" x1="0%" y1="0%" x2="100%" y2="0%">`,
      `<stop offset="0%" stop-color="#8f6a34" />`,
      `<stop offset="100%" stop-color="#402b13" />`,
      `</linearGradient>`,
      `<linearGradient id="opener-pod-wood-front" x1="0%" y1="0%" x2="100%" y2="0%">`,
      `<stop offset="0%" stop-color="#331d12" />`,
      `<stop offset="18%" stop-color="#653b24" />`,
      `<stop offset="50%" stop-color="#4b2b1a" />`,
      `<stop offset="82%" stop-color="#653b24" />`,
      `<stop offset="100%" stop-color="#28160d" />`,
      `</linearGradient>`,
      `<linearGradient id="opener-pod-wood-side" x1="0%" y1="0%" x2="100%" y2="0%">`,
      `<stop offset="0%" stop-color="#2d190f" />`,
      `<stop offset="100%" stop-color="#130a06" />`,
      `</linearGradient>`,
      `<linearGradient id="opener-pod-desk-top" x1="0%" y1="0%" x2="0%" y2="100%">`,
      `<stop offset="0%" stop-color="#442919" />`,
      `<stop offset="100%" stop-color="#7e5534" />`,
      `</linearGradient>`,
      `<linearGradient id="opener-pod-screen-bg" x1="0%" y1="0%" x2="0%" y2="100%">`,
      `<stop offset="0%" stop-color="#101f4a" />`,
      `<stop offset="100%" stop-color="#050a1e" />`,
      `</linearGradient>`,
      `<linearGradient id="opener-pod-screen-glare" x1="0%" y1="0%" x2="100%" y2="100%">`,
      `<stop offset="0%" stop-color="#ffffff" stop-opacity="0.26" />`,
      `<stop offset="44%" stop-color="#ffffff" stop-opacity="0.04" />`,
      `<stop offset="100%" stop-color="#ffffff" stop-opacity="0" />`,
      `</linearGradient>`,
      `<linearGradient id="opener-pod-plate-bg" x1="0%" y1="0%" x2="0%" y2="100%">`,
      `<stop offset="0%" stop-color="#101d44" stop-opacity="0.95" />`,
      `<stop offset="100%" stop-color="#050a1d" stop-opacity="0.97" />`,
      `</linearGradient>`,
    ];

    const n = (v) => Number(v.toFixed(1));
    const pts = (arr) => arr.map((p) => `${n(p.x)},${n(p.y)}`).join(" ");

    const renderedItems = teams.map((team, idx) => {
      const teamName = typeof team === "string" ? team : team.name || `Team ${idx + 1}`;
      const accent = getTeamAccent(idx);
      const iconUrl = escapeSvgAttr(getTeamIconUrl(teamName, false));

      const u = count === 1 ? 0 : -1 + (2 * idx) / (count - 1);
      const px = u * cfg.rx;
      const pz = cfg.zBack + cfg.zArc * u * u;
      // Positive yaw turns left podiums inward toward center-right; negative turns right podiums inward toward center-left
      const yawRad = (-u * cfg.maxYawDeg * Math.PI) / 180;
      const cosY = Math.cos(yawRad);
      const sinY = Math.sin(yawRad);
      const s = cfg.scale;

      // Project local podium (lx, ly, lz) into 1600x900 SVG screen coordinates
      const proj = (lx, ly, lz) => {
        const wx = px + lx * cosY + lz * sinY;
        const wz = pz - lx * sinY + lz * cosY;
        const sc = camZ / (camZ - wz);
        return {
          x: 800 + wx * sc,
          y: horizonY + (camY - ly) * sc,
        };
      };

      // Backface culling for outer side cheeks (left normal = (-cosY, 0, sinY), right normal = (cosY, 0, -sinY))
      const leftDot = px * cosY + (camZ - pz) * sinY;
      const showLeft = leftDot > 18;
      const showRight = leftDot < -18;

      const drawBox = (w, d, y0, y1, opts) => {
        const hw = w / 2;
        const hd = d / 2;
        const FL0 = proj(-hw, y0, hd);
        const FR0 = proj(hw, y0, hd);
        const FR1 = proj(hw, y1, hd);
        const FL1 = proj(-hw, y1, hd);
        const BL0 = proj(-hw, y0, -hd);
        const BR0 = proj(hw, y0, -hd);
        const BR1 = proj(hw, y1, -hd);
        const BL1 = proj(-hw, y1, -hd);
        const sw = n((opts.strokeWidth || 1.2) * s);
        const stroke = opts.stroke || "#9f7a41";
        const parts = [];

        if (showLeft) {
          parts.push(
            `<polygon points="${pts([BL0, FL0, FL1, BL1])}" fill="${opts.sideFill}" stroke="${opts.sideStroke || "#5c4220"}" stroke-width="${sw}" stroke-linejoin="round" />`
          );
        }
        if (showRight) {
          parts.push(
            `<polygon points="${pts([FR0, BR0, BR1, FR1])}" fill="${opts.sideFill}" stroke="${opts.sideStroke || "#5c4220"}" stroke-width="${sw}" stroke-linejoin="round" />`
          );
        }
        parts.push(
          `<polygon points="${pts([FL0, FR0, FR1, FL1])}" fill="${opts.frontFill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" />`
        );
        if (opts.showTop) {
          parts.push(
            `<polygon points="${pts([FL1, FR1, BR1, BL1])}" fill="${opts.topFill || "url(#opener-pod-desk-top)"}" stroke="#d5b370" stroke-width="${sw}" stroke-linejoin="round" />`
          );
        }
        return parts.join("");
      };

      // Podium 3D dimensions (scaled uniformly by s)
      const bodyW = 132 * s;
      const bodyD = 96 * s;
      const baseBotY = 0;
      const baseMidY = 14 * s;
      const bodyBotY = 24 * s;
      const bodyTopY = 166 * s;
      const crownMidY = 175 * s;
      const crownNeckY = 183 * s;
      const crownTopY = 194 * s;

      // Grounding contact shadow + subtle glossy deck reflection
      const baseCenter = proj(0, 0, 0);
      const baseFootprint = [
        proj(-84 * s, 0, 62 * s),
        proj(84 * s, 0, 62 * s),
        proj(84 * s, 0, -62 * s),
        proj(-84 * s, 0, -62 * s),
      ];
      const topCenter = proj(0, crownTopY, 0);
      const beamHalfBot = 78 * s;
      const beamHalfTop = 128 * s;
      const beamBotL = proj(-beamHalfBot, 0, -25 * s);
      const beamBotR = proj(beamHalfBot, 0, -25 * s);

      // Decorative recessed outer side panel (gives authentic carved cabinet depth)
      let sideTrimSvg = "";
      if (showLeft || showRight) {
        const sx = showLeft ? -bodyW / 2 - 0.2 : bodyW / 2 + 0.2;
        const insetD = bodyD * 0.34;
        const p1 = proj(sx, bodyBotY + 14 * s, -insetD);
        const p2 = proj(sx, bodyBotY + 14 * s, insetD);
        const p3 = proj(sx, bodyTopY - 14 * s, insetD);
        const p4 = proj(sx, bodyTopY - 14 * s, -insetD);
        sideTrimSvg = `<polygon points="${pts([p1, p2, p3, p4])}" fill="rgba(12, 7, 4, 0.5)" stroke="rgba(205, 166, 98, 0.48)" stroke-width="${n(1.1 * s)}" />`;
      }

      // Front pilaster trim lines flanking the recessed mascot monitor
      const frontZ = bodyD / 2 + 0.2;
      const pilX = bodyW * 0.445;
      const pilL0 = proj(-pilX, bodyBotY + 6 * s, frontZ);
      const pilL1 = proj(-pilX, bodyTopY - 6 * s, frontZ);
      const pilR0 = proj(pilX, bodyBotY + 6 * s, frontZ);
      const pilR1 = proj(pilX, bodyTopY - 6 * s, frontZ);

      // 3D-projected recessed square mascot screen on the angled front face
      const scMidY = (bodyBotY + bodyTopY) / 2;
      const frameHalf = bodyW * 0.395;
      const screenHalf = bodyW * 0.348;

      const fTL = proj(-frameHalf, scMidY + frameHalf, frontZ);
      const fTR = proj(frameHalf, scMidY + frameHalf, frontZ);
      const fBR = proj(frameHalf, scMidY - frameHalf, frontZ);
      const fBL = proj(-frameHalf, scMidY - frameHalf, frontZ);

      const sTL = proj(-screenHalf, scMidY + screenHalf, frontZ);
      const sTR = proj(screenHalf, scMidY + screenHalf, frontZ);
      const sBR = proj(screenHalf, scMidY - screenHalf, frontZ);
      const sBL = proj(-screenHalf, scMidY - screenHalf, frontZ);

      // Best-fit affine transform mapping [0..100]x[0..100] square onto the 3D-yawed quad (clipped to exact perspective quad)
      const qCx = (sTL.x + sTR.x + sBR.x + sBL.x) / 4;
      const qCy = (sTL.y + sTR.y + sBR.y + sBL.y) / 4;
      const ux = ((sTR.x + sBR.x) / 2 - (sTL.x + sBL.x) / 2) / 100;
      const uy = ((sTR.y + sBR.y) / 2 - (sTL.y + sBL.y) / 2) / 100;
      const vx = ((sBL.x + sBR.x) / 2 - (sTL.x + sTR.x) / 2) / 100;
      const vy = ((sBL.y + sBR.y) / 2 - (sTL.y + sTR.y) / 2) / 100;
      const tx = qCx - 50 * ux - 50 * vx;
      const ty = qCy - 50 * uy - 50 * vy;
      const mascotMatrix = `matrix(${ux.toFixed(4)} ${uy.toFixed(4)} ${vx.toFixed(4)} ${vy.toFixed(4)} ${tx.toFixed(2)} ${ty.toFixed(2)})`;

      const clipId = `opener-pod-clip-${idx}`;
      const beamId = `opener-pod-beam-${idx}`;
      const reflectId = `opener-pod-reflect-${idx}`;
      defs.push(
        `<clipPath id="${clipId}"><polygon points="${pts([sTL, sTR, sBR, sBL])}" /></clipPath>`,
        `<linearGradient id="${beamId}" x1="0%" y1="100%" x2="0%" y2="0%">`,
        `<stop offset="0%" stop-color="${accent}" stop-opacity="0.34" />`,
        `<stop offset="48%" stop-color="#38bdf8" stop-opacity="0.14" />`,
        `<stop offset="100%" stop-color="#38bdf8" stop-opacity="0" />`,
        `</linearGradient>`,
        `<linearGradient id="${reflectId}" x1="0%" y1="0%" x2="0%" y2="100%">`,
        `<stop offset="0%" stop-color="${accent}" stop-opacity="0.32" />`,
        `<stop offset="35%" stop-color="#e5c57f" stop-opacity="0.2" />`,
        `<stop offset="100%" stop-color="#070e24" stop-opacity="0" />`,
        `</linearGradient>`
      );

      // Glowing under-desk LED trim strip along the angled front face
      const ledL = proj(-bodyW * 0.48, bodyTopY - 2.5 * s, frontZ + 0.6);
      const ledR = proj(bodyW * 0.48, bodyTopY - 2.5 * s, frontZ + 0.6);

      // Glossy oval deck reflection polygon directly beneath front plinth
      const refFL = proj(-72 * s, 0, 62 * s);
      const refFR = proj(72 * s, 0, 62 * s);
      const refBL = { x: refFL.x - 10 * s, y: refFL.y + 42 * s };
      const refBR = { x: refFR.x + 10 * s, y: refFR.y + 42 * s };

      // Broadcast team nameplate anchored cleanly below the podium plinth
      const displayTeamName = teamName.length > 18 ? `${teamName.slice(0, 17).trimEnd()}…` : teamName;
      const safeTeamName = escapeSvgAttr(displayTeamName.toUpperCase());
      const plateW = Math.min(204, Math.max(134, 196 * s));
      const plateH = Math.round(30 * Math.max(0.84, s));
      const plateX = baseCenter.x - plateW / 2;
      const plateY = baseCenter.y + 13 * s;
      const nameFontSize = Math.max(
        10.5,
        Math.min(15.2 * Math.max(0.84, s), (plateW - 22) / Math.max(7.5, displayTeamName.length * 0.64))
      );

      // 3D gooseneck microphone anchored on the podium top desk
      const micSide = u < -0.05 ? 1 : u > 0.05 ? -1 : 1;
      const micBase = proj(micSide * 18 * s, crownTopY + 1 * s, -4 * s);
      const micCtrl = proj(micSide * 24 * s, crownTopY + 26 * s, -8 * s);
      const micTip = proj(micSide * 2 * s, crownTopY + 38 * s, -12 * s);

      const svg = `
        <g class="opener-podium" data-podium-idx="${idx}">
          <!-- Soft-blurred vertical team spotlight rising behind podium -->
          <polygon
            class="opener-podium-beam"
            points="${n(beamBotL.x)},${n(beamBotL.y)} ${n(beamBotR.x)},${n(beamBotR.y)} ${n(topCenter.x + beamHalfTop)},${n(topCenter.y - 265 * s)} ${n(topCenter.x - beamHalfTop)},${n(topCenter.y - 265 * s)}"
            fill="url(#${beamId})"
            filter="url(#opener-pod-beam-blur)"
          />

          <!-- Expanding floor impact ring triggered on podium lock-in -->
          <ellipse
            class="opener-podium-ring"
            cx="${n(baseCenter.x)}"
            cy="${n(baseCenter.y + 4 * s)}"
            rx="${n(118 * s)}"
            ry="${n(22 * s)}"
            fill="none"
            stroke="${accent}"
            stroke-width="${n(3.2 * s)}"
          />

          <!-- Glossy mirrored stage deck reflection + deep contact shadow -->
          <polygon
            points="${pts([refFL, refFR, refBR, refBL])}"
            fill="url(#${reflectId})"
            filter="url(#opener-pod-reflect-blur)"
          />
          <polygon points="${pts(baseFootprint)}" fill="rgba(2, 5, 16, 0.8)" transform="translate(0 ${n(5 * s)})" />
          <ellipse cx="${n(baseCenter.x)}" cy="${n(baseCenter.y + 6 * s)}" rx="${n(96 * s)}" ry="${n(16 * s)}" fill="rgba(2, 5, 16, 0.72)" />

          <!-- Stepped Base Plinth -->
          ${drawBox(158 * s, 120 * s, baseBotY, baseMidY, {
            frontFill: "url(#opener-pod-wood-front)",
            sideFill: "url(#opener-pod-wood-side)",
            stroke: "#caa25e",
            strokeWidth: 1.5,
            showTop: true,
            topFill: "url(#opener-pod-gold-front)",
          })}
          ${drawBox(144 * s, 108 * s, baseMidY, bodyBotY, {
            frontFill: "url(#opener-pod-gold-front)",
            sideFill: "url(#opener-pod-gold-side)",
            stroke: "#e8ca89",
            strokeWidth: 1.1,
            showTop: true,
            topFill: "#9e783f",
          })}

          <!-- Main Mahogany Podium Cabinet -->
          ${drawBox(bodyW, bodyD, bodyBotY, bodyTopY, {
            frontFill: "url(#opener-pod-wood-front)",
            sideFill: "url(#opener-pod-wood-side)",
            stroke: "#c9a25e",
            strokeWidth: 1.4,
            showTop: false,
          })}
          ${sideTrimSvg}

          <!-- Front Gold Pilaster Accents -->
          <line x1="${n(pilL0.x)}" y1="${n(pilL0.y)}" x2="${n(pilL1.x)}" y2="${n(pilL1.y)}" stroke="rgba(232, 198, 128, 0.52)" stroke-width="${n(1.3 * s)}" />
          <line x1="${n(pilR0.x)}" y1="${n(pilR0.y)}" x2="${n(pilR1.x)}" y2="${n(pilR1.y)}" stroke="rgba(232, 198, 128, 0.52)" stroke-width="${n(1.3 * s)}" />

          <!-- Recessed Backlit 3D-Yawed Mascot Screen -->
          <polygon points="${pts([fTL, fTR, fBR, fBL])}" fill="#140b08" stroke="url(#opener-pod-gold-front)" stroke-width="${n(2.2 * s)}" stroke-linejoin="round" />
          <g clip-path="url(#${clipId})">
            <polygon points="${pts([sTL, sTR, sBR, sBL])}" fill="url(#opener-pod-screen-bg)" />
            <image
              class="opener-podium-mascot"
              href="${iconUrl}"
              x="-2"
              y="-2"
              width="104"
              height="104"
              preserveAspectRatio="xMidYMid slice"
              transform="${mascotMatrix}"
            />
            <polygon points="${pts([sTL, sTR, sBR, sBL])}" fill="url(#opener-pod-screen-glare)" />
          </g>
          <polygon
            points="${pts([sTL, sTR, sBR, sBL])}"
            fill="none"
            stroke="${accent}"
            stroke-opacity="0.82"
            stroke-width="${n(1.7 * s)}"
            stroke-linejoin="round"
          />

          <!-- Glowing Team-Accent Under-Desk LED Lip -->
          <line
            x1="${n(ledL.x)}"
            y1="${n(ledL.y)}"
            x2="${n(ledR.x)}"
            y2="${n(ledR.y)}"
            stroke="${accent}"
            stroke-width="${n(3.2 * s)}"
            stroke-linecap="round"
            opacity="0.92"
          />

          <!-- Overhanging Stepped Gold & Mahogany Crown Desk -->
          ${drawBox(146 * s, 110 * s, bodyTopY, crownMidY, {
            frontFill: "url(#opener-pod-gold-front)",
            sideFill: "url(#opener-pod-gold-side)",
            stroke: "#e8ca89",
            strokeWidth: 1.1,
            showTop: false,
          })}
          ${drawBox(154 * s, 116 * s, crownMidY, crownNeckY, {
            frontFill: "url(#opener-pod-wood-front)",
            sideFill: "url(#opener-pod-wood-side)",
            stroke: "#8f6934",
            strokeWidth: 1.0,
            showTop: false,
          })}
          ${drawBox(164 * s, 126 * s, crownNeckY, crownTopY, {
            frontFill: "url(#opener-pod-gold-front)",
            sideFill: "url(#opener-pod-gold-side)",
            stroke: "#f0d494",
            strokeWidth: 1.3,
            showTop: true,
            topFill: "url(#opener-pod-desk-top)",
          })}

          <!-- Gooseneck Contestant Microphone -->
          <ellipse cx="${n(micBase.x)}" cy="${n(micBase.y)}" rx="${n(5.5 * s)}" ry="${n(2.1 * s)}" fill="#261912" stroke="#c39d5a" stroke-width="0.9" />
          <path
            d="M ${n(micBase.x)} ${n(micBase.y)} Q ${n(micCtrl.x)} ${n(micCtrl.y)} ${n(micTip.x)} ${n(micTip.y)}"
            fill="none"
            stroke="#c19e66"
            stroke-width="${n(2.1 * s)}"
            stroke-linecap="round"
          />
          <ellipse
            cx="${n(micTip.x)}"
            cy="${n(micTip.y)}"
            rx="${n(4.4 * s)}"
            ry="${n(2.7 * s)}"
            transform="rotate(${micSide > 0 ? 22 : -22} ${n(micTip.x)} ${n(micTip.y)})"
            fill="#1f2937"
            stroke="#dfbe7e"
            stroke-width="0.9"
          />

          <!-- Broadcast Team Nameplate -->
          <g class="opener-podium-nameplate">
            <rect
              x="${n(plateX)}"
              y="${n(plateY + 3)}"
              width="${n(plateW)}"
              height="${n(plateH)}"
              rx="7"
              fill="rgba(2, 5, 16, 0.72)"
            />
            <rect
              x="${n(plateX)}"
              y="${n(plateY)}"
              width="${n(plateW)}"
              height="${n(plateH)}"
              rx="7"
              fill="url(#opener-pod-plate-bg)"
              stroke="rgba(232, 202, 137, 0.72)"
              stroke-width="1.2"
            />
            <rect
              x="${n(plateX + 8)}"
              y="${n(plateY + 1)}"
              width="${n(plateW - 16)}"
              height="3"
              rx="1.5"
              fill="${accent}"
            />
            <text
              x="${n(baseCenter.x)}"
              y="${n(plateY + plateH * 0.67)}"
              text-anchor="middle"
              fill="#f8fafc"
              font-family="Montserrat, 'Helvetica Neue', Arial, sans-serif"
              font-size="${n(nameFontSize)}"
              font-weight="900"
              letter-spacing="0.06em"
            >${safeTeamName}</text>
          </g>
        </g>
      `;

      return { idx, pz, svg };
    });

    // Painter's algorithm: paint back-arc podiums first, foreground outer podiums last
    renderedItems.sort((a, b) => a.pz - b.pz);
    podiumsSvg.innerHTML = `<defs>${defs.join("")}</defs>${renderedItems.map((item) => item.svg).join("")}`;

    // Return DOM nodes sorted left-to-right (by original team index) for the sequential reveal
    return Array.from(podiumsSvg.querySelectorAll(".opener-podium")).sort(
      (a, b) => Number(a.dataset.podiumIdx || 0) - Number(b.dataset.podiumIdx || 0)
    );
  }

  const openerPhotoStageFx = {
    rafId: null,
    startTs: 0,
    imgW: 1536,
    imgH: 1024,
    imgLoaded: false,
    imgFailed: false,
    motes: [],
    src: "/assets/images/backgrounds/TriviaRoyaleScene(3).jpg",
  };

  function initOpenerPhotoStageAssets() {
    if (!openerPhotoStageFx.imgLoaded) {
      openerPhotoStageFx.imgLoaded = true;
      const probe = new Image();
      probe.onload = () => {
        if (probe.naturalWidth > 0 && probe.naturalHeight > 0) {
          openerPhotoStageFx.imgW = probe.naturalWidth;
          openerPhotoStageFx.imgH = probe.naturalHeight;
          openerPhotoStageFx.imgFailed = false;
        }
      };
      probe.onerror = () => {
        openerPhotoStageFx.imgFailed = true;
        const overlay = $("overlay-show-opener");
        if (overlay?.classList.contains("opener-mode-photo")) {
          overlay.classList.remove("opener-mode-photo");
          stopOpenerPhotoStageFx();
        }
      };
      probe.src = openerPhotoStageFx.src;
    }
    if (openerPhotoStageFx.motes.length === 0) {
      for (let i = 0; i < 28; i++) {
        openerPhotoStageFx.motes.push({
          u: 0.14 + Math.random() * 0.72,
          v: 0.12 + Math.random() * 0.62,
          vu: (Math.random() - 0.5) * 0.0045,
          vv: -0.004 - Math.random() * 0.007,
          size: 1.1 + Math.random() * 1.9,
          phase: Math.random() * Math.PI * 2,
          warm: Math.random() < 0.45,
        });
      }
    }
  }

  function stopOpenerPhotoStageFx() {
    if (openerPhotoStageFx.rafId) {
      cancelAnimationFrame(openerPhotoStageFx.rafId);
      openerPhotoStageFx.rafId = null;
    }
    const canvas = $("show-opener-photo-fx");
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  function startOpenerPhotoStageFx() {
    stopOpenerPhotoStageFx();
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const canvas = $("show-opener-photo-fx");
    if (!canvas) return;
    initOpenerPhotoStageAssets();
    openerPhotoStageFx.startTs = 0;

    // Identical overhead truss fixtures & sweeping volumetric spotlights as the Title Screen
    const spotlights = [
      { u: 0.353, v: 0.147, baseDeg: 78, swingDeg: 22, period: 11.4, phase: 0.2, len: 0.78, spread: 0.11, color: [96, 198, 255], alpha: 0.24 },
      { u: 0.647, v: 0.147, baseDeg: 102, swingDeg: 22, period: 13.2, phase: 2.3, len: 0.78, spread: 0.11, color: [96, 198, 255], alpha: 0.24 },
      { u: 0.278, v: 0.075, baseDeg: 66, swingDeg: 18, period: 15.6, phase: 1.1, len: 0.84, spread: 0.13, color: [255, 214, 130], alpha: 0.16 },
      { u: 0.742, v: 0.075, baseDeg: 114, swingDeg: 18, period: 17.4, phase: 4.0, len: 0.84, spread: 0.13, color: [255, 214, 130], alpha: 0.16 },
    ];
    const rigGlints = [
      { u: 0.262, v: 0.075, warm: true, phase: 0.0 },
      { u: 0.341, v: 0.112, warm: false, phase: 1.4 },
      { u: 0.402, v: 0.075, warm: true, phase: 2.6 },
      { u: 0.597, v: 0.075, warm: true, phase: 3.9 },
      { u: 0.654, v: 0.112, warm: false, phase: 5.1 },
      { u: 0.742, v: 0.075, warm: true, phase: 0.8 },
    ];

    let lastTs = 0;

    const frame = (ts) => {
      const overlay = $("overlay-show-opener");
      if (!overlay || overlay.classList.contains("hidden") || !overlay.classList.contains("opener-mode-photo")) {
        stopOpenerPhotoStageFx();
        return;
      }
      if (!openerPhotoStageFx.startTs) openerPhotoStageFx.startTs = ts;
      const elapsed = (ts - openerPhotoStageFx.startTs) / 1000;
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = canvas.clientWidth || window.innerWidth;
      const ch = canvas.clientHeight || window.innerHeight;
      const targetW = Math.round(cw * dpr);
      const targetH = Math.round(ch * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);

      const coverScale = Math.max(cw / openerPhotoStageFx.imgW, ch / openerPhotoStageFx.imgH);
      const drawW = openerPhotoStageFx.imgW * coverScale;
      const drawH = openerPhotoStageFx.imgH * coverScale;
      const ox = (cw - drawW) / 2;
      const oy = (ch - drawH) / 2;
      const toX = (u) => ox + u * drawW;
      const toY = (v) => oy + v * drawH;

      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      // 1. Sweeping overhead volumetric spotlights
      for (const sp of spotlights) {
        const sx = toX(sp.u);
        const sy = toY(sp.v);
        const angleRad =
          ((sp.baseDeg + Math.sin((elapsed * Math.PI * 2) / sp.period + sp.phase) * sp.swingDeg) *
            Math.PI) /
          180;
        const beamLen = sp.len * drawH;
        const halfWidth = sp.spread * drawW;
        const tipX = sx + Math.cos(angleRad) * beamLen;
        const tipY = sy + Math.sin(angleRad) * beamLen;
        const perpX = -Math.sin(angleRad);
        const perpY = Math.cos(angleRad);
        const [r, g, b] = sp.color;

        // Outer soft volumetric cone
        const outerGrad = ctx.createLinearGradient(sx, sy, tipX, tipY);
        outerGrad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${(sp.alpha * 1.15).toFixed(3)})`);
        outerGrad.addColorStop(0.35, `rgba(${r}, ${g}, ${b}, ${(sp.alpha * 0.65).toFixed(3)})`);
        outerGrad.addColorStop(0.75, `rgba(${r}, ${g}, ${b}, ${(sp.alpha * 0.18).toFixed(3)})`);
        outerGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

        ctx.fillStyle = outerGrad;
        ctx.beginPath();
        ctx.moveTo(sx - perpX * (drawW * 0.008), sy - perpY * (drawW * 0.008));
        ctx.lineTo(sx + perpX * (drawW * 0.008), sy + perpY * (drawW * 0.008));
        ctx.lineTo(tipX + perpX * halfWidth, tipY + perpY * halfWidth);
        ctx.lineTo(tipX - perpX * halfWidth, tipY - perpY * halfWidth);
        ctx.closePath();
        ctx.fill();

        // Tighter inner core beam
        const coreHalf = halfWidth * 0.42;
        const coreGrad = ctx.createLinearGradient(sx, sy, tipX, tipY);
        coreGrad.addColorStop(0, `rgba(255, 255, 255, ${(sp.alpha * 0.9).toFixed(3)})`);
        coreGrad.addColorStop(0.28, `rgba(${r}, ${g}, ${b}, ${(sp.alpha * 0.52).toFixed(3)})`);
        coreGrad.addColorStop(0.72, `rgba(${r}, ${g}, ${b}, ${(sp.alpha * 0.1).toFixed(3)})`);
        coreGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

        ctx.fillStyle = coreGrad;
        ctx.beginPath();
        ctx.moveTo(sx - perpX * (drawW * 0.003), sy - perpY * (drawW * 0.003));
        ctx.lineTo(sx + perpX * (drawW * 0.003), sy + perpY * (drawW * 0.003));
        ctx.lineTo(tipX + perpX * coreHalf, tipY + perpY * coreHalf);
        ctx.lineTo(tipX - perpX * coreHalf, tipY - perpY * coreHalf);
        ctx.closePath();
        ctx.fill();
      }

      // 2. Pulsing overhead rig fixture glints
      for (const gl of rigGlints) {
        const gx = toX(gl.u);
        const gy = toY(gl.v);
        const pulse = 0.55 + 0.45 * Math.sin(elapsed * 2.1 + gl.phase);
        const rHalo = drawW * (gl.warm ? 0.024 : 0.019) * (0.85 + 0.25 * pulse);
        const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, rHalo);
        if (gl.warm) {
          grad.addColorStop(0, `rgba(255, 250, 224, ${(0.55 * pulse).toFixed(3)})`);
          grad.addColorStop(0.45, `rgba(251, 191, 36, ${(0.24 * pulse).toFixed(3)})`);
          grad.addColorStop(1, "rgba(251, 191, 36, 0)");
        } else {
          grad.addColorStop(0, `rgba(240, 249, 255, ${(0.58 * pulse).toFixed(3)})`);
          grad.addColorStop(0.45, `rgba(56, 189, 248, ${(0.28 * pulse).toFixed(3)})`);
          grad.addColorStop(1, "rgba(56, 189, 248, 0)");
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(gx, gy, rHalo, 0, Math.PI * 2);
        ctx.fill();
        drawIntroSparkle(ctx, gx, gy, rHalo * 0.72, 0.42 * pulse);
      }

      // 3. Drifting studio light motes
      for (const m of openerPhotoStageFx.motes) {
        m.u += m.vu * dt;
        m.v += m.vv * dt;
        if (m.v < 0.08) {
          m.v = 0.74;
          m.u = 0.14 + Math.random() * 0.72;
        }
        if (m.u < 0.1) m.u = 0.88;
        if (m.u > 0.9) m.u = 0.12;
        const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(elapsed * 2.4 + m.phase));
        const mx = toX(m.u);
        const my = toY(m.v);
        ctx.fillStyle = m.warm
          ? `rgba(254, 240, 188, ${(0.45 * twinkle).toFixed(3)})`
          : `rgba(186, 230, 253, ${(0.45 * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, m.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      openerPhotoStageFx.rafId = requestAnimationFrame(frame);
    };

    openerPhotoStageFx.rafId = requestAnimationFrame(frame);
  }

  function resolveShowOpenerStageStyle() {
    const queryStyle = String(
      new URLSearchParams(window.location.search).get("openerStyle") || ""
    )
      .trim()
      .toLowerCase();
    let pref =
      queryStyle === "photo" || queryStyle === "svg"
        ? queryStyle
        : String(state.config?.settings?.opener_stage_style || "photo").trim();
    if (pref === "random") {
      pref = Math.random() < 0.5 ? "photo" : "svg";
    }
    if (pref === "photo" && openerPhotoStageFx.imgFailed) {
      return "svg";
    }
    return pref === "svg" ? "svg" : "photo";
  }

  function playShowOpener(onComplete, { teams = null } = {}) {
    cancelShowOpener();
    const myEpoch = state.showOpenerEpoch;
    state.showOpenerTimers = [];
    const schedule = (fn, ms) => {
      const id = setTimeout(() => {
        if (state.showOpenerEpoch !== myEpoch) return;
        fn();
      }, ms);
      state.showOpenerTimers.push(id);
      return id;
    };

    const overlay = $("overlay-show-opener");
    const titleEl = $("show-opener-title");
    const hostEl = $("show-opener-host");
    const hostNameEl = $("show-opener-host-name");
    const podiumsSvg = $("show-opener-podiums");
    if (!overlay || !titleEl) {
      onComplete();
      return;
    }

    // Build letter-by-letter TRIVIA / ROYALE spans (outer layer holds 3D extrusion, inner face holds metallic sheen)
    const words = ["TRIVIA", "ROYALE"];
    let charIdx = 0;
    titleEl.innerHTML = words
      .map((word) => {
        const letters = word
          .split("")
          .map(
            (ch) =>
              `<span class="opener-letter" data-char="${ch}" style="--char-idx:${charIdx++}"><span class="opener-letter-face">${ch}</span></span>`
          )
          .join("");
        return `<span class="opener-word">${letters}</span>`;
      })
      .join("");

    // Pre-build team podiums (hidden) so mascot images load while the announcer speaks
    const openerTeams =
      Array.isArray(teams) && teams.length > 0
        ? teams
        : Array.isArray(state.game?.teams) && state.game.teams.length > 0
          ? state.game.teams
          : (state.setup.teamNames || []).map((name) => ({ name }));
    const podiumEls = buildShowOpenerPodiumsSvg(podiumsSvg, openerTeams);

    const chosenHost = resolveShowOpenerHost();
    let hostRevealed = false;
    const revealHostName = () => {
      if (hostRevealed || state.showOpenerEpoch !== myEpoch) return;
      hostRevealed = true;
      if (hostNameEl) hostNameEl.textContent = chosenHost.displayName;
      hostEl?.classList.add("visible");
      overlay.classList.add("opener-host-cue");
    };

    hostEl?.classList.remove("visible");
    if (hostNameEl) hostNameEl.textContent = "";
    const stageStyle = resolveShowOpenerStageStyle();
    const usePhotoStage = stageStyle === "photo";
    const showOpenerRef = new URLSearchParams(window.location.search).get("openerRef") === "1";
    overlay.classList.toggle("opener-ref-overlay", !usePhotoStage && showOpenerRef);
    overlay.classList.remove(
      "opener-active",
      "opener-podiums-active",
      "opener-exiting",
      "opener-camera-jolt",
      "opener-sheen-active",
      "opener-host-cue",
      "opener-mode-photo"
    );
    overlay.classList.toggle("opener-mode-photo", usePhotoStage);
    overlay.classList.remove("hidden");
    void overlay.offsetWidth;
    overlay.classList.add("opener-active");
    if (usePhotoStage) {
      startOpenerPhotoStageFx();
    } else {
      stopOpenerPhotoStageFx();
    }

    // Diagonal metallic light sweep across TRIVIA ROYALE right after all 12 letters land
    schedule(() => {
      overlay.classList.add("opener-sheen-active");
    }, 1220);

    const openerPick = window.TriviaStudioSfx?.getPicks?.().show_opener_startup || "START-THEME";
    const useThemeTrack = openerPick === "START-THEME";
    const startupFanfareMs = useThemeTrack
      ? 9000
      : window.TriviaStudioSfx?.getDurationMs
        ? window.TriviaStudioSfx.getDurationMs("show_opener_startup")
        : 2550;
    const announcerLeadMs = useThemeTrack
      ? 3150
      : Math.max(1200, Math.round(startupFanfareMs * 0.78));

    if (useThemeTrack) {
      audio
        .playOpenerTheme({ maxDurationSec: 9.0, loops: 2, fadeOutSec: 0.85, gain: 0.9 })
        .then((started) => {
          if (!started && state.showOpenerEpoch === myEpoch && !audio.sfxMuted) {
            const ctx = audio._ensureSfxContext?.();
            if (ctx && ctx.state === "running" && window.TriviaStudioSfx?.playVariant) {
              window.TriviaStudioSfx.playVariant(ctx, "show_opener_startup", "START-1", 0.94);
            }
          }
        })
        .catch(() => {});
    } else {
      audio.playSfx("show_opener_startup", { gain: 0.94, resumeAndPlay: true });
    }

    let finished = false;
    const finish = () => {
      if (finished || state.showOpenerEpoch !== myEpoch) return;
      finished = true;
      audio.stopOpenerTheme(480);
      overlay.classList.add("opener-exiting");
      schedule(() => {
        stopOpenerPhotoStageFx();
        overlay.classList.add("hidden");
        overlay.classList.remove(
          "opener-active",
          "opener-podiums-active",
          "opener-exiting",
          "opener-camera-jolt",
          "opener-sheen-active",
          "opener-host-cue",
          "opener-mode-photo"
        );
        if (podiumsSvg) podiumsSvg.innerHTML = "";
        onComplete();
      }, 520);
    };

    // Act 2: fade host nameplate, dock logo into upper marquee, and roll out each team podium
    const runPodiumReveal = (leadPauseMs = 450) => {
      if (!podiumEls.length) {
        schedule(finish, 3000);
        return;
      }
      schedule(() => {
        hostEl?.classList.remove("visible");
        overlay.classList.add("opener-podiums-active");
        if (useThemeTrack) {
          audio.duckOpenerTheme(0.52, 360);
        }
        const staggerMs = 420;
        podiumEls.forEach((podEl, idx) => {
          schedule(() => {
            podEl.classList.add("podium-visible");
            audio.playSfx("podium_placement", { gain: 0.92, resumeAndPlay: true });
            overlay.classList.remove("opener-camera-jolt");
            void overlay.offsetWidth;
            overlay.classList.add("opener-camera-jolt");
          }, idx * staggerMs);
        });
        const allRevealedMs = Math.max(0, podiumEls.length - 1) * staggerMs + 520;
        schedule(finish, allRevealedMs + 3900);
      }, leadPauseMs);
    };

    if (audio.voiceEngine === "off") {
      schedule(() => {
        revealHostName();
        runPodiumReveal(1450);
      }, announcerLeadMs);
      return;
    }

    if (useThemeTrack) {
      // Smoothly duck the 9s orchestral theme into a lush broadcast bed right as the announcer enters
      schedule(() => {
        audio.duckOpenerTheme(0.24, 580);
      }, Math.max(400, announcerLeadMs - 320));
    }

    const { lead, outro } = splitShowOpenerScript(
      hostLine("showOpener", { host: "__HOST_SLOT__" })
    );
    const segments = buildHostIntroSegments(lead, chosenHost, {
      outro,
      onReveal: revealHostName,
    });

    // Fetch all opener audio in parallel while the startup intro plays, then enter cleanly over the ducked bed
    audio.speakSequence(segments, {
      minStartDelayMs: announcerLeadMs,
      onDone: () => {
        if (state.showOpenerEpoch !== myEpoch) return;
        revealHostName();
        runPodiumReveal(450);
      },
    });
  }

  function showRoundBanner(roundNum, onComplete, isFinalRegular = false) {
    cancelRoundBanner();
    const myBannerEpoch = state.roundBannerEpoch;
    const overlay = $("overlay-round");
    $("round-banner-text").textContent = isFinalRegular
      ? `FINAL ROUND • ROUND ${roundNum}`
      : `ROUND ${roundNum}`;
    overlay.classList.remove("hidden");
    audio.playSfx("round_transition");
    let finished = false;
    const done = () => {
      if (finished || state.roundBannerEpoch !== myBannerEpoch) return;
      finished = true;
      state.roundBannerTimerId = null;
      overlay.classList.add("hidden");
      onComplete();
    };
    if (audio.voiceEngine === "off") {
      state.roundBannerTimerId = setTimeout(done, 1250);
    } else {
      const pool = isFinalRegular ? "finalRegularRoundTransitions" : "roundTransitions";
      audio.speak(hostLine(pool, { round: roundNum }), {
        onDone: () => {
          if (state.roundBannerEpoch !== myBannerEpoch) return;
          state.roundBannerTimerId = setTimeout(done, 250);
        },
      });
    }
  }

  function openGoogleFactCheck(questionText) {
    if (!questionText) return;
    audio.playSfx("button_click");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(questionText).catch(() => {});
    }
    window.open(`https://www.google.com/search?q=${encodeURIComponent(questionText)}`, "_blank", "noopener");
    showToast("Query copied & opened in Google Search");
  }

  function getThreeClueRevealedCount(q) {
    const total = Array.isArray(q?.clues) ? q.clues.length : 0;
    if (!total) return 0;
    return Math.max(1, Math.min(total, q.clues_revealed || 1));
  }

  function getBlitzRevealedCount(q) {
    const total = q?.blitz?.prompts?.length || 0;
    if (!total) return 0;
    const results = Array.isArray(q.blitz?.results) ? q.blitz.results : [];
    const gradedCount = results.filter((r) => r && r !== "timeout").length;
    return Math.min(total, gradedCount + 1);
  }

  function buildGoogleSearchQuery(q, itemIdx = null) {
    if (!q) return "";
    if (q.question_type === "two_truths_lie") {
      const stmt = (q.choices?.[itemIdx] || "").trim();
      return stmt ? `True or false: ${stmt}` : q.question || "";
    }
    if (q.question_type === "rapid_fire_blitz") {
      const promptTxt = (q.blitz?.prompts?.[itemIdx] || "").trim();
      return promptTxt || q.question || "";
    }
    if (q.question_type === "three_clue" && Array.isArray(q.clues) && q.clues.length) {
      const shownCount = getThreeClueRevealedCount(q);
      if (typeof itemIdx === "number" && itemIdx >= 0 && itemIdx < shownCount) {
        return (q.clues[itemIdx] || "").trim() || q.question || "";
      }
      const clueSummary = q.clues.slice(0, shownCount).join(" ").trim();
      return clueSummary || q.question || "";
    }
    return q.question || "";
  }

  function getChallengeAwardPoints(q) {
    if (!q) return 15;
    if (q.question_type === "rapid_fire_blitz") {
      const perHit = q.blitz?.points_per_hit || 4;
      return perHit + Math.round(perHit * 0.5);
    }
    return Math.round((q.current_points || 10) * 1.5);
  }

  function canArmGoogleChallenge(q, itemIdx = null) {
    if (!q || !state.game?.revealed) return false;
    if (q.question_type === "rapid_fire_blitz") {
      const revealedCount = getBlitzRevealedCount(q);
      return (
        typeof itemIdx === "number" &&
        itemIdx >= 0 &&
        itemIdx < revealedCount &&
        !state.blitzRecapFlags[itemIdx] &&
        !state.blitzChallengeIndices.has(itemIdx)
      );
    }
    if (q.question_type === "closest_guess" && state.challengeOverturnClosest) {
      return false;
    }
    if (state.autoScored) {
      if (q.question_type === "closest_guess") return true;
      return !state.autoScored.isCorrect;
    }
    return true;
  }

  function syncGoogleChallengeUi(q) {
    const btnIds = [
      "btn-google-check",
      "btn-google-check-timeout",
      "btn-google-check-auto",
      "btn-google-check-closest",
      "btn-google-check-blitz",
    ];
    const isArmed = Boolean(
      q &&
        state.googleChallenge.armed &&
        state.googleChallenge.questionId === q.id &&
        canArmGoogleChallenge(q, state.googleChallenge.itemIdx)
    );
    const pts = getChallengeAwardPoints(q);
    let armedHtml = `⚖️ I Stand Corrected (+${pts})`;
    if (q?.question_type === "rapid_fire_blitz" && typeof state.googleChallenge.itemIdx === "number") {
      armedHtml = `⚖️ #${state.googleChallenge.itemIdx + 1} I Stand Corrected (+${pts})`;
    } else if (q?.question_type === "closest_guess" && state.autoScored) {
      armedHtml = `⚖️ I Stand Corrected — Repick (+${pts})`;
    }
    btnIds.forEach((id) => {
      const btn = $(id);
      if (!btn) return;
      if (isArmed) {
        btn.innerHTML = armedHtml;
        btn.classList.remove("btn-ghost");
        btn.classList.add("btn-gold");
      } else {
        btn.innerHTML = `🔍 Google It <span class="kbd">G</span>`;
        btn.classList.remove("btn-gold");
        btn.classList.add("btn-ghost");
      }
    });
    const recheckBar = $("google-recheck-bar");
    if (recheckBar) {
      recheckBar.classList.toggle("hidden", !isArmed);
    }
  }

  function openGoogleItemPicker(q) {
    const picker = $("google-item-picker");
    if (!picker || !q) return;
    const isTtl = q.question_type === "two_truths_lie";
    const isThreeClue = q.question_type === "three_clue";
    const isBlitz = q.question_type === "rapid_fire_blitz";
    const itemCount = isTtl
      ? (q.choices || []).length
      : isThreeClue
      ? getThreeClueRevealedCount(q)
      : isBlitz
      ? getBlitzRevealedCount(q)
      : 0;
    if (!itemCount) {
      openGoogleFactCheck(q.question);
      return;
    }
    audio.playSfx("button_click");
    picker.innerHTML = "";
    const lbl = document.createElement("span");
    lbl.className = "google-picker-label";
    lbl.textContent = isTtl
      ? "🔍 Google which statement?"
      : isThreeClue
      ? "🔍 Google which clue?"
      : "🔍 Google which question?";
    picker.appendChild(lbl);

    for (let idx = 0; idx < itemCount; idx++) {
      const numBtn = document.createElement("button");
      numBtn.type = "button";
      numBtn.className = "google-picker-num";
      numBtn.textContent = String(idx + 1);
      numBtn.addEventListener("click", () => {
        picker.classList.add("hidden");
        const query = buildGoogleSearchQuery(q, idx);
        openGoogleFactCheck(query);
        if (canArmGoogleChallenge(q, idx)) {
          state.googleChallenge = { questionId: q.id, armed: true, itemIdx: idx };
          syncGoogleChallengeUi(q);
        }
      });
      picker.appendChild(numBtn);
    }

    if (isThreeClue && itemCount > 1) {
      const allBtn = document.createElement("button");
      allBtn.type = "button";
      allBtn.className = "google-picker-num";
      allBtn.textContent = "All";
      allBtn.addEventListener("click", () => {
        picker.classList.add("hidden");
        const query = buildGoogleSearchQuery(q, null);
        openGoogleFactCheck(query);
        if (canArmGoogleChallenge(q, null)) {
          state.googleChallenge = { questionId: q.id, armed: true, itemIdx: null };
          syncGoogleChallengeUi(q);
        }
      });
      picker.appendChild(allBtn);
    }

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "google-picker-close";
    closeBtn.title = "Cancel";
    closeBtn.textContent = "✕";
    closeBtn.addEventListener("click", () => picker.classList.add("hidden"));
    picker.appendChild(closeBtn);
    picker.classList.remove("hidden");
  }

  async function handleChallengeWon(originEl = null) {
    const q = state.game?.question;
    if (!q || !state.game?.revealed) return;
    const itemIdx = state.googleChallenge.itemIdx;

    if (q.question_type === "rapid_fire_blitz") {
      const revealedCount = getBlitzRevealedCount(q);
      if (
        typeof itemIdx === "number" &&
        itemIdx >= 0 &&
        itemIdx < revealedCount &&
        itemIdx < state.blitzRecapFlags.length &&
        !state.blitzRecapFlags[itemIdx]
      ) {
        state.blitzRecapFlags[itemIdx] = true;
        state.blitzChallengeIndices.add(itemIdx);
        state.googleChallenge = { questionId: q.id, armed: false, itemIdx: null };
        audio.playSfx("achievement", { gain: 1.5 });
        renderPlayingScreen(false);
        showToast(
          `⚖️ I stand corrected on #${itemIdx + 1}! +${getChallengeAwardPoints(q)} pts.`,
          3400
        );
      }
      return;
    }

    if (state.autoScored) {
      return runSingleFlight("challengeOverturn", async () => {
        try {
          const reverted = await apiJson("/api/game/undo-score", { method: "POST" });
          state.autoScored = null;
          state.autoAdvancePaused = false;
          state.googleChallenge = { questionId: q.id, armed: false, itemIdx: null };
          state.game = reverted;
          if (q.question_type === "closest_guess") {
            state.challengeOverturnClosest = true;
            state.closestWinnerPicks = new Set();
            state.closestWinnerPicksQid = q.id;
            audio.playSfx("button_click");
            renderPlayingScreen(false);
            showToast(
              `⚖️ I stand corrected! Select the real closest team(s) below for +${getChallengeAwardPoints(q)} pts.`,
              3800
            );
            return;
          }
          await handleScore(true, null, originEl, null, { challengeWon: true });
        } catch (err) {
          showToast(err.message);
        }
      });
    }

    if (q.question_type === "closest_guess") {
      const picks = Array.from(state.closestWinnerPicks);
      if (picks.length === 0) {
        showToast("Select the winning team above first!");
        return;
      }
      await handleScore(true, picks, originEl, null, { challengeWon: true });
      return;
    }

    await handleScore(true, null, originEl, null, { challengeWon: true });
  }

  function handleGoogleCheckClick(originEl = null, forceSearch = false) {
    const q = state.game?.question;
    if (!q || !state.game?.revealed) return;
    state.autoAdvancePaused = true;
    audio.stopTts();

    if (
      !forceSearch &&
      state.googleChallenge.armed &&
      state.googleChallenge.questionId === q.id &&
      canArmGoogleChallenge(q, state.googleChallenge.itemIdx)
    ) {
      handleChallengeWon(originEl);
      return;
    }

    if (
      (q.question_type === "two_truths_lie" && q.choices?.length) ||
      (q.question_type === "rapid_fire_blitz" && getBlitzRevealedCount(q) > 0) ||
      (q.question_type === "three_clue" && getThreeClueRevealedCount(q) > 1)
    ) {
      openGoogleItemPicker(q);
      return;
    }

    openGoogleFactCheck(buildGoogleSearchQuery(q));
    if (canArmGoogleChallenge(q, null)) {
      state.googleChallenge = { questionId: q.id, armed: true, itemIdx: null };
      syncGoogleChallengeUi(q);
    }
  }

  // --- Final Question Round ---
  function syncWagerCardVisuals(card, teamScore, rawVal) {
    const maxWager = Math.max(0, teamScore);
    const val = Math.max(0, Math.min(maxWager, parseInt(rawVal || "0", 10) || 0));
    const pct = maxWager > 0 ? Math.round((val / maxWager) * 100) : 0;
    const isAllIn = maxWager > 0 && val === maxWager;

    const consoleEl = card?.querySelector(".wager-console");
    if (consoleEl) {
      consoleEl.classList.toggle("is-masked", Boolean(state.wagersMasked));
      consoleEl.classList.toggle("is-all-in", !state.wagersMasked && isAllIn);
    }

    const inp = card?.querySelector(".final-wager-input");
    if (inp && inp.type !== "hidden") {
      inp.classList.toggle("is-masked-input", Boolean(state.wagersMasked));
    }

    const slider = card?.querySelector(".wager-slider");
    if (slider) {
      slider.value = String(val);
      slider.style.setProperty("--wager-pct", state.wagersMasked ? "0%" : `${pct}%`);
    }

    const quickBtns = card?.querySelectorAll(".wager-quick") || [];
    quickBtns.forEach((btn) => {
      const isZeroBtn = btn.classList.contains("wager-zero-btn");
      const targetVal = Number(btn.dataset.val);
      const isMatch = !isZeroBtn && !state.wagersMasked && maxWager > 0 && val === targetVal;
      // Avoid lighting up both 25% and 0 or 50% and All In on tiny scores (e.g. 1 pt)
      btn.classList.toggle("active", isMatch);
    });
    // If multiple presets share the same integer value on tiny scores, keep only the highest-specificity match
    if (!state.wagersMasked && maxWager > 0) {
      const activeBtns = Array.from(quickBtns).filter((b) => b.classList.contains("active"));
      if (activeBtns.length > 1) {
        activeBtns.forEach((b, i) => {
          if (i < activeBtns.length - 1) b.classList.remove("active");
        });
      }
    }

    const stakesEl = card?.querySelector(".wager-stakes-preview");
    if (!stakesEl) return;
    if (state.wagersMasked) {
      stakesEl.innerHTML = `<span class="stake-masked">🔒 Wager Hidden</span>`;
      return;
    }
    const winTotal = teamScore + val;
    const lossTotal = teamScore - val;
    stakesEl.innerHTML = `<span class="stake-win">✓ Correct → ${winTotal} pts</span><span class="stake-loss">✗ Miss → ${lossTotal} pts</span>`;
  }

  function applyWagerMaskState() {
    const maskBtn = $("btn-toggle-wager-mask");
    if (maskBtn) {
      maskBtn.textContent = state.wagersMasked ? "👁️ Show Wagers" : "🙈 Hide Wagers";
    }
    document.querySelectorAll(".wager-card").forEach((card) => {
      const inp = card.querySelector(".final-wager-input");
      if (inp && inp.type !== "hidden") {
        inp.type = "text";
        inp.setAttribute("autocomplete", "off");
        inp.setAttribute("data-lpignore", "true");
        inp.setAttribute("data-1p-ignore", "true");
        inp.setAttribute("data-form-type", "other");
        inp.classList.toggle("is-masked-input", Boolean(state.wagersMasked));
      }
      const score = Number(card.dataset.teamScore || "0");
      syncWagerCardVisuals(card, score, inp?.value || "0");
    });
  }

  function syncFinalWagersRevealUi(gs = state.game) {
    const fq = gs?.final_question;
    const revealBeforeWager =
      getFinalRevealTiming() === "before_wager" && Boolean(fq?.category);
    const bar = $("wager-final-reveal-bar");
    if (bar) {
      bar.classList.toggle("hidden", !revealBeforeWager);
    }
    const catEl = $("wager-badge-cat");
    if (catEl && fq?.category) {
      catEl.textContent = fq.category;
    }
    const diffEl = $("wager-badge-diff");
    if (diffEl && fq?.difficulty) {
      diffEl.textContent = fq.difficulty;
    }
    const subtitleEl = $("final-wagers-subtitle");
    if (subtitleEl) {
      subtitleEl.classList.toggle("hidden", revealBeforeWager);
      if (!revealBeforeWager) {
        subtitleEl.textContent =
          "Lock in each team's wager before the mystery category & final question are revealed!";
      }
    }
    return revealBeforeWager;
  }

  function renderFinalWagersScreen() {
    const gs = state.game;
    const revealBeforeWager = syncFinalWagersRevealUi(gs);
    state.wagersMasked = true;
    const maskBtn = $("btn-toggle-wager-mask");
    if (maskBtn) maskBtn.textContent = "👁️ Show Wagers";
    const grid = $("final-wagers-grid");
    grid.innerHTML = "";
    const wagerCount = (gs.teams || []).length;
    grid.classList.toggle("wagers-teams-3", wagerCount === 3);
    grid.classList.toggle("wagers-teams-4", wagerCount === 4);
    grid.classList.toggle("wagers-teams-5-6", wagerCount >= 5);
    $("screen-final-wagers")?.classList.toggle("final-multi-team", wagerCount >= 3);

    gs.teams.forEach((team, idx) => {
      const maxWager = Math.max(0, team.score);
      const initialVal = 0;
      const card = document.createElement("div");
      card.className = maxWager > 0 ? "wager-card" : "wager-card wager-card-zero";
      card.dataset.teamScore = String(team.score);
      card.style.setProperty("--team-accent", getTeamAccent(idx));

      const controlsHtml = maxWager > 0
        ? `
          <div class="wager-control-row">
            <button type="button" class="wager-quick wager-zero-btn" data-val="0">0</button>
            <label class="wager-input-row" title="Click to type wager (0–${maxWager} pts)">
              <span class="wager-input-eyebrow">WAGER</span>
              <input type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" data-lpignore="true" data-1p-ignore="true" data-form-type="other" value="" class="text-input final-wager-input${state.wagersMasked ? " is-masked-input" : ""}" data-team-idx="${idx}" aria-label="${escapeHtml(team.name)} wager" />
            </label>
            <button type="button" class="wager-quick wager-allin" data-val="${maxWager}">All In</button>
          </div>
          <div class="wager-slider-wrap">
            <input type="range" class="wager-slider" min="0" max="${maxWager}" step="1" value="${initialVal}" aria-label="${escapeHtml(team.name)} wager slider" />
          </div>
        `
        : `
          <input type="hidden" class="final-wager-input" data-team-idx="${idx}" value="0" />
          <div class="wager-zero-banner">
            <span>0 pts available to wager — playing for pride!</span>
          </div>
        `;

      card.innerHTML = `
        <div class="wager-team-header">
          <img class="wager-avatar" src="${getTeamIconUrl(team.name, false)}" alt="${escapeHtml(team.name)}" data-team-avatar="${escapeHtml(team.name)}" />
          <div class="wager-team-meta">
            <h3>${escapeHtml(team.name)}</h3>
            <div class="wager-score-pill">
              <span class="wager-score-num">${team.score}</span>
              <span class="wager-score-unit">PTS</span>
            </div>
          </div>
        </div>
        <div class="wager-console">
          ${controlsHtml}
          <div class="wager-stakes-preview"></div>
        </div>
      `;
      const input = card.querySelector(".final-wager-input");
      const slider = card.querySelector(".wager-slider");
      syncWagerCardVisuals(card, team.score, input.value);

      if (maxWager > 0) {
        input.addEventListener("focus", () => {
          input.select();
        });
        input.addEventListener("input", () => {
          if (state.wagersMasked) {
            const digits = input.value.replace(/\D+/g, "");
            if (digits !== input.value) input.value = digits;
          }
          syncWagerCardVisuals(card, team.score, input.value);
        });
        const normalizeInput = () => {
          if (input.value.trim() === "") {
            input.value = "";
            syncWagerCardVisuals(card, team.score, 0);
            return;
          }
          const clamped = Math.max(0, Math.min(maxWager, parseInt(input.value || "0", 10) || 0));
          input.value = String(clamped);
          syncWagerCardVisuals(card, team.score, clamped);
        };
        input.addEventListener("change", normalizeInput);
        input.addEventListener("blur", normalizeInput);
        if (slider) {
          slider.addEventListener("input", () => {
            input.value = slider.value;
            syncWagerCardVisuals(card, team.score, slider.value);
          });
        }
        card.querySelectorAll(".wager-quick").forEach((btn) => {
          btn.addEventListener("click", () => {
            audio.playSfx("button_click");
            input.value = btn.dataset.val;
            syncWagerCardVisuals(card, team.score, input.value);
          });
        });
      }
      grid.appendChild(card);
    });
    applyWagerMaskState();

    const sortedTeams = [...(gs.teams || [])].sort((a, b) => b.score - a.score);
    let standings = "";
    if (sortedTeams.length > 0) {
      const topScore = sortedTeams[0].score;
      const leaders = sortedTeams.filter((t) => t.score === topScore);
      const rest = sortedTeams.filter((t) => t.score < topScore);
      const ptsWord = (n) => (Math.abs(n) === 1 ? "point" : "points");
      if (leaders.length === sortedTeams.length) {
        standings = `All teams are tied at ${topScore} ${ptsWord(topScore)}`;
      } else {
        const leadPart =
          leaders.length > 1
            ? `${formatSpokenList(leaders.map((t) => t.name))} are tied for the lead with ${topScore} ${ptsWord(topScore)}`
            : `${leaders[0].name} leads with ${topScore} ${ptsWord(topScore)}`;
        const restParts = rest.map((t) => `${t.name} has ${t.score}`);
        if (restParts.length === 1) {
          standings = `${leadPart}, and ${restParts[0]}`;
        } else if (restParts.length > 1) {
          standings = `${leadPart}, ${restParts.slice(0, -1).join(", ")}, and ${restParts[restParts.length - 1]}`;
        } else {
          standings = leadPart;
        }
      }
    }
    const screenEl = $("screen-final-wagers");
    if (revealBeforeWager && gs.final_question?.category) {
      const fq = gs.final_question;
      const wagerIntroLine = hostLine("finalWagerIntrosRevealed", {
        standings,
        category: fq.category,
        difficulty: fq.difficulty || "Hard",
      });
      const finalTod = getTimeOfDay();
      const setupLine =
        `Eyes up, everyone—it's time for the Final Question Round! Let's reveal ${finalTod.possessiveLower} final category.`;
      audio.prefetchTts(setupLine);
      audio.prefetchTts(wagerIntroLine);

      if (screenEl) screenEl.classList.add("final-topic-revealing");
      const catEl = $("wager-badge-cat");
      const diffEl = $("wager-badge-diff");
      if (catEl) catEl.textContent = "???";
      if (diffEl) diffEl.textContent = "???";

      clearBadgeStagger();
      const myEpoch = (state.finalBadgeRevealEpoch || 0) + 1;
      state.finalBadgeRevealEpoch = myEpoch;

      const isStillFinalWagers = () =>
        state.finalBadgeRevealEpoch === myEpoch &&
        state.game?.phase === "final_wagers";

      const runFinalTopicReveal = () => {
        if (!isStillFinalWagers()) return;
        audio.speak(setupLine, {
          onPlayStart: () => {
            audio.prefetchTts(wagerIntroLine);
          },
          onDone: () => {
            if (!isStillFinalWagers()) return;
            const badgeRevealPromise = startFinalBadgeReveal(
              fq.category,
              fq.difficulty || "",
              {
                goldEl: $("wager-badge-gold"),
                catEl: $("wager-badge-cat"),
                diffEl: $("wager-badge-diff"),
                isActive: () => state.game?.phase === "final_wagers",
              }
            );
            const revealEpoch = state.finalBadgeRevealEpoch;
            badgeRevealPromise.then(() => {
              if (
                state.finalBadgeRevealEpoch !== revealEpoch ||
                state.game?.phase !== "final_wagers"
              ) {
                return;
              }
              setTimeout(() => {
                if (
                  state.finalBadgeRevealEpoch !== revealEpoch ||
                  state.game?.phase !== "final_wagers"
                ) {
                  return;
                }
                if (screenEl) screenEl.classList.remove("final-topic-revealing");
                audio.speak(wagerIntroLine);
              }, 750);
            });
          },
        });
      };

      badgeStaggerTimers.push(setTimeout(runFinalTopicReveal, 900));
    } else {
      if (screenEl) screenEl.classList.remove("final-topic-revealing");
      audio.speak(hostLine("finalWagerIntros", { standings }));
    }
  }

  async function handleLockWagers() {
    return runSingleFlight(
      "lockWagers",
      async () => {
        audio.playSfx("button_click");
        audio.stopMusic();
        const wagers = {};
        document.querySelectorAll(".final-wager-input").forEach((inp) => {
          const idx = Number(inp.dataset.teamIdx);
          const val = Math.max(0, parseInt(inp.value || "0", 10) || 0);
          wagers[idx] = val;
        });

        try {
          const updated = await apiJson("/api/game/final/wagers", {
            method: "POST",
            body: JSON.stringify({ wagers }),
          });
          state.finalResults = {};
          applyGameState(updated, { speakQuestion: true });
        } catch (err) {
          showToast(err.message);
        }
      },
      ["btn-lock-wagers"]
    );
  }

  function renderFinalStageScreen(speakQuestion) {
    const gs = state.game;
    const fq = gs.final_question;
    if (!fq) return;

    clearBadgeStagger();
    renderScoreboard("final-scoreboard-bar");
    $("final-badge-cat").textContent = fq.category;
    $("final-badge-diff").textContent = fq.difficulty;
    $("final-question-text").textContent = fq.question || "";

    if (!gs.final_revealed) {
      $("final-reveal-panel").classList.add("hidden");

      if (speakQuestion) {
        audio.stopMusic();
        $("final-pre-reveal").classList.add("hidden");
        $("final-question-text").textContent =
          "🎙️ Head-to-head Final Showdown! Consult quietly with your teammates...";
        const ruleIntroLine = hostLine("finalRuleIntros");
        audio.prefetchTts(ruleIntroLine);
        audio.prefetchTts(fq.question);

        const beginFinalQuestionNarration = () => {
          audio.speak(ruleIntroLine, {
            onDone: () => {
              if (state.game?.phase !== "final_question" || state.game.final_revealed) return;
              $("final-question-text").textContent = fq.question || "";
              $("final-pre-reveal").classList.remove("hidden");
              audio.speak(fq.question, {
                onDone: () => {
                  if (state.game?.phase === "final_question" && !state.game.final_revealed) {
                    audio.playThinkingTheme();
                    startFinalTimer(60);
                  }
                },
              });
            },
          });
        };

        if (getFinalRevealTiming() === "after_wager") {
          const badgeRevealPromise = startFinalBadgeReveal(
            fq.category,
            fq.difficulty
          );
          const revealEpoch = state.finalBadgeRevealEpoch;
          badgeRevealPromise.then(() => {
            if (
              state.finalBadgeRevealEpoch !== revealEpoch ||
              state.game?.phase !== "final_question" ||
              state.game.final_revealed
            ) {
              return;
            }
            beginFinalQuestionNarration();
          });
        } else {
          beginFinalQuestionNarration();
        }
      } else {
        $("final-pre-reveal").classList.remove("hidden");
      }
    } else {
      stopFinalTimer();
      $("final-pre-reveal").classList.add("hidden");
      $("final-reveal-panel").classList.remove("hidden");
      $("final-answer-text").textContent = fq.answer || "";

      const accWrap = $("final-acceptable-wrap");
      accWrap.innerHTML = "";
      if (fq.acceptable_answers?.length) {
        accWrap.classList.remove("hidden");
        accWrap.innerHTML = `<span class="muted">Also accept:</span>` + fq.acceptable_answers.map((a) => `<span class="alias-chip">${escapeHtml(a)}</span>`).join("");
      } else {
        accWrap.classList.add("hidden");
      }

      const ffBox = $("final-fun-fact-box");
      const showFacts = state.config?.settings?.read_fun_facts ?? true;
      if (showFacts && fq.fun_fact) {
        ffBox.classList.remove("hidden");
        $("final-fun-fact-text").textContent = fq.fun_fact;
      } else {
        ffBox.classList.add("hidden");
      }

      const grid = $("final-grading-grid");
      grid.innerHTML = "";
      const gradeCount = (gs.teams || []).length;
      grid.classList.toggle("grading-teams-3-4", gradeCount === 3 || gradeCount === 4);
      grid.classList.toggle("grading-teams-5-6", gradeCount >= 5);

      const updateCrownChampionButton = () => {
        const crownBtn = $("btn-crown-winner");
        if (!crownBtn) return;
        const total = (gs.teams || []).length;
        let scored = 0;
        for (let i = 0; i < total; i++) {
          if (typeof state.finalResults[i] === "boolean") scored++;
        }
        const allScored = total > 0 && scored === total;
        crownBtn.disabled = !allScored;
        crownBtn.textContent = allScored
          ? "👑 Crown Champion"
          : `👑 Score All Teams (${scored}/${total})`;
      };

      gs.teams.forEach((team, idx) => {
        const resVal = state.finalResults[idx];
        const card = document.createElement("div");
        card.className = "final-grade-card";
        card.style.setProperty("--team-accent", getTeamAccent(idx));
        card.innerHTML = `
          <div class="wager-team-header">
            <img class="wager-avatar" src="${getTeamIconUrl(team.name, false)}" alt="${escapeHtml(team.name)}" data-team-avatar="${escapeHtml(team.name)}" />
            <div class="podium-name">${escapeHtml(team.name)}</div>
          </div>
          <div class="muted">Wager: <strong>${team.wager} pts</strong></div>
          <div class="grade-toggle-row">
            <button type="button" class="grade-btn yes ${resVal === true ? "active" : ""}">✓ +${team.wager}</button>
            <button type="button" class="grade-btn no ${resVal === false ? "active" : ""}">✗ -${team.wager}</button>
          </div>
        `;
        const yesBtn = card.querySelector(".grade-btn.yes");
        const noBtn = card.querySelector(".grade-btn.no");
        yesBtn.onclick = () => {
          audio.playSfx("button_click");
          state.finalResults[idx] = true;
          yesBtn.classList.add("active");
          noBtn.classList.remove("active");
          updateCrownChampionButton();
        };
        noBtn.onclick = () => {
          audio.playSfx("button_click");
          state.finalResults[idx] = false;
          noBtn.classList.add("active");
          yesBtn.classList.remove("active");
          updateCrownChampionButton();
        };
        grid.appendChild(card);
      });
      updateCrownChampionButton();
    }
  }

  async function handleFinalReveal() {
    return runSingleFlight(
      "finalReveal",
      async () => {
        if (!state.game || state.game.phase !== "final_question" || state.game.final_revealed) return;
        audio.stopMusic();
        audio.stopTts();
        audio.playSfx("button_click");
        try {
          const updated = await apiJson("/api/game/final/reveal", { method: "POST" });
          applyGameState(updated);
          const fq = updated.final_question;
          if (fq) {
            const readFacts = state.config?.settings?.read_fun_facts ?? true;
            const speech = readFacts && fq.fun_fact ? `${fq.answer}. ${fq.fun_fact}` : fq.answer;
            audio.speak(`${hostLine("finalRevealLeadIns")} ${speech}`);
          }
        } catch (err) {
          showToast(err.message);
        }
      },
      ["btn-final-reveal"]
    );
  }

  async function handleCrownWinner() {
    const total = (state.game?.teams || []).length;
    for (let i = 0; i < total; i++) {
      if (typeof state.finalResults[i] !== "boolean") {
        showToast("Please mark every team right or wrong before crowning the champion!", 3000);
        return;
      }
    }
    return runSingleFlight(
      "crownWinner",
      async () => {
        stopFinalTimer();
        audio.stopMusic();
        audio.stopTts();
        audio.playSfx("achievement");
        try {
          const updated = await apiJson("/api/game/final/score", {
            method: "POST",
            body: JSON.stringify({ results: state.finalResults }),
          });
          applyGameState(updated);
        } catch (err) {
          showToast(err.message);
        }
      },
      ["btn-crown-winner"]
    );
  }

  // --- Winner Finale & Confetti ---
  function resolveChampionTeamGroups(champTeams, allGameTeams = []) {
    return (champTeams || []).map((team) => {
      const teamMembers = [];
      const seen = new Set();
      const pushClean = (list) => {
        (list || []).forEach((raw) => {
          const name = String(raw || "").trim();
          if (!name) return;
          const key = name.toLowerCase();
          if (seen.has(key)) return;
          seen.add(key);
          teamMembers.push(name);
        });
      };

      if (Array.isArray(team?.members) && team.members.length > 0) {
        pushClean(team.members);
      } else {
        // Fallback to client-side drafted roster (handles live reload without server restart)
        const targetKey = String(team?.name || "").trim().toLowerCase();
        let matchedSetup = false;
        if (targetKey && Array.isArray(state.setup?.teamNames)) {
          const setupIdx = state.setup.teamNames.findIndex(
            (n) => String(n || "").trim().toLowerCase() === targetKey
          );
          if (setupIdx !== -1 && Array.isArray(state.setup.teamMembers?.[setupIdx])) {
            pushClean(state.setup.teamMembers[setupIdx]);
            matchedSetup = true;
          }
        }
        if (!matchedSetup) {
          const gameIdx = (allGameTeams || []).findIndex(
            (t) => String(t?.name || "").trim().toLowerCase() === targetKey
          );
          if (gameIdx !== -1 && Array.isArray(state.setup.teamMembers?.[gameIdx])) {
            pushClean(state.setup.teamMembers[gameIdx]);
          }
        }
      }

      return {
        teamName: String(team?.name || "").trim(),
        members: teamMembers,
      };
    });
  }

  function resolveChampionMembers(champTeams, allGameTeams = []) {
    const out = [];
    const seen = new Set();
    resolveChampionTeamGroups(champTeams, allGameTeams).forEach((group) => {
      group.members.forEach((name) => {
        const key = name.toLowerCase();
        if (seen.has(key)) return;
        seen.add(key);
        out.push(name);
      });
    });
    return out;
  }

  function buildChampionTrophyHtml({
    teamLabel,
    members = [],
    teamGroups = [],
    score = 0,
    isTie = false,
    isIndividualMode = false,
    individualWinners = [],
    hidePlaqueInitially = false,
  }) {
    const baseTeam = (teamLabel || "CHAMPION").trim().toUpperCase();
    const cleanMembers = (members || [])
      .map((m) => String(m || "").trim().toUpperCase())
      .filter(Boolean);
    const cleanIndividualWinners = (individualWinners || [])
      .map((w) => String(w || "").trim().toUpperCase())
      .filter(Boolean);
    const soloPlayerName = cleanIndividualWinners[0] || cleanMembers[0] || baseTeam;
    const isIndividualSolo = Boolean(isIndividualMode && !isTie);
    const isIndividualMultiWinner = Boolean(isIndividualMode && isTie && cleanIndividualWinners.length > 1);
    const rawTeam = isIndividualMultiWinner
      ? "CHAMPIONS"
      : isIndividualSolo
      ? "CHAMPION"
      : baseTeam;
    const effectiveMembers = isIndividualMultiWinner
      ? cleanIndividualWinners
      : isIndividualSolo
      ? [soloPlayerName]
      : cleanMembers;
    const populatedGroups = (teamGroups || [])
      .map((g) => ({
        teamName: String(g?.teamName || "").trim().toUpperCase(),
        members: (g?.members || [])
          .map((m) => String(m || "").trim().toUpperCase())
          .filter(Boolean),
      }))
      .filter((g) => g.members.length > 0);
    const useTieColumns = Boolean(!isIndividualMode && isTie && populatedGroups.length > 1);

    // Safe inner engraving box inside the brass plate on champion_trophy.png (x: 345..655, y: 806..862)
    const maxSafeWidth = 304;
    const fontStack = "'Copperplate', 'Palatino Linotype', 'Book Antiqua', Georgia, serif";
    const renderEngravedText = (text, y, size, weight, tracking, inkColor, x = 500) => `
      <text x="${x}" y="${y}" text-anchor="middle" font-family="${fontStack}" font-size="${size}" font-weight="${weight}" letter-spacing="${tracking}" fill="#fff7d6" fill-opacity="0.6" transform="translate(0.9, 1.1)">${escapeHtml(text)}</text>
      <text x="${x}" y="${y}" text-anchor="middle" font-family="${fontStack}" font-size="${size}" font-weight="${weight}" letter-spacing="${tracking}" fill="${inkColor}">${escapeHtml(text)}</text>
    `;

    let twoSubLines = false;
    let subMarkup = "";

    if (useTieColumns) {
      const colLinesList = populatedGroups.map((g) => {
        if (g.members.length <= 2) {
          return [g.members.join(" • ")];
        }
        const mid = Math.ceil(g.members.length / 2);
        return [
          g.members.slice(0, mid).join(" • "),
          g.members.slice(mid).join(" • "),
        ];
      });
      twoSubLines = colLinesList.some((lines) => lines.length > 1);
      const colCount = colLinesList.length;
      const colGap = 14;
      const colWidth = (maxSafeWidth - colGap * (colCount - 1)) / colCount;
      const longestColLine = Math.max(
        ...colLinesList.flat().map((l) => l.length),
        1
      );
      const subMaxFont = twoSubLines ? 12.2 : 14.5;
      const subFontSize = Math.max(
        7.8,
        Math.min(subMaxFont, Number((colWidth / Math.max(longestColLine * 0.76, 1)).toFixed(1)))
      );

      subMarkup = colLinesList
        .map((lines, cIdx) => {
          const cx = Number(
            (500 - maxSafeWidth / 2 + cIdx * (colWidth + colGap) + colWidth / 2).toFixed(1)
          );
          if (lines.length > 1) {
            return (
              renderEngravedText(lines[0], 844, subFontSize, 700, 0.8, "#2f1703", cx) +
              renderEngravedText(lines[1], 858, subFontSize, 700, 0.8, "#2f1703", cx)
            );
          }
          const singleY = twoSubLines ? 851 : 854;
          return renderEngravedText(lines[0], singleY, subFontSize, 700, 0.9, "#2f1703", cx);
        })
        .join("");
    } else {
      let subLines = [];
      if (effectiveMembers.length > 0) {
        const joined = effectiveMembers.join(" • ");
        if (joined.length <= 24 || effectiveMembers.length <= 2) {
          subLines = [joined];
        } else {
          const mid = Math.ceil(effectiveMembers.length / 2);
          subLines = [
            effectiveMembers.slice(0, mid).join(" • "),
            effectiveMembers.slice(mid).join(" • "),
          ];
        }
      } else {
        subLines = [`${isTie ? "CO-CHAMPIONS" : "CHAMPION"} • ${score} PTS`];
      }

      twoSubLines = subLines.length > 1;
      const longestSub = Math.max(...subLines.map((l) => l.length), 1);
      const subMaxFont = twoSubLines ? 13.2 : 16.5;
      const subFontSize = Math.max(
        9.2,
        Math.min(subMaxFont, Number((maxSafeWidth / Math.max(longestSub * 0.76, 1)).toFixed(1)))
      );
      subMarkup = twoSubLines
        ? renderEngravedText(subLines[0], 844, subFontSize, 700, 1.1, "#2f1703") +
          renderEngravedText(subLines[1], 858, subFontSize, 700, 1.1, "#2f1703")
        : renderEngravedText(subLines[0], 854, subFontSize, 700, 1.3, "#2f1703");
    }

    const teamMaxFont = twoSubLines ? 23.5 : 28;
    const teamFontSize = Math.max(
      12.5,
      Math.min(teamMaxFont, Number((maxSafeWidth / Math.max(rawTeam.length * 0.80, 1)).toFixed(1)))
    );
    const teamY = twoSubLines ? 823 : 828;
    const dividerY = twoSubLines ? 831 : 838;

    return `
      <div
        id="champion-trophy-stage"
        class="champion-trophy-stage"
        role="button"
        tabindex="0"
        title="Click to inspect engraved championship plaque"
        aria-label="Trivia Royale Championship Trophy engraved for ${escapeHtml(teamLabel)} — click to view plaque close-up"
      >
        <img
          class="champion-trophy-img"
          src="/assets/images/ui/champion_trophy.png?v=1"
          alt="Trivia Royale Championship Trophy"
        />
        <div id="champion-trophy-plaque-target" class="champion-trophy-plaque-target" aria-hidden="true"></div>
        <svg
          id="champion-trophy-plaque-svg"
          class="champion-trophy-plaque-svg ${hidePlaqueInitially ? "plaque-hidden" : ""}"
          viewBox="0 0 1000 1000"
          aria-hidden="true"
        >
          ${renderEngravedText(rawTeam, teamY, teamFontSize, 900, 1.5, "#220f02")}
          <line x1="378" y1="${dividerY}" x2="622" y2="${dividerY}" stroke="#593307" stroke-opacity="0.52" stroke-width="1.4" />
          <polygon points="500,${dividerY - 3.2} 504,${dividerY} 500,${dividerY + 3.2} 496,${dividerY}" fill="#593307" fill-opacity="0.72" />
          ${subMarkup}
        </svg>
        <span class="champion-trophy-zoom-cue" aria-hidden="true">🔍 View Plaque</span>
      </div>
    `;
  }

  function populatePlaqueMacroDom(plaqueData, { instant = false } = {}) {
    const yearEl = $("plaque-macro-year");
    const teamEl = $("plaque-macro-team");
    const dividerEl = $("plaque-macro-divider");
    const membersEl = $("plaque-macro-members");
    const sheenEl = $("plaque-macro-sheen");
    if (!yearEl || !teamEl || !dividerEl || !membersEl) {
      return { teamChars: [], memberGroups: [] };
    }

    const year = new Date().getFullYear();
    const isIndividualMode = Boolean(plaqueData?.isIndividualMode);
    const isTie = Boolean(plaqueData?.isTie);
    const baseTeam = (plaqueData?.teamLabel || "CHAMPION").trim().toUpperCase();
    const rawMembers = (plaqueData?.members || [])
      .map((m) => String(m || "").trim().toUpperCase())
      .filter(Boolean);
    const cleanIndividualWinners = (plaqueData?.individualWinners || [])
      .map((w) => String(w || "").trim().toUpperCase())
      .filter(Boolean);
    const soloPlayerName = cleanIndividualWinners[0] || rawMembers[0] || baseTeam;
    const isIndividualSolo = Boolean(isIndividualMode && !isTie);
    const isIndividualMultiWinner = Boolean(isIndividualMode && isTie && cleanIndividualWinners.length > 1);
    const rawTeam = isIndividualMultiWinner
      ? "CHAMPIONS"
      : isIndividualSolo
      ? "CHAMPION"
      : baseTeam;
    const cleanMembers = isIndividualMultiWinner
      ? cleanIndividualWinners
      : isIndividualSolo
      ? [soloPlayerName]
      : rawMembers;
    const hasMembers = cleanMembers.length > 0;
    const displayTokens = hasMembers
      ? cleanMembers
      : [`${isTie ? "CO-CHAMPIONS" : "CHAMPION"} • ${plaqueData?.score ?? 0} PTS`];

    yearEl.textContent = `TRIVIA ROYALE • ${year}`;
    yearEl.classList.toggle("etched", instant);

    teamEl.innerHTML = "";
    teamEl.classList.toggle("medium-name", rawTeam.length >= 13 && rawTeam.length <= 17);
    teamEl.classList.toggle("long-name", rawTeam.length >= 18 && rawTeam.length <= 24);
    teamEl.classList.toggle("very-long-name", rawTeam.length > 24);
    const teamChars = [];
    const teamWords = rawTeam.split(/\s+/).filter(Boolean);
    for (const word of teamWords) {
      const wordSpan = document.createElement("span");
      wordSpan.className = "plaque-team-word";
      for (const ch of word) {
        const span = document.createElement("span");
        span.className = instant ? "plaque-ch etched-instant" : "plaque-ch";
        span.textContent = ch;
        teamChars.push(span);
        wordSpan.appendChild(span);
      }
      teamEl.appendChild(wordSpan);
    }

    dividerEl.classList.toggle("etched", instant);

    const populatedGroups = (plaqueData?.teamGroups || [])
      .map((g) => ({
        teamName: String(g?.teamName || "").trim().toUpperCase(),
        members: (g?.members || [])
          .map((m) => String(m || "").trim().toUpperCase())
          .filter(Boolean),
      }))
      .filter((g) => g.members.length > 0);
    const useTieColumns = Boolean(plaqueData?.isTie && populatedGroups.length > 1);

    membersEl.innerHTML = "";
    membersEl.classList.toggle("many-members", cleanMembers.length >= 4);
    membersEl.classList.toggle("tie-columns", useTieColumns);
    membersEl.classList.toggle("tie-cols-3plus", useTieColumns && populatedGroups.length >= 3);
    if (useTieColumns) {
      membersEl.style.setProperty("--plaque-tie-cols", String(populatedGroups.length));
    } else {
      membersEl.style.removeProperty("--plaque-tie-cols");
    }

    const memberGroups = [];
    const appendMemberToken = (container, token, withLeadingSep) => {
      let sepEl = null;
      if (withLeadingSep) {
        sepEl = document.createElement("span");
        sepEl.className = instant ? "plaque-member-sep etched" : "plaque-member-sep";
        sepEl.textContent = "•";
        container.appendChild(sepEl);
      }
      const groupSpan = document.createElement("span");
      groupSpan.className = "plaque-member-token";
      const chars = [];
      for (const ch of token) {
        const span = document.createElement("span");
        if (ch === " ") {
          span.className = "plaque-ch space";
          span.innerHTML = "&nbsp;";
        } else {
          span.className = instant ? "plaque-ch etched-instant" : "plaque-ch";
          span.textContent = ch;
          chars.push(span);
        }
        groupSpan.appendChild(span);
      }
      container.appendChild(groupSpan);
      memberGroups.push({ sepEl, chars });
    };

    if (useTieColumns) {
      populatedGroups.forEach((group) => {
        const colEl = document.createElement("div");
        colEl.className = "plaque-member-team-col";
        for (let i = 0; i < group.members.length; i += 2) {
          const rowMembers = group.members.slice(i, i + 2);
          const rowEl = document.createElement("div");
          rowEl.className = "plaque-member-row";
          rowMembers.forEach((memberName, mIdx) => {
            appendMemberToken(rowEl, memberName, mIdx > 0);
          });
          colEl.appendChild(rowEl);
        }
        membersEl.appendChild(colEl);
      });
    } else {
      displayTokens.forEach((token, tIdx) => {
        appendMemberToken(membersEl, token, hasMembers && tIdx > 0);
      });
    }

    if (sheenEl) {
      sheenEl.classList.remove("sweep");
    }
    return { teamChars, memberGroups };
  }

  function mountRestingTrophyPlaque({ withGlint = false } = {}) {
    const svgEl = $("champion-trophy-plaque-svg");
    if (svgEl) svgEl.classList.remove("plaque-hidden");
    const stageEl = $("champion-trophy-stage");
    if (stageEl && withGlint) {
      stageEl.classList.remove("plaque-just-mounted");
      void stageEl.offsetWidth;
      stageEl.classList.add("plaque-just-mounted");
    }
  }

  const plaqueSparkState = {
    canvas: null,
    ctx: null,
    rafId: null,
    lastTs: 0,
    sparks: [],
    chips: [],
    flashes: [],
    smokes: [],
  };

  function ensurePlaqueSparkCanvas() {
    const overlay = $("overlay-plaque-ceremony");
    if (!overlay) return null;
    let canvas = $("plaque-sparks-canvas");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.id = "plaque-sparks-canvas";
      canvas.className = "plaque-sparks-canvas";
      canvas.setAttribute("aria-hidden", "true");
      overlay.appendChild(canvas);
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    plaqueSparkState.canvas = canvas;
    plaqueSparkState.ctx = ctx;
    return ctx;
  }

  function stopPlaqueSparks() {
    if (plaqueSparkState.rafId) {
      cancelAnimationFrame(plaqueSparkState.rafId);
      plaqueSparkState.rafId = null;
    }
    plaqueSparkState.lastTs = 0;
    plaqueSparkState.sparks.length = 0;
    plaqueSparkState.chips.length = 0;
    plaqueSparkState.flashes.length = 0;
    plaqueSparkState.smokes.length = 0;
    if (plaqueSparkState.ctx && plaqueSparkState.canvas) {
      plaqueSparkState.ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  function runPlaqueSparkLoop(ts) {
    const ctx = plaqueSparkState.ctx;
    if (!ctx) {
      plaqueSparkState.rafId = null;
      return;
    }
    const dt = plaqueSparkState.lastTs
      ? Math.min(0.05, (ts - plaqueSparkState.lastTs) / 1000)
      : 0.016;
    plaqueSparkState.lastTs = ts;

    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    // Subtle rising heat wisps
    ctx.save();
    for (let i = plaqueSparkState.smokes.length - 1; i >= 0; i--) {
      const s = plaqueSparkState.smokes[i];
      s.age += dt;
      if (s.age >= s.life) {
        plaqueSparkState.smokes.splice(i, 1);
        continue;
      }
      const p = s.age / s.life;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.r += 18 * dt;
      const alpha = (1 - p) * 0.16;
      const grad = ctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, s.r);
      grad.addColorStop(0, `rgba(255, 236, 179, ${alpha.toFixed(3)})`);
      grad.addColorStop(1, "rgba(255, 236, 179, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Flying metallic brass chips/shavings
    ctx.save();
    for (let i = plaqueSparkState.chips.length - 1; i >= 0; i--) {
      const c = plaqueSparkState.chips[i];
      c.age += dt;
      if (c.age >= c.life) {
        plaqueSparkState.chips.splice(i, 1);
        continue;
      }
      c.vy += 680 * dt;
      c.vx *= 1 - 0.55 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.rot += c.vrot * dt;
      const alpha = Math.max(0, 1 - Math.pow(c.age / c.life, 1.8));
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.fillStyle = "rgba(255, 252, 224, 0.85)";
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, Math.max(1, c.h * 0.35));
      ctx.restore();
    }
    ctx.restore();

    // Additive incandescent sparks & hot cutting-point flashes
    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    for (let i = plaqueSparkState.flashes.length - 1; i >= 0; i--) {
      const f = plaqueSparkState.flashes[i];
      f.age += dt;
      if (f.age >= f.life) {
        plaqueSparkState.flashes.splice(i, 1);
        continue;
      }
      const p = f.age / f.life;
      const radius = f.maxR * (0.45 + 0.55 * (1 - p));
      const alpha = (1 - p) * f.alpha;
      const grad = ctx.createRadialGradient(f.x, f.y, 0.5, f.x, f.y, radius);
      grad.addColorStop(0, `rgba(255, 255, 255, ${alpha.toFixed(3)})`);
      grad.addColorStop(0.28, `rgba(254, 240, 138, ${(alpha * 0.92).toFixed(3)})`);
      grad.addColorStop(0.62, `rgba(251, 146, 60, ${(alpha * 0.48).toFixed(3)})`);
      grad.addColorStop(1, "rgba(234, 88, 12, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(f.x, f.y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.lineCap = "round";
    for (let i = plaqueSparkState.sparks.length - 1; i >= 0; i--) {
      const sp = plaqueSparkState.sparks[i];
      sp.age += dt;
      if (sp.age >= sp.life) {
        plaqueSparkState.sparks.splice(i, 1);
        continue;
      }
      const prevX = sp.x;
      const prevY = sp.y;
      sp.vy += sp.gravity * dt;
      sp.vx *= 1 - sp.drag * dt;
      sp.vy *= 1 - sp.drag * 0.45 * dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;

      const p = sp.age / sp.life;
      const alpha = Math.max(0, 1 - p * p);
      // Tail stretches slightly behind current velocity for streaking spark look
      const tailX = prevX - sp.vx * 0.018;
      const tailY = prevY - sp.vy * 0.018;

      ctx.strokeStyle =
        p < 0.25
          ? `rgba(255, 255, 255, ${alpha.toFixed(3)})`
          : p < 0.6
          ? `rgba(254, 240, 138, ${alpha.toFixed(3)})`
          : `rgba(251, 146, 60, ${(alpha * 0.9).toFixed(3)})`;
      ctx.lineWidth = Math.max(0.8, sp.width * (1 - p * 0.45));
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(sp.x, sp.y);
      ctx.stroke();
    }
    ctx.restore();

    if (
      plaqueSparkState.sparks.length > 0 ||
      plaqueSparkState.chips.length > 0 ||
      plaqueSparkState.flashes.length > 0 ||
      plaqueSparkState.smokes.length > 0
    ) {
      plaqueSparkState.rafId = requestAnimationFrame(runPlaqueSparkLoop);
    } else {
      plaqueSparkState.rafId = null;
      plaqueSparkState.lastTs = 0;
    }
  }

  function emitPlaqueSparksAt(x, y, { intensity = 1, jitterX = 6, jitterY = 6 } = {}) {
    const ctx = ensurePlaqueSparkCanvas();
    if (!ctx) return;

    const sparkCount = Math.max(6, Math.round(16 * intensity));
    const chipCount = Math.max(2, Math.round(5 * intensity));

    plaqueSparkState.flashes.push({
      x: x + (Math.random() - 0.5) * 4,
      y: y + (Math.random() - 0.5) * 4,
      age: 0,
      life: 0.14 + Math.random() * 0.07,
      maxR: 26 + 18 * intensity,
      alpha: Math.min(1, 0.85 + 0.15 * intensity),
    });

    plaqueSparkState.smokes.push({
      x: x + (Math.random() - 0.5) * jitterX,
      y: y + (Math.random() - 0.5) * jitterY,
      vx: (Math.random() - 0.5) * 24,
      vy: -28 - Math.random() * 26,
      r: 8 + Math.random() * 6,
      age: 0,
      life: 0.42 + Math.random() * 0.24,
    });

    for (let i = 0; i < sparkCount; i++) {
      // Bias slightly upward and outward like a rotary burr throwing sparks
      const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 1.65;
      const speed = (150 + Math.random() * 340) * (0.75 + 0.35 * intensity);
      plaqueSparkState.sparks.push({
        x: x + (Math.random() - 0.5) * jitterX,
        y: y + (Math.random() - 0.5) * jitterY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        gravity: 560 + Math.random() * 280,
        drag: 1.4 + Math.random() * 1.2,
        width: 1.4 + Math.random() * 1.9,
        age: 0,
        life: 0.28 + Math.random() * 0.38,
      });
    }

    const chipColors = ["#fde68a", "#f59e0b", "#d97706", "#b45309"];
    for (let i = 0; i < chipCount; i++) {
      const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 1.4;
      const speed = (90 + Math.random() * 210) * (0.8 + 0.25 * intensity);
      plaqueSparkState.chips.push({
        x: x + (Math.random() - 0.5) * jitterX,
        y: y + (Math.random() - 0.5) * jitterY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        w: 2.8 + Math.random() * 3.4,
        h: 1.5 + Math.random() * 2.2,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 18,
        color: chipColors[i % chipColors.length],
        age: 0,
        life: 0.42 + Math.random() * 0.35,
      });
    }

    if (!plaqueSparkState.rafId) {
      plaqueSparkState.lastTs = 0;
      plaqueSparkState.rafId = requestAnimationFrame(runPlaqueSparkLoop);
    }
  }

  function emitPlaqueSparksForElement(el, opts = {}) {
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect || (rect.width === 0 && rect.height === 0)) return;
    const cx = rect.left + rect.width * (0.45 + Math.random() * 0.2);
    const cy = rect.top + rect.height * (0.42 + Math.random() * 0.22);
    emitPlaqueSparksAt(cx, cy, {
      ...opts,
      jitterX: Math.max(4, rect.width * 0.35),
      jitterY: Math.max(4, rect.height * 0.3),
    });
  }

  function triggerPlaqueEngraveJolt(card) {
    if (!card) return;
    card.classList.remove("engraving-jolt");
    void card.offsetWidth;
    card.classList.add("engraving-jolt");
  }

  function stopPlaqueCeremony({ mountResting = true } = {}) {
    state.plaqueCeremonyRunId += 1;
    state.plaqueCeremonyActive = false;
    stopPlaqueSparks();
    const overlay = $("overlay-plaque-ceremony");
    const card = $("plaque-macro-card");
    const sheenEl = $("plaque-macro-sheen");
    const hintEl = $("plaque-macro-hint");
    if (overlay) {
      overlay.classList.add("hidden");
      overlay.classList.remove("ceremony-landing");
    }
    if (card) {
      card.classList.remove("plaque-enter", "engraving-jolt");
      card.style.transition = "";
      card.style.transform = "";
      card.style.opacity = "";
    }
    if (sheenEl) sheenEl.classList.remove("sweep");
    if (hintEl) hintEl.classList.add("hidden");
    if (mountResting) {
      mountRestingTrophyPlaque({ withGlint: false });
    }
  }

  function openPlaqueInspectModal() {
    if (!state.currentPlaqueData) return;
    stopPlaqueCeremony({ mountResting: true });
    const overlay = $("overlay-plaque-ceremony");
    const card = $("plaque-macro-card");
    const sheenEl = $("plaque-macro-sheen");
    const hintEl = $("plaque-macro-hint");
    if (!overlay || !card) return;

    audio.playSfx("button_click");
    populatePlaqueMacroDom(state.currentPlaqueData, { instant: true });
    if (hintEl) hintEl.classList.remove("hidden");
    card.style.transition = "";
    card.style.transform = "";
    card.style.opacity = "";
    overlay.classList.remove("ceremony-landing");
    overlay.classList.remove("hidden");
    card.classList.remove("plaque-enter");
    void card.offsetWidth;
    card.classList.add("plaque-enter");
    if (sheenEl) {
      sheenEl.classList.remove("sweep");
      void sheenEl.offsetWidth;
      sheenEl.classList.add("sweep");
    }
    state.plaqueCeremonyActive = true;
  }

  async function runPlaqueCeremony(plaqueData) {
    const overlay = $("overlay-plaque-ceremony");
    const card = $("plaque-macro-card");
    const yearEl = $("plaque-macro-year");
    const dividerEl = $("plaque-macro-divider");
    const sheenEl = $("plaque-macro-sheen");
    const hintEl = $("plaque-macro-hint");
    if (!overlay || !card) {
      mountRestingTrophyPlaque({ withGlint: false });
      return;
    }

    stopPlaqueCeremony({ mountResting: false });
    const runId = ++state.plaqueCeremonyRunId;
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    const aborted = () =>
      state.plaqueCeremonyRunId !== runId ||
      !$("screen-winner")?.classList.contains("active");

    // 1. Let the full Champion screen & blank trophy land for ~1.05s
    await wait(1050);
    if (aborted()) return;

    // 2. Show large blank brushed-brass plaque in center stage
    const { teamChars, memberGroups } = populatePlaqueMacroDom(plaqueData, { instant: false });
    if (hintEl) hintEl.classList.add("hidden");
    card.style.transition = "";
    card.style.transform = "";
    card.style.opacity = "";
    overlay.classList.remove("ceremony-landing");
    overlay.classList.remove("hidden");
    card.classList.remove("plaque-enter");
    void card.offsetWidth;
    card.classList.add("plaque-enter");
    state.plaqueCeremonyActive = true;

    await wait(440);
    if (aborted()) return;

    // 3. Etch header + engrave Team Name briskly with flying sparks
    if (yearEl) {
      yearEl.classList.add("etched");
      emitPlaqueSparksForElement(yearEl, { intensity: 0.75 });
    }
    audio.playSfx("engrave_line", { gain: 0.72 });
    await wait(220);
    if (aborted()) return;

    const teamCharDelayMs =
      teamChars.length > 18 ? Math.max(42, Math.round(1150 / teamChars.length)) : 65;
    for (const chEl of teamChars) {
      if (aborted()) return;
      chEl.classList.add("drop-in");
      emitPlaqueSparksForElement(chEl, { intensity: 0.9 });
      audio.playSfx("engrave_stroke", { gain: 0.80 });
      await wait(teamCharDelayMs);
    }

    await wait(220);
    if (aborted()) return;
    if (dividerEl) {
      dividerEl.classList.add("etched");
      audio.playSfx("engrave_line", { gain: 0.78 });
      const dRect = dividerEl.getBoundingClientRect();
      if (dRect.width > 0) {
        for (let step = 0; step < 4; step++) {
          if (aborted()) return;
          const sx = dRect.left + dRect.width * (0.15 + step * 0.23);
          const sy = dRect.top + dRect.height * 0.5;
          emitPlaqueSparksAt(sx, sy, { intensity: 0.85, jitterX: 10, jitterY: 4 });
          await wait(55);
        }
      }
    }
    await wait(260);
    if (aborted()) return;

    // 4. Engrave each player name slowly & dramatically, letter-by-letter with heavy sparks
    const totalMemberChars = memberGroups.reduce((sum, g) => sum + g.chars.length, 0);
    const memberCharDelayMs =
      totalMemberChars > 34 ? Math.max(270, Math.round(14800 / totalMemberChars)) : 450;
    for (let gIdx = 0; gIdx < memberGroups.length; gIdx++) {
      if (aborted()) return;
      const group = memberGroups[gIdx];
      if (group.sepEl) {
        group.sepEl.classList.add("etched");
        emitPlaqueSparksForElement(group.sepEl, { intensity: 1.0 });
        audio.playSfx("engrave_dot", { gain: 0.76 });
        await wait(280);
        if (aborted()) return;
      }
      for (const chEl of group.chars) {
        if (aborted()) return;
        chEl.classList.add("drop-in");
        emitPlaqueSparksForElement(chEl, { intensity: 1.35 });
        triggerPlaqueEngraveJolt(card);
        audio.playSfx("engrave_stroke", { gain: 0.92 });
        await wait(memberCharDelayMs);
      }
      if (gIdx < memberGroups.length - 1) {
        await wait(420);
      }
    }

    await wait(340);
    if (aborted()) return;

    // 5. Diagonal golden polish sheen + readable victory hold
    if (sheenEl) {
      sheenEl.classList.remove("sweep");
      void sheenEl.offsetWidth;
      sheenEl.classList.add("sweep");
      audio.playSfx("engrave_finish", { gain: 0.76 });
    }
    await wait(1850);
    if (aborted()) return;

    // 6. Drop the large engraved plaque straight onto the trophy pedestal
    const targetEl = $("champion-trophy-plaque-target");
    card.classList.remove("plaque-enter");
    if (targetEl) {
      const zoom = getBodyCssZoom();
      const cardRect = card.getBoundingClientRect();
      const targetRect = targetEl.getBoundingClientRect();
      const dx = (targetRect.left + targetRect.width / 2 - (cardRect.left + cardRect.width / 2)) / zoom;
      const dy = (targetRect.top + targetRect.height / 2 - (cardRect.top + cardRect.height / 2)) / zoom;
      const scale = Math.max(
        0.15,
        Math.min(0.45, targetRect.width / Math.max(cardRect.width, 1))
      );
      overlay.classList.add("ceremony-landing");
      card.style.transition =
        "transform 0.72s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.24s ease 0.52s";
      void card.offsetWidth;
      card.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
      card.style.opacity = "0.18";
      await wait(660);
      if (aborted()) return;
      mountRestingTrophyPlaque({ withGlint: true });
      await wait(120);
      if (aborted()) return;
    } else {
      mountRestingTrophyPlaque({ withGlint: true });
    }

    stopPlaqueCeremony({ mountResting: true });
    startWinnerStageCameo();
  }

  function renderWinnerScreen() {
    const gs = state.game;
    audio.stopMusic();

    const winners = gs.winners || [];
    let finaleSpeech = "What a match! Congratulations to everyone!";
    if (gs.is_tie && winners.length > 1) {
      const names = formatSpokenList(winners.map((w) => w.name));
      $("winner-kicker").textContent = "CO-CHAMPIONS CROWNED";
      $("winner-headline").textContent = `Tie: ${winners.map((w) => w.name).join(" & ")} (${winners[0].score} pts)!`;
      finaleSpeech = hostLine("winnerTie", { winners: names, score: winners[0].score });
    } else if (winners.length === 1) {
      $("winner-kicker").textContent = "TRIVIA ROYALE CHAMPION";
      $("winner-headline").textContent = `${winners[0].name} Wins with ${winners[0].score} pts!`;
      finaleSpeech = hostLine("winnerSingle", {
        winner: winners[0].name,
        score: winners[0].score,
      });
    } else {
      $("winner-headline").textContent = "Game Complete!";
    }

    audio.speak(finaleSpeech, {
      onDone: () => {
        if (state.game?.phase === "winner") {
          audio.playWinnerTheme();
        }
      },
    });

    const sorted = [...gs.teams].sort((a, b) => b.score - a.score);
    const topScore = sorted.length ? sorted[0].score : 0;
    const champTeams = winners.length ? winners : sorted.slice(0, 1);
    const runnerUps = sorted.filter((t) => t.score < topScore);

    const heroWrap = $("winner-champion-hero");
    if (heroWrap && champTeams.length > 0) {
      const primaryChamp = champTeams[0];
      const isTie = Boolean(gs.is_tie && champTeams.length > 1);
      const trophyTeamLabel = isTie
        ? champTeams.map((c) => c.name).join(" & ")
        : primaryChamp.name;
      const trophyTeamGroups = resolveChampionTeamGroups(champTeams, gs.teams);
      const trophyMembers = resolveChampionMembers(champTeams, gs.teams);
      const isIndividualMode = !isTeamMode();
      const individualWinners = isIndividualMode
        ? champTeams.map((c) => String(c?.name || "").trim()).filter(Boolean)
        : [];
      const plaqueData = {
        teamLabel: trophyTeamLabel,
        members: trophyMembers,
        teamGroups: trophyTeamGroups,
        score: primaryChamp.score,
        isTie,
        isIndividualMode,
        individualWinners,
      };
      state.currentPlaqueData = plaqueData;
      const trophyHtml = buildChampionTrophyHtml({
        ...plaqueData,
        hidePlaqueInitially: true,
      });

      const avatarsHtml = champTeams
        .map(
          (c) => `
            <img
              class="champion-hero-avatar"
              src="${getTeamIconUrl(c.name, false)}"
              alt="${escapeHtml(c.name)}"
              data-team-avatar="${escapeHtml(c.name)}"
              title="Click to zoom mascot"
            />
          `
        )
        .join("");

      const statsLine = isTie
        ? `${champTeams.length}-Way Tie • ${primaryChamp.score} pts each`
        : `Accuracy: ${primaryChamp.accuracy}% • Best Streak: ${primaryChamp.best_streak}`;

      heroWrap.innerHTML = `
        <div class="champion-hero-card">
          <div class="champion-trophy-col">${trophyHtml}</div>
          <div class="champion-identity-col">
            <div class="champion-medal-badge" aria-hidden="true">🥇</div>
            <div class="champion-hero-avatars ${isTie ? "tie-avatars" : ""}">${avatarsHtml}</div>
            <div class="champion-hero-name">${escapeHtml(trophyTeamLabel)}</div>
            <div class="champion-hero-score">${primaryChamp.score} pts</div>
            <div class="champion-hero-stats">${escapeHtml(statsLine)}</div>
          </div>
        </div>
      `;
      heroWrap.querySelectorAll(".champion-hero-avatar").forEach((img) => {
        img.addEventListener("click", () => {
          openMascotZoom(img.dataset.teamAvatar || "", img.src);
        });
      });
      const trophyStage = $("champion-trophy-stage");
      if (trophyStage) {
        trophyStage.addEventListener("click", openPlaqueInspectModal);
        trophyStage.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openPlaqueInspectModal();
          }
        });
      }
      heroWrap.classList.remove("hidden");
      stopWinnerStageCameo();
      runPlaqueCeremony(plaqueData);
    } else if (heroWrap) {
      state.currentPlaqueData = null;
      stopPlaqueCeremony({ mountResting: false });
      heroWrap.innerHTML = "";
      heroWrap.classList.add("hidden");
      startWinnerStageCameo();
    }

    const podium = $("winner-podium");
    podium.classList.remove("podium-teams-3", "podium-teams-4", "podium-teams-5-6");
    if (runnerUps.length === 0) {
      podium.innerHTML = "";
      podium.classList.add("hidden");
    } else {
      podium.classList.remove("hidden");
      const baseRankOffset = champTeams.length;
      let prevScore = null;
      let prevRank = baseRankOffset;
      podium.innerHTML = runnerUps
        .map((t, idx) => {
          const rank = prevScore !== null && t.score === prevScore ? prevRank : baseRankOffset + idx + 1;
          prevScore = t.score;
          prevRank = rank;
          const medal = rank === 2 ? "🥈" : rank === 3 ? "🥉" : `#${rank}`;
          return `
            <div class="runnerup-card">
              <div class="runnerup-medal">${medal}</div>
              <img class="runnerup-avatar" src="${getTeamIconUrl(t.name, false)}" alt="${escapeHtml(t.name)}" data-team-avatar="${escapeHtml(t.name)}" title="Click to zoom mascot" />
              <div class="runnerup-name">${escapeHtml(t.name)}</div>
              <div class="runnerup-score">${t.score} pts</div>
              <div class="runnerup-stats">Accuracy: ${t.accuracy}% • Best Streak: ${t.best_streak}</div>
            </div>
          `;
        })
        .join("");
      podium.querySelectorAll(".runnerup-avatar").forEach((img) => {
        img.addEventListener("click", () => {
          openMascotZoom(img.dataset.teamAvatar || "", img.src);
        });
      });
    }

    launchConfetti();
  }

  function launchConfetti() {
    const canvas = $("confetti-canvas");
    const ctx = canvas.getContext("2d");
    const getSize = () => ({
      w: Math.max(1, canvas.clientWidth || window.innerWidth),
      h: Math.max(1, canvas.clientHeight || window.innerHeight),
    });
    const initSize = getSize();
    canvas.width = initSize.w;
    canvas.height = initSize.h;
    const palette = ["#fbbf24", "#38bdf8", "#e879f9", "#22c55e", "#f97316", "#ffffff"];

    // Offscreen layer + heightmap so fallen confetti collects naturally along the bottom edge
    const BIN_W = 14;
    const pileCanvas = document.createElement("canvas");
    let pileCtx = null;
    let pileHeights = [];
    const resetPile = () => {
      pileCanvas.width = canvas.width;
      pileCanvas.height = canvas.height;
      pileCtx = pileCanvas.getContext("2d");
      if (pileCtx) pileCtx.clearRect(0, 0, pileCanvas.width, pileCanvas.height);
      pileHeights = new Array(Math.max(1, Math.ceil(canvas.width / BIN_W))).fill(0);
    };
    resetPile();

    const pieces = Array.from({ length: 130 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * -canvas.height,
      w: 6 + Math.random() * 8,
      h: 4 + Math.random() * 6,
      vx: (Math.random() - 0.5) * 2.5,
      vy: 2 + Math.random() * 4,
      color: palette[Math.floor(Math.random() * palette.length)],
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.14,
    }));

    winnerConfettiFloor.sweep = (prevX, currX, dir, sweepRadius = 48) => {
      if (!pileHeights.length) return 0;
      const hasPrev = typeof prevX === "number" && Number.isFinite(prevX);
      const minX = Math.max(
        0,
        hasPrev ? Math.min(prevX, currX) - sweepRadius * 0.35 : currX - sweepRadius
      );
      const maxX = Math.min(
        canvas.width,
        hasPrev ? Math.max(prevX, currX) + sweepRadius * 0.85 : currX + sweepRadius
      );
      if (maxX <= minX) return 0;
      const startBin = Math.max(0, Math.floor(minX / BIN_W));
      const endBin = Math.min(pileHeights.length - 1, Math.floor(maxX / BIN_W));
      let collected = 0;
      for (let b = startBin; b <= endBin; b++) {
        if (pileHeights[b] > 0) {
          collected += pileHeights[b];
          pileHeights[b] = 0;
        }
      }
      if (pileCtx && endBin >= startBin) {
        const curMaxPileH = Math.min(72, canvas.height * 0.09);
        const stripX = startBin * BIN_W;
        const stripW = (endBin - startBin + 1) * BIN_W;
        pileCtx.clearRect(
          stripX,
          Math.max(0, canvas.height - curMaxPileH - 20),
          stripW,
          curMaxPileH + 24
        );
      }
      const curMaxPileH = Math.min(72, canvas.height * 0.09);
      for (const p of pieces) {
        if (p.y >= canvas.height - curMaxPileH - 55 && Math.abs(p.x - currX) <= sweepRadius * 1.4) {
          p.x += dir * (4 + Math.random() * 6);
          p.y -= 3 + Math.random() * 5;
          p.vrot += dir * 0.08;
        }
      }
      return collected;
    };

    cancelAnimationFrame(state.confettiId);
    const tick = () => {
      if (!$("screen-winner").classList.contains("active")) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        winnerConfettiFloor.sweep = null;
        state.confettiId = null;
        return;
      }
      const curSize = getSize();
      if (canvas.width !== curSize.w || canvas.height !== curSize.h) {
        canvas.width = curSize.w;
        canvas.height = curSize.h;
        resetPile();
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(pileCanvas, 0, 0);

      const curMaxPileH = Math.min(72, canvas.height * 0.09);
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        if (p.x < -12) p.x = canvas.width + 12;
        if (p.x > canvas.width + 12) p.x = -12;

        const bin = Math.max(0, Math.min(pileHeights.length - 1, Math.floor(p.x / BIN_W)));
        const floorY = canvas.height - pileHeights[bin] - p.h * 0.4;
        if (p.y >= floorY) {
          if (pileCtx && pileHeights[bin] < curMaxPileH) {
            // Stamp settled piece onto the bottom pile with a gentle resting tilt
            const restRot = ((p.rot % Math.PI) - Math.PI / 2) * 0.35;
            pileCtx.save();
            pileCtx.translate(p.x, floorY);
            pileCtx.rotate(restRot);
            pileCtx.fillStyle = p.color;
            pileCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
            pileCtx.restore();

            const lift = 0.55 + Math.random() * 0.65;
            pileHeights[bin] = Math.min(curMaxPileH, pileHeights[bin] + lift);
            if (bin > 0) pileHeights[bin - 1] = Math.min(curMaxPileH, pileHeights[bin - 1] + lift * 0.25);
            if (bin < pileHeights.length - 1) {
              pileHeights[bin + 1] = Math.min(curMaxPileH, pileHeights[bin + 1] + lift * 0.25);
            }
          }
          p.y = -15 - Math.random() * 45;
          p.x = Math.random() * canvas.width;
          continue;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      state.confettiId = requestAnimationFrame(tick);
    };
    state.confettiId = requestAnimationFrame(tick);
  }

  const winnerCameoFx = {
    rafId: null,
  };
  const winnerConfettiFloor = {
    sweep: null,
  };

  function stopWinnerStageCameo() {
    if (winnerCameoFx.rafId) {
      cancelAnimationFrame(winnerCameoFx.rafId);
      winnerCameoFx.rafId = null;
    }
    for (const id of ["winner-stage-cameo", "winner-stage-cameo-fg"]) {
      const c = $(id);
      if (c) {
        const ctx = c.getContext("2d");
        if (ctx) ctx.clearRect(0, 0, c.width, c.height);
      }
    }
  }

  function startWinnerStageCameo() {
    stopWinnerStageCameo();
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const bgCanvas = $("winner-stage-cameo");
    const canvas = $("winner-stage-cameo-fg") || bgCanvas;
    if (!canvas) return;
    if (bgCanvas && canvas !== bgCanvas) {
      const bgCtx = bgCanvas.getContext("2d");
      if (bgCtx) bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
    }

    const CAMEO_TIMING = {
      initialDelaySec: 10.0,
      intervalSec: 23.0,
      durationSec: 25.0,
      walkDurSec: 9.0,
    };
    let cameoWalkDir = 1;
    let activeCameo = null;
    let nextCameoIn = CAMEO_TIMING.initialDelaySec;
    let lastTs = 0;

    const frame = (ts) => {
      if (!$("screen-winner")?.classList.contains("active")) {
        stopWinnerStageCameo();
        return;
      }
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = canvas.clientWidth || window.innerWidth;
      const ch = canvas.clientHeight || window.innerHeight;
      const targetW = Math.round(cw * dpr);
      const targetH = Math.round(ch * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);

      if (!activeCameo) {
        if (!state.plaqueCeremonyActive) {
          nextCameoIn -= dt;
          if (nextCameoIn <= 0) {
            activeCameo = {
              duration: CAMEO_TIMING.durationSec,
              walkDur: CAMEO_TIMING.walkDurSec,
              t: 0,
              dir: cameoWalkDir,
              withDance: true,
              withBroom: true,
              sweptVolume: 0,
              lastBroomX: null,
              pileScraps: [],
            };
            cameoWalkDir *= -1;
          }
        }
      }

      if (activeCameo) {
        activeCameo.t += dt;
        if (activeCameo.t >= activeCameo.duration) {
          activeCameo = null;
          nextCameoIn = CAMEO_TIMING.intervalSec;
        } else {
          const drawH = Math.min(ch, Math.max(520, ch * 0.88));
          const offscreenMargin = Math.max(90, drawH * 0.22);
          const toX = (u) => -offscreenMargin + ((u - 0.132) / 0.686) * (cw + offscreenMargin * 2);
          const toY = (v) => ch * 0.96 - (0.772 - v) * drawH;
          drawGorillaCigarCameo(ctx, activeCameo, toX, toY, drawH, dpr);
        }
      }

      winnerCameoFx.rafId = requestAnimationFrame(frame);
    };

    winnerCameoFx.rafId = requestAnimationFrame(frame);
  }

  // --- Time-of-Day Copy & Display Mode ---
  function getTimeOfDay(now = new Date()) {
    if (window.HostBanter?.getTimeOfDayInfo) {
      return window.HostBanter.getTimeOfDayInfo(now);
    }
    const hour = now.getHours();
    if (hour >= 5 && hour < 12) {
      return {
        period: "morning",
        title: "This Morning",
        possessiveTitle: "This Morning's",
        possessiveCap: "This morning's",
        possessiveLower: "this morning's",
        adverbCap: "This morning",
        adverbLower: "this morning",
      };
    }
    if (hour >= 12 && hour < 17) {
      return {
        period: "day",
        title: "Today",
        possessiveTitle: "Today's",
        possessiveCap: "Today's",
        possessiveLower: "today's",
        adverbCap: "Today",
        adverbLower: "today",
      };
    }
    return {
      period: "night",
      title: "Tonight",
      possessiveTitle: "Tonight's",
      possessiveCap: "Tonight's",
      possessiveLower: "tonight's",
      adverbCap: "Tonight",
      adverbLower: "tonight",
    };
  }

  function syncTimeOfDayCopy(tod = getTimeOfDay()) {
    const stagedHeading = $("step1-staged-heading");
    if (stagedHeading) {
      stagedHeading.textContent = `Playing ${tod.title}`;
    }
  }

  function getDisplayMode() {
    const mode = state.config?.settings?.display_mode;
    return mode === "tv_maximized" ? "tv_maximized" : "standard";
  }

  function computeTvZoom() {
    const vw = window.innerWidth || 1360;
    const vh = window.innerHeight || 820;
    const raw = Math.min(vw / 1360, vh / 820);
    return Math.round(Math.max(0.78, Math.min(1.55, raw)) * 100) / 100;
  }

  function applyDisplayMode(mode = getDisplayMode()) {
    const isTv = mode === "tv_maximized";
    const root = document.documentElement;
    if (isTv) {
      const zoom = computeTvZoom();
      root.style.setProperty("--tv-zoom", String(zoom));
      root.classList.add("display-mode-tv");
    } else {
      root.classList.remove("display-mode-tv");
      root.style.removeProperty("--tv-zoom");
    }

    const hudBtn = $("btn-display-mode");
    const hudIcon = $("display-mode-icon");
    const hudLabel = $("display-mode-label");
    if (hudBtn) {
      hudBtn.classList.toggle("is-tv-mode", isTv);
      hudBtn.title = isTv
        ? "Display Mode: TV / Cast Maximized (click to return to Standard)"
        : "Display Mode: Standard (click to switch to TV / Cast Maximized)";
    }
    if (hudIcon) hudIcon.textContent = isTv ? "📺" : "💻";
    if (hudLabel) hudLabel.textContent = isTv ? "TV Fit" : "Standard";
  }

  async function toggleDisplayMode() {
    const nextMode = getDisplayMode() === "tv_maximized" ? "standard" : "tv_maximized";
    audio.playSfx("button_click");
    if (state.config?.settings) {
      state.config.settings.display_mode = nextMode;
    }
    if ($("cfg-display-mode")) {
      $("cfg-display-mode").value = nextMode;
    }
    applyDisplayMode(nextMode);
    showToast(
      nextMode === "tv_maximized"
        ? "📺 TV / Cast Maximized enabled — auto-fitting screen"
        : "💻 Standard display mode restored",
      2600
    );
    try {
      const updated = await apiJson("/api/config", {
        method: "POST",
        body: JSON.stringify({ display_mode: nextMode }),
      });
      state.config = updated;
      applyDisplayMode(updated.settings.display_mode);
    } catch (err) {
      showToast(`Could not save display mode: ${err.message}`);
    }
  }

  // --- Settings Modal ---
  function populateModelSelects(geminiList, mistralList) {
    const gSel = $("cfg-gemini-model");
    const mSel = $("cfg-mistral-model");
    const currentG = state.config?.settings?.gemini_model;
    const currentM = state.config?.settings?.mistral_model;

    gSel.innerHTML = "";
    const gOptions = [...(geminiList || [])];
    if (currentG && !gOptions.some((o) => o.id === currentG)) {
      gOptions.unshift({ id: currentG, label: currentG });
    }
    gOptions.forEach((opt) => {
      const o = document.createElement("option");
      o.value = opt.id;
      o.textContent = opt.label || opt.id;
      gSel.appendChild(o);
    });
    if (currentG) gSel.value = currentG;

    mSel.innerHTML = "";
    const mOptions = [...(mistralList || [])];
    if (currentM && !mOptions.some((o) => o.id === currentM)) {
      mOptions.unshift({ id: currentM, label: currentM });
    }
    mOptions.forEach((opt) => {
      const o = document.createElement("option");
      o.value = opt.id;
      o.textContent = opt.label || opt.id;
      mSel.appendChild(o);
    });
    if (currentM) mSel.value = currentM;

    const tSel = $("cfg-tts-model");
    if (tSel) {
      const currentT = state.config?.settings?.tts_model;
      tSel.innerHTML = "";
      const tOptions = [...(state.config?.tts_model_presets || [])];
      if (currentT && !tOptions.some((o) => o.id === currentT)) {
        tOptions.unshift({ id: currentT, label: currentT });
      }
      tOptions.forEach((opt) => {
        const o = document.createElement("option");
        o.value = opt.id;
        o.textContent = opt.label || opt.id;
        tSel.appendChild(o);
      });
      if (currentT) tSel.value = currentT;
    }
  }

  function updateLlmSummaryPill() {
    const pill = $("llm-summary-pill");
    if (!pill) return;
    const modalOpen = !$("modal-settings")?.classList.contains("hidden");
    const zeroToken = modalOpen && $("cfg-zero-token")
      ? Boolean($("cfg-zero-token").checked)
      : isZeroTokenMode();
    ["cfg-grounding", "cfg-team-icons", "cfg-tts-model"].forEach((id) => {
      const el = $(id);
      if (el) {
        el.disabled = zeroToken;
        el.title = zeroToken ? "Paused while Zero-Token Mode is active" : "";
      }
    });
    if (zeroToken) {
      pill.textContent = "🛡️ Zero-Token Mode Active • Live AI Paused";
      return;
    }
    const provider = $("cfg-provider")?.value || state.config?.settings?.primary_provider || "gemini";
    const modelId =
      provider === "mistral"
        ? $("cfg-mistral-model")?.value || state.config?.settings?.mistral_model
        : $("cfg-gemini-model")?.value || state.config?.settings?.gemini_model;
    const providerLabel = provider === "mistral" ? "Mistral" : "Google Gemini";
    const hasKey =
      provider === "mistral"
        ? Boolean(state.config?.has_mistral_key || $("cfg-mistral-key")?.value.trim())
        : Boolean(state.config?.has_gemini_key || $("cfg-gemini-key")?.value.trim());
    pill.textContent = `${providerLabel} • ${formatModelDisplayName(modelId)} • ${hasKey ? "Key ✓" : "Key Missing"}`;
  }

  async function testBilingualVoice() {
    const statusEl = $("voice-test-status");
    const btn = $("btn-test-voice");
    const engine = $("cfg-tts-engine")?.value || audio.voiceEngine || "gemini-kore";
    if (engine === "off") {
      if (statusEl) statusEl.textContent = "Voice is muted — pick an announcer voice above to test.";
      return;
    }

    if (btn) btn.disabled = true;
    if (statusEl) statusEl.textContent = "Generating bilingual English & French sample...";
    try {
      // Save chosen TTS model first if changed so the live test reflects it
      const chosenModel = $("cfg-tts-model")?.value;
      if (chosenModel && chosenModel !== state.config?.settings?.tts_model) {
        const updated = await apiJson("/api/config", {
          method: "POST",
          body: JSON.stringify({ tts_model: chosenModel }),
        });
        state.config = updated;
      }

      const sampleText =
        'Next up in French Culture: Which Parisian museum houses the Mona Lisa — le "Musée du Louvre", or the "Château de Versailles"?';
      const resp = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: sampleText, engine }),
      });
      if (!resp.ok) {
        throw new Error(`TTS error (${resp.status})`);
      }
      const source = resp.headers.get("X-TTS-Source") || "local";
      const modelUsed = resp.headers.get("X-TTS-Model") || source;
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      await playPreviewAudioUrl(url);

      if (statusEl) {
        if (source === "ai") {
          statusEl.textContent = `✓ Played via ${modelUsed} (Bilingual AI)`;
        } else if (source === "fallback") {
          statusEl.textContent = "⚠️ Gemini TTS unavailable — fell back to English-only Kokoro";
        } else if (isZeroTokenMode()) {
          statusEl.textContent = "🛡️ Zero-Token Mode active — played via local offline Kokoro (0 API tokens)";
        } else {
          statusEl.textContent = "Played via Offline Local Voice (English-only — pick a Gemini AI voice for French!)";
        }
      }
    } catch (err) {
      if (statusEl) statusEl.textContent = `✗ Voice test failed: ${err.message}`;
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  async function testHostNameIntro() {
    const statusEl = $("voice-test-status");
    const voiceBtn = $("btn-test-voice");
    const hostBtn = $("btn-test-host-name");
    const engine = $("cfg-tts-engine")?.value || audio.voiceEngine || "gemini-kore";
    if (engine === "off") {
      if (statusEl) statusEl.textContent = "Voice is muted — pick an announcer voice above to test.";
      return;
    }

    stopPreviewAudio();
    audio.stopTts();

    const selectedPref = $("cfg-host-name")?.value || state.config?.settings?.host_name || "random";
    const chosenHost = resolveShowOpenerHost(selectedPref);
    const randomTag = selectedPref === "random" ? " (Random)" : "";

    if (voiceBtn) voiceBtn.disabled = true;
    if (hostBtn) hostBtn.disabled = true;
    if (statusEl) {
      statusEl.textContent = `Testing host intro: ${chosenHost.displayName}${randomTag}...`;
    }

    try {
      const chosenModel = $("cfg-tts-model")?.value;
      if (chosenModel && chosenModel !== state.config?.settings?.tts_model) {
        const updated = await apiJson("/api/config", {
          method: "POST",
          body: JSON.stringify({ tts_model: chosenModel }),
        });
        state.config = updated;
      }

      const segments = buildHostIntroSegments("I am your host,", chosenHost);
      await audio.speakSequence(segments, {
        engineOverride: engine,
        onDone: () => {
          if (statusEl) {
            statusEl.textContent = `✓ Played host intro: ${chosenHost.displayName}${randomTag}`;
          }
        },
      });
    } catch (err) {
      if (statusEl) statusEl.textContent = `✗ Host intro test failed: ${err.message}`;
    } finally {
      if (voiceBtn) voiceBtn.disabled = false;
      if (hostBtn) hostBtn.disabled = false;
    }
  }

  function stopPreviewAudio() {
    if (state.previewAudio) {
      try {
        state.previewAudio.pause();
        state.previewAudio.currentTime = 0;
      } catch (_) {}
      state.previewAudio = null;
    }
    if (state.previewAudioUrl) {
      try {
        URL.revokeObjectURL(state.previewAudioUrl);
      } catch (_) {}
      state.previewAudioUrl = null;
    }
  }

  async function playPreviewAudioUrl(url) {
    stopPreviewAudio();
    const el = new Audio(url);
    state.previewAudio = el;
    state.previewAudioUrl = url;
    const cleanup = () => {
      if (state.previewAudio === el) {
        state.previewAudio = null;
      }
      if (state.previewAudioUrl === url) {
        state.previewAudioUrl = null;
      }
      try {
        URL.revokeObjectURL(url);
      } catch (_) {}
    };
    el.onended = cleanup;
    el.onerror = cleanup;
    await el.play();
  }

  function closeSettingsModal() {
    if (state.settingsCloseTimerId) {
      clearTimeout(state.settingsCloseTimerId);
      state.settingsCloseTimerId = null;
    }
    stopPreviewAudio();
    audio.stopTts();
    $("modal-settings")?.classList.add("hidden");
    resumeTimerFromModal();
  }

  function openSettingsModal(opts = {}) {
    const cfg = state.config;
    if (!cfg) return;
    if (state.settingsCloseTimerId) {
      clearTimeout(state.settingsCloseTimerId);
      state.settingsCloseTimerId = null;
    }
    pauseTimerForModal();
    const expandLlm = Boolean(opts && opts.expandLlm === true);
    $("cfg-provider").value = cfg.settings.primary_provider;
    populateModelSelects(cfg.gemini_presets, cfg.mistral_presets);
    const voiceSel = $("cfg-tts-engine");
    if (voiceSel) {
      voiceSel.value = audio.voiceEngine || cfg.settings.tts_engine || "gemini-kore";
    }
    $("cfg-grounding").checked = Boolean(cfg.settings.use_search_grounding);
    $("cfg-read-facts").checked = Boolean(cfg.settings.read_fun_facts);
    $("cfg-team-icons").checked = cfg.settings.enable_team_icons !== false;
    if ($("cfg-zero-token")) {
      $("cfg-zero-token").checked = Boolean(cfg.settings.zero_token_mode);
    }
    const themeSel = $("cfg-mascot-theme");
    if (themeSel) {
      if (Array.isArray(cfg.mascot_themes) && cfg.mascot_themes.length) {
        themeSel.innerHTML = cfg.mascot_themes
          .map((t) => `<option value="${escapeHtml(t.id)}">${escapeHtml(t.label)}</option>`)
          .join("");
      }
      themeSel.value = cfg.settings.mascot_theme || "vintage_pub";
    }
    const hostSel = $("cfg-host-personality");
    if (hostSel) {
      if (Array.isArray(cfg.host_personalities) && cfg.host_personalities.length) {
        hostSel.innerHTML = cfg.host_personalities
          .map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.label)}</option>`)
          .join("");
      }
      hostSel.value = cfg.settings.host_personality || "funny";
    }
    const hostNameSel = $("cfg-host-name");
    if (hostNameSel) {
      if (Array.isArray(cfg.show_opener_hosts) && cfg.show_opener_hosts.length) {
        hostNameSel.innerHTML = cfg.show_opener_hosts
          .map((h) => `<option value="${escapeHtml(h.id)}">${escapeHtml(h.label)}</option>`)
          .join("");
      }
      hostNameSel.value = cfg.settings.host_name || "random";
    }
    const revealTimingSel = $("cfg-final-reveal-timing");
    if (revealTimingSel) {
      revealTimingSel.value = cfg.settings.final_reveal_timing || "before_wager";
    }
    const displayModeSel = $("cfg-display-mode");
    if (displayModeSel) {
      displayModeSel.value = getDisplayMode();
    }
    const openerStageSel = $("cfg-opener-stage-style");
    if (openerStageSel) {
      if (Array.isArray(cfg.show_opener_stage_styles) && cfg.show_opener_stage_styles.length) {
        openerStageSel.innerHTML = cfg.show_opener_stage_styles
          .map((s) => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.label)}</option>`)
          .join("");
      }
      openerStageSel.value = cfg.settings.opener_stage_style || "photo";
    }
    $("cfg-gemini-key").value = "";
    $("cfg-mistral-key").value = "";
    $("badge-gemini-key").textContent = cfg.has_gemini_key ? "Configured ✓" : "Not set";
    $("badge-gemini-key").className = `key-status ${cfg.has_gemini_key ? "ok" : "missing"}`;
    $("badge-mistral-key").textContent = cfg.has_mistral_key ? "Configured ✓" : "Not set";
    $("badge-mistral-key").className = `key-status ${cfg.has_mistral_key ? "ok" : "missing"}`;
    $("cfg-history-count").textContent = String(cfg.history_count || 0);
    $("live-models-status").textContent = "";
    $("settings-save-status").textContent = "";
    if ($("voice-test-status")) {
      $("voice-test-status").textContent = "Tests bilingual English & French pronunciation";
    }
    $("connection-test-results").classList.add("hidden");
    $("connection-test-results").innerHTML = "";
    const drawer = $("llm-settings-drawer");
    if (drawer) drawer.open = expandLlm;
    const pronDrawer = $("pronunciation-lab-drawer");
    if (pronDrawer) pronDrawer.open = false;
    refreshSettingsLiveCounts();
    loadPronunciationRules();
    updateLlmSummaryPill();
    $("modal-settings").classList.remove("hidden");
  }

  function syncStudioSfxSettings(sfxSettings) {
    if (!sfxSettings || typeof sfxSettings !== "object") return;
    if (Array.isArray(sfxSettings.sfx_hidden_ids)) {
      if (state.config?.settings) {
        state.config.settings.sfx_hidden_ids = sfxSettings.sfx_hidden_ids;
      }
      if (window.TriviaStudioSfx?.setHiddenIds) {
        window.TriviaStudioSfx.setHiddenIds(sfxSettings.sfx_hidden_ids);
      }
    }
    if (sfxSettings.sfx_picks && typeof sfxSettings.sfx_picks === "object") {
      if (state.config?.settings) {
        state.config.settings.sfx_picks = sfxSettings.sfx_picks;
      }
      if (window.TriviaStudioSfx?.setPicks) {
        window.TriviaStudioSfx.setPicks(sfxSettings.sfx_picks);
      }
    }
  }

  async function refreshSettingsLiveCounts() {
    try {
      const fresh = await apiJson("/api/config");
      if (state.config) {
        state.config.history_count = fresh.history_count;
      }
      syncStudioSfxSettings(fresh.settings);
      if ($("cfg-history-count")) {
        $("cfg-history-count").textContent = String(fresh.history_count || 0);
      }
    } catch (_) {}
  }

  async function loadPronunciationRules() {
    try {
      const data = await apiJson("/api/pronunciations");
      renderPronunciationRules(data);
    } catch (err) {
      if ($("pron-status")) {
        $("pron-status").textContent = `Could not load saved rules (${err.message}). Make sure the Trivia Royale server is running and refresh the page.`;
      }
      const list = $("pron-rules-list");
      if (list && !list.children.length) {
        list.innerHTML = `<div class="muted small-note">Unable to reach /api/pronunciations — restart or refresh the studio to view saved rules.</div>`;
      }
    }
  }

  function renderPronunciationRules(data) {
    const userRules = Array.isArray(data?.user_rules) ? data.user_rules : [];
    const builtinCount = Number(data?.builtin_offline_count || 0) + Number(data?.builtin_all_count || 0);
    const pill = $("pron-summary-pill");
    if (pill) {
      pill.textContent = `${builtinCount} Preloaded • ${userRules.length} Custom`;
    }
    const list = $("pron-rules-list");
    if (!list) return;
    if (!userRules.length) {
      list.innerHTML = `<div class="muted small-note">No custom overrides added yet — ${builtinCount} audited offline rules are already active.</div>`;
      return;
    }
    list.innerHTML = "";
    userRules.forEach((rule) => {
      const row = document.createElement("div");
      row.className = "pron-rule-item";
      const scopeLabel = rule.scope === "all" ? "All Voices" : "Offline";
      row.innerHTML = `
        <div class="pron-rule-meta">
          <strong>${escapeHtml(rule.source)}</strong>
          <span class="muted">→</span>
          <span>${escapeHtml(rule.spoken)}</span>
          <span class="pron-rule-scope">${scopeLabel}</span>
        </div>
        <div class="pron-rule-actions">
          <button type="button" class="btn btn-xs btn-ghost pron-play-btn" title="Listen in Kokoro">▶</button>
          <button type="button" class="btn btn-xs btn-danger pron-del-btn" title="Remove rule">✕</button>
        </div>
      `;
      row.querySelector(".pron-play-btn").addEventListener("click", () => {
        previewPronunciation({ text: rule.source, source: rule.source, spoken: rule.spoken, scope: rule.scope });
      });
      row.querySelector(".pron-del-btn").addEventListener("click", async () => {
        try {
          const updated = await apiJson(`/api/pronunciations?source=${encodeURIComponent(rule.source)}`, {
            method: "DELETE",
          });
          audio.prefetched.clear();
          renderPronunciationRules(updated);
          if ($("pron-status")) $("pron-status").textContent = `Removed "${rule.source}".`;
        } catch (err) {
          if ($("pron-status")) $("pron-status").textContent = `Error: ${err.message}`;
        }
      });
      list.appendChild(row);
    });
  }

  async function previewPronunciation(override = null) {
    const statusEl = $("pron-status");
    const source = override ? override.source : ($("pron-source")?.value || "").trim();
    const spoken = override ? override.spoken : ($("pron-spoken")?.value || "").trim();
    const scope = override ? override.scope : ($("pron-scope")?.value || "offline");
    const sample = override ? override.text : ($("pron-sample")?.value || "").trim() || source || spoken;
    if (!sample) {
      if (statusEl) statusEl.textContent = "Enter a word, phrase, or test sentence first.";
      return;
    }
    if (statusEl) statusEl.textContent = "Synthesizing Kokoro preview...";
    try {
      const resp = await fetch("/api/pronunciations/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: sample,
          source,
          spoken,
          scope,
          engine: $("cfg-tts-engine")?.value || audio.voiceEngine || "uncle-buck",
        }),
      });
      if (!resp.ok) throw new Error(`Preview error (${resp.status})`);
      const spokenHeader = decodeURIComponent(resp.headers.get("X-Spoken-Preview") || "");
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      await playPreviewAudioUrl(url);
      if (statusEl) {
        statusEl.textContent = spokenHeader ? `▶ Spoke: "${spokenHeader}"` : "▶ Played preview.";
      }
    } catch (err) {
      if (statusEl) statusEl.textContent = `✗ ${err.message}`;
    }
  }

  async function savePronunciationRule() {
    const statusEl = $("pron-status");
    const source = ($("pron-source")?.value || "").trim();
    const spoken = ($("pron-spoken")?.value || "").trim();
    const scope = $("pron-scope")?.value || "offline";
    if (!source || !spoken) {
      if (statusEl) statusEl.textContent = "Enter both a word/phrase and how it should be spoken.";
      return;
    }
    try {
      const updated = await apiJson("/api/pronunciations", {
        method: "POST",
        body: JSON.stringify({ source, spoken, scope }),
      });
      audio.prefetched.clear();
      renderPronunciationRules(updated);
      if ($("pron-source")) $("pron-source").value = "";
      if ($("pron-spoken")) $("pron-spoken").value = "";
      if ($("pron-sample")) $("pron-sample").value = "";
      if (statusEl) statusEl.textContent = `✓ Saved "${source}" → "${spoken}" (active immediately).`;
    } catch (err) {
      if (statusEl) statusEl.textContent = `✗ ${err.message}`;
    }
  }

  async function testConnections() {
    const box = $("connection-test-results");
    box.classList.remove("hidden");
    box.innerHTML = `<div class="muted">Testing Gemini and Mistral connections...</div>`;
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });

    const payload = {
      gemini_model: $("cfg-gemini-model").value,
      mistral_model: $("cfg-mistral-model").value,
    };
    const gKey = $("cfg-gemini-key").value.trim();
    const mKey = $("cfg-mistral-key").value.trim();
    if (gKey) payload.GEMINI_API_KEY = gKey;
    if (mKey) payload.MISTRAL_API_KEY = mKey;

    try {
      const res = await apiJson("/api/config/test", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      const rows = [
        { name: "Gemini", info: res.gemini },
        { name: "Mistral", info: res.mistral },
      ];
      box.innerHTML = rows
        .map(({ name, info }) => {
          const ok = Boolean(info?.ok);
          const statusCls = ok ? "conn-ok" : "conn-err";
          const icon = ok ? "✓" : "✗";
          return `<div class="conn-test-row">
            <span class="${statusCls}">${icon} ${name} (${escapeHtml(info?.model || "")})</span>
            <span class="muted">${escapeHtml(info?.detail || "")}</span>
          </div>`;
        })
        .join("");
    } catch (err) {
      box.innerHTML = `<div class="conn-err">✗ Connection test failed: ${escapeHtml(err.message)}</div>`;
    }
  }

  async function saveSettings() {
    const chosenVoice = $("cfg-tts-engine")?.value;
    const prevZeroToken = isZeroTokenMode();
    const prevRevealTiming = getFinalRevealTiming();
    const payload = {
      primary_provider: $("cfg-provider").value,
      gemini_model: $("cfg-gemini-model").value,
      mistral_model: $("cfg-mistral-model").value,
      tts_engine: chosenVoice || audio.voiceEngine,
      tts_model: $("cfg-tts-model")?.value,
      use_search_grounding: $("cfg-grounding").checked,
      read_fun_facts: $("cfg-read-facts").checked,
      final_reveal_timing: $("cfg-final-reveal-timing")?.value,
      display_mode: $("cfg-display-mode")?.value || getDisplayMode(),
      enable_team_icons: $("cfg-team-icons").checked,
      mascot_theme: $("cfg-mascot-theme")?.value,
      host_personality: $("cfg-host-personality")?.value,
      host_name: $("cfg-host-name")?.value || "random",
      opener_stage_style: $("cfg-opener-stage-style")?.value || "photo",
      zero_token_mode: Boolean($("cfg-zero-token")?.checked),
    };
    const gKey = $("cfg-gemini-key").value.trim();
    const mKey = $("cfg-mistral-key").value.trim();
    if (gKey) payload.GEMINI_API_KEY = gKey;
    if (mKey) payload.MISTRAL_API_KEY = mKey;

    try {
      const updated = await apiJson("/api/config", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      state.config = updated;
      if (
        state.game?.phase === "final_wagers" &&
        prevRevealTiming !== getFinalRevealTiming()
      ) {
        clearBadgeStagger();
        syncFinalWagersRevealUi(state.game);
      }
      if (chosenVoice) {
        audio.voiceEngine = chosenVoice;
      }
      audio.prefetched.clear();
      scheduleFormatBriefingPrefetch(0);
      state.setup.useSearchGrounding = updated.settings.use_search_grounding;
      state.setup.mascotTheme = updated.settings.mascot_theme || "vintage_pub";
      applyDisplayMode(updated.settings.display_mode || "standard");
      updateZeroTokenUi();
      handleSetupConfigChangedOnLateSteps();
      if (prevZeroToken !== Boolean(updated.settings.zero_token_mode)) {
        showToast(
          updated.settings.zero_token_mode
            ? "🛡️ Zero-Token Mode enabled (0 API tokens)"
            : "✨ Live AI re-enabled (Zero-Token Mode off)",
          3200
        );
      }
      $("settings-save-status").textContent = "Saved ✓";
      if (state.settingsCloseTimerId) clearTimeout(state.settingsCloseTimerId);
      state.settingsCloseTimerId = setTimeout(() => {
        state.settingsCloseTimerId = null;
        closeSettingsModal();
      }, 450);
    } catch (err) {
      $("settings-save-status").textContent = `Error: ${err.message}`;
    }
  }

  async function fetchLiveModels() {
    $("live-models-status").textContent = "Querying Gemini API for available models...";
    try {
      const res = await apiJson("/api/models?refresh=true");
      if (res.live_error) {
        $("live-models-status").textContent = res.live_error;
        return;
      }
      const merged = [...(res.live_gemini || [])];
      (res.gemini_presets || []).forEach((p) => {
        if (!merged.some((m) => m.id === p.id)) merged.push(p);
      });
      populateModelSelects(merged, res.mistral_presets);
      $("live-models-status").textContent = `Loaded ${res.live_gemini.length} live Gemini models.`;
    } catch (err) {
      $("live-models-status").textContent = `Failed: ${err.message}`;
    }
  }

  // --- Wire Events & Initialize ---
  function bindEvents() {
    // Intro
    $("btn-start-music").addEventListener("click", async () => {
      const ok = await audio.playIntroTheme();
      if (ok) $("btn-start-music").classList.add("hidden");
    });
    $("btn-enter-studio").addEventListener("click", enterStudioFromIntro);
    $("btn-intro-music")?.addEventListener("click", async () => {
      const muted = audio.toggleMusicMute();
      syncMusicMuteUi();
      if (!muted && (!audio.musicAudio.src || audio.musicAudio.ended)) {
        const played = await audio.playIntroTheme();
        $("btn-start-music").classList.toggle("hidden", played);
      }
    });
    $("btn-intro-settings").addEventListener("click", openSettingsModal);

    // HUD
    initHudAutoHide();
    $("btn-home").addEventListener("click", async () => {
      audio.playSfx("button_click");
      if (state.game && state.game.phase !== "idle" && state.game.phase !== "winner") {
        if (!confirm("Return to setup and end the current match?")) return;
      }
      cleanupActiveMatchUi();
      cancelStep5Prep({ stopAudio: true });
      await apiJson("/api/game/reset", { method: "POST" }).catch(() => {});
      state.game = null;
      invalidatePreparedGame();
      updateUndoScoreButton();
      showScreen("screen-setup");
      setWizardStep(1);
    });

    $("btn-undo-score")?.addEventListener("click", handleUndoScore);
    $("zero-token-pill")?.addEventListener("click", handleZeroTokenPillClick);
    $("cfg-zero-token")?.addEventListener("change", updateLlmSummaryPill);

    $("btn-music-toggle").addEventListener("click", () => {
      audio.toggleMusicMute();
      syncMusicMuteUi();
    });

    $("btn-sfx-toggle").addEventListener("click", () => {
      const muted = audio.toggleSfxMute();
      $("sfx-icon").textContent = muted ? "🔕" : "🔊";
      $("btn-sfx-toggle").classList.toggle("muted-off", muted);
    });

    $("btn-display-mode")?.addEventListener("click", toggleDisplayMode);

    $("btn-fullscreen").addEventListener("click", () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    });

    $("btn-settings").addEventListener("click", () => {
      hudPointerInside = false;
      hudKeyboardFocusInside = false;
      setHudRevealed(false);
      openSettingsModal({ expandLlm: false });
    });
    $("btn-fix-ai-keys").addEventListener("click", () => openSettingsModal({ expandLlm: true }));
    if ($("btn-test-voice")) {
      $("btn-test-voice").addEventListener("click", testBilingualVoice);
    }
    if ($("btn-test-host-name")) {
      $("btn-test-host-name").addEventListener("click", testHostNameIntro);
    }
    $("btn-pron-listen")?.addEventListener("click", () => previewPronunciation());
    $("btn-pron-save")?.addEventListener("click", savePronunciationRule);
    $("pronunciation-lab-drawer")?.addEventListener("toggle", (e) => {
      if (e.currentTarget.open) {
        loadPronunciationRules();
      }
    });
    ["cfg-provider", "cfg-gemini-model", "cfg-mistral-model"].forEach((id) => {
      const el = $(id);
      if (el) el.addEventListener("change", updateLlmSummaryPill);
    });
    $("btn-dismiss-fallback").addEventListener("click", () => {
      state.fallbackBannerDismissed = true;
      $("ai-fallback-banner").classList.add("hidden");
    });
    $("btn-close-settings").addEventListener("click", closeSettingsModal);
    $("modal-mascot-zoom").addEventListener("click", closeMascotZoom);
    $("mascot-zoom-card")?.addEventListener("click", (e) => {
      if (state.mascotZoomCandidate || state.mascotZoomDeleteTarget || state.mascotZoomPreview) {
        e.stopPropagation();
      }
    });
    $("btn-mascot-zoom-prev")?.addEventListener("click", (e) => {
      e.stopPropagation();
      stepMascotZoomCandidate(-1);
    });
    $("btn-mascot-zoom-next")?.addEventListener("click", (e) => {
      e.stopPropagation();
      stepMascotZoomCandidate(1);
    });
    $("btn-mascot-zoom-accept")?.addEventListener("click", (e) => {
      e.stopPropagation();
      acceptMascotZoomCandidate();
    });
    $("btn-mascot-zoom-reject")?.addEventListener("click", (e) => {
      e.stopPropagation();
      audio.playSfx("button_click");
      closeMascotZoom();
    });
    $("btn-mascot-zoom-delete")?.addEventListener("click", (e) => {
      e.stopPropagation();
      const ctx = state.mascotZoomCandidate;
      const item = ctx?.list?.[ctx.idx];
      if (!item) return;
      audio.playSfx("button_click");
      openMascotDeleteConfirm(item, ctx.teamIdx);
    });
    $("btn-mascot-zoom-studio")?.addEventListener("click", (e) => {
      e.stopPropagation();
      audio.playSfx("button_click");
      const targetIdx = state.mascotZoomSetupTeamIdx;
      closeMascotZoom();
      if (Number.isInteger(targetIdx)) {
        openMascotPickerModal(targetIdx);
      }
    });
    $("btn-mascot-zoom-confirm-delete")?.addEventListener("click", (e) => {
      e.stopPropagation();
      confirmMascotZoomDelete();
    });
    $("btn-mascot-zoom-cancel-delete")?.addEventListener("click", (e) => {
      e.stopPropagation();
      audio.playSfx("button_click");
      if (state.mascotZoomCandidate?.list?.length) {
        renderMascotZoomCandidate();
      } else {
        closeMascotZoom();
      }
    });
    $("btn-mascot-zoom-save-preview")?.addEventListener("click", (e) => {
      e.stopPropagation();
      saveFunMascotPreview();
    });
    $("btn-mascot-zoom-regen-preview")?.addEventListener("click", (e) => {
      e.stopPropagation();
      const preview = state.mascotZoomPreview;
      if (!preview?.teamName) return;
      generateFunMascotPreview(preview.teamName, preview.teamIdx);
    });
    $("btn-mascot-zoom-cancel-preview")?.addEventListener("click", (e) => {
      e.stopPropagation();
      audio.playSfx("button_click");
      closeMascotZoom();
    });
    $("mascot-fun-select")?.addEventListener("change", () => {
      syncFunWorkshopControls();
      const selectedName = $("mascot-fun-select")?.value || "";
      if (selectedName && state.mascotStudioFunLookup?.has(selectedName.toLowerCase())) {
        openSavedFunMascot(selectedName);
      }
    });
    $("btn-mascot-fun-action")?.addEventListener("click", () => {
      const selectedName = $("mascot-fun-select")?.value || "";
      if (!selectedName) return;
      if (state.mascotStudioFunLookup?.has(selectedName.toLowerCase())) {
        openSavedFunMascot(selectedName);
      } else {
        const teamIdx = state.mascotStudioTeamIdx ?? (state.mascotPickerTeamIdx || 0);
        generateFunMascotPreview(selectedName, teamIdx);
      }
    });
    $("btn-mascot-fun-next")?.addEventListener("click", () => {
      const selectEl = $("mascot-fun-select");
      const lookup = state.mascotStudioFunLookup || new Map();
      if (!selectEl || !FUN_TEAM_NAMES.length) return;
      const curIdx = FUN_TEAM_NAMES.indexOf(selectEl.value);
      for (let offset = 1; offset <= FUN_TEAM_NAMES.length; offset++) {
        const cand = FUN_TEAM_NAMES[(Math.max(0, curIdx) + offset) % FUN_TEAM_NAMES.length];
        if (!lookup.has(cand.toLowerCase())) {
          audio.playSfx("button_click");
          selectEl.value = cand;
          syncFunWorkshopControls();
          return;
        }
      }
    });
    const openPickerZoom = () => {
      const idx = state.mascotPickerTeamIdx || 0;
      const teamName = getSetupTeamDisplayName(idx);
      const previewSrc = $("mascot-picker-preview")?.src || "";
      openMascotZoom(teamName, previewSrc);
    };
    $("mascot-picker-preview")?.addEventListener("click", openPickerZoom);
    $("btn-mascot-picker-zoom")?.addEventListener("click", openPickerZoom);
    if ($("btn-close-mascot-picker")) {
      $("btn-close-mascot-picker").addEventListener("click", () => $("modal-mascot-picker").classList.add("hidden"));
    }
    if ($("btn-mascot-custom-gen")) {
      $("btn-mascot-custom-gen").addEventListener("click", async () => {
        const idx = state.mascotPickerTeamIdx || 0;
        const teamName = getSetupTeamDisplayName(idx);
        const zeroToken = isZeroTokenMode();
        const customPrompt = zeroToken ? "" : ($("mascot-custom-prompt")?.value || "").trim();
        if (!zeroToken) {
          state.setup.mascotPrompts[idx] = customPrompt;
          const rowInp = document.querySelector(`.team-mascot-prompt-input[data-team-idx="${idx}"]`);
          if (rowInp) rowInp.value = customPrompt;
        }
        if (state.setup.pendingMascotPrompts) {
          state.setup.pendingMascotPrompts[idx] = false;
        }
        const statusEl = $("mascot-picker-status");
        if (statusEl) {
          statusEl.dataset.busy = "1";
          statusEl.textContent = zeroToken
            ? "Shuffling studio mascot..."
            : "Generating custom mascot...";
        }
        state.setup.assignedMascots[idx] = true;
        state.mascotsGenerated = true;
        $("mascot-picker-preview").classList.add("loading");
        await triggerTeamIconPrefetch([{ teamIdx: idx, name: teamName, prompt: customPrompt }], true);
        $("mascot-picker-preview").classList.remove("loading");
        $("mascot-picker-preview").src = getTeamIconUrl(teamName, false);
        renderTeamInputs();
        if (statusEl) {
          delete statusEl.dataset.busy;
          statusEl.textContent = zeroToken
            ? "✓ Shuffled to a new Studio Mascot!"
            : "✓ Mascot updated & saved to this team!";
        }
      });
    }
    if ($("mascot-custom-prompt")) {
      $("mascot-custom-prompt").addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          $("btn-mascot-custom-gen")?.click();
        }
      });
    }
    if ($("btn-mascot-reset-auto")) {
      $("btn-mascot-reset-auto").addEventListener("click", async () => {
        const idx = state.mascotPickerTeamIdx || 0;
        const teamName = getSetupTeamDisplayName(idx);
        state.setup.mascotPrompts[idx] = "";
        if (state.setup.pendingMascotPrompts) {
          state.setup.pendingMascotPrompts[idx] = false;
        }
        if ($("mascot-custom-prompt")) $("mascot-custom-prompt").value = "";
        const rowInp = document.querySelector(`.team-mascot-prompt-input[data-team-idx="${idx}"]`);
        if (rowInp) rowInp.value = "";
        await apiJson("/api/team-icons/assign", {
          method: "POST",
          body: JSON.stringify({ team_name: teamName, clear: true }),
        }).catch(() => {});
        const key = teamName.toLowerCase();
        state.teamIconVersions[key] = (state.teamIconVersions[key] || 0) + 1;
        await fetchAndStoreMascot(teamName, false);
        $("mascot-picker-preview").src = getTeamIconUrl(teamName, false);
        $("mascot-picker-status").textContent = `Reverted to auto mascot for ${teamName}.`;
      });
    }
    $("btn-save-settings").addEventListener("click", saveSettings);
    $("btn-test-connections").addEventListener("click", testConnections);
    $("btn-fetch-models").addEventListener("click", fetchLiveModels);
    $("btn-clear-history").addEventListener("click", async () => {
      const btn = $("btn-clear-history");
      const statusEl = $("settings-save-status");
      if (btn) btn.disabled = true;
      try {
        const res = await apiJson("/api/history", { method: "DELETE" });
        const count = Number(res.history_count || 0);
        if (state.config) {
          state.config.history_count = count;
        }
        $("cfg-history-count").textContent = String(count);
        if (statusEl) statusEl.textContent = "History cleared ✓";
        showToast("Question history cleared");
      } catch (err) {
        if (statusEl) statusEl.textContent = `Clear history failed: ${err.message}`;
        showToast(`Could not clear history: ${err.message}`, 3600);
      } finally {
        if (btn) btn.disabled = false;
      }
    });

    // Stepper & Setup Step 1
    document.querySelectorAll(".step-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        audio.playSfx("button_click");
        const nextStep = Number(tab.dataset.step);
        const prevStep = state.setup.step;
        if (nextStep >= 2 && prevStep === 1 && state.setup.numTeams === 0) {
          applyTeamCountChange(2, { isManual: false });
        }
        setWizardStep(nextStep, { fromStep1: prevStep <= 2 && nextStep === 3 });
      });
    });

    $("broadcast-preview-card")?.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-open-settings]");
      if (!trigger) return;
      audio.playSfx("button_click");
      openSettingsModal({ expandLlm: trigger.dataset.openSettings === "llm" });
    });

    document.querySelectorAll("#rounds-pills .choice-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        audio.playSfx("button_click");
        document.querySelectorAll("#rounds-pills .choice-pill").forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        const val = Number(pill.dataset.rounds);
        state.setup.numRounds = val;
        $("input-rounds").value = String(val);
        renderStep1ShowPreview();
        syncStep2NextButton();
        scheduleWizardNextStrobe(2, WIZARD_NEXT_STROBE_DELAY_MS);
      });
    });

    $("input-rounds").addEventListener("input", (e) => {
      const val = Math.max(1, Math.min(25, Number(e.target.value) || 5));
      state.setup.numRounds = val;
      document.querySelectorAll("#rounds-pills .choice-pill").forEach((p) => {
        p.classList.toggle("active", Number(p.dataset.rounds) === val);
      });
      renderStep1ShowPreview();
      syncStep2NextButton();
      scheduleWizardNextStrobe(2, WIZARD_NEXT_STROBE_DELAY_MS);
    });

    document.querySelectorAll("#team-count-pills .choice-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        if (pill.disabled) return;
        audio.playSfx("button_click");
        applyTeamCountChange(Number(pill.dataset.teams), { isManual: true });
      });
    });

    document.querySelectorAll("#play-mode-switch .play-mode-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        audio.playSfx("button_click");
        setPlayMode(btn.dataset.mode);
      });
    });

    $("btn-draft-players")?.addEventListener("click", () => {
      audio.playSfx("button_click");
      returnToRosterPicker();
    });

    $("btn-step1-play-solo")?.addEventListener("click", () => {
      audio.playSfx("button_click");
      clearRosterContinueStrobe();
      flushDraftInputToBench({ silent: true });
      enterStep1Stage("players");
    });

    $("btn-step1-play-teams")?.addEventListener("click", () => {
      audio.playSfx("button_click");
      clearRosterContinueStrobe();
      flushDraftInputToBench({ silent: true });
      enterStep1Stage("teams");
    });

    $("draft-players-input")?.addEventListener("input", () => {
      syncDraftAddButtonState();
      if (isRosterPickPhase()) {
        renderRosterModal();
      }
    });

    $("draft-players-input")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        if (!($("draft-players-input")?.value || "").trim()) return;
        audio.playSfx("button_click");
        flushDraftInputToBench({ silent: false });
        syncDraftAddButtonState();
      }
    });

    $("draft-players-input")?.addEventListener("paste", (e) => {
      const pasted = e.clipboardData?.getData("text") || "";
      if (/[\r\n,;]/.test(pasted)) {
        e.preventDefault();
        audio.playSfx("button_click");
        addPlayersFromRawText(pasted, { silent: false });
        if ($("draft-players-input")) $("draft-players-input").value = "";
        syncDraftAddButtonState();
      }
    });

    $("btn-add-draft-players")?.addEventListener("click", () => {
      if (!($("draft-players-input")?.value || "").trim()) {
        $("draft-players-input")?.focus();
        return;
      }
      audio.playSfx("button_click");
      flushDraftInputToBench({ silent: false });
      syncDraftAddButtonState();
      $("draft-players-input")?.focus();
    });

    $("btn-open-roster-modal")?.addEventListener("click", () => {
      audio.playSfx("button_click");
      openRosterModal();
    });

    $("btn-close-roster-modal")?.addEventListener("click", () => {
      audio.playSfx("button_click");
      closeRosterModal();
    });

    $("btn-roster-done")?.addEventListener("click", () => {
      audio.playSfx("button_click");
      closeRosterModal();
    });

    $("btn-roster-clear-staged")?.addEventListener("click", () => {
      clearTonightRoster();
    });

    $("modal-player-roster")?.addEventListener("click", (e) => {
      if (e.target === $("modal-player-roster")) {
        closeRosterModal();
      }
    });

    $("step1-groups-header")?.addEventListener("click", (e) => {
      if (e.target.closest("#btn-roster-new-group")) return;
      audio.playSfx("button_click");
      setRosterGroupsExpanded(!rosterGroupsExpanded);
    });

    $("btn-roster-new-group")?.addEventListener("click", (e) => {
      e.stopPropagation();
      audio.playSfx("button_click");
      openRosterGroupEditor(null, []);
    });

    $("btn-roster-save-current")?.addEventListener("click", () => {
      audio.playSfx("button_click");
      openRosterGroupEditor(null, getAllRosterPlayers());
    });

    $("btn-roster-group-cancel")?.addEventListener("click", () => {
      audio.playSfx("button_click");
      closeRosterGroupEditor();
    });

    $("btn-roster-group-save")?.addEventListener("click", () => {
      saveRosterGroupFromEditor();
    });

    $("roster-group-players-input")?.addEventListener("input", () => {
      if (rosterEditorOpen) renderRosterModal();
    });

    $("roster-group-name-input")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        saveRosterGroupFromEditor();
      }
    });

    $("roster-group-players-input")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        saveRosterGroupFromEditor();
      }
    });

    $("btn-roster-manage-bank")?.addEventListener("click", () => {
      audio.playSfx("button_click");
      rosterModalManageMode = !rosterModalManageMode;
      if (rosterModalManageMode && rosterEditorOpen) {
        rosterEditorOpen = false;
        rosterEditingGroupId = null;
        $("roster-group-editor")?.classList.add("hidden");
      }
      renderRosterModal();
    });

    const addQuickBankNames = () => {
      const input = $("roster-bank-quick-input");
      const parsed = parsePlayerNames(input?.value || "");
      if (!parsed.length) {
        input?.focus();
        return;
      }
      audio.playSfx("button_click");
      const added = mergeNamesIntoPlayerBank(parsed);
      if (input) input.value = "";
      if (added) {
        showToast(`Saved ${parsed.length} player${parsed.length === 1 ? "" : "s"} to bank.`);
      } else {
        showToast("Already in Player Bank.");
      }
      renderRosterModal();
    };

    $("btn-roster-bank-add")?.addEventListener("click", addQuickBankNames);
    $("roster-bank-quick-input")?.addEventListener("input", () => {
      renderRosterModal();
    });
    $("roster-bank-quick-input")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        addQuickBankNames();
      }
    });

    const benchTrayEl = $("player-bench-tray");
    if (benchTrayEl) {
      benchTrayEl.addEventListener("dragover", (e) => {
        if (!draggedPlayerPayload || draggedPlayerPayload.sourceTeamIdx === null) return;
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
        benchTrayEl.classList.add("drop-target-active");
      });
      benchTrayEl.addEventListener("dragleave", (e) => {
        if (!benchTrayEl.contains(e.relatedTarget)) {
          benchTrayEl.classList.remove("drop-target-active");
        }
      });
      benchTrayEl.addEventListener("drop", (e) => {
        benchTrayEl.classList.remove("drop-target-active");
        if (!draggedPlayerPayload || draggedPlayerPayload.sourceTeamIdx === null) return;
        e.preventDefault();
        const { name, sourceTeamIdx } = draggedPlayerPayload;
        draggedPlayerPayload = null;
        movePlayerToBench(name, sourceTeamIdx);
      });
      benchTrayEl.addEventListener("click", (e) => {
        if (e.target.closest(".player-pill")) return;
        if (state.setup.selectedPlayer && state.setup.selectedPlayer.sourceTeamIdx !== null) {
          movePlayerToBench(state.setup.selectedPlayer.name, state.setup.selectedPlayer.sourceTeamIdx);
        }
      });
    }

    $("btn-fill-order-teams")?.addEventListener("click", () => {
      fillTeamsInOrder();
    });

    $("btn-randomize-teams")?.addEventListener("click", () => {
      const hasPartial = getAssignedPlayerCount() > 0 && (state.setup.unassignedPlayers || []).length > 0;
      randomizeDraftedTeams({ dealRemainingOnly: hasPartial });
    });

    $("btn-reshuffle-all-teams")?.addEventListener("click", () => {
      randomizeDraftedTeams({ dealRemainingOnly: false });
    });

    $("btn-introduce-teams")?.addEventListener("click", () => {
      audio.playSfx("button_click");
      runTeamIntroductions();
    });

    $("btn-generate-icons").addEventListener("click", async () => {
      if (state.setup.numTeams === 0) return;
      audio.playSfx("button_click");
      state.setup.mascotsBatchBusy = true;
      prefetchStep1TeamCheckinLine();
      for (let i = 0; i < state.setup.numTeams; i++) {
        state.setup.assignedMascots[i] = true;
      }
      state.mascotsGenerated = true;
      updateTeamActionLabels();
      renderTeamInputs({ skipAutoMascotFetch: true });
      document.querySelectorAll(".team-avatar-setup").forEach((img) => img.classList.add("loading"));
      document.querySelectorAll(".team-avatar-box").forEach((box) => box.classList.add("generating"));
      try {
        const lib = await getMascotLibrary();
        const bankPool = shuffleArray([
          ...(lib.builtins || []).map((b) => ({ builtinId: b.id, cacheKey: null })),
          ...(lib.saved || []).map((s) => ({ builtinId: null, cacheKey: s.cache_key })),
        ]);
        const assignments = buildSetupTeamIconItems().map((item, idx) => ({
          name: item.name,
          builtinId: bankPool.length ? bankPool[idx % bankPool.length].builtinId : null,
          cacheKey: bankPool.length ? bankPool[idx % bankPool.length].cacheKey : null,
        }));
        await pinAndPreloadOfflineMascots(assignments);
        renderTeamInputs();
      } finally {
        document.querySelectorAll(".team-avatar-setup").forEach((img) => img.classList.remove("loading"));
        document.querySelectorAll(".team-avatar-box").forEach((box) => box.classList.remove("generating"));
        state.setup.mascotsBatchBusy = false;
        syncStep1GuidedProgression();
      }
    });

    $("btn-fun-names").addEventListener("click", async () => {
      if (state.setup.numTeams === 0) return;
      audio.playSfx("button_click");
      state.funNamesGenerated = true;
      const teamCount = state.setup.numTeams;
      const existingMembers = Array.from({ length: teamCount }, (_, i) =>
        Array.isArray(state.setup.teamMembers[i]) ? [...state.setup.teamMembers[i]] : []
      );
      const lib = await getMascotLibrary();
      const offlineAssignments = pickOfflineMatchedFunTeams(teamCount, lib);
      const nextNames = offlineAssignments.map((a) => a.name);
      await applyShuffledTeamsAndMascots(nextNames, existingMembers, { offlineAssignments });
    });

    document.querySelectorAll("#format-preset-switch .format-preset-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        audio.playSfx("button_click");
        if (btn.dataset.preset === "classic") {
          state.setup.selectedFormats = new Set(["standard"]);
        } else {
          state.setup.selectedFormats = new Set(ALL_QUESTION_FORMATS);
        }
        syncFormatDeckUi();
        scheduleFormatBriefingPrefetch(150);
        renderStep1ShowPreview();
        renderLaunchSummary();
        scheduleWizardNextStrobe(2, WIZARD_NEXT_STROBE_DELAY_MS);
      });
    });

    $("btn-explain-formats")?.addEventListener("click", () => {
      audio.playSfx("button_click");
      clearWizardNextStrobe(2);
      playFormatBriefing();
    });

    document.querySelectorAll("#format-tiles-grid .format-tile").forEach((tile) => {
      tile.addEventListener("click", (e) => {
        const speakTrigger = e.target.closest(".format-tile-speak");
        if (speakTrigger) {
          e.stopPropagation();
          clearWizardNextStrobe(2);
          playSingleFormatExplanation(speakTrigger.dataset.explainQtype);
          return;
        }
        const qtype = tile.dataset.qtype;
        if (!qtype) return;
        const sel = state.setup.selectedFormats;
        if (sel.has(qtype)) {
          if (sel.size <= 1) {
            showToast("Keep at least one question format enabled!");
            return;
          }
          sel.delete(qtype);
        } else {
          sel.add(qtype);
        }
        audio.playSfx("button_click");
        syncFormatDeckUi();
        scheduleFormatBriefingPrefetch(350);
        renderStep1ShowPreview();
        renderLaunchSummary();
        scheduleWizardNextStrobe(2, WIZARD_NEXT_STROBE_DELAY_MS);
      });

      const qtype = tile.dataset.qtype;
      if (FORMAT_RULE_SCRIPTS[qtype]) {
        tile.addEventListener("contextmenu", (e) => {
          e.preventDefault();
          clearWizardNextStrobe(2);
          playSingleFormatExplanation(qtype);
        });
      }
    });

    document.querySelectorAll("#timer-pills .choice-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        audio.playSfx("button_click");
        document.querySelectorAll("#timer-pills .choice-pill").forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        state.setup.timerSeconds = Number(pill.dataset.timer);
        renderStep1ShowPreview();
        scheduleWizardNextStrobe(2, WIZARD_NEXT_STROBE_DELAY_MS);
      });
    });

    $("btn-step1-next").addEventListener("click", () => {
      flushDraftInputToBench({ silent: true });
      if (!isStep1Ready()) {
        showToast("Give every player/team a name and a mascot first.");
        return;
      }
      audio.playSfx("button_click");
      if (state.setup.numTeams === 0) {
        applyTeamCountChange(2, { isManual: false });
      }
      const unassigned = state.setup.unassignedPlayers || [];
      if (unassigned.length > 0) {
        const banner = $("step1-unassigned-banner");
        const textEl = $("step1-unassigned-text");
        if (banner && textEl) {
          const preview =
            unassigned.length <= 4
              ? unassigned.join(", ")
              : `${unassigned.slice(0, 4).join(", ")} +${unassigned.length - 4} more`;
          textEl.textContent = isTeamMode()
            ? `⚠️ ${unassigned.length} player${unassigned.length === 1 ? " isn't" : "s aren't"} on a team yet (${preview}).`
            : `⚠️ ${unassigned.length} extra player${unassigned.length === 1 ? " is" : "s are"} on the bench (${preview}).`;
          banner.classList.remove("hidden");
          banner.scrollIntoView({ behavior: "smooth", block: "nearest" });
          return;
        }
      }
      hideUnassignedBanner();
      setWizardStep(2);
    });

    $("btn-deal-and-continue")?.addEventListener("click", () => {
      if (!isTeamMode()) {
        setPlayMode("teams", { skipRender: true });
      }
      randomizeDraftedTeams({ dealRemainingOnly: true });
      setWizardStep(2);
    });

    $("btn-continue-unassigned")?.addEventListener("click", () => {
      audio.playSfx("button_click");
      hideUnassignedBanner();
      setWizardStep(2);
    });

    // Setup Step 2 (Gameplay)
    $("btn-step2-prev").addEventListener("click", () => {
      audio.playSfx("button_click");
      setWizardStep(1);
    });
    $("btn-step2-next").addEventListener("click", () => {
      if (!isStep2Ready()) return;
      audio.playSfx("button_click");
      setWizardStep(3, { fromStep1: true });
    });

    // Setup Step 3 (Categories)
    // Suppress slot blur-commit when clicking category chips/buttons so live filtering never commits partial filter text
    $("categories-groups")?.addEventListener("mousedown", () => suppressDraftBlurBriefly());
    $("custom-cats-row")?.addEventListener("mousedown", () => suppressDraftBlurBriefly());
    $("btn-random-team-cats")?.addEventListener("mousedown", () => suppressDraftBlurBriefly());
    $("btn-random-cats")?.addEventListener("mousedown", () => suppressDraftBlurBriefly());
    $("btn-clear-cats")?.addEventListener("mousedown", () => suppressDraftBlurBriefly());
    $("btn-announce-cats")?.addEventListener("mousedown", () => suppressDraftBlurBriefly());
    $("btn-step3-prev")?.addEventListener("mousedown", () => suppressDraftBlurBriefly());
    $("btn-step3-next")?.addEventListener("mousedown", () => suppressDraftBlurBriefly());

    const CATEGORIES_STUDY_QUIPS = [
      "Time to study up on these categories — phones down, brains on!",
      "Time to cram! You have roughly twelve seconds to become an expert in all of these.",
      "Study up, teams — once the clock starts, Wikipedia is strictly off-limits!",
      "Quick, dust off those brain cells — it's time to study up on these categories!",
      "Memorize this board! Bonus points for looking confident even if you're panicking.",
      "Hope you brushed up on these — no peeking under the table!",
    ];
    let lastCategoryStudyQuipIdx = -1;

    function closeCategoriesAnnounceOverlay() {
      const overlay = $("overlay-categories-announce");
      if (overlay && !overlay.classList.contains("hidden")) {
        overlay.classList.add("hidden");
        audio.stopTts();
      }
    }

    function openCategoriesAnnounceOverlay() {
      const overlay = $("overlay-categories-announce");
      const card = $("categories-announce-card");
      const titleEl = $("categories-announce-title");
      const pillsWrap = $("categories-announce-pills");
      if (!overlay || !pillsWrap) return;

      const n = state.setup.numTeams;
      const teamMode = isTeamMode();
      const selectedEntries = [];
      for (let idx = 0; idx < n; idx++) {
        const teamPicks = state.setup.teamPicks[idx] || [];
        const ownerName =
          (state.setup.teamNames[idx] || "").trim() ||
          (teamMode ? `Team ${idx + 1}` : `Player ${idx + 1}`);
        const accent = getTeamAccent(idx);
        for (const cat of teamPicks) {
          selectedEntries.push({ cat, accent, ownerName });
        }
      }
      if (!selectedEntries.length) return;

      const tod = getTimeOfDay();
      if (titleEl) {
        titleEl.textContent = `${tod.possessiveTitle} Categories`;
      }

      pillsWrap.innerHTML = "";
      selectedEntries.forEach((entry, i) => {
        const pill = document.createElement("span");
        pill.className = "categories-announce-pill";
        pill.style.setProperty("--team-accent", entry.accent);
        pill.style.setProperty("--pill-idx", String(i));
        pill.textContent = entry.cat;
        pill.title = `${entry.cat} — picked by ${entry.ownerName}`;
        pillsWrap.appendChild(pill);
      });

      let quipIdx = Math.floor(Math.random() * CATEGORIES_STUDY_QUIPS.length);
      if (CATEGORIES_STUDY_QUIPS.length > 1 && quipIdx === lastCategoryStudyQuipIdx) {
        quipIdx = (quipIdx + 1) % CATEGORIES_STUDY_QUIPS.length;
      }
      lastCategoryStudyQuipIdx = quipIdx;
      const quip = CATEGORIES_STUDY_QUIPS[quipIdx];

      overlay.classList.remove("hidden");
      if (card) {
        card.classList.remove("intro-enter");
        void card.offsetWidth;
        card.classList.add("intro-enter");
      }

      const names = selectedEntries.map((e) => e.cat);
      clearWizardNextStrobe(3);
      const myStrobeToken = wizardNextStrobeToken;
      audio.speak(`${tod.possessiveCap} categories are: ${formatSpokenList(names)}. ${quip}`, {
        onDone: () => {
          if (state.setup.step === 3 && myStrobeToken === wizardNextStrobeToken) {
            scheduleWizardNextStrobe(3, WIZARD_NEXT_STROBE_DELAY_MS);
          }
        },
      });
    }

    $("btn-announce-cats")?.addEventListener("click", () => {
      audio.playSfx("button_click");
      openCategoriesAnnounceOverlay();
    });
    $("btn-categories-announce-close")?.addEventListener("click", () => {
      audio.playSfx("button_click");
      closeCategoriesAnnounceOverlay();
    });
    $("overlay-categories-announce")?.addEventListener("click", (e) => {
      if (e.target === e.currentTarget) {
        closeCategoriesAnnounceOverlay();
      }
    });

    $("btn-random-team-cats")?.addEventListener("click", () => {
      audio.playSfx("button_click");
      cancelPendingDraftAdvance();
      flushUncommittedDraftInputs({ announce: false });
      syncTeamPicksArray();
      const maxPicks = getMaxPicksPerTeam();
      const t = state.setup.activeDraftTeam;
      const teamName = getSetupTeamDisplayName(t);
      const allCats = (state.categoriesData && state.categoriesData.all) || [];
      const available = allCats.filter((c) => !findCategoryOwner(c));
      const newlyPicked = [];
      while (state.setup.teamPicks[t].length < maxPicks && available.length > 0) {
        const pickIdx = Math.floor(Math.random() * available.length);
        const chosen = available.splice(pickIdx, 1)[0];
        state.setup.teamPicks[t].push(chosen);
        newlyPicked.push(chosen);
      }
      state.setup.activeDraftTeam = t;
      renderCategories();
      const quip = hostLine("randomFillQuips");
      const spoken = newlyPicked.length
        ? `${quip} ${formatRandomCategorySummary(teamName, newlyPicked)}.`
        : `${teamName} already has ${maxPicks} selections.`;
      speakCategorySelection(spoken, t);
    });

    $("btn-random-cats")?.addEventListener("click", () => {
      audio.playSfx("button_click");
      cancelPendingDraftIntro();
      cancelPendingDraftAdvance();
      flushUncommittedDraftInputs({ announce: false });
      syncTeamPicksArray();
      state.setup.draftSpotlightRevealed = true;
      const maxPicks = getMaxPicksPerTeam();
      const allFilledBefore =
        state.setup.numTeams > 0 &&
        state.setup.teamPicks
          .slice(0, state.setup.numTeams)
          .every((arr) => (arr || []).length >= maxPicks);
      if (allFilledBefore) {
        state.setup.teamPicks = Array.from({ length: state.setup.numTeams }, () => []);
        state.setup.activeDraftTeam = 0;
      }
      const beforeCounts = state.setup.teamPicks
        .slice(0, state.setup.numTeams)
        .map((arr) => arr.length);
      const pool = [...(state.categoriesData.all || [])].sort(() => Math.random() - 0.5);
      for (const candidate of pool) {
        const allFilled = state.setup.teamPicks
          .slice(0, state.setup.numTeams)
          .every((arr) => arr.length >= maxPicks);
        if (allFilled) break;
        if (!findCategoryOwner(candidate)) {
          addCategoryPick(candidate);
        }
      }
      state.setup.draftSummaryVisible = true;
      renderCategories();
      const teamSummaries = [];
      for (let t = 0; t < state.setup.numTeams; t++) {
        const added = (state.setup.teamPicks[t] || []).slice(beforeCounts[t]);
        if (added.length > 0) {
          teamSummaries.push(
            formatRandomCategorySummary(getSetupTeamDisplayName(t), added, {
              multiTeam: state.setup.numTeams > 1,
            })
          );
        }
      }
      const quip = hostLine("randomFillQuips");
      const fillTod = getTimeOfDay();
      const poolOutro =
        teamSummaries.length > 1 ? ` All shuffled into ${fillTod.possessiveLower} shared pool.` : "";
      clearWizardNextStrobe(3);
      const myStrobeToken = wizardNextStrobeToken;
      audio.speak(
        teamSummaries.length ? `${quip} ${teamSummaries.join(". ")}.${poolOutro}` : quip,
        {
          onDone: () => {
            if (
              state.setup.step === 3 &&
              getSelectedCategories().length > 0 &&
              myStrobeToken === wizardNextStrobeToken
            ) {
              scheduleWizardNextStrobe(3, WIZARD_NEXT_STROBE_DELAY_MS);
            }
          },
        }
      );
    });

    $("btn-clear-cats").addEventListener("click", () => {
      audio.playSfx("button_click");
      clearWizardNextStrobe(3);
      closeCategoriesAnnounceOverlay();
      cancelPendingDraftIntro();
      cancelPendingDraftAdvance();
      state.setup.draftSpotlightRevealed = true;
      state.setup.teamPicks = Array.from({ length: state.setup.numTeams }, () => []);
      state.setup.activeDraftTeam = 0;
      renderCategories();
    });

    $("toggle-default-bank").addEventListener("change", (e) => {
      state.setup.useDefaultBank = e.target.checked;
      updateCategoryDraftOfflineLock();
      renderCategories();
      renderStep1ShowPreview();
      renderLaunchSummary();
      handleSetupConfigChangedOnLateSteps();
    });

    $("btn-step3-prev").addEventListener("click", () => {
      audio.playSfx("button_click");
      closeCategoriesAnnounceOverlay();
      setWizardStep(2);
    });
    $("btn-step3-next").addEventListener("click", () => {
      if (getSelectedCategories().length === 0) return;
      audio.playSfx("button_click");
      closeCategoriesAnnounceOverlay();
      setWizardStep(4);
    });

    // Setup Step 4 (Difficulty & Launch)
    document.querySelectorAll("#difficulty-cards .diff-card").forEach((card) => {
      card.addEventListener("click", () => {
        audio.playSfx("button_click");
        const diff = card.dataset.diff;
        if (state.setup.difficulties.has(diff)) {
          if (state.setup.difficulties.size > 1) {
            state.setup.difficulties.delete(diff);
          }
        } else {
          state.setup.difficulties.add(diff);
        }
        document.querySelectorAll("#difficulty-cards .diff-card").forEach((c) => {
          c.classList.toggle("active", state.setup.difficulties.has(c.dataset.diff));
        });
        $("setup-error")?.classList.add("hidden");
        syncStep4NextButton();
        renderLaunchSummary();
        speakDifficultySelection();
        scheduleWizardNextStrobe(4, WIZARD_NEXT_STROBE_DELAY_MS);
      });
    });

    document.querySelectorAll(".preset-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        audio.playSfx("button_click");
        state.setup.difficulties = new Set(btn.dataset.diffs.split(","));
        document.querySelectorAll("#difficulty-cards .diff-card").forEach((c) => {
          c.classList.toggle("active", state.setup.difficulties.has(c.dataset.diff));
        });
        $("setup-error")?.classList.add("hidden");
        syncStep4NextButton();
        renderLaunchSummary();
        speakDifficultySelection();
        scheduleWizardNextStrobe(4, WIZARD_NEXT_STROBE_DELAY_MS);
      });
    });

    $("btn-step4-prev").addEventListener("click", () => {
      audio.playSfx("button_click");
      setWizardStep(3);
    });
    $("btn-step4-next").addEventListener("click", () => {
      audio.playSfx("button_click");
      if (state.setup.difficulties.size === 0) {
        const msg = "Please select at least one difficulty tier (or Balanced Mix) first.";
        $("setup-error").textContent = msg;
        $("setup-error").classList.remove("hidden");
        showToast(msg, 4000);
        return;
      }
      const effectiveOfflineBank = isEffectiveOfflineBank();
      const categories = getSelectedCategories();
      if (!effectiveOfflineBank && categories.length === 0) {
        const msg = "Please draft at least one category in Step 3 or enable the Offline Default Bank.";
        $("setup-error").textContent = msg;
        $("setup-error").classList.remove("hidden");
        showToast(msg, 4000);
        return;
      }
      $("setup-error")?.classList.add("hidden");
      setWizardStep(5);
    });

    // Setup Step 5 (Get Questions & Warm-Up)
    $("btn-step5-prev").addEventListener("click", () => {
      audio.playSfx("button_click");
      setWizardStep(4);
    });
    $("btn-step5-next").addEventListener("click", () => {
      if (!isPreparedGameValid()) return;
      audio.playSfx("button_click");
      setWizardStep(6);
    });

    // Setup Step 6 (Broadcast Preview & Launch)
    $("btn-step6-prev").addEventListener("click", () => {
      audio.playSfx("button_click");
      setWizardStep(5);
    });
    $("btn-launch-game").addEventListener("click", () => {
      audio.playSfx("button_click");
      launchPreparedGame();
    });

    // Gameplay Controls
    $("btn-timer-pause").addEventListener("click", toggleTimerPause);
    $("btn-next-clue").addEventListener("click", handleNextClue);
    $("btn-reveal-answer").addEventListener("click", handleRevealAnswer);
    $("btn-skip-question").addEventListener("click", handleSkipQuestion);
    $("btn-replay-tts").addEventListener("click", () => {
      const q = state.game?.question;
      if (!q) return;
      if (
        !state.game.revealed &&
        q.question_type === "multiple_choice" &&
        q.choices?.length
      ) {
        const needsTurnStart = mcTurnCompletedQid !== q.id;
        const turnTimerSeconds = state.game.timer_seconds;
        runStagedMcQuestionSequence(q, {
          onComplete: needsTurnStart
            ? () => {
                if (isActiveMcTurn(q.id)) {
                  audio.playThinkingTheme();
                  startTimer(turnTimerSeconds);
                }
              }
            : null,
        });
        return;
      }
      const text = state.game.revealed ? q.answer : buildQuestionSpeechText(q);
      if (!state.game.revealed) {
        audio.speak(text, {
          onDone: () => {
            if (
              state.game?.phase === "playing" &&
              !state.game.revealed &&
              state.game.question?.id === q.id &&
              state.turnTimerStartedQid !== q.id
            ) {
              audio.playThinkingTheme();
              ensureTurnTimerStarted(q);
            }
          },
        });
      } else {
        audio.speak(text);
      }
    });

    $("btn-mark-correct").addEventListener("click", (e) => handleScore(true, null, e.currentTarget));
    $("btn-mark-wrong").addEventListener("click", (e) => handleScore(false, null, e.currentTarget));
    $("btn-google-check").addEventListener("click", (e) => handleGoogleCheckClick(e.currentTarget));
    $("btn-give-it-to-them").addEventListener("click", (e) => handleScore(true, null, e.currentTarget));
    $("btn-confirm-timeout-zero").addEventListener("click", (e) => handleScore(false, null, e.currentTarget));
    $("btn-google-check-timeout").addEventListener("click", (e) => handleGoogleCheckClick(e.currentTarget));
    $("btn-skip-fact-next").addEventListener("click", () => {
      audio.playSfx("button_click");
      advanceAfterAutoScore();
    });
    $("btn-google-check-auto").addEventListener("click", (e) => handleGoogleCheckClick(e.currentTarget));
    $("btn-google-check-closest").addEventListener("click", (e) => handleGoogleCheckClick(e.currentTarget));
    $("btn-google-again")?.addEventListener("click", (e) => handleGoogleCheckClick(e.currentTarget, true));

    $("btn-closest-exact-toggle")?.addEventListener("click", () => {
      audio.playSfx("button_click");
      state.closestExactManual = !state.closestExactManual;
      if (state.game) applyGameState(state.game);
    });
    $("btn-closest-confirm").addEventListener("click", (e) => {
      const picks = Array.from(state.closestWinnerPicks);
      if (picks.length === 0) {
        showToast("Select the winning team above first (or click No Winner)!");
        return;
      }
      handleScore(true, picks, e.currentTarget, null, {
        challengeWon: Boolean(state.challengeOverturnClosest),
        exactMatch: state.challengeOverturnClosest ? false : Boolean(state.closestExactManual),
      });
    });
    $("btn-closest-none").addEventListener("click", (e) => handleScore(false, [], e.currentTarget));
    $("btn-blitz-confirm")?.addEventListener("click", (e) => {
      const hits = state.blitzRecapFlags.filter(Boolean).length;
      const challengeHits = Array.from(state.blitzChallengeIndices).filter((idx) =>
        Boolean(state.blitzRecapFlags[idx])
      ).length;
      handleScore(hits > 0, null, e.currentTarget, hits, {
        blitzChallengeHits: challengeHits,
      });
    });
    $("btn-google-check-blitz")?.addEventListener("click", (e) =>
      handleGoogleCheckClick(e.currentTarget)
    );

    // Final Round
    if ($("btn-toggle-wager-mask")) {
      $("btn-toggle-wager-mask").addEventListener("click", () => {
        audio.playSfx("button_click");
        state.wagersMasked = !state.wagersMasked;
        applyWagerMaskState();
      });
    }
    $("btn-lock-wagers").addEventListener("click", handleLockWagers);
    $("btn-final-timer-pause")?.addEventListener("click", () => {
      audio.playSfx("button_click");
      toggleFinalTimerPause();
    });
    $("btn-final-reveal").addEventListener("click", handleFinalReveal);
    $("btn-final-replay").addEventListener("click", () => {
      const fq = state.game?.final_question;
      if (!fq) return;
      audio.speak(state.game.final_revealed ? fq.answer : fq.question);
    });
    $("btn-final-google").addEventListener("click", () => openGoogleFactCheck(state.game?.final_question?.question));
    $("btn-crown-winner").addEventListener("click", handleCrownWinner);

    // Winner Finale
    $("overlay-plaque-ceremony")?.addEventListener("click", () => {
      stopPlaqueCeremony({ mountResting: true });
    });
    $("btn-play-again-same").addEventListener("click", () => {
      audio.playSfx("button_click");
      const names = (state.game?.teams || []).map((t) => t.name);
      cleanupActiveMatchUi();
      launchGame(names.length ? names : null);
    });
    $("btn-play-again-new-cats").addEventListener("click", async () => {
      audio.playSfx("button_click");
      const names = (state.game?.teams || []).map((t) => t.name);
      const members = (state.game?.teams || []).map((t) =>
        Array.isArray(t.members) ? [...t.members] : []
      );
      cleanupActiveMatchUi();
      if (names.length) {
        state.setup.numTeams = names.length;
        state.setup.teamNames = [...names];
        state.setup.teamMembers = members;
      }
      state.setup.teamPicks = Array.from({ length: state.setup.numTeams }, () => []);
      state.setup.activeDraftTeam = 0;
      await apiJson("/api/game/reset", { method: "POST" }).catch(() => {});
      state.game = null;
      invalidatePreparedGame();
      updateUndoScoreButton();
      renderTeamInputs();
      renderCategories();
      showScreen("screen-setup");
      setWizardStep(3);
    });
    $("btn-new-setup").addEventListener("click", async () => {
      audio.playSfx("button_click");
      cleanupActiveMatchUi();
      await apiJson("/api/game/reset", { method: "POST" }).catch(() => {});
      state.game = null;
      invalidatePreparedGame();
      state.setup.teamCheckinSpoken = false;
      state.setup.pendingTeamCheckinLine = "";
      updateUndoScoreButton();
      showScreen("screen-setup");
      setWizardStep(1);
    });

    // Keyboard Shortcuts
    document.addEventListener("keydown", (e) => {
      const tag = (document.activeElement?.tagName || "").toUpperCase();
      const inInput = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      if (state.plaqueCeremonyActive) {
        if (e.key === "Escape") {
          stopPlaqueCeremony({ mountResting: true });
        }
        return;
      }
      if (state.teamIntroActive) {
        if (e.key === "Escape") {
          stopTeamIntroductions();
        }
        return;
      }
      if (!$("overlay-categories-announce")?.classList.contains("hidden")) {
        if (e.key === "Escape") {
          closeCategoriesAnnounceOverlay();
        }
        return;
      }
      if (e.key === "Escape" && state.setup.selectedPlayer) {
        state.setup.selectedPlayer = null;
        renderTeamInputs();
        return;
      }
      if (!$("modal-mascot-zoom").classList.contains("hidden")) {
        if (e.key === "Escape") {
          closeMascotZoom();
        } else if (state.mascotZoomCandidate && !state.mascotZoomDeleteTarget) {
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            stepMascotZoomCandidate(-1);
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            stepMascotZoomCandidate(1);
          } else if (e.key === "Enter") {
            e.preventDefault();
            acceptMascotZoomCandidate();
          }
        }
        return;
      }
      if (!$("modal-mascot-picker").classList.contains("hidden")) {
        if (e.key === "Escape") $("modal-mascot-picker").classList.add("hidden");
        return;
      }
      if (!$("modal-settings").classList.contains("hidden")) {
        if (e.key === "Escape") closeSettingsModal();
        return;
      }

      if (!$("overlay-loading")?.classList.contains("hidden")) {
        return;
      }

      if (!$("overlay-show-opener")?.classList.contains("hidden")) {
        if (e.key === "Enter" || e.key === " ") e.preventDefault();
        return;
      }

      if (!$("overlay-round")?.classList.contains("hidden")) {
        if (e.key === "Enter" || e.key === " ") e.preventDefault();
        return;
      }

      if (state.closestSpotlightBusy) {
        if (
          (e.key === "Enter" || e.key === " ") &&
          typeof state.dismissClosestWinnerSpotlight === "function"
        ) {
          e.preventDefault();
          state.dismissClosestWinnerSpotlight();
        }
        return;
      }

      if (!$("google-item-picker")?.classList.contains("hidden")) {
        if (e.key === "Escape") {
          $("google-item-picker").classList.add("hidden");
        }
        return;
      }

      if ($("screen-intro").classList.contains("active")) {
        if (e.key === "Enter") {
          e.preventDefault();
          enterStudioFromIntro();
        }
        return;
      }

      if (inInput) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const key = e.key.toLowerCase();
      const isBlitzTfActive = Boolean(
        state.game?.phase === "playing" &&
          !state.game.revealed &&
          state.game.question?.question_type === "rapid_fire_blitz" &&
          !$("blitz-stage-panel")?.classList.contains("hidden") &&
          !state.game.question?.blitz?.prompt_revealed &&
          state.game.question?.blitz?.current_is_true_false
      );
      if (key === "m") {
        $("btn-music-toggle").click();
      } else if (key === "f" && !isBlitzTfActive) {
        $("btn-fullscreen").click();
      } else if (state.game?.phase === "playing") {
        if (state.scoringInProgress) return;
        const isBlitzTurn = state.game.question?.question_type === "rapid_fire_blitz";
        if (!state.game.revealed) {
          if (isBlitzTurn) {
            const blitzPanelEl = $("blitz-stage-panel");
            if (!blitzPanelEl || blitzPanelEl.classList.contains("hidden")) return;
            const promptShown = Boolean(state.game.question?.blitz?.prompt_revealed);
            const isTrueFalse = Boolean(state.game.question?.blitz?.current_is_true_false);
            if (!promptShown && isTrueFalse) {
              if (key === "t") {
                handleBlitzGrade(false, false, "True");
              } else if (key === "f") {
                handleBlitzGrade(false, false, "False");
              } else if (key === "x") {
                handleBlitzGrade(false, true);
              } else if (key === "p") {
                toggleTimerPause();
              }
            } else if (!promptShown && (e.key === "Enter" || e.key === " ")) {
              e.preventDefault();
              handleBlitzRevealPrompt();
            } else if (promptShown && key === "y") {
              e.preventDefault();
              handleBlitzGrade(true, false);
            } else if (promptShown && key === "n") {
              handleBlitzGrade(false, false);
            } else if (!promptShown && key === "x") {
              handleBlitzGrade(false, true);
            } else if (key === "p") {
              toggleTimerPause();
            }
          } else {
            if ($("pre-reveal-actions")?.classList.contains("hidden")) return;
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleRevealAnswer();
            } else if (
              state.game.question?.question_type === "multiple_choice" &&
              ["a", "b", "c", "d"].includes(key)
            ) {
              const mcIdx = ["a", "b", "c", "d"].indexOf(key);
              const mcGridEl = $("mc-choices-grid");
              const targetTile = mcGridEl?.querySelectorAll(".mc-tile")?.[mcIdx];
              if (
                mcGridEl &&
                !mcGridEl.classList.contains("hidden") &&
                targetTile &&
                !targetTile.classList.contains("mc-tile-staged-hidden")
              ) {
                audio.playSfx("button_click");
                handleMcPick(mcIdx, targetTile);
              }
            } else if (
              state.game.question?.question_type === "two_truths_lie" &&
              ["1", "2", "3", "a", "b", "c"].includes(key)
            ) {
              const ttlListEl = $("ttl-choices-list");
              if (ttlListEl && !ttlListEl.classList.contains("hidden")) {
                const ttlIdx = ["1", "2", "3"].includes(key)
                  ? ["1", "2", "3"].indexOf(key)
                  : ["a", "b", "c"].indexOf(key);
                audio.playSfx("button_click");
                handleMcPick(ttlIdx);
              }
            } else if (key === "c" && !$("btn-next-clue").classList.contains("hidden")) {
              handleNextClue();
            } else if (key === "x" && !$("btn-skip-question").classList.contains("hidden")) {
              handleSkipQuestion();
            } else if (key === "r" && !$("btn-replay-tts").classList.contains("hidden")) {
              $("btn-replay-tts").click();
            } else if (key === "p") {
              toggleTimerPause();
            }
          }
        } else {
          if (isBlitzTurn && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            $("btn-blitz-confirm")?.click();
          } else if (state.autoScored && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            advanceAfterAutoScore();
          } else if (
            !state.autoScored &&
            !isBlitzTurn &&
            key === "y" &&
            state.game.question?.question_type !== "closest_guess"
          ) {
            handleScore(true);
          } else if (!state.autoScored && !isBlitzTurn && key === "n") {
            if (state.game.question?.question_type === "closest_guess") {
              handleScore(false, []);
            } else {
              handleScore(false);
            }
          } else if (key === "g") {
            handleGoogleCheckClick(null, true);
          } else if (key === "r") {
            $("btn-replay-tts").click();
          }
        }
      } else if (state.game?.phase === "final_question" && !state.game.final_revealed) {
        if ($("final-pre-reveal")?.classList.contains("hidden")) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleFinalReveal();
        } else if (key === "r") {
          $("btn-final-replay").click();
        }
      }
    });
  }

  async function init() {
    bindEvents();
    try {
      const [cfg, cats] = await Promise.all([
        apiJson("/api/config"),
        apiJson("/api/categories"),
      ]);
      state.config = cfg;
      state.categoriesData = cats;
      syncStudioSfxSettings(cfg.settings);
      renderRosterModal();

      const voiceAlias = { "Kokoro-82M": "uncle-buck", "Piper": "piper", "edge-tts": "princess" };
      const rawVoice = cfg.settings.tts_engine || "gemini-kore";
      audio.voiceEngine = voiceAlias[rawVoice] || rawVoice;
      if ($("cfg-tts-engine")) $("cfg-tts-engine").value = audio.voiceEngine;
      state.setup.timerSeconds = cfg.settings.default_timer_seconds ?? 30;
      state.setup.useSearchGrounding = Boolean(cfg.settings.use_search_grounding);
      state.setup.mascotTheme = cfg.settings.mascot_theme || "vintage_pub";

      document.querySelectorAll("#timer-pills .choice-pill").forEach((pill) => {
        pill.classList.toggle("active", Number(pill.dataset.timer) === state.setup.timerSeconds);
      });

      applyDisplayMode(cfg.settings.display_mode || "standard");
      syncTimeOfDayCopy();
      syncFormatDeckUi();
      renderTeamInputs();
      renderCategories();
      updateZeroTokenUi();
    } catch (err) {
      showToast(`Startup warning: ${err.message}`);
    }

    let tvResizeTimer = null;
    const refreshTvZoom = () => {
      if (getDisplayMode() !== "tv_maximized") return;
      clearTimeout(tvResizeTimer);
      tvResizeTimer = setTimeout(() => applyDisplayMode("tv_maximized"), 80);
    };
    window.addEventListener("resize", refreshTvZoom);
    document.addEventListener("fullscreenchange", refreshTvZoom);

    window.addEventListener("storage", (e) => {
      if (e.key === "trivia_royale_sfx_picks" && e.newValue) {
        try {
          syncStudioSfxSettings({ sfx_picks: JSON.parse(e.newValue) });
        } catch (_) {}
      } else if (e.key === "trivia_royale_sfx_hidden_ids" && e.newValue) {
        try {
          syncStudioSfxSettings({ sfx_hidden_ids: JSON.parse(e.newValue) });
        } catch (_) {}
      }
    });
    window.addEventListener("focus", () => {
      if (!window.TriviaStudioSfx) return;
      apiJson("/api/config")
        .then((fresh) => {
          syncStudioSfxSettings(fresh?.settings);
        })
        .catch(() => {});
    });

    startIntroSequence();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
