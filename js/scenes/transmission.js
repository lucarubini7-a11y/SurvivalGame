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
        img.data[i] = v; img.data[i + 1] = v * 0.97; img.data[i + 2] = v * 0.9; img.data[i + 3] = 255;
      }
      noiseG.putImageData(img, 0, 0);
      const W = TLC.W, H = TLC.H, PT = TLC.portrait;
      ctx.imageSmoothingEnabled = false; ctx.drawImage(noiseC, 0, 0, W, H); ctx.imageSmoothingEnabled = true;
      // rolling bar
      const ry = Math.floor((t * 90) % (H + 40)) - 20;
      ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(0, ry, W, 14);

      if (t < 1.2) {
        if (Math.floor(t * 5) % 2 === 0) {
          TLC.Text.put('tr-wait', T.transmissionWait, { x: W / 2, y: H / 2 - 28, size: 'mega', align: 'center', cls: 'head fit blk on-lime shadow-red', rot: -3 });
        }
        return;
      }
      if (PT) return this.terminalPortrait(ctx);

      // terminal
      TLC.UI.panel(ctx, 18, 22, 284, 138, C.lime, 'rgba(8,8,8,0.94)');
      ctx.fillStyle = C.red; ctx.fillRect(18, 22, 284, 3);
      const on = Math.floor(t * 3) % 2 === 0;
      ctx.fillStyle = on ? C.red : '#4a0d09'; ctx.fillRect(28, 32, 6, 6);
      TLC.Text.put('tr-title', T.transmissionTitle, { x: 166, y: 28.5, w: 220, align: 'center', color: C.lime, cls: 'mono caps', chars: Math.max(0, (t - 1.2) * 40) });
      // signal bars
      for (let i = 0; i < 4; i++) {
        const lit = i < 1 + Math.floor(((t * 3) % 4));
        ctx.fillStyle = lit ? C.lime : '#2a2a2a';
        ctx.fillRect(280 + i * 4, 38 - (i + 1) * 2, 3, (i + 1) * 2);
      }
      ctx.fillStyle = '#3a3a3a'; ctx.fillRect(26, 44, 268, 1);
      TLC.Text.put('tr-from', 'FROM: THE TEAM    TO: ' + TLC.config.player.name, { x: 28, y: 47.5, w: 260, size: 'xs', color: C.paper2, cls: 'mono caps' });

      // typewriter: every line starts at its own time
      let body = '', chars = 0;
      T.transmissionLines.forEach((line, i) => {
        const l = '> ' + line;
        const sep = i ? '\n\n' : '';
        body += sep + l;
        const start = this.lineStart[i];
        if (t >= start) chars += sep.length + Math.min(l.length, (t - start) * CPS);
      });
      TLC.Text.put('tr-body', body, { x: 28, y: 62, w: 264, size: 'm', color: C.lime, cls: 'mono', chars });
      if (t > this.endAt && Math.floor(t * 2) % 2) {
        TLC.Text.put('tr-standby', 'STAND BY…', { x: 290, y: 142, size: 'xs', align: 'right', cls: 'mono fit blk on-red' });
      }
    },

    terminalPortrait(ctx) {
      const t = this.t, T = TLC.config.text;
      TLC.UI.panel(ctx, 8, 30, 164, 260, C.lime, 'rgba(8,8,8,0.94)');
      ctx.fillStyle = C.red; ctx.fillRect(8, 30, 164, 3);
      const on = Math.floor(t * 3) % 2 === 0;
      ctx.fillStyle = on ? C.red : '#4a0d09'; ctx.fillRect(15, 39, 6, 6);
      for (let i = 0; i < 4; i++) {
        const lit = i < 1 + Math.floor(((t * 3) % 4));
        ctx.fillStyle = lit ? C.lime : '#2a2a2a';
        ctx.fillRect(150 + i * 4, 46 - (i + 1) * 2, 3, (i + 1) * 2);
      }
      TLC.Text.put('tr-title', T.transmissionTitle, { x: 25, y: 37, w: 120, size: 'xs', color: C.lime, cls: 'mono caps', chars: Math.max(0, (t - 1.2) * 40) });
      ctx.fillStyle = '#3a3a3a'; ctx.fillRect(14, 62, 152, 1);
      TLC.Text.put('tr-from', 'FROM: THE TEAM\nTO: ' + TLC.config.player.name, { x: 15, y: 65, w: 150, size: 'xs', color: C.paper2, cls: 'mono caps' });
      let body = '', chars = 0;
      T.transmissionLines.forEach((line, i) => {
        const l = '> ' + line;
        const sep = i ? '\n\n' : '';
        body += sep + l;
        const start = this.lineStart[i];
        if (t >= start) chars += sep.length + Math.min(l.length, (t - start) * CPS);
      });
      TLC.Text.put('tr-body', body, { x: 15, y: 88, w: 152, size: 's', color: C.lime, cls: 'mono', chars });
      if (t > this.endAt && Math.floor(t * 2) % 2) TLC.Text.put('tr-standby', 'STAND BY…', { x: 164, y: 272, size: 'xs', align: 'right', cls: 'mono fit blk on-red' });
    }
  };
})();
