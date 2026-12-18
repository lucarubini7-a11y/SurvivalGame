/* Arcade UI helpers: buttons, panels, banners. */
(function () {
  const TLC = (window.TLC = window.TLC || {});
  const C = TLC.C;

  TLC.UI = {
    /** Creates a centred button definition. */
    button(label, y, action, o = {}) {
      const w = Math.max(o.minW || 0, TLC.Font.width(label) + 22);
      const x = o.x !== undefined ? o.x : Math.round(160 - w / 2);
      return { x, y, w, h: 17, label, action, style: o.style || 'primary' };
    },

    drawButton(ctx, b, t, focused, hovered) {
      const press = b.pressedAt && t - b.pressedAt < 0.15 ? 1 : 0;
      const x = b.x, y = b.y + press;
      const primary = b.style === 'primary';
      const body = primary ? C.red : '#3a4466';
      const light = primary ? '#ff5c8a' : '#5a6988';
      ctx.fillStyle = C.outline; ctx.fillRect(x - 1, y - 1, b.w + 2, b.h + 2);
      if (!press) { ctx.fillStyle = '#7a0024'; ctx.fillRect(x, y + b.h, b.w, 2); }
      ctx.fillStyle = body; ctx.fillRect(x, y, b.w, b.h);
      ctx.fillStyle = light; ctx.fillRect(x, y, b.w, 2);
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x, y + b.h - 2, b.w, 2);
      const glow = focused || hovered;
      if (glow) {
        const on = Math.floor(t * 3) % 2 === 0 || hovered;
        ctx.strokeStyle = on ? C.yellow2 : C.yellow;
        ctx.lineWidth = 1;
        ctx.strokeRect(x - 2.5, y - 2.5, b.w + 5, b.h + 5);
      }
      TLC.Font.draw(ctx, b.label, x + b.w / 2, y + 5, { color: C.white, align: 'center', shadow: C.outline });
      if (focused && Math.floor(t * 3) % 2 === 0) {
        TLC.Font.draw(ctx, '>', x - 10, y + 5, { color: C.yellow2 });
        TLC.Font.draw(ctx, '<', x + b.w + 5, y + 5, { color: C.yellow2 });
      }
    },

    hit(b, p) {
      return p && p.x >= b.x - 4 && p.x <= b.x + b.w + 4 && p.y >= b.y - 4 && p.y <= b.y + b.h + 6;
    },

    panel(ctx, x, y, w, h, border = C.cyan, fill = 'rgba(8,10,22,0.94)') {
      ctx.fillStyle = C.outline; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
      ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = border;
      ctx.fillRect(x, y, w, 1); ctx.fillRect(x, y + h - 1, w, 1); ctx.fillRect(x, y, 1, h); ctx.fillRect(x + w - 1, y, 1, h);
      ctx.fillStyle = C.outline;
      ctx.fillRect(x, y, 1, 1); ctx.fillRect(x + w - 1, y, 1, 1); ctx.fillRect(x, y + h - 1, 1, 1); ctx.fillRect(x + w - 1, y + h - 1, 1, 1);
    },

    /** Text in a panel, wrapped. Returns the panel height. */
    textPanel(ctx, text, cx, y, maxW, o = {}) {
      const scale = o.scale || 1;
      const lines = TLC.Font.wrap(text, maxW - 12, scale);
      const w = Math.min(maxW, Math.max(...lines.map(l => TLC.Font.width(l, scale))) + 14);
      const h = Math.round(lines.length * 10 * scale + 6 + 2 * scale);
      const x = Math.round(cx - w / 2);
      TLC.UI.panel(ctx, x, y, w, h, o.border || C.cyan, o.fill);
      TLC.Font.draw(ctx, lines.join('\n'), cx, y + Math.round(3 + 2 * scale), { color: o.color || C.white, align: 'center', chars: o.chars, scale });
      return h;
    },

    banner(ctx, text, y, color, t) {
      if (Math.floor(t * 6) % 2) return;
      const w = TLC.Font.width(text) + 16;
      ctx.fillStyle = color; ctx.fillRect(160 - w / 2, y, w, 13);
      ctx.fillStyle = C.outline;
      for (let i = 0; i < w; i += 6) { ctx.fillRect(160 - w / 2 + i, y, 3, 1); ctx.fillRect(160 - w / 2 + i + 3, y + 12, 3, 1); }
      TLC.Font.draw(ctx, text, 160, y + 3, { color: C.outline, align: 'center' });
    },

    darken(ctx, a) { ctx.fillStyle = `rgba(5,6,13,${a})`; ctx.fillRect(0, 0, 320, 180); }
  };
})();
