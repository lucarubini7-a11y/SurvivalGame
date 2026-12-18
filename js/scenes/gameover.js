/* Game over: a short, ironic beat, then retry from the level's checkpoint. */
(function () {
  const TLC = window.TLC;
  const C = TLC.C;

  TLC.scenes.gameover = {
    enter(d) {
      const T = TLC.config.text;
      this.level = d.level || 0;
      this.cause = d.cause || '';
      this.room = TLC.LEVELS[this.level].room;
      this.t = 0;
      this.buttons = [];
      this.quote = T.gameOverQuotes[Math.floor(Math.random() * T.gameOverQuotes.length)];
      this.lastPct = 100;
      TLC.Audio.stopMusic();
      TLC.Audio.sfx.gameover();
      TLC.shake(4, 0.35);
    },
    onAction() { if (this.t < 2) this.t = 2; },
    pct() { return Math.round(100 * (1 - Math.max(0, Math.min(1, (this.t - 0.7) / 1.1)))); },
    update(dt) {
      this.t += dt;
      const pct = this.pct();
      if (pct !== this.lastPct && this.t > 0.7) { TLC.Audio.sfx.blip(); this.lastPct = pct; }
      if (this.t > 2 && !this.buttons.length) {
        const T = TLC.config.text;
        this.buttons = [
          TLC.UI.button(T.retryButton, 148, () => TLC.go('levelintro', { level: this.level })),
          TLC.UI.button(T.titleButton, 148, () => TLC.go('title'), { style: 'secondary' })
        ];
        this.onLayout();
      }
    },
    onLayout() {
      if (!this.buttons.length) return;
      if (TLC.portrait) TLC.UI.stack(this.buttons, 278); else TLC.UI.row(this.buttons, 148);
    },
    render(ctx) {
      const t = this.t, T = TLC.config.text, X = TLC.Text;
      const PT = TLC.portrait;
      if (PT) { ctx.fillStyle = C.ink; ctx.fillRect(0, 0, 180, 320); ctx.save(); ctx.translate(-70, 120); ctx.beginPath(); ctx.rect(70, 0, 180, 180); ctx.clip(); TLC.Rooms.setView(320); }
      TLC.Rooms.drawBack(ctx, this.room, 300, t);
      // the fallen hero, and two curious zombies
      ctx.save(); ctx.translate(160, 150); ctx.rotate(-Math.PI / 2); ctx.translate(-160, -150);
      TLC.drawHuman(ctx, 160, 154, Object.assign({}, TLC.playerLook(), { pose: 'hurt', mood: 'dead', t: 0 }));
      ctx.restore();
      TLC.drawZombie(ctx, 214, 150, { t, variant: 1, pose: 'idle', facing: -1 });
      TLC.drawZombie(ctx, 112, 150, { t: t + 0.6, variant: 3, pose: 'idle', facing: 1 });
      if (Math.floor(t * 2) % 2) TLC.ctext(ctx, '?', 222, 104, { size: 12, color: C.lime, outline: C.ink });
      TLC.Rooms.drawLight(ctx, this.room, 300, t);
      ctx.fillStyle = 'rgba(13,13,13,0.45)'; ctx.fillRect(0, 0, 320, 180);
      ctx.fillStyle = 'rgba(255,42,31,0.12)'; ctx.fillRect(0, 0, 320, 180);
      if (PT) { ctx.restore(); TLC.Rooms.setView(180); return this.textsPortrait(ctx); }

      const drop = Math.min(1, t / 0.4);
      const y = -40 + 48 * (1 - Math.pow(1 - drop, 3));
      X.put('go-title', T.gameOverTitle, { x: 160, y, size: 'mega', align: 'center', cls: 'head fit blk on-red shadow', rot: -2 });
      if (t > 0.5) X.put('go-sub', T.gameOverSub, { x: 250, y: 46, size: 'm', cls: 'body bold fit blk on-paper', rot: 4 });
      if (t > 0.7) {
        const pct = this.pct();
        X.put('go-label', T.survivalChances, { x: 108, y: 64, size: 's', cls: 'mono caps fit blk on-ink', rot: 1 });
        X.put('go-pct', pct + '%', { x: 196, y: 57, size: 'xl', cls: 'head fit blk ' + (pct === 0 ? 'on-lime shadow-red' : 'on-paper'), rot: -4 });
      }
      if (t > 1.4) {
        TLC.UI.textPanel(ctx, '“' + this.quote + '”', 160, 86, 240, { key: 'go-quote', size: 's', border: C.lime, rot: -1, chars: (t - 1.4) * 40 });
        if (this.cause) X.put('go-cause', 'Cause of death: ' + this.cause.toLowerCase(), { x: 160, y: 112, size: 's', align: 'center', cls: 'mono fit blk on-ink' });
      }
      this.buttons.forEach((b, i) => TLC.UI.drawButton(ctx, b, t, TLC.focus === i, TLC.UI.hit(b, TLC.Input.pointer)));
    },

    textsPortrait(ctx) {
      const t = this.t, T = TLC.config.text, X = TLC.Text;
      const drop = Math.min(1, t / 0.4);
      const y = -40 + 52 * (1 - Math.pow(1 - drop, 3));
      X.put('go-title', T.gameOverTitle, { x: 90, y, size: 'xxl', align: 'center', cls: 'head fit blk on-red shadow', rot: -2 });
      if (t > 0.5) X.put('go-sub', T.gameOverSub, { x: 110, y: 44, size: 's', cls: 'body bold fit blk on-paper', rot: 4 });
      if (t > 0.7) {
        const pct = this.pct();
        X.put('go-label', T.survivalChances, { x: 12, y: 66, size: 'xs', cls: 'mono caps fit blk on-ink', rot: 1 });
        X.put('go-pct', pct + '%', { x: 112, y: 58, size: 'xl', cls: 'head fit blk ' + (pct === 0 ? 'on-lime shadow-red' : 'on-paper'), rot: -4 });
      }
      if (t > 1.4) {
        TLC.UI.textPanel(ctx, '“' + this.quote + '”', 90, 86, 164, { key: 'go-quote', size: 'xs', border: C.lime, rot: -1, chars: (t - 1.4) * 40 });
        if (this.cause) X.put('go-cause', 'Cause of death: ' + this.cause.toLowerCase(), { x: 90, y: 116, size: 'xs', align: 'center', cls: 'mono fit blk on-ink' });
      }
      this.buttons.forEach((b, i) => TLC.UI.drawButton(ctx, b, t, TLC.focus === i, TLC.UI.hit(b, TLC.Input.pointer)));
    }
  };
})();
