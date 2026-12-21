/* 1b. Two steps after SURVIVE: first type your name, then pick a character (cosmetic only). */
(function () {
  const TLC = window.TLC;
  const C = TLC.C;

  TLC.scenes.select = {
    enter() {
      const T = TLC.config.text;
      this.t = 0;
      this.sel = TLC.Player.char;
      this.bump = 0;
      this.phase = 'name';
      this.buttons = [TLC.UI.button(T.nextButton, 154, () => this.nameDone())];
      this.makeField();
      this.onLayout();
      TLC.Audio.music('calm');
    },

    exit() {
      if (this.field) { this.field.blur(); this.field.remove(); this.field = null; }
    },

    /* the name: a real text field over the canvas, so phones get their own keyboard */
    makeField() {
      const T = TLC.config.text;
      const f = document.createElement('input');
      f.type = 'text';
      f.className = 'name-field';
      f.maxLength = 10;
      f.autocomplete = 'off';
      f.spellcheck = false;
      f.setAttribute('autocapitalize', 'characters');
      f.setAttribute('aria-label', T.nameLabel);
      f.placeholder = T.namePlaceholder;
      f.value = TLC.config.player.name;
      f.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); this.nameDone(); } });
      f.addEventListener('input', () => {
        const v = TLC.Player.clean(f.value.replace(/^\s+/, '')) + (/\s$/.test(f.value) && f.value.trim() ? ' ' : '');
        if (v !== f.value) f.value = v.slice(0, 10);
        TLC.Audio.sfx.type();
      });
      (document.getElementById('ui') || document.body).appendChild(f);
      this.field = f;
      // on a computer the keyboard is right there: start typing at once
      if (!TLC.Input.touchMode) setTimeout(() => { if (this.field === f) { f.focus(); f.select(); } }, 350);
    },

    /* step 1 done: keep the name, show the characters */
    nameDone() {
      if (this.phase !== 'name') return;
      this.name = this.field ? this.field.value : '';
      this.exit();
      this.phase = 'char';
      this.t = 0;
      TLC.Audio.sfx.select();
      this.buttons = [TLC.UI.button(TLC.config.text.nextButton, 154, () => this.confirm())];
      TLC.focus = 0;
      this.onLayout();
    },

    confirm() {
      TLC.Player.set(this.name, this.sel);
      TLC.go('profile');
    },

    pick(i) {
      const n = TLC.config.characters.length;
      i = (i + n) % n;
      if (i !== this.sel) { this.sel = i; this.bump = 0.25; TLC.Audio.sfx.blip(); }
    },

    onControl(name, down) {
      if (!down || this.phase !== 'char') return;
      if (name === 'left') this.pick(this.sel - 1);
      else if (name === 'right') this.pick(this.sel + 1);
    },

    /* a tap or click that was not on a button: was it on a card? */
    onAction() {
      const p = TLC.Input.pointer;
      if (!p || this.phase !== 'char') return;
      const i = this.cards().findIndex(c => p.x >= c.x && p.x <= c.x + c.w && p.y >= c.y && p.y <= c.y + c.h);
      if (i >= 0) this.pick(i);
    },

    cards() {
      const n = TLC.config.characters.length;
      if (TLC.portrait) {
        const w = 76, h = 98, g = 8, x0 = Math.round(90 - w - g / 2);
        return Array.from({ length: n }, (_, i) => ({ x: x0 + (i % 2) * (w + g), y: 64 + Math.floor(i / 2) * (h + g), w, h }));
      }
      const w = 62, h = 96, g = 10, x0 = Math.round(160 - (n * w + (n - 1) * g) / 2);
      return Array.from({ length: n }, (_, i) => ({ x: x0 + i * (w + g), y: 36, w, h }));
    },

    onLayout() {
      const b = this.buttons[0];
      b.x = Math.round(TLC.W / 2 - b.w / 2);
      b.y = TLC.portrait ? 292 : 154;
    },

    update(dt) {
      this.t += dt;
      if (this.bump > 0) this.bump -= dt;
    },

    render(ctx) {
      const T = TLC.config.text, X = TLC.Text, PT = TLC.portrait, t = this.t;
      const W = TLC.W, H = TLC.H, cx = W / 2;
      // arcade black, scanlines, two red rules
      ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(245,245,242,0.05)'; for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);
      ctx.fillStyle = C.red; ctx.fillRect(0, 3, W, 1); ctx.fillRect(0, H - 8, W, 1);

      if (this.phase === 'name') {
        X.put('se-title', T.nameTitle, { x: cx, y: PT ? 90 : 40, size: PT ? 'm' : 'l', align: 'center', cls: 'pixel fit glitch' });
        this.placeField(PT ? { x: 20, y: 130, w: 140, h: 24 } : { x: 80, y: 72, w: 160, h: 22 });
        const b = this.buttons[0];
        TLC.UI.drawButton(ctx, b, t, true, TLC.UI.hit(b, TLC.Input.pointer));
        return;
      }
      X.put('se-title', T.selectTitle, { x: cx, y: PT ? 26 : 12, size: PT ? 'm' : 'l', align: 'center', cls: 'pixel fit glitch' });

      this.cards().forEach((c, i) => {
        const on = i === this.sel;
        // card: off-white frame, red and raised when picked
        const lift = on ? (this.bump > 0 ? -3 : -1) : 0;
        ctx.fillStyle = on ? C.red : 'rgba(245,245,242,0.35)';
        ctx.fillRect(c.x - 1, c.y - 1 + lift, c.w + 2, c.h + 2);
        ctx.fillStyle = on ? '#4a1c1e' : '#26262b';
        ctx.fillRect(c.x + (on ? 1 : 0), c.y + (on ? 1 : 0) + lift, c.w - (on ? 2 : 0), c.h - (on ? 2 : 0));
        // the character, standing on the card's floor, under a spotlight
        const feet = c.y + c.h - 10 + lift, k = PT ? 1.6 : 1.6;
        ctx.save();
        ctx.beginPath(); ctx.rect(c.x, c.y + lift, c.w, c.h); ctx.clip();
        const g = ctx.createRadialGradient(c.x + c.w / 2, feet - 26, 2, c.x + c.w / 2, feet - 26, c.w * 0.62);
        g.addColorStop(0, on ? 'rgba(245,245,242,0.32)' : 'rgba(245,245,242,0.16)'); g.addColorStop(1, 'rgba(245,245,242,0)');
        ctx.fillStyle = g; ctx.fillRect(c.x, c.y + lift, c.w, c.h);
        TLC.drawShadow(ctx, c.x + c.w / 2, feet);
        ctx.translate(c.x + c.w / 2, feet); ctx.scale(k, k);
        TLC.drawHuman(ctx, 0, 0, Object.assign({}, TLC.Player.look(i), {
          t: t + i * 0.3, facing: 1, pose: on ? 'run' : 'idle', mood: on ? 'happy' : 'neutral'
        }));
        ctx.restore();
      });

      X.put('se-hint', T.selectHint, { x: cx, y: PT ? 274 : 140, size: 'xs', align: 'center', cls: 'mono caps fit lime' });
      const b = this.buttons[0];
      TLC.UI.drawButton(ctx, b, t, true, TLC.UI.hit(b, TLC.Input.pointer));
    },

    placeField(r) {
      const s = this.field && this.field.style;
      if (!s) return;
      const k = [r.x, r.y, r.w, r.h].join('|');
      if (k === this.fieldKey) return;
      this.fieldKey = k;
      s.setProperty('--x', r.x); s.setProperty('--y', r.y); s.setProperty('--w', r.w); s.setProperty('--h', r.h);
    }
  };
})();
