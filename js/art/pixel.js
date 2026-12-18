/* 16-bit pixel pipeline (VHS look).
   Every scene is drawn into a small buffer (PXS pixels per game unit), then
   each frame is snapped to a limited palette with ordered (Bayer) dithering:
   no antialiasing, hard pixel edges, dithered gradients. The buffer is then
   scaled up to the screen with nearest-neighbour, so pixels stay square.
   Brand assets (the logo) are never quantised: they are drawn on top as overlays. */
(function () {
  const TLC = window.TLC;

  // ~36-colour palette (VHS horror look): neutrals, night office blues, woods, skins,
  // zombie greens, the sofa yellow, alert reds, sunset, Foorban green, the UI off-white/red/black.
  // Pixels are matched against these source colours, then painted with a graded copy
  // (darker, less saturated) so every object keeps its hue: the sofa stays yellow,
  // the fridge stays green. UI colours are never graded.
  const HEX = [
    '#0b0c10', '#111111', '#22232c', '#30323d', '#444757', '#5d6173', '#7d8296', '#a3a8b8', '#d9d9d4', '#f5f5f2',
    '#1d2742', '#2e3546', '#3b4a72', '#56689a',
    '#2b1d16', '#4b3527', '#8a5a3c', '#b98a55', '#ecd3a5',
    '#f2b58a', '#c58a5c', '#8f563b',
    '#243319', '#3f5a2a', '#5f7d3e', '#9db07a',
    '#7a5a00', '#c79a12', '#f2c230',
    '#4a0d0d', '#a81d1d', '#e52b2b', '#ff5a4a',
    '#3a2440', '#ff8a4a', '#1fa85b', '#2b5fb0'
  ];
  const KEEP = ['#0b0c10', '#111111', '#f5f5f2', '#e52b2b', '#ff5a4a'];
  const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const PALETTE = HEX.map(rgb);
  const grade = (h) => {
    const c = rgb(h);
    if (KEEP.includes(h)) return c;
    const l = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
    // 28% less saturation, 16% darker, a faint green-grey tape cast
    return c.map((v, i) => Math.max(0, Math.min(255, Math.round((l + (v - l) * 0.72) * 0.84 * (i === 1 ? 1.03 : i === 2 ? 0.97 : 1)))));
  };
  const OUT = HEX.map(grade);

  // 32x32x32 lookup table: nearest palette colour (perceptual-ish weights)
  const LUT = new Uint32Array(32768);
  (function build() {
    const le = new Uint32Array(OUT.map(([r, g, b]) => (255 << 24) | (b << 16) | (g << 8) | r));
    for (let r = 0; r < 32; r++) for (let g = 0; g < 32; g++) for (let b = 0; b < 32; b++) {
      const R = r * 8 + 4, G = g * 8 + 4, B = b * 8 + 4;
      let best = 0, bd = 1e9;
      for (let i = 0; i < PALETTE.length; i++) {
        const p = PALETTE[i], rm = (R + p[0]) / 2;
        const dr = R - p[0], dg = G - p[1], db = B - p[2];
        const d = (2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db;
        if (d < bd) { bd = d; best = i; }
      }
      LUT[(r << 10) | (g << 5) | b] = le[best];
    }
  })();
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.5) * 10);

  // VHS tape: grain table, then per frame chroma bleed, a rolling tracking band, glitches
  const NOISE = new Int8Array(1 << 16);
  for (let i = 0; i < NOISE.length; i++) NOISE[i] = Math.round((Math.random() - 0.5) * 18);
  let tmp = null;
  function vhs(d32, w, h, V) {
    if (!tmp || tmp.length !== d32.length) tmp = new Uint32Array(d32.length);
    tmp.set(d32);
    const calm = V.reduced;
    const nOff = calm ? 0 : (Math.random() * 65536) | 0;
    const band = calm ? -99 : ((V.t * 22) % (h + 40)) - 20;   // the tracking band rolls upwards
    const bandY = h - band;
    const gl = calm ? 0 : V.glitch;
    for (let y = 0; y < h; y++) {
      const row = y * w;
      const inBand = Math.abs(y - bandY) < 3;
      let sh = inBand ? 2 : 0;
      if (gl > 0 && Math.random() < gl * 0.25) sh += ((Math.random() - 0.5) * 14 * gl) | 0;
      const bright = inBand ? 14 : 0;
      for (let x = 0; x < w; x++) {
        const sx = x - sh, xr = sx - 1 < 0 ? 0 : sx - 1 >= w ? w - 1 : sx - 1, xg = sx < 0 ? 0 : sx >= w ? w - 1 : sx, xb = sx + 1 >= w ? w - 1 : sx + 1 < 0 ? 0 : sx + 1;
        const n = NOISE[(row + x + nOff) & 65535] + bright;
        let r = (tmp[row + xr] & 255) + n, g = ((tmp[row + xg] >> 8) & 255) + n, b = ((tmp[row + xb] >> 16) & 255) + n;
        r = r < 0 ? 0 : r > 255 ? 255 : r; g = g < 0 ? 0 : g > 255 ? 255 : g; b = b < 0 ? 0 : b > 255 ? 255 : b;
        d32[row + x] = 0xff000000 | (b << 16) | (g << 8) | r;
      }
    }
  }

  TLC.Pixel = {
    PXS: 1,
    /** Snap a canvas to the palette in place. */
    quantize(g, w, h) {
      if (this.off) return;
      let img;
      // opened from file:// with a local photo, the canvas can't be read back:
      // keep the chunky pixels, skip the palette snap
      try { img = g.getImageData(0, 0, w, h); } catch (e) { this.off = true; return; }
      const d32 = new Uint32Array(img.data.buffer);
      for (let y = 0; y < h; y++) {
        const row = y * w, by = (y & 3) << 2;
        for (let x = 0; x < w; x++) {
          const i = row + x, v = d32[i];
          const o = BAYER[by | (x & 3)];
          let r = (v & 255) + o, gg = ((v >> 8) & 255) + o, b = ((v >> 16) & 255) + o;
          r = r < 0 ? 0 : r > 255 ? 255 : r; gg = gg < 0 ? 0 : gg > 255 ? 255 : gg; b = b < 0 ? 0 : b > 255 ? 255 : b;
          d32[i] = LUT[((r >> 3) << 10) | ((gg >> 3) << 5) | (b >> 3)];
        }
      }
      if (TLC.VHS && TLC.VHS.on) vhs(d32, w, h, TLC.VHS);
      g.putImageData(img, 0, 0);
    }
  };
})();
