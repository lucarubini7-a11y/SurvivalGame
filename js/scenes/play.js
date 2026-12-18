/* The playable levels: side-scrolling with free movement, camera, hearts and
   energy, pickups, zombies, hazards, office events and the exit door.
   Level layouts: js/levels.js · events: js/events.js · texts: js/config.js */
(function () {
  const TLC = window.TLC;
  const C = TLC.C, A = TLC.Art, P = TLC.Props, OF = TLC.Office;
  // portrait layout: HUD strip on top, the world view, then a dedicated controls panel
  const PORTRAIT = { worldY: 42, controlsY: 222 };
  const fill = (str) => String(str).replace(/\{name\}/g, TLC.config.player.name);
  const FLOOR = 150, GRAV = 950, JUMP = 312, JUMP2 = 278, JUMP_CUT = 130, PW = 10, PH = 34;
  const SOLID = { desk: [46, 19], box: [0, 0], counter: [0, 20], table: [0, 16], printer: [30, 26] };

  const overlap = (a, b) => a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1];
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];

  TLC.scenes.play = {
    keyboardButtons: false,

    enter(d) {
      const D = TLC.config.difficulty;
      this.index = d.level || 0;
      this.L = TLC.LEVELS[this.index];
      this.LT = TLC.config.levels[this.index];
      this.t = 0;
      this.buttons = [];
      const RS = TLC.runStats;
      if (RS.levelStart !== this.index) { RS.levelStart = this.index; RS.scoreAtStart = RS.score; }
      else RS.score = RS.scoreAtStart;            // retry: back to the score at the checkpoint
      this.levelT = 0; this.objT = 6; this.lastObj = '';
      const sp = TLC.runStats.spawn;
      const startX = sp && sp.level === this.index ? sp.x : (this.L.start || 34);
      this.player = { x: startX, y: FLOOR, vx: 0, vy: 0, onGround: true, jumps: 0, coyote: 0, facing: 1, inv: 0, hurtT: 0, frozen: 0, frozenPose: null, stun: 0, bangT: 0, pushT: 0, runT: 0 };
      this.hearts = D.hearts;
      this.energy = 100;
      this.VW = TLC.portrait ? 180 : 320;
      this.cam = Math.max(0, Math.min(this.L.width - this.VW, startX - this.VW * 0.375));
      this.sofa = null; this.lift = null; this.liftClosed = false; this.liftT = 0; this.finalSofa = null;
      this.dark = 0;
      this.effects = { zombieMul: 1, drain: null, battery: false, charged: false, boost: 0 };
      this.note = null; this.visitorSaid = false;
      this.events = [];
      this.toastEv = null;
      this.quip = null;
      this.nextQuip = D.quipEverySeconds;
      this.jumpBuf = 0;
      this.badge = false; this.supplies = 0;
      this.state = 'play';
      this.papers = [];
      this.solids = [];
      this.zombies = [];
      this.chairs = [];
      this.pickups = [];
      this.entities = this.L.entities.map(e => Object.assign({}, e));
      this.entities.forEach(e => {
        if (SOLID[e.type]) {
          const w = e.w || SOLID[e.type][0], h = e.h || SOLID[e.type][1];
          e.box = [e.x, FLOOR - h, w, h];
          this.solids.push(e.box);
        } else if (e.type === 'zombie') this.spawnZombie(e.x, { sit: e.sit, range: e.range || 0, variant: e.variant });
        else if (e.type === 'chair') this.chairs.push({ x0: e.x, x: e.x, range: e.range || 40, dir: 1, spin: 0, speed: 46 });
        else if (e.type === 'pickup') this.spawnPickup(e.kind, e.x, e.y);
        else if (e.type === 'fiveMinutes') { e.box = [e.x - 6, FLOOR - 36, 12, 36]; this.solids.push(e.box); }
        else if (e.type === 'sofa') { e.sitters = 0; if (e.final) this.finalSofa = e; }
      });
      this.door = this.entities.find(e => e.type === 'door');
      this.door.open = 0;
      this.door.box = [this.door.x - 1, 0, 4, FLOOR];
      if (this.door.type2 === 'elevator') { this.door.box = [this.door.x + 2, 0, 6, FLOOR]; this.door.floor = 9; }
      if (this.door.needs || this.door.type2 === 'elevator') this.solids.push(this.door.box);
      this.horde = this.L.horde ? { x: -90 } : null;
      TLC.FX.clear();
      TLC.Audio.music(this.L.music);
      this.setPads();
    },

    exit() { TLC.Input.zones = []; TLC.Audio.ring(false); },
    onLayout() { this.setPads(); this.layoutToast(); },

    setPads() {
      this.portrait = TLC.portrait;
      this.VW = this.portrait ? 180 : 320;
      const cy = PORTRAIT.controlsY;
      TLC.Input.zones = this.portrait ? [
        { name: 'left', x: 28, y: cy + 52, r: 21 },
        { name: 'right', x: 74, y: cy + 52, r: 21 },
        { name: 'action', x: 116, y: cy + 66, r: 14 },
        { name: 'jump', x: 153, y: cy + 46, r: 22 }
      ] : [
        { name: 'left', x: 24, y: 156, r: 17 },
        { name: 'right', x: 62, y: 156, r: 17 },
        { name: 'action', x: 254, y: 158, r: 14 },
        { name: 'jump', x: 292, y: 152, r: 19 }
      ];
    },

    /* ---------------- helpers used by events ---------------- */
    spawnZombie(x, o = {}) {
      this.zombies.push({ x, y: FLOOR, x0: x, range: o.range || 0, dir: -1, t: Math.random() * 3, variant: o.variant || 0,
        state: o.sit ? 'sit' : 'walk', aggro: !!o.chase, stunT: 0, riseT: 0, seed: Math.random() * 5, alpha: 1 });
    },
    spawnPickup(kind, x, y) { this.pickups.push({ kind, x, y, taken: false, born: this.t }); },
    spawnPaper(x, y, vx) { this.papers.push({ x, y, vx, t: 0 }); },
    wakeZombies(radius) {
      this.zombies.forEach(z => { if (Math.abs(z.x - this.player.x) < radius) { z.aggro = true; if (z.state === 'sit') { z.state = 'rise'; z.riseT = 0.6; } } });
    },
    /** Arcade points, with a red +N where they were earned. */
    addScore(n, x, y) {
      TLC.runStats.score += n;
      if (x !== undefined) TLC.FX.text('+' + n, x, y, C.red, { life: 0.9, vy: -22 });
      TLC.Audio.sfx.score && TLC.Audio.sfx.score();
    },
    addEnergy(v) { this.energy = Math.max(0, Math.min(100, this.energy + v)); },
    freeze(s, pose) { this.player.frozen = s; this.player.frozenPose = pose; },
    say(text, dur = 3) { this.quip = { text, t: 0, dur: Math.max(dur, 1.8 + text.length / 18) }; this.nextQuip = TLC.config.difficulty.quipEverySeconds; },
    float(str, x, y, color) { TLC.FX.text(str, x, y, color, { life: 1.1 }); },
    toast(ev, o) {
      if (this.toastEv && this.toastEv !== ev) this.closeToast(this.toastEv);
      this.toastEv = ev; ev.toast = o; ev.toastT = 0;
      TLC.flash(C.red, 0.18);
      this.buttons = (o.choices || []).map((label, i) => {
        const b = TLC.UI.button((i + 1) + ' · ' + label, 64, () => this.choose(i), {});
        return b;
      });
      this.layoutToast();
      TLC.focus = 0;
    },
    layoutToast() {
      if (!this.buttons || !this.buttons.length) return;
      const gap = 8, total = this.buttons.reduce((s, b) => s + b.w, 0) + gap * (this.buttons.length - 1);
      if (TLC.portrait && total > 170) {
        // stacked, full width
        this.buttons.forEach((b, i) => { b.x = Math.round(90 - b.w / 2); b.stack = i; b.rot = 0; });
        return;
      }
      // side by side
      let x = TLC.W / 2 - total / 2;
      this.buttons.forEach(b => { b.x = Math.round(x); b.stack = 0; x += b.w + gap; b.rot = 0; });
    },
    bubble(ev, text, who) { ev.bubble = { text, who }; },
    closeToast(ev) { if (this.toastEv === ev) { this.toastEv = null; this.buttons = []; } ev.bubble = null; },
    choose(i) {
      const ev = this.toastEv;
      if (!ev || !ev.toast.choices || i >= ev.toast.choices.length) return;
      TLC.Audio.sfx.select();
      TLC.Events[ev.id].choose(this, ev, i);
    },
    startEvent(id, def = {}) {
      if (this.events.some(e => e.id === id)) return;
      const ev = { id, def, t: 0 };
      this.events.push(ev);
      TLC.Events[id].start(this, ev);
    },
    hurt(cause, soft) {
      const p = this.player;
      if (p.inv > 0 || this.state !== 'play') return;
      const D = TLC.config.difficulty;
      this.hearts--;
      TLC.runStats.hits++;
      p.inv = D.invulnSeconds; p.hurtT = 0.45;
      if (!soft) { p.vx = -p.facing * 120; p.vy = -170; p.onGround = false; }
      TLC.Audio.sfx.hit();
      TLC.shake(4, 0.3);
      TLC.flash(C.red, 0.3);
      this.cause = cause;
      if (this.hearts <= 0) {
        this.state = 'dead'; this.deadT = 0;
        TLC.Audio.stopMusic(); TLC.Audio.ring(false);
      }
    },

    /* ---------------- input ---------------- */
    onControl(name, down) {
      const p = this.player;
      if (name === 'jump') {
        if (down) this.jumpBuf = 0.13;
        else if (p.vy < -JUMP_CUT) p.vy = -JUMP_CUT;
      } else if (down && name === 'action') {
        for (const ev of this.events) { const E = TLC.Events[ev.id]; if (E.interact && E.interact(this, ev)) return; }
        const th = this.nearThing();
        if (th && th.kind === 'sofa' && !this.sofa) this.sitDown(th.e);
        else if (th && th.kind === 'coffee') this.useCoffee(th.e);
        else if (th && th.kind === 'fridge') this.useFridge(th.e);
      } else if (down && name.startsWith('choice')) {
        this.choose(Number(name.slice(6)) - 1);
      }
    },

    /* ---------------- the yellow sofa ---------------- */
    /** The interactive office object in reach: sofa, coffee machine or Foorban fridge. */
    nearThing() {
      const p = this.player;
      if (this.state !== 'play' || !p.onGround || p.frozen > 0 || this.sofa) return null;
      for (const e of this.entities) {
        if (e.type === 'sofa' && !e.final && p.x > e.x + 4 && p.x < e.x + 54) return { kind: 'sofa', e, x: e.x + 29, y: FLOOR - 52, text: TLC.config.office.sofaPrompt };
        if (e.type === 'coffeeMachine' && Math.abs(p.x - (e.x + 12)) < 20 && e.state !== 'broken' && e.state !== 'hit' && (e.uses || 0) < 3 && !(e.cool > this.t))
          return { kind: 'coffee', e, x: e.x + 12, y: 100, text: TLC.config.office.coffeePrompt };
        if (e.type === 'foorban' && Math.abs(p.x - (e.x + 18)) < 22 && (e.uses || 0) < 3 && !(e.cool > this.t))
          return { kind: 'fridge', e, x: e.x + 18, y: FLOOR - 82, text: TLC.config.office.fridgePrompt };
      }
      return null;
    },
    nearSofa() { const th = this.nearThing(); return th && th.kind === 'sofa' ? th.e : null; },

    /** Arcade event banner without choices (short, readable, then gone). */
    notify(tag, title, body, dur = 2.6, o = {}) {
      this.note = Object.assign({ app: tag, title, body, t: 0, dur }, o);
      TLC.Audio.sfx.notify && TLC.Audio.sfx.notify(o.sound || 'system');
    },

    useCoffee(e) {
      const O = TLC.config.office, p = this.player;
      e.cool = this.t + 5; e.uses = (e.uses || 0) + 1;
      p.bangT = 0.3;
      const r = Math.random();
      if (r < 0.72) {
        this.addEnergy(35); this.effects.boost = 4; TLC.runStats.coffees++;
        this.addScore(100, e.x + 12, 100);
        TLC.Audio.sfx.pour && TLC.Audio.sfx.pour();
        this.notify('COFFEE', O.coffeeOk, O.coffeeOkBody, 2.2, { sound: 'good' });
        TLC.FX.burst(e.x + 12, 112, 8, ['#8a5a3c', C.paper], { speed: 40, life: 0.4, grav: 60 });
      } else if (r < 0.88) {
        TLC.Audio.sfx.denied();
        this.notify('ERROR', O.coffeeError, O.coffeeErrorBody, 2.4);
      } else {
        TLC.Audio.sfx.denied();
        this.notify('ALERT', O.coffeeBreak, O.coffeeBreakBody, 2.4);
        this.spawnZombie(this.cam - 24, { chase: true, variant: 2 });
        TLC.shake(2, 0.2);
      }
    },

    useFridge(e) {
      const O = TLC.config.office, D = TLC.config.difficulty;
      e.uses = (e.uses || 0) + 1; e.cool = this.t + 3; e.openT = this.t;
      TLC.Audio.sfx.fridge && TLC.Audio.sfx.fridge();
      // one roll, three rarities
      const r = Math.random();
      const item = r < 0.6 ? O.fridgeItems[0] : r < 0.9 ? O.fridgeItems[1] : O.fridgeItems[2];
      if (item.rarity === 'rare') { this.energy = 100; this.effects.boost = 5; }
      else if (item.rarity === 'uncommon') { if (this.hearts < D.hearts) this.hearts++; else this.addEnergy(30); }
      else this.addEnergy(20);
      TLC.runStats.items++;
      this.addScore(item.rarity === 'rare' ? 500 : item.rarity === 'uncommon' ? 250 : 150, e.x + 18, FLOOR - 78);
      // the first opening also counts as an emergency supply (level 3)
      let body = item.label + ' · ' + item.rarity.toUpperCase();
      if (e.uses === 1 && this.door.needs === 'supplies') { this.supplies++; body += ' · SUPPLY ' + this.supplies + '/3'; }
      if (e.uses >= 3) body += ' · ' + O.fridgeEmpty;
      this.notify(item.rarity === 'common' ? 'FOORBAN' : 'FOORBAN · ' + item.rarity.toUpperCase(), item.title, body, 2.6, { sound: item.rarity === 'rare' ? 'rare' : 'good' });
      TLC.FX.burst(e.x + 18, FLOOR - 40, 10, [C.paper, '#1fa85b', C.red], { speed: 55, life: 0.45, grav: 80 });
    },

    sitDown(s) {
      const p = this.player, O = TLC.config.office;
      this.sofa = { e: s, t: 0 };
      p.x = s.x + 22; p.vx = 0; p.facing = 1;
      if (!s.used) { this.addEnergy(30); s.used = true; }
      TLC.runStats.spawn = { level: this.index, x: s.x + 29 };
      TLC.Audio.sfx.pickup('coffee');
      this.float(TLC.config.text.checkpoint, s.x + 29, FLOOR - 48, C.lime);
      this.say(s.sleeper ? O.sofaSleeper : O.sofaSit, 2.8);
    },
    standUp() { this.sofa = null; this.player.vx = 0; },

    /* ---------------- update ---------------- */
    update(dt) {
      const D = TLC.config.difficulty;
      const p = this.player, H = TLC.Input.held;
      this.t += dt;
      TLC.runStats.time += dt;
      this.levelT += dt; this.objT -= dt;
      TLC.FX.update(dt);

      if (this.state === 'dead') {
        this.deadT += dt;
        p.vy += GRAV * dt; p.y = Math.min(FLOOR, p.y + p.vy * dt); p.x += p.vx * dt; p.vx *= 0.9;
        if (this.deadT > 1.2 && !this.left) { this.left = true; TLC.go('gameover', { level: this.index, cause: this.cause }); }
        return;
      }
      if (this.state === 'lift') { this.updateLift(dt); return; }
      if (this.state === 'exit') {
        this.exitT += dt;
        this.door.open = Math.min(1, this.exitT * 2.5);
        const target = this.door.x + 12;
        p.vx = Math.sign(target - p.x) * 60; if (Math.abs(target - p.x) < 2) p.vx = 0;
        p.x += p.vx * dt; p.runT += dt;
        p.alpha = Math.max(0, 1 - Math.max(0, this.exitT - 0.7) * 2.5);
        this.updateCamera(dt);
        if (this.exitT > 1.5 && !this.left) {
          this.left = true;
          TLC.runStats.checkpoint = this.index + 1;
          TLC.runStats.spawn = null;
          if (this.index + 1 < TLC.LEVELS.length) TLC.go('levelintro', { level: this.index + 1 });
          else TLC.go('invite');
        }
        return;
      }

      // energy
      this.energy = Math.max(0, this.energy - (this.effects.drain || D.energyDrain) * dt);

      // ---- player ----
      p.inv -= dt; p.hurtT -= dt; p.stun -= dt; p.bangT -= dt; p.pushT -= dt;
      this.jumpBuf -= dt;
      let dir = 0;
      if (this.sofa) {
        this.sofa.t += dt;
        if (this.sofa.t > 0.35 && (H.left || H.right || this.jumpBuf > 0)) this.standUp();
        else if (this.sofa.t > 6 && !this.sofa.said) { this.sofa.said = true; this.say(TLC.config.office.sofaBusy, 2); }
        this.jumpBuf = 0;
      }
      if (this.sofa) { /* sitting */ }
      else if (p.frozen > 0) { p.frozen -= dt; this.jumpBuf = 0; }
      else if (p.stun <= 0) dir = (H.right ? 1 : 0) - (H.left ? 1 : 0);
      this.effects.boost = Math.max(0, this.effects.boost - dt);
      if (this.note) { this.note.t += dt; if (this.note.t > this.note.dur) this.note = null; }
      const speed = D.moveSpeed * (this.energy <= 0 ? D.tiredSpeed : 1) * (this.effects.boost > 0 ? 1.35 : 1);
      const accel = p.onGround ? 900 : 620;
      const target = dir * speed;
      if (p.vx < target) p.vx = Math.min(target, p.vx + accel * dt); else if (p.vx > target) p.vx = Math.max(target, p.vx - accel * dt);
      if (dir) p.facing = dir;
      if (this.jumpBuf > 0 && p.frozen <= 0) {
        if (p.onGround || p.coyote > 0) { p.vy = -JUMP; p.jumps = 1; p.onGround = false; p.coyote = 0; this.jumpBuf = 0; TLC.Audio.sfx.jump(); }
        else if (p.jumps < 2) { p.vy = -JUMP2; p.jumps = 2; this.jumpBuf = 0; TLC.Audio.sfx.djump(); TLC.FX.burst(p.x, p.y, 6, ['#f5f5f2', '#9aa3b1'], { speed: 40, life: 0.3, grav: 40 }); }
      }
      p.vy += GRAV * dt;
      // horizontal move + solids
      p.x += p.vx * dt;
      for (const s of this.solids) {
        const b = [p.x - PW / 2, p.y - PH, PW, PH - 0.5];
        if (!overlap(b, s)) continue;
        if (p.x < s[0] + s[2] / 2) p.x = s[0] - PW / 2 - 0.01; else p.x = s[0] + s[2] + PW / 2 + 0.01;
        p.vx = 0;
      }
      p.x = Math.max(8, Math.min(this.L.width - 8, p.x));
      // vertical move + solids
      const prevY = p.y, wasGround = p.onGround;
      p.y += p.vy * dt;
      p.onGround = false;
      if (p.y >= FLOOR) { p.y = FLOOR; p.vy = 0; p.onGround = true; }
      for (const s of this.solids) {
        const b = [p.x - PW / 2 + 0.5, p.y - PH, PW - 1, PH];
        if (!overlap(b, s)) continue;
        if (p.vy >= 0 && prevY <= s[1] + 1) { p.y = s[1]; p.vy = 0; p.onGround = true; }
        else if (p.vy < 0) { p.y = s[1] + s[3] + PH; p.vy = 0; }
      }
      if (p.onGround) { p.jumps = 0; p.coyote = 0.1; if (!wasGround && prevY < p.y - 0.01) { TLC.Audio.sfx.land(); TLC.FX.burst(p.x, p.y, 4, ['#9aa3b1'], { speed: 25, up: 10, grav: 80, life: 0.25 }); } }
      else p.coyote -= dt;
      if (Math.abs(p.vx) > 5 && p.onGround) p.runT += dt * Math.abs(p.vx) / 92;

      // ---- zombies ----
      const zs = D.zombieSpeed * this.effects.zombieMul;
      const pb = [p.x - PW / 2, p.y - PH, PW, PH];
      for (const z of this.zombies) {
        z.t += dt;
        const dx = p.x - z.x;
        if (z.state === 'sit') { if (Math.abs(dx) < 72) { z.state = 'rise'; z.riseT = 0.55; TLC.Audio.sfx.groan(); } continue; }
        if (z.state === 'rise') { z.riseT -= dt; if (z.riseT <= 0) { z.state = 'walk'; z.aggro = true; } continue; }
        if (z.state === 'stun') { z.stunT -= dt; if (z.stunT <= 0) z.state = 'walk'; continue; }
        let mv = 0;
        if (z.aggro || Math.abs(dx) < 110) { z.dir = Math.sign(dx) || z.dir; mv = z.dir * zs * (z.aggro ? 1.15 : 1);
          if (!z.chasing && !this.visitorSaid && !this.toastEv && !this.horde) { this.visitorSaid = true; this.notify('ALERT', TLC.config.office.visitor, TLC.config.office.visitorBody, 2); TLC.flash(C.red, 0.15); }
          z.chasing = true; }
        else {
          z.chasing = false;
          if (z.range) { if (z.x > z.x0 + z.range) z.dir = -1; else if (z.x < z.x0 - z.range) z.dir = 1; mv = z.dir * zs * 0.5; }
        }
        const nx = z.x + mv * dt;
        const zb = [nx - 5, FLOOR - 30, 10, 30];
        if (!this.solids.some(s => overlap(zb, s))) z.x = nx; else if (!z.chasing) z.dir *= -1;
        // contact with the player
        if (this.state === 'play' && overlap(pb, [z.x - 5, FLOOR - 34, 10, 34])) {
          if (p.vy > 30 && p.y < FLOOR - 22) {
            p.vy = -250; p.jumps = 1; z.state = 'stun'; z.stunT = 2.6;
            TLC.Audio.sfx.stomp(); this.float('BONK!', z.x, FLOOR - 54, C.paper); TLC.runStats.stomps++;
            this.addScore(200, z.x, FLOOR - 44);
          } else this.hurt('A ZOMBIE (OBVIOUSLY)');
        }
      }
      // ---- the horde (last level) ----
      if (this.horde) {
        const h = this.horde, fs = this.finalSofa;
        if (h.sat) { /* on the sofa */ }
        else if (fs && p.x > fs.x + 70 && h.x >= fs.x + 4) {
          h.sat = true; h.x = fs.x + 4; h.satT = this.t;
          this.say(TLC.config.office.hordeSofa, 3.2); TLC.Audio.sfx.groan();
        } else {
          if (this.t > 1.2) h.x += D.hordeSpeed * this.effects.zombieMul * dt;
          h.x = Math.max(h.x, this.cam - 70);
          if (h.x + 12 > p.x - PW / 2 && p.inv <= 0) { this.hurt('THE HORDE'); h.x -= 80; }
        }
        if (this.t > 1.5 && !this.hordeSaid) { this.hordeSaid = true; this.say('THE HORDE IS BEHIND YOU. RUN!', 2.2); TLC.Audio.sfx.alarm(); }
      }
      // ---- chairs ----
      for (const c of this.chairs) {
        c.x += c.dir * c.speed * dt; c.spin += dt * 6 * c.dir;
        if (c.x > c.x0 + c.range) c.dir = -1; else if (c.x < c.x0 - c.range) c.dir = 1;
        if (overlap(pb, [c.x - 7, FLOOR - 13, 14, 13])) this.hurt('A ROLLING OFFICE CHAIR');
      }
      // ---- cables ----
      for (const e of this.entities) {
        if (e.type !== 'cables') continue;
        e.cool = (e.cool || 0) - dt;
        if (p.onGround && p.y >= FLOOR - 0.5 && e.cool <= 0 && p.inv <= 0 && overlap(pb, [e.x + 3, FLOOR - 4, e.w - 6, 4])) {
          e.cool = 1.4; p.stun = 0.45; p.vx = p.facing * 30; this.addEnergy(-12);
          TLC.Audio.sfx.trip(); this.float('TRIPPED!', p.x, p.y - 44, C.paper);
        }
      }
      // ---- flying papers ----
      for (let i = this.papers.length - 1; i >= 0; i--) {
        const q = this.papers[i];
        q.t += dt; q.x += q.vx * dt; q.y += Math.sin(q.t * 8) * 6 * dt;
        if (overlap(pb, [q.x - 3, q.y - 2, 6, 4])) { this.hurt('A FLYING TPS REPORT'); this.papers.splice(i, 1); continue; }
        if (q.x < this.cam - 20) this.papers.splice(i, 1);
      }
      // ---- pickups ----
      for (const k of this.pickups) {
        if (k.taken || Math.abs(k.x - p.x) > 9 || k.y < p.y - PH - 6 || k.y > p.y + 4) continue;
        k.taken = true;
        TLC.runStats.items++;
        this.addScore(k.kind === 'golden' ? 1000 : k.kind === 'coffee' ? 100 : 50, k.x, k.y - 4);
        const lab = TLC.config.pickupLabels[k.kind] || '';
        if (k.kind === 'coffee') { this.addEnergy(this.effects.drain ? 15 : 35); TLC.runStats.coffees++; }
        else if (k.kind === 'snack') { if (this.hearts < D.hearts) this.hearts++; else this.addEnergy(20); }
        else if (k.kind === 'badge') { this.badge = true; this.notify('ACCESS', TLC.config.office.badgeTitle, TLC.config.office.badgeBody, 2.8, { logo: true, sound: 'good' }); }
        else if (k.kind === 'charger') this.effects.charged = true;
        else if (k.kind === 'supplies') this.supplies++;
        else if (k.kind === 'golden') {
          this.hearts = D.hearts; this.energy = 100; TLC.runStats.secrets = (TLC.runStats.secrets || 0) + 1;
          this.say(fill(TLC.config.office.eggs.golden), 3.2); TLC.flash('#ffe066', 0.4);
        }
        TLC.Audio.sfx.pickup(k.kind);
        this.float(lab + (k.kind === 'supplies' ? ' ' + this.supplies + '/3' : ''), k.x, k.y - 12, C.lime);
        TLC.FX.burst(k.x, k.y, 10, [C.lime, '#f5f5f2'], { speed: 60, life: 0.4, grav: 60 });
      }
      // ---- triggers & easter eggs ----
      for (const e of this.entities) {
        if (e.type === 'egg' && !e.seen && Math.abs(p.x - e.x) < (e.r || 16) && !this.toastEv) {
          e.seen = true;
          const O = TLC.config.office;
          this.say(fill(O.eggs[e.egg] || O[e.egg] || ''), 3);
        }
        if (e.type === 'trigger' && !e.fired && p.x >= e.x) { e.fired = true; this.startEvent(e.event, e); }
        if (e.type === 'alert' && !e.fired && p.x >= e.x && !this.toastEv && !this.note) { e.fired = true; const A = TLC.config.alerts[e.alert]; if (A) this.notify(A.tag, A.title, '', 2); }
        if (e.type === 'fiveMinutes' && !e.started && p.x > e.x - 90) { e.started = true; this.startEvent('fiveMinutes', e); }
        if (e.type === 'fiveMinutes' && e.leaving && !e.gone) {
          e.leaveT = (e.leaveT || 0) + dt;
          const i = this.solids.indexOf(e.box); if (i >= 0) this.solids.splice(i, 1);
          if (e.leaveT > 1.2) e.gone = true;
        }
      }
      // ---- events ----
      for (let i = this.events.length - 1; i >= 0; i--) {
        const ev = this.events[i];
        ev.t += dt;
        if (ev === this.toastEv) {
          ev.toastT += dt;
          if (ev.toast.duration && ev.toastT > ev.toast.duration) this.closeToast(ev);
        }
        const E = TLC.Events[ev.id];
        if (E.update(this, ev, dt)) {
          this.closeToast(ev);
          this.addScore(250, this.player.x, this.player.y - 50);
          if (E.end) E.end(this, ev);
          this.events.splice(i, 1);
          ev.over = true;
        }
      }
      // ---- quips ----
      if (this.quip) { this.quip.t += dt; if (this.quip.t > this.quip.dur) this.quip = null; }
      // (no random jokes: the game keeps only short alerts)
      if (this.energy <= 0 && !this.tiredSaid) { this.tiredSaid = true; this.say('NO ENERGY. FIND COFFEE!', 2.2); }
      if (this.energy > 20) this.tiredSaid = false;

      // ---- door ----
      const d = this.door;
      if (d.type2 === 'elevator') {
        if (p.x > d.x - 46 && !this.lift) {
          this.lift = { t: 0, floor: 9 };
          d.called = true;
          TLC.Audio.sfx.blip();
          this.notify('ELEVATOR', TLC.config.office.liftTitle, TLC.config.office.liftCalled, 4.5);
        }
        if (this.lift) {
          const L = this.lift;
          L.t += dt;
          const fl = Math.max(0, 9 - Math.floor(L.t / 0.55));
          if (fl !== L.floor) { L.floor = fl; if (fl > 0) TLC.Audio.sfx.blip(); }
          if (fl === 0 && !L.arrived) {
            L.arrived = true;
            TLC.Audio.sfx.ding();
            const i = this.solids.indexOf(d.box); if (i >= 0) this.solids.splice(i, 1);
            this.state = 'lift'; this.liftT = 0; this.closeToast(this.toastEv || {});
            this.levelBonus();
            TLC.Audio.ring(false);
            this.events.forEach(ev => { const E = TLC.Events[ev.id]; if (E.end) E.end(this, ev); });
            this.events = [];
            this.say(TLC.config.office.liftOpen, 3);
          }
        }
        this.updateCamera(dt);
        return;
      }
      const ok = !d.needs || (d.needs === 'badge' && this.badge) || (d.needs === 'supplies' && this.supplies >= 3);
      if (ok && d.needs && this.solids.includes(d.box)) this.solids.splice(this.solids.indexOf(d.box), 1);
      d.unlocked = ok;
      if (ok && p.x > d.x + 4) {
        this.state = 'exit'; this.exitT = 0; this.closeToast(this.toastEv || {});
        this.levelBonus();
        TLC.Audio.sfx.door(); TLC.Audio.ring(false);
        this.events.forEach(ev => { const E = TLC.Events[ev.id]; if (E.end) E.end(this, ev); });
        this.events = [];
      } else if (!ok && p.x > d.x - 14) {
        d.cool = (d.cool || 0) - dt;
        if (d.cool <= 0) {
          d.cool = 3;
          TLC.Audio.sfx.denied();
          this.say(d.needs === 'badge' ? 'LOCKED. FIND YOUR BADGE.' : 'LOCKED. 3 SUPPLIES NEEDED.', 2.8);
        }
      }
      this.updateCamera(dt);
    },

    levelBonus() {
      const bonus = 1000 + Math.max(0, Math.round(40 - this.levelT)) * 25;
      TLC.runStats.score += bonus;
      this.bonus = { n: bonus, t: 0 };
      TLC.Audio.sfx.coin && TLC.Audio.sfx.coin(30);
    },

    /* elevator finale: doors open, walk in, doors close on the zombies, ding */
    updateLift(dt) {
      const p = this.player, d = this.door;
      this.liftT += dt;
      const T = this.liftT;
      if (this.quip) { this.quip.t += dt; if (this.quip.t > this.quip.dur) this.quip = null; }
      d.open = T < 0.8 ? T / 0.8 : T < 2.4 ? 1 : Math.max(0, 1 - (T - 2.4) / 0.7);
      const target = d.x + 21;
      if (T > 0.5 && T < 2.4) {
        p.vx = Math.abs(target - p.x) < 1.5 ? 0 : Math.sign(target - p.x) * 70;
        if (p.vx) p.facing = Math.sign(p.vx); else p.facing = -1;   // turn around and wave goodbye
      } else p.vx = 0;
      p.x += p.vx * dt; if (p.vx) p.runT += dt;
      p.vy += GRAV * dt; p.y = Math.min(FLOOR, p.y + p.vy * dt); if (p.y >= FLOOR) { p.vy = 0; p.onGround = true; }
      if (this.horde) this.horde.x = this.horde.sat ? this.horde.x : this.horde.x + 20 * dt;
      if (T > 3.1 && !this.liftClosed) { this.liftClosed = true; TLC.Audio.sfx.door(); TLC.shake(2, 0.2); this.lift.display = 'down'; }
      this.updateCamera(dt);
      if (T > 4.2 && !this.left) {
        this.left = true;
        TLC.runStats.checkpoint = this.index + 1;
        TLC.runStats.spawn = null;
        TLC.go('invite');
      }
    },

    updateCamera(dt) {
      const p = this.player, VW = this.VW;
      const target = p.x - VW * 0.375 + p.facing * VW * 0.07;
      this.cam += (target - this.cam) * Math.min(1, dt * 4.5);
      this.cam = Math.max(0, Math.min(this.L.width - VW, this.cam));
    },

    /* ---------------- render ---------------- */
    render(ctx) {
      if (this.portrait !== TLC.portrait) this.onLayout();
      const t = this.t, cam = this.cam, p = this.player, room = this.L.room, VW = this.VW;
      const OY = this.portrait ? PORTRAIT.worldY : 0;
      this.OY = OY;
      if (this.portrait) this.drawPanels(ctx);
      ctx.save();
      if (OY) { ctx.translate(0, OY); ctx.beginPath(); ctx.rect(0, 0, VW, 180); ctx.clip(); }
      TLC.Rooms.setView(VW);
      TLC.Rooms.drawBack(ctx, room, cam, t);
      ctx.save();
      ctx.translate(-cam, 0);
      const vis = x => x > cam - 80 && x < cam + VW + 80;
      const clip = OY ? [0, OY, VW, 180] : null;

      // the Publicis Sapient office: wall pieces first
      for (const e of this.entities) if (e.type === 'wall' && e.x < cam + VW + 10 && e.x + e.w > cam - 10) OF.lobbyWall(ctx, e.x, e.w);
      for (const e of this.entities) {
        if (!vis(e.x)) continue;
        if (e.type === 'logo') { OF.signPanel(ctx, e.x, e.y); OF.placeLogo(e.x - cam, e.y + OY, 60, 32, clip); }
        else if (e.type === 'eotm') OF.employeeOfMonth(ctx, e.x, e.y, t);
        else if (e.type === 'postits') OF.postits(ctx, e.x, e.y, Math.round(e.x) % 7);
        else if (e.type === 'reception') OF.reception(ctx, e.x, FLOOR, { t });
        else if (e.type === 'elevator') OF.elevator(ctx, e.x, FLOOR, { t, marquee: e.display === 'out' ? TLC.config.office.elevatorMarquee : null, display: e.display });
        else if (e.type === 'sofa') {
          OF.sofa(ctx, e.x, FLOOR, { t, bounce: this.sofa && this.sofa.e === e && this.sofa.t < 0.3 ? 1.2 * (1 - this.sofa.t / 0.3) : 0 });
          if (e.sleeper) {
            // easter egg: a zombie asleep on the yellow sofa (harmless)
            TLC.drawZombie(ctx, e.x + 42, FLOOR + 1, { t: t * 0.3, variant: 3, pose: 'sit', facing: -1, seed: 2 });
            TLC.ctext(ctx, 'z', e.x + 40 + Math.sin(t * 2) * 2, FLOOR - 50 - (t * 6 % 8), { font: 'mono', size: 5, color: C.paper });
          }
        }
        else if (e.type === 'glasslogo') { OF.glassLogo(ctx, e.x, e.y); OF.placeGlassLogo(e.x - cam, e.y + OY, clip); }
        else if (e.type === 'foorban') { OF.foorban(ctx, e.x, FLOOR, { open: e.openT && t - e.openT < 0.8 ? 1 - (t - e.openT) / 0.8 : 0, empty: (e.uses || 0) >= 3 }); OF.placeFoorban(e.x - cam, FLOOR - 70 + OY, clip); }
      }
      for (const e of this.entities) {
        if (e.type === 'elevator' && e.display === 'out' && e.x + 21 - cam > 30) {
          const O = TLC.config.office;
          TLC.Text.put('lift-out', O.elevatorOut, { x: e.x + 21 - cam, y: FLOOR - 40 + OY, size: 'xs', align: 'center', cls: 'mono caps fit blk on-red', rot: -4 });
        }
      }

      // background deco
      for (const e of this.entities) {
        if (!vis(e.x)) continue;
        if (e.type === 'deco') {
          if (e.kind === 'plant') P.plant(ctx, e.x, FLOOR);
          else if (e.kind === 'fridge') P.fridge(ctx, e.x, FLOOR);
          else if (e.kind === 'watercooler') P.watercooler(ctx, e.x, FLOOR);
        }
      }
      // door (or the elevator, in the finale)
      const d = this.door;
      if (d.type2 === 'elevator') {
        const L = this.lift;
        OF.elevator(ctx, d.x, FLOOR, { t, open: d.open, called: !!L, display: L ? (L.floor > 0 ? String(L.floor) : this.liftClosed ? 'G' : '3') : '9', arrow: L && (L.floor > 0 || this.liftClosed) ? 'down' : null });
      } else P.door(ctx, d.x, FLOOR, { type: d.type2, open: d.open, t, unlocked: d.unlocked, noReader: d.noReader });
      // furniture
      for (const e of this.entities) {
        if (!vis(e.x)) continue;
        if (e.type === 'desk') P.desk(ctx, e.x, FLOOR, e);
        else if (e.type === 'box') P.box(ctx, e.x, FLOOR, e.w, e.h);
        else if (e.type === 'counter') P.counter(ctx, e.x, FLOOR, e.w);
        else if (e.type === 'table') P.meetingTable(ctx, e.x, FLOOR, e.w);
        else if (e.type === 'printer') P.printer(ctx, e.x, FLOOR, { state: e.state, t });
        else if (e.type === 'coffeeMachine') P.coffeeMachine(ctx, e.x, FLOOR, { state: e.state, t });
        else if (e.type === 'cables') P.cables(ctx, e.x, FLOOR, e.w, t);
        else if (e.type === 'mug') OF.mug(ctx, e.x, e.y);
        else if (e.type === 'laptop') OF.laptopCall(ctx, e.x, e.y, t);
        else if (e.type === 'laptopLow') OF.laptopLow(ctx, e.x, e.y, t);
        else if (e.type === 'badges') OF.badges(ctx, e.x, FLOOR);
        else if (e.type === 'meetingSign') { OF.meetingSign(ctx, e.x, e.y, t); TLC.Text.put('msign' + e.x, TLC.config.office.meetingSign, { x: e.x + 8 - this.cam, y: e.y + 2.2 + OY, size: 'xxs', cls: 'mono caps fit lime' }); }
      }
      // pickups
      for (const k of this.pickups) if (!k.taken && vis(k.x)) { if (k.kind === 'golden') OF.goldenCoffee(ctx, k.x, k.y, t); else P.pickup(ctx, k.kind, k.x, k.y, t); }
      // zombies
      for (const z of this.zombies) {
        if (!vis(z.x)) continue;
        TLC.drawShadow(ctx, z.x, FLOOR);
        if (z.state === 'sit') { P.chair(ctx, z.x - 2, FLOOR, t, { color: '#3a3f4b', back: -1 }); TLC.drawZombie(ctx, z.x, FLOOR - 5, { t: z.t, variant: z.variant, pose: 'sit', facing: 1, seed: z.seed }); continue; }
        if (z.state === 'rise') { TLC.drawZombie(ctx, z.x, FLOOR - z.riseT * 8, { t: z.t, variant: z.variant, pose: 'idle', facing: z.dir, seed: z.seed }); continue; }
        TLC.drawZombie(ctx, z.x, FLOOR, { t: z.t, variant: z.variant, pose: z.state === 'stun' ? 'stun' : z.chasing ? 'chase' : 'walk', facing: z.dir, seed: z.seed });
        if (z.state === 'stun') this.drawStars(ctx, z.x, FLOOR - 44, z.t);
      }
      // the 5-minutes colleague
      const fm = this.entities.find(e => e.type === 'fiveMinutes');
      if (fm && !fm.gone && vis(fm.x)) {
        ctx.save();
        if (fm.leaving) { ctx.globalAlpha = Math.max(0, 1 - fm.leaveT / 1.2); }
        TLC.drawShadow(ctx, fm.x + (fm.leaveT || 0) * 30, FLOOR);
        TLC.drawZombie(ctx, fm.x + (fm.leaveT || 0) * 30, FLOOR, { t, variant: 4, pose: fm.leaving ? 'walk' : 'talk', facing: fm.leaving ? 1 : -1, lanyard: '#3a6bc6' });
        ctx.restore();
      }
      // horde
      if (this.horde) {
        const h = this.horde;
        if (h.sat) {
          // even zombies can't resist the yellow sofa
          const fs = this.finalSofa;
          for (let i = 0; i < 4; i++) TLC.drawZombie(ctx, fs.x + 10 + i * 12.5, FLOOR + 1, { t: t * 0.4 + i, variant: i, pose: 'sit', facing: 1, seed: i });
          TLC.drawZombie(ctx, fs.x - 6, FLOOR, { t: t * 0.5, variant: 4, pose: 'idle', facing: 1, seed: 4 });
        } else for (let i = 0; i < 5; i++) TLC.drawZombie(ctx, h.x - i * 13 - (i % 2) * 4, FLOOR, { t: t + i * 0.37, variant: i, pose: 'chase', facing: 1, seed: i });
      }
      // chairs
      for (const c of this.chairs) if (vis(c.x)) P.chair(ctx, c.x, FLOOR, t, { spin: Math.sin(c.spin) * 0.15, back: c.dir });
      // player
      const mood = this.state === 'dead' ? 'dead' : p.frozenPose === 'phone' && p.frozen > 0 ? 'bored' : (this.hearts <= 1 || this.horde || this.dark > 0.3) ? 'panic' : p.hurtT > 0 ? 'panic' : 'normal';
      let pose = 'idle';
      if (this.sofa) pose = 'sit';
      else if (this.state === 'lift' && this.liftT > 2.2) pose = 'celebrate';
      else if (this.state === 'dead') pose = 'hurt';
      else if (p.frozen > 0) pose = p.frozenPose || 'idle';
      else if (p.hurtT > 0) pose = 'hurt';
      else if (p.bangT > 0) pose = 'bang';
      else if (p.pushT > 0) pose = 'push';
      else if (!p.onGround) pose = p.vy < 0 ? 'jump' : 'fall';
      else if (Math.abs(p.vx) > 8) pose = (this.horde || mood === 'panic') ? 'panicrun' : 'run';
      if (!this.sofa) TLC.drawShadow(ctx, p.x, FLOOR, FLOOR - p.y);
      ctx.save();
      ctx.globalAlpha = p.alpha !== undefined ? p.alpha : (p.inv > 0 && Math.floor(t * 14) % 2 ? 0.45 : 1);
      if (this.state === 'dead' && this.deadT > 0.4) {
        ctx.translate(p.x, p.y); ctx.rotate(-Math.min(1, (this.deadT - 0.4) * 4) * Math.PI / 2); ctx.translate(-p.x, -p.y);
      }
      TLC.drawHuman(ctx, p.x, pose === 'sit' ? FLOOR + 3.5 : p.y, Object.assign({}, TLC.playerLook(), { pose, t: pose.includes('run') ? p.runT : t, cycle: 10, facing: p.facing, mood: pose === 'sit' || pose === 'celebrate' ? 'happy' : mood }));
      ctx.restore();
      // the elevator doors close in front of the player
      if (d.type2 === 'elevator' && this.state === 'lift' && this.liftT > 2.2) OF.elevatorDoors(ctx, d.x, FLOOR, d.open);
      if (p.frozen > 0 && p.frozenPose === 'phone') TLC.ctext(ctx, '♪', p.x + 9, p.y - 48 - (t * 10 % 6), { size: 7, color: C.lime });
      // papers
      for (const q of this.papers) P.paper(ctx, q.x, q.y, q.t);
      TLC.FX.render(ctx);
      ctx.restore();

      TLC.Rooms.drawLight(ctx, room, cam, t, { dark: this.dark > 0 ? { x: p.x - cam, y: p.y - 18, k: this.dark } : null });
      ctx.restore();
      this.renderUI(ctx);
      if (TLC.debug) this.drawDebug(ctx);
    },

    drawStars(ctx, x, y, t) {
      for (let i = 0; i < 3; i++) {
        const a = t * 5 + i * 2.1;
        TLC.ctext(ctx, '★', x + Math.cos(a) * 7, y + Math.sin(a) * 2, { size: 4.5, color: '#ffe066', align: 'center' });
      }
    },

    /* portrait: arcade panels above and below the world view */
    drawPanels(ctx) {
      const cy = PORTRAIT.controlsY, t = this.t;
      ctx.fillStyle = '#111111'; ctx.fillRect(0, 0, 180, 320);
      // controls panel: off-white paper with a lime strip and taped label
      ctx.fillStyle = '#f5f5f2'; ctx.fillRect(0, cy + 2, 180, 320 - cy);
      ctx.fillStyle = C.lime; ctx.fillRect(0, cy, 180, 3);
      ctx.fillStyle = 'rgba(17,17,17,0.08)';
      for (let x = -20; x < 200; x += 9) { ctx.beginPath(); ctx.moveTo(x, cy + 3); ctx.lineTo(x + 6, cy + 3); ctx.lineTo(x - 30, 320); ctx.lineTo(x - 36, 320); ctx.fill(); }
      // the world view frame
      ctx.fillStyle = C.lime; ctx.fillRect(0, PORTRAIT.worldY - 2, 180, 2);
    },

    renderUI(ctx) {
      const X = TLC.Text, t = this.t, p = this.player, T = TLC.config.text;
      const D = TLC.config.difficulty;
      const PT = this.portrait, OY = this.OY || 0, W = TLC.W, CX = W / 2;
      this.drawHUD(ctx);
      // objective: shown under the HUD for a few seconds at the start and when it changes
      const d = this.door;
      let obj = this.LT.objective, done = !!d.needs && d.unlocked;
      if (d.needs === 'supplies') obj += '  ' + this.supplies + '/3';
      if (d.needs === 'badge' && this.badge) obj = 'Badge found! Reach the door';
      if (obj !== this.lastObj) { if (this.lastObj) this.objT = 5; this.lastObj = obj; }
      if (this.objT > 0 && !this.toastEv && !this.note && !this.quip) {
        X.put('hud-obj', (done ? '✓ ' : '▸ ') + obj, PT
          ? { x: CX, y: OY + 3, size: 'xs', align: 'center', cls: 'body bold fit blk ' + (done ? 'on-red' : 'on-paper') }
          : { x: 314, y: 22, size: 'xs', align: 'right', cls: 'body bold fit blk ' + (done ? 'on-red' : 'on-paper') });
      }
      // level clear bonus
      if (this.bonus) {
        this.bonus.t += 1 / 60;
        X.put('hud-bonus', 'LEVEL CLEAR  +' + this.bonus.n, { x: CX, y: (PT ? OY : 0) + 60, size: 'l', align: 'center', cls: 'head fit blk on-red' });
      }

      // event notification: an arcade banner under the HUD (black strip, red tag, terminal text)
      const ev = this.toastEv;
      if (ev && ev.toast) {
        const o = ev.toast;
        const slide = Math.min(1, ev.toastT / 0.18);
        const top = PT ? OY : 19, bh = PT ? 44 : 34;
        const y = top - (1 - slide) * (bh + 4);
        ctx.fillStyle = 'rgba(17,17,17,0.94)'; ctx.fillRect(0, y, W, bh);
        ctx.fillStyle = C.red; ctx.fillRect(0, y, 3, bh); ctx.fillRect(0, y + bh, W, 1);
        const lx = PT ? 8 : 10;
        X.put('toast-app', (o.app || 'ALERT'), { x: lx, y: y + 3, size: 'xxs', cls: 'ev-tag fit' });
        X.put('toast-title', o.title, { x: lx, y: y + (PT ? 11 : 10), size: PT ? 'm' : 'l', cls: 'ev-title fit' });
        X.put('toast-body', o.body, { x: lx, y: y + (PT ? 23 : 24), size: 'xs', cls: 'ev-body fit cursor' });
        if (o.choices && ev.deadline) {
          const k = Math.max(0, 1 - ev.t / ev.deadline);
          ctx.fillStyle = '#30323d'; ctx.fillRect(0, y + bh - 2, W, 2);
          ctx.fillStyle = C.red; ctx.fillRect(0, y + bh - 2, W * k, 2);
        }
        const by = y + bh + 4;
        this.buttons.forEach((b, i) => { b.y = by + (b.stack || 0) * 21; TLC.UI.drawButton(ctx, b, t, false, TLC.UI.hit(b, TLC.Input.pointer)); });
      } else if (this.note) {
        const o = this.note;
        const slide = Math.min(1, o.t / 0.15, Math.max(0, (o.dur - o.t) / 0.2));
        const top = PT ? OY : 19, bh = PT ? 34 : 30;
        const y = top - (1 - slide) * (bh + 4);
        ctx.fillStyle = 'rgba(17,17,17,0.94)'; ctx.fillRect(0, y, W, bh);
        ctx.fillStyle = C.red; ctx.fillRect(0, y, 3, bh); ctx.fillRect(0, y + bh, W, 1);
        const lx = PT ? 8 : 10;
        X.put('note-app', o.app, { x: lx, y: y + 3, size: 'xxs', cls: 'ev-tag fit' });
        X.put('note-title', o.title, { x: lx, y: y + 9.5, size: PT ? 'm' : 'l', cls: 'ev-title fit' });
        if (o.body) X.put('note-body', o.body, { x: lx, y: y + (PT ? 22 : 22), size: 'xxs', cls: 'ev-body fit cursor' });
        if (o.logo) OF.placeLogo(W - (PT ? 52 : 64), y + 3, PT ? 48 : 58, bh - 6);
      } else if (this.quip) {
        const q = this.quip;
        TLC.UI.textPanel(ctx, q.text, CX, PT ? OY + 6 : 24, PT ? 164 : 230, { key: 'quip', size: 's', cls: 'dark', chars: q.t * 70 });
      }
      // speech bubbles (5 minutes)
      for (const e of this.events) {
        if (e.bubble && e.bubble.who && !e.bubble.who.leaving && Math.abs(e.bubble.who.x - this.cam - W / 2) < W / 2 - 30) {
          X.put('bubble', e.bubble.text, { x: e.bubble.who.x - this.cam, y: 62 + OY, size: 's', align: 'center', cls: 'body bold fit blk on-paper' });
        }
        const E = TLC.Events[e.id];
        const pr = E.prompt && E.prompt(this, e);
        if (pr) this.prompt(pr.text, pr.x, pr.y);
      }
      // the yellow sofa
      const th = !this.toastEv && this.nearThing();
      if (th) this.prompt(th.text, th.x, th.y);
      // level 1: the arcade opener
      if (this.index === 0 && this.levelT < 2.2 && !this.toastEv) X.put('workday', T.workday, { x: CX, y: (PT ? OY + 52 : 58), size: PT ? 'l' : 'xl', align: 'center', cls: 'head fit blk on-red' });
      if (this.effects.boost > 0) X.put('boost', 'BOOST', { x: p.x - this.cam, y: p.y - 50 + (this.OY || 0), size: 'xxs', align: 'center', cls: 'ev-tag fit' });
      // first seconds of level 1: controls
      this.hintOn = this.index === 0 && this.t < 9 && !this.toastEv && !this.quip && !PT && !TLC.Input.touchMode;
      if (this.index === 0 && this.t < 9 && !this.toastEv && !this.quip && !PT) {
        X.put('controls', TLC.Input.touchMode ? T.controlsTouch : T.controlsKeys, { x: 160, y: TLC.Input.touchMode ? 124 : 165, size: 'xs', align: 'center', cls: 'mono fit blk on-lime' });
      }
      // touch pads (always shown in portrait: it has its own controls panel)
      if (TLC.Input.touchMode || PT) this.drawPads(ctx);
    },

    /* arcade HUD: one black bar. PLAYER 01 · lives · energy | SCORE · HI-SCORE | ITEMS · LEVEL */
    drawHUD(ctx) {
      const X = TLC.Text, t = this.t, D = TLC.config.difficulty, PT = this.portrait, RS = TLC.runStats;
      const W = TLC.W, barH = PT ? 38 : 18;
      ctx.fillStyle = 'rgba(17,17,17,0.9)'; ctx.fillRect(0, 0, W, barH);
      ctx.fillStyle = C.red; ctx.fillRect(0, barH, W, 1);
      const lab = (k, txt, x, y, align) => X.put(k, txt, { x, y, size: 'xxs', align: align || 'left', cls: 'hud-lab fit' });
      const num = (k, txt, x, y, align, red, size) => X.put(k, txt, { x, y, size: size || 's', align: align || 'left', cls: 'hud-num fit' + (red ? ' red' : '') });
      // lives + energy
      lab('h-p1', 'PLAYER 01', 6, 2);
      for (let i = 0; i < D.hearts; i++) heart(ctx, 9 + i * 9, 11.5, i < this.hearts ? C.red : '#3a3f4b', i === this.hearts - 1 && this.hearts === 1 && Math.floor(t * 4) % 2);
      const ex = 36, ew = PT ? 52 : 50, ek = this.energy / 100;
      lab('h-en', 'ENERGY', ex, 2);
      ctx.fillStyle = '#30323d'; ctx.fillRect(ex, 10, ew, 4);
      if (ek > 0) { ctx.fillStyle = ek < 0.25 ? (Math.floor(t * 4) % 2 ? C.red : '#7d1a1a') : this.effects.drain ? '#c79a12' : C.paper; ctx.fillRect(ex, 10, Math.max(1.5, ew * ek), 4); }
      if (this.effects.boost > 0) { ctx.fillStyle = C.red; ctx.fillRect(ex, 15, ew * Math.min(1, this.effects.boost / 4), 1); }
      if (this.effects.battery) X.put('h-bat', 'BATTERY 1%', { x: ex + 25, y: 2, size: 'xxs', cls: 'hud-lab fit red' });
      const hi = Math.max(TLC.HiScore.get(), RS.score);
      if (PT) {
        lab('h-lv', 'LEVEL', 158, 2, 'right'); num('h-lvn', (this.index + 1) + '/' + TLC.LEVELS.length, 158, 7, 'right');
        lab('h-sc', 'SCORE', 6, 20); num('h-scn', TLC.pad(RS.score), 6, 25.5, 'left', true);
        lab('h-hi', 'HI-SCORE', 64, 20); num('h-hin', TLC.pad(hi), 64, 25.5);
        lab('h-it', 'ITEMS', 122, 20); num('h-itn', String(RS.items).padStart(2, '0'), 122, 25.5);
      } else {
        lab('h-sc', 'SCORE', 118, 2); num('h-scn', TLC.pad(RS.score), 118, 6.5, 'left', true);
        lab('h-hi', 'HI-SCORE', 166, 2); num('h-hin', TLC.pad(hi), 166, 6.5);
        lab('h-it', 'ITEMS', 214, 2); num('h-itn', String(RS.items).padStart(2, '0'), 214, 6.5);
        lab('h-lv', 'LEVEL ' + (this.index + 1) + '/' + TLC.LEVELS.length, 314, 2, 'right'); num('h-lvn', this.LT.name, 314, 7.5, 'right', false, 'xs');
      }
    },

    prompt(text, x, y) {
      const touch = TLC.Input.touchMode || this.portrait;
      const vx = x - this.cam;
      if (vx < -20 || vx > this.VW + 20) return;
      const txt = touch ? text.replace('[E]', '✋') : text, half = Math.min(this.VW / 2 - 2, txt.length * 2.7 + 6);
      TLC.Text.put('prompt', txt, { x: Math.max(half, Math.min(this.VW - half, vx)), y: y + (this.OY || 0) + Math.sin(this.t * 6) * 1.5, size: 's', align: 'center', cls: 'mono caps fit blk on-red' });
    },

    drawPads(ctx) {
      const H = TLC.Input.held;
      for (const z of TLC.Input.zones) {
        const on = H[z.name];
        ctx.save();
        if (this.portrait) {
          A.circle(ctx, z.x + 1.5, z.y + 1.5, z.r, C.ink);
          A.circle(ctx, z.x, z.y, z.r, on ? C.lime : z.name === 'jump' ? C.red : C.ink, C.ink, 1.2);
          ctx.fillStyle = on ? C.ink : C.paper;
        } else {
          ctx.globalAlpha = on ? 0.85 : 0.45;
          A.circle(ctx, z.x, z.y, z.r, on ? C.lime : 'rgba(17,17,17,0.7)', on ? C.ink : 'rgba(245,245,242,0.7)', 1);
        }
        if (!this.portrait) ctx.fillStyle = on ? C.ink : C.paper;
        const r = z.r * 0.42;
        if (z.name === 'left') A.poly(ctx, [[z.x - r, z.y], [z.x + r * 0.6, z.y - r], [z.x + r * 0.6, z.y + r]], ctx.fillStyle);
        else if (z.name === 'right') A.poly(ctx, [[z.x + r, z.y], [z.x - r * 0.6, z.y - r], [z.x - r * 0.6, z.y + r]], ctx.fillStyle);
        else if (z.name === 'jump') A.poly(ctx, [[z.x, z.y - r], [z.x + r, z.y + r * 0.6], [z.x - r, z.y + r * 0.6]], ctx.fillStyle);
        else TLC.ctext(ctx, 'E', z.x, z.y - 4.5, { size: 8, color: ctx.fillStyle, align: 'center' });
        ctx.restore();
      }
      if (this.portrait) {
        const cy = PORTRAIT.controlsY;
        TLC.Text.put('pad-move', 'MOVE', { x: 51, y: cy + 80, size: 'xs', align: 'center', cls: 'mono caps fit' });
        TLC.Text.put('pad-act', 'USE', { x: 116, y: cy + 83, size: 'xs', align: 'center', cls: 'mono caps fit' });
        TLC.Text.put('pad-jump', 'JUMP ×2', { x: 153, y: cy + 71, size: 'xs', align: 'center', cls: 'mono caps fit' });
      }
    },

    drawDebug(ctx) {
      ctx.save(); ctx.translate(-this.cam, this.OY || 0); ctx.lineWidth = 0.5;
      const p = this.player;
      ctx.strokeStyle = '#0f0'; ctx.strokeRect(p.x - PW / 2, p.y - PH, PW, PH);
      ctx.strokeStyle = '#0ff'; this.solids.forEach(s => ctx.strokeRect(s[0], s[1], s[2], s[3]));
      ctx.strokeStyle = '#f00'; this.zombies.forEach(z => ctx.strokeRect(z.x - 5, FLOOR - 34, 10, 34));
      this.chairs.forEach(c => ctx.strokeRect(c.x - 7, FLOOR - 13, 14, 13));
      ctx.restore();
    }
  };

  function heart(g, x, y, color, blink) {
    if (blink) return;
    g.beginPath();
    g.moveTo(x, y + 3.2);
    g.bezierCurveTo(x - 5, y - 0.5, x - 2.6, y - 4.4, x, y - 1.6);
    g.bezierCurveTo(x + 2.6, y - 4.4, x + 5, y - 0.5, x, y + 3.2);
    g.fillStyle = color; g.fill();
    g.lineWidth = 0.8; g.strokeStyle = '#111111'; g.stroke();
  }
})();
