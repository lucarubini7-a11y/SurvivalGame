/* Pixel font 5x7, drawn from the bitmaps below (no external font files). */
(function () {
  const TLC = (window.TLC = window.TLC || {});

  // Each glyph: 7 rows of 5 pixels, rows separated by spaces.
  const RAW = {
    'A': '.###. #...# #...# ##### #...# #...# #...#',
    'B': '####. #...# #...# ####. #...# #...# ####.',
    'C': '.###. #...# #.... #.... #.... #...# .###.',
    'D': '####. #...# #...# #...# #...# #...# ####.',
    'E': '##### #.... #.... ####. #.... #.... #####',
    'F': '##### #.... #.... ####. #.... #.... #....',
    'G': '.###. #...# #.... #.### #...# #...# .####',
    'H': '#...# #...# #...# ##### #...# #...# #...#',
    'I': '.###. ..#.. ..#.. ..#.. ..#.. ..#.. .###.',
    'J': '..### ...#. ...#. ...#. ...#. #..#. .##..',
    'K': '#...# #..#. #.#.. ##... #.#.. #..#. #...#',
    'L': '#.... #.... #.... #.... #.... #.... #####',
    'M': '#...# ##.## #.#.# #.#.# #...# #...# #...#',
    'N': '#...# #...# ##..# #.#.# #..## #...# #...#',
    'O': '.###. #...# #...# #...# #...# #...# .###.',
    'P': '####. #...# #...# ####. #.... #.... #....',
    'Q': '.###. #...# #...# #...# #.#.# #..#. .##.#',
    'R': '####. #...# #...# ####. #.#.. #..#. #...#',
    'S': '.#### #.... #.... .###. ....# ....# ####.',
    'T': '##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..',
    'U': '#...# #...# #...# #...# #...# #...# .###.',
    'V': '#...# #...# #...# #...# #...# .#.#. ..#..',
    'W': '#...# #...# #...# #.#.# #.#.# #.#.# .#.#.',
    'X': '#...# #...# .#.#. ..#.. .#.#. #...# #...#',
    'Y': '#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..',
    'Z': '##### ....# ...#. ..#.. .#... #.... #####',
    '0': '.###. #...# #..## #.#.# ##..# #...# .###.',
    '1': '..#.. .##.. ..#.. ..#.. ..#.. ..#.. .###.',
    '2': '.###. #...# ....# ...#. ..#.. .#... #####',
    '3': '##### ...#. ..#.. ...#. ....# #...# .###.',
    '4': '...#. ..##. .#.#. #..#. ##### ...#. ...#.',
    '5': '##### #.... ####. ....# ....# #...# .###.',
    '6': '..##. .#... #.... ####. #...# #...# .###.',
    '7': '##### ....# ...#. ..#.. .#... .#... .#...',
    '8': '.###. #...# #...# .###. #...# #...# .###.',
    '9': '.###. #...# #...# .#### ....# ...#. .##..',
    '.': '..... ..... ..... ..... ..... .##.. .##..',
    ',': '..... ..... ..... ..... .##.. ..#.. .#...',
    '!': '..#.. ..#.. ..#.. ..#.. ..#.. ..... ..#..',
    '?': '.###. #...# ....# ...#. ..#.. ..... ..#..',
    "'": '..#.. ..#.. .#... ..... ..... ..... .....',
    '"': '.#.#. .#.#. ..... ..... ..... ..... .....',
    ':': '..... .##.. .##.. ..... .##.. .##.. .....',
    ';': '..... .##.. .##.. ..... .##.. ..#.. .#...',
    '-': '..... ..... ..... .###. ..... ..... .....',
    '+': '..... ..#.. ..#.. ##### ..#.. ..#.. .....',
    '%': '##... ##..# ...#. ..#.. .#... #..## ...##',
    '/': '....# ...#. ...#. ..#.. .#... .#... #....',
    '(': '...#. ..#.. .#... .#... .#... ..#.. ...#.',
    ')': '.#... ..#.. ...#. ...#. ...#. ..#.. .#...',
    '&': '.##.. #..#. #.#.. .#... #.#.# #..#. .##.#',
    '=': '..... ..... ##### ..... ##### ..... .....',
    '_': '..... ..... ..... ..... ..... ..... #####',
    '>': '.#... ..#.. ...#. ....# ...#. ..#.. .#...',
    '<': '...#. ..#.. .#... #.... .#... ..#.. ...#.',
    '#': '.#.#. .#.#. ##### .#.#. ##### .#.#. .#.#.',
    '*': '..... ..#.. #.#.# .###. #.#.# ..#.. .....',
    '@': '.###. #...# #.### #.#.# #.### #.... .###.',
    '$': '..#.. .#### #.#.. .###. ..#.# ####. ..#..',
    '[': '.###. .#... .#... .#... .#... .#... .###.',
    ']': '.###. ...#. ...#. ...#. ...#. ...#. .###.',
    '♥': '..... .#.#. ##### ##### .###. ..#.. .....'
  };

  const ADV = 6;      // advance per character (5 + 1 spacing)
  const LINE = 10;    // line height in pixels (scale 1)
  const keys = Object.keys(RAW);
  const index = {};
  keys.forEach((k, i) => { index[k] = i; });

  const base = document.createElement('canvas');
  base.width = keys.length * ADV;
  base.height = 7;
  const bg = base.getContext('2d');
  bg.fillStyle = '#fff';
  keys.forEach((k, i) => {
    RAW[k].split(' ').forEach((row, y) => {
      for (let x = 0; x < 5; x++) if (row[x] === '#') bg.fillRect(i * ADV + x, y, 1, 1);
    });
  });

  const tints = {};
  function atlas(color) {
    if (!tints[color]) {
      const c = document.createElement('canvas');
      c.width = base.width; c.height = 7;
      const g = c.getContext('2d');
      g.drawImage(base, 0, 0);
      g.globalCompositeOperation = 'source-in';
      g.fillStyle = color;
      g.fillRect(0, 0, c.width, 7);
      tints[color] = c;
    }
    return tints[color];
  }

  function normalize(s) {
    return String(s)
      .replace(/[’‘`]/g, "'").replace(/[“”«»]/g, '"').replace(/[–—]/g, '-').replace(/…/g, '...')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toUpperCase();
  }

  function width(s, scale = 1) {
    const lines = normalize(s).split('\n');
    const longest = Math.max(...lines.map(l => l.length));
    return longest ? (longest * ADV - 1) * scale : 0;
  }

  function drawLine(ctx, line, x, y, scale, color) {
    const a = atlas(color);
    for (let i = 0; i < line.length; i++) {
      const gi = index[line[i]];
      if (gi === undefined) continue;
      ctx.drawImage(a, gi * ADV, 0, 5, 7, x + i * ADV * scale, y, 5 * scale, 7 * scale);
    }
  }

  /**
   * draw(ctx, text, x, y, { scale, color, align: 'left'|'center'|'right', shadow, outline, chars })
   * chars: draw only the first N characters (typewriter effect).
   */
  function draw(ctx, text, x, y, o = {}) {
    const scale = o.scale || 1;
    const color = o.color || '#f4f4f4';
    let s = normalize(text);
    if (o.chars !== undefined) s = s.slice(0, Math.max(0, Math.floor(o.chars)));
    const lines = s.split('\n');
    const full = normalize(text).split('\n');
    lines.forEach((line, li) => {
      // alignment uses the full line so typewriter text doesn't jump around
      const w = width(full[li] || line, scale);
      const lx = Math.round(o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x);
      const ly = Math.round(y + li * (o.lineHeight || LINE) * scale);
      if (o.outline) {
        for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
          drawLine(ctx, line, lx + dx * scale, ly + dy * scale, scale, o.outline);
        }
      }
      if (o.shadow) drawLine(ctx, line, lx + scale, ly + scale, scale, o.shadow);
      drawLine(ctx, line, lx, ly, scale, color);
    });
  }

  /** Word-wrap a text to a pixel width. Returns an array of lines. */
  function wrap(text, maxWidth, scale = 1) {
    const maxChars = Math.max(1, Math.floor((maxWidth / scale + 1) / ADV));
    const out = [];
    normalize(text).split('\n').forEach(par => {
      let line = '';
      par.split(' ').forEach(word => {
        const test = line ? line + ' ' + word : word;
        if (test.length > maxChars && line) { out.push(line); line = word; }
        else line = test;
      });
      out.push(line);
    });
    return out;
  }

  // Narrative text is drawn 1.5x bigger for readability. The game renders at an
  // even multiple of its 320x180 grid, so 1.5x still lands on whole screen pixels.
  const BODY = 1.5;
  TLC.Font = { draw, width, wrap, normalize, LINE, ADV, BODY };
})();
