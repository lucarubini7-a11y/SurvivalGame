/* Readable text layer: sentences, buttons and HUD are real HTML text placed
   over the pixel-art canvas, using the same 320x180 coordinates.
   Scenes call TLC.Text.put(...) every frame while rendering (immediate mode);
   texts that are not put again in a frame are hidden automatically. */
(function () {
  const TLC = (window.TLC = window.TLC || {});
  let root = null;
  const nodes = new Map();
  const used = new Set();

  function node(key) {
    let n = nodes.get(key);
    if (!n) {
      n = { el: document.createElement('div'), shown: '', hidden: '', props: '' };
      n.vis = document.createElement('span');
      n.ghost = document.createElement('span');
      n.ghost.className = 'ghost';
      n.el.append(n.vis, n.ghost);
      root.appendChild(n.el);
      nodes.set(key, n);
    }
    return n;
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
     * put(key, text, { x, y, w, align, size: 's'|'m'|'l', color, box, cls, chars })
     * x/y/w in game pixels (320x180). align: 'left' (default) | 'center' | 'right'.
     * For 'center' x is the centre, for 'right' x is the right edge.
     * box: border colour -> draws an arcade panel behind the text.
     * chars: typewriter, shows only the first N characters (layout stays stable).
     */
    put(key, text, o = {}) {
      if (!root) return;
      used.add(key);
      const n = node(key);
      const w = o.w || 300;
      const align = o.align || 'left';
      const left = align === 'center' ? o.x - w / 2 : align === 'right' ? o.x - w : o.x;
      const props = [left, o.y, w, align, o.size || 's', o.color || '', o.box || '', o.cls || ''].join('|');
      if (props !== n.props) {
        n.props = props;
        const s = n.el.style;
        s.setProperty('--x', left);
        s.setProperty('--y', o.y);
        s.setProperty('--w', w);
        s.textAlign = align;
        if (o.color) s.color = o.color; else s.removeProperty('color');
        if (o.box) s.setProperty('--box', o.box); else s.removeProperty('--box');
        n.el.className = 't t-' + (o.size || 's') + (o.box ? ' box' : '') + (o.cls ? ' ' + o.cls : '');
      }
      const full = String(text);
      const c = o.chars === undefined ? full.length : Math.max(0, Math.min(full.length, Math.floor(o.chars)));
      const shown = full.slice(0, c), hidden = full.slice(c);
      if (shown !== n.shown) { n.vis.textContent = shown; n.shown = shown; }
      if (hidden !== n.hidden) { n.ghost.textContent = hidden; n.hidden = hidden; }
      if (n.el.hidden) n.el.hidden = false;
    },

    end() {
      nodes.forEach((n, key) => { if (!used.has(key) && !n.el.hidden) n.el.hidden = true; });
    },

    /** Fades the whole layer (used by scene transitions and pause). */
    setOpacity(a) { if (root) root.style.opacity = String(a); },

    /** Pixels per game pixel, set by main.js on resize. */
    setUnit(u) { if (root) root.style.setProperty('--u', u + 'px'); }
  };
})();
