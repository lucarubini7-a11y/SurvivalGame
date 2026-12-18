/* 5. WAIT... INCOMING TRANSMISSION */
(function () {
  const TLC = window.TLC;
  const C = TLC.C;
  const CPS = 30;          // typewriter characters per second
  const [noiseC, noiseG] = TLC.makeCanvas(80, 45);

  TLC.scenes.transmission = {
    enter() {
      this.t = 0;
      this.buttons = [];
      const L = TLC.config.text.transmissionLines;
      this.lineStart = [];
      let at = 2.4;
      L.forEach((l, i) => { this.lineStart[i] = at; at += l.length / CPS + 0.5; });
      this.endAt = at;
      this.leaveAt = at + 1.6;
      TLC.Audio.sfx.glitch();
    },

    onAction() {
      if (this.t < 1.2) this.t = 1.2;
      else if (this.t < this.endAt) this.t = this.endAt;
      else this.leave();
    },
    leave() { if (!this.left) { this.left = true; TLC.go('rescue'); } },

    update(dt) {
      const before = this.t;
      this.t += dt;
      if (before < 1.25 && this.t >= 1.25) TLC.Audio.sfx.beep();
      if (before < 1.6 && this.t >= 1.6) TLC.Audio.sfx.beep();
      if (this.t > 2.4 && this.t < this.endAt && Math.random() < dt * 22) TLC.Audio.sfx.type();
      if (this.t >= this.leaveAt) this.leave();
    },

    render(ctx) {
      const t = this.t;
      const T = TLC.config.text;
      // TV static, stronger at the start
      const strength = t < 1.2 ? 1 : Math.max(0.12, 1 - (t - 1.2) * 1.5);
      const img = noiseG.createImageData(80, 45);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.random() * 255 * strength;
        img.data[i] = v * 0.6; img.data[i + 1] = v; img.data[i + 2] = v * 0.7; img.data[i + 3] = 255;
      }
      noiseG.putImageData(img, 0, 0);
      ctx.drawImage(noiseC, 0, 0, 320, 180);
      // rolling bar
      const ry = Math.floor((t * 90) % 220) - 20;
      ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(0, ry, 320, 14);

      if (t < 1.2) {
        if (Math.floor(t * 5) % 2 === 0) {
          TLC.Font.draw(ctx, T.transmissionWait, 160, 72, { scale: 4, color: C.white, align: 'center', outline: C.outline });
        }
        return;
      }

      // terminal
      TLC.UI.panel(ctx, 18, 22, 284, 138, C.zombie, 'rgba(5,12,8,0.92)');
      const on = Math.floor(t * 3) % 2 === 0;
      ctx.fillStyle = on ? C.red : '#5a0020'; ctx.fillRect(28, 32, 6, 6);
      TLC.Font.draw(ctx, T.transmissionTitle, 166, 31, { scale: 1, color: C.zombie, align: 'center' });
      TLC.Font.draw(ctx, T.transmissionTitle, 166, 31, { scale: 1, color: C.lime, align: 'center', chars: Math.max(0, (t - 1.2) * 40) });
      // signal bars
      for (let i = 0; i < 4; i++) {
        const lit = i < 1 + Math.floor(((t * 3) % 4));
        ctx.fillStyle = lit ? C.zombie : '#1f3a20';
        ctx.fillRect(280 + i * 4, 38 - (i + 1) * 2, 3, (i + 1) * 2);
      }
      ctx.fillStyle = C.zombieDark; ctx.fillRect(26, 44, 268, 1);
      TLC.Font.draw(ctx, 'FROM: THE TEAM   TO: ' + TLC.config.player.name, 28, 50, { color: C.zombieShade });

      let y = 64;
      T.transmissionLines.forEach((line, i) => {
        const start = this.lineStart[i];
        if (t < start) return;
        const wrapped = TLC.Font.wrap('> ' + line, 264, TLC.Font.BODY);
        let remaining = (t - start) * CPS;
        wrapped.forEach(w => {
          TLC.Font.draw(ctx, w, 28, y, { color: C.lime, chars: remaining, scale: TLC.Font.BODY });
          remaining -= w.length + 1;
          y += 15;
        });
        y += 6;
      });
      if (Math.floor(t * 3) % 2 === 0) { ctx.fillStyle = C.lime; ctx.fillRect(28, y, 7, 10); }
      if (t > this.endAt && Math.floor(t * 2) % 2) {
        TLC.Font.draw(ctx, 'STAND BY...', 290, 146, { color: C.zombie, align: 'right' });
      }
    }
  };
})();
