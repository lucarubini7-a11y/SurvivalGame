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
  if (TLC.config.player.avatarPhoto) TLC.Avatar.load(TLC.config.player.avatarPhoto);

  const canvas = document.getElementById('game');
  // The game is designed on a 320x180 grid but rendered at a whole multiple (K)
  // of it that matches the screen, so pixels and letters stay sharp and even.
  let K = 1;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  TLC.buildOffice();
  // the posters in the background use the real fonts: redraw once they are ready
  if (document.fonts && document.fonts.load) {
    Promise.all(["20px Anton", "700 10px 'IBM Plex Mono'", "700 10px 'Space Grotesk'"].map(f => document.fonts.load(f)))
      .then(() => TLC.buildOffice()).catch(() => {});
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

  const TRANS_TIME = 0.32;
  function drawTransition(k) {
    // diamond pixel wipe, k = 0 (clear) .. 1 (black)
    ctx.fillStyle = '#05060d';
    const B = 10;
    for (let by = 0; by < H / B; by++) {
      for (let bx = 0; bx < W / B; bx++) {
        const d = (Math.abs(bx - 15.5) + Math.abs(by - 8.5)) / 24;
        const s = Math.max(0, Math.min(1, k * 2 - d));
        if (s <= 0) continue;
        const size = Math.ceil(B * s);
        ctx.fillRect(bx * B + (B - size) / 2, by * B + (B - size) / 2, size, size);
      }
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
      } else if (btns.length) {
        const b = btns[TLC.focus] || btns[0];
        b.pressedAt = sceneClock; b.action(); return;
      }
      if (current.onAction) current.onAction(source);
    },
    release() { if (current && current.onRelease) current.onRelease(); },
    mute() { TLC.Audio.unlock(); TLC.Audio.toggleMute(); },
    pause() { if (currentName === 'run') TLC.paused = !TLC.paused; },
    nav(dir) {
      const n = (current && current.buttons || []).length;
      if (n > 1) { TLC.focus = (TLC.focus + dir + n) % n; TLC.Audio.sfx.blip(); }
    }
  });

  document.addEventListener('visibilitychange', () => { if (document.hidden && currentName === 'run') TLC.paused = true; });
  window.addEventListener('blur', () => { if (currentName === 'run') TLC.paused = true; });

  // Drag & drop a photo to try it as avatar (stays local, never uploaded).
  window.addEventListener('dragover', e => e.preventDefault());
  window.addEventListener('drop', e => {
    e.preventDefault();
    const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (!f || !/^image\//.test(f.type)) return;
    const r = new FileReader();
    r.onload = () => TLC.Avatar.load(r.result).then(ok => { if (ok) { TLC.Avatar._defaultPortrait = null; TLC.Audio.sfx.select(); } });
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
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = C.night; ctx.fillRect(0, 0, W, H);
    if (shake.t > 0) ctx.translate(Math.round((Math.random() - 0.5) * shake.mag * 2), Math.round((Math.random() - 0.5) * shake.mag * 2));
    TLC.Text.begin();
    if (current) current.render(ctx);
    ctx.setTransform(K, 0, 0, K, 0, 0);
    if (flash) { ctx.globalAlpha = Math.max(0, flash.t / flash.dur) * 0.5; ctx.fillStyle = flash.color; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    if (TLC.debug && currentName === 'run') drawHitboxes();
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

  function drawHitboxes() {
    const s = TLC.scenes.run;
    ctx.strokeStyle = '#0f0'; ctx.lineWidth = 1;
    const pb = s.playerBox();
    ctx.strokeRect(pb[0] + 0.5, pb[1] + 0.5, pb[2] - 1, pb[3] - 1);
    ctx.strokeStyle = '#f00';
    s.obstacles.forEach(o => { const h = o.def.hb; ctx.strokeRect(o.x + h[0] + 0.5, o.y + h[1] + 0.5, h[2] - 1, h[3] - 1); });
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
    let s = Math.min(vw / W, (vh - (portrait ? 40 : 0)) / H);
    // whole-pixel scaling when it costs little, for crisper pixels
    if (s >= 2 && Math.floor(s) / s > 0.88) s = Math.floor(s);
    stage.style.width = Math.floor(W * s) + 'px';
    stage.style.height = Math.floor(H * s) + 'px';
    TLC.Text.setUnit(Math.floor(W * s) / W);
    const dpr = window.devicePixelRatio || 1;
    let k = Math.max(1, Math.min(8, Math.ceil(s * dpr - 0.05)));
    if (k > 1 && k % 2) k++;   // even multiple: the 1.5x body text stays on whole pixels
    if (k !== K || canvas.width !== W * k) {
      K = k;
      canvas.width = W * K; canvas.height = H * K;
      ctx.imageSmoothingEnabled = false;
    }
    // exact multiple: crisp nearest-neighbour; otherwise a gentle downscale keeps strokes even
    canvas.style.imageRendering = Math.abs(W * K - W * s * dpr) < 1 ? 'pixelated' : 'auto';
  }
  window.addEventListener('resize', resize);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);
  resize();

  setScene('title');
  requestAnimationFrame(frame);
})();
