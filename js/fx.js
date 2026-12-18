/* Particles and floating texts. */
(function () {
  const TLC = (window.TLC = window.TLC || {});
  const parts = [];
  const texts = [];

  const FX = {
    floorY: 0,
    clear() { parts.length = 0; texts.length = 0; FX.floorY = 0; },

    /** burst(x, y, count, colors, { speed, up, grav, life, size, spread }) */
    burst(x, y, n, colors, o = {}) {
      for (let i = 0; i < n; i++) {
        const a = o.angle !== undefined ? o.angle + (Math.random() - 0.5) * (o.spread || 1) : Math.random() * Math.PI * 2;
        const sp = (o.speed || 80) * (0.4 + Math.random() * 0.8);
        parts.push({
          x, y,
          vx: Math.cos(a) * sp + (o.vx || 0),
          vy: Math.sin(a) * sp - (o.up || 0),
          g: o.grav !== undefined ? o.grav : 260,
          life: (o.life || 0.6) * (0.6 + Math.random() * 0.6),
          age: 0,
          size: o.size || 1,
          color: colors[Math.floor(Math.random() * colors.length)],
          spin: o.confetti ? Math.random() * 10 : 0
        });
      }
    },

    confetti(x, y, n) {
      FX.burst(x, y, n, ['#c6ff1a', '#ff2a1f', '#f1ede4', '#0d0d0d', '#c6ff1a', '#ff2a1f'],
        { speed: 110, up: 60, grav: 90, life: 2.4, size: 2, confetti: true });
    },

    text(str, x, y, color, o = {}) {
      texts.push({ str, x, y, color, age: 0, life: o.life || 0.9, vy: o.vy || -28, scale: o.scale || 1 });
    },

    update(dt) {
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.age += dt;
        if (p.age >= p.life) { parts.splice(i, 1); continue; }
        p.vy += p.g * dt;
        if (p.spin) p.vx *= 0.985;
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.floor !== false && p.y > (FX.floorY || 178)) { p.y = FX.floorY || 178; p.vy *= -0.3; p.vx *= 0.7; }
      }
      for (let i = texts.length - 1; i >= 0; i--) {
        const t = texts[i];
        t.age += dt; t.y += t.vy * dt;
        if (t.age >= t.life) texts.splice(i, 1);
      }
    },

    render(ctx) {
      for (const p of parts) {
        ctx.globalAlpha = Math.min(1, (p.life - p.age) / 0.25);
        ctx.fillStyle = p.color;
        const w = p.spin ? (Math.sin(p.age * p.spin) > 0 ? p.size : 1) : p.size;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), w, p.size);
      }
      ctx.globalAlpha = 1;
      for (const t of texts) {
        if (t.age > t.life - 0.2 && Math.floor(t.age * 20) % 2) continue;
        TLC.ctext(ctx, t.str, t.x, t.y, { font: t.str.length > 2 ? 'mono' : 'head', size: 7 * t.scale, color: t.color, align: 'center', outline: '#0d0d0d', outlineWidth: 2 });
      }
    }
  };
  TLC.FX = FX;
})();
