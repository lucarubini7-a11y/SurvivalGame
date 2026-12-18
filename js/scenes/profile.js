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
        this.buttons = [TLC.UI.button(TLC.config.text.readyButton, 152, () => { TLC.newRun(); TLC.go('levelintro', { level: 0 }); })];
        this.onLayout();
        TLC.Audio.sfx.alarm();
      }
    },

    onLayout() { const b = this.buttons[0]; if (b) { b.x = Math.round(TLC.W / 2 - b.w / 2); b.y = TLC.portrait ? 290 : 152; } },

    progress(i) { return Math.max(0, Math.min(1, (this.t - START - i * STEP) / FILL)); },

    render(ctx) {
      if (TLC.portrait) return this.renderPortrait(ctx);
      const t = this.t;
      const P = TLC.config.player;
      const T = TLC.config.text;
      const X = TLC.Text;
      // paper background with halftone and an ink header strip
      ctx.fillStyle = C.paper; ctx.fillRect(0, 0, 320, 180);
      ctx.fillStyle = 'rgba(13,13,13,0.07)';
      for (let y = 16; y < 180; y += 4) for (let x = (y / 4) % 2 ? 2 : 0; x < 320; x += 4) ctx.fillRect(x, y, 1, 1);
      ctx.fillStyle = C.ink; ctx.fillRect(0, 0, 320, 14);
      ctx.fillStyle = C.red; ctx.fillRect(0, 14, 320, 2);
      X.put('p-head', T.profileHeader, { x: 8, y: 3, w: 160, size: 'xs', cls: 'mono caps paper' });
      X.put('p-file', 'FILE #' + String(Math.floor(9000 + (P.name.length * 97) % 999)) + ' // CONFIDENTIAL', { x: 312, y: 3, w: 200, align: 'right', size: 'xs', cls: 'mono caps lime' });

      // ID photo, taped
      ctx.fillStyle = C.ink; ctx.fillRect(15, 26, 68, 68);
      ctx.fillStyle = C.red; ctx.fillRect(13, 24, 68, 68);
      ctx.fillStyle = C.ink; ctx.fillRect(14, 25, 66, 66);
      TLC.Avatar.drawPortrait(ctx, 15, 26, 64, 'panic');
      ctx.fillStyle = 'rgba(198,255,26,0.8)'; ctx.save(); ctx.translate(47, 24); ctx.rotate(-0.08); ctx.fillRect(-14, -3, 28, 6); ctx.restore();
      X.put('p-eotm', T.profileEotm, { x: 47, y: 97, w: 76, align: 'center', size: 's', cls: 'body bold' });
      if (t > 0.4) X.put('p-no', T.profileEotmAnswer, { x: 47, y: 118, size: 'xl', cls: 'stamp', align: 'center', rot: -10 });

      // name + rating
      X.put('p-player', 'PLAYER', { x: 94, y: 21, w: 60, size: 'xs', cls: 'mono caps' });
      X.put('p-name', P.name, { x: 93, y: 29, size: P.name.length > 12 ? 'xl' : 'xxl', cls: 'head fit', rot: 0 });
      X.put('p-rating', 'SURVIVAL RATING', { x: 94, y: 62, w: 80, size: 'xs', cls: 'mono caps' });
      if (Math.floor(t * 3) % 4 !== 0) X.put('p-rating-v', P.survivalRating, { x: 168, y: 58, size: 'l', cls: 'head fit blk on-red', rot: -2 });

      // stats
      this.stats.forEach((s, i) => {
        const y = 78 + i * 13;
        const p = this.progress(i);
        if (this.t < START + i * STEP - 0.15) return;
        X.put('p-l' + i, s.label, { x: 94, y: y - 1, w: 100, size: 's', cls: 'mono caps' });
        const bx = 196;
        if (s.text) {
          X.put('p-v' + i, s.text, { x: bx, y: y - 2, size: 's', cls: 'body bold fit blk on-lime', chars: p * s.text.length, rot: -1 });
          return;
        }
        const v = Math.max(0, Math.min(10, s.value || 0));
        const filled = Math.floor(p * v + 1e-6);
        for (let k = 0; k < 10; k++) {
          const x = bx + k * 8;
          ctx.fillStyle = C.ink; ctx.fillRect(x, y, 7, 9);
          ctx.fillStyle = k < filled ? (v <= 3 ? C.red : C.lime) : C.paper; ctx.fillRect(x + 1, y + 1, 5, 7);
        }
        if (p > 0) X.put('p-n' + i, `${Math.round(p * v)}/10`, { x: 314, y: y - 1, w: 30, align: 'right', size: 's', cls: 'mono', color: v === 0 ? C.red : C.ink });
        if (v === 0 && p >= 1) X.deco('p-circle' + i, TLC.Marks.circle(C.red), { x: 284, y: y - 5, w: 36, rot: -4 });
      });

      if (this.buttons.length) {
        TLC.UI.drawButton(ctx, this.buttons[0], t, true, TLC.UI.hit(this.buttons[0], TLC.Input.pointer));
      } else if (Math.floor(t * 2) % 2) {
        X.put('p-analyzing', T.profileAnalyzing, { x: 160, y: 155, size: 's', cls: 'mono caps fit blk on-ink', align: 'center' });
      }
    },

    /* phones held upright: ID card on top, the stats as a list below */
    renderPortrait(ctx) {
      const t = this.t, P = TLC.config.player, T = TLC.config.text, X = TLC.Text;
      ctx.fillStyle = C.paper; ctx.fillRect(0, 0, 180, 320);
      ctx.fillStyle = 'rgba(13,13,13,0.07)';
      for (let y = 16; y < 320; y += 4) for (let x = (y / 4) % 2 ? 2 : 0; x < 180; x += 4) ctx.fillRect(x, y, 1, 1);
      ctx.fillStyle = C.ink; ctx.fillRect(0, 0, 180, 14);
      ctx.fillStyle = C.red; ctx.fillRect(0, 14, 180, 2);
      X.put('p-head', T.profileHeader, { x: 8, y: 3, w: 140, size: 'xs', cls: 'mono caps paper' });
      // ID photo
      ctx.fillStyle = C.ink; ctx.fillRect(12, 26, 64, 64);
      ctx.fillStyle = C.red; ctx.fillRect(10, 24, 64, 64);
      ctx.fillStyle = C.ink; ctx.fillRect(11, 25, 62, 62);
      TLC.Avatar.drawPortrait(ctx, 12, 26, 60, 'panic');
      ctx.fillStyle = 'rgba(198,255,26,0.8)'; ctx.save(); ctx.translate(42, 24); ctx.rotate(-0.08); ctx.fillRect(-14, -3, 28, 6); ctx.restore();
      X.put('p-player', 'PLAYER', { x: 84, y: 22, w: 60, size: 'xs', cls: 'mono caps' });
      X.put('p-name', P.name, { x: 83, y: 30, size: P.name.length > 7 ? 'l' : 'xl', cls: 'head fit' });
      X.put('p-rating', 'SURVIVAL RATING', { x: 84, y: 56, w: 90, size: 'xs', cls: 'mono caps' });
      if (Math.floor(t * 3) % 4 !== 0) X.put('p-rating-v', P.survivalRating, { x: 84, y: 65, size: 's', cls: 'head fit blk on-red', rot: -2 });
      X.put('p-eotm', T.profileEotm, { x: 12, y: 98, w: 100, size: 's', cls: 'body bold' });
      if (t > 0.4) X.put('p-no', T.profileEotmAnswer, { x: 128, y: 94, size: 'l', cls: 'stamp', align: 'center', rot: -10 });
      ctx.fillStyle = C.ink; ctx.fillRect(10, 114, 160, 1);
      this.stats.forEach((s, i) => {
        const y = 120 + i * 27;
        const p = this.progress(i);
        if (this.t < START + i * STEP - 0.15) return;
        X.put('p-l' + i, s.label, { x: 12, y, w: 150, size: 'xs', cls: 'mono caps' });
        if (s.text) {
          X.put('p-v' + i, s.text, { x: 12, y: y + 9, size: 's', cls: 'body bold fit blk on-lime', chars: p * s.text.length, rot: -1 });
          return;
        }
        const v = Math.max(0, Math.min(10, s.value || 0));
        const filled = Math.floor(p * v + 1e-6);
        for (let k = 0; k < 10; k++) {
          const x = 12 + k * 12;
          ctx.fillStyle = C.ink; ctx.fillRect(x, y + 10, 10, 9);
          ctx.fillStyle = k < filled ? (v <= 3 ? C.red : C.lime) : C.paper; ctx.fillRect(x + 1, y + 11, 8, 7);
        }
        if (p > 0) X.put('p-n' + i, `${Math.round(p * v)}/10`, { x: 170, y: y + 10, w: 30, align: 'right', size: 's', cls: 'mono', color: v === 0 ? C.red : C.ink });
        if (v === 0 && p >= 1) X.deco('p-circle' + i, TLC.Marks.circle(C.red), { x: 140, y: y + 4, w: 36, rot: -4 });
      });
      if (this.buttons.length) TLC.UI.drawButton(ctx, this.buttons[0], t, true, TLC.UI.hit(this.buttons[0], TLC.Input.pointer));
      else if (Math.floor(t * 2) % 2) X.put('p-analyzing', T.profileAnalyzing, { x: 90, y: 294, size: 's', cls: 'mono caps fit blk on-ink', align: 'center' });
    }
  };
})();
