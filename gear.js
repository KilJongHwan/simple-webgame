'use strict';
// 장비: 이동 하나, 손 도구 하나, 랜스, 신전의 저주
const kit = { move: '', tool: '', load: null, drill: 0, spare: 0, out: false }, curses = new Set(), altar = { on: false, x: 0, y: 0, glow: 0 };
const SLOT = { spare: 'spare', leap: 'move', jet: 'move', hook: 'move', clock: 'tool', steel: 'drill', hunger: 'curse', gaze: 'curse', glass: 'curse' }, MOVES = ['leap', 'jet', 'hook'];
const PRICE = { leap: 360, hook: 420, jet: 520, clock: 260, steel: 460, heartpack: 160, spare: 1400 }, RELIC_PRICE = 340, DEAR = [1, 1, 1.7, 2.5, 3.6, 5, 5]; // 층마다의 가게 값. 깊을수록 보물값을 따라 오른다
Object.assign(GOODS, { spare: '예비 노심', leap: '공중 추진기', jet: '제트팩', hook: '와이어 훅', clock: '유인 경보기', steel: '위상 랜스', hunger: '굶주린 랜스', gaze: '뜬 눈', glass: '유리 심장' });
function resetKit() { Object.assign(kit, { move: '', tool: '', load: null, drill: 0, spare: 0, out: false }); curses.clear(); }
// 쓰러질 일격을 한 번 대신 받고 타 버린다
function reboot() {
  kit.spare = 0; P.hp = curses.has('glass') ? 1 : 3; P.inv = 150; P.shake = 12; P.flash = .7; stop = 12; const x = P.x + 3, y = P.y + 5; sfx.charge(.5); sfx.slam(1); sfx.set(); pop(x, y - 14, '+', '#8fd8e4', true); for (let k = 0; k < 4; k++) ring({ x, y, r: 50 + k * 34, t: -k * 3, c: k & 1 ? '#ffffff' : '#8fd8e4' }); for (let k = 0; k < 50; k++) { const a = R() * 6.283, v = 2 + R() * 4; toss(x, y, Math.cos(a) * v, Math.sin(a) * v, FIRE, true); }
}
// 자리가 찬 장비는 바닥에 내려놓고 바꾼다
function wearGear(id, load) {
  const s = SLOT[id], x = P.x + 3, drop = s === 'move' || s === 'tool' ? kit[s] : '', was = kit.load; if (s === 'curse') { curses.add(id); if (id === 'glass') P.hp = 1; } else if (s === 'drill' || s === 'spare') kit[s] = 1; else { if (s === 'tool') { kit.out = false; bombs.length = 0; kit.load = load || freshLoad(id); P.gaze = null; } kit[s] = id; }
  if (drop && (drop !== id || s === 'tool' && was)) { if (s === 'tool') dropTool(drop, x - P.face * 12, P.y + 9, was); else addGood(drop, x - P.face * 12, P.y + 9, 0); } P.fuel = maxFuel(); refresh(); const c = s === 'curse' ? '#c4554a' : '#dcb877'; pop(x, P.y - 6, GOODS[id], c, true); ring({ x, y: P.y + 5, r: 34, t: 0, c }); sfx.set();
}
const pickMove = () => { const l = MOVES.filter(k => k !== kit.move && !loot.some(t => t.name === k)); return l[rnd(l.length)]; };
function shopGoods() { return [pickMove, () => depth === 1 || kit.drill ? pickTool() : 'steel', () => P.hp < 4 || R() < .35 ? 'heartpack' : pickRelic()]; }
const heal = n => { P.hp = Math.min(curses.has('glass') ? 1 : 9, P.hp + n); };

// ---------- 턱 잡기와 이동 장비 ----------
function letGo() { P.climb = null; return false; }
function mantle(wish, swim) {
  const c = P.climb;
  if (c) {
    P.vx = P.vy = P.drop = 0; if (P.tap.u > 0) P.tap.u--; if (P.tap.use > 0) P.tap.use--; if (P.tap.tool > 0) P.tap.tool--; if (wish === -c.s || ++c.t > 45) return letGo();
    if (P.y + 11 > c.y + .01) { const up = Math.min(1.25, P.y + 11 - c.y); if (hits(P.x, P.y - up, 6, 11)) return letGo(); P.y -= up; }
    else if (c.go < 5) { if (hits(P.x + c.s, P.y, 6, 11)) return letGo(); P.x += c.s; c.go++; } else return letGo();
    return true;
  }
  if (!wish || P.ground || P.vy < -1.2 || swim || P.grind > 0) return false;
  const x = Math.floor(P.x), y = Math.floor(P.y), X = wish > 0 ? x + 6 : x - 1;
  for (let t = y - 4; t < y + 7; t++) {
    if (t < 14 || !SOLID[m[t * W + X]] || SOLID[m[(t - 1) * W + X]] || hits(P.x + wish * 5, t - 11, 6, 11)) continue;
    P.climb = { s: wish, y: t, t: 0, go: 0 }; P.hook = null; P.leapt = false; P.vx = P.vy = P.drop = 0; sfx.thud(); return true;
  }
  return false;
}
// 갈고리: 공중에서 점프를 한 번 더 누르면 겨눈 곳에 박히고, 누르는 동안 끌려간다
function reel() {
  const k = P.hook; if (!k) return false; if (!P.in.u || !SOLID[m[k.y * W + k.x]]) { P.hook = null; return false; }
  const dx = k.x - P.x - 3, dy = k.y - P.y - 3, d = Math.hypot(dx, dy) || 1, sp = 3.5 / (1 + (P.held ? P.held.k.mass * .12 : 0)) * Math.min(1, Math.max(0, d - 8) / 10); P.vx += (dx / d * sp - P.vx) * .3; P.vy += (dy / d * sp - P.vy) * .3; P.drop = 0; P.air = 99; if (P.tap.u > 0) P.tap.u--; if (P.tap.use > 0) P.tap.use--; if (P.tap.tool > 0) P.tap.tool--; return true;
}
// 점프 뒤의 두 번째 누름
function second(swim, load) {
  if (P.ground) P.leapt = P.flap = false; const fresh = P.tap.u > 0 && P.air >= 7 && !swim;
  if (fresh && !P.leapt && kit.move === 'leap') { P.leapt = true; P.tap.u = 0; P.vy = -2.85; P.drop = 0; P.vx += (P.in.r - P.in.l) * .8; sfx.jump(); for (let k = 0; k < 7; k++) toss(P.x + 3, P.y + 10, (R() - .5) * 2, .6 + R(), SAND, true); return true; }
  if (fresh && !P.leapt && kit.move === 'hook') {
    P.tap.u = 0; let { gx, gy, ax, ay } = aim(); if (thumb() && !aimed()) { ax = P.face * .5; ay = -.866; }
    for (let k = 8; k < 125; k++) { const X = gx + ax * k | 0, Y = gy + ay * k | 0; if (X < 4 || Y < 4 || X >= W - 4 || Y >= H - 4) break; if (SOLID[m[Y * W + X]]) { P.hook = { x: X, y: Y }; P.leapt = true; sfx.grab(); sfx.thud(); makeNoise(1.6, X, Y); return true; } } sfx.no();
  }
  // 활공 세트는 제트팩이 없어도 공중에서 한 번 더 날갯짓한다
  if (fresh && P.tap.u > 0 && !P.flap && full('bat') && kit.move !== 'jet') { P.flap = true; P.tap.u = 0; P.vy = -2.6; P.drop = 0; sfx.jump(); for (let k = 0; k < 7; k++) toss(P.x + 3, P.y + 8, (R() - .5) * 3, .4 + R(), SAND, true); return true; }
  if (kit.move === 'jet' && P.in.u && !swim && P.vy > -1.7 && P.fuel > 0) {
    P.jet = true; P.fuel -= .85; P.vy = Math.max(-2.1, P.vy - .36 + Math.min(.13, load * .025)); sfx.hiss(2); if (!has('socks')) makeNoise(.13, P.x, P.y); toss(P.x + (P.face > 0 ? 0 : 6), P.y + 9, (R() - .5) * .8, 1.5 + R(), FIRE, true); return true;
  }
  if (has('wings') && P.in.u && P.vy > .9 && !swim) { P.vy = .9; P.drop = 0; } return false;
}

// ---------- 자명종 ----------
const RING0 = 100, RING1 = 360, ringing = (x, y, r) => bombs.find(b => b.t >= RING0 && b.t < RING1 && Math.hypot(b.x - x, b.y - y) < r);
function throwClock(gx, gy, ax, ay) { if (kit.tool !== 'clock' || kit.out) return; kit.out = true; bombs.push({ x: gx - 1, y: gy - 2, vx: ax * 4.2 + P.vx * .5, vy: ay * 4.2 - .8, t: 0 }); sfx.jump(); }
function stepClock() {
  for (let k = bombs.length - 1; k >= 0; k--) {
    const b = bombs[k]; b.vy += .16; const vx = b.vx, vy = b.vy; unbury(b, 5, 5); move(b, 5, 5, 1); if (b.vx === 0 && vx) b.vx = -vx * .5; if (b.ground) { b.vy = -vy * .35; b.vx *= .8; } b.t++;
    if (b.t < RING0 && b.t % 20 === 0) sfx.tick();
    if (b.t >= RING0 && b.t < RING1) { if (b.t % 8 === 0) makeNoise(2.1, b.x, b.y, 20); if (b.t % 42 === 2) sfx.alarm(); if (b.t % 21 === 0) ring({ x: b.x + 2, y: b.y + 2, r: 70, t: 0, c: '#e3c486' }); if (b.ground && b.t % 6 === 0) b.vy = -.6; for (const o of [...slimes, ...bats]) if (!has('bell') && Math.hypot(o.x - b.x, o.y - b.y) < 150) { o.awake = true; o.hang = false; } }
    if (b.t > 35 && !P.dead && Math.hypot(b.x - P.x - 1, b.y - P.y - 5) < 11) { bombs.splice(k, 1); kit.out = false; sfx.grab(); }
  }
}

// ---------- 도둑질의 뒷일 ----------
function crime(n = 1) { if (!robbed.has(stage)) { wanted += n; robbed.add(stage); } }
function plow(o) {
  for (let y = -2; y < 17; y++) for (let x = -1; x < 19; x++) {
    const X = (o.x + x) | 0, Y = (o.y + y) | 0; if ((x - 9) ** 2 + (y - 7) ** 2 > 95 || X < 5 || Y < 5 || X > W - 6 || Y > H - 6) continue;
    const i = Y * W + X, c = m[i]; if (SOLID[c] && c !== BEDROCK) { if (R() < .1) toss(X, Y, (R() - .5) * 3, -R() * 2, c, true); put(i, EMPTY); }
  }
}
// 주인은 가게 가까이에서 울리는 자명종을 끄러 나갔다가 돌아온다
function errand(o) {
  const c = o.state !== 'angry' && ringing(o.x + 9, o.y + 8, 210); if (c && o.state !== 'lured') { o.home = { x: o.x, y: o.y }; o.state = 'lured'; o.eye = null; sfx.roar(); }
  if (o.state !== 'lured') return false; o.eye = null; o.alert = 0; const inside = Math.abs(o.x + 9 - shop.x) < shop.half - 4 && Math.abs(o.y - shop.y + 15) < 40, dest = c ? { x: c.x - 7, y: c.y - 8 } : o.home, out = c && !inShop(c.x, c.y), gate = { x: shop.x + shop.s * (shop.half + 14) - 9, y: shop.y - 16 }, to = out && inside || !out && !inside && Math.abs(o.y - shop.y) > 20 ? gate : dest;
  const dx = to.x - o.x, dy = to.y - o.y, d = Math.hypot(dx, dy) || 1; o.vx += (dx / d * 1.05 - o.vx) * .1; o.vy += (dy / d * 1.05 - o.vy) * .1; o.x += o.vx; o.y += o.vy; if (!inside) plow(o);
  if (c && Math.hypot(c.x - o.x - 7, c.y - o.y - 8) < 12) { c.t = RING1; c.vx = -shop.s * 1.5; c.vy = -2.5; sfx.block(); }
  if (!c && Math.hypot(o.home.x - o.x, o.home.y - o.y) < 4) { Object.assign(o, o.home, { state: 'sleep', t: 140, vx: 0, vy: 0, see: 0 }); } return true;
}

// ---------- 신전 ----------
function offer(t, cx, cy) {
  altar.glow = 90; P.shake = 9; sfx.toll(); makeNoise(18, cx, cy, 120); ring({ x: altar.x, y: altar.y - 10, r: 80, t: 0, c: '#c4554a' });
  for (let k = 0; k < 50; k++) toss(cx, cy, (R() - .5) * 4, -1 - R() * 4, FIRE, true);
  addGood(OFFER[t.name], altar.x, altar.y - 14, 0);
}
const onAltar = (x, y) => altar.on && depth > 0 && Math.abs(x - altar.x) < 19 && y > altar.y - 44 && y < altar.y + 3;

// ---------- 장비 없이 갈 수 있는 길 ----------
// 점프와 턱 잡기로 오를 수 있는 높이만큼만 올라가며 문, 상점, 신전까지 길을 찾는다. 위로 한 칸에 3, 옆으로 한 칸에 2를 쓴다
const RISE = 102, budget = new Int16Array(N), bodyAt = new Uint8Array(N), queued = new Uint8Array(N), seenAt = new Int32Array(N); let seenN = N;
function fitBody() {
  bodyAt.fill(0);
  // 가로 6, 세로 11 의 몸이 들어가는 자리를 아래에서 위로 한 번에 표시한다
  const tall = new Uint8Array(W); for (let Y = H - 5; Y > 3; Y--) for (let X = W - 5, row = Y * W, run = 0; X > 3; X--) { const i = row + X; if (SOLID[m[i]]) { tall[X] = 0; run = 0; } else { if (tall[X] < 11) tall[X]++; run = tall[X] === 11 ? run + 1 : 0; if (run > 5 && Y < H - 14 && X < W - 10 && m[i + 5 * W + 3] !== LAVA) bodyAt[i] = 1; } }
}
// s 에서 갈 수 있는 자리를 from 에 남긴다. 딛고 선 자리마다 stand 를 부르고, 참을 돌려주면 거기서 멈춘다
function flood(s, stand1) {
  if (seenN > N / 8) { from.fill(-1); budget.fill(-1); queued.fill(0); } else for (let k = 0; k < seenN; k++) { const j = seenAt[k]; from[j] = budget[j] = -1; queued[j] = 0; }
  let head = 0, size = 1; queue[0] = seenAt[0] = s; seenN = 1; from[s] = s; budget[s] = RISE; queued[s] = 1;
  let i = s; const go = (j, v) => { if (v <= budget[j] || v < 0 || !bodyAt[j]) return; budget[j] = v; if (from[j] < 0) { from[j] = i; seenAt[seenN++] = j; } if (!queued[j]) { queued[j] = 1; let q = head + size++; if (q >= N) q -= N; queue[q] = j; } };
  while (size) {
    i = queue[head]; if (++head === N) head = 0; size--; queued[i] = 0; const wet = isLiquid(m[i + 5 * W + 3]), stand = !bodyAt[i + W]; let b = budget[i]; if (stand || wet) b = budget[i] = RISE;
    if (stand && stand1(i)) return i;
    go(i + W, Math.min(b, 2)); go(i - W, b - 3); const side = stand || wet ? b : b - 2; go(i - 1, side); go(i + 1, side);
  }
  return -1;
}
function reachable() {
  const goal = new Set(exits), s = (start.y - 12) * W + start.x - 3; fitBody();
  flood(s, i => {
    if (goal.size) { const x = i % W, y = i / W | 0; for (const e of goal) if (Math.abs(x + 3 - e.x) < 16 && Math.abs(y + 11 - e.y) < 8) {
      goal.delete(e); const path = [], way = e.way = []; for (let j = i; j !== s; j = from[j]) path.push([j % W + 3, (j / W | 0) + 5]); path.reverse();
      for (let k = 0; k < path.length; k += 4) { let X = 0, Y = 0, n = 0; for (let u = Math.max(0, k - 14); u <= Math.min(path.length - 1, k + 14); u += 2) { X += path[u][0]; Y += path[u][1]; n++; } X = Math.round(X / n); Y = Math.round(Y / n); if (hits(X - 3, Y - 5, 6, 11)) [X, Y] = path[k]; way.push({ x: X, y: Y }); }
    } }
  });
  const been = (x, y) => { for (let Y = y - 34; Y < y; Y++) for (let X = x - 8; X < x + 8; X++) if (from[Y * W + X] >= 0) return true; return false; };
  return !goal.size && been(shop.x + shop.s * 30, shop.y) && (!altar.on || been(altar.x, altar.y));
}
// 떨어진 뒤 장비 없이 문까지 못 가는 바닥을 찾아, 떨어진 길을 따라 디딤턱을 놓는다
function climbs(rock) {
  let was = m.slice(); const out = new Uint8Array(N), stands = i => bodyAt[i] && !bodyAt[i + W], ends = i => out[i] || exits.some(e => Math.abs(i % W + 3 - e.x) < 16 && Math.abs((i / W | 0) + 11 - e.y) < 8);
  for (let round = 0; round < 12; round++) {
    // 턱이 가게나 문 앞을 막았으면 그 회차만 물리고 다시 놓는다
    if (reachable()) was = m.slice(); else { back(was); reachable(); } out.fill(0); const trail = from.slice(), floors = seenAt.slice(0, seenN).filter(stands); let pits = 0;
    // 위쪽 바닥부터 본다. 구덩이는 턱을 놓은 뒤 나갈 수 있는 곳으로 쳐서, 그 안의 더 깊은 구덩이도 이어서 고친다
    for (const s of floors) {
      if (out[s]) continue;
      const hit = flood(s, ends);
      if (hit < 0) { pits++; if (round < 2) ladder(s, trail, out, rock); else foothold(s, trail, rock); } else for (let j = hit; j !== s; j = from[j]) if (stands(j)) out[j] = 1;
      // 이어서 걸어 다닐 수 있는 바닥은 한 번에 표시한다
      out[s] = 1; for (const d of [-1, 1]) for (let j = s, k; (k = [0, W, -W, 2 * W, -2 * W, 3 * W, -3 * W].map(v => j + d + v).find(stands)) !== undefined; j = k) out[k] = 1;
    }
    if (!pits) break;
  }
  if (!reachable()) { back(was); reachable(); }
}
function back(was) { for (let i = 0; i < N; i++) if (m[i] !== was[i]) put(i, was[i]); }
// (x, y) 에서 q 쪽으로 n 칸 떨어진 벽에 몸이 들어가 설 홈을 낸다. 가게와 보물방, 신전, 문의 받침, 흐르거나 쏟아지는 것 옆은 파지 않는다
function nook(x, y, q, n, rock) {
  const a = x + q * n, b = a + q * 12, l = Math.min(a, b), r = Math.max(a, b); if (n > 18 || l < 10 || r > W - 10 || y < 30 || y > H - 12) return false;
  if (shop.on && r > shop.x - shop.half - 10 && l < shop.x + shop.half + 10 && y > shop.y - 56 && y < shop.y + 26 || altar.on && Math.abs(x - altar.x) < 60 && Math.abs(y - altar.y + 30) < 60 || rooms.some(o => { const w = o.kind === 'vault' ? 38 : 14; return r > o.x - w && l < o.x + w && y > o.y - 36 && y < o.y + 28; })) return false;
  for (let v = -20; v < 7; v++) for (let u = l - 3; u <= r + 3; u++) { const c = m[(y + v) * W + u]; if (c === BEDROCK || c === SAND || c === POWDER || c === LAVA || isLiquid(c)) return false; }
  let dug = false; for (let v = -15; v < 4; v++) for (let u = l; u <= r; u++) { const i = (y + v) * W + u; if (v < 0 ? m[i] !== EMPTY : !SOLID[m[i]]) { put(i, v < 0 ? EMPTY : rock); dug = true; } }
  return dug;
}
// 간격대로 놓은 턱으로 안 되는 구덩이는, 지금 뛰어 닿는 가장 높은 자리부터 내려오며 턱이나 홈을 하나 놓는다. 방금 구덩이에서 flood 를 돌린 상태여야 한다
function foothold(s, trail, rock) {
  const path = []; for (let j = s; ; j = trail[j]) { path.push(j); if (trail[j] === j) break; }
  let k = path.length - 1; while (k > 0 && from[path[k]] < 0) k--;
  for (const low = Math.max(0, k - 60); k > low; k--) {
    const j = path[k], x = j % W + 3, y = (j / W | 0) + 11; if (from[j] < 0 || budget[j] < 4 || budget[j] > RISE - 24) continue;
    for (const q of [1, -1]) {
      let n = 0, o = 0; while (n < 19 && !SOLID[m[y * W + x + q * n]]) n++; while (o < 9 && !SOLID[m[y * W + x - q * o]]) o++;
      const a = Math.max(5, 9 - o); let head = n - a > 2; for (let v = 1; v < 13 && head; v++) for (let u = 0; u < a + 3; u++) if (SOLID[m[(y - v) * W + x + q * u]]) { head = false; break; }
      if (head) { for (let v = 0; v < 4; v++) for (let u = a; u < n; u++) { const i = (y + v) * W + x + q * u; if (m[i] === EMPTY) put(i, rock); } return; }
      if (nook(x, y, q, Math.min(n, a), rock)) return;
    }
  }
}
function ladder(s, trail, out, rock) {
  let last = s, side = R() < .5 ? 1 : -1;
  for (let j = s; !out[j] && trail[j] !== j; j = trail[j]) {
    const up = (last / W | 0) - (j / W | 0), over = Math.abs(j % W - last % W); if (up < 8 || up * 3 + over * 2 < 54) continue;
    const x = j % W + 3, y = (j / W | 0) + 11, free = q => { let n = 0; while (n < 19 && !SOLID[m[y * W + x + q * n]]) n++; return n; }, edge = q => Math.max(5, 9 - free(-q)), room = q => free(q) - edge(q) > 2;
    // 몸이 지나갈 틈은 남긴다. 한쪽이 벽이면 반대쪽에 놓고, 둘 다 좁으면 조금 더 올라가서 다시 본다
    if (!room(side)) side = -side; if (!room(side)) continue;
    for (let v = 0, a = edge(side), b = free(side); v < 4; v++) for (let u = a; u < b; u++) { const i = (y + v) * W + x + side * u; if (m[i] === EMPTY) put(i, rock); } last = j; side = -side;
  }
}
// 위아래로 난 굴에는 번갈아 턱을 두어 짐을 들고도 오르내릴 수 있게 한다
function rungs(links, rock, boxy) {
  for (const [p, q] of links) {
    if (p.r === q.r) continue; const [a, b] = p.y < q.y ? [p, q] : [q, p], mid = (a.y + b.y) / 2; let s = R() < .5 ? 1 : -1;
    for (let y = a.y + 30 | 0; y < b.y + 6; y += 29) {
      const cx = (boxy ? y < mid ? a.x : b.x : a.x + (b.x - a.x) * (y - a.y) / (b.y - a.y)) | 0; if (SOLID[m[y * W + cx]]) continue; let l = cx, r = cx; while (l > cx - 40 && !SOLID[m[y * W + l]]) l--; while (r < cx + 40 && !SOLID[m[y * W + r]]) r++; if (r - l > 56 || r - l < 20) continue;
      const w = Math.floor((r - l) * .42); if (s > 0) slab(l, l + w, y, y + 4, rock); else slab(r - w, r + 1, y, y + 4, rock); s = -s;
    }
  }
}

// ---------- 그림 ----------
bake('leap', 9, 9, 1, p => { for (const x of [.4, 5.2]) p.sh(p.lg(x, 0, x + 3.4, 0, ...DARK), `M${x + .5} .4H${x + 2.9}L${x + 3.4} 1.8V5.2H${x}V1.8Z`).ln(RIM, .3, `M${x + .4} 1.6L${x + .8} .7H${x + 2.6}`).bx(COPPER, x + .4, 2.4, 2.6, .7, .2).bx(COPPER, x + .4, 3.7, 2.6, .7, .2).bx('#06070b', x + .5, 5.2, 2.4, 1, .2).sh('#d8ecff', `M${x + .9} 6.4H${x + 2.5}L${x + 1.7} 8.8Z`); p.bx('#2a303e', 3.6, 1.8, 1.8, 2, .3).el('#ffb48a', 4.5, 2.8, .45); });
bake('jet', 9, 9, 1, p => { p.sh(p.lg(0, 0, 9, 0, ...DARK), 'M2 .3H7L8.2 2V6.4H.8V2Z').ln(RIM, .3, 'M1.1 2L2.2 .6H6.8').bx('#06070b', 3.4, 1.4, 2.2, 3.8, .5); for (let k = 0; k < 4; k++) p.bx(COPPER, 3.7, 1.8 + k * .85, 1.6, .45, .1); for (const x of [1.2, 5.4]) p.sh('#1a1e29', `M${x} 6H${x + 2.4}L${x + 2} 7.6H${x + .4}Z`).sh('#ff8a4c', `M${x + .6} 7.6H${x + 1.8}L${x + 1.2} 9Z`); p.el('#ffb48a', 2.2, 3, .4).el('#ffb48a', 6.8, 3, .4); });
bake('hook', 9, 9, 1, p => { p.sh(p.lg(0, 0, 0, 9, ...DARK), 'M3 3.4H6L6.8 5V8.4H2.2V5Z').ln(RIM, .3, 'M2.5 5L3.2 3.7H5.8').bx(COPPER, 2.6, 5.6, 3.8, .6).bx(COPPER, 2.6, 7, 3.8, .6).ln('#06070b', 1.5, 'M4.5 3.6V2.2M4.5 2.2L1.6 .9M4.5 2.2L7.4 .9').ln('#a4aec2', .8, 'M4.5 3.4V2.2M4.5 2.2L1.7 1M4.5 2.2L7.3 1').el('#ffb48a', 4.5, 2.3, .5); });
bake('clock', 9, 9, 1, p => p.bx(p.lg(0, 0, 9, 0, '#8a93aa', '#4c5368', '#1e2230'), .8, 6.2, 7.4, 2.4, .5).bx('#c8954a', 1.6, 5.4, 5.8, 1, .3).sh(p.rg(4, 3, 4, '#ffffff', '#ffb43c', '#a83a14'), 'M2.2 5.4V3Q2.4 .8 4.5 .8Q6.6 .8 6.8 3V5.4Z').ln('#5c1c0a', .4, 'M4.5 1.4V5.2').ln('#ffb43c', .5, 'M1.2 2.4L.3 1.8M7.8 2.4L8.7 1.8M1 4.2H.2M8 4.2H8.8').el('#8ff5c0', 2.2, 7.4, .4));
bake('steel', 9, 9, 1, p => { p.sh(p.lg(0, 0, 0, 9, '#f2f6ff', '#8a94aa', '#2a303e'), 'M2.6 3.6L3.4 1.2Q6.6 1.6 8.9 3.9L3.4 3.9ZM2.6 5.4L3.4 7.8Q6.6 7.4 8.9 5.1L3.4 5.1Z').ln('#ffffff', .3, 'M3.6 1.5Q6.4 1.9 8.4 3.6').bx(p.lg(0, 2, 0, 7, ...DARK), .2, 2.6, 2.8, 3.8, .5).bx(COPPER, .8, 2.8, .6, 3.4).bx(COPPER, 2, 2.8, .6, 3.4).sh('#eef3ff', 'M3 4.1H8.4L9 4.5L8.4 4.9H3Z'); });
bake('hunger', 9, 9, 1, p => { p.sh(p.lg(0, 0, 0, 9, '#c8443c', '#5a1420', '#1a0508'), 'M2.6 3.6L3.4 1.2Q6.6 1.6 8.9 3.9L3.4 3.9ZM2.6 5.4L3.4 7.8Q6.6 7.4 8.9 5.1L3.4 5.1Z').ln('#ff9a80', .3, 'M3.6 1.5Q6.4 1.9 8.4 3.6').bx('#1a0a10', .2, 2.6, 2.8, 3.8, .5).el('#07080c', 1.6, 4.5, 1.1).el('#ff5a3c', 1.6, 4.5, .7).ln('#8e2430', .4, 'M4.4 7.6V8.8M6 7.2V8'); });
bake('gaze', 9, 9, 1, p => p.sh(p.lg(0, 1, 0, 8, '#8791a6', '#3a4152', '#10131b'), 'M0 4.5Q4.5 -.4 9 4.5Q4.5 9.4 0 4.5Z').el('#07080c', 4.5, 4.5, 2.7).el(p.rg(4.2, 4.2, 2.2, '#ff8a5c', '#b01c24', '#26040a'), 4.5, 4.5, 2.15).el('#080206', 4.5, 4.5, .6, 1.6).el('rgba(255,226,206,.9)', 3.7, 3.6, .4));
const HEART1 = p => p.ln('#141821', 1.7, 'M3.2 2.6V.5M6 2.4V.7').ln('#8e2430', .8, 'M3.2 2.6V.5').ln('#6a748a', .8, 'M6 2.4V.7').bx(p.lg(0, 0, 9, 0, '#8791a6', '#3a4152', '#10131b'), .7, 1.9, 7.6, 6.7, 2.2).el('#07080c', 4.5, 5.3, 2.85).el(p.rg(4.2, 5, 2.8, '#ffd0b0', '#d0242c', '#2a040a'), 4.5, 5.3, 2.4).ln('rgba(240,248,255,.95)', .35, 'M3 3.4L4.4 4.9L3.9 5.9L5.4 7.4M4.4 4.9L6.4 4.5').el('#c08c42', 1.5, 2.8, .35).el('#c08c42', 7.5, 2.8, .35).el('#c08c42', 1.5, 7.7, .35).el('#c08c42', 7.5, 7.7, .35);
bake('glass', 9, 9, 1, p => HEART1(p));
bake('spare', 9, 9, 1, p => p.bx(p.lg(0, 0, 9, 0, '#8791a6', '#3a4152', '#10131b'), 1.4, .4, 6.2, 8.2, 1).bx('#a8703c', 1, 1.4, 7, .9, .3).bx('#a8703c', 1, 6.8, 7, .9, .3).bx('#07080c', 2.6, 2.7, 3.8, 3.7, .6).bx(p.lg(0, 3, 0, 6, '#ffffff', '#8fe4f0', '#1c5a6a'), 3.1, 3.1, 2.8, 2.9, .5).ln('#07080c', .4, 'M4.5 3.1V6M3.1 4.5H5.9'));
// 유물: 소리를 다스리던 도시의 장비. 황동 틀과 강철에 세트의 빛이 켜진다
const BRASS = ['#f6d48a', '#b8782c', '#5c3414'], STEEL = ['#d8deec', '#7c859c', '#353a4c'], LIT = { cat: '#8ff5c0', mole: '#ffb13d', bat: '#c77dff', boom: '#ff6b5d' };
const device = (id, f) => bake(id, 9, 9, 1, p => f(p, p.lg(0, 0, 9, 9, ...BRASS), p.lg(0, 0, 9, 9, ...STEEL), LIT[setOf[id]]));
device('socks', (p, b, s, c) => p.sh(s, 'M2 .6H5.2V4.6Q8.6 5 8.6 7H1.6Z').bx(b, 1.8, 1.4, 3.6, .9, .2).bx('#1c2030', 1.4, 6.8, 7.3, 1.8, .7).ln(c, .7, 'M2.2 7.7H3.4M4.4 7.7H5.6M6.6 7.7H7.8'));
device('mitts', (p, b, s, c) => p.sh(s, 'M1.6 4.6Q.2 3.6 1 2.8Q2 2.4 2.6 3.6V1Q3.2 .2 3.9 1V.7Q4.6 0 5.2 .8V1.2Q6 .6 6.5 1.5V2.2Q7.4 1.8 7.6 2.9V6H2.4Z').bx(b, 2, 6, 6, 2.5, .5).el(c, 5, 7.2, .8).ln('#353a4c', .4, 'M3.9 1.4V3.4M5.2 1.4V3.4M6.5 2V3.6'));
device('bell', (p, b, s, c) => p.ln('#353a4c', 1.2, 'M1.6 5V3.8Q1.8 .9 4.5 .9Q7.2 .9 7.4 3.8V5').bx(b, .4, 4, 2.4, 4, .8).bx(b, 6.2, 4, 2.4, 4, .8).ln(c, .7, 'M3.4 6Q4 4.8 4.5 6T5.6 6'));
device('claw', (p, b, s, c) => p.bx(b, .3, 1.4, 2.4, 6.2, .5).sh(s, 'M2.7 1.2L8.8 2.8L2.7 4.3Z').sh(s, 'M2.7 4.7L8.8 6.2L2.7 7.8Z').ln('#353a4c', .4, 'M4 1.6L4.8 3.6M5.8 2.1L6.4 3.3M4 5L4.8 7M5.8 5.5L6.4 6.7').el(c, 1.5, 4.5, .7));
device('lamp', (p, b, s, c) => p.ln('#353a4c', 1.1, 'M.6 3Q4.5 .2 8.4 3').el(b, 4.5, 5, 3.4).el('#1c2030', 4.5, 5, 2.7).el(p.rg(4, 4.4, 2.6, '#ffffff', '#ffe9a0', c), 4.5, 5, 2.2).ln('#ffffff', .4, 'M3.2 4.2L4 3.6'));
device('nose', (p, b, s, c) => p.bx(b, .8, .6, 7.4, 7.8, 1).el('#0c1a18', 4.5, 4, 2.9).ln(c, .5, 'M4.5 4L6.4 2.2M4.5 2.6A1.4 1.4 0 1 0 5.9 4').el('#ffffff', 3.4, 4.8, .5).bx('#353a4c', 2, 7.3, 5, .6, .2));
device('wings', (p, b, s, c) => p.sh(s, 'M4 3.4L.2 1.2L.8 3.8L.2 6L2 6L4 7.2Z').sh(s, 'M5 3.4L8.8 1.2L8.2 3.8L8.8 6L7 6L5 7.2Z').ln(c, .45, 'M3.8 4L.9 2.4M3.8 5.2L1.2 5.2M5.2 4L8.1 2.4M5.2 5.2L7.8 5.2').bx(b, 3.6, 2.4, 1.8, 5.4, .6));
device('fangs', (p, b, s, c) => p.bx(b, 1.2, .8, 6.6, 1.4, .3).bx('rgba(220,235,250,.9)', 2, 2.2, 5, 4.4, .6).bx('#c43a4c', 2.4, 3.8, 4.2, 2.5, .4).bx(s, 3.6, 6.6, 1.8, .9, .2).ln('#d8deec', .6, 'M4.5 7.4V8.9').ln(c, .5, 'M6.8 3Q8.6 4.4 7.2 6'));
device('cape', (p, b, s, c) => { p.bx(b, 1, .5, 7, 1.7, .4).bx(b, 1, 6.9, 7, 1.7, .4); for (const x of [2.7, 6.3]) p.ln('#353a4c', 1.3, `M${x} 2.2V6.8`).ln('#d8deec', .6, `M${x - .9} 2.8L${x + .9} 3.7L${x - .9} 4.6L${x + .9} 5.5L${x - .9} 6.4`); p.el(c, 4.5, 4.5, .9); });
device('drum', (p, b, s, c) => p.sh('#4a3428', 'M2.4 .4H5.6V4Q8.6 4.6 8.6 6.4H2Z').bx(b, 2.2, 1.6, 3.6, 1, .2).bx(s, 1.6, 6.2, 7.2, 1.4, .3).ln(c, .6, 'M.4 8.8Q1.4 8 2.4 8.8T4.4 8.8T6.4 8.8T8.4 8.8'));
device('horn', (p, b, s, c) => { p.bx(s, .6, 1.6, 7.8, 6.6, .8).el('#1c2030', 3.4, 4.9, 2.3).el(p.rg(3, 4.5, 2, '#ffd8c8', c, '#7a1c18'), 3.4, 4.9, 1.7); for (let k = 0; k < 3; k++) p.bx(k < 2 ? c : '#ffd8c8', 6.5, 6.4 - k * 1.7, 1.2, 1.1, .2); p.ln('#353a4c', .6, 'M7 1.6V.2'); });
device('cracker', (p, b, s, c) => p.sh(b, 'M4.5 .2L8.4 2.4V6.6L4.5 8.8L.6 6.6V2.4Z').el('#1c2030', 4.5, 4.5, 2.9).el(p.rg(4.5, 4.5, 2.4, '#ffffff', c, '#5a1410'), 4.5, 4.5, 2).ln('#ffd8c8', .4, 'M2.2 4.5A2.3 2.3 0 0 1 4.5 2.2M6.8 4.5A2.3 2.3 0 0 1 4.5 6.8'));
function drawBombs(ox, oy) { for (const b of bombs) { const on = b.t >= RING0 && b.t < RING1, x = b.x - ox + 2.5 + (on ? (R() - .5) * 1.4 : 0), y = b.y - oy + 2.5; vg.save(); vg.translate(x, y); vg.scale(.85, .85); if (on) vg.rotate(Math.sin(tick * 1.6) * .3); lay(SPR.clock, -4.5, -5); vg.restore(); } }
function drawRope(ox, oy) { const k = P.hook; if (!k) return; brush.seg(INK, 1.4, P.x + 3 - ox, P.y + 3 - oy, k.x - ox, k.y - oy).seg('#c9a878', .7, P.x + 3 - ox, P.y + 3 - oy, k.x - ox, k.y - oy).el('#d8dce6', k.x - ox, k.y - oy, 1.5); }
function drawAltar(ox, oy) {
  if (!altar.on || !depth) return; const x = altar.x - ox, y = altar.y - oy, p = brush, g1 = altar.glow > 0 ? altar.glow / 90 : .25 + Math.sin(tick * .04) * .08; if (x < -60 || y < -60 || x > VW + 60 || y > VH + 60) return;
  for (const s of [-1, 1]) { p.bx(p.lg(x + s * 26 - 4, 0, x + s * 26 + 4, 0, '#7e7a88', '#4a4654', '#24212c'), x + s * 26 - 4, y - 46, 8, 46, .8).bx('#8a8694', x + s * 26 - 5.4, y - 48, 10.8, 3, .6).bx('#5a5664', x + s * 26 - 5.4, y - 3, 10.8, 3, .6); }
  p.sh(p.lg(0, y - 62, 0, y - 44, '#6a6674', '#35323e'), new Path2D(`M${x - 34} ${y - 48}L${x} ${y - 62}L${x + 34} ${y - 48}Z`)).sh('#f4ead2', new Path2D(`M${x - 7} ${y - 52}Q${x} ${y - 57} ${x + 7} ${y - 52}Q${x} ${y - 48.6} ${x - 7} ${y - 52}Z`)).el('#a83440', x, y - 52.2, 2.1);
  p.el(`rgba(210,70,60,${g1 * .5})`, x, y - 16, 16, 13).bx(p.lg(0, y - 9, 0, y, '#8a8694', '#4a4654', '#2a2733'), x - 14, y - 7, 28, 7, .8).bx('#9a96a4', x - 17, y - 9, 34, 2.6, .6).el('#5c1a22', x, y - 8.2, 9, .9).el(`rgba(240,120,90,${g1})`, x, y - 8.2, 7, .7); if (altar.glow > 0) altar.glow--;
}
function drawKit(X, Y, u) {
  const list = [kit.drill ? 'steel' : '', kit.move, kit.tool, ...kit.spare ? ['spare'] : [], ...curses]; list.forEach((id, k) => { const x = X + k * 32 * u, bad = SLOT[id] === 'curse'; box(x, Y, 28 * u, 28 * u, 4 * u, 'rgba(12,14,20,.7)', bad ? UI.red : id ? UI.brass : UI.line, 1.4 * u); if (!id) return; g.globalAlpha = id === 'clock' && kit.out ? .3 : 1; sprite(SPR[id], x + 14 * u, Y + 14 * u, 21 * u); g.globalAlpha = 1; if (id === kit.tool) { drawLoad(x, Y, u); if (!touch.on) keycap('Q', x + 14 * u, Y + 47 * u, u * .62); } });
}
function drawWanted(R0, y, u) { for (let k = 0; k < Math.min(3, wanted); k++) { const x = R0 - (k * 21 + 16) * u; box(x, y, 16 * u, 20 * u, u, '#d9c8a0', '#6a4a28', u); g.fillStyle = '#2a2030'; g.beginPath(); g.arc(x + 8 * u, y + 9 * u, 4.6 * u, 0, 7); g.fill(); g.fillStyle = '#fbf4e0'; g.fillRect(x + 5.4 * u, y + 8 * u, 1.8 * u, 1.8 * u); g.fillRect(x + 8.8 * u, y + 8 * u, 1.8 * u, 1.8 * u); g.fillStyle = UI.red; g.fillRect(x + 3 * u, y + 16 * u, 10 * u, 1.6 * u); } }

// ---------- 위상 이동: 짧은 동안 무엇에도 맞지 않는다. 공중에서는 땅을 밟기 전까지 한 번 ----------
const ROLL = 17, SAFE = 14, REST = 15;
function tumble(swim, wish, load) {
  if (P.tap.roll > 0) P.tap.roll--; if (P.edge > 0) P.edge--; if (P.ground) P.spun = false;
  if (!P.roll) {
    if (P.rest > 0) P.rest--; if (!P.tap.roll || P.rest > 0 || P.spun || P.rip || swim) return false;
    const back = !wish; P.tap.roll = 0; P.roll = ROLL; P.tuck = back ? -(aim().ax < 0 ? -1 : 1) : wish; P.spun = !P.ground; P.inv = Math.max(P.inv, SAFE); P.drop = 0; P.grind = 0; sfx.phase(); makeNoise(1.2, P.x + 3, P.y + 9); if (P.ground) for (let k = 0; k < 5; k++) toss(P.x + 3, P.y + 10, -P.tuck * R() * 2.2, -R() * .8, SAND, true);
  }
  const u = 1 - P.roll / ROLL, sp = (4.1 - 2.1 * u * u) / (1 + load * .12); P.vx = P.tuck * sp; P.vy = P.ground ? P.vy + .17 : Math.min(P.vy * .8, .5); P.drop = 0; P.air = P.ground ? 0 : 99;
  // 미끄러지다가 뛰면 그 속도로 뛴다
  if (P.tap.u > 0) P.tap.u--; if (P.ground && P.tap.u > 0 && P.roll < ROLL - 6) { P.tap.u = 0; P.roll = 0; P.rest = REST; P.vy = -2.9; P.air = 9; sfx.jump(); return true; }
  if (--P.roll <= 0) { P.rest = REST; P.vx *= .5; } return true;
}
// 위상 이동하는 몸을 공격이 스쳐 지나가면 잠깐 느려지고, 다음 일격이 깊이 박힌다
function evade() {
  if (P.roll < ROLL - SAFE) return false; if (!P.edge) { P.heat = Math.max(0, P.heat - 40); sfx.bell(2.2); sfx.shatter(); if (P === me) cue({ t: 15, x: P.x + 3, y: P.y + 5, zoom: 1.08, slow: 3, dark: .25 }); } P.edge = 80; return true;
}
function riposte(x, y) {
  if (!P.edge) return false; P.edge = 0; stop = 7; P.shake = Math.max(P.shake, 7); P.vx *= -.4; sfx.slam(1); sfx.block(); sfx.crack(2); for (let k = 0; k < 2; k++) ring({ x, y, r: 26 + k * 26, t: -k * 2, c: k ? '#ffffff' : '#8ff5ff' }); for (let k = 0; k < 34; k++) { const a = R() * 6.283, v = 1.5 + R() * 4; toss(x, y, Math.cos(a) * v, Math.sin(a) * v - 1, k & 1 ? FIRE : GEM, true); } return true;
}
