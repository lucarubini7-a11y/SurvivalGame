/* The special rescue operation: the team arrives with the van and supplies. */
(function () {
  const TLC = window.TLC;
  const C = TLC.C, A = TLC.Art, P = TLC.Props;
  const GROUND = 158;
  const CRATES = ['coffee', 'snack', 'supplies', 'energy'];
  const ease = k => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);

  TLC.scenes.rescue = {
    enter() {
      this.t = 0;
      this.buttons = [];
      this.events = {};
      this.zombies = [230, 258, 288, 312].map((x, i) => ({ x, seed: i, variant: i }));
      this.team = TLC.config.rescueTeam.slice(0, 4).map((m, i) => ({
        look: m.look, exitAt: 2.8 + i * 0.4, x: null, target: 152 + i * 20, crate: CRATES[i % CRATES.length]
      }));
      this.px = 40;
      TLC.FX.clear();
      TLC.Audio.music('calm');
    },
    once(key, at, fn) { if (this.t >= at && !this.events[key]) { this.events[key] = true; fn(); } },
    onAction() { if (this.t > 1) this.leave(); },
    leave() { if (!this.left) { this.left = true; TLC.go('ending'); } },
    vanX() { return -110 + 128 * ease((this.t - 0.9) / 1.6); },

    update(dt) {
      this.t += dt;
      const t = this.t;
      TLC.FX.update(dt);
      this.px = Math.min(128, this.px + 52 * dt);
      this.once('honk1', 0.9, () => TLC.Audio.sfx.honk());
      this.once('honk2', 2.4, () => { TLC.Audio.sfx.honk(); TLC.shake(2, 0.2); });
      this.once('flee', 2.5, () => TLC.Audio.sfx.groan());
      this.once('party', 5.4, () => { TLC.Audio.stopMusic(); TLC.Audio.sfx.fanfare(); TLC.FX.confetti(160, 60, 70); });
      this.once('party2', 6, () => TLC.FX.confetti(90, 70, 40));
      this.once('party3', 6.5, () => TLC.FX.confetti(240, 70, 40));
      this.zombies.forEach(z => { z.x += (t < 2.5 ? -10 : 110) * dt; });
      this.team.forEach(m => {
        if (t < m.exitAt) return;
        if (m.x === null) { m.x = this.vanX() + 60; TLC.Audio.sfx.pop(); }
        if (m.x < m.target) m.x = Math.min(m.target, m.x + 80 * dt);
      });
      if (t >= 9.2) this.leave();
    },

    render(ctx) {
      const t = this.t, X = TLC.Text, T = TLC.config.text;
      if (TLC.portrait) {
        // phones held upright: the same street, framed on the action
        ctx.fillStyle = C.ink; ctx.fillRect(0, 0, 180, 320);
        TLC.UI.artBox(ctx, 92, () => { ctx.translate(-60, 0); TLC.Rooms.setView(320); this.drawStreet(ctx); TLC.Rooms.setView(180); });
        ctx.fillStyle = C.lime; ctx.fillRect(0, 91, 180, 2); ctx.fillRect(0, 272, 180, 2);
        if (t > 0.6 && t < 3) { if (Math.floor(t * 5) % 2 === 0) X.put('banner', T.rescueBanner, { x: 90, y: 40, w: 170, align: 'center', size: 's', cls: 'tape', box: C.lime, rot: -1.5 }); }
        if (t > 5.8) X.put('rs-sup', 'EMERGENCY SUPPLIES: DELIVERED', { x: 90, y: 24, size: 'l', align: 'center', cls: 'head fit blk on-lime shadow-red', rot: -2, chars: (t - 5.8) * 24 });
        return;
      }
      this.drawStreet(ctx);
      if (t > 0.6 && t < 3) TLC.UI.banner(ctx, T.rescueBanner, 22, C.lime, t);
      if (t > 5.8) X.put('rs-sup', 'EMERGENCY SUPPLIES: DELIVERED', { x: 160, y: 30, size: 'xl', align: 'center', cls: 'head fit blk on-lime shadow-red', rot: -2, chars: (t - 5.8) * 24 });
    },

    drawStreet(ctx) {
      const t = this.t, T = TLC.config.text;
      TLC.Rooms.drawBack(ctx, 'street', t * 4, t);
      // the office building we just escaped from
      A.box(ctx, -10, 40, 42, 120, 0, '#2b3240', C.line, 1);
      for (let y = 48; y < 110; y += 14) for (let x = -6; x < 30; x += 12) { ctx.fillStyle = Math.sin(x * y) > 0.3 ? 'rgba(255,207,122,0.6)' : '#141a26'; ctx.fillRect(x, y, 8, 9); }
      P.door(ctx, 4, GROUND, { type: 'exit', open: 1, t });
      const party = t >= 5.4;
      // the van
      const vx = this.vanX(), moving = t > 0.9 && t < 2.5;
      if (t > 0.9) P.van(ctx, vx, GROUND, t, moving, T.vanLabel);
      // zombies (they run away after the honk)
      this.zombies.forEach((z, i) => {
        if (z.x > 360) return;
        const scared = t >= 2.5;
        TLC.drawShadow(ctx, z.x, GROUND);
        TLC.drawZombie(ctx, z.x, GROUND, { t: t + i * 0.3, variant: z.variant, pose: scared ? 'flee' : 'walk', facing: scared ? 1 : -1, seed: i });
        if (scared && t < 3.3) TLC.ctext(ctx, '!', z.x + 3, GROUND - 52, { size: 10, color: C.lime, outline: C.ink });
      });
      // the team
      this.team.forEach((m, i) => {
        if (m.x === null) return;
        const arrived = m.x >= m.target;
        TLC.drawShadow(ctx, m.x, GROUND);
        TLC.drawHuman(ctx, m.x, GROUND, Object.assign({}, m.look, { t: t + i * 0.3, facing: party ? -1 : 1, pose: party ? 'celebrate' : arrived ? 'idle' : 'carry', mood: 'happy' }));
        if (!party && !arrived) P.crate(ctx, m.x + 9, GROUND - 14, m.crate);
        if (arrived || party) P.crate(ctx, m.x + 10, GROUND, m.crate);
      });
      // our hero
      const turned = t >= 2.5;
      TLC.drawShadow(ctx, this.px, GROUND);
      TLC.drawHuman(ctx, this.px, GROUND, Object.assign({}, TLC.playerLook(), {
        t, facing: turned && !party ? -1 : 1,
        pose: party ? 'celebrate' : t < 1.6 ? 'panicrun' : turned ? 'idle' : 'hurt',
        mood: party ? 'happy' : 'panic'
      }));
      if (turned && !party && Math.floor(t * 3) % 2) TLC.ctext(ctx, '?!', this.px, GROUND - 56, { size: 10, color: C.paper, outline: C.ink, align: 'center' });
      TLC.FX.render(ctx);
      TLC.Rooms.drawLight(ctx, 'street', t * 4, t);
    }
  };
})();
