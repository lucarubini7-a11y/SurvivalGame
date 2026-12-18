/* Keyboard, mouse and touch, unified into a few actions. */
(function () {
  const TLC = (window.TLC = window.TLC || {});
  const ACTION_KEYS = ['Space', 'ArrowUp', 'KeyW', 'Enter', 'NumpadEnter'];

  TLC.Input = {
    pointer: { x: -1, y: -1 },
    /**
     * handlers: { press({x,y}|null, source), release(), mute(), pause(), nav(dir) }
     */
    init(canvas, h) {
      const toGame = e => {
        const r = canvas.getBoundingClientRect();
        return { x: (e.clientX - r.left) / r.width * 320, y: (e.clientY - r.top) / r.height * 180 };
      };

      window.addEventListener('pointerdown', e => {
        if (e.button !== undefined && e.button > 0) return;
        e.preventDefault();
        const p = toGame(e);
        this.pointer = p;
        h.press(p, 'pointer');
      }, { passive: false });
      window.addEventListener('pointerup', () => h.release());
      window.addEventListener('pointercancel', () => h.release());
      window.addEventListener('pointermove', e => { this.pointer = toGame(e); });
      // stop iOS double-tap zoom / context menu on long press
      window.addEventListener('touchstart', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
      window.addEventListener('contextmenu', e => e.preventDefault());

      window.addEventListener('keydown', e => {
        if (ACTION_KEYS.includes(e.code)) {
          e.preventDefault();
          if (!e.repeat) h.press(null, e.code === 'Enter' || e.code === 'NumpadEnter' ? 'enter' : 'key');
        } else if (e.code === 'KeyM') h.mute();
        else if (e.code === 'KeyP' || e.code === 'Escape') h.pause();
        else if (e.code === 'ArrowLeft' || e.code === 'ArrowRight' || e.code === 'Tab') {
          e.preventDefault();
          h.nav(e.code === 'ArrowLeft' || (e.code === 'Tab' && e.shiftKey) ? -1 : 1);
        }
      });
      window.addEventListener('keyup', e => {
        if (ACTION_KEYS.includes(e.code)) h.release();
      });
    }
  };
})();
