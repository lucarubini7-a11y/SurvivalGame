/* 7. MISSION COMPLETED – YOU ARE NOT ALONE */
(function () {
  const TLC = window.TLC;
  const C = TLC.C;

  TLC.scenes.ending = {
    enter() {
      const T = TLC.config.text;
      this.t = 0;
      this.buttons = [];
      TLC.FX.clear();
      TLC.FX.confetti(160, 40, 60);
      TLC.Audio.sfx.fanfare();
      this.score = (TLC.runStats || {}).score || 0;
      this.newHi = TLC.HiScore.submit(this.score);
      if (this.newHi) TLC.Audio.sfx.hiscore();
      this.hi = TLC.HiScore.get();
      this.rank = TLC.Board.record();
      this.musicAt = 2.6;
      this.btns = [
        TLC.UI.button(T.rankingButton, 152, () => TLC.go('ranking', { rank: this.rank })),
        TLC.UI.button(T.playAgain, 152, () => { TLC.newRun(); TLC.go('levelintro', { level: 0 }); }, { style: 'secondary' })
      ];
      this.onLayout();
    },
    onLayout() { if (TLC.portrait) TLC.UI.stack(this.btns, 222); else TLC.UI.row(this.btns, 152, 14); },

    onAction() { if (this.t < 5) this.t = 5; },

    update(dt) {
      this.t += dt;
      TLC.FX.floorY = TLC.portrait ? 310 : 178;
      TLC.FX.update(dt);
      if (this.musicAt && this.t > this.musicAt) { this.musicAt = 0; TLC.Audio.music('calm'); }
      if (Math.random() < dt * 1.2) TLC.FX.confetti(20 + Math.random() * (TLC.W - 40), -4, 12);
      if (this.t > 5 && !this.buttons.length) this.buttons = this.btns;
    },

    render(ctx) {
      if (TLC.portrait) return this.renderPortrait(ctx);
      const t = this.t;
      const T = TLC.config.text;
      // arcade attract screen: black, scanlines, a slow red sunburst, a red rule floor
      this.drawBack(ctx, 320, 180, 160, 92, t);

      // titles
      const X = TLC.Text;
      const pop = Math.min(1, t / 0.4);
      X.put('end-title', T.missionTitle, { x: 160, y: -30 + 34 * pop, size: 'xl', align: 'center', cls: 'head fit blk on-red' });
      const L = T.finalLines || [];
      const styles = [['l', 'on-paper', 0], ['l', 'on-red', 0], ['xl', 'on-paper', 0]];
      L.forEach((line, i) => {
        const at = 0.8 + i * 1.3;
        if (t < at) return;
        const [size, cls, rot] = styles[i % 3];
        X.put('end-l' + i, line, { x: 160, y: 34 + i * 22, w: 300, size, align: 'center', cls: 'head blk fit ' + cls, rot, chars: (t - at) * 40 });
      });
      if (t > 0.8 + L.length * 1.3) {
        X.put('end-sig', T.signature, { x: 286, y: 104, size: 'm', align: 'right', cls: 'head fit blk on-ink' });
        const S = TLC.runStats || {};
        const m = Math.floor((S.time || 0) / 60), sec = String(Math.floor((S.time || 0) % 60)).padStart(2, '0');
        this.scoreLine(X, 160, 117, false);
        X.put('end-stats', `TIME ${m}:${sec} · COFFEES ${S.coffees || 0} · ZOMBIES BONKED ${S.stomps || 0}` + (S.secrets ? ' · SECRETS ' + S.secrets : ''), { x: 160, y: 140, size: 'xs', align: 'center', cls: 'mono fit lime' });
        const names = TLC.config.rescueTeam.map(m => m.name).filter(Boolean);
        if (names.length) X.put('end-names', 'Rescue team: ' + names.join(', '), { x: 160, y: 147, size: 'xs', align: 'center', cls: 'mono fit lime' });
      }

      // the crew, celebrating on both sides of the buttons
      const team = TLC.config.rescueTeam.slice(0, 4);
      const crew = [[team[0], 14], [null, 36], [team[1], 58], [team[2], 262], [team[3], 284]];
      crew.forEach(([m, x], i) => {
        if (i !== 1 && !m) return;
        const look = m ? m.look : TLC.playerLook();
        TLC.drawShadow(ctx, x, 174);
        TLC.drawHuman(ctx, x, 174, Object.assign({}, look, { t: t + i * 0.4, facing: x < 160 ? 1 : -1, pose: 'celebrate', mood: 'happy' }));
      });

      TLC.FX.render(ctx);
      this.buttons.forEach((b, i) => TLC.UI.drawButton(ctx, b, t, TLC.focus === i, TLC.UI.hit(b, TLC.Input.pointer)));
    },

    drawBack(ctx, w, h, cx, cy, t) {
      ctx.fillStyle = C.ink; ctx.fillRect(0, 0, w, h);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 0.12); ctx.fillStyle = 'rgba(229,43,43,0.16)';
      for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 400, Math.sin(a) * 400); ctx.lineTo(Math.cos(a + 0.2) * 400, Math.sin(a + 0.2) * 400); ctx.fill(); }
      ctx.restore();
      ctx.fillStyle = 'rgba(245,245,242,0.05)'; for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);
      ctx.fillStyle = C.red; ctx.fillRect(0, h - 8, w, 1); ctx.fillRect(0, 3, w, 1);
    },

    /* score line: SCORE · HI-SCORE, and a blinking NEW HI-SCORE */
    scoreLine(X, x, y, PT) {
      X.put('end-score', 'SCORE ' + TLC.pad(this.score) + '   HI-SCORE ' + TLC.pad(this.hi), { x, y, size: PT ? 's' : 'm', align: 'center', cls: 'hud-num fit blk on-ink' });
      if (this.newHi && Math.floor(this.t * 3) % 2) X.put('end-newhi', 'NEW HI-SCORE!', { x, y: y + (PT ? 11 : 12), size: 's', align: 'center', cls: 'head fit blk on-red' });
    },

    /* phones held upright: a tall poster */
    renderPortrait(ctx) {
      const t = this.t, T = TLC.config.text, X = TLC.Text;
      this.drawBack(ctx, 180, 320, 90, 120, t);
      const pop = Math.min(1, t / 0.4);
      X.put('end-title', T.missionTitle, { x: 90, y: -30 + 40 * pop, size: 'l', align: 'center', cls: 'head fit blk on-red' });
      const L = T.finalLines || [];
      const styles = [['m', 'on-paper', 0], ['m', 'on-red', 0], ['l', 'on-paper', 0]];
      L.forEach((line, i) => {
        const at = 0.8 + i * 1.3;
        if (t < at) return;
        const [size, cls, rot] = styles[i % 3];
        X.put('end-l' + i, line, { x: 90, y: 38 + i * 40, size, align: 'center', cls: 'head blk fit ' + cls, rot, chars: (t - at) * 40 });
      });
      if (t > 0.8 + L.length * 1.3) {
        X.put('end-sig', T.signature, { x: 170, y: 160, size: 's', align: 'right', cls: 'head fit blk on-ink' });
        const S = TLC.runStats || {};
        const m = Math.floor((S.time || 0) / 60), sec = String(Math.floor((S.time || 0) % 60)).padStart(2, '0');
        this.scoreLine(X, 90, 176, true);
        X.put('end-stats', `TIME ${m}:${sec} · COFFEES ${S.coffees || 0}\nZOMBIES BONKED ${S.stomps || 0}` + (S.secrets ? ' · SECRETS ' + S.secrets : ''), { x: 90, y: 200, size: 'xs', align: 'center', cls: 'mono fit lime' });
        const names = TLC.config.rescueTeam.map(m => m.name).filter(Boolean);
        if (names.length) X.put('end-names', 'Rescue team: ' + names.join(', '), { x: 90, y: 214, size: 'xs', align: 'center', cls: 'mono fit lime' });
      }
      const team = TLC.config.rescueTeam.slice(0, 4);
      const crew = [[team[0], 18], [team[1], 50], [null, 90], [team[2], 130], [team[3], 162]];
      crew.forEach(([m, x], i) => {
        if (i !== 2 && !m) return;
        const look = m ? m.look : TLC.playerLook();
        TLC.drawShadow(ctx, x, 312);
        TLC.drawHuman(ctx, x, 312, Object.assign({}, look, { t: t + i * 0.4, facing: x < 90 ? 1 : -1, pose: 'celebrate', mood: 'happy' }));
      });
      TLC.FX.render(ctx);
      this.buttons.forEach((b, i) => TLC.UI.drawButton(ctx, b, t, TLC.focus === i, TLC.UI.hit(b, TLC.Input.pointer)));
    }
  };
})();
