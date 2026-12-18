/**
 * Unified Broadcast Sound Studio Web Audio Engine & Catalog for Trivia Royale.
 * Shared verbatim by both live gameplay (app.js) and the Broadcast SFX Studio
 * (sfx_studio.html) so auditioned sounds and in-game cues are 100% identical,
 * with live user selections persisted in ~/.trivia_royale/config.json.
 */
(() => {
  "use strict";

  const studioOutputCache = new WeakMap();
  let clipCurve = null;

  function getClipCurve() {
    if (clipCurve) return clipCurve;
    const n = 2048;
    clipCurve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      clipCurve[i] = Math.tanh(2.4 * x);
    }
    return clipCurve;
  }

  function getStudioOutput(ctx) {
    let cached = studioOutputCache.get(ctx);
    if (cached) return cached;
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
    const rev = ctx.createConvolver();
    rev.buffer = ir;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -4;
    comp.knee.value = 6;
    comp.ratio.value = 8;
    comp.attack.value = 0.003;
    comp.release.value = 0.14;

    rev.connect(comp);
    comp.connect(ctx.destination);
    cached = { rev, comp };
    studioOutputCache.set(ctx, cached);
    return cached;
  }

  function createStudioBus(ctx, wetAmt = 0.26, volume = 0.95) {
    const { rev, comp } = getStudioOutput(ctx);
    const input = ctx.createGain();
    const dry = ctx.createGain();
    const wetSend = ctx.createGain();
    dry.gain.value = 0.88 * volume;
    wetSend.gain.value = wetAmt * volume;

    input.connect(dry);
    input.connect(wetSend);
    dry.connect(comp);
    wetSend.connect(rev);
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

  function tubularBell(ctx, bus, freq, t, dur = 1.4, gain = 0.34) {
    const now = ctx.currentTime + t;
    malletClick(ctx, bus, t, 2200, gain * 0.3);
    const ratios = [1.0, 1.498, 2.0, 2.756, 3.98];
    ratios.forEach((r, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = i === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq * r, now);
      const d = dur * Math.pow(0.7, i);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(gain / (i * 1.15 + 1), now + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, now + d);
      osc.connect(g);
      g.connect(bus);
      osc.start(now);
      osc.stop(now + d + 0.03);
    });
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

  function solenoidBuzzer(ctx, bus, t, dur = 0.55, { fund = 110, cavity = 540, q = 1.7, gain = 0.36, flutterHz = 0, pitchDrop = 1.0 } = {}) {
    const now = ctx.currentTime + t;
    malletClick(ctx, bus, t, 900, 0.22);
    const pre = ctx.createGain();
    pre.gain.value = 1.1;

    const shaper = ctx.createWaveShaper();
    shaper.curve = getClipCurve();

    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(cavity, now);
    bp.Q.value = q;

    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(1650, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gain, now + 0.012);
    env.gain.setValueAtTime(gain * 0.92, now + Math.max(0.02, dur - 0.06));
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    [fund, fund * 1.498, fund * 2.0, fund * 2.51].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const og = ctx.createGain();
      osc.type = idx % 2 === 0 ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(f, now);
      if (pitchDrop !== 1.0) osc.frequency.exponentialRampToValueAtTime(f * pitchDrop, now + dur);
      og.gain.value = 1 / (idx + 1);
      osc.connect(og);
      og.connect(pre);
      osc.start(now);
      osc.stop(now + dur + 0.03);
    });

    if (flutterHz > 0) {
      const lfo = ctx.createOscillator();
      const lfoG = ctx.createGain();
      lfo.frequency.value = flutterHz;
      lfoG.gain.value = gain * 0.22;
      lfo.connect(lfoG);
      lfoG.connect(env.gain);
      lfo.start(now);
      lfo.stop(now + dur + 0.03);
    }

    pre.connect(shaper);
    shaper.connect(bp);
    bp.connect(lp);
    lp.connect(env);
    env.connect(bus);
  }

  function cymbalSwell(ctx, bus, t, dur = 0.55, gain = 0.24) {
    const now = ctx.currentTime + t;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 3200;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gain, now + dur * 0.85);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(hp);
    hp.connect(g);
    g.connect(bus);
    src.start(now);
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

  function slotSpin(ctx, bus, { count = 7, startStep = 0.032, slowFactor = 1.22, startPitch = 1300, pitchStep = 1.0, endDing = null, bpFreq = 2800, gain = 0.3 } = {}) {
    let t = 0;
    let dt = startStep;
    let p = startPitch;
    for (let i = 0; i < count; i++) {
      wheelTick(ctx, bus, t, { pitch: p, bpFreq, gain: gain * (i === count - 1 ? 1.15 : 0.92) });
      t += dt;
      dt *= slowFactor;
      p *= pitchStep;
    }
    if (endDing) {
      bellChime(ctx, bus, endDing, t + 0.015, 0.38, 0.22, false);
    }
  }

  const DEFAULT_PICKS = Object.freeze({
    show_opener_startup: "START-THEME",
    podium_placement: "PODIUM-2",
    head_to_head: "H2H-17",
    correct: "RIGHT-1",
    wrong: "WRONG-10",
    format_standard: "STD-14",
    format_mc: "MC-6",
    format_three_clue: "3C-4",
    format_two_truths_lie: "TTL-2",
    format_rapid_fire_blitz: "BLITZ-3",
    trophy_engrave: "ENGRAVE-2",
  });

  function subImpactDrop(
    ctx,
    bus,
    t = 0,
    { startFreq = 120, endFreq = 34, dur = 0.52, gain = 0.78, type = "sine" } = {}
  ) {
    const now = ctx.currentTime + t;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur * 0.85);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(bus);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  function impactNoiseBurst(
    ctx,
    bus,
    t = 0,
    dur = 0.65,
    {
      filterType = "lowpass",
      startFreq = 520,
      endFreq = 90,
      q = 0.8,
      gain = 0.55,
      brown = false,
      attack = 0.008,
    } = {}
  ) {
    const now = ctx.currentTime + t;
    const samples = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, samples, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < samples; i++) {
      const white = Math.random() * 2 - 1;
      if (brown) {
        last = (last + 0.09 * white) / 1.09;
        data[i] = Math.max(-1, Math.min(1, last * 3.4));
      } else {
        data[i] = white;
      }
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(startFreq, now);
    if (endFreq && endFreq !== startFreq) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
    }
    filter.Q.setValueAtTime(q, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gain, now + Math.max(0.003, attack));
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(bus);
    src.start(now);
  }

  const GRIND_CURVE_CACHE = new Map();
  function getGrindDistortionCurve(drive = 28) {
    if (GRIND_CURVE_CACHE.has(drive)) return GRIND_CURVE_CACHE.get(drive);
    const samples = 1024;
    const curve = new Float32Array(samples);
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = Math.tanh(x * drive);
    }
    GRIND_CURVE_CACHE.set(drive, curve);
    return curve;
  }

  function createGritBuffer(ctx, dur, edgeFade = 10, decayPow = 0.85, crackle = 0) {
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const p = i / len;
      const env = Math.min(1, p * edgeFade) * Math.pow(Math.max(0.0001, 1 - p), decayPow);
      let s = Math.random() * 2 - 1;
      if (crackle > 0 && Math.random() < crackle) {
        s = (Math.random() > 0.5 ? 1 : -1) * 1.65;
      }
      data[i] = s * env;
    }
    return buf;
  }

  function playEngravePreviewBurst(ctx, vol, strokeFn) {
    const offsets = [0.0, 0.135, 0.275, 0.425, 0.56];
    offsets.forEach((off, idx) => {
      strokeFn(ctx, vol, {
        startOffset: off,
        duration: idx === 4 ? 0.145 : 0.105,
        isLine: idx === 4,
      });
    });
  }

  function playEngraveClassicBurin(ctx, vol = 0.52, { startOffset = 0, duration = 0.086, isLine = false, isDot = false } = {}) {
    const bus = createStudioBus(ctx, 0.16, vol);
    const now = ctx.currentTime + startOffset;
    if (isDot) {
      wheelTick(ctx, bus, startOffset, { pitch: 1950, bpFreq: 4200, decay: 0.018, gain: 0.28 });
      const ping = ctx.createOscillator();
      const pg = ctx.createGain();
      ping.type = "sine";
      ping.frequency.setValueAtTime(4180, now);
      pg.gain.setValueAtTime(0.05, now);
      pg.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
      ping.connect(pg);
      pg.connect(bus);
      ping.start(now);
      ping.stop(now + 0.05);
      return;
    }
    const jitter = 0.92 + Math.random() * 0.18;
    const dur = isLine ? Math.max(duration, 0.21) : duration;

    const noise = ctx.createBufferSource();
    noise.buffer = createGritBuffer(ctx, dur, isLine ? 8 : 10, isLine ? 0.9 : 1.35);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime((isLine ? 3400 : 3900) * jitter, now);
    bp.frequency.exponentialRampToValueAtTime((isLine ? 5400 : 5600) * jitter, now + dur);
    bp.Q.value = isLine ? 5.0 : 4.2;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(isLine ? 0.36 : 0.46, now);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    noise.connect(bp);
    bp.connect(ng);
    ng.connect(bus);
    noise.start(now);

    const bite = ctx.createOscillator();
    const biteFilter = ctx.createBiquadFilter();
    const biteGain = ctx.createGain();
    bite.type = isLine ? "triangle" : "sawtooth";
    bite.frequency.setValueAtTime((isLine ? 2480 : 2150) * jitter, now);
    bite.frequency.exponentialRampToValueAtTime((isLine ? 3120 : 2750) * jitter, now + dur * 0.85);
    biteFilter.type = "bandpass";
    biteFilter.frequency.value = 3250 * jitter;
    biteFilter.Q.value = 5.0;
    biteGain.gain.setValueAtTime(0.0001, now);
    biteGain.gain.linearRampToValueAtTime(isLine ? 0.06 : 0.14, now + 0.008);
    biteGain.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.9);
    bite.connect(biteFilter);
    biteFilter.connect(biteGain);
    biteGain.connect(bus);
    bite.start(now);
    bite.stop(now + dur + 0.01);
  }

  function playEngraveDremelBurr(ctx, vol = 0.65, { startOffset = 0, duration = 0.105, isLine = false, isDot = false } = {}) {
    const bus = createStudioBus(ctx, 0.14, vol);
    const now = ctx.currentTime + startOffset;
    const jitter = 0.94 + Math.random() * 0.12;
    const dur = isDot ? 0.048 : isLine ? Math.max(duration, 0.22) : duration;

    // 1. High-RPM rotary spindle with pitch sag as the diamond burr bites into brass
    const motor = ctx.createOscillator();
    const motor2 = ctx.createOscillator();
    const shaper = ctx.createWaveShaper();
    shaper.curve = getGrindDistortionCurve(24);
    const motorBp = ctx.createBiquadFilter();
    motorBp.type = "bandpass";
    motorBp.frequency.setValueAtTime(1450 * jitter, now);
    motorBp.Q.value = 1.8;
    const mg = ctx.createGain();
    motor.type = "sawtooth";
    motor2.type = "sawtooth";
    motor.frequency.setValueAtTime(340 * jitter, now);
    motor.frequency.exponentialRampToValueAtTime(285 * jitter, now + dur * 0.65);
    motor.frequency.exponentialRampToValueAtTime(325 * jitter, now + dur);
    motor2.frequency.setValueAtTime(685 * jitter, now);
    motor2.frequency.exponentialRampToValueAtTime(575 * jitter, now + dur * 0.65);
    mg.gain.setValueAtTime(0.0001, now);
    mg.gain.linearRampToValueAtTime(isDot ? 0.22 : 0.26, now + 0.008);
    mg.gain.setValueAtTime(isDot ? 0.18 : 0.23, now + dur * 0.72);
    mg.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    motor.connect(shaper);
    motor2.connect(shaper);
    shaper.connect(motorBp);
    motorBp.connect(mg);
    mg.connect(bus);
    motor.start(now);
    motor2.start(now);
    motor.stop(now + dur + 0.015);
    motor2.stop(now + dur + 0.015);

    // 2. Flute-modulated abrasive grit biting metal
    const grit = ctx.createBufferSource();
    grit.buffer = createGritBuffer(ctx, dur, 12, 0.55, 0.025);
    const gritBp = ctx.createBiquadFilter();
    gritBp.type = "bandpass";
    gritBp.frequency.setValueAtTime(2950 * jitter, now);
    gritBp.frequency.linearRampToValueAtTime(3650 * jitter, now + dur);
    gritBp.Q.value = 2.1;
    const gritShaper = ctx.createWaveShaper();
    gritShaper.curve = getGrindDistortionCurve(14);
    const gritAmp = ctx.createGain();
    gritAmp.gain.setValueAtTime(isDot ? 0.24 : 0.34, now);
    gritAmp.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    const lfo = ctx.createOscillator();
    const lfoDepth = ctx.createGain();
    lfo.type = "square";
    lfo.frequency.value = 92 * jitter;
    lfoDepth.gain.value = 0.14;
    lfo.connect(lfoDepth);
    lfoDepth.connect(gritAmp.gain);
    grit.connect(gritBp);
    gritBp.connect(gritShaper);
    gritShaper.connect(gritAmp);
    gritAmp.connect(bus);
    grit.start(now);
    lfo.start(now);
    lfo.stop(now + dur + 0.015);
  }

  function playEngraveVibratingPen(ctx, vol = 0.68, { startOffset = 0, duration = 0.105, isLine = false, isDot = false } = {}) {
    const bus = createStudioBus(ctx, 0.12, vol);
    const now = ctx.currentTime + startOffset;
    const jitter = 0.96 + Math.random() * 0.08;
    const dur = isDot ? 0.045 : isLine ? Math.max(duration, 0.22) : duration;

    // 1. Classic 120 Hz AC solenoid hammer buzz through waveshaper
    const coil = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const shaper = ctx.createWaveShaper();
    shaper.curve = getGrindDistortionCurve(34);
    const hp = ctx.createBiquadFilter();
    hp.type = "bandpass";
    hp.frequency.value = 980 * jitter;
    hp.Q.value = 1.4;
    const cg = ctx.createGain();
    coil.type = "square";
    sub.type = "sawtooth";
    coil.frequency.setValueAtTime(120 * jitter, now);
    sub.frequency.setValueAtTime(242 * jitter, now);
    cg.gain.setValueAtTime(0.0001, now);
    cg.gain.linearRampToValueAtTime(0.32, now + 0.006);
    cg.gain.setValueAtTime(0.28, now + dur * 0.78);
    cg.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    coil.connect(shaper);
    sub.connect(shaper);
    shaper.connect(hp);
    hp.connect(cg);
    cg.connect(bus);
    coil.start(now);
    sub.start(now);
    coil.stop(now + dur + 0.015);
    sub.stop(now + dur + 0.015);

    // 2. Rapid carbide-tip chatter against brass plaque
    const chatter = ctx.createBufferSource();
    chatter.buffer = createGritBuffer(ctx, dur, 14, 0.6, 0.04);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(2400 * jitter, now);
    bp.Q.value = 3.0;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.36, now);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    const gate = ctx.createOscillator();
    const gateGain = ctx.createGain();
    gate.type = "square";
    gate.frequency.value = 60;
    gateGain.gain.value = 0.22;
    gate.connect(gateGain);
    gateGain.connect(ng.gain);
    chatter.connect(bp);
    bp.connect(ng);
    ng.connect(bus);
    chatter.start(now);
    gate.start(now);
    gate.stop(now + dur + 0.015);
  }

  function playEngraveBenchGrinder(ctx, vol = 0.7, { startOffset = 0, duration = 0.115, isLine = false, isDot = false } = {}) {
    const bus = createStudioBus(ctx, 0.16, vol);
    const now = ctx.currentTime + startOffset;
    const jitter = 0.93 + Math.random() * 0.14;
    const dur = isDot ? 0.055 : isLine ? Math.max(duration, 0.24) : duration;

    // 1. Heavy abrasive wheel growl under metal load
    const wheel = ctx.createOscillator();
    const growl = ctx.createOscillator();
    const dist = ctx.createWaveShaper();
    dist.curve = getGrindDistortionCurve(30);
    const lp = ctx.createBiquadFilter();
    lp.type = "bandpass";
    lp.frequency.setValueAtTime(820 * jitter, now);
    lp.Q.value = 1.2;
    const wg = ctx.createGain();
    wheel.type = "sawtooth";
    growl.type = "triangle";
    wheel.frequency.setValueAtTime(172 * jitter, now);
    wheel.frequency.exponentialRampToValueAtTime(148 * jitter, now + dur * 0.7);
    growl.frequency.setValueAtTime(261 * jitter, now);
    wg.gain.setValueAtTime(0.0001, now);
    wg.gain.linearRampToValueAtTime(0.3, now + 0.01);
    wg.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    wheel.connect(dist);
    growl.connect(dist);
    dist.connect(lp);
    lp.connect(wg);
    wg.connect(bus);
    wheel.start(now);
    growl.start(now);
    wheel.stop(now + dur + 0.015);
    growl.stop(now + dur + 0.015);

    // 2. Coarse grinding stone roar + metallic spark crackle
    const stone = ctx.createBufferSource();
    stone.buffer = createGritBuffer(ctx, dur, 10, 0.45, 0.065);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1850 * jitter, now);
    bp.frequency.linearRampToValueAtTime(2550 * jitter, now + dur);
    bp.Q.value = 1.5;
    const stoneDist = ctx.createWaveShaper();
    stoneDist.curve = getGrindDistortionCurve(18);
    const sg = ctx.createGain();
    sg.gain.setValueAtTime(0.42, now);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    stone.connect(bp);
    bp.connect(stoneDist);
    stoneDist.connect(sg);
    sg.connect(bus);
    stone.start(now);
  }

  function playEngraveCncMill(ctx, vol = 0.62, { startOffset = 0, duration = 0.105, isLine = false, isDot = false } = {}) {
    const bus = createStudioBus(ctx, 0.14, vol);
    const now = ctx.currentTime + startOffset;
    const jitter = 0.96 + Math.random() * 0.08;
    const dur = isDot ? 0.046 : isLine ? Math.max(duration, 0.21) : duration;

    // 1. Precision high-RPM CNC spindle whine with cut-entry load dip
    const spindle = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const shaper = ctx.createWaveShaper();
    shaper.curve = getGrindDistortionCurve(16);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(2150 * jitter, now);
    bp.Q.value = 2.6;
    const sg = ctx.createGain();
    spindle.type = "sawtooth";
    harmonic.type = "square";
    spindle.frequency.setValueAtTime(590 * jitter, now);
    spindle.frequency.exponentialRampToValueAtTime(535 * jitter, now + dur * 0.55);
    spindle.frequency.exponentialRampToValueAtTime(585 * jitter, now + dur);
    harmonic.frequency.setValueAtTime(1180 * jitter, now);
    harmonic.frequency.exponentialRampToValueAtTime(1070 * jitter, now + dur * 0.55);
    sg.gain.setValueAtTime(0.0001, now);
    sg.gain.linearRampToValueAtTime(0.24, now + 0.006);
    sg.gain.setValueAtTime(0.21, now + dur * 0.78);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    spindle.connect(shaper);
    harmonic.connect(shaper);
    shaper.connect(bp);
    bp.connect(sg);
    sg.connect(bus);
    spindle.start(now);
    harmonic.start(now);
    spindle.stop(now + dur + 0.015);
    harmonic.stop(now + dur + 0.015);

    // 2. Tight 4-flute serrated brass-milling hiss
    const mill = ctx.createBufferSource();
    mill.buffer = createGritBuffer(ctx, dur, 14, 0.55, 0.018);
    const mbp = ctx.createBiquadFilter();
    mbp.type = "bandpass";
    mbp.frequency.setValueAtTime(3400 * jitter, now);
    mbp.Q.value = 3.2;
    const mg = ctx.createGain();
    mg.gain.setValueAtTime(0.3, now);
    mg.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    const flute = ctx.createOscillator();
    const fluteDepth = ctx.createGain();
    flute.type = "triangle";
    flute.frequency.value = 148 * jitter;
    fluteDepth.gain.value = 0.13;
    flute.connect(fluteDepth);
    fluteDepth.connect(mg.gain);
    mill.connect(mbp);
    mbp.connect(mg);
    mg.connect(bus);
    mill.start(now);
    flute.start(now);
    flute.stop(now + dur + 0.015);
  }

  function playEngravePneumaticDie(ctx, vol = 0.68, { startOffset = 0, duration = 0.11, isLine = false, isDot = false } = {}) {
    const bus = createStudioBus(ctx, 0.15, vol);
    const now = ctx.currentTime + startOffset;
    const jitter = 0.93 + Math.random() * 0.14;
    const dur = isDot ? 0.05 : isLine ? Math.max(duration, 0.23) : duration;

    // 1. Dual detuned sawtooth air-turbine burr grind with heavy rasp
    const a = ctx.createOscillator();
    const b = ctx.createOscillator();
    const dist = ctx.createWaveShaper();
    dist.curve = getGrindDistortionCurve(36);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1650 * jitter, now);
    bp.frequency.linearRampToValueAtTime(1250 * jitter, now + dur);
    bp.Q.value = 1.7;
    const ag = ctx.createGain();
    a.type = "sawtooth";
    b.type = "sawtooth";
    a.frequency.setValueAtTime(248 * jitter, now);
    a.frequency.exponentialRampToValueAtTime(205 * jitter, now + dur * 0.75);
    b.frequency.setValueAtTime(482 * jitter, now);
    b.frequency.exponentialRampToValueAtTime(410 * jitter, now + dur * 0.75);
    ag.gain.setValueAtTime(0.0001, now);
    ag.gain.linearRampToValueAtTime(0.28, now + 0.007);
    ag.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    a.connect(dist);
    b.connect(dist);
    dist.connect(bp);
    bp.connect(ag);
    ag.connect(bus);
    a.start(now);
    b.start(now);
    a.stop(now + dur + 0.015);
    b.stop(now + dur + 0.015);

    // 2. Pressurized compressed-air exhaust + aggressive metal shaving rasp
    const air = ctx.createBufferSource();
    air.buffer = createGritBuffer(ctx, dur, 10, 0.5, 0.035);
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 2600 * jitter;
    const airGain = ctx.createGain();
    airGain.gain.setValueAtTime(0.32, now);
    airGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    air.connect(hp);
    hp.connect(airGain);
    airGain.connect(bus);
    air.start(now);
  }

  const CATEGORIES = [
    {
      key: "head_to_head",
      title: "⚔️ Head-to-Head Alert",
      short: "Head-to-Head Alert",
      sub: "Attention-grabbing showdown alert played right before Closest Guess begins",
      defaultDurationMs: 1350,
      variants: [
        {
          id: "H2H-1",
          name: "Jeopardy Daily Double Sweep",
          desc: "Bright shimmering harp + vibraphone cascade like a Daily Double spotlight reveal",
          durationMs: 1200,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.34, vol);
            const notes = [523.25, 587.33, 659.25, 783.99, 987.77, 1046.5, 1174.66, 1318.51, 1567.98, 2093.0];
            notes.forEach((f, i) => {
              harpPluck(ctx, bus, f, i * 0.045, 0.55, 0.24);
              if (i >= 5) bellChime(ctx, bus, f, i * 0.045, 0.75, 0.16);
            });
            brassEnsemble(ctx, bus, [261.63, 392.0, 523.25], 0.44, 0.72, 0.24, 2600);
          },
        },
        {
          id: "H2H-2",
          name: "Millionaire 'Final Showdown' Spotlight",
          desc: "Deep studio timpani boom + suspenseful orchestral fifth chord + high chime",
          durationMs: 1250,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.38, vol);
            timpani(ctx, bus, 73.42, 0, 1.0, 0.55);
            brassEnsemble(ctx, bus, [146.83, 220.0, 293.66, 440.0], 0.02, 1.05, 0.26, 2000);
            bellChime(ctx, bus, 1174.66, 0.12, 1.1, 0.22);
          },
        },
        {
          id: "H2H-3",
          name: "Prime-Time Big-Band Double Fanfare",
          desc: "Two punchy late-night TV show brass hits with timpani accent",
          durationMs: 1180,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.32, vol);
            timpani(ctx, bus, 98.0, 0.0, 0.3, 0.42);
            brassEnsemble(ctx, bus, [246.94, 329.63, 392.0, 493.88], 0.0, 0.2, 0.25, 2500);
            timpani(ctx, bus, 110.0, 0.24, 0.7, 0.48);
            brassEnsemble(ctx, bus, [293.66, 369.99, 440.0, 587.33], 0.24, 0.72, 0.27, 2900);
            tubularBell(ctx, bus, 1174.66, 0.25, 0.9, 0.22);
          },
        },
        {
          id: "H2H-4",
          name: "Championship Ringside Bell (Double Strike)",
          desc: "Authentic metallic boxing/game-show round bell with warm studio ring",
          durationMs: 1380,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.34, vol);
            tubularBell(ctx, bus, 987.77, 0.0, 0.7, 0.34);
            tubularBell(ctx, bus, 1318.51, 0.21, 1.15, 0.38);
            timpani(ctx, bus, 82.41, 0.21, 0.5, 0.32);
          },
        },
        {
          id: "H2H-5",
          name: "Cymbal Swell + Showdown Gong",
          desc: "Crisp orchestral cymbal rush blooming into a resonant studio showdown strike",
          durationMs: 1650,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.42, vol);
            cymbalSwell(ctx, bus, 0.0, 0.38, 0.24);
            timpani(ctx, bus, 65.41, 0.34, 1.0, 0.52);
            tubularBell(ctx, bus, 392.0, 0.34, 1.3, 0.32);
            brassEnsemble(ctx, bus, [196.0, 293.66, 392.0], 0.36, 0.85, 0.2, 1900);
          },
        },
        {
          id: "H2H-6",
          name: "TV Network Triple Broadcast Chime",
          desc: "Classic 3-note NBC-style broadcast chime with orchestral bed underneath",
          durationMs: 1450,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.35, vol);
            tubularBell(ctx, bus, 587.33, 0.0, 0.55, 0.32);
            tubularBell(ctx, bus, 739.99, 0.22, 0.55, 0.32);
            tubularBell(ctx, bus, 880.0, 0.44, 1.0, 0.38);
            brassEnsemble(ctx, bus, [146.83, 293.66, 440.0], 0.44, 0.75, 0.16, 1700);
          },
        },
        {
          id: "H2H-7",
          name: "The Chase 'Face-Off' Dramatic Pulse",
          desc: "Heart-pumping double low timpani hit + bright upper-register brass octave",
          durationMs: 1100,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.36, vol);
            timpani(ctx, bus, 77.78, 0.0, 0.35, 0.52);
            timpani(ctx, bus, 77.78, 0.19, 0.85, 0.56);
            brassEnsemble(ctx, bus, [311.13, 466.16, 622.25], 0.19, 0.7, 0.25, 2500);
          },
        },
        {
          id: "H2H-8",
          name: "Wheel of Fortune 'Final Spin' Bells",
          desc: "Bright sparkling bell triad with exciting rising vibraphone flourish",
          durationMs: 1500,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.32, vol);
            [659.25, 783.99, 987.77, 1318.51].forEach((f, i) => {
              bellChime(ctx, bus, f, i * 0.1, 0.85, 0.3);
            });
            bellChime(ctx, bus, 1567.98, 0.45, 1.05, 0.34);
          },
        },
        {
          id: "H2H-9",
          name: "Saturday Night Spotlight Horn",
          desc: "Warm jazz/showband brass chord swell with crisp cymbal kiss",
          durationMs: 900,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.32, vol);
            brassEnsemble(ctx, bus, [261.63, 329.63, 392.0, 493.88, 587.33], 0.0, 0.78, 0.26, 2700);
            cymbalSwell(ctx, bus, 0.0, 0.22, 0.16);
            timpani(ctx, bus, 130.81, 0.0, 0.45, 0.4);
          },
        },
        {
          id: "H2H-10",
          name: "Breaking News / Lightning Round Alert",
          desc: "Urgent twin broadcast tone cluster that snaps everyone to attention immediately",
          durationMs: 1080,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.28, vol);
            [0, 0.2].forEach((offset, i) => {
              const base = i === 0 ? 587.33 : 880.0;
              tubularBell(ctx, bus, base, offset, i === 0 ? 0.25 : 0.85, 0.3);
              brassEnsemble(ctx, bus, [base * 0.5, base * 0.75, base], offset, i === 0 ? 0.16 : 0.58, 0.2, 2200);
            });
          },
        },
        {
          id: "H2H-11",
          name: "Extended TV Network Double-Chime Fanfare (~2.4s)",
          desc: "Builds on H2H-6: two sweeping 3-note broadcast chime phrases + triumphant brass finish",
          durationMs: 2550,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.36, vol);
            tubularBell(ctx, bus, 587.33, 0.0, 0.55, 0.3);
            tubularBell(ctx, bus, 739.99, 0.22, 0.55, 0.3);
            tubularBell(ctx, bus, 880.0, 0.44, 0.75, 0.34);
            timpani(ctx, bus, 146.83, 0.92, 0.45, 0.44);
            tubularBell(ctx, bus, 783.99, 0.96, 0.55, 0.32);
            tubularBell(ctx, bus, 987.77, 1.18, 0.55, 0.34);
            tubularBell(ctx, bus, 1174.66, 1.4, 1.25, 0.4);
            brassEnsemble(ctx, bus, [196.0, 293.66, 493.88, 587.33], 1.4, 1.1, 0.24, 2600);
          },
        },
        {
          id: "H2H-12",
          name: "Prime-Time Championship Brass Fanfare (~2.5s)",
          desc: "Classic Olympic/Monday-Night style rising 5-note horn fanfare with timpani & cymbal",
          durationMs: 2520,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.36, vol);
            cymbalSwell(ctx, bus, 0.0, 0.45, 0.2);
            timpani(ctx, bus, 98.0, 0.35, 0.35, 0.45);
            brassEnsemble(ctx, bus, [261.63, 392.0, 523.25], 0.38, 0.22, 0.24, 2500);
            brassEnsemble(ctx, bus, [293.66, 440.0, 587.33], 0.64, 0.22, 0.24, 2600);
            brassEnsemble(ctx, bus, [329.63, 493.88, 659.25], 0.9, 0.32, 0.25, 2700);
            timpani(ctx, bus, 130.81, 1.28, 0.95, 0.54);
            brassEnsemble(ctx, bus, [261.63, 329.63, 392.0, 523.25, 783.99], 1.28, 1.2, 0.28, 3000);
            tubularBell(ctx, bus, 1046.5, 1.3, 1.2, 0.3);
          },
        },
        {
          id: "H2H-13",
          name: "Jeopardy / Wheel Grand Showdown Build (~2.4s)",
          desc: "Sparkling harp sweep into double-bell fanfare and grand studio chord",
          durationMs: 2550,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.38, vol);
            [392.0, 493.88, 587.33, 659.25, 783.99, 987.77, 1174.66, 1318.51].forEach((f, i) =>
              harpPluck(ctx, bus, f, i * 0.055, 0.7, 0.24)
            );
            timpani(ctx, bus, 98.0, 0.5, 0.5, 0.45);
            brassEnsemble(ctx, bus, [246.94, 392.0, 493.88], 0.52, 0.45, 0.24, 2400);
            bellChime(ctx, bus, 987.77, 1.05, 0.55, 0.3);
            bellChime(ctx, bus, 1174.66, 1.25, 0.55, 0.32);
            bellChime(ctx, bus, 1567.98, 1.45, 1.1, 0.38);
            brassEnsemble(ctx, bus, [196.0, 293.66, 392.0, 587.33], 1.45, 1.05, 0.26, 2800);
          },
        },
        {
          id: "H2H-14",
          name: "SportsCenter / Breaking Alert Triple Pulse (~2.3s)",
          desc: "Urgent 3-hit broadcast newsroom/arena pulse resolving into a big stadium chord",
          durationMs: 2420,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.32, vol);
            [0.0, 0.34, 0.68].forEach((t) => {
              timpani(ctx, bus, 110.0, t, 0.28, 0.46);
              tubularBell(ctx, bus, 880.0, t, 0.38, 0.3);
              brassEnsemble(ctx, bus, [220.0, 329.63, 440.0], t, 0.24, 0.22, 2400);
            });
            cymbalSwell(ctx, bus, 0.95, 0.35, 0.2);
            timpani(ctx, bus, 146.83, 1.25, 0.9, 0.55);
            brassEnsemble(ctx, bus, [293.66, 440.0, 587.33, 880.0], 1.25, 1.1, 0.28, 2900);
            tubularBell(ctx, bus, 1174.66, 1.26, 1.15, 0.34);
          },
        },
        {
          id: "H2H-15",
          name: "Millionaire 'Hot Seat' Rising Tension (~2.6s)",
          desc: "Three escalating timpani + chime pulses building drama into a bright showdown ring",
          durationMs: 2700,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.4, vol);
            [
              { t: 0.0, bass: 73.42, bell: 587.33 },
              { t: 0.55, bass: 82.41, bell: 659.25 },
              { t: 1.1, bass: 98.0, bell: 783.99 },
            ].forEach((s) => {
              timpani(ctx, bus, s.bass, s.t, 0.5, 0.48);
              tubularBell(ctx, bus, s.bell, s.t, 0.65, 0.32);
            });
            timpani(ctx, bus, 110.0, 1.65, 0.95, 0.56);
            tubularBell(ctx, bus, 1174.66, 1.65, 1.2, 0.38);
            brassEnsemble(ctx, bus, [220.0, 329.63, 440.0, 659.25], 1.65, 1.0, 0.24, 2400);
          },
        },
        {
          id: "H2H-16",
          name: "Boxing / WrestleMania Ringside Bell + Brass (~2.3s)",
          desc: "Rapid triple ringside bell ('DING-DING-DING!') followed by a bold arena horn swell",
          durationMs: 2320,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.36, vol);
            tubularBell(ctx, bus, 1046.5, 0.0, 0.6, 0.36);
            tubularBell(ctx, bus, 1046.5, 0.22, 0.6, 0.36);
            tubularBell(ctx, bus, 1318.51, 0.44, 1.2, 0.42);
            cymbalSwell(ctx, bus, 0.65, 0.45, 0.22);
            timpani(ctx, bus, 98.0, 1.08, 0.9, 0.52);
            brassEnsemble(ctx, bus, [261.63, 392.0, 523.25, 659.25], 1.08, 1.2, 0.28, 2800);
          },
        },
        {
          id: "H2H-17",
          name: "Big-Band Game-Show Theme Bumper (~2.4s)",
          desc: "Upbeat 6-note brass & vibraphone showbiz sting that feels like a live TV bumper",
          durationMs: 2450,
          play(ctx, vol = 1.0) {
            const bus = createStudioBus(ctx, 0.34, vol);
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
        {
          id: "H2H-18",
          name: "Grand Tubular Carillon + Timpani Roll (~2.5s)",
          desc: "Lush 5-bell cathedral/studio carillon cascade over a dramatic kettle-drum roll",
          durationMs: 2400,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.4, vol);
            [0.0, 0.14, 0.28, 0.42].forEach((t, i) => timpani(ctx, bus, 98.0, t, 0.25, 0.24 + i * 0.06));
            timpani(ctx, bus, 130.81, 0.58, 0.9, 0.5);
            [523.25, 659.25, 783.99, 987.77, 1318.51].forEach((f, i) => {
              tubularBell(ctx, bus, f, 0.58 + i * 0.16, 1.1, 0.34);
            });
          },
        },
        {
          id: "H2H-19",
          name: "The Chase 'Final Showdown' Siren + Chime (~2.4s)",
          desc: "High-energy dual-octave studio chime call-and-response with punchy bass",
          durationMs: 2420,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.34, vol);
            [0.0, 0.55].forEach((offset, idx) => {
              const mult = idx === 0 ? 1.0 : 1.122;
              timpani(ctx, bus, 82.41 * mult, offset, 0.45, 0.48);
              tubularBell(ctx, bus, 659.25 * mult, offset, 0.45, 0.32);
              tubularBell(ctx, bus, 987.77 * mult, offset + 0.16, 0.55, 0.34);
            });
            timpani(ctx, bus, 110.0, 1.18, 1.0, 0.56);
            brassEnsemble(ctx, bus, [220.0, 329.63, 440.0, 659.25], 1.18, 1.15, 0.28, 2900);
            tubularBell(ctx, bus, 1318.51, 1.2, 1.2, 0.36);
          },
        },
        {
          id: "H2H-20",
          name: "Royal Trumpet Herald + Cymbal Crash (~2.5s)",
          desc: "Regal game-show trumpet triplet fanfare announcing an all-play battle",
          durationMs: 2200,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.38, vol);
            brassEnsemble(ctx, bus, [392.0, 587.33], 0.0, 0.16, 0.23, 2600);
            brassEnsemble(ctx, bus, [392.0, 587.33], 0.2, 0.16, 0.23, 2600);
            brassEnsemble(ctx, bus, [392.0, 587.33], 0.4, 0.16, 0.23, 2600);
            cymbalSwell(ctx, bus, 0.42, 0.35, 0.22);
            timpani(ctx, bus, 130.81, 0.62, 0.9, 0.52);
            brassEnsemble(ctx, bus, [261.63, 329.63, 392.0, 523.25, 783.99], 0.62, 1.45, 0.29, 3000);
            bellChime(ctx, bus, 1567.98, 0.65, 1.35, 0.32);
          },
        },
      ],
    },
    {
      key: "wrong",
      title: "❌ Incorrect Answer",
      short: "Incorrect Answer",
      sub: "Studio buzzer or miss cue when a team answers incorrectly or times out",
      defaultDurationMs: 650,
      variants: [
        {
          id: "WRONG-1",
          name: "Family Feud Studio 'X' Buzzer",
          desc: "Authentic mechanical game-show solenoid horn with real cabinet resonance",
          durationMs: 600,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.24, vol);
            solenoidBuzzer(ctx, bus, 0, 0.56, { fund: 108, cavity: 520, q: 1.5, gain: 0.42 });
          },
        },
        {
          id: "WRONG-2",
          name: "Double-Tap Game-Show Strike (Bzz-Bzz!)",
          desc: "Classic crisp two-pulse TV strike buzzer",
          durationMs: 580,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.24, vol);
            solenoidBuzzer(ctx, bus, 0.0, 0.16, { fund: 118, cavity: 580, q: 1.6, gain: 0.4 });
            solenoidBuzzer(ctx, bus, 0.21, 0.34, { fund: 112, cavity: 520, q: 1.6, gain: 0.42 });
          },
        },
        {
          id: "WRONG-3",
          name: "Password / Match Game Brass Buzzer",
          desc: "Warm, slightly nasal vintage 1970s CBS studio buzzer",
          durationMs: 560,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.26, vol);
            solenoidBuzzer(ctx, bus, 0.0, 0.52, { fund: 138, cavity: 680, q: 2.3, gain: 0.4, pitchDrop: 0.94 });
          },
        },
        {
          id: "WRONG-4",
          name: "Wheel of Fortune 'Bankrupt' Slide Whistle",
          desc: "Smooth studio slide down with soft brass pedal support",
          durationMs: 800,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.3, vol);
            brassEnsemble(ctx, bus, [196.0, 233.08], 0.0, 0.18, 0.16, 1200);
            brassEnsemble(ctx, bus, [164.81, 196.0], 0.18, 0.18, 0.16, 1000);
            brassEnsemble(ctx, bus, [130.81, 155.56], 0.36, 0.42, 0.18, 800);
          },
        },
        {
          id: "WRONG-5",
          name: "The Weakest Link Short Lock-Out",
          desc: "Tight, deep modern British quiz-show 'miss' thud + minor second",
          durationMs: 460,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.28, vol);
            timpani(ctx, bus, 69.3, 0, 0.42, 0.48);
            brassEnsemble(ctx, bus, [146.83, 155.56, 207.65], 0.0, 0.36, 0.22, 1100);
          },
        },
        {
          id: "WRONG-6",
          name: "Price is Right Trombone Sigh",
          desc: "Warm, playful 4-step studio horn sigh — not harsh, great for party laughs",
          durationMs: 1380,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.32, vol);
            brassEnsemble(ctx, bus, [293.66, 369.99], 0.0, 0.22, 0.19, 1500);
            brassEnsemble(ctx, bus, [277.18, 349.23], 0.24, 0.22, 0.19, 1350);
            brassEnsemble(ctx, bus, [261.63, 329.63], 0.48, 0.22, 0.19, 1200);
            brassEnsemble(ctx, bus, [246.94, 311.13, 123.47], 0.72, 0.62, 0.21, 950);
          },
        },
        {
          id: "WRONG-7",
          name: "Deep Studio 'Gong' Miss",
          desc: "Mellow, dignified low bronze gong + soft timpani thud",
          durationMs: 920,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.35, vol);
            timpani(ctx, bus, 73.42, 0.0, 0.55, 0.45);
            tubularBell(ctx, bus, 146.83, 0.0, 0.9, 0.28);
            tubularBell(ctx, bus, 138.59, 0.02, 0.85, 0.18);
          },
        },
        {
          id: "WRONG-8",
          name: "Clean 2-Note Descending Vibraphone",
          desc: "Refined, polite NPR / British panel-show 'sorry, nope' double chime",
          durationMs: 840,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.3, vol);
            bellChime(ctx, bus, 392.0, 0.0, 0.4, 0.32, false);
            bellChime(ctx, bus, 293.66, 0.16, 0.65, 0.34, false);
          },
        },
        {
          id: "WRONG-9",
          name: "Heavy Studio Time-Up Horn",
          desc: "Firm mechanical low-mid horn blast with crisp solenoid clack",
          durationMs: 720,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.26, vol);
            solenoidBuzzer(ctx, bus, 0.0, 0.68, { fund: 92, cavity: 430, q: 1.35, gain: 0.44, flutterHz: 24 });
          },
        },
        {
          id: "WRONG-10",
          name: "Crisp Two-Tap Wood Marimba Drop",
          desc: "Friendly, understated pub-trivia downward double knock",
          durationMs: 580,
          play(ctx, vol = 0.98) {
            const bus = createStudioBus(ctx, 0.24, vol);
            marimbaHit(ctx, bus, 349.23, 0.0, 0.24, 0.38);
            marimbaHit(ctx, bus, 261.63, 0.14, 0.42, 0.4);
          },
        },
      ],
    },
    {
      key: "correct",
      title: "✅ Correct Answer",
      short: "Correct Answer",
      sub: "Celebratory ding, bell, or studio chord when a team gets a question right",
      defaultDurationMs: 1150,
      variants: [
        {
          id: "RIGHT-1",
          name: "Classic 2-Note Game-Show 'Ding-DING!'",
          desc: "Crisp crystal vibraphone fifth — clean, iconic, and unmistakable",
          durationMs: 1180,
          play(ctx, vol = 0.98) {
            const bus = createStudioBus(ctx, 0.32, vol);
            bellChime(ctx, bus, 783.99, 0.0, 0.55, 0.32);
            bellChime(ctx, bus, 1174.66, 0.11, 1.05, 0.38);
          },
        },
        {
          id: "RIGHT-2",
          name: "Wheel of Fortune Triple Chime Triad",
          desc: "Bright rising C-major sparkle chime (ding-ding-DING!)",
          durationMs: 1350,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.34, vol);
            bellChime(ctx, bus, 523.25, 0.0, 0.5, 0.28);
            bellChime(ctx, bus, 659.25, 0.09, 0.55, 0.3);
            bellChime(ctx, bus, 1046.5, 0.18, 1.15, 0.38);
          },
        },
        {
          id: "RIGHT-3",
          name: "Millionaire 'Correct!' Brass & Chime Flourish",
          desc: "Warm triumphant studio chord sweep + sparkling high bell",
          durationMs: 1200,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.34, vol);
            brassEnsemble(ctx, bus, [261.63, 329.63, 392.0, 523.25], 0.06, 0.72, 0.23, 2700);
            bellChime(ctx, bus, 1046.5, 0.0, 0.9, 0.28);
            bellChime(ctx, bus, 1567.98, 0.12, 1.05, 0.3);
          },
        },
        {
          id: "RIGHT-4",
          name: "Jeopardy Brass + Glockenspiel Tag",
          desc: "Classic 4-note upbeat TV trivia victory cadence",
          durationMs: 1250,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.3, vol);
            [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
              bellChime(ctx, bus, f, i * 0.095, i === 3 ? 0.95 : 0.35, 0.28);
            });
            brassEnsemble(ctx, bus, [261.63, 329.63, 523.25], 0.285, 0.65, 0.2, 2300);
          },
        },
        {
          id: "RIGHT-5",
          name: "Single Golden Desk Bell ('DING!')",
          desc: "Ultra-clean, punchy single studio hotel/quiz bell — fast & zero clutter",
          durationMs: 1080,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.3, vol);
            tubularBell(ctx, bus, 1318.51, 0.0, 1.05, 0.42);
          },
        },
        {
          id: "RIGHT-6",
          name: "Harp Glissando + Warm Studio Chime",
          desc: "Elegant ascending major-9th harp run landing on a rich chime",
          durationMs: 1220,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.36, vol);
            [523.25, 587.33, 659.25, 783.99, 987.77, 1046.5].forEach((f, i) =>
              harpPluck(ctx, bus, f, i * 0.04, 0.65, 0.22)
            );
            bellChime(ctx, bus, 1046.5, 0.2, 1.0, 0.3);
          },
        },
        {
          id: "RIGHT-7",
          name: "Family Feud 'Number One Answer' Fanfare",
          desc: "Exciting rising brass octave punch with bright cymbal sparkle",
          durationMs: 1000,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.3, vol);
            cymbalSwell(ctx, bus, 0.0, 0.2, 0.14);
            brassEnsemble(ctx, bus, [293.66, 440.0], 0.0, 0.14, 0.22, 2200);
            brassEnsemble(ctx, bus, [392.0, 493.88, 587.33, 783.99], 0.13, 0.58, 0.25, 2900);
            bellChime(ctx, bus, 1567.98, 0.13, 0.85, 0.24);
          },
        },
        {
          id: "RIGHT-8",
          name: "Price is Right Double-Ding Bell",
          desc: "Jaunty, joyful rapid twin glockenspiel chime",
          durationMs: 1020,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.3, vol);
            bellChime(ctx, bus, 987.77, 0.0, 0.5, 0.32);
            bellChime(ctx, bus, 1318.51, 0.1, 0.9, 0.36);
            bellChime(ctx, bus, 1975.53, 0.1, 0.7, 0.14);
          },
        },
        {
          id: "RIGHT-9",
          name: "Warm Vibraphone Major-7th Lift",
          desc: "Sophisticated late-night quiz chime — smooth, musical, never shrill",
          durationMs: 1150,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.35, vol);
            [440.0, 554.37, 659.25, 830.61].forEach((f, i) =>
              bellChime(ctx, bus, f, i * 0.075, 0.9, 0.24)
            );
          },
        },
        {
          id: "RIGHT-10",
          name: "Championship Timpani + Chime Slam",
          desc: "Big prime-time scoreboard lock-in hit",
          durationMs: 1050,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.34, vol);
            timpani(ctx, bus, 130.81, 0.0, 0.55, 0.45);
            tubularBell(ctx, bus, 1046.5, 0.0, 1.0, 0.36);
            brassEnsemble(ctx, bus, [261.63, 392.0, 523.25], 0.02, 0.52, 0.22, 2600);
          },
        },
      ],
    },
    {
      key: "format_standard",
      title: "🎯 Standard Q&A Cue",
      short: "Standard Q&A Selected",
      sub: "Quick, lightweight wheel/slot/board or broadcast reveal cues before Standard Q&A",
      defaultDurationMs: 480,
      variants: [
        {
          id: "STD-1",
          name: "Mini Slot-Machine Reel Spin (Quick)",
          desc: "6 rapid, crisp mechanical reel ticks stopping cleanly in 0.35s",
          durationMs: 380,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.08, vol);
            slotSpin(ctx, bus, { count: 6, startStep: 0.036, slowFactor: 1.24, startPitch: 1200, bpFreq: 2700, gain: 0.34 });
          },
        },
        {
          id: "STD-2",
          name: "Slot Spin + Tiny Lock Ping",
          desc: "5 crisp wheel ticks settling onto one subtle soft bell",
          durationMs: 560,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.1, vol);
            slotSpin(ctx, bus, { count: 5, startStep: 0.038, slowFactor: 1.22, startPitch: 1050, endDing: 987.77, bpFreq: 2400, gain: 0.3 });
          },
        },
        {
          id: "STD-3",
          name: "Price is Right Big Wheel Tick-Burst",
          desc: "Warm wooden/leather flapper clicking smoothly across 6 pegs",
          durationMs: 440,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.09, vol);
            slotSpin(ctx, bus, { count: 6, startStep: 0.042, slowFactor: 1.25, startPitch: 740, pitchStep: 0.98, bpFreq: 1650, gain: 0.36 });
          },
        },
        {
          id: "STD-4",
          name: "Crisp Two-Tap Mechanical Counter",
          desc: "Ultra-fast flip-clock double tick ('tik-tok') in 0.16s",
          durationMs: 190,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.08, vol);
            wheelTick(ctx, bus, 0.0, { pitch: 980, bpFreq: 2400, decay: 0.022, gain: 0.32 });
            wheelTick(ctx, bus, 0.09, { pitch: 1220, bpFreq: 2900, decay: 0.022, gain: 0.34 });
          },
        },
        {
          id: "STD-5",
          name: "Roulette Ball Rim Scatter",
          desc: "Delicate ivory-on-wood high clicks decelerating fast",
          durationMs: 420,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.1, vol);
            slotSpin(ctx, bus, { count: 7, startStep: 0.028, slowFactor: 1.22, startPitch: 1850, pitchStep: 0.96, bpFreq: 3800, gain: 0.28 });
          },
        },
        {
          id: "STD-6",
          name: "Quick Card-Deal Zip",
          desc: "Breezy 4-card soft tabletop flick",
          durationMs: 240,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.07, vol);
            [0, 0.055, 0.11, 0.165].forEach((t, i) =>
              wheelTick(ctx, bus, t, { pitch: 620 + i * 70, bpFreq: 3200, decay: 0.016, gain: 0.28 })
            );
          },
        },
        {
          id: "STD-7",
          name: "Soft Woodblock Double Pop",
          desc: "Dry, friendly little hollow wood tap ('bloop-blip')",
          durationMs: 230,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.1, vol);
            marimbaHit(ctx, bus, 659.25, 0.0, 0.09, 0.32);
            marimbaHit(ctx, bus, 880.0, 0.08, 0.12, 0.32);
          },
        },
        {
          id: "STD-8",
          name: "Bicycle Spoke Card Whir",
          desc: "Tight 8-tick plastic flutter fading quickly to a stop",
          durationMs: 390,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.06, vol);
            slotSpin(ctx, bus, { count: 8, startStep: 0.025, slowFactor: 1.18, startPitch: 920, pitchStep: 0.97, bpFreq: 2900, gain: 0.28 });
          },
        },
        {
          id: "STD-9",
          name: "Crisp Poker-Chip Stack Snap",
          desc: "Dry clay-chip double clack",
          durationMs: 180,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.08, vol);
            wheelTick(ctx, bus, 0.0, { pitch: 1550, bpFreq: 3500, decay: 0.018, gain: 0.3 });
            wheelTick(ctx, bus, 0.075, { pitch: 1750, bpFreq: 3900, decay: 0.018, gain: 0.34 });
          },
        },
        {
          id: "STD-10",
          name: "Minimal Single Studio Click-Ping",
          desc: "Subtle single soft tick + whisper-light tap — stays totally out of the way",
          durationMs: 350,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.1, vol);
            wheelTick(ctx, bus, 0.0, { pitch: 1280, bpFreq: 2600, decay: 0.02, gain: 0.3 });
            bellChime(ctx, bus, 1046.5, 0.05, 0.28, 0.18, false);
          },
        },
        {
          id: "STD-11",
          name: "Broadcast Studio Spotlight Chime",
          desc: "Clean, authoritative 2-note game-show bell reveal (~0.7s) — classic prime-time polish",
          durationMs: 750,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.24, vol);
            bellChime(ctx, bus, 659.25, 0.0, 0.42, 0.26, true);
            bellChime(ctx, bus, 987.77, 0.12, 0.62, 0.3, true);
          },
        },
        {
          id: "STD-12",
          name: "Velvet Harp Card Reveal",
          desc: "Silky 4-note ascending harp flourish (~0.7s) as the question badge locks in",
          durationMs: 700,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.26, vol);
            [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
              harpPluck(ctx, bus, f, i * 0.055, 0.52, 0.24)
            );
          },
        },
        {
          id: "STD-13",
          name: "Warm Studio Brass & Bell Stamp",
          desc: "Compact classy chord swell + bright top chime (~0.75s) for theatrical reveals",
          durationMs: 760,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.26, vol);
            brassEnsemble(ctx, bus, [261.63, 392.0, 523.25], 0.0, 0.42, 0.16, 1900);
            bellChime(ctx, bus, 1046.5, 0.04, 0.68, 0.28, true);
          },
        },
        {
          id: "STD-14",
          name: "Crisp Marimba Broadcast Tag",
          desc: "Upbeat 3-note warm wooden studio signature (G-B-D, ~0.55s) with subtle sparkle",
          durationMs: 600,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.18, vol);
            marimbaHit(ctx, bus, 783.99, 0.0, 0.16, 0.3);
            marimbaHit(ctx, bus, 987.77, 0.09, 0.16, 0.3);
            marimbaHit(ctx, bus, 1174.66, 0.18, 0.28, 0.32);
            bellChime(ctx, bus, 1567.98, 0.18, 0.4, 0.16, false);
          },
        },
      ],
    },
    {
      key: "format_mc",
      title: "🔤 Multiple Choice Cue",
      short: "Multiple Choice Selected",
      sub: "Light tactile/slot or 4-step A/B/C/D broadcast cues for Multiple Choice",
      defaultDurationMs: 480,
      variants: [
        {
          id: "MC-1",
          name: "4-Reel Mini Slot Lock-In",
          desc: "Rapid spin clicks ending in 4 neat reel-stop snaps",
          durationMs: 480,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.09, vol);
            slotSpin(ctx, bus, { count: 5, startStep: 0.03, slowFactor: 1.18, startPitch: 1100, bpFreq: 2500, gain: 0.26 });
            [0.24, 0.3, 0.36, 0.42].forEach((t, i) =>
              wheelTick(ctx, bus, t, { pitch: 880 + i * 110, bpFreq: 2700, decay: 0.025, gain: 0.32 })
            );
          },
        },
        {
          id: "MC-2",
          name: "Split-Flap Departure Board (4 Letters)",
          desc: "Classic airport/train station mechanical flip-board fluttering into A-B-C-D",
          durationMs: 280,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.08, vol);
            for (let i = 0; i < 6; i++) {
              wheelTick(ctx, bus, i * 0.032, { pitch: 760, bpFreq: 2100, decay: 0.016, gain: 0.25 });
            }
            wheelTick(ctx, bus, 0.21, { pitch: 1180, bpFreq: 2600, decay: 0.022, gain: 0.34 });
          },
        },
        {
          id: "MC-3",
          name: "4 Crisp Card Flips",
          desc: "Neat A-B-C-D four-card flick onto the table",
          durationMs: 280,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.08, vol);
            [0, 0.07, 0.14, 0.21].forEach((t, i) =>
              wheelTick(ctx, bus, t, { pitch: 780 + i * 95, bpFreq: 3100, decay: 0.018, gain: 0.3 })
            );
          },
        },
        {
          id: "MC-4",
          name: "Micro Slot Spin + Tiny Chime",
          desc: "Quick 6-tick slot whirl finishing with one crisp tiny ding",
          durationMs: 620,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.1, vol);
            slotSpin(ctx, bus, { count: 6, startStep: 0.032, slowFactor: 1.2, startPitch: 1240, endDing: 1174.66, bpFreq: 2900, gain: 0.3 });
          },
        },
        {
          id: "MC-5",
          name: "4 Typewriter Key Pops",
          desc: "Punchy light 4-key mechanical pop sequence",
          durationMs: 260,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.08, vol);
            [0, 0.065, 0.13, 0.195].forEach((t, i) => {
              wheelTick(ctx, bus, t, { pitch: 1050 + i * 120, bpFreq: 2500, decay: 0.02, gain: 0.32 });
            });
          },
        },
        {
          id: "MC-6",
          name: "4 Soft Bubble Waterdrops",
          desc: "Rising clean 4-drop pitch pops (super gentle & playful)",
          durationMs: 340,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.1, vol);
            [523.25, 587.33, 659.25, 783.99].forEach((f, i) =>
              marimbaHit(ctx, bus, f, i * 0.065, 0.1, 0.28)
            );
          },
        },
        {
          id: "MC-7",
          name: "Prize Wheel Short Rattle",
          desc: "Light plastic peg spin slowing down smoothly in 0.45s",
          durationMs: 480,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.08, vol);
            slotSpin(ctx, bus, { count: 8, startStep: 0.028, slowFactor: 1.21, startPitch: 960, pitchStep: 1.02, bpFreq: 2300, gain: 0.32 });
          },
        },
        {
          id: "MC-8",
          name: "4-Pip Studio Board Toggle",
          desc: "4 feather-light marimba taps rising gently up the scale",
          durationMs: 360,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.12, vol);
            [587.33, 659.25, 783.99, 880.0].forEach((f, i) =>
              marimbaHit(ctx, bus, f, i * 0.06, 0.14, 0.28)
            );
          },
        },
        {
          id: "MC-9",
          name: "Rotary Combo Dial Whirl",
          desc: "Fast tactile brass-lock clicks settling neatly into place",
          durationMs: 390,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.09, vol);
            slotSpin(ctx, bus, { count: 7, startStep: 0.026, slowFactor: 1.2, startPitch: 1450, pitchStep: 0.96, bpFreq: 3300, gain: 0.28 });
          },
        },
        {
          id: "MC-10",
          name: "Crisp Abacus / Score-Bead Slide",
          desc: "Bright 4-bead wooden slide — zip-zip-zip-tock!",
          durationMs: 240,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.08, vol);
            [0, 0.05, 0.1, 0.16].forEach((t, i) =>
              wheelTick(ctx, bus, t, { pitch: 880 + i * 160, bpFreq: 2200, decay: 0.025, gain: 0.34 })
            );
          },
        },
        {
          id: "MC-11",
          name: "4-Tile Broadcast Chime Cascade",
          desc: "Crisp rising A-B-C-D studio bells (~0.78s) with a bright locked-in D sparkle",
          durationMs: 820,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.24, vol);
            [587.33, 659.25, 783.99, 1174.66].forEach((f, i) =>
              bellChime(ctx, bus, f, i * 0.085, i === 3 ? 0.56 : 0.22, i === 3 ? 0.3 : 0.22, i === 3)
            );
          },
        },
        {
          id: "MC-12",
          name: "Quiz-Board 4-Light Lock-In",
          desc: "Four snappy mechanical board switches culminating in a warm studio chime (~0.72s)",
          durationMs: 750,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.2, vol);
            [0, 0.08, 0.16, 0.24].forEach((t, i) => {
              wheelTick(ctx, bus, t, { pitch: 900 + i * 130, bpFreq: 2600, decay: 0.022, gain: 0.28 });
              marimbaHit(ctx, bus, [523.25, 659.25, 783.99, 1046.5][i], t, 0.16, 0.26);
            });
            bellChime(ctx, bus, 1046.5, 0.24, 0.48, 0.22, true);
          },
        },
        {
          id: "MC-13",
          name: "Bright Harp A-B-C-D Arpeggio",
          desc: "Glittering 4-step harp ascent landing cleanly on a major-9th shimmer (~0.75s)",
          durationMs: 760,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.28, vol);
            [523.25, 659.25, 783.99, 1174.66].forEach((f, i) =>
              harpPluck(ctx, bus, f, i * 0.075, 0.5, 0.25)
            );
          },
        },
        {
          id: "MC-14",
          name: "Punchy 4-Step Marimba + Brass Pop",
          desc: "Energetic 4-tap climb capped by a crisp upbeat mini-brass chord (~0.7s)",
          durationMs: 700,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.22, vol);
            [440, 523.25, 659.25, 880].forEach((f, i) =>
              marimbaHit(ctx, bus, f, i * 0.07, 0.14, 0.28)
            );
            brassEnsemble(ctx, bus, [440, 554.37, 659.25], 0.22, 0.36, 0.18, 2200);
          },
        },
      ],
    },
    {
      key: "format_three_clue",
      title: "💡 Three-Clue Mystery Cue",
      short: "Three-Clue Selected",
      sub: "3-tick, woodblock, padlock, or investigative spotlight cues for Three-Clue",
      defaultDurationMs: 520,
      variants: [
        {
          id: "3C-1",
          name: "3-Tumbler Combo Padlock Click",
          desc: "Clean 3-step mechanical lock click ('tik… tik… clack!')",
          durationMs: 300,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.09, vol);
            wheelTick(ctx, bus, 0.0, { pitch: 1120, bpFreq: 2800, decay: 0.02, gain: 0.3 });
            wheelTick(ctx, bus, 0.11, { pitch: 1260, bpFreq: 2800, decay: 0.02, gain: 0.3 });
            wheelTick(ctx, bus, 0.22, { pitch: 1520, bpFreq: 3200, decay: 0.03, gain: 0.36 });
          },
        },
        {
          id: "3C-2",
          name: "Short 3-Reel Slot Spin",
          desc: "Tight 6-tick slot spinner stopping in 0.35s",
          durationMs: 380,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.08, vol);
            slotSpin(ctx, bus, { count: 6, startStep: 0.034, slowFactor: 1.22, startPitch: 1150, pitchStep: 1.03, bpFreq: 2600, gain: 0.32 });
          },
        },
        {
          id: "3C-3",
          name: "3-Clue Slot Whirl + Soft Pip",
          desc: "Mini spinner into a subtle gentle single chime",
          durationMs: 560,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.1, vol);
            slotSpin(ctx, bus, { count: 5, startStep: 0.034, slowFactor: 1.22, startPitch: 1020, endDing: 880.0, bpFreq: 2500, gain: 0.3 });
          },
        },
        {
          id: "3C-4",
          name: "3 Crisp Woodblock Clues",
          desc: "Light rhythmic 1-2-3 wooden pops — friendly and crisp",
          durationMs: 320,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.1, vol);
            [523.25, 659.25, 783.99].forEach((f, i) =>
              marimbaHit(ctx, bus, f, i * 0.095, 0.11, 0.32)
            );
          },
        },
        {
          id: "3C-5",
          name: "Pocket Watch 3-Tick Escape",
          desc: "Delicate crisp brass gear 'tick-tick-tick' in 0.28s",
          durationMs: 260,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.09, vol);
            [0, 0.09, 0.18].forEach((t, i) =>
              wheelTick(ctx, bus, t, { pitch: 1750 + i * 120, bpFreq: 3800, decay: 0.016, gain: 0.3 })
            );
          },
        },
        {
          id: "3C-6",
          name: "Safe-Dial Spin & Latch",
          desc: "Quick 7-click steel dial turn stopping cleanly",
          durationMs: 420,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.08, vol);
            slotSpin(ctx, bus, { count: 7, startStep: 0.026, slowFactor: 1.23, startPitch: 1400, pitchStep: 0.98, bpFreq: 3400, gain: 0.3 });
          },
        },
        {
          id: "3C-7",
          name: "3 Gentle Glass Waterdrops",
          desc: "Minimal rising 3-pip soft studio pop (ultra-lightweight)",
          durationMs: 460,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.12, vol);
            [493.88, 587.33, 739.99].forEach((f, i) =>
              bellChime(ctx, bus, f, i * 0.095, 0.24, 0.22, false)
            );
          },
        },
        {
          id: "3C-8",
          name: "Big-Wheel 3-Peg Roll",
          desc: "Short leather-on-wood wheel click roll",
          durationMs: 360,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.08, vol);
            slotSpin(ctx, bus, { count: 5, startStep: 0.042, slowFactor: 1.24, startPitch: 780, pitchStep: 1.0, bpFreq: 1700, gain: 0.34 });
          },
        },
        {
          id: "3C-9",
          name: "3 Rapid Envelope Unseals",
          desc: "Three crisp quick card/envelope snaps",
          durationMs: 240,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.08, vol);
            [0, 0.08, 0.16].forEach((t, i) =>
              wheelTick(ctx, bus, t, { pitch: 900 + i * 130, bpFreq: 2900, decay: 0.02, gain: 0.32 })
            );
          },
        },
        {
          id: "3C-10",
          name: "Light Music-Box Trio",
          desc: "Small delicate wind-up chime 1-2-3 without heavy bass",
          durationMs: 520,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.14, vol);
            [783.99, 987.77, 1174.66].forEach((f, i) =>
              bellChime(ctx, bus, f, i * 0.085, 0.32, 0.2, false)
            );
          },
        },
        {
          id: "3C-11",
          name: "3-Clue Spotlight Escalation",
          desc: "Three deliberate mystery chimes stepping upward with rich hall tail (~0.88s)",
          durationMs: 920,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.28, vol);
            [587.33, 698.46, 880.0].forEach((f, i) =>
              bellChime(ctx, bus, f, i * 0.15, i === 2 ? 0.62 : 0.3, 0.26, true)
            );
          },
        },
        {
          id: "3C-12",
          name: "Mystery Harp & Bell Triad",
          desc: "Intriguing 3-step minor-9th harp plucks answered by a glowing top bell (~0.92s)",
          durationMs: 950,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.3, vol);
            [440.0, 523.25, 659.25].forEach((f, i) =>
              harpPluck(ctx, bus, f, i * 0.12, 0.55, 0.24)
            );
            bellChime(ctx, bus, 987.77, 0.36, 0.58, 0.24, true);
          },
        },
        {
          id: "3C-13",
          name: "Detective Timpani + 3 Chimes",
          desc: "Soft low timpani pulse launching three investigative rising bells (~0.88s)",
          durationMs: 900,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.26, vol);
            timpani(ctx, bus, 110.0, 0.0, 0.45, 0.32);
            [659.25, 783.99, 1046.5].forEach((f, i) =>
              bellChime(ctx, bus, f, 0.08 + i * 0.12, 0.48, 0.24, true)
            );
          },
        },
        {
          id: "3C-14",
          name: "Glass-Bell 3-Step Vault Unlock",
          desc: "Three crisp mechanical tumbler ticks each paired with an ascending crystal bell (~0.8s)",
          durationMs: 820,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.22, vol);
            [659.25, 830.61, 987.77].forEach((f, i) => {
              const t = i * 0.14;
              wheelTick(ctx, bus, t, { pitch: 1200 + i * 140, bpFreq: 3100, decay: 0.02, gain: 0.24 });
              bellChime(ctx, bus, f, t + 0.015, 0.44, 0.24, true);
            });
          },
        },
      ],
    },
    {
      key: "format_two_truths_lie",
      title: "🎭 Two Truths & a Lie Cue",
      short: "Two Truths & a Lie Selected",
      sub: "Playful '2 honest beats + 1 mischievous twist' cues (~0.45s–1.1s) for Two Truths & a Lie",
      defaultDurationMs: 850,
      variants: [
        {
          id: "TTL-1",
          name: "Sly Marimba 2+1 Twist",
          desc: "Two steady honest wood taps followed by a sneaky half-step pitch-bent wink (~0.65s)",
          durationMs: 680,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.18, vol);
            marimbaHit(ctx, bus, 659.25, 0.0, 0.16, 0.34);
            marimbaHit(ctx, bus, 659.25, 0.15, 0.16, 0.34);
            const now = ctx.currentTime + 0.32;
            malletClick(ctx, bus, 0.32, 1900, 0.11);
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = "triangle";
            osc.frequency.setValueAtTime(622.25, now);
            osc.frequency.exponentialRampToValueAtTime(739.99, now + 0.11);
            osc.frequency.exponentialRampToValueAtTime(698.46, now + 0.26);
            g.gain.setValueAtTime(0.0001, now);
            g.gain.linearRampToValueAtTime(0.36, now + 0.008);
            g.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
            osc.connect(g);
            g.connect(bus);
            osc.start(now);
            osc.stop(now + 0.34);
          },
        },
        {
          id: "TTL-2",
          name: "Detective Pizzicato Pluck Trio",
          desc: "Classic whodunit tiptoe: two steady plucks + one quizzical raised-eyebrow tritone (~0.82s)",
          durationMs: 880,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.24, vol);
            harpPluck(ctx, bus, 392.0, 0.0, 0.3, 0.28);
            harpPluck(ctx, bus, 466.16, 0.16, 0.3, 0.28);
            harpPluck(ctx, bus, 554.37, 0.34, 0.5, 0.3);
            bellChime(ctx, bus, 1108.73, 0.36, 0.45, 0.14, false);
          },
        },
        {
          id: "TTL-3",
          name: "Studio Eyebrow-Raise Chime",
          desc: "Two crisp innocent bells ('ding, ding…') answered by a playful upward slide ('…hmm?') (~0.85s)",
          durationMs: 880,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.24, vol);
            bellChime(ctx, bus, 783.99, 0.0, 0.3, 0.24, false);
            bellChime(ctx, bus, 783.99, 0.16, 0.3, 0.24, false);
            const now = ctx.currentTime + 0.34;
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(739.99, now);
            osc.frequency.exponentialRampToValueAtTime(932.33, now + 0.18);
            g.gain.setValueAtTime(0.0001, now);
            g.gain.linearRampToValueAtTime(0.28, now + 0.01);
            g.gain.exponentialRampToValueAtTime(0.0001, now + 0.46);
            osc.connect(g);
            g.connect(bus);
            osc.start(now);
            osc.stop(now + 0.48);
            bellChime(ctx, bus, 932.33, 0.44, 0.42, 0.18, true);
          },
        },
        {
          id: "TTL-4",
          name: "Two Taps & a Cheeky Brass Wink",
          desc: "Two crisp truth taps interrupted by a short, sly muted brass chord (~0.85s)",
          durationMs: 820,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.24, vol);
            marimbaHit(ctx, bus, 523.25, 0.0, 0.14, 0.32);
            marimbaHit(ctx, bus, 659.25, 0.13, 0.14, 0.32);
            brassEnsemble(ctx, bus, [311.13, 440.0, 587.33], 0.28, 0.46, 0.2, 1850);
          },
        },
        {
          id: "TTL-5",
          name: "Poker-Face 3-Card Deal & Wink",
          desc: "Three crisp card flips onto the felt ending in an intriguing shimmer chime (~0.75s)",
          durationMs: 780,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.2, vol);
            wheelTick(ctx, bus, 0.0, { pitch: 920, bpFreq: 2800, decay: 0.02, gain: 0.28 });
            wheelTick(ctx, bus, 0.12, { pitch: 920, bpFreq: 2800, decay: 0.02, gain: 0.28 });
            wheelTick(ctx, bus, 0.26, { pitch: 1240, bpFreq: 3400, decay: 0.024, gain: 0.34 });
            bellChime(ctx, bus, 880.0, 0.27, 0.48, 0.22, true);
            bellChime(ctx, bus, 830.61, 0.33, 0.42, 0.14, false);
          },
        },
        {
          id: "TTL-6",
          name: "Game-Show Plot-Twist Marimba",
          desc: "Bouncy syncopated 4-note phrase (C-G-F#-A) — cheeky, bright, and unmistakably playful (~0.75s)",
          durationMs: 760,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.2, vol);
            const seq = [
              { f: 523.25, t: 0.0, d: 0.14 },
              { f: 783.99, t: 0.12, d: 0.14 },
              { f: 739.99, t: 0.26, d: 0.14 },
              { f: 880.0, t: 0.4, d: 0.34 },
            ];
            seq.forEach((n) => marimbaHit(ctx, bus, n.f, n.t, n.d, 0.34));
          },
        },
        {
          id: "TTL-7",
          name: "Velvet Whodunit Bell Triad",
          desc: "Smooth noir-glamour minor-major 7th bell arpeggio with classy broadcast shimmer (~1.05s)",
          durationMs: 1020,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.32, vol);
            [440.0, 523.25, 659.25, 830.61].forEach((f, i) =>
              bellChime(ctx, bus, f, i * 0.11, 0.62, 0.24, true)
            );
          },
        },
        {
          id: "TTL-8",
          name: "Cheeky Xylophone Question Mark",
          desc: "Crisp rising-dipping-rising 4-tap contour landing on an open questioning note (~0.68s)",
          durationMs: 700,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.16, vol);
            [659.25, 783.99, 622.25, 932.33].forEach((f, i) =>
              marimbaHit(ctx, bus, f, i * 0.11, i === 3 ? 0.32 : 0.14, 0.32)
            );
            bellChime(ctx, bus, 932.33, 0.33, 0.36, 0.16, false);
          },
        },
        {
          id: "TTL-9",
          name: "Spotlight Harp & Sly Tubular Ping",
          desc: "Two quick truthful harp sweeps followed by a mischievous bright bell ping (~0.92s)",
          durationMs: 960,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.28, vol);
            harpPluck(ctx, bus, 523.25, 0.0, 0.35, 0.24);
            harpPluck(ctx, bus, 659.25, 0.08, 0.35, 0.24);
            harpPluck(ctx, bus, 783.99, 0.18, 0.35, 0.24);
            tubularBell(ctx, bus, 1108.73, 0.32, 0.62, 0.24);
          },
        },
        {
          id: "TTL-10",
          name: "Minimalist 3-Pip 'Odd One Out'",
          desc: "Clean, tight double wood-pip + one unmistakably shifted third chime (~0.48s)",
          durationMs: 540,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.14, vol);
            marimbaHit(ctx, bus, 783.99, 0.0, 0.1, 0.3);
            marimbaHit(ctx, bus, 783.99, 0.11, 0.1, 0.3);
            bellChime(ctx, bus, 1046.5, 0.24, 0.28, 0.24, false);
            marimbaHit(ctx, bus, 622.25, 0.24, 0.16, 0.24);
          },
        },
      ],
    },
    {
      key: "format_rapid_fire_blitz",
      title: "⚡ Rapid-Fire Blitz Cue",
      short: "Rapid-Fire Blitz Selected",
      sub: "High-voltage, fast-paced adrenaline stingers (~0.65s–1.25s) to kick off the 6-question clock",
      defaultDurationMs: 950,
      variants: [
        {
          id: "BLITZ-1",
          name: "Lightning Brass Staccato Surge",
          desc: "Three rapid rising brass punches slamming into a bright bell + timpani peak (~1.05s)",
          durationMs: 1080,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.28, vol);
            const hits = [
              { t: 0.0, f: 523.25, d: 0.12 },
              { t: 0.14, f: 659.25, d: 0.12 },
              { t: 0.28, f: 783.99, d: 0.12 },
              { t: 0.44, f: 1046.5, d: 0.55 },
            ];
            hits.forEach((h, i) => {
              brassEnsemble(ctx, bus, [h.f * 0.5, h.f * 0.75, h.f], h.t, h.d, i === 3 ? 0.26 : 0.2, 2800);
              bellChime(ctx, bus, h.f, h.t, h.d + 0.18, i === 3 ? 0.32 : 0.2, i === 3);
            });
            timpani(ctx, bus, 130.81, 0.44, 0.55, 0.46);
          },
        },
        {
          id: "BLITZ-2",
          name: "3-2-1-GO! Broadcast Countdown",
          desc: "Three crisp racing-start pips snapping into a triumphant high-octane GO! chime (~1.0s)",
          durationMs: 1060,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.24, vol);
            [587.33, 659.25, 783.99].forEach((f, i) => {
              bellChime(ctx, bus, f, i * 0.16, 0.18, 0.26, false);
              wheelTick(ctx, bus, i * 0.16, { pitch: 1200 + i * 150, bpFreq: 3000, decay: 0.018, gain: 0.22 });
            });
            bellChime(ctx, bus, 1174.66, 0.5, 0.55, 0.36, true);
            brassEnsemble(ctx, bus, [587.33, 880.0, 1174.66], 0.5, 0.38, 0.2, 2900);
            timpani(ctx, bus, 146.83, 0.5, 0.42, 0.38);
          },
        },
        {
          id: "BLITZ-3",
          name: "Turbo 6-Beat Sprint & Lock",
          desc: "Six razor-sharp rising pulses (mirroring 6 Blitz prompts!) crashing into a bright bell (~0.85s)",
          durationMs: 920,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.2, vol);
            const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
            scale.forEach((f, i) => {
              marimbaHit(ctx, bus, f, i * 0.068, 0.11, 0.3);
              wheelTick(ctx, bus, i * 0.068, { pitch: 1100 + i * 140, bpFreq: 3200, decay: 0.016, gain: 0.2 });
            });
            bellChime(ctx, bus, 1567.98, 0.42, 0.48, 0.3, true);
            bellChime(ctx, bus, 1046.5, 0.42, 0.48, 0.24, false);
          },
        },
        {
          id: "BLITZ-4",
          name: "Cymbal Rush & Lightning Impact",
          desc: "Fast cymbal swell rushing straight into a punchy brass + tubular bell thunderstrike (~0.98s)",
          durationMs: 1020,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.3, vol);
            cymbalSwell(ctx, bus, 0.0, 0.38, 0.28);
            timpani(ctx, bus, 110.0, 0.36, 0.6, 0.5);
            brassEnsemble(ctx, bus, [293.66, 440.0, 587.33, 880.0], 0.36, 0.56, 0.25, 3000);
            tubularBell(ctx, bus, 1174.66, 0.37, 0.65, 0.3);
          },
        },
        {
          id: "BLITZ-5",
          name: "Stopwatch Turbo Spin + Bell Stab",
          desc: "Rapid mechanical stopwatch whirl snapping into a crisp double-chime launch (~0.78s)",
          durationMs: 880,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.18, vol);
            slotSpin(ctx, bus, { count: 8, startStep: 0.024, slowFactor: 1.12, startPitch: 1200, pitchStep: 1.05, bpFreq: 3400, gain: 0.28 });
            bellChime(ctx, bus, 987.77, 0.34, 0.26, 0.26, false);
            bellChime(ctx, bus, 1318.51, 0.43, 0.44, 0.32, true);
          },
        },
        {
          id: "BLITZ-6",
          name: "Prime-Time Speed-Round Fanfare",
          desc: "Compact heroic 4-note brass+bell bumper — half the length of Closest Guess, double the urgency (~1.15s)",
          durationMs: 1200,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.3, vol);
            const hits = [
              { t: 0.0, f: 523.25, d: 0.15 },
              { t: 0.17, f: 783.99, d: 0.15 },
              { t: 0.34, f: 880.0, d: 0.15 },
              { t: 0.52, f: 1046.5, d: 0.62 },
            ];
            hits.forEach((h, i) => {
              bellChime(ctx, bus, h.f, h.t, h.d + 0.2, 0.26, i === 3);
              brassEnsemble(ctx, bus, [h.f * 0.5, h.f * 0.75, h.f], h.t, h.d, i === 3 ? 0.26 : 0.19, 2750);
            });
            timpani(ctx, bus, 130.81, 0.0, 0.24, 0.34);
            timpani(ctx, bus, 130.81, 0.52, 0.55, 0.48);
          },
        },
        {
          id: "BLITZ-7",
          name: "Electric Harp Lightning Zip",
          desc: "Blazing 8-note upward harp streak with cymbal shimmer and bright tubular peak (~0.92s)",
          durationMs: 960,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.3, vol);
            [440, 523.25, 659.25, 783.99, 880, 1046.5, 1318.51, 1760].forEach((f, i) =>
              harpPluck(ctx, bus, f, i * 0.038, 0.45, 0.24)
            );
            cymbalSwell(ctx, bus, 0.08, 0.32, 0.18);
            tubularBell(ctx, bus, 1318.51, 0.32, 0.62, 0.28);
          },
        },
        {
          id: "BLITZ-8",
          name: "Double-Time Timpani & Brass Charge",
          desc: "Driving low double-kick timpani launching a sharp major-triad broadcast hit (~0.92s)",
          durationMs: 940,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.26, vol);
            timpani(ctx, bus, 98.0, 0.0, 0.22, 0.42);
            timpani(ctx, bus, 130.81, 0.16, 0.22, 0.45);
            timpani(ctx, bus, 146.83, 0.32, 0.55, 0.52);
            brassEnsemble(ctx, bus, [293.66, 440.0, 587.33, 739.99], 0.32, 0.52, 0.26, 2900);
            bellChime(ctx, bus, 1174.66, 0.32, 0.6, 0.28, true);
          },
        },
        {
          id: "BLITZ-9",
          name: "Arcade Power-Up Chime Burst",
          desc: "Hyper-clean 5-note rising crystal-bell run with crisp woodblock accent — lively, zero brass (~0.72s)",
          durationMs: 760,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.22, vol);
            [659.25, 783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => {
              bellChime(ctx, bus, f, i * 0.065, i === 4 ? 0.46 : 0.16, i === 4 ? 0.32 : 0.22, i === 4);
              marimbaHit(ctx, bus, f * 0.5, i * 0.065, 0.08, 0.22);
            });
          },
        },
        {
          id: "BLITZ-10",
          name: "Crisp Studio Alert: Pip-Pip-DING!",
          desc: "Tight high-energy triple studio chime (G-G-D!) — punches through without drama (~0.68s)",
          durationMs: 720,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.22, vol);
            bellChime(ctx, bus, 880.0, 0.0, 0.16, 0.26, false);
            bellChime(ctx, bus, 880.0, 0.11, 0.16, 0.28, false);
            bellChime(ctx, bus, 1318.51, 0.24, 0.46, 0.34, true);
            timpani(ctx, bus, 164.81, 0.24, 0.32, 0.32);
          },
        },
      ],
    },
    {
      key: "trophy_engrave",
      title: "🏆 Trophy Engraving",
      short: "Trophy Engraving",
      sub: "Grinding engraver sound played letter-by-letter as champions are etched onto the trophy plaque",
      defaultDurationMs: 850,
      variants: [
        {
          id: "ENGRAVE-1",
          name: "Original: Steel Burin Scrape",
          desc: "Previous light high-frequency hand-burin scrape on brass (kept for comparison)",
          durationMs: 820,
          playStroke: playEngraveClassicBurin,
          play(ctx, vol = 0.95) {
            playEngravePreviewBurst(ctx, vol * 0.72, playEngraveClassicBurin);
          },
        },
        {
          id: "ENGRAVE-2",
          name: "Dremel Rotary Diamond Burr",
          desc: "High-speed handheld rotary spindle with load pitch-dip and flute-modulated brass grit",
          durationMs: 850,
          playStroke: playEngraveDremelBurr,
          play(ctx, vol = 0.95) {
            playEngravePreviewBurst(ctx, vol * 0.78, playEngraveDremelBurr);
          },
        },
        {
          id: "ENGRAVE-3",
          name: "Electric Vibrating Engraver Pen",
          desc: "Classic 120 Hz workshop solenoid buzz with rapid carbide-tip chatter against brass",
          durationMs: 850,
          playStroke: playEngraveVibratingPen,
          play(ctx, vol = 0.95) {
            playEngravePreviewBurst(ctx, vol * 0.78, playEngraveVibratingPen);
          },
        },
        {
          id: "ENGRAVE-4",
          name: "Heavy Bench Grinder Spark Bite",
          desc: "Aggressive coarse grinding-wheel roar with low motor growl and metallic spark crackle",
          durationMs: 880,
          playStroke: playEngraveBenchGrinder,
          play(ctx, vol = 0.95) {
            playEngravePreviewBurst(ctx, vol * 0.8, playEngraveBenchGrinder);
          },
        },
        {
          id: "ENGRAVE-5",
          name: "CNC Carbide Micro-Mill Cutter",
          desc: "Precision trophy-shop high-RPM spindle whine with serrated 4-flute brass milling buzz",
          durationMs: 850,
          playStroke: playEngraveCncMill,
          play(ctx, vol = 0.95) {
            playEngravePreviewBurst(ctx, vol * 0.76, playEngraveCncMill);
          },
        },
        {
          id: "ENGRAVE-6",
          name: "Pneumatic Air Die-Grinder",
          desc: "Raw workshop air-turbine hiss with dual-sawtooth distorted burr grind and metal rasp",
          durationMs: 870,
          playStroke: playEngravePneumaticDie,
          play(ctx, vol = 0.95) {
            playEngravePreviewBurst(ctx, vol * 0.78, playEngravePneumaticDie);
          },
        },
      ],
    },
    {
      key: "show_opener_startup",
      short: "Show Startup",
      title: "🎬 Show Opener Startup Fanfare",
      sub: "Primetime broadcast theme (9s orchestral cut) or 2–3s synthesized game-show fanfare played on live opener launch",
      defaultDurationMs: 9000,
      variants: [
        {
          id: "START-THEME",
          name: "Primetime Orchestral Theme (9s Broadcast Cut)",
          desc: "Real studio orchestra broadcast opener from assets/audio/show_opener_theme.mp3 — strictly capped at 9.0s with auto-ducking under the announcer and clean fade-out (~9.0s)",
          durationMs: 9000,
          play(ctx, vol = 0.95) {
            const fallbackStart1 = () => {
              const fb = CATEGORY_MAP.get("show_opener_startup")?.variantMap.get("START-1");
              if (fb) fb.play(ctx, vol);
            };
            const playDecoded = (buffer) => {
              try {
                if (window.__triviaOpenerPreviewSrc) {
                  try {
                    window.__triviaOpenerPreviewSrc.stop();
                  } catch (_) {}
                  window.__triviaOpenerPreviewSrc = null;
                }
                const now = ctx.currentTime;
                const playDur = Math.min(9.0, buffer.duration || 9.0);
                const fadeDur = Math.min(0.85, playDur * 0.35);
                const srcNode = ctx.createBufferSource();
                srcNode.buffer = buffer;
                const gainNode = ctx.createGain();
                const peak = Math.min(1.0, Math.max(0.1, vol * 0.9));
                gainNode.gain.setValueAtTime(peak, now);
                gainNode.gain.setValueAtTime(peak, now + Math.max(0, playDur - fadeDur));
                gainNode.gain.linearRampToValueAtTime(0.0001, now + playDur);
                srcNode.connect(gainNode);
                gainNode.connect(ctx.destination);
                srcNode.onended = () => {
                  if (window.__triviaOpenerPreviewSrc === srcNode) {
                    window.__triviaOpenerPreviewSrc = null;
                  }
                };
                window.__triviaOpenerPreviewSrc = srcNode;
                srcNode.start(now, 0, playDur);
              } catch (_) {
                fallbackStart1();
              }
            };
            if (window.__triviaOpenerThemeBuffer) {
              playDecoded(window.__triviaOpenerThemeBuffer);
              return;
            }
            fetch("/assets/audio/show_opener_theme.mp3")
              .then((resp) => {
                if (!resp.ok) throw new Error("missing opener theme");
                return resp.arrayBuffer();
              })
              .then((arr) => ctx.decodeAudioData(arr))
              .then((buffer) => {
                window.__triviaOpenerThemeBuffer = buffer;
                playDecoded(buffer);
              })
              .catch(fallbackStart1);
          },
        },
        {
          id: "START-1",
          name: "Primetime Brass & Timpani Overture",
          desc: "Classic network game-show fanfare: rolling timpani & cymbal lift into heroic brass chords, harp sweep, and crowning bells (~2.55s)",
          durationMs: 2550,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.34, vol);
            // Rolling timpani pickup + cymbal swell into the main fanfare
            [0.0, 0.11, 0.21, 0.31, 0.41].forEach((t, i) => {
              timpani(ctx, bus, 98.0, t, 0.26, 0.24 + i * 0.06);
            });
            cymbalSwell(ctx, bus, 0.05, 0.56, 0.2);

            // Ascending broadcast brass fanfare (C -> F -> G -> grand C resolve)
            timpani(ctx, bus, 130.81, 0.52, 0.46, 0.52);
            brassEnsemble(ctx, bus, [261.63, 392.0, 523.25], 0.52, 0.32, 0.24, 2400);
            brassEnsemble(ctx, bus, [349.23, 440.0, 523.25], 0.86, 0.28, 0.25, 2550);
            timpani(ctx, bus, 98.0, 1.14, 0.36, 0.44);
            brassEnsemble(ctx, bus, [392.0, 493.88, 587.33], 1.14, 0.26, 0.27, 2700);

            // Grand primetime resolution chord + golden harp flourish + bells
            timpani(ctx, bus, 65.41, 1.42, 0.95, 0.62);
            subImpactDrop(ctx, bus, 1.42, { startFreq: 130, endFreq: 52, dur: 0.65, gain: 0.42 });
            brassEnsemble(ctx, bus, [261.63, 329.63, 392.0, 523.25, 659.25], 1.42, 1.08, 0.3, 3100);
            cymbalSwell(ctx, bus, 1.38, 0.58, 0.16);
            [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093.0].forEach((f, i) => {
              harpPluck(ctx, bus, f, 1.46 + i * 0.055, 0.72, 0.19);
            });
            tubularBell(ctx, bus, 523.25, 1.44, 1.05, 0.24);
            bellChime(ctx, bus, 1046.5, 1.72, 0.82, 0.24, true);
            bellChime(ctx, bus, 1567.98, 1.84, 0.72, 0.2, true);
          },
        },
        {
          id: "START-2",
          name: "Millionaire Lights-Up Drama",
          desc: "Cinematic studio spotlight rise: deep resonant bass pulses, ascending crystal fifths, and a soaring broadcast chord (~2.70s)",
          durationMs: 2700,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.42, vol);
            // Deep atmospheric stage drone + dramatic heartbeat timpani hits
            brassEnsemble(ctx, bus, [110.0, 164.81], 0.0, 1.48, 0.2, 820);
            timpani(ctx, bus, 82.41, 0.0, 0.62, 0.52);
            timpani(ctx, bus, 82.41, 0.56, 0.56, 0.54);
            timpani(ctx, bus, 98.0, 1.1, 0.48, 0.56);

            // Rising crystalline bell pulse building studio tension
            [440.0, 554.37, 659.25, 880.0, 1108.73, 1318.51].forEach((f, i) => {
              bellChime(ctx, bus, f, 0.12 + i * 0.21, 0.52, 0.2 + i * 0.018, true);
            });
            cymbalSwell(ctx, bus, 0.88, 0.68, 0.24);

            // Lights-up grand chord hit
            timpani(ctx, bus, 110.0, 1.52, 1.08, 0.64);
            subImpactDrop(ctx, bus, 1.52, { startFreq: 110, endFreq: 42, dur: 0.78, gain: 0.48 });
            brassEnsemble(ctx, bus, [220.0, 277.18, 329.63, 440.0, 554.37], 1.52, 1.15, 0.28, 2850);
            tubularBell(ctx, bus, 440.0, 1.54, 1.12, 0.28);
            bellChime(ctx, bus, 1760.0, 1.68, 0.92, 0.24, true);
          },
        },
        {
          id: "START-3",
          name: "Classic Primetime Quiz Theme Stinger",
          desc: "Upbeat TV game-show kickoff: syncopated marimba & bright brass motif with lively timpani punches and sparkling finish (~2.35s)",
          durationMs: 2350,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.26, vol);
            // Bright syncopated quiz-show run
            const melody = [
              { f: 392.0, t: 0.0, d: 0.14 },
              { f: 392.0, t: 0.16, d: 0.14 },
              { f: 440.0, t: 0.32, d: 0.14 },
              { f: 493.88, t: 0.48, d: 0.14 },
              { f: 523.25, t: 0.66, d: 0.22 },
              { f: 659.25, t: 0.92, d: 0.22 },
              { f: 783.99, t: 1.18, d: 0.22 },
            ];
            melody.forEach((m, i) => {
              marimbaHit(ctx, bus, m.f, m.t, m.d + 0.1, 0.34);
              bellChime(ctx, bus, m.f * 2, m.t, 0.26, 0.16, false);
              if (i === 0 || i === 4 || i === 6) {
                timpani(ctx, bus, m.f * 0.25, m.t, 0.32, 0.46);
              }
            });
            brassEnsemble(ctx, bus, [261.63, 392.0], 0.66, 0.24, 0.22, 2300);
            brassEnsemble(ctx, bus, [329.63, 493.88], 0.92, 0.24, 0.23, 2500);
            brassEnsemble(ctx, bus, [392.0, 587.33], 1.18, 0.24, 0.25, 2700);
            cymbalSwell(ctx, bus, 1.0, 0.46, 0.18);

            // Big TV-show finale button
            timpani(ctx, bus, 130.81, 1.44, 0.82, 0.58);
            brassEnsemble(ctx, bus, [261.63, 329.63, 392.0, 493.88, 523.25], 1.44, 0.88, 0.28, 3200);
            bellChime(ctx, bus, 1046.5, 1.46, 0.78, 0.28, true);
            bellChime(ctx, bus, 1318.51, 1.56, 0.72, 0.22, true);
            bellChime(ctx, bus, 1567.98, 1.66, 0.68, 0.22, true);
          },
        },
        {
          id: "START-4",
          name: "Arena Countdown & Grand Curtain Rise",
          desc: "Three commanding stage-impact beats surging through a sweeping cymbal swell into a stadium brass major-9th chord (~2.60s)",
          durationMs: 2600,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.35, vol);
            // 3 dramatic stage countdown punches
            [0.0, 0.42, 0.84].forEach((t, i) => {
              const root = [98.0, 110.0, 123.47][i];
              timpani(ctx, bus, root, t, 0.36, 0.54 + i * 0.04);
              subImpactDrop(ctx, bus, t, { startFreq: root * 1.4, endFreq: 42, dur: 0.28, gain: 0.36 });
              brassEnsemble(ctx, bus, [root * 2, root * 3], t, 0.22, 0.24, 1950 + i * 260);
              bellChime(ctx, bus, root * 8, t, 0.28, 0.17, false);
            });
            // Sweeping rise into curtain-up climax
            cymbalSwell(ctx, bus, 0.96, 0.54, 0.24);
            [392.0, 493.88, 587.33, 783.99, 987.77, 1174.66].forEach((f, i) => {
              harpPluck(ctx, bus, f, 1.12 + i * 0.055, 0.6, 0.2);
            });

            // Grand stadium chord
            timpani(ctx, bus, 73.42, 1.48, 1.02, 0.64);
            subImpactDrop(ctx, bus, 1.48, { startFreq: 146, endFreq: 40, dur: 0.68, gain: 0.46 });
            brassEnsemble(ctx, bus, [293.66, 369.99, 440.0, 587.33, 659.25], 1.48, 1.08, 0.3, 3200);
            tubularBell(ctx, bus, 587.33, 1.5, 1.0, 0.24);
            bellChime(ctx, bus, 1174.66, 1.56, 0.9, 0.24, true);
          },
        },
        {
          id: "START-5",
          name: "Royal Coronation Trumpet Fanfare",
          desc: "Regal Trivia Royale heraldic fanfare in D major with kettle drums, cathedral tubular bells, and golden harp cascade (~2.75s)",
          durationMs: 2750,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.38, vol);
            // Regal dotted trumpet call
            timpani(ctx, bus, 73.42, 0.0, 0.42, 0.54);
            brassEnsemble(ctx, bus, [293.66, 440.0], 0.0, 0.34, 0.26, 2500);
            brassEnsemble(ctx, bus, [440.0, 587.33], 0.36, 0.16, 0.24, 2650);
            timpani(ctx, bus, 110.0, 0.54, 0.36, 0.5);
            brassEnsemble(ctx, bus, [440.0, 587.33], 0.54, 0.32, 0.27, 2750);
            brassEnsemble(ctx, bus, [493.88, 659.25], 0.88, 0.26, 0.27, 2850);
            timpani(ctx, bus, 110.0, 1.16, 0.32, 0.52);
            brassEnsemble(ctx, bus, [554.37, 739.99], 1.16, 0.28, 0.28, 2950);
            cymbalSwell(ctx, bus, 0.92, 0.56, 0.2);

            // Crowning royal resolution
            timpani(ctx, bus, 73.42, 1.46, 1.15, 0.64);
            brassEnsemble(ctx, bus, [293.66, 369.99, 440.0, 587.33, 739.99], 1.46, 1.2, 0.3, 3300);
            tubularBell(ctx, bus, 587.33, 1.48, 1.18, 0.3);
            tubularBell(ctx, bus, 880.0, 1.62, 1.05, 0.22);
            [587.33, 739.99, 880.0, 1174.66, 1479.98, 1760.0].forEach((f, i) => {
              harpPluck(ctx, bus, f, 1.54 + i * 0.06, 0.78, 0.2);
            });
          },
        },
        {
          id: "START-6",
          name: "Modern Broadcast Pulse & Shimmer Open",
          desc: "Sleek contemporary primetime open: crisp rhythmic bell-marimba pulse over tight bass, high shimmer swell, and wide chord (~2.45s)",
          durationMs: 2450,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.3, vol);
            // Crisp modern rhythmic pulse
            const pulse = [523.25, 659.25, 783.99, 659.25, 783.99, 987.77, 1046.5, 1318.51];
            pulse.forEach((f, i) => {
              const t = i * 0.155;
              marimbaHit(ctx, bus, f * 0.5, t, 0.12, 0.28);
              bellChime(ctx, bus, f, t, 0.28, 0.2 + i * 0.012, i >= 5);
              if (i % 2 === 0) {
                subImpactDrop(ctx, bus, t, { startFreq: 112, endFreq: 48, dur: 0.16, gain: 0.32 });
              }
            });
            cymbalSwell(ctx, bus, 0.78, 0.58, 0.22);

            // Gleaming wide broadcast finale
            timpani(ctx, bus, 130.81, 1.32, 0.92, 0.56);
            subImpactDrop(ctx, bus, 1.32, { startFreq: 130, endFreq: 44, dur: 0.64, gain: 0.44 });
            brassEnsemble(ctx, bus, [261.63, 392.0, 493.88, 523.25, 659.25], 1.32, 1.05, 0.26, 3300);
            bellChime(ctx, bus, 1567.98, 1.38, 0.95, 0.26, true);
            bellChime(ctx, bus, 2093.0, 1.5, 0.88, 0.22, true);
          },
        },
      ],
    },
    {
      key: "podium_placement",
      short: "Podium Placement",
      title: "🏛️ Stage Podium Placement",
      sub: "Dramatic impact sound played as each team podium drops onto the illuminated oval stage",
      defaultDurationMs: 820,
      variants: [
        {
          id: "PODIUM-1",
          name: "Thunder Clash & Sub-Bass Drop",
          desc: "Deep storm-boom sub-bass drop with rolling lowpass thunder tail and bronze metallic clash transient (~0.88s)",
          durationMs: 880,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.34, vol);
            subImpactDrop(ctx, bus, 0.0, { startFreq: 118, endFreq: 34, dur: 0.62, gain: 0.82, type: "sine" });
            subImpactDrop(ctx, bus, 0.0, { startFreq: 76, endFreq: 28, dur: 0.42, gain: 0.42, type: "triangle" });
            impactNoiseBurst(ctx, bus, 0.0, 0.84, {
              filterType: "lowpass",
              startFreq: 460,
              endFreq: 86,
              gain: 0.66,
              brown: true,
              attack: 0.012,
            });
            impactNoiseBurst(ctx, bus, 0.0, 0.56, {
              filterType: "bandpass",
              startFreq: 2700,
              endFreq: 1400,
              q: 0.75,
              gain: 0.34,
              attack: 0.004,
            });
            [485, 742, 1188, 1790].forEach((freq, i) => {
              bellChime(ctx, bus, freq, 0.0, 0.42 - i * 0.06, 0.08 / (1 + i * 0.4), false);
            });
          },
        },
        {
          id: "PODIUM-2",
          name: "Hydraulic Stage Lock & Timpani Boom",
          desc: "Heavy mechanical floor-riser clunk locking into place + resonant timpani boom and subtle golden sheen (~0.74s)",
          durationMs: 740,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.24, vol);
            playMechanicalClunk(ctx, bus, { thudStart: 165, thudEnd: 46, latchPitch: 860, gain: 0.68 });
            timpani(ctx, bus, 82.41, 0.015, 0.66, 0.68);
            subImpactDrop(ctx, bus, 0.01, { startFreq: 105, endFreq: 38, dur: 0.44, gain: 0.52 });
            bellChime(ctx, bus, 659.25, 0.04, 0.48, 0.16, true);
            bellChime(ctx, bus, 987.77, 0.08, 0.42, 0.12, true);
          },
        },
        {
          id: "PODIUM-3",
          name: "Orchestral Brass & Timpani Slam",
          desc: "Bold primetime reveal hit: punchy kettle drum + tight broadcast brass chord stab + crisp cymbal splash (~0.86s)",
          durationMs: 860,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.3, vol);
            timpani(ctx, bus, 98.0, 0.0, 0.68, 0.72);
            subImpactDrop(ctx, bus, 0.0, { startFreq: 124, endFreq: 42, dur: 0.46, gain: 0.48 });
            brassEnsemble(ctx, bus, [196.0, 293.66, 392.0], 0.0, 0.46, 0.32, 2400);
            impactNoiseBurst(ctx, bus, 0.0, 0.52, {
              filterType: "highpass",
              startFreq: 3400,
              endFreq: 2400,
              gain: 0.24,
              attack: 0.005,
            });
            tubularBell(ctx, bus, 392.0, 0.02, 0.76, 0.22);
          },
        },
        {
          id: "PODIUM-4",
          name: "Spotlight Ignition & Bass Thump",
          desc: "High-voltage studio lamp snap + chesty sub-bass thump + crisp rising crystal shimmer as the mascot screen lights up (~0.68s)",
          durationMs: 680,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.28, vol);
            wheelTick(ctx, bus, 0.0, { pitch: 1650, bpFreq: 3200, decay: 0.032, gain: 0.54 });
            subImpactDrop(ctx, bus, 0.008, { startFreq: 138, endFreq: 38, dur: 0.42, gain: 0.72 });
            impactNoiseBurst(ctx, bus, 0.0, 0.22, {
              filterType: "bandpass",
              startFreq: 2200,
              endFreq: 900,
              q: 1.2,
              gain: 0.26,
              attack: 0.003,
            });
            bellChime(ctx, bus, 880.0, 0.025, 0.42, 0.24, true);
            bellChime(ctx, bus, 1318.51, 0.07, 0.54, 0.26, true);
          },
        },
        {
          id: "PODIUM-5",
          name: "Illuminated Glass-Stage Placement",
          desc: "Sleek weighted glass-stage seating thud paired with a resonant crystal bell and deep tubular chime bloom (~0.78s)",
          durationMs: 780,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.34, vol);
            playMechanicalClunk(ctx, bus, { thudStart: 150, thudEnd: 48, latchPitch: 1240, gain: 0.52 });
            subImpactDrop(ctx, bus, 0.0, { startFreq: 96, endFreq: 40, dur: 0.38, gain: 0.54 });
            tubularBell(ctx, bus, 523.25, 0.015, 0.72, 0.32);
            bellChime(ctx, bus, 1046.5, 0.02, 0.62, 0.28, true);
            bellChime(ctx, bus, 1567.98, 0.065, 0.56, 0.2, true);
          },
        },
        {
          id: "PODIUM-6",
          name: "Arena Thunder Stomp & Gong Wash",
          desc: "Colossal theatrical stage stomp with double-layered sub-bass + timpani punch and shimmering bronze gong halo (~0.95s)",
          durationMs: 950,
          play(ctx, vol = 0.95) {
            const bus = createStudioBus(ctx, 0.4, vol);
            timpani(ctx, bus, 65.41, 0.0, 0.84, 0.76);
            subImpactDrop(ctx, bus, 0.0, { startFreq: 108, endFreq: 30, dur: 0.68, gain: 0.78 });
            impactNoiseBurst(ctx, bus, 0.0, 0.88, {
              filterType: "bandpass",
              startFreq: 1600,
              endFreq: 420,
              q: 0.65,
              gain: 0.32,
              attack: 0.008,
            });
            tubularBell(ctx, bus, 261.63, 0.01, 0.9, 0.34);
            tubularBell(ctx, bus, 392.0, 0.03, 0.82, 0.22);
            cymbalSwell(ctx, bus, 0.0, 0.42, 0.18);
          },
        },
      ],
    },
  ];

  function playMechanicalClunk(ctx, bus, { thudStart = 175, thudEnd = 52, latchPitch = 920, gain = 0.55 } = {}) {
    const now = ctx.currentTime;
    // Heavy damped solenoid / drum stop thud
    const thud = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thud.type = "triangle";
    thud.frequency.setValueAtTime(thudStart, now);
    thud.frequency.exponentialRampToValueAtTime(thudEnd, now + 0.085);
    thudGain.gain.setValueAtTime(gain * 0.85, now);
    thudGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    thud.connect(thudGain);
    thudGain.connect(bus);
    thud.start(now);
    thud.stop(now + 0.12);

    // Metallic body punch + secondary detent seat click ("clunk-clack")
    wheelTick(ctx, bus, 0.0, { pitch: latchPitch, bpFreq: 1900, decay: 0.028, gain: gain * 0.68 });
    wheelTick(ctx, bus, 0.032, { pitch: latchPitch * 0.72, bpFreq: 1450, decay: 0.024, gain: gain * 0.42 });
  }

  // Auxiliary studio accents (not user-configurable categories)
  const AUX_RECIPES = {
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
    slot_tick: {
      durationMs: 65,
      play(ctx, volume = 0.7) {
        const bus = createStudioBus(ctx, 0.06, volume);
        const now = ctx.currentTime;
        // Crisp reel-tooth ratchet tick
        wheelTick(ctx, bus, 0.0, { pitch: 1480, bpFreq: 3100, decay: 0.022, gain: 0.34 });
        const body = ctx.createOscillator();
        const bg = ctx.createGain();
        body.type = "triangle";
        body.frequency.setValueAtTime(520, now);
        body.frequency.exponentialRampToValueAtTime(210, now + 0.024);
        bg.gain.setValueAtTime(0.24, now);
        bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.026);
        body.connect(bg);
        bg.connect(bus);
        body.start(now);
        body.stop(now + 0.03);
      },
    },
    slot_clunk_category: {
      durationMs: 180,
      play(ctx, volume = 0.85) {
        const bus = createStudioBus(ctx, 0.1, volume);
        playMechanicalClunk(ctx, bus, { thudStart: 175, thudEnd: 52, latchPitch: 920, gain: 0.56 });
      },
    },
    slot_clunk_difficulty: {
      durationMs: 260,
      play(ctx, volume = 0.88) {
        const bus = createStudioBus(ctx, 0.14, volume);
        playMechanicalClunk(ctx, bus, { thudStart: 190, thudEnd: 56, latchPitch: 1020, gain: 0.58 });
        bellChime(ctx, bus, 1046.5, 0.028, 0.24, 0.16, false);
      },
    },
    engrave_stroke: {
      durationMs: 110,
      play(ctx, volume = 0.52) {
        const resolved = resolveVariant("trophy_engrave", activePicks.trophy_engrave);
        const fn = resolved?.variant?.playStroke || playEngraveDremelBurr;
        fn(ctx, volume, { duration: 0.105 });
      },
    },
    engrave_dot: {
      durationMs: 55,
      play(ctx, volume = 0.45) {
        const resolved = resolveVariant("trophy_engrave", activePicks.trophy_engrave);
        const fn = resolved?.variant?.playStroke || playEngraveDremelBurr;
        fn(ctx, volume, { isDot: true });
      },
    },
    engrave_line: {
      durationMs: 230,
      play(ctx, volume = 0.5) {
        const resolved = resolveVariant("trophy_engrave", activePicks.trophy_engrave);
        const fn = resolved?.variant?.playStroke || playEngraveDremelBurr;
        fn(ctx, volume, { duration: 0.22, isLine: true });
      },
    },
    engrave_finish: {
      durationMs: 620,
      play(ctx, volume = 0.45) {
        const bus = createStudioBus(ctx, 0.32, volume);
        bellChime(ctx, bus, 2093.0, 0.0, 0.52, 0.11, true);
        bellChime(ctx, bus, 3135.96, 0.07, 0.48, 0.07, true);
      },
    },
    closest_exact_bell: {
      durationMs: 920,
      play(ctx, volume = 1.0) {
        const bus = createStudioBus(ctx, 0.95, volume);
        // Attention-grabbing rapid studio bell flourish + resonant chime
        bellChime(ctx, bus, 1318.51, 0.0, 0.52, 0.34, true);
        bellChime(ctx, bus, 1661.22, 0.11, 0.55, 0.36, true);
        bellChime(ctx, bus, 1975.53, 0.22, 0.72, 0.4, true);
        tubularBell(ctx, bus, 987.77, 0.22, 0.9, 0.32);
      },
    },
  };

  const CATEGORY_MAP = new Map();
  CATEGORIES.forEach((cat) => {
    const variantMap = new Map();
    cat.variants.forEach((v) => variantMap.set(v.id, v));
    CATEGORY_MAP.set(cat.key, { cat, variantMap });
  });

  const activePicks = { ...DEFAULT_PICKS };
  let hiddenIds = new Set();

  function normalizeHiddenIds(ids) {
    if (!ids || typeof ids === "string" || typeof ids[Symbol.iterator] !== "function") {
      return [];
    }
    const seen = new Set();
    const out = [];
    for (const item of ids) {
      if (typeof item !== "string") continue;
      const cleaned = item.trim();
      if (!cleaned || seen.has(cleaned)) continue;
      seen.add(cleaned);
      out.push(cleaned);
    }
    return out;
  }

  function resolveVariant(catKey, variantId) {
    const entry = CATEGORY_MAP.get(catKey);
    if (!entry) return null;
    const requested = variantId ? entry.variantMap.get(variantId) : null;
    if (requested && !hiddenIds.has(requested.id)) {
      return { variant: requested, cat: entry.cat };
    }
    const fallbackId = DEFAULT_PICKS[catKey];
    const fallback = fallbackId ? entry.variantMap.get(fallbackId) : null;
    if (fallback && !hiddenIds.has(fallback.id)) {
      return { variant: fallback, cat: entry.cat };
    }
    const firstVisible = entry.cat.variants.find((v) => !hiddenIds.has(v.id));
    if (firstVisible) {
      return { variant: firstVisible, cat: entry.cat };
    }
    const lastResort = requested || fallback || entry.cat.variants[0];
    return lastResort ? { variant: lastResort, cat: entry.cat } : null;
  }

  window.TriviaStudioSfx = {
    getCategories() {
      return CATEGORIES;
    },
    getDefaults() {
      return { ...DEFAULT_PICKS };
    },
    getPicks() {
      return { ...activePicks };
    },
    setPicks(picks) {
      if (picks && typeof picks === "object") {
        Object.keys(DEFAULT_PICKS).forEach((catKey) => {
          const id = picks[catKey];
          const entry = CATEGORY_MAP.get(catKey);
          if (typeof id === "string" && entry && entry.variantMap.has(id.trim())) {
            activePicks[catKey] = id.trim();
          }
        });
      }
      return { ...activePicks };
    },
    getHiddenIds() {
      return Array.from(hiddenIds);
    },
    setHiddenIds(ids) {
      hiddenIds = new Set(normalizeHiddenIds(ids));
      return Array.from(hiddenIds);
    },
    has(name) {
      return Object.prototype.hasOwnProperty.call(AUX_RECIPES, name) || CATEGORY_MAP.has(name);
    },
    getDurationMs(name) {
      const aux = AUX_RECIPES[name];
      if (aux) return aux.durationMs || 0;
      const resolved = resolveVariant(name, activePicks[name]);
      if (!resolved) return 0;
      return resolved.variant.durationMs || resolved.cat.defaultDurationMs || 600;
    },
    play(ctx, name, volume = 0.95) {
      if (!ctx) return 0;
      const aux = AUX_RECIPES[name];
      if (aux) {
        aux.play(ctx, volume);
        return aux.durationMs;
      }
      const resolved = resolveVariant(name, activePicks[name]);
      if (!resolved) return 0;
      resolved.variant.play(ctx, volume);
      return resolved.variant.durationMs || resolved.cat.defaultDurationMs || 600;
    },
    playVariant(ctx, catKey, variantId, volume = 0.95) {
      if (!ctx) return 0;
      const resolved = resolveVariant(catKey, variantId);
      if (!resolved) return 0;
      resolved.variant.play(ctx, volume);
      return resolved.variant.durationMs || resolved.cat.defaultDurationMs || 600;
    },
  };
})();
