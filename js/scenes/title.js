/* 1. Mission briefing / title screen */
(function () {
  const TLC = window.TLC;
  const C = TLC.C;
  TLC.scenes = TLC.scenes || {};

  TLC.scenes.title = {
    enter() {
      const T = TLC.config.text;
      this.t = 0;
      this.buttons = [TLC.UI.button(T.startButton, 114, () => TLC.go('profile'), { x: 20, big: true, minW: 104 })];
      this.onLayout();
      TLC.Audio.music('calm');
    },
    onLayout() {
      const b = this.buttons[0];
      if (TLC.portrait) { b.x = Math.round(90 - b.w / 2); b.y = 274; } else { b.x = Math.round(300 - b.w); b.y = 120; }
    },

    update(dt) {
      this.t += dt;
    },

    /* Key-art title: the chase big and full bleed, the title, one button. Nothing else. */
    render(ctx) {
      const T = TLC.config.text, t = this.t, X = TLC.Text, PT = TLC.portrait;
      const b = this.buttons[0];
      if (PT) {
        ctx.fillStyle = C.ink; ctx.fillRect(0, 0, 180, 320);
        TLC.UI.artBox(ctx, 96, () => this.drawChase(ctx, t, 1.7, -40, 170), 224);
        // fade the art into black under the title and the button
        let g = ctx.createLinearGradient(0, 96, 0, 140); g.addColorStop(0, 'rgba(17,17,17,1)'); g.addColorStop(1, 'rgba(17,17,17,0)');
        ctx.fillStyle = g; ctx.fillRect(0, 96, 180, 44);
        g = ctx.createLinearGradient(0, 250, 0, 320); g.addColorStop(0, 'rgba(17,17,17,0)'); g.addColorStop(1, 'rgba(17,17,17,1)');
        ctx.fillStyle = g; ctx.fillRect(0, 250, 180, 70);
        X.put('ti-1', T.title1, { x: 90, y: 34, size: 'l', align: 'center', cls: 'pixel fit glitch' });
        X.put('ti-2', T.title2, { x: 90, y: 52, size: 'xl', align: 'center', cls: 'pixel fit glitch' });
      } else {
        this.drawChase(ctx, t, 1.55, -10, 176);
        // darken the right side where the title sits
        const g = ctx.createLinearGradient(110, 0, 320, 0); g.addColorStop(0, 'rgba(17,17,17,0)'); g.addColorStop(1, 'rgba(17,17,17,0.85)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, 320, 180);
        X.put('ti-1', T.title1, { x: 300, y: 34, size: 'l', align: 'right', cls: 'pixel fit glitch' });
        X.put('ti-2', T.title2, { x: 300, y: 52, size: 'xl', align: 'right', cls: 'pixel fit glitch' });
      }
      const hi = TLC.HiScore.get();
      if (hi) X.put('ti-hi', 'HI-SCORE ' + TLC.pad(hi), { x: PT ? 90 : 300, y: PT ? 300 : 147, size: 'xs', align: PT ? 'center' : 'right', cls: 'hud-num fit' });
      TLC.UI.drawButton(ctx, b, t, true, TLC.UI.hit(b, TLC.Input.pointer));
    },

    /** The chase, zoomed in: the colleague in panic, three zombies behind. k = zoom, (ox, floor) = placement. */
    drawChase(ctx, t, k, ox, floor) {
      ctx.save();
      ctx.translate(ox, floor - 150 * k); ctx.scale(k, k);
      TLC.Rooms.drawBack(ctx, 'openspace', 120 + t * 34, t);
      // running in place while the office scrolls by: a stable key-art composition
      const cx = 95 + Math.sin(t * 0.9) * 4;
      TLC.drawShadow(ctx, cx, 150);
      TLC.drawHuman(ctx, cx, 150, Object.assign({}, TLC.playerLook(), { pose: 'panicrun', t, mood: 'panic', facing: 1 }));
      [[30, 0, 1], [50, 0.4, 4], [68, 0.2, 3]].forEach(([dx, dt, v]) => { TLC.drawShadow(ctx, cx - dx, 150); TLC.drawZombie(ctx, cx - dx, 150, { t: t + dt, variant: v, pose: 'chase', facing: 1 }); });
      TLC.Rooms.drawLight(ctx, 'openspace', 120 + t * 34, t);
      ctx.restore();
    }
  };
})();
