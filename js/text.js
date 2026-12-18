/* Text layer: every text, button and HUD element is real HTML placed over
   the canvas, in the game's 320x180 coordinates, and styled in css/style.css.
   Scenes call TLC.Text.put(...) every frame while rendering (immediate mode);
   anything not put again in a frame is hidden automatically. */
(function () {
  const TLC = (window.TLC = window.TLC || {});
  let root = null;
  const nodes = new Map();
  const used = new Set();

  function node(key) {
    let n = nodes.get(key);
    if (!n) {
      const el = document.createElement('div');
      n = { el, shown: null, hidden: null, html: null, props: '' };
      n.vis = document.createElement('span');
      n.ghost = document.createElement('span');
      n.ghost.className = 'ghost';
      el.append(n.vis, n.ghost);
      root.appendChild(el);
      nodes.set(key, n);
    }
    return n;
  }

  function place(n, o) {
    const w = o.w || 300;
    const align = o.align || 'left';
    const fit = (o.cls || '').includes('fit') || (o.cls || '').includes('stamp');
    // "fit" blocks size to their text: x is then the anchor (centre/left/right)
    const left = fit ? o.x : align === 'center' ? o.x - w / 2 : align === 'right' ? o.x - w : o.x;
    const cls = 't t-' + (o.size || 's') + (o.cls ? ' ' + o.cls : '') + (fit && align === 'center' ? ' center' : '');
    const props = [left, o.y, w, align, cls, o.color || '', o.box || '', o.rot || 0].join('|');
    if (props === n.props) return;
    n.props = props;
    const s = n.el.style;
    s.setProperty('--x', left);
    s.setProperty('--y', o.y);
    s.setProperty('--w', w);
    s.setProperty('--rot', (o.rot || 0) + 'deg');
    s.textAlign = align;
    if (fit && align === 'right') s.transform = `translateX(-100%) rotate(${o.rot || 0}deg)`; else s.removeProperty('transform');
    if (o.color) s.color = o.color; else s.removeProperty('color');
    if (o.box) s.setProperty('--box', o.box); else s.removeProperty('--box');
    n.el.className = cls;
  }

  TLC.Text = {
    init(stage) {
      root = document.createElement('div');
      root.id = 'ui';
      root.setAttribute('aria-live', 'polite');
      stage.appendChild(root);
    },

    begin() { used.clear(); },

    /**
     * put(key, text, { x, y, w, align, size, cls, color, box, rot, chars })
     * x/y/w in game pixels. align 'left' | 'center' | 'right' (x = left edge / centre / right edge).
     * size: xs s m l xl xxl mega. cls: style classes from css/style.css (head, body, mono, note, ...).
     * rot: rotation in degrees. chars: typewriter, show only the first N characters.
     */
    put(key, text, o = {}) {
      if (!root) return;
      used.add(key);
      const n = node(key);
      place(n, o);
      const full = String(text);
      const c = o.chars === undefined ? full.length : Math.max(0, Math.min(full.length, Math.floor(o.chars)));
      const shown = full.slice(0, c), hidden = full.slice(c);
      if (n.html !== null) { n.el.replaceChildren(n.vis, n.ghost); n.html = null; }
      if (shown !== n.shown) { n.vis.textContent = shown; n.shown = shown; }
      if (hidden !== n.hidden) { n.ghost.textContent = hidden; n.hidden = hidden; }
      if (n.el.hidden) n.el.hidden = false;
    },

    /** Decorative markup (our own constant SVG/HTML only, never user text). */
    deco(key, html, o = {}) {
      if (!root) return;
      used.add(key);
      const n = node(key);
      place(n, Object.assign({}, o, { cls: 'deco ' + (o.cls || '') }));
      if (n.html !== html) { n.el.innerHTML = html; n.html = html; n.shown = n.hidden = null; }
      if (n.el.hidden) n.el.hidden = false;
    },

    end() {
      nodes.forEach((n, key) => { if (!used.has(key) && !n.el.hidden) n.el.hidden = true; });
    },

    setOpacity(a) { if (root) root.style.opacity = String(a); },
    setUnit(u) { if (root) root.style.setProperty('--u', u + 'px'); }
  };

  /* Hand-drawn style arrows and marks (viewBox 0 0 100 60). */
  const stroke = (c, d) => `<svg viewBox="0 0 100 60" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  TLC.Marks = {
    arrowDownRight: c => stroke(c, 'M6 8 C 30 4, 58 14, 74 40 M60 38 L76 44 L80 26'),
    arrowDownLeft: c => stroke(c, 'M94 8 C 70 4, 42 14, 26 40 M40 38 L24 44 L20 26'),
    arrowRight: c => stroke(c, 'M4 34 C 26 22, 52 40, 88 28 M74 16 L90 28 L76 42'),
    underline: c => stroke(c, 'M4 30 C 30 22, 60 38, 96 26'),
    circle: c => `<svg viewBox="0 0 100 60" fill="none" stroke="${c}" stroke-width="3.5" stroke-linecap="round"><path d="M70 6 C 30 0, 4 14, 6 32 C 8 52, 58 60, 86 46 C 102 36, 96 12, 60 8"/></svg>`,
    cross: c => stroke(c, 'M10 10 L90 50 M90 8 L12 52')
  };
})();
