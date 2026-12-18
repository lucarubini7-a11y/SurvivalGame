/* Pixel art: every sprite is drawn with integer rectangles, no image files. */
(function () {
  const TLC = (window.TLC = window.TLC || {});

  // Zine palette: ink, paper, acid lime, aggressive red (+ a few helper tones)
  const C = TLC.C = {
    ink: '#0d0d0d', paper: '#f1ede4', paper2: '#dcd6c8',
    outline: '#0d0d0d', night: '#0b0f1e', navy: '#1d2b53',
    wall: '#262b55', wallDark: '#1d2147', wallLight: '#2f3566',
    floorA: '#39406a', floorB: '#2c3256', floorEdge: '#8b9bb4',
    zombie: '#c6ff1a', zombieShade: '#8fc400', zombieDark: '#3f5a00',
    red: '#ff2a1f', red2: '#d11d14', yellow: '#feae34', yellow2: '#ffe762', orange: '#f77622',
    cyan: '#7fe7ff', text2: '#dcd6c8', magenta: '#ff2a1f', white: '#f1ede4', gray: '#8b9bb4', gray2: '#5a6988', gray3: '#3a4466',
    green: '#63c74d', lime: '#c6ff1a', blue: '#0099db', brown: '#8a5a35', wood: '#b86f50', woodDark: '#743f39'
  };

  function canvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    return [c, g];
  }
  TLC.makeCanvas = canvas;

  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  TLC.rng = rng;

  const R = (ctx, x0, y0) => (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x0 + x, y0 + y, w, h); };

  /* ------------------------------------------------------------------
     People: player, zombies and colleagues share one 14x24 body.
     (X, Y) = top-left corner of the 14x24 box.
     ------------------------------------------------------------------ */
  const RUN_LEGS = [
    [{ x: 3, y: 19, h: 5 }, { x: 8, y: 19, h: 5 }],
    [{ x: 5, y: 19, h: 4 }, { x: 7, y: 19, h: 5 }],
    [{ x: 8, y: 19, h: 5 }, { x: 3, y: 19, h: 5 }],
    [{ x: 7, y: 19, h: 5 }, { x: 5, y: 19, h: 4 }]
  ];
  const JUMP_LEGS = [{ x: 4, y: 19, h: 3 }, { x: 8, y: 18, h: 4 }];
  const STAND_LEGS = [{ x: 4, y: 19, h: 5 }, { x: 7, y: 19, h: 5 }];

  function drawPerson(ctx, X, Y, s) {
    const x0 = Math.round(X), y0 = Math.round(Y);
    const flip = s.facing === -1;
    const O = C.outline;
    const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(flip ? x0 + 14 - x - w : x0 + x, y0 + y, w, h); };
    const t = s.t || 0;
    const legs = s.legs || 'stand';
    const ph = Math.floor(t * (legs === 'shuffle' ? 6 : legs === 'run' ? 14 : 4)) % 4;
    const bob = (legs === 'run' && (ph === 1 || ph === 3)) || (legs === 'shuffle' && ph % 2) ? -1 : 0;
    const u = y => y + bob;
    const shirtShade = s.shirtShade || s.shirt;

    // legs
    let L = STAND_LEGS;
    if (legs === 'run' || legs === 'shuffle') L = RUN_LEGS[ph];
    else if (legs === 'jump') L = JUMP_LEGS;
    L.forEach((l, i) => {
      r(l.x, l.y, 3, l.h - 1, s.pants);
      if (i === 0) r(l.x, l.y, 3, l.h - 1, 'rgba(0,0,0,0.3)');
      r(l.x, l.y + l.h - 1, 4, 1, s.shoes || O);
    });

    // arms behind the body
    const arms = s.arms || 'swing';
    const sw = [0, 1, 0, -1][ph];
    const wave = Math.floor(t * 8) % 2;
    if (arms === 'swing') { r(5 - sw, u(11), 2, 6, shirtShade); r(5 - sw, u(17), 2, 1, s.skinShade); }
    if (arms === 'forward') {
      const a = (ph % 2);
      r(9, u(11 + a), 5, 2, shirtShade); r(14, u(11 + a), 2, 2, s.skinShade);
    }

    // torso
    r(3, u(10), 8, 9, O);
    r(4, u(11), 6, 7, s.shirt);
    r(4, u(17), 6, 1, shirtShade);
    if (s.tie) { r(7, u(11), 2, 1, s.tie); r(7, u(12), 2, 3, s.tie); r(7, u(15), 1, 1, s.tie); }
    if (s.torn) { r(5, u(15), 1, 2, s.skin); r(9, u(12), 1, 1, s.skin); r(4, u(17), 2, 1, O); r(8, u(17), 1, 1, O); }

    // arms in front
    if (arms === 'swing') { r(6 + sw, u(11), 2, 6, s.shirt); r(6 + sw, u(17), 2, 1, s.skin); }
    if (arms === 'flail' || arms === 'up') {
      const a = arms === 'up' ? 0 : wave, b = arms === 'up' ? 0 : 1 - wave;
      r(1, u(4 + a), 2, 7 - a, shirtShade); r(1, u(2 + a), 2, 2, s.skinShade);
      r(11, u(4 + b), 2, 7 - b, s.shirt); r(11, u(2 + b), 2, 2, s.skin);
    }
    if (arms === 'forward') {
      const a = 1 - (ph % 2);
      r(10, u(13 + a), 5, 2, s.shirt); r(15, u(13 + a), 2, 2, s.skin);
    }
    if (arms === 'carry') { r(9, u(13), 4, 2, s.shirt); r(13, u(13), 1, 2, s.skin); }

    // head
    if (s.face) {
      r(1, u(-1), 12, 12, O);
      ctx.drawImage(s.face, flip ? x0 + 2 : x0 + 2, y0 + u(0), 10, 10);
    } else {
      r(2, u(0), 10, 10, O);
      r(3, u(1), 8, 8, s.skin);
      r(3, u(8), 8, 1, s.skinShade);
      const h = s.hair;
      switch (s.hairStyle) {
        case 'spiky':
          r(3, u(1), 8, 2, h); r(3, u(3), 2, 2, h);
          r(3, u(-1), 1, 1, h); r(5, u(-1), 2, 1, h); r(8, u(-1), 1, 1, h); r(10, u(0), 2, 1, h);
          break;
        case 'long': r(3, u(1), 8, 2, h); r(1, u(1), 4, 10, h); break;
        case 'bun': r(3, u(1), 8, 2, h); r(3, u(3), 2, 1, h); r(3, u(-2), 4, 2, h); break;
        case 'curly':
          r(2, u(-1), 10, 3, h); r(1, u(1), 3, 5, h); r(3, u(-2), 2, 1, h); r(7, u(-2), 3, 1, h); break;
        case 'bald': r(5, u(2), 2, 1, 'rgba(255,255,255,0.5)'); r(3, u(4), 1, 2, h); break;
        case 'messy': r(3, u(1), 3, 1, h); r(8, u(1), 2, 1, h); r(4, u(2), 1, 1, h); break;
        default: r(3, u(1), 8, 2, h); r(3, u(3), 2, 2, h);
      }
      // eyes
      const eyes = s.eyes || 'normal';
      if (eyes === 'zombie') { r(8, u(4), 3, 2, C.zombieDark); r(9, u(4), 1, 1, C.red); }
      else if (eyes === 'panic') { r(8, u(3), 3, 3, '#fff'); r(9, u(4), 1, 1, O); r(8, u(2), 3, 1, O); }
      else if (eyes === 'happy') { r(8, u(5), 1, 1, O); r(9, u(4), 1, 1, O); r(10, u(5), 1, 1, O); }
      else if (eyes === 'dead') { r(8, u(3), 1, 1, O); r(10, u(3), 1, 1, O); r(9, u(4), 1, 1, O); r(8, u(5), 1, 1, O); r(10, u(5), 1, 1, O); }
      else r(9, u(4), 1, 2, O);
      if (s.glasses) { r(7, u(3), 5, 1, O); r(7, u(3), 1, 3, O); r(11, u(3), 1, 3, O); r(7, u(6), 5, 1, O); }
      // mouth
      const m = s.mouth || 'neutral';
      if (m === 'panic') { r(9, u(7), 2, 2, O); }
      else if (m === 'smile') { r(8, u(6), 1, 1, O); r(9, u(7), 2, 1, O); }
      else if (m === 'zombie') { r(7, u(7), 4, 1, O); r(8, u(7), 1, 1, '#fff'); r(10, u(8), 1, 1, O); }
      else r(9, u(7), 2, 1, O);
    }
    if (s.sweat) r(12, u(1 + (ph % 2)), 1, 2, C.cyan);
  }
  TLC.drawPerson = drawPerson;

  const ZOMBIE_SHIRTS = [['#f1ede4', '#b9b2a3'], ['#3a3a3a', '#1f1f1f'], ['#ff2a1f', '#a8140c'], ['#8a867d', '#5a5650'], ['#f1ede4', '#b9b2a3'], ['#3a3a3a', '#1f1f1f']];
  function zombieSpec(seed, t) {
    const sh = ZOMBIE_SHIRTS[seed % ZOMBIE_SHIRTS.length];
    return {
      t, facing: -1, legs: 'shuffle', arms: 'forward', eyes: 'zombie', mouth: 'zombie', torn: true,
      skin: C.zombie, skinShade: C.zombieShade, hair: seed % 3 === 0 ? '#0d0d0d' : '#3f5a00', hairStyle: 'messy',
      shirt: sh[0], shirtShade: sh[1], tie: seed % 2 ? C.ink : null, pants: seed % 2 ? '#2a2a2a' : '#141414', shoes: O_()
    };
  }
  function O_() { return C.outline; }
  TLC.zombieSpec = zombieSpec;

  TLC.drawZombie = (ctx, x, y, t, seed = 0, extra) => drawPerson(ctx, x, y, Object.assign(zombieSpec(seed, t), extra || {}));

  /* --------------------------- Obstacles --------------------------- */
  function drawChair(ctx, x, y, t) {
    const r = R(ctx, Math.round(x), Math.round(y));
    r(1, 0, 6, 10, C.outline); r(2, 1, 4, 8, C.red); r(2, 1, 1, 8, '#ff7a70');
    r(1, 8, 13, 4, C.outline); r(2, 9, 11, 2, C.red); r(2, 9, 11, 1, '#ff7a70');
    r(12, 6, 2, 3, C.outline);
    r(7, 12, 2, 2, C.ink);
    r(1, 14, 13, 1, C.outline);
    const w = Math.floor(t * 12) % 2;
    [[1, 15], [6, 15], [11, 15]].forEach(([wx, wy]) => { r(wx, wy, 3, 1, C.outline); r(wx + w, wy, 1, 1, C.paper); });
  }

  function drawDesk(ctx, x, y) {
    const r = R(ctx, Math.round(x), Math.round(y));
    r(4, 0, 12, 8, C.outline); r(5, 1, 10, 5, '#1f1f1f'); r(6, 2, 4, 1, C.lime); r(6, 4, 6, 1, C.lime);
    r(9, 7, 2, 1, C.ink);
    r(18, 4, 6, 4, C.ink); r(19, 5, 4, 3, C.paper); // mug
    r(-1, 7, 32, 5, C.ink); r(0, 8, 30, 3, C.red); r(0, 8, 30, 1, '#ff7a70');
    r(1, 12, 3, 6, C.ink); r(26, 12, 3, 6, C.ink);
    r(16, 12, 9, 6, C.ink); r(17, 13, 7, 2, C.red); r(17, 16, 7, 1, C.red); r(20, 13, 1, 1, C.paper);
  }

  function drawBox(ctx, x, y, tall) {
    const draw = (by) => {
      const r = R(ctx, Math.round(x), Math.round(y + by));
      r(0, 0, 12, 10, C.ink); r(1, 1, 10, 8, '#c9a46a'); r(1, 1, 10, 1, '#e0c48e');
      r(1, 4, 10, 2, C.red); r(3, 4, 2, 2, C.ink); r(7, 4, 2, 2, C.ink);
    };
    if (tall) { draw(0); draw(9); } else draw(0);
  }

  function drawCables(ctx, x, y, t) {
    const r = R(ctx, Math.round(x), Math.round(y));
    r(0, 3, 4, 1, C.outline); r(3, 2, 3, 1, C.outline); r(5, 3, 4, 1, C.outline); r(8, 1, 1, 2, C.outline);
    r(8, 1, 4, 1, C.outline); r(11, 2, 1, 2, C.outline); r(11, 4, 7, 1, C.outline);
    r(1, 4, 6, 1, C.red); r(6, 3, 1, 1, C.red); r(7, 4, 5, 1, C.red); r(12, 3, 3, 1, C.red);
    r(14, 2, 3, 3, C.ink); r(17, 3, 1, 1, C.paper);
    if (Math.floor(t * 9) % 3 === 0) { r(16, 0, 1, 1, C.lime); r(18, 1, 1, 1, C.paper); r(15, 0, 1, 1, C.lime); }
  }

  function drawMeeting(ctx, x, y, t) {
    const X = Math.round(x), Y = Math.round(y);
    const r = R(ctx, X, Y);
    r(0, 0, 44, 22, C.ink); r(1, 1, 42, 20, '#ffffff');
    TLC.ctext(ctx, 'MEETING', X + 22, Y + 1.5, { size: 10.5, color: Math.floor(t * 4) % 2 ? C.red : C.ink, align: 'center' });
    r(5, 17, 3, 2, C.ink); r(10, 15, 3, 4, C.ink); r(15, 16, 3, 3, C.ink); r(20, 14, 3, 5, C.red);
    r(30, 14, 10, 1, C.ink); r(30, 16, 7, 1, C.ink);
    r(3, 22, 3, 5, C.ink); r(38, 22, 3, 5, C.ink); r(4, 24, 36, 1, C.ink);
    r(2, 27, 5, 1, C.red); r(37, 27, 5, 1, C.red);
  }

  function drawAllHands(ctx, x, y, t) {
    const X = Math.round(x), Y = Math.round(y);
    const r = R(ctx, X, Y);
    // projector screen
    r(6, 0, 98, 44, C.ink); r(8, 2, 94, 40, '#ffffff');
    r(8, 2, 94, 13, Math.floor(t * 5) % 2 ? C.red : C.ink);
    TLC.ctext(ctx, 'ALL-HANDS', X + 55, Y + 2.5, { size: 10.5, color: '#ffffff', align: 'center' });
    TLC.ctext(ctx, 'MEETING', X + 55, Y + 15, { size: 12, color: C.ink, align: 'center' });
    TLC.ctext(ctx, 'Q4 SYNERGY · 9AM–6PM', X + 55, Y + 31, { size: 6, font: 'mono', color: C.red, align: 'center' });
    // tiers
    r(0, 66, 110, 44, C.ink); r(1, 67, 108, 43, '#2a2a2a'); r(1, 86, 108, 1, C.red); r(1, 67, 108, 1, C.red);
    // crowd (3 rows)
    for (let i = 0; i < 7; i++) TLC.drawZombie(ctx, X + 2 + i * 15, Y + 43 + ((i + Math.floor(t * 4)) % 2), t + i * 0.3, i + 2);
    for (let i = 0; i < 7; i++) TLC.drawZombie(ctx, X + 6 + i * 14, Y + 63 + ((i + Math.floor(t * 4) + 1) % 2), t + i * 0.2, i + 5);
    for (let i = 0; i < 7; i++) TLC.drawZombie(ctx, X + 1 + i * 15, Y + 86, t + i * 0.25, i + 1);
  }

  TLC.drawObstacle = function (ctx, o, t) {
    switch (o.type) {
      case 'zombie': TLC.drawZombie(ctx, o.x, o.y, t + o.seed, o.seed); break;
      case 'chair': drawChair(ctx, o.x, o.y, t); break;
      case 'desk': drawDesk(ctx, o.x, o.y); break;
      case 'box': drawBox(ctx, o.x, o.y, o.tall); break;
      case 'cables': drawCables(ctx, o.x, o.y, t); break;
      case 'meeting': drawMeeting(ctx, o.x, o.y, t); break;
      case 'allhands': drawAllHands(ctx, o.x, o.y, t); break;
    }
  };

  /* --------------------------- Collectibles --------------------------- */
  function drawItem(ctx, type, x, y, t) {
    const X = Math.round(x), Y = Math.round(y);
    const r = R(ctx, X, Y);
    const O = C.outline;
    if (type === 'coffee') {
      const s = Math.floor(t * 6) % 2;
      r(2 + s, 0, 1, 2, C.ink); r(4 - s, 0, 1, 2, C.ink);
      r(0, 3, 8, 8, O); r(1, 3, 6, 7, '#ffffff'); r(1, 3, 6, 1, '#3a2418'); r(1, 6, 6, 2, C.red);
      r(8, 5, 2, 4, O); r(8, 6, 1, 2, '#ffffff');
    } else if (type === 'pizza') {
      r(0, 0, 11, 3, O); r(1, 1, 9, 2, '#c97a2a');
      const rows = [[1, 9], [1, 9], [2, 7], [2, 7], [3, 5], [4, 3], [5, 1]];
      rows.forEach(([cx, w], i) => { r(cx - 1, 3 + i, w + 2, 1, O); r(cx, 3 + i, w, 1, C.yellow2); });
      r(3, 4, 2, 2, C.red2); r(7, 4, 1, 1, C.red2); r(5, 7, 2, 1, C.red2);
    } else if (type === 'energy') {
      r(0, 0, 7, 12, O); r(1, 1, 5, 10, C.ink); r(1, 1, 5, 1, C.paper); r(1, 10, 5, 1, C.paper);
      r(3, 3, 2, 1, C.lime); r(2, 4, 2, 1, C.lime); r(3, 5, 2, 1, C.lime); r(2, 6, 2, 1, C.lime); r(2, 7, 1, 1, C.lime);
    } else if (type === 'laptop') {
      r(1, 0, 13, 9, O); r(2, 1, 11, 7, '#1f1f1f');
      const g = Math.floor(t * 8) % 3;
      r(3, 2, 3 + g, 1, C.lime); r(3, 4, 6, 1, C.lime); r(3, 6, 2 + g, 1, C.lime);
      r(0, 9, 15, 3, O); r(1, 9, 13, 2, C.paper2); r(6, 10, 3, 1, C.ink);
    }
  }
  TLC.drawItem = drawItem;
  TLC.ITEM_SIZE = { coffee: [10, 11], pizza: [11, 10], energy: [7, 12], laptop: [15, 12] };

  function drawPattern(ctx, rows, x, y, map, scale = 1) {
    for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
      const ch = rows[j][i];
      if (ch === '.') continue;
      ctx.fillStyle = map[ch];
      ctx.fillRect(x + i * scale, y + j * scale, scale, scale);
    }
  }
  TLC.drawPattern = drawPattern;

  const HEART = ['.kk.kk.', 'krrkrrk', 'krwrrrk', 'krrrrrk', '.krrrk.', '..krk..', '...k...'];
  TLC.drawHeart = (ctx, x, y, full, scale = 1) =>
    drawPattern(ctx, HEART, x, y, full ? { k: C.outline, r: C.red, w: '#ffb3c8' } : { k: C.outline, r: C.gray3, w: C.gray3 }, scale);

  const SPEAKER = ['...k....', '..kk....', 'kkwk....', 'kwwk....', 'kwwk....', 'kkwk....', '..kk....', '...k....'];
  TLC.drawSpeaker = (ctx, x, y, muted) => {
    drawPattern(ctx, SPEAKER, x, y, { k: C.outline, w: C.white });
    ctx.fillStyle = muted ? C.red : C.white;
    if (muted) { for (let i = 0; i < 4; i++) { ctx.fillRect(x + 5 + i, y + 2 + i, 1, 1); ctx.fillRect(x + 8 - i, y + 2 + i, 1, 1); } }
    else { ctx.fillRect(x + 5, y + 3, 1, 2); ctx.fillRect(x + 7, y + 2, 1, 4); }
  };

  /* --------------------------- Rescue van & crates --------------------------- */
  TLC.drawVan = function (ctx, x, y, t, moving, label) {
    const X = Math.round(x), Y = Math.round(y);
    const r = R(ctx, X, Y);
    const O = C.outline;
    // roof cargo
    r(6, -6, 12, 6, O); r(7, -5, 10, 4, '#c9a46a'); r(11, -5, 2, 4, C.paper);
    r(20, -5, 14, 5, O); r(21, -4, 12, 3, C.red); r(21, -4, 12, 1, C.paper);
    r(36, -6, 8, 6, O); r(37, -5, 6, 4, C.paper);
    // body: acid lime with ink lettering and a red stripe
    r(0, 0, 58, 26, O); r(1, 1, 56, 24, C.lime); r(1, 20, 56, 5, '#8fc400');
    r(1, 14, 56, 3, C.red);
    TLC.ctext(ctx, label || 'SUPPLIES', X + 29, Y + 2, { size: 10.5, color: C.ink, align: 'center' });
    r(30, 17, 1, 3, O);
    // cab
    r(57, 7, 17, 19, O); r(58, 8, 15, 17, C.lime); r(58, 20, 15, 5, '#8fc400');
    r(62, 9, 10, 7, O); r(63, 10, 8, 5, '#2a2a2a'); r(64, 10, 2, 2, C.paper);
    r(73, 18, 2, 3, '#ffffff');
    r(73, 22, 2, 3, O);
    // lights on top
    const blink = Math.floor(t * 6) % 2;
    r(60, 4, 3, 3, blink ? C.red : '#5a0a06'); r(66, 4, 3, 3, blink ? '#5a0a06' : C.red);
    // wheels
    const spin = moving ? Math.floor(t * 16) % 4 : 0;
    [10, 56].forEach(wx => {
      r(wx, 22, 10, 10, O); r(wx + 1, 21, 8, 1, O); r(wx + 1, 32, 8, 1, O);
      r(wx + 3, 24, 4, 6, '#3a3a3a'); r(wx + 2, 25, 6, 4, '#3a3a3a');
      const sp = [[4, 25], [6, 26], [4, 28], [3, 26]][spin];
      r(wx + sp[0], sp[1], 2, 2, C.paper);
    });
  };

  TLC.drawCrate = function (ctx, x, y, kind) {
    const r = R(ctx, Math.round(x), Math.round(y));
    const O = C.outline;
    if (kind === 'pizza') { r(0, 2, 12, 5, O); r(1, 3, 10, 3, C.white); r(1, 5, 10, 1, '#c0cbdc'); r(4, 3, 4, 1, C.red2); }
    else {
      const col = kind === 'energy' ? C.lime : kind === 'snacks' ? C.red : '#c9a46a';
      r(0, 0, 12, 9, O); r(1, 1, 10, 7, col); r(1, 1, 10, 1, 'rgba(255,255,255,0.35)'); r(5, 1, 2, 7, 'rgba(0,0,0,0.25)');
      if (kind === 'coffee') { r(3, 3, 3, 3, C.white); r(6, 4, 1, 1, C.white); r(3, 3, 3, 1, '#733e39'); }
    }
  };

  /* --------------------------- Office background --------------------------- */
  // Built once at LS x resolution so the photocopy texture and lettering stay sharp.
  // Background = desaturated, washed-out "photocopy"; gameplay sprites stay full colour and ink-outlined.
  const LS = 4;
  let wallLayer, midLayer;

  function photocopy(g, w, h, wash) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, w * LS, h * LS);
    g.globalCompositeOperation = 'multiply'; g.fillStyle = C.paper; g.fillRect(0, 0, w * LS, h * LS);
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(241,237,228,${wash})`; g.fillRect(0, 0, w * LS, h * LS);
    // halftone dots
    g.fillStyle = 'rgba(13,13,13,0.10)';
    for (let y = 0; y < h * LS; y += 6) for (let x = (y / 6) % 2 ? 3 : 0; x < w * LS; x += 6) g.fillRect(x, y, 2, 2);
    g.globalCompositeOperation = 'source-over';
    g.setTransform(LS, 0, 0, LS, 0, 0);
  }

  function buildOffice() {
    const rand = rng(1337);
    // Far layer: wall with a window on the burning city
    const [w, g] = canvas(160 * LS, 152 * LS);
    g.setTransform(LS, 0, 0, LS, 0, 0);
    const r = R(g, 0, 0);
    r(0, 0, 160, 152, '#b9b2a3');
    for (let x = 0; x < 160; x += 40) r(x, 12, 1, 134, '#8a867d');
    r(14, 22, 132, 74, '#3a3a3a'); r(16, 24, 128, 70, '#e8e2d4');
    let bx = 16;
    while (bx < 144) {
      const bw = 8 + Math.floor(rand() * 14), bh = 18 + Math.floor(rand() * 42);
      const top = 94 - bh;
      r(bx, top, Math.min(bw, 144 - bx), bh, '#2a2a2a');
      for (let wy = top + 3; wy < 92; wy += 4) for (let wx = bx + 2; wx < Math.min(bx + bw, 144) - 1; wx += 3) {
        if (rand() < 0.2) r(wx, wy, 1, 2, '#d8d2c4');
      }
      bx += bw + 1;
    }
    r(79, 24, 2, 70, '#3a3a3a'); r(16, 58, 128, 2, '#3a3a3a');
    r(12, 96, 136, 3, '#5a5650');
    r(0, 144, 160, 8, '#5a5650');
    photocopy(g, 160, 152, 0.3);
    // red sun behind the skyline + an X of tape on the glass
    g.save(); g.beginPath(); g.rect(16, 24, 128, 70); g.clip();
    g.globalCompositeOperation = 'darken';
    g.fillStyle = C.red; g.beginPath(); g.arc(112, 62, 22, 0, Math.PI * 2); g.fill();
    g.globalCompositeOperation = 'source-over';
    g.restore();
    g.strokeStyle = 'rgba(13,13,13,0.5)'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(22, 30); g.lineTo(70, 88); g.moveTo(70, 30); g.lineTo(22, 88); g.stroke();
    wallLayer = w;

    // Mid layer: furniture & flyers (transparent, photocopied too)
    const [m, mg] = canvas(256 * LS, 152 * LS);
    mg.setTransform(LS, 0, 0, LS, 0, 0);
    const q = R(mg, 0, 0);
    q(8, 108, 22, 44, '#1a1a1a'); q(9, 109, 20, 42, '#8b8b8b'); [112, 126, 140].forEach(y => { q(10, y, 18, 12, '#a8a8a8'); q(16, y + 5, 6, 2, '#1a1a1a'); });
    q(48, 138, 14, 14, '#1a1a1a'); q(49, 139, 12, 12, '#7a7a7a');
    [[54, 116, 3, 22], [48, 124, 6, 3], [57, 120, 7, 3], [45, 130, 9, 3], [58, 128, 8, 3]].forEach(([x, y, w2, h2]) => q(x, y, w2, h2, '#3a3a3a'));
    q(92, 100, 16, 16, '#1a1a1a'); q(93, 101, 14, 14, '#c8c8c8');
    q(90, 116, 20, 36, '#1a1a1a'); q(91, 117, 18, 35, '#b0b0b0');
    q(196, 124, 30, 28, '#1a1a1a'); q(197, 125, 28, 27, '#6a6a6a');
    q(199, 112, 24, 13, '#1a1a1a'); q(200, 113, 22, 11, '#bdbdbd'); q(203, 110, 14, 3, '#eeeeee');
    q(206, 34, 14, 14, '#1a1a1a'); q(207, 35, 12, 12, '#eeeeee'); q(212, 37, 1, 5, '#1a1a1a'); q(212, 41, 4, 1, '#1a1a1a');
    photocopy(mg, 256, 152, 0.45);
    // flyers pasted on the wall (full colour: they are part of the zine look, not gameplay)
    const flyer = (x, y, w2, h2, rot, bg, fg, lines) => {
      mg.save(); mg.translate(x + w2 / 2, y + h2 / 2); mg.rotate(rot);
      mg.globalAlpha = 0.85;
      mg.fillStyle = C.ink; mg.fillRect(-w2 / 2 + 1, -h2 / 2 + 1, w2, h2);
      mg.fillStyle = bg; mg.fillRect(-w2 / 2, -h2 / 2, w2, h2);
      lines.forEach(([txt, size, dy]) => TLC.ctext(mg, txt, 0, -h2 / 2 + dy, { size, color: fg, align: 'center' }));
      mg.restore();
    };
    flyer(128, 30, 48, 34, -0.06, C.lime, C.ink, [['SYNERGY', 10, 3], ['IS A', 7, 15], ['LIE', 9, 22]]);
    flyer(226, 64, 26, 14, 0.08, C.red, C.paper, [['EXIT?', 8, 3]]);
    flyer(160, 76, 22, 22, 0.12, C.paper, C.red, [['NO', 8, 2], ['HOPE', 7, 11]]);
    midLayer = m;
  }
  TLC.buildOffice = buildOffice;

  function tile(ctx, img, off, y) {
    const w = img.width / LS, h = img.height / LS;
    let x = -(((off % w) + w) % w);
    for (; x < 320; x += w) ctx.drawImage(img, Math.round(x), y, w, h);
  }

  /** Draws the office corridor. scroll = distance travelled in pixels. */
  TLC.drawOffice = function (ctx, scroll, t, opts = {}) {
    if (!wallLayer) buildOffice();
    tile(ctx, wallLayer, scroll * 0.3, 0);
    tile(ctx, midLayer, scroll * 0.6, 0);
    // ceiling + lights
    ctx.fillStyle = C.ink; ctx.fillRect(0, 0, 320, 12);
    const off = ((scroll * 0.6) % 96 + 96) % 96;
    for (let i = -1; i < 5; i++) {
      const lx = Math.round(i * 96 - off + 20);
      const flicker = (i + Math.floor(scroll / 96)) % 3 === 0 && Math.sin(t * 23) > 0.3;
      ctx.fillStyle = flicker ? '#3a3a3a' : C.paper; ctx.fillRect(lx + 1, 7, 32, 3);
      if (!flicker) { ctx.fillStyle = 'rgba(241,237,228,0.07)'; ctx.beginPath(); ctx.moveTo(lx, 10); ctx.lineTo(lx + 34, 10); ctx.lineTo(lx + 56, 152); ctx.lineTo(lx - 22, 152); ctx.fill(); }
    }
    // floor: black, with chalky lines and a lime edge
    ctx.fillStyle = '#141414'; ctx.fillRect(0, 152, 320, 28);
    ctx.fillStyle = C.lime; ctx.fillRect(0, 152, 320, 1);
    ctx.fillStyle = C.ink; ctx.fillRect(0, 153, 320, 1);
    const fo = ((scroll % 32) + 32) % 32;
    ctx.fillStyle = 'rgba(241,237,228,0.10)';
    for (let x = -fo - 32; x < 320; x += 32) { ctx.fillRect(Math.round(x), 154, 1, 26); ctx.fillRect(Math.round(x) + 6, 166, 14, 1); }
    // alarm pulse
    if (opts.alarm !== false) {
      const a = Math.max(0, Math.sin(t * 3.2)) * (opts.alarmStrength || 0.09);
      ctx.fillStyle = `rgba(255,42,31,${a.toFixed(3)})`; ctx.fillRect(0, 0, 320, 180);
    }
  };

  /* --------------------------- Photo avatar --------------------------- */
  function pixelate(img, size) {
    const sw = img.naturalWidth || img.width, sh = img.naturalHeight || img.height;
    const side = Math.min(sw, sh);
    const sx = (sw - side) / 2;
    const sy = sh > sw ? (sh - side) * 0.25 : 0;
    // progressive downscale keeps the colours of the face
    let src = img, sX = sx, sY = sy, sS = side;
    while (sS / 2 > size * 2) {
      const half = Math.max(size, Math.floor(sS / 2));
      const [c, g] = canvas(half, half);
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      g.drawImage(src, sX, sY, sS, sS, 0, 0, half, half);
      src = c; sX = 0; sY = 0; sS = half;
    }
    const [out, og] = canvas(size, size);
    og.imageSmoothingEnabled = true; og.imageSmoothingQuality = 'high';
    og.drawImage(src, sX, sY, sS, sS, 0, 0, size, size);
    try {
      // posterize + a little contrast for the pixel-art look
      // (fails silently on file:// with an external image: the photo is still pixelated)
      const d = og.getImageData(0, 0, size, size);
      const p = d.data;
      for (let i = 0; i < p.length; i += 4) {
        for (let k = 0; k < 3; k++) {
          let v = (p[i + k] - 128) * 1.15 + 128;
          v = Math.round(Math.max(0, Math.min(255, v)) / 51) * 51;
          p[i + k] = v;
        }
        p[i + 3] = 255;
      }
      og.putImageData(d, 0, 0);
    } catch (e) { /* tainted canvas: keep the smooth version */ }
    return out;
  }

  TLC.Avatar = {
    face: null,
    portrait: null,
    load(src) {
      return new Promise(resolve => {
        if (!src) return resolve(false);
        const img = new Image();
        img.onload = () => { this.face = pixelate(img, 10); this.portrait = pixelate(img, 32); resolve(true); };
        img.onerror = () => { console.warn('[The Last Colleague] avatar photo not found:', src); resolve(false); };
        img.src = src;
      });
    },
    /** 32x32 portrait: the photo if available, otherwise the pixel avatar's head. */
    getPortrait() {
      if (this.portrait) return this.portrait;
      if (!this._defaultPortrait) {
        // 16x16, drawn 1:1 so it scales by whole pixels
        const [c, g] = canvas(16, 16);
        g.fillStyle = '#ff2a1f'; g.fillRect(0, 0, 16, 16);
        drawPerson(g, 1, 3, Object.assign({}, TLC.playerLook(), { face: null, eyes: 'panic', mouth: 'panic', sweat: true }));
        this._defaultPortrait = c;
      }
      return this._defaultPortrait;
    }
  };
})();
