'use strict';
// ---------------------------------------------------------------------------
// The Argon Slumbers: raycaster engine, game logic, HUD and menus.
// ---------------------------------------------------------------------------
const W = 400, H = 250, PLANE = 0.66, V = W / (2 * PLANE), BASE_AMB = 0.085;
const WALLCH = 'B#WKPNTGSXDA';
const FLOOR_OF = { '#': 'boards', W: 'boards', B: 'boards', S: 'boards', K: 'tiles', P: 'playmat', N: 'pink', T: 'blue', G: 'dark' };

const $ = id => document.getElementById(id);
const TX = Art.build();
const wrap = $('wrap');
const view = $('view'), vctx = view.getContext('2d');
view.width = W; view.height = H;
const hud = $('hud'), hctx = hud.getContext('2d');
const img = vctx.createImageData(W, H), buf = new Uint32Array(img.data.buffer);
const zbuf = new Float32Array(W), cone = new Float32Array(W);
for (let x = 0; x < W; x++) { const c = (2 * x / W - 1) / 0.6; cone[x] = 0.1 + 0.9 * Math.max(0, 1 - c * c); }

const S = { cls: 'sibling', gender: 'f', unlocked: Math.max(1, +(localStorage.getItem('argonUnlocked') || 1)), lvl: 0, mode: 'menu', hadLock: false };
const P = { x: 2, y: 2, a: 0, torch: false, dim: 0.5, stepAcc: 0, bobT: 0, moving: false, running: false };
let R = null;
const keys = {};

const cls = () => CLASSES[S.cls];
const who = () => (S.gender === 'f' ? cls().titleF : cls().titleM);
const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

// ------------------------------------------------------------- map helpers
function cellCh(cx, cy) { if (cx < 0 || cy < 0 || cx >= R.w || cy >= R.h) return 'B'; return R.map[cy * R.w + cx]; }
const isDoor = ch => ch === 'D' || ch === 'A';
function cellIdx(x, y) { return clamp(Math.floor(y), 0, R.h - 1) * R.w + clamp(Math.floor(x), 0, R.w - 1); }
function solidCell(cx, cy) {
  const ch = cellCh(cx, cy);
  if (ch === '.') return false;
  if (isDoor(ch) && R.open[cy * R.w + cx]) return false;
  return true;
}
function blockedAt(x, y, r) {
  return solidCell(Math.floor(x - r), Math.floor(y - r)) || solidCell(Math.floor(x + r), Math.floor(y - r)) ||
    solidCell(Math.floor(x - r), Math.floor(y + r)) || solidCell(Math.floor(x + r), Math.floor(y + r));
}
function moveCircle(e, dx, dy, r) {
  if (!blockedAt(e.x + dx, e.y, r)) e.x += dx;
  if (!blockedAt(e.x, e.y + dy, r)) e.y += dy;
}

// ------------------------------------------------------------- level setup
function ent(o) {
  const e = Object.assign({ x: 0, y: 0, z: 0, solid: false, r: 0.3 }, o);
  if (e.tex && e.w === undefined) e.w = e.h * e.tex.w / e.tex.h;
  R.ents.push(e); return e;
}
function loadLevel(n) {
  const def = LEVELS[n], rows = def.map, h = rows.length, w = Math.max(...rows.map(r => r.length));
  R = {
    def, n, w, h, map: new Array(w * h), open: new Uint8Array(w * h), zone: new Uint8Array(w * h), argonRoom: new Uint8Array(w * h), creaky: new Uint8Array(w * h), lastCell: -1,
    floorT: new Array(w * h), ents: [], bed: { x: 1, y: 1 }, noise: 0, light: 0, inv: [], t: 0, talkCD: 0,
    toasts: [], subs: [], trail: [], followers: [], flags: {}, winT: -1, wakeT: 0, argon: null, flick: 1,
    lightOffT: 0, breathT: 2, hbT: 0, mumbleCD: 6, reason: '', distF: null, distT: 0, scutT: 0,
  };
  let toy = 0;
  const creaky = [];
  const toys = ['bunny', 'unicorn', 'dino'];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let ch = rows[y][x]; if (ch === undefined || ch === ' ') ch = 'B';
    const i = y * w + x;
    if (WALLCH.includes(ch)) { R.map[i] = ch; continue; }
    R.map[i] = '.';
    const cx = x + 0.5, cy = y + 0.5, at = { x: cx, y: cy };
    if (ch >= '1' && ch <= '7') { spawnKid(+ch, cx, cy); continue; }
    switch (ch) {
      case 'r': R.zone[i] = 1; break;
      case 'p': P.x = cx; P.y = cy; P.a = def.angle || 0; break;
      case 'z': R.bed = at; ent({ ...at, kind: 'deco', tex: TX.spr.argonBed, h: 0.8, solid: true, r: 0.6 }); break;
      case 'b': ent({ ...at, kind: 'item', item: 'bottle', tex: TX.spr.bottle, h: 0.28 }); break;
      case 't': { const it = toys[toy++ % 3]; ent({ ...at, kind: 'item', item: it, tex: TX.spr[it], h: 0.3 }); break; }
      case 'h': ent({ ...at, kind: 'item', item: 'brush', tex: TX.spr.brush, h: 0.25, z: 0.42, light: { r: 1.6, i: 0.3 } }); break;
      case 'o': ent({ ...at, kind: 'hazard', type: 'lego', tex: TX.spr.lego, h: 0.16, armed: true }); break;
      case 'q': ent({ ...at, kind: 'hazard', type: 'duck', tex: TX.spr.duck, h: 0.24, armed: true }); break;
      case 'k': ent({ ...at, kind: 'station', gives: 'snack', label: 'pantry', tex: TX.spr.pantry, h: 0.9, solid: true, r: 0.35 }); break;
      case 'j': ent({ ...at, kind: 'station', gives: 'juice', label: 'fridge', tex: TX.spr.fridge, h: 1.0, solid: true, r: 0.35 }); break;
      case 'm': ent({ ...at, kind: 'station', gives: 'comic', label: 'comic shelf', tex: TX.spr.comicshelf, h: 0.9, solid: true, r: 0.35 }); break;
      case 'g': ent({ ...at, kind: 'station', gives: 'controller', label: 'games box', tex: TX.spr.gamebox, h: 0.4, solid: true, r: 0.35 }); break;
      case 'l': ent({ ...at, kind: 'deco', tex: TX.spr.lamp, h: 0.95, solid: true, r: 0.2, emissive: true, light: { r: 5.5, i: 0.75 } }); break;
      case 'n': ent({ ...at, kind: 'deco', tex: TX.spr.nightlight, h: 0.12, z: 0.25, emissive: true, light: { r: 3, i: 0.35 } }); break;
      case 'v': ent({ ...at, kind: 'deco', tex: TX.spr.tv, h: 0.65, solid: true, r: 0.35, emissive: true, light: { r: 4, i: 0.4 } }); break;
      case 'e': ent({ ...at, kind: 'deco', tex: TX.spr.kidbed, h: 0.45, solid: true, r: 0.45 }); break;
      case 's': ent({ ...at, kind: 'deco', tex: TX.spr.sofa, h: 0.5, solid: true, r: 0.5 }); break;
      case 'y': ent({ ...at, kind: 'deco', tex: TX.spr.plant, h: 0.7, solid: true, r: 0.25 }); break;
      case 'u': ent({ ...at, kind: 'deco', tex: TX.spr.table, h: 0.45, solid: true, r: 0.4 }); break;
      case 'w': ent({ ...at, kind: 'deco', tex: TX.spr.toybox, h: 0.4, solid: true, r: 0.3 }); break;
      case 'c': ent({ ...at, kind: 'deco', bump: 'rattle', tex: TX.spr.cupboard, h: 1.05, solid: true, r: 0.38, cd: 0 }); break;
      case 'f': ent({ ...at, kind: 'deco', bump: 'smash', tex: TX.spr.plates, h: 0.55, solid: true, r: 0.45 }); break;
      case 'x': creaky.push(i); break;
      default: if (def.place && def.place[ch]) def.place[ch].call(def, at, i);
    }
  }
  floodRooms();
  for (const i of creaky) { R.floorT[i] = TX.floors.creaky; R.creaky[i] = 1; }
  computeLight();
  def.setup && def.setup.call(def, R);
  P.torch = false; P.dim = 0.5; P.stepAcc = 0;
}
function spawnKid(id, x, y) {
  const d = KIDS[id];
  const k = ent({
    kind: 'kid', id, def: d, x, y, tex: d.crib ? TX.spr.crib : TX.kids[id], h: d.crib ? 0.7 : d.h,
    solid: true, r: d.crib ? 0.45 : 0.25, fuss: 0, fussRate: 0, chatT: 3 + Math.random() * 5, cryT: 0, crying: false, bubble: null, pending: null,
  });
  return k;
}
// Group floor cells into rooms (doors count as walls) to pick floor textures.
function floodRooms() {
  const { w, h } = R, seen = new Uint8Array(w * h);
  const bedCell = cellIdx(R.bed.x, R.bed.y);
  for (let s = 0; s < w * h; s++) {
    if (seen[s] || R.map[s] !== '.') continue;
    const cells = [s], counts = {}; seen[s] = 1;
    for (let q = 0; q < cells.length; q++) {
      const c = cells[q], x = c % w, y = (c / w) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const ni = ny * w + nx, ch = R.map[ni];
        if (ch === '.') { if (!seen[ni]) { seen[ni] = 1; cells.push(ni); } }
        else if (FLOOR_OF[ch]) counts[ch] = (counts[ch] || 0) + 1;
      }
    }
    if (counts['#']) counts['#'] *= 4; // hallways keep floorboards
    let best = '#', bc = -1; for (const k in counts) if (counts[k] > bc) { bc = counts[k]; best = k; }
    const t = TX.floors[FLOOR_OF[best]];
    const isArgon = cells.includes(bedCell);
    for (const c of cells) { R.floorT[c] = t; if (isArgon) R.argonRoom[c] = 1; }
  }
}
function los(sx, sy, tx, ty) {
  const ex = tx + 0.5, ey = ty + 0.5, n = Math.ceil(dist(sx, sy, ex, ey) / 0.2);
  const sc = Math.floor(sx), sr = Math.floor(sy);
  for (let k = 1; k < n; k++) {
    const cx = Math.floor(sx + (ex - sx) * k / n), cy = Math.floor(sy + (ey - sy) * k / n);
    if (cx === tx && cy === ty) return true;
    if (cx === sc && cy === sr) continue;
    if (solidCell(cx, cy)) return false;
  }
  return true;
}
function computeLight() {
  const a = R.amb = new Float32Array(R.w * R.h).fill(BASE_AMB);
  const srcs = [];
  for (const e of R.ents) if (e.light) srcs.push({ x: e.x, y: e.y, r: e.light.r, i: e.light.i });
  for (let y = 0; y < R.h; y++) for (let x = 0; x < R.w; x++) if (R.map[y * R.w + x] === 'X') srcs.push({ x: x + 0.5, y: y + 0.5, r: 3.2, i: 0.28 });
  for (const s of srcs) {
    const x0 = Math.max(0, Math.floor(s.x - s.r)), x1 = Math.min(R.w - 1, Math.ceil(s.x + s.r));
    const y0 = Math.max(0, Math.floor(s.y - s.r)), y1 = Math.min(R.h - 1, Math.ceil(s.y + s.r));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d = dist(s.x, s.y, x + 0.5, y + 0.5); if (d >= s.r) continue;
      if (!los(s.x, s.y, x, y)) continue;
      a[y * R.w + x] += s.i * Math.pow(1 - d / s.r, 1.5);
    }
  }
}
function ambAt(x, y) {
  let gx = x - 0.5, gy = y - 0.5;
  if (gx < 0) gx = 0; if (gy < 0) gy = 0;
  if (gx > R.w - 1.001) gx = R.w - 1.001; if (gy > R.h - 1.001) gy = R.h - 1.001;
  const ix = gx | 0, iy = gy | 0, fx = gx - ix, fy = gy - iy, a = R.amb, w = R.w, i = iy * w + ix;
  return (a[i] * (1 - fx) + a[i + 1] * fx) * (1 - fy) + (a[i + w] * (1 - fx) + a[i + w + 1] * fx) * fy;
}

// -------------------------------------------------------------- game state
const torchB = () => (cls().dim ? P.dim : cls().torch);
const torchR = () => (cls().dim ? 2.5 + 9 * P.dim : cls().range);
// How much noise/light counts, by distance from the Argon's bed: rises steeply as you get close.
function prox(x, y) { return 0.35 + 4 * Math.exp(-dist(x, y, R.bed.x, R.bed.y) / 3.5); }
const inArgonRoom = (x, y) => !!R.argonRoom[cellIdx(x, y)];
// A torch on inside her room wakes her in about a second (normal torch).
function lightProx(x, y) { return inArgonRoom(x, y) ? 24 : 0.3 + 6 * Math.exp(-dist(x, y, R.bed.x, R.bed.y) / 3); }
function addNoise(a, x = P.x, y = P.y) { if (S.mode === 'play') R.noise += a * prox(x, y); }
function has(item) { return R.inv.includes(item); }
function take(item) { const i = R.inv.indexOf(item); if (i >= 0) R.inv.splice(i, 1); }
function cap() { return R.def.cap || 3; }
function toast(text, t = 2.5) { R.toasts = [{ text, t }]; }
function sub(name, text, t = 3.5) { R.subs.push({ who: name, text, t }); if (R.subs.length > 3) R.subs.shift(); }
function playerSay(text) { sub(`You (${who()})`, text, 2.5); }
function posAudio(x, y, maxD = 15) {
  const d = dist(P.x, P.y, x, y), g = Math.max(0, 1 - d / maxD);
  return [g * g, Math.sin(Math.atan2(y - P.y, x - P.x) - P.a)];
}
function playAt(name, x, y, pitch = 1) { const [g, p] = posAudio(x, y); Aud[name](pitch, g, p); }
function say(k, text, t = 3) {
  k.bubble = { text, t };
  const [g, p] = posAudio(k.x, k.y, 14);
  if (!/WAA|OVER HE/.test(text)) Aud.blip(k.def.pitch, g, p);
}

function openDoor(cx, cy, byKid = false) {
  const ch = cellCh(cx, cy);
  R.open[cy * R.w + cx] = 1;
  computeLight();
  const [g, p] = posAudio(cx + 0.5, cy + 0.5);
  Aud.creak(Math.max(0.5, g), p, ch === 'A');
  addNoise((ch === 'A' ? 20 : 12) * (byKid ? 1 : cls().noise), cx + 0.5, cy + 0.5);
  sub('', ch === 'A' ? '*CREEEEEAK*' : '*creeeak*', 1.5);
}

function findTarget() {
  let best = null, bd = 1e9;
  for (const e of R.ents) {
    if (e.kind !== 'item' && e.kind !== 'station' && e.kind !== 'kid' && e.kind !== 'use') continue;
    const d = dist(P.x, P.y, e.x, e.y); if (d > 1.5) continue;
    let da = Math.atan2(e.y - P.y, e.x - P.x) - P.a; da = Math.atan2(Math.sin(da), Math.cos(da));
    if (Math.abs(da) > 0.7) continue;
    const sc = d + Math.abs(da); if (sc < bd) { bd = sc; best = e; }
  }
  if (best) return { e: best };
  for (const r of [0.6, 1.0, 1.4]) {
    const cx = Math.floor(P.x + Math.cos(P.a) * r), cy = Math.floor(P.y + Math.sin(P.a) * r);
    const ch = cellCh(cx, cy);
    if (isDoor(ch) && !R.open[cy * R.w + cx]) return { door: { cx, cy, ch } };
    if (solidCell(cx, cy)) break;
  }
  return null;
}
// Level helpers ----------------------------------------------------------
// Count down R.flags.left; when it runs out the Argon wakes. Returns true if it did.
function deadline(R, dt, reason, text) {
  R.flags.left -= dt;
  R.urgent = R.flags.left < 20 ? 0.75 : R.flags.left < 45 ? 0.45 : 0;
  if (R.flags.left <= 0 && !R.def.isWon(R)) { wake(reason, text); return true; }
  return false;
}
// A place to put away one kind of item (sink, toy box...).
function dropSpot(at, takes, label, tex, h) {
  ent({ ...at, kind: 'use', tex, h, solid: true, r: 0.4,
    prompt: () => (has(takes) ? `[E] Put the ${ITEMS[takes].name.toLowerCase()} in the ${label}` : null),
    use(R, e) {
      const n = R.inv.filter(i => i === takes).length; if (!n) return;
      R.inv = R.inv.filter(i => i !== takes); R.flags.put[takes] += n;
      const [g, p] = posAudio(e.x, e.y);
      if (takes === 'dishes') { Aud.clink(Math.max(0.5, g), p); addNoise(4 * n * cls().noise, e.x, e.y); sub('', '*clink clink*', 1); }
      else if (takes === 'blocks') { Aud.tap(Math.max(0.5, g), p); addNoise(2 * n * cls().noise, e.x, e.y); }
      Aud.pickup();
    } });
}
// A sleepwalker back in bed nods off again; the gaps get shorter as the night goes on.
function sleepAgain(k) { k.sleepT = (9 + Math.random() * 9) * (0.55 + 0.45 * Math.max(0, R.flags.left) / 150); }
// Deadlines scale with how fast this babysitter can run, so the slow grandparent still has a chance.
function levelTime(t) { return t * Math.pow(5.6 / cls().run, 0.8); }
function stationOn(e) { return R.def.stations || e.gives === 'snack'; }
function promptFor(t) {
  if (!t) return null;
  if (t.door) return t.door.ch === 'A' ? (R.def.argonDoor ? "[E] Open the Argon's door... very, very carefully" : "The Argon's door. Absolutely not.") : '[E] Open door';
  const e = t.e;
  if (e.kind === 'use') return e.prompt(R, e);
  if (e.kind === 'item') return `[E] Pick up ${ITEMS[e.item].name}`;
  if (e.kind === 'station') return stationOn(e) ? `[E] Grab a ${ITEMS[e.gives].name.toLowerCase()} from the ${e.label}` : null;
  if (e.kind === 'kid') {
    const p = R.def.kidPrompt && R.def.kidPrompt(R, e);
    if (p) return p;
    if (has('snack') && e.id !== 7) return `[E] Give ${e.def.name} a snack`;
    return `[E] Talk to ${e.def.name}${talkWait()}`;
  }
  return null;
}
function interact() {
  const t = findTarget(); if (!t) return;
  if (t.door) {
    if (t.door.ch === 'A' && !R.def.argonDoor) { toast('You are NOT going in there.'); return; }
    openDoor(t.door.cx, t.door.cy); return;
  }
  const e = t.e;
  if (e.kind === 'use') { e.use(R, e); return; }
  if (e.kind === 'item') {
    if (R.inv.length >= cap()) { toast('Your hands are full!'); return; }
    R.inv.push(e.item); R.ents.splice(R.ents.indexOf(e), 1);
    if (e.light) computeLight();
    Aud.pickup(); R.def.onPickup && R.def.onPickup(R, e.item);
    return;
  }
  if (e.kind === 'station') {
    if (!stationOn(e)) { toast(`Nothing you need from the ${e.label}.`); return; }
    if (R.inv.length >= cap()) { toast('Your hands are full!'); return; }
    R.inv.push(e.gives); Aud.pickup(); toast(`Got a ${ITEMS[e.gives].name.toLowerCase()}.`, 1.5);
    return;
  }
  if (e.kind === 'kid') {
    if (R.def.interactKid && R.def.interactKid(R, e)) return;
    if (has('snack')) {
      if (e.id === 7) { toast("Nell's too little for crisps!"); return; }
      take('snack'); e.fuss = Math.max(0, e.fuss - 45 * cls().calm); e.crying = false;
      say(e, pick(['Yum!', 'Ooh, snacks!', '*crunch crunch*']), 2.5); Aud.pickup(); return;
    }
    talk(e);
  }
}
const TALK_CD = 15; // seconds between soothing chats (shared by all kids)
const talkWait = () => (R.talkCD > 0 ? ` (ready in ${Math.ceil(R.talkCD)}s)` : '');
function talk(k) {
  if (k.storming && R.talkCD <= 0) turnBack(k);
  if (R.talkCD > 0) { toast(`You've run out of soothing words. Try again in ${Math.ceil(R.talkCD)}s.`, 1.5); return; }
  R.talkCD = TALK_CD;
  k.fuss = Math.max(0, k.fuss - 30 * cls().calm);
  if (k.fuss < 88) k.crying = false;
  playerSay(pick(SOOTHE));
  k.pending = { text: pick(k.def.talk), t: 0.8 };
}

// ------------------------------------------------------------ noise traps
function bumpInto(e, run) {
  const c = cls(), [g, p] = posAudio(e.x, e.y);
  if (e.bump === 'rattle') {
    if (R.t < e.cd) return;
    e.cd = R.t + 1.2;
    Aud.rattle(Math.max(0.6, g), p); sub('', '*RATTLE RATTLE CLINK*', 1.5);
    addNoise((run ? 26 : 15) * (0.4 + 0.6 * c.noise), e.x, e.y);
  } else if (e.bump === 'smash') {
    e.bump = null; e.tex = TX.spr.tableBare;
    // the plates fall towards the side you bumped them from
    const dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy) || 1;
    ent({ x: e.x + dx / d * 0.5, y: e.y + dy / d * 0.5, kind: 'hazard', type: 'shards', tex: TX.spr.shards, h: 0.12, armed: false });
    Aud.smash(1, p); sub('', '*CRASH!* The plates smash on the floor!', 2.5);
    addNoise(45, e.x, e.y);
    let near = null, nd = 9;
    for (const k of R.ents) if (k.kind === 'kid' && !k.hidden) { const kd = dist(k.x, k.y, e.x, e.y); if (kd < nd) { nd = kd; near = k; } }
    if (near) say(near, pick(['Uh-ohhh!', 'Ooooh, you broke it!', "I'm telling!"]), 2.5);
  }
}

// ------------------------------------------------------------------ update
function movePlayer(dt) {
  const c = cls();
  let fx = 0, fy = 0;
  if (keys.KeyW || keys.ArrowUp) fy += 1;
  if (keys.KeyS || keys.ArrowDown) fy -= 1;
  if (keys.KeyD) fx += 1;
  if (keys.KeyA) fx -= 1;
  if (keys.ArrowLeft) P.a -= 2.4 * dt;
  if (keys.ArrowRight) P.a += 2.4 * dt;
  const run = keys.ShiftLeft || keys.ShiftRight;
  const mag = Math.hypot(fx, fy);
  P.moving = mag > 0; P.running = run && P.moving;
  if (!mag) return;
  const sp = (run ? c.run : c.walk) * dt / mag, ca = Math.cos(P.a), sa = Math.sin(P.a);
  const ox = P.x, oy = P.y;
  moveCircle(P, (ca * fy - sa * fx) * sp, (sa * fy + ca * fx) * sp, 0.22);
  for (const e of R.ents) {
    if (!e.solid) continue;
    const dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy), m = e.r + 0.22;
    if (d < m && d > 1e-4) { moveCircle(P, dx / d * (m - d), dy / d * (m - d), 0.22); if (e.bump) bumpInto(e, run); }
  }
  const cell = cellIdx(P.x, P.y);
  if (cell !== R.lastCell) {
    R.lastCell = cell;
    if (R.creaky[cell]) {
      const [g, p] = posAudio(P.x, P.y); Aud.creak(0.55 * Math.min(1, c.noise + 0.3), p);
      sub('', '*creak*', 1); addNoise((run ? 14 : 9) * c.noise);
    }
  }
  const moved = dist(ox, oy, P.x, P.y);
  P.bobT += moved * 1.6;
  P.stepAcc += moved;
  if (P.stepAcc > 0.75) {
    P.stepAcc = 0;
    Aud.step(run, (run ? 1 : 0.6) * Math.min(1, c.noise + 0.2));
    addNoise((run ? 4.2 : 1.0) * c.noise);
  }
  const last = R.trail[R.trail.length - 1];
  if (!last || dist(last.x, last.y, P.x, P.y) > 0.4) { R.trail.push({ x: P.x, y: P.y }); if (R.trail.length > 80) R.trail.shift(); }
}

function update(dt) {
  const c = cls();
  R.t += dt;
  movePlayer(dt);

  // hazards
  for (const e of R.ents) {
    if (e.kind !== 'hazard') continue;
    const d = dist(P.x, P.y, e.x, e.y);
    if (d < 0.32 && e.armed) {
      e.armed = false;
      if (e.type === 'lego') { Aud.ow(); playerSay(S.cls === 'grandparent' ? 'Mmmf! (Lego.)' : 'OW! OW! OW! LEGO!'); addNoise(22 * c.noise); }
      else if (e.type === 'shards') { Aud.crunch(); sub('', '*crunch*', 1); addNoise(8 * c.noise); }
      else { Aud.squeak(); sub('', '*SQUEEEAK*', 1.5); addNoise(18 * (0.5 + 0.5 * c.noise)); }
    } else if (d > 0.7) e.armed = true;
  }

  // kids
  R.talkCD -= dt;
  for (const k of R.ents) {
    if (k.kind !== 'kid') continue;
    if (k.bubble && (k.bubble.t -= dt) <= 0) k.bubble = null;
    if (k.pending && (k.pending.t -= dt) <= 0) { say(k, k.pending.text, 2.5); k.pending = null; }
    if (k.follow) follow(k, R.followers.indexOf(k), dt);
    stormCheck(k, dt);
    if (k.fussRate) k.fuss = clamp(k.fuss + k.fussRate * (k.fussRate > 0 ? c.fuss : 1) * dt, 0, 100);
    if (!k.noCry) {
      if (k.fuss >= 100 && !k.crying) { k.crying = true; k.cryT = 0; }
      if (k.crying) {
        if (k.fuss < 88) k.crying = false;
        else {
          addNoise((R.def.cryNoise || 30) * dt, k.x, k.y);
          if ((k.cryT -= dt) <= 0) { k.cryT = 1.3; playAt('cry', k.x, k.y, k.def.pitch); say(k, pick(k.def.cry), 1.2); }
        }
      }
    }
    if ((k.chatT -= dt) <= 0) {
      k.chatT = 7 + Math.random() * 7;
      if (!k.crying) {
        const line = (R.def.chatter && R.def.chatter(R, k)) || (k.fuss > 65 ? pick(k.def.upset) : pick(k.def.idle));
        if (line) say(k, line, 3);
      }
    }
  }

  // meters
  if (P.torch) { R.light += 6 * torchB() * c.light * lightProx(P.x, P.y) * dt; R.lightOffT = 0;
    if (inArgonRoom(P.x, P.y) && !R.torchWarned) { R.torchWarned = true; sub('', 'Your torch is ON in her room! TURN IT OFF!', 2); } }
  else if ((R.lightOffT += dt) > 0.4) R.light -= 10 * dt;
  R.noise -= 6 * dt;
  R.noise = Math.max(0, R.noise); R.light = Math.max(0, R.light);

  R.def.update && R.def.update(R, dt);

  if (R.noise >= 100) return wake('Too much noise!');
  if (R.light >= 100) return wake('Too much light!');

  // warnings & ambience
  const danger = Math.max(R.noise, R.light);
  const want = Math.max(danger / 100, R.urgent || 0);
  R.tension = (R.tension || 0) + (want - (R.tension || 0)) * Math.min(1, dt * 2);
  Aud.setTension(R.tension);
  if (danger > 70) {
    if ((R.hbT -= dt) <= 0) { R.hbT = 1.2 - (danger - 70) / 60; Aud.heart(0.6); }
    if ((R.mumbleCD -= dt) <= 0) { R.mumbleCD = 9; Aud.mumble(0.8); sub('', 'The Argon stirs in her sleep...', 2.5); }
  }
  if ((R.breathT -= dt) <= 0) {
    R.breathT = 3.8;
    const [g, p] = posAudio(R.bed.x, R.bed.y, 13);
    Aud.breath(g * 1.4, p);
  }
  tickText(dt);

  if (R.winT < 0 && R.def.isWon(R)) R.winT = 1.5;
  if (R.winT >= 0 && (R.winT -= dt) <= 0) win();
}
function tickText(dt) {
  for (const s of R.subs) s.t -= dt;
  R.subs = R.subs.filter(s => s.t > 0);
  for (const s of R.toasts) s.t -= dt;
  R.toasts = R.toasts.filter(s => s.t > 0);
}
// ------------------------------------------- kids storming off to the Argon
// A kid close to a tantrum stomps off towards the Argon's door. If they get
// there they start knocking on it. Talking to them (or calming them right
// down) turns them round and sends them back to where they were.
const STORM_AT = 80;
function argonDoorSpot() {
  if (R.stormSpot !== undefined) return R.stormSpot;
  R.stormSpot = null;
  for (let i = 0; i < R.map.length; i++) {
    if (R.map[i] !== 'A') continue;
    const x = i % R.w, y = (i / R.w) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ni = (y + dy) * R.w + x + dx;
      if (R.map[ni] === '.' && !R.argonRoom[ni]) R.stormSpot = { cell: ni, door: i, field: bfsFrom(x + dx, y + dy) };
    }
  }
  return R.stormSpot;
}
function canStorm(k) { return !k.def.crib && !k.hidden && !k.follow && !k.noCry && !k.home && k.fussRate > 0; }
function stormCheck(k, dt) {
  if (k.storming) {
    if (!k.sleepwalk && (k.fuss < 60 || k.fussRate <= 0)) { turnBack(k); return; }
    const spot = argonDoorSpot();
    if (walkField(k, spot.field, k.sleepwalk ? 0.9 : 1.3, dt)) {
      if ((k.knockT -= dt) <= 0) {
        k.knockT = 1.4;
        const dx = spot.door % R.w + 0.5, dy = ((spot.door / R.w) | 0) + 0.5;
        const [g, p] = posAudio(dx, dy); Aud.bang(Math.max(0.5, g) * 0.6, p);
        say(k, k.sleepwalk ? pick(['*thud*', '...mmh... *thud*', '*THUD*']) : pick(['*KNOCK KNOCK*', 'ARGON! Wake UP!', '*BANG BANG*']), 1.2);
        addNoise(14, dx, dy);
      }
    }
  } else if (k.returning) {
    if (walkField(k, k.homeField, 1.6, dt)) { k.returning = false; k.x = k.hx; k.y = k.hy; if (k.onHome) k.onHome(k); }
  } else if (k.fuss >= STORM_AT && canStorm(k) && argonDoorSpot()) {
    if (k.hx === undefined) { k.hx = k.x; k.hy = k.y; }
    k.storming = true; k.knockT = 0.5; k.stepAcc = 0;
    say(k, pick(["I'm going to wake up the ARGON!", "I'm telling the Argon on you!", "FINE! I'm going to the Argon!"]), 3);
    toast(`${k.def.name} is stomping off towards the Argon's room! Talk to them!`, 3);
  }
}
function turnBack(k) {
  k.storming = false; k.returning = true;
  k.homeField = bfsFrom(Math.floor(k.hx), Math.floor(k.hy));
  k.pending = { text: k.sleepwalk ? pick(['...zzz...', '...mmh... okay...', '...sleepy...']) : pick(['Fiiine...', 'Okay, okay...', 'Hmph. Okay.']), t: 0.8 };
}
// Walk a kid one step along a BFS distance field. Returns true once arrived.
function walkField(k, f, speed, dt) {
  const c = cellIdx(k.x, k.y);
  if (f[c] < 0) return true;
  let tx, ty;
  if (f[c] === 0) { tx = (c % R.w) + 0.5; ty = ((c / R.w) | 0) + 0.5; }
  else {
    const x = c % R.w, y = (c / R.w) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ni = (y + dy) * R.w + x + dx;
      if (f[ni] === f[c] - 1) {
        if (isDoor(R.map[ni]) && !R.open[ni]) { openDoor(x + dx, y + dy, true); }
        tx = x + dx + 0.5; ty = y + dy + 0.5; break;
      }
    }
  }
  const d = dist(k.x, k.y, tx, ty);
  if (f[c] === 0 && d < 0.1) return true;
  const sp = Math.min(d, speed * dt);
  // head for the cell centre, sliding round corners
  k.x += (tx - k.x) / d * sp; k.y += (ty - k.y) / d * sp;
  if ((k.stepAcc = (k.stepAcc || 0) + sp) > 0.6) { k.stepAcc = 0; addNoise(1.2, k.x, k.y); const [g, p] = posAudio(k.x, k.y, 10); Aud.step(false, g * 0.8); }
  return false;
}

function follow(k, i, dt) {
  const tr = R.trail, tgt = tr[Math.max(0, tr.length - 1 - 3 * (i + 1))] || P;
  const dp = dist(k.x, k.y, P.x, P.y);
  if (dp < 0.9) return;
  const d = dist(k.x, k.y, tgt.x, tgt.y);
  if (d > 0.05) { const sp = Math.min(d, 4.5 * dt); moveCircle(k, (tgt.x - k.x) / d * sp, (tgt.y - k.y) / d * sp, 0.18); }
  if (dp > 7 && !k.noTeleport) { k.x = tgt.x; k.y = tgt.y; }
}

// ------------------------------------------------------- the Argon awakens
function wake(reason, text) {
  if (S.mode !== 'play') return;
  S.mode = 'waking'; R.reason = reason; R.wakeT = 0;
  Aud.shriek(); Aud.droneOff(); Aud.musicOff(true);
  R.subs = []; sub('', text || (reason === 'Too much light!' ? 'Light spills under her door...' : 'Something heard you...'), 3);
}
function updateWaking(dt) {
  R.wakeT += dt;
  movePlayer(dt);
  R.flick = Math.random() < 0.25 ? 0.1 : 1;
  if (R.wakeT > 1.1 && !R.argon) {
    R.argon = ent({ kind: 'argon', x: R.bed.x, y: R.bed.y, tex: TX.spr.argon, h: 0.62 });
    for (let i = 0; i < R.map.length; i++) if (R.map[i] === 'A') R.open[i] = 1;
    const [g, p] = posAudio(R.bed.x, R.bed.y, 30); Aud.bang(Math.max(0.4, g), p);
  }
  const a = R.argon;
  if (a) {
    if ((R.distT -= dt) <= 0) { R.distT = 0.2; R.distF = bfsFrom(Math.floor(P.x), Math.floor(P.y)); }
    const ax = Math.floor(a.x), ay = Math.floor(a.y);
    let tx = P.x, ty = P.y;
    if (ax !== Math.floor(P.x) || ay !== Math.floor(P.y)) {
      let best = R.distF[ay * R.w + ax], bx = ax, by = ay;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const v = R.distF[(ay + dy) * R.w + ax + dx];
        if (v >= 0 && (best < 0 || v < best)) { best = v; bx = ax + dx; by = ay + dy; }
      }
      tx = bx + 0.5; ty = by + 0.5;
    }
    const d = dist(a.x, a.y, tx, ty), sp = 7.5 * dt;
    if (d > 1e-3) { a.x += (tx - a.x) / d * Math.min(d, sp); a.y += (ty - a.y) / d * Math.min(d, sp); }
    if ((R.scutT -= dt) <= 0) { R.scutT = 0.1; const [g, p] = posAudio(a.x, a.y, 20); Aud.scuttle(Math.max(0.15, g), p); }
    if (dist(a.x, a.y, P.x, P.y) < 0.75 || R.wakeT > 7) caught();
  }
  tickText(dt);
}
function bfsFrom(sx, sy) {
  const f = new Int32Array(R.w * R.h).fill(-1), q = [sy * R.w + sx];
  f[q[0]] = 0;
  for (let i = 0; i < q.length; i++) {
    const c = q[i], x = c % R.w, y = (c / R.w) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= R.w || ny >= R.h) continue;
      const ni = ny * R.w + nx, ch = R.map[ni];
      if (f[ni] >= 0 || !(ch === '.' || isDoor(ch))) continue;
      f[ni] = f[c] + 1; q.push(ni);
    }
  }
  return f;
}
function caught() {
  S.mode = 'caught'; R.caughtT = 0; Aud.scare();
}
function updateCaught(dt) {
  R.caughtT += dt;
  if (R.caughtT > 1.1 && !R.lostShown) {
    R.lostShown = true;
    $('lost-reason').textContent = R.reason;
    if (document.pointerLockElement) document.exitPointerLock();
    show('s-lost');
  }
}

// ------------------------------------------------------------------ render
function shadePx(c, l) {
  if (l > 1.3) l = 1.3;
  let r = (c & 255) * l, g = ((c >> 8) & 255) * l, b = ((c >> 16) & 255) * l;
  if (r > 255) r = 255; if (g > 255) g = 255; if (b > 255) b = 255;
  return 0xff000000 | (b << 16) | (g << 8) | r;
}
const fogF = d => (d < 5 ? 1 : Math.max(0.2, 1 - (d - 5) / 18));

function render() {
  const tb = P.torch ? torchB() : 0, TR = torchR(), fl = R.flick;
  const dX = Math.cos(P.a), dY = Math.sin(P.a), pX = -dY * PLANE, pY = dX * PLANE;
  const moving = P.moving && (S.mode === 'play' || S.mode === 'waking');
  const bob = moving ? Math.sin(P.bobT * Math.PI) * (P.running ? 3 : 1.5) : 0;
  const hor = (H / 2 + bob) | 0;
  const ft = R.floorT, w = R.w, hh = R.h, boards = TX.floors.boards, ceil = TX.ceil.px;
  const rx0 = dX - pX, ry0 = dY - pY, rx1 = dX + pX, ry1 = dY + pY;

  // floor and ceiling
  for (let y = 0; y < H; y++) {
    const isF = y >= hor, p = isF ? y - hor + 0.5 : hor - y - 0.5;
    const rd = (0.5 * V) / p;
    const fall = tb > 0 ? Math.max(0, 1 - rd / TR) : 0, fog = fogF(rd), dim = isF ? 1 : 0.75;
    let fx = P.x + rd * rx0, fy = P.y + rd * ry0;
    const sx = rd * (rx1 - rx0) / W, sy = rd * (ry1 - ry0) / W, row = y * W;
    for (let x = 0; x < W; x++) {
      const flx = Math.floor(fx), fly = Math.floor(fy);
      const tx = ((fx - flx) * 64) & 63, ty = ((fy - fly) * 64) & 63;
      let col;
      if (isF) { const t = (flx >= 0 && fly >= 0 && flx < w && fly < hh) ? ft[fly * w + flx] : null; col = (t || boards).px[ty * 64 + tx]; }
      else col = ceil[ty * 64 + tx];
      buf[row + x] = shadePx(col, (ambAt(fx, fy) * fl + tb * fall * cone[x]) * fog * dim);
      fx += sx; fy += sy;
    }
  }

  // walls
  for (let x = 0; x < W; x++) {
    const camX = 2 * x / W - 1, rdx = dX + pX * camX, rdy = dY + pY * camX;
    let mx = Math.floor(P.x), my = Math.floor(P.y);
    const ddx = Math.abs(1 / rdx), ddy = Math.abs(1 / rdy);
    let stepX, stepY, sdx, sdy;
    if (rdx < 0) { stepX = -1; sdx = (P.x - mx) * ddx; } else { stepX = 1; sdx = (mx + 1 - P.x) * ddx; }
    if (rdy < 0) { stepY = -1; sdy = (P.y - my) * ddy; } else { stepY = 1; sdy = (my + 1 - P.y) * ddy; }
    let side = 0, ch = 'B';
    for (let n = 0; n < 80; n++) {
      if (sdx < sdy) { sdx += ddx; mx += stepX; side = 0; } else { sdy += ddy; my += stepY; side = 1; }
      if (solidCell(mx, my)) { ch = cellCh(mx, my); break; }
    }
    const perp = Math.max(0.01, side === 0 ? sdx - ddx : sdy - ddy);
    let wx = side === 0 ? P.y + perp * rdy : P.x + perp * rdx; wx -= Math.floor(wx);
    let texX = (wx * 64) | 0;
    if (side === 0 && rdx > 0) texX = 63 - texX;
    if (side === 1 && rdy < 0) texX = 63 - texX;
    const tex = TX.walls[ch] || TX.walls.B;
    const lineH = V / perp, top = hor - lineH / 2;
    const hx = P.x + rdx * perp, hy = P.y + rdy * perp;
    const amb = side === 0 ? ambAt(hx - stepX * 0.5, hy) : ambAt(hx, hy - stepY * 0.5);
    const eu = perp * Math.hypot(rdx, rdy);
    const l = (amb * fl + tb * cone[x] * Math.max(0, 1 - eu / TR)) * fogF(eu) * (side ? 0.78 : 1);
    zbuf[x] = perp;
    const y0 = Math.max(0, Math.ceil(top)), y1 = Math.min(H - 1, Math.floor(top + lineH));
    const step = 64 / lineH, px = tex.px;
    let tp = (y0 - top) * step;
    for (let y = y0; y <= y1; y++) { buf[y * W + x] = shadePx(px[((tp | 0) & 63) * 64 + texX], l); tp += step; }
  }

  // sprites
  const inv = 1 / (pX * dY - dX * pY), list = [];
  for (const e of R.ents) {
    e.scr = null;
    if (!e.tex) continue;
    const sx = e.x - P.x, sy = e.y - P.y;
    const tX = inv * (dY * sx - dX * sy), tY = inv * (-pY * sx + pX * sy);
    if (tY < 0.15) continue;
    list.push([tY, tX, e]);
  }
  list.sort((a, b) => b[0] - a[0]);
  for (const [tY, tX, e] of list) {
    const scx = (W / 2) * (1 + tX / tY), sh = e.h * V / tY, sw = e.w * V / tY;
    const bottom = hor + (0.5 * V) / tY - (e.z || 0) * V / tY, top = bottom - sh, x0 = scx - sw / 2;
    const ci = clamp(scx | 0, 0, W - 1);
    e.scr = { x: scx, top, d: tY, vis: scx >= 0 && scx < W && tY < zbuf[ci] + 0.3 };
    if (e.kind === 'argon' && Math.random() < 0.4) continue;
    const eu = dist(e.x, e.y, P.x, P.y);
    let l = e.emissive ? 1.1 : (ambAt(e.x, e.y) * fl + tb * cone[ci] * Math.max(0, 1 - eu / TR)) * fogF(eu);
    if (e.kind === 'argon') l = Math.min(l, 0.45) + 0.1;
    const t = e.tex, xs = Math.max(0, Math.ceil(x0)), xe = Math.min(W - 1, Math.floor(x0 + sw));
    const ys = Math.max(0, Math.ceil(top)), ye = Math.min(H - 1, Math.floor(bottom));
    for (let x = xs; x <= xe; x++) {
      if (tY >= zbuf[x]) continue;
      const tx = ((x - x0) / sw * t.w) | 0; if (tx < 0 || tx >= t.w) continue;
      for (let y = ys; y <= ye; y++) {
        const ty = ((y - top) / sh * t.h) | 0; if (ty >= t.h) continue;
        const c = t.px[ty * t.w + tx];
        if ((c >>> 24) < 128) continue;
        buf[y * W + x] = shadePx(c, l);
      }
    }
  }
  vctx.putImageData(img, 0, 0);
}

// --------------------------------------------------------------------- HUD
const FONT = "'Trebuchet MS', 'Segoe UI', sans-serif";
function txt(ctx, s, x, y, size, color, align = 'left', bold = true) {
  ctx.font = `${bold ? 'bold ' : ''}${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,0.85)'; ctx.fillText(s, x + size * 0.08, y + size * 0.08);
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}
function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function bar(ctx, x, y, w, h, v, label, u) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x - u, y - u, w + 2 * u, h + 2 * u);
  const col = v < 0.5 ? '#4caf50' : v < 0.75 ? '#f1c40f' : '#e74c3c';
  ctx.fillStyle = col; ctx.fillRect(x, y, w * clamp(v, 0, 1), h);
  if (label) txt(ctx, label, x + 3 * u, y + h / 2, h * 0.8, '#fff');
}
function drawHUD() {
  const ctx = hctx, HW = hud.width, HH = hud.height, s = HW / W, u = HH / 250;
  ctx.clearRect(0, 0, HW, HH);
  if (S.mode === 'caught') { drawJumpscare(ctx, R.caughtT, HW, HH); return; }

  if (S.mode === 'waking') {
    ctx.fillStyle = `rgba(120,0,0,${0.15 + Math.random() * 0.25})`; ctx.fillRect(0, 0, HW, HH);
  } else {
    const danger = Math.max(R.noise, R.light) / 100;
    if (danger > 0.7) {
      const a = (danger - 0.7) / 0.3 * (0.35 + 0.25 * Math.sin(R.t * 8));
      const g = ctx.createRadialGradient(HW / 2, HH / 2, HH * 0.3, HW / 2, HH / 2, HW * 0.65);
      g.addColorStop(0, 'rgba(150,0,0,0)'); g.addColorStop(1, `rgba(150,0,0,${a})`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, HW, HH);
    }
  }
  // crosshair
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(HW / 2 - u, HH / 2 - u, 2 * u, 2 * u);

  // speech bubbles
  const offscreen = [];
  for (const k of R.ents) {
    if (k.kind !== 'kid' || !k.bubble) continue;
    const d = dist(P.x, P.y, k.x, k.y);
    if (k.scr && k.scr.vis && d < 11) drawBubble(ctx, k.bubble.text, k.scr.x * s, k.scr.top * s - 4 * u, u, HW);
    else if (d < 16) offscreen.push({ who: k.def.name, text: k.bubble.text });
  }

  // objectives
  const obj = R.def.objectives(R);
  let y = 8 * u;
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(4 * u, 4 * u, 200 * u, (14 + obj.length * 11) * u);
  txt(ctx, `${R.n + 1}. ${R.def.title}`, 8 * u, y + 3 * u, 8 * u, '#f5c542'); y += 13 * u;
  for (const o of obj) {
    if (o.bar !== undefined) {
      txt(ctx, o.text, 8 * u, y, 6.5 * u, '#ddd', 'left', false);
      bar(ctx, 148 * u, y - 3 * u, 50 * u, 6 * u, o.bar, '', u * 0.5);
    } else {
      ctx.strokeStyle = '#ddd'; ctx.lineWidth = u * 0.7; ctx.strokeRect(8 * u, y - 3 * u, 6 * u, 6 * u);
      if (o.done) txt(ctx, '✔', 11 * u, y, 8 * u, '#5f5', 'center');
      txt(ctx, o.text, 18 * u, y, 6.5 * u, o.done ? '#8c8' : '#fff', 'left', false);
    }
    y += 11 * u;
  }

  // meters
  const mx = 8 * u, my = HH - 34 * u;
  bar(ctx, mx, my, 110 * u, 9 * u, R.noise / 100, 'NOISE', u);
  bar(ctx, mx, my + 14 * u, 110 * u, 9 * u, R.light / 100, 'LIGHT', u);
  const torchTxt = P.torch ? (cls().dim ? `Torch ON  ${Math.round(P.dim * 100)}%  (F, scroll to dim)` : 'Torch ON  (F)') : 'Torch off  (F)';
  txt(ctx, torchTxt, mx, my - 8 * u, 6.5 * u, P.torch ? '#ffe08a' : '#aaa', 'left', false);

  // inventory
  if (R.inv.length) {
    let ix = HW - 8 * u;
    txt(ctx, 'Carrying', HW - 8 * u, HH - 36 * u, 6.5 * u, '#ccc', 'right', false);
    for (const it of R.inv) {
      const sz = 20 * u; ix -= sz + 4 * u;
      ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(ix - 2 * u, HH - 28 * u, sz + 4 * u, sz + 4 * u);
      ctx.imageSmoothingEnabled = false; ctx.drawImage(TX.spr[it].canvas, ix, HH - 26 * u, sz, sz);
    }
  }

  // prompt
  if (S.mode === 'play') {
    const pr = promptFor(findTarget());
    if (pr) txt(ctx, pr, HW / 2, HH * 0.64, 8 * u, '#fff', 'center');
  }
  // subtitles
  const lines = [...R.subs.map(s2 => ({ who: s2.who, text: s2.text })), ...offscreen];
  let sy = HH - 50 * u;
  for (const l of lines.slice(-4).reverse()) {
    txt(ctx, l.who ? `${l.who}: ${l.text}` : l.text, HW / 2, sy, 7.5 * u, l.who ? '#9fd3ff' : '#ffb3b3', 'center');
    sy -= 10 * u;
  }
  for (const t of R.toasts) txt(ctx, t.text, HW / 2, HH * 0.3, 9 * u, '#ffe08a', 'center');

}
function drawBubble(ctx, text, x, y, u, HW) {
  ctx.font = `bold ${8 * u}px ${FONT}`;
  const w = ctx.measureText(text).width + 8 * u, h = 13 * u;
  let bx = clamp(x - w / 2, 2 * u, HW - w - 2 * u), by = Math.max(2 * u, y - h - 4 * u);
  ctx.fillStyle = 'rgba(255,255,255,0.92)'; rrect(ctx, bx, by, w, h, 4 * u); ctx.fill();
  ctx.beginPath(); ctx.moveTo(clamp(x, bx + 4 * u, bx + w - 4 * u) - 3 * u, by + h); ctx.lineTo(clamp(x, bx + 4 * u, bx + w - 4 * u), by + h + 4 * u); ctx.lineTo(clamp(x, bx + 4 * u, bx + w - 4 * u) + 3 * u, by + h); ctx.fill();
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, bx + w / 2, by + h / 2);
}
function drawJumpscare(ctx, t, w, h) {
  const k = Math.min(1, t / 0.15), sh = (1.2 - Math.min(1, t)) * h * 0.04;
  ctx.save();
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h);
  if (t > 1.0) { ctx.restore(); return; }
  ctx.translate(w / 2 + (Math.random() - 0.5) * sh, h / 2 + (Math.random() - 0.5) * sh);
  const s = Math.min(w, h) * (0.6 + 0.6 * k);
  ctx.fillStyle = '#d9dccf'; ctx.beginPath(); ctx.ellipse(0, s * 0.05, s * 0.28, s * 0.38, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#5b8a52';
  for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(s * (0.17 + (i % 3) * 0.03 + ((i / 3) | 0) * 0.008), s * (0.04 + ((i / 3) | 0) * 0.03), s * 0.011, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#1a0505'; ctx.beginPath(); ctx.ellipse(0, s * 0.27, s * 0.09, s * 0.13 * k, 0, 0, 7); ctx.fill();
  const eg = ctx.createRadialGradient(s * 0.09, -s * 0.03, 0, s * 0.09, -s * 0.03, s * 0.08);
  eg.addColorStop(0, '#fff7a0'); eg.addColorStop(0.5, '#ff9a1f'); eg.addColorStop(1, '#a00');
  ctx.fillStyle = eg; ctx.beginPath(); ctx.ellipse(s * 0.09, -s * 0.03, s * 0.075, s * 0.045, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(s * 0.09, -s * 0.03, s * 0.012, s * 0.042, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#050505';
  ctx.beginPath(); ctx.ellipse(0, -s * 0.3, s * 0.34, s * 0.16, 0, 0, 7); ctx.fill();
  for (let i = 0; i < 46; i++) {
    const x = -s * 0.46 + i * s * 0.02;
    const gap = x > s * 0.0 && x < s * 0.2;
    const len = gap ? s * (0.05 + 0.1 * Math.abs(Math.sin(i * 3.1))) : s * (0.55 + 0.35 * Math.abs(Math.sin(i * 1.7)));
    ctx.fillRect(x, -s * 0.32, s * 0.016, len);
  }
  ctx.restore();
}

// ------------------------------------------------------------------- input
addEventListener('keydown', e => {
  keys[e.code] = true;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
  if (S.mode !== 'play') return;
  if (e.code === 'KeyE') interact();
  if (e.code === 'KeyF') { P.torch = !P.torch; Aud.click(); }
  if (cls().dim && (e.code === 'BracketLeft' || e.code === 'KeyQ')) P.dim = clamp(P.dim - 0.1, 0.15, 0.85);
  if (cls().dim && (e.code === 'BracketRight' || e.code === 'KeyR')) P.dim = clamp(P.dim + 0.1, 0.15, 0.85);
  if (e.code === 'Escape' && !document.pointerLockElement) pause();
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
addEventListener('mousemove', e => {
  if (document.pointerLockElement && (S.mode === 'play' || S.mode === 'waking')) P.a += e.movementX * 0.0025;
});
addEventListener('wheel', e => { if (S.mode === 'play' && cls().dim) P.dim = clamp(P.dim - Math.sign(e.deltaY) * 0.05, 0.15, 0.85); }, { passive: true });
document.addEventListener('pointerlockchange', () => {
  if (document.pointerLockElement) { S.hadLock = true; return; }
  if (S.mode === 'play') pause();
});
wrap.addEventListener('click', () => { if (S.mode === 'play' && !document.pointerLockElement) lock(); });
function lock() { try { const p = wrap.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* ignore */ } }

// ------------------------------------------------------------------ screens
function show(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id)); }
function pause() { if (S.mode !== 'play') return; S.mode = 'paused'; for (const k in keys) keys[k] = false; show('s-pause'); }
function resume() { show(null); S.mode = 'play'; lock(); }
function toMenu() { S.mode = 'menu'; Aud.droneOff(); Aud.musicOff(); if (document.pointerLockElement) document.exitPointerLock(); buildLevels(); show('s-levels'); }

function buildSelect() {
  const box = $('cards'); box.innerHTML = '';
  for (const [key, c] of Object.entries(CLASSES)) {
    const d = document.createElement('div');
    d.className = 'card' + (S.cls === key ? ' sel' : '');
    const stats = Object.entries(c.stats).map(([n, v]) => `<div class="stat"><span>${n}</span><i>${'<b></b>'.repeat(v)}${'<b class="off"></b>'.repeat(5 - v)}</i></div>`).join('');
    d.innerHTML = `<h3>${c.name}</h3><p>${c.blurb}</p>${stats}<ul>${c.perks.map(p => `<li>${p}</li>`).join('')}</ul>`;
    d.onclick = () => { S.cls = key; buildSelect(); };
    box.appendChild(d);
  }
  document.querySelectorAll('[data-g]').forEach(b => b.classList.toggle('sel', b.dataset.g === S.gender));
  $('you-are').textContent = `You are: ${who()} (${cls().name})`;
}
function buildLevels() {
  const box = $('levels'); box.innerHTML = '';
  LEVELS.forEach((L, i) => {
    const b = document.createElement('button');
    const locked = i >= S.unlocked;
    b.disabled = locked;
    b.innerHTML = `<span>${i + 1}</span> ${locked ? '???' : L.title}`;
    b.onclick = () => showBrief(i);
    box.appendChild(b);
  });
}
function showBrief(i) {
  S.lvl = i; const L = LEVELS[i];
  $('brief-title').textContent = `Level ${i + 1}: ${L.title}`;
  $('brief-text').innerHTML = L.brief.map(p => `<p>${p}</p>`).join('');
  $('brief-who').textContent = `Babysitter: ${who()} (${cls().name})`;
  $('brief-dim').style.display = cls().dim ? '' : 'none';
  show('s-brief');
}
function startLevel(i) {
  Aud.init();
  loadLevel(i); S.lvl = i;
  S.mode = 'play';
  show(null); lock(); Aud.droneOn(); Aud.musicOn();
}
function win() {
  S.mode = 'won'; Aud.win(); Aud.droneOff(); Aud.musicOff();
  if (document.pointerLockElement) document.exitPointerLock();
  S.unlocked = Math.max(S.unlocked, Math.min(LEVELS.length, R.n + 2));
  localStorage.setItem('argonUnlocked', S.unlocked);
  if (R.n === LEVELS.length - 1) { show('s-final'); return; }
  $('won-text').textContent = R.def.winText;
  show('s-won');
}

document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => {
  Aud.init();
  const g = b.dataset.go;
  if (g === 'select') { buildSelect(); show('s-select'); }
  if (g === 'levels') { buildLevels(); show('s-levels'); }
  if (g === 'title') show('s-title');
}));
document.querySelectorAll('[data-g]').forEach(b => b.addEventListener('click', () => { S.gender = b.dataset.g; buildSelect(); }));
$('btn-start').onclick = () => startLevel(S.lvl);
$('btn-resume').onclick = resume;
$('btn-quit').onclick = toMenu;
$('btn-retry').onclick = () => startLevel(S.lvl);
$('btn-lost-menu').onclick = toMenu;
$('btn-next').onclick = () => showBrief(Math.min(LEVELS.length - 1, S.lvl + 1));
$('btn-won-menu').onclick = toMenu;
$('btn-final-menu').onclick = toMenu;

function resize() {
  let w = innerWidth, h = w * H / W;
  if (h > innerHeight) { h = innerHeight; w = h * W / H; }
  wrap.style.width = w + 'px'; wrap.style.height = h + 'px';
  wrap.style.fontSize = (h / 40) + 'px';
  const dpr = Math.min(2, devicePixelRatio || 1);
  hud.width = (w * dpr) | 0; hud.height = (h * dpr) | 0;
}
addEventListener('resize', resize); resize();

// ---------------------------------------------------------------- main loop
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (R && S.mode !== 'menu') {
    if (S.mode === 'play') update(dt);
    else if (S.mode === 'waking') updateWaking(dt);
    else if (S.mode === 'caught') updateCaught(dt);
    render(); drawHUD();
  } else hctx.clearRect(0, 0, hud.width, hud.height);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Dev shortcut: ?play=N&cls=grandparent jumps straight into level N.
const qs = new URLSearchParams(location.search);
if (qs.has('play')) {
  if (qs.get('cls') in CLASSES) S.cls = qs.get('cls');
  const n = clamp((+qs.get('play') || 1) - 1, 0, LEVELS.length - 1);
  loadLevel(n); S.lvl = n; S.mode = 'play'; show(null);
  if (qs.has('torch')) P.torch = true;
  if (qs.has('a')) P.a = +qs.get('a');
  if (qs.has('x')) { P.x = +qs.get('x'); P.y = +qs.get('y'); }
  if (qs.has('open')) R.open.fill(1);
  if (qs.has('wake')) { wake('Too much noise!'); R.wakeT = 1.2; R.argon = null; }
  if (qs.has('scare')) { S.mode = 'caught'; R.caughtT = +qs.get('scare'); }
}
