/* 16-bit pixel pipeline.
   Every scene is drawn into a small buffer (PXS pixels per game unit), then
   each frame is snapped to a limited palette with ordered (Bayer) dithering:
   no antialiasing, hard pixel edges, dithered gradients. The buffer is then
   scaled up to the screen with nearest-neighbour, so pixels stay square.
   Brand assets (the logo) are never quantised: they are drawn on top as overlays. */
(function () {
  const TLC = window.TLC;

  // ~60-colour palette: neutrals, night office blues, warm woods, skins,
  // zombie greens, the sofa yellow, alert reds, sunset tones, the UI off-white/red/black.
  const PALETTE = [
    '#0b0c10', '#111111', '#16161d', '#22232c', '#30323d', '#444757', '#5d6173', '#7d8296', '#a3a8b8', '#c9ccd6', '#d9d9d4', '#f5f5f2', '#ffffff',
    '#262b38', '#2e3546', '#353d4e', '#3b4456', '#4a5060',
    '#121a2c', '#1d2742', '#2a3658', '#3b4a72', '#56689a', '#7f95c4',
    '#2b1d16', '#4b3527', '#6b4430', '#8a5a3c', '#b98a55', '#d8b37a', '#ecd3a5',
    '#f2b58a', '#d08159', '#c58a5c', '#8f563b', '#5e3a28',
    '#243319', '#3f5a2a', '#5f7d3e', '#7a8f5c', '#9db07a',
    '#7a5a00', '#c79a12', '#f2c230', '#ffe066',
    '#4a0d0d', '#7d1a1a', '#a81d1d', '#e52b2b', '#ff5a4a', '#fe414d', '#ff8a7a',
    '#3a2440', '#8a3a4a', '#ff8a4a', '#ffcf7a',
    '#1f6b45', '#1fa85b', '#2b5fb0', '#7fe7ff'
  ].map(h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);

  // 32x32x32 lookup table: nearest palette colour (perceptual-ish weights)
  const LUT = new Uint32Array(32768);
  (function build() {
    const le = new Uint32Array(PALETTE.map(([r, g, b]) => (255 << 24) | (b << 16) | (g << 8) | r));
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

  TLC.Pixel = {
    PXS: 1.5,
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
      g.putImageData(img, 0, 0);
    }
  };
})();
