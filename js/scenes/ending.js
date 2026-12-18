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
      this.musicAt = 2.6;
      const w1 = TLC.UI.buttonWidth(T.playAgain), w2 = TLC.UI.buttonWidth(T.startOver);
      const x1 = Math.round(160 - (w1 + 14 + w2) / 2);
      this.btns = [
        TLC.UI.button(T.playAgain, 152, () => { TLC.newRun(); TLC.go('levelintro', { level: 0 }); }, { x: x1 }),
        TLC.UI.button(T.startOver, 152, () => TLC.go('title'), { x: x1 + w1 + 14, style: 'secondary' })
      ];
    },

    onAction() { if (this.t < 5) this.t = 5; },

    update(dt) {
      this.t += dt;
      TLC.FX.update(dt);
      if (this.musicAt && this.t > this.musicAt) { this.musicAt = 0; TLC.Audio.music('calm'); }
      if (Math.random() < dt * 1.2) TLC.FX.confetti(30 + Math.random() * 260, -4, 12);
      if (this.t > 5 && !this.buttons.length) this.buttons = this.btns;
    },

    render(ctx) {
      const t = this.t;
      const T = TLC.config.text;
      // photocopied poster: paper, halftone, a lime burst and a red slash
      ctx.fillStyle = C.paper; ctx.fillRect(0, 0, 320, 180);
      ctx.fillStyle = 'rgba(13,13,13,0.13)';
      for (let y = 2; y < 172; y += 5) for (let x = (y % 10) ? 2 : 4.5; x < 320; x += 5) ctx.fillRect(x, y, 1.2, 1.2);
      ctx.save();
      ctx.translate(160, 92);
      ctx.rotate(t * 0.15);
      ctx.fillStyle = C.lime;
      ctx.beginPath();
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * Math.PI * 2, r = i % 2 ? 70 : 150;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.7);
      }
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.translate(160, 136);
      ctx.rotate(-0.12);
      ctx.fillStyle = C.red; ctx.fillRect(-200, -9, 400, 18);
      ctx.fillStyle = C.ink;
      for (let x = -200; x < 200; x += 14) ctx.fillRect(x, -9, 6, 2);
      ctx.restore();
      // floor
      ctx.fillStyle = C.ink; ctx.fillRect(0, 174, 320, 6);
      ctx.fillStyle = C.lime; ctx.fillRect(0, 174, 320, 1);

      // titles
      const X = TLC.Text;
      const pop = Math.min(1, t / 0.4);
      X.put('end-title', T.missionTitle, { x: 160, y: -30 + 34 * pop, size: 'xl', align: 'center', cls: 'head fit blk on-ink shadow-red', rot: -2 });
      const L = T.finalLines || [];
      const styles = [['l', 'on-paper shadow', -1], ['l', 'on-red shadow', 1], ['xl', 'on-lime shadow-red', -2]];
      L.forEach((line, i) => {
        const at = 0.8 + i * 1.3;
        if (t < at) return;
        const [size, cls, rot] = styles[i % 3];
        X.put('end-l' + i, line, { x: 160, y: 34 + i * 22, w: 300, size, align: 'center', cls: 'head blk fit ' + cls, rot, chars: (t - at) * 40 });
      });
      if (t > 0.8 + L.length * 1.3) {
        X.put('end-sig', T.signature, { x: 286, y: 104, size: 'm', align: 'right', cls: 'head fit blk on-ink', rot: -3 });
        const S = TLC.runStats || {};
        const m = Math.floor((S.time || 0) / 60), sec = String(Math.floor((S.time || 0) % 60)).padStart(2, '0');
        X.put('end-stats', `TIME ${m}:${sec} · COFFEES ${S.coffees || 0} · ZOMBIES BONKED ${S.stomps || 0}`, { x: 160, y: 120, size: 'xs', align: 'center', cls: 'mono fit blk on-paper' });
        const names = TLC.config.rescueTeam.map(m => m.name).filter(Boolean);
        if (names.length) X.put('end-names', 'Rescue team: ' + names.join(', '), { x: 160, y: 130, size: 'xs', align: 'center', cls: 'mono fit blk on-ink' });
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
    }
  };
})();
