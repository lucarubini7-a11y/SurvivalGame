/* UI helpers: buttons, notes, warning tape, canvas text for the artwork. */
(function () {
  const TLC = (window.TLC = window.TLC || {});
  const C = TLC.C;

  TLC.UI = {
    /** Creates a centred button definition (hit area in game pixels). */
    button(label, y, action, o = {}) {
      const w = Math.max(o.minW || 0, o.big ? Math.round(String(label).length * 9.6 + 34) : TLC.UI.buttonWidth(label));
      const x = o.x !== undefined ? o.x : Math.round(TLC.W / 2 - w / 2);
      return { x, y, w, h: o.big ? 24 : 17, label, action, style: o.style || 'primary', big: !!o.big, cls: o.cls };
    },
    buttonWidth(label) { return Math.round(String(label).length * 6.6 + 14); },  // Press Start 2P: square glyphs

    drawButton(ctx, b, t, focused, hovered) {
      const pressed = b.pressedAt && t - b.pressedAt < 0.15;
      const cls = 'btn' + (b.big ? ' big' : '') + (b.style === 'secondary' ? ' secondary' : '') + (focused ? ' focus' : '') + (hovered ? ' hover' : '') + (pressed ? ' pressed' : '') + (b.cls ? ' ' + b.cls : '');
      TLC.Text.put('btn:' + b.label, b.label, { x: b.x, y: b.y, w: b.w, align: 'left', cls, rot: b.rot || -1 });
    },

    hit(b, p) {
      return p && p.x >= b.x - 4 && p.x <= b.x + b.w + 4 && p.y >= b.y - 4 && p.y <= b.y + b.h + 6;
    },

    /** Canvas panel (frames in the artwork). */
    panel(ctx, x, y, w, h, border = C.ink, fill = C.paper) {
      ctx.fillStyle = C.ink; ctx.fillRect(x + 2, y + 2, w, h);
      ctx.fillStyle = border; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
      ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
    },

    /** Readable text on a taped paper note. o: { key, size, border (shadow colour), cls, chars, rot, align } */
    textPanel(ctx, text, cx, y, maxW, o = {}) {
      TLC.Text.put('note:' + (o.key || y), text, {
        x: cx, y, w: maxW, align: o.align || 'center', size: o.size || 'm',
        cls: 'note ' + (o.cls || ''), box: o.border, chars: o.chars, rot: o.rot || 0
      });
    },

    /** Hazard-tape warning strip. */
    banner(ctx, text, y, color, t) {
      if (Math.floor(t * 5) % 2) return;
      TLC.Text.put('banner', text, { x: 160, y, w: 250, align: 'center', size: 'm', cls: 'tape', box: color, rot: -1.5 });
    },

    /** Portrait screens: draw a 180-unit-tall piece of artwork at y (clipped). */
    artBox(ctx, y, draw, h = 180) {
      ctx.save(); ctx.translate(0, y);
      ctx.beginPath(); ctx.rect(0, 0, TLC.W, h); ctx.clip();
      draw(); ctx.restore();
    },

    /** Stack buttons vertically, centred (portrait). */
    stack(btns, y, gap = 6) {
      btns.forEach((b, i) => { b.x = Math.round(TLC.W / 2 - b.w / 2); b.y = y + i * (b.h + gap); b.rot = 0; });
      return btns;
    },

    /** Lay buttons side by side, centred. */
    row(btns, y, gap = 12) {
      const total = btns.reduce((s, b) => s + b.w, 0) + gap * (btns.length - 1);
      let x = Math.round(TLC.W / 2 - total / 2);
      btns.forEach(b => { b.x = x; b.y = y; x += b.w + gap; });
      return btns;
    },

    darken(ctx, a) { ctx.fillStyle = `rgba(17,17,17,${a})`; ctx.fillRect(0, 0, TLC.W, TLC.H); }
  };

  /** Text drawn inside the artwork (whiteboards, van, floating points). Real fonts, crisp at any scale. */
  TLC.ctext = function (ctx, str, x, y, o = {}) {
    const size = o.size || 8;
    const fam = o.font === 'mono' ? "700 SIZEpx 'IBM Plex Mono', monospace" : o.font === 'body' ? "700 SIZEpx 'Space Grotesk', sans-serif" : "SIZEpx Anton, Impact, sans-serif";
    ctx.font = fam.replace('SIZE', size);
    ctx.textAlign = o.align || 'left';
    ctx.textBaseline = 'top';
    if (o.outline) {
      ctx.lineJoin = 'round';
      ctx.lineWidth = o.outlineWidth || 2;
      ctx.strokeStyle = o.outline;
      ctx.strokeText(str, x, y);
    }
    ctx.fillStyle = o.color || C.ink;
    ctx.fillText(str, x, y);
  };
})();
