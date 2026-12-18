/* Cinematic card between levels: LEVEL N — NAME, tagline, objective. */
(function () {
  const TLC = window.TLC;
  const C = TLC.C;

  TLC.scenes.levelintro = {
    enter(d) {
      this.level = d.level || 0;
      this.L = TLC.LEVELS[this.level];
      this.LT = TLC.config.levels[this.level];
      this.t = 0;
      this.buttons = [];
      TLC.Audio.stopMusic();
      TLC.Audio.sfx.whoosh();
    },
    onAction() { if (this.t > 0.6) this.start(); },
    onControl(name, down) { if (down && (name === 'jump' || name === 'action') && this.t > 0.6) this.start(); },
    start() { if (!this.left) { this.left = true; TLC.go('play', { level: this.level }); } },
    update(dt) {
      this.t += dt;
      if (this.t >= 3.6) this.start();
    },
    render(ctx) {
      if (TLC.portrait) return this.renderPortrait(ctx);
      const t = this.t, X = TLC.Text, T = TLC.config.text;
      const cam = 40 + t * 22;
      TLC.Rooms.drawBack(ctx, this.L.room, cam, t);
      TLC.Rooms.drawLight(ctx, this.L.room, cam, t);
      TLC.UI.darken(ctx, 0.45);
      // letterbox
      const bar = 22 * Math.min(1, t / 0.4);
      ctx.fillStyle = '#05060a'; ctx.fillRect(0, 0, 320, bar); ctx.fillRect(0, 180 - bar, 320, bar);
      const k = Math.min(1, t / 0.5), e = 1 - Math.pow(1 - k, 3);
      const dx = (1 - e) * -60;
      X.put('li-n', T.levelLabel + ' ' + (this.level + 1) + ' / ' + TLC.LEVELS.length, { x: 22 + dx, y: 36, size: 's', cls: 'mono caps fit blk on-lime', rot: -2 });
      X.put('li-name', this.LT.name, { x: 18 + dx * 1.4, y: 48, size: 'mega', cls: 'head fit blk on-paper shadow-red', rot: -2 });
      if (t > 0.45) X.put('li-tag', this.LT.tagline, { x: 24, y: 100, size: 'm', cls: 'body bold fit blk on-ink', rot: 0.5, chars: (t - 0.45) * 50 });
      if (t > 0.9) X.put('li-obj', 'OBJECTIVE: ' + this.LT.objective, { x: 24, y: 118, size: 's', cls: 'mono caps fit blk on-red' });
      if (this.level > 0 && t > 0.3) X.put('li-cp', T.checkpoint, { x: 300, y: 32, size: 's', align: 'right', cls: 'stamp', color: C.lime, rot: 6 });
      if (this.level === 0 && t > 1.2) X.put('li-ctl', TLC.Input.touchMode ? T.controlsTouch : T.controlsKeys, { x: 160, y: 164, size: 'xs', align: 'center', cls: 'mono fit paper' });
      else if (t > 1.2 && Math.floor(t * 2) % 2) X.put('li-go', TLC.Input.touchMode ? 'Tap to start' : 'Press Space to start', { x: 160, y: 164, size: 'xs', align: 'center', cls: 'mono caps fit paper' });
    },

    renderPortrait(ctx) {
      const t = this.t, X = TLC.Text, T = TLC.config.text;
      const cam = 40 + t * 22;
      ctx.fillStyle = '#05060a'; ctx.fillRect(0, 0, 180, 320);
      TLC.UI.artBox(ctx, 96, () => {
        TLC.Rooms.drawBack(ctx, this.L.room, cam, t);
        TLC.Rooms.drawLight(ctx, this.L.room, cam, t);
        TLC.UI.darken(ctx, 0.35);
      });
      const k = Math.min(1, t / 0.5), e = 1 - Math.pow(1 - k, 3);
      const dx = (1 - e) * -60;
      X.put('li-n', T.levelLabel + ' ' + (this.level + 1) + ' / ' + TLC.LEVELS.length, { x: 12 + dx, y: 30, size: 's', cls: 'mono caps fit blk on-lime', rot: -2 });
      X.put('li-name', this.LT.name, { x: 10 + dx * 1.4, y: 44, size: 'xxl', cls: 'head fit blk on-paper shadow-red', rot: -2 });
      if (t > 0.45) X.put('li-tag', this.LT.tagline, { x: 12, y: 150, size: 's', cls: 'body bold fit blk on-ink', rot: 0.5, chars: (t - 0.45) * 50 });
      if (t > 0.9) X.put('li-obj', 'OBJECTIVE: ' + this.LT.objective, { x: 12, y: 200, size: 'xs', cls: 'mono caps fit blk on-red' });
      if (this.level > 0 && t > 0.3) X.put('li-cp', T.checkpoint, { x: 168, y: 14, size: 'xs', align: 'right', cls: 'stamp', color: C.lime, rot: 6 });
      if (t > 1.2 && Math.floor(t * 2) % 2) X.put('li-go', 'Tap to start', { x: 90, y: 296, size: 'xs', align: 'center', cls: 'mono caps fit paper' });
    }
  };
})();
