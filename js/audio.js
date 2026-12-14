'use strict';
// ---------------------------------------------------------------------------
// Synthesised sound effects (Web Audio). No audio files needed.
// Every effect takes an optional gain g (0..1) and stereo pan p (-1..1).
// ---------------------------------------------------------------------------
const Aud = (() => {
  let ac = null, master, sfx, nb, drone = null, music = null;
  const ok = () => !!ac;
  const now = () => ac.currentTime;

  function init() {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); master.gain.value = 0.9;
      const comp = ac.createDynamicsCompressor();
      master.connect(comp); comp.connect(ac.destination);
      sfx = ac.createGain(); sfx.gain.value = 1.7; sfx.connect(master); // effects sit above the music
      nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = nb.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === 'suspended') ac.resume();
  }
  function bus(g = 1, p = 0) {
    const gn = ac.createGain(); gn.gain.value = g;
    if (ac.createStereoPanner) { const pn = ac.createStereoPanner(); pn.pan.value = Math.max(-1, Math.min(1, p)); gn.connect(pn); pn.connect(sfx); }
    else gn.connect(sfx);
    return gn;
  }
  function env(g, t, a, peak, d) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }
  function nz(dest, t, dur, type, freq, q, vol, att = 0.005) {
    const s = ac.createBufferSource(); s.buffer = nb;
    const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ac.createGain(); env(g, t, att, vol, dur);
    s.connect(f); f.connect(g); g.connect(dest);
    s.start(t, Math.random()); s.stop(t + att + dur + 0.05);
    return f;
  }
  function osc(dest, t, dur, type, f0, f1, vol, att = 0.01) {
    const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + att + dur);
    const g = ac.createGain(); env(g, t, att, vol, dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + att + dur + 0.05);
    return o;
  }

  return {
    init,
    step(run, g = 1) { if (!ok()) return; nz(bus(g), now(), run ? 0.09 : 0.06, 'lowpass', run ? 900 : 500, 1, run ? 0.35 : 0.14); },
    click() { if (!ok()) return; nz(bus(0.5), now(), 0.02, 'highpass', 3000, 1, 0.3); },
    creak(g = 1, p = 0, long = false) {
      if (!ok()) return;
      const t = now(), d = long ? 1.6 : 0.7, b = bus(g, p);
      const o = ac.createOscillator(); o.type = 'sawtooth';
      const c = new Float32Array(32); for (let i = 0; i < 32; i++) c[i] = 80 + Math.sin(i * 1.3) * 25 + Math.random() * 35;
      o.frequency.setValueCurveAtTime(c, t, d);
      const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1000; f.Q.value = 3;
      const gg = ac.createGain(); env(gg, t, 0.05, 1.2, d);
      o.connect(f); f.connect(gg); gg.connect(b); o.start(t); o.stop(t + d + 0.1);
    },
    pickup() { if (!ok()) return; const t = now(), b = bus(0.5); osc(b, t, 0.07, 'square', 660, 990, 0.12); osc(b, t + 0.08, 0.1, 'square', 990, 1320, 0.12); },
    blip(pitch = 1, g = 1, p = 0) { if (!ok() || g <= 0.01) return; const b = bus(g * 0.5, p), t = now(); for (let i = 0; i < 3; i++) osc(b, t + i * 0.07, 0.04, 'square', (250 + Math.random() * 200) * pitch, null, 0.08); },
    cry(pitch = 1, g = 1, p = 0) {
      if (!ok() || g <= 0.01) return;
      const b = bus(g, p), t = now(), f0 = 330 * pitch;
      const o = ac.createOscillator(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f0 * 1.35, t + 0.25); o.frequency.linearRampToValueAtTime(f0 * 0.9, t + 0.9);
      const lfo = ac.createOscillator(); lfo.frequency.value = 7; const lg = ac.createGain(); lg.gain.value = f0 * 0.04; lfo.connect(lg); lg.connect(o.frequency);
      const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1300; f.Q.value = 1.5;
      const gg = ac.createGain(); env(gg, t, 0.08, 0.4, 0.85);
      o.connect(f); f.connect(gg); gg.connect(b); o.start(t); lfo.start(t); o.stop(t + 1); lfo.stop(t + 1);
    },
    giggle(pitch = 1, g = 1, p = 0) { if (!ok() || g <= 0.01) return; const b = bus(g, p), t = now(); for (let i = 0; i < 5; i++) osc(b, t + i * 0.09, 0.06, 'triangle', (1000 - i * 80) * pitch, (800 - i * 80) * pitch, 0.18); },
    shout(pitch = 1, g = 1, p = 0) {
      if (!ok() || g <= 0.01) return;
      const b = bus(g, p), t = now();
      const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1000; f.Q.value = 1.2; f.connect(b);
      [0, 0.35, 0.7].forEach((dt, i) => osc(f, t + dt, i === 2 ? 0.6 : 0.25, 'sawtooth', 280 * pitch * (i === 2 ? 1.2 : 1), 260 * pitch, 0.6, 0.02));
    },
    squeak(g = 1, p = 0) {
      if (!ok()) return;
      const t = now(), b = bus(g, p), o = ac.createOscillator(); o.type = 'sine';
      o.frequency.setValueCurveAtTime(new Float32Array([1200, 2100, 1700, 2300, 1100]), t, 0.3);
      const gg = ac.createGain(); env(gg, t, 0.01, 0.4, 0.3); o.connect(gg); gg.connect(b); o.start(t); o.stop(t + 0.4);
    },
    ow() { if (!ok()) return; const t = now(), b = bus(1); nz(b, t, 0.05, 'highpass', 2000, 1, 0.3); osc(b, t + 0.03, 0.35, 'sawtooth', 260, 150, 0.25); },
    breath(g = 1, p = 0) {
      if (!ok() || g <= 0.01) return;
      const t = now(), b = bus(g, p);
      nz(b, t, 0.5, 'lowpass', 380, 1, 0.3, 0.9);
      nz(b, t + 1.5, 0.8, 'lowpass', 260, 1, 0.35, 0.4);
      osc(b, t + 1.5, 1.0, 'sawtooth', 48, 40, 0.06, 0.3);
    },
    mumble(g = 1) {
      if (!ok()) return;
      const t = now(), b = bus(g);
      const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 400; f.connect(b);
      osc(f, t, 1.2, 'sawtooth', 80, 55, 0.35, 0.2); nz(b, t, 1.0, 'lowpass', 300, 1, 0.15, 0.2);
    },
    heart(g = 1) { if (!ok()) return; const t = now(), b = bus(g); osc(b, t, 0.12, 'sine', 70, 40, 0.7); osc(b, t + 0.22, 0.12, 'sine', 65, 38, 0.5); },
    shriek() {
      if (!ok()) return;
      const t = now(), b = bus(1);
      const ws = ac.createWaveShaper(), c = new Float32Array(256);
      for (let i = 0; i < 256; i++) c[i] = Math.tanh((i / 128 - 1) * 4);
      ws.curve = c; ws.connect(b);
      for (let i = 0; i < 4; i++) {
        const o = ac.createOscillator(); o.type = 'sawtooth'; const f = 300 + i * 90;
        o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 4, t + 0.35); o.frequency.exponentialRampToValueAtTime(f * 1.5, t + 1.6);
        const gg = ac.createGain(); env(gg, t, 0.04, 0.15, 1.6); o.connect(gg); gg.connect(ws); o.start(t); o.stop(t + 1.8);
      }
      nz(b, t, 1.4, 'highpass', 1500, 1, 0.3, 0.05);
    },
    rattle(g = 1, p = 0) {
      if (!ok()) return;
      const t = now(), b = bus(g, p);
      nz(b, t, 0.25, 'lowpass', 500, 1, 0.5); // the thump
      for (let i = 0; i < 9; i++) { const dt = i * 0.045 + Math.random() * 0.03; osc(b, t + dt, 0.06, 'triangle', 2500 + Math.random() * 2500, null, 0.18); nz(b, t + dt, 0.03, 'highpass', 4000, 1, 0.25); }
    },
    smash(g = 1, p = 0) {
      if (!ok()) return;
      const t = now(), b = bus(g, p);
      nz(b, t, 0.6, 'highpass', 2500, 0.8, 1.0, 0.002);
      nz(b, t, 0.2, 'lowpass', 600, 1, 0.6);
      for (let i = 0; i < 14; i++) { const dt = Math.random() * 0.5; osc(b, t + dt, 0.12 + Math.random() * 0.2, 'sine', 2000 + Math.random() * 4000, null, 0.2); }
      nz(b, t + 0.35, 0.3, 'highpass', 3500, 1, 0.5);
    },
    crunch(g = 1, p = 0) { if (!ok()) return; const t = now(), b = bus(g, p); for (let i = 0; i < 4; i++) nz(b, t + i * 0.03, 0.03, 'highpass', 3000, 1, 0.3); },
    tap(g = 1, p = 0) { if (!ok()) return; const t = now(), b = bus(g, p); osc(b, t, 0.05, 'square', 420 + Math.random() * 120, 180, 0.25); nz(b, t, 0.04, 'bandpass', 1800, 2, 0.4); },
    clink(g = 1, p = 0) { if (!ok()) return; const t = now(), b = bus(g, p); for (let i = 0; i < 3; i++) osc(b, t + i * 0.06, 0.15, 'sine', 2500 + Math.random() * 1500, null, 0.15); },
    roar(pitch = 1, g = 1, p = 0) { if (!ok()) return; const t = now(), b = bus(g, p); const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 1; f.connect(b); osc(f, t, 0.7, 'sawtooth', 380 * pitch, 220 * pitch, 0.6, 0.05); nz(b, t, 0.6, 'bandpass', 1200, 1, 0.25, 0.05); },
    bang(g = 1, p = 0) { if (!ok()) return; const t = now(), b = bus(g, p); nz(b, t, 0.4, 'lowpass', 300, 1, 0.9); osc(b, t, 0.3, 'sine', 90, 40, 0.6); },
    scuttle(g = 1, p = 0) { if (!ok()) return; nz(bus(g, p), now(), 0.05, 'lowpass', 450, 1, 0.6); },
    scare() {
      if (!ok()) return;
      const t = now(), b = bus(1);
      nz(b, t, 0.8, 'bandpass', 1800, 0.7, 0.9, 0.01);
      for (let i = 0; i < 3; i++) osc(b, t, 0.9, 'sawtooth', 500 + i * 170, 1400 + i * 300, 0.25, 0.01);
    },
    win() { if (!ok()) return; const t = now(), b = bus(0.5); [523, 659, 784, 1047].forEach((f, i) => osc(b, t + i * 0.13, 0.25, 'triangle', f, null, 0.3)); },
    droneOn() {
      if (!ok() || drone) return;
      const g = ac.createGain(); g.gain.setValueAtTime(0.0001, now()); g.gain.exponentialRampToValueAtTime(0.035, now() + 2); g.connect(master);
      const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 300; f.connect(g);
      const os = [55, 82.4, 110.5].map((fr, i) => { const o = ac.createOscillator(); o.type = i === 2 ? 'triangle' : 'sine'; o.frequency.value = fr; o.connect(f); o.start(); return o; });
      const l = ac.createOscillator(); l.frequency.value = 0.1; const lg = ac.createGain(); lg.gain.value = 80; l.connect(lg); lg.connect(f.frequency); l.start();
      drone = { g, os: [...os, l] };
    },
    // Background music: a soft music-box lullaby. setTension(0..1) speeds it up
    // as the noise or light meter rises.
    musicOn() {
      if (!ok() || music) return;
      const g = ac.createGain(); g.gain.setValueAtTime(0.0001, now()); g.gain.exponentialRampToValueAtTime(0.13, now() + 1.5);
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; lp.connect(g); g.connect(master);
      const m = music = { g, lp, step: 0, next: now() + 0.1, tension: 0 };
      // A minor, F, D minor, E: eight quavers per chord, an arpeggio on top and a soft bass note per bar.
      const chords = [[57, 60, 64, 69], [53, 57, 60, 65], [50, 53, 57, 62], [52, 56, 59, 64]];
      const arp = [0, 1, 2, 1, 3, 2, 1, 2];
      const hz = n => 440 * Math.pow(2, (n - 69) / 12);
      const note = (t, n, vol, dur) => {
        const f = hz(n);
        osc(lp, t, dur, 'sine', f, null, vol, 0.005);
        osc(lp, t, dur * 0.4, 'triangle', f * 2, null, vol * 0.25, 0.003); // music-box shimmer
      };
      m.timer = setInterval(() => {
        if (music !== m) return;
        const bpm = 60 + 110 * Math.pow(m.tension, 1.4);
        const q = 30 / bpm; // a quaver
        while (m.next < now() + 0.15) {
          const bar = Math.floor(m.step / 8) % 4, i = m.step % 8, ch = chords[bar];
          const decay = Math.max(0.35, q * 3);
          note(m.next, ch[arp[i]] + 12, i === 0 ? 0.32 : 0.22, decay);
          if (i === 0) osc(lp, m.next, q * 7, 'sine', hz(ch[0] - 12), null, 0.35, 0.04);
          if (m.tension > 0.55 && i % 2 === 0) nz(lp, m.next, 0.04, 'highpass', 5000, 1, 0.12 * m.tension); // ticking when it gets tense
          m.next += q; m.step++;
        }
      }, 25);
    },
    setTension(x) { if (music) music.tension = Math.max(0, Math.min(1, x)); },
    musicOff(fast = false) {
      if (!music) return;
      const m = music; music = null; clearInterval(m.timer);
      m.g.gain.setTargetAtTime(0.0001, now(), fast ? 0.05 : 0.4);
      setTimeout(() => m.g.disconnect(), 3000);
    },
    droneOff() {
      if (!drone) return;
      const d = drone; drone = null;
      d.g.gain.setTargetAtTime(0.0001, now(), 0.3);
      setTimeout(() => d.os.forEach(o => o.stop()), 1500);
    },
  };
})();
