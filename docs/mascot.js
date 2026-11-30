// VISION's body: the Blindless mascot (one big eye on legs), rigged and animated like a living character.
// Artwork from the brand's own Mascot component. Everything moves on springs, so nothing ever snaps or slides.
(function () {
  const BODY = '#E4571B', SHADE = '#B8420F', INK = '#1C1A17';
  const bodyPath = new Path2D('M60 14C96 14 108 48 108 84C108 118 90 139 60 139C30 139 12 118 12 84C12 48 24 14 60 14Z');
  const bellyPath = new Path2D('M24 104C30 126 44 134 60 134C78 134 92 124 98 104C86 118 36 118 24 104Z');

  const DT = 1 / 60;
  const spring = (k, d, x = 0) => ({ x, v: 0, to: x, k, d });
  const tick = s => { s.v += (s.to - s.x) * s.k * DT; s.v *= Math.exp(-s.d * DT); s.x += s.v * DT; return s.x; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);

  const M = {
    lx: spring(420, 30), ly: spring(420, 30),            // gaze: eyes jump fast and settle
    lid: spring(900, 42), low: spring(160, 16),          // upper lid (0 open … 1 shut), lower lid (smile)
    wide: spring(140, 14), pupil: spring(90, 12, 1),
    sq: spring(170, 9),                                   // squash (+) and stretch (−): low damping gives the bounce
    lean: spring(60, 9), tilt: spring(50, 9), shift: spring(22, 7),
    armL: spring(110, 11), armR: spring(110, 11),
    hop: spring(190, 11), board: spring(120, 12), foot: spring(300, 16),
    yaw: spring(46, 9), nod: spring(60, 10),               // turning and nodding, for the 3D body
    gaze: { x: 0, y: 0 }, nextLook: 0, nextBlink: 1.5, blink: 0, nextShift: 3, beat: 0, lastLevel: 0,
    mode: 'idle', modeT: 0, calm: 0, joy: 0, lastFlash: 0, tap: 0,
  };

  // One step of the character's behaviour. Returns its pose; any renderer (flat or 3D) can draw it.
  window.mascotRig = function (S, t, X) {
    const m = S.mode, lvl = S.level, now = t;
    if (m !== M.mode) {                                  // a change of state starts with a little anticipation
      M.mode = m; M.modeT = now; M.calm = 0;
      M.sq.v += m === 'listen' ? 2.2 : m === 'speak' ? -1.6 : m === 'think' ? 1.0 : 0.6;
      M.nextBlink = now + .08;
    }
    const inMode = now - M.modeT;
    if (S.flash > M.lastFlash + .5) { M.hop.v += 330; M.sq.v -= 1.4; const g = S.flashColor; if (g[1] > g[0]) M.joy = 1.3; }   // something happened
    M.lastFlash = S.flash; M.joy = Math.max(0, M.joy - DT);
    const mouseFresh = X.mouse && performance.now() - X.mouse.t < 2600;
    if (mouseFresh || m !== 'idle') M.calm = 0; else M.calm += DT;
    const sleepy = clamp((M.calm - 50) / 20, 0, 1);

    // ---- where it looks ----
    let gx = M.gaze.x, gy = M.gaze.y;
    if (m === 'think') { gx = -6.5 + Math.sin(now * .9) * 1.2; gy = -6 + Math.cos(now * 1.3) * .8; }
    else if (m === 'speak') {                            // talks to you, glancing at what it is showing
      const glance = X.panelOpen && (now % 5.2) > 3.9; gx = glance ? X.panelSide * 7.5 : Math.sin(now * .7) * 1.2; gy = glance ? -2 : .6;
    } else if (mouseFresh) {
      const dx = X.mouse.x - X.center.x, dy = X.mouse.y - X.center.y, d = Math.hypot(dx, dy) || 1, reach = Math.min(1, d / 260);
      gx = dx / d * 9 * reach; gy = dy / d * 7 * reach;
    } else if (now > M.nextLook) {                       // idle: eyes wander in quick hops, like anyone's
      const far = Math.random() < .3; M.gaze = { x: rnd(-1, 1) * (far ? 8 : 3.5), y: rnd(-1, 1) * (far ? 4.5 : 2) - (sleepy ? -3 : 0) };
      M.nextLook = now + rnd(.9, 3.6) * (1 + sleepy * 2); gx = M.gaze.x; gy = M.gaze.y;
    }
    if (Math.hypot(gx - M.lx.to, gy - M.ly.to) > 7 && now > M.nextBlink - 1.2) M.nextBlink = Math.min(M.nextBlink, now + .03);   // big eye moves come with a blink
    M.lx.to = gx; M.ly.to = gy;

    // ---- blinking ----
    if (now > M.nextBlink && M.blink <= 0) { M.blink = .16; M.nextBlink = now + (Math.random() < .2 ? .34 : rnd(2.2, 5.5) / (1 + lvl)); }
    M.blink = Math.max(0, M.blink - DT);
    const rest = m === 'think' ? .24 : sleepy * .5 + (m === 'speak' ? .04 : 0);
    M.lid.to = M.blink > .07 ? 1 : rest;
    M.low.to = M.joy > 0 ? .34 : m === 'speak' ? .06 + lvl * .1 : 0;
    M.wide.to = m === 'listen' ? 1 : M.joy > 0 ? .5 : 0;
    M.pupil.to = m === 'listen' ? 1.13 : m === 'think' ? .9 : 1 + lvl * .08;

    // ---- body ----
    const breath = Math.sin(now * (m === 'speak' ? 2.6 : 1.55)) * (.011 + sleepy * .008);
    if (m === 'speak') { const rise = lvl - M.lastLevel; if (rise > .12 && now - M.beat > .22) { M.beat = now; M.sq.v -= 1.1 + lvl; } }   // a small bounce on each stressed syllable
    M.lastLevel += (lvl - M.lastLevel) * .3;
    M.sq.to = breath + (m === 'speak' ? -lvl * .035 : m === 'listen' ? -.02 - lvl * .03 : sleepy * .03);
    const toward = mouseFresh ? clamp((X.mouse.x - X.center.x) / 700, -1, 1) : 0;
    M.lean.to = m === 'listen' ? toward * .11 + .0 : m === 'think' ? -.05 + Math.sin(now * .8) * .02 : m === 'speak' ? Math.sin(now * 1.9) * .025 * (.4 + lvl) : toward * .04;
    M.tilt.to = m === 'listen' ? .07 * (toward >= 0 ? 1 : -1) : m === 'think' ? -.06 : 0;
    if (now > M.nextShift) { M.shift.to = m === 'idle' ? rnd(-2.6, 2.6) : 0; M.nextShift = now + rnd(3.5, 7.5); }   // shifts its weight from foot to foot
    // ---- arms (degrees away from hanging) ----
    const sway = Math.sin(now * 1.55) * 3;
    let aL = sway, aR = -sway;
    if (m === 'listen') { aL = 14 + lvl * 10; aR = 14 + lvl * 10; }
    else if (m === 'think') { aL = 4; aR = -128 + Math.sin(now * 5) * 3; M.tap = (inMode % 3.4) < 1.5 ? Math.max(0, Math.sin(now * 13)) : 0; }
    else if (m === 'speak') {                             // gestures that follow the voice, one arm leading at a time
      const lead = Math.sin(now * .55) > 0, e = Math.min(1, lvl * 1.6), wave = Math.sin(now * 3.1) * 9;
      aL = 12 + e * (lead ? 62 : 22) + (lead ? wave : 0); aR = 12 + e * (lead ? 22 : 62) + (lead ? 0 : wave);
    }
    if (m !== 'think') M.tap = 0;
    if (M.joy > .6) { aL = 120; aR = 120; }               // both arms up
    M.armL.to = aL; M.armR.to = aR; M.foot.to = M.tap;
    M.hop.to = 0; M.board.to = X.panelOpen ? 1 : 0;
    M.yaw.to = m === 'think' ? -.32 : m === 'speak' ? Math.sin(now * .9) * .16 + (X.panelOpen && (now % 5.2) > 3.9 ? X.panelSide * .35 : 0) : toward * .34 + M.gaze.x * .02;
    M.nod.to = m === 'listen' ? .1 : m === 'think' ? -.12 : m === 'speak' ? Math.sin(now * 2.2) * .05 * (.3 + lvl) : clamp(gy * .02, -.12, .14) + sleepy * .16;

    for (const k of ['lx', 'ly', 'lid', 'low', 'wide', 'pupil', 'sq', 'lean', 'tilt', 'shift', 'armL', 'armR', 'hop', 'board', 'foot', 'yaw', 'nod']) tick(M[k]);
    return { m, lvl, now, lx: M.lx.x, ly: M.ly.x, lid: clamp(M.lid.x, 0, 1), low: clamp(M.low.x, 0, .6), wide: M.wide.x, pupil: M.pupil.x, sq: clamp(M.sq.x, -.16, .2),
      lean: M.lean.x, tilt: M.tilt.x, shift: M.shift.x, armL: M.armL.x, armR: M.armR.x, hop: Math.max(0, M.hop.x), board: M.board.x, foot: M.foot.x, yaw: M.yaw.x, nod: M.nod.x, scale: S.scale };
  };

  window.drawMascot = function (cx, W, H, DPR, S, t, col, X, P) {
    P = P || window.mascotRig(S, t, X);
    const m = P.m, lvl = P.lvl, now = P.now, hop = P.hop, sq = P.sq, sc = 1.1 * DPR * S.scale;
    const M = { shift: { x: P.shift }, foot: { x: P.foot }, lean: { x: P.lean }, armL: { x: P.armL }, armR: { x: P.armR }, tilt: { x: P.tilt }, wide: { x: P.wide }, lx: { x: P.lx }, ly: { x: P.ly }, pupil: { x: P.pupil }, lid: { x: P.lid }, low: { x: P.low }, board: { x: P.board } };

    // ---- draw ----
    cx.save();
    cx.translate(W / 2, H / 2 + 80 * sc);                 // feet on the ground line
    cx.scale(sc, sc);
    const gl = cx.createRadialGradient(0, -6, 2, 0, -6, 62);   // a pool of light that tells the state: listening, thinking, speaking
    gl.addColorStop(0, `rgba(${col[0] | 0},${col[1] | 0},${col[2] | 0},${m === 'idle' ? .10 : .30 + lvl * .25})`); gl.addColorStop(1, 'rgba(0,0,0,0)');
    cx.save(); cx.scale(1, .32); cx.fillStyle = gl; cx.beginPath(); cx.arc(0, -18, 62, 0, 7); cx.fill(); cx.restore();
    cx.fillStyle = `rgba(0,0,0,${.3 - Math.min(.2, hop * .01)})`;
    cx.beginPath(); cx.ellipse(M.shift.x * .4, -4, 36 - Math.min(14, hop * .5), 6 - Math.min(2.5, hop * .1), 0, 0, 7); cx.fill();

    cx.translate(0, -hop);
    // feet stay planted while the body shifts and leans over them
    for (const side of [-1, 1]) { cx.save(); cx.translate(side * 18, -9); if (side === 1) cx.rotate(-M.foot.x * .5);
      cx.fillStyle = SHADE; cx.beginPath(); cx.ellipse(0, 0, 15, 7, 0, 0, 7); cx.fill(); cx.restore(); }

    cx.translate(M.shift.x, 0); cx.rotate(M.lean.x);
    cx.translate(0, -11); cx.scale(1 + sq * .85, 1 - sq); cx.translate(0, 11);   // squash and stretch from the ground up
    cx.translate(-60, -150);                              // from here on, the artwork's own coordinates

    const arm = (px, base, a, front) => { cx.save(); cx.translate(px, 82); cx.rotate((base + a) * Math.PI / 180);
      cx.fillStyle = BODY; cx.beginPath(); cx.ellipse(0, 13, 9, 15, 0, 0, 7); cx.fill();
      if (front) { cx.strokeStyle = 'rgba(184,66,15,.55)'; cx.lineWidth = 1.2; cx.stroke(); } cx.restore(); };
    arm(13, 20, M.armL.x, false);                         // left arm swings outward
    if (M.armR.x > -60) arm(107, -20, -M.armR.x, false);

    cx.fillStyle = BODY; cx.fill(bodyPath);
    cx.globalAlpha = .35; cx.fillStyle = SHADE; cx.fill(bellyPath); cx.globalAlpha = 1;

    // eye, with the head tilt living in the eye so the body stays readable
    cx.save(); cx.translate(60, 66); cx.rotate(M.tilt.x); const ew = 1 + M.wide.x * .07; cx.scale(ew, ew);
    cx.fillStyle = '#fff'; cx.beginPath(); cx.ellipse(0, 0, 30, 28, 0, 0, 7); cx.fill();
    cx.save(); cx.beginPath(); cx.ellipse(0, 0, 30, 28, 0, 0, 7); cx.clip();
    const px = M.lx.x, py = M.ly.x, pr = M.pupil.x;
    cx.fillStyle = INK; cx.beginPath(); cx.arc(px, py, 15 * pr, 0, 7); cx.fill();
    cx.fillStyle = '#2A2621'; cx.beginPath(); cx.arc(px, py, 9 * pr, 0, 7); cx.fill();
    cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(px + 5 - px * .12, py - 6 - py * .12, 3.6, 0, 7); cx.fill();
    cx.globalAlpha = .55; cx.beginPath(); cx.arc(px - 5, py + 6, 1.5, 0, 7); cx.fill(); cx.globalAlpha = 1;
    const lid = clamp(M.lid.x, 0, 1), low = clamp(M.low.x, 0, .6);
    cx.fillStyle = BODY;
    if (lid > .01) { cx.beginPath(); cx.ellipse(0, -30 + lid * 30, 34, lid * 31 + .1, 0, 0, 7); cx.rect(-34, -34, 68, lid * 30 + 4); cx.fill();   // a curved lid, like a real one
      cx.strokeStyle = SHADE; cx.lineWidth = 1.4; cx.beginPath(); cx.ellipse(0, -30 + lid * 30, 34, lid * 31 + .1, 0, .15, Math.PI - .15); cx.stroke(); }
    if (low > .01) { cx.beginPath(); cx.ellipse(0, 30 + 16 - low * 30, 36, 18, 0, 0, 7); cx.fill(); }
    cx.restore();
    cx.restore();

    if (M.armR.x <= -60) arm(107, -20, -M.armR.x, true);   // the thinking hand comes up in front of the body

    const b = M.board.x;                                  // holds up its board while it is showing you something
    if (b > .03) { cx.save(); cx.translate(85, 113); cx.rotate(Math.sin(now * 1.7) * .03 - (1 - b) * .5); cx.scale(b, b);
      cx.fillStyle = '#FBF8F1'; cx.strokeStyle = INK; cx.lineWidth = 2.5; cx.beginPath(); cx.roundRect(-19, -15, 38, 30, 6); cx.fill(); cx.stroke();
      cx.strokeStyle = '#B5AE9F'; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(-12, -5); cx.lineTo(12, -5); cx.moveTo(-12, 2); cx.lineTo(5, 2); cx.stroke();
      cx.strokeStyle = '#2E9B5A'; cx.lineWidth = 3; cx.lineJoin = 'round'; cx.beginPath(); cx.moveTo(7, 5); cx.lineTo(11, 9); cx.lineTo(17, 0); cx.stroke(); cx.restore(); }
    cx.restore();
  };
})();
