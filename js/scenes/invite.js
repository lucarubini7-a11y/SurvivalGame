/* The twist at the exit: a calendar invite for 18:00. Every answer leads on. */
(function () {
  const TLC = window.TLC;
  const C = TLC.C;

  TLC.scenes.invite = {
    enter() {
      const I = TLC.config.events.invite;
      this.t = 0;
      this.answer = -1;
      TLC.Audio.stopMusic();
      this.allButtons = I.choices.map((c, i) => { const b = TLC.UI.button(c, 146, () => this.choose(i), { style: i === 0 ? 'primary' : 'secondary' }); b.rot = 0; return b; });
      this.onLayout();
      this.buttons = [];
    },
    onLayout() { if (TLC.portrait) TLC.UI.stack(this.allButtons, 126, 5); else TLC.UI.row(this.allButtons, 146, 8); },
    choose(i) {
      if (this.answer >= 0) return;
      this.answer = i; this.answerAt = this.t; this.buttons = [];
      TLC.Audio.sfx.select();
    },
    onControl(name, down) { if (down && name.startsWith('choice')) this.choose(Number(name.slice(6)) - 1); },
    update(dt) {
      const before = this.t;
      this.t += dt;
      if (before < 0.5 && this.t >= 0.5) { TLC.Audio.sfx.ding(); TLC.Audio.sfx.buzz(); }
      if (this.t > 1.4 && this.answer < 0 && !this.buttons.length) this.buttons = this.allButtons;
      if (this.answer >= 0 && this.t > this.answerAt + 1.8 && !this.left) { this.left = true; TLC.go('transmission'); }
    },
    /* in the elevator: doors open, the horde napping on the yellow sofa */
    drawArt(ctx, cam, oy) {
      const t = this.t, OF = TLC.Office, LIFT = 1540, SOFA = 1440;
      TLC.Rooms.drawBack(ctx, 'escape', cam, t);
      OF.lobbyWall(ctx, 1384 - cam, 250);
      OF.sofa(ctx, SOFA - cam, 150, { t });
      for (let i = 0; i < 4; i++) TLC.drawZombie(ctx, SOFA - cam + 10 + i * 12.5, 151, { t: t * 0.4 + i, variant: i, pose: 'sit', facing: 1, seed: i });
      OF.elevator(ctx, LIFT - cam, 150, { t, open: 1, display: 'G', arrow: 'down' });
      const buzz = t > 0.5 && t < 1.3 ? Math.sin(t * 60) * 0.6 : 0;
      TLC.drawHuman(ctx, LIFT + 21 - cam + buzz, 148, Object.assign({}, TLC.playerLook(), { pose: 'phone', t, mood: this.answer >= 0 ? 'bored' : 'panic', facing: -1 }));
      TLC.Rooms.drawLight(ctx, 'escape', cam, t);
    },

    render(ctx) {
      const t = this.t, X = TLC.Text, I = TLC.config.events.invite;
      if (TLC.portrait) return this.renderPortrait(ctx);
      this.drawArt(ctx, 1400, 0);
      TLC.UI.darken(ctx, 0.5);
      if (t < 0.5) return;
      const k = Math.min(1, (t - 0.5) / 0.3);
      const y0 = 12 - (1 - k) * 30;
      X.put('inv-app', '● ' + I.app + ' · NEW INVITE', { x: 160, y: y0, size: 'xs', align: 'center', cls: 'mono caps fit blk on-lime' });
      X.put('inv-title', I.title, { x: 160, y: y0 + 12, size: 'l', align: 'center', cls: 'head fit blk on-paper' });
      if (I.subtitle) X.put('inv-sub', I.subtitle, { x: 160, y: y0 + 29, size: 'xs', align: 'center', cls: 'mono fit red' });
      if (t > 0.9) {
        const lines = 'When: ' + I.when + '\nWhere: ' + I.where + '\nOrganizer: ' + I.organizer;
        X.put('inv-meta', lines, { x: 160, y: y0 + 42, size: 's', align: 'center', cls: 'mono fit blk on-ink' });
        X.put('inv-body', I.body, { x: 160, y: y0 + 78, w: 260, size: 's', align: 'center', cls: 'body bold fit blk on-paper' });
      }
      if (this.answer >= 0) {
        X.put('inv-answer', I.answers[this.answer], { x: 160, y: 140, size: 'xl', align: 'center', cls: 'stamp', color: this.answer === 2 ? C.red : C.lime });
      }
      this.buttons.forEach((b, i) => TLC.UI.drawButton(ctx, b, t, TLC.focus === i, TLC.UI.hit(b, TLC.Input.pointer)));
    },

    renderPortrait(ctx) {
      const t = this.t, X = TLC.Text, I = TLC.config.events.invite;
      ctx.fillStyle = C.ink; ctx.fillRect(0, 0, 180, 320);
      TLC.UI.artBox(ctx, 168, () => { this.drawArt(ctx, 1471, 168); TLC.UI.darken(ctx, 0.3); });
      if (t < 0.5) return;
      const k = Math.min(1, (t - 0.5) / 0.3);
      const y0 = 10 - (1 - k) * 30;
      X.put('inv-app', '● ' + I.app + ' · NEW', { x: 90, y: y0, size: 'xs', align: 'center', cls: 'mono caps fit blk on-lime' });
      X.put('inv-title', I.title, { x: 90, y: y0 + 11, size: 'm', align: 'center', cls: 'head fit blk on-paper' });
      if (I.subtitle) X.put('inv-sub', I.subtitle, { x: 90, y: y0 + 26, w: 170, size: 'xs', align: 'center', cls: 'mono red' });
      if (t > 0.9) {
        const lines = 'When: ' + I.when + '\nWhere: ' + I.where + '\nOrganizer: ' + I.organizer;
        X.put('inv-meta', lines, { x: 90, y: y0 + 50, size: 'xs', align: 'center', cls: 'mono fit blk on-ink' });
        X.put('inv-body', I.body, { x: 90, y: y0 + 90, size: 'xs', align: 'center', cls: 'body bold fit blk on-paper' });
      }
      if (this.answer >= 0) X.put('inv-answer', I.answers[this.answer], { x: 90, y: 140, size: 'l', align: 'center', cls: 'stamp', color: this.answer === 2 ? C.red : C.lime });
      this.buttons.forEach((b, i) => TLC.UI.drawButton(ctx, b, t, TLC.focus === i, TLC.UI.hit(b, TLC.Input.pointer)));
    }
  };
})();
