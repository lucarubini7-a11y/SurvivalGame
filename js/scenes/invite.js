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
      const gap = 8;
      const ws = I.choices.map(c => TLC.UI.buttonWidth(c));
      let x = 160 - (ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1)) / 2;
      this.allButtons = I.choices.map((c, i) => { const b = TLC.UI.button(c, 146, () => this.choose(i), { x: Math.round(x), style: i === 0 ? 'primary' : 'secondary' }); x += ws[i] + gap; b.rot = 0; return b; });
      this.buttons = [];
    },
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
    render(ctx) {
      const t = this.t, X = TLC.Text, I = TLC.config.events.invite;
      // at the emergency exit, door open, daylight
      TLC.Rooms.drawBack(ctx, 'escape', 1260, t);
      TLC.Props.door(ctx, 1440 - 1260, 150, { type: 'exit', open: 1, t });
      const buzz = t > 0.5 && t < 1.3 ? Math.sin(t * 60) * 0.6 : 0;
      TLC.drawShadow(ctx, 150, 150);
      TLC.drawHuman(ctx, 150 + buzz, 150, Object.assign({}, TLC.playerLook(), { pose: 'phone', t, mood: this.answer >= 0 ? 'bored' : 'panic', facing: 1 }));
      TLC.Rooms.drawLight(ctx, 'escape', 1260, t);
      TLC.UI.darken(ctx, 0.5);
      if (t < 0.5) return;
      const k = Math.min(1, (t - 0.5) / 0.3);
      const y0 = 12 - (1 - k) * 30;
      X.put('inv-app', '● ' + I.app + ' · NEW INVITE', { x: 160, y: y0, size: 'xs', align: 'center', cls: 'mono caps fit blk on-lime' });
      X.put('inv-title', I.title, { x: 160, y: y0 + 12, size: 'l', align: 'center', cls: 'head fit blk on-paper shadow-red', rot: -1 });
      if (t > 0.9) {
        const lines = 'When: ' + I.when + '\nWhere: ' + I.where + '\nOrganizer: ' + I.organizer;
        X.put('inv-meta', lines, { x: 160, y: y0 + 40, size: 's', align: 'center', cls: 'mono fit blk on-ink' });
        X.put('inv-body', I.body, { x: 160, y: y0 + 78, w: 260, size: 's', align: 'center', cls: 'body bold fit blk on-paper' });
      }
      if (this.answer >= 0) {
        X.put('inv-answer', I.answers[this.answer], { x: 160, y: 140, size: 'xl', align: 'center', cls: 'stamp', color: this.answer === 2 ? C.red : C.lime, rot: -5 });
      }
      this.buttons.forEach((b, i) => TLC.UI.drawButton(ctx, b, t, TLC.focus === i, TLC.UI.hit(b, TLC.Input.pointer)));
    }
  };
})();
