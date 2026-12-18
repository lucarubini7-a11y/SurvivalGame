/* Illustrated props: furniture, obstacles, doors, pickups, the rescue van.
   Coordinates: x = left edge, y = floor line (bottom) unless noted. */
(function () {
  const TLC = window.TLC;
  const C = TLC.C, A = TLC.Art;
  const L = C.line;

  const P = TLC.Props = {
    desk(g, x, y, o = {}) {
      const w = o.w || 46, h = 19;
      // legs + modesty panel
      A.box(g, x + 2, y - h + 3, 3, h - 3, 0.5, '#3b404c', L, 0.8);
      A.box(g, x + w - 5, y - h + 3, 3, h - 3, 0.5, '#3b404c', L, 0.8);
      A.box(g, x + 4, y - h + 3, w - 8, 9, 0.5, '#2f3440', L, 0.8);
      // drawer unit
      A.box(g, x + w - 17, y - h + 3, 12, h - 4, 1, '#4a5060', L, 0.8);
      g.fillStyle = '#7d8796'; g.fillRect(x + w - 13, y - h + 8, 4, 1); g.fillRect(x + w - 13, y - h + 13, 4, 1);
      // top
      A.box(g, x, y - h, w, 3.4, 1, o.top || '#c8b99c', L, 1);
      g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(x + 2, y - h + 0.6, w - 4, 0.8);
      if (o.bare) return;
      // monitor
      const mx = x + 7 + (o.monX || 0);
      A.box(g, mx + 6, y - h - 4, 3, 4, 0.5, '#2a2e38', L, 0.6);
      A.box(g, mx, y - h - 16, 16, 12, 1.2, '#1c2029', L, 1);
      const on = o.screen !== false;
      g.fillStyle = on ? (o.screenColor || '#3c7a8c') : '#11141a'; g.fillRect(mx + 1.5, y - h - 14.5, 13, 9);
      if (on) {
        g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(mx + 3, y - h - 13, 7, 1); g.fillRect(mx + 3, y - h - 11, 9, 1); g.fillRect(mx + 3, y - h - 9, 5, 1);
      }
      // mug + papers
      A.box(g, x + w - 12, y - h - 4.5, 4, 4.5, 0.8, '#f5f5f2', L, 0.6);
      A.poly(g, [[x + 25, y - h - 0.4], [x + 33, y - h - 1.2], [x + 34, y - h], [x + 26, y - h]], '#f5f5f2', L, 0.5);
    },

    chair(g, x, y, t = 0, o = {}) {
      // rolling office chair, x = centre
      const spin = o.spin || 0;
      g.save(); g.translate(x, y);
      A.limb(g, [[-6, -2], [6, -2]], 1.6, '#2a2e38', L);
      A.circle(g, -6, -1.4, 1.5, '#16161d'); A.circle(g, 6, -1.4, 1.5, '#16161d'); A.circle(g, 0, -1.4, 1.5, '#16161d');
      A.box(g, -1, -9, 2, 7, 0.5, '#5b6472', L, 0.6);
      g.rotate(spin);
      A.box(g, -7, -12, 14, 3.5, 1.5, o.color || C.red2, L, 0.8);
      A.box(g, o.back < 0 ? 3 : -8, -24, 5, 13, 2, o.color || C.red2, L, 0.8);
      g.restore();
    },

    cables(g, x, y, w, t = 0) {
      g.lineCap = 'round';
      const cols = ['#1d1f26', '#e0a32a', '#2b5fb0', '#1d1f26'];
      cols.forEach((c, i) => {
        g.strokeStyle = c; g.lineWidth = 1.3;
        g.beginPath(); g.moveTo(x, y - 1 - i * 0.4);
        for (let k = 0; k <= 6; k++) g.quadraticCurveTo(x + w * (k + 0.5) / 7, y - 6 + ((k + i) % 2) * 6, x + w * (k + 1) / 7, y - 1 - (i % 2) * 2);
        g.stroke();
      });
      if (Math.sin(t * 9) > 0.6) {   // sparks
        g.strokeStyle = '#ffe680'; g.lineWidth = 0.8;
        g.beginPath(); g.moveTo(x + w * 0.5, y - 5); g.lineTo(x + w * 0.5 + 3, y - 9); g.moveTo(x + w * 0.5, y - 5); g.lineTo(x + w * 0.5 - 2, y - 9.5); g.stroke();
      }
    },

    box(g, x, y, w, h, o = {}) {
      A.box(g, x, y - h, w, h, 1, o.color || '#b98a55', L, 1);
      g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x + 1, y - h + h * 0.55, w - 2, h * 0.45 - 1);
      g.fillStyle = '#d8b37a'; g.fillRect(x + w / 2 - 2, y - h + 0.5, 4, h - 1);   // tape
      if (o.label) TLC.ctext(g, o.label, x + w / 2, y - h * 0.62, { font: 'mono', size: 3.4, color: '#3a2a1a', align: 'center' });
    },

    printer(g, x, y, o = {}) {
      const t = o.t || 0, angry = o.state === 'jam';
      const sh = angry ? Math.sin(t * 40) * 0.6 : 0;
      g.save(); g.translate(sh, 0);
      A.box(g, x, y - 26, 30, 26, 2, '#d9d6cf', L, 1);
      A.box(g, x + 2, y - 12, 26, 9, 1, '#bdb9b0', L, 0.8);
      A.box(g, x + 4, y - 31, 22, 6, 1, '#cfcbc2', L, 0.8);     // scanner lid
      A.box(g, x + 5, y - 20, 20, 3, 0.6, '#2a2e38', L, 0.6);   // output slot
      g.fillStyle = '#f9f7f2'; g.fillRect(x + 7, y - 18.5, 16, 1.5);
      A.box(g, x + 21, y - 24, 6, 3, 0.6, '#2a2e38', L, 0.5);
      const blink = angry ? Math.floor(t * 8) % 2 : Math.floor(t * 1.2) % 2;
      A.circle(g, x + 4.5, y - 22.5, 1, blink ? (angry ? C.red : '#1fa85b') : '#1a2a1a');
      if (angry) TLC.ctext(g, 'PC LOAD LETTER', x + 24, y - 23.5, { font: 'mono', size: 1.6, color: C.red, align: 'center' });
      g.restore();
    },

    coffeeMachine(g, x, y, o = {}) {
      const t = o.t || 0, st = o.state || 'ok';
      const sh = st === 'hit' ? Math.sin(t * 50) * 1 : 0;
      g.save(); g.translate(sh, 0);
      A.box(g, x, y - 36, 24, 36, 2, '#33373f', L, 1);
      A.box(g, x + 2, y - 34, 20, 10, 1, '#1d2026', L, 0.8);
      g.fillStyle = st === 'broken' ? '#3a1414' : '#123c2f'; g.fillRect(x + 3.5, y - 32.5, 17, 7);
      TLC.ctext(g, st === 'broken' ? 'ERROR 418' : st === 'fixed' ? 'ENJOY :)' : 'READY', x + 12, y - 31, { font: 'mono', size: 2.6, color: st === 'broken' ? C.red : C.lime, align: 'center' });
      [0, 1, 2].forEach(i => A.circle(g, x + 6 + i * 6, y - 20.5, 1.6, '#5b6472', L, 0.5));
      A.box(g, x + 6, y - 15, 12, 11, 1, '#1a1c22', L, 0.8);  // nozzle bay
      g.fillStyle = '#4a4f59'; g.fillRect(x + 10.5, y - 15, 3, 2.5);
      A.box(g, x + 9, y - 8.5, 6, 4.5, 0.8, '#f5f5f2', L, 0.6);   // cup
      if (st === 'fixed') {
        g.strokeStyle = 'rgba(245,245,242,0.6)'; g.lineWidth = 0.8;
        for (let i = 0; i < 2; i++) { const k = (t * 1.5 + i * 0.5) % 1; g.globalAlpha = 1 - k; g.beginPath(); g.moveTo(x + 11 + i * 2, y - 10 - k * 8); g.quadraticCurveTo(x + 13 + i * 2, y - 13 - k * 8, x + 11 + i * 2, y - 16 - k * 8); g.stroke(); }
        g.globalAlpha = 1;
      }
      if (st === 'broken' || st === 'hit') {
        // sticky note
        g.save(); g.translate(x + 15, y - 24); g.rotate(0.2);
        A.box(g, -5, -5, 10, 9, 0.3, '#ffe066', null);
        TLC.ctext(g, 'OUT OF', 0, -3.6, { font: 'mono', size: 2, color: '#222', align: 'center' });
        TLC.ctext(g, 'ORDER', 0, -0.8, { font: 'mono', size: 2, color: '#222', align: 'center' });
        g.restore();
      }
      g.restore();
    },

    counter(g, x, y, w, h = 20) {
      A.box(g, x, y - h + 3, w, h - 3, 1, '#59606e', L, 1);
      for (let i = 0; i < Math.floor(w / 16); i++) {
        A.box(g, x + 2 + i * 16, y - h + 6, 14, h - 9, 1, '#4b5260', L, 0.6);
        g.fillStyle = '#9aa3b1'; g.fillRect(x + 7 + i * 16, y - h + 8, 4, 1);
      }
      A.box(g, x - 1, y - h, w + 2, 3.5, 1, '#d4d0c6', L, 1);
    },

    fridge(g, x, y) {
      A.box(g, x, y - 44, 22, 44, 2.5, '#c9ccd1', L, 1);
      g.strokeStyle = L; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x, y - 29); g.lineTo(x + 22, y - 29); g.stroke();
      g.fillStyle = '#7d8796'; g.fillRect(x + 18, y - 40, 1.6, 8); g.fillRect(x + 18, y - 25, 1.6, 10);
      // passive aggressive note
      g.save(); g.translate(x + 9, y - 21); g.rotate(-0.12);
      A.box(g, -6, -4, 12, 9, 0.3, '#f5f5f2', null);
      TLC.ctext(g, 'LABEL YOUR', 0, -2.8, { font: 'mono', size: 1.6, color: '#222', align: 'center' });
      TLC.ctext(g, 'FOOD!!!', 0, -0.4, { font: 'mono', size: 2, color: C.red2, align: 'center' });
      g.restore();
    },

    meetingTable(g, x, y, w) {
      A.box(g, x + 6, y - 13, 4, 13, 0.5, '#2b2f38', L, 0.8);
      A.box(g, x + w - 10, y - 13, 4, 13, 0.5, '#2b2f38', L, 0.8);
      A.box(g, x, y - 16, w, 4, 1.5, '#6b4430', L, 1);
      g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(x + 3, y - 15.3, w - 6, 0.8);
      // laptops & stuff
      for (let i = 0; i < Math.floor(w / 30); i++) {
        const lx = x + 8 + i * 30;
        A.poly(g, [[lx, y - 16], [lx + 9, y - 16], [lx + 10, y - 23], [lx + 1, y - 23]], '#2a2e38', L, 0.6);
        g.fillStyle = 'rgba(127,231,255,0.5)'; g.fillRect(lx + 2, y - 22, 7, 4.5);
      }
    },

    plant(g, x, y, s = 1) {
      A.box(g, x - 5 * s, y - 9 * s, 10 * s, 9 * s, 1.5, '#b4543a', L, 0.8);
      const leaves = [[-0.9, 16], [-0.4, 20], [0.1, 22], [0.6, 18], [1, 14]];
      leaves.forEach(([a, l], i) => {
        g.save(); g.translate(x, y - 9 * s); g.rotate(a * 0.7);
        A.ellipse(g, 0, -l * s / 2, 2.6 * s, l * s / 2, i % 2 ? '#3f6b3a' : '#4f8247');
        g.restore();
      });
    },

    watercooler(g, x, y) {
      A.box(g, x, y - 22, 12, 22, 1.5, '#d8dbe0', L, 0.8);
      A.box(g, x + 1.5, y - 36, 9, 14, 3, 'rgba(127,200,255,0.55)', L, 0.8);
      g.fillStyle = C.red; g.fillRect(x + 3, y - 18, 2, 2); g.fillStyle = '#2b5fb0'; g.fillRect(x + 7, y - 18, 2, 2);
    },

    /** Doors. type: 'office' (badge reader) | 'meeting' | 'exit' (emergency exit). */
    door(g, x, y, o = {}) {
      const type = o.type || 'office', open = o.open || 0, t = o.t || 0;
      const w = 24, h = 44;
      A.box(g, x - 2, y - h - 2, w + 4, h + 2, 1, '#1d2028', L, 1);   // frame
      g.fillStyle = open > 0 ? '#06070b' : '#0d0f14'; g.fillRect(x, y - h, w, h);
      if (open > 0 && type === 'exit') {
        // daylight behind the exit
        const gr = g.createLinearGradient(x, y - h, x, y);
        gr.addColorStop(0, '#ffcf7a'); gr.addColorStop(1, '#ff8a4a');
        g.fillStyle = gr; g.fillRect(x, y - h, w, h);
      }
      const dw = w * (1 - open * 0.85);
      const col = type === 'exit' ? '#2f7d4f' : type === 'meeting' ? 'rgba(160,200,220,0.35)' : '#6b4f3a';
      A.box(g, x, y - h, dw, h, 0.8, col, L, 1);
      if (type === 'meeting') { g.strokeStyle = 'rgba(255,255,255,0.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 3, y - h + 6); g.lineTo(x + 9, y - h + 2); g.stroke(); }
      if (type === 'exit') {
        A.box(g, x + 2, y - 24, dw - 4, 3, 0.8, '#c9ccd1', L, 0.6);   // push bar
      } else if (open < 0.5) {
        A.circle(g, x + dw - 4, y - 21, 1.3, '#c9b37a', L, 0.6);
      }
      if (type === 'office' && !o.noReader) {
        // badge reader
        A.box(g, x + w + 4, y - 26, 6, 9, 1, '#2a2e38', L, 0.8);
        const ok = o.unlocked;
        A.circle(g, x + w + 7, y - 23.5, 1.2, ok ? C.lime : (Math.floor(t * 3) % 2 ? C.red : '#5a1a1a'));
      }
      if (type === 'exit') {
        // generic green exit sign with a running figure
        const blink = 0.75 + Math.sin(t * 6) * 0.25;
        g.globalAlpha = blink;
        A.box(g, x - 1, y - h - 13, w + 2, 9, 1, '#1fa85b', L, 0.8);
        TLC.ctext(g, 'EXIT', x + w / 2 + 3, y - h - 11.6, { font: 'head', size: 6.4, color: '#f5f5f2', align: 'center' });
        g.strokeStyle = '#f5f5f2'; g.lineWidth = 0.9; g.lineCap = 'round';
        const fx = x + 3.5, fy = y - h - 8.5;
        g.beginPath(); g.arc(fx + 1.5, fy - 2.4, 0.9, 0, 7); g.moveTo(fx + 1.3, fy - 1.4); g.lineTo(fx + 0.6, fy + 1); g.lineTo(fx - 0.6, fy + 2.6); g.moveTo(fx + 0.6, fy + 1); g.lineTo(fx + 2, fy + 2.6); g.moveTo(fx - 0.5, fy - 0.6); g.lineTo(fx + 2.6, fy - 0.2); g.stroke();
        g.globalAlpha = 1;
      }
    },

    /* ---------------- pickups (x = centre, y = centre) ---------------- */
    pickup(g, kind, x, y, t = 0) {
      const bob = Math.sin(t * 4 + x * 0.1) * 1.3;
      y += bob;
      // halo + ring: gameplay items pop out from the scenery
      g.save();
      g.globalCompositeOperation = 'lighter';
      A.glow(g, x, y, 11, 'rgba(245,245,242,A)', 0.35);
      g.restore();
      g.strokeStyle = 'rgba(245,245,242,0.8)'; g.lineWidth = 0.8;
      g.beginPath(); g.ellipse(x, y + 8 - bob, 6, 1.6, 0, 0, Math.PI * 2); g.stroke();
      switch (kind) {
        case 'coffee':
          A.poly(g, [[x - 3.4, y - 4], [x + 3.4, y - 4], [x + 2.6, y + 4.5], [x - 2.6, y + 4.5]], '#f5f5f2', L, 0.8);
          A.box(g, x - 3.6, y - 5.6, 7.2, 2, 0.8, '#1d1f26', L, 0.6);
          A.box(g, x - 3, y - 1, 6, 3, 0.5, C.red2, null);
          g.strokeStyle = 'rgba(245,245,242,0.7)'; g.lineWidth = 0.7;
          { const k = (t * 1.2) % 1; g.globalAlpha = 1 - k; g.beginPath(); g.moveTo(x, y - 6 - k * 5); g.quadraticCurveTo(x + 2, y - 8 - k * 5, x, y - 10 - k * 5); g.stroke(); g.globalAlpha = 1; }
          break;
        case 'snack':
          A.circle(g, x, y, 4.6, '#e7a14e', L, 0.8);
          A.circle(g, x, y, 3.6, '#ff6fa8');
          A.circle(g, x, y, 1.4, null, L, 0.6); A.circle(g, x, y, 1.3, '#0b0d14');
          ['#f5f5f2', '#f5f5f2', '#7fe7ff'].forEach((c, i) => { g.fillStyle = c; g.fillRect(x - 2.6 + i * 2.2, y - 2.8 + (i % 2) * 4.2, 1.2, 0.6); });
          break;
        case 'badge':
          g.strokeStyle = '#c63a2a'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(x - 2.5, y - 8); g.lineTo(x, y - 3.5); g.lineTo(x + 2.5, y - 8); g.stroke();
          A.box(g, x - 4, y - 4, 8, 10, 1, '#f5f5f2', L, 0.8);
          A.box(g, x - 2.6, y - 2.6, 5.2, 4, 0.6, '#5b6472', null);
          g.fillStyle = '#16161d'; g.fillRect(x - 2.6, y + 2.6, 5.2, 0.8); g.fillRect(x - 2.6, y + 4, 3.6, 0.6);
          break;
        case 'charger':
          A.box(g, x - 3.6, y - 2, 7.2, 6, 1, '#f5f5f2', L, 0.8);
          g.fillStyle = '#16161d'; g.fillRect(x - 2, y - 5, 1, 3); g.fillRect(x + 1, y - 5, 1, 3);
          A.poly(g, [[x + 0.6, y - 1], [x - 1.4, y + 1.4], [x, y + 1.4], [x - 0.6, y + 3.4], [x + 1.6, y + 0.8], [x + 0.2, y + 0.8]], C.lime, L, 0.4);
          break;
        case 'supplies':
          A.box(g, x - 6, y - 4.5, 12, 10, 1, '#d6c39a', L, 0.9);
          g.fillStyle = C.lime; g.fillRect(x - 6, y - 1, 12, 3);
          TLC.ctext(g, 'SUPPLIES', x, y - 0.6, { font: 'mono', size: 1.9, color: C.ink, align: 'center' });
          break;
      }
    },

    /** A flying sheet of paper (printer jam). x, y = centre. */
    paper(g, x, y, t) {
      g.save(); g.translate(x, y); g.rotate(Math.sin(t * 12) * 0.5);
      A.box(g, -3.5, -2.5, 7, 5, 0.3, '#f9f7f2', L, 0.6);
      g.fillStyle = '#9aa3b1'; g.fillRect(-2.5, -1.2, 5, 0.5); g.fillRect(-2.5, 0.2, 4, 0.5);
      g.restore();
    },

    /** The rescue van. x = left, y = floor. */
    van(g, x, y, t, moving, label) {
      const bounce = moving ? Math.sin(t * 30) * 0.5 : 0;
      g.save(); g.translate(x, y + bounce);
      A.ellipse(g, 46, 0, 50, 3, 'rgba(0,0,0,0.35)');
      A.box(g, 0, -34, 70, 28, 3, C.lime, L, 1.2);
      A.poly(g, [[70, -32], [84, -32], [94, -18], [94, -6], [70, -6]], C.lime, L, 1.2);
      A.poly(g, [[72, -29], [83, -29], [90, -19], [72, -19]], '#26323f', L, 0.8);
      g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(75, -28, 3, 8);
      g.fillStyle = C.red; g.fillRect(0, -16, 94, 4);
      TLC.ctext(g, label || 'SUPPLIES', 35, -30, { font: 'head', size: 12, color: C.ink, align: 'center' });
      TLC.ctext(g, 'EMERGENCY DELIVERY · 24/7', 35, -11.6, { font: 'mono', size: 2.8, color: C.ink, align: 'center' });
      // lights
      const on = Math.floor(t * 6) % 2;
      A.box(g, 20, -38, 10, 4, 1, on ? C.red : '#7a1410', L, 0.8);
      A.box(g, 40, -38, 10, 4, 1, on ? '#7a1410' : C.red, L, 0.8);
      A.circle(g, 92, -10, 1.6, '#fff3b0');
      [18, 74].forEach(wx => {
        A.circle(g, wx, -5, 7, '#16161d', L, 1);
        A.circle(g, wx, -5, 3, '#9aa3b1');
        g.save(); g.translate(wx, -5); g.rotate(moving ? t * 20 : 0); g.fillStyle = '#16161d'; g.fillRect(-0.6, -3, 1.2, 6); g.restore();
      });
      g.restore();
    },

    crate(g, x, y, kind) {
      const cols = { coffee: '#6b4430', snack: '#ff6fa8', energy: C.lime, supplies: '#d6c39a' };
      A.box(g, x - 6, y - 10, 12, 10, 1, '#d6c39a', L, 0.9);
      g.fillStyle = cols[kind] || C.red; g.fillRect(x - 6, y - 6.5, 12, 3);
      TLC.ctext(g, (kind || 'supplies').toUpperCase(), x, y - 6.1, { font: 'mono', size: 1.8, color: C.ink, align: 'center' });
    }
  };
})();
