/* 1. Mission briefing / title screen */
(function () {
  const TLC = window.TLC;
  const C = TLC.C;
  TLC.scenes = TLC.scenes || {};

  TLC.scenes.title = {
    enter() {
      const T = TLC.config.text;
      this.t = 0;
      this.chaseX = -20;
      this.buttons = [TLC.UI.button(T.startButton, 114, () => TLC.go('profile'), { x: 20, big: true })];
      TLC.Audio.music('calm');
    },

    update(dt) {
      this.t += dt;
      this.chaseX += 55 * dt;
      if (this.chaseX > 430) this.chaseX = -30;
    },

    render(ctx) {
      const T = TLC.config.text;
      const t = this.t;
      const cam = t * 14;
      TLC.Rooms.drawBack(ctx, 'openspace', cam, t);
      // the chase on the floor: colleague in panic, zombies behind
      const cx = this.chaseX;
      TLC.drawShadow(ctx, cx, 150);
      TLC.drawHuman(ctx, cx, 150, Object.assign({}, TLC.playerLook(), { pose: 'panicrun', t, mood: 'panic', facing: 1 }));
      [[34, 0, 1], [56, 0.4, 4], [76, 0.2, 3]].forEach(([dx, dt, v]) => { TLC.drawShadow(ctx, cx - dx, 150); TLC.drawZombie(ctx, cx - dx, 150, { t: t + dt, variant: v, pose: 'chase', facing: 1 }); });
      TLC.Rooms.drawLight(ctx, 'openspace', cam, t);
      TLC.UI.darken(ctx, 0.38);

      const X = TLC.Text, M = TLC.Marks;
      const jit = Math.floor(t * 10) % 31 === 0 ? 1 : 0;
      X.put('ti-file', 'CASE FILE #0013 // ' + T.subtitle, { x: 10, y: 16, size: 'xs', cls: 'mono caps fit blk on-lime', rot: -1 });
      X.put('ti-1', T.title1, { x: 16, y: 29, size: 'xl', cls: 'head fit blk on-paper shadow', rot: -3 });
      X.put('ti-2', T.title2, { x: 12 + jit, y: 50, size: 'mega', cls: 'head fit blk on-red shadow', rot: 1.5 });
      X.put('ti-stamp', T.titleStamp, { x: 200, y: 86, size: 'm', cls: 'stamp', color: C.lime, rot: -6 });
      TLC.UI.textPanel(ctx, T.intro, 252, 32, 124, { key: 'intro', size: 's', rot: 2, border: C.red });
      const b = this.buttons[0];
      X.deco('ti-arrow', M.arrowDownLeft(C.lime), { x: b.x + b.w + 6, y: 100, w: 44, rot: 14 });
      X.put('ti-hint', T.startHint, { x: b.x + 2, y: b.y + b.h + 6, size: 'xs', cls: 'mono caps fit blk on-ink' });
      X.put('ti-sticker', T.titleSticker, { x: 262, y: 124, w: 46, size: 'xs', cls: 'sticker', rot: 12 });

      TLC.UI.drawButton(ctx, this.buttons[0], t, true, TLC.UI.hit(this.buttons[0], TLC.Input.pointer));
    }
  };
})();
