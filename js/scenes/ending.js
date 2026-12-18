/* 7. MISSION COMPLETED – YOU ARE NOT ALONE */
(function () {
  const TLC = window.TLC;
  const C = TLC.C;
  const CRATES = ['coffee', 'pizza', 'energy', 'snacks'];

  TLC.scenes.ending = {
    enter() {
      const T = TLC.config.text;
      this.t = 0;
      this.buttons = [];
      this.stars = Array.from({ length: 40 }, (_, i) => [(i * 73) % 320, (i * 37) % 100, i % 3]);
      TLC.FX.clear();
      TLC.FX.confetti(160, 40, 60);
      TLC.Audio.sfx.fanfare();
      this.musicAt = 2.6;
      const w1 = TLC.Font.width(T.playAgain) + 22, w2 = TLC.Font.width(T.startOver) + 22;
      const x1 = Math.round(160 - (w1 + 14 + w2) / 2);
      this.btns = [
        TLC.UI.button(T.playAgain, 156, () => TLC.go('run'), { x: x1 }),
        TLC.UI.button(T.startOver, 156, () => TLC.go('title'), { x: x1 + w1 + 14, style: 'secondary' })
      ];
    },

    onAction() { if (this.t < 2.2) this.t = 2.2; },

    update(dt) {
      this.t += dt;
      TLC.FX.update(dt);
      if (this.musicAt && this.t > this.musicAt) { this.musicAt = 0; TLC.Audio.music('calm'); }
      if (Math.random() < dt * 1.2) TLC.FX.confetti(30 + Math.random() * 260, -4, 12);
      if (this.t > 2.2 && !this.buttons.length) this.buttons = this.btns;
    },

    render(ctx) {
      const t = this.t;
      const T = TLC.config.text;
      // synthwave sky
      const bands = ['#0b0f1e', '#140f2e', '#1f1240', '#2d1450', '#3e1758', '#55195c', '#701a5c'];
      bands.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(0, i * 16, 320, 16); });
      this.stars.forEach(([x, y, k]) => {
        if ((Math.floor(t * 2) + k) % 3) { ctx.fillStyle = k ? '#c0cbdc' : C.cyan; ctx.fillRect(x, y, 1, 1); }
      });
      // sun
      for (let y = 0; y < 34; y++) {
        if (y > 14 && y % 4 === 0) continue;
        const half = Math.floor(Math.sqrt(34 * 34 - (34 - y) * (34 - y)));
        ctx.fillStyle = y < 12 ? C.yellow2 : y < 24 ? C.yellow : C.orange;
        ctx.fillRect(160 - half, 78 + y, half * 2, 1);
      }
      // grid floor
      ctx.fillStyle = '#1a0b2e'; ctx.fillRect(0, 112, 320, 68);
      ctx.fillStyle = C.magenta; ctx.fillRect(0, 112, 320, 1);
      for (let i = 0; i < 6; i++) {
        const k = ((i + (t * 0.8) % 1) / 6);
        ctx.fillStyle = 'rgba(255,43,214,0.55)'; ctx.fillRect(0, Math.round(112 + k * k * 68), 320, 1);
      }
      ctx.strokeStyle = 'rgba(255,43,214,0.45)'; ctx.lineWidth = 1;
      for (let i = -10; i <= 10; i++) { ctx.beginPath(); ctx.moveTo(160 + i * 10 + 0.5, 112); ctx.lineTo(160 + i * 60 + 0.5, 180); ctx.stroke(); }

      // titles
      const pop = Math.min(1, t / 0.4);
      TLC.Font.draw(ctx, T.missionTitle, 160, Math.round(-24 + 32 * pop), { scale: 3, color: C.zombie, align: 'center', outline: C.outline, shadow: C.zombieDark });
      if (t > 0.6) TLC.Font.draw(ctx, T.missionSubtitle, 160, 36, { scale: 2, color: C.yellow2, align: 'center', outline: C.outline, chars: (t - 0.6) * 24 });
      let y = 56;
      if (t > 1.3) {
        y += TLC.UI.textPanel(ctx, '"' + T.finalMessage + '"', 160, 56, 290, { border: C.magenta, chars: (t - 1.3) * 45 });
        TLC.Font.draw(ctx, T.signature, 300, y + 4, { color: C.magenta, align: 'right', outline: C.outline });
        const names = TLC.config.rescueTeam.map(m => m.name).filter(Boolean);
        if (names.length) TLC.Font.draw(ctx, 'DELIVERED BY: ' + names.join(', '), 20, y + 4, { color: C.cyan, outline: C.outline });
      }

      // the crew, celebrating
      const team = TLC.config.rescueTeam.slice(0, 4);
      const xs = [56, 92, 153, 214, 250];
      const crew = [team[0], team[1], null, team[2], team[3]];
      crew.forEach((m, i) => {
        if (i !== 2 && !m) return;
        const look = m ? m.look : TLC.playerLook();
        const hop = -Math.round(Math.abs(Math.sin(t * 6 + i * 0.9)) * 4);
        const x = xs[i];
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x + 2, 148, 11, 2);
        TLC.drawPerson(ctx, x, 124 + hop, Object.assign({}, look, {
          t: t + i, facing: i < 2 ? 1 : i > 2 ? -1 : 1, legs: 'stand', arms: 'up', eyes: 'happy', mouth: 'smile'
        }));
        if (m) TLC.drawCrate(ctx, i < 2 ? x + 14 : x - 13, 140, CRATES[(i > 2 ? i - 1 : i) % 4]);
      });

      TLC.FX.render(ctx);
      this.buttons.forEach((b, i) => TLC.UI.drawButton(ctx, b, t, TLC.focus === i, TLC.UI.hit(b, TLC.Input.pointer)));
    }
  };
})();
