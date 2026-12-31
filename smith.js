'use strict';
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

// ---------- 충격파: 바닥을 타고 번지는 파도는 뛰어넘는다 ----------
const waves = [];
function surge(x, y, c, by, far = 74) { for (const s of [-1, 1]) waves.push({ x: x + s * 8, y, s, c, by, t: far, all: far }); }
function stepWaves() {
  for (let k = waves.length - 1; k >= 0; k--) {
    const w = waves[k]; if (w.r) { stepPeal(w, k); continue; } if (w.disc) { stepDisc(w, k); continue; } w.x += w.s * (w.v || 2.3); const X = w.x | 0, Y = w.y | 0; if (--w.t <= 0 || X < 6 || X > W - 7 || SOLID[m[(Y - 5) * W + X]] || !hits(X, Y - 2, 1, 6)) { waves.splice(k, 1); continue; }
    if (tick & 1) toss(X, Y - 3, w.s * R() * 1.2, -1 - R() * 1.6, w.by === 'glutton' ? WATER : w.by === 'solen' ? SOLEN.grit : FIRE, true);
    everyone(() => { if (P.dead || P.inv || Math.abs(P.x + 3 - w.x) > 6 || P.y + 11 < w.y - (w.tall || 5) || P.y > w.y) return; hurt(1, w.by); P.vx = w.s * 2.6; P.vy = -2.6; });
  }
  P = me;
}
// 퍼지는 고리: 둘레가 지나가는 순간에만 다친다
function stepPeal(w, k) {
  w.r += 3.1; if (--w.t <= 0) { waves.splice(k, 1); return; } everyone(() => { if (P.dead || Math.abs(Math.hypot(P.x + 3 - w.x, P.y + 5 - w.y) - w.r) > 5 || P.y < hall.top - 12) return; if (evade() || P.inv) return; hurt(1, w.by); P.vx = Math.sign(P.x + 3 - w.x || 1) * 3; P.vy = -2.4; }); P = me;
}
// 후광은 굴러갔다가 멈춰 서고, 같은 길로 되돌아온다. 뛰어넘거나 구르며 지나간다
function stepDisc(w, k) {
  w.v -= .085; w.x += w.s * w.v; if (--w.t <= 0 || w.x < 8 || w.x > W - 9) { waves.splice(k, 1); return; } if (tick % 3 === 0) toss(w.x, w.y - 1, -w.s * w.v * .3, -1 - R() * 1.6, SOLEN.grit, true); if (w.t % 14 === 0) sfx.tick();
  everyone(() => { if (P.dead || Math.hypot(P.x + 3 - w.x, (P.y + 8 - w.y + 10) * .9) > 10 || evade() || P.inv) return; hurt(1, w.by); P.vx = Math.sign(w.s * w.v) * 3; P.vy = -2.6; }); P = me;
}
function drawWaves(ox, oy) {
  const glow = (x, y, r, a, c) => { const q = vg.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); vg.fillStyle = q; vg.fillRect(x - r, y - r, r * 2, r * 2); };
  for (const w of waves) if (w.r) { const a = Math.min(1, w.t / 30), x = w.x - ox, y = w.y - oy; vg.save(); vg.globalCompositeOperation = 'lighter'; for (const [r, lw, k] of [[w.r - 7, 12, .1], [w.r - 2, 5, .28], [w.r, 1.6, .95]]) if (r > 0) { vg.strokeStyle = `rgba(${w.c},${k * a})`; vg.lineWidth = lw; vg.beginPath(); vg.arc(x, y, r, 0, 7); vg.stroke(); } vg.restore(); }
  for (const w of waves) if (w.tall) { const a = Math.min(1, w.t / 16), x = w.x - ox, y = w.y - oy, h = w.tall; vg.save(); vg.globalCompositeOperation = 'lighter'; for (const [k, c] of [[1, `rgba(${w.c},${.3 * a})`], [.7, `rgba(${w.c},${.7 * a})`], [.36, `rgba(255,248,224,${a})`]]) { vg.fillStyle = c; vg.beginPath(); vg.moveTo(x - w.s * 16, y); vg.quadraticCurveTo(x + w.s * 15, y - h * .4, x - w.s * 12, y - h * 1.15); vg.quadraticCurveTo(x + w.s * (15 - 17 * k), y - h * .45, x - w.s * 16, y); vg.fill(); } vg.restore(); }
  for (const w of waves) if (w.disc) halo2(w, w.x - ox, w.y - oy);
  for (const w of waves) if (!w.r && !w.tall && !w.disc) { const x = w.x - ox, y = w.y - oy, a = Math.min(1, w.t / 16), h = 7 + Math.sin(tick * .7) * 1.4; glow(x, y - 3, 15, .5 * a, w.c); for (const [k, c] of [[1, `rgba(${w.c},${.85 * a})`], [.55, `rgba(255,250,220,${a})`]]) { vg.fillStyle = c; vg.beginPath(); vg.moveTo(x - w.s * 9 * k, y); vg.quadraticCurveTo(x - w.s * 1, y - h * .5 * k, x + w.s * 1.5, y - h * k); vg.quadraticCurveTo(x + w.s * 6 * k, y - h * .5 * k, x + w.s * 3 * k, y); vg.closePath(); vg.fill(); } }
  for (const o of bosses()) if (o.on && o.kin.hops[o.act] && o.act !== 'back' && o.goal != null) { const x = o.goal - ox, y = o.floor - oy; vg.fillStyle = `rgba(255,70,30,${.3 + (tick >> 2 & 1) * .25})`; vg.beginPath(); vg.ellipse(x, y - .5, 44, 4, 0, 0, 7); vg.fill(); }
  drawJets(ox, oy);
}
// 불기둥은 바닥이 달아오른 뒤 솟고, 파편은 높이 튀었다가 비처럼 떨어진다
const JET = 22, jets = [], bolts = [];
function stepJets() {
  for (let k = jets.length - 1; k >= 0; k--) {
    const j = jets[k]; if (--j.t <= 0) { jets.splice(k, 1); continue; } const deep = j.by === 'glutton', high = deep ? 58 : 78; if (j.t === JET) { sfx.boom(6); for (let n = 0; n < 16; n++) toss(j.x + (R() - .5) * 10, j.y - 3, (R() - .5) * 2, -2 - R() * 5, deep ? WATER : FIRE, true); }
    if (j.t <= JET && j.t > 5) everyone(() => { if (P.dead || P.inv || Math.abs(P.x + 3 - j.x) > 10 || P.y > j.y || P.y + 11 < j.y - high) return; hurt(1, j.by); P.vx = Math.sign(P.x + 3 - j.x || 1) * 2.6; P.vy = -3.2; }); else if (j.t > JET && j.t % 6 === 0) toss(j.x + (R() - .5) * 12, j.y - 2, 0, -.6 - R(), deep ? WATER : FIRE, true);
  }
  for (let k = bolts.length - 1; k >= 0; k--) { const b = bolts[k]; b.vy += .022; b.x += b.vx; b.y += b.vy; if (--b.t <= 0 || b.x < 6 || b.y < 6 || b.x > W - 6 || b.y > H - 6 || SOLID[m[(b.y | 0) * W + (b.x | 0)]]) { bolts.splice(k, 1); continue; } everyone(() => { if (P.dead || P.inv || Math.hypot(P.x + 3 - b.x, P.y + 5 - b.y) > 8) return; hurt(1, b.by); P.vx = b.vx * 1.6; P.vy = -2; }); }
  P = me;
}
function drawJets(ox, oy) {
  for (const j of jets) {
    const x = j.x - ox, y = j.y - oy; if (j.by === 'solen' && !j.fire) { lance(j, x, y); continue; } const deep = j.by === 'glutton', c = deep ? '110,235,215' : '255,120,40', hot = deep ? '230,255,250' : '255,244,200'; if (x < -40 || x > VW + 40) continue;
    if (j.t > JET) { const u = clamp(1 - (j.t - JET) / 46, 0, 1); aura(brush, vg, x, y, 8 + u * 12, c, .35 + u * .5); vg.fillStyle = `rgba(${hot},${.25 + u * .6})`; vg.beginPath(); vg.ellipse(x, y - .4, 3 + u * 8, 1 + u * .8, 0, 0, 7); vg.fill(); vg.fillStyle = `rgba(${c},${u * .3})`; vg.fillRect(x - .5, y - 60 * u, 1, 60 * u); continue; }
    const u = j.t / JET, h = (deep ? 62 : 84) * Math.min(1, (1 - u) * 5) * Math.min(1, u * 3.4 + .1), w = 9 * Math.min(1, u * 2.4); aura(brush, vg, x, y - h * .4, h * .62, c, .5); for (const [k, col] of [[1, `rgba(${c},.8)`], [.62, `rgba(255,${deep ? 255 : 196},${deep ? 240 : 90},.9)`], [.3, `rgba(${hot},1)`]]) { vg.fillStyle = col; vg.beginPath(); vg.moveTo(x - w * k * 1.3, y); for (let n = 1; n < 6; n++) vg.lineTo(x - w * k * (1 - n * .1) + Math.sin(tick * .9 + n * 1.9) * 1.6, y - h * n / 6); vg.lineTo(x + Math.sin(tick) * 2, y - h * (.8 + k * .24)); for (let n = 5; n > 0; n--) vg.lineTo(x + w * k * (1 - n * .1) + Math.sin(tick * .9 + n * 2.3) * 1.6, y - h * n / 6); vg.lineTo(x + w * k * 1.3, y); vg.fill(); }
  }
  for (const b of bolts) { const x = b.x - ox, y = b.y - oy, bell = b.by === 'glutton', c = bell ? '255,200,100' : '255,130,50'; aura(brush, vg, x, y, 12, c, .8); brush.seg(`rgba(${c},.6)`, 3, x - b.vx * 6, y - b.vy * 6, x, y).el('#fff8dc', x, y, 2.4); if (bell) { vg.strokeStyle = `rgba(${c},.8)`; vg.lineWidth = .8; vg.beginPath(); vg.arc(x, y, 4.6 + Math.sin(tick * .5) * .8, 0, 7); vg.stroke(); } }
}
