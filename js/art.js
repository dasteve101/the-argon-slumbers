'use strict';
// ---------------------------------------------------------------------------
// All textures and sprites are drawn in code as small pixel-art canvases.
// ---------------------------------------------------------------------------
const Art = (() => {
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  function rng(s) {
    return () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function make(w, h, fn, seed = 1) {
    const c = cv(w, h), g = c.getContext('2d'), r = rng(seed);
    const R = (x, y, a, b, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(a)), Math.max(1, Math.round(b))); };
    fn(R, g, r, w, h);
    return c;
  }
  function tex(c) {
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    return { w: c.width, h: c.height, px: new Uint32Array(d.buffer.slice(0)), canvas: c };
  }
  const rgb = (r, g, b) => `rgb(${r | 0},${g | 0},${b | 0})`;

  // ------------------------------------------------------------------ walls
  function walls() {
    const W = {};
    W.B = make(64, 64, (R, g, r) => {
      R(0, 0, 64, 64, '#2e2a28');
      for (let row = 0; row < 8; row++) {
        const off = row % 2 ? 8 : 0;
        for (let i = -1; i < 4; i++) { const v = r() * 30; R(i * 16 + off + 1, row * 8 + 1, 15, 7, rgb(120 + v, 52 + v * 0.4, 40 + v * 0.3)); }
      }
    }, 1);
    W['#'] = make(64, 64, (R) => {
      R(0, 0, 64, 40, '#6d7d5c');
      for (let x = 0; x < 64; x += 8) R(x, 0, 3, 40, '#768a63');
      for (let y = 6; y < 38; y += 12) for (let x = 4; x < 64; x += 16) { R(x, y, 2, 2, '#a3b28a'); R(x + 8, y + 6, 2, 2, '#a3b28a'); }
      R(0, 38, 64, 3, '#8a6440'); R(0, 41, 64, 23, '#5e4129');
      for (let x = 0; x < 64; x += 16) R(x + 2, 44, 12, 16, '#684a30');
      R(0, 61, 64, 3, '#3c2a1a');
    }, 2);
    W.W = make(64, 64, (R, g, r) => {
      for (let i = 0; i < 4; i++) {
        const v = r() * 20;
        R(i * 16, 0, 16, 64, rgb(110 + v, 72 + v * 0.6, 42 + v * 0.4)); R(i * 16, 0, 1, 64, '#3e2814');
        for (let k = 0; k < 6; k++) R(i * 16 + 2 + r() * 12, r() * 60, 1, 6 + r() * 10, rgb(92 + v, 58, 34));
      }
    }, 3);
    W.K = make(64, 64, (R, g, r) => {
      R(0, 0, 64, 64, '#8e9b9b');
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
        const v = r() * 12, blue = (x + y) % 3 === 0;
        R(x * 16 + 1, y * 16 + 1, 15, 15, blue ? rgb(110, 165 + v, 190 + v) : rgb(222 + v * 0.5, 228 + v * 0.5, 226));
      }
    }, 4);
    W.P = make(64, 64, (R, g, r) => {
      R(0, 0, 64, 64, '#e7bf3f');
      const cols = ['#e74c3c', '#3498db', '#2ecc71', '#9b59b6', '#ffffff'];
      for (let i = 0; i < 14; i++) { const x = 2 + r() * 56, y = 2 + r() * 50, c = cols[i % 5]; R(x, y, 4, 2, c); R(x + 1, y - 1, 2, 4, c); }
      R(0, 58, 64, 6, '#b98d1f');
    }, 5);
    W.N = make(64, 64, (R, g, r) => {
      R(0, 0, 64, 64, '#e8c2cc');
      for (let i = 0; i < 4; i++) { const x = r() * 48, y = r() * 40; R(x, y + 3, 14, 5, '#fbeef1'); R(x + 3, y, 8, 4, '#fbeef1'); }
      for (let i = 0; i < 3; i++) { const x = r() * 54, y = 10 + r() * 40; R(x, y, 6, 4, '#f4d03f'); R(x + 4, y - 3, 3, 3, '#f4d03f'); R(x + 7, y - 2, 2, 1, '#e67e22'); }
      R(0, 58, 64, 6, '#d49aa8');
    }, 6);
    W.T = make(64, 64, (R, g, r) => {
      R(0, 0, 64, 64, '#33507e');
      for (let i = 0; i < 16; i++) R(r() * 62, r() * 56, 2, 2, '#f7e27c');
      R(40, 18, 6, 14, '#dddddd'); R(41, 14, 4, 4, '#e74c3c'); R(38, 28, 2, 5, '#e74c3c'); R(46, 28, 2, 5, '#e74c3c');
      R(42, 32, 2, 4, '#f39c12'); R(42, 21, 2, 2, '#5dade2');
      R(0, 58, 64, 6, '#22385a');
    }, 7);
    W.G = make(64, 64, (R, g, r) => {
      R(0, 0, 64, 64, '#2a2230');
      for (let i = 0; i < 220; i++) { const v = r() * 16; R(r() * 64, r() * 64, 2, 2, rgb(40 + v, 32 + v, 46 + v)); }
      R(8, 40, 10, 18, 'rgba(20,40,25,0.5)');
      for (let k = 0; k < 3; k++) for (let j = 0; j < 18; j++) R(28 + k * 5 + j * 0.6, 10 + j, 1, 1, '#8a7890');
      let x = 50, y = 0;
      for (let j = 0; j < 32; j++) { R(x, y, 1, 2, '#0d0a10'); x += r() < 0.5 ? -1 : 1; y += 2; }
    }, 8);
    W.S = make(64, 64, (R, g, r) => {
      R(0, 0, 64, 64, '#4a2f1a');
      const bc = ['#a93226', '#1f618d', '#196f3d', '#b7950b', '#6c3483', '#ca6f1e', '#d5d8dc'];
      for (let s = 0; s < 4; s++) {
        const y0 = s * 16; R(0, y0, 64, 2, '#6b4526');
        let x = 3;
        while (x < 60) {
          const bw = (3 + r() * 3) | 0, bh = (9 + r() * 4) | 0;
          R(x, y0 + 16 - bh, Math.min(bw, 61 - x), bh, bc[(r() * 7) | 0]);
          x += bw + (r() < 0.15 ? 3 : 0);
        }
      }
      R(0, 0, 3, 64, '#6b4526'); R(61, 0, 3, 64, '#6b4526');
    }, 9);
    W.X = make(64, 64, (R, g, r) => {
      R(0, 0, 64, 64, '#5a5f6e');
      R(12, 8, 40, 40, '#e8e8e8'); R(15, 11, 34, 34, '#0b1430');
      for (let i = 0; i < 10; i++) R(16 + r() * 32, 12 + r() * 32, 1, 1, '#ffffff');
      R(36, 16, 8, 8, '#f5f1d6'); R(39, 15, 7, 8, '#0b1430');
      R(31, 11, 2, 34, '#e8e8e8'); R(15, 27, 34, 2, '#e8e8e8');
      R(6, 4, 8, 50, '#7b241c'); R(50, 4, 8, 50, '#7b241c'); R(4, 2, 56, 4, '#5d4037');
      R(0, 58, 64, 6, '#3d404b');
    }, 10);
    W.D = make(64, 64, (R) => {
      R(0, 0, 64, 64, '#3b2a1d'); R(6, 2, 52, 62, '#8b5a2b');
      R(12, 8, 18, 22, '#7a4e24'); R(34, 8, 18, 22, '#7a4e24'); R(12, 36, 18, 24, '#7a4e24'); R(34, 36, 18, 24, '#7a4e24');
      R(48, 32, 4, 4, '#d4ac0d');
    }, 11);
    W.A = make(64, 64, (R, g) => {
      R(0, 0, 64, 64, '#141018'); R(6, 2, 52, 62, '#3a2c3f'); R(12, 8, 40, 52, '#33263a');
      for (let k = 0; k < 4; k++) for (let j = 0; j < 26; j++) R(16 + k * 4 + j * 0.5, 30 + j, 1, 1, '#9d8aa6');
      R(17, 10, 30, 12, '#d9d2c0');
      g.fillStyle = '#b00000'; g.font = 'bold 9px monospace'; g.textAlign = 'center'; g.fillText('SHHH!', 32, 19);
      R(48, 34, 4, 4, '#888888');
    }, 12);
    const out = {}; for (const k in W) out[k] = tex(W[k]); return out;
  }

  // ----------------------------------------------------------------- floors
  function speckle(base, dots, seed) {
    return make(64, 64, (R, g, r) => { R(0, 0, 64, 64, base); for (let i = 0; i < 260; i++) R(r() * 64, r() * 64, 1, 1, dots[(r() * dots.length) | 0]); }, seed);
  }
  function floors() {
    const F = {};
    F.boards = make(64, 64, (R, g, r) => {
      for (let row = 0; row < 8; row++) {
        const off = (r() * 64) | 0, v = r() * 18;
        R(0, row * 8, 64, 8, rgb(98 + v, 68 + v * 0.6, 42 + v * 0.4));
        R(0, row * 8 + 7, 64, 1, '#2e1f12'); R(off, row * 8, 1, 7, '#2e1f12');
        for (let k = 0; k < 3; k++) R(r() * 60, row * 8 + 2 + r() * 4, 4 + r() * 8, 1, rgb(84 + v, 58, 36));
      }
    }, 20);
    F.tiles = make(64, 64, (R) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) R(x * 16, y * 16, 16, 16, (x + y) % 2 ? '#2c2f33' : '#d8d8d0'); }, 21);
    F.playmat = make(64, 64, (R) => { const c = ['#c0392b', '#2980b9', '#27ae60', '#f1c40f']; for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { R(x * 32, y * 32, 32, 32, c[(x + y * 2) % 4]); R(x * 32, y * 32, 32, 1, '#00000055'); R(x * 32, y * 32, 1, 32, '#00000055'); } }, 22);
    F.pink = speckle('#b98a95', ['#c99aa5', '#a87a85'], 23);
    F.blue = speckle('#3e5a86', ['#4a6896', '#324c74'], 24);
    // Same boards, but one is cracked and warped: a creaky floorboard.
    F.creaky = make(64, 64, (R, g, r) => {
      g.drawImage(F.boards, 0, 0);
      R(0, 24, 64, 16, '#5a3c22'); R(0, 24, 64, 1, '#1a1008'); R(0, 39, 64, 1, '#1a1008');
      for (let x = 4; x < 60; x += 2) R(x, 31 + Math.round(Math.sin(x * 0.7) * 2), 2, 1, '#1a1008');
      R(6, 27, 2, 2, '#1a1008'); R(56, 27, 2, 2, '#1a1008');
    }, 26);
    F.dark = speckle('#3a1f24', ['#4a2a30', '#2a1418', '#55303a'], 25);
    const out = {}; for (const k in F) out[k] = tex(F[k]); return out;
  }

  // ------------------------------------------------------------------- kids
  function kidArt(k) {
    return make(24, 40, (R) => {
      const hh = k.age < 5 ? 13 : k.age < 9 ? 11 : 10, hw = hh, hx = ((24 - hw) / 2) | 0, hy = 2;
      const by = hy + hh, bh = 40 - by, torso = Math.round(bh * 0.5), bw = k.age < 5 ? 12 : 14, bx = ((24 - bw) / 2) | 0;
      const legW = ((bw / 2) | 0) - 1;
      R(bx + 1, by + torso, legW, bh - torso - 2, k.pj2); R(bx + bw - 1 - legW, by + torso, legW, bh - torso - 2, k.pj2);
      R(bx, 38, legW + 1, 2, '#eeeeee'); R(bx + bw - legW - 1, 38, legW + 1, 2, '#eeeeee');
      R(bx, by, bw, torso + 1, k.pj); R(bx - 3, by + 1, 3, torso - 1, k.pj); R(bx + bw, by + 1, 3, torso - 1, k.pj);
      R(bx - 3, by + torso, 3, 2, k.skin); R(bx + bw, by + torso, 3, 2, k.skin);
      if (k.pattern === 'stripes') for (let y = by + 2; y < by + torso; y += 3) R(bx, y, bw, 1, k.pj2);
      if (k.pattern === 'dots') for (let y = by + 2; y < by + torso; y += 4) for (let x = bx + 1; x < bx + bw - 1; x += 4) R(x, y, 1, 1, '#ffffff');
      if (k.pattern === 'star') { R(bx + bw / 2 - 2, by + 4, 4, 2, '#f7dc6f'); R(bx + bw / 2 - 1, by + 3, 2, 4, '#f7dc6f'); }
      if (k.pattern === 'dino') { R(bx + 3, by + 3, bw - 6, torso - 4, k.pj3); }
      R(hx, hy, hw, hh, k.skin);
      const ey = hy + Math.round(hh * 0.5);
      R(hx + 2, ey, 2, 2, '#222222'); R(hx + hw - 4, ey, 2, 2, '#222222');
      R(hx + hw / 2 - 1, ey + 3, 2, 1, '#a0524a'); R(hx + 1, ey + 2, 2, 1, '#f3a6a0'); R(hx + hw - 3, ey + 2, 2, 1, '#f3a6a0');
      const c = k.hair;
      switch (k.style) {
        case 'short': R(hx - 1, hy - 1, hw + 2, 4, c); R(hx - 1, hy, 2, 5, c); R(hx + hw - 1, hy, 2, 5, c); break;
        case 'spiky': R(hx - 1, hy - 1, hw + 2, 4, c); for (let i = 0; i < hw; i += 3) R(hx + i, hy - 3, 2, 2, c); R(hx - 1, hy, 2, 4, c); R(hx + hw - 1, hy, 2, 4, c); break;
        case 'curly': R(hx - 2, hy - 2, hw + 4, 5, c); R(hx - 2, hy, 3, 7, c); R(hx + hw - 1, hy, 3, 7, c); for (let i = 0; i < hw + 4; i += 3) R(hx - 2 + i, hy - 3, 2, 1, c); break;
        case 'pigtails': R(hx - 1, hy - 1, hw + 2, 4, c); R(hx - 4, hy + 2, 3, 8, c); R(hx + hw + 1, hy + 2, 3, 8, c); R(hx - 4, hy + 4, 3, 1, '#e74c3c'); R(hx + hw + 1, hy + 4, 3, 1, '#e74c3c'); break;
        case 'long': R(hx - 1, hy - 1, hw + 2, 4, c); R(hx - 2, hy, 3, hh + 6, c); R(hx + hw - 1, hy, 3, hh + 6, c); break;
        case 'hood':
          R(hx - 2, hy - 2, hw + 4, 4, k.pj); R(hx - 2, hy, 2, hh, k.pj); R(hx + hw, hy, 2, hh, k.pj);
          for (let i = 0; i < 3; i++) R(hx + 2 + i * 3, hy - 4, 2, 2, k.pj3);
          R(hx + 2, hy + 1, hw - 4, 2, c); break;
      }
    });
  }

  // ---------------------------------------------------------------- sprites
  function sprites() {
    const S = {};
    S.crib = make(32, 26, (R) => {
      R(2, 10, 28, 12, '#f5eef0');
      R(8, 7, 9, 8, '#f7d6bf'); R(10, 10, 1, 1, '#222'); R(14, 10, 1, 1, '#222'); R(12, 6, 2, 2, '#c9a26b');
      R(6, 13, 22, 8, '#f19cbf'); R(6, 13, 22, 1, '#ffc4dc');
      R(0, 4, 2, 22, '#d8c3a5'); R(30, 4, 2, 22, '#d8c3a5'); R(0, 4, 32, 2, '#d8c3a5'); R(0, 20, 32, 2, '#d8c3a5');
      for (let x = 4; x < 30; x += 4) R(x, 6, 1, 14, '#d8c3a5');
      R(1, 22, 2, 4, '#b89b77'); R(29, 22, 2, 4, '#b89b77');
    });
    S.argon = make(48, 28, (R, g, r) => {
      const green = '#2f5a35', scale = '#6fae5f';
      const tail = [[29, 17], [32, 18], [35, 18], [38, 17], [40, 15], [42, 12], [43, 9], [43, 6]];
      tail.forEach(([x, y], i) => { R(x, y, i > 5 ? 3 : 4, 3, green); if (i % 2) R(x + 1, y, 1, 1, scale); });
      R(41, 1, 6, 3, green); R(42, 0, 4, 6, green); R(43, 4, 2, 2, green);
      R(14, 10, 18, 11, '#1a1a20'); R(17, 7, 13, 4, '#1a1a20');
      R(26, 20, 4, 6, '#dcdcd2'); R(25, 25, 6, 2, '#dcdcd2'); R(24, 26, 1, 2, '#111'); R(31, 26, 1, 2, '#111');
      R(3, 17, 15, 3, '#e3e3da'); R(8, 21, 12, 3, '#e3e3da');
      R(1, 19, 4, 5, '#e3e3da'); R(5, 23, 4, 4, '#e3e3da');
      for (let x = 4; x < 18; x += 3) R(x, 17, 1, 1, scale);
      for (let x = 9; x < 20; x += 3) R(x, 22, 1, 1, scale);
      R(0, 23, 1, 3, '#111'); R(2, 24, 1, 3, '#111'); R(5, 26, 1, 2, '#111'); R(7, 26, 1, 2, '#111');
      R(8, 5, 11, 9, '#050505');
      for (let i = 0; i < 12; i++) R(6 + i, 10, 1, 9 + r() * 8, '#050505');
      R(12, 12, 2, 1, '#ff3b1f');
    }, 30);
    S.argonBed = make(64, 36, (R, g, r) => {
      R(0, 6, 6, 28, '#2b1a12'); R(58, 14, 6, 20, '#2b1a12');
      R(4, 22, 56, 8, '#3a2418'); R(6, 30, 3, 6, '#2b1a12'); R(55, 30, 3, 6, '#2b1a12');
      R(6, 14, 52, 9, '#4a4458'); R(18, 10, 28, 6, '#4a4458'); R(22, 9, 18, 2, '#5a5468');
      R(6, 12, 12, 5, '#9a96a6');
      R(4, 10, 11, 4, '#060606');
      for (let i = 0; i < 9; i++) R(2 + i, 13, 1, 12 + r() * 10, '#060606');
      R(30, 22, 3, 10, '#e3e3da'); R(29, 31, 5, 2, '#e3e3da'); R(29, 33, 1, 2, '#111'); R(33, 33, 1, 2, '#111');
      for (let y = 23; y < 31; y += 3) R(31, y, 1, 1, '#6fae5f');
      const t = [[58, 18], [60, 21], [61, 24], [61, 27], [60, 30], [57, 32], [54, 33], [51, 33]];
      t.forEach(([x, y], i) => { R(x, y, 3, 3, '#2f5a35'); if (i % 2) R(x + 1, y, 1, 1, '#6fae5f'); });
      R(47, 31, 4, 4, '#2f5a35'); R(46, 32, 1, 2, '#2f5a35');
    }, 31);

    const item = (fn, seed) => make(16, 16, fn, seed);
    S.bottle = item((R) => { R(6, 1, 4, 2, '#1abc9c'); R(5, 3, 6, 2, '#16a085'); R(5, 5, 6, 10, '#f4f6f7'); R(5, 9, 6, 6, '#fdfefe'); R(6, 6, 1, 7, '#d5dbdb'); R(5, 14, 6, 1, '#bbbbbb'); });
    S.bunny = item((R) => { R(4, 0, 2, 6, '#f5b7c5'); R(9, 0, 2, 6, '#f5b7c5'); R(3, 5, 9, 6, '#f5b7c5'); R(4, 11, 8, 5, '#f5b7c5'); R(5, 7, 1, 1, '#222'); R(9, 7, 1, 1, '#222'); R(7, 9, 1, 1, '#c0392b'); R(5, 1, 1, 4, '#ffffff'); R(10, 1, 1, 4, '#ffffff'); });
    S.unicorn = item((R) => { R(3, 6, 10, 6, '#fdfefe'); R(3, 12, 2, 4, '#fdfefe'); R(11, 12, 2, 4, '#fdfefe'); R(10, 2, 5, 6, '#fdfefe'); R(13, 0, 1, 3, '#f4d03f'); R(9, 3, 2, 6, '#e74c3c'); R(8, 5, 2, 5, '#3498db'); R(12, 4, 1, 1, '#222'); R(1, 7, 2, 4, '#9b59b6'); });
    S.dino = item((R) => { R(3, 6, 9, 6, '#27ae60'); R(10, 2, 5, 5, '#27ae60'); R(12, 3, 1, 1, '#ffffff'); R(0, 8, 4, 2, '#27ae60'); R(4, 12, 2, 4, '#27ae60'); R(9, 12, 2, 4, '#27ae60'); for (let i = 0; i < 4; i++) R(4 + i * 2, 4, 1, 2, '#f39c12'); R(13, 6, 2, 1, '#c0392b'); });
    S.brush = item((R) => { R(6, 8, 3, 8, '#d4ac0d'); R(7, 9, 1, 6, '#f9e79f'); R(3, 1, 9, 8, '#d4ac0d'); R(4, 2, 7, 6, '#2c2c2c'); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R(5 + i * 2, 3 + j * 2, 1, 1, '#999999'); R(4, 0, 1, 1, '#ffffff'); R(11, 8, 1, 1, '#ffffff'); });
    S.lego = item((R) => { R(2, 9, 12, 6, '#c0392b'); R(3, 7, 3, 2, '#e74c3c'); R(10, 7, 3, 2, '#e74c3c'); R(2, 9, 12, 1, '#e74c3c'); });
    S.duck = item((R) => { R(3, 8, 10, 6, '#f4d03f'); R(8, 3, 6, 6, '#f4d03f'); R(13, 6, 3, 2, '#e67e22'); R(11, 5, 1, 1, '#222'); R(2, 7, 3, 2, '#f4d03f'); });
    S.snack = item((R) => { R(3, 1, 10, 14, '#e67e22'); R(3, 1, 10, 2, '#d35400'); R(3, 13, 10, 2, '#d35400'); R(5, 5, 6, 5, '#f4d03f'); R(6, 6, 4, 3, '#e74c3c'); });
    S.juice = item((R) => { R(4, 3, 8, 12, '#8e44ad'); R(4, 6, 8, 5, '#f39c12'); R(9, 0, 1, 4, '#ecf0f1'); R(10, 0, 2, 1, '#ecf0f1'); R(6, 7, 3, 3, '#e74c3c'); });
    S.comic = item((R) => { R(2, 2, 12, 13, '#f1c40f'); R(3, 3, 10, 3, '#e74c3c'); R(4, 7, 4, 6, '#3498db'); R(9, 8, 3, 3, '#ffffff'); R(2, 2, 1, 13, '#b7950b'); });
    S.controller = item((R) => { R(1, 5, 14, 6, '#34495e'); R(1, 9, 4, 5, '#34495e'); R(11, 9, 4, 5, '#34495e'); R(3, 7, 3, 1, '#ecf0f1'); R(4, 6, 1, 3, '#ecf0f1'); R(11, 6, 1, 1, '#e74c3c'); R(12, 7, 1, 1, '#2ecc71'); R(10, 7, 1, 1, '#3498db'); });

    S.lamp = make(16, 36, (R) => { R(2, 0, 12, 10, '#ffe9a8'); R(3, 1, 10, 8, '#fff6d0'); R(7, 10, 2, 22, '#4a4a4a'); R(4, 32, 8, 4, '#3a3a3a'); });
    S.nightlight = make(8, 8, (R) => { R(1, 1, 6, 6, '#fff3b0'); R(3, 0, 2, 8, '#fff3b0'); R(0, 3, 8, 2, '#fff3b0'); R(4, 2, 3, 3, '#ffffe0'); });
    S.tv = make(32, 26, (R) => { R(0, 0, 32, 20, '#111111'); R(2, 2, 28, 16, '#3a7bd5'); R(4, 4, 10, 4, '#7fb3ff'); R(16, 10, 10, 6, '#2ecc71'); R(13, 20, 6, 3, '#222'); R(8, 23, 16, 3, '#333'); });
    S.kidbed = make(32, 16, (R) => { R(0, 0, 3, 16, '#6b4526'); R(29, 4, 3, 12, '#6b4526'); R(2, 7, 28, 6, '#3a5a9a'); R(3, 5, 7, 4, '#ecf0f1'); R(2, 12, 28, 2, '#6b4526'); });
    S.sofa = make(32, 16, (R) => { R(0, 2, 32, 10, '#7b3f2a'); R(0, 0, 4, 14, '#6a3424'); R(28, 0, 4, 14, '#6a3424'); R(4, 7, 12, 5, '#8e4c35'); R(16, 7, 12, 5, '#8e4c35'); R(2, 14, 2, 2, '#222'); R(28, 14, 2, 2, '#222'); });
    S.plant = make(16, 24, (R, g, r) => { R(4, 16, 8, 8, '#b9562b'); R(3, 15, 10, 2, '#a04a24'); for (let i = 0; i < 14; i++) R(2 + r() * 11, 2 + r() * 13, 2, 3, i % 2 ? '#27ae60' : '#1e8449'); }, 40);
    S.table = make(32, 16, (R) => { R(0, 2, 32, 3, '#8b5a2b'); R(2, 5, 2, 11, '#6b4526'); R(28, 5, 2, 11, '#6b4526'); R(10, 0, 5, 2, '#ecf0f1'); });
    S.toybox = make(24, 16, (R) => { R(0, 2, 24, 14, '#c0392b'); R(0, 0, 24, 3, '#e74c3c'); R(0, 8, 24, 2, '#f1c40f'); R(10, 5, 4, 2, '#f1c40f'); });
    S.fridge = make(20, 40, (R) => { R(0, 0, 20, 40, '#dfe6e9'); R(0, 13, 20, 1, '#95a5a6'); R(16, 4, 2, 6, '#7f8c8d'); R(16, 17, 2, 10, '#7f8c8d'); R(4, 18, 4, 3, '#e74c3c'); R(9, 22, 3, 3, '#f1c40f'); });
    S.pantry = make(24, 32, (R) => { R(0, 0, 24, 32, '#6b4526'); R(2, 2, 20, 28, '#3b2616'); for (let s = 0; s < 3; s++) { R(2, 10 + s * 9, 20, 1, '#6b4526'); R(4, 4 + s * 9, 4, 6, '#e67e22'); R(10, 5 + s * 9, 3, 5, '#c0392b'); R(15, 4 + s * 9, 5, 6, '#f1c40f'); } });
    S.comicshelf = make(24, 32, (R) => { R(0, 0, 24, 32, '#4a2f1a'); for (let s = 0; s < 3; s++) { R(1, 10 + s * 10, 22, 1, '#6b4526'); for (let i = 0; i < 4; i++) R(2 + i * 5, 3 + s * 10, 4, 7, ['#f1c40f', '#e74c3c', '#3498db', '#2ecc71'][(i + s) % 4]); } });
    S.gamebox = make(24, 16, (R) => { R(0, 2, 24, 14, '#2471a3'); R(0, 0, 24, 3, '#2e86c1'); R(7, 7, 10, 4, '#34495e'); R(9, 8, 1, 1, '#ecf0f1'); R(15, 8, 1, 1, '#e74c3c'); });

    S.cupboard = make(24, 40, (R) => {
      R(0, 0, 24, 40, '#5b3a21'); R(0, 0, 24, 2, '#7a5032');
      R(2, 3, 9, 18, '#9fc3cf'); R(13, 3, 9, 18, '#9fc3cf'); // glass doors
      for (const x of [3, 14]) { R(x, 11, 7, 1, '#5b3a21'); R(x + 1, 6, 2, 5, '#ecf0f1'); R(x + 4, 7, 2, 4, '#f5f5f5'); R(x + 1, 14, 5, 2, '#d0d0d0'); R(x + 2, 13, 3, 1, '#ffffff'); }
      R(10, 10, 1, 3, '#f1c40f'); R(13, 10, 1, 3, '#f1c40f');
      R(2, 23, 20, 15, '#4a2f1a'); R(11, 29, 2, 2, '#f1c40f'); R(2, 30, 20, 1, '#3a2414');
    });
    S.plates = make(32, 22, (R) => {
      R(0, 9, 32, 3, '#8b5a2b'); R(2, 12, 2, 10, '#6b4526'); R(28, 12, 2, 10, '#6b4526'); R(14, 12, 2, 10, '#6b4526');
      for (let i = 0; i < 5; i++) { R(3 - (i % 2), 8 - i, 14, 1, i % 2 ? '#f5f5f5' : '#dfe6e9'); } // stack of plates
      R(5, 2, 10, 1, '#3498db');
      R(18, 5, 10, 4, '#e8e8e8'); R(17, 4, 12, 1, '#f5f5f5'); R(19, 8, 8, 1, '#c8c8c8'); R(20, 6, 6, 1, '#e74c3c'); // bowl
      R(22, 1, 6, 3, '#f0f0f0'); R(21, 1, 8, 1, '#ffffff');
    });
    S.tableBare = make(32, 22, (R) => { R(0, 9, 32, 3, '#8b5a2b'); R(2, 12, 2, 10, '#6b4526'); R(28, 12, 2, 10, '#6b4526'); R(14, 12, 2, 10, '#6b4526'); });
    S.shards = make(24, 8, (R, g, r) => {
      for (let i = 0; i < 14; i++) R(r() * 22, 3 + r() * 4, 1 + r() * 3, 1, i % 4 ? '#ecf0f1' : '#3498db');
      R(14, 4, 4, 2, '#e8e8e8'); R(15, 3, 2, 1, '#e74c3c');
    }, 60);
    // --- fire truck parts and the workbench it is built on
    S.wheels = item((R) => { for (const x of [1, 9]) { R(x, 5, 6, 6, '#222'); R(x + 1, 6, 4, 4, '#555'); R(x + 2, 7, 2, 2, '#bbb'); } R(4, 7, 8, 1, '#888'); });
    S.ladder = item((R) => { R(3, 0, 2, 16, '#ecf0f1'); R(11, 0, 2, 16, '#ecf0f1'); for (let y = 2; y < 16; y += 3) R(5, y, 6, 1, '#bdc3c7'); });
    S.truckbody = item((R) => { R(1, 6, 14, 7, '#c0392b'); R(9, 3, 6, 4, '#c0392b'); R(10, 4, 4, 2, '#85c1e9'); R(1, 6, 14, 1, '#e74c3c'); R(2, 9, 6, 1, '#f1c40f'); });
    S.bell = item((R) => { R(5, 3, 6, 8, '#f1c40f'); R(4, 10, 8, 2, '#d4ac0d'); R(7, 1, 2, 2, '#b7950b'); R(7, 12, 2, 2, '#7d6608'); R(6, 4, 1, 5, '#fff3a0'); });
    for (let st = 0; st <= 4; st++) {
      S['bench' + st] = make(32, 26, (R) => {
        R(0, 13, 32, 3, '#7a5a3a'); R(1, 16, 3, 10, '#5b3a21'); R(28, 16, 3, 10, '#5b3a21'); R(1, 22, 30, 2, '#5b3a21');
        R(2, 11, 5, 2, '#95a5a6'); R(3, 10, 1, 1, '#7f8c8d'); // spanner
        if (st >= 1) { R(9, 5, 16, 6, '#c0392b'); R(18, 2, 7, 4, '#c0392b'); R(19, 3, 5, 2, '#85c1e9'); R(9, 5, 16, 1, '#e74c3c'); }
        if (st >= 2) { for (const x of [10, 19]) { R(x, 9, 4, 4, '#222'); R(x + 1, 10, 2, 2, '#999'); } }
        if (st >= 3) { R(8, 3, 11, 1, '#ecf0f1'); for (let x = 9; x < 19; x += 2) R(x, 2, 1, 2, '#ecf0f1'); }
        if (st >= 4) { R(20, 0, 3, 2, '#f1c40f'); R(26, 1, 2, 1, '#fff3a0'); R(27, 3, 2, 1, '#fff3a0'); }
      });
    }
    // --- mess for the clean-up, and where it goes
    S.dishes = item((R) => { R(1, 10, 14, 2, '#ecf0f1'); R(2, 8, 12, 2, '#dfe6e9'); R(4, 4, 8, 4, '#f5f5f5'); R(5, 5, 6, 1, '#e67e22'); R(3, 12, 10, 1, '#bdc3c7'); });
    S.blocks = item((R) => { R(1, 9, 6, 6, '#e74c3c'); R(8, 9, 6, 6, '#3498db'); R(4, 3, 6, 6, '#f1c40f'); R(6, 5, 2, 2, '#fff'); R(3, 11, 2, 2, '#fff'); R(10, 11, 2, 2, '#fff'); });
    S.clothes = item((R) => { R(1, 8, 14, 7, '#5dade2'); R(3, 5, 8, 5, '#f1948a'); R(9, 10, 6, 5, '#f7dc6f'); R(2, 12, 4, 3, '#fdfefe'); R(11, 6, 3, 3, '#a569bd'); });
    S.sink = make(28, 30, (R) => { R(0, 10, 28, 20, '#bfc9ca'); R(0, 10, 28, 2, '#e5e8e8'); R(4, 12, 20, 5, '#7f8c8d'); R(12, 2, 3, 9, '#95a5a6'); R(12, 2, 8, 2, '#95a5a6'); R(4, 20, 9, 9, '#a6b0b1'); R(15, 20, 9, 9, '#a6b0b1'); });
    S.basket = make(24, 18, (R) => { R(1, 4, 22, 14, '#c39b6b'); for (let y = 6; y < 18; y += 3) R(1, y, 22, 1, '#9c7a4f'); for (let x = 3; x < 23; x += 4) R(x, 4, 1, 14, '#9c7a4f'); R(0, 3, 24, 2, '#d7b98a'); R(4, 1, 6, 3, '#5dade2'); R(13, 2, 5, 2, '#f1948a'); });
    S.batteries = item((R) => { for (const x of [3, 9]) { R(x, 3, 4, 11, '#2c3e50'); R(x, 3, 4, 4, '#f39c12'); R(x + 1, 1, 2, 2, '#bdc3c7'); } });
    S.screwdriver = item((R) => { R(6, 0, 4, 7, '#e74c3c'); R(6, 0, 1, 7, '#f1948a'); R(7, 7, 2, 7, '#bdc3c7'); R(7, 14, 2, 2, '#7f8c8d'); });
    S.nightlightOff = make(8, 8, (R) => { R(1, 1, 6, 6, '#6b6b5a'); R(3, 0, 2, 8, '#6b6b5a'); R(0, 3, 8, 2, '#6b6b5a'); });
    const out = {}; for (const k in S) out[k] = tex(S[k]); return out;
  }

  function build() {
    const kids = {};
    for (const id in KIDS) if (!KIDS[id].crib) kids[id] = tex(kidArt(KIDS[id]));
    const ceil = tex(speckle('#2c2b33', ['#33323b', '#26252c'], 50));
    return { walls: walls(), floors: floors(), ceil, spr: sprites(), kids };
  }
  return { build };
})();
