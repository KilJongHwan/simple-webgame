'use strict';
// ---------- 더듬는 손: 눈이 다 열리면 땅속에서 솔렌의 분신이 뻗어 와 소리 난 자리를 더듬고 움켜쥔다 ----------
// 기어 오기('') -> 더듬기(feel) -> 활짝 벌리기(wind) -> 움켜쥐기(grip) -> 쥐고 있기(hold) -> 다시 더듬기. 벌린 동안 번쩍이고 나면 방향이 굳으니 그때 위상 이동한다
// 팔은 지나온 길에 남아 있고, 물러날 때는 그 길을 되짚어 거둔다. 3층부터는 두 손이 온다
const PALM = 15, REACHES = 25, WARMUP = 90, WIND = 40, CLOSE = 9, HOLDS = 42, ARM = 64, FEEL = 46, CRAWL = 38, SENSE = 72;
const newPalm = () => ({ on: false, x: 0, y: 0, a: 0, seg: [], act: '', t: 0, flee: 0, quiet: 0, pass: 0, fed: 0, hp: 100, hit: 0, shut: 0, dx: 0, dy: 0, got: [], who: -1, vx: 0, vy: 0, sees: 0 }), palms = [newPalm(), newPalm()];
const angryEgg = () => loot.find(t => t.name === 'cradle' && t.moved), palmOn = () => palms.some(o => o.on && !o.flee), sought = () => palmOn() || raid.wake > 0;
const gripAt = o => ({ x: o.x + Math.cos(o.a) * REACHES, y: o.y + Math.sin(o.a) * REACHES }), palmHit = (x, y, r) => palms.filter(o => o.on && (Math.hypot(o.x - x, o.y - y) < PALM + r || Math.hypot(gripAt(o).x - x, gripAt(o).y - y) < PALM - 3 + r));
function clearPalms() { palms.forEach(o => Object.assign(o, newPalm())); raid.wake = raid.rest = 0; }
function callPalms() {
  const n = depth > 2 && !lesson.on ? 2 : 1; raid.calls++; for (let k = 0; k < n; k++) {
    const s = k ? -Math.sign(palms[0].x - ear.x) || 1 : R() < .5 ? -1 : 1, x = clamp(ear.x + s * 210, 20, W - 20), y = ear.y + 150 < H - 16 ? ear.y + 150 : ear.y - 170; Object.assign(palms[k], newPalm(), { on: true, x, y, a: Math.atan2(ear.y - y, ear.x - x), seg: [x | 0, y | 0], t: k * 70, hp: 150 + raid.calls * 45 });
  }
  sfx.choir(1); sfx.rumble(); P.shake = Math.max(P.shake, 6);
}
const dropped = o => { o.who = -1; };
function hitPalm(o, v, soft) {
  o.hp -= v; o.hit = soft ? 2 : 14; if (o.hp > 0 || o.flee) return; const p = gripAt(o); o.flee = 1; o.act = ''; dropped(o); sfx.shatter(); sfx.choir(.6); P.shake = 10; stop = 4; ring({ x: p.x, y: p.y, r: 80, t: 0, c: '#8f8674' });
  for (let k = 0; k < 60; k++) toss(p.x, p.y, (R() - .5) * 6, -R() * 4, k & 3 ? STONE : FIRE, true);
  // 부서지면 쥐고 있던 보물을 떨어뜨린다
  for (const t of o.got.splice(0)) loot.push(Object.assign(t, { x: p.x - t.k.w / 2, y: p.y - t.k.h / 2, vx: (R() - .5) * 4, vy: -2 - R() * 2, hit: 30, moved: true }));
}
// 손이 지나간 자리의 땅은 부스러진다
function melt(o) { const c = gripAt(o); thaw(o.x, o.y, PALM); thaw(c.x, c.y, 11); }
function thaw(x0, y0, r) {
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    const X = (x0 + x) | 0, Y = (y0 + y) | 0; if (x * x + y * y > r * r || X < 3 || X >= W - 3 || Y < 4 || Y >= H - 3) continue; const i = Y * W + X, c = m[i]; if (c === EMPTY || c === BEDROCK || isLiquid(c) || isGas(c)) continue;
    const ore = c === GEM || c === GOLD; if (ore) toss(X, Y, (R() - .5) * 3, -R() * 2.5, c); else if (R() < .06) toss(X, Y, (R() - .5) * 1.4, -R() * 1.6, c, true); put(i, EMPTY);
  }
  crumbs(x0, y0, r + 3, 90);
}
function stepPalms() {
  ear.age++; if (ear.lock > 0) ear.lock--; noise = Math.max(curses.has('gaze') ? 42 : 0, noise - .055);
  const egg = angryEgg(); if (egg) { noise = Math.max(noise, 70); if (!ear.lock) { ear.x = egg.x + 5; ear.y = egg.y + 6; } }
  if (!palms.some(o => o.on)) {
    if (raid.wake > 0) {
      noise = Math.max(noise, 90); everyone(() => { P.shake = Math.max(P.shake, 2.4 - raid.wake * .02); });
      // 벽 틈에서 흙이 샌다
      for (let k = 0; k < 3; k++) { const a = R() * 6.283, r = 24 + R() * 90; for (let n = 0, X = ear.x, Y = ear.y; n < r; n += 3) { X += Math.cos(a) * 3; Y += Math.sin(a) * 3; const i = (Y | 0) * W + (X | 0); if (X < 4 || Y < 4 || X > W - 4 || Y > H - 4) break; if (SOLID[m[i]]) { toss(X, Y, -Math.cos(a) * R() * 1.2, -Math.sin(a) * R() - .4, m[i], true); break; } } }
      if (--raid.wake === 0) callPalms();
    } else if (raid.rest > 0) raid.rest--; else if ((noise > 99 || egg) && !lesson.on && !solen.on && !(smith.on && smith.state === 'awake')) { raid.wake = WARMUP; sfx.duck(1.4); sfx.choir(.35); ring({ x: ear.x, y: ear.y, r: 120, t: 0, c: '#8f8674' }); } // 바르단이 깨어 있는 홀과 솔렌이 직접 지키는 층에는 손이 오지 않는다
    P = me; return;
  }
  if (!lesson.on) for (const o of palms) if (o.on) stepPalm(o, egg); P = me;
}
function stepPalm(o, egg) {
  if (o.hit > 0) o.hit--; o.t++; const keep = egg && holders(egg)[0], ally = !!keep; if (ally) P = keep; else whom(o.x, o.y); const px = P.x + 3, py = P.y + 5; if (o.flee) { withdraw(o, egg); return; }
  everyone(() => { P.shake = Math.max(P.shake, clamp(2.4 - Math.hypot(P.x + 3 - o.x, P.y + 5 - o.y) / 70, 0, 2.4)); }); if (ally) P = keep; else whom(o.x, o.y);
  for (const s of [...slimes, ...bats]) { const d = Math.hypot(s.x + 4 - o.x, s.y + 3 - o.y); if (d < PALM + 3) s.hp = 0; else if (d < 90 && o.t % 20 === 0) s.awake = true; }
  const other = palms.find(q => q !== o && q.on && !q.flee), busy = other && (other.act === 'wind' || other.act === 'grip'); let tx = ear.x, ty = ear.y, prey = null;
  // 배양관을 든 이는 해치지 않는다. 등 뒤 위에 떠서 지키다가 다가오는 것을 덮친다
  if (ally) { let best = 130; for (const s of [...slimes, ...bats]) { const d = Math.hypot(s.x - px, s.y - py); if (d < best) { best = d; prey = s; } } tx = prey ? prey.x + 4 : px + P.face * 8; ty = prey ? prey.y + 3 : py - 34; o.quiet = 0; }
  else { if (ear.age <= 25) { o.pass = 0; o.dx = o.dy = 0; } else if (noise < 60) o.quiet++; tx += o.dx; ty += o.dy; if (o.quiet > 620) { o.flee = 1; return; } }
  // 손끝 가까이에서 움직이거나 소리를 내면 그쪽으로 돌아선다. 숨죽이고 서 있으면 놓친다
  const p = gripAt(o); if (!ally && !P.dead && (o.act === 'feel' || o.act === 'wind' && o.t < WIND - 14) && Math.hypot(px - p.x, py - p.y) < SENSE) { if (Math.hypot(P.vx, P.vy) > .4) { if (!o.sees) sfx.tick(); o.sees = 24; } else if (o.sees) o.sees--; } else if (!o.act) o.sees = 0;
  if (o.sees && !ally) { tx = px; ty = py; } tx = clamp(tx, 12, W - 12); ty = clamp(ty, 20, H - 12); const d = Math.hypot(tx - p.x, ty - p.y), to = Math.atan2(ty - o.y, tx - o.x);
  if (o.act === 'wind') {
    // 몸을 뒤로 당기며 벌어졌다가, 눈이 번쩍이면 그대로 굳는다
    if (o.t < WIND - 14) turnTo(o, to, .06); const back = o.t < 18 ? .95 * (1 - o.t / 18) : .06; shove(o, -Math.cos(o.a) * back, -Math.sin(o.a) * back); if (o.t === WIND - 14) sfx.tick(); if (o.t >= WIND) { o.act = 'grip'; o.t = 0; sfx.slam(.5); }
  } else if (o.act === 'grip') {
    const v = 5 * (1 - o.t / CLOSE * .5); shove(o, Math.cos(o.a) * v, Math.sin(o.a) * v); melt(o); const c = gripAt(o); clutch(o, c, ally); if (o.t > 2 && !ally && o.who < 0) seize(o, c); if (o.t >= CLOSE) { o.act = 'hold'; o.t = 0; pound(o, c); }
  } else if (o.act === 'hold') {
    // 쥔 사람은 들어 올려 흔들다가 내던진다
    const c = gripAt(o); if (o.who >= 0) { const v = team[o.who]; if (v && !v.dead) { if (o.t < 20) shove(o, -Math.cos(o.a) * .5, -.7); else o.a += Math.sin(o.t * .9) * .035; v.x = c.x - 3; v.y = c.y - 5; v.vx = v.vy = 0; v.inv = Math.max(v.inv, 10); if (o.t >= HOLDS) { v.vx = Math.cos(o.a) * 3.4; v.vy = -3; v.inv = 70; dropped(o); } } else dropped(o); }
    if (o.t >= HOLDS) { o.act = ''; o.t = o.sees = 0; if (o.fed > 1 || ++o.pass >= 3 && !egg) { o.flee = 1; return; } const far = Math.hypot(px - ear.x, py - ear.y), a = far < 240 ? Math.atan2(py - ear.y, px - ear.x) + (R() - .5) * 1.2 : R() * 6.283, r = far < 240 ? Math.min(64, 24 + far) : 46; o.dx = Math.cos(a) * r; o.dy = Math.sin(a) * r * .7; }
  } else if (o.act === 'feel') {
    // 손목을 둔 채 손가락으로 두드리며 둘레를 훑는다
    creep(o, tx, ty, .5, Math.sin(o.t * .085) * (o.sees || ally ? .1 : .38)); melt(o); clutch(o, o, ally); if (d > (ally ? 46 : 40) && !o.sees) { o.act = ''; o.t = 0; } else if (!busy && (ally ? prey && d < 30 : o.t > (o.sees ? 14 : FEEL))) { o.act = 'wind'; o.t = 0; sfx.charge(WIND / 60); }
  } else {
    // 손가락을 박고 몸을 끌어당기며 기어 온다
    const g1 = (o.t % CRAWL) / CRAWL, sp = Math.min(2.3, 1.35 + depth * .1 + (raid.calls - 1) * .12) * (g1 < .45 ? .5 : 1.5), by = other && Math.hypot(other.x - o.x, other.y - o.y) < 46 ? Math.sign(Math.sin(to - Math.atan2(other.y - o.y, other.x - o.x))) || 1 : 0;
    creep(o, tx - Math.sin(to) * by * 30, ty + Math.cos(to) * by * 30, ally ? Math.min(4, sp * 1.6) : sp, 0); melt(o); if (o.t % CRAWL === (CRAWL * .45 | 0) && Math.hypot(px - o.x, py - o.y) < 210) dig(p);
    clutch(o, o, ally); if (egg && !ally && Math.hypot(egg.x + 5 - o.x, egg.y + 6 - o.y) < PALM + 18) { loot.splice(loot.indexOf(egg), 1); palms.forEach(q => { if (q.on) q.flee = 1; }); sfx.choir(1); return; } // 알을 되찾으면 돌아간다
    if (d < (by ? 40 : 15) && o.t > 24) { o.act = 'feel'; o.t = 0; }
  }
  if (tick % 7 === 0 && Math.hypot(px - o.x, py - o.y) < 200) for (let k = 0; k < 3; k++) { const X = clamp((px + (R() - .5) * 170) | 0, 4, W - 5); let Y = clamp(py | 0, 6, H - 6), u = 0; while (u++ < 60 && Y > 5 && !SOLID[m[Y * W + X]]) Y--; if (SOLID[m[Y * W + X]] && !SOLID[m[(Y + 1) * W + X]]) toss(X, Y + 1, 0, 0, SAND, true); }
}
const turnTo = (o, want, v) => { o.a += clamp(Math.atan2(Math.sin(want - o.a), Math.cos(want - o.a)), -v, v); };
// 손끝이 (x, y) 에 닿는 자리에 멈춰 선다. 보는 쪽으로만 나아가면 안쪽의 목표를 영영 맴돌게 되므로 가는 쪽과 보는 쪽을 따로 다룬다
function creep(o, x, y, sp, sway1) {
  const D = Math.hypot(x - o.x, y - o.y), g1 = D < 8 ? o.a : Math.atan2(y - o.y, x - o.x), dx = x - Math.cos(g1) * REACHES - o.x, dy = y - Math.sin(g1) * REACHES - o.y, d = Math.hypot(dx, dy) || 1, v = Math.min(sp, d * .09);
  o.vx += (dx / d * v - o.vx) * .16; o.vy += (dy / d * v - o.vy) * .16; shove(o, o.vx, o.vy); turnTo(o, g1 + sway1, d > 60 ? .06 : .045);
}
// 손을 옮기고 팔을 잇는다. 뒤로 물러나면 손보다 앞에 놓인 마디를 거둔다
function shove(o, dx, dy) {
  o.x = clamp(o.x + dx, 8, W - 8); o.y = clamp(o.y + dy, 10, H - 6); const s = o.seg, c = Math.cos(o.a), v = Math.sin(o.a); let n = s.length;
  while (n > 4 && Math.hypot(s[n - 2] - o.x, s[n - 1] - o.y) < 16 && (s[n - 2] - o.x) * c + (s[n - 1] - o.y) * v > 2) n = s.length = n - 2;
  if (Math.hypot(o.x - s[n - 2], o.y - s[n - 1]) > 11) { s.push(o.x | 0, o.y | 0); if (s.length > ARM * 2) s.splice(0, 2); }
}
const advanceArm = (o, sp) => shove(o, Math.cos(o.a) * sp, Math.sin(o.a) * sp);
// 손가락이 박히는 자리에서 부스러기가 튄다
function dig(p) { sfx.thud(); for (let k = 0; k < 9; k++) { const X = clamp(p.x + (R() - .5) * 16 | 0, 4, W - 5), Y = clamp(p.y + (R() - .5) * 16 | 0, 4, H - 5), c = m[Y * W + X]; if (SOLID[c]) toss(X, Y, (R() - .5) * 2.4, -.6 - R() * 1.8, c, true); } }
// 주먹이 닫히며 둘레가 울린다
function pound(o, c) { sfx.thud(); sfx.bell(1); if (o.who < 0) sfx.stomp(); crumbs(c.x, c.y, 34, 90); everyone(() => { const d = Math.hypot(P.x + 3 - c.x, P.y + 5 - c.y); if (d < 130) P.shake = Math.max(P.shake, 7 - d / 24); }); for (let k = 0; k < 20; k++) { const a = R() * 6.283, v = 1 + R() * 2.4; toss(c.x + Math.cos(a) * 9, c.y + Math.sin(a) * 9, Math.cos(a) * v, Math.sin(a) * v - .8, k & 3 ? STONE : SAND, true); } }
// 온 길을 되짚어 거둔다. 손은 뻗었던 쪽을 그대로 보며 끌려간다
function withdraw(o, egg) {
  if (o.got.length) o.shut = 1; o.flee++; o.act = ''; dropped(o); const s = o.seg; let n = s.length, left1 = Math.min(4.2, .6 + o.flee * .06); const b = Math.max(0, n - 8), ax = o.x - s[b], ay = o.y - s[b + 1]; if (Math.hypot(ax, ay) > 14) turnTo(o, Math.atan2(ay, ax), .035);
  while (left1 > 0 && n >= 2) { const dx = s[n - 2] - o.x, dy = s[n - 1] - o.y, d = Math.hypot(dx, dy); if (d > left1) { o.x += dx / d * left1; o.y += dy / d * left1; break; } o.x += dx; o.y += dy; left1 -= d; n = s.length = n - 2; }
  if (s.length < 4 || o.flee > 420) { const left = palms.some(q => q !== o && q.on); Object.assign(o, newPalm()); if (!left) { raid.rest = egg ? 360 : 700 - depth * 70; noise = egg ? 70 : 25; } }
}
function seize(o, p) {
  everyone(() => {
    if (o.who >= 0 || P.dead || Math.hypot(P.x + 3 - p.x, P.y + 5 - p.y) > PALM + 1 || evade() || P.inv) return; o.who = P.n; o.fed++; P.held = null; P.in.grab = 0; P.hook = P.climb = null; hurt(2, 'palm'); P.vx = P.vy = 0; sfx.choir(.5); if (P.dead && P.body && team.length < 2) { P.body.by = o; o.shut = 1; o.flee = 1; }
  });
  if (shop.on && keeper.state !== 'dead' && !keeper.hit && Math.hypot(p.x - keeper.x - 9, p.y - keeper.y - 7) < PALM + 9) { keeper.hp -= 90; keeper.hit = 40; }
}
// 손에 닿은 보물은 쥐고 간다. 부수기 전에는 돌아오지 않는다
function clutch(o, p, ally) {
  if (ally) return; for (let k = loot.length - 1; k >= 0; k--) {
    const t = loot[k]; if (t.name === 'cradle' || Math.hypot(t.x + t.k.w / 2 - p.x, t.y + t.k.h / 2 - p.y) > PALM + 2) continue; if (t.keep || t.price || t.mate != null || holders(t).length) { t.vx += Math.cos(o.a) * .9; t.vy -= .7; continue; }
    loot.splice(k, 1); if (t.thief) { t.thief.load = null; t.thief = null; } o.got.push(t); pop(p.x, p.y - 16, '-' + won(t.v), '#cf5a4e', true); sfx.bell(1);
  }
}
// 손이 가까울수록 커지는 심장 소리
const hum = () => sfx.danger(mode === 'play' ? palms.reduce((v, o) => o.on && !o.flee ? Math.max(v, clamp(1.15 - Math.hypot(me.x + 3 - o.x, me.y + 5 - o.y) / 260, .12, 1)) : v, 0) : 0);

// ---------- 그림: 그을린 철판과 낡은 뼈로 된 긴 손. 찢어진 천이 감겨 있고, 빛은 덮치기 직전 손등의 눈에만 든다 ----------
const SOOT = '#07070a', TARNISH = '#5a4326', NAIL = '#a89878';
const steel = (q, w) => { const v = q.createLinearGradient(0, -w, 0, w); v.addColorStop(0, '#c2baa8'); v.addColorStop(.14, '#7a746c'); v.addColorStop(.5, '#35343b'); v.addColorStop(1, '#0d0d12'); return v; };
// 가운데가 잘록한 마디 하나. 위쪽 모서리에만 찬 빛이 앉는다
function phalanx(q, x0, y0, x1, y1, w0, w1, white) {
  const L = Math.hypot(x1 - x0, y1 - y0), side = e => { q.beginPath(); q.moveTo(-1.4 - e, -w0 * .7 - e); q.bezierCurveTo(L * .16, -w0 * 1.25 - e, L * .3, -w0 * .5 - e, L * .6, -w1 * .62 - e); q.quadraticCurveTo(L * .86, -w1 * .8 - e, L + 1 + e, -w1 * .9 - e); q.lineTo(L + 1.6 + e, w1 * .6 + e); q.quadraticCurveTo(L * .6, w1 * .5 + e, L * .34, w0 * .62 + e); q.quadraticCurveTo(L * .1, w0 * 1.1 + e, -1.2 - e, w0 * .75 + e); q.closePath(); };
  q.save(); q.translate(x0, y0); q.rotate(Math.atan2(y1 - y0, x1 - x0)); q.fillStyle = SOOT; side(.75); q.fill(); q.fillStyle = white ? '#fff' : steel(q, w0 * 1.2); side(0); q.fill();
  if (!white) { q.strokeStyle = 'rgba(226,218,198,.85)'; q.lineWidth = .42; q.beginPath(); q.moveTo(0, -w0 * .72); q.bezierCurveTo(L * .16, -w0 * 1.1, L * .3, -w0 * .42, L * .6, -w1 * .52); q.lineTo(L * .94, -w1 * .74); q.stroke(); q.strokeStyle = 'rgba(0,0,0,.6)'; q.lineWidth = .5; q.beginPath(); q.moveTo(L * .22, -w0 * .5); q.lineTo(L * .34, w0 * .4); q.moveTo(L * .7, -w1 * .5); q.lineTo(L * .64, w1 * .4); q.stroke(); } q.restore();
}
// 관절을 덮는 뾰족한 덮개
function knuckle(q, x, y, a, r, white) { q.save(); q.translate(x, y); q.rotate(a); for (const [e, c] of [[.6, SOOT], [0, white ? '#fff' : steel(q, r * 1.2)]]) { q.fillStyle = c; q.beginPath(); q.moveTo(-r * 1.9 - e, r * .1); q.quadraticCurveTo(-r * .7, -r * 1.2 - e, r * .4, -r * .98 - e); q.lineTo(r * 2 + e, -r * .1); q.quadraticCurveTo(r * .5, r * .7 + e, -r * 1.9 - e, r * .1); q.fill(); } if (!white) { q.strokeStyle = 'rgba(222,212,190,.8)'; q.lineWidth = .4; q.beginPath(); q.moveTo(-r * 1.6, 0); q.quadraticCurveTo(-r * .7, -r * 1.02, r * .4, -r * .82); q.lineTo(r * 1.7, -r * .1); q.stroke(); q.fillStyle = TARNISH; q.beginPath(); q.arc(r * .1, -r * .1, r * .26, 0, 7); q.fill(); } q.restore(); }
function talon(q, x, y, a, l, w, white) { q.save(); q.translate(x, y); q.rotate(a); const d = e => { q.beginPath(); q.moveTo(-1 - e, -w - e); q.quadraticCurveTo(l * .55, -w * 1.1 - e, l + e * 2, w * 1.5); q.quadraticCurveTo(l * .4, w * .8 + e, -1 - e, w * .9 + e); q.closePath(); q.fill(); }; q.fillStyle = SOOT; d(.6); const v = q.createLinearGradient(0, 0, l, 0); v.addColorStop(0, '#4a4034'); v.addColorStop(.4, NAIL); v.addColorStop(1, '#2a211a'); q.fillStyle = white ? '#fff' : v; d(0); q.restore(); }
function finger(q, x, y, a, bend, L, w, white) { let X = x, Y = y; const J = []; L.forEach((l, n) => { a += n ? bend[n - 1] : 0; const Z = X + Math.cos(a) * l, V = Y + Math.sin(a) * l; J.push([X, Y, Z, V, a]); X = Z; Y = V; }); talon(q, X, Y, a + bend[1] * .3 + .12, w * 3.1, w * .62, white); for (let n = J.length - 1; n >= 0; n--) { phalanx(q, ...J[n].slice(0, 4), w * (1 - n * .16), w * (.84 - n * .16), white); knuckle(q, J[n][0], J[n][1], J[n][4], w * (.98 - n * .15), white); } }
// 찢어진 천: 매달려 흔들리고 끝이 해져 있다
function tatter(q, x, y, l, w, seed) { const s = Math.sin(tick * .04 + seed) * l * .16, t = Math.sin(tick * .055 + seed * 2) * l * .1; for (const [e, c] of [[.6, SOOT], [0, '#3a322c']]) { q.fillStyle = c; q.beginPath(); q.moveTo(x - w - e, y); q.quadraticCurveTo(x - w * .8 + t - e, y + l * .5, x - w * .9 + s - e, y + l * .86 + e); q.lineTo(x - w * .3 + s, y + l * .7); q.lineTo(x + s, y + l + e); q.lineTo(x + w * .4 + s, y + l * .66); q.lineTo(x + w * .8 + s + e, y + l * .8 + e); q.quadraticCurveTo(x + w + t + e, y + l * .4, x + w + e, y); q.fill(); } q.strokeStyle = 'rgba(150,134,110,.35)'; q.lineWidth = .4; q.beginPath(); q.moveTo(x - w * .5, y); q.quadraticCurveTo(x - w * .4 + t, y + l * .4, x - w * .5 + s, y + l * .72); q.moveTo(x + w * .3, y); q.quadraticCurveTo(x + w * .3 + t, y + l * .3, x + w * .3 + s, y + l * .6); q.stroke(); }
// 0 은 살며시 뻗은 손, 1 은 움켜쥔 주먹, 음수는 활짝 벌린 손
function curlOf(o) { const ease1 = u => u * u * (3 - 2 * u); return o.flee ? o.shut ? .95 : .3 : o.act === 'wind' ? -ease1(Math.min(1, o.t / 16)) * .55 : o.act === 'grip' ? -.55 + 1.55 * ease1(Math.min(1, o.t / CLOSE)) : o.act === 'hold' ? o.t < HOLDS - 10 ? 1 : 1 - (o.t - HOLDS + 10) / 10 * .7 : o.act === 'feel' ? .12 + Math.sin(tick * .06) * .08 : crawlCurl((o.t % CRAWL) / CRAWL); }
// 기어 올 때의 손: 펴서 뻗고, 박아 넣어 끌어당긴다
const crawlCurl = u => { const e = v => v * v * (3 - 2 * v); return u < .45 ? .5 - .68 * e(u / .45) : -.18 + .68 * e((u - .45) / .55); };
// 팔의 덮개 조각. 한 번만 그려 두고 길을 따라 겹쳐 놓는다
let plates = null;
function plate(k) {
  if (!plates) plates = [0, 1, 2].map(n => { const [c, q] = sheet(208, 176); q.scale(8, 8); q.translate(13, 11); const d = e => { q.beginPath(); q.moveTo(-9 - e, -4.4 - e * .5); q.bezierCurveTo(-4, -8.6 - e, 4, -7.6 - e, 9.6 + e, -5 - e * .4); if (n === 1) { q.lineTo(6.4 + e, -2.6); q.lineTo(9 + e, -.4); q.lineTo(5.4 + e, 1.6); } q.quadraticCurveTo(7.4 + e, 3, 8.6 + e, 5.6 + e * .6); q.bezierCurveTo(2, 7.6 + e, -4, 6.8 + e, -8.4 - e, 4.4 + e * .5); q.quadraticCurveTo(-6.4 - e, 0, -9 - e, -4.4 - e * .5); q.fill(); };
    q.fillStyle = SOOT; if (n !== 1) { q.beginPath(); q.moveTo(-3.6, -6); q.lineTo(-6.4 + n, -10.6); q.lineTo(2.4, -6.4); q.fill(); } d(.7); if (n !== 1) { q.fillStyle = '#4a4744'; q.beginPath(); q.moveTo(-2.8, -6.2); q.lineTo(-5.4 + n, -9.4); q.lineTo(1.4, -6.5); q.fill(); }
    q.fillStyle = steel(q, 7.4); d(0); q.strokeStyle = 'rgba(198,188,166,.6)'; q.lineWidth = .5; q.beginPath(); q.moveTo(-8.4, -4.3); q.bezierCurveTo(-4, -8, 4, -7, 9, -4.7); q.stroke(); q.strokeStyle = 'rgba(0,0,0,.6)'; q.lineWidth = .7; q.beginPath(); q.moveTo(-6.4, 1.6); q.quadraticCurveTo(0, 3.4, 7, 2.2); q.moveTo(1 + n, -6); q.lineTo(-1 + n, -1.6); q.lineTo(1.6 + n, .6); q.stroke(); q.strokeStyle = TARNISH; q.lineWidth = .8; q.beginPath(); q.moveTo(6.6, -5); q.quadraticCurveTo(4.8, 0, 6.2, 5.2); q.stroke(); q.fillStyle = '#8a7448'; for (const [x, y] of [[-6, -3], [-5.6, 3]]) { q.beginPath(); q.arc(x, y, .7, 0, 7); q.fill(); } return c; }); return plates[k];
}
function drawArm(q, o, ox, oy) {
  const s = o.seg, n = s.length / 2; if (n < 1) return; const pts = []; for (let k = 0; k < n; k++) pts.push([s[k * 2] - ox, s[k * 2 + 1] - oy]); pts.push([o.x - Math.cos(o.a) * 13 - ox, o.y - Math.sin(o.a) * 13 - oy]);
  if (pts.length > 2) { const a = pts[pts.length - 1], b = pts[pts.length - 2]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 9 || (a[0] - b[0]) * Math.cos(o.a) + (a[1] - b[1]) * Math.sin(o.a) < 0) pts.splice(pts.length - 2, 1); }
  // 꼬인 힘줄 세 가닥이 덮개 사이로 드러난다
  const N = pts.length, dirAt = k => { const a = pts[Math.max(0, k - 1)], b = pts[Math.min(N - 1, k + 1)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); }, white = o.hit > 8; q.save(); q.lineCap = q.lineJoin = 'round';
  const cord = (w, c, off, ph) => { q.strokeStyle = c; const at = k => { const t = dirAt(k), v = off * Math.sin(k * 1.25 + ph) * Math.min(1, k / 6); return [pts[k][0] - Math.sin(t) * v, pts[k][1] + Math.cos(t) * v]; }, far = Math.min(6, N - 1); for (let k = 0; k < far; k++) { q.globalAlpha = (k + 1) / (far + 1); q.lineWidth = w * (.3 + .7 * (k + 1) / (far + 1)); q.beginPath(); q.moveTo(...at(k)); q.lineTo(...at(k + 1)); q.stroke(); } q.globalAlpha = 1; q.lineWidth = w; q.beginPath(); for (let k = far; k < N; k++) q.lineTo(...at(k)); q.stroke(); }; cord(9.6, SOOT, 0, 0); if (white) cord(8, '#fff', 0, 0); else for (const ph of [0, 2.1, 4.2]) { cord(3.6, '#0c0b0e', 2.8, ph); cord(2.4, '#3b302c', 2.8, ph); cord(.5, 'rgba(150,126,104,.5)', 2.8, ph); }
  if (!white) for (let k = N - 2; k > 0; k--) if (k % 6 === 3) tatter(q, pts[k][0], pts[k][1] + 3, 13 + k * 7 % 8, 3 + k % 3, k);
  // 덮개는 손목 쪽이 위로 온다
  for (let k = 1; k < N; k++) { if (k % 2 && k < N - 1) continue; const t = dirAt(k), z = (.56 + .44 * Math.min(1, k / 9)) * (k > N - 4 ? .92 : 1); q.save(); q.translate(...pts[k]); q.rotate(t); q.scale(z, Math.cos(t) < 0 ? -z : z); q.globalAlpha = Math.min(1, k / 5); if (white) { q.fillStyle = '#fff'; q.fillRect(-8, -5.6, 16, 11); } else q.drawImage(plate((k >> 1) % 3), -13, -11, 26, 22); q.restore(); } q.restore();
}
function drawPalm(o, ox, oy) {
  if (!o.on) return; const q = vg, k = curlOf(o), open = Math.max(0, -k), shut = Math.max(0, k), white = o.hit > 8, X = o.x - ox, Y = o.y - oy, flip = Math.cos(o.a) < 0 ? -1 : 1, drum = o.act === 'feel' && !o.flee, wave = n => (drum ? Math.max(0, Math.sin(tick * .3 - n * 1.1)) * .26 - .06 : Math.sin(tick * .09 + n * .8) * .07) * (1 - shut), a0 = vg.globalAlpha; vg.globalAlpha = a0 * clamp(o.seg.length / 10 - .1, 0, 1); // 어둠에서 나오고 어둠으로 사라진다
  // 손이 끌고 다니는 어둠
  for (let n = 0; n < 5; n++) { const a = tick * .013 + n * 1.3, x = X + Math.cos(a) * 15, y = Y + Math.sin(a * 1.4) * 12, r = 30 + Math.sin(a * 2) * 6, h = q.createRadialGradient(x, y, 2, x, y, r); h.addColorStop(0, 'rgba(4,4,8,.3)'); h.addColorStop(1, 'rgba(4,4,8,0)'); q.fillStyle = h; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); }
  drawArm(q, o, ox, oy); if (!white) for (const n of [0, 1]) tatter(q, X - Math.cos(o.a) * (13 - n * 5), Y - Math.sin(o.a) * (13 - n * 5) + 3, 21 - n * 5, 4.4, n + 7);
  q.save(); q.translate(X, Y); q.rotate(o.a); q.scale(1, flip);
  // 뒤쪽 손가락, 엄지, 손등, 앞쪽 손가락 차례로 겹친다. 가운뎃손가락이 유난히 길다
  const F = [[8, -9, -.6, 12.4, 2.6], [12.6, -5.6, -.32, 16, 2.9], [13.4, -.4, -.1, 17.6, 3], [11.4, 5, .14, 13.6, 2.7]].map(([x, y, a, l, w], n) => () => finger(q, x, y, a - open * (.42 - n * .1) + shut * (.36 - n * .06) + wave(n), [.3 - open * .3 + shut * 1.15 + wave(n + 2), .34 - open * .2 + shut * 1.15], [l, l * .8, l * .66], w, white));
  F[0](); F[1](); const thumb = () => finger(q, -1, 8.4, .78 + open * .5 - shut * .1 + wave(5), [-.5 + open * .24 - shut * .7, -.36 - shut * .6], [11.4, 9.6, 7], 2.9, white); if (shut < .5) thumb();
  // 손등: 부챗살처럼 벌어진 뼈 넷 위에 갈라진 판
  q.fillStyle = SOOT; q.beginPath(); q.moveTo(-15, -5.6); q.bezierCurveTo(-7, -9.6, 1, -13, 9.4, -11.4); q.bezierCurveTo(15.6, -8, 16.4, 1.4, 12.6, 8.2); q.bezierCurveTo(7, 11.4, -4, 11.4, -9, 8); q.lineTo(-15, 5.4); q.closePath(); q.fill();
  for (const [a, b, w] of [[8.4, -9, 2], [12.4, -5.4, 2.3], [13, -.2, 2.4], [11, 5.2, 2.1]]) phalanx(q, -11, b * .3, a, b, 2.4, w, white);
  if (!white) {
    for (const [e, c] of [[.6, SOOT], [0, 0]]) { q.fillStyle = c || steel(q, 8); q.beginPath(); q.moveTo(-12 - e, -5 - e); q.quadraticCurveTo(-4, -9.4 - e, 5 + e, -7.6 - e); q.lineTo(8.6 + e, -3.6); q.lineTo(6 + e, -1.4); q.lineTo(9.4 + e, 1.6); q.lineTo(5.4 + e, 5.6 + e); q.quadraticCurveTo(-3, 8 + e, -12 - e, 4.6 + e); q.closePath(); q.fill(); }
    q.strokeStyle = 'rgba(198,188,166,.6)'; q.lineWidth = .45; q.beginPath(); q.moveTo(-11.6, -4.8); q.quadraticCurveTo(-4, -8.8, 5, -7); q.lineTo(8, -3.6); q.stroke(); q.strokeStyle = 'rgba(0,0,0,.65)'; q.lineWidth = .6; q.beginPath(); q.moveTo(-3, 6.4); q.lineTo(-1.4, 3.4); q.lineTo(-4, 1.6); q.moveTo(3, -7); q.lineTo(1.8, -4.6); q.stroke();
    // 손목의 관: 녹슨 금빛 가시 테
    q.fillStyle = SOOT; q.beginPath(); q.moveTo(-17, -7.4); for (const y of [-7, -3.4, 0, 3.4, 7]) { q.lineTo(-10.6, y - 1.6); q.lineTo(-6.6, y); q.lineTo(-10.6, y + 1.6); } q.lineTo(-17, 7.4); q.fill(); const v = q.createLinearGradient(0, -7, 0, 7); v.addColorStop(0, '#b39a62'); v.addColorStop(.3, '#6e5630'); v.addColorStop(1, '#2a1f14'); q.fillStyle = v; q.beginPath(); q.moveTo(-16.2, -6.6); for (const y of [-6.2, -3.1, 0, 3.1, 6.2]) { q.lineTo(-11.4, y - 1.2); q.lineTo(-7.8, y); q.lineTo(-11.4, y + 1.2); } q.lineTo(-16.2, 6.6); q.fill(); q.strokeStyle = SOOT; q.lineWidth = .5; q.beginPath(); q.moveTo(-13.4, -6.4); q.lineTo(-13.4, 6.4); q.stroke();
    oculus(q, -.4, -.4, 5.6, clamp(open * 1.7, 0, 1), { c: open > .1 ? '#e2bd72' : '#6e5a34', rays: false, w: .5, dark: '#0a0806' });
  }
  if (shut >= .5) thumb(); F[2](); F[3]();
  // 덮치기 직전에만 눈에서 가는 빛이 번쩍인다
  const left = WIND - o.t; if (o.act === 'wind' && left < 15) { const z = Math.sin(Math.min(1, (15 - left) / 10) * 3.14) * 30 + 2; q.globalCompositeOperation = 'lighter'; q.fillStyle = 'rgba(255,226,164,.95)'; q.translate(-.4, -.4); q.beginPath(); q.moveTo(0, -z); q.lineTo(.9, 0); q.lineTo(0, z); q.lineTo(-.9, 0); q.fill(); q.beginPath(); q.moveTo(-z * .4, 0); q.lineTo(0, -.6); q.lineTo(z * .4, 0); q.lineTo(0, .6); q.fill(); }
  q.restore(); q.globalAlpha = a0;
}
const drawPalms = (ox, oy) => palms.forEach(o => drawPalm(o, ox, oy));
// 어둠 속에서도 윤곽은 보이게 아주 옅은 찬빛만 둔다
function lightPalms(spot) { for (const o of palms) if (o.on) { const w = o.act === 'wind' ? o.t / WIND : 0; spot(o.x, o.y, .86 + w * .5, .84 + w * .3, .9); for (let k = o.seg.length - 6; k > 0; k -= 6) spot(o.seg[k], o.seg[k + 1], .3, .3, .33); } }
