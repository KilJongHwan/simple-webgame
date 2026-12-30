'use strict';
// 알갱이 세계: 칸마다 재료 하나. 화면 주변만 매 틱 계산한다.
const W = 1120, H = 1120, N = W * H;
const EMPTY = 0, BEDROCK = 1, DIRT = 2, STONE = 3, WOOD = 4, GLASS = 5, GEM = 6, PLANT = 7, ICE = 8, BRICK = 9, GOLD = 10,
  SAND = 11, POWDER = 12, WATER = 13, OIL = 14, ACID = 15, LAVA = 16, FIRE = 17, STEAM = 18, SMOKE = 19, KINDS = 20;

const DENS = [1, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 8, 8, 4, 3, 5, 6, 0, 0, 0];
const isLiquid = c => c >= WATER && c <= LAVA;
const isGas = c => c >= FIRE;
// 몸이 부딪히는 재료 (나무와 풀은 지나간다)
const SOLID = new Uint8Array(KINDS);
for (const c of [BEDROCK, DIRT, STONE, GLASS, GEM, ICE, BRICK, GOLD, SAND, POWDER]) SOLID[c] = 1;
const ACTIVE = new Uint8Array(KINDS);
for (const c of [PLANT, ICE, SAND, POWDER, WATER, OIL, ACID, LAVA, FIRE, STEAM, SMOKE]) ACTIVE[c] = 1;

const RGB = [[0, 0, 0], [38, 34, 48], [122, 80, 52], [104, 108, 126], [134, 88, 48], [168, 214, 222], [255, 92, 190], [84, 176, 72], [172, 224, 255], [150, 128, 104], [255, 206, 64],
  [232, 196, 112], [84, 80, 92], [52, 130, 232], [92, 60, 84], [158, 240, 52], [255, 112, 28], [255, 184, 60], [196, 212, 230], [74, 70, 82]];
const VARY = [0, 6, 16, 14, 18, 8, 40, 26, 14, 16, 60, 18, 22, 12, 8, 22, 44, 60, 14, 10];
const GLOW = new Array(KINDS).fill(null);
GLOW[LAVA] = [1.3, .5, .12]; GLOW[FIRE] = [1.4, .8, .25]; GLOW[ACID] = [.25, .55, .08]; GLOW[GEM] = [.7, .2, .6]; GLOW[GOLD] = [.42, .3, .06];

const m = new Uint8Array(N), sh = new Uint8Array(N), life = new Uint8Array(N), st = new Uint8Array(N);
const surf = new Int16Array(W);
const R = Math.random, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const rnd = n => (R() * n) | 0;

const LUT = new Uint32Array(KINDS * 16), LUTHI = new Uint32Array(KINDS * 16);
const pack = (r, g, b) => (255 << 24 | clamp(b, 0, 255) << 16 | clamp(g, 0, 255) << 8 | clamp(r, 0, 255)) >>> 0;
for (let c = 0; c < KINDS; c++) for (let s = 0; s < 16; s++) {
  const k = (s / 15 - .5) * VARY[c], [r, g, b] = RGB[c];
  LUT[c * 16 + s] = pack(r + k, g + k, b + k);
  LUTHI[c * 16 + s] = pack(r + k + 34, g + k + 34, b + k + 30);
}

function put(i, c) {
  m[i] = c; sh[i] = rnd(16);
  life[i] = c === FIRE ? 12 + rnd(24) : c === STEAM ? 120 + rnd(130) : c === SMOKE ? 30 + rnd(60) : rnd(2);
}

// ---------- 세계 만들기 ----------
function noiseMaker() {
  const g = new Float32Array(65536).map(R);
  const at = (x, y) => g[((y & 255) << 8) | (x & 255)];
  const one = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y); let u = x - xi, v = y - yi;
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    return (at(xi, yi) * (1 - u) + at(xi + 1, yi) * u) * (1 - v) + (at(xi, yi + 1) * (1 - u) + at(xi + 1, yi + 1) * u) * v;
  };
  return (x, y) => one(x, y) * .6 + one(x * 2.1 + 9, y * 2.1 + 5) * .28 + one(x * 4.3, y * 4.3) * .12;
}
function blob(cx, cy, r, c, onlyIn) {
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    const X = cx + x, Y = cy + y;
    if (X < 3 || Y < 3 || X >= W - 3 || Y >= H - 3 || x * x + y * y > r * r * (.7 + R() * .4)) continue;
    const i = Y * W + X; if (onlyIn(m[i])) put(i, c);
  }
}
// ---------- 알갱이 규칙 ----------
let tick = 1, stamp = 1;
const booms = [];
function swap(i, j) {
  let t = m[i]; m[i] = m[j]; m[j] = t; t = sh[i]; sh[i] = sh[j]; sh[j] = t; t = life[i]; life[i] = life[j]; life[j] = t;
  st[i] = st[j] = stamp;
}
const NB = [1, -1, W, -W];
function ignite(j) {
  const c = m[j];
  if (c === POWDER) { if (R() < .1 && booms.length < 5) booms.push(j); put(j, FIRE); life[j] = 6; return true; }
  if (c === OIL && R() < .3) { put(j, FIRE); life[j] = 30 + rnd(50); return true; }
  if (c === PLANT && R() < .12) { put(j, FIRE); life[j] = 20 + rnd(40); return true; }
  if (c === WOOD && R() < .03) { put(j, FIRE); life[j] = 150 + rnd(100); return true; }
  if (c === ICE && R() < .2) { put(j, WATER); return true; }
  return false;
}
function reactFire(i) {
  for (const n of NB) {
    const j = i + n, c = m[j];
    if (c === WATER) { put(i, STEAM); if (R() < .3) put(j, STEAM); return; }
    ignite(j);
  }
  if (life[i] > 45 && m[i - W] === EMPTY && R() < .15) put(i - W, FIRE);
  if (life[i]-- <= 1) { put(i, R() < .35 ? SMOKE : EMPTY); return; }
  if (life[i] < 45) riseGas(i);
}
function riseGas(i) {
  const up = i - W, d = R() < .5 ? 1 : -1;
  if (m[up] === EMPTY || (isLiquid(m[up]) && m[i] !== FIRE)) return swap(i, up);
  if (m[up + d] === EMPTY) return swap(i, up + d);
  if (m[i + d] === EMPTY) swap(i, i + d);
}
function flow(i, c, spread) {
  const dn = i + W, de = DENS[c];
  if (DENS[m[dn]] < de) return swap(i, dn);
  const d = life[i] & 1 ? 1 : -1;
  if (DENS[m[dn + d]] < de && DENS[m[i + d]] < de) return swap(i, dn + d);
  if (DENS[m[dn - d]] < de && DENS[m[i - d]] < de) return swap(i, dn - d);
  let k = 0; while (k < spread && m[i + d * (k + 1)] === EMPTY) { k++; if (m[i + d * k + W] === EMPTY) break; }
  if (k) swap(i, i + d * k); else life[i] ^= 1;
}
// 여러 둘레를 한꺼번에 계산한다. 겹친 칸은 한 번만 계산하도록 줄마다 구간을 합친다
function simulate(areas) {
  stamp = stamp % 250 + 1; const y0 = Math.min(...areas.map(a => a[1])), y1 = Math.max(...areas.map(a => a[3]));
  for (let y = y1 - 1; y >= y0; y--) {
    const rows = []; for (const [a, t, b, d] of areas) { if (y < t || y >= d) continue; const o = rows.find(r => a <= r[1] && b >= r[0]); if (o) { o[0] = Math.min(o[0], a); o[1] = Math.max(o[1], b); } else rows.push([a, b]); }
    for (const [a, b] of rows) simulateRow(y, a, b);
  }
}
function simulateRow(y, x0, x1) {
  const ltr = tick & 1;
  for (let q = x0; q < x1; q++) {
    const x = ltr ? q : x1 - 1 - (q - x0), i = y * W + x, c = m[i];
    if (!ACTIVE[c] || st[i] === stamp) continue;
    switch (c) {
      case SAND: case POWDER: {
        const dn = i + W, d = R() < .5 ? 1 : -1;
        if (DENS[m[dn]] < 7) { if (!isLiquid(m[dn]) || R() < .4) swap(i, dn); }
        else if (DENS[m[dn + d]] < 7 && DENS[m[i + d]] < 7) swap(i, dn + d);
        break;
      }
      case WATER: {
        const j = i + NB[rnd(4)];
        if (m[j] === PLANT && R() < .04) { put(i, PLANT); break; }
        if (m[j] === ICE && R() < .004) { put(i, ICE); break; }
        flow(i, c, 5); break;
      }
      case OIL: flow(i, c, 3); break;
      case ACID: {
        const j = i + NB[rnd(4)], t = m[j];
        if (t !== EMPTY && t !== ACID && t !== BEDROCK && t !== GLASS && t !== GEM && t !== GOLD && !isGas(t) && R() < (t === WATER ? .02 : .09)) {
          put(j, R() < .2 ? SMOKE : EMPTY); if (R() < .45) put(i, EMPTY); break;
        }
        flow(i, c, 4); break;
      }
      case LAVA: {
        let gone = false;
        for (const n of NB) {
          const j = i + n, t = m[j];
          if (t === WATER) { put(j, STEAM); put(i, STONE); sizzle(); gone = true; break; }
          if (t === SAND && R() < .02) put(j, GLASS);
          else ignite(j);
        }
        if (!gone) { if (m[i - W] === EMPTY && R() < .0015) put(i - W, FIRE); if (R() < .45) flow(i, c, 1); }
        break;
      }
      case FIRE: reactFire(i); break;
      case STEAM: if (life[i]-- <= 1) put(i, R() < .6 ? WATER : EMPTY); else riseGas(i); break;
      case SMOKE: if (life[i]-- <= 1) put(i, EMPTY); else if (R() < .6) riseGas(i); break;
    }
  }
}

function hits(x, y, w, h) {
  for (let Y = Math.floor(y); Y < Math.floor(y) + h; Y++) for (let X = Math.floor(x); X < Math.floor(x) + w; X++) {
    if (X < 0 || X >= W || Y >= H) return true; if (Y >= 0 && SOLID[m[Y * W + X]]) return true;
  }
  return false;
}
function move(o, w, h, climb) {
  let n = Math.ceil(Math.abs(o.vx)); const sx = o.vx / (n || 1);
  while (n-- > 0) {
    if (!hits(o.x + sx, o.y, w, h)) { o.x += sx; continue; }
    let up = 1; while (up <= climb && hits(o.x + sx, o.y - up, w, h)) up++;
    if (up <= climb) { o.x += sx; o.y -= up; } else { o.vx = 0; break; }
  }
  n = Math.ceil(Math.abs(o.vy)); const sy = o.vy / (n || 1); o.ground = false;
  while (n-- > 0) { if (hits(o.x, o.y + sy, w, h)) { if (sy > 0) o.ground = true; o.vy = 0; break; } o.y += sy; }
}
function touching(o, w, h) {
  const r = { [LAVA]: 0, [FIRE]: 0, [ACID]: 0, liquid: 0, [WATER]: 0 };
  for (let Y = o.y | 0; Y < (o.y | 0) + h; Y++) for (let X = o.x | 0; X < (o.x | 0) + w; X++) {
    if (Y < 0 || Y >= H || X < 0 || X >= W) continue; const c = m[Y * W + X];
    if (c in r) r[c]++; if (isLiquid(c)) r.liquid++;
  }
  return r;
}
function unbury(o, w, h) {
  if (!hits(o.x, o.y, w, h)) return;
  for (let u = 1; u <= 4; u++) if (!hits(o.x, o.y - u, w, h)) { o.y -= u; return; }
  if (role === 'guest') return;
  for (let Y = o.y | 0; Y < (o.y | 0) + h; Y++) for (let X = o.x | 0; X < (o.x | 0) + w; X++) {
    const i = Y * W + X; if (i < 0 || i >= N || !SOLID[m[i]] || m[i] === BEDROCK) continue;
    toss(X, Y, (R() - .5) * 2, -1 - R() * 2, m[i]); put(i, EMPTY);
  }
}
