'use strict';
// ---------- 도시의 심장: 층마다 조각이 하나 있다. 승강기에 끼우면 심장이 차고, 가게에 놓으면 큰돈이 된다 ----------
// s 의 앞 다섯 칸은 층마다의 조각, 마지막 칸은 솔렌이 내주는 핵. 0 빈자리, 1 끼움, 2 팔았거나 두고 떠남
const SHARD = { n: 5, core: 6, worth: [1600, 2700, 3200, 4800, 6400], ask: 3600, calm: 14, wait: 45, open: 46, song: 600 }, engine = { s: [0, 0, 0, 0, 0, 0], t: 0 };
// 1층은 조리개 안, 2층과 4층은 보스의 몸속, 3층은 가게의 진열대, 5층은 들면 경보가 울리는 곳에 있다
for (let n = 1; n <= SHARD.core; n++) KIND['shard' + n] = { w: 12, h: 12, v: SHARD.worth[n - 1] || 0, mass: 2.2, frag: 0, part: n };
KIND.mutebox = { ...KIND.musicbox }; OFFER_NAME.mutebox = '고장 난 오르골';
const kept = () => engine.s.reduce((n, v, k) => n + (k < SHARD.n && v === 1 ? 1 : 0), 0), whole = () => kept() === SHARD.n;
function resetEngine(past) { engine.t = 0; engine.s = Array.from({ length: SHARD.core }, (_, k) => k < past ? 1 : 0); }
function addShard(n, x, y) { addLoot('shard' + n, x, y); const t = loot[loot.length - 1]; t.v = t.full = KIND['shard' + n].v || 1; return t; }
function placeShard() {
  kiln.on = false; if (lesson.on || !depth) return;
  if (depth === 3 && shop.on) { const t = addShard(3, shop.x + shop.s * 32, shop.y - 6), up = 1 + wanted * .5; t.price = Math.round(SHARD.ask * up / 10) * 10; t.keep = true; }
  if (depth === 1 || depth === 5) {
    reachable(); const walk = r => { for (let y = r.y - 30 | 0; y < r.y; y++) for (let x = r.x - 12 | 0; x < r.x + 12; x++) if (from[y * W + x] >= 0) return true; return false; };
    const clear1 = r => !hits(r.x - 15, r.y - 32, 30, 28), far = r => Math.hypot(r.x - start.x, r.y - start.y) > 260 && exits.every(e => Math.hypot(r.x - e.x, r.y - e.y) > 130), open1 = rooms.filter(r => r.kind !== 'vault' && !inShop(r.x, r.y) && !loot.some(t => (t.keep || t.name === 'mutebox') && Math.hypot(t.x - r.x, t.y - r.y) < 40));
    const good = open1.filter(r => far(r) && clear1(r)), r = good.find(r => r.kind === 'side' && walk(r)) || good.find(walk) || good[0] || open1.filter(far)[0] || open1[0] || rooms[0]; if (!r) return;
    for (let k = loot.length - 1; k >= 0; k--) if (!loot[k].keep && !loot[k].price && loot[k].name !== 'mutebox' && Math.hypot(loot[k].x - r.x, loot[k].y - r.y) < 30) loot.splice(k, 1);
    const t = addShard(depth, r.x, r.y); if (depth === 1) { t.cage = 1; t.y = r.y - 24; }
  }
  if (depth === 4 && hall.on) { const e = exits[0]; Object.assign(kiln, { on: true, x: e.x > W / 2 ? W / 2 - 60 : W / 2 + 60, y: hall.floor, k: 0, t: 0 }); }
}
// 쓰러진 거신의 몸에서 나온다
function freeShard(x, y) { if (engine.s[depth - 1] || depth > SHARD.n) return; const t = addShard(depth, x, y); Object.assign(t, { vx: 0, vy: -3.4, moved: true, hit: 30 }); sfx.beat(1.4); ring({ x, y, r: 70, t: 0, c: '#ff8a5a' }); }
// 둘레가 조용한 채로 곁에서 기다리면 조리개가 열린다
function stepCage(t) {
  const x = t.x + 6, y = t.y + 6; t.vx = t.vy = 0; if (t.cage > 1) { if (++t.cage === 17) sfx.slide(); if (t.cage >= SHARD.open) { t.cage = 0; sfx.ding(); ring({ x, y, r: 40, t: 0, c: '#ffb070' }); } return; }
  const by = team.some(p => !p.dead && Math.hypot(p.x + 3 - x, p.y + 5 - y) < 74); t.calm = by && noise < SHARD.calm ? (t.calm || 0) + 1 : 0; if (t.calm > SHARD.wait) { t.cage = 2; t.calm = 0; sfx.clank(); sfx.slide(); }
}
// 처음 집는 순간. 5층의 조각은 도시를 깨운다
function wakeShard(t) {
  if (t.taken) return; t.taken = true; sfx.beat(1.4); P.shake = Math.max(P.shake, 4); ring({ x: t.x + 6, y: t.y + 6, r: 46, t: 0, c: '#ff8a5a' }); if (t.k.part !== 5) return;
  noise = 100; raid.rest = 0; Object.assign(ear, { lock: 0, x: P.x + 3, y: P.y + 5, age: 0 }); sfx.alarm(); P.shake = 9;
}
function pulseShard(t, cx, cy) { if (tick % BEAT) return; sfx.beat(.5); ring({ x: cx, y: cy, r: 24, t: 0, c: '#ff8a5a' }); if (t.k.part === 5) makeNoise(9, cx, cy); }
// 진열된 조각을 사거나 들고 나온다. 그 가게에 되팔 수는 없다
function claim(t) { t.price = 0; t.keep = false; t.hot = true; sfx.buy(); ring({ x: t.x + 6, y: t.y + 6, r: 34, t: 0, c: '#ff8a5a' }); }
function mount(t, x, y) {
  const n = t.k.part; engine.s[n - 1] = 1; engine.t = tick; sfx.clank(); sfx.beat(1.5); sfx.set(); buzz(40); P.shake = Math.max(P.shake, 5); P.flash = Math.max(P.flash, .2); ring({ x, y, r: 60, t: 0, c: '#ff8a5a' }); ring({ x, y, r: 100, t: -5, c: '#ffd9a0' });
  for (let k = 0; k < 40; k++) toss(x, y, (R() - .5) * 5, -1 - R() * 3, FIRE, true); if (whole() && n <= SHARD.n) { sfx.toll(); sfx.choir(.8); }
}
function lose1(n) { if (!n || n > SHARD.n || engine.s[n - 1]) return; engine.s[n - 1] = 2; engine.t = tick; sfx.shatter(); sfx.crack(1); }
// 문이 닫힌 승강기 안: 들고 탄 조각은 끼우고, 두고 온 조각의 자리는 깨진다
function sever(door) {
  for (const p of team) if (p.held && p.held.k.part) { const t = p.held, i = loot.indexOf(t); if (i >= 0) loot.splice(i, 1); lift.cargo = lift.cargo.filter(q => q !== t); p.held = null; p.in.grab = 0; mount(t, door.x, door.y - 26); }
  if (depth <= SHARD.n && !engine.s[depth - 1]) { lose1(depth); for (let k = 0; k < 24; k++) toss(door.x, door.y - 26 + lift.off, (R() - .5) * 3, -R() * 2, k & 1 ? GLASS : BRICK, true); }
}
// 이 층의 조각이 있는 곳. 몸속에 든 동안은 보스를, 손에 든 동안은 아무 곳도 가리키지 않는다
function quarry() {
  if (!depth || lesson.on || depth > SHARD.n || engine.s[depth - 1]) return null; const t = loot.find(o => o.k.part === depth); if (t) return holders(t).length ? null : { x: t.x + 6, y: t.y + 6 };
  const o = bosses().find(b => b.on); return o && o.state !== 'full' ? { x: o.x + TW / 2, y: o.y - 20 } : null;
}

// ---------- 보스가 막은 문 ----------
// 오르구는 배불리 재우고, 바르단은 한 번 무너뜨리고, 솔렌은 쓰러뜨리거나 노래를 끝까지 들려줘야 비킨다
const opened = o => o === foe ? o.state === 'full' : o === smith ? o.broke > 0 : o.gave > 0, sealer = () => bosses().find(o => o.on && !opened(o));
const guarded = e => !!sealer() || smith.on && Math.abs(smith.x + TW / 2 - e.x) < 42 && Math.abs(smith.y + TH - e.y) < 46;
function drawSeal(x, y, c) {
  const p = brush, lit1 = .5 + Math.sin(tick * .07) * .5; for (const s of [-1, 1]) { const a = [x - s * 17, y - 33, x + s * 17, y - 4]; p.seg(INK, 6.4, ...a).seg('#4a4f60', 4.6, ...a).seg('#8790a6', 1, a[0], a[1] - 1.4, a[2], a[3] - 1.4); for (const u of [.14, .32, .68, .86]) p.el('#171a24', a[0] + (a[2] - a[0]) * u, a[1] + (a[3] - a[1]) * u, .9); }
  p.el(INK, x, y - 18.5, 6.6).el(p.lg(x, y - 25, x, y - 12, '#8790a6', '#2c303e'), x, y - 18.5, 5.6).el('#0c0d14', x, y - 18.5, 3.6); vg.globalAlpha = .45 + lit1 * .55; p.el(c, x, y - 18.5, 2.5); vg.globalAlpha = 1; aura(p, vg, x, y - 18.5, 12, '255,120,70', lit1 * .25);
}

// ---------- 오르골: 바르단의 용광로에서 고치고, 솔렌에게 끝까지 들려준다 ----------
const kiln = { on: false, x: 0, y: 0, k: 0, t: 0 };
function stepKiln() {
  const o = kiln; if (!o.on) return; if (smith.on) { o.k = 0; return; } if (o.k < 1) { if (o.k === 0) { sfx.rumble(); sfx.charge(1); } o.k = Math.min(1, o.k + .01); return; }
  if (near2(me, { x: o.x, y: o.y }, 200) && tick % 7 === 0) toss(o.x + (R() - .5) * 14, o.y - 14, (R() - .5) * .8, -1 - R(), FIRE, true);
  if (o.t > 0) { o.t--; if (o.t % 16 === 0) { sfx.clank(); ring({ x: o.x, y: o.y - 18, r: 26, t: 0, c: '#ffb45c' }); } if (o.t === 0) { addLoot('musicbox', o.x, o.y - 14); Object.assign(loot[loot.length - 1], { vx: 0, vy: -2.6, moved: true, hit: 30 }); sfx.ding(); for (let k = 0; k < 4; k++) pop(o.x + (k - 1.5) * 9, o.y - 30 - k * 4, '♪', '#ffd9a0'); sfx.note(2); } return; }
  const i = loot.findIndex(t => t.name === 'mutebox' && !holders(t).length && Math.abs(t.x + 4 - o.x) < 26 && Math.abs(t.y + 4 - o.y + 14) < 30); if (i < 0) return; loot.splice(i, 1); o.t = 96; sfx.hiss(4); sfx.fizz(); P.shake = Math.max(P.shake, 4);
}
// 심장이 다 찼고 오르골이 울리는 동안에만 솔렌이 귀를 기울인다
const soothed = o => whole() && team.some(p => !p.dead && p.held && p.held.name === 'musicbox' && Math.hypot(p.x - o.x, p.y - o.y) < 330);
// 잠든 솔렌의 한 틱. 노래를 듣는 동안 깨지 않는다
function hearken(o, cx, F) {
  o.lull = o.gave || soothed(o) ? 1 : 0; if (!o.lull) return false; if (o.gave) return true; if (tick % 34 === 0) sfx.note(tick / 34 | 0); o.song = (o.song || 0) + 1; if (o.song % 120 === 0) { sfx.choir(.35); ring({ x: cx, y: F - 90, r: 60 + o.song * .12, t: 0, c: '#ffe6a8' }); }
  if (o.song < SHARD.song) return true; o.gave = 1; note('solen'); sfx.choir(1); sfx.toll(); cue({ t: 90, x: cx, y: F - 90, zoom: 1.25, bars: .1, dark: .3 }); for (let k = 0; k < 5; k++) ring({ x: cx, y: F - 90, r: 60 + k * 50, t: -k * 5, c: k & 1 ? '#ffffff' : '#ffe6a8' });
  const t = addShard(SHARD.core, cx, F - 84); Object.assign(t, { vx: o.face * .8, vy: -1.2, moved: true }); return true;
}

// ---------- 그림 ----------
// 심장의 윤곽을 가운데에서 다섯 갈래로 나눈 조각. 반지름 1 을 기준으로 한다
const HEARTLINE = Array.from({ length: 120 }, (_, k) => { const a = k / 120 * 6.2832; return [Math.sin(a) ** 3, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16 + .1]; });
const WEDGE = Array.from({ length: SHARD.n }, (_, n) => {
  const from1 = n * 72, turn1 = ([x, y]) => (Math.atan2(y, x) * 57.2958 + 90 + 720) % 360, reach1 = a => { let b = HEARTLINE[0], d = 1e9; for (const p of HEARTLINE) { const u = Math.abs((turn1(p) - a + 540) % 360 - 180); if (u < d) { d = u; b = p; } } return b; }, out = [];
  for (let a = 3; a <= 69; a += 6) out.push(reach1(from1 + a)); for (let a = 65; a >= 7; a -= 8) { const r = (from1 + a - 90) / 57.2958; out.push([Math.cos(r) * .36, Math.sin(r) * .36]); } return out;
});
const wedgeMid = WEDGE.map(w => { const xs = w.map(p => p[0]), ys = w.map(p => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys); return [(a + b) / 2, (c + d) / 2, Math.max(b - a, d - c)]; });
function wedgePath(n, k = 1, x = 0, y = 0) { const d = new Path2D(); WEDGE[n].forEach(([a, b], i) => i ? d.lineTo(x + a * k, y + b * k) : d.moveTo(x + a * k, y + b * k)); d.closePath(); return d; }
// 검은 강철판 사이로 쇳물이 도는 조각
function wedgeArt(p, n, k, x, y, hot) {
  const d = wedgePath(n, k, x, y), c = WEDGE[n].slice(0, 12).map(([a, b]) => [x + a * k * .72, y + b * k * .72]), vein = new Path2D(); c.forEach(([a, b], i) => i ? vein.lineTo(a, b) : vein.moveTo(a, b));
  p.sh(p.lg(x - k * .7, y - k * .9, x + k * .7, y + k, ...IRON), d).ln('#a8703c', k * .07, d).ln('#0d0a16', k * .17, vein).ln(hot > .5 ? '#ff7a3a' : '#a83820', k * .1, vein).ln(hot > .5 ? '#ffe2a8' : '#ff8a4a', k * .035, vein);
}
for (let n = 1; n <= SHARD.n; n++) bake('shard' + n, 12, 12, 2, p => { const [x, y, s] = wedgeMid[n - 1], k = 12.4 / s; wedgeArt(p, n - 1, k, 6 - x * k, 6 - y * k, 1); });
bake('shard6', 12, 12, 2, p => { for (let k = 0; k < 8; k++) { const a = k * .7854; p.seg('#c99a4a', .9, 6 + Math.cos(a) * 3.6, 6 + Math.sin(a) * 3.6, 6 + Math.cos(a) * (k & 1 ? 5 : 6), 6 + Math.sin(a) * (k & 1 ? 5 : 6)); } p.el('#e8dcc0', 6, 6, 4.2).el('#8a6a3c', 6, 6, 3.5).el(p.rg(5.2, 5, 3.6, '#ffffff', '#ffe6a8', '#d08a3a'), 6, 6, 3); });
bake('mutebox', 9, 8, 1, p => p.bx(p.lg(0, 3, 0, 8, '#33302f', '#121014'), .3, 4.2, 8.4, 3.4, .4).bx('#5a4a3a', .3, 4.2, 8.4, .6).sh(p.lg(0, 1, 0, 4.4, '#8a8478', '#4a4038'), 'M.6 4.2L1.2 1.6L4 1.2L4.6 3L5.4 1.4L8 2L8.4 4.2Z').ln('#0d0a16', .4, 'M4 1.2L4.8 4.2L4.2 6L5 7.6').ln('#7a5a34', .6, 'M8.6 5.6L9 6.8'));
// 심장 전체. q 화폭, r 반지름. 빈자리는 파인 홈, 잃은 자리는 금 간 홈으로 남는다
function drawEngine(q, x, y, r, s, { age = 99, dim: dull = false } = {}) {
  const p = pen(() => q), n = s.reduce((a, v, k) => a + (k < SHARD.n && v === 1 ? 1 : 0), 0), b = n ? tick % BEAT / BEAT : 1, beat1 = dull ? 0 : Math.max(0, 1 - b * 3.4) * n / SHARD.n, k = r * (1 + beat1 * .07 + Math.max(0, 1 - age / 14) * .3);
  if (beat1 > .02) aura(p, q, x, y, r * 2, '255,110,60', beat1 * .5); q.save(); q.lineJoin = 'round';
  for (let i = 0; i < SHARD.n; i++) {
    if (s[i] === 1) { wedgeArt(p, i, k, x, y, dull ? 0 : .3 + beat1); continue; } const d = wedgePath(i, k, x, y); p.sh(s[i] ? 'rgba(20,8,10,.9)' : 'rgba(9,9,15,.86)', d).ln(s[i] ? '#6a2a26' : '#8790a6', k * .07, d); if (!s[i]) continue;
    const [a, c, w] = wedgeMid[i], X = x + a * k, Y = y + c * k, v = w * k * .36; p.ln('#c4473a', k * .06, new Path2D(`M${X - v} ${Y - v * .8}l${v * .8} ${v * .7}l${-v * .25} ${v * .5}l${v * 1.1} ${v * .6}`));
  }
  const gold = s[SHARD.core - 1] === 1; p.el('#0d0a16', x, y, k * .33).el(n === SHARD.n || gold ? '#c99a4a' : '#4a4f60', x, y, k * .29).el('#0b0b12', x, y, k * .23); if (gold) { aura(p, q, x, y, k * 1.1, '255,226,150', .6); p.el('#fff3cf', x, y, k * .19); }
  else if (n === SHARD.n) { q.globalAlpha = .65 + Math.sin(tick * .08) * .35; const z = k * .125; p.bx('#ffe2a0', x - z * 1.3, y - z * .2, z * 2.6, z * 1.2).ln('#ffe2a0', z * .34, new Path2D(`M${x - z * 1.2} ${y - z * .4}L${x - z * .8} ${y - z * 1.4}H${x + z * 1.1}L${x + z * 1.2} ${y - z * .4}`)); q.globalAlpha = 1; } // 오르골 모양의 빈자리
  q.restore();
}
function drawKiln(ox, oy) {
  const o = kiln; if (!o.on) return; const x = o.x - ox, y = o.y - oy, p = brush, k = ease(o.k), f = .8 + Math.sin(tick * .21) * .12 + Math.sin(tick * .37) * .08; if (x < -60 || x > VW + 60 || y < -20 || oy + VH < hall.top) return;
  const top = Math.max(-20, hall.top - oy); p.bx(INK, x - 7.8, top, 15.6, y - 42 - top).bx(p.lg(x - 7, 0, x + 7, 0, '#3a3f50', '#1c1f2a', '#0e0f16'), x - 7, top, 14, y - 42 - top); for (let v = y - 50; v > top; v -= 34) p.bx(INK, x - 9.6, v - .6, 19.2, 4.6, .8).bx('#2c303e', x - 9, v, 18, 3.4, .6);
  p.sh(INK, new Path2D(`M${x - 25} ${y}V${y - 26}Q${x - 24} ${y - 47} ${x} ${y - 47}Q${x + 24} ${y - 47} ${x + 25} ${y - 26}V${y}Z`)).sh(p.lg(x - 24, y - 46, x + 24, y, '#4a5268', '#232836', '#0e1018'), new Path2D(`M${x - 23.6} ${y}V${y - 26}Q${x - 22} ${y - 45.6} ${x} ${y - 45.6}Q${x + 22} ${y - 45.6} ${x + 23.6} ${y - 26}V${y}Z`)); for (let q = 0; q < 7; q++) { const a = 3.1416 + q * .5236; p.el('#a8703c', x + Math.cos(a) * 20, y - 24 + Math.sin(a) * 18, 1.1); }
  p.el(INK, x, y - 18, 15.6, 14.6).el('#a8703c', x, y - 18, 14.6, 13.6).el('#0c0a10', x, y - 18, 13, 12); if (k > 0) { vg.globalAlpha = k; p.el(p.rg(x, y - 12, 17 * f, '#fffbe0', '#ffc24a', '#f4561c', '#50100a'), x, y - 18, 12.6, 11.6); vg.globalAlpha = 1; aura(p, vg, x, y - 18, 52, '255,130,50', k * f * .5); }
  for (let q = -2; q <= 2; q++) { const Y = y - 18 - k * 22 + Math.abs(q) * 1.2, h = 11.6 * Math.sqrt(1 - (q * 5 / 13) ** 2); if (k < 1) { vg.save(); vg.beginPath(); vg.ellipse(x, y - 18, 13, 12, 0, 0, 7); vg.clip(); p.seg(INK, 3, x + q * 5, Y - h, x + q * 5, Y + h).seg('#5a6076', 1.8, x + q * 5, Y - h, x + q * 5, Y + h); vg.restore(); } }
  if (o.t > 0) { const h = Math.abs(Math.sin(o.t * .1)) * 8; lay(SPR.mutebox, x - 4.5, y - 22 + Math.sin(o.t * .2)); p.bx(INK, x - 7, y - 38 + h, 14, 7, 1).bx('#8790a6', x - 6, y - 37 + h, 12, 5, .6); }
}
// 조각이 든 조리개와 그 둘레의 빛. 조각은 집기 전까지 어두운 곳에서도 숨 쉬듯 밝아진다
function drawCages(ox, oy) {
  for (const t of loot) if (t.cage) { const x = t.x + 6 - ox, y = t.y + 6 - oy; if (x < -40 || x > VW + 40 || y < -40 || y > VH + 40) continue; vg.save(); vg.translate(x, y); vg.scale(.44, .44); drawIris(0, 0, 38, t.cage > 1 ? t.cage / SHARD.open : 0, t.cage > 1 ? 0 : Math.ceil(clamp((noise - SHARD.calm) / 56, 0, 1) * 12)); vg.restore(); }
}
const shardGlow = halo => { for (const t of loot) if (t.k.part && !t.cage) halo(t.x + 6, t.y + 6, 34 + throb() * 26, t.k.part === SHARD.core ? [255, 224, 150] : [255, 96, 46], .1 + throb() * .3); if (kiln.on && kiln.k > 0) halo(kiln.x, kiln.y - 18, 90, [255, 130, 60], kiln.k * .4); };
const litShards = spot => { for (const t of loot) if (t.k.part) spot(t.x + 6, t.y + 6, .5, .2, .12); if (kiln.on && kiln.k > 0) { spot(kiln.x, kiln.y - 18, .75 * kiln.k, .34 * kiln.k, .12 * kiln.k); } for (const e of exits) if (kept() && Math.abs(e.x - cam.x - VW / 2) < VW) spot(e.x, e.y - 26, .8, .4, .2); };
