/* Art basics: palette, drawing helpers, the photo avatar and small icons.
   Everything is drawn with vector paths in game units (320x180 world view);
   main.js scales the canvas to the real screen resolution, so it stays sharp. */
(function () {
  const TLC = (window.TLC = window.TLC || {});

  const C = TLC.C = {
    // arcade UI: off-white, alert red, carbon black (lime = the 'accent' slot, now off-white)
    ink: '#111111', paper: '#f5f5f2', paper2: '#d9d9d4', lime: '#f5f5f2', red: '#e52b2b', red2: '#a81d1d',
    // world
    line: '#16161d',                 // illustration outline
    night: '#0b0d14',
    wall: '#353d4e', wall2: '#2e3546', wallLight: '#3a4354',
    floor: '#1b1f29', floor2: '#232835',
    glass: 'rgba(150,190,210,0.16)',
    warm: '#ffcf7a', cold: '#bfe9ff',
    wood: '#8a5a3c', wood2: '#6b4430',
    metal: '#7d8796', metal2: '#5b6472',
    zSkin: '#9db07a', zSkin2: '#7a8f5c', zEye: '#ff5a4a', danger: '#e52b2b',
    blood: '#7d1a1a',
    // aliases kept for the UI helpers (lime = the accent slot, now off-white)
    white: '#f5f5f2', text2: '#dcd6c8', yellow: '#ffd23f', cyan: '#7fe7ff', outline: '#111111'
  };

  TLC.makeCanvas = function (w, h, opts) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
    return [c, c.getContext('2d', opts)];
  };

  /* -------- path helpers -------- */
  const A = TLC.Art = {
    rr(g, x, y, w, h, r) {
      w = Math.max(0, w); h = Math.max(0, h);
      r = Math.max(0, Math.min(r, w / 2, h / 2));
      g.beginPath();
      g.moveTo(x + r, y);
      g.arcTo(x + w, y, x + w, y + h, r);
      g.arcTo(x + w, y + h, x, y + h, r);
      g.arcTo(x, y + h, x, y, r);
      g.arcTo(x, y, x + w, y, r);
      g.closePath();
    },
    /** Filled rounded rect with an illustration outline. */
    box(g, x, y, w, h, r, fill, stroke = C.line, lw = 1) {
      A.rr(g, x, y, w, h, r);
      g.fillStyle = fill; g.fill();
      if (stroke) { g.lineWidth = lw; g.strokeStyle = stroke; g.stroke(); }
    },
    circle(g, x, y, r, fill, stroke, lw = 1) {
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
      if (fill) { g.fillStyle = fill; g.fill(); }
      if (stroke) { g.lineWidth = lw; g.strokeStyle = stroke; g.stroke(); }
    },
    ellipse(g, x, y, rx, ry, fill, rot = 0) {
      g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
      g.fillStyle = fill; g.fill();
    },
    /** Thick limb with an outline: points [[x,y],...] */
    limb(g, pts, w, fill, stroke = C.line) {
      g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
      if (stroke) { g.lineWidth = w + 1.6; g.strokeStyle = stroke; g.stroke(); }
      g.lineWidth = w; g.strokeStyle = fill; g.stroke();
    },
    poly(g, pts, fill, stroke, lw = 1) {
      g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
      g.closePath();
      if (fill) { g.fillStyle = fill; g.fill(); }
      if (stroke) { g.lineWidth = lw; g.strokeStyle = stroke; g.lineJoin = 'round'; g.stroke(); }
    },
    shadow(g, x, y, w, a = 0.35) { A.ellipse(g, x, y, w, w * 0.22, `rgba(0,0,0,${a})`); },
    /** Soft glow (additive). */
    glow(g, x, y, r, color, a = 0.5) {
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, color.replace('A', a));
      gr.addColorStop(1, color.replace('A', 0));
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    },
    shade(hex, k) {
      // k < 0 darker, k > 0 lighter
      const n = parseInt(hex.slice(1), 16);
      let r = n >> 16, gg = (n >> 8) & 255, b = n & 255;
      const f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
      r = f(r); gg = f(gg); b = f(b);
      return '#' + ((1 << 24) + (r << 16) + (gg << 8) + b).toString(16).slice(1);
    }
  };

  /* -------- photo avatar: a round, smooth crop of the colleague's face -------- */
  function crop(img, size) {
    const sw = img.naturalWidth || img.width, sh = img.naturalHeight || img.height;
    const side = Math.min(sw, sh);
    const sx = (sw - side) / 2;
    const sy = sh > sw ? (sh - side) * 0.25 : 0;
    let src = img, sX = sx, sY = sy, sS = side;
    while (sS / 2 > size) {   // progressive downscale keeps it smooth
      const half = Math.max(size, Math.floor(sS / 2));
      const [c, g] = TLC.makeCanvas(half, half);
      g.imageSmoothingQuality = 'high';
      g.drawImage(src, sX, sY, sS, sS, 0, 0, half, half);
      src = c; sX = 0; sY = 0; sS = half;
    }
    const [out, og] = TLC.makeCanvas(size, size);
    og.imageSmoothingQuality = 'high';
    og.drawImage(src, sX, sY, sS, sS, 0, 0, size, size);
    return out;
  }

  TLC.Avatar = {
    face: null,
    load(src) {
      return new Promise(resolve => {
        if (!src) return resolve(false);
        const img = new Image();
        img.onload = () => { this.face = crop(img, 256); resolve(true); };
        img.onerror = () => { console.warn('[The Last Colleague] avatar photo not found:', src); resolve(false); };
        img.src = src;
      });
    },
    /** Draws the portrait in a w x w square: the photo, or the illustrated head. */
    drawPortrait(g, x, y, w, mood = 'panic', look) {
      look = look || TLC.playerLook();
      g.save();
      A.rr(g, x, y, w, w, 2); g.clip();
      if (look.face) {
        g.drawImage(look.face, x, y, w, w);
      } else {
        const bg = g.createLinearGradient(x, y, x, y + w);
        bg.addColorStop(0, C.red); bg.addColorStop(1, C.red2);
        g.fillStyle = bg; g.fillRect(x, y, w, w);
        const sc = w / 22;
        g.translate(x + w / 2 - 0.6 * sc, y + w * 0.5 + 35 * sc);
        g.scale(sc, sc);
        TLC.drawHuman(g, 0, 0, Object.assign({}, look, { face: null, pose: 'idle', mood, t: 0 }));
      }
      g.restore();
    }
  };

  /* -------- speaker icon (mute toggle) -------- */
  TLC.drawSpeaker = function (g, x, y, muted) {
    g.save();
    g.globalAlpha = 0.85;
    A.poly(g, [[x, y + 3], [x + 3, y + 3], [x + 7, y], [x + 7, y + 10], [x + 3, y + 7], [x, y + 7]], C.paper, C.ink, 1);
    g.strokeStyle = muted ? C.red : C.paper; g.lineWidth = 1.2; g.lineCap = 'round';
    g.beginPath();
    if (muted) { g.moveTo(x + 9, y + 2.5); g.lineTo(x + 14, y + 7.5); g.moveTo(x + 14, y + 2.5); g.lineTo(x + 9, y + 7.5); }
    else { g.arc(x + 8, y + 5, 3, -0.9, 0.9); g.moveTo(x + 11.2, y + 0.8); g.arc(x + 8, y + 5, 5.3, -0.9, 0.9); }
    g.stroke();
    g.restore();
  };
})();
