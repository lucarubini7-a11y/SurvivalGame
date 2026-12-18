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
      this.buttons = [TLC.UI.button(T.startButton, 134, () => TLC.go('profile'))];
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
      TLC.drawOffice(ctx, t * 12, t, { alarmStrength: 0.12 });

      // the chase on the floor: colleague in panic, zombies behind
      const cx = Math.round(this.chaseX);
      TLC.drawPerson(ctx, cx, 128, Object.assign({}, TLC.playerLook(), { t, legs: 'run', arms: 'flail', eyes: 'panic', mouth: 'panic', sweat: true }));
      TLC.drawZombie(ctx, cx - 34, 128, t, 1, { facing: 1 });
      TLC.drawZombie(ctx, cx - 56, 128, t + 0.4, 4, { facing: 1 });
      TLC.drawZombie(ctx, cx - 75, 128, t + 0.2, 3, { facing: 1 });

      TLC.UI.darken(ctx, 0.35);

      // logo
      const shake = Math.floor(t * 10) % 23 === 0 ? 1 : 0;
      TLC.Font.draw(ctx, T.title1, 160, 6, { scale: 2, color: C.white, align: 'center', outline: C.outline, shadow: C.red });
      TLC.Font.draw(ctx, T.title2, 160 + shake, 23, { scale: 3, color: C.zombie, align: 'center', outline: C.outline, shadow: C.zombieDark });
      // dripping pixels under the logo
      const lw = TLC.Font.width(T.title2, 3), lx = 160 - lw / 2;
      for (let i = 0; i < 9; i++) {
        const dx = lx + 8 + i * (lw - 16) / 8;
        const len = 2 + ((i * 7) % 5) + Math.floor(((t * 3 + i * 0.37) % 1) * 3);
        ctx.fillStyle = C.zombieShade; ctx.fillRect(Math.round(dx), 44, 2, len);
      }

      const sub = T.subtitle + (Math.floor(t * 2) % 2 ? '_' : ' ');
      TLC.Font.draw(ctx, sub, 160 + 3, 56, { color: C.cyan, align: 'center', outline: C.outline });

      TLC.UI.textPanel(ctx, '"' + T.intro + '"', 160, 70, 306, { scale: TLC.Font.BODY, border: C.magenta });

      TLC.UI.drawButton(ctx, this.buttons[0], t, true, TLC.UI.hit(this.buttons[0], TLC.Input.pointer));
    }
  };
})();
