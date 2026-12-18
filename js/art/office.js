/* The Publicis Sapient office pieces: elevator, the yellow sofa, the logo
   sign, the reception desk and the easter eggs. Drawn like every other prop
   (vector code snapped to the 16-bit palette by js/art/pixel.js).
   The logo is NEVER drawn here: the sign is an empty white panel and the
   original image (assets/brand/) is placed on it as an overlay, untouched.
   Coordinates: x = left edge, y = floor line, unless noted. */
(function () {
  const TLC = window.TLC;
  const C = TLC.C, A = TLC.Art;
  const L = C.line;

  // the yellow sofa palette (mustard / sunflower)
  const Y = { dark: '#7a5a00', mid: '#c79a12', base: '#f2c230', light: '#ffe066' };

  /* Original logo file: cropped to the artwork (the white margins only), scaled uniformly. */
  const LOGO = { src: 'assets/brand/publicis-sapient-logo.jpg', crop: [300, 165, 600, 330], img: null, ok: false };
  LOGO.img = new Image();
  LOGO.img.onload = () => { LOGO.ok = true; };
  LOGO.img.onerror = () => console.warn('[The Last Colleague] logo not found:', LOGO.src);
  LOGO.img.src = LOGO.src;

  /* Foorban sign: cropped from Luke's photo of the real fridge (the wooden header with the wordmark). Never redrawn. */
  const FOORBAN = { src: 'assets/brand/foorban-sign.jpg', w: 496, h: 112, img: new Image(), ok: false };
  FOORBAN.img.onload = () => { FOORBAN.ok = true; };
  FOORBAN.img.src = FOORBAN.src;

  const O = TLC.Office = {
    W: { elevator: 42, sofa: 58, sign: 60, reception: 58 },

    /** Modern elevator. o: { open 0..1, display (text), alert, called, t } */
    elevator(g, x, y, o = {}) {
      const w = 42, h = 58, t = o.t || 0, open = Math.max(0, Math.min(1, o.open || 0));
      // stone surround
      A.box(g, x - 4, y - h - 14, w + 8, h + 14, 0.5, '#4a5060', L, 1);
      g.fillStyle = '#5d6173'; g.fillRect(x - 3, y - h - 13, w + 6, 2);
      // cabin (seen when the doors open): warm light, mirror, handrail
      const ix = x + 3, iw = w - 6, ih = h - 2;
      g.fillStyle = '#ecd3a5'; g.fillRect(ix, y - ih, iw, ih);
      g.fillStyle = '#d8b37a'; g.fillRect(ix, y - ih, iw, 5);
      g.fillStyle = '#a3a8b8'; g.fillRect(ix + 4, y - ih + 9, iw - 8, 26);
      g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(ix + 6, y - ih + 11, 3, 22);
      g.fillStyle = '#7d8296'; g.fillRect(ix + 2, y - 22, iw - 4, 2);
      g.fillStyle = '#6b4430'; g.fillRect(ix, y - 3, iw, 3);
      O.elevatorDoors(g, x, y, open);
      // floor indicator (LED): a number, or a scrolling message
      A.box(g, x + w / 2 - 16, y - h - 11, 32, 8, 1, '#0b0c10', L, 0.8);
      if (o.marquee) {
        g.save(); g.beginPath(); g.rect(x + w / 2 - 15, y - h - 10.5, 30, 7); g.clip();
        g.font = "700 6px 'IBM Plex Mono', monospace";
        const tw = g.measureText(o.marquee).width + 20;
        const off = (t * 14) % tw;
        TLC.ctext(g, o.marquee, x + w / 2 + 15 - off, y - h - 10.4, { font: 'mono', size: 6, color: C.red });
        TLC.ctext(g, o.marquee, x + w / 2 + 15 - off + tw, y - h - 10.4, { font: 'mono', size: 6, color: C.red });
        g.restore();
      } else {
        const txt = o.display || '12';
        const col = o.alert ? (Math.floor(t * 3) % 2 ? C.red : '#7d1a1a') : C.red;
        TLC.ctext(g, txt, x + w / 2, y - h - 10.4, { font: 'mono', size: 6, color: col, align: 'center' });
      }
      if (o.arrow) {
        const ax = x + w / 2 - 9, ay = y - h - 7;
        A.poly(g, o.arrow === 'down' ? [[ax - 2, ay - 1.5], [ax + 2, ay - 1.5], [ax, ay + 1.5]] : [[ax - 2, ay + 1.5], [ax + 2, ay + 1.5], [ax, ay - 1.5]], C.lime);
      }
      // call buttons
      A.box(g, x + w + 6, y - 32, 7, 12, 1, '#7d8296', L, 0.8);
      A.circle(g, x + w + 9.5, y - 28.5, 1.8, o.called ? '#ffe066' : '#30323d', L, 0.5);
      A.circle(g, x + w + 9.5, y - 23.5, 1.8, '#30323d', L, 0.5);
    },

    /** Just the two sliding doors and the frame (also drawn over the player in the finale). */
    elevatorDoors(g, x, y, open) {
      const w = 42, h = 58, ix = x + 3, iw = w - 6, ih = h - 2;
      const dw = iw / 2 * (1 - open);
      const door = (dx, dw2) => {
        if (dw2 <= 0.3) return;
        A.box(g, dx, y - ih, dw2, ih, 0, '#a3a8b8', L, 0.8);
        g.fillStyle = '#c9ccd6'; g.fillRect(dx + 1, y - ih + 1, Math.max(0, dw2 * 0.35), ih - 2);
        g.fillStyle = '#7d8296'; g.fillRect(dx + dw2 - 1.2, y - ih + 1, 1, ih - 2);
      };
      door(ix, dw);
      door(ix + iw - dw, dw);
      g.strokeStyle = '#7d8296'; g.lineWidth = 2; g.strokeRect(x + 2, y - h - 1, w - 4, h + 1);
    },

    /** The yellow sofa. o: { t, bounce } */
    sofa(g, x, y, o = {}) {
      const w = 58;
      A.shadow(g, x + w / 2, y + 0.5, w * 0.55, 0.4);
      // little walnut legs
      A.box(g, x + 5, y - 4, 3, 4, 0.5, '#4b3527', L, 0.6);
      A.box(g, x + w - 8, y - 4, 3, 4, 0.5, '#4b3527', L, 0.6);
      // back
      A.box(g, x + 4, y - 28, w - 8, 15, 5, Y.mid, L, 1);
      A.box(g, x + 6, y - 27, w - 12, 5, 3, Y.base, null);
      // seat cushions
      const sq = o.bounce ? Math.sin((o.t || 0) * 30) * o.bounce : 0;
      A.box(g, x + 7, y - 14 + sq, (w - 14) / 2 - 0.5, 8 - sq, 2.5, Y.base, L, 1);
      A.box(g, x + w / 2 + 0.5, y - 14, (w - 14) / 2 - 0.5, 8, 2.5, Y.base, L, 1);
      g.fillStyle = Y.light; g.fillRect(x + 9, y - 13 + sq, (w - 14) / 2 - 5, 1.4); g.fillRect(x + w / 2 + 2.5, y - 13, (w - 14) / 2 - 5, 1.4);
      // base
      A.box(g, x + 4, y - 7, w - 8, 4, 1, Y.dark, L, 1);
      // arms
      A.box(g, x, y - 20, 9, 16, 4, Y.base, L, 1);
      A.box(g, x + w - 9, y - 20, 9, 16, 4, Y.base, L, 1);
      g.fillStyle = Y.light; g.fillRect(x + 2, y - 18.5, 5, 1.4); g.fillRect(x + w - 7, y - 18.5, 5, 1.4);
      // a lonely cushion
      A.box(g, x + w - 19, y - 22, 9, 9, 2.5, '#fe414d', L, 0.8);
    },

    /** Lobby feature wall (reception / elevator lobby): walnut slats, hides the windows behind. */
    lobbyWall(g, x, w, y = 150) {
      g.fillStyle = '#2e3546'; g.fillRect(x, 14, w, y - 14);
      for (let sx = x + 3; sx < x + w - 3; sx += 6) {
        g.fillStyle = '#4b3527'; g.fillRect(sx, 18, 4, y - 30);
        g.fillStyle = '#6b4430'; g.fillRect(sx, 18, 1.2, y - 30);
      }
      g.fillStyle = '#16161d'; g.fillRect(x, y - 12, w, 12);
      g.fillStyle = '#3b4456'; g.fillRect(x, y - 13, w, 1.5); g.fillRect(x, 14, w, 3);
      // end columns
      g.fillStyle = '#22232c'; g.fillRect(x - 4, 14, 6, y - 14); g.fillRect(x + w - 2, 14, 6, y - 14);
    },

    /** White sign panel. The logo image goes on top via TLC.overlays (see placeLogo). */
    signPanel(g, x, y, w = 60, h = 32) {
      // wall-washer light
      g.save(); g.globalCompositeOperation = 'lighter';
      const gr = g.createRadialGradient(x + w / 2, y - 4, 2, x + w / 2, y + h / 2, w * 0.75);
      gr.addColorStop(0, 'rgba(255,236,200,0.22)'); gr.addColorStop(1, 'rgba(255,236,200,0)');
      g.fillStyle = gr; g.fillRect(x - w * 0.4, y - 12, w * 1.8, h + 30);
      g.restore();
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x + 2, y + 2, w, h);
      A.box(g, x, y, w, h, 1, '#ffffff', '#a3a8b8', 1);
      // spot lamps
      g.fillStyle = '#16161d'; g.fillRect(x + 8, y - 9, 6, 3); g.fillRect(x + w - 14, y - 9, 6, 3);
      g.fillRect(x + 10.5, y - 12, 1, 3); g.fillRect(x + w - 11.5, y - 12, 1, 3);
    },

    /** Queue the original logo on the panel (screen position in game units). */
    placeLogo(sx, sy, w = 60, h = 32, clip) {
      if (!LOGO.ok) return;
      const [cx, cy, cw, ch] = LOGO.crop;
      let lw = w - 8, lh = lw * ch / cw;
      if (lh > h - 6) { lh = h - 6; lw = lh * cw / ch; }
      TLC.overlays.push({ img: LOGO.img, src: LOGO.crop, x: sx + (w - lw) / 2, y: sy + (h - lh) / 2, w: lw, h: lh, clip });
    },

    /** Reception desk (decor, drawn behind the player). */
    reception(g, x, y, o = {}) {
      const w = 58, t = o.t || 0;
      A.box(g, x, y - 24, w, 24, 1.5, '#f5f5f2', L, 1);
      A.box(g, x - 2, y - 27, w + 4, 4, 1, '#c9ccd6', L, 1);
      g.fillStyle = '#c9ccd6'; g.fillRect(x + 2, y - 20, w - 4, 1);
      g.fillStyle = '#fe414d'; g.fillRect(x, y - 6, w, 3);
      // bell + visitors book + a monitor seen from the back
      A.circle(g, x + 10, y - 28.5, 2, '#c79a12', L, 0.6);
      A.box(g, x + 30, y - 38, 14, 10, 1, '#22232c', L, 0.8);
      g.fillStyle = Math.floor(t * 2) % 2 ? '#f5f5f2' : '#5f7d3e'; g.fillRect(x + 42, y - 30.5, 1, 1);
      A.box(g, x + 17, y - 29, 9, 2, 0.4, '#7d1a1a', L, 0.5);
    },

    /** Employee of the month frame with the colleague's portrait (or a ?). x,y = top-left. */
    employeeOfMonth(g, x, y, t) {
      A.box(g, x, y, 26, 34, 1, '#c79a12', L, 1);
      A.box(g, x + 2, y + 2, 22, 30, 0.5, '#f5f5f2', null);
      TLC.ctext(g, 'EMPLOYEE', x + 13, y + 3, { font: 'head', size: 3.6, color: C.ink, align: 'center' });
      TLC.ctext(g, 'OF THE MONTH', x + 13, y + 7, { font: 'head', size: 2.8, color: C.ink, align: 'center' });
      if (TLC.Avatar.face) {
        g.save(); A.rr(g, x + 5, y + 11, 16, 16, 1); g.clip();
        g.drawImage(TLC.Avatar.face, x + 5, y + 11, 16, 16);
        g.restore();
      } else {
        A.box(g, x + 5, y + 11, 16, 16, 1, '#5d6173', null);
        TLC.ctext(g, '?', x + 13, y + 12, { font: 'head', size: 12, color: C.paper, align: 'center' });
      }
      A.poly(g, [[x + 21, y + 24], [x + 25, y + 26], [x + 23, y + 30], [x + 21, y + 28], [x + 19, y + 30], [x + 18, y + 26]], '#fe414d', L, 0.5);
    },

    /** A cluster of post-its on a wall or monitor (x,y = top-left). */
    postits(g, x, y, seed = 1) {
      const cols = ['#ffe066', '#f5f5f2', '#ff8a7a', '#7fe7ff', '#ffe066'];
      for (let i = 0; i < 5; i++) {
        const px = x + (i % 3) * 6 + ((seed * (i + 3)) % 3) - 1, py = y + Math.floor(i / 3) * 6 + ((seed * (i + 1)) % 2);
        A.box(g, px, py, 5.4, 5.4, 0.3, cols[(i + seed) % cols.length], 'rgba(0,0,0,0.4)', 0.5);
        g.fillStyle = 'rgba(17,17,17,0.55)'; g.fillRect(px + 1, py + 1.6, 3.4, 0.6); g.fillRect(px + 1, py + 3, 2.4, 0.6);
      }
    },

    /** The colleague's mug on a desk (x = centre, y = desk top). */
    mug(g, x, y) {
      A.box(g, x - 2.5, y - 5, 5, 5, 0.8, '#ffffff', L, 0.7);
      g.strokeStyle = L; g.lineWidth = 0.7; g.beginPath(); g.arc(x + 3, y - 2.6, 1.4, -1.4, 1.4); g.stroke();
      g.fillStyle = '#fe414d'; g.fillRect(x - 1.6, y - 3.4, 3.2, 1.4);
    },

    /** Laptop on a table in a call, camera off (x = left, y = table top). */
    laptopCall(g, x, y, t) {
      A.poly(g, [[x, y], [x + 16, y], [x + 18, y + 1.5], [x - 2, y + 1.5]], '#7d8296', L, 0.6);
      A.box(g, x + 1, y - 11, 14, 11, 0.8, '#22232c', L, 0.7);
      g.fillStyle = '#16161d'; g.fillRect(x + 2, y - 10, 12, 9);
      // camera-off tile: initials bubble + crossed camera
      A.circle(g, x + 8, y - 6, 2.6, '#5f7d3e');
      g.fillStyle = '#ff5a4a'; g.fillRect(x + 7, y - 7, 2, 2);
      g.strokeStyle = C.red; g.lineWidth = 0.6; g.beginPath(); g.moveTo(x + 11, y - 9); g.lineTo(x + 13.5, y - 3.5); g.stroke();
      if (Math.floor(t * 2) % 2) { g.fillStyle = C.red; g.fillRect(x + 2.5, y - 2.4, 1.2, 1.2); }
    },

    /** Open laptop left on a desk, battery at 1% (x = left, y = desk top). */
    laptopLow(g, x, y, t) {
      A.poly(g, [[x, y], [x + 16, y], [x + 18, y + 1.5], [x - 2, y + 1.5]], '#7d8296', L, 0.6);
      A.box(g, x + 1, y - 11, 14, 11, 0.8, '#22232c', L, 0.7);
      g.fillStyle = '#2a3346'; g.fillRect(x + 2, y - 10, 12, 9);
      // battery icon, blinking red
      const on = Math.floor(t * 2.5) % 2;
      g.strokeStyle = '#f5f5f2'; g.lineWidth = 0.6; g.strokeRect(x + 4.5, y - 7.5, 6, 3.4);
      g.fillStyle = '#f5f5f2'; g.fillRect(x + 10.5, y - 6.6, 0.9, 1.6);
      if (on) { g.fillStyle = C.red; g.fillRect(x + 5.1, y - 6.9, 1, 2.2); }
    },

    /** Lanyards and badges dropped on the floor while running (x = centre, y = floor). */
    badges(g, x, y) {
      g.strokeStyle = '#e52b2b'; g.lineWidth = 0.8;
      g.beginPath(); g.moveTo(x - 9, y - 0.6); g.quadraticCurveTo(x - 4, y - 4, x + 1, y - 0.8); g.stroke();
      A.box(g, x - 12, y - 3.2, 5, 3.2, 0.4, '#f5f5f2', L, 0.5);
      g.fillStyle = '#111111'; g.fillRect(x - 11, y - 2.4, 1.6, 1.6);
      g.strokeStyle = '#3a6bc6';
      g.beginPath(); g.moveTo(x + 3, y - 0.6); g.quadraticCurveTo(x + 7, y - 3, x + 11, y - 0.6); g.stroke();
      A.box(g, x + 9, y - 3, 5, 3, 0.4, '#f5f5f2', L, 0.5);
      g.fillStyle = '#e52b2b'; g.fillRect(x + 10, y - 2.2, 3, 0.8);
    },

    /** Door sign of a meeting room: red light on = meeting in progress (x = left, y = top). */
    meetingSign(g, x, y, t) {
      A.box(g, x, y, 34, 9, 0.8, '#111111', L, 0.7);
      A.circle(g, x + 4.5, y + 4.5, 1.8, Math.floor(t * 1.5) % 2 ? C.red : '#5a1a1a');
    },

    /** Foorban smart fridge (x = left, y = floor). o: { open 0..1, empty } — look taken from the real one:
        black body, glass door, wooden header, green shelf strips, white bowls, snacks at the bottom. */
    foorban(g, x, y, o = {}) {
      const w = 36, h = 70, open = o.open || 0;
      A.shadow(g, x + w / 2, y + 0.5, w * 0.6, 0.4);
      A.box(g, x, y - h, w, h, 1.5, '#111111', L, 1);
      // glass + interior light
      const gx = x + 3, gy = y - h + 13, gw = w - 6, gh = h - 16;
      g.fillStyle = '#ecd3a5'; g.fillRect(gx, gy, gw, gh);
      g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(gx, gy, gw, 2);
      // shelves: bowls with coloured lids, then snacks
      const shelf = (sy, kind) => {
        for (let i = 0; i < 4; i++) {
          if (o.empty && i > 0) continue;
          const bx = gx + 1.5 + i * 7.2;
          if (kind === 'bowl') { A.box(g, bx, sy - 6, 6, 6, 0.8, '#f5f5f2', L, 0.4); g.fillStyle = i % 2 ? '#ff8a4a' : '#1fa85b'; g.fillRect(bx + 0.8, sy - 4.5, 4.4, 2); }
          else { A.box(g, bx, sy - 7, 6, 7, 0.6, ['#2b5fb0', '#c79a12', '#e52b2b', '#f5f5f2'][i], L, 0.4); }
        }
        g.fillStyle = '#1f6b45'; g.fillRect(gx, sy, gw, 2.2);   // green shelf strip
        g.fillStyle = '#1fa85b'; g.fillRect(gx, sy, gw, 0.8);
      };
      shelf(gy + 13, 'bowl'); shelf(gy + 26, 'bowl'); shelf(gy + 39, 'snack'); shelf(gy + gh - 3, 'snack');
      // the door swings open a little
      if (open > 0) { g.fillStyle = 'rgba(17,17,17,0.85)'; g.fillRect(x + w - 1, y - h + 2, 7 * open, h - 3); }
      g.fillStyle = 'rgba(150,190,210,0.18)'; g.fillRect(gx, gy, gw, gh);
      g.strokeStyle = '#30323d'; g.lineWidth = 1; g.strokeRect(gx, gy, gw, gh);
      // wooden header (the sign itself is the photo overlay)
      g.fillStyle = '#d8b37a'; g.fillRect(x + 2, y - h + 2, w - 4, 10);
      g.fillStyle = '#b98a55'; g.fillRect(x + 2, y - h + 11, w - 4, 1);
    },

    /** Queue the Foorban sign (screen units) over the wooden header. */
    placeFoorban(sx, sy, clip) {
      if (!FOORBAN.ok) return;
      const w = 32, h = w * FOORBAN.h / FOORBAN.w;
      TLC.overlays.push({ img: FOORBAN.img, x: sx + 2, y: sy + 2 + (10 - h) / 2, w, h, clip });
    },

    /** Frosted glass partition with the PS logo (open space). x = left, y = top. */
    glassLogo(g, x, y) {
      g.fillStyle = 'rgba(190,220,235,0.12)'; g.fillRect(x, y, 64, 150 - y);
      g.fillStyle = 'rgba(245,245,242,0.16)'; g.fillRect(x, y + 18, 64, 34);
      g.fillStyle = '#5d6173'; g.fillRect(x - 1.5, y, 2, 150 - y); g.fillRect(x + 63.5, y, 2, 150 - y); g.fillRect(x, y, 64, 1.5);
    },
    placeGlassLogo(sx, sy, clip) {
      if (!LOGO.ok) return;
      const [cx, cy, cw, ch] = LOGO.crop, lw = 40, lh = lw * ch / cw;
      TLC.overlays.push({ img: LOGO.img, src: LOGO.crop, x: sx + 12, y: sy + 18 + (34 - lh) / 2, w: lw, h: lh, alpha: 0.55, clip });
    },

    /** Secret golden coffee (x,y = centre). */
    goldenCoffee(g, x, y, t) {
      const bob = Math.sin(t * 3) * 1.5;
      y += bob;
      g.save(); g.globalCompositeOperation = 'lighter';
      A.glow(g, x, y, 14, 'rgba(255,224,102,A)', 0.5);
      g.restore();
      A.poly(g, [[x - 3.6, y - 4], [x + 3.6, y - 4], [x + 2.8, y + 4.6], [x - 2.8, y + 4.6]], '#f2c230', L, 0.8);
      A.box(g, x - 3.8, y - 5.8, 7.6, 2, 0.8, '#7a5a00', L, 0.6);
      g.fillStyle = '#ffe066'; g.fillRect(x - 2, y - 3, 1.2, 6);
      // sparkles
      for (let i = 0; i < 3; i++) {
        const a = t * 2 + i * 2.1, r = 8 + Math.sin(t * 5 + i) * 1.5;
        g.fillStyle = i % 2 ? '#ffffff' : '#ffe066';
        g.fillRect(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.6, 1.2, 1.2);
      }
    }
  };
})();
