/* Illustrated characters with a tiny skeleton rig: legs, arms, torso and head
   are separate parts animated from a pose. drawHuman for people,
   drawZombie for the (slightly ridiculous) undead colleagues. */
(function () {
  const TLC = window.TLC;
  const C = TLC.C, A = TLC.Art;
  const sin = Math.sin, cos = Math.cos;

  const THIGH = 8.2, SHIN = 8, UPPER = 7, FORE = 6.6, HIP_Y = -15.5, TORSO = 12.5;

  const rot = (x, y, a) => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)];

  function leg(g, hip, l, pants, shoes, outline) {
    const k = [hip[0] + sin(l.a) * THIGH, hip[1] + cos(l.a) * THIGH];
    const fa = l.a - l.bend;
    const f = [k[0] + sin(fa) * SHIN, k[1] + cos(fa) * SHIN];
    A.limb(g, [hip, k, f], 4.4, pants, outline);
    // shoe
    g.save(); g.translate(f[0], f[1]); g.rotate(-fa * 0.35);
    A.box(g, -2.2, -1.6, 6.2, 3.2, 1.5, shoes, outline, 0.8);
    g.restore();
    return f;
  }

  function arm(g, sh, a, sleeve, skin, outline, item) {
    const e = [sh[0] + sin(a.a) * UPPER, sh[1] + cos(a.a) * UPPER];
    const fa = a.a + a.bend;
    const h = [e[0] + sin(fa) * FORE, e[1] + cos(fa) * FORE];
    A.limb(g, [sh, e], 3.6, sleeve, outline);
    A.limb(g, [e, h], 3.1, skin, outline);
    if (item === 'phone') { A.box(g, h[0] - 1.4, h[1] - 3.6, 2.8, 5, 0.6, '#222', outline, 0.6); g.fillStyle = '#7fe7ff'; g.fillRect(h[0] - 0.9, h[1] - 3.1, 1.8, 3.4); }
    A.circle(g, h[0], h[1], 1.7, skin, outline, 0.8);
    return h;
  }

  function hair(g, style, color, outline, zombie) {
    g.fillStyle = color; g.strokeStyle = outline; g.lineWidth = 0.8;
    g.beginPath();
    switch (style) {
      case 'bald':
        if (zombie) { g.moveTo(-3, -6); g.lineTo(-1, -7.5); g.lineTo(0.5, -6.2); }
        break;
      case 'long':
        g.moveTo(-6.8, 4); g.quadraticCurveTo(-8, -6, -1, -7.2); g.quadraticCurveTo(6.5, -7.5, 6.6, -2);
        g.quadraticCurveTo(2, -4.5, -2.5, -3); g.lineTo(-3.5, 5); g.closePath();
        break;
      case 'bun':
        g.arc(-4.5, -6.5, 3, 0, Math.PI * 2);
        g.moveTo(-6.6, 0); g.quadraticCurveTo(-7, -7.5, 0, -7.2); g.quadraticCurveTo(6.5, -7, 6.6, -2); g.quadraticCurveTo(1, -5, -4, -2); g.closePath();
        break;
      case 'curly':
        for (let i = 0; i < 7; i++) { const a = Math.PI + i * 0.5; g.moveTo(cos(a) * 5.4 + 2.6, sin(a) * 5.4); g.arc(cos(a) * 5.4, sin(a) * 5.4, 2.6, 0, Math.PI * 2); }
        break;
      case 'spiky':
        g.moveTo(-6.4, -0.5); g.lineTo(-7, -5); g.lineTo(-4.6, -5.2); g.lineTo(-4.8, -8.4); g.lineTo(-1.8, -6.8);
        g.lineTo(-0.6, -9.4); g.lineTo(1.6, -6.9); g.lineTo(4.2, -8.6); g.lineTo(4.4, -5.6); g.lineTo(6.9, -5.4);
        g.lineTo(6.2, -2.4); g.quadraticCurveTo(1, -4.8, -4, -2.6); g.closePath();
        break;
      default: // short
        g.moveTo(-6.4, -0.5); g.quadraticCurveTo(-7, -7.6, 0, -7.4); g.quadraticCurveTo(6.6, -7.4, 6.6, -2.6);
        g.quadraticCurveTo(1, -5.2, -4.2, -2.6); g.closePath();
    }
    if (style !== 'bald' || zombie) { g.fill(); g.stroke(); }
  }

  function face(g, mood, zombie, t) {
    const eyeL = [0.6, -0.8], eyeR = [3.9, -0.8];
    g.lineCap = 'round';
    if (zombie) {
      // mismatched glowing eyes, open jaw
      A.circle(g, eyeL[0], eyeL[1], 1.9, '#f4f7d0', C.line, 0.6);
      A.circle(g, eyeR[0] + 0.2, eyeR[1] + 0.4, 1.3, '#f4f7d0', C.line, 0.6);
      A.circle(g, eyeL[0] + 0.5, eyeL[1] + 0.3, 0.8, '#1d2410');
      A.circle(g, eyeR[0] + 0.5, eyeR[1] + 0.6, 0.55, '#1d2410');
      const open = 1.6 + Math.abs(sin(t * 3)) * 1.2;
      A.box(g, 0.6, 2.6, 4.2, open, 0.8, '#3a1414', C.line, 0.6);
      g.fillStyle = '#f5f5f2'; g.fillRect(1.3, 2.7, 0.9, 0.8); g.fillRect(3.2, 2.7, 0.9, 0.8);
      return;
    }
    if (mood === 'dead') {
      g.strokeStyle = C.line; g.lineWidth = 0.8;
      [eyeL, eyeR].forEach(([x, y]) => { g.beginPath(); g.moveTo(x - 1, y - 1); g.lineTo(x + 1, y + 1); g.moveTo(x + 1, y - 1); g.lineTo(x - 1, y + 1); g.stroke(); });
      A.ellipse(g, 2.6, 3.4, 1.4, 1, '#3a1414');
      return;
    }
    if (mood === 'happy') {
      g.strokeStyle = C.line; g.lineWidth = 0.8;
      [eyeL, eyeR].forEach(([x, y]) => { g.beginPath(); g.arc(x, y + 0.6, 1.1, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); });
      g.beginPath(); g.arc(2.4, 2, 2.2, 0.15 * Math.PI, 0.85 * Math.PI); g.fillStyle = '#5a1d1d'; g.fill(); g.stroke();
      return;
    }
    if (mood === 'panic') {
      A.circle(g, eyeL[0], eyeL[1], 1.8, '#fff', C.line, 0.6);
      A.circle(g, eyeR[0], eyeR[1], 1.8, '#fff', C.line, 0.6);
      A.circle(g, eyeL[0] + 0.4, eyeL[1], 0.6, C.line);
      A.circle(g, eyeR[0] + 0.4, eyeR[1], 0.6, C.line);
      A.ellipse(g, 2.6, 3.4, 1.3, 1.6, '#5a1d1d');
      g.strokeStyle = C.line; g.lineWidth = 0.6; g.beginPath(); g.ellipse(2.6, 3.4, 1.3, 1.6, 0, 0, Math.PI * 2); g.stroke();
      // eyebrows up
      g.lineWidth = 0.7; g.beginPath(); g.moveTo(-0.8, -3.6); g.lineTo(1.6, -3.2); g.moveTo(3, -3.2); g.lineTo(5.3, -3.7); g.stroke();
      return;
    }
    // normal / focused / bored
    A.circle(g, eyeL[0], eyeL[1], 0.85, C.line);
    A.circle(g, eyeR[0], eyeR[1], 0.85, C.line);
    g.strokeStyle = C.line; g.lineWidth = 0.7;
    g.beginPath();
    if (mood === 'bored') { g.moveTo(1.4, 3); g.lineTo(3.8, 3); }
    else g.arc(2.6, 1.8, 1.6, 0.2 * Math.PI, 0.8 * Math.PI);
    g.stroke();
  }

  /** Shared rig. r: computed pose. o: look/colours. */
  function rig(g, x, y, o, r) {
    const outline = C.line;
    const zombie = !!o.zombie;
    const skin = o.skin, skin2 = o.skinShade || A.shade(o.skin, -0.18);
    const shirt = o.shirt, shirt2 = o.shirtShade || A.shade(o.shirt, -0.22);
    const pants = o.pants || '#2a2d36', pants2 = A.shade(pants, -0.25);
    const shoes = o.shoes || '#141414';

    g.save();
    g.translate(x, y + (r.bob || 0));
    if (o.scale) g.scale(o.scale, o.scale);
    g.scale(o.facing || 1, 1);

    const hip = [0, HIP_Y];
    const sh = rot(0, -TORSO, r.lean); sh[0] += hip[0]; sh[1] += hip[1];

    // sleeves: the jacket's colour when there is one
    const sleeve = o.jacket || shirt, sleeve2 = A.shade(sleeve, -0.22);
    // hood, behind the head
    if (o.hoodie && !zombie) { const hp = rot(0, -TORSO - 1, r.lean); A.ellipse(g, hp[0] + hip[0] - 2.4, hp[1] + hip[1] - 1.5, 4.6, 3.2, shirt2); }
    // back limbs (darker)
    arm(g, [sh[0] - 0.6, sh[1] + 1], r.arms[0], sleeve2, skin2, outline, r.items && r.items[0]);
    leg(g, [hip[0] - 0.8, hip[1]], r.legs[0], pants2, shoes, outline);

    // torso
    g.save(); g.translate(hip[0], hip[1]); g.rotate(r.lean);
    A.box(g, -5.2, -TORSO - 1.2, 10.4, TORSO + 3, 3.2, shirt, outline, 1);
    // belt
    g.fillStyle = pants; g.fillRect(-5, -0.6, 10, 2.4);
    if (zombie) {
      // torn hem + stains
      g.fillStyle = shirt2;
      g.beginPath(); g.moveTo(-5, -1); g.lineTo(-3, -3.5); g.lineTo(-1, -1); g.lineTo(1.5, -4); g.lineTo(3.4, -1); g.closePath(); g.fill();
      A.ellipse(g, 1.5, -8, 1.8, 1.2, 'rgba(110,20,20,0.55)');
      A.ellipse(g, -2.6, -4.5, 1, 0.8, 'rgba(110,20,20,0.45)');
    }
    if (o.hoodie && !zombie) {
      // kangaroo pocket and drawstrings
      A.box(g, -2.6, -5.6, 7, 3.8, 1.2, shirt2, null, 0);
      g.strokeStyle = A.shade(shirt, 0.45); g.lineWidth = 0.6; g.beginPath();
      g.moveTo(0, -TORSO); g.lineTo(-0.2, -TORSO + 4.5); g.moveTo(2.4, -TORSO); g.lineTo(2.6, -TORSO + 4.5); g.stroke();
    }
    if (o.tie) {
      g.save(); g.rotate(zombie ? 0.35 : 0);
      A.poly(g, [[1, -TORSO - 0.8], [2.6, -TORSO - 0.8], [2.4, -TORSO + 1], [3.1, -5], [1.8, -3.4], [0.7, -5], [1.3, -TORSO + 1]], o.tie, outline, 0.6);
      g.restore();
    }
    if (o.lanyard) {
      g.strokeStyle = o.lanyard; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-2.4, -TORSO - 0.8); g.lineTo(0, -6); g.lineTo(2.6, -TORSO - 0.8); g.stroke();
      A.box(g, -1.6, -6.2, 3.4, 4, 0.5, '#f5f5f2', outline, 0.5);
    }
    // collar
    if (!o.hoodie && !o.tee) { g.fillStyle = A.shade(shirt, 0.25); g.beginPath(); g.moveTo(-2.6, -TORSO - 1); g.lineTo(0.6, -TORSO + 1.6); g.lineTo(3.6, -TORSO - 1); g.closePath(); g.fill(); }
    if (o.jacket) {
      // open jacket over the shirt: back panel and front panel with a lapel
      A.poly(g, [[-5.2, -TORSO - 0.6], [-2.6, -TORSO - 0.6], [-1.8, -TORSO + 3], [-2.8, 1.6], [-5.2, 1.6]], A.shade(o.jacket, -0.12), outline, 0.6);
      A.poly(g, [[5.2, -TORSO - 0.6], [4, -TORSO - 0.6], [3, -TORSO + 3], [4, 1.6], [5.2, 1.6]], o.jacket, outline, 0.6);
    }
    if (o.chestLight && !zombie) {
      A.box(g, -2.6, -TORSO + 1.6, 6.4, 4.6, 0.8, A.shade(shirt, -0.3), outline, 0.5);
      A.circle(g, -0.8, -TORSO + 3.9, 0.9, o.chestLight);
      A.circle(g, 1.6, -TORSO + 3.9, 0.9, Math.sin((o.t || 0) * 5) > 0 ? o.chestLight : '#3a3f4b');
    }
    if (o.badge && !zombie) {
      g.strokeStyle = o.badge; g.lineWidth = 0.7; g.beginPath(); g.moveTo(-1.6, -TORSO - 0.6); g.lineTo(0.6, -5.4); g.lineTo(3, -TORSO - 0.6); g.stroke();
      A.box(g, -0.8, -5.6, 2.8, 3.4, 0.4, '#f5f5f2', outline, 0.4);
    }
    g.restore();

    // front leg
    leg(g, [hip[0] + 0.8, hip[1]], r.legs[1], pants, shoes, outline);

    // head
    const neck = rot(0, -TORSO - 2, r.lean); neck[0] += hip[0]; neck[1] += hip[1];
    g.save();
    g.translate(neck[0] + 0.4, neck[1] - 5.2);
    g.rotate(r.headTilt || 0);
    if (o.face && !zombie) {
      // photo face, cut in a circle, with a clean outline
      g.save(); g.beginPath(); g.arc(0.8, 0, 7, 0, Math.PI * 2); g.clip();
      g.drawImage(o.face, -6.2, -7, 14, 14);
      g.restore();
      A.circle(g, 0.8, 0, 7, null, outline, 1.1);
    } else if (o.robot && !zombie) {
      // retro robot head: square, dark visor with a scanning red eye, grille, antenna, ear bolts
      g.strokeStyle = outline; g.lineWidth = 0.9; g.beginPath(); g.moveTo(0.6, -7.4); g.lineTo(0.6, -10.6); g.stroke();
      A.circle(g, 0.6, -11.2, 1.5, o.robot, outline, 0.6);
      A.box(g, -6.6, -7.4, 14, 13.4, 2, skin, outline, 1);
      A.box(g, -7.8, -2, 2, 4.4, 0.6, A.shade(skin, -0.25), outline, 0.6);
      A.box(g, -5, -4.6, 11.8, 5, 1.4, '#141414', outline, 0.6);
      const sx = Math.sin((o.t || 0) * 2.4) * 2.6;
      A.box(g, -0.4 + sx, -3.2, 3.6, 2.2, 0.8, o.robot);
      A.box(g, 3.6 + sx * 0.6, -3.2, 2.4, 2.2, 0.8, A.shade(o.robot, -0.3));
      g.strokeStyle = A.shade(skin, -0.4); g.lineWidth = 0.7; g.beginPath();
      for (let k = 0; k < 4; k++) { g.moveTo(-0.6 + k * 1.7, 2); g.lineTo(-0.6 + k * 1.7, 4.4); }
      g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(-5.4, -6.6, 6, 1);
    } else {
      A.box(g, -6, -6.6, 12.4, 12.8, 5.6, skin, outline, 1);
      // ear
      A.ellipse(g, -4.2, 0.6, 1.3, 1.8, skin2);
      // cheek shade
      A.ellipse(g, 1, 4, 4.2, 1.6, 'rgba(0,0,0,0.08)');
      face(g, o.mood || r.mood || 'normal', zombie, o.t || 0);
      if (o.glasses && !zombie) {
        g.strokeStyle = outline; g.lineWidth = 0.7;
        g.beginPath(); g.arc(0.6, -0.8, 1.9, 0, Math.PI * 2); g.moveTo(5.8, -0.8); g.arc(3.9, -0.8, 1.9, 0, Math.PI * 2); g.moveTo(2.5, -0.8); g.lineTo(2, -0.8); g.stroke();
      }
      if (o.cat && !zombie) {
        // stripes, pink nose, whiskers
        g.strokeStyle = A.shade(skin, -0.3); g.lineWidth = 0.9; g.lineCap = 'round'; g.beginPath();
        g.moveTo(-2, -6.4); g.lineTo(-1.6, -4.6); g.moveTo(0.6, -6.6); g.lineTo(0.8, -4.8); g.moveTo(3.2, -6.4); g.lineTo(3, -4.8); g.stroke();
        A.poly(g, [[2, 0.6], [3.4, 0.6], [2.7, 1.5]], '#f19aa8', outline, 0.3);
        g.strokeStyle = C.line; g.lineWidth = 0.4; g.beginPath();
        g.moveTo(4, 1.6); g.lineTo(7.6, 1); g.moveTo(4, 2.3); g.lineTo(7.6, 2.6); g.moveTo(1, 1.6); g.lineTo(-1.8, 1.2); g.stroke();
      }
      if (o.beard && !zombie) {
        g.fillStyle = o.beard; g.beginPath();
        g.moveTo(-4.6, 0.6); g.quadraticCurveTo(-4, 6.8, 1.6, 6.6); g.quadraticCurveTo(6.4, 6.4, 6.3, 1.4);
        g.quadraticCurveTo(5.4, 3.2, 4.4, 3); g.quadraticCurveTo(2.6, 1.4, 0.8, 3); g.quadraticCurveTo(-1.6, 3, -2.6, 0.6); g.closePath(); g.fill();
        // keep the smile readable
        g.strokeStyle = A.shade(skin, -0.45); g.lineWidth = 0.6; g.beginPath(); g.moveTo(1.4, 4.4); g.lineTo(3.6, 4.4); g.stroke();
      }
      if (!o.beanie || zombie) hair(g, o.hairStyle || 'short', o.hair || '#3b2a20', outline, zombie);
      else {
        // hair peeking out, then the beanie with a folded band and a pom-pom
        hair(g, 'short', o.hair || '#3b2a20', outline, zombie);
        A.box(g, -6.6, -9.6, 13.6, 7.4, 4.5, o.beanie, outline, 0.8);
        A.box(g, -7, -4.2, 14.4, 2.6, 0.8, A.shade(o.beanie, -0.18), outline, 0.8);
        A.circle(g, 0.2, -10, 1.6, A.shade(o.beanie, 0.3), outline, 0.6);
      }
      if (o.headphones && !zombie) {
        g.strokeStyle = outline; g.lineWidth = 1.6; g.beginPath(); g.arc(-0.8, -0.6, 7.4, Math.PI * 1.05, Math.PI * 1.75); g.stroke();
        g.strokeStyle = o.headphones; g.lineWidth = 0.9; g.beginPath(); g.arc(-0.8, -0.6, 7.4, Math.PI * 1.05, Math.PI * 1.75); g.stroke();
        A.box(g, -6.4, -1.6, 3.6, 5, 1.2, o.headphones, outline, 0.6);
      }
      if (o.cat && !zombie) {
        // ears, drawn last so they sit on top of the head
        A.poly(g, [[-5.6, -4.6], [-4.4, -10.4], [-1.2, -6.6]], skin, outline, 0.8);
        A.poly(g, [[1.6, -6.8], [5.2, -10.6], [6.2, -4.4]], skin, outline, 0.8);
        A.poly(g, [[-4.6, -6], [-4.2, -9], [-2.4, -6.8]], '#f19aa8');
        A.poly(g, [[2.8, -7], [4.9, -9.2], [5.4, -5.8]], '#f19aa8');
      }
      if (o.earring && !zombie) A.circle(g, -4.2, 3, 0.8, o.earring, outline, 0.3);
      if (zombie) { A.ellipse(g, -2.5, -3.6, 1.2, 0.9, skin2); }
    }
    if (r.sweat) {
      const s = (o.t || 0) * 3 % 1;
      g.globalAlpha = 1 - s;
      A.poly(g, [[-6, -4 + s * 4], [-7, -1.6 + s * 4], [-5, -1.6 + s * 4]], '#bfe9ff', outline, 0.5);
      g.globalAlpha = 1;
    }
    g.restore();

    // front arm (on top)
    arm(g, [sh[0] + 0.6, sh[1] + 1], r.arms[1], sleeve, skin, outline, r.items && r.items[1]);
    g.restore();
  }

  /* ---------------- poses ---------------- */
  function humanPose(o) {
    const t = o.t || 0;
    const pose = o.pose || 'idle';
    const r = { lean: 0, bob: 0, headTilt: 0, legs: [{ a: -0.08, bend: 0.06 }, { a: 0.08, bend: 0.06 }], arms: [{ a: -0.15, bend: 0.3 }, { a: 0.18, bend: 0.4 }] };
    if (pose === 'idle') {
      r.bob = sin(t * 2.5) * 0.3;
      r.arms = [{ a: -0.12 + sin(t * 2.5) * 0.04, bend: 0.25 }, { a: 0.12, bend: 0.35 }];
    } else if (pose === 'run' || pose === 'panicrun') {
      const p = t * (o.cycle || 11);
      r.lean = 0.16;
      r.bob = -Math.abs(sin(p)) * 1.6 + 0.5;
      r.legs = [{ a: sin(p) * 0.85, bend: 0.25 + Math.max(0, -cos(p)) * 1.2 }, { a: -sin(p) * 0.85, bend: 0.25 + Math.max(0, cos(p)) * 1.2 }];
      if (pose === 'panicrun') r.arms = [{ a: 2.6 + sin(p * 1.3) * 0.5, bend: 0.6 }, { a: 2.4 + cos(p * 1.3) * 0.5, bend: 0.5 }];
      else r.arms = [{ a: -sin(p) * 1, bend: 1.2 }, { a: sin(p) * 1, bend: 1.2 }];
      r.headTilt = 0.05;
    } else if (pose === 'jump') {
      r.lean = 0.08;
      r.legs = [{ a: 0.5, bend: 1.4 }, { a: 1, bend: 1.7 }];
      r.arms = [{ a: 2.3, bend: 0.5 }, { a: 2.7, bend: 0.3 }];
    } else if (pose === 'fall') {
      r.legs = [{ a: 0.3, bend: 0.5 }, { a: -0.2, bend: 0.3 }];
      r.arms = [{ a: 1.9, bend: 0.4 }, { a: 2.2, bend: 0.2 }];
    } else if (pose === 'hurt') {
      r.lean = -0.35;
      r.headTilt = -0.25;
      r.legs = [{ a: -0.3, bend: 0.4 }, { a: 0.4, bend: 0.6 }];
      r.arms = [{ a: 2.5 + sin(t * 30) * 0.3, bend: 0.4 }, { a: 2.1 + cos(t * 30) * 0.3, bend: 0.4 }];
    } else if (pose === 'phone') {
      r.bob = sin(t * 2) * 0.2;
      r.headTilt = 0.15;
      r.arms = [{ a: -0.2, bend: 0.3 }, { a: 2.5, bend: 2.35 }];
      r.items = [null, 'phone'];
    } else if (pose === 'celebrate') {
      r.bob = -Math.abs(sin(t * 7)) * 4;
      r.arms = [{ a: 2.8 + sin(t * 14) * 0.2, bend: 0.3 }, { a: 2.9 - sin(t * 14) * 0.2, bend: 0.3 }];
      r.legs = [{ a: -0.15, bend: 0.2 }, { a: 0.15, bend: 0.2 }];
    } else if (pose === 'carry') {
      const p = t * 10;
      r.lean = 0.08;
      r.bob = -Math.abs(sin(p)) * 1.2;
      r.legs = [{ a: sin(p) * 0.6, bend: 0.3 + Math.max(0, -cos(p)) * 0.9 }, { a: -sin(p) * 0.6, bend: 0.3 + Math.max(0, cos(p)) * 0.9 }];
      r.arms = [{ a: 1.35, bend: 0.4 }, { a: 1.45, bend: 0.35 }];
    } else if (pose === 'push') {
      r.lean = 0.25;
      r.arms = [{ a: 1.5, bend: 0.1 }, { a: 1.6, bend: 0 }];
      r.legs = [{ a: -0.4, bend: 0.1 }, { a: 0.35, bend: 0.5 }];
    } else if (pose === 'sit') {
      // relaxed on the yellow sofa (draw with the hip on the seat: y = seat + 15.5)
      r.lean = -0.14; r.bob = sin(t * 1.5) * 0.25; r.headTilt = -0.08;
      r.legs = [{ a: 1.45, bend: 1.4 }, { a: 1.6, bend: 1.5 }];
      r.arms = [{ a: 0.7, bend: 1.0 }, { a: 1.0, bend: 0.7 }];
    } else if (pose === 'bang') {
      const k = sin(t * 18);
      r.lean = 0.1;
      r.arms = [{ a: -0.2, bend: 0.3 }, { a: 1.6 + k * 0.9, bend: 0.4 + k * 0.3 }];
    }
    if (o.mood === 'panic' && pose !== 'jump') r.sweat = true;
    return r;
  }

  function zombiePose(o) {
    const t = (o.t || 0) + (o.seed || 0) * 1.7;
    const pose = o.pose || 'walk';
    const r = { lean: 0.28, bob: 0, headTilt: 0.35 + sin(t * 2.3) * 0.25 };
    if (pose === 'walk' || pose === 'chase') {
      const fast = pose === 'chase' ? 1.7 : 1;
      const p = t * 5.5 * fast;
      // limp: the back leg drags
      r.bob = Math.abs(sin(p)) * -1.4 + 0.6;
      r.legs = [{ a: sin(p) * 0.35 - 0.1, bend: 0.15 }, { a: -sin(p) * 0.7, bend: 0.2 + Math.max(0, cos(p)) * 0.9 }];
      r.arms = [{ a: 1.55 + sin(p + 1) * 0.15, bend: -0.1 + sin(p * 0.5) * 0.15 }, { a: 1.65 + sin(p) * 0.18, bend: 0.05 }];
      r.lean = 0.3 + sin(p) * 0.06;
    } else if (pose === 'idle') {
      r.bob = sin(t * 1.6) * 0.6;
      r.legs = [{ a: -0.1, bend: 0.1 }, { a: 0.12, bend: 0.2 }];
      r.arms = [{ a: 0.6 + sin(t * 1.6) * 0.3, bend: 0.2 }, { a: 1.1 + sin(t * 1.3) * 0.3, bend: 0.1 }];
    } else if (pose === 'stun') {
      r.lean = -0.1;
      r.headTilt = sin(t * 9) * 0.6;
      r.legs = [{ a: -0.3, bend: 0.4 }, { a: 0.3, bend: 0.6 }];
      r.arms = [{ a: 0.3, bend: 0.1 }, { a: -0.2, bend: 0.1 }];
    } else if (pose === 'sit') {
      // slumped on an office chair
      r.lean = 0.45; r.bob = -1; r.headTilt = 0.7 + sin(t * 1.2) * 0.1;
      r.legs = [{ a: 1.45, bend: 1.5 }, { a: 1.55, bend: 1.5 }];
      r.arms = [{ a: 0.4, bend: 0.2 }, { a: 0.6, bend: 0.4 }];
    } else if (pose === 'flee') {
      const p = t * 14;
      r.lean = 0.35; r.headTilt = -0.2;
      r.bob = -Math.abs(sin(p)) * 2;
      r.legs = [{ a: sin(p) * 0.9, bend: 0.3 + Math.max(0, -cos(p)) * 1.2 }, { a: -sin(p) * 0.9, bend: 0.3 + Math.max(0, cos(p)) * 1.2 }];
      r.arms = [{ a: 2.7 + sin(p) * 0.4, bend: 0.4 }, { a: 2.9 + cos(p) * 0.4, bend: 0.3 }];
    } else if (pose === 'talk') {
      // the "do you have 5 minutes?" colleague: one hand raised
      r.lean = 0.12; r.headTilt = 0.2 + sin(t * 4) * 0.08;
      r.legs = [{ a: -0.1, bend: 0.1 }, { a: 0.1, bend: 0.1 }];
      r.arms = [{ a: 0.2, bend: 0.2 }, { a: 2.4 + sin(t * 6) * 0.15, bend: 0.6 }];
    }
    return r;
  }

  const ZOMBIE_LOOKS = [
    { shirt: '#8c97a8', tie: '#4a2a2a', pants: '#2d313b', hair: '#3b2f28', hairStyle: 'short' },
    { shirt: '#b9a98e', tie: null, pants: '#3a3326', hair: '#6b5a3a', hairStyle: 'long', lanyard: '#c63a2a' },
    { shirt: '#6f7f6a', tie: '#2a2a2a', pants: '#222730', hair: '#1f1f1f', hairStyle: 'bald' },
    { shirt: '#a3746a', tie: null, pants: '#2b2b33', hair: '#2a1f1a', hairStyle: 'curly', lanyard: '#3a6bc6' },
    { shirt: '#d2d0c8', tie: '#7d1a1a', pants: '#1f2229', hair: '#8a7a6a', hairStyle: 'spiky' }
  ];

  TLC.drawHuman = function (g, x, y, o) {
    rig(g, x, y, o, humanPose(o));
  };

  TLC.drawZombie = function (g, x, y, o = {}) {
    const look = ZOMBIE_LOOKS[(o.variant || 0) % ZOMBIE_LOOKS.length];
    const r = zombiePose(o);
    rig(g, x, y, Object.assign({ zombie: true, skin: C.zSkin, skinShade: C.zSkin2 }, look, o), r);
  };

  /** Ground shadow under a character. */
  TLC.drawShadow = function (g, x, floorY, height = 0) {
    const k = Math.max(0.3, 1 - height / 60);
    A.ellipse(g, x, floorY + 0.5, 7 * k, 1.6 * k, `rgba(0,0,0,${0.35 * k})`);
  };
})();
