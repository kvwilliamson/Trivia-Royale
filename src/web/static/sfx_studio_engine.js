/**
 * Exact Broadcast Sound Studio Web Audio Engine for Trivia Royale.
 * Contains the verbatim Web Audio API recipes auditioned and selected
 * in sfx_studio.html so in-game playback is 100% identical to the Studio:
 *   - head_to_head:      H2H-17   (Big-Band Game-Show Theme Bumper, ~2.4s)
 *   - correct:           RIGHT-1  (Classic 2-Note Game-Show 'Ding-DING!')
 *   - wrong:             WRONG-10 (Crisp Two-Tap Wood Marimba Drop)
 *   - format_standard:         STD-14   (Crisp Marimba Broadcast Tag)
 *   - format_mc:               MC-6     (4 Soft Bubble Waterdrops)
 *   - format_three_clue:       3C-4     (3 Crisp Woodblock Clues)
 *   - format_two_truths_lie:   TTL-2    (Detective Pizzicato Pluck Trio)
 *   - format_rapid_fire_blitz: BLITZ-3  (Turbo 6-Beat Sprint & Lock)
 */
(() => {
  "use strict";

  const reverbCache = new WeakMap();

  function getReverb(ctx) {
    let node = reverbCache.get(ctx);
    if (node) return node;
    const len = Math.floor(ctx.sampleRate * 1.15);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = ir.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / ctx.sampleRate;
        const white = Math.random() * 2 - 1;
        lp = lp * 0.72 + white * 0.28; // warm studio hall damping
        const early = i < ctx.sampleRate * 0.04 ? 0.55 : 1.0;
        data[i] = lp * early * Math.exp(-3.4 * t);
      }
    }
    node = ctx.createConvolver();
    node.buffer = ir;
    reverbCache.set(ctx, node);
    return node;
  }

  function createStudioBus(ctx, wetAmt = 0.26, volume = 0.95) {
    const input = ctx.createGain();
    const dry = ctx.createGain();
    const wet = ctx.createGain();
    const master = ctx.createGain();
    const comp = ctx.createDynamicsCompressor();
    dry.gain.value = 0.88;
    wet.gain.value = wetAmt;
    master.gain.value = volume;
    comp.threshold.value = -4;
    comp.knee.value = 6;
    comp.ratio.value = 8;
    comp.attack.value = 0.003;
    comp.release.value = 0.14;

    const rev = getReverb(ctx);
    input.connect(dry);
    input.connect(rev);
    rev.connect(wet);
    dry.connect(master);
    wet.connect(master);
    master.connect(comp);
    comp.connect(ctx.destination);
    return input;
  }

  function malletClick(ctx, bus, t, freq = 2800, gain = 0.14) {
    const now = ctx.currentTime + t;
    const dur = 0.018;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = freq;
    bp.Q.value = 1.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, now);
    src.connect(bp);
    bp.connect(g);
    g.connect(bus);
    src.start(now);
  }

  function bellChime(ctx, bus, freq, t, dur = 1.1, gain = 0.34, shimmer = true) {
    const now = ctx.currentTime + t;
    malletClick(ctx, bus, t, Math.min(5000, freq * 3.5), gain * 0.25);
    const partials = [
      { mult: 1.0, amp: 1.0, d: dur },
      { mult: 2.0, amp: 0.34, d: dur * 0.72 },
      { mult: 3.0, amp: 0.16, d: dur * 0.45 },
      { mult: 4.0, amp: 0.08, d: dur * 0.28 },
    ];
    partials.forEach((p, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq * p.mult, now);
      if (shimmer && idx === 0) osc.detune.setValueAtTime(1.5, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(gain * p.amp, now + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, now + p.d);
      osc.connect(g);
      g.connect(bus);
      osc.start(now);
      osc.stop(now + p.d + 0.03);
    });
    if (shimmer) {
      const osc2 = ctx.createOscillator();
      const g2 = ctx.createGain();
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(freq * 1.0035, now);
      g2.gain.setValueAtTime(0.0001, now);
      g2.gain.linearRampToValueAtTime(gain * 0.36, now + 0.008);
      g2.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.9);
      osc2.connect(g2);
      g2.connect(bus);
      osc2.start(now);
      osc2.stop(now + dur + 0.03);
    }
  }

  function brassEnsemble(ctx, bus, freqs, t, dur = 0.55, gain = 0.24, cutoffPeak = 2400) {
    const now = ctx.currentTime + t;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.value = 1.6;
    filter.frequency.setValueAtTime(340, now);
    filter.frequency.exponentialRampToValueAtTime(cutoffPeak, now + 0.045);
    filter.frequency.exponentialRampToValueAtTime(Math.max(420, cutoffPeak * 0.45), now + dur);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gain, now + 0.028);
    env.gain.setValueAtTime(gain * 0.88, now + Math.max(0.04, dur - 0.1));
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    filter.connect(env);
    env.connect(bus);

    const detunes = [-8, -2.5, 3.5, 9];
    freqs.forEach((f) => {
      detunes.forEach((cents) => {
        const osc = ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(f, now);
        osc.detune.setValueAtTime(cents, now);
        osc.connect(filter);
        osc.start(now);
        osc.stop(now + dur + 0.03);
      });
    });
  }

  function timpani(ctx, bus, freq = 98, t = 0, dur = 0.65, gain = 0.5) {
    const now = ctx.currentTime + t;
    malletClick(ctx, bus, t, 450, gain * 0.45);
    [1.0, 1.5, 1.98].forEach((m, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq * m * 1.28, now);
      osc.frequency.exponentialRampToValueAtTime(freq * m, now + 0.045);
      const a = gain * (idx === 0 ? 1 : idx === 1 ? 0.35 : 0.14);
      const d = dur * (idx === 0 ? 1 : 0.45);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(a, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, now + d);
      osc.connect(g);
      g.connect(bus);
      osc.start(now);
      osc.stop(now + d + 0.03);
    });
  }

  function marimbaHit(ctx, bus, freq, t, dur = 0.38, gain = 0.36) {
    const now = ctx.currentTime + t;
    malletClick(ctx, bus, t, freq * 2.4, gain * 0.35);
    [1.0, 3.98].forEach((r, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq * r, now);
      const d = idx === 0 ? dur : dur * 0.22;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(gain * (idx === 0 ? 1 : 0.25), now + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, now + d);
      osc.connect(g);
      g.connect(bus);
      osc.start(now);
      osc.stop(now + d + 0.02);
    });
  }

  function harpPluck(ctx, bus, freq, t, dur = 0.75, gain = 0.28) {
    const now = ctx.currentTime + t;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(Math.min(7000, freq * 6), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(300, freq * 1.4), now + dur * 0.7);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    [0, 3].forEach((det) => {
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime(det, now);
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    });
    filter.connect(g);
    g.connect(bus);
  }

  function wheelTick(ctx, bus, t, { pitch = 1150, bpFreq = 2600, decay = 0.024, gain = 0.32 } = {}) {
    const now = ctx.currentTime + t;
    const dur = 0.014;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = bpFreq;
    bp.Q.value = 2.4;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(gain * 0.85, now);
    src.connect(bp);
    bp.connect(ng);
    ng.connect(bus);
    src.start(now);

    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(pitch * 1.25, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.72, now + decay);
    og.gain.setValueAtTime(gain * 0.6, now);
    og.gain.exponentialRampToValueAtTime(0.0001, now + decay);
    osc.connect(og);
    og.connect(bus);
    osc.start(now);
    osc.stop(now + decay + 0.01);
  }

  const RECIPES = {
    // H2H-17 — Big-Band Game-Show Theme Bumper (~2.4s)
    head_to_head: {
      durationMs: 2450,
      play(ctx, volume = 1.0) {
        const bus = createStudioBus(ctx, 0.34, volume);
        const hits = [
          { t: 0.0, n: 523.25, d: 0.18 },
          { t: 0.22, n: 659.25, d: 0.18 },
          { t: 0.44, n: 783.99, d: 0.26 },
          { t: 0.78, n: 659.25, d: 0.18 },
          { t: 1.0, n: 783.99, d: 0.22 },
          { t: 1.28, n: 1046.5, d: 1.15 },
        ];
        hits.forEach((h, i) => {
          bellChime(ctx, bus, h.n, h.t, h.d + 0.25, 0.3);
          brassEnsemble(ctx, bus, [h.n * 0.5, h.n * 0.75, h.n], h.t, h.d, i === 5 ? 0.28 : 0.2, 2700);
        });
        timpani(ctx, bus, 130.81, 1.28, 0.85, 0.5);
      },
    },
    // RIGHT-1 — Classic 2-Note Game-Show 'Ding-DING!'
    correct: {
      durationMs: 1180,
      play(ctx, volume = 0.98) {
        const bus = createStudioBus(ctx, 0.32, volume);
        bellChime(ctx, bus, 783.99, 0.0, 0.55, 0.32);
        bellChime(ctx, bus, 1174.66, 0.11, 1.05, 0.38);
      },
    },
    // WRONG-10 — Crisp Two-Tap Wood Marimba Drop
    wrong: {
      durationMs: 580,
      play(ctx, volume = 0.98) {
        const bus = createStudioBus(ctx, 0.24, volume);
        marimbaHit(ctx, bus, 349.23, 0.0, 0.24, 0.38);
        marimbaHit(ctx, bus, 261.63, 0.14, 0.42, 0.4);
      },
    },
    // STD-14 — Crisp Marimba Broadcast Tag
    format_standard: {
      durationMs: 600,
      play(ctx, volume = 0.95) {
        const bus = createStudioBus(ctx, 0.18, volume);
        marimbaHit(ctx, bus, 783.99, 0.0, 0.16, 0.3);
        marimbaHit(ctx, bus, 987.77, 0.09, 0.16, 0.3);
        marimbaHit(ctx, bus, 1174.66, 0.18, 0.28, 0.32);
        bellChime(ctx, bus, 1567.98, 0.18, 0.4, 0.16, false);
      },
    },
    // MC-6 — 4 Soft Bubble Waterdrops
    format_mc: {
      durationMs: 340,
      play(ctx, volume = 0.95) {
        const bus = createStudioBus(ctx, 0.1, volume);
        [523.25, 587.33, 659.25, 783.99].forEach((f, i) =>
          marimbaHit(ctx, bus, f, i * 0.065, 0.1, 0.28)
        );
      },
    },
    // 3C-4 — 3 Crisp Woodblock Clues
    format_three_clue: {
      durationMs: 320,
      play(ctx, volume = 0.95) {
        const bus = createStudioBus(ctx, 0.1, volume);
        [523.25, 659.25, 783.99].forEach((f, i) =>
          marimbaHit(ctx, bus, f, i * 0.095, 0.11, 0.32)
        );
      },
    },
    // TTL-2 — Detective Pizzicato Pluck Trio
    format_two_truths_lie: {
      durationMs: 880,
      play(ctx, volume = 0.95) {
        const bus = createStudioBus(ctx, 0.24, volume);
        harpPluck(ctx, bus, 392.0, 0.0, 0.3, 0.28);
        harpPluck(ctx, bus, 466.16, 0.16, 0.3, 0.28);
        harpPluck(ctx, bus, 554.37, 0.34, 0.5, 0.3);
        bellChime(ctx, bus, 1108.73, 0.36, 0.45, 0.14, false);
      },
    },
    // BLITZ-3 — Turbo 6-Beat Sprint & Lock
    format_rapid_fire_blitz: {
      durationMs: 920,
      play(ctx, volume = 0.95) {
        const bus = createStudioBus(ctx, 0.2, volume);
        const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
        scale.forEach((f, i) => {
          marimbaHit(ctx, bus, f, i * 0.068, 0.11, 0.3);
          wheelTick(ctx, bus, i * 0.068, { pitch: 1100 + i * 140, bpFreq: 3200, decay: 0.016, gain: 0.2 });
        });
        bellChime(ctx, bus, 1567.98, 0.42, 0.48, 0.3, true);
        bellChime(ctx, bus, 1046.5, 0.42, 0.48, 0.24, false);
      },
    },
    // Subtle secondary beat ticks for Category & Difficulty lock-in
    badge_category: {
      durationMs: 130,
      play(ctx, volume = 0.6) {
        const bus = createStudioBus(ctx, 0.1, volume);
        wheelTick(ctx, bus, 0.0, { pitch: 1050, bpFreq: 2400, decay: 0.02, gain: 0.22 });
        marimbaHit(ctx, bus, 659.25, 0.0, 0.09, 0.2);
      },
    },
    badge_difficulty: {
      durationMs: 260,
      play(ctx, volume = 0.65) {
        const bus = createStudioBus(ctx, 0.14, volume);
        wheelTick(ctx, bus, 0.0, { pitch: 1280, bpFreq: 2800, decay: 0.02, gain: 0.22 });
        bellChime(ctx, bus, 987.77, 0.02, 0.24, 0.16, false);
      },
    },
  };

  window.TriviaStudioSfx = {
    has(name) {
      return Object.prototype.hasOwnProperty.call(RECIPES, name);
    },
    play(ctx, name, volume = 0.95) {
      const recipe = RECIPES[name];
      if (!recipe || !ctx) return 0;
      recipe.play(ctx, volume);
      return recipe.durationMs;
    },
  };
})();
