/* 3. Gameplay – Office Apocalypse endless runner */
(function () {
  const TLC = window.TLC;
  const C = TLC.C;

  const GROUND = 152;           // y of the floor
  const GRAVITY = 980;
  const JUMP_V = 330;           // first jump  -> ~55 px high
  const JUMP2_V = 290;          // double jump -> ~98 px max
  const JUMP_CUT = 140;         // releasing early makes a shorter hop
  const PX_PER_METER = 10;

  // size and hitbox (x, y, w, h) relative to the sprite's top-left corner
  const OBST = {
    zombie:   { w: 14, h: 24, hb: [3, 3, 8, 21], extra: 22 },
    chair:    { w: 15, h: 16, hb: [2, 1, 11, 15], extra: 30 },
    box:      { w: 12, h: 10, hb: [1, 1, 10, 9], extra: 0 },
    boxTall:  { w: 12, h: 19, hb: [1, 1, 10, 18], extra: 0 },
    cables:   { w: 18, h: 5, hb: [1, 2, 16, 3], extra: 0 },
    desk:     { w: 30, h: 18, hb: [1, 1, 28, 17], extra: 0 },
    meeting:  { w: 44, h: 28, hb: [1, 1, 42, 27], extra: 0 },
    allhands: { w: 110, h: 110, hb: [0, 0, 110, 110], extra: 0 }
  };
  const PLAYER_HB = [3, 3, 8, 20];

  const rand = (a, b) => a + Math.random() * (b - a);
  const lerp = (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k));
  function pickWeighted(entries) {
    const total = entries.reduce((s, e) => s + e[1], 0);
    let r = Math.random() * total;
    for (const [k, w] of entries) { r -= w; if (r <= 0) return k; }
    return entries[entries.length - 1][0];
  }
  function overlap(a, b) { return a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1]; }

  const scene = {
    enter() {
      const D = TLC.config.difficulty;
      this.t = 0;              // seconds since RUN!
      this.anim = 0;           // free-running animation clock
      this.phase = 'ready';
      this.readyT = 0;
      this.dist = 0;
      this.score = 0;
      this.bonus = 0;
      this.speed = D.startSpeed;
      this.lives = D.lives;
      this.player = { x: 46, y: GROUND, vy: 0, onGround: true, jumps: 0, invuln: 0, shield: 0, hurtT: 0 };
      this.obstacles = [];
      this.items = [];
      this.nextSpawn = 240;
      this.lastLaptop = -99;
      this.quip = null;
      this.quipTimer = 3.5;
      this.quipBag = [];
      this.banner = null;
      this.hordeAnnounced = false;
      this.allHandsSpawned = false;
      this.cause = '';
      this.dyingT = 0;
      this.buttons = [];
      this.hintT = 0;
      TLC.FX.clear();
      TLC.Audio.music('run');
    },

    /* ---------------- input ---------------- */
    onAction() {
      if (this.phase !== 'play' && this.phase !== 'ready') return;
      const p = this.player;
      if (p.onGround) {
        p.vy = -JUMP_V; p.onGround = false; p.jumps = 1;
        TLC.Audio.sfx.jump();
        TLC.FX.burst(p.x + 7, GROUND, 5, ['#b9b2a3', '#f1ede4'], { speed: 30, up: 10, grav: 60, life: 0.35 });
      } else if (p.jumps < 2 && TLC.config.difficulty.doubleJump) {
        p.vy = -JUMP2_V; p.jumps = 2;
        TLC.Audio.sfx.djump();
        TLC.FX.burst(p.x + 7, p.y - 2, 8, [C.lime, C.paper], { speed: 50, grav: 0, life: 0.3 });
      }
    },
    onRelease() {
      const p = this.player;
      if (!p.onGround && p.vy < -JUMP_CUT) p.vy = -JUMP_CUT;
    },

    /* ---------------- helpers ---------------- */
    say(text, dur) { this.quip = { text, t: 0, dur: Math.max(dur || 0, 2.6 + text.length / 16) }; },
    nextQuip() {
      const Q = TLC.config.quips;
      if (!this.quipBag.length) this.quipBag = Q.map((_, i) => i).sort(() => Math.random() - 0.5);
      return Q[this.quipBag.pop()];
    },
    showBanner(text, color, dur = 2.2) { this.banner = { text, color, t: 0, dur }; },

    spawnObstacle() {
      const D = TLC.config.difficulty;
      const O = TLC.config.obstacles;
      const horde = D.hordeAt && this.t >= D.hordeAt;
      const entries = Object.keys(O).filter(k => this.t >= (O[k].from || 0) && O[k].weight > 0)
        .map(k => [k, O[k].weight * (horde && k === 'zombie' ? 2.5 : 1)]);
      let type = pickWeighted(entries);
      let def = OBST[type];
      const o = { type, x: 330, seed: Math.floor(Math.random() * 6), hit: false };
      if (type === 'box' && Math.random() < 0.4 && this.t > 6) { o.tall = true; def = OBST.boxTall; }
      o.def = def;
      o.y = GROUND - def.h;
      this.obstacles.push(o);
      // a second zombie right behind during the horde
      let extraW = 0;
      if (type === 'zombie' && horde && Math.random() < 0.45) {
        this.obstacles.push({ type: 'zombie', x: 330 + 16, y: GROUND - 24, seed: (o.seed + 3) % 6, def: OBST.zombie, hit: false });
        extraW = 16;
      }
      if (type === 'meeting') {
        this.showBanner(TLC.config.text.meetingBanner, C.lime, 2);
        this.say(TLC.config.meetingQuip, 3);
        TLC.Audio.sfx.alarm();
      }
      // gap until the next obstacle: always long enough to land and jump again
      const k = this.t / D.rampSeconds;
      const minG = lerp(190, 125, k), maxG = lerp(320, 215, k);
      let gap = Math.max(this.speed * 0.95, rand(minG, maxG));
      if (type === 'zombie' || type === 'chair') gap *= 1.15;   // they move towards you
      this.nextSpawn = this.dist + def.w + extraW + gap;

      // maybe a bonus item in the middle of the gap
      if (Math.random() < 0.6) this.spawnItem(330 + def.w + extraW + gap * 0.5);
    },

    spawnItem(x) {
      const I = TLC.config.collectibles;
      const entries = Object.keys(I).filter(k => k !== 'laptop' || (this.t > 8 && this.t - this.lastLaptop > 14))
        .map(k => [k, I[k].weight]);
      const type = pickWeighted(entries);
      if (type === 'laptop') this.lastLaptop = this.t;
      const [w, h] = TLC.ITEM_SIZE[type];
      const heights = [14, 30, 48];
      const lift = heights[Math.floor(Math.random() * heights.length)];
      this.items.push({ type, x, y: GROUND - lift - h, w, h, phase: Math.random() * 6 });
    },

    hurt(o) {
      const p = this.player;
      const D = TLC.config.difficulty;
      if (o.type === 'allhands') {
        this.lives = 0;
        this.cause = 'THE ALL-HANDS MEETING';
        this.say(TLC.config.text.allHandsQuip, 4);
      } else {
        this.lives--;
        this.cause = (TLC.config.obstacles[o.type] || {}).label || o.type.toUpperCase();
        if (this.lives > 0) this.say(TLC.config.hitQuips[Math.floor(Math.random() * TLC.config.hitQuips.length)], 2.4);
      }
      o.hit = true;
      o.knock = { vx: 90, vy: -160, rot: 0 };
      p.invuln = D.invulnSeconds;
      p.hurtT = 0.35;
      TLC.Audio.sfx.hit();
      TLC.shake(4, 0.3);
      TLC.flash('#ff004d', 0.15);
      TLC.FX.burst(p.x + 7, p.y - 12, 18, [C.red, C.ink, C.paper, C.red], { speed: 120, life: 0.6 });
      if (this.lives <= 0) {
        this.phase = 'dying';
        this.dyingT = 0;
        p.vy = -220; p.onGround = false;
        TLC.Audio.stopMusic();
      }
    },

    /* ---------------- update ---------------- */
    update(dt) {
      const D = TLC.config.difficulty;
      const p = this.player;
      this.anim += dt;
      TLC.FX.update(dt);

      if (this.phase === 'ready') {
        const before = this.readyT;
        this.readyT += dt;
        if (before === 0) TLC.Audio.sfx.countdown(false);
        if (before < 0.9 && this.readyT >= 0.9) TLC.Audio.sfx.countdown(true);
        if (this.readyT >= 1.5) this.phase = 'play';
        this.updatePlayer(dt);
        return;
      }

      if (this.phase === 'dying') {
        this.dyingT += dt;
        this.speed *= Math.pow(0.15, dt);
        this.dist += this.speed * dt;
        p.vy += GRAVITY * dt; p.y += p.vy * dt;
        if (p.y > GROUND) { p.y = GROUND; p.vy = 0; }
        this.moveWorld(dt);
        if (this.dyingT > 2) {
          TLC.go('gameover', {
            score: Math.floor(this.score), meters: Math.floor(this.dist / PX_PER_METER),
            seconds: this.t, cause: this.cause
          });
          this.phase = 'done';
        }
        return;
      }
      if (this.phase !== 'play') return;

      this.t += dt;
      this.hintT += dt;
      this.speed = lerp(D.startSpeed, D.maxSpeed, this.t / D.rampSeconds);
      this.dist += this.speed * dt;
      this.score = this.dist / PX_PER_METER + this.bonus;

      // events
      if (D.hordeAt && !this.hordeAnnounced && this.t >= D.hordeAt) {
        this.hordeAnnounced = true;
        this.showBanner(TLC.config.text.hordeBanner, C.zombie, 2.5);
        TLC.Audio.sfx.alarm();
      }
      const allHands = D.allHandsAt > 0;
      const warnAt = D.allHandsAt - 3.5;
      if (allHands && this.t >= warnAt && !this.allHandsWarned) {
        this.allHandsWarned = true;
        this.showBanner(TLC.config.text.allHandsWarning, C.red, 4.2);
        TLC.Audio.sfx.alarm();
      }
      if (allHands && this.t >= D.allHandsAt && !this.allHandsSpawned) {
        this.allHandsSpawned = true;
        this.obstacles.push({ type: 'allhands', x: 330, y: GROUND - 110, def: OBST.allhands, hit: false, seed: 0 });
      }
      const spawning = !allHands || this.t < warnAt - 0.6;
      if (spawning && this.dist >= this.nextSpawn) this.spawnObstacle();

      // jokes
      this.quipTimer -= dt;
      if (this.quipTimer <= 0) { this.say(this.nextQuip()); this.quipTimer = D.quipEverySeconds; }
      if (this.quip) { this.quip.t += dt; if (this.quip.t > this.quip.dur) this.quip = null; }
      if (this.banner) { this.banner.t += dt; if (this.banner.t > this.banner.dur) this.banner = null; }

      this.updatePlayer(dt);
      this.moveWorld(dt);
      this.collide();

      // speed lines + running dust
      if (p.onGround && Math.random() < dt * 14) {
        TLC.FX.burst(p.x + 2, GROUND - 1, 1, ['#6b665c'], { angle: Math.PI, spread: 0.6, speed: 30, grav: -20, life: 0.3 });
      }
    },

    updatePlayer(dt) {
      const p = this.player;
      if (p.invuln > 0) p.invuln -= dt;
      if (p.shield > 0) p.shield -= dt;
      if (p.hurtT > 0) p.hurtT -= dt;
      if (!p.onGround) {
        p.vy += GRAVITY * dt;
        p.y += p.vy * dt;
        if (p.y >= GROUND) {
          p.y = GROUND; p.vy = 0; p.onGround = true; p.jumps = 0;
          TLC.Audio.sfx.land();
          TLC.FX.burst(p.x + 7, GROUND, 4, ['#b9b2a3'], { speed: 25, up: 15, grav: 80, life: 0.3 });
        }
      }
    },

    moveWorld(dt) {
      for (let i = this.obstacles.length - 1; i >= 0; i--) {
        const o = this.obstacles[i];
        if (o.knock) {
          o.knock.vy += GRAVITY * dt;
          o.x += (o.knock.vx - this.speed) * dt;
          o.y += o.knock.vy * dt;
          if (o.y > 200) { this.obstacles.splice(i, 1); continue; }
        } else {
          o.x -= (this.speed + (o.def.extra || 0)) * dt;
        }
        if (o.x + o.def.w < -40) this.obstacles.splice(i, 1);
      }
      for (let i = this.items.length - 1; i >= 0; i--) {
        const it = this.items[i];
        it.x -= this.speed * dt;
        if (it.x + it.w < -10) this.items.splice(i, 1);
      }
    },

    playerBox() {
      const p = this.player;
      return [p.x + PLAYER_HB[0], p.y - 24 + PLAYER_HB[1], PLAYER_HB[2], PLAYER_HB[3]];
    },

    collide() {
      const p = this.player;
      const pb = this.playerBox();
      for (const o of this.obstacles) {
        if (o.hit || o.knock) continue;
        const hb = o.def.hb;
        if (!overlap(pb, [o.x + hb[0], o.y + hb[1], hb[2], hb[3]])) continue;
        if (o.type === 'allhands') { this.hurt(o); return; }
        if (p.shield > 0) {
          o.hit = true; o.knock = { vx: 160, vy: -220 };
          this.bonus += 5;
          TLC.FX.text('BONK! +5', o.x + 8, o.y - 6, C.lime);
          TLC.Audio.sfx.bonk();
          continue;
        }
        if (p.invuln > 0) continue;
        this.hurt(o);
        if (this.phase !== 'play') return;
      }
      const I = TLC.config.collectibles;
      for (let i = this.items.length - 1; i >= 0; i--) {
        const it = this.items[i];
        const bob = Math.round(Math.sin(this.anim * 4 + it.phase) * 2);
        if (!overlap([pb[0] - 2, pb[1] - 2, pb[2] + 4, pb[3] + 4], [it.x, it.y + bob, it.w, it.h])) continue;
        this.items.splice(i, 1);
        const def = I[it.type];
        this.bonus += def.points;
        TLC.FX.text('+' + def.points, it.x + it.w / 2, it.y - 4, C.lime);
        TLC.FX.burst(it.x + it.w / 2, it.y + it.h / 2, 10, [C.lime, C.paper, C.ink], { speed: 60, grav: 40, life: 0.45 });
        if (it.type === 'laptop') {
          p.shield = def.shieldSeconds || 5;
          TLC.Audio.sfx.shield();
          this.showBanner(TLC.config.text.shieldBanner, C.lime, 2);
        } else {
          TLC.Audio.sfx.coin(def.points);
          if (it.type === 'coffee' && Math.random() < 0.3 && !this.quip) this.say(TLC.config.coffeeQuip, 2.4);
        }
      }
    },

    /* ---------------- render ---------------- */
    render(ctx) {
      const p = this.player;
      const t = this.anim;
      TLC.drawOffice(ctx, this.dist, t, { alarmStrength: this.t > (TLC.config.difficulty.hordeAt || 999) ? 0.16 : 0.08 });

      // speed lines when fast
      if (this.speed > 170) {
        ctx.fillStyle = 'rgba(255,255,255,0.10)';
        for (let i = 0; i < 6; i++) {
          const y = 20 + ((i * 37) % 120);
          const x = 320 - ((t * 600 + i * 97) % 380);
          ctx.fillRect(Math.round(x), y, 24, 1);
        }
      }

      // items
      for (const it of this.items) {
        const bob = Math.round(Math.sin(t * 4 + it.phase) * 2);
        // lime sticker behind every bonus: good stuff is always lime
        const cx = Math.round(it.x + it.w / 2), cy = Math.round(it.y + bob + it.h / 2);
        const rad = Math.max(it.w, it.h) / 2 + 3 + (Math.floor(t * 4 + it.phase) % 2);
        ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(cx + 1, cy + 1, rad + 1, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = C.lime; ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill();
        TLC.drawItem(ctx, it.type, it.x, it.y + bob, t + it.phase);
      }

      // obstacles (with a soft shadow)
      for (const o of this.obstacles) {
        if (!o.knock) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(Math.round(o.x) + 1, GROUND, o.def.w - 2, 2); }
        TLC.drawObstacle(ctx, o, t);
      }

      // player
      const blink = p.invuln > 0 && Math.floor(p.invuln * 14) % 2 === 0;
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      const shadowW = Math.max(4, 12 - Math.round((GROUND - p.y) / 8));
      ctx.fillRect(Math.round(p.x + 7 - shadowW / 2), GROUND, shadowW, 2);
      if (!blink || this.phase === 'dying') {
        const dying = this.phase === 'dying' || this.phase === 'done';
        TLC.drawPerson(ctx, p.x, p.y - 24, Object.assign({}, TLC.playerLook(), {
          t, legs: dying ? 'stand' : p.onGround ? 'run' : 'jump',
          arms: dying ? 'up' : p.hurtT > 0 ? 'up' : 'flail',
          eyes: dying ? 'dead' : 'panic', mouth: 'panic', sweat: !dying
        }));
      }
      if (p.shield > 0) {
        const on = p.shield > 1.2 || Math.floor(p.shield * 10) % 2;
        if (on) {
          ctx.strokeStyle = Math.floor(t * 8) % 2 ? C.lime : C.paper;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(Math.round(p.x + 7) + 0.5, Math.round(p.y - 12) + 0.5, 16, 0, Math.PI * 2); ctx.stroke();
        }
      }

      TLC.FX.render(ctx);
      this.renderHUD(ctx);

      // countdown
      if (this.phase === 'ready') {
        const T = TLC.config.text;
        const txt = this.readyT < 0.9 ? T.ready : T.go;
        TLC.Text.put('countdown', txt, { x: 160, y: 46, size: 'mega', align: 'center', cls: 'head fit blk shadow ' + (this.readyT < 0.9 ? 'on-paper' : 'on-red'), rot: this.readyT < 0.9 ? -3 : 3 });
      }
      if ((this.phase === 'ready' || this.hintT < 4) && Math.floor(t * 2.5) % 2 === 0) {
        TLC.Text.put('hint', TLC.config.text.controlsHint, { x: 160, y: 104, size: 's', align: 'center', cls: 'mono fit blk on-lime shadow', rot: -1 });
      }
    },

    renderHUD(ctx) {
      const D = TLC.config.difficulty;
      const t = this.anim;
      ctx.fillStyle = C.ink; ctx.fillRect(0, 12, 320, 14);
      for (let i = 0; i < D.lives; i++) TLC.drawHeart(ctx, 4 + i * 9, 15, i < this.lives);
      if (this.player.shield > 0) {
        ctx.fillStyle = C.outline; ctx.fillRect(4 + D.lives * 9 + 2, 17, 32, 4);
        ctx.fillStyle = C.lime; ctx.fillRect(4 + D.lives * 9 + 3, 18, Math.round(30 * this.player.shield / 5), 2);
      }
      const score = String(Math.floor(this.score)).padStart(5, '0');
      TLC.Text.put('hud-score', 'SCORE ' + score, { x: 316, y: 14, w: 100, align: 'right', size: 's', color: C.lime, cls: 'mono' });
      TLC.Text.put('hud-dist', Math.floor(this.dist / PX_PER_METER) + ' m', { x: 160, y: 14, w: 80, align: 'center', size: 's', color: C.paper, cls: 'mono' });

      if (this.banner && this.phase === 'play') TLC.UI.banner(ctx, this.banner.text, 30, this.banner.color, this.banner.t);
      if (this.quip) {
        const q = this.quip;
        const y = this.banner ? 46 : 31;
        TLC.UI.textPanel(ctx, '“' + q.text + '”', 160, y, 250, { key: 'quip', border: C.red, chars: q.t * 75, size: 'm', rot: -1 });
      }
      void t;
    }
  };

  TLC.scenes.run = scene;
  TLC.RUN_CONST = { GROUND, GRAVITY, JUMP_V, JUMP2_V, OBST };
})();
