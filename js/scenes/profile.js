/* 2. Player profile with animated survival stats */
(function () {
  const TLC = window.TLC;
  const C = TLC.C;

  const START = 0.7, STEP = 0.55, FILL = 0.45;

  TLC.scenes.profile = {
    enter() {
      this.t = 0;
      this.stats = TLC.config.player.stats.slice(0, 6);
      this.done = START + this.stats.length * STEP + 0.3;
      this.lastSeg = this.stats.map(() => -1);
      this.buttons = [];
      TLC.Audio.sfx.select();
    },

    onAction() { if (this.t < this.done) this.t = this.done; },

    update(dt) {
      this.t += dt;
      this.stats.forEach((s, i) => {
        const p = this.progress(i);
        if (s.text) {
          const c = Math.floor(p * s.text.length);
          if (c !== this.lastSeg[i] && c > 0 && c <= s.text.length) TLC.Audio.sfx.type();
          this.lastSeg[i] = c;
        } else {
          const seg = Math.floor(p * (s.value || 0));
          if (seg !== this.lastSeg[i] && p > 0) TLC.Audio.sfx.blip();
          this.lastSeg[i] = seg;
        }
      });
      if (this.t >= this.done && !this.buttons.length) {
        this.buttons = [TLC.UI.button(TLC.config.text.readyButton, 152, () => TLC.go('run'))];
        TLC.Audio.sfx.alarm();
      }
    },

    progress(i) { return Math.max(0, Math.min(1, (this.t - START - i * STEP) / FILL)); },

    render(ctx) {
      const t = this.t;
      const P = TLC.config.player;
      // background: dark grid with a scan line
      ctx.fillStyle = C.night; ctx.fillRect(0, 0, 320, 180);
      ctx.fillStyle = '#141a33';
      for (let x = 0; x < 320; x += 16) ctx.fillRect(x, 0, 1, 180);
      for (let y = 0; y < 180; y += 16) ctx.fillRect(0, y, 320, 1);
      const sy = Math.floor((t * 60) % 200) - 10;
      ctx.fillStyle = 'rgba(44,232,245,0.08)'; ctx.fillRect(0, sy, 320, 6);

      TLC.Font.draw(ctx, TLC.config.text.profileHeader, 6, 4, { color: C.text2 });
      TLC.Font.draw(ctx, 'FILE #' + String(Math.floor(9000 + (P.name.length * 97) % 999)), 314, 4, { color: C.text2, align: 'right' });

      // ID card
      TLC.UI.panel(ctx, 12, 18, 74, 118, C.cyan);
      const portrait = TLC.Avatar.getPortrait();
      ctx.fillStyle = C.outline; ctx.fillRect(16, 22, 66, 66);
      ctx.drawImage(portrait, 17, 23, 64, 64);
      if (Math.floor(t * 2) % 2) { ctx.fillStyle = 'rgba(255,0,77,0.18)'; ctx.fillRect(17, 23, 64, 64); }
      TLC.Font.draw(ctx, 'EMPLOYEE', 49, 94, { color: C.text2, align: 'center' });
      TLC.Font.draw(ctx, 'OF THE', 49, 104, { color: C.text2, align: 'center' });
      TLC.Font.draw(ctx, 'MONTH?', 49, 114, { color: C.text2, align: 'center' });
      TLC.Font.draw(ctx, 'NO.', 49, 124, { color: C.red, align: 'center' });

      // name + rating
      const nameScale = TLC.Font.width(P.name, 2) <= 220 ? 2 : 1;
      TLC.Font.draw(ctx, 'PLAYER:', 96, 20, { color: C.text2 });
      TLC.Font.draw(ctx, P.name, 96, 30, { scale: nameScale, color: C.white, outline: C.outline, shadow: C.magenta });
      TLC.Font.draw(ctx, 'SURVIVAL RATING:', 96, 50, { color: C.text2 });
      if (Math.floor(t * 3) % 3 !== 0) {
        TLC.Font.draw(ctx, P.survivalRating, 96 + TLC.Font.width('SURVIVAL RATING: '), 50, { color: C.red });
      }

      // stats
      this.stats.forEach((s, i) => {
        const y = 68 + i * 14;
        const p = this.progress(i);
        if (this.t < START + i * STEP - 0.15) return;
        TLC.Font.draw(ctx, s.label + ':', 96, y, { color: C.white });
        const bx = 206;
        if (s.text) {
          TLC.Font.draw(ctx, s.text, bx, y, { color: C.yellow, chars: p * s.text.length });
          return;
        }
        const v = Math.max(0, Math.min(10, s.value || 0));
        const filled = Math.floor(p * v + 1e-6);
        const col = v <= 2 ? C.red : v <= 4 ? C.orange : v <= 6 ? C.yellow : C.green;
        for (let k = 0; k < 10; k++) {
          const x = bx + k * 7;
          ctx.fillStyle = C.outline; ctx.fillRect(x, y - 1, 6, 9);
          ctx.fillStyle = k < filled ? col : '#262b44'; ctx.fillRect(x + 1, y, 4, 7);
          if (k < filled) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x + 1, y, 4, 1); }
        }
        if (v === 0 && p >= 1 && Math.floor(t * 4) % 2) {
          ctx.strokeStyle = C.red; ctx.strokeRect(bx - 1.5, y - 2.5, 72, 12);
        }
        if (p > 0) TLC.Font.draw(ctx, `${Math.round(p * v)}/10`, 314, y, { color: v === 0 ? C.red : C.text2, align: 'right' });
      });

      if (this.buttons.length) {
        TLC.UI.drawButton(ctx, this.buttons[0], t, true, TLC.UI.hit(this.buttons[0], TLC.Input.pointer));
      } else if (Math.floor(t * 2) % 2) {
        TLC.Font.draw(ctx, 'ANALYZING SUBJECT...', 160, 157, { color: C.cyan, align: 'center' });
      }
    }
  };
})();
