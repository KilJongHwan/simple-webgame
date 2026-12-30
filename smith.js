'use strict';
// ---------- 드론 떼: 천공기가 없는 층에서 큰 소리를 내면 몰려온다 ----------
let flockRest = 0;
function stepFlock() {
  if (flockRest > 0) { flockRest--; return; } if (level().hunter !== 'flock' || noise < 99 || smith.on && smith.state === 'awake') return; // 바르단이 깨어 있으면 드론도 물러나 있다
  flockRest = 1100; noise = 40; let got = 0;
  for (let k = 0; k < 3000 && got < 5 && bats.length < 26; k++) {
    const a = R() * 6.283, r = 150 + R() * 130, x = ear.x + Math.cos(a) * r | 0, y = ear.y + Math.sin(a) * r | 0; if (x < 12 || y < 12 || x > W - 20 || y > H - 20 || inShop(x, y) || team.some(p => Math.hypot(p.x - x, p.y - y) < 110) || hits(x, y, 7, 5)) continue;
    bats.push({ x, y, vx: 0, vy: 0, hp: 8, awake: true, load: null, cd: 0, turn: R() * 6 }); got++;
  }
  sfx.roar(); setTimeout(() => sfx.screech(), 250); P.shake = Math.max(P.shake, 6); ring({ x: ear.x, y: ear.y, r: 150, t: 0, c: '#8a5fb0' });
}

// ---------- 순찰 기갑: 등껍질이 단단해 한 번 밟으면 뒤집히고, 뒤집힌 채로 밟혀야 죽는다 ----------
function stepBeetle(s, dx, dy, d) {
  if (s.flip > 0) s.flip--;
  if (!P.dead && P.fell > .7 && P.y + 11 < s.y + 5 && overlap(P, 6, 12, s, 8, 6)) {
    if (s.flip > 0) { s.hp = 0; } else { s.flip = 260; s.vx = 0; s.vy = -1.4; sfx.block(); } s.hit = 6; s.awake = true; P.vy = P.in.u ? -3.3 : -2.5; P.fell = P.drop = 0; P.inv = Math.max(P.inv, 12); stop = 2; return;
  }
  if (!s.awake || s.flip > 0) return; if (!s.dir) s.dir = Math.sign(dx) || 1; const see = !P.dead && Math.abs(dy) < 16 && d < 110;
  if (s.ground) {
    if (see && tick % 20 === 0) s.dir = Math.sign(dx) || s.dir; const X = s.x + (s.dir > 0 ? 9 : -2);
    if (hits(s.x + s.dir * 2, s.y - 3, 8, 6) || !hits(X, s.y + 6, 1, 10)) { s.dir *= -1; s.vx = 0; } else s.vx = s.dir * (see ? 1.25 : .55);
  }
  if (!P.dead && !P.inv && overlap(P, 6, 11, s, 8, 6)) { hurt(1, 'beetle'); P.vx = Math.sign(dx || 1) * 3; P.vy = -2.2; }
}
function beetleShape(p, o) {
  const w = o.walk || 0; for (let k = 0; k < 3; k++) for (const s of [-1, 1]) { const x = 4.5 + (k - 1) * 2.6; p.seg('#1a1420', .7, x, 5, x + s * .8 + Math.sin(w + k * 2 + s) * .7, 7); }
  p.sh(p.rg(3.4, 1.4, 7, '#9fb4c0', '#4c6272', '#1e2a38'), 'M-.6 5.4C-.8 .8 1.6 -1.4 4.4 -1.4C7.4 -1.4 9.2 1 9 5.4Z').ln('#1a2430', .45, 'M4.2 -1.3Q4.8 2 4.4 5.2').ln('rgba(255,255,255,.55)', .5, 'M1 2Q1.8 .2 3.2 -.2').el('#2a2030', 9.2, 3.8, 1.7, 1.6).ln('#2a2030', .6, 'M10 2.6Q11.4 1.4 11.2 .4');
  if (o.awake) p.el('#ffcf6a', 9.8, 3.4, .6); else p.seg('#cfc6b4', .35, 9.2, 3.7, 10.2, 3.7);
}
bake('beetle', 12, 10, 2, (p, q) => { q.translate(.8, 2); beetleShape(p, { awake: true }); });
function drawBeetle(s, x, y) {
  const up = s.flip > 0; cast(x - .5, y - .4, 9, 7, 5, (p, q) => { if (up) { q.translate(0, 5.4); q.scale(1, -1); } beetleShape(p, { awake: s.awake && !up, walk: up ? tick * .6 : s.awake ? tick * .35 : 0 }); }, { hit: s.hit, flip: (s.dir || 1) < 0, rot: up && s.flip < 60 ? Math.sin(tick * .8) * .14 : 0, ax: 4.5, ay: 3 });
}

// ---------- 충격파와 불똥: 바닥을 타고 번지는 파도는 뛰어넘고, 떨어진 불똥은 비켜 간다 ----------
const waves = [], coals = [];
function surge(x, y, c, by, far = 74) { for (const s of [-1, 1]) waves.push({ x: x + s * 8, y, s, c, by, t: far, all: far }); }
function stepWaves() {
  for (let k = waves.length - 1; k >= 0; k--) {
    const w = waves[k]; w.x += w.s * 2.3; const X = w.x | 0, Y = w.y | 0; if (--w.t <= 0 || X < 6 || X > W - 7 || SOLID[m[(Y - 5) * W + X]] || !hits(X, Y - 2, 1, 6)) { waves.splice(k, 1); continue; }
    if (tick & 1) toss(X, Y - 3, w.s * R() * 1.2, -1 - R() * 1.6, w.by === 'smith' ? FIRE : WATER, true);
    everyone(() => { if (P.dead || P.inv || Math.abs(P.x + 3 - w.x) > 6 || P.y + 11 < w.y - 5 || P.y > w.y) return; hurt(1, w.by); P.vx = w.s * 2.6; P.vy = -2.6; });
  }
  for (let k = coals.length - 1; k >= 0; k--) {
    const c = coals[k]; if (c.t > 0) { if (--c.t <= 0) { coals.splice(k, 1); continue; } if (tick % 4 === 0) toss(c.x, c.y - 2, (R() - .5) * .6, -.8 - R(), FIRE, true); }
    else { c.vy += .13; c.x += c.vx; c.y += c.vy; if (c.x < 6 || c.x > W - 7 || c.y > H - 7) { coals.splice(k, 1); continue; } if (tick & 1) toss(c.x, c.y, 0, 0, FIRE, true); if (c.vy > 0 && SOLID[m[(c.y + 2 | 0) * W + (c.x | 0)]]) { c.t = 64; sfx.thud(); } }
    everyone(() => { if (P.dead || P.inv || !overlap(P, 6, 11, { x: c.x - 3, y: c.y - 4 }, 6, 7)) return; hurt(1, 'smith'); P.vy = -2.4; });
  }
  P = me;
}
function drawWaves(ox, oy) {
  const glow = (x, y, r, a, c) => { const q = vg.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); vg.fillStyle = q; vg.fillRect(x - r, y - r, r * 2, r * 2); };
  for (const w of waves) { const x = w.x - ox, y = w.y - oy, a = Math.min(1, w.t / 16), h = 7 + Math.sin(tick * .7) * 1.4; glow(x, y - 3, 15, .5 * a, w.c); for (const [k, c] of [[1, `rgba(${w.c},${.85 * a})`], [.55, `rgba(255,250,220,${a})`]]) { vg.fillStyle = c; vg.beginPath(); vg.moveTo(x - w.s * 9 * k, y); vg.quadraticCurveTo(x - w.s * 1, y - h * .5 * k, x + w.s * 1.5, y - h * k); vg.quadraticCurveTo(x + w.s * 6 * k, y - h * .5 * k, x + w.s * 3 * k, y); vg.closePath(); vg.fill(); } }
  for (const c of coals) { const x = c.x - ox, y = c.y - oy, a = c.t > 0 ? Math.min(1, c.t / 20) : 1; glow(x, y, 13, .6 * a, '255,120,40'); vg.fillStyle = `rgba(255,236,170,${a})`; vg.beginPath(); vg.ellipse(x, y, c.t > 0 ? 3.6 : 2.6, c.t > 0 ? 1.8 : 2.6, 0, 0, 7); vg.fill(); }
  if (smith.on && smith.act === 'leap' && smith.goal != null) { const x = smith.goal - ox, y = smith.floor - oy; vg.fillStyle = `rgba(255,70,30,${.3 + (tick >> 2 & 1) * .25})`; vg.beginPath(); vg.ellipse(x, y - .5, 20, 3, 0, 0, 7); vg.fill(); }
}

// ---------- 바르단: 도시의 종을 모두 녹여 제 갑옷과 심장으로 삼은 대장장이 ----------
// 1 갑옷: 공격이 빗나가 멈춘 틈에 어깨와 가슴을 뜯는다. 2 맨몸: 드러난 속불을 드릴로 판다. 3 심장: 연달아 날뛰다 주저앉으면 심장을 뽑는다
const SMW = 26, SMH = 34, smith = { on: false, x: 0, y: 0, vx: 0, vy: 0, state: 'sleep', phase: 1, tears: 0, k: 0, kneel: 0, combo: 0, hp: 100, dying: 0, hit: 0, met: false, swing: 0, cd: 0, stun: 0, safe: 0, calm: 0, face: 1, ground: false, walk: 0, act: '', at: 0, stuck: 0, goal: null, floor: 0, turn: 0 };
function placeSmith() {
  const e = exits[0]; smith.on = depth > 0 && level().boss === 'smith' && !!e; if (!smith.on) return;
  Object.assign(smith, { x: e.x - SMW / 2, y: e.y - SMH, vx: 0, vy: 0, state: 'sleep', phase: 1, tears: 0, k: 0, kneel: 0, combo: 0, hp: 100, dying: 0, hit: 0, met: false, swing: 0, cd: 0, stun: 0, safe: 0, calm: 0, face: 1, ground: false, walk: 0, act: '', at: 0, stuck: 0, goal: null, turn: 0 }); addLoot('moai', clamp(e.x + (e.x > W / 2 ? 26 : -26), 14, W - 14), e.y);
}
function rouseSmith() { if (smith.state !== 'sleep') return; smith.state = 'awake'; smith.calm = 0; smith.cd = 50; smith.safe = 0; sfx.roar(); P.shake = Math.max(P.shake, 6); note('smith'); entrance(smith, SMW, SMH, WHO.smith); }
// 망치가 닿는 앞쪽을 부순다. 발밑은 남긴다
function smash() {
  const o = smith, x0 = o.face > 0 ? o.x + SMW - 2 : o.x - 22; let n = 0;
  for (let y = o.y - 6 | 0; y < (o.y + SMH | 0); y++) for (let x = x0 | 0; x < x0 + 24; x++) { const i = y * W + x; if (x < 5 || y < 5 || x > W - 6 || y > H - 6 || !SOLID[m[i]] || m[i] === BEDROCK || inShop(x, y)) continue; n++; if (R() < .12) toss(x, y, o.face * R() * 3, -R() * 3, m[i], true); put(i, EMPTY); }
  return n;
}
// 보스는 자기가 낸 소리를 쫓지 않는다
function ownNoise(v, x, y) { const was = { ...ear }; makeNoise(v, x, y); Object.assign(ear, was); }
function slamDown(reach = 24) {
  const o = smith, hx = o.x + SMW / 2 + o.face * reach, fy = o.y + SMH; smash(); sfx.slam(1); sfx.boom(10); ownNoise(9, hx, fy); ring({ x: hx, y: fy - 2, r: 74, t: 0, c: '#ffa04a' }); surge(hx, fy, '255,120,40', 'smith'); o.stuck = o.phase === 1 ? 96 : o.phase === 2 ? 84 : 12;
  for (let k = 0; k < 34; k++) toss(hx + (R() - .5) * 20, fy - 2, (R() - .5) * 6, -R() * 4, k & 1 ? FIRE : SMOKE, true);
  everyone(() => {
    const dx = P.x + 3 - hx, dy = P.y + 11 - fy; P.shake = Math.max(P.shake, clamp(9 - Math.hypot(dx, dy) / 30, 0, 9)); if (P.dead || P.inv) return;
    if (Math.abs(dx) < (reach ? 13 : 20) && dy > -34 && dy < 6) { hurt(2, 'smith'); P.vx = (reach ? o.face : Math.sign(dx || 1)) * 4.5; P.vy = -3; }
  });
  for (const s of slimes) if (Math.hypot(s.x - hx, s.y - fy) < 50) { if (s.beetle) s.flip = 260; else s.hp -= 30; s.vy = -2; s.hit = 6; } for (const t of loot) if (!t.price && Math.abs(t.x - hx) < 22 && Math.abs(t.y + t.k.h - fy) < 16) damageLoot(t, .3);
}
const DYING = 110;
// breaks: 갑옷을 깰 수 있는 충격인지. 깰 수 없으면 튕겨 나간다
function hurtSmith(v, breaks, x, y) {
  const o = smith; if (!o.on || o.dying || cine.hold) return; if (o.state === 'sleep') { rouseSmith(); return; } const spark = n => { for (let k = 0; k < n; k++) toss(x, y, (R() - .5) * 6, -1 - R() * 3, FIRE, true); };
  if (o.phase === 1) { if (!breaks) { sfx.block(); spark(14); return; } o.stuck = Math.max(o.stuck, 2); tear(gap(o), Math.sign(o.x + SMW / 2 - x) || 1); return; }
  o.hit = v > 5 ? 7 : 2; if (v > 5) { P.shake = Math.max(P.shake, 6); sfx.stomp(); sfx.boom(8); stop = 4; spark(24); }
  if (o.phase === 3) { if (o.kneel > 0) o.k = Math.max(o.k, Math.min(PIECE.ironheart.need - 12, o.k + v * .5)); return; }
  o.hp -= v; if (o.hp > 0) return; Object.assign(o, { hp: 0, phase: 3, stun: 0, swing: 0, stuck: 0, act: '', goal: null, combo: 0, cd: 20, k: 0, vx: 0 }); waves.length = coals.length = 0; turn(o, SMW, SMH, '#ff3a1a', () => {});
}
function smithTorn(id) {
  const o = smith; Object.assign(o, { swing: 0, stuck: 0, act: '', at: 0, goal: null, cd: 24, vx: 0 }); note('smith');
  if (id === 'pauldron') { o.tears = 1; o.stun = 46; return; }
  if (id === 'breastplate') { o.tears = 2; o.phase = 2; o.hp = 100; o.stun = 20; o.next = 50; return; }
  // 심장을 잃은 거인: 소리가 사라지고, 남은 불이 새어 나오다가 무너진다
  Object.assign(o, { dying: DYING, kneel: 0, stun: 0 }); waves.length = coals.length = 0; everyone(() => { P.inv = Math.max(P.inv, 170); }); cue({ t: DYING + 40, x: o.x + SMW / 2, y: o.y + SMH / 2, zoom: 1.6, bars: .1, dark: .72 });
}
// 드릴은 갑옷에서 불똥만 튀기고 밀려나지만, 틈에 대면 이음새가 벌어진다. 맨몸에는 박힌다
function grindSmith(v, x, y, ax) {
  const o = smith; if (tick % 4 === 0) { sfx.bite(); toss(x, y, -ax * R() * 4, -1 - R() * 2, FIRE, true); P.shake = Math.max(P.shake, 2); }
  if (o.phase === 1) { const s = gap(o); if (s) o.k = Math.max(o.k, Math.min(PIECE[s.id].need - 6, o.k + .7)); else { P.vx -= ax * .5; if (tick % 10 === 0) hurtSmith(0, false, x, y); } return; } hurtSmith(v * .24, false, x, y); P.heat += .4;
}
function dieSmith() {
  const o = smith, x = o.x + SMW / 2, y = o.y + SMH / 2, k = 1 - --o.dying / DYING; o.vy = Math.min(5, o.vy + .2); o.vx = 0; move(o, SMW, SMH, 5);
  if (o.dying > 0) { if (o.dying === DYING - 20 || o.dying === DYING - 46) sfx.beat(1.2); if (o.dying === 44) sfx.charge(.75); if (R() < .2 + k) toss(x + (R() - .5) * 22, o.y + R() * 28, (R() - .5) * 3 * (1 + k), -1 - R() * 3 * (1 + k), FIRE, true); P.shake = Math.max(P.shake, k * 4); return; }
  o.on = false; stop = 5; P.flash = .5; P.shake = 12; sfx.boom(27); sfx.roar(); sfx.toll(); sfx.set(); for (let n = 0; n < 5; n++) ring({ x, y, r: 60 + n * 45, t: -n * 4, c: n & 1 ? '#fff2cc' : '#ff8a3a' });
  for (let n = 0; n < 190; n++) { const a = R() * 6.283, s = 2 + R() * 7; toss(x, y, Math.cos(a) * s, Math.sin(a) * s - 2, n % 3 ? n & 1 ? FIRE : STONE : GOLD, n % 3 > 0); }
  addGood(kit.drill ? pickRelic() : 'steel', x, o.y + SMH - 12, 0); heal(1); pop(x, o.y - 6, '+', '#cf5a4e', true);
}
function stepSmith() {
  stepWaves(); const o = smith; if (!o.on) return; const cx = o.x + SMW / 2, cy = o.y + SMH / 2, fy = o.y + SMH; whom(cx, cy); const near = Math.hypot(P.x + 3 - cx, P.y + 5 - cy), rage = o.phase > 1 ? 2 : 1; if (o.hit > 0) o.hit--; if (o.dying) { dieSmith(); P = me; return; } if (near < 150) note('smith');
  if (o.safe > 0) o.safe--;
  const air = !o.ground; o.vy = Math.min(5, o.vy + .2); move(o, SMW, SMH, 5); if (o.ground && o.act !== 'dash') o.vx *= .8;
  if (o.stun > 0) { if (--o.stun === 0) { if (o.next) { o.next = 0; turn(o, SMW, SMH, '#ff8a3a', () => {}); } else { sfx.roar(); P.shake = Math.max(P.shake, 8); ring({ x: cx, y: cy, r: 120, t: 0, c: '#ff6a2a' }); } } P = me; return; }
  if (o.kneel > 0) { if (tick % (BEAT / 2) === 0) { sfx.beat(1); ring({ x: cx, y: cy, r: 34, t: 0, c: '#ff7a3a' }); } if (--o.kneel === 0) { o.cd = 16; sfx.roar(); surge(cx, fy, '255,120,40', 'smith', 110); P.shake = Math.max(P.shake, 9); } P = me; return; }
  // 맨몸이 되면 천장에서 불똥이 떨어진다
  if (o.phase === 2 && o.state === 'awake' && tick % 230 === 0) everyone(() => { if (!P.dead) for (let k = -1; k < 2; k += 2) coals.push({ x: clamp(P.x + 3 + k * 26 + (R() - .5) * 18, 20, W - 20), y: hall.floor - 120, vx: 0, vy: .2, t: 0 }); });
  const clock = bombs.find(b => b.t < RING1 && Math.hypot(b.x - cx, b.y - cy) < (b.t >= RING0 ? W : 50)), heard = noise > 12 && ear.age < 90 && Math.abs(ear.y - cy) < 210 && Math.abs(ear.x - cx) < W, seen = !P.dead && near < 260 && P.y > hall.top;
  if (o.state === 'sleep') { if (clock || noise > 18 && heard && Math.hypot(ear.x - cx, ear.y - cy) < 190 || near < 20 && !P.dead) rouseSmith(); P = me; return; }
  const me0 = { x: P.x + 3, y: P.y + 5 }, spot = clock || (seen && near < 170 ? me0 : heard ? ear : seen ? me0 : null), busy = o.act || o.swing > 0 || o.stuck > 0;
  if (spot || busy || o.phase > 1) o.calm = 0; else if (++o.calm > 300 && o.ground && Math.abs(exits[0].x - cx) < 8 || o.calm > 2400) { o.state = 'sleep'; P = me; return; }
  const goal = spot || (o.calm > 200 ? { x: exits[0].x, y: fy, home: true } : null);
  if (o.cd > 0 && !busy) o.cd--;
  if (near < 330 && tick % 5 === 0) toss(cx - o.face * (8 + R() * 7), o.y - 6, (R() - .5) * .6, -1 - R() * 1.4, R() < .35 ? FIRE : SMOKE, true);
  const rest = () => { o.act = ''; o.at = 0; o.goal = null; o.cd = o.phase > 2 ? 8 : [64, 44, 26][rage]; };
  if (o.stuck > 0) { if (--o.stuck === 0) { rest(); o.safe = 26; } } // 막 정신을 차린 몸에는 스쳐도 다치지 않는다
  else if (o.swing > 0) { if (--o.swing === 14) slamDown(); if (o.swing === 13) o.swing = 0; }
  else if (o.act === 'leap') {
    if (o.at > 0) { if (goal && o.at > 9) { o.goal = clamp(goal.x, 24, W - 24); if (Math.abs(o.goal - cx) > 6) o.face = Math.sign(o.goal - cx); } if (--o.at === 0) { o.vy = -3.7; o.vx = clamp((o.goal - cx) / 37, -5.4, 5.4); o.y -= 1; o.ground = false; sfx.slam(.5); ownNoise(4, cx, fy); for (let k = 0; k < 18; k++) toss(cx + (R() - .5) * 26, fy - 1, (R() - .5) * 4, -R() * 2, SMOKE, true); } }
    else if (o.ground && air) { o.vx = 0; slamDown(0); o.act = ''; o.goal = null; }
    else if (hits(o.x + o.face * 4, o.y, SMW, SMH - 4)) smash();
  } else if (o.act === 'dash') {
    if (o.at > 0) { o.at--; o.vx = 0; if (tick % 3 === 0) toss(cx - o.face * 14, fy - 2, -o.face * (2 + R() * 2), -R(), SMOKE, true); if (o.at === 0) { o.goal = 0; sfx.roar(); } }
    else {
      if (hits(o.x + o.face * 4, o.y - 2, SMW, SMH - 3)) smash(); const spd = 2.7 + rage * .25, was = o.x; o.vx = o.face * spd; o.walk += .5; o.goal++; if (o.goal % 9 === 0) { sfx.thud(); P.shake = Math.max(P.shake, clamp(4 - near / 70, 0, 4)); ownNoise(3, cx, fy); } toss(cx - o.face * 12, fy - 1, -o.face * R() * 2, -R() * 1.6, tick & 1 ? FIRE : SMOKE, true);
      const wall = o.face > 0 ? o.x > W - SMW - 9 : o.x < 9, past = (cx - P.x - 3) * o.face;
      if (wall) { o.act = ''; o.goal = null; o.vx = -o.face * 2; o.stuck = o.phase === 1 ? 120 : o.phase === 2 ? 110 : 14; sfx.boom(10); P.shake = Math.max(P.shake, 9); } else if (past > 64 || o.goal > 110) { o.act = ''; o.goal = null; o.stuck = o.phase === 1 ? 74 : o.phase === 2 ? 66 : 10; }
    }
  } else if (o.act === 'throw') {
    if (--o.at === 0) { for (let k = -1; k < 2; k++) { const T = 50 + k * 5, to = P.x + 3 + k * 34 * o.face; coals.push({ x: cx + o.face * 10, y: o.y, vx: (to - cx) / T, vy: (P.y + 8 - o.y - .065 * T * T) / T, t: 0 }); } sfx.charge(.4); rest(); }
  } else if (o.phase > 2 && o.combo >= 4 && o.ground) { o.combo = 0; o.kneel = 210; o.vx = 0; sfx.slam(1); sfx.hiss(4); P.shake = Math.max(P.shake, 6); for (let k = 0; k < 40; k++) toss(cx + (R() - .5) * 26, o.y + 10, (R() - .5) * 2, -1 - R() * 2, SMOKE, true);
  } else if (goal && o.ground) {
    const dx = goal.x - cx, dy = goal.y - fy, dist = Math.abs(dx), wall = hits(o.x + o.face * 4, o.y - 5, SMW, SMH); if (dist > 6) o.face = Math.sign(dx);
    const act = (k, n, v) => { o.act = k; o.at = n; o.goal = k === 'leap' ? cx : null; o.vx = 0; o.combo++; if (o.phase > 2) o.at = n * .7 | 0; sfx.charge(v); };
    if (o.cd <= 0 && (!goal.home && dist < 40 && dy > -50 && dy < 24 || wall && dist > 14)) { o.swing = [54, 46, 40][rage]; o.combo++; sfx.charge(.7); }
    else if (o.cd <= 0 && !goal.home && dist < 250 && dy > -110) { const k = o.turn++ % 3; if (rage > 1 && k === 2) act('throw', 24, .5); else if (rage > 0 && k === 1 && dy > -40) act('dash', 36 - rage * 5, .9); else act('leap', 34 - rage * 4, .7); }
    else if (dist > (goal.home ? 3 : 10)) { { o.vx = o.face * ([.85, 1.1, 1.35][rage] + (dist > 110 ? .3 : 0)); o.walk += Math.abs(o.vx) * .16; if (Math.sin(o.walk) > 0 !== Math.sin(o.walk - Math.abs(o.vx) * .16) > 0) { sfx.thud(); P.shake = Math.max(P.shake, clamp(2 - near / 90, 0, 2)); } } }
  }
  const rush = o.act === 'dash' && o.at <= 0, low = rush ? 16 : 0; // 달려들 때는 몸을 숙여 뛰어넘을 수 있다
  everyone(() => {
    if (P.dead || !overlap(P, 6, 11, { x: o.x, y: o.y + low }, SMW, SMH - low)) return; if (!rush && P.fell > .7 && P.y + 11 < o.y + 10) { P.vy = P.in.u ? -3.4 : -2.7; P.fell = P.drop = 0; P.inv = Math.max(P.inv, 14); sfx.block(); return; }
    if (!P.inv && o.swing !== 14 && !o.stuck && !o.safe) { hurt(1, 'smith'); P.vx = Math.sign(P.x + 3 - cx || 1) * 3.4; P.vy = -2.4; }
  });
  P = me;
}
// 검은 철갑 속에서 용광로가 타는 거인. 갑옷이 깨지면 속불이 드러난다
const IRON = ['#5a6078', '#272a3c', '#11111c', '#08070d'], MOLTEN = ['#fff6cc', '#ffb43c', '#f0521c', '#7a1410'];
function warhammer(p, q, x, y, a, hot) {
  q.save(); q.translate(x, y); q.rotate(a);
  p.bx(p.lg(-1.4, 0, 1.4, 0, '#8a6a4a', '#3c2618', '#1a100c'), -1.4, -22, 2.8, 33, .8); for (const u of [-4, 0, 4, 8]) p.bx('#120c10', -1.6, u, 3.2, 1.1, .3); p.sh(p.lg(0, 10, 0, 15, ...IRON), 'M-2.2 10.4H2.2L0 15.6Z');
  p.sh(p.lg(0, -33, 0, -18, ...IRON), 'M-9 -32L-6.6 -33.4H6.6L9 -32V-20L6.6 -18.4H-6.6L-9 -20Z').sh('#11101a', 'M-3.6 -33.4H3.6V-18.4H-3.6Z').ln('#c08a48', .7, 'M-3.6 -33.2V-18.6M3.6 -33.2V-18.6');
  p.sh(p.lg(9, 0, 13, 0, hot > .5 ? '#ff9a34' : '#4a5068', hot > .5 ? '#fff0b0' : '#232536'), 'M9 -32.4L13 -33.6V-18.2L9 -19.6Z').sh(p.lg(-9, 0, -15, 0, ...IRON), 'M-9 -30L-16.4 -25.8L-9 -21.8Z');
  p.ln(`rgba(255,${120 + hot * 90 | 0},40,${.45 + hot * .55})`, .8 + hot * .5, 'M0 -30.8L-2 -27.6H2L0 -24.4M0 -24.4V-21').ln('rgba(255,255,255,.4)', .5, 'M-6.4 -32.6H-4.4M4.6 -32.6H6.4'); q.restore();
}
function gauntlet(p, x, y) { p.el(p.rg(x - 1, y - 1.4, 5, ...IRON), x, y, 3.7, 3.5).ln('#0b0a12', .5, `M${x - 2} ${y - .4}h4M${x - 1.6} ${y + 1.3}h3.4`).ln('rgba(170,184,214,.7)', .5, `M${x - 2.2} ${y - 2.2}q2 -1.4 4 -.2`); }
function limb(p, x0, y0, x1, y1, x2, y2, back) { p.seg('#0b0a12', 6.4, x0, y0, x1, y1).seg(back ? '#1a1b2a' : '#2a2e42', 5, x0, y0, x1, y1).seg('#0b0a12', 7.4, x1, y1, x2, y2).seg(back ? '#20222f' : '#3a4056', 6, x1, y1, x2, y2); if (!back) p.seg('rgba(150,164,198,.6)', .7, x1 - 1.6, y1 - 1.8, x2 - 1.6, y2 - 1.8); }
function pauldron(p, x, y, s) {
  p.sh(p.rg(x - 2 * s, y - 3, 13, ...IRON), `M${x - 8 * s} ${y + 6}C${x - 9 * s} ${y - 4} ${x - 3 * s} ${y - 8} ${x + 2 * s} ${y - 7}C${x + 7 * s} ${y - 6} ${x + 9.6 * s} ${y - 1} ${x + 9 * s} ${y + 6}Q${x} ${y + 2.4} ${x - 8 * s} ${y + 6}Z`);
  for (const [u, v, h] of [[-3, -6.4, 5], [2.4, -6.8, 7], [6.8, -4, 5.4]]) p.sh(p.lg(0, y + v - h, 0, y + v + 2, '#aab4cc', '#2a2e40'), `M${x + (u - 1.7) * s} ${y + v + 1.6}L${x + (u + 1.6) * s} ${y + v - h}L${x + (u + 1.8) * s} ${y + v + 1.8}Z`);
  p.ln('#c08a48', .7, `M${x - 7.4 * s} ${y + 4.4}Q${x} ${y + .8} ${x + 8.6 * s} ${y + 4.4}`).ln('rgba(190,202,230,.65)', .6, `M${x - 6 * s} ${y - 2}Q${x - 3 * s} ${y - 6} ${x + 1.4 * s} ${y - 5.8}`);
}
function smithShape(p, q, o) {
  const w = o.walk || 0, sleep = o.sleep, out = sleep || o.stun, whole = o.plates > 1, fire = o.fire == null ? .8 : o.fire, a = o.arm, dn = out ? 4 : Math.abs(Math.sin(w)) * .7, st = out ? 0 : Math.sin(w) * 3;
  const glow = (x, y, r, k) => { q.save(); q.globalCompositeOperation = 'lighter'; q.globalAlpha = k; p.el(p.rg(x, y, r, 'rgba(255,170,60,.9)', 'rgba(240,80,24,.35)', 'rgba(240,60,20,0)'), x, y, r); q.restore(); };
  // 등 뒤의 굴뚝과 뒤쪽 팔
  for (const [x, h] of [[-1, 15], [4.6, 11]]) p.bx(p.lg(x, 0, x + 4, 0, '#5a6078', '#232536', '#0b0a12'), x, dn - h + 8, 4, h + 2, .6).bx('#0b0a12', x - .6, dn - h + 7, 5.2, 2, .5).el(`rgba(255,130,40,${.25 + fire * .6})`, x + 2, dn - h + 7.4, 1.5, .6);
  const back = Math.max(0, .35 - a), hx = sleep ? 27 : 27 - back * 11 + Math.max(0, a - .35) * 2, hy = sleep ? 15 + dn : 18 + dn - back * 12 + Math.max(0, a - .35) * 1.5;
  if (!sleep) limb(p, 5, 9 + dn, 11, 18 + dn, hx - Math.sin(a) * 5, hy + Math.cos(a) * 5, true);
  // 다리
  for (const [x, u] of [[8.4, st], [18, -st]]) p.seg('#0b0a12', 7.4, x, 23 + dn * .5, x + u * .5, 28).seg('#262a3c', 5.8, x, 23 + dn * .5, x + u * .5, 28).sh(p.lg(0, 25, 0, 34, ...IRON), `M${x - 4 + u} 26.6L${x + 3.6 + u} 25.6L${x + 4.4 + u} 30.4L${x + 7 + u} 31.4V34H${x - 4.8 + u}Z`).ln('rgba(160,174,206,.6)', .5, `M${x - 3 + u} 27.6L${x + 2.8 + u} 26.8`);
  // 찢긴 앞치마와 몸통
  p.sh(p.lg(0, 20, 0, 32, '#7a2420', '#3c1016', '#1a0810'), `M6 ${20 + dn}H21L${22 + st * .3} ${29 + dn * .5}L19.4 ${27.6 + dn * .5}L${17 + st * .3} 31.6L14.4 28.6L${12 + st * .3} 32L9.8 28.4L${6.4 + st * .3} 30.4Z`);
  p.sh(p.lg(0, 2, 0, 25, ...IRON), `M-2 ${8 + dn}C0 ${2 + dn} 8 ${1 + dn} 14 ${1.6 + dn}C22 ${1.6 + dn} 28 ${3 + dn} 29 ${8 + dn}L22.4 ${20 + dn}L20.6 ${23.6 + dn}H7L4.6 ${20 + dn}Z`).bx('#0b0a12', 5.6, 20.6 + dn, 16.8, 3, .8).el('#c08a48', 14.4, 22.1 + dn, 2.3, 2).el('#3c2618', 14.4, 22.1 + dn, 1.1);
  if (whole) {
    p.sh('#0b0a12', `M8.6 ${9 + dn}L20.4 ${8.4 + dn}L18.6 ${18.6 + dn}H10.4Z`).sh(p.lg(0, 8 + dn, 0, 19 + dn, MOLTEN[2], MOLTEN[1], MOLTEN[0]), `M9.8 ${10 + dn}L19.2 ${9.6 + dn}L17.8 ${17.6 + dn}H11.2Z`); q.save(); q.globalAlpha = 1 - fire; p.sh('#160a10', `M9.8 ${10 + dn}L19.2 ${9.6 + dn}L17.8 ${17.6 + dn}H11.2Z`); q.restore();
    for (const x of [11.4, 14.4, 17.4]) p.bx('#14121c', x - .7, 9 + dn, 1.4, 9.4); p.ln('#c08a48', .7, `M8.6 ${9 + dn}L20.4 ${8.4 + dn}L18.6 ${18.6 + dn}H10.4Z`);
  } else {
    p.sh(p.rg(14.4, 13 + dn, 10, ...MOLTEN), `M5 ${7 + dn}L10 ${8.4 + dn}L13 ${4.6 + dn}L17 ${8 + dn}L23.4 ${6 + dn}L21 ${12 + dn}L23 ${16 + dn}L17 ${17.4 + dn}L14 ${20.4 + dn}L11 ${17 + dn}L6 ${17 + dn}L8 ${12 + dn}Z`).ln('#ff8a30', .8, `M5 ${7 + dn}L.6 ${6 + dn}M23.4 ${6 + dn}L27 ${7.4 + dn}M11 ${17 + dn}L9 ${20 + dn}M17 ${17.4 + dn}L19.4 ${20 + dn}`); q.save(); q.globalAlpha = (1 - fire) * .7; p.el('#160a10', 14.4, 12.6 + dn, 9, 8); q.restore();
  }
  if (o.plates === 2) p.ln('#ff9a40', .8, `M-2 ${7 + dn}L3 ${10 + dn}L1.6 ${13 + dn}L6 ${17 + dn}M25 ${6 + dn}L22 ${10 + dn}L24 ${13 + dn}L20.6 ${18 + dn}`);
  glow(14.4, 14 + dn, whole ? 11 : 15, fire * (whole ? .55 : .8));
  pauldron(p, 2, 6 + dn, -1);
  // 투구: 뿔과 불빛이 새는 눈구멍
  q.save(); q.translate(17, 3 + dn); q.rotate(out ? .38 : back * -.12);
  p.sh(p.lg(0, -12, 0, 0, '#d8c8a4', '#7a6650', '#2a1e1e'), 'M-4.4 -5.4C-10 -6.4 -11.6 -10.6 -9.8 -15.4C-8.6 -11.4 -6.4 -9.4 -2.6 -8.8Z'); if (whole) p.sh(p.lg(0, -13, 0, 0, '#efe0bc', '#8a745a', '#2a1e1e'), 'M4 -7.8C8.6 -8.4 11 -11 11 -16.4C14 -11.4 12.4 -5.6 5.6 -4.2Z'); else p.sh('#8a745a', 'M4 -7.8L8 -9L8.6 -7L7.4 -5L5.6 -4.2Z');
  p.sh(p.rg(-1, -6, 13, ...IRON), 'M-5.8 -1C-7 -8 -3.4 -11 .8 -11C5.6 -11 7.8 -7.4 7.4 -2.4L5.6 4.6L1.8 6.4L-3 3.8Z').sh('#07060c', 'M-2.6 -4.6L2.2 -3L7.2 -4.8L6.6 -1.4L3.4 -.8L3 4.4L1.4 4.6L1 -.8L-2 -1.6Z').ln('#c08a48', .6, 'M1.4 -11V-3.4').ln('rgba(190,202,230,.7)', .5, 'M-4.6 -5Q-3.6 -9 -.6 -9.8');
  if (!out) { p.sh('#ff7a20', 'M-1.8 -3.9L1.6 -2.6L1.4 -1.5L-1.4 -2.2ZM3.2 -2.6L6.6 -3.9L6.2 -2L3.4 -1.4Z').sh('#fff0b0', 'M-.8 -3.2L1.3 -2.4L1.2 -1.9ZM3.6 -2.4L5.8 -3.2L5.4 -2.4Z'); glow(2.4, -2.6, 6.5, .75); } else p.ln(`rgba(200,70,24,${.15 + fire * .5})`, .6, 'M-1.2 -2.4L1.3 -1.9M3.4 -1.9L6 -2.6');
  q.restore();
  // 망치와 앞쪽 팔. 잘 때는 망치를 세워 두고 기댄다
  if (sleep) { warhammer(p, q, 33, .4, 3.1416, 0); limb(p, 24, 10 + dn, 25, 17 + dn, 32, 8 + dn); gauntlet(p, 33, 7 + dn); } else { warhammer(p, q, hx, hy, a, o.hot || 0); limb(p, 24, 9 + dn, 25 - back * 3, 17 + dn - back * 8, hx, hy); gauntlet(p, hx, hy); }
  if (whole && !o.bare) pauldron(p, 25, 6 + dn, 1); else p.sh(p.rg(24, 5 + dn, 9, ...IRON), `M19 ${10 + dn}C19 ${3 + dn} 23 ${1 + dn} 26 ${1.6 + dn}L27 ${5 + dn}L30 ${4 + dn}L31 ${10 + dn}Q25 ${7.6 + dn} 19 ${10 + dn}Z`).ln('#ff8a30', .6, `M26 ${1.6 + dn}L27 ${5 + dn}L25.6 ${8 + dn}`);
}
bake('smith', 62, 62, 3, (p, q) => { q.translate(16, 25); smithShape(p, q, { arm: .35, plates: 3 }); });
function drawSmith(ox, oy) {
  const o = smith; if (!o.on) return; const x = o.x - ox, y = o.y - oy; if (x < -90 || y < -90 || x > VW + 70 || y > VH + 80) return; const sleep = o.state === 'sleep', k = o.swing;
  const up = o.act === 'leap' || o.act === 'throw', wind = up && o.at > 0, rush = o.act === 'dash', arm = o.stun || o.dying || o.kneel ? 1.6 : o.stuck ? 2.1 : up ? wind ? -.6 : -1.25 : rush ? .9 : k > 20 ? .35 - Math.min(1, (62 - k) / 26) * 1.6 : k > 13 ? -1.25 + (20 - k) / 7 * 3.35 : k > 0 ? 2.1 - Math.max(0, 6 - k) * .25 : .35 + Math.sin(o.walk) * .08, fire = sleep ? .2 + Math.sin(tick * .04) * .14 : o.dying ? o.dying < 44 ? 1 : .12 : o.kneel ? .9 : o.stun ? .35 : k > 14 ? 1 : .75 + Math.sin(tick * .13) * .12;
  cast(x, y, SMW, SMH, 48, (p, q) => {
    if (k > 6 && k < 19) { q.save(); q.globalCompositeOperation = 'lighter'; q.lineCap = 'butt'; const end = Math.min(arm, 2.1) - 1.57, span = Math.min(1.7, (19 - k) * .4); for (let u = 0; u < 12; u++) { const v = (u + 1) / 12; q.globalAlpha = v * v * Math.min(1, (k - 6) / 6) * .55; q.strokeStyle = u > 8 ? '#ffd27a' : '#f0521c'; q.lineWidth = 1 + v * 9; q.beginPath(); q.arc(27, 18, 26, end - span * (1 - u / 12), end - span * (1 - v) + .02); q.stroke(); } q.restore(); }
    smithShape(p, q, { arm, plates: o.phase === 1 ? 3 - o.tears : 1, bare: o.tears > 0, sleep, stun: o.stun > 0 || o.dying > 0 || o.kneel > 0, walk: o.walk, hot: up || rush ? 1 : k > 14 ? Math.min(1, (62 - k) / 30) : 0, fire });
  }, { flip: o.face < 0, hit: o.stun > 88 || o.hit > 4 || o.dying > 0 && o.dying < 30 && tick % 6 < 3, rot: o.dying ? Math.sin(tick * 1.7) * .05 * (1.4 - o.dying / DYING) : o.stun > 0 ? Math.sin(tick * .3) * .04 : rush ? o.at > 0 ? Math.sin(tick * 1.4) * .03 - .12 : .32 : wind ? -.1 : 0, ax: 13, ay: 34 });
  if (sleep && tick % 80 < 55) { const u = tick % 80 / 55; snore(x + 13 + o.face * 16 + u * 5, y - 8 - u * 12, u); }
}
