/* Keyboard, mouse and touch, unified.
   - press(p, source): a click/tap (p = game coords) or Space/Enter (p = null), for menus.
   - held: { left, right, jump, action } for gameplay, from keys or on-screen touch pads.
   - control(name, down): fired when a gameplay control changes (jump/action edges). */
(function () {
  const TLC = (window.TLC = window.TLC || {});
  const MENU_KEYS = ['Space', 'Enter', 'NumpadEnter'];
  const KEYMAP = {
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    Space: 'jump', ArrowUp: 'jump', KeyW: 'jump',
    KeyE: 'action', Enter: 'action', NumpadEnter: 'action', ShiftLeft: 'action', ShiftRight: 'action',
    Digit1: 'choice1', Numpad1: 'choice1', Digit2: 'choice2', Numpad2: 'choice2', Digit3: 'choice3', Numpad3: 'choice3'
  };

  const held = { left: false, right: false, jump: false, action: false };
  const keySrc = {};        // control -> number of keys holding it
  const touches = new Map(); // pointerId -> zone name

  TLC.Input = {
    pointer: { x: -1, y: -1 },
    held,
    /** On-screen pads, set by the play scene: [{ name, x, y, r }] in game coords. */
    zones: [],
    touchMode: false,

    init(canvas, h) {
      const toGame = e => {
        const r = canvas.getBoundingClientRect();
        return { x: (e.clientX - r.left) / r.width * TLC.W, y: (e.clientY - r.top) / r.height * TLC.H };
      };
      const set = (name, down) => {
        if (!(name in held)) { if (down) h.control(name, true); return; }
        if (held[name] === down) return;
        held[name] = down;
        h.control(name, down);
      };
      const zoneAt = p => this.zones.find(z => (p.x - z.x) ** 2 + (p.y - z.y) ** 2 <= z.r * z.r);

      const isField = el => el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA');
      window.addEventListener('pointerdown', e => {
        if (e.button !== undefined && e.button > 0) return;
        if (isField(e.target)) return;                       // let the name field take focus
        if (isField(document.activeElement)) document.activeElement.blur();
        e.preventDefault();
        const p = toGame(e);
        this.pointer = p;
        if (e.pointerType === 'touch') this.touchMode = true;
        const z = this.zones.length && (e.pointerType !== 'mouse' || this.touchMode) ? zoneAt(p) : null;
        if (z) { touches.set(e.pointerId, z.name); set(z.name, true); return; }
        h.press(p, 'pointer');
      }, { passive: false });
      const up = e => {
        const z = touches.get(e.pointerId);
        if (z) { touches.delete(e.pointerId); if (![...touches.values()].includes(z) && !keySrc[z]) set(z, false); }
        h.release();
      };
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
      window.addEventListener('pointermove', e => {
        const p = toGame(e);
        this.pointer = p;
        // sliding a thumb from one pad to the other
        const old = touches.get(e.pointerId);
        if (old && (old === 'left' || old === 'right')) {
          const z = zoneAt(p);
          if (z && z.name !== old && (z.name === 'left' || z.name === 'right')) {
            touches.set(e.pointerId, z.name);
            if (![...touches.values()].includes(old) && !keySrc[old]) set(old, false);
            set(z.name, true);
          }
        }
      });
      window.addEventListener('touchstart', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
      window.addEventListener('contextmenu', e => e.preventDefault());

      window.addEventListener('keydown', e => {
        // typing in a text field (the name): keys are letters, not game controls.
        // Enter or Escape closes the field.
        if (isField(e.target)) {
          if (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Escape') { e.preventDefault(); e.target.blur(); }
          return;
        }
        const c = KEYMAP[e.code];
        if (c || MENU_KEYS.includes(e.code) || e.code === 'Tab') e.preventDefault();
        if (e.code === 'KeyM') return h.mute();
        if (e.code === 'KeyV' && !e.repeat) return h.vhs && h.vhs();
        if (e.code === 'KeyP' || e.code === 'Escape') return h.pause();
        if (!e.repeat && MENU_KEYS.includes(e.code)) h.press(null, e.code === 'Space' ? 'key' : 'enter');
        if ((e.code === 'ArrowLeft' || e.code === 'ArrowRight' || e.code === 'Tab') && !e.repeat) h.nav(e.code === 'ArrowLeft' || (e.code === 'Tab' && e.shiftKey) ? -1 : 1);
        if (c && !e.repeat) { keySrc[c] = (keySrc[c] || 0) + 1; set(c, true); }
      });
      window.addEventListener('keyup', e => {
        if (isField(e.target)) return;
        const c = KEYMAP[e.code];
        if (MENU_KEYS.includes(e.code)) h.release();
        if (!c) return;
        keySrc[c] = Math.max(0, (keySrc[c] || 0) - 1);
        if (!keySrc[c] && ![...touches.values()].includes(c)) set(c, false);
      });
      window.addEventListener('blur', () => { Object.keys(held).forEach(k => { keySrc[k] = 0; set(k, false); }); touches.clear(); });
      if (window.matchMedia && matchMedia('(pointer: coarse)').matches) this.touchMode = true;
    }
  };
})();
