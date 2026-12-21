/* Game loop, scene manager, transitions, scaling. */
(function () {
  const TLC = window.TLC;
  const C = TLC.C;
  let W = 320, H = 180;
  TLC.W = W; TLC.H = H; TLC.portrait = false;
  TLC.overlays = [];

  /* ---------------- configuration ---------------- */
  TLC.config = window.GAME_CONFIG;
  try {
    const qs = new URLSearchParams(location.search);
    const n = qs.get('name');
    if (n) TLC.config.player.name = n.slice(0, 24);
    TLC.debug = qs.has('debug');
  } catch (e) { /* ignore */ }
  /* Who is playing: the name typed in and the character picked (kept in this browser only).
     Character 0 is the colleague from config.player (with the photo, if any). */
  TLC.Player = {
    KEY: 'tlc-player',
    char: 0,
    defaultName: TLC.config.player.name,
    load() {
      TLC.config.player.name = this.defaultName = this.clean(this.defaultName) || 'ALEX';
      try {
        const d = JSON.parse(localStorage.getItem(this.KEY) || 'null');
        if (d && !urlName) { if (d.name) TLC.config.player.name = TLC.Player.clean(d.name) || this.defaultName; }
        if (d && d.char >= 0 && d.char < TLC.config.characters.length) this.char = d.char;
      } catch (e) { /* ignore */ }
    },
    set(name, char) {
      TLC.config.player.name = this.clean(name) || this.defaultName;
      this.char = Math.max(0, Math.min(TLC.config.characters.length - 1, char | 0));
      try { localStorage.setItem(this.KEY, JSON.stringify({ name: TLC.config.player.name, char: this.char })); } catch (e) { /* private mode */ }
    },
    /** Uppercase letters, digits, space . ' - only (what the pixel font can draw). Max 10. */
    clean(n) {
      return String(n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase()
        .replace(/[^A-Z0-9 .'-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 10);
    },
    look(i) {
      const ch = TLC.config.characters[i] || {};
      return ch.look ? Object.assign({ face: null }, ch.look) : Object.assign({}, TLC.config.player.look, { face: TLC.Avatar.face });
    }
  };
  let urlName = false;
  try { urlName = !!new URLSearchParams(location.search).get('name'); } catch (e) { /* ignore */ }
  TLC.Player.load();
  TLC.playerLook = () => TLC.Player.look(TLC.Player.char);

  /* Local leaderboard: top 5 runs in this browser (localStorage). Nothing leaves the device. */
  TLC.Board = {
    KEY: 'tlc-board', SIZE: 10,
    list() {
      try { const l = JSON.parse(localStorage.getItem(this.KEY) || '[]'); if (Array.isArray(l)) return l.filter(e => e && typeof e.s === 'number').slice(0, this.SIZE); } catch (e) { /* ignore */ }
      return this.mem || [];
    },
    /** Records this run's best score (one row per run). Returns its rank (0-based) or -1. */
    submit(run, name, score, char) {
      if (!score) return -1;
      let l = this.list();
      const row = l.find(e => e.id === run);
      if (row) { if (score <= row.s) return l.indexOf(row); Object.assign(row, { s: score, n: name, c: char }); }
      else l.push({ id: run, n: name, s: score, c: char });
      l.sort((a, b) => b.s - a.s);
      l = l.slice(0, this.SIZE);
      this.mem = l;
      try { localStorage.setItem(this.KEY, JSON.stringify(l)); } catch (e) { /* memory only */ }
      return l.findIndex(e => e.id === run);
    },
    /** Submit the current run. */
    record() {
      const S = TLC.runStats || {};
      return this.submit(S.id, TLC.config.player.name, Math.floor(S.score || 0), TLC.Player.char);
    }
  };
  /* Shared online TOP 10 (api/scores, a Vercel Function). Only nickname, score,
     character and date are sent, and only when the player presses SEND SCORE. */
  TLC.Online = {
    URL: 'api/scores',
    async get() {
      const r = await fetch(this.URL, { cache: 'no-store' });
      if (!r.ok) throw new Error('offline');
      const d = await r.json();
      return Array.isArray(d.top) ? d.top : [];
    },
    async send() {
      const S = TLC.runStats || {};
      const r = await fetch(this.URL, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: S.id, n: TLC.config.player.name, s: Math.floor(S.score || 0), c: TLC.Player.char })
      });
      const d = await r.json().catch(() => ({}));
      if (r.ok || r.status === 409) { S.sent = true; }
      if (!r.ok) throw new Error(d.error || 'offline');
      return d.top || [];
    }
  };
  TLC.newRun = () => { TLC.runStats = { id: Date.now().toString(36) + Math.floor(Math.random() * 1e4), time: 0, coffees: 0, hits: 0, stomps: 0, checkpoint: 0, score: 0, items: 0, secrets: 0, levelStart: -1, scoreAtStart: 0 }; };
  // arcade high score: kept only in this browser (localStorage), never sent anywhere
  TLC.HiScore = {
    KEY: 'tlc-hiscore',
    get() { try { return Number(localStorage.getItem(this.KEY)) || 0; } catch (e) { return this.mem || 0; } },
    /** Save the score if it beats the record. Returns true for a new high score. */
    submit(score) {
      if (!score || score <= this.get()) return false;
      this.mem = score;
      try { localStorage.setItem(this.KEY, String(score)); } catch (e) { /* private mode: memory only */ }
      return true;
    }
  };
  TLC.pad = (n, len = 6) => String(Math.max(0, Math.floor(n))).padStart(len, '0');
  TLC.newRun();
  let startLevel = null;
  try { const lv = new URLSearchParams(location.search).get('level'); if (lv) startLevel = Math.max(0, Math.min(3, Number(lv) - 1)); } catch (e) { /* ignore */ }
  if (TLC.config.player.avatarPhoto) TLC.Avatar.load(TLC.config.player.avatarPhoto);

  const canvas = document.getElementById('game');
  // The game is laid out in 320x180 units and drawn at the screen's real
  // resolution (K device pixels per unit): vector art stays sharp everywhere.
  let K = 1;
  const sctx = canvas.getContext('2d');           // the screen
  const [buf, ctx] = TLC.makeCanvas(W * TLC.Pixel.PXS, H * TLC.Pixel.PXS, { willReadFrequently: true });   // the pixel buffer every scene draws into
  let PX = TLC.Pixel.PXS;
  // the posters in the backgrounds use the real fonts: repaint once they are ready
  if (document.fonts && document.fonts.load) {
    Promise.all(["20px Anton", "700 10px 'IBM Plex Mono'", "700 10px 'Space Grotesk'"].map(f => document.fonts.load(f)))
      .then(() => TLC.Rooms.rebuild()).catch(() => {});
  }
  TLC.Text.init(document.getElementById('stage'));

  /* ---------------- scenes & transitions ---------------- */
  let current = null, currentName = '';
  let trans = null;           // { phase: 'out'|'in', t, next, data }
  let inputLock = 0;
  let shake = { mag: 0, t: 0 };
  let flash = null;
  TLC.focus = 0;
  TLC.paused = false;

  function setScene(name, data) {
    if (current && current.exit) current.exit();
    current = TLC.scenes[name];
    currentName = name;
    TLC.focus = 0;
    current.left = false;        // scenes use it to leave only once
    current.enter(data || {});
    inputLock = 0.3;
  }

  TLC.go = function (name, data) {
    if (trans) return;
    TLC.Audio.sfx.select();
    trans = { phase: 'out', t: 0, next: name, data };
  };
  // VHS tape look: on by default; V toggles it (remembered in this browser), ?vhs=0 turns it off.
  // With "reduce motion" there is no rolling band, no moving grain and no glitches.
  TLC.VHS = {
    on: true, t: 0, glitch: 0, msgT: 0,
    reduced: !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches),
    kick(k) { this.glitch = Math.max(this.glitch, Math.min(1, k)); },
    toggle() {
      this.on = !this.on; this.msgT = 1.6;
      try { localStorage.setItem('tlc-vhs', this.on ? '1' : '0'); } catch (e) { /* ignore */ }
      document.body.classList.toggle('vhs', this.on);
    }
  };
  try {
    const v = new URLSearchParams(location.search).get('vhs');
    if (v !== null) TLC.VHS.on = v !== '0'; else if (localStorage.getItem('tlc-vhs') === '0') TLC.VHS.on = false;
  } catch (e) { /* ignore */ }
  document.body.classList.toggle('vhs', TLC.VHS.on);
  TLC.shake = (mag, dur) => { shake = { mag, t: dur }; TLC.VHS.kick(mag / 4); };
  TLC.flash = (color, dur) => { flash = { color, t: dur, dur }; };
  TLC.currentScene = () => currentName;

  const TRANS_TIME = 0.3;
  function drawTransition(k) {
    const e = k * k * (3 - 2 * k);
    if (TLC.VHS.on) {
      // VHS: the picture drops into black and static, like changing tape
      TLC.VHS.kick(e * 0.9);
      ctx.fillStyle = `rgba(17,17,17,${(e * 0.95).toFixed(3)})`; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 7; i++) {
        ctx.fillStyle = `rgba(217,217,212,${(0.08 + Math.random() * 0.25) * e})`;
        ctx.fillRect(0, Math.random() * H, W, 1 + Math.random() * 3);
      }
      return;
    }
    // arcade wipe: stepped black blinds sweep across, led by a red scan line
    const rows = 12, rh = H / rows;
    ctx.fillStyle = C.ink;
    for (let i = 0; i < rows; i++) {
      const d = Math.max(0, Math.min(1, e * 1.6 - (i / rows) * 0.6));
      const w = Math.ceil(d * 8) / 8 * W; // 8 steps: chunky, not smooth
      if (w > 0) ctx.fillRect(i % 2 ? W - w : 0, i * rh, w, rh + 0.5);
    }
    if (k > 0.05 && k < 0.97) { ctx.fillStyle = C.red; ctx.fillRect(0, Math.floor(e * H), W, 1.5); }
  }

  /* VCR on-screen display: PLAY / PAUSE / tape counter, in the terminal font */
  function drawOSD() {
    const V = TLC.VHS;
    if (V.msgT > 0) { TLC.Text.put('osd', V.on ? 'VHS ON' : 'VHS OFF', { x: 8, y: H - 12, size: 's', cls: 'mono caps fit lime osd' }); return; }
    if (!V.on) return;
    let txt = null;
    if (TLC.paused) txt = '❚❚ PAUSE';
    else if (currentName === 'play') {
      const s = Math.floor((TLC.runStats && TLC.runStats.time) || 0);
      txt = 'SP ' + Math.floor(s / 3600) + ':' + String(Math.floor(s / 60) % 60).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    } else if (currentName === 'gameover') { if (Math.floor(sceneClock * 2) % 2) txt = '◀◀ REW'; }
    else if (sceneClock < 3) txt = 'PLAY ▶';
    if (!txt || (currentName === 'play' && current.hintOn)) return;
    const onPanel = TLC.portrait && currentName === 'play';
    TLC.Text.put('osd', txt, { x: 8, y: onPanel ? 226 : H - 12, size: 's', cls: 'mono caps fit lime osd' + (onPanel ? ' blk on-ink' : '') });
  }

  /* ---------------- input ---------------- */
  const MUTE_BOX = { x: 302, y: 164, w: 16, h: 14 };
  function inMute(p) { return p && p.x >= MUTE_BOX.x - 4 && p.x <= MUTE_BOX.x + 20 && p.y >= MUTE_BOX.y - 4 && p.y <= MUTE_BOX.y + 20; }

  TLC.Input.init(canvas, {
    press(p, source) {
      TLC.Audio.unlock();
      if (inMute(p)) { TLC.Audio.toggleMute(); return; }
      if (TLC.paused) { TLC.paused = false; inputLock = 0.15; return; }
      if (trans || inputLock > 0 || !current) return;
      const btns = current.buttons || [];
      if (p) {
        const b = btns.find(b => TLC.UI.hit(b, p));
        if (b) { b.pressedAt = sceneClock; b.action(); return; }
      } else if (current.keyboardButtons === false) {
        return;
      } else if (btns.length) {
        const b = btns[TLC.focus] || btns[0];
        b.pressedAt = sceneClock; b.action(); return;
      }
      if (current.onAction) current.onAction(source);
    },
    release() { if (current && current.onRelease) current.onRelease(); },
    control(name, down) {
      if (down) TLC.Audio.unlock();
      if (TLC.paused && down) { TLC.paused = false; inputLock = 0.15; return; }
      if (trans || !current || (down && inputLock > 0)) return;
      if (current.onControl) current.onControl(name, down);
    },
    mute() { TLC.Audio.unlock(); TLC.Audio.toggleMute(); },
    pause() { if (currentName === 'play') TLC.paused = !TLC.paused; },
    vhs() { TLC.VHS.toggle(); },
    nav(dir) {
      const n = (current && current.buttons || []).length;
      if (n > 1) { TLC.focus = (TLC.focus + dir + n) % n; TLC.Audio.sfx.blip(); }
    }
  });

  document.addEventListener('visibilitychange', () => { if (document.hidden && currentName === 'play') TLC.paused = true; });
  window.addEventListener('blur', () => { if (currentName === 'play') TLC.paused = true; });

  // Drag & drop a photo to try it as avatar (stays local, never uploaded).
  window.addEventListener('dragover', e => e.preventDefault());
  window.addEventListener('drop', e => {
    e.preventDefault();
    const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (!f || !/^image\//.test(f.type)) return;
    const r = new FileReader();
    r.onload = () => TLC.Avatar.load(r.result).then(ok => { if (ok) TLC.Audio.sfx.select(); });
    r.readAsDataURL(f);
  });

  /* ---------------- loop ---------------- */
  let sceneClock = 0;
  function update(dt) {
    if (inputLock > 0) inputLock -= dt;
    if (shake.t > 0) shake.t -= dt;
    if (flash) { flash.t -= dt; if (flash.t <= 0) flash = null; }
    if (trans) {
      trans.t += dt;
      if (trans.phase === 'out' && trans.t >= TRANS_TIME) { setScene(trans.next, trans.data); trans.phase = 'in'; trans.t = 0; }
      else if (trans.phase === 'in' && trans.t >= TRANS_TIME) trans = null;
    }
    TLC.VHS.t += dt; if (TLC.VHS.msgT > 0) TLC.VHS.msgT -= dt;
    TLC.VHS.glitch = Math.max(0, TLC.VHS.glitch - dt * 2.2);
    if (TLC.paused) return;
    sceneClock += dt;
    if (current) current.update(dt);
  }

  function render() {
    ctx.setTransform(PX, 0, 0, PX, 0, 0);
    ctx.imageSmoothingEnabled = true;
    TLC.overlays.length = 0;
    ctx.fillStyle = C.night; ctx.fillRect(0, 0, W, H);
    if (shake.t > 0) ctx.translate((Math.random() - 0.5) * shake.mag * 2, (Math.random() - 0.5) * shake.mag * 2);
    TLC.Text.begin();
    TLC.Rooms.setView(W);
    if (current) current.render(ctx);
    ctx.setTransform(PX, 0, 0, PX, 0, 0);
    if (flash) { ctx.globalAlpha = Math.max(0, flash.t / flash.dur) * 0.5; ctx.fillStyle = flash.color; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    if (TLC.paused) {
      TLC.UI.darken(ctx, 0.6);
      TLC.Text.put('paused', TLC.config.text.paused, { x: W / 2, y: H / 2 - 10, align: 'center', size: 'l', cls: 'head fit blk on-lime shadow-red', rot: -2 });
    }
    TLC.drawSpeaker(ctx, MUTE_BOX.x + 4, MUTE_BOX.y + 3, TLC.Audio.muted);
    drawOSD();
    let veil = 0;
    if (trans) { veil = trans.phase === 'out' ? trans.t / TRANS_TIME : 1 - trans.t / TRANS_TIME; drawTransition(veil); }
    // snap to the 16-bit palette, then scale up with square pixels
    TLC.Pixel.quantize(ctx, buf.width, buf.height);
    sctx.setTransform(1, 0, 0, 1, 0, 0);
    sctx.imageSmoothingEnabled = false;
    sctx.drawImage(buf, 0, 0, canvas.width, canvas.height);
    // brand overlays (the logo): never quantised, never distorted
    if (TLC.overlays.length) {
      sctx.setTransform(K, 0, 0, K, 0, 0);
      sctx.imageSmoothingEnabled = true; sctx.imageSmoothingQuality = 'high';
      for (const o of TLC.overlays) {
        sctx.save();
        if (o.clip) { sctx.beginPath(); sctx.rect(o.clip[0], o.clip[1], o.clip[2], o.clip[3]); sctx.clip(); }
        sctx.globalAlpha = (o.alpha === undefined ? 1 : o.alpha) * (1 - veil) * (TLC.paused ? 0.4 : 1);
        if (o.src) sctx.drawImage(o.img, o.src[0], o.src[1], o.src[2], o.src[3], o.x, o.y, o.w, o.h);
        else sctx.drawImage(o.img, o.x, o.y, o.w, o.h);
        sctx.restore();
      }
    }
    TLC.Text.end();
    TLC.Text.setOpacity(Math.max(0, 1 - veil * 1.6));
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    update(dt);
    render();
    requestAnimationFrame(frame);
  }

  /** Test helper: advance the game by `seconds` in fixed steps (no rendering). */
  TLC.advance = function (seconds, onStep) {
    const steps = Math.round(seconds * 60);
    for (let i = 0; i < steps; i++) { if (onStep) onStep(); update(1 / 60); }
    render();
  };

  /* ---------------- responsive scaling ---------------- */
  const stage = document.getElementById('stage');
  function resize() {
    // while the on-screen keyboard is up (name field), keep the layout as it is
    const ae = document.activeElement;
    if (ae && ae.tagName === 'INPUT' && buf.width) return;
    const vw = window.visualViewport ? window.visualViewport.width : window.innerWidth;
    const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    const portrait = vh > vw * 1.05;
    if (portrait !== TLC.portrait || !buf.width) {
      TLC.portrait = portrait;
      W = portrait ? 180 : 320; H = portrait ? 320 : 180;
      TLC.W = W; TLC.H = H;
      buf.width = Math.round(W * PX); buf.height = Math.round(H * PX);
      MUTE_BOX.x = W - 18; MUTE_BOX.y = portrait ? 6 : H - 16;
      document.body.classList.toggle('portrait', portrait);
      if (current && current.onLayout) current.onLayout();
    }
    const s = Math.min((vw - 4) / W, (vh - 4) / H);
    const cw = Math.floor(W * s), ch = Math.floor(H * s);
    stage.style.width = cw + 'px';
    stage.style.height = ch + 'px';
    TLC.Text.setUnit(cw / W);
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    const k = Math.max(1, (cw * dpr) / W);
    if (Math.abs(k - K) > 0.01 || canvas.width !== Math.round(W * k) || canvas.height !== Math.round(H * k)) {
      K = k;
      canvas.width = Math.round(W * K); canvas.height = Math.round(H * K);
    }
  }
  window.addEventListener('resize', resize);
  document.addEventListener('focusout', () => setTimeout(resize, 50));
  if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);
  resize();

  if (startLevel !== null) { TLC.runStats.checkpoint = startLevel; setScene('levelintro', { level: startLevel }); }
  else setScene('title');
  requestAnimationFrame(frame);
})();
