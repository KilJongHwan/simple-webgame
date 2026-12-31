'use strict';
// ---------- 함정: 소리를 듣는 도시의 보안 장치 ----------
// grav 중력 압착기(발판을 밟으면 위의 공기가 무너진다), rail 추적 레일건(훑는 빛에 걸리거나 소리가 나면 겨눈다), gate 절단 광선문(켜졌다 꺼진다)
// 평소에는 졸고 있어 느리다. 가까운 곳에서 큰 소리가 나면 stageT 가 up 에 닿을 때까지 깨어 빨라진다
// t: 움직인 틱(0 은 대기), n: 이번 예고의 길이(광선문은 이번 바퀴에 깨어 있었는가), o: 랜스가 채운 과부하. 다 차면 꺼진다
const GRAV = { w: 24, calm: 32, keen: 15, rest: 190, tall: 34, fall: 5 }, RAIL = { calm: 44, keen: 28, fix: 11, rest: 230, see: 130, far: 230, deep: 14, wide: .5, turn: .8 }, GATE = { lap: 150, warn: 16, calm: 82, keen: 52 }, FULL_LOAD = 45;
const shots = [];
const burnt = t => t.o >= FULL_LOAD, roused = t => !burnt(t) && t.up > stageT, stalled = t => stageT - t.z < 3;
const gatePhase = t => (stageT + t.s) % GATE.lap, gateOff = t => t.n ? GATE.keen : GATE.calm, gateOn = t => !burnt(t) && gatePhase(t) >= gateOff(t) + GATE.warn;
const railDir = t => [t.s * Math.cos(t.a), Math.sin(t.a)], railEye = t => [t.x + t.s * 5, t.y];
// 선분에서 떨어진 거리, 선분이 네모를 지나는가
const offLine = (l, x, y) => { const u = clamp((x - l.x) * l.dx + (y - l.y) * l.dy, 0, l.l); return Math.hypot(l.x + l.dx * u - x, l.y + l.dy * u - y); };
function crosses(x, y, dx, dy, len, o, w, h, r = 0) {
  let a = 0, b = len; for (const [p, d, lo, hi] of [[x, dx, o.x - r, o.x + w + r], [y, dy, o.y - r, o.y + h + r]]) { if (Math.abs(d) < 1e-6) { if (p < lo || p > hi) return false; continue; } let u = (lo - p) / d, v = (hi - p) / d; if (u > v) [u, v] = [v, u]; a = Math.max(a, u); b = Math.min(b, v); if (a > b) return false; } return true;
}
const clearRun = (x, y, dx, dy, far) => { let u = 0; while (u < far && !SOLID[m[(y + dy * u | 0) * W + (x + dx * u | 0)]]) u++; return u; };
const railLine = t => { const [x, y] = railEye(t), [dx, dy] = railDir(t); return clearRun(x, y, dx, dy, RAIL.see); };

// ---------- 놓기 ----------
function columnClear(t) { for (let y = t.y + 3; y < t.y + t.w - 3; y++) for (const u of [-3, 0, 3]) if (!airAt(t.x + u, y)) return false; return true; }
const rooted = t => t.kind === 'grav' ? [3, 9, 15, 21].filter(u => SOLID[m[(t.y + 1) * W + t.x + u]]).length > 1 : t.kind === 'rail' ? !!SOLID[m[t.y * W + t.x - t.s * 3]] : [-3, 0, 3].some(u => SOLID[m[(t.y - 2) * W + t.x + u]]) && [-3, 0, 3].some(u => SOLID[m[(t.y + t.w + 1) * W + t.x + u]]);
function placeTraps(th, safe) {
  const far = (x, y) => safe.every(q => Math.hypot(q.x - x, q.y - y) > 95) && rooms.every(q => Math.hypot(q.x - x, q.y - y) > 26), apart = (kind, x, y, r) => traps.every(t => t.kind !== kind || Math.hypot(t.x - x, t.y - y) >= r), add = o => { traps.push({ t: 0, n: 0, o: 0, a: 0, up: -1, z: -9, ...o }); n++; }; let n = 0;
  for (let k = 0; k < 6000 && n < th.gravs; k++) {
    const x = 12 + rnd(W - 48), y = 20 + rnd(H - 50); if (!airAt(x, y)) continue;
    const f = floorAt(x, y); if (!far(x, f) || f - y < 10 || f > H - 10 || isLiquid(m[(f - 1) * W + x])) continue;
    let ok = true; for (let u = 0; u < GRAV.w && ok; u++) ok = SOLID[m[f * W + x + u]] + SOLID[m[(f + 1) * W + x + u]] > 0 && !SOLID[m[(f - 3) * W + x + u]] && !SOLID[m[(f - 14) * W + x + u]];
    // 뛰어넘을 틈이 없는 굴이나, 보이지 않는 구멍 바로 아래에는 두지 않는다
    for (let u = -8; u <= GRAV.w + 8 && ok; u += 4) { let up = 4; while (up < 85 && !SOLID[m[(f - up) * W + x + u]] && f - up > 4) up++; ok = up < 85 && up > 34; }
    if (!ok || !apart('grav', x, f, 60)) continue;
    slab(x, x + GRAV.w, f - 3, f, EMPTY); slab(x, x + GRAV.w, f, f + 3, BRICK); add({ kind: 'grav', x, y: f, w: GRAV.w });
  }
  n = 0; for (let k = 0; k < 8000 && n < th.rails; k++) {
    const y = 20 + rnd(H - 40); let x = 12 + rnd(W - 24); const s = R() < .5 ? 1 : -1; if (!airAt(x, y) || isLiquid(m[y * W + x])) continue;
    while (x > 10 && x < W - 10 && airAt(x, y)) x -= s;
    const f = floorAt(x + s * 8, y); let len = 0; while (len < 130 && airAt(x + s * (len + 1), y)) len++;
    if (len < 45 || f - y > 30 || f - y < 9 || !far(x, y) || x < 14 || x > W - 14 || !apart('rail', x, y, 80)) continue;
    const l = s > 0 ? x - 6 : x; slab(l, l + 7, y - 5, y + 6, BRICK); add({ kind: 'rail', x, y, s });
  }
  n = 0; for (let k = 0; k < 14000 && n < th.gates; k++) {
    const x = 40 + rnd(W - 80), y = 24 + rnd(H - 60); if (!airAt(x, y)) continue; let c = y; while (c > 8 && airAt(x, c - 1)) c--; const f = floorAt(x, y), h = f - c;
    if (h < 26 || h > 74 || f > H - 10 || isLiquid(m[(f - 1) * W + x]) || !far(x, f) || !far(x, c) || traps.some(t => Math.hypot(t.x - x, t.y - f) < 46) || !apart('gate', x, c, 90)) continue;
    const t = { kind: 'gate', x, y: c, w: h, s: rnd(GATE.lap) }; if (!columnClear(t) || [-16, 16].some(u => !airAt(x + u, f - 9))) continue;
    slab(x - 6, x + 7, c - 4, c, BRICK); slab(x - 6, x + 7, f - 2, f, EMPTY); slab(x - 6, x + 7, f, f + 4, BRICK); add(t);
  }
}
// 압착기 양옆에 뛰어오르고 내려설 자리가 있는가
const banked = t => [-13, -6, t.w + 6, t.w + 13].every(u => { let y = t.y - 9; const x = t.x + u; if (!airAt(x, y)) return false; while (y < t.y + 9 && airAt(x, y)) y++; return y < t.y + 9; });
// 땅을 다 만든 뒤에 추린다: 붙은 벽이 사라졌거나, 광선이 막히거나, 압착기가 발판을 다 차지하거나, 안내하는 길이 압착기 위로 뛰어내리게 하는 것
function pruneTraps() {
  const drops = t => exits.some(e => (e.way || []).some(p => p.x > t.x - 6 && p.x < t.x + t.w + 6 && t.y - p.y > 18 && t.y - p.y < 85));
  traps = traps.filter(t => !(hall.on && inHall(t.y)) && rooted(t) && (t.kind !== 'gate' || columnClear(t)) && (t.kind !== 'grav' || banked(t) && !drops(t)));
}

// ---------- 움직임 ----------
const mid = t => t.kind === 'grav' ? [t.x + t.w / 2, t.y - 3] : t.kind === 'gate' ? [t.x, clamp(ear.y, t.y, t.y + t.w)] : [t.x, t.y];
const audible = () => ear.age < 4 && noise > 8 && !has('bell') && !(me.held && me.held.name === 'musicbox');
function listen(t) { if (!audible()) return; const [x, y] = mid(t); if (Math.hypot(ear.x - x, ear.y - y) > 45 + noise) return; if (!roused(t) && Math.hypot(x - P.x, y - P.y) < 170) sfx.tick(); if (t.up < stageT + 200) t.up = stageT + 240; }
function stepGrav(t) {
  const plate = { x: t.x + 7, y: t.y - 3 }, near = { x: t.x + 2, y: t.y - 5 }, field = { x: t.x + 1, y: t.y - GRAV.tall }, on = (o, w, h) => overlap(o, w, h, plate, t.w - 14, 4), inside = (o, w, h) => overlap(o, w, h, field, t.w - 2, GRAV.tall + 1), cx = t.x + t.w / 2;
  if (t.t > 0) {
    if (++t.t > t.n + GRAV.rest) { t.t = 0; sfx.tick(); return; } if (t.t < t.n) { if (tick % 3 === 0) toss(t.x + 2 + R() * (t.w - 4), t.y - 2, 0, -1.6 - R(), SMOKE, true); return; } if (t.t > t.n) return;
    sfx.slam(.8); makeNoise(9, cx, t.y, 80); ring({ x: cx, y: t.y - 2, r: 30, t: 0, c: '#b9c6e0' }); for (let k = 0; k < 16; k++) toss(cx + (R() - .5) * t.w, t.y - 2, (k & 1 ? 1 : -1) * (1.5 + R() * 3), -R() * 1.2, k % 3 ? SMOKE : SAND, true);
    everyone(() => { if (P.dead) return; if (Math.hypot(P.x - cx, P.y - t.y) < 90) P.shake = Math.max(P.shake, 5); if (!inside(P, 6, 11.5)) return; const was = P.hp; hurt(P.fell > 3.3 ? 99 : 2, 'grav'); if (P.hp < was) { P.vx = 0; P.vy = 5; P.hook = null; } });
    for (const o of [...slimes, ...bats]) if (inside(o, 8, 6)) o.hp = 0; for (const o of loot) if (o.mate == null && inside(o, o.k.w, o.k.h)) { o.vy = 4; damageLoot(o, .3 * o.k.frag); } return;
  }
  // 높은 데서 떨어지면 기다려 주지 않는다
  let fast = false, press = false; everyone(() => { if (P.dead || !overlap(P, 6, 11.5, near, t.w - 4, 6)) return; if (P.fell > 1.3) fast = true; else if (on(P, 6, 11.5)) press = true; });
  if (!press) press = slimes.some(s => s.awake && on(s, 8, 6)) || loot.some(o => o.moved && on(o, o.k.w, o.k.h)); if (!fast && !press) return; t.n = roused(t) ? GRAV.keen : GRAV.calm; t.t = fast ? t.n - 1 : 1; if (!fast) sfx.charge(t.n / 60);
}
function fireRail(t) {
  const [dx, dy] = railDir(t), [ex, ey] = railEye(t), x = ex + dx * 9, y = ey + dy * 9; let l = 0, deep = 0;
  // 벽을 뚫고 지나가며 가는 구멍을 남긴다. 벽돌은 뚫지 못한다
  for (; l < RAIL.far; l++) { const X = x + dx * l | 0, Y = y + dy * l | 0; if (X < 5 || Y < 5 || X > W - 6 || Y > H - 6) break; const c = m[Y * W + X]; if (!SOLID[c]) continue; if (c === BRICK || c === BEDROCK || ++deep > RAIL.deep) break; for (const u of [-1, 0, 1]) { const i = (Y + Math.round(dx * u)) * W + X - Math.round(dy * u); if (SOLID[m[i]] && m[i] !== BRICK && m[i] !== BEDROCK) put(i, EMPTY); } if (deep & 1) toss(X, Y, -dx * R() * 2, (R() - .5) * 2, c, true); }
  shots.push({ x, y, dx, dy, l, t: 0 }); sfx.laser(); sfx.block(); makeNoise(8, t.x, t.y, 80); for (let k = 0; k < 10; k++) toss(x + dx * l, y + dy * l, -dx * R() * 3 + (R() - .5) * 2, -dy * R() * 3 + (R() - .5) * 2, FIRE, true);
  const hit = (o, w, h) => crosses(x, y, dx, dy, l, o, w, h, 1);
  everyone(() => { if (P.dead || P.inv || !hit(P, 6, 11)) return; const was = P.hp; hurt(2, 'rail'); if (P.hp < was) { P.vx = Math.sign(dx) * 3; P.vy = -2; } });
  for (const o of [...slimes, ...bats]) if (hit(o, 8, 6)) o.hp = 0; for (const o of loot) if (o.moved && o.mate == null && hit(o, o.k.w, o.k.h)) { o.vx += dx * 2.5 / o.k.mass; damageLoot(o, .15 * o.k.frag); }
}
function stepRail(t) {
  const [x, y] = railEye(t), keen = roused(t), face = (X, Y, sp) => { t.a += clamp(clamp(Math.atan2(Y - y, Math.max(1, (X - x) * t.s)), -RAIL.turn, RAIL.turn) - t.a, -sp, sp); };
  if (t.t > 0) {
    if (++t.t > t.n) { if (t.t > t.n + RAIL.rest) { t.t = 0; sfx.tick(); } return; }
    if (t.t <= t.n - RAIL.fix) { const o = t.at; if (o) { const [w, h] = o.k && o.k.w ? [o.k.w, o.k.h] : o.in ? [6, 11] : [8, 6]; t.tx = o.x + w / 2; t.ty = o.y + h / 2; } else if (audible()) { t.tx = ear.x; t.ty = ear.y; } face(t.tx, t.ty, keen ? .1 : .06); } else if (t.t === t.n - RAIL.fix + 1) sfx.tick();
    if (t.t === t.n) fireRail(t); return;
  }
  const want = Math.sin(stageT * (keen ? .045 : .02) + t.x) * RAIL.wide; t.a += clamp(want - t.a, -.05, .05); const [dx, dy] = railDir(t), len = railLine(t), sees = (o, w, h) => crosses(x, y, dx, dy, len, o, w, h, 1);
  let o = team.find(p => !p.dead && sees(p, 6, 11)) || loot.find(q => q.moved && Math.hypot(q.vx, q.vy) > .5 && sees(q, q.k.w, q.k.h)) || slimes.find(q => q.awake && sees(q, 8, 6)) || null, lock = !!o;
  // 깨어 있으면 보지 않고도 소리가 난 자리를 겨눈다
  if (!lock && keen && audible() && (ear.x - x) * t.s > 8) { const d = Math.hypot(ear.x - x, ear.y - y) || 1; lock = d < RAIL.see && Math.abs(ear.y - y) < d * .7 && clearRun(x, y, (ear.x - x) / d, (ear.y - y) / d, d) > d - 10; if (lock) { t.tx = ear.x; t.ty = ear.y; } }
  if (lock) { t.at = o; t.t = 1; t.n = keen ? RAIL.keen : RAIL.calm; sfx.ding(); }
}
function stepGate(t) {
  const p = gatePhase(t), near = !P.dead && Math.hypot(t.x - P.x, clamp(P.y, t.y, t.y + t.w) - P.y) < 110; if (p === 0) t.n = roused(t) ? 1 : 0; if (near && p === gateOff(t)) sfx.charge(.3); if (near && p === gateOff(t) + GATE.warn) sfx.screech(); if (!gateOn(t)) return;
  const len = clearRun(t.x, t.y + 1, 0, 1, t.w), box = { x: t.x - 2, y: t.y }, cut = (o, w, h) => overlap(o, w, h, box, 4, len);
  everyone(() => { if (P.dead || P.inv || !cut(P, 6, 11)) return; const was = P.hp, s = P.x + 3 < t.x ? -1 : 1; hurt(2, 'gate'); if (P.hp < was) { P.vx = s * 3.6; P.vy = -1.8; for (let k = 0; k < 10; k++) toss(t.x, P.y + 5, s * R() * 4, (R() - .5) * 3, FIRE, true); } });
  for (const o of [...slimes, ...bats]) if (o.awake && cut(o, 8, 6)) o.hp = 0; for (const o of loot) if (o.moved && o.mate == null && !o.hit && cut(o, o.k.w, o.k.h)) { o.vx += Math.sign(o.x + o.k.w / 2 - t.x || 1) * 1.6 / o.k.mass; damageLoot(o, .12 * o.k.frag); }
  if (tick % 5 === 0) toss(t.x, t.y + len - 1, (R() - .5) * 2.4, -R() * 1.6, FIRE, true);
}
// 랜스를 장치에 대고 버티면 과부하로 꺼진다. 닿아 있는 동안은 움직이지 못한다
const sockets = t => t.kind === 'grav' ? [[t.x + 4, t.y - 1], [t.x + t.w / 2, t.y - 1], [t.x + t.w - 4, t.y - 1]] : t.kind === 'rail' ? [[t.x + t.s * 4, t.y]] : [[t.x, t.y + 2], [t.x, t.y + t.w - 2]];
function overload(gx, gy, ax, ay) {
  for (const t of traps) {
    if (burnt(t)) continue; const at = sockets(t).find(([x, y]) => { const dx = x - gx, dy = y - gy, al = dx * ax + dy * ay; return al > -2 && al < 22 && Math.abs(dx * ay - dy * ax) < 9; }); if (!at) continue; const [x, y] = at;
    t.o++; t.z = stageT; P.heat += .35; P.shake = Math.max(P.shake, 1.4); if (tick % 3 === 0) toss(x, y, (R() - .5) * 4, -R() * 3, FIRE, true); if (tick % 8 === 0) sfx.fizz(); if (!burnt(t)) continue;
    t.t = 0; sfx.shatter(); sfx.thud(); makeNoise(16, x, y, 80); ring({ x, y, r: 46, t: 0, c: '#ffb48a' }); P.shake = Math.max(P.shake, 6); for (let k = 0; k < 26; k++) toss(x, y, (R() - .5) * 5, -R() * 4, k % 4 ? FIRE : GOLD, k % 4 > 0);
  }
}
function stepTraps() {
  for (const e of exits) if (!e.seen && team.some(p => Math.hypot(p.x - e.x, p.y - e.y) < 125)) e.seen = true;
  for (let k = traps.length - 1; k >= 0; k--) {
    const t = traps[k]; whom(t.x, t.y); if (Math.hypot(t.x - P.x, t.y - P.y) > 300) continue; if (!rooted(t)) { traps.splice(k, 1); for (let q = 0; q < 14; q++) toss(t.x, t.y - 2, (R() - .5) * 3, -R() * 2, BRICK, true); continue; }
    if (burnt(t)) { if (tick % 26 === 0) { const [x, y] = sockets(t)[0]; toss(x, y - 2, (R() - .5) * .4, -.6, SMOKE, true); } continue; }
    listen(t); if (stalled(t) && t.kind !== 'gate') { t.t = 0; continue; } if (t.kind === 'grav') stepGrav(t); else if (t.kind === 'rail') stepRail(t); else stepGate(t);
  }
  for (let k = shots.length - 1; k >= 0; k--) if (++shots[k].t > 18) shots.splice(k, 1);
  P = me;
}

// ---------- 그리기 ----------
// 검은 쇠, 구리 코일, 렌즈. 빛은 위험한 순간에만 세다
const DARK = ['#6b758a', '#2a303e', '#0b0d13'], RIM = 'rgba(214,226,250,.7)', COPPER = '#a8703c';
bake('gravpad', 26, 6, 1, p => { p.sh(p.lg(0, 0, 0, 6, ...DARK), 'M1.6 1.4H24.4L26 3.2V5.8H0V3.2Z').ln(RIM, .35, 'M1.8 1.6H24.2').bx('#06070b', 6.4, 1.9, 13.2, 2.1, .4); for (let k = 0; k < 6; k++) p.bx(COPPER, 7 + k * 2.1, 2.2, 1.2, 1.5, .2).ln('rgba(255,224,180,.6)', .25, `M${7.2 + k * 2.1} 2.4H${8 + k * 2.1}`); for (const x of [2.2, 23.8]) p.el('#06070b', x, 4, .9).el('#8a93a8', x, 3.9, .4); p.ln('#06070b', .4, 'M4.6 1.8V5.6M21.4 1.8V5.6'); }, 1.3);
bake('gravpost', 6, 13, 1, p => { p.sh(p.lg(0, 0, 6, 0, ...DARK), 'M1.2 3L3 .2H5L5.8 2.4V12.8H.2V6Z').ln(RIM, .35, 'M1.3 3.1L3.1 .5H4.8').ln('#06070b', .45, 'M.6 8.6H5.6M.6 10.6H5.6').bx('#06070b', 3.4, 2.8, 1.6, 4.8, .5); }, 1.3);
bake('railbase', 10, 14, 1, p => { p.sh(p.lg(0, 0, 0, 14, ...DARK), 'M0 0H4.6L8.6 3.2V10.8L4.6 14H0Z').ln(RIM, .35, 'M.4 .4H4.5L8.3 3.4').ln('#06070b', .5, 'M2.6 .4V13.6').bx(COPPER, 3.3, 4, 1.2, 6, .3).ln('#06070b', .35, 'M3.2 5.2H4.6M3.2 6.6H4.6M3.2 8H4.6').el('#06070b', 1.3, 2, .5).el('#06070b', 1.3, 12, .5); }, 1.3);
bake('railgun', 20, 9, 1, p => { for (const y of [.9, 5.9]) p.sh(p.lg(0, y, 0, y + 2.4, ...DARK), `M4 ${y}H17.4L19.6 ${y + (y < 3 ? 1.5 : .8)}V${y + 2.2}H4Z`).ln(RIM, .3, `M4.4 ${y + .25}H17.2`); p.bx('#06070b', 5, 3.3, 14, 2.4); for (let k = 0; k < 4; k++) p.bx(COPPER, 8 + k * 2.6, 3, 1.1, 3, .2); p.el(p.rg(3.6, 3, 5, ...DARK), 4.5, 4.5, 4.2).ln(RIM, .35, 'M1.4 2.4A4 4 0 0 1 6 .8').el('#06070b', 4.5, 4.5, 2.7); }, 1.3);
bake('gatehead', 16, 8, 1, p => { p.sh(p.lg(0, 0, 0, 8, ...DARK), 'M0 0H16V2.4L12.6 4.6L10.6 7.8H5.4L3.4 4.6L0 2.4Z').ln(RIM, .35, 'M.4 .4H15.6').ln('#06070b', .45, 'M3.6 .6V4.2M12.4 .6V4.2').bx('#06070b', 6.2, 3.8, 3.6, 4, .4); for (const x of [4.4, 10.4]) p.bx(COPPER, x, 1.4, 1.2, 2.2, .2); p.el('#06070b', 1.8, 1.4, .5).el('#06070b', 14.2, 1.4, .5); }, 1.3);
// 렌즈의 세기: 꺼짐 0, 졸 때 약하게 숨쉬고, 깨면 켜지고, 움직일 때 가장 밝다
function lensOf(t) { if (burnt(t)) return 0; if (stalled(t)) return tick & 2 ? 1.4 : .2; if (t.kind === 'gate') { const p = gatePhase(t), w = gateOff(t); if (p >= w) return p < w + GATE.warn ? p & 2 ? 1.3 : .5 : 1.5; } else if (t.t > 0) return t.t <= t.n ? t.t & 2 ? 1.5 : .8 : .12; return roused(t) ? 1 : .5 + Math.sin(tick * .05 + t.x) * .14; }
const lensInk = (l, a = 1) => `rgba(${60 + Math.min(1, l) * 195 | 0},${16 + l * 58 | 0},${14 + l * 34 | 0},${a})`;
function lens(x, y, r, l) { brush.el('#120406', x, y, r).el(lensInk(l), x, y, r * .68); if (l > .8) brush.el('rgba(255,222,204,.95)', x - r * .2, y - r * .22, r * .24); }
function drawGrav(t, x, y) {
  const l = lensOf(t), W1 = t.w, cx = x + W1 / 2, u = t.t > 0 && t.t <= t.n ? t.t / t.n : 0, after = t.t > t.n ? t.t - t.n : 0, lift = burnt(t) ? 0 : u ? 5 : after && after < 40 ? 5 * (1 - after / 40) : roused(t) ? 3 : 1, H1 = GRAV.tall;
  // 눌리기 직전의 공기: 어두운 기둥 속에서 결이 아래로 휘며 촘촘해진다
  if (u) {
    const v = vg.createLinearGradient(0, y - H1, 0, y); v.addColorStop(0, 'rgba(8,10,20,0)'); v.addColorStop(1, `rgba(8,10,20,${.25 + u * .5})`); brush.bx(v, x + 1, y - H1, W1 - 2, H1);
    for (let k = 0; k < 7; k++) { const q = (k / 7 + t.t * .02 * (1 + u * 2)) % 1, Y = y - H1 * (1 - q), bow = 2 + u * 5 * q; vg.globalAlpha = Math.sin(q * 3.14) * (.25 + u * .6); brush.ln('#c4d2ee', .35 + u * .35, new Path2D(`M${x + 1.5} ${Y - bow}Q${cx} ${Y + bow} ${x + W1 - 1.5} ${Y - bow}`)); } vg.globalAlpha = 1;
    const fall = clamp((t.t - t.n + GRAV.fall) / GRAV.fall, 0, 1); if (fall) { const Y = y - H1 * (1 - fall * fall); brush.bx('rgba(10,12,24,.8)', x + 1, Y - 9, W1 - 2, 9).bx('#eef3ff', x + 1, Y - .5, W1 - 2, 1); }
  } else if (after && after < 12) { const q = 1 - after / 12; brush.el(`rgba(220,230,252,${q * .8})`, cx, y - 1.4, W1 * (.5 + (1 - q) * .8), 1.6 * q + .3).bx(`rgba(10,12,24,${q * .6})`, x + 1, y - H1 * q * .7, W1 - 2, H1 * q * .7); }
  else if (!burnt(t) && !t.t) for (let k = 0; k < 3; k++) { const q = (k / 3 + tick * .006 + t.x * .1) % 1; brush.bx(`rgba(196,210,238,${Math.sin(q * 3.14) * (roused(t) ? .5 : .26)})`, x + 6 + (k * 7.3 + t.x) % (W1 - 12), y - 3 - q * 15, .5, 1.6); }
  for (const s of [1, -1]) { vg.save(); vg.beginPath(); vg.rect(x - 6, y - 20, W1 + 12, 18.6); vg.clip(); vg.translate(s > 0 ? x - 1 : x + W1 + 1, y - 7 - lift); vg.scale(s, 1); lay(SPR.gravpost, 0, 0); brush.bx('#120406', 3.6, 3, 1.2, 4.4, .4).bx(lensInk(l), 3.8, 3.2, .8, 4, .3); vg.restore(); }
  lay(SPR.gravpad, x - 1, y - 3.8); lens(cx, y - 1, 1.5, l);
}
function drawRail(t, x, y) {
  const l = lensOf(t), [ex, ey] = [x + t.s * 5, y], [dx, dy] = railDir(t), after = t.t > t.n ? t.t - t.n : 0, back = after && after < 22 ? (1 - after / 22) * 4 : 0;
  if (!burnt(t) && !stalled(t) && t.t <= t.n) {
    const len = railLine(t), aim1 = t.t > 0, fix = aim1 && t.t > t.n - RAIL.fix, a = fix ? .95 : aim1 ? .8 : roused(t) ? .55 : .34, v = vg.createLinearGradient(ex, ey, ex + dx * len, ey + dy * len), c = fix ? '255,196,170' : '255,70,52'; v.addColorStop(0, `rgba(${c},${a})`); v.addColorStop(1, `rgba(${c},${a * .3})`);
    if (!aim1) { vg.fillStyle = `rgba(255,70,52,${a * .14})`; vg.beginPath(); vg.moveTo(ex, ey); for (const q of [-.07, .07]) vg.lineTo(ex + (dx * Math.cos(q) - dy * Math.sin(q)) * len, ey + (dy * Math.cos(q) + dx * Math.sin(q)) * len); vg.fill(); }
    brush.seg(v, fix ? 1.5 : aim1 ? .9 : .5, ex, ey, ex + dx * len, ey + dy * len).el(`rgba(255,110,84,${a})`, ex + dx * len, ey + dy * len, fix ? 1.8 : 1);
    // 겨누는 동안 두 줄이 가운데로 모인다
    if (aim1 && !fix) { const q = (1 - t.t / (t.n - RAIL.fix)) * .22; for (const s of [-q, q]) brush.seg('rgba(255,90,70,.5)', .4, ex, ey, ex + (dx * Math.cos(s) - dy * Math.sin(s)) * len * .8, ey + (dy * Math.cos(s) + dx * Math.sin(s)) * len * .8); }
  }
  vg.save(); vg.translate(x, y); vg.scale(t.s, 1); lay(SPR.railbase, -5, -7); vg.translate(5, 0); vg.rotate(burnt(t) ? .6 : t.a); const hot = t.t > 0 && t.t <= t.n ? t.t / t.n : after ? Math.max(0, 1 - after / 60) : 0; lay(SPR.railgun, -4.5 - back, -4.5); if (hot) for (let k = 0; k < 4; k++) if (hot > k / 4) brush.bx(`rgba(255,${120 + hot * 90 | 0},80,${hot})`, 3.5 + k * 2.6 - back, -1.2, 1.1, 2.4, .2); lens(-back, 0, 2.3, l); vg.restore();
}
function drawCurtain(t, x, y) {
  const l = lensOf(t), p = gatePhase(t), w = gateOff(t), len = clearRun(t.x, t.y + 1, 0, 1, t.w);
  if (!burnt(t)) {
    if (gateOn(t)) { const j = Math.sin(tick * 1.7) * .3; brush.bx('rgba(255,60,40,.16)', x - 5, y, 10, len).bx('rgba(255,84,56,.55)', x - 2.4 - j, y, 4.8 + j * 2, len).bx('#fff0e2', x - .9, y, 1.8, len); for (let k = 0; k < 5; k++) { const q = (k / 5 + tick * .05) % 1; brush.bx('rgba(255,240,226,.75)', x - 3.6, y + q * len, 7.2, .5); } brush.el('rgba(255,170,130,.7)', x, y + len, 6, 1.6); }
    else if (p >= w) { const u = (p - w) / GATE.warn; for (let k = 0; k < len; k += 5) brush.bx(`rgba(30,4,6,${.3 + u * .4})`, x - 1.1, y + k - .4, 2.2, 3.4).bx(`rgba(255,${84 + u * 90 | 0},60,${(p & 2 ? 1 : .55) * (.6 + u * .4)})`, x - .7, y + k, 1.4, 2.6); }
    else for (let k = 2; k < len; k += 7) brush.el('rgba(30,4,6,.35)', x, y + k, .95).el(`rgba(255,84,60,${roused(t) ? .85 : .55})`, x, y + k, .55);
  }
  lay(SPR.gatehead, x - 8, y - 2); vg.save(); vg.translate(x, y + t.w + 2); vg.scale(1, -1); lay(SPR.gatehead, -8, 0); vg.restore(); lens(x, y + 3.2, 1.5, l); lens(x, y + t.w - 3.2, 1.5, l);
  // 다시 켜질 때까지 남은 시간이 눈금으로 줄어든다
  if (!burnt(t) && p < w) { const q = 1 - p / w; for (const s of [-1, 1]) brush.bx(lensInk(.8, .9), x + s * 5 - .4, y + t.w - .2 - q * 0, .8, 1).bx(lensInk(.9, .9), x + (s > 0 ? 6.4 : -6.4 - 5 * q), y + t.w + .2, 5 * q, .6); }
}
function drawTraps(ox, oy) {
  for (const t of traps) { const x = t.x - ox, y = t.y - oy, far = t.kind === 'rail' ? RAIL.see + 20 : 40; if (x < -far || y < -(t.kind === 'gate' ? 90 : far) || x > VW + far || y > VH + 60) continue; if (t.kind === 'grav') drawGrav(t, x, y); else if (t.kind === 'rail') drawRail(t, x, y); else drawCurtain(t, x, y); }
  for (const s of shots) { const u = 1 - s.t / 19, x = s.x - ox, y = s.y - oy, X = x + s.dx * s.l, Y = y + s.dy * s.l; brush.seg(`rgba(255,90,60,${u * .35})`, 7 * u, x, y, X, Y).seg(`rgba(255,176,140,${u * .8})`, 3 * u, x, y, X, Y).seg(`rgba(255,248,240,${u})`, 1.4 * u, x, y, X, Y); for (let k = 12; k < s.l; k += 22) { const a = Math.atan2(s.dy, s.dx); vg.strokeStyle = `rgba(214,226,250,${u * .5})`; vg.lineWidth = .5; vg.beginPath(); vg.ellipse(x + s.dx * k, y + s.dy * k, 1 + (1 - u) * 1.5, 2 + (1 - u) * 6, a, 0, 6.29); vg.stroke(); } }
}
function lightTraps(spot) {
  for (const t of traps) { const l = lensOf(t); if (!l) continue; const [x, y] = t.kind === 'grav' ? [t.x + t.w / 2, t.y - 5] : t.kind === 'rail' ? [t.x + t.s * 8, t.y] : [t.x, t.y + t.w - 5]; spot(x, y, .3 + l * .7, .16 + l * .2, .16 + l * .14); if (t.kind === 'gate') { spot(x, t.y + 5, .3 + l * .6, .16 + l * .18, .16 + l * .12); if (gateOn(t)) for (let k = 14; k < t.w - 8; k += 14) spot(x, t.y + k, 1.2, .42, .3); } }
  for (const s of shots) if (s.t < 8) for (let k = 0; k < s.l; k += 26) spot(s.x + s.dx * k, s.y + s.dy * k, 1.5 - s.t * .15, .7 - s.t * .07, .5 - s.t * .05);
}
