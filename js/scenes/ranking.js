/* 8. TOP 5 SURVIVORS: the best runs (arcade high score table). */
(function () {
  const TLC = window.TLC;
  const C = TLC.C;
  const ORD = ['1ST', '2ND', '3RD', '4TH', '5TH'];

  TLC.scenes.ranking = {
    enter(d) {
      const T = TLC.config.text;
      this.t = 0;
      this.mine = d.rank === undefined ? -1 : d.rank;
      this.rows = TLC.Board.list();
      this.buttons = [
        TLC.UI.button(T.playAgain, 152, () => { TLC.newRun(); TLC.go('levelintro', { level: 0 }); }),
        TLC.UI.button(T.titleButton, 152, () => TLC.go('title'), { style: 'secondary' })
      ];
      this.onLayout();
      TLC.Audio.music('calm');
    },
    onLayout() { if (TLC.portrait) TLC.UI.stack(this.buttons, 268); else TLC.UI.row(this.buttons, 152, 14); },
    update(dt) { this.t += dt; },

    render(ctx) {
      const T = TLC.config.text, X = TLC.Text, PT = TLC.portrait, t = this.t;
      const W = TLC.W, H = TLC.H, cx = W / 2;
      ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(245,245,242,0.05)'; for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);
      ctx.fillStyle = C.red; ctx.fillRect(0, 3, W, 1); ctx.fillRect(0, H - 8, W, 1);
      X.put('rk-title', T.rankingTitle, { x: cx, y: PT ? 22 : 12, size: PT ? 'm' : 'l', align: 'center', cls: 'pixel fit glitch' });

      if (!this.rows.length) {
        X.put('rk-empty', T.rankingEmpty, { x: cx, y: PT ? 140 : 76, size: 's', align: 'center', cls: 'mono caps fit lime' });
      }
      const top = PT ? 56 : 34, step = PT ? 38 : 22;
      const x0 = PT ? 12 : 48, x1 = PT ? 168 : 272;
      this.rows.forEach((r, i) => {
        const y = top + i * step;
        const mine = i === this.mine;
        if (t < 0.25 + i * 0.12) return;
        if (mine) { ctx.fillStyle = Math.floor(t * 3) % 2 ? C.red : '#5a1a1c'; ctx.fillRect(x0 - 4, y - 3, x1 - x0 + 8, PT ? 32 : 19); }
        else { ctx.fillStyle = 'rgba(245,245,242,0.12)'; ctx.fillRect(x0 - 4, y + (PT ? 29 : 16), x1 - x0 + 8, 1); }
        // the character's head, as on the select screen
        TLC.Avatar.drawPortrait(ctx, PT ? x0 + 26 : x0 + 30, y - 1, PT ? 15 : 15, 'happy', TLC.Player.look(r.c || 0));
        const cls = mine ? ' blk on-red' : '';
        X.put('rk-o' + i, ORD[i], { x: x0, y: y + 2, size: 's', cls: 'hud-num fit' + (mine ? '' : ' red') });
        X.put('rk-n' + i, r.n || '???', { x: PT ? x0 + 46 : x0 + 52, y: y + 2, size: 's', cls: 'hud-num fit' + cls });
        X.put('rk-s' + i, TLC.pad(r.s), { x: x1, y: PT ? y + 18 : y + 2, size: 's', align: 'right', cls: 'hud-num fit' + cls });
      });
      this.buttons.forEach((b, i) => TLC.UI.drawButton(ctx, b, t, TLC.focus === i, TLC.UI.hit(b, TLC.Input.pointer)));
    }
  };
})();
