/**
 * Exact Broadcast Sound Studio Web Audio Engine for Trivia Royale.
 * Contains the verbatim Web Audio API recipes auditioned and selected
 * in sfx_studio.html so in-game playback is 100% identical to the Studio:
 *   - head_to_head:      H2H-17   (Big-Band Game-Show Theme Bumper, ~2.4s)
 *   - correct:           RIGHT-1  (Classic 2-Note Game-Show 'Ding-DING!')
 *   - wrong:             WRONG-10 (Crisp Two-Tap Wood Marimba Drop)
 *   - format_standard:   STD-7    (Soft Woodblock Double Pop)
 *   - format_mc:         MC-6     (4 Soft Bubble Waterdrops)
 *   - format_three_clue: 3C-10    (Light Music-Box Trio)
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
    // STD-7 — Soft Woodblock Double Pop
    format_standard: {
      durationMs: 230,
      play(ctx, volume = 0.95) {
        const bus = createStudioBus(ctx, 0.1, volume);
        marimbaHit(ctx, bus, 659.25, 0.0, 0.09, 0.32);
        marimbaHit(ctx, bus, 880.0, 0.08, 0.12, 0.32);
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
    // 3C-10 — Light Music-Box Trio
    format_three_clue: {
      durationMs: 520,
      play(ctx, volume = 0.95) {
        const bus = createStudioBus(ctx, 0.14, volume);
        [783.99, 987.77, 1174.66].forEach((f, i) =>
          bellChime(ctx, bus, f, i * 0.085, 0.32, 0.2, false)
        );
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
