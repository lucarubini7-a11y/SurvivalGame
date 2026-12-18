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
      this.onLayout();
      TLC.Audio.music('calm');
    },
    onLayout() {
      const b = this.buttons[0];
      if (TLC.portrait) { b.x = Math.round(90 - b.w / 2); b.y = 268; } else { b.x = 20; b.y = 114; }
    },

    update(dt) {
      this.t += dt;
      this.chaseX += 55 * dt;
      if (this.chaseX > TLC.W + 110) this.chaseX = -30;
    },

    render(ctx) {
      if (TLC.portrait) return this.renderPortrait(ctx);
      const T = TLC.config.text;
      const t = this.t;
      const cam = t * 14;
      this.drawChase(ctx, cam, t, 0);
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
    },

    /* phones held upright: titles on top, the chase below, the big button at the bottom */
    renderPortrait(ctx) {
      const T = TLC.config.text, t = this.t, X = TLC.Text;
      const cam = t * 14;
      ctx.fillStyle = C.ink; ctx.fillRect(0, 0, 180, 320);
      TLC.UI.artBox(ctx, 118, () => { this.drawChase(ctx, cam, t, 180); TLC.UI.darken(ctx, 0.25); }, 202);
      ctx.fillStyle = C.lime; ctx.fillRect(0, 117, 180, 2);
      const jit = Math.floor(t * 10) % 31 === 0 ? 1 : 0;
      X.put('ti-file', 'CASE FILE #0013', { x: 10, y: 12, size: 'xs', cls: 'mono caps fit blk on-lime', rot: -1 });
      X.put('ti-1', T.title1, { x: 12, y: 24, size: 'xl', cls: 'head fit blk on-paper shadow', rot: -3 });
      X.put('ti-2', T.title2, { x: 8 + jit, y: 44, size: 'xxl', cls: 'head fit blk on-red shadow', rot: 1.5 });
      X.put('ti-sub', T.subtitle, { x: 10, y: 80, size: 'xs', cls: 'mono caps fit lime' });
      X.put('ti-stamp', T.titleStamp, { x: 96, y: 26, size: 's', cls: 'stamp', color: C.lime, rot: -8 });
      TLC.UI.textPanel(ctx, T.intro, 90, 126, 160, { key: 'intro', size: 'xs', rot: 1, border: C.red });
      X.put('ti-sticker', T.titleSticker, { x: 134, y: 214, w: 38, size: 'xs', cls: 'sticker', rot: 12 });
      const b = this.buttons[0];
      X.put('ti-hint', T.startHint, { x: 90, y: b.y + b.h + 8, size: 'xs', align: 'center', cls: 'mono caps fit blk on-ink' });
      TLC.UI.drawButton(ctx, b, t, true, TLC.UI.hit(b, TLC.Input.pointer));
    },

    drawChase(ctx, cam, t, h) {
      TLC.Rooms.drawBack(ctx, 'openspace', cam, t);
      // the chase on the floor: colleague in panic, zombies behind
      const cx = this.chaseX;
      TLC.drawShadow(ctx, cx, 150);
      TLC.drawHuman(ctx, cx, 150, Object.assign({}, TLC.playerLook(), { pose: 'panicrun', t, mood: 'panic', facing: 1 }));
      [[34, 0, 1], [56, 0.4, 4], [76, 0.2, 3]].forEach(([dx, dt, v]) => { TLC.drawShadow(ctx, cx - dx, 150); TLC.drawZombie(ctx, cx - dx, 150, { t: t + dt, variant: v, pose: 'chase', facing: 1 }); });
      TLC.Rooms.drawLight(ctx, 'openspace', cam, t);
    }
  };
})();
