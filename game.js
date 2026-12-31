'use strict';
// 규칙: 맵 다섯 개를 내려간다. 보물은 출구까지 끌고 가야 돈이 된다. 죽으면 처음부터.
let mode = 'title', stage = 1, depth = 1, bounty = 1, runT = 0, money = 0, total = 0, shownMoney = 0, modeT = 0, stageT = 0, killer = '';
let record = 0; const bestKey = () => team.length > 1 ? 'hush-cargo-best-duo' : 'hush-cargo-best'; // 혼자와 둘이의 기록은 따로 남긴다
function loadBest() { try { record = +localStorage.getItem(bestKey()) || 0; } catch { /* 저장소를 못 쓰는 환경 */ } }
// 사람마다 따로 가지는 상태. P 는 지금 계산하는 사람, me 는 이 화면의 주인. 혼자 하면 둘은 늘 같다
const newHand = () => ({ l: 0, r: 0, u: 0, dig: 0, grab: 0, use: 0, mx: .65, my: .4 });
const person = (n, hand) => ({ n, look: n, x: 0, y: 0, vx: 0, vy: 0, hp: 4, ground: false, dead: 0, face: 1, step: 0, inv: 0, fuel: 100, jet: false, air: 0, burn: 0, drop: 0, fell: 0, grind: 0, heat: 0, jam: 0, shake: 0, flash: 0, bombCd: 0, seen: false, held: null, carry: null, beam: null, body: null, in: hand, tap: { u: 0, use: 0, roll: 0 }, roll: 0, rest: 0, tuck: 1, edge: 0, scarf: Array.from({ length: 12 }, () => ({ x: 0, y: 0 })) });
const maxFuel = () => 60 + lv.fuel * 25;
const cam = { x: 0, y: 0 };
const input = newHand(), team = [person(0, input)]; loadBest(); // tap: 프레임보다 짧게 누른 키도 잠시 기억한다
let P = team[0], me = P, bombCount = 4, stop = 0, lost = 0;
// role: 'solo', 방을 연 'host'(모든 계산을 맡는다), 들어온 'guest'(받은 대로 그리고 제 몸만 미리 움직인다)
let role = 'solo'; const news = [];
const tell = (...e) => { if (role === 'host') news.push(e); };
// 그 자리에서 가까운, 서 있는 사람을 P 로 삼는다
function whom(x, y) {
  if (team.length < 2) return P; let best = 1e9; for (const p of team) { const d = Math.hypot(p.x + 3 - x, p.y + 5 - y) + (p.dead ? 1e6 : 0); if (d < best) { best = d; P = p; } } return P;
}
function everyone(fn) { for (const p of [...team]) { P = p; fn(p); } P = me; }
const holders = t => team.filter(p => p.held === t);
const thumb = () => P === me ? touch.on : P.in.t, aimed = () => P === me ? touch.aim.on : P.in.on;
const bombs = [], pops = [];
const pop = (x, y, text, color, big) => { pops.push({ x, y, text, color, big: !!big, t: 0 }); tell('pop', x | 0, y | 0, text, color, big ? 1 : 0); };
const ring = o => { rings.push(o); tell('ring', o.x | 0, o.y | 0, o.r, o.c || 0); };
const won = v => '$' + Math.round(v).toLocaleString('en-US');

// ---------- 소음 ----------
let noise = 0;
const ear = { x: 0, y: H, lock: 0, age: 0 }; // age: 마지막 소리가 난 뒤 지난 틱
function makeNoise(v, x, y, lock) {
  if (!depth) return;
  v *= muffle(x, y); if (!v) return; if (full('cat')) v *= .35; v = bottle(v, x, y, lock); hearNoise(v, x, y);
  noise = Math.min(100, noise + v * (.75 + depth * .11));
  if (lock) { ear.x = x; ear.y = y; ear.lock = lock; ear.age = 0; } else if (!ear.lock) { ear.x = x; ear.y = y; ear.age = 0; }
}

// ---------- 튀는 알갱이 ----------
const parts = [];
function toss(x, y, vx, vy, c, dust) { if (role === 'host') tellToss(x, y, vx, vy, c, dust); if (parts.length < 2500) parts.push({ x, y, vx, vy, c, s: rnd(16), dust: !!dust, t: 0 }); }
function stepParts() {
  for (let k = parts.length - 1; k >= 0; k--) {
    const p = parts[k]; let dead = ++p.t > 700; if (!p.dust && (p.c === GEM || p.c === GOLD)) whom(p.x, p.y); const gx = P.x + 3, gy = P.y + 5;
    const dx = gx - p.x, dy = gy - p.y, d = Math.hypot(dx, dy) || 1;
    if ((p.c === GEM || p.c === GOLD) && !p.dust && d < 70 && p.t > 8 && !P.dead) {
      const sp = Math.min(5.5, 1 + p.t * .15); p.x += dx / d * sp; p.y += dy / d * sp;
      if (d < 7) { if (role !== 'guest') { const v = (p.c === GEM ? 3 : 1) * (P.held && P.held.name === 'crown' ? 2 : 1); money += v; total += v; sfx.gem(); } dead = true; }
    } else {
      p.vy += .13; const n = Math.ceil(Math.max(Math.abs(p.vx), Math.abs(p.vy), 1));
      for (let q = 0; q < n && !dead; q++) {
        const nx = p.x + p.vx / n, ny = p.y + p.vy / n;
        if (nx < 3 || nx >= W - 3 || ny >= H - 3) { dead = true; break; }
        if (ny < 1) { p.y = 1; p.vy = 0; break; }
        const t = m[(ny | 0) * W + (nx | 0)];
        if (t !== EMPTY && !isGas(t)) {
          if (!p.dust && role !== 'guest') { let yy = p.y | 0; const xx = p.x | 0; for (let u = 0; u < 7 && yy > 1; u++, yy--) { const j = yy * W + xx; if (m[j] === EMPTY || isGas(m[j])) { put(j, p.c); sh[j] = p.s; break; } } }
          dead = true; break;
        }
        p.x = nx; p.y = ny;
      }
      if (p.dust && p.t > 90) dead = true;
    }
    if (dead) { parts[k] = parts[parts.length - 1]; parts.pop(); }
  }
  P = me;
}
// 허공에 뜬 부스러기를 털어 낸다
function crumbs(cx, cy, r, n) {
  while (n-- > 0) {
    const X = (cx + (R() * 2 - 1) * r) | 0, Y = (cy + (R() * 2 - 1) * r) | 0; if (X < 4 || X >= W - 4 || Y < 4 || Y >= H - 4) continue;
    const i = Y * W + X, c = m[i]; if (c !== DIRT && c !== STONE && c !== BRICK && c !== GLASS && c !== PLANT) continue;
    if (SOLID[m[i - 1]] + SOLID[m[i + 1]] + SOLID[m[i - W]] + SOLID[m[i + W]] < 2) { put(i, EMPTY); if (R() < .5) toss(X, Y, (R() - .5) * .6, 0, c, true); }
  }
}
function explode(cx, cy, r) {
  whom(cx, cy);
  P.shake = Math.min(12, P.shake + r * .45); P.flash = Math.min(.5, P.flash + r * .018); sfx.boom(r); makeNoise(r, cx, cy, 200);
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    const d = Math.hypot(x, y), X = cx + x, Y = cy + y;
    if (d > r || X < 3 || X >= W - 3 || Y < 2 || Y >= H - 3) continue;
    const i = Y * W + X, c = m[i];
    if (c === BEDROCK || (c === STONE && d > r * .8)) continue;
    if (c === POWDER) { put(i, FIRE); life[i] = 3 + rnd(6); if (R() < .03 && booms.length < 5) booms.push(i); continue; }
    if (c === EMPTY || isGas(c)) { if (R() < .3) put(i, R() < .6 ? FIRE : SMOKE); continue; }
    const ore = c === GEM || c === GOLD;
    if (ore || R() < .3) { const v = (1.2 - d / r) * 4 * (.5 + R()), a = Math.atan2(y, x); toss(X, Y, Math.cos(a) * v, Math.sin(a) * v - 1.2, c, !ore && R() < .6); }
    put(i, R() < .12 ? FIRE : EMPTY);
  }
  crumbs(cx, cy, r + 3, r * r * 4);
  { for (let a = 0; a < 6.283; a += .06) { const X = cx + Math.cos(a) * r, Y = cy + Math.sin(a) * r; if (X > 4 && X < W - 4 && Y > 4 && Y < H - 4) bruise((Y | 0) * W + (X | 0), 3, 255); } for (let k = 0; k < 9; k++) puff(cx + (R() - .5) * r * 1.5, cy + (R() - .5) * r, r * .6, .5); }
  const push = (o, w, h, hit) => {
    const dx = o.x + w / 2 - cx, dy = o.y + h / 2 - cy, d = Math.hypot(dx, dy) || 1, f = 1 - d / (r * 2.4);
    if (f > 0) { o.vx += dx / d * f * 6; o.vy += dy / d * f * 5 - f * 2; hit(f); }
  };
  if (keeper.state !== 'dead' && shop.on && Math.hypot(keeper.x + 9 - cx, keeper.y + 7 - cy) < r * 2) hitKeeper(50);
  for (const p of team) if (!p.dead) push(p, 6, 11, f => { P = p; if (f > .2 && !has('cracker')) hurt(r < 15 ? 1 : f > .6 ? 3 : 2, 'bomb'); });
  for (const s of slimes) push(s, 8, 6, f => { s.hp -= f * 70; s.hit = 6; s.awake = true; });
  for (const b of bats) push(b, 7, 5, f => { b.hp -= f * 40; });
  for (const t of loot) push(t, t.k.w, t.k.h, f => damageLoot(t, f * .3));
  if (worm.on && Math.hypot(worm.x - cx, worm.y - cy) < r * 2.2) hitWorm(55);
  P = me;
}

// ---------- 보물 ----------
// mass: 무게, frag: 깨지기 쉬운 정도
const KIND = {
  vase: { w: 8, h: 10, v: 130, mass: 1, frag: 1.15 }, crown: { w: 10, h: 7, v: 200, mass: 1.2, frag: .8 }, chest: { w: 14, h: 10, v: 280, mass: 3, frag: .5 },
  sun: { w: 9, h: 9, v: 330, mass: 1.6, frag: 1.1 }, skull: { w: 10, h: 9, v: 420, mass: 1.6, frag: 1 }, idol: { w: 9, h: 13, v: 480, mass: 4, frag: .4 },
  egg: { w: 11, h: 13, v: 950, mass: 3, frag: 1.3 }, moai: { w: 14, h: 20, v: 1100, mass: 6.5, frag: .5 }, musicbox: { w: 9, h: 8, v: 300, mass: 1.2, frag: .7 }
};
const loot = [];
function addLoot(name, x, y) {
  const k = KIND[name], v = name === 'musicbox' ? k.v : Math.round(k.v * (1 + (depth - 1) * .35) * bounty * (mood === 'dark' ? 1.25 : 1) / 10) * 10;
  const t = { name, k, trap: name === 'idol', x: x - k.w / 2, y: y - k.h, vx: 0, vy: 0, full: v, v, moved: false, hit: 0, sell: 0, ground: false, ang: 0, av: 0 };
  while (hits(t.x, t.y, k.w, k.h) && t.y > y - 40) t.y--;
  loot.push(t);
}
function fillRooms() {
  const th = now; loot.length = 0; let k = rnd(5), egg = false; const hid = rooms.filter(r => r.kind === 'vault'), open1 = rooms.filter(r => r.kind !== 'vault'), spots = depth === 1 && open1.length ? open1 : hid.length ? hid : rooms, gift = spots[rnd(spots.length)];
  const box = depth === 1 ? rooms.find(r => r !== gift && r.kind === 'vault') || rooms.find(r => r !== gift && r.kind === 'side') || rooms.find(r => r !== gift) : null; // 오르골은 첫 층에만 있다
  const holy = depth % 2 && depth < FLOORS ? placeOffer(open1.filter(r => r !== gift && r !== box)) : null;
  for (const r of rooms) {
    if (r === holy) continue; if (r === box) { addLoot('musicbox', r.x, r.y); continue; }
    let n = r.kind === 'vault' ? th.vault[rnd(3)] : r.kind === 'path' ? (R() < .7 ? 'vase' : 'crown') : th.loot[k++ % th.loot.length];
    if (n === 'egg' && level().hunter !== 'worm') n = 'idol'; if (n === 'egg' && egg) n = 'sun'; if (n === 'egg') egg = true;
    if (r === gift) { addGood(pickRelic(), r.x, r.y, 0); continue; } // 맵마다 유물 하나는 공짜로 숨어 있다
    addLoot(n, r.x, r.y);
  }
}
// 금불상을 들면 천장이 모래가 되어 쏟아진다
function collapse(t) {
  t.trap = false; const cx = (t.x + t.k.w / 2) | 0; P.shake = 12; sfx.boom(20); makeNoise(26, cx, t.y);
  for (let x = Math.max(6, cx - 34); x < Math.min(W - 6, cx + 34); x++) {
    let y = t.y | 0; while (y > 6 && !SOLID[m[y * W + x]]) y--;
    const deep = 30 - Math.abs(x - cx) * .5; for (let k = 0; k < deep && y - k > 6; k++) { const i = (y - k) * W + x, c = m[i]; if (SOLID[c] && c !== BEDROCK && c !== GOLD && c !== GEM && R() < .9) put(i, SAND); }
  }
}
function damageLoot(t, part) {
  if (part <= 0 || t.v <= 0 || t.keep) return; if (has('mitts')) part *= .5;
  const cut = Math.min(t.v, Math.max(5, Math.round(t.full * part / 5) * 5)); t.v -= cut; t.hit = 24;
  const x = t.x + t.k.w / 2, y = t.y + t.k.h / 2;
  pop(x, t.y - 4, '-' + won(cut), '#cf7a68'); makeNoise((3 + part * 14) * (has('mitts') ? .3 : 1), x, y);
  for (let q = 0; q < 6 + part * 30; q++) toss(x, y, (R() - .5) * 4, -R() * 3, t.name === 'idol' || t.name === 'crown' ? GOLD : GLASS, true);
  if (t.v > 0) { sfx.crack(part); return; }
  spill(t, x, y); if (has('cracker')) shock(x, y, 56, 60); sfx.shatter(); P.shake = Math.max(P.shake, 5); for (let q = 0; q < 50; q++) toss(x, y, (R() - .5) * 6, -R() * 4, q & 1 ? GLASS : BRICK, true);
}
// 들고 있는 동안의 능력. 해골은 stepMobs, 금불상은 hurt, 알은 stepWorm 에서 처리한다
function power(t, cx, cy) {
  if (t.name === 'crown') for (let k = 0; k < 60; k++) { // 벽 속의 금과 보석을 끌어당긴다
    const a = R() * 6.283, r = Math.sqrt(R()) * 62, X = (P.x + 3 + Math.cos(a) * r) | 0, Y = (P.y + 5 + Math.sin(a) * r) | 0; if (X < 4 || Y < 4 || X >= W - 4 || Y >= H - 4) continue;
    const i = Y * W + X, c = m[i]; if (c === GOLD || c === GEM) { put(i, EMPTY); toss(X, Y, 0, 0, c); parts[parts.length - 1].t = 9; }
  }
  if (t.name === 'sun') { // 둘레의 적을 태우고 얼음을 녹인다
    for (const o of [...slimes, ...bats]) if (Math.hypot(o.x + 4 - cx, o.y + 3 - cy) < 46 && o.c !== LAVA) { o.hp -= .45; o.hit = 2; if (R() < .25) toss(o.x + R() * 8, o.y + R() * 5, (R() - .5), -1 - R(), FIRE, true); }
    for (let k = 0; k < 20; k++) { const X = (cx + (R() - .5) * 60) | 0, Y = (cy + (R() - .5) * 60) | 0; if (X > 3 && Y > 3 && X < W - 4 && Y < H - 4 && m[Y * W + X] === ICE) put(Y * W + X, R() < .4 ? WATER : EMPTY); }
  }
}
// 깨진 항아리와 상자에서는 쓸모 있는 것이 나온다
function spill(t, x, y) {
  if (t.name === 'vase') {
    const q = R(); if (q < .3 && P.hp < 9) { heal(1); pop(x, y - 8, '+', '#cf5a4e', true); sfx.buy(); } else for (let k = 0; k < 14; k++) toss(x, y, (R() - .5) * 4, -1 - R() * 3, R() < .25 ? GEM : GOLD);
  }
  if (t.name === 'chest') { for (let k = 0; k < 60; k++) toss(x, y, (R() - .5) * 5, -1 - R() * 3, R() < .4 ? GEM : GOLD); }
}
const REACH = 46, inExit = (x, y) => !barred() && exits.some(e => !guarded(e) && Math.abs(x - e.x) < 34 && y > e.y - 48 && y < e.y + 3);
function stepLoot() {
  everyone(() => {
    if (!P.held || P.in.grab && !P.dead && P.held.v > 0) return; const both = holders(P.held).length > 1;
    // 엄지 조작은 휘두르기가 어려워 미는 방향으로 던져 준다
    if (thumb() && aimed() && !P.dead) { const { ax, ay } = aim(); P.held.vx += ax * 3 / Math.sqrt(P.held.k.mass); P.held.vy += ay * 3 / Math.sqrt(P.held.k.mass); }
    P.held.av = clamp(P.held.vx * .05, -.25, .25); if (!both) P.held.sale = !P.dead && !P.held.keep && (nearExit() || here()); P.held = null; // 승강기나 상점에서 놓으면 어디에 떨어지든 팔린다
  });
  for (let a = 0; a < loot.length; a++) for (let b = a + 1; b < loot.length; b++) {
    const p = loot[a], q = loot[b]; if (!p.moved && !q.moved || !overlap(p, p.k.w, p.k.h, q, q.k.w, q.k.h)) continue;
    // 겹친 보물은 가벼운 쪽이 더 밀린다
    const dir = Math.sign(p.x + p.k.w / 2 - q.x - q.k.w / 2) || 1, sum = p.k.mass + q.k.mass; p.vx += dir * .3 * q.k.mass / sum; q.vx -= dir * .3 * p.k.mass / sum;
  }
  for (let q = loot.length - 1; q >= 0; q--) {
    const t = loot[q], { w, h, mass, frag } = t.k, hands = holders(t), lifted = hands.length > 0; if (t.hit > 0) t.hit--;
    if (t.v <= 0) { loot.splice(q, 1); continue; }
    const cx = t.x + w / 2, cy = t.y + h / 2; if (lifted) P = hands[0]; else whom(cx, cy);
    if (!lifted && t.moved && OFFER[t.name] && onAltar(cx, cy)) { if (++t.sell > 18) { loot.splice(q, 1); offer(t, cx, cy); } continue; }
    if ((t.sale || inExit(cx, cy) && t.moved && !t.keep) && !lifted) {
      if (++t.sell > 18) {
        if (curses.has('glass')) t.v *= 2;
        if (t.name === 'egg') { noise = 100; worm.rest = 0; ear.lock = 0; ear.x = P.x + 3; ear.y = P.y + 5; ear.age = 0; }
        money += t.v; total += t.v; hauled.push(t.name); pop(cx, t.y - 8, '+' + won(t.v), '#e3c486', true); sfx.sell(); buzz(30); P.shake = Math.max(P.shake, 3);
        for (let k = 0; k < 40; k++) toss(cx, cy, (R() - .5) * 5, -1 - R() * 4, GOLD, true);
        loot.splice(q, 1); continue;
      }
    } else t.sell = 0;
    if (!lifted && !t.thief && Math.hypot(cx - P.x, cy - P.y) > 330) continue;
    const wet = isLiquid(m[clamp(cy | 0, 0, H - 1) * W + clamp(cx | 0, 0, W - 1)]);
    t.vy += wet ? .05 : .17; if (wet) { t.vx *= .95; t.vy *= .92; }
    for (P of hands) {
      const { gx, gy, ax, ay, d } = aim(), r = clamp(d, 13 + w / 2, REACH);
      const dx = gx + ax * r - cx, dy = gy + ay * r - cy, far = Math.hypot(gx - cx, gy - cy);
      if (far > 95) { P.held = null; sfx.no(); } else {
        const lim = (1.15 + lv.power * .35) / mass; let fx = dx * .045 - (t.vx - P.vx) * .22, fy = dy * .045 - (t.vy - P.vy) * .22 - .17 / hands.length;
        const f = Math.hypot(fx, fy); if (f > lim) { fx *= lim / f; fy *= lim / f; }
        t.vx += fx; t.vy += fy; t.moved = true;
        // 턱에 걸리면 당기는 쪽을 조금씩 갈아낸다
        const ram = t.name === 'moai';
        if (Math.hypot(dx, dy) > (ram ? 5 : 9) && (ram || Math.hypot(t.vx, t.vy) < 1)) for (let k = ram ? 110 : 14; k > 0; k--) {
          const X = (cx + (R() - .5) * (w + 3) + Math.sign(dx) * (Math.abs(dx) > 5 ? 2 : 0)) | 0, Y = (cy + (R() - .5) * (h + 3) + Math.sign(dy) * (Math.abs(dy) > 5 ? 2 : 0)) | 0, c = m[Y * W + X];
          if (!SOLID[c] || c === BEDROCK || !ram && R() > HARD(c) * .7) continue; if (R() < .4) toss(X, Y, (R() - .5) * 2, -R(), c, c !== GOLD && c !== GEM); put(Y * W + X, EMPTY); makeNoise(.03, cx, cy);
        }
        // 줄이 팽팽하면 사람도 끌려간다
        if (far > REACH + 10) { const pull = (far - REACH - 10) * .016 * Math.min(mass, 3); P.vx += (cx - gx) / far * pull; P.vy += (cy - gy) / far * pull; }
      }
    }
    if (lifted) {
      P = hands[0];
      const s = Math.hypot(t.vx, t.vy), cap = 4.6; if (s > cap) { t.vx *= cap / s; t.vy *= cap / s; }
      power(t, cx, cy);
      if (t.name === 'skull' && tick % 12 === 0) makeNoise(2.4, cx, cy);
      if (t.name === 'musicbox' && tick % 34 === 0) { sfx.note(tick / 34 | 0); pop(cx + (R() - .5) * 12, t.y - 4, '♪', '#bfe6ff'); }
    }
    t.vx = clamp(t.vx, -6, 6); t.vy = clamp(t.vy, -6, 6);
    const vx = t.vx, vy = t.vy; unbury(t, w, h); move(t, w, h, 4);
    const imp = Math.max(t.vx === 0 ? Math.abs(vx) : 0, t.vy === 0 ? Math.abs(vy) : 0), safe = lifted ? 3 : 2.3;
    if (imp > safe && t.hit <= 0) { damageLoot(t, (imp - safe) * .13 * frag); if (t.vx === 0) t.vx = -vx * .25; if (t.vy === 0) t.vy = -vy * .2; } else if (imp > 1.2) sfx.thud();
    if (t.name === 'moai' && !lifted && vy > 2.4 && t.vy === 0) { P.shake = Math.max(P.shake, 8); sfx.boom(12); makeNoise(8, cx, cy); for (const o of [...slimes, ...bats]) if (Math.hypot(o.x - cx, o.y - cy) < 60) { o.hp -= 40; o.hit = 8; } }
    if (t.ground) t.vx *= lifted ? .93 : .8;
    if (lifted) t.ang += (clamp(t.vx * .16, -.6, .6) - t.ang) * .2; else if (t.ground || t.thief) { t.ang = Math.atan2(Math.sin(t.ang), Math.cos(t.ang)) * .7; t.av = 0; } else t.ang += t.av;
    if (m[clamp(cy | 0, 0, H - 1) * W + (cx | 0)] === LAVA && tick % 15 === 0) damageLoot(t, .06);
    // 던진 보물은 무기가 된다
    const sp = Math.hypot(t.vx, t.vy);
    if (sp > (lifted ? 1.3 : 2)) {
      for (const s of slimes) if (s.hit <= 0 && overlap(t, w, h, s, 8, 6)) { stop = 3; s.hp -= Math.max(14, sp * mass * 9) * might(); s.hit = 10; s.awake = true; s.vx += clamp(t.vx * 1.3, -4, 4); s.vy -= 1.6; P.shake = Math.max(P.shake, 3); sfx.stomp(); if (frag > .5) damageLoot(t, .04 * frag); }
      for (const b of bats) if (b.load !== t && overlap(t, w, h, b, 7, 5)) b.hp = 0;
      if (worm.on && t.moved && worm.hit <= 0 && Math.hypot(worm.x - cx, worm.y - cy) < MAW + 6) { hitWorm(sp * mass * 7); damageLoot(t, .1 * frag); }
    }
  }
  P = me;
}
const overlap = (a, w, h, b, u, v) => a.x < b.x + u && a.x + w > b.x && a.y < b.y + v && a.y + h > b.y;
// 손이 닿는 것 가운데 겨눈 데서 가장 가까운 것
function reach() {
  const { gx, gy, ax, ay, d } = aim(), free = thumb() && !aimed(); let bestT = null, bestD = 1e9;
  for (const t of loot) {
    const cx = t.x + t.k.w / 2, cy = t.y + t.k.h / 2, dx = cx - gx, dy = cy - gy, far = Math.hypot(dx, dy);
    if (far > 68 || t === P.body) continue;
    const mouse = Math.hypot(gx + ax * d - cx, gy + ay * d - cy), along = dx * ax + dy * ay, line = along > 0 ? Math.abs(dx * ay - dy * ax) : 99, near = free ? far / 5 : Math.min(mouse, line + 3);
    if (near < 14 && near < bestD) { bestD = near; bestT = t; }
  }
  return bestT;
}
function tryGrab() {
  if (hookOn()) return; const bestT = reach(); if (bestT) { P.held = bestT; bestT.moved = true; bestT.sale = false; for (const b of bats) if (b.load === bestT) b.load = null; bestT.thief = null; sfx.grab(); if (bestT.trap) collapse(bestT); if (bestT.relic && !bestT.price) equip(bestT); }
}

// ---------- 사람 ----------
function aim() {
  const gx = P.x + 3, gy = P.y + 5; if (P !== me) return { gx, gy, ax: P.in.ax || 0, ay: P.in.ay || 0, d: P.in.d || 28 }; if (touch.on) return touchAim(gx, gy);
  const dx = cam.x + input.mx * VW - gx, dy = cam.y + input.my * VH - gy, d = Math.hypot(dx, dy) || 1;
  return { gx, gy, ax: dx / d, ay: dy / d, d };
}
// 엄지를 떼면: 보물은 걸을 때 앞에, 날 때 아래에, 떨어질 때 위에 둔다
function touchAim(gx, gy) {
  const a = touch.aim; if (a.on) {
    let ax = a.x, ay = a.y, best = 36; // 미는 쪽에 있는 적은 살짝 맞춰 준다
    if (!P.held) for (const o of [...slimes, ...bats]) { const dx = o.x + 4 - gx, dy = o.y + 3 - gy, d = Math.hypot(dx, dy) || 1; if (d < best && (dx * a.x + dy * a.y) / d > .88) { best = d; ax = dx / d; ay = dy / d; } }
    return { gx, gy, ax, ay, d: P.held ? 34 : 44 };
  }
  const f = P.face; let x = f * 28, y = -6; if (P.held && !P.ground) { x = f * 8; y = P.vy > 1.2 ? -28 : 30; }
  const d = Math.hypot(x, y); return { gx, gy, ax: x / d, ay: y / d, d };
}
function hurt(v, by) {
  if (P.dead || v <= 0 || mode !== 'play' || role === 'guest' || !depth || lift.on) return;
  if (P.held && P.held.name === 'idol' && v < 50) { damageLoot(P.held, .25); P.inv = Math.max(P.inv, 75); P.shake = Math.max(P.shake, 5); stop = 4; sfx.block(); return; }
  P.hp -= v; killer = by || ''; P.inv = Math.max(P.inv, 75); P.shake = Math.max(P.shake, 6); sfx.hurt(); stop = 5; buzz(40);
  if (P.hp <= 0) { P.hp = 0; P.dead = 80; P.held = null; sfx.over(); if (team.length > 1) fallDown(); else perish(); for (let k = 0; k < 40; k++) toss(P.x + 3, P.y + 5, (R() - .5) * 5, -R() * 4, k & 1 ? BRICK : SAND, true); }
}
const HARD = c => c === BRICK ? (curses.has('hunger') ? .3 : full('mole') ? .22 : kit.drill ? .1 : 0) : c === STONE || c === ICE ? (curses.has('hunger') ? .4 : full('mole') ? .32 : kit.drill ? .28 : .05) : c === DIRT || c === WOOD ? .4 : 1;
// 드릴은 땅에 닿으면 몸째 끌고 들어간다. 오래 파면 과열되고, 도시의 벽돌은 뚫지 못한다
function drill(gx, gy, ax, ay) {
  const tx = gx + ax * 12, ty = gy + ay * 12; let got = 0, left = 22 + lv.drill * 6, hard = 0; const r = 8;
  [got, hard] = bore(gx, gy, ax, ay, left);
  P.beam = { x: tx, y: ty, on: got > 0, hard: hard > got }; sfx.motor(got > 0 ? hard > got ? 2 : 1 : .4);
  if (got > 1) { P.grind = 7; crumbs(tx, ty, r + 3, 40); }
  if (hard > 6 && R() < .6) toss(tx, ty, -ax * 3 + (R() - .5) * 3, -ay * 3 + (R() - .5) * 3, FIRE, true); if (hard && !got && tick % 7 === 0) sfx.block();
  P.heat += (got > 1 ? hard > 6 ? .85 : .5 : hard ? .6 : .12) / (1 + lv.drill * .22) * (curses.has('hunger') ? 0 : kit.drill ? .8 : 1.35);
  if (curses.has('hunger') && got && tick % 5 === 0) { if (money > 0) money = Math.max(0, money - 2); else if ((P.starve = (P.starve || 0) + 1) > 24) { P.starve = 0; hurt(1, 'burn'); } }
  makeNoise((got ? .4 : .05) * (full('mole') ? .2 : 1) * (kit.drill ? .85 : 1.4) * (has('socks') ? .6 : 1), gx, gy); if (got) P.shake = Math.max(P.shake, hard > got ? 1.7 : 1.1);
  const near = (o, w, h) => { const dx = o.x + w / 2 - gx, dy = o.y + h / 2 - gy, al = dx * ax + dy * ay; return al > -2 && al < 21 + w / 2 && Math.abs(dx * ay - dy * ax) < 10; }, v = (2.4 + lv.drill * .4) * might();
  const bite = o => { P.heat += .25; P.inv = Math.max(P.inv, 8); if (tick % 4 === 0) { sfx.bite(); P.shake = Math.max(P.shake, 2); toss(o.x + 4, o.y + 3, ax * 2 + (R() - .5) * 3, -1 - R() * 2, o.c || BRICK, true); } };
  for (const s of slimes) if (near(s, 8, 6)) { s.hp -= s.beetle && !s.flip ? v * .25 : v; s.hit = 2; s.awake = true; s.hang = false; s.vx = clamp(s.vx + ax * .5, -2.8, 2.8); if (s.hop < 14) s.hop = 14; bite(s); }
  for (const b of bats) if (near(b, 7, 5)) { b.hp -= v; b.awake = true; b.vx += ax * .35; b.vy += ay * .35; bite(b); }
  if (worm.on && near({ x: worm.x - MAW, y: worm.y - MAW }, MAW * 2, MAW * 2)) hitWorm(1 * might(), true);
  for (const o of [smith, foe]) { const b = o.on && !o.dying && !o.dive && titanBody(o); if (b && overlap({ x: tx - 4, y: ty - 4 }, 8, 8, b, b.w, b.h)) grind(o, v, tx, ty, ax); }
  if (shop.on && near(keeper, 18, 15)) { hitKeeper(v * .5); if (tick % 4 === 0) sfx.bite(); }
}
// 둘이 할 때 쓰러지면 짐이 된다. 친구가 끌고 갈 수 있고, 하트를 나눠 받으면 일어난다
const LAST = 74, dying = () => !!P.body && team.length < 2;
function fallDown() {
  const b = { name: 'mate' + P.look, mate: P.n, keep: true, k: { w: 11, h: 7, v: 1, mass: 1.7, frag: 0 }, x: P.x - 2, y: P.y + 4, vx: P.vx, vy: -1.5, full: 1, v: 1, moved: true, hit: 0, sell: 0, ground: false, ang: 0, av: 0 };
  P.body = b; P.dead = 1; loot.push(b);
}
// 혼자일 때의 마지막 장면: 몸이 나가떨어지는 것을 느리게 당겨 보여 준 뒤 결과로 넘어간다
function perish() {
  fallDown(); const b = P.body, x = P.x + 3, y = P.y + 5; P.dead = LAST; P.inv = 0; P.flash = .16; stop = 12; b.ang = P.face * 1.5; for (let k = 0; k < 12; k++) toss(x, y, (R() - .5) * 6, -R() * 4, FIRE, true);
  cue({ t: 84, x, y, zoom: 1.7, slow: 3, bars: .1, dark: .6, on() { cine.x += (b.x + 5 - cine.x) * .16; cine.y += (b.y + 3 - cine.y) * .16; } });
}
function lieDown() {
  const b = P.body; P.inv = 0; if (P.dead === LAST) { const s = killer === 'spike' ? 0 : 1; b.vx = P.vx * s; b.vy = s ? Math.min(P.vy, -1.6) : 0; b.av = s * .16 * (Math.sign(P.vx) || P.face); }
  // 천공기는 문 것을 땅속으로 끌고 간다
  if (killer === 'worm' && worm.on) Object.assign(b, { x: worm.x + Math.cos(worm.a) * 14 - 5, y: worm.y + Math.sin(worm.a) * 14 - 3, vx: 0, vy: 0, ang: worm.a, av: 0 });
  P.x = b.x + 2; P.y = b.y - 4; if (--P.dead <= 0) endRun();
}
function standUp(p, hp) {
  const b = p.body, i = loot.indexOf(b); if (i >= 0) loot.splice(i, 1); for (const q of team) if (q.held === b) { q.held = null; q.in.grab = 0; }
  if (b) { p.x = b.x + 2; p.y = b.y - 4; for (let k = 0; k < 14 && hits(p.x, p.y, 6, 11); k++) p.y--; } Object.assign(p, { body: null, dead: 0, hp, vx: 0, vy: -1, inv: 120, burn: 0, drop: 0, fell: 0, heat: 0, jam: 0, grind: 0 });
}
// 문 앞에서는 나눠 주지 않고 데리고 떠난다
const fallen = () => !nearExit() && team.find(p => p !== P && p.body && Math.hypot(p.x - P.x, p.y - P.y) < 26);
function stepDown() {
  const b = P.body, i = P.in; P.x = b.x + 2; P.y = b.y - 4; P.vx = b.vx; P.vy = b.vy; if (P.tap.u > 0) P.tap.u--; if (P.bombCd > 0) P.bombCd--;
  // 쓰러져서도 조금씩 꿈틀거려 움직일 수 있다
  if (b.ground && !P.bombCd && !holders(b).length && (i.l || i.r || P.tap.u)) { P.bombCd = 34; b.vx = (i.r - i.l) * 1.5; b.vy = -1.8; sfx.thud(); }
}
// 걷기, 뛰기, 날기. 들어온 사람의 화면에서도 같은 식으로 미리 움직인다
function drive(swim, wish, load) {
  if (tumble(swim, wish, load)) return;
  P.vx += (wish * (swim ? 1 : 1.55 - Math.min(.7, load * .12)) - P.vx) * (P.ground ? .28 : .1);
  P.vy += swim ? .05 : .17; if (swim) { P.vy *= .9; if (P.in.u) P.vy -= .2; }
  if (P.tap.u > 0) P.tap.u--; if (P.tap.use > 0) P.tap.use--;
  P.air = P.ground ? 0 : P.air + 1; if (full('bat') && !P.in.u) P.fuel = Math.min(maxFuel(), P.fuel + 1.6);
  if (P.ground) P.fuel = Math.min(maxFuel(), P.fuel + 2.6);
  if ((P.in.u || P.tap.u) && P.air < 7 && P.vy > -1) { P.tap.u = 0; P.air = 9; P.vy = -2.9; sfx.jump(); }
  else second(swim, load);
}
function push(ax, ay) {
  if (P.grind <= 0) return; const sp = 1.12 + lv.drill * .12; P.vx += (ax * sp - P.vx) * .35; P.vy += (ay * sp - P.vy) * .35; P.drop = 0; P.jet = false;
  if (--P.grind === 0) { P.vx *= 1.6; P.vy = P.vy < 0 ? P.vy * 1.5 - .4 : P.vy; } // 땅을 뚫고 나오면 튀어 오른다
}
function travel(swim) {
  if (P.y < 6) P.vy = Math.max(P.vy, .2);
  P.vx = clamp(P.vx, -5, 5); P.vy = clamp(P.vy, -4.2, 6);
  const fall = P.vy; unbury(P, 6, 11);
  // 머리가 모서리에 살짝 걸리면 옆으로 비켜 올라간다
  if (P.vy < 0 && hits(P.x, P.y - 1, 6, 11)) for (const o of [1, -1, 2, -2, 3, -3]) if (!hits(P.x + o, P.y - 1, 6, 11) && !hits(P.x + o, P.y, 6, 11)) { P.x += o; break; } move(P, 6, 11, P.ground || fall >= 0 ? 4 : 2);
  P.fell = fall; if (P.ground) { if (P.drop > 170 && !swim && !has('cape')) hurt(P.drop > 300 ? 2 : 1, 'fall'); P.drop = 0; } else if (fall > .6 && !swim) P.drop += fall; else P.drop = 0;
  P.step += Math.abs(P.vx);
}
function stepPlayer() {
  if (mode !== 'play') return; P.beam = null; P.jet = false;
  if (P.dead) { if (role === 'solo' || team.length < 2) lieDown(); else stepDown(); return; }
  if (P.inv > 0) P.inv--;
  const t = touching(P, 6, 11), swim = t.liquid > 22, wish = P.in.r - P.in.l, load = P.held ? P.held.k.mass / (1 + lv.power * .35) : 0;
  // 용암은 순식간에, 불과 산은 조금씩 하트를 깎는다
  P.burn = Math.max(0, P.burn - .01) + t[LAVA] * .03 + t[FIRE] * .0025 + t[ACID] * .0014; if (P.burn >= 1) { P.burn = 1; if (P.inv < 45) { P.burn = 0; hurt(1, 'burn'); } }
  if (P.dead) return;
  if (curses.has('glass')) P.hp = Math.min(P.hp, 1); if (!mantle(wish, swim) && !reel()) drive(swim, wish, load);
  const { gx, gy, ax, ay } = aim(); if (!thumb() || aimed()) P.face = ax < 0 ? -1 : 1; else if (wish) P.face = Math.sign(wish);
  if (P.in.grab && !P.held) tryGrab();
  if (P.jam > 0) { P.jam--; P.heat = Math.max(0, P.heat - 1); P.grind = 0; if (tick % 3 === 0) toss(gx + ax * 8, gy + ay * 8, (R() - .5), -1 - R(), SMOKE, true); if (P.in.dig && tick % 24 === 0) sfx.no(); }
  else if (P.in.dig) { drill(gx, gy, ax, ay); if (P.heat >= 100) { P.heat = 100; P.jam = 100; sfx.over(); pop(gx, P.y - 8, '!', '#c98a52', true); } } else { P.grind = 0; P.heat = Math.max(0, P.heat - .8); }
  push(ax, ay);
  if (P.bombCd > 0) P.bombCd--;
  if ((P.in.use || P.tap.use) && !P.bombCd) {
    P.tap.use = 0; P.bombCd = 26;
    if (stealing() && here()) { if (money < P.held.price) return sfx.no(); money -= P.held.price; equip(P.held); sfx.sell(); return; }
    const pal = fallen(); if (pal) { if (P.hp < 2) return sfx.no(); P.hp--; pop(pal.x + 3, pal.y - 8, '+', '#cf5a4e', true); standUp(pal, 1); sfx.buy(); return; }
    // 서 있는 친구가 같은 문 앞에 와야 함께 떠난다
    const door = nearExit(); if (door) { const two = team.find(p => p !== P && !p.dead); if (two && !atDoor(two, door)) { pop(door.x, door.y - 58, '1/2', '#fff', true); return sfx.no(); } leave(door); return; }
    useTool(gx, gy, ax, ay);
  }
  travel(swim);
}
const atDoor = (p, e) => Math.abs(p.x + 3 - e.x) < 20 && Math.abs(p.y + 11 - e.y) < 14, nearExit = () => !barred() && exits.find(e => atDoor(P, e) && !guarded(e));

// ---------- 함정 ----------
const arrows = [];
function stepTraps() {
  for (const e of exits) if (!e.seen && team.some(p => Math.hypot(p.x - e.x, p.y - e.y) < 125)) e.seen = true;
  for (let k = traps.length - 1; k >= 0; k--) {
    const t = traps[k]; whom(t.x, t.y); if (Math.hypot(t.x - P.x, t.y - P.y) > 300) continue;
    if (t.kind === 'spike') {
      let base = 0; for (let u = 1; u < t.w; u += 3) if (SOLID[m[(t.y + 1) * W + t.x + u]]) base++; if (base < 2) { traps.splice(k, 1); continue; }
      const box = { x: t.x, y: t.y - 4 };
      if (!P.dead && P.fell > 1.3 && overlap(P, 6, 11.5, box, t.w, 5)) { P.y = t.y - 10; hurt(99, 'spike'); }
      for (const s of slimes) if (s.vy > 1.5 && overlap(s, 8, 6, box, t.w, 5)) s.hp = 0;
      continue;
    }
    if (!SOLID[m[t.y * W + t.x - t.s * 3]]) { traps.splice(k, 1); continue; }
    if (!t.on) continue;
    // 앞을 지나가는 것이면 무엇이든 쏜다
    const sees = (o, w, h) => { const dx = (o.x + w / 2 - t.x) * t.s; if (dx < 5 || dx > 125 || t.y < o.y - 2 || t.y > o.y + h + 1) return false; for (let u = 2; u < dx - w / 2; u += 2) if (SOLID[m[t.y * W + t.x + t.s * u | 0]]) return false; return true; };
    if (!P.dead && sees(P, 6, 11) || loot.some(o => o.moved && Math.hypot(o.vx, o.vy) > .5 && sees(o, o.k.w, o.k.h)) || slimes.some(o => o.awake && sees(o, 8, 6))) { t.on = false; arrows.push({ x: t.x + t.s * 3, y: t.y, s: t.s, t: 0 }); sfx.shoot(); }
  }
  for (let k = arrows.length - 1; k >= 0; k--) {
    const a = arrows[k]; let dead = ++a.t > 120; whom(a.x, a.y);
    for (let q = 0; q < 6 && !dead; q++) {
      a.x += a.s; const box = { x: a.x - 2, y: a.y - 1 };
      if (SOLID[m[a.y * W + (a.x | 0)]]) { dead = true; sfx.thud(); }
      else if (!P.dead && !P.inv && overlap(P, 6, 11, box, 4, 2)) { hurt(2, 'arrow'); P.vx = a.s * 3; P.vy = -2; dead = true; }
      else for (const o of loot) if (overlap(o, o.k.w, o.k.h, box, 4, 2)) { o.vx += a.s * 2.5 / o.k.mass; damageLoot(o, .15 * o.k.frag); dead = true; break; }
      if (!dead) for (const o of [...slimes, ...bats]) if (overlap(o, 8, 6, box, 4, 2)) { o.hp = 0; dead = true; break; }
    }
    if (dead) arrows.splice(k, 1);
  }
  P = me;
}

// ---------- 천공기: 마지막으로 들은 소리를 향해 땅을 뚫고 온다. 같은 층에서 다시 부를수록 단단하고 빨라진다 ----------
const MAW = 14, WARMUP = 80, worm = { on: false, x: 0, y: 0, a: 0, seg: [], flee: 0, quiet: 0, hp: 100, hit: 0, bite: 0, rest: 0, wake: 0, fed: 0, gut: [] };
const angryEgg = () => loot.find(t => t.name === 'egg' && t.moved);
function callWorm() {
  const side = R() < .5 ? -1 : 1, x = clamp(ear.x + side * 230, 20, W - 20), y = ear.y + 110 < H - 16 ? ear.y + 110 : ear.y - 150;
  Object.assign(worm, { on: true, x, y, a: Math.atan2(ear.y - y, ear.x - x), flee: 0, quiet: 0, pass: 0, over: 0, hp: 170 + raid.calls * 50, hit: 0, bite: 0, fed: 0, gut: [] }); raid.calls++;
  worm.seg = Array.from({ length: 26 }, () => ({ x, y })); sfx.roar(); P.shake = Math.max(P.shake, 9);
}
function hitWorm(v, soft) {
  worm.hp -= v; worm.hit = soft ? 2 : 14; if (worm.hp > 0 || worm.flee) return;
  worm.flee = 1; sfx.roar(); P.shake = 12; for (let k = 0; k < 40; k++) toss(worm.x, worm.y, (R() - .5) * 5, -R() * 4, k & 1 ? GEM : GOLD);
  // 부서지면 삼킨 보물을 토한다
  for (const t of worm.gut.splice(0)) loot.push(Object.assign(t, { x: worm.x - t.k.w / 2, y: worm.y - t.k.h / 2, vx: (R() - .5) * 4, vy: -2 - R() * 2, hit: 30, moved: true }));
}
// 입이 지나간 자리의 땅을 갈아 낸다
function gnaw() {
  const r = MAW - 1;
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    const X = (worm.x + x) | 0, Y = (worm.y + y) | 0; if (x * x + y * y > r * r || X < 3 || X >= W - 3 || Y < 4 || Y >= H - 3) continue;
    const i = Y * W + X, c = m[i]; if (c === EMPTY || c === BEDROCK || isLiquid(c) || isGas(c)) continue;
    const ore = c === GEM || c === GOLD; if (ore || R() < .05) toss(X, Y, (R() - .5) * 3, -R() * 2.5, c, !ore); put(i, EMPTY);
  }
  crumbs(worm.x, worm.y, r + 3, 90);
}
function stepWorm() {
  ear.age++; if (ear.lock > 0) ear.lock--; noise = Math.max(curses.has('gaze') ? 42 : 0, noise - .055);
  const egg = angryEgg(); if (egg) { noise = Math.max(noise, 70); if (!ear.lock) { ear.x = egg.x + 5; ear.y = egg.y + 6; } }
  if (!worm.on) {
    if (worm.wake > 0) { noise = Math.max(noise, 90); everyone(() => { P.shake = Math.max(P.shake, 3.4 - worm.wake * .03); }); if (--worm.wake === 0) callWorm(); }
    else if (worm.rest > 0) worm.rest--; else if (level().hunter === 'worm' && (noise > 99 || egg)) { worm.wake = WARMUP; sfx.alarm(); sfx.roar(); }
    P = me; return;
  }
  if (lesson.on) { P = me; return; } if (worm.hit > 0) worm.hit--; if (worm.bite > 0) worm.bite--;
  const keep = egg && holders(egg)[0], ally = !!keep; if (!worm.flee) everyone(() => { P.shake = Math.max(P.shake, clamp(3.6 - Math.hypot(P.x + 3 - worm.x, P.y + 5 - worm.y) / 65, 0, 3.6)); }); if (ally) P = keep; else whom(worm.x, worm.y);
  const px = P.x + 3, py = P.y + 5, dp = Math.hypot(px - worm.x, py - worm.y), top = 16;
  // 입에 닿은 몬스터는 갈려 나가고, 진동에 둘레의 것들이 깬다
  for (const o of [...slimes, ...bats]) { const d = Math.hypot(o.x + 4 - worm.x, o.y + 3 - worm.y); if (d < MAW + 4) o.hp = 0; else if (d < 90 && tick % 20 === 0) o.awake = true; }
  // 알을 들고 있으면 물지 않고 곁을 돌며 가까운 몬스터를 먹는다
  if (ally) {
    let prey = null, best = 130; for (const o of [...slimes, ...bats]) { const d = Math.hypot(o.x - px, o.y - py); if (d < best) { best = d; prey = o; } }
    ear.x = prey ? prey.x + 4 : px + Math.cos(tick * .025) * 72; ear.y = prey ? prey.y + 3 : py + Math.sin(tick * .025) * 56; worm.quiet = 0;
  }
  let tx = ear.x, ty = Math.max(ear.y, top);
  if (worm.flee) { worm.flee++; tx = worm.x + (worm.x < px ? -80 : 80); ty = H + 200; }
  else {
    const d = Math.hypot(tx - worm.x, ty - worm.y);
    // 소리 난 자리를 덮치고 지나갔다가, 새 소리가 없어도 세 번 훑고서야 돌아간다
    if (ear.age <= 25) { worm.pass = 0; worm.over = 0; } else if (noise < 60) worm.quiet++;
    if (worm.over > 0) { worm.over--; tx = worm.x + Math.cos(worm.a) * 60; ty = Math.max(top, worm.y + Math.sin(worm.a) * 60); }
    else if (d < 18 && !egg && ear.age > 25) { worm.over = 60; if (++worm.pass >= 3) worm.flee = 1; }
    if (worm.quiet > 620) worm.flee = 1;
  }
  const want = Math.atan2(ty - worm.y, tx - worm.x), diff = Math.atan2(Math.sin(want - worm.a), Math.cos(want - worm.a)), near = !worm.flee && Math.hypot(tx - worm.x, ty - worm.y) < 80 && Math.abs(diff) > .7, sp = worm.flee ? 2.7 : Math.min(2.2, 1.4 + stage * .09 + (raid.calls - 1) * .15) * (near ? .6 : 1);
  worm.a += clamp(diff, near ? -.075 : -.05, near ? .075 : .05) + Math.sin(tick * .11) * .018; worm.x = clamp(worm.x + Math.cos(worm.a) * sp, 8, W - 8); worm.y = Math.max(top - 6, worm.y + Math.sin(worm.a) * sp);
  if (worm.flee > 40 && (dp > 380 || worm.y > H + 60 || worm.flee > 420)) { worm.on = false; worm.rest = egg ? 360 : 700 - depth * 70; noise = egg ? 70 : 25; P = me; return; }
  let q = { x: worm.x, y: worm.y };
  for (const s of worm.seg) { const dx = s.x - q.x, dy = s.y - q.y, d = Math.hypot(dx, dy) || 1; if (d > 8) { s.x = q.x + dx / d * 8; s.y = q.y + dy / d * 8; } q = s; }
  gnaw();
  if (tick % 7 === 0 && dp < 200) for (let k = 0; k < 4; k++) { // 가까이 오면 천장에서 흙이 떨어진다
    const X = clamp((px + (R() - .5) * 170) | 0, 4, W - 5); let Y = clamp(py | 0, 6, H - 6), u = 0; while (u++ < 60 && Y > 5 && !SOLID[m[Y * W + X]]) Y--;
    if (SOLID[m[Y * W + X]] && !SOLID[m[(Y + 1) * W + X]]) toss(X, Y + 1, 0, 0, SAND, true);
  }
  if (worm.flee) { P = me; return; }
  // 길에 놓인 보물을 삼킨다. 부수기 전에는 돌아오지 않는다
  if (!ally) for (let k = loot.length - 1; k >= 0; k--) {
    const t = loot[k]; if (t.name === 'egg' || Math.hypot(t.x + t.k.w / 2 - worm.x, t.y + t.k.h / 2 - worm.y) > MAW + 3) continue;
    if (t.keep || t.price || t.mate != null || holders(t).length) { t.vx += Math.cos(worm.a) * 1.2; t.vy -= .9; continue; }
    loot.splice(k, 1); if (t.thief) { t.thief.load = null; t.thief = null; } worm.gut.push(t); pop(worm.x, worm.y - 16, '-' + won(t.v), '#cf5a4e', true); sfx.shatter();
  }
  if (egg && !ally && Math.hypot(egg.x + 5 - worm.x, egg.y + 6 - worm.y) < MAW + 3) { loot.splice(loot.indexOf(egg), 1); worm.flee = 1; sfx.roar(); P = me; return; } // 알을 되찾으면 돌아간다
  // 한 번 물고도 멈추지 않는다. 두 번 물면 돌아간다
  if (!ally && !P.dead && !P.inv && !worm.bite && dp < MAW + 2) { worm.bite = 130; P.held = null; P.in.grab = 0; P.vx = Math.cos(worm.a) * 4.6; P.vy = -3.4; hurt(2, 'worm'); sfx.roar(); worm.over = 70; if (++worm.fed > 1) worm.flee = 1; } P = me;
}
// 천공기가 가까울수록 커지는 심장 소리
const hum = () => sfx.danger(mode === 'play' && worm.on && !worm.flee ? clamp(1.15 - Math.hypot(me.x + 3 - worm.x, me.y + 5 - worm.y) / 260, .12, 1) : 0);

// ---------- 감지기, 집게 기계, 회수 드론: 조용하면 꺼져 있다 ----------
const slimes = [], bats = [];
function spawnMobs() {
  slimes.length = bats.length = 0; const th = now, far = (x, y) => Math.hypot(x - start.x, y - start.y) > 130 && !inHall(y); let n = 0;
  const floorY = (x, y, w, h) => !hits(x, y, w, h) && hits(x, y + 1, w, h), roofY = (x, y, w, h) => !hits(x, y, w, h) && hits(x, y - 1, w, h);
  const mob = (x, y, c, hang) => ({ x, y, vx: 0, vy: 0, c, hp: hang ? 14 : 28, hop: rnd(60), hit: 0, sq: 0, awake: !hang && R() < [0, 0, .08, .16, .3, .4, .45][depth], spider: hang, hang });
  for (let k = 0; k < 60000 && n < th.slimes; k++) { const x = 10 + rnd(W - 24), y = 10 + rnd(H - 24); if (floorY(x, y, 8, 6) && far(x, y) && !inShop(x, y)) { slimes.push(mob(x, y, th.slime[rnd(th.slime.length)], false)); n++; } }
  for (let k = 0, q = 0; k < 60000 && q < th.beetles; k++) { const x = 10 + rnd(W - 24), y = 10 + rnd(H - 24); if (floorY(x, y, 8, 6) && far(x, y) && !inShop(x, y)) { slimes.push(Object.assign(mob(x, y, STONE, false), { beetle: true, flip: 0, dir: R() < .5 ? 1 : -1, hp: 60 })); q++; } }
  for (let k = 0, q = 0; k < 60000 && q < th.spiders; k++) { const x = 10 + rnd(W - 24), y = 10 + rnd(H - 24); if (roofY(x, y, 8, 6) && far(x, y) && !hits(x, y + 24, 8, 6)) { slimes.push(mob(x, y, STONE, true)); q++; } }
  for (let k = 0; k < 60000 && bats.length < th.bats; k++) { const x = 10 + rnd(W - 24), y = 10 + rnd(H - 24); if (roofY(x, y, 7, 5) && far(x, y) && !inShop(x, y)) bats.push({ x, y, vx: 0, vy: 0, hp: 8, awake: false, load: null, cd: 0, turn: R() * 6 }); }
}
// 위에서 떨어지며 밟으면 다치지 않고 튀어 오른다
function stomp(o, w, h) {
  if (P.dead || P.fell < .7 || P.y + 11 > o.y + h * .75 || !overlap(P, 6, 12, o, w, h)) return false;
  if (has('drum')) shock(o.x + w / 2, o.y + h, 48, 24);
  o.hp -= 30 * might(); o.hit = 8; o.awake = true; P.vy = P.in.u ? -3.3 : -2.5; P.fell = 0; P.drop = 0; P.inv = Math.max(P.inv, 12); stop = 3; P.shake = Math.max(P.shake, 3); sfx.stomp(); return true;
}
function stepMobs() {
  const loud = (o, r) => Math.hypot(ear.x - o.x, ear.y - o.y) < r * (.4 + noise / 60) && noise > 14 && !has('bell') && !(P.held && P.held.name === 'musicbox');
  for (let k = slimes.length - 1; k >= 0; k--) {
    const s = slimes[k]; whom(s.x, s.y); const scared = !!P.held && P.held.name === 'skull', lure = ringing(s.x, s.y, 190), dx = (lure ? lure.x : P.x) - s.x, dy = (lure ? lure.y : P.y) - s.y, d = Math.hypot(dx, dy); if (d > 260) continue;
    if (s.hang) { // 거미는 바로 밑을 지나가면 떨어진다
      if (s.hp > 0 && !(!scared && Math.abs(dx + 1) < 13 && dy > 0 && dy < 115 && !P.dead) && hits(s.x, s.y - 1, 8, 6)) continue; s.hang = false; s.awake = true; s.hop = 8; sfx.screech();
    }
    if (!s.awake && (d < 22 || (tick % 30 === 0 && loud(s, 75)))) s.awake = true;
    if (s.hit > 0) s.hit--;
    const t = touching(s, 8, 6); s.vy += t.liquid > 20 ? .03 : .15; if (t.liquid > 20) s.vy *= .92;
    if (s.c !== LAVA) s.hp -= t[LAVA] * .12 + t[FIRE] * .1; else s.hp -= t[WATER] * .1; if (s.c !== ACID) s.hp -= t[ACID] * .06;
    const was = s.ground; unbury(s, 8, 6); move(s, 8, 6, 2); if (s.ground && !was) s.sq = 6; if (s.sq > 0) s.sq--;
    if (s.ground) { s.vx *= .7; if (s.awake && !s.beetle && --s.hop <= 0 && !P.dead) { s.hop = s.spider ? 18 + rnd(24) : 35 + rnd(50); s.vy = -2.4 - R(); s.vx = (d < 150 ? Math.sign(dx) * (scared ? -1.5 : 1) : R() < .5 ? 1 : -1) * (1 + R()); } }
    if (s.beetle) stepBeetle(s, dx, dy, d); else if (!stomp(s, 8, 6) && !P.dead && !P.inv && s.awake && overlap(P, 6, 11, s, 8, 6)) { hurt(1, s.spider ? 'spider' : 'slime'); P.vx = Math.sign(dx || 1) * 3; P.vy = -2.2; }
    if (s.hp <= 0) {
      for (let q = 0; q < 60; q++) toss(s.x + R() * 8, s.y + R() * 6, (R() - .5) * 4, -R() * 3.5, s.c, s.spider);
      for (let q = 0; q < 4; q++) toss(s.x + 4, s.y + 2, (R() - .5) * 3, -2 - R() * 2, GOLD);
      sfx.splat(); onKill(); slimes.splice(k, 1); if (s.c === POWDER) booms.push((s.y | 0) * W + (s.x | 0));
    }
  }
  for (let k = bats.length - 1; k >= 0; k--) {
    const b = bats[k]; whom(b.x, b.y); const scared = !!P.held && P.held.name === 'skull', d = Math.hypot(P.x - b.x, P.y - b.y); if (d > 330) { if (b.load) { b.load.thief = null; b.load = null; } continue; }
    if (b.awake) stomp(b, 7, 5);
    if (b.hp <= 0) { if (b.load) b.load.thief = null; sfx.screech(); for (let q = 0; q < 5; q++) toss(b.x + 3, b.y + 2, (R() - .5) * 3, -R() * 3, GOLD); onKill(); bats.splice(k, 1); continue; }
    if (b.gun) { stepGunner(b); continue; }
    if (!b.awake) { if (d < 26 || (tick % 30 === 0 && loud(b, 85))) { b.awake = true; sfx.screech(); } continue; }
    if (b.cd > 0) b.cd--; b.turn += .13;
    let tx = P.x, ty = P.y - 4; if (scared && d < 130) { tx = b.x * 2 - P.x; ty = b.y * 2 - P.y; } const lure = ringing(b.x, b.y, 190); if (lure) { tx = lure.x; ty = lure.y - 6; }
    if (b.load && (holders(b.load).length || b.load.v <= 0 || !loot.includes(b.load))) b.load = null;
    if (b.load) { const t = b.load; tx = b.x + (b.x - P.x) * 2; ty = b.y - 30; t.vx = b.x + 3.5 - t.x - t.k.w / 2; t.vy = b.y + 5 - t.y - .17; t.vx = clamp(t.vx, -2, 2); t.vy = clamp(t.vy, -2, 2); if (Math.hypot(t.x - b.x, t.y - b.y) > 24) { t.thief = null; b.load = null; b.cd = 120; } }
    else {
      const t = loot.find(o => !holders(o).length && !o.thief && o.moved && !o.keep && o.k.mass < 2 && !inExit(o.x, o.y) && Math.hypot(o.x - b.x, o.y - b.y) < 150);
      if (t && !b.cd) { tx = t.x + t.k.w / 2; ty = t.y - 3; if (Math.hypot(tx - b.x - 3, ty - b.y) < 7) { b.load = t; t.thief = b; sfx.screech(); } }
      else if (!P.dead && !P.inv && overlap(P, 6, 11, b, 7, 5)) { hurt(1, 'bat'); b.cd = 60; b.vx = -b.vx * 2; b.vy = -2; }
      else if (b.cd) { tx = b.x + Math.cos(b.turn) * 40; ty = b.y - 10; }
    }
    const l = Math.hypot(tx - b.x, ty - b.y) || 1; b.vx += (tx - b.x) / l * .08 + Math.cos(b.turn) * .05; b.vy += (ty - b.y) / l * .08 + Math.sin(b.turn * 1.7) * .09;
    const s = Math.hypot(b.vx, b.vy), cap = b.load ? 1.05 : 1.6; if (s > cap) { b.vx *= cap / s; b.vy *= cap / s; }
    const vx = b.vx, vy = b.vy; unbury(b, 7, 5); move(b, 7, 5, 1); if (b.vx === 0) { b.vx = -vx * .6; b.vy += R() - .6; } if (b.vy === 0) { b.vy = -vy * .6; b.vx += R() - .5; }
  }
  P = me;
}

// ---------- 판의 흐름 ----------
function startStage() {
  if (lesson.on) buildLesson(); else if (depth) { generate(stage); fillRooms(); spawnMobs(); placeGims(); placeSuns(); placeDecor(); openShop(); placeFoe(); placeSmith(); flockRest = 0; resetRaid(); } else { buildHub(); foe.on = smith.on = false; } if (kit.out) { kit.out = false; kit.tool = ''; } rings.length = 0; banner = null;
  for (const p of team) if (p.carry) { if (!loot.includes(p.carry)) loot.push(Object.assign(p.carry, { x: start.x + 9 - p.n * 14, y: start.y - p.carry.k.h, vx: 0, vy: 0, sell: 0, sale: false, ang: 0, av: 0 })); p.carry = null; }
  clearArms(); clearReal(); parts.length = bombs.length = pops.length = booms.length = arrows.length = 0; noise = 0; stageT = 0; warden.on = false; worm.on = false; worm.rest = worm.wake = 0; ear.lock = 0; killer = ''; lost = 0;
  for (const p of team) { const side = p.n ? [9, -9, 6, -6, 0].find(o => !hits(start.x - 3 + o, start.y - 12, 6, 11)) || 0 : 0; Object.assign(p, { x: start.x - 3 + side, y: start.y - 12, vx: 0, vy: 0, dead: 0, body: null, held: null, bombCd: 0, roll: 0, rest: 0, edge: 0, inv: 60, fuel: maxFuel(), burn: 0, drop: 0, fell: 0, heat: 0, jam: 0, grind: 0, climb: null, hook: null, leapt: false }); p.tap.u = p.tap.use = 0; }
  touch.move.id = touch.aim.id = touch.grab = touch.use = -1; touch.aim.on = false; stop = 0;
  for (const k in input) if (k !== 'mx' && k !== 'my') input[k] = 0;
  cam.x = clamp(P.x - VW / 2, 0, W - VW - 2); cam.y = clamp(depth ? P.y - VH / 2 : hubEye(), 0, H - VH - 2); if (role === 'host') sendStage();
}
// 지나온 구역, 화나게 한 주인, 판 보물. from 은 개발용: 그 구역부터 시작하고 기록을 남기지 않는다
let runFrom = 1; const trail = [], robbed = new Set(), hauled = [], PRELUDE = { 0: [], 1: [], 2: [1], 3: [1], 6: [1, 2], 4: [1, 3, 6], 5: [1, 3, 6, 4] };
// 0 은 로비다
function newRun(from = 1, gear = null) {
  if (from && role === 'solo' && net.wire) quitNet();
  lift.on = false; lesson.on = lesson.next; lesson.next = false; const past = PRELUDE[from]; runFrom = from; P = me; trail.length = hauled.length = runT = 0; robbed.clear(); trail.push(...past, ...from ? [from] : []); depth = trail.length; stage = from || 1; bounty = 1;
  money = shownMoney = 260 * past.length; total = 0; bombCount = 0; for (const p of team) { p.hp = 4; p.carry = null; } relics.clear(); resetKit(); refresh(); kills = wanted = 0; for (const _ of past) relics.add(pickRelic()); relics.delete('heartpack'); refresh(); trial = gear; if (gear) Object.assign(kit, { tool: gear.tool, load: gear.load && { ...gear.load } }); startStage(); if (gear) placeTrial(); setMode('play');
}
function setMode(v) { mode = v; modeT = 0; sfx.danger(0); }
function saveBest() { if (runFrom === 1 && total > record) { record = total; try { localStorage.setItem(bestKey(), record); } catch { /* 저장소를 못 쓰는 환경 */ } } }
// 든 채로 승강기를 타면 다음 맵까지 가져간다. 쓰러진 친구는 다음 층에서 일어나고, 데려가면 더 건강하다
function depart(door) {
  if (lesson.on) { endLesson(); return; }
  if (!depth) { if (door.trial) newRun(door.to, { tool: kit.tool, load: kit.load }); else newRun(1); return; }
  for (const p of team) if (p.body) p.hp = holders(p.body).length ? 3 : 1;
  for (const p of team) p.carry = p.held && p.held.mate == null && !team.some(q => q.carry === p.held) ? p.held : null;
  for (const p of team) p.held = null;
  if (!door.to) { let lull = false; for (const p of team) { const t = p.carry; p.carry = null; if (!t || t.keep) continue; if (t.name === 'musicbox') lull = true; else { hauled.push(t.name); money += t.v; total += t.v; } } saveBest(); finish(lull ? 'lullaby' : robbed.size ? 'chase' : 'dawn'); return; }
  if (door.quiet) { for (const p of team) if (p.hp < 4) p.hp++; bounty = 1; } else bounty = 1.3; if (!robbed.has(stage) && wanted) wanted--; depth++; stage = door.to; trail.push(stage); startStage(); setMode('play');
}
function endRun() { saveBest(); setMode('over'); }
function click() {
  if (covered()) { tapUI(); return; }
  if (mode === 'win' && modeT < scene.done) { if (role !== 'guest') modeT = scene.done; return; }
  if (mode === 'title' && dev && pickStage()) { newRun(pickStage()); return; } if (listName()) menuClick();
}

// ---------- 조작 ----------
// 개발용: 내 컴퓨터에서 열었을 때만 주소 끝의 #dev 나 F2 로 켠다. 1~6 은 구역, 7~9 는 엔딩으로 바로 간다
const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname); let dev = LOCAL && location.hash === '#dev';
function devKey(e) {
  if (!LOCAL) return false; if (e.code === 'F2') { dev = !dev; if (inHub() && mode === 'play' && role === 'solo') newRun(0); return true; } const k = dev && /^Digit[1-9]$/.test(e.code) ? +e.code[5] : 0; if (!k) return false;
  if (k < 7) newRun(k); else { newRun(5); trail.splice(0, 9, 1, 2, 4, 3, 5); hauled.push('vase', 'crown', 'chest', 'sun', 'skull', 'idol', 'egg', 'moai', 'crown', 'vase'); robbed.add(2).add(4); total = 5200; finish(ENDS[k - 7]); } return true;
}
const press = k => { if (k === 'use' && !nearExit()) { const s = spotAt(me); if (s) { sfx.tick(); s.open(); return; } } me.tap[k] = 8; if (role === 'guest') knock(k); };
const KEY = { KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', KeyW: 'u', ArrowUp: 'u', Space: 'u', KeyE: 'use', ShiftLeft: 'roll', ShiftRight: 'roll', KeyS: 'roll', ArrowDown: 'roll' };
addEventListener('keydown', e => { if (lobby.open) return; sfx.start(); if (covered()) { e.preventDefault(); keyUI(e.code); return; } if (role !== 'guest' && devKey(e)) { e.preventDefault(); return; } if (e.code === 'Escape' && mode === 'play') { openMenu('pause'); return; }
  if (mode !== 'play') { if (mode === 'win' && modeT < scene.done && (e.code === 'Space' || e.code === 'Enter')) click(); else if (menuKey(e.code)) e.preventDefault(); return; }
  const k = KEY[e.code]; if (!k) return; e.preventDefault(); input[k] = 1; if (!e.repeat && k in me.tap) press(k); });
addEventListener('keyup', e => { if (KEY[e.code]) input[KEY[e.code]] = 0; });
addEventListener('blur', () => { for (const k of ['l', 'r', 'u', 'dig', 'grab', 'use']) input[k] = 0; });
const point = e => { input.mx = e.clientX / innerWidth; input.my = e.clientY / innerHeight; };
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { point(e); if (e.movementX || e.movementY) touch.on = false; } });
addEventListener('mousedown', e => {
  if (touch.on || lobby.open) return; sfx.start(); point(e);
  if (mode !== 'play' || covered()) { if (e.button === 0) click(); return; }
  if (e.button === 0) input.dig = 1; if (e.button === 2) input.grab = 1;
});
addEventListener('mouseup', e => { if (touch.on) return; if (e.button === 0) input.dig = 0; if (e.button === 2) input.grab = 0; });
addEventListener('contextmenu', e => e.preventDefault());

// ---------- 엄지 조작: 왼쪽은 이동과 날기, 오른쪽은 조준과 파기 ----------
const touch = { on: matchMedia('(pointer: coarse)').matches, move: { id: -1, x: 0, y: 0, ox: 0, oy: 0 }, aim: { id: -1, on: false, x: 1, y: 0, k: 0, ox: 0, oy: 0 }, grab: -1, use: -1, menu: -1 };
const buzz = ms => { if (opt.buzz && P === me && touch.on && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(ms); };
const portrait = () => touch.on && innerHeight > innerWidth;
// 화면 좌표는 짧은 변을 기준으로 한 CSS 픽셀
function pads() {
  const s = Math.min(innerWidth, innerHeight), r = s * .15, e = Math.max(22, innerWidth * .035);
  return { r, move: [e + r * 1.15, innerHeight - r * 1.45], aim: [innerWidth - e - r * 1.15, innerHeight - r * 1.45], grab: [innerWidth - e - r * 3.25, innerHeight - r * .95, r * .62], use: [innerWidth - e - r * .75, innerHeight - r * 3.55, r * .5], roll: [innerWidth - e - r * 2.75, innerHeight - r * 2.75, r * .56] };
}
const inside = (b, x, y) => Math.hypot(x - b[0], y - b[1]) < b[2] * 1.3;
function goFull() {
  const el = document.documentElement; if (document.fullscreenElement || !el.requestFullscreen) return;
  el.requestFullscreen().then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape')).catch(() => { /* 전체 화면을 막은 환경에서는 그대로 진행 */ });
}
function stick(s, x, y, r) { let dx = x - s.ox, dy = y - s.oy; const d = Math.hypot(dx, dy) || 1; if (d > r) { s.ox += dx / d * (d - r); s.oy += dy / d * (d - r); dx *= r / d; dy *= r / d; } return [dx / r, dy / r]; }
function touchMove(t) {
  const r = pads().r, { move: v, aim: a } = touch;
  if (t.identifier === v.id) { [v.x, v.y] = stick(v, t.clientX, t.clientY, r); input.l = v.x < -.28 ? 1 : 0; input.r = v.x > .28 ? 1 : 0; const up = v.y < -.42 ? 1 : 0; if (up && !input.u) press('u'); input.u = up; }
  if (t.identifier === a.id) {
    const [x, y] = stick(a, t.clientX, t.clientY, r), k = Math.hypot(x, y); a.k = k; a.on = k > .25; if (a.on) { a.x = x / k; a.y = y / k; }
    // 보물을 들고 있을 때는 끝까지 밀어야 판다
    input.dig = k > (P.held ? .9 : .35) ? 1 : 0;
  }
}
function touchEnd(id) {
  if (id === touch.move.id) { touch.move.id = -1; touch.move.x = touch.move.y = 0; input.l = input.r = input.u = 0; }
  if (id === touch.aim.id) { touch.aim.id = -1; touch.aim.on = false; touch.aim.k = 0; input.dig = 0; }
  if (id === touch.grab) touch.grab = -1; if (id === touch.use) { touch.use = -1; input.use = 0; }
}
addEventListener('touchstart', e => {
  if (lobby.open) return;
  e.preventDefault(); touch.on = true; sfx.start(); if (portrait()) return; const p = pads();
  for (const t of e.changedTouches) {
    const x = t.clientX, y = t.clientY;
    if (mode !== 'play' || covered()) { touch.menu = t.identifier; input.mx = x / innerWidth; input.my = y / innerHeight; return; }
    { const b = pauseSpot(), X = x * DPR, Y = y * DPR; if (X > b.x && Y < b.y + b.h) { openMenu('pause'); return; } }
    if (inside(p.grab, x, y)) { touch.grab = t.identifier; if (P.held) input.grab = 0; else { input.grab = 1; if (role === 'guest') { touch.wait = 40; if (!reach() && !gapAt()) { input.grab = 0; sfx.no(); } } else tryGrab(); if (P.held || P.rip) buzz(15); else if (role !== 'guest') { input.grab = 0; sfx.no(); } } }
    else if (inside(p.use, x, y)) { touch.use = t.identifier; press('use'); }
    else if (inside(p.roll, x, y)) press('roll');
    else if (x < innerWidth * .45) { if (touch.move.id < 0) Object.assign(touch.move, { id: t.identifier, ox: x, oy: y }); }
    else if (touch.aim.id < 0) Object.assign(touch.aim, { id: t.identifier, ox: x, oy: y });
  }
}, { passive: false });
addEventListener('touchmove', e => { if (lobby.open) return; e.preventDefault(); for (const t of e.changedTouches) touchMove(t); }, { passive: false });
for (const n of ['touchend', 'touchcancel']) addEventListener(n, e => { if (lobby.open) return; if (e.cancelable) e.preventDefault(); for (const t of e.changedTouches) {
    touchEnd(t.identifier); if (t.identifier !== touch.menu) continue;
    // 소리와 전체 화면은 손을 뗄 때만 허락된다
    touch.menu = -1; if (n === 'touchend' && (mode !== 'play' || covered())) { point(t); if (mode === 'title') goFull(); click(); }
  } sfx.start(); }, { passive: false });

// ---------- 한 틱 ----------
function steer() {
  if (touch.on && mode === 'play' && !covered()) { if (!P.held && touch.grab < 0 && !(touch.wait > 0)) input.grab = 0; const a = touch.aim; input.mx = .5 + (a.on ? a.x * .38 : P.face * .12); input.my = .5 + (a.on ? a.y * .38 : 0); }
}
function step() {
  if (role === 'solo' && (portrait() || menu.on && mode === 'play')) return; if (role === 'guest') { stepGuest(); return; } if (role === 'host') hearGuest();
  if (stop > 0) { stop--; if (role === 'solo') return; }
  if (lift.on) { stepLift(); return; }
  if (mode === 'play' && stepCine()) return;
  steer();
  tick++; modeT++; shownMoney += (money - shownMoney) * .15; if (Math.abs(money - shownMoney) < 1) shownMoney = money;
  if (mode === 'win') { stepScene(); return; } if (mode === 'over') { hum(); stepParts(); fade(); calm(); return; }
  if (mode === 'play') { stageT++; runT++; const was = depth; everyone(() => { if (depth === was) stepPlayer(); }); if (mode !== 'play') return; if (team.length > 1 && team.every(p => p.dead) && ++lost > 80) { endRun(); return; } stepTraps(); stepGims(); stepClock(); stepLoot(); stepArms(); if (depth) { stepOffer(); stepMobs(); stepKeeper(); stepWorm(); stepFoe(); stepSmith(); stepFlock(); stepRaid(); stepWarden(); stepLesson(); } if (full('boom') && noise > 45 && tick % 80 === 0) everyone(() => { if (!P.dead) shock(P.x + 3, P.y + 5, 62, 26); }); }
  hum(); stepParts(); stepReal(); fade(); follow();
  simulate(role === 'host' ? [...eyes(), theirView()] : eyes());
  for (const j of booms.splice(0)) explode(j % W, j / W | 0, 11);
  calm();
}
function fade() {
  for (let k = rings.length - 1; k >= 0; k--) if (++rings[k].t > 18) rings.splice(k, 1); if (banner && ++banner.t > 130) banner = null;
  for (let k = pops.length - 1; k >= 0; k--) if (++pops[k].t > 70) pops.splice(k, 1);
}
// 거신과 싸우는 동안은 물러서서 홀 전체를 담는다
let afar = false; function pullBack() { const o = smith.on ? smith : foe, on = !!depth && o.on && o.met && (o.state === 'awake' || o.dying > 0) && Math.abs(o.x - me.x) < 520 && me.y > hall.top - 20; if (on === afar || on && mode !== 'play') return; const x = cam.x + VW / 2, y = cam.y + VH; afar = on; resize(); cam.x = clamp(x - VW / 2, 0, W - VW - 2); cam.y = clamp(y - VH, 0, H - VH - 2); }
function follow() {
  pullBack(); const titan = depth && [smith, foe].find(b => b.on && b.state === 'awake' && Math.abs(b.x - P.x) < (afar ? 520 : 240) && Math.abs(b.y - P.y) < 200), far = cine.hold && cine.t > 0; let tx = far ? cine.x - VW / 2 : P.x + 3 - VW / 2 + (input.mx - .5) * (titan ? 50 : 90) + (titan ? clamp((titan.x + 14 - P.x) * .4, -70, 70) : 0), ty = far ? cine.y - VH / 2 : depth ? P.y + 5 - VH / 2 + (input.my - .5) * (titan ? 60 : 120) - (titan ? 44 : 0) : hubEye();
  if (afar && titan) { tx = P.x + 3 - VW / 2 + (input.mx - .5) * 30 + clamp((titan.x + TW / 2 - P.x) * .5, -VW * .3, VW * .3); ty = Math.min(hall.floor - VH * .86, P.y - VH * .22); }
  cam.x = clamp(cam.x + (tx - cam.x) * .12, 0, W - VW - 2); cam.y = clamp(cam.y + (ty - cam.y) * .12, 0, H - VH - 2);
}
// 알갱이가 움직이는 둘레
const eyes = () => [[Math.max(3, (cam.x | 0) - 70), Math.max(2, (cam.y | 0) - 70), Math.min(W - 3, (cam.x | 0) + VW + 70), Math.min(H - 3, (cam.y | 0) + VH + 70)]];
function calm() { for (const p of team) { p.shake *= .86; p.flash *= .82; for (const q of team) if (q !== p && Math.hypot(p.x - q.x, p.y - q.y) < 170) q.shake = Math.max(q.shake, p.shake * .6); } }
