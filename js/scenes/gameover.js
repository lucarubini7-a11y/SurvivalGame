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
      const X = TLC.Text;
      TLC.drawOffice(ctx, 0, t, { alarm: false });
      TLC.UI.darken(ctx, 0.72);
      ctx.fillStyle = 'rgba(255,42,31,0.14)'; ctx.fillRect(0, 0, 320, 180);

      // the fallen hero, with curious zombies
      ctx.save();
      ctx.translate(166, 152);
      ctx.rotate(-Math.PI / 2);
      TLC.drawPerson(ctx, 0, -12, Object.assign({}, TLC.playerLook(), { eyes: 'dead', mouth: 'panic', arms: 'up' }));
      ctx.restore();
      TLC.drawZombie(ctx, 196, 128, t, 1);
      TLC.drawZombie(ctx, 120, 128, t + 0.5, 4, { facing: 1 });
      if (Math.floor(t * 2) % 2) TLC.ctext(ctx, '?', 208, 116, { size: 10, color: C.lime, outline: C.ink });

      // GAME OVER slams in
      const drop = Math.min(1, t / 0.45);
      const y = Math.round(-40 + (6 + 40) * (1 - Math.pow(1 - drop, 3)));
      const jx = t < 1.2 && Math.random() < 0.3 ? Math.round(rand(-2, 2)) : 0;
      X.put('go-title', T.gameOverTitle, { x: 160 + jx, y, size: 'mega', cls: 'head fit blk on-red shadow', rot: -2, align: 'center' });

      if (t > 0.8) {
        const pct = this.pct();
        X.put('go-label', T.survivalChances, { x: 112, y: 52, size: 's', cls: 'mono caps fit blk on-ink', rot: 1 });
        X.put('go-pct', pct + '%', { x: 196, y: 44, size: 'xl', cls: 'head fit blk ' + (pct === 0 ? 'on-lime shadow-red' : 'on-paper'), rot: -4 });
      }
      if (t > this.quoteStart) {
        TLC.UI.textPanel(ctx, '“' + T.gameOverQuote + '”', 160, 70, 250,
          { key: 'go-quote', border: C.lime, chars: (t - this.quoteStart) * 32, rot: -1 });
      }
      if (t > this.quoteStart + 0.4) {
        const d = this.d;
        X.put('go-stats', `${d.meters} M  ·  SCORE ${d.score}  ·  ${Math.floor(d.seconds)} S`, { x: 160, y: 104, size: 's', align: 'center', cls: 'mono fit blk on-ink' });
        if (d.cause) X.put('go-cause', 'Cause of death: ' + d.cause.toLowerCase(), { x: 160, y: 117, size: 's', align: 'center', cls: 'body bold fit blk on-paper', rot: 0.5 });
        if (this.newBest) X.put('go-best', 'NEW PERSONAL BEST', { x: 256, y: 150, size: 's', cls: 'stamp', color: C.lime, rot: -8 });
      }
    }
  };
  function rand(a, b) { return a + Math.random() * (b - a); }
})();
