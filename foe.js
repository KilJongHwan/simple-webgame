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
const FOEW = 32, FOEH = 24, foe = { on: false, x: 0, y: 0, vx: 0, vy: 0, state: 'sleep', hop: 0, cd: 0, gulp: 0, calm: 0, face: 1, sq: 0, belly: [], ground: false, phase: 1, hp: 100, k: 0, daze: 0, gape: 0, combo: 0, hit: 0, roam: 0, act: 0, met: false, safe: 0, dive: 0, imp: 0, reel: 0, rest: 0 };
function placeFoe() {
  const e = exits[0]; waves.length = 0; foe.belly = []; foe.on = depth > 0 && level().boss === 'glutton' && !!e; if (!foe.on) return;
  Object.assign(foe, { x: e.x - FOEW / 2, y: e.y - FOEH, vx: 0, vy: 0, state: 'sleep', hop: 0, cd: 0, gulp: 0, calm: 0, face: 1, sq: 0, ground: false, phase: 1, hp: 100, k: 0, daze: 0, gape: 0, combo: 0, hit: 0, roam: 0, act: 0, met: false, safe: 0, dive: 0, imp: 0, reel: 0, rest: 0 }); jets.length = bolts.length = 0;
}
const guarded = e => smith.on && Math.abs(smith.x + SMW / 2 - e.x) < 40 && Math.abs(smith.y + SMH - e.y) < 46 || foe.on && foe.state !== 'full' && Math.abs(foe.x + FOEW / 2 - e.x) < 42 && Math.abs(foe.y + FOEH - e.y) < 46;
const mouthAt = () => spotOn(foe, FOEW, FOEH, 27, 14);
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
// 빈틈에 때리면 충격이 쌓이고, 가득 차면 나동그라져 등불이나 삼킨 종을 드러낸다
function shockFoe(v) {
  const o = foe; if (o.reel > 0 || o.gape > 0 || o.phase === 2) return; o.rest = 0; o.imp += v; if (o.imp < 100) return; Object.assign(o, { imp: 100, act: 0, gulp: 0, k: 0, vx: 0 }); if (o.phase > 2) { o.gape = 230; o.daze = 0; } else o.daze = o.reel = 200;
  stop = 7; sfx.toll(); sfx.stomp(); sfx.slam(1); P.shake = Math.max(P.shake, 9); ring({ x: o.x + FOEW / 2, y: o.y, r: 110, t: 0, c: '#c8fff2' }); puff(o.x + FOEW / 2, o.y + FOEH - 4, 34, .5); cue({ t: 40, x: o.x + FOEW / 2, y: o.y - 10, zoom: 1.25, slow: 3, dark: .35 });
}
// loud: 배 속에서 터진 메아리나 땅벌레의 이빨처럼 속까지 흔드는 충격
function hurtFoe(v, loud, x, y) {
  const o = foe; if (!o.on || o.dive || cine.hold) return; if (o.state !== 'awake') { o.state = 'sleep'; rouse(); return; } o.sq = Math.max(o.sq, 5); for (let k = 0; k < (v > 5 ? 24 : 2); k++) toss(x, y, (R() - .5) * 5, -1 - R() * 3, WATER, true); o.hit = v > 5 ? 7 : 2; if (v > 5) { P.shake = Math.max(P.shake, 6); sfx.splat(); stop = 4; }
  if (o.phase !== 2) { shockFoe(loud ? 60 : v * (v > 5 ? .8 : 1)); return; }
  o.hp -= v; if (loud) o.daze = Math.max(o.daze, 60); if (o.hp > 0) return; Object.assign(o, { hp: 0, phase: 3, daze: 0, gulp: 0, act: 0, combo: 0, cd: 20, k: 0, imp: 0 }); waves.length = jets.length = bolts.length = 0; turn(o, FOEW, FOEH, '#ffd27a', spit);
}
function grindFoe(v, x, y, ax) {
  const o = foe, soft = o.daze > 0 || o.phase === 2; if (tick % 4 === 0) { sfx.bite(); P.shake = Math.max(P.shake, 2); } P.heat += .3; const s = gap(o); if (s) { o.k = Math.max(o.k, Math.min(PIECE[s.id].need - 8, o.k + .4)); return; }
  if (!soft) P.vx -= ax * .3; hurtFoe(o.phase === 2 ? v * (o.daze > 0 ? .2 : .1) : o.daze > 0 ? 1.05 : .22, false, x, y);
}
function foeTorn(id) {
  const o = foe; o.gulp = o.act = o.daze = o.gape = o.reel = o.imp = 0; o.cd = 30; note('glutton'); if (id === 'deadbell') { sfx.toll(); burst(); return; }
  o.phase = 2; o.hp = 100; turn(o, FOEW, FOEH, '#8fd8c8', spit);
}
function suck() {
  const o = mouthAt(), pull = (q, w, h, f) => {
    const dx = o.x - q.x - w / 2, dy = o.y - q.y - h / 2, d = Math.hypot(dx, dy) || 1; if (d > 125 || dx * foe.face > 18) return 1e9; const k = f * (1.15 - d / 125); q.vx += dx / d * k; q.vy += dy / d * k - .04; return d;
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
// 잠수: 바닥 밑으로 스며들어 물결만 보이며 쫓아오다가, 멈춘 자리에서 솟구친다
const DIVE = 170;
function diving() {
  const o = foe, n = --o.dive, cx = o.x + FOEW / 2, fy = o.y + FOEH; whom(cx, fy); if (n > DIVE - 26) { if (n % 3 === 0) puff(cx + (R() - .5) * 50, fy - 3, 12, .3); return; }
  if (n > 40) { const dx = P.dead ? 0 : P.x + 3 - cx; if (Math.abs(dx) > 3) { o.face = Math.sign(dx); o.x = clamp(o.x + clamp(dx * .06, -2.5, 2.5), 30, W - 30 - FOEW); } if (n % 2 === 0) toss(cx + (R() - .5) * 30, fy - 1, (R() - .5) * 2, -1 - R() * 2, WATER, true); if (n % 22 === 0) { sfx.thud(); ring({ x: cx, y: fy, r: 34, t: 0, c: o.phase > 2 ? '#ffc46a' : '#ff6a6a' }); quake(cx, 3); } return; }
  if (n === 40) { sfx.charge(.6); for (const u of [-18, 0, 18]) jets.push({ x: cx + u, y: fy, t: 40 + JET, by: 'glutton' }); } if (n > 0) { everyone(() => { P.shake = Math.max(P.shake, 2); }); return; }
  o.vy = -4.6; o.y -= 2; o.ground = false; o.act = -1; o.vx = o.face * 1.2; sfx.roar(); sfx.splat(); quake(cx, 12); smash(cx - 36, fy - 60, 72, 58); for (let k = 0; k < 70; k++) toss(cx + (R() - .5) * 50, fy - 4, (R() - .5) * 6, -2 - R() * 6, WATER, true);
}
// 배 속의 종이 울려 소리가 위로 흩어졌다 쏟아진다
function knell(x, y) { sfx.toll(); ring({ x, y, r: 90, t: 0, c: '#ffd27a' }); for (let k = 0; k < 7; k++) { const a = -.8 - k * .257; bolts.push({ x: x + Math.cos(a) * 20, y: y - 8 + Math.sin(a) * 14, vx: Math.cos(a) * 1.8, vy: Math.sin(a) * 1.8, t: 240, by: 'glutton' }); } }
function stepFoe() {
  const o = foe; if (!o.on) return; if (o.dive > 0) { diving(); P = me; return; } if (o.reel > 0) o.reel--; if (++o.rest > 200 && o.imp > 0 && !o.reel && !o.gape) o.imp = Math.max(0, o.imp - .12); o.gut = o.belly.length ? o.belly.some(noisy) ? 2 : 1 : 0; const cx = o.x + FOEW / 2, cy = o.y + FOEH / 2; whom(cx, cy); const near = Math.hypot(P.x + 3 - cx, P.y + 5 - cy); if (near < 150) note('glutton');
  if (worm.on && !worm.flee && Math.hypot(worm.x - cx, worm.y - cy) < 27) { worm.flee = 1; hurtFoe(50, true, cx, cy); P = me; return; } if (o.hit > 0) o.hit--; const rage = o.phase > 1;
  o.vy = Math.min(5, o.vy + .17); const fell = o.vy, air = !o.ground; move(o, FOEW, FOEH, 3); if (o.ground) { o.vx *= .75; if (fell > 1.5) { o.sq = 8; sfx.slam(.3); P.shake = Math.max(P.shake, clamp(4 - near / 60, 0, 4)); ownNoise(1.5, cx, cy); } if (air && o.act < 0) { o.act = 0; o.daze = o.phase === 1 ? 115 : o.phase === 2 ? 78 : 66; if (o.phase > 2) knell(cx, o.y); smash(cx - 36, o.y - 24, 72, 44); puff(cx, o.y + FOEH - 3, 30, .5); quake(cx, 9); o.combo++; o.cd = o.phase > 2 ? 6 : rage ? 40 : 60; o.vx = 0; surge(cx, o.y + FOEH, '110,230,210', 'glutton'); sfx.slam(1); P.shake = Math.max(P.shake, clamp(9 - near / 30, 0, 9)); } } if (o.sq > 0) o.sq--;
  // 삼킨 것이 배 속에서 울리면 땅벌레가 아귀에게 온다
  if (o.belly.some(noisy)) { const loud = o.belly.some(b => b.clock || b.echo); if (tick % (loud ? 8 : BEAT / 2) === 0) makeNoise(loud ? 3 : 6, cx, cy, 30); if (loud ? tick % 42 === 0 : tick % (BEAT / 2) === 0) { loud ? sfx.alarm() : sfx.beat(1); ring({ x: cx, y: cy, r: 60, t: 0, c: '#c4554a' }); } worm.rest = Math.min(worm.rest, 60); if (o.state === 'full') o.state = 'awake'; }
  if (o.state === 'full') { P = me; return; }
  const clock = bombs.find(b => b.t < RING1 && Math.hypot(b.x - cx, b.y - cy) < (b.t >= RING0 ? W : 60)), heard = noise > (o.phase > 1 ? 5 : 12) && ear.age < 90 && Math.abs(ear.y - cy) < 210 && Math.abs(ear.x - cx) < W, seen = !P.dead && near < 200 && P.y > hall.top && o.phase === 1;
  if (o.state === 'sleep') { if (clock || noise > 18 && heard && Math.hypot(ear.x - cx, ear.y - cy) < 190 || near < 20 && !P.dead) rouse(); P = me; return; }
  if (o.safe > 0) o.safe--; if (o.daze > 0) { if (--o.daze === 0) { o.safe = 26; if (o.imp >= 100) { o.imp = 35; sfx.roar(); surge(cx, o.y + FOEH, '110,230,210', 'glutton', 110); } } P = me; return; }
  if (o.gape > 0) { if (tick % 30 === 0) { sfx.bell(1); ring({ x: cx, y: cy, r: 40, t: 0, c: '#ffd27a' }); } if (--o.gape === 0) { o.imp = 35; o.cd = 12; sfx.roar(); P.shake = Math.max(P.shake, 8); surge(cx, o.y + FOEH, '110,230,210', 'glutton', 110); } P = me; return; }
  const spot = clock || (heard ? ear : seen ? { x: P.x + 3, y: P.y + 5 } : null);
  if (o.phase > 1 && !spot && tick % 110 === 0) o.roam = 40 + R() * (W - 80);
  if (spot || o.phase > 1) o.calm = 0; else if (!o.belly.some(noisy) && (++o.calm > 300 && o.ground && Math.abs(exits[0].x - cx) < 14 || o.calm > 2400)) { o.state = 'sleep'; o.gulp = 0; P = me; return; }
  const goal = spot || (o.phase > 1 && o.roam ? { x: o.roam, y: cy } : null) || (o.calm > 200 ? { x: exits[0].x, y: cy, home: true } : null); if (o.cd > 0) o.cd--;
  if (o.act > 0) { o.sq = 6; if (--o.act === 0) { o.act = -1; o.vy = -4.1; o.y -= 1; o.vx = clamp(((goal ? goal.x : cx) - cx) / 48, -4, 4); sfx.hiss(3); } }
  else if (o.gulp > 0) { if (--o.gulp < 62) suck(); if (o.gulp === 61) sfx.hiss(4); }
  else if (o.ground && goal) {
    const dx = goal.x - cx, dy = goal.y - cy; if (Math.abs(dx) > 4) o.face = Math.sign(dx);
    if (o.phase > 1 && o.cd <= 0 && o.combo % 3 === 2 && !goal.home) { o.combo++; o.dive = DIVE; o.vx = 0; sfx.hiss(3); sfx.rumble(); }
    else if (o.phase < 3 && o.cd <= 0 && o.combo % 2 === 0 && !goal.home && Math.hypot(dx, dy) < 110) { o.combo++; o.gulp = 100; o.cd = rage ? 70 : 120; sfx.charge(.6); }
    else if (o.cd <= 0 && !goal.home && Math.abs(dx) < 210) { o.act = o.phase > 2 ? 17 : rage ? 23 : 32; sfx.charge(.5); }
    else if (--o.hop <= 0) { o.hop = 34 + rnd(16); if (hits(o.x + o.face * 5, o.y - 4, FOEW, FOEH)) chew(); o.vx = o.face * clamp(Math.abs(dx) / 22, .4, 2.1); o.vy = dy < -20 ? -3.5 : -2.4; }
  }
  if (!o.ground && goal && Math.abs(o.vx) < .1) o.vx = o.face * .9;
  everyone(() => {
    if (P.dead || !overlap(P, 6, 11, { x: o.x - 8, y: o.y - 6 }, FOEW + 16, FOEH + 6)) return; if (P.fell > .7 && P.y + 11 < o.y + 6) { P.vy = P.in.u ? -3.4 : -2.7; P.fell = P.drop = 0; P.inv = Math.max(P.inv, 14); o.sq = 10; sfx.stomp(); hurtFoe(8, false, P.x + 3, o.y); return; }
    if (!P.inv && o.gulp <= 0 && !o.safe && !o.daze) { hurt(1, 'glutton'); P.vx = Math.sign(P.x + 3 - cx || 1) * 3.4; P.vy = -2.4; }
  });
  P = me;
}

// ---------- 그림 ----------
bake('tooth', 11, 11, 1, p => p.sh(p.lg(0, 0, 11, 11, '#fffaf0', '#d8c49a', '#7a5a3c'), 'M1 2.4Q5.5 -.6 10 2.4Q9.6 7 5 11Q5.6 7.4 4 6Q1.2 5 1 2.4Z').ln('#a03038', .8, 'M1.2 2.8Q5.5 .8 9.8 2.8').ln('rgba(120,80,50,.6)', .4, 'M7 4Q7.2 6 6 8'));
bake('eyeball', 11, 11, 1, p => p.el(p.rg(4, 4, 7, '#ffffff', '#f4e2d0', '#b87a70'), 5.5, 5.5, 5.3).ln('#c4554a', .4, 'M1 4Q2.4 4.6 3 4M1.4 8Q2.6 7.4 3.2 7.8M9 9.4Q8.4 8.4 8.8 7.6').el(p.rg(5.8, 5.2, 3, '#f0a070', '#a83440', '#3c0c18'), 6.2, 5.4, 2.8).el('#120810', 6.2, 5.4, 1, 2).el('#fff', 5.2, 4.2, .7));
bake('glassheart', 11, 11, 1, (p, q) => { q.scale(1.22, 1.22); ((p, q) => p.ln('#3a3f55', 1.3, 'M3 2.6L2.4 .6M5.8 2.6L6.6 .6').sh(p.rg(3.6, 3.4, 6, '#ffffff', '#c8dcf0', '#5a7aa8'), 'M4.5 8.7C1 6.6 .4 4.6 1 3.2C1.8 1.6 3.8 1.8 4.5 3C5.2 1.8 7.2 1.6 8 3.2C8.6 4.6 8 6.6 4.5 8.7Z').el(p.rg(4.5, 5, 2.2, '#ffffff', '#ff5a6a', 'rgba(140,20,40,0)'), 4.5, 5, 2.2).ln('#26304c', .4, 'M5.6 2.8L4.4 4.6L5.6 5.6L4.4 7.6M4.4 4.6L2.6 5'))(p, q); });
bake('glutton', 62, 42, 3, (p, q) => { q.translate(18, 17); foeShape(p, q, { awake: true, open: .55 }); });
function drawFoe(ox, oy) {
  const o = foe; if (!o.on) return; const x = o.x + FOEW / 2 - ox, y = o.y + FOEH - oy; if (x < -110 || y < -10 || x > VW + 110 || y > VH + 90) return; const awake = o.state === 'awake', b = o.gut > 1 ? Math.sin(tick * .5) * .3 : 0;
  let open = o.gape > 0 ? 1 + Math.sin(tick * .2) * .08 : o.reel > 0 ? .5 + Math.sin(tick * .3) * .06 : o.gulp > 62 ? (100 - o.gulp) / 38 * .5 : o.gulp > 0 ? 1 - Math.max(0, 8 - o.gulp) / 8 + Math.sin(tick * .8) * .06 : o.act > 0 ? .3 : o.ground ? .06 + Math.sin(tick * .06) * .04 : .85;
  if (o.posed !== tick) { o.posed = tick; o.mouth = (o.mouth || 0) + (open - (o.mouth || 0)) * .28; const lean = o.reel > 0 || o.gape > 0 ? .1 : o.act > 0 ? .14 : o.ground ? 0 : clamp(o.vy * .09, -.42, .42); o.lean = (o.lean || 0) + (lean - (o.lean || 0)) * .22; } open = o.mouth;
  const sink = o.dive > 0 ? o.dive > DIVE - 26 ? (DIVE - o.dive) / 26 : 1 : 0, rage = o.phase > 1, how = { awake, torn: rage, phase: o.phase, lit: rage ? .3 + Math.sin(tick * .2) * .15 : o.reel > 0 ? tick % 14 < 7 ? .9 : .2 : awake ? .9 + Math.sin(tick * .11) * .1 : .3 + Math.sin(tick * .045) * .12, open, sq: Math.min(.5, o.sq / 20) + b + (awake ? 0 : .3 + Math.sin(tick * .045) * .25), full: o.state === 'full' };
  vg.save(); vg.beginPath(); vg.rect(-200, -300, VW + 400, y + 300 + (sink || o.ground ? 1 : 40)); vg.clip(); vg.translate(x, y + sink * 74); vg.scale(o.face * BULK, BULK); vg.rotate(o.lean || 0); vg.translate(-FOEW / 2, -FOEH - .4);
  if (sink < 1) { foeShape(brush, vg, how); if (o.hit > 3) { vg.globalCompositeOperation = 'lighter'; vg.globalAlpha = .7; foeShape(brush, vg, how); } } vg.restore();
  if (sink >= 1) { const c = o.phase > 2 ? '255,190,90' : '255,80,84', w = Math.sin(tick * .4); vg.save(); vg.beginPath(); vg.rect(x - 80, y - 60, 160, 60.5); vg.clip(); for (const [u, h] of [[-26, 18], [-9, 30], [9, 25], [24, 15]]) plate(brush, brush.lg(0, y - h, 0, y, '#8fb4ba', '#21414c', '#0b1820'), `M${x + (u - 8) * o.face} ${y + 3}L${x + (u - 15) * o.face + w} ${y - h}L${x + (u + 8) * o.face} ${y + 3}`); vg.restore(); aura(brush, vg, x, y, 34, c, .35 + w * .1); vg.fillStyle = `rgba(${c},.6)`; vg.beginPath(); vg.ellipse(x, y, 30 + w * 3, 1.6, 0, 0, 7); vg.fill(); }
  if (o.gut && !sink) { const g1 = o.gut > 1 ? .35 + Math.sin(tick * .5) * .25 : .2; brush.el(`rgba(240,110,80,${g1})`, x - o.face * 14, y - 18, 20, 11); }
  if (!awake) { if (tick % 80 < 55) { const q = tick % 80 / 55; snore(x + o.face * 30 + q * 5, y - 50 - q * 12, q); } }
}
