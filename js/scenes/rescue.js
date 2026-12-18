/* 6. The rescue: the team arrives with a van full of supplies */
(function () {
  const TLC = window.TLC;
  const C = TLC.C;
  const GROUND = 152;
  const CRATES = ['coffee', 'pizza', 'energy', 'snacks'];
  const ease = k => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);

  TLC.scenes.rescue = {
    enter() {
      this.t = 0;
      this.buttons = [];
      this.events = {};
      this.zombies = [248, 272, 296].map((x, i) => ({ x, seed: i + 1 }));
      this.team = TLC.config.rescueTeam.slice(0, 4).map((m, i) => ({
        look: m.look, exitAt: 2.7 + i * 0.4, x: null, target: 102 + i * 21, crate: CRATES[i % CRATES.length]
      }));
      TLC.FX.clear();
      TLC.Audio.music('calm');
    },

    once(key, at, fn) { if (this.t >= at && !this.events[key]) { this.events[key] = true; fn(); } },

    onAction() { if (this.t > 1) this.leave(); },
    leave() { if (!this.left) { this.left = true; TLC.go('ending'); } },

    vanX() { return Math.round(-95 + 125 * ease((this.t - 0.5) / 1.7)); },

    update(dt) {
      this.t += dt;
      const t = this.t;
      TLC.FX.update(dt);
      this.once('honk1', 0.6, () => TLC.Audio.sfx.honk());
      this.once('honk2', 2.25, () => { TLC.Audio.sfx.honk(); TLC.shake(2, 0.2); });
      this.once('scared', 2.3, () => TLC.Audio.sfx.pop());
      this.once('party', 5.1, () => {
        TLC.Audio.stopMusic();
        TLC.Audio.sfx.fanfare();
        TLC.FX.confetti(160, 60, 70);
      });
      this.once('party2', 5.8, () => TLC.FX.confetti(90, 70, 40));
      this.once('party3', 6.3, () => TLC.FX.confetti(230, 70, 40));

      if (t > 0.5 && t < 2.2 && Math.random() < dt * 25) {
        TLC.FX.burst(this.vanX() + 4, GROUND - 2, 2, ['#8b9bb4', '#5a6988'], { angle: Math.PI, spread: 0.8, speed: 40, grav: -10, life: 0.5 });
      }
      this.zombies.forEach(z => { z.x += (t < 2.3 ? -8 : 120) * dt; });
      this.team.forEach(m => {
        if (t < m.exitAt) return;
        if (m.x === null) { m.x = this.vanX() + 36; TLC.Audio.sfx.pop(); }
        if (m.x < m.target) m.x = Math.min(m.target, m.x + 90 * dt);
      });
      if (t > 5.1 && Math.random() < dt * 3) TLC.FX.text('♥', 203 + Math.random() * 8, 120, C.red, { vy: -20, life: 1.4 });
      if (t >= 8.8) this.leave();
    },

    render(ctx) {
      const t = this.t;
      const T = TLC.config.text;
      TLC.drawOffice(ctx, 40, t, { alarmStrength: t < 2.3 ? 0.12 : 0 });
      const party = t >= 5.1;
      const hop = (i) => party ? -Math.round(Math.abs(Math.sin(t * 7 + i)) * 5) : 0;

      // van
      const vx = this.vanX();
      const moving = t > 0.5 && t < 2.2;
      if (t > 0.5) {
        if (moving || Math.floor(t * 2) % 2) {
          ctx.fillStyle = 'rgba(255,231,98,0.12)';
          ctx.beginPath(); ctx.moveTo(vx + 75, 138); ctx.lineTo(vx + 140, 126); ctx.lineTo(vx + 140, 152); ctx.lineTo(vx + 75, 142); ctx.fill();
        }
        TLC.drawVan(ctx, vx, GROUND - 32, t, moving, T.vanLabel);
        if (t > 2.6) { ctx.fillStyle = C.outline; ctx.fillRect(vx + 33, GROUND - 31 + 12, 14, 13); }
      }

      // zombies (flee after the honk)
      this.zombies.forEach((z, i) => {
        if (z.x > 340) return;
        const scared = t >= 2.3;
        TLC.drawZombie(ctx, z.x, GROUND - 24, t + i * 0.3, z.seed, scared ? { facing: 1, legs: 'run', arms: 'flail' } : {});
        if (scared && t < 3.2) TLC.Font.draw(ctx, '!', z.x + 5, GROUND - 36, { color: C.yellow2, outline: C.outline });
      });

      // the team
      this.team.forEach((m, i) => {
        if (m.x === null) return;
        const arrived = m.x >= m.target;
        const y = GROUND - 24 + hop(i);
        TLC.drawPerson(ctx, m.x, y, Object.assign({}, m.look, {
          t: t + i * 0.2, facing: 1,
          legs: arrived ? 'stand' : 'run', arms: party ? 'up' : 'carry',
          eyes: party ? 'happy' : 'normal', mouth: 'smile'
        }));
        if (party) TLC.drawCrate(ctx, m.x + 12, GROUND - 9, m.crate);
        else TLC.drawCrate(ctx, m.x + 12, y + 7, m.crate);
      });

      // our hero
      const turned = t >= 2.3;
      TLC.drawPerson(ctx, 196, GROUND - 24 + hop(5), Object.assign({}, TLC.playerLook(), {
        t, facing: turned ? -1 : 1, legs: 'stand',
        arms: party ? 'up' : turned ? 'swing' : 'flail',
        eyes: party ? 'happy' : turned ? 'normal' : 'panic',
        mouth: party ? 'smile' : turned ? 'neutral' : 'panic',
        sweat: !party
      }));
      if (turned && !party && Math.floor(t * 3) % 2) TLC.Font.draw(ctx, '?!', 197, 114, { color: C.cyan, outline: C.outline });

      TLC.FX.render(ctx);

      if (t > 0.4 && t < 2.6) TLC.UI.banner(ctx, T.rescueBanner, 30, C.cyan, t);
      if (t > 5.5) {
        ctx.fillStyle = 'rgba(5,6,13,0.75)'; ctx.fillRect(0, 36, 320, 26);
        TLC.Font.draw(ctx, T.missionSubtitle, 160, 42, { scale: 2, color: C.yellow2, align: 'center', outline: C.outline, chars: (t - 5.5) * 20 });
      }
    }
  };
})();
