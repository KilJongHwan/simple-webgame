'use strict';
// 층마다 주어진 시간(초), 몬스터, 소리를 크게 내면 오는 것, 문을 지키는 보스. 보스는 짝수 층에 있다
const LEVELS = {
  1: { time: 300, mobs: ['slime', 'bat'], hunter: 'worm', boss: '' },
  2: { time: 300, mobs: ['slime', 'bat', 'spider'], hunter: 'worm', boss: 'glutton' },
  3: { time: 300, mobs: ['bat', 'spider', 'beetle'], hunter: 'flock', boss: '' },
  4: { time: 330, mobs: ['slime', 'bat', 'beetle'], hunter: 'flock', boss: 'smith' },
  5: { time: 330, mobs: ['slime', 'bat', 'spider', 'beetle'], hunter: 'flock', boss: '' }
};
const level = () => LEVELS[depth] || LEVELS[1];

// ---------- 제물: 팔 수 없고 신전에만 바친다. 들고 있으면 두근거린다 ----------
const OFFER = { tooth: 'hunger', eyeball: 'gaze', glassheart: 'glass' }, OFFER_NAME = { tooth: '굶주린 이빨', eyeball: '감기지 않는 눈', glassheart: '금 간 심장' }, BEAT = 40;
for (const id in OFFER) KIND[id] = { w: 11, h: 11, v: 100, mass: 1.8, frag: 0 };
function placeOffer(spots) {
  const ids = Object.keys(OFFER).filter(k => !curses.has(OFFER[k])), id = ids[rnd(ids.length)], on = r => { for (let y = r.y - 26; y < r.y; y++) for (let x = r.x - 8; x < r.x + 8; x++) if (from[y * W + x] >= 0) return true; return false; };
  let r = spots.filter(q => on(q) && Math.hypot(q.x - start.x, q.y - start.y) > 260); r = r[rnd(r.length)];
  if (!r) { const way = exits[0].way, p = way[way.length >> 1]; r = { x: p.x, y: floorAt(p.x, p.y) }; }
  addLoot(id, r.x, r.y); Object.assign(loot[loot.length - 1], { keep: true, trap: false }); return r;
}
function stepOffer() {
  for (const t of loot) if (OFFER[t.name] && tick % BEAT === 0) {
    const near = Math.hypot(t.x - me.x, t.y - me.y), x = t.x + 5, y = t.y + 5; if (near < 200) sfx.beat(clamp(1.1 - near / 200, .15, 1));
    if (holders(t).length) { makeNoise(4, x, y); ring({ x, y, r: 46, t: 0, c: '#c4554a' }); } else if (near < 200) ring({ x, y, r: 18, t: 0, c: '#c4554a' });
  }
}
const throb = () => Math.max(0, 1 - tick % BEAT / 12);

// ---------- 오르구: 도시의 마지막 종과 그 메아리를 삼킨 아귀 ----------
// 1 등불: 배로 덮치고 뻗은 틈에 등불을 뜯는다. 2 어둠: 눈이 멀어 소리만 쫓는다. 드릴로 판다. 3 종: 날뛰다 입을 벌리고 헐떡이면 삼킨 종을 꺼낸다
const FOEW = 32, FOEH = 24, foe = { on: false, x: 0, y: 0, vx: 0, vy: 0, state: 'sleep', hop: 0, cd: 0, gulp: 0, calm: 0, face: 1, sq: 0, belly: [], ground: false, phase: 1, hp: 100, k: 0, daze: 0, gape: 0, combo: 0, hit: 0, roam: 0, act: 0, met: false, safe: 0 };
function placeFoe() {
  const e = exits[0]; waves.length = coals.length = 0; foe.belly = []; foe.on = depth > 0 && level().boss === 'glutton' && !!e; if (!foe.on) return;
  Object.assign(foe, { x: e.x - FOEW / 2, y: e.y - FOEH, vx: 0, vy: 0, state: 'sleep', hop: 0, cd: 0, gulp: 0, calm: 0, face: 1, sq: 0, ground: false, phase: 1, hp: 100, k: 0, daze: 0, gape: 0, combo: 0, hit: 0, roam: 0, act: 0, met: false, safe: 0 });
}
const guarded = e => smith.on && Math.abs(smith.x + SMW / 2 - e.x) < 40 && Math.abs(smith.y + SMH - e.y) < 46 || foe.on && foe.state !== 'full' && Math.abs(foe.x + FOEW / 2 - e.x) < 42 && Math.abs(foe.y + FOEH - e.y) < 46;
const mouthAt = () => ({ x: foe.x + FOEW / 2 + foe.face * 11, y: foe.y + 13 });
const noisy = b => b.clock || b.echo || OFFER[b.name];
function rouse() { if (foe.state !== 'sleep') return; foe.state = 'awake'; foe.calm = 0; foe.hop = 25; foe.cd = 60; sfx.roar(); P.shake = Math.max(P.shake, 5); entrance(foe, FOEW, FOEH, WHO.glutton); }
function swallow(b) {
  foe.belly.push(b); foe.sq = 10; foe.gulp = Math.min(foe.gulp, 6); sfx.bite(); sfx.slam(.4); const m1 = mouthAt(); ring({ x: m1.x, y: m1.y, r: 26, t: 0, c: '#8fd8c8' });
  // 보물을 셋 먹으면 배가 불러 잠들고, 문을 막지 않는다
  if (foe.phase === 1 && foe.belly.filter(b => !noisy(b)).length >= 3 && !foe.belly.some(noisy)) { foe.state = 'full'; foe.gulp = 0; sfx.toll(); }
}
function burst() {
  const x = foe.x + FOEW / 2, y = foe.y + FOEH - 2; foe.on = false; worm.flee = 1; stop = 6; cue({ t: 80, x, y: y - 10, zoom: 1.5, slow: 3, bars: .09, dark: .5 }); P.shake = 12; sfx.roar(); sfx.splat(); sfx.sell(); ring({ x, y: y - 10, r: 90, t: 0, c: '#8fd8c8' }); note('glutton');
  for (let k = 0; k < 160; k++) toss(x + (R() - .5) * 26, y - R() * 20, (R() - .5) * 6, -1 - R() * 5, k % 3 ? WATER : GOLD, k % 3 > 0);
  const out = t => { Object.assign(t, { x: x - t.k.w / 2, y: y - 6 - t.k.h, vx: (R() - .5) * 4, vy: -2.5 - R(), moved: true, hit: 30, sell: 0, sale: false, thief: null }); if (!loot.includes(t)) loot.push(t); };
  for (const b of foe.belly) if (b.echo) continue; else if (b.clock) bombs.push({ x, y: y - 12, vx: 1.5, vy: -3, t: RING1 }); else out(b); foe.belly = [];
  addLoot('sun', x, y); out(loot[loot.length - 1]); addGood(pickRelic(), x, y - 10, 0); heal(1); pop(x, y - 34, '+', '#cf5a4e', true);
}
function spit() {
  const x = foe.x + FOEW / 2; for (const b of foe.belly) if (!b.clock && !b.echo) { Object.assign(b, { x: x - b.k.w / 2, y: foe.y - 2 - b.k.h, vx: (R() - .5) * 4, vy: -2.5 - R(), moved: true, hit: 30, sell: 0, sale: false, thief: null }); loot.push(b); } foe.belly = [];
}
// loud: 배 속에서 터진 메아리나 땅벌레의 이빨처럼 등불까지 떨어뜨리는 충격
function hurtFoe(v, loud, x, y) {
  const o = foe; if (!o.on || cine.hold) return; if (o.state !== 'awake') { o.state = 'sleep'; rouse(); return; } o.sq = Math.max(o.sq, 5); for (let k = 0; k < (v > 5 ? 20 : 2); k++) toss(x, y, (R() - .5) * 5, -1 - R() * 3, WATER, true); if (v > 5) { P.shake = Math.max(P.shake, 6); sfx.splat(); stop = 4; }
  if (o.phase === 1) { if (loud) { o.daze = Math.max(o.daze, 2); tear(gap(o), -o.face); } return; } o.hit = v > 5 ? 7 : 2;
  if (o.phase === 3) { if (o.gape > 0) o.k = Math.max(o.k, Math.min(PIECE.deadbell.need - 12, o.k + v * .5)); return; }
  o.hp -= v; if (loud) o.daze = Math.max(o.daze, 60); if (o.hp > 0) return; Object.assign(o, { hp: 0, phase: 3, daze: 0, gulp: 0, act: 0, combo: 0, cd: 20, k: 0 }); waves.length = 0; turn(o, FOEW, FOEH, '#c4554a', spit);
}
function grindFoe(v, x, y, ax) { const o = foe; if (tick % 4 === 0) { sfx.bite(); P.shake = Math.max(P.shake, 2); } if (o.phase === 1) { if (gap(o)) o.k = Math.max(o.k, Math.min(PIECE.lantern.need - 6, o.k + .7)); else P.vx -= ax * .3; return; } hurtFoe(v * .24, false, x, y); P.heat += .4; }
function foeTorn(id) {
  const o = foe; o.gulp = o.act = o.daze = o.gape = 0; o.cd = 30; note('glutton'); if (id === 'deadbell') { sfx.toll(); burst(); return; }
  o.phase = 2; o.hp = 100; turn(o, FOEW, FOEH, '#8fd8c8', spit);
}
function suck() {
  const o = mouthAt(), pull = (q, w, h, f) => {
    const dx = o.x - q.x - w / 2, dy = o.y - q.y - h / 2, d = Math.hypot(dx, dy) || 1; if (d > 105 || dx * foe.face > 14) return 1e9; const k = f * (1.15 - d / 105); q.vx += dx / d * k; q.vy += dy / d * k - .04; return d;
  };
  for (let k = bombs.length - 1; k >= 0; k--) if (pull(bombs[k], 5, 5, .5) < 13) { bombs.splice(k, 1); swallow({ clock: true }); return; }
  for (let k = loot.length - 1; k >= 0; k--) { const t = loot[k]; if (t.price || t.relic || t.mate != null || SLOT[t.name] || t.k.mass > 4.5) continue; if (pull(t, t.k.w, t.k.h, .42) < 15) { for (const p of holders(t)) p.held = null; loot.splice(k, 1); swallow(t); return; } }
  for (const s of slimes) if (pull(s, 8, 6, .35) < 13) s.hp = 0; for (const b of bats) if (pull(b, 7, 5, .35) < 13) b.hp = 0;
  everyone(() => { if (!P.dead && pull(P, 6, 11, P.climb ? 0 : .13) < 12 && !P.inv) { hurt(1, 'glutton'); P.vx = foe.face * 4; P.vy = -3; foe.gulp = 0; foe.cd = 110; } });
  if (tick % 2 === 0) { const a = foe.face * (30 + R() * 60), b = (R() - .5) * 60; toss(o.x + a, o.y + b, -a * .07, -b * .07, SMOKE, true); }
}
// 막힌 길은 몸이 지나갈 만큼 씹어서 넓힌다
function chew() {
  const x0 = foe.face > 0 ? foe.x + FOEW : foe.x - 6; for (let y = foe.y - 5 | 0; y < foe.y + FOEH; y++) for (let x = x0 | 0; x < x0 + 6; x++) {
    const i = y * W + x; if (x < 5 || y < 5 || x > W - 6 || y > H - 6 || !SOLID[m[i]] || m[i] === BEDROCK || inShop(x, y)) continue; if (R() < .15) toss(x, y, -foe.face * R() * 2, -R() * 2, m[i], true); put(i, EMPTY);
  }
  sfx.bite();
}
function stepFoe() {
  const o = foe; if (!o.on) return; o.gut = o.belly.length ? o.belly.some(noisy) ? 2 : 1 : 0; const cx = o.x + FOEW / 2, cy = o.y + FOEH / 2; whom(cx, cy); const near = Math.hypot(P.x + 3 - cx, P.y + 5 - cy); if (near < 150) note('glutton');
  if (worm.on && !worm.flee && Math.hypot(worm.x - cx, worm.y - cy) < 22) { worm.flee = 1; hurtFoe(50, true, cx, cy); P = me; return; } if (o.hit > 0) o.hit--; const rage = o.phase > 1;
  o.vy = Math.min(5, o.vy + .17); const fell = o.vy, air = !o.ground; move(o, FOEW, FOEH, 3); if (o.ground) { o.vx *= .75; if (fell > 1.5) { o.sq = 8; sfx.slam(.3); P.shake = Math.max(P.shake, clamp(4 - near / 60, 0, 4)); ownNoise(1.5, cx, cy); } if (air && o.act < 0) { o.act = 0; o.daze = o.phase === 1 ? 115 : o.phase === 2 ? 72 : 8; o.combo++; o.cd = o.phase > 2 ? 6 : rage ? 40 : 60; o.vx = 0; surge(cx, o.y + FOEH, '110,230,210', 'glutton'); sfx.slam(1); P.shake = Math.max(P.shake, clamp(9 - near / 30, 0, 9)); } } if (o.sq > 0) o.sq--;
  // 삼킨 것이 배 속에서 울리면 땅벌레가 아귀에게 온다
  if (o.belly.some(noisy)) { const loud = o.belly.some(b => b.clock || b.echo); if (tick % (loud ? 8 : BEAT / 2) === 0) makeNoise(loud ? 3 : 6, cx, cy, 30); if (loud ? tick % 42 === 0 : tick % (BEAT / 2) === 0) { loud ? sfx.alarm() : sfx.beat(1); ring({ x: cx, y: cy, r: 60, t: 0, c: '#c4554a' }); } worm.rest = Math.min(worm.rest, 60); if (o.state === 'full') o.state = 'awake'; }
  if (o.state === 'full') { P = me; return; }
  const clock = bombs.find(b => b.t < RING1 && Math.hypot(b.x - cx, b.y - cy) < (b.t >= RING0 ? W : 60)), heard = noise > (o.phase > 1 ? 5 : 12) && ear.age < 90 && Math.abs(ear.y - cy) < 210 && Math.abs(ear.x - cx) < W, seen = !P.dead && near < 200 && P.y > hall.top && o.phase === 1;
  if (o.state === 'sleep') { if (clock || noise > 18 && heard && Math.hypot(ear.x - cx, ear.y - cy) < 190 || near < 20 && !P.dead) rouse(); P = me; return; }
  if (o.safe > 0) o.safe--; if (o.daze > 0) { if (--o.daze === 0) o.safe = 26; P = me; return; }
  if (o.gape > 0) { if (tick % 30 === 0) { sfx.bell(1); ring({ x: cx, y: cy, r: 40, t: 0, c: '#ffd27a' }); } if (--o.gape === 0) { o.cd = 12; sfx.roar(); P.shake = Math.max(P.shake, 8); surge(cx, o.y + FOEH, '110,230,210', 'glutton', 110); } P = me; return; }
  if (o.phase > 2 && o.combo >= 3 && o.ground && !o.act) { o.combo = 0; o.gape = 200; o.vx = 0; sfx.toll(); sfx.hiss(4); P = me; return; }
  const spot = clock || (heard ? ear : seen ? { x: P.x + 3, y: P.y + 5 } : null);
  if (o.phase > 1 && !spot && tick % 110 === 0) o.roam = 40 + R() * (W - 80);
  if (spot || o.phase > 1) o.calm = 0; else if (!o.belly.some(noisy) && (++o.calm > 300 && o.ground && Math.abs(exits[0].x - cx) < 14 || o.calm > 2400)) { o.state = 'sleep'; o.gulp = 0; P = me; return; }
  const goal = spot || (o.phase > 1 && o.roam ? { x: o.roam, y: cy } : null) || (o.calm > 200 ? { x: exits[0].x, y: cy, home: true } : null); if (o.cd > 0) o.cd--;
  if (o.act > 0) { o.sq = 6; if (--o.act === 0) { o.act = -1; o.vy = -4.1; o.y -= 1; o.vx = clamp(((goal ? goal.x : cx) - cx) / 48, -4, 4); sfx.hiss(3); } }
  else if (o.gulp > 0) { if (--o.gulp < 62) suck(); if (o.gulp === 61) sfx.hiss(4); }
  else if (o.ground && goal) {
    const dx = goal.x - cx, dy = goal.y - cy; if (Math.abs(dx) > 4) o.face = Math.sign(dx);
    if (o.phase < 3 && o.cd <= 0 && o.combo % 2 === 0 && !goal.home && Math.hypot(dx, dy) < 88) { o.combo++; o.gulp = 100; o.cd = rage ? 70 : 120; sfx.charge(.6); }
    else if (o.cd <= 0 && !goal.home && Math.abs(dx) < 210) { o.act = o.phase > 2 ? 17 : rage ? 23 : 32; sfx.charge(.5); }
    else if (--o.hop <= 0) { o.hop = 34 + rnd(16); if (hits(o.x + o.face * 5, o.y - 4, FOEW, FOEH)) chew(); o.vx = o.face * clamp(Math.abs(dx) / 22, .4, 2.1); o.vy = dy < -20 ? -3.5 : -2.4; }
  }
  if (!o.ground && goal && Math.abs(o.vx) < .1) o.vx = o.face * .9;
  everyone(() => {
    if (P.dead || !overlap(P, 6, 11, o, FOEW, FOEH)) return; if (P.fell > .7 && P.y + 11 < o.y + 10) { P.vy = P.in.u ? -3.4 : -2.7; P.fell = P.drop = 0; P.inv = Math.max(P.inv, 14); o.sq = 10; sfx.stomp(); if (o.phase === 2) hurtFoe(8, false, P.x + 3, o.y); return; }
    if (!P.inv && o.gulp <= 0 && !o.safe) { hurt(1, 'glutton'); P.vx = Math.sign(P.x + 3 - cx || 1) * 3.4; P.vy = -2.4; }
  });
  P = me;
}

// ---------- 그림 ----------
bake('tooth', 11, 11, 1, p => p.sh(p.lg(0, 0, 11, 11, '#fffaf0', '#d8c49a', '#7a5a3c'), 'M1 2.4Q5.5 -.6 10 2.4Q9.6 7 5 11Q5.6 7.4 4 6Q1.2 5 1 2.4Z').ln('#a03038', .8, 'M1.2 2.8Q5.5 .8 9.8 2.8').ln('rgba(120,80,50,.6)', .4, 'M7 4Q7.2 6 6 8'));
bake('eyeball', 11, 11, 1, p => p.el(p.rg(4, 4, 7, '#ffffff', '#f4e2d0', '#b87a70'), 5.5, 5.5, 5.3).ln('#c4554a', .4, 'M1 4Q2.4 4.6 3 4M1.4 8Q2.6 7.4 3.2 7.8M9 9.4Q8.4 8.4 8.8 7.6').el(p.rg(5.8, 5.2, 3, '#f0a070', '#a83440', '#3c0c18'), 6.2, 5.4, 2.8).el('#120810', 6.2, 5.4, 1, 2).el('#fff', 5.2, 4.2, .7));
bake('glassheart', 11, 11, 1, (p, q) => { q.scale(1.22, 1.22); ((p, q) => p.ln('#3a3f55', 1.3, 'M3 2.6L2.4 .6M5.8 2.6L6.6 .6').sh(p.rg(3.6, 3.4, 6, '#ffffff', '#c8dcf0', '#5a7aa8'), 'M4.5 8.7C1 6.6 .4 4.6 1 3.2C1.8 1.6 3.8 1.8 4.5 3C5.2 1.8 7.2 1.6 8 3.2C8.6 4.6 8 6.6 4.5 8.7Z').el(p.rg(4.5, 5, 2.2, '#ffffff', '#ff5a6a', 'rgba(140,20,40,0)'), 4.5, 5, 2.2).ln('#26304c', .4, 'M5.6 2.8L4.4 4.6L5.6 5.6L4.4 7.6M4.4 4.6L2.6 5'))(p, q); });
// 심해에서 올라온 것. 어둠 속에서는 등불과 이빨부터 보인다
function foeShape(p, q, o) {
  const open = o.open || 0, sq = o.sq || 0, awake = o.awake, s = sq + (o.full ? 2.6 : 0), t = 2 + sq * 2.6 - (o.up || 0), uy = t + 8.6 - open * 7.5, ly = 19.4 + open * 2.2, lit = o.lit == null ? 1 : o.lit;
  const HIDE = ['#335662', '#132833', '#080f17', '#030509'], glow = (x, y, r, k, c = '120,255,226') => { q.save(); q.globalCompositeOperation = 'lighter'; q.globalAlpha = k; p.el(p.rg(x, y, r, `rgba(${c},.95)`, `rgba(${c},.3)`, `rgba(${c},0)`), x, y, r); q.restore(); };
  // 꼬리와 등지느러미 가시
  const w = Math.sin(tick * .06) * 1.4; p.sh(p.lg(-14, 0, 6, 0, '#1e4250', '#080f17'), `M6 ${14 + sq}C0 15 -5 ${14 + w} -9 ${9 + w}L-15 ${4 + w}L-12.4 ${11 + w}L-17 ${15 + w}L-10.4 ${16.6 + w}L-13 ${22 + w * .4}C-6 21 0 23.6 6 23.8Z`).ln('rgba(130,220,214,.4)', .4, `M-9 ${12 + w}L-14 ${6 + w}M-9 ${13.6 + w}L-15.6 ${15 + w}M-8.6 ${15.6 + w}L-12 ${20.6 + w * .5}`);
  const spine = [[-1, 12, 6], [2.6, 7, 9], [7, 3.4, 11], [11.8, 1.4, 11.6], [16.6, 1, 9]].map(([x, y, h]) => [x, y + t - 1, x - h * .55, y + t - 1 - h]); p.sh(p.lg(0, t - 12, 0, t + 8, 'rgba(70,150,160,.6)', 'rgba(16,40,52,.95)'), 'M' + spine.map(([x, y, u, v], k) => { const n = spine[k + 1]; return `${u} ${v}L${n ? `${(u + n[0]) / 2 + 1} ${(v + n[1]) / 2 + 1.6}` : `${x + 3} ${y + 2}`}`; }).join('L') + `L16 ${t + 6}L-2 ${t + 14}Z`); for (const [x, y, u, v] of spine) p.seg('#0a141c', 1.5, x, y + 2, u, v).seg('#7fb0b4', .55, x, y + 2, u, v);
  // 입안
  p.sh('#0a0308', `M9 ${13 + sq}L33 ${uy}L36 ${ly}L14 22.6Z`); if (open > .05) { p.sh(p.rg(17, 16, 15, '#d8324a', '#6a1024', '#14040c'), `M11 ${13.4 + sq}Q22 ${uy + 2} 32.6 ${uy + 1.6}L34.6 ${ly}Q22 ${ly + 2.4} 14 21.4Z`).el('#080206', 15.6, 16.6, 3 + open * 2, 2 + open * 3); }
  const fang = (x, y, h, d) => p.sh(p.lg(0, y, 0, y + h * d, '#8fa99a', '#f6fbe6'), `M${x - .85} ${y}Q${x - .1} ${y + h * d * .5} ${x + .5} ${y + h * d}Q${x + .9} ${y + h * d * .4} ${x + .95} ${y}Z`);
  // 아래턱
  const jaw = x => ly + 1 - Math.max(0, x - 16) * .1; for (const [x, h] of [[14, 3], [17, 5.4], [20.2, 4], [23.4, 6.6], [26.6, 4.6], [30, 7.4], [33.4, 5]]) fang(x, jaw(x) + .8, h + open * 1.6, -1);
  p.sh(p.lg(0, 15, 0, 24, ...HIDE), `M${3 - s} 23.9C${1 - s} 18 5 14 9 ${13 + sq}C10 17 13 ${ly} 18 ${ly + 1}L36 ${ly - 1.2}C39.4 ${ly - 1} ${38 + s * .4} ${22 + open * .6} 33 ${23.4 + open * .4}Q20 24.8 ${3 - s} 23.9Z`).ln('rgba(140,220,214,.55)', .5, `M18 ${ly + 1.2}L36 ${ly - .9}`);
  // 머리와 몸통
  const face = `C${28 + s} ${t + 1 - open * 5} ${33 + s * .4} ${uy - 5} 36.6 ${uy - .6}C36.8 ${uy + 1} 35 ${uy + 1.6} 33 ${uy + 1.4}C25 ${uy + 1.6} 17 ${11.6 + sq + open} 11 ${14.6 + sq}`; p.sh(p.rg(15, t + 1, 25, ...HIDE), `M${-1 - s} 23.8C${-5 - s} 14 1 ${t} 12 ${t - .8}${face}C10 19 11 22 13 23.9Z`);
  for (const [x, h] of [[15.4, 3.4], [18.4, 5.8], [21.8, 4.2], [25, 7], [28.4, 4.8], [31.4, 7.6], [34.4, 4.4]]) fang(x, uy + 1.2 + Math.max(0, 33 - x) * (.12 + open * .14), h + open * 1.4, 1);
  p.ln('rgba(170,236,226,.6)', .55, `M1 ${t + 9}C3 ${t + 3} 7 ${t + .6} 12 ${t}C20 ${t - .4} 27 ${t + 2} 32 ${uy - 3.4}`).ln('#05090f', .7, `M20 ${t + 7.4}Q26 ${t + 6.4} 31 ${uy - .8}M22.6 ${t + 1.2}Q27 ${t + 1.6} 30 ${t + 4.2 - open * 2}`); for (const x of [4, 6.6, 9.2]) p.ln(`rgba(90,230,206,${.15 + lit * .4})`, .7, `M${x} ${13 + sq}q-1.6 3 -.4 6`); for (const [x, y] of [[1, 20], [3.6, 21.6], [6.6, 22.4], [13.6, 20.8]]) p.el(`rgba(130,255,226,${.2 + lit * .6})`, x - s * .5, y, .55);
  // 앞발
  for (const [x, c] of [[9, '#142a36'], [27, '#1c3744']]) { p.sh(c, `M${x - 3} 21.4Q${x} 19.6 ${x + 3.6} 22L${x + 6} 24.2H${x - 3.6}Z`); for (const u of [1.6, 3.8, 6]) p.sh('#cfdcc4', `M${x + u - 1} 23L${x + u + 2} 24.3H${x + u - 1.2}Z`); }
  // 눈과 등불
  const e = t + 4.2 - open * 3.6; for (const [x, y, r] of [[26.4, e, 1.5], [21.6, e - .6, 1.1]]) if (awake) { p.el('#05090f', x, y, r + .9, r + .5).sh('#e8fff2', `M${x - r - .5} ${y - .5}Q${x} ${y - .1} ${x + r + .5} ${y + .6}Q${x} ${y + r + .4} ${x - r - .5} ${y - .5}Z`); glow(x, y + .3, r * 3, .8); } else p.ln('#05090f', .8, `M${x - r - .4} ${y}q${r + .4} .9 ${r * 2 + .8} .3`);
  if (o.torn) { p.ln('#05090f', 1.7, `M15 ${t}C18 ${t - 13} 28 ${t - 14} 31 ${t - 9}`).ln('#4a7480', .7, `M15 ${t}C18 ${t - 13} 28 ${t - 14} 31 ${t - 9}`).el('#a83440', 31, t - 8.6, .9); return; }
  const lx = 40 + Math.sin(tick * .05) * 1.2, y1 = t - 1 + Math.sin(tick * .07) * .8; p.ln('#05090f', 1.7, `M15 ${t}C18 ${t - 13} 34 ${t - 17} ${lx} ${y1 - 2}`).ln('#4a7480', .7, `M15 ${t}C18 ${t - 13} 34 ${t - 17} ${lx} ${y1 - 2}`).sh('#1c3744', `M${lx - 2} ${y1 - 1.6}Q${lx} ${y1 - 4.4} ${lx + 2} ${y1 - 1.6}Z`).el(lit > .5 ? '#f0fff6' : '#5c9c90', lx, y1, 1.9, 2.2).seg('#4a7480', .4, lx, y1 + 2, lx - .5, y1 + 4.6); glow(lx, y1, 9, .15 + lit * .85);
}
bake('glutton', 62, 42, 3, (p, q) => { q.translate(18, 17); foeShape(p, q, { awake: true, open: .55 }); });
function drawFoe(ox, oy) {
  const o = foe; if (!o.on) return; const x = o.x - ox, y = o.y - oy; if (x < -60 || y < -50 || x > VW + 40 || y > VH + 40) return; const awake = o.state === 'awake', b = o.gut > 1 ? Math.sin(tick * .5) * .4 : 0;
  const open = o.gape > 0 ? 1 + Math.sin(tick * .2) * .08 : o.gulp > 62 ? (100 - o.gulp) / 38 * .5 : o.gulp > 0 ? 1 - Math.max(0, 8 - o.gulp) / 8 + Math.sin(tick * .8) * .06 : 0, air = o.ground ? 0 : 1.4;
  cast(x, y, FOEW, FOEH, 26, (p, q) => foeShape(p, q, { awake, torn: o.phase > 1, lit: o.phase > 1 ? .15 : awake ? .9 + Math.sin(tick * .11) * .1 : .3 + Math.sin(tick * .045) * .12, open, sq: o.sq / 10 + b + (awake ? 0 : .35 + Math.sin(tick * .045) * .3), up: air, full: o.state === 'full' }), { flip: o.face < 0, hit: o.hit > 4 });
  if (o.gut) { const g1 = o.gut > 1 ? .35 + Math.sin(tick * .5) * .25 : .2; brush.el(`rgba(240,110,80,${g1})`, x + FOEW / 2, y + 18, 9, 5); }
  if (!awake) { if (tick % 80 < 55) { const q = tick % 80 / 55; snore(x + FOEW / 2 + o.face * 14 + q * 5, y - 2 - q * 12, q); } }
}
