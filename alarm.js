'use strict';
// ---------- 도시 경보: 소리가 커지면 창에 불이 켜지고 탐조등이 돈다. 추격이 시작되면 모두 붉어지고 소리 난 자리를 비춘다 ----------
const LOCK = 1500, GUNNERS = 4, raid = { lock: 0, squad: 0, heat: 0, calls: 0 };
const hunted = () => depth > 0 && mode !== 'title' && (worm.on && !worm.flee || worm.wake > 0 || raid.lock > 0 || raid.heat > 0);
const alertness = () => mode === 'title' ? .3 + Math.sin(tick * .004) * .12 : !depth ? 0 : hunted() ? 1 : clamp(noise / 100, 0, 1);
const barred = () => depth > 0 && raid.lock > 0;
function resetRaid() { Object.assign(raid, { lock: 0, squad: 1500, heat: 0, calls: 0 }); }

// 도둑질이 들통나면 승강기가 잠기고 무장 드론이 온다. 버티면 다시 열린다
function lockdown() { raid.lock = LOCK; raid.squad = 200; wanted = Math.min(3, wanted + 1); sfx.alarm(); sfx.slam(1); ring({ x: keeper.x + 9, y: keeper.y + 8, r: 150, t: 0, c: '#e2503c' }); }
function stepRaid() {
  if (raid.heat > 0) raid.heat--;
  if (raid.lock > 0) { if (--raid.lock % 170 === 0) sfx.alarm(); if (!raid.lock) { sfx.slide(); sfx.ding(); tell('s', 'slide'); tell('s', 'ding'); } }
  if (!wanted || --raid.squad > 0) return;
  if (foe.on && foe.state === 'awake' || smith.on && smith.state === 'awake') { raid.squad = 300; return; }
  raid.squad = raid.lock ? 560 : 2700 - wanted * 500; const n = Math.min(raid.lock ? 2 : wanted, GUNNERS - bats.filter(b => b.gun).length); if (n > 0 && flyIn(me.x, me.y, n, true)) { raid.heat = Math.max(raid.heat, 240); sfx.alarm(); }
}
// 화면 밖의 빈 곳에서 날아온다
function flyIn(cx, cy, n, armed) {
  let got = 0; for (let k = 0; k < 3000 && got < n && bats.length < 34; k++) {
    const a = R() * 6.283, r = 150 + R() * 130, x = cx + Math.cos(a) * r | 0, y = cy + Math.sin(a) * r | 0; if (x < 12 || y < 12 || x > W - 20 || y > H - 20 || inShop(x, y) || team.some(p => Math.hypot(p.x - x, p.y - y) < 110) || hits(x, y, 7, 5)) continue;
    bats.push({ x, y, vx: 0, vy: 0, hp: armed ? 26 : 8, awake: true, load: null, cd: 0, turn: R() * 6, gun: armed ? 1 : 0, gt: 0, aim: 0 }); got++;
  } return got;
}
// 무장 드론: 벽을 뚫고 쫓아와 거리를 두고 겨눈다. 조준선이 굳은 뒤에 쏜다
const AIM = 44, HOLD = 14;
function stepGunner(b) {
  const x = b.x + 3.5, y = b.y + 2.5, dx = P.x + 3 - x, dy = P.y + 5 - y, d = Math.hypot(dx, dy) || 1; let near = d < 135 && !P.dead; b.gt++; b.turn += .05;
  if (near) for (let k = 6; k < d - 6; k += 3) if (SOLID[m[(y + dy / d * k | 0) * W + (x + dx / d * k | 0)]]) { near = false; break; }
  if (b.gun === 2) {
    if (b.gt < AIM - HOLD) b.aim = Math.atan2(dy, dx); b.vx *= .9; b.vy *= .9;
    if (b.gt >= AIM) { b.gun = 1; b.gt = -rnd(50); const c = Math.cos(b.aim), s = Math.sin(b.aim); bolts.push({ x: x + c * 7, y: y + s * 7, vx: c * 2.7, vy: s * 2.7, t: 120, by: 'gunner' }); b.vx -= c * 1.2; b.vy -= s * 1.2; sfx.laser(.12); }
  } else {
    if (near && b.gt > 60) { b.gun = 2; b.gt = 0; sfx.charge(AIM / 60); }
    const want = near ? d > 86 ? .8 : d < 58 ? -1 : 0 : 1; b.vx += dx / d * want * .06 + Math.cos(b.turn) * .03; b.vy += (dy / d * want + (near ? -.25 : 0)) * .06 + Math.sin(b.turn * 1.7) * .04;
  }
  const inRock = SOLID[m[(y | 0) * W + (x | 0)]], cap = inRock ? .8 : 1.5, s = Math.hypot(b.vx, b.vy); if (s > cap) { b.vx *= cap / s; b.vy *= cap / s; }
  b.x = clamp(b.x + b.vx, 8, W - 16); b.y = clamp(b.y + b.vy, 8, H - 14);
  if (!near) for (let v = -5; v <= 5; v++) for (let u = -5; u <= 5; u++) { const X = b.x + 3.5 + u | 0, Y = b.y + 2.5 + v | 0, i = Y * W + X, c = m[i]; if (u * u + v * v > 28 || X < 5 || Y < 5 || X > W - 6 || Y > H - 6 || !SOLID[c] || c === BEDROCK) continue; if (R() < .06) toss(X, Y, (R() - .5) * 2, -R() * 2, c, true); put(i, EMPTY); }
}
function drawAims(at, sx) {
  for (const b of bats) if (b.gun === 2) { const c = Math.cos(b.aim), s = Math.sin(b.aim), x = b.x + 3.5, y = b.y + 2.5, hard = b.gt >= AIM - HOLD, [p, q] = at(x + c * 7, y + s * 7), [v, w] = at(x + c * 150, y + s * 150), r = g.createLinearGradient(p, q, v, w); r.addColorStop(0, hard ? 'rgba(255,255,255,.95)' : 'rgba(255,80,60,.75)'); r.addColorStop(1, 'rgba(255,80,60,0)'); g.strokeStyle = r; g.lineWidth = (hard ? 1.1 : .6) * sx; g.beginPath(); g.moveTo(p, q); g.lineTo(v, w); g.stroke(); }
}

// ---------- 배경 ----------
// 먼 거리의 꺼진 창. 자리마다 켜지는 소음의 크기가 정해져 있다
let panes = [];
function keepPanes(list, seed) { const d = dice(seed * 17 + 5); panes = list.filter(p => { const v = far[p.y * FW + p.x]; return p.y < FH - 4 && p.x < FW - 2 && Math.abs((v & 255) - p.c[0]) < 3 && Math.abs((v >> 8 & 255) - p.c[1]) < 3 && Math.abs((v >> 16 & 255) - p.c[2]) < 3; }).map(p => ({ x: p.x, y: p.y, at: .1 + d() * 1.5, row: p.row })); }
// open 이 참인 칸에만 칠한다. 가까운 회랑은 늘 앞을 가린다
function wake2(B, ox, oy, RW, RH, open) {
  const k = alertness(); if (k < .08) return; const T = theme, hot = hunted(), fx = ox * .22 | 0, fy = oy * .24 | 0, nx = ox * .5 | 0, ny = oy * .5 | 0, nearA = near, mod = (v, n) => (v % n + n) % n, lamp = hot ? [255, 74, 52] : k > .7 ? [255, 176, 96] : mix(T.moon, [255, 255, 255], .3);
  const clear = (x, y) => !near[mod(y + ny, MH) * MW + mod(x + nx, MW)] && (!open || open(x, y));
  const tones1 = [.3, .55, .8].map(q => rgb(mix(T.far, hot ? [255, 92, 60] : T.win, q)));
  for (const p of panes) { if (p.at > k) continue; const X = mod(p.x - fx, FW), Y = mod(p.y - fy, FH); if (X > RW - 2 || Y > RH - 4 || !clear(X, Y)) continue; const c = tones1[p.row]; for (let v = 0; v < 4; v++) { const o = (Y + v) * RW + X; B[o] = c; B[o + 1] = c; } }
  // 탐조등: 도시 바닥에서 하늘로. 추격 중에는 마지막 소리를 가리킨다
  for (let n = 0; n < 4; n++) {
    const force = clamp((k - .2 - n * .17) / .2, 0, 1) * (hot ? .62 : .4); if (force <= 0) continue; const bx = mod(n * 140 + 60 - fx, FW) - 100, by = RH + 26 - oy * .03, tx = ear.x - ox, ty = Math.min(ear.y - oy, by - 90);
    const a = hot ? clamp(Math.atan2(tx - bx, by - ty), -1.1, 1.1) + Math.sin(tick * .05 + n * 2) * .05 : Math.sin(tick * (.006 + n * .0017) + n * 2.1) * .62, slope = Math.tan(a), wide = 1 / Math.cos(a);
    for (let y = 0; y < RH; y++) {
      const h = by - y; if (h < 0) break; const c = bx + slope * h, half = (3 + h * .075) * wide, x0 = Math.max(0, c - half | 0), x1 = Math.min(RW - 1, c + half | 0), dim1 = force * (1 - h / (RH * 1.7));
      const nr = mod(y + ny, MH) * MW; let i = mod(x0 + nx, MW), o = y * RW + x0; for (let x = x0; x <= x1; x++, o++, i++) { if (i === MW) i = 0; if (nearA[nr + i] || open && !open(x, y)) continue; const e = (x - c) / half, q = dim1 * (1 - e * e), v = B[o], r = v & 255, g1 = v >> 8 & 255, b = v >> 16 & 255; B[o] = (255 << 24 | b + (lamp[2] - b) * q << 16 | g1 + (lamp[1] - g1) * q << 8 | r + (lamp[0] - r) * q) >>> 0; }
    }
  }
}

// ---------- 화면 표시 ----------
// 소음계: 가운데서부터 막대가 차오른다
function drawMeter(x, y, u) {
  const k = alertness(), hot = hunted(), N = 15, gap = 5.6 * u, col = hot || k > .75 ? '#e2503c' : k > .45 ? '#ffb45c' : '#e8dcc0', beat1 = hot ? .75 + Math.sin(tick * .3) * .25 : 1;
  box(x - 50 * u, y - 14 * u, 100 * u, 28 * u, 3 * u, 'rgba(12,14,20,.72)', hot ? '#e2503c' : UI.line, 1.2 * u);
  for (let n = 0; n < N; n++) { const q = Math.abs(n - 7) / 7, on = q <= k * 1.08, h = on ? (4 + 16 * k * (.45 + .55 * Math.abs(Math.sin(tick * (.1 + k * .16) + n * 1.9))) * (1 - q * .45)) * u : 2 * u; g.globalAlpha = on ? beat1 : .4; g.fillStyle = on ? col : '#8a8694'; g.fillRect(x + (n - 7) * gap - 1.4 * u, y - h / 2, 2.8 * u, h); } g.globalAlpha = 1;
}
// 관제 스캐너: 켜진 동안 움직이는 것을 찾는다
function drawScan(u) {
  const B = RHYTHM[5], on = cycle.on, k = on ? 1 : (cycle.t - B.rest) / B.warn, w = cv.width, h = cv.height, safe = hidden('veil'), a = P.seen ? 1 : safe ? .3 : .65, blink = on || tick % 16 < 8; g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,74,60,${.75 * a * (blink ? 1 : .25)})`; g.lineWidth = 3 * u;
  const e = 26 * u, L = 46 * u * k; for (const [x, y, s, t] of [[e, e, 1, 1], [w - e, e, -1, 1], [e, h - e, 1, -1], [w - e, h - e, -1, -1]]) { g.beginPath(); g.moveTo(x + s * L, y); g.lineTo(x, y); g.lineTo(x, y + t * L); g.stroke(); }
  if (on) {
    const t = cycle.t - B.rest - B.warn, y = (.5 - Math.cos(t * .075) * .5) * h, dir = Math.sin(t * .075) >= 0 ? -1 : 1, r = g.createLinearGradient(0, y, 0, y + dir * h * .3); r.addColorStop(0, `rgba(255,74,60,${.34 * a})`); r.addColorStop(1, 'rgba(255,74,60,0)'); g.fillStyle = r; g.fillRect(0, dir > 0 ? y : y - h * .3, w, h * .3); g.fillStyle = `rgba(255,190,170,${.8 * a})`; g.fillRect(0, y - 1.2 * u, w, 2.4 * u);
    if (P.seen) { const X = (P.x + 3 - cam.x) * w / VW, Y = (P.y + 5 - cam.y) * h / VH, s = 34 * u + Math.sin(tick * .4) * 4 * u; g.lineWidth = 3 * u; for (const [p, q] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { g.beginPath(); g.moveTo(X + p * s, Y + q * s * .45); g.lineTo(X + p * s, Y + q * s); g.lineTo(X + p * s * .45, Y + q * s); g.stroke(); } }
  } g.restore();
}
