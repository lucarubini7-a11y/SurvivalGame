/* 4. Game over – cinematic, then the twist */
(function () {
  const TLC = window.TLC;
  const C = TLC.C;

  TLC.scenes.gameover = {
    enter(d) {
      this.d = d || { score: 0, meters: 0, seconds: 0, cause: '' };
      this.t = 0;
      this.lastPct = 100;
      this.buttons = [];
      this.best = 0;
      try {
        this.best = Number(localStorage.getItem('tlc-best') || 0);
        this.newBest = this.d.score > this.best;
        if (this.newBest) localStorage.setItem('tlc-best', String(this.d.score));
      } catch (e) { /* ignore */ }
      TLC.Audio.stopMusic();
      TLC.Audio.sfx.gameover();
      TLC.shake(5, 0.4);
      const q = TLC.config.text.gameOverQuote;
      this.quoteStart = 2.6;
      this.quoteEnd = this.quoteStart + q.length / 32;
      this.leaveAt = this.quoteEnd + 2.6;
    },

    onAction() {
      if (this.t < this.quoteEnd) this.t = this.quoteEnd;
      else this.leave();
    },

    leave() { if (!this.left) { this.left = true; TLC.go('transmission'); } },

    update(dt) {
      this.t += dt;
      const pct = this.pct();
      if (pct !== this.lastPct && this.t > 0.9) { TLC.Audio.sfx.blip(); this.lastPct = pct; }
      if (this.t > this.quoteStart && this.t < this.quoteEnd && Math.random() < dt * 20) TLC.Audio.sfx.type();
      if (this.t >= this.leaveAt) this.leave();
    },

    pct() { return Math.round(100 * (1 - Math.max(0, Math.min(1, (this.t - 0.9) / 1.4)))); },

    render(ctx) {
      const t = this.t;
      const T = TLC.config.text;
      TLC.drawOffice(ctx, 0, t, { alarm: false });
      TLC.UI.darken(ctx, 0.74);
      ctx.fillStyle = 'rgba(255,0,77,0.12)'; ctx.fillRect(0, 0, 320, 180);

      // the fallen hero, with curious zombies
      ctx.save();
      ctx.translate(166, 152);
      ctx.rotate(-Math.PI / 2);
      TLC.drawPerson(ctx, 0, -12, Object.assign({}, TLC.playerLook(), { eyes: 'dead', mouth: 'panic', arms: 'up' }));
      ctx.restore();
      TLC.drawZombie(ctx, 196, 128, t, 1);
      TLC.drawZombie(ctx, 120, 128, t + 0.5, 4, { facing: 1 });
      if (Math.floor(t * 2) % 2) TLC.Font.draw(ctx, '?', 205, 117, { color: C.zombie });

      // GAME OVER drops in
      const drop = Math.min(1, t / 0.45);
      const y = Math.round(-30 + (8 + 30) * (1 - Math.pow(1 - drop, 3)));
      const jx = t < 1.2 && Math.random() < 0.3 ? Math.round(rand(-2, 2)) : 0;
      TLC.Font.draw(ctx, T.gameOverTitle, 160 + jx + 2, y, { scale: 4, color: C.magenta, align: 'center' });
      TLC.Font.draw(ctx, T.gameOverTitle, 160 + jx, y, { scale: 4, color: C.red, align: 'center', outline: C.outline });

      if (t > 0.8) {
        const line = T.survivalChances + ' ' + this.pct() + '%';
        TLC.Font.draw(ctx, line, 160, 42, { scale: 2, color: this.pct() === 0 ? C.red : C.yellow2, align: 'center', outline: C.outline });
      }
      if (t > this.quoteStart) {
        TLC.UI.textPanel(ctx, '“' + T.gameOverQuote + '”', 160, 62, 270,
          { border: C.red, chars: (t - this.quoteStart) * 32 });
      }
      if (t > this.quoteStart + 0.4) {
        const d = this.d;
        TLC.Text.put('go-stats', `${d.meters} m  ·  score ${d.score}  ·  ${Math.floor(d.seconds)} s`, { x: 160, y: 92, w: 300, align: 'center', size: 'm', color: C.cyan });
        if (d.cause) TLC.Text.put('go-cause', 'Cause of death: ' + d.cause.toLowerCase(), { x: 160, y: 106, w: 300, align: 'center', color: C.text2 });
        if (this.newBest && Math.floor(t * 3) % 2) TLC.Text.put('go-best', 'NEW PERSONAL BEST!', { x: 160, y: 160, w: 200, align: 'center', color: C.yellow2, cls: 'caps' });
      }
    }
  };
  function rand(a, b) { return a + Math.random() * (b - a); }
})();
