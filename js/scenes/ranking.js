/* 8. TOP 10 SURVIVORS: the shared arcade high score table.
   Online when the leaderboard is connected; otherwise this browser's own list (OFFLINE). */
(function () {
  const TLC = window.TLC;
  const C = TLC.C;
  const ORD = ['1ST', '2ND', '3RD', '4TH', '5TH', '6TH', '7TH', '8TH', '9TH', '10TH'];

  TLC.scenes.ranking = {
    enter() {
      this.t = 0;
      this.rows = TLC.Board.list();
      this.status = 'loading';      // loading | online | offline
      this.sending = false;
      this.msg = '';
      this.makeButtons();
      this.load();
      TLC.Audio.music('calm');
    },

    /** Can this run still be sent? (a score, not sent yet, and the leaderboard answers) */
    canSend() {
      const S = TLC.runStats || {};
      return this.status === 'online' && S.id && S.score > 0 && !S.sent;
    },

    makeButtons() {
      const T = TLC.config.text;
      this.buttons = [];
      if (this.canSend()) this.buttons.push(TLC.UI.button(T.sendButton, 152, () => this.send()));
      this.buttons.push(
        TLC.UI.button(T.playAgain, 152, () => { TLC.newRun(); TLC.go('levelintro', { level: 0 }); }, { style: this.canSend() ? 'secondary' : 'primary' }),
        TLC.UI.button(T.titleButton, 152, () => TLC.go('title'), { style: 'secondary' })
      );
      TLC.focus = 0;
      this.onLayout();
    },

    load() {
      const me = this;
      TLC.Online.get()
        .then(top => { if (TLC.currentScene() !== 'ranking') return; me.rows = top; me.status = 'online'; me.t = Math.min(me.t, 0.2); me.makeButtons(); })
        .catch(() => { if (TLC.currentScene() !== 'ranking') return; me.status = 'offline'; me.makeButtons(); });
    },

    send() {
      if (this.sending) return;
      this.sending = true;
      TLC.Online.send()
        .then(top => { this.rows = top; this.msg = TLC.config.text.sendDone; TLC.Audio.sfx.hiscore(); })
        .catch(() => { this.msg = ''; this.load(); })
        .finally(() => { this.sending = false; this.makeButtons(); });
    },

    onLayout() { if (TLC.portrait) TLC.UI.stack(this.buttons, 248, 4); else TLC.UI.row(this.buttons, 154, 12); },
    update(dt) { this.t += dt; },

    render(ctx) {
      const T = TLC.config.text, X = TLC.Text, PT = TLC.portrait, t = this.t;
      const W = TLC.W, H = TLC.H, cx = W / 2;
      ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(245,245,242,0.05)'; for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);
      ctx.fillStyle = C.red; ctx.fillRect(0, 3, W, 1); ctx.fillRect(0, H - 8, W, 1);
      X.put('rk-title', T.rankingTitle, { x: cx, y: PT ? 14 : 8, size: PT ? 'm' : 'l', align: 'center', cls: 'pixel fit glitch' });
      const sub = this.status === 'loading' ? T.rankingLoading : this.status === 'offline' ? T.rankingOffline : '';
      if (sub) X.put('rk-sub', sub, { x: cx, y: PT ? 30 : 23, size: 'xs', align: 'center', cls: 'mono caps fit lime' });

      if (!this.rows.length && this.status !== 'loading') {
        X.put('rk-empty', T.rankingEmpty, { x: cx, y: PT ? 130 : 76, size: 's', align: 'center', cls: 'mono caps fit lime' });
      }
      const top = PT ? 44 : 32, step = PT ? 18 : 11;
      const x0 = PT ? 12 : 60, x1 = PT ? 168 : 260;
      const me = (TLC.runStats || {}).id;
      this.rows.slice(0, 10).forEach((r, i) => {
        const y = top + i * step;
        if (t < 0.2 + i * 0.06) return;
        const mine = me && r.id === me;
        if (mine) { ctx.fillStyle = Math.floor(t * 3) % 2 ? C.red : '#5a1a1c'; ctx.fillRect(x0 - 4, y - 2, x1 - x0 + 8, step - 1); }
        else if (i % 2) { ctx.fillStyle = 'rgba(245,245,242,0.06)'; ctx.fillRect(x0 - 4, y - 2, x1 - x0 + 8, step - 1); }
        // the character's head
        const hs = PT ? 14 : 9;
        TLC.Avatar.drawPortrait(ctx, x0 + (PT ? 28 : 26), y - (PT ? 1 : 1.5), hs, 'happy', TLC.Player.look(r.c || 0));
        const cls = mine ? ' blk on-red' : '';
        const sz = PT ? 's' : 'xs';
        X.put('rk-o' + i, ORD[i], { x: x0, y: y + (PT ? 2 : 0), size: sz, cls: 'hud-num fit' + (mine ? '' : i < 3 ? ' red' : '') });
        X.put('rk-n' + i, r.n || '???', { x: x0 + (PT ? 48 : 40), y: y + (PT ? 2 : 0), size: sz, cls: 'hud-num fit' + cls });
        X.put('rk-s' + i, TLC.pad(r.s), { x: x1, y: y + (PT ? 2 : 0), size: sz, align: 'right', cls: 'hud-num fit' + cls });
      });

      // consent line next to SEND SCORE, or the confirmation once sent
      const noteY = PT ? 232 : 144;
      if (this.msg) X.put('rk-msg', this.msg, { x: cx, y: noteY, size: 'xs', align: 'center', cls: 'mono caps fit blk on-red' });
      else if (this.canSend()) X.put('rk-note', T.sendNote, { x: cx, y: noteY, size: 'xs', align: 'center', cls: 'mono fit lime' });
      this.buttons.forEach((b, i) => TLC.UI.drawButton(ctx, b, t, TLC.focus === i, TLC.UI.hit(b, TLC.Input.pointer)));
    }
  };
})();
