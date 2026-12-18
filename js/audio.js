/* 8-bit sound effects and music, synthesised live with the Web Audio API. */
(function () {
  const TLC = (window.TLC = window.TLC || {});
  let ac = null, master = null, musicBus = null, noiseBuf = null;
  let muted = false;
  try { muted = localStorage.getItem('tlc-muted') === '1'; } catch (e) { /* private mode */ }

  function unlock() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = new AC();
      master = ac.createGain();
      master.gain.value = muted ? 0 : 0.45;
      master.connect(ac.destination);
      musicBus = ac.createGain();
      musicBus.gain.value = 0.32;
      musicBus.connect(master);
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === 'suspended') ac.resume();
  }

  function tone(freq, dur, o = {}) {
    if (!ac) return;
    const t = o.at !== undefined ? o.at : ac.currentTime + (o.delay || 0);
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = o.type || 'square';
    osc.frequency.setValueAtTime(freq, t);
    if (o.slide) osc.frequency.exponentialRampToValueAtTime(o.slide, t + dur);
    const v = o.vol !== undefined ? o.vol : 0.15;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(o.dest || master);
    osc.start(t); osc.stop(t + dur + 0.03);
  }

  function noise(dur, o = {}) {
    if (!ac) return;
    const t = o.at !== undefined ? o.at : ac.currentTime + (o.delay || 0);
    const src = ac.createBufferSource();
    src.buffer = noiseBuf;
    const f = ac.createBiquadFilter();
    f.type = o.filter || 'lowpass';
    f.frequency.value = o.freq || 1500;
    const g = ac.createGain();
    g.gain.setValueAtTime(o.vol !== undefined ? o.vol : 0.2, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(o.dest || master);
    src.start(t); src.stop(t + dur + 0.02);
  }

  const mtof = n => 440 * Math.pow(2, (n - 69) / 12);

  const sfx = {
    select() { tone(660, 0.06, { vol: 0.12 }); tone(990, 0.09, { vol: 0.12, delay: 0.06 }); },
    blip() { tone(1200, 0.03, { vol: 0.06 }); },
    type() { tone(1500 + Math.random() * 300, 0.02, { vol: 0.035 }); },
    jump() { tone(320, 0.13, { vol: 0.12, slide: 700 }); },
    djump() { tone(520, 0.12, { vol: 0.11, slide: 1100 }); noise(0.08, { vol: 0.05, freq: 4000, filter: 'highpass' }); },
    land() { noise(0.05, { vol: 0.06, freq: 500 }); },
    coin(points) {
      const base = points >= 30 ? 1046 : points >= 20 ? 880 : 784;
      tone(base, 0.07, { vol: 0.1 }); tone(base * 1.5, 0.12, { vol: 0.1, delay: 0.06 });
      if (points >= 30) tone(base * 2, 0.12, { vol: 0.08, delay: 0.12 });
    },
    shield() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.1, { vol: 0.09, delay: i * 0.05, type: 'triangle' })); },
    bonk() { tone(200, 0.1, { vol: 0.14, slide: 420, type: 'triangle' }); },
    hit() { noise(0.3, { vol: 0.35, freq: 1100 }); tone(180, 0.32, { vol: 0.18, slide: 45, type: 'sawtooth' }); },
    alarm() { for (let i = 0; i < 3; i++) { tone(880, 0.12, { vol: 0.07, delay: i * 0.26 }); tone(660, 0.12, { vol: 0.07, delay: i * 0.26 + 0.13 }); } },
    countdown(high) { tone(high ? 1046 : 523, high ? 0.25 : 0.1, { vol: 0.1 }); },
    gameover() { [392, 370, 349, 330, 262].forEach((f, i) => tone(f, i === 4 ? 0.7 : 0.22, { vol: 0.13, delay: i * 0.24, type: 'square' })); },
    glitch() { noise(0.6, { vol: 0.18, freq: 2600, filter: 'bandpass' }); tone(90, 0.4, { vol: 0.08, type: 'sawtooth', slide: 60 }); },
    beep() { tone(1760, 0.08, { vol: 0.07, type: 'sine' }); },
    honk() { tone(370, 0.22, { vol: 0.12, type: 'square' }); tone(466, 0.22, { vol: 0.08, type: 'square' }); },
    pop() { tone(600 + Math.random() * 200, 0.06, { vol: 0.08, slide: 1200 }); },
    fanfare() {
      const notes = [[72, 0, 0.14], [72, 0.15, 0.14], [72, 0.3, 0.14], [77, 0.45, 0.5], [79, 0.98, 0.14], [81, 1.13, 0.14], [79, 1.28, 0.14], [84, 1.43, 0.9]];
      notes.forEach(([n, d, len]) => { tone(mtof(n), len, { vol: 0.11, delay: d }); tone(mtof(n - 12), len, { vol: 0.07, delay: d, type: 'triangle' }); });
    }
  };

  /* -------- tiny step sequencer for the background music -------- */
  const SONGS = {
    run: {
      bpm: 150,
      bass: [45, 0, 45, 57, 45, 0, 43, 55, 41, 0, 41, 53, 40, 0, 44, 52],
      lead: [69, 0, 72, 0, 76, 0, 74, 72, 65, 0, 69, 0, 71, 0, 68, 0],
      leadEvery: 2
    },
    calm: {
      bpm: 104,
      bass: [45, 0, 0, 0, 52, 0, 0, 0, 41, 0, 0, 0, 43, 0, 0, 0],
      lead: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      leadEvery: 1
    }
  };
  let timer = null, step = 0, nextAt = 0, song = null, bar = 0;

  function schedule() {
    const spb = 60 / song.bpm / 2; // eighth notes
    while (nextAt < ac.currentTime + 0.25) {
      const i = step % song.bass.length;
      const b = song.bass[i];
      if (b) tone(mtof(b), spb * 0.9, { type: 'triangle', vol: 0.3, dest: musicBus, at: nextAt });
      if (song === SONGS.run) {
        if (i % 2 === 0) noise(0.04, { vol: 0.08, freq: 7000, filter: 'highpass', dest: musicBus, at: nextAt });
        if (i % 8 === 4) noise(0.1, { vol: 0.12, freq: 1800, dest: musicBus, at: nextAt });
        const l = song.lead[i];
        if (l && bar % song.leadEvery === 1) tone(mtof(l), spb * 0.8, { type: 'square', vol: 0.06, dest: musicBus, at: nextAt });
      }
      step++;
      if (step % song.bass.length === 0) bar++;
      nextAt += spb;
    }
  }

  function music(name) {
    stopMusic();
    if (!ac || !SONGS[name]) return;
    song = SONGS[name]; step = 0; bar = 0; nextAt = ac.currentTime + 0.05;
    timer = setInterval(schedule, 50);
    schedule();
  }
  function stopMusic() { if (timer) clearInterval(timer); timer = null; }

  TLC.Audio = {
    unlock,
    sfx,
    music,
    stopMusic,
    get muted() { return muted; },
    toggleMute() {
      muted = !muted;
      try { localStorage.setItem('tlc-muted', muted ? '1' : '0'); } catch (e) { /* ignore */ }
      if (master) master.gain.setTargetAtTime(muted ? 0 : 0.45, ac.currentTime, 0.02);
      return muted;
    }
  };
  // Every sfx call is safe before the first user gesture (it just does nothing).
  Object.keys(sfx).forEach(k => { const f = sfx[k]; sfx[k] = (...a) => { if (ac && !muted) f(...a); }; });
})();
