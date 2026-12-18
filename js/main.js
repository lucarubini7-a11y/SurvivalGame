/* Game loop, scene manager, transitions, scaling. */
(function () {
  const TLC = window.TLC;
  const C = TLC.C;
  const W = 320, H = 180;

  /* ---------------- configuration ---------------- */
  TLC.config = window.GAME_CONFIG;
  try {
    const qs = new URLSearchParams(location.search);
    const n = qs.get('name');
    if (n) TLC.config.player.name = n.slice(0, 24);
    TLC.debug = qs.has('debug');
  } catch (e) { /* ignore */ }
  TLC.playerLook = () => Object.assign({}, TLC.config.player.look, { face: TLC.Avatar.face });
  TLC.newRun = () => { TLC.runStats = { time: 0, coffees: 0, hits: 0, stomps: 0, checkpoint: 0 }; };
  TLC.newRun();
  let startLevel = null;
  try { const lv = new URLSearchParams(location.search).get('level'); if (lv) startLevel = Math.max(0, Math.min(3, Number(lv) - 1)); } catch (e) { /* ignore */ }
  if (TLC.config.player.avatarPhoto) TLC.Avatar.load(TLC.config.player.avatarPhoto);

  const canvas = document.getElementById('game');
  // The game is laid out in 320x180 units and drawn at the screen's real
  // resolution (K device pixels per unit): vector art stays sharp everywhere.
  let K = 1;
  const ctx = canvas.getContext('2d');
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
    current.enter(data || {});
    inputLock = 0.3;
  }

  TLC.go = function (name, data) {
    if (trans) return;
    TLC.Audio.sfx.select();
    trans = { phase: 'out', t: 0, next: name, data };
  };
  TLC.shake = (mag, dur) => { shake = { mag, t: dur }; };
  TLC.flash = (color, dur) => { flash = { color, t: dur, dur }; };
  TLC.currentScene = () => currentName;

  const TRANS_TIME = 0.42;
  function drawTransition(k) {
    // cinematic: letterbox bars close in while the picture fades, with a lime slash
    const e = k * k * (3 - 2 * k);
    ctx.fillStyle = `rgba(5,6,10,${(e * 0.9).toFixed(3)})`; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#05060a';
    ctx.fillRect(0, 0, W, e * 92); ctx.fillRect(0, H - e * 92, W, e * 92);
    if (k > 0.15 && k < 0.98) {
      ctx.fillStyle = C.lime;
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(-0.08);
      ctx.fillRect(-W * e, -1.2, W * 2 * e, 2.4);
      ctx.restore();
    }
  }

  /* ---------------- input ---------------- */
  const MUTE_BOX = { x: 302, y: 164, w: 16, h: 14 };
  function inMute(p) { return p && p.x >= MUTE_BOX.x - 4 && p.y >= MUTE_BOX.y - 4; }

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
    if (TLC.paused) return;
    sceneClock += dt;
    if (current) current.update(dt);
  }

  function render() {
    ctx.setTransform(K, 0, 0, K, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.fillStyle = C.night; ctx.fillRect(0, 0, W, H);
    if (shake.t > 0) ctx.translate((Math.random() - 0.5) * shake.mag * 2, (Math.random() - 0.5) * shake.mag * 2);
    TLC.Text.begin();
    if (current) current.render(ctx);
    ctx.setTransform(K, 0, 0, K, 0, 0);
    if (flash) { ctx.globalAlpha = Math.max(0, flash.t / flash.dur) * 0.5; ctx.fillStyle = flash.color; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    if (TLC.paused) {
      TLC.UI.darken(ctx, 0.6);
      TLC.Text.put('paused', TLC.config.text.paused, { x: 160, y: 80, align: 'center', size: 'l', cls: 'head fit blk on-lime shadow-red', rot: -2 });
    }
    TLC.drawSpeaker(ctx, MUTE_BOX.x + 4, MUTE_BOX.y + 3, TLC.Audio.muted);
    let veil = 0;
    if (trans) { veil = trans.phase === 'out' ? trans.t / TRANS_TIME : 1 - trans.t / TRANS_TIME; drawTransition(veil); }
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
    const vw = window.visualViewport ? window.visualViewport.width : window.innerWidth;
    const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    const portrait = vh > vw;
    const s = Math.min(vw / W, (vh - (portrait ? 40 : 0)) / H);
    const cw = Math.floor(W * s), ch = Math.floor(H * s);
    stage.style.width = cw + 'px';
    stage.style.height = ch + 'px';
    TLC.Text.setUnit(cw / W);
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    const k = Math.max(1, (cw * dpr) / W);
    if (Math.abs(k - K) > 0.01 || canvas.width !== Math.round(W * k)) {
      K = k;
      canvas.width = Math.round(W * K); canvas.height = Math.round(H * K);
    }
  }
  window.addEventListener('resize', resize);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);
  resize();

  if (startLevel !== null) { TLC.runStats.checkpoint = startLevel; setScene('levelintro', { level: startLevel }); }
  else setScene('title');
  requestAnimationFrame(frame);
})();
