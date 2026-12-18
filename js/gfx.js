/* Pixel art: every sprite is drawn with integer rectangles, no image files. */
(function () {
  const TLC = (window.TLC = window.TLC || {});

  const C = TLC.C = {
    outline: '#1a1c2c', night: '#0b0f1e', navy: '#1d2b53',
    wall: '#262b55', wallDark: '#1d2147', wallLight: '#2f3566',
    floorA: '#39406a', floorB: '#2c3256', floorEdge: '#8b9bb4',
    zombie: '#7ed957', zombieShade: '#4c9a2a', zombieDark: '#2f6b1f',
    red: '#ff004d', red2: '#e43b44', yellow: '#feae34', yellow2: '#ffe762', orange: '#f77622',
    cyan: '#2ce8f5', text2: '#c0cbdc', magenta: '#ff2bd6', white: '#f4f4f4', gray: '#8b9bb4', gray2: '#5a6988', gray3: '#3a4466',
    green: '#63c74d', lime: '#b6ff3b', blue: '#0099db', brown: '#8a5a35', wood: '#b86f50', woodDark: '#743f39'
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

  const ZOMBIE_SHIRTS = [['#5a6988', '#3a4466'], ['#b55088', '#7a3560'], ['#3e8948', '#265c42'], ['#c0cbdc', '#8b9bb4'], ['#8b6d9c', '#5b4a6e'], ['#e8b796', '#b88a6a']];
  function zombieSpec(seed, t) {
    const sh = ZOMBIE_SHIRTS[seed % ZOMBIE_SHIRTS.length];
    return {
      t, facing: -1, legs: 'shuffle', arms: 'forward', eyes: 'zombie', mouth: 'zombie', torn: true,
      skin: C.zombie, skinShade: C.zombieShade, hair: seed % 3 === 0 ? '#3e2731' : '#2f6b1f', hairStyle: 'messy',
      shirt: sh[0], shirtShade: sh[1], tie: seed % 2 ? C.red2 : null, pants: seed % 2 ? '#3a4466' : '#262b44', shoes: O_()
    };
  }
  function O_() { return C.outline; }
  TLC.zombieSpec = zombieSpec;

  TLC.drawZombie = (ctx, x, y, t, seed = 0, extra) => drawPerson(ctx, x, y, Object.assign(zombieSpec(seed, t), extra || {}));

  /* --------------------------- Obstacles --------------------------- */
  function drawChair(ctx, x, y, t) {
    const r = R(ctx, Math.round(x), Math.round(y));
    r(1, 0, 6, 10, C.outline); r(2, 1, 4, 8, '#3b3f6b'); r(2, 1, 1, 8, '#5d6b9b');
    r(1, 8, 13, 4, C.outline); r(2, 9, 11, 2, '#3b3f6b'); r(2, 9, 11, 1, '#5d6b9b');
    r(12, 6, 2, 3, C.outline);
    r(7, 12, 2, 2, C.gray2);
    r(1, 14, 13, 1, C.outline);
    const w = Math.floor(t * 12) % 2;
    [[1, 15], [6, 15], [11, 15]].forEach(([wx, wy]) => { r(wx, wy, 3, 1, C.outline); r(wx + w, wy, 1, 1, C.gray); });
  }

  function drawDesk(ctx, x, y) {
    const r = R(ctx, Math.round(x), Math.round(y));
    r(4, 0, 12, 8, C.outline); r(5, 1, 10, 5, '#124e89'); r(6, 2, 4, 1, C.cyan); r(6, 4, 6, 1, '#2ce8f580');
    r(9, 7, 2, 1, C.gray2);
    r(19, 5, 4, 3, C.white); r(22, 6, 1, 1, C.white); // mug
    r(0, 8, 30, 3, C.wood); r(0, 8, 30, 1, '#d08159'); r(0, 11, 30, 1, C.woodDark);
    r(1, 12, 3, 6, C.woodDark); r(26, 12, 3, 6, C.woodDark);
    r(16, 12, 9, 6, C.woodDark); r(17, 13, 7, 2, C.wood); r(17, 16, 7, 1, C.wood); r(20, 13, 1, 1, C.yellow);
  }

  function drawBox(ctx, x, y, tall) {
    const draw = (by) => {
      const r = R(ctx, Math.round(x), Math.round(y + by));
      r(0, 0, 12, 10, '#5e3a1f'); r(1, 1, 10, 8, '#c28d5a'); r(1, 1, 10, 1, '#dcae7a');
      r(5, 1, 2, 4, '#efe0b0'); r(2, 6, 4, 2, '#8a5a35');
    };
    if (tall) { draw(0); draw(9); } else draw(0);
  }

  function drawCables(ctx, x, y, t) {
    const r = R(ctx, Math.round(x), Math.round(y));
    r(0, 3, 4, 1, C.outline); r(3, 2, 3, 1, C.outline); r(5, 3, 4, 1, C.outline); r(8, 1, 1, 2, C.outline);
    r(8, 1, 4, 1, C.outline); r(11, 2, 1, 2, C.outline); r(11, 4, 7, 1, C.outline);
    r(1, 4, 6, 1, C.yellow); r(6, 3, 1, 1, C.yellow); r(7, 4, 5, 1, C.yellow); r(12, 3, 3, 1, C.yellow);
    r(14, 2, 3, 3, C.gray2); r(17, 3, 1, 1, C.gray);
    if (Math.floor(t * 9) % 3 === 0) { r(16, 0, 1, 1, C.yellow2); r(18, 1, 1, 1, C.white); r(15, 0, 1, 1, C.cyan); }
  }

  function drawMeeting(ctx, x, y, t) {
    const r = R(ctx, Math.round(x), Math.round(y));
    r(0, 0, 44, 22, C.outline); r(1, 1, 42, 20, '#c0cbdc'); r(2, 2, 40, 18, C.white);
    TLC.Font.draw(ctx, 'MEETING', Math.round(x) + 2, Math.round(y) + 3, { color: Math.floor(t * 4) % 2 ? C.red : C.red2 });
    r(5, 17, 3, 2, C.blue); r(10, 14, 3, 5, C.blue); r(15, 15, 3, 4, C.blue); r(20, 12, 3, 7, C.red2);
    r(26, 13, 1, 1, C.green); r(27, 14, 1, 1, C.green); r(28, 13, 1, 1, C.green); r(29, 15, 1, 1, C.green); r(30, 16, 1, 1, C.green); r(31, 12, 1, 1, C.green);
    r(34, 12, 6, 1, C.outline); r(34, 14, 4, 1, C.outline); r(34, 16, 5, 1, C.outline);
    r(4, 22, 2, 5, C.gray2); r(38, 22, 2, 5, C.gray2); r(4, 24, 36, 1, C.gray2);
    r(3, 27, 4, 1, C.outline); r(37, 27, 4, 1, C.outline);
  }

  function drawAllHands(ctx, x, y, t) {
    const X = Math.round(x), Y = Math.round(y);
    const r = R(ctx, X, Y);
    // projector screen
    r(6, 0, 98, 44, C.outline); r(8, 2, 94, 40, C.white); r(8, 2, 94, 2, '#c0cbdc');
    TLC.Font.draw(ctx, 'ALL-HANDS', X + 55, Y + 7, { color: Math.floor(t * 5) % 2 ? C.red : C.red2, align: 'center' });
    TLC.Font.draw(ctx, 'MEETING', X + 55, Y + 18, { color: C.outline, align: 'center' });
    TLC.Font.draw(ctx, 'Q4 SYNERGY', X + 55, Y + 29, { color: C.blue, align: 'center' });
    // tiers
    r(0, 66, 110, 44, C.outline); r(1, 67, 108, 43, '#2a2f55'); r(1, 86, 108, 1, C.gray3); r(1, 67, 108, 1, C.gray2);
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
      r(2 + s, 0, 1, 2, '#c0cbdc'); r(4 - s, 0, 1, 2, '#c0cbdc');
      r(0, 3, 8, 8, O); r(1, 3, 6, 7, C.white); r(1, 3, 6, 1, '#733e39'); r(1, 6, 6, 2, '#a05b2c');
      r(8, 5, 2, 4, O); r(8, 6, 1, 2, C.white);
    } else if (type === 'pizza') {
      r(0, 0, 11, 3, O); r(1, 1, 9, 2, '#c97a2a');
      const rows = [[1, 9], [1, 9], [2, 7], [2, 7], [3, 5], [4, 3], [5, 1]];
      rows.forEach(([cx, w], i) => { r(cx - 1, 3 + i, w + 2, 1, O); r(cx, 3 + i, w, 1, C.yellow2); });
      r(3, 4, 2, 2, C.red2); r(7, 4, 1, 1, C.red2); r(5, 7, 2, 1, C.red2);
    } else if (type === 'energy') {
      r(0, 0, 7, 12, O); r(1, 1, 5, 10, '#ff2bd6'); r(1, 1, 5, 1, C.gray); r(1, 10, 5, 1, C.gray);
      r(3, 3, 2, 1, C.lime); r(2, 4, 2, 1, C.lime); r(3, 5, 2, 1, C.lime); r(2, 6, 2, 1, C.lime); r(1, 2, 1, 8, '#ff8ae8');
    } else if (type === 'laptop') {
      r(1, 0, 13, 9, O); r(2, 1, 11, 7, '#124e89');
      const g = Math.floor(t * 8) % 3;
      r(3, 2, 3 + g, 1, C.cyan); r(3, 4, 6, 1, C.lime); r(3, 6, 2 + g, 1, C.cyan);
      r(0, 9, 15, 3, O); r(1, 9, 13, 2, C.gray); r(6, 10, 3, 1, C.gray2);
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
    r(6, -6, 12, 6, O); r(7, -5, 10, 4, '#c28d5a'); r(11, -5, 2, 4, '#efe0b0');
    r(20, -5, 14, 5, O); r(21, -4, 12, 3, C.red2); r(21, -4, 12, 1, C.white);
    r(36, -6, 8, 6, O); r(37, -5, 6, 4, '#ff2bd6');
    // body
    r(0, 0, 58, 26, O); r(1, 1, 56, 24, '#e8f1ff'); r(1, 20, 56, 5, '#9fb3d1');
    r(1, 14, 56, 3, C.lime);
    TLC.Font.draw(ctx, label || 'SUPPLIES', X + 5, Y + 4, { color: C.red2 });
    r(30, 1, 1, 19, '#9fb3d1');
    // cab
    r(57, 7, 17, 19, O); r(58, 8, 15, 17, '#e8f1ff'); r(58, 20, 15, 5, '#9fb3d1');
    r(62, 9, 10, 7, O); r(63, 10, 8, 5, '#9fe3ff'); r(64, 10, 2, 2, '#ffffff');
    r(73, 18, 2, 3, C.yellow2);
    r(73, 22, 2, 3, O);
    // lights on top
    const blink = Math.floor(t * 6) % 2;
    r(60, 4, 3, 3, blink ? C.red : '#7a0024'); r(66, 4, 3, 3, blink ? '#124e89' : C.cyan);
    // wheels
    const spin = moving ? Math.floor(t * 16) % 4 : 0;
    [10, 56].forEach(wx => {
      r(wx, 22, 10, 10, O); r(wx + 1, 21, 8, 1, O); r(wx + 1, 32, 8, 1, O);
      r(wx + 3, 24, 4, 6, C.gray2); r(wx + 2, 25, 6, 4, C.gray2);
      const sp = [[4, 25], [6, 26], [4, 28], [3, 26]][spin];
      r(wx + sp[0], sp[1], 2, 2, C.white);
    });
  };

  TLC.drawCrate = function (ctx, x, y, kind) {
    const r = R(ctx, Math.round(x), Math.round(y));
    const O = C.outline;
    if (kind === 'pizza') { r(0, 2, 12, 5, O); r(1, 3, 10, 3, C.white); r(1, 5, 10, 1, '#c0cbdc'); r(4, 3, 4, 1, C.red2); }
    else {
      const col = kind === 'energy' ? '#ff2bd6' : kind === 'snacks' ? C.yellow : '#c28d5a';
      r(0, 0, 12, 9, O); r(1, 1, 10, 7, col); r(1, 1, 10, 1, 'rgba(255,255,255,0.35)'); r(5, 1, 2, 7, 'rgba(0,0,0,0.25)');
      if (kind === 'coffee') { r(3, 3, 3, 3, C.white); r(6, 4, 1, 1, C.white); r(3, 3, 3, 1, '#733e39'); }
    }
  };

  /* --------------------------- Office background --------------------------- */
  let wallLayer, midLayer;
  function buildOffice() {
    const rand = rng(1337);
    // Far layer: wall with a window on the burning city
    const [w, g] = canvas(160, 152);
    const r = R(g, 0, 0);
    r(0, 0, 160, 152, C.wall);
    for (let x = 0; x < 160; x += 40) r(x, 12, 1, 134, C.wallDark);
    r(0, 12, 160, 1, C.wallLight);
    // window
    r(14, 22, 132, 74, '#5d6b9b'); r(16, 24, 128, 70, '#3b1d4a');
    const sky = ['#2a1b4d', '#3b1d4a', '#4a2250', '#5c2a4f', '#2f6b4a', '#3e8948', '#63c74d'];
    sky.forEach((c, i) => r(16, 24 + i * 10, 128, 10, c));
    r(16, 84, 128, 10, '#7ed957');
    // moon
    r(118, 30, 8, 8, '#e8ffd0'); r(121, 30, 5, 3, '#c9f2a8');
    // skyline
    let bx = 16;
    while (bx < 144) {
      const bw = 8 + Math.floor(rand() * 14), bh = 18 + Math.floor(rand() * 42);
      const top = 94 - bh;
      r(bx, top, Math.min(bw, 144 - bx), bh, '#10142a');
      for (let wy = top + 3; wy < 92; wy += 4) for (let wx = bx + 2; wx < Math.min(bx + bw, 144) - 1; wx += 3) {
        const k = rand();
        if (k < 0.22) r(wx, wy, 1, 2, k < 0.07 ? C.lime : C.yellow);
      }
      if (rand() < 0.3) { r(bx + 2, top - 4, 3, 4, C.orange); r(bx + 3, top - 6, 1, 2, C.yellow); }
      bx += bw + 1;
    }
    // mullions + sill
    r(79, 24, 2, 70, '#5d6b9b'); r(16, 58, 128, 2, '#5d6b9b');
    r(12, 96, 136, 3, '#8b9bb4'); r(12, 99, 136, 1, '#3a4466');
    // crack + caution tape on the window
    r(30, 40, 1, 4, '#c0cbdc'); r(31, 44, 1, 3, '#c0cbdc'); r(29, 47, 1, 3, '#c0cbdc');
    for (let i = 0; i < 26; i++) { r(96 + i, 64 + Math.floor(i / 2), 2, 3, i % 4 < 2 ? C.yellow : C.outline); }
    // baseboard
    r(0, 144, 160, 8, C.wallDark); r(0, 144, 160, 1, C.wallLight);
    wallLayer = w;

    // Mid layer: furniture & props (transparent)
    const [m, mg] = canvas(256, 152);
    const q = R(mg, 0, 0);
    // filing cabinet
    q(8, 108, 22, 44, C.outline); q(9, 109, 20, 42, '#8b9bb4'); [112, 126, 140].forEach(y => { q(10, y, 18, 12, '#a7b5cc'); q(16, y + 5, 6, 2, C.outline); });
    // plant
    q(48, 138, 14, 14, C.outline); q(49, 139, 12, 12, '#c2633a'); q(49, 139, 12, 2, '#e07a4a');
    [[54, 116, 3, 22], [48, 124, 6, 3], [57, 120, 7, 3], [45, 130, 9, 3], [58, 128, 8, 3]].forEach(([x, y, w2, h2]) => q(x, y, w2, h2, '#3e8948'));
    q(55, 114, 2, 4, '#63c74d'); q(60, 119, 4, 2, '#63c74d');
    // water cooler
    q(92, 100, 16, 16, C.outline); q(93, 101, 14, 14, '#2ce8f5'); q(94, 102, 4, 10, '#9ff6ff');
    q(90, 116, 20, 36, C.outline); q(91, 117, 18, 35, '#c0cbdc'); q(96, 124, 3, 3, C.red2); q(102, 124, 3, 3, C.blue);
    // poster
    q(128, 30, 58, 36, C.outline); q(129, 31, 56, 34, '#ff2bd6'); q(131, 33, 52, 30, '#3b1d4a');
    TLC.Font.draw(mg, 'SYNERGY', 157, 37, { color: C.yellow, align: 'center' });
    q(140, 48, 34, 1, C.cyan); q(150, 51, 14, 10, C.outline); q(151, 52, 12, 8, C.zombie); q(153, 54, 2, 2, C.red); q(159, 54, 2, 2, C.red);
    // clock
    q(206, 34, 14, 14, C.outline); q(207, 35, 12, 12, C.white); q(212, 37, 1, 5, C.outline); q(212, 41, 4, 1, C.red);
    // exit sign
    q(226, 70, 26, 11, C.outline); q(227, 71, 24, 9, '#1f8f3a');
    TLC.Font.draw(mg, 'EXIT', 228, 72, { color: '#d8ffd0' });
    // printer on a small cabinet
    q(196, 124, 30, 28, C.outline); q(197, 125, 28, 27, '#5a6988');
    q(199, 112, 24, 13, C.outline); q(200, 113, 22, 11, '#c0cbdc'); q(203, 110, 14, 3, C.white); q(216, 116, 3, 2, C.lime);
    // push the furniture back so it never reads as an obstacle
    mg.globalCompositeOperation = 'source-atop';
    mg.fillStyle = 'rgba(29,33,71,0.42)'; mg.fillRect(0, 0, 256, 152);
    mg.globalCompositeOperation = 'source-over';
    midLayer = m;
  }
  TLC.buildOffice = buildOffice;

  function tile(ctx, img, off, y) {
    const w = img.width;
    let x = -(((off % w) + w) % w);
    for (; x < 320; x += w) ctx.drawImage(img, Math.round(x), y);
  }

  /** Draws the office corridor. scroll = distance travelled in pixels. */
  TLC.drawOffice = function (ctx, scroll, t, opts = {}) {
    if (!wallLayer) buildOffice();
    tile(ctx, wallLayer, scroll * 0.3, 0);
    tile(ctx, midLayer, scroll * 0.6, 0);
    // ceiling + lights
    ctx.fillStyle = '#141a33'; ctx.fillRect(0, 0, 320, 11);
    ctx.fillStyle = C.outline; ctx.fillRect(0, 11, 320, 1);
    const off = ((scroll * 0.6) % 96 + 96) % 96;
    for (let i = -1; i < 5; i++) {
      const lx = Math.round(i * 96 - off + 20);
      const flicker = (i + Math.floor(scroll / 96)) % 3 === 0 && Math.sin(t * 23) > 0.3;
      ctx.fillStyle = C.gray3; ctx.fillRect(lx, 6, 34, 4);
      ctx.fillStyle = flicker ? '#4a5a80' : '#e6f7ff'; ctx.fillRect(lx + 1, 7, 32, 2);
      if (!flicker) { ctx.fillStyle = 'rgba(230,247,255,0.05)'; ctx.beginPath(); ctx.moveTo(lx, 10); ctx.lineTo(lx + 34, 10); ctx.lineTo(lx + 56, 152); ctx.lineTo(lx - 22, 152); ctx.fill(); }
    }
    // floor
    ctx.fillStyle = C.floorB; ctx.fillRect(0, 152, 320, 28);
    ctx.fillStyle = C.floorEdge; ctx.fillRect(0, 152, 320, 1);
    ctx.fillStyle = C.gray3; ctx.fillRect(0, 153, 320, 1);
    const fo = ((scroll % 32) + 32) % 32;
    ctx.fillStyle = C.floorA;
    for (let x = -fo - 32; x < 320; x += 32) { ctx.fillRect(Math.round(x), 154, 16, 12); ctx.fillRect(Math.round(x) + 16, 166, 16, 14); }
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    for (let x = -fo - 32; x < 320; x += 16) ctx.fillRect(Math.round(x), 154, 1, 26);
    // alarm pulse
    if (opts.alarm !== false) {
      const a = Math.max(0, Math.sin(t * 3.2)) * (opts.alarmStrength || 0.09);
      ctx.fillStyle = `rgba(255,0,77,${a.toFixed(3)})`; ctx.fillRect(0, 0, 320, 180);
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
        g.fillStyle = '#3b1d4a'; g.fillRect(0, 0, 16, 16);
        drawPerson(g, 1, 3, Object.assign({}, TLC.playerLook(), { face: null, eyes: 'panic', mouth: 'panic', sweat: true }));
        this._defaultPortrait = c;
      }
      return this._defaultPortrait;
    }
  };
})();
