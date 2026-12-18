/* Illustrated environments with parallax layers and atmospheric lighting.
   Each room has: far layer (0.25x), mid layer (0.6x), floor, and lights.
   Layers are painted once into offscreen canvases (RES px per unit) and reused. */
(function () {
  const TLC = window.TLC;
  const C = TLC.C, A = TLC.Art;
  const RES = 3, H = 180, FLOOR = 150;
  let VW = 320;
  const cache = {};
  const rnd = s => { const x = Math.sin(s * 127.1) * 43758.5453; return x - Math.floor(x); };

  function layer(w, paint) {
    const [c, g] = TLC.makeCanvas(w * RES, H * RES);
    g.scale(RES, RES);
    paint(g, w);
    return { c, w };
  }

  /* ---------- shared painters ---------- */
  function skyline(g, w, top, seed, burning) {
    const sky = g.createLinearGradient(0, top, 0, FLOOR);
    sky.addColorStop(0, '#111a30');
    sky.addColorStop(0.55, '#2a3458');
    sky.addColorStop(1, burning ? '#7a3a2a' : '#2d3654');
    g.fillStyle = sky; g.fillRect(0, top, w, FLOOR - top);
    // moon
    A.circle(g, w * 0.7, top + 18, 7, 'rgba(240,230,200,0.85)');
    // far towers
    for (let i = 0; i < w / 14; i++) {
      const bx = i * 14 + rnd(seed + i) * 6, bw = 10 + rnd(seed + i * 3) * 14, bh = 30 + rnd(seed + i * 7) * 70;
      g.fillStyle = '#121a2c'; g.fillRect(bx, FLOOR - bh, bw, bh);
      g.fillStyle = 'rgba(255,207,122,0.55)';
      for (let wy = FLOOR - bh + 4; wy < FLOOR - 4; wy += 5) for (let wx = bx + 2; wx < bx + bw - 2; wx += 4) if (rnd(wx * 3.1 + wy) > 0.78) g.fillRect(wx, wy, 1.6, 2);
    }
    if (burning) {
      // smoke columns and fire glow on the horizon
      for (let i = 0; i < 3; i++) {
        const sx = w * (0.15 + i * 0.33) + rnd(seed + i) * 30;
        const gr = g.createRadialGradient(sx, FLOOR - 10, 0, sx, FLOOR - 10, 40);
        gr.addColorStop(0, 'rgba(255,120,60,0.45)'); gr.addColorStop(1, 'rgba(255,120,60,0)');
        g.fillStyle = gr; g.fillRect(sx - 40, FLOOR - 50, 80, 50);
        g.fillStyle = 'rgba(30,30,40,0.55)';
        for (let k = 0; k < 7; k++) A.circle(g, sx + k * 3 + Math.sin(k) * 4, FLOOR - 30 - k * 12, 6 + k * 2, 'rgba(25,25,35,0.4)');
      }
    }
  }

  function windows(g, w, top, bottom, every, seed, burning) {
    skyline(g, w, top, seed, burning);
    // wall around windows
    g.fillStyle = C.wall2; g.fillRect(0, 0, w, top); g.fillRect(0, bottom, w, FLOOR - bottom);
    for (let x = 0; x < w; x += every) {
      g.fillStyle = C.wall2; g.fillRect(x, top, 6, bottom - top);
      g.fillStyle = '#3b4456'; g.fillRect(x + 6, top, 1.5, bottom - top);
    }
    g.fillStyle = '#3b4456'; g.fillRect(0, top - 2, w, 2); g.fillRect(0, bottom, w, 2);
    // glass reflections
    g.fillStyle = 'rgba(191,233,255,0.06)';
    for (let x = 0; x < w; x += every) { g.beginPath(); g.moveTo(x + 14, top); g.lineTo(x + 24, top); g.lineTo(x + 8, bottom); g.lineTo(x - 2, bottom); g.fill(); }
  }

  function poster(g, x, y, w, h, bg, lines, rot = 0, fg = C.ink) {
    g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(rot);
    A.box(g, -w / 2, -h / 2, w, h, 0.5, bg, 'rgba(0,0,0,0.5)', 0.6);
    lines.forEach(([txt, size, font, color], i) => {
      const ly = -h / 2 + 3 + lines.slice(0, i).reduce((s, l) => s + l[1] * 1.05, 0);
      TLC.ctext(g, txt, 0, ly, { font: font || 'head', size, color: color || fg, align: 'center' });
    });
    // tape
    g.fillStyle = 'rgba(241,237,228,0.5)'; g.fillRect(-3, -h / 2 - 1.5, 6, 3);
    g.restore();
  }

  function deskSilhouettes(g, w, y, seed, tone = 'rgba(15,18,26,0.7)') {
    for (let x = 4; x < w; x += 46) {
      g.fillStyle = tone;
      g.fillRect(x, y - 13, 38, 2.5); g.fillRect(x + 2, y - 11, 2, 11); g.fillRect(x + 34, y - 11, 2, 11);
      g.fillRect(x + 8, y - 24, 12, 9); g.fillRect(x + 13, y - 15, 2, 2);
      if (rnd(seed + x) > 0.5) { g.fillStyle = 'rgba(80,160,180,0.35)'; g.fillRect(x + 9, y - 23, 10, 7); }
      if (rnd(seed + x * 2) > 0.4) { g.fillStyle = tone; g.fillRect(x + 24, y - 20, 4, 10); g.fillRect(x + 22, y - 11, 8, 2); }
    }
  }

  function column(g, x, w) {
    const gr = g.createLinearGradient(x, 0, x + w, 0);
    gr.addColorStop(0, '#2a303c'); gr.addColorStop(0.5, '#3a4252'); gr.addColorStop(1, '#232834');
    g.fillStyle = gr; g.fillRect(x, 14, w, FLOOR - 14);
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x, FLOOR - 8, w, 8);
  }

  /* ---------- rooms ---------- */
  const ROOMS = {
    openspace: {
      far: () => layer(320, (g, w) => windows(g, w, 22, 112, 40, 3, true)),
      mid: () => layer(400, (g, w) => {
        deskSilhouettes(g, w, FLOOR - 2, 11);
        column(g, 60, 16); column(g, 260, 16);
        poster(g, 82, 52, 34, 28, C.paper, [['TEAMWORK', 6.5], ['MAKES THE', 4], ['DREAM WORK', 5.5]], -0.05);
        // graffiti over the poster
        g.strokeStyle = C.red; g.lineWidth = 1.6; g.lineCap = 'round';
        g.beginPath(); g.moveTo(84, 78); g.lineTo(112, 56); g.stroke();
        TLC.ctext(g, 'RUN', 128, 64, { font: 'head', size: 12, color: C.red });
        poster(g, 196, 40, 40, 30, '#e9e4d8', [['Q4 OKRs', 6], ['1. SURVIVE', 4, 'mono'], ['2. SYNERGY', 4, 'mono'], ['3. ???', 4, 'mono']], 0.04);
        poster(g, 300, 58, 30, 22, C.lime, [['INBOX', 5], ['ZERO', 7], ['(lol)', 3.6, 'mono']], 0.08);
        // wall clock
        A.circle(g, 170, 34, 7, C.paper, C.line, 1);
        g.strokeStyle = C.line; g.lineWidth = 0.8; g.beginPath(); g.moveTo(170, 34); g.lineTo(170, 29); g.moveTo(170, 34); g.lineTo(174, 35); g.stroke();
        // hanging cables / broken ceiling tile
        g.strokeStyle = '#11141a'; g.lineWidth = 0.9;
        g.beginPath(); g.moveTo(150, 14); g.quadraticCurveTo(156, 36, 162, 22); g.moveTo(340, 14); g.quadraticCurveTo(346, 30, 352, 18); g.stroke();
      })
    },
    meeting: {
      far: () => layer(320, (g, w) => {
        g.fillStyle = '#20252f'; g.fillRect(0, 0, w, FLOOR);
        // projector screen
        A.box(g, 40, 26, 110, 64, 1, '#e8e6df', C.line, 1);
        TLC.ctext(g, 'Q4 SYNERGY', 95, 30, { font: 'head', size: 8, color: C.ink, align: 'center' });
        g.strokeStyle = C.red; g.lineWidth = 2; g.lineJoin = 'round';
        g.beginPath(); g.moveTo(52, 50); g.lineTo(76, 56); g.lineTo(96, 52); g.lineTo(116, 70); g.lineTo(140, 84); g.stroke();
        TLC.ctext(g, 'morale', 132, 76, { font: 'mono', size: 3.6, color: C.red });
        // big window into the dark city
        g.save(); g.beginPath(); g.rect(190, 24, 110, 80); g.clip(); skyline(g, 320, 24, 9, true); g.restore();
        g.fillStyle = '#2c3240'; g.fillRect(242, 24, 4, 80);
        g.strokeStyle = '#3b4456'; g.lineWidth = 2; g.strokeRect(190, 24, 110, 80);
      }),
      mid: () => layer(400, (g, w) => {
        // glass wall with frosted band
        for (let x = 0; x < w; x += 100) {
          g.fillStyle = 'rgba(170,210,230,0.08)'; g.fillRect(x + 4, 14, 92, FLOOR - 14);
          g.fillStyle = 'rgba(241,237,228,0.12)'; g.fillRect(x + 4, 70, 92, 10);
          g.fillStyle = '#3b4456'; g.fillRect(x, 14, 4, FLOOR - 14);
        }
        TLC.ctext(g, 'MEETING ROOM 3 · "BRAINSTORM"', 52, 72, { font: 'mono', size: 4, color: 'rgba(241,237,228,0.55)', align: 'center' });
        // whiteboard
        A.box(g, 250, 36, 64, 40, 1, '#f4f3ee', C.line, 1);
        TLC.ctext(g, 'AGENDA', 282, 39, { font: 'head', size: 7, color: '#2b5fb0', align: 'center' });
        TLC.ctext(g, '1. Don\u2019t die', 256, 50, { font: 'body', size: 4.6, color: '#2b5fb0' });
        TLC.ctext(g, '2. Action items', 256, 57, { font: 'body', size: 4.6, color: '#2b5fb0' });
        TLC.ctext(g, '3. AOB (brains?)', 256, 64, { font: 'body', size: 4.6, color: C.red2 });
        // conference phone on the wall
        A.box(g, 180, 50, 20, 14, 2, '#2a2e38', C.line, 1);
        TLC.ctext(g, 'CALL ENDED', 190, 54, { font: 'mono', size: 2.4, color: C.lime, align: 'center' });
      })
    },
    kitchen: {
      far: () => layer(320, (g, w) => {
        g.fillStyle = '#d9d6cc'; g.fillRect(0, 14, w, FLOOR - 14);
        g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 0.5;
        for (let y = 14; y < FLOOR; y += 8) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
        for (let x = 0; x < w; x += 8) { g.beginPath(); g.moveTo(x, 14); g.lineTo(x, FLOOR); g.stroke(); }
        g.save(); g.beginPath(); g.rect(110, 30, 90, 56); g.clip(); skyline(g, 320, 30, 5, true); g.restore();
        g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.strokeRect(110, 30, 90, 56);
        g.fillStyle = '#ffffff'; g.fillRect(154, 30, 2, 56);
        // grimy darkening
        const gr = g.createLinearGradient(0, 14, 0, FLOOR);
        gr.addColorStop(0, 'rgba(20,24,34,0.55)'); gr.addColorStop(1, 'rgba(20,24,34,0.2)');
        g.fillStyle = gr; g.fillRect(0, 14, w, FLOOR - 14);
      }),
      mid: () => layer(400, (g, w) => {
        // upper cabinets
        for (let x = 0; x < w; x += 130) {
          for (let i = 0; i < 3; i++) A.box(g, x + 8 + i * 20, 20, 19, 26, 1, '#8a6a4d', C.line, 0.8);
        }
        poster(g, 260, 54, 44, 22, C.paper, [['PLEASE CLEAN UP', 4.4, 'body'], ['AFTER YOURSELF', 4.4, 'body'], ['— management', 3.2, 'mono']], -0.04);
        poster(g, 92, 60, 30, 20, '#ffe066', [['WHO STOLE', 4], ['MY YOGURT?', 4]], 0.1, C.red2);
        // microwave on a shelf
        A.box(g, 200, 52, 34, 3, 0.5, '#6b4430', C.line, 0.6);
        A.box(g, 204, 36, 26, 16, 1.5, '#c9ccd1', C.line, 0.8);
        g.fillStyle = '#20242c'; g.fillRect(207, 39, 16, 10);
        TLC.ctext(g, '0:00', 226, 40, { font: 'mono', size: 2.4, color: C.lime, align: 'center' });
      })
    },
    escape: {
      far: () => layer(320, (g, w) => {
        g.fillStyle = '#1e2129'; g.fillRect(0, 0, w, FLOOR);
        g.fillStyle = '#262a33';
        for (let y = 20; y < FLOOR; y += 10) for (let x = (y / 10) % 2 ? 0 : 10; x < w; x += 20) g.fillRect(x + 0.5, y + 0.5, 19, 9);
        // red stripe
        g.fillStyle = 'rgba(255,42,31,0.35)'; g.fillRect(0, 96, w, 5);
      }),
      mid: () => layer(400, (g, w) => {
        // arrows to the exit painted on the wall
        for (let x = 30; x < w; x += 130) {
          g.fillStyle = '#1fa85b';
          A.poly(g, [[x, 60], [x + 22, 60], [x + 22, 54], [x + 34, 64], [x + 22, 74], [x + 22, 68], [x, 68]], '#1fa85b', null);
          TLC.ctext(g, 'EXIT', x + 12, 76, { font: 'head', size: 7, color: '#1fa85b', align: 'center' });
        }
        poster(g, 250, 30, 46, 24, '#f1ede4', [['FIRE DRILL', 6], ['TODAY 10:00', 4.4, 'mono'], ['(not a drill)', 4, 'body', C.red2]], -0.05);
        // pipes
        g.fillStyle = '#3a404d'; g.fillRect(0, 18, w, 4); g.fillRect(0, 24, w, 2);
        for (let x = 20; x < w; x += 60) { g.fillStyle = '#4a5060'; g.fillRect(x, 16, 4, 12); }
      })
    },
    street: {
      far: () => layer(320, (g, w) => {
        const sky = g.createLinearGradient(0, 0, 0, FLOOR);
        sky.addColorStop(0, '#2a1d40'); sky.addColorStop(0.5, '#8a3a4a'); sky.addColorStop(1, '#ffb066');
        g.fillStyle = sky; g.fillRect(0, 0, w, FLOOR);
        A.circle(g, 220, 104, 20, 'rgba(255,214,140,0.9)');
        for (let i = 0; i < w / 18; i++) {
          const bx = i * 18 + rnd(i) * 6, bw = 14 + rnd(i * 3) * 12, bh = 30 + rnd(i * 7) * 60;
          g.fillStyle = '#3a2440'; g.fillRect(bx, FLOOR - bh, bw, bh);
        }
      }),
      mid: () => layer(400, (g, w) => {
        g.fillStyle = 'rgba(30,20,35,0.85)';
        for (let x = 0; x < w; x += 80) { g.fillRect(x + 10, FLOOR - 40, 3, 40); A.circle(g, x + 11.5, FLOOR - 41, 3, 'rgba(255,214,140,0.8)'); }
        // hedge
        for (let x = 0; x < w; x += 9) A.circle(g, x, FLOOR - 4, 6, '#2a2a30');
      })
    }
  };

  const FLOORS = {
    openspace(g, cam, t) {
      g.fillStyle = '#323847'; g.fillRect(0, FLOOR, VW, 30);
      g.fillStyle = 'rgba(255,255,255,0.03)';
      for (let x = -((cam) % 24); x < VW; x += 24) g.fillRect(x, FLOOR, 12, 30);
      g.fillStyle = '#3a4252'; g.fillRect(0, FLOOR, VW, 1.2);
    },
    meeting(g, cam) {
      g.fillStyle = '#4b3527'; g.fillRect(0, FLOOR, VW, 30);
      g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 0.6;
      for (let y = FLOOR + 5; y < 180; y += 5) { g.beginPath(); g.moveTo(0, y); g.lineTo(VW, y); g.stroke(); }
      for (let x = -((cam) % 30); x < VW; x += 30) { g.beginPath(); g.moveTo(x, FLOOR); g.lineTo(x, 180); g.stroke(); }
      g.fillStyle = '#6b4a36'; g.fillRect(0, FLOOR, VW, 1.2);
    },
    kitchen(g, cam) {
      for (let y = FLOOR; y < 180; y += 6) for (let x = -((cam) % 12); x < VW; x += 6) {
        g.fillStyle = ((Math.floor((x + cam) / 6) + Math.floor(y / 6)) % 2) ? '#2f3440' : '#c9c4b8';
        g.fillRect(x, y, 6, 6);
      }
      g.fillStyle = 'rgba(10,12,18,0.45)'; g.fillRect(0, FLOOR, VW, 30);
      g.fillStyle = '#4a5060'; g.fillRect(0, FLOOR, VW, 1.2);
    },
    escape(g, cam) {
      g.fillStyle = '#2a2d34'; g.fillRect(0, FLOOR, VW, 30);
      for (let x = -((cam) % 16); x < VW; x += 16) { g.fillStyle = '#e0b22a'; A.poly(g, [[x, FLOOR + 1], [x + 6, FLOOR + 1], [x + 3, FLOOR + 5], [x - 3, FLOOR + 5]], '#e0b22a'); }
      g.fillStyle = '#16181d'; g.fillRect(0, FLOOR + 5, VW, 1);
    },
    street(g, cam) {
      g.fillStyle = '#2a2830'; g.fillRect(0, FLOOR, VW, 30);
      g.fillStyle = '#8a8590'; g.fillRect(0, FLOOR, VW, 3);
      for (let x = -((cam) % 40); x < VW; x += 40) { g.fillStyle = '#e8e2d0'; g.fillRect(x, FLOOR + 16, 20, 2); }
    }
  };

  const MOOD = {
    openspace: { tint: 'rgba(8,12,26,0.08)', lamp: [255, 220, 170], every: 90, flicker: 0.25 },
    meeting: { tint: 'rgba(10,14,28,0.14)', lamp: [190, 230, 255], every: 100, flicker: 0.4 },
    kitchen: { tint: 'rgba(14,16,24,0.06)', lamp: [255, 236, 200], every: 80, flicker: 0.2 },
    escape: { tint: 'rgba(30,4,4,0.12)', lamp: [255, 70, 50], every: 70, flicker: 0.1, alarm: true },
    street: { tint: 'rgba(40,10,40,0.1)', lamp: null }
  };

  function get(name) {
    if (!cache[name]) { const R = ROOMS[name]; cache[name] = { far: R.far(), mid: R.mid() }; }
    return cache[name];
  }

  const vignettes = {};
  function getVignette() {
    if (!vignettes[VW]) {
      vignettes[VW] = layer(VW, g => {
        const gr = g.createRadialGradient(VW / 2, 92, VW * 0.19, VW / 2, 92, VW * 0.66);
        gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.55)');
        g.fillStyle = gr; g.fillRect(0, 0, VW, 180);
      });
    }
    return vignettes[VW].c;
  }

  function tiled(g, L, offset) {
    const w = L.w;
    let x = -(((offset % w) + w) % w);
    for (; x < VW; x += w) g.drawImage(L.c, x, 0, w, H);
  }

  TLC.Rooms = {
    FLOOR,
    /** Width of the world view in game units (320 landscape, 180 portrait). */
    setView(w) { VW = w; },
    get viewW() { return VW; },
    rebuild() { Object.keys(cache).forEach(k => delete cache[k]); },
    /** Background: far + mid layers, ceiling and floor. cam = world x of the screen's left edge. */
    drawBack(g, name, cam, t) {
      const R = get(name);
      tiled(g, R.far, cam * 0.25);
      tiled(g, R.mid, cam * 0.6);
      // ceiling with light panels
      if (name !== 'street') {
        g.fillStyle = '#14171f'; g.fillRect(0, 0, VW, 14);
        const M = MOOD[name];
        for (let wx = Math.floor(cam / M.every) * M.every; wx < cam + VW + 20; wx += M.every) {
          const sx = wx - cam + 20;
          const on = lampOn(wx, t, M.flicker);
          g.fillStyle = on ? `rgb(${M.lamp.join(',')})` : '#3a3f4b';
          A.rr(g, sx, 11, 26, 3, 1); g.fill();
        }
      }
      (FLOORS[name] || FLOORS.openspace)(g, cam, t);
    },
    /** Lighting on top of the world: lamp cones, tint, alarm, vignette, dust. */
    drawLight(g, name, cam, t, o = {}) {
      const M = MOOD[name];
      if (M.lamp) {
        g.save();
        g.globalCompositeOperation = 'lighter';
        for (let wx = Math.floor(cam / M.every) * M.every; wx < cam + VW + 20; wx += M.every) {
          if (!lampOn(wx, t, M.flicker)) continue;
          const sx = wx - cam + 33;
          const gr = g.createLinearGradient(0, 14, 0, FLOOR + 6);
          gr.addColorStop(0, `rgba(${M.lamp.join(',')},0.16)`); gr.addColorStop(1, `rgba(${M.lamp.join(',')},0)`);
          g.fillStyle = gr;
          g.beginPath(); g.moveTo(sx - 12, 14); g.lineTo(sx + 12, 14); g.lineTo(sx + 40, FLOOR + 6); g.lineTo(sx - 40, FLOOR + 6); g.closePath(); g.fill();
          A.ellipse(g, sx, FLOOR + 1, 34, 4, `rgba(${M.lamp.join(',')},0.08)`);
        }
        g.restore();
      }
      g.fillStyle = M.tint; g.fillRect(0, 0, VW, 180);
      if (M.alarm || o.alarm) {
        const a = Math.max(0, Math.sin(t * 4)) * 0.14;
        g.fillStyle = `rgba(255,30,20,${a.toFixed(3)})`; g.fillRect(0, 0, VW, 180);
      }
      // dust motes
      g.fillStyle = 'rgba(241,237,228,0.35)';
      for (let i = 0; i < 18; i++) {
        const x = ((rnd(i) * 360 + t * (4 + rnd(i + 9) * 6) - cam * 0.9) % (VW + 20) + VW + 20) % (VW + 20) - 10;
        const y = 20 + ((rnd(i + 3) * 130 + Math.sin(t + i) * 6) % 130);
        g.fillRect(x, y, 0.7, 0.7);
      }
      if (o.dark) {
        // battery at 1%: only a small circle of light around the player
        const gr = g.createRadialGradient(o.dark.x, o.dark.y, 14, o.dark.x, o.dark.y, 70);
        gr.addColorStop(0, 'rgba(3,4,8,0)'); gr.addColorStop(1, `rgba(3,4,8,${0.93 * o.dark.k})`);
        g.fillStyle = gr; g.fillRect(0, 0, VW, 180);
      }
      g.drawImage(getVignette(), 0, 0, VW, 180);
    }
  };

  function lampOn(wx, t, flicker) {
    const r = rnd(wx * 0.37 + 1);
    if (r > flicker) return true;
    if (r < flicker * 0.25) return false;   // dead lamp
    return Math.sin(t * (13 + r * 20) + wx) > -0.2 && Math.sin(t * 3.1 + wx) > -0.7;
  }
})();
