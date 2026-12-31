'use strict';
// 구역 일곱 개. 마지막은 still.js 가 짓는다. 위쪽 입구에서 아래쪽 문까지 파지 않고도 갈 수 있는 길이 문마다 하나는 꼭 있다.
// at: 그 구역의 기준 층. 더 깊은 층에서 만나면 함정과 몬스터가 늘어난다
const STAGES = [
  { name: 'MOSSGATE', at: 1, rock: [DIRT, STONE], mix: .66, pool: WATER, pools: .3, pocket: [[SAND, 26], [WATER, 14], [PLANT, 16]], spikes: 4, arrows: 2, slime: [WATER], slimes: 9, bats: 4, spiders: 3, loot: ['vase', 'crown', 'chest', 'crown', 'skull'], vault: ['idol', 'sun', 'chest'] },
  { name: 'GLASS CHAPEL', at: 2, rock: [STONE, ICE], mix: .6, pool: WATER, pools: .55, pocket: [[ICE, 26], [WATER, 26], [SAND, 10]], spikes: 9, arrows: 5, slime: [WATER, OIL], slimes: 11, bats: 7, spiders: 3, loot: ['crown', 'chest', 'skull', 'sun', 'vase'], vault: ['idol', 'idol', 'skull'] },
  { name: 'NIGHT MARKET', at: 2, rock: [DIRT, STONE], mix: .63, pool: ACID, pools: .6, pocket: [[PLANT, 34], [ACID, 20], [OIL, 14]], spikes: 8, arrows: 4, slime: [ACID, OIL], slimes: 13, bats: 6, spiders: 10, loot: ['sun', 'skull', 'chest', 'idol', 'crown'], vault: ['egg', 'idol', 'sun'] },
  { name: 'EMBER WORKS', at: 3, rock: [STONE, DIRT], mix: .7, pool: LAVA, pools: .65, pocket: [[LAVA, 24], [POWDER, 26], [OIL, 12]], spikes: 6, arrows: 5, slime: [LAVA, POWDER], slimes: 13, bats: 7, spiders: 5, loot: ['sun', 'skull', 'idol', 'chest', 'idol'], vault: ['moai', 'idol', 'egg'] },
  { name: 'THE CRADLE', at: 5, rock: [STONE, DIRT], mix: .62, pool: WATER, pools: .4, pocket: [[POWDER, 20], [ACID, 12], [LAVA, 6], [GOLD, 40]], spikes: 9, arrows: 6, slime: [LAVA, ACID, POWDER], slimes: 15, bats: 8, spiders: 8, loot: ['idol', 'skull', 'sun', 'idol', 'moai'], vault: ['egg', 'moai', 'moai'] },
  { name: 'SUNKEN LIBRARY', at: 3, rock: [DIRT, STONE], mix: .6, pool: WATER, pools: .9, pocket: [[WATER, 40], [SAND, 14], [WOOD, 18]], spikes: 7, arrows: 6, slime: [WATER, OIL], slimes: 11, bats: 9, spiders: 6, loot: ['skull', 'crown', 'sun', 'chest', 'idol'], vault: ['idol', 'sun', 'egg'] },
  { name: 'THE STILLNESS', at: 6, rock: [STONE, DIRT], mix: .6, pool: WATER, pools: 0, pocket: [], spikes: 0, arrows: 0, slime: [WATER], slimes: 0, bats: 0, spiders: 0, loot: ['vase'], vault: ['vase'] }
];
// 층마다 한 구역. 문은 다음 구역으로 이어진다: 달 문(quiet)은 하트를 채우고, 등불 문은 다음 구역의 보물값을 올린다
const FLOORS = 6, QUIET = [2, 5, 6, 7];
function nextDoors() {
  if (depth >= FLOORS) return [0]; if (depth > 3) return [depth === FLOORS - 1 ? 7 : 5];
  return depth === 1 ? [2, 3] : depth === 2 ? [R() < .5 ? 6 : trail.includes(2) ? 3 : 2] : [4]; // 보스가 지키는 층은 문이 하나다
}
// 맵의 뼈대와 그 판에만 있는 사정
let form = 'zigzag', mood = '', now = STAGES[0];
const FORMS = ['zigzag', 'zigzag', 'tower', 'halls', 'twin'], MOODS = ['cavern', 'rich', 'flood', 'dark'];
const COLS = 7, ROWS = 7, CW = (W - 12) / COLS, CH = (H - 12) / ROWS, AREA = COLS * ROWS / 36;
const hall = { on: false, get top() { return H - (stage === 7 ? 380 : 290); }, floor: H - 60 }, inHall = y => hall.on && y > hall.top - 12; // 보스 층의 맨 아래 두 줄은 맵 너비 전체를 쓰는 홀이다
let rooms = [], traps = [];
const start = { x: 0, y: 0 }, exits = [];
const byExit = (x, y, r) => exits.some(e => Math.hypot(x - e.x, y - e.y) < r);

const airAt = (x, y) => { const c = m[(y | 0) * W + (x | 0)]; return !SOLID[c] && c !== WOOD; };
function clearDisc(cx, cy, r) {
  for (let y = -r; y <= r; y++) { const Y = (cy + y) | 0, w = r * r - y * y; if (Y > 4 && Y < H - 5) for (let x = -r; x <= r; x++) { const X = (cx + x) | 0; if (x * x <= w && X > 4 && X < W - 5) put(Y * W + X, EMPTY); } }
}
// 구역의 건축 양식에 따라 길의 생김새가 다르다
const styleOf = () => THEMES[stage - 1].style;
function tunnel(ax, ay, bx, by, r) {
  const s = styleOf(); ax |= 0; ay |= 0; bx |= 0; by |= 0;
  if (s === 'cradle') { const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 3); for (let k = 0; k <= n; k++) clearDisc(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, r + 2 + (Math.abs(k % 14 - 7) < 3 ? 3 : 0)); return; }
  if (s !== 'garden') { // 꺾인 복도
    const box = (x0, y0, x1, y1) => slab(Math.min(x0, x1) - r, Math.max(x0, x1) + r, Math.min(y0, y1) - r, Math.max(y0, y1) + r, EMPTY);
    if (Math.abs(bx - ax) > Math.abs(by - ay)) { const c = (ax + bx) >> 1; box(ax, ay, c, ay); box(c, ay, c, by); box(c, by, bx, by); } else { const c = (ay + by) >> 1; box(ax, ay, ax, c); box(ax, c, bx, c); box(bx, c, bx, by); }
    return;
  }
  const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 3), p = R() * 6; let k = 0;
  const flat = Math.abs(bx - ax) > Math.abs(by - ay);
  for (; k <= n; k++) { const u = k / n, w = Math.sin(u * 7 + p) * 7 * Math.sin(u * 3.14); clearDisc(ax + (bx - ax) * u + (flat ? 0 : w), ay + (by - ay) * u + (flat ? w : 0), r + rnd(3)); }
}
// 빈 칸에서 내려가며 처음 닿는 바닥
function floorAt(x, y) { y |= 0; x |= 0; while (y < H - 5 && !SOLID[m[y * W + x]]) y++; return y; }
function slab(x0, x1, y0, y1, c) { for (let y = y0; y < y1; y++) if (y > 3 && y < H - 4) for (let x = x0; x < x1; x++) if (x > 3 && x < W - 4) put(y * W + x, c); }

// 보스의 홀: 들쭉날쭉한 천장, 위층에서 내려오는 계단, 숨고 오를 발코니.
function carveHall(gate, end, rock, cell) {
  const { top, floor: F } = hall, gx = clamp(gate.x | 0, 50, W - 50); let u = 0;
  for (let x = 10; x < W - 10; x++) { if (x % 44 === 10) u = Math.round(cell(x, 7) * 34); slab(x, x + 1, top + u, F, EMPTY); } slab(4, W - 4, F, F + 7, BRICK);
  slab(gx - 14, gx + 14, gate.y | 0, top + 40, EMPTY); rungs([[gate, { x: gx, y: top + 8, r: 99 }]], rock, true);
  for (let y = top + 34, s = 1; y < F - 24; y += 29, s = -s) slab(gx + (s > 0 ? -34 : -6), gx + (s > 0 ? 6 : 34), y, y + 4, BRICK);
  const clear = (x, a, b) => Math.abs(x - gx) > a && Math.abs(x - end.x) > b;
  let k = rnd(2); for (let x = 153; x < W - 100; x += 163) if (clear(x, 88, 112)) {
    slab(x - 36, x - 4, F - 30, F - 26, BRICK); slab(x, x + 38, F - 59, F - 55, BRICK); if (k++ % 2) continue;
    slab(x - 40, x - 4, F - 88, F - 84, BRICK); rooms.push({ kind: 'side', x: x - 22, y: F - 88 });
  }
}
function generate(stage) {
  const base = STAGES[stage - 1], more = v => Math.round(v * (1 + (depth - base.at) * .14) * AREA), a = noiseMaker(), d = noiseMaker(), doors = nextDoors(); form = FORMS[rnd(FORMS.length)]; mood = depth > 1 && R() < .55 ? MOODS[rnd(MOODS.length)] : '';
  const th = now = { ...base, spikes: more(base.spikes), arrows: more(base.arrows), ...Object.fromEntries(['slime', 'bat', 'spider'].map(k => [k + 's', level().mobs.includes(k) ? more(base[k + 's']) : 0])), beetles: level().mobs.includes('beetle') ? more(base.slimes * .6) : 0, ...mood === 'flood' && { pool: WATER, pools: 1 } }; rooms = []; traps = []; surf.fill(0);
  // 두 번째 암석이 놓이는 모양: 얼룩, 석재, 집, 지층, 조각보
  const style = styleOf(), lot = Array.from({ length: 1024 }, R), cell = (u, v) => lot[(u * 37 + v * 101) & 1023];
  const second = (x, y) => style === 'garden' ? d(x / 20, y / 20) > th.mix : style === 'chapel' ? cell((x + y) >> 6, (x - y + H) >> 6) < .3 : style === 'market' ? cell(x >> 6, y >> 6) < .38 : style === 'forge' ? d(x / 60, y / 11) > .58 : style === 'library' ? cell(x >> 7, y >> 5) < .34 : cell((x + (y >> 6 & 1) * 32) >> 6, y >> 6) < .45;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    put(i, x < 4 || y < 4 || x >= W - 4 || y >= H - 4 ? BEDROCK : th.rock[second(x, y) ? 1 : 0]);
  }
  const ground = c => c === th.rock[0] || c === th.rock[1], air = c => c === EMPTY;
  const scatter = (n, r0, r1, c) => { for (let k = 0; k < n * AREA; k++) blob(8 + rnd(W - 16), 8 + rnd(H - 16), r0 + rnd(r1 - r0), c, ground); };
  for (const [c, n] of th.pocket) scatter(n, 5, c === GOLD ? 7 : 14, c);
  scatter(mood === 'rich' ? 230 : 95, 1, 4, GOLD); scatter((22 + depth * 14) * (mood === 'rich' ? 2 : 1), 1, 4, GEM);

  // 길 정하기
  const grid = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) grid.push({ r, c, x: 6 + (c + .5) * CW + rnd(29) - 14, y: 6 + (r + .5) * CH + rnd(21) - 10, w: 92 + rnd(40), h: 54 + rnd(30), kind: '' });
  const at = (r, c) => r >= 0 && r < ROWS && c >= 0 && c < COLS ? grid[r * COLS + c] : null, links = [];
  const first = at(0, rnd(COLS)); first.kind = 'path';
  const join = (p, q) => { if (!links.some(l => l.includes(p) && l.includes(q))) links.push([p, q]); q.kind = 'path'; return q; };
  // lo 와 hi 사이의 칸만 써서 low 줄까지 내려간다
  const descend = (cur, low, lo, hi) => {
    for (;;) {
      const dir = cur.c <= lo ? 1 : cur.c >= hi ? -1 : R() < .5 ? 1 : -1; let n = form === 'tower' ? (R() < .65 ? 0 : 1) : form === 'halls' ? 2 + rnd(4) : R() < .25 ? 0 : 1 + rnd(3);
      while (n-- > 0) { const q = at(cur.r, cur.c + dir); if (!q || q.c < lo || q.c > hi || q.kind) break; cur = join(cur, q); }
      if (cur.r >= low) return cur; cur = join(cur, at(cur.r + 1, cur.c));
    }
  };
  const ends = []; let gate = null; hall.on = !!level().boss;
  if (hall.on) {
    for (const q of grid) if (q.r > ROWS - 3) q.kind = 'hall';
    gate = descend(first, ROWS - 3, 0, COLS - 1); const far = grid.filter(q => q.r === ROWS - 1 && Math.abs(q.c - gate.c) > 2), q = far[rnd(far.length)]; q.x = clamp(q.x, 125, W - 125); q.y = hall.floor - 14; ends.push(q);
  } else if (doors.length < 2) ends.push(descend(first, ROWS - 1, 0, COLS - 1));
  else { // 한 줄기로 내려오다 둘로 갈라진다
    const fork = descend(first, form === 'twin' ? 1 : 2 + rnd(2), 0, COLS - 1), s = clamp(fork.c, 2, COLS - 2); let l = fork, r = fork;
    while (l.c > s - 1) l = join(l, at(l.r, l.c - 1)); while (r.c < s) r = join(r, at(r.r, r.c + 1));
    ends.push(descend(join(l, at(l.r + 1, l.c)), ROWS - 1, 0, s - 1), descend(join(r, at(r.r + 1, r.c)), ROWS - 1, s, COLS - 1)); if (R() < .5) doors.reverse();
  }
  if (mood === 'cavern') { const q = grid.filter(q => q.kind === 'path' && q !== first && !ends.includes(q) && q.r > 0 && q.r < ROWS - 1 && q.c > 0 && q.c < COLS - 1).sort(() => R() - .5)[0]; if (q) { q.w = 250; q.h = 150; q.big = true; } }
  for (let pass = 0; pass < 3; pass++) for (const q of grid) {
    if (q.kind || R() < .5) continue;
    const near = [at(q.r, q.c - 1), at(q.r, q.c + 1), at(q.r - 1, q.c), at(q.r + 1, q.c)].filter(o => o && (o.kind === 'path' || o.kind === 'side') && !ends.includes(o));
    if (near.length) { q.kind = 'side'; links.push([near[rnd(near.length)], q]); }
  }
  // 상점 한 칸: 옆 칸과만 이어진 막다른 방
  shop.on = false; let store = null;
  for (const q of grid.filter(q => q.r > 0 && q.kind !== 'hall' && q.kind !== 'path' && links.filter(l => l.includes(q)).length < 2).sort(() => R() - .5)) {
    const near = [at(q.r, q.c - 1), at(q.r, q.c + 1)].filter(o => o && !ends.includes(o) && (o.kind === 'path' || o.kind === 'side')); if (!near.length) continue;
    const o = near[rnd(near.length)], old = links.findIndex(l => l.includes(q)); if (old >= 0) links.splice(old, 1);
    q.kind = 'shop'; q.w = 100; q.h = 60; links.push([o, q]); store = q; Object.assign(shop, { on: true, x: q.x | 0, y: (q.y + 24) | 0, s: Math.sign(o.x - q.x) }); break;
  }
  let vaults = 0; for (const q of grid) if (!q.kind && vaults < 6 && R() < .8) { q.kind = 'vault'; vaults++; }

  // 파내기
  for (const q of grid) if (q.kind === 'path' || q.kind === 'side') {
    const hw = q.w / 2 | 0, hh = q.h / 2 | 0, cx = q.x | 0, cy = q.y | 0, open = (x, y) => { const X = cx + x, Y = cy + y; if (X > 5 && X < W - 6 && Y > 5 && Y < H - 6) put(Y * W + X, EMPTY); };
    if (style === 'garden') { for (let y = -hh - 12; y <= hh + 12; y++) for (let x = -hw - 14; x <= hw + 14; x++) if (Math.abs(x / hw) ** 3 + Math.abs(y / hh) ** 3 < .85 + (a((cx + x) / 13, (cy + y) / 13) - .5) * 1.1) open(x, y); }
    else if (style === 'chapel') for (let x = -hw; x <= hw; x++) { // 뾰족한 천장과 양쪽 계단
      const bay = Math.abs((x + hw) % 44 - 22) / 22, top = -hh + 10 - Math.round((1 - bay ** 1.6) * 20), stair = Math.max(0, 5 - ((hw - Math.abs(x)) / 7 | 0)) * 3; for (let y = top; y <= hh - stair; y++) open(x, y);
    } else if (style === 'market') { // 높이가 제각각인 처마
      let drop = rnd(16); for (let x = -hw - 6; x <= hw + 6; x++) { if ((x + hw + 6) % 22 === 0) drop = rnd(20); for (let y = -hh - 4 + drop; y <= hh; y++) open(x, y); }
    } else if (style === 'library') { // 층층이 물러난 열람실
      for (let y = -hh - 4; y <= hh; y++) { const step = Math.max(0, Math.floor((-y - hh * .2) / 9)) * 11; for (let x = -hw - 8 + step; x <= hw + 8 - step; x++) open(x, y); }
    } else if (style === 'forge') for (let x = -hw - 8; x <= hw + 8; x++) for (let y = -hh - 4; y <= hh + 2; y++) { if (Math.abs(x) / (hw + 8) + Math.abs(y) / (hh + 4) < 1.5) open(x, y); }
    else { // 방울이 겹친 방
      const bubble = (u, v, r) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) open(u + x, v + y); }; bubble(0, 0, hh + 4); for (const s of [-1, 1]) bubble(s * (hw * .6 | 0), rnd(13) - 6, hh * .75 + rnd(7) | 0); if (R() < .6) bubble(rnd(40) - 20, -hh | 0, 15 + rnd(8));
    }
  }
  for (const [p, q] of links) if (p.r === q.r) tunnel(p.x, p.y + p.h * .2, q.x, q.y + q.h * .2, 10); else tunnel(p.x, p.y, q.x, q.y, 14);
  rungs(links, th.rock[0], style !== 'garden' && style !== 'cradle');
  const shaft = q => links.some(([p, o]) => p.r !== o.r && (p === q || o === q));
  for (const q of grid) {
    if (q === first || ends.includes(q) || !q.kind || q.kind === 'vault' || q.kind === 'hall' || q === store) continue;
    for (let k = q.big ? 9 : rnd(3); k > 0; k--) { // 디딤턱
      const w = 18 + rnd(18), x = (q.x + (R() < .5 ? -1 : 1) * (14 + R() * q.w * (q.big ? .4 : .28)) - w / 2) | 0, y = (q.y + (R() - .5) * q.h * (q.big ? .8 : .5)) | 0;
      const slope = style === 'garden' || style === 'cradle'; for (let v = 0; v < 4; v++) for (let u = 0; u < w; u++) { const i = (y + v) * W + x + u; if (m[i] === EMPTY && (!slope || u > v && u < w - v)) put(i, style === 'garden' ? STONE : BRICK); }
    }
    if (R() < th.pools) { // 바닥 웅덩이
      const x = (q.x + (R() - .5) * q.w * .5) | 0, f = floorAt(x, q.y), w = 15 + rnd(8);
      for (let u = -w; u <= w; u++) for (let v = 0; v < 11 * Math.sqrt(1 - (u / w) ** 2); v++) { const Y = f + v, X = x + u; if (X > 5 && X < W - 6 && Y < H - 6) put(Y * W + X, v < 1 ? EMPTY : th.pool); }
    }
  }
  if (hall.on) carveHall(gate, ends[0], th.rock[0], cell);
  if (store) { // 문은 이어진 쪽에만 있다
    const { x, y, s, half } = shop; slab(x - half - 4, x + half + 4, y - 50, y + 5, BRICK); slab(x - half, x + half, y - 46, y, EMPTY);
    const d = x + s * half; slab(Math.min(d, d + s * 16), Math.max(d, d + s * 16), y - 20, y, EMPTY); slab(x - s * 42 - 25, x - s * 42 + 25, y - 6, y, BRICK);
  }
  // 입구와 출구. 둘레에는 위험한 재료를 두지 않는다
  for (const q of store ? [first, ...ends, store] : [first, ...ends]) for (let y = -115; y <= 115; y++) for (let x = -115; x <= 115; x++) {
    const X = (q.x + x) | 0, Y = (q.y + y) | 0; if (x * x + y * y > 13225 || X < 4 || Y < 4 || X >= W - 4 || Y >= H - 4) continue;
    const i = Y * W + X, c = m[i]; if (c === LAVA || c === ACID || c === POWDER || c === OIL) put(i, th.rock[0]);
  }
  const flat = (q, o, c) => { slab(q.x - 30 | 0, q.x + 30 | 0, q.y - 26 | 0, q.y + 14 | 0, EMPTY); slab(q.x - 30 | 0, q.x + 30 | 0, q.y + 14 | 0, q.y + 20 | 0, BRICK); slab(q.x - 20 | 0, q.x + 20 | 0, q.y + 14 | 0, q.y + 17 | 0, c); o.x = q.x | 0; o.y = (q.y + 14) | 0; };
  flat(first, start, BRICK); exits.length = 0; ends.forEach((q, k) => { const e = { x: 0, y: 0, to: doors[k], quiet: !doors[k] || QUIET.includes(doors[k]), seen: false, way: [], at: 0, far: 1e9 }; flat(q, e, BEDROCK); exits.push(e); });
  // 입구 바로 아래로 길이 이어지면 받침 옆이 뚫려 있어야 한다
  for (const q of [first, ...ends]) if (shaft(q)) for (const s of [-1, 1]) for (const [p, o] of links) if (p.r !== o.r && (q === first ? p === q : o === q)) { const t = p === q ? o : p; tunnel(q.x + s * 38, q.y + (q === first ? 4 : -4), t.x + s * 12, t.y, 10); }

  altar.on = false;
  // 보물 자리
  for (const q of grid) {
    if (q.kind === 'vault') {
      const w = 23 + rnd(7), x = q.x | 0, y = q.y | 0; slab(x - w - 3, x + w + 3, y - 17, y + 16, BRICK); slab(x - w, x + w, y - 14, y + 13, EMPTY);
      for (let k = 0; k < 3; k++) slab(x - 11 + k * 2, x + 11 - k * 2, y + 12 - k, y + 13 - k, BRICK);
      rooms.push({ kind: 'vault', x, y: y + 10 }); continue;
    }
    if (q === first || ends.includes(q) || q === store || !q.kind || q.kind === 'hall' || R() > (q.kind === 'side' ? .8 : .3)) continue;
    const x = (q.x + (R() - .5) * q.w * .4) | 0, f = floorAt(x, q.y - 6); if (isLiquid(m[(f - 2) * W + x]) || f > H - 12) continue;
    slab(x - 9, x + 9, f - 1, f + 3, BRICK); slab(x - 8, x + 8, f - 20, f - 1, EMPTY); rooms.push({ kind: q.kind, x, y: f - 1 });
  }
  placeTraps(th, store ? [first, ...ends, store] : [first, ...ends]);
  // 막혔으면 정해 둔 길을 다시 뚫고, 두 번째부터는 옆방 길과 디딤턱까지 고친다. 그래도 안 되면 새로 만든다
  let open = reachable();
  for (let k = 0; k < 4 && !open; k++) {
    for (const [p, q] of links) if (p !== store && q !== store && (k || p.kind === 'path' && q.kind === 'path')) {
      const side = R() < .5 ? -38 : 38, end = o => [o.x + (p.r !== q.r && (o === first || ends.includes(o)) ? side : 0), o.y + (o === first || ends.includes(o) ? 2 : 0)];
      const [ax, ay] = end(p), [bx, by] = end(q); tunnel(ax, ay, bx, by, 9);
    }
    if (k) rungs(links, th.rock[0], style !== 'garden' && style !== 'cradle'); open = reachable();
  }
  // 짝수 층의 신전: 걸어서 설 수 있는 방 가운데 하나
  if (open && depth > 0 && depth % 2 === 0) {
    const stood = q => { const x = q.x | 0, y = floorAt(x, q.y); return y < H - 12 && !isLiquid(m[(y - 2) * W + x]) && [-20, 0, 20].every(u => from[(y - 11) * W + x + u - 3] >= 0 || from[(y - 14) * W + x + u - 3] >= 0); };
    const spots = grid.filter(q => (q.kind === 'side' || q.kind === 'path') && q !== first && !ends.includes(q) && rooms.every(r => Math.hypot(r.x - q.x, r.y - q.y) > 60) && stood(q)).sort((p, q) => (q.kind === 'side') - (p.kind === 'side') || R() - .5);
    open = false; for (const q of spots.slice(0, 3)) { const x = q.x | 0, y = floorAt(x, q.y), was = m.slice(); slab(x - 36, x + 36, y - 62, y, EMPTY); slab(x - 38, x + 38, y, y + 5, BRICK); Object.assign(altar, { on: true, x, y, glow: 0 }); if (reachable()) { open = true; break; } for (let i = 0; i < N; i++) if (m[i] !== was[i]) put(i, was[i]); altar.on = false; }
  }
  if (open) climbs(style === 'garden' ? STONE : BRICK);
  // 홀에는 보스만 있다: 함정도, 고인 액체도, 다른 적도 두지 않는다
  if (hall.on) { traps = traps.filter(t => !inHall(t.y)); for (let i = (hall.top - 12) * W; i < N; i++) if (isLiquid(m[i])) put(i, EMPTY); for (let i = (hall.top - 64) * W; i < (hall.top - 12) * W; i++) if (m[i] === LAVA || m[i] === ACID || m[i] === POWDER || m[i] === OIL) put(i, th.rock[0]); } // 천장이 뚫려도 위에 묻힌 것이 싸움터로 새지 않는다
  traps = traps.filter(t => t.kind === 'spike' || SOLID[m[t.y * W + t.x - t.s * 3]]);
  // 안내하는 길이 가시 위로 뛰어내리게 하지는 않는다. 걸어서 지나는 가시는 남긴다
  const drops = t => exits.some(e => (e.way || []).some(p => p.x > t.x - 6 && p.x < t.x + t.w + 6 && t.y - p.y > 18 && t.y - p.y < 85)); traps = traps.filter(t => t.kind !== 'spike' || !drops(t));
  if (!shop.on || !open) generate(stage);
}
// 땅을 파지 않고, 용암에 닿지 않고 입구에서 출구까지 몸이 지나갈 수 있는가. 되면 문마다 그 길을 way 에 남긴다
const queue = new Int32Array(N), from = new Int32Array(N);
function placeTraps(th, safe) {
  const far = (x, y) => safe.every(q => Math.hypot(q.x - x, q.y - y) > 95) && rooms.every(q => Math.hypot(q.x - x, q.y - y) > 26);
  let n = 0;
  for (let k = 0; k < 6000 && n < th.spikes; k++) {
    const x = 12 + rnd(W - 40), y = 20 + rnd(H - 50), w = 10 + rnd(3) * 5; if (!airAt(x, y)) continue;
    const f = floorAt(x, y); if (!far(x, f) || f - y < 10 || f > H - 10 || isLiquid(m[(f - 1) * W + x])) continue;
    let ok = true; for (let u = 0; u < w && ok; u++) ok = SOLID[m[f * W + x + u]] + SOLID[m[(f + 1) * W + x + u]] > 0 && !SOLID[m[(f - 3) * W + x + u]] && !SOLID[m[(f - 14) * W + x + u]];
    // 뛰어넘을 틈이 없는 굴이나, 보이지 않는 구멍 바로 아래에는 두지 않는다
    for (let u = -8; u <= w + 8 && ok; u += 4) { let up = 4; while (up < 85 && !SOLID[m[(f - up) * W + x + u]] && f - up > 4) up++; ok = up < 85 && up > 34; }
    if (!ok || traps.some(t => t.kind === 'spike' && Math.hypot(t.x - x, t.y - f) < 60)) continue;
    slab(x, x + w, f - 2, f, EMPTY); slab(x, x + w, f, f + 3, STONE); traps.push({ kind: 'spike', x, y: f, w }); n++;
  }
  n = 0;
  for (let k = 0; k < 8000 && n < th.arrows; k++) {
    const y = 20 + rnd(H - 40); let x = 12 + rnd(W - 24); const s = R() < .5 ? 1 : -1; if (!airAt(x, y) || isLiquid(m[y * W + x])) continue;
    while (x > 10 && x < W - 10 && airAt(x, y)) x -= s;
    const f = floorAt(x + s * 8, y); let len = 0; while (len < 130 && airAt(x + s * (len + 1), y)) len++;
    if (len < 45 || f - y > 26 || f - y < 5 || !far(x, y) || x < 14 || x > W - 14 || traps.some(t => t.kind === 'arrow' && Math.hypot(t.x - x, t.y - y) < 80)) continue;
    const l = s > 0 ? x - 6 : x; slab(l, l + 7, y - 3, y + 4, BRICK); traps.push({ kind: 'arrow', x: s > 0 ? x : x, y, s, on: true }); n++;
  }
}
