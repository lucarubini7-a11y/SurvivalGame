/* Opening gag: a zombie calls you on the laptop before the workday starts.
   Generic call screen (no app logos) and an original synthesised ringtone. */
(function () {
  const TLC = window.TLC;
  const C = TLC.C;
  const RING_MAX = 9;   // seconds of ringing before he joins anyway

  TLC.scenes.zombiecall = {
    enter() {
      this.t = 0; this.state = 'ring'; this.stT = 0; this.missed = 0; this.ringT = 0;
      TLC.Audio.stopMusic();
      TLC.Audio.ringIntro(true);
      this.buttons = ['video', 'answer', 'decline'].map(kind => ({ kind, x: 0, y: 0, w: 24, h: 24, label: kind, action: () => this.press(kind) }));
      TLC.focus = 1;
      this.onLayout();
    },
    exit() { TLC.Audio.ringIntro(false); },
    onLayout() {
      const PT = TLC.portrait, cx = PT ? 90 : 160, y = PT ? 206 : 128, gap = PT ? 48 : 46;
      this.buttons.forEach((b, i) => { b.x = cx + (i - 1) * gap - 12; b.y = y; });
    },
    onControl(name, down) { if (down && (name === 'action' || name === 'jump')) this.press('answer'); },
    press(kind) {
      if (this.state !== 'ring') return;
      TLC.Audio.ringIntro(false);
      if (kind === 'decline') {
        this.missed++; TLC.Audio.sfx.denied();
        this.state = this.missed >= 2 ? 'gone' : 'missed'; this.stT = 0;
      } else { this.state = 'answered'; this.stT = 0; TLC.Audio.sfx.select(); TLC.Audio.sfx.groan(); TLC.VHS && TLC.VHS.kick(0.5); }
    },
    leave() { if (!this.left) { this.left = true; TLC.go('levelintro', { level: 0 }); } },
    update(dt) {
      this.t += dt; this.stT += dt;
      if (this.state === 'ring') { this.ringT += dt; if (this.ringT > RING_MAX) { this.state = 'auto'; this.stT = 0; TLC.Audio.ringIntro(false); TLC.Audio.sfx.groan(); } }
      if (this.state === 'missed' && this.stT > 1.1) { this.state = 'ring'; this.stT = 0; TLC.Audio.ringIntro(true); }
      if ((this.state === 'answered' || this.state === 'gone' || this.state === 'auto') && this.stT > 2.2) this.leave();
    },

    render(ctx) {
      const t = this.t, PT = TLC.portrait, X = TLC.Text, I = TLC.config.intro;
      const W = TLC.W, H = TLC.H, cx = PT ? 90 : 160, cy = PT ? 120 : 64;
      // the office at night, out of focus behind the call window
      if (PT) { ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, H); TLC.UI.artBox(ctx, 70, () => { TLC.Rooms.drawBack(ctx, 'openspace', 260, t); }); }
      else TLC.Rooms.drawBack(ctx, 'openspace', 260, t);
      TLC.UI.darken(ctx, 0.72);
      // the caller: a zombie face in a round avatar, pulsing while it rings
      const ringing = this.state === 'ring';
      const pulse = ringing ? (t * 1.3) % 1 : 0;
      if (ringing) { ctx.strokeStyle = `rgba(245,245,242,${(1 - pulse) * 0.5})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, 24 + pulse * 12, 0, Math.PI * 2); ctx.stroke(); }
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, 23, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = '#5d6173'; ctx.fillRect(cx - 24, cy - 24, 48, 48);
      ctx.translate(cx - 13, cy + 84); ctx.scale(2.6, 2.6);
      TLC.drawZombie(ctx, 0, 0, { t, variant: 2, pose: this.state === 'answered' || this.state === 'auto' ? 'talk' : 'idle', facing: 1 });
      ctx.restore();
      ctx.strokeStyle = C.paper; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, 23, 0, Math.PI * 2); ctx.stroke();
      // caller line with a generic phone glyph (no app logo)
      const top = cy - 40;
      ctx.fillStyle = C.red; ctx.fillRect(cx - (PT ? 70 : 82), top - 1, 9, 9);
      this.phone(ctx, cx - (PT ? 65.5 : 77.5), top + 3.5, 0.55, 0);
      X.put('zc-caller', I.caller + ' ' + I.calling, { x: cx - (PT ? 58 : 70), y: top - 1, size: PT ? 's' : 'm', cls: 'body bold fit lime' });
      // buttons: video · answer · decline
      if (ringing) {
        this.buttons.forEach((b, i) => {
          const bx = b.x + 12, by = b.y + 12, foc = TLC.focus === i;
          const hov = TLC.UI.hit(b, TLC.Input.pointer);
          ctx.fillStyle = b.kind === 'decline' ? C.red : b.kind === 'answer' ? '#1fa85b' : '#5d6173';
          ctx.beginPath(); ctx.arc(bx, by, 11 + (hov ? 1 : 0), 0, Math.PI * 2); ctx.fill();
          if (foc) { ctx.strokeStyle = C.paper; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(bx, by, 14, 0, Math.PI * 2); ctx.stroke(); }
          if (b.kind === 'video') { ctx.fillStyle = C.paper; ctx.fillRect(bx - 5, by - 3, 7, 6); ctx.beginPath(); ctx.moveTo(bx + 2, by); ctx.lineTo(bx + 5.5, by - 3); ctx.lineTo(bx + 5.5, by + 3); ctx.fill(); }
          else this.phone(ctx, bx, by, 1, b.kind === 'decline' ? 2.36 : 0);
          X.put('zc-l' + i, I.labels[i], { x: bx, y: b.y + 27, size: 'xs', align: 'center', cls: 'mono caps fit lime' });
        });
        X.put('zc-hint', TLC.Input.touchMode ? I.hintTouch : I.hintKeys, { x: cx, y: PT ? 262 : 166, size: 'xs', align: 'center', cls: 'mono caps fit blk on-ink' });
      }
      // what happens next
      const say = (txt, red) => X.put('zc-say', txt, { x: cx, y: PT ? 214 : 132, w: PT ? 168 : 280, size: PT ? 'm' : 'l', align: 'center', cls: 'head fit blk ' + (red ? 'on-red' : 'on-paper'), chars: this.stT * 40 });
      if (this.state === 'answered') say(I.answered, true);
      else if (this.state === 'auto') say(I.auto, true);
      else if (this.state === 'missed') say(I.missed.replace('{n}', this.missed));
      else if (this.state === 'gone') say(I.missed.replace('{n}', this.missed) + ' ' + I.gone, true);
      if (this.missed && ringing) X.put('zc-miss', I.missed.replace('{n}', this.missed), { x: cx, y: top + 13, size: 'xs', align: 'center', cls: 'mono caps fit red' });
    },

    /** A simple handset glyph, drawn (rotate 2.36 = hang up). */
    phone(ctx, x, y, s, rot) {
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(rot);
      ctx.strokeStyle = C.paper; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, 1.5, 5, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      ctx.fillStyle = C.paper; ctx.fillRect(-5.5, -1, 3, 3); ctx.fillRect(2.5, -1, 3, 3);
      ctx.restore();
    }
  };
})();
