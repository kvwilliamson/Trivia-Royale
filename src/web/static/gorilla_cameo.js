(() => {
  let _gorillaBuf = null;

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
    if (!_gorillaBuf) {
      _gorillaBuf = document.createElement("canvas");
    }
    if (_gorillaBuf.width !== w || _gorillaBuf.height !== h) {
      _gorillaBuf.width = w;
      _gorillaBuf.height = h;
    }
    return _gorillaBuf;
  }

  function getCameoPhaseBounds(cameo, tuning = {}) {
    const walk1Dur = Number(cameo?.walkDur) || 4.5;
    const pauseDur = cameo?.withDance ? 3.5 : 3.8;
    const danceDur = cameo?.withDance ? 3.5 : 0;
    const walk2Dur = Number(cameo?.walkDur) || 4.5;
    const turnDur =
      danceDur > 0
        ? Math.min(Number(tuning.turnDur) || 0.74, danceDur * 0.42)
        : 0;
    const totalDur = walk1Dur + pauseDur + danceDur + walk2Dur;
    return {
      walk1Dur,
      pauseDur,
      danceDur,
      walk2Dur,
      turnDur,
      totalDur,
      walkIn: [0, walk1Dur],
      puff: [walk1Dur, walk1Dur + pauseDur],
      turnIn: [walk1Dur + pauseDur, walk1Dur + pauseDur + turnDur],
      dance: [walk1Dur + pauseDur + turnDur, walk1Dur + pauseDur + Math.max(turnDur, danceDur - turnDur)],
      turnOut: [walk1Dur + pauseDur + Math.max(turnDur, danceDur - turnDur), walk1Dur + pauseDur + danceDur],
      walkOut: [walk1Dur + pauseDur + danceDur, totalDur],
    };
  }

  function drawGorillaCigarCameo(ctx, cameo, toX, toY, drawH, dpr, options = {}) {
    const tuning = options.tuning || cameo.tuning || {};
    const sweepFloor = typeof options.sweepFloor === "function" ? options.sweepFloor : null;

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
    const strideRate = Number(tuning.strideRate) || (cameo.walkDur ? 4.4 : 5.0);
    const headBobScale = tuning.headBobScale != null ? Number(tuning.headBobScale) : 1.0;
    const danceTempo = Number(tuning.danceTempo) || 7.6;
    const danceBounceScale = tuning.danceBounceScale != null ? Number(tuning.danceBounceScale) : 1.0;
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
        (Math.sin(stridePhase * 2 - 0.85) * 0.075 + Math.sin(stridePhase) * 0.028) *
        walkBlend *
        headBobScale;
    } else if (t < walk1Dur + pauseDur) {
      u = uPause;
      isCenterBeat = true;
      const pt = (t - walk1Dur) / pauseDur;
      if (pt < 0.14) {
        headTilt = 0.05 * Math.sin((pt / 0.14) * Math.PI);
        centerCigaretteInHand = false;
      } else if (pt < 0.32) {
        const liftP = (pt - 0.14) / 0.18;
        puffFactor = 0.5 - 0.5 * Math.cos(liftP * Math.PI);
        centerCigaretteInHand = liftP > 0.72;
      } else if (pt < 0.56) {
        puffFactor = 1;
        centerCigaretteInHand = true;
        const drag = Math.sin(((pt - 0.32) / 0.24) * Math.PI);
        emberGlow = 0.45 + 0.55 * drag;
        headTilt = -0.07 * drag;
      } else if (pt < 0.74) {
        const lowerP = (pt - 0.56) / 0.18;
        puffFactor = 0.5 + 0.5 * Math.cos(lowerP * Math.PI);
        centerCigaretteInHand = true;
        emberGlow = 0.62 - 0.15 * lowerP;
        headTilt = -0.11 * Math.sin(lowerP * Math.PI);
      } else if (pt < 0.90) {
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
        (Math.sin(stridePhase * 2 - 0.85) * 0.075 + Math.sin(stridePhase) * 0.028) *
        walkBlend *
        headBobScale;
    }

    const cx = toX(u);
    const sweepStroke =
      hasBroom && isWalking
        ? (Math.sin(stridePhase) * 0.52 + Math.sin(stridePhase * 2 - 0.45) * 0.22) * walkBlend
        : 0;
    const danceBeatPhase = danceT * danceTempo;
    const turnDur =
      danceDur > 0
        ? Math.min(Number(tuning.turnDur) || 0.74, danceDur * 0.42)
        : 0;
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
      ? (0.5 - 0.5 * Math.cos(danceBeatPhase * 2)) * h * 0.032 * danceGrooveEnv * danceBounceScale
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
      ? Math.sin(stridePhase * 2 - 0.65) * h * 0.024 * walkBlend * headBobScale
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
      if (isWalking && sweepFloor) {
        const collected = sweepFloor(cameo.lastBroomX, broomWorldX, dir, h * 0.16);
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
          const kp = (t * 3.4 + k * 0.21) % 1;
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
    const bufW = Math.max(4, Math.ceil(padX * 2 * dpr));
    const bufH = Math.max(4, Math.ceil((padTop + padBot) * dpr));
    const buf = getGorillaScratchCanvas(bufW, bufH);
    const g = buf.getContext("2d");
    if (!g) return;

    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, padX * 2, padTop + padBot);
    g.save();
    g.translate(padX, padTop);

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
      const danceHeadBobY = Math.sin(beat * 2 - 0.65) * h * 0.028 * grooveEnv * headBobScale;
      const headRock = Math.sin(beat - 0.55) * 0.11 * grooveEnv;
      const kneeDip = bounceWave * h * 0.022 * grooveEnv * danceBounceScale;
      const stepL = Math.pow(Math.max(0, Math.sin(beat)), 1.55) * h * 0.036 * grooveEnv;
      const stepR = Math.pow(Math.max(0, -Math.sin(beat)), 1.55) * h * 0.036 * grooveEnv;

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

      const profHipX = -h * 0.025;
      const profHipY = -h * 0.43;
      const profShX = h * 0.042 + 0.02 * h * 0.22;
      const profShY = -h * 0.755;

      const fHipY = -h * 0.415 + kneeDip * 0.35;
      const fShY = -h * 0.74;
      const shBounce = Math.sin(beat * 2 - 0.2) * h * 0.014 * grooveEnv;
      const shRoll = Math.sin(beat) * h * 0.015 * grooveEnv;
      const fLShY = fShY + shBounce - shRoll;
      const fRShY = fShY + shBounce + shRoll;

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

      g.save();
      g.globalCompositeOperation = "source-atop";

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

        g.strokeStyle = "rgba(10, 15, 26, 0.52)";
        g.lineWidth = Math.max(1.1, h * 0.008);
        g.beginPath();
        g.moveTo(chestHipShift - h * 0.072, -h * 0.522);
        g.quadraticCurveTo(chestHipShift, -h * 0.502, chestHipShift + h * 0.072, -h * 0.522);
        g.stroke();
        g.restore();
      }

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

      if (sinT > 0.08) {
        const faceAlpha = Math.min(1, (sinT - 0.08) / 0.36);
        const faceShiftX = cosT * h * 0.068;
        const faceScaleX = 0.32 + 0.68 * sinT;

        g.save();
        g.globalAlpha = faceAlpha;
        g.translate(headCx, headCy);
        g.rotate(curHeadRot);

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

        g.save();
        g.translate(faceShiftX, 0);
        g.scale(faceScaleX, 1);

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

        g.strokeStyle = "rgba(136, 174, 224, 0.45)";
        g.lineWidth = Math.max(1.4, h * 0.012);
        g.lineCap = "round";
        g.beginPath();
        g.moveTo(-h * 0.058, -h * 0.056);
        g.quadraticCurveTo(-h * 0.030, -h * 0.070, 0, -h * 0.052);
        g.quadraticCurveTo(h * 0.030, -h * 0.070, h * 0.058, -h * 0.056);
        g.stroke();

        for (const side of [-1, 1]) {
          if (side === 1 && sinT < 0.20) continue;
          const ex = side * h * 0.030;
          const ey = -h * 0.036;
          g.fillStyle = "#080c15";
          g.beginPath();
          g.ellipse(ex, ey, h * 0.020, h * 0.014, side * -0.08, 0, Math.PI * 2);
          g.fill();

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

        g.strokeStyle = "rgba(130, 196, 248, 0.36)";
        g.lineWidth = Math.max(1.2, h * 0.011);
        g.beginPath();
        g.moveTo(-h * 0.068, -h * 0.092);
        g.quadraticCurveTo(0, -h * 0.142, h * 0.068, -h * 0.092);
        g.stroke();

        g.restore();
      }
      g.restore();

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

    g.save();
    g.globalCompositeOperation = "source-atop";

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

    const foreMidX = (nearElbX + nearHandX) * 0.5 + h * 0.006;
    const foreMidY = (nearElbY + nearHandY) * 0.5 - h * 0.006;
    const foreGrad = g.createRadialGradient(foreMidX, foreMidY, h * 0.005, foreMidX, foreMidY, h * 0.082);
    foreGrad.addColorStop(0, "rgba(78, 122, 180, 0.22)");
    foreGrad.addColorStop(1, "rgba(20, 32, 58, 0)");
    g.fillStyle = foreGrad;
    g.beginPath();
    g.arc(foreMidX, foreMidY, h * 0.082, 0, Math.PI * 2);
    g.fill();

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

    g.save();
    g.translate(headBaseX, headBaseY);
    g.rotate(headTilt);

    const crownGrad = g.createRadialGradient(h * 0.004, -h * 0.094, h * 0.004, h * 0.004, -h * 0.084, h * 0.072);
    crownGrad.addColorStop(0, "rgba(116, 184, 245, 0.30)");
    crownGrad.addColorStop(0.55, "rgba(62, 100, 154, 0.14)");
    crownGrad.addColorStop(1, "rgba(20, 32, 58, 0)");
    g.fillStyle = crownGrad;
    g.beginPath();
    g.arc(h * 0.004, -h * 0.084, h * 0.072, 0, Math.PI * 2);
    g.fill();

    const browGrad = g.createRadialGradient(h * 0.062, -h * 0.064, h * 0.002, h * 0.058, -h * 0.062, h * 0.044);
    browGrad.addColorStop(0, "rgba(132, 198, 252, 0.34)");
    browGrad.addColorStop(0.6, "rgba(68, 110, 166, 0.14)");
    browGrad.addColorStop(1, "rgba(20, 32, 58, 0)");
    g.fillStyle = browGrad;
    g.beginPath();
    g.arc(h * 0.058, -h * 0.062, h * 0.044, 0, Math.PI * 2);
    g.fill();

    const muzzleGrad = g.createRadialGradient(h * 0.082, h * 0.016, h * 0.002, h * 0.082, h * 0.016, h * 0.038);
    muzzleGrad.addColorStop(0, "rgba(92, 138, 196, 0.28)");
    muzzleGrad.addColorStop(1, "rgba(20, 32, 58, 0)");
    g.fillStyle = muzzleGrad;
    g.beginPath();
    g.arc(h * 0.082, h * 0.016, h * 0.038, 0, Math.PI * 2);
    g.fill();

    g.fillStyle = "rgba(182, 226, 255, 0.38)";
    g.beginPath();
    g.ellipse(h * 0.070, -h * 0.043, h * 0.007, h * 0.005, 0, 0, Math.PI * 2);
    g.fill();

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

    if (hasBroom && isWalking) {
      drawPushBroom(g, broomHandleTopX, broomHandleTopY, broomHeadBotX, broomHeadBotY, 0.08 + sweepStroke * 0.05);
    }

    const cosH = Math.cos(headTilt);
    const sinH = Math.sin(headTilt);
    const localMouthX = h * 0.102;
    const localMouthY = h * 0.032;
    const mouthX = headBaseX + localMouthX * cosH - localMouthY * sinH;
    const mouthY = headBaseY + localMouthX * sinH + localMouthY * cosH;

    const cigAngle = cigaretteInMouth ? headTilt - 0.18 : -0.22 - flickAmt * 0.25;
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

    ctx.save();
    ctx.translate(cx, feetY - bob);
    ctx.scale(dir, 1);
    ctx.shadowColor = "rgba(96, 198, 255, 0.32)";
    ctx.shadowBlur = Math.max(3, h * 0.022);
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = -1;
    ctx.drawImage(buf, -padX, -padTop, padX * 2, padTop + padBot);
    ctx.restore();

    drawExhaleSmoke();
  }

  window.TriviaGorillaCameo = {
    drawCameoLimb,
    drawCameoShadow,
    getCameoPhaseBounds,
    drawGorillaCigarCameo,
  };
})();
