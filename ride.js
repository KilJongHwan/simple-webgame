'use strict';
// 승강기. 타면 문이 닫히고 바닥 아래로 내려가(board), 수직갱을 지나(trip), 다음 층의 천장에서 내려와 문이 열린다(land). 마지막 문은 위로 올라간다
const BOARD = 150, TRIP = 170, LAND = 92, CABH = 42;
const ride = { on: false, at: '', t: 0, door: null, dir: 1, off: 0, gate: 1, s: 0, v: 0, from: 1, cargo: [], seats: [], tap: false };
const glide = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
function phase(at) { Object.assign(ride, { on: true, at, t: 0 }); }
function leave(door) {
  tell('ride', exits.indexOf(door)); endCue(); phase('board'); Object.assign(ride, { door, dir: door.to || door.trial || !depth ? 1 : -1, off: 0, gate: 1, from: depth ? stage : 0, tap: true, cargo: team.map(p => p.held).filter(Boolean), seats: team.map(p => p.x) });
  for (const p of team) Object.assign(p, { beam: null, jet: false, rip: null, hook: null, climb: null, grind: 0 }); sfx.motor(0); sfx.hiss(0);
}
// 사람과 짐을 승강기 칸에 맞춰 놓는다
function seat(x, y, k) {
  team.forEach((p, n) => { if (p.body) return; const to = x - 3 + (team.length > 1 ? n ? 7 : -7 : 0), was = p.x; p.x = ride.at === 'board' ? ride.seats[n] + (to - ride.seats[n]) * k : to; p.y = y - 11; p.vx = p.x - was; p.vy = 0; p.ground = true; p.step += Math.abs(p.vx); p.drop = p.fell = p.inv = 0; });
  if (role !== 'guest') ride.cargo.forEach((t, n) => { if (loot.includes(t)) Object.assign(t, { x: x - t.k.w / 2 + (n ? 8 : 0), y: y - t.k.h, vx: 0, vy: 0, ang: 0, av: 0 }); });
}
function stepRide() {
  const r = ride; tick++; modeT++; r.t++; const t = r.t, touched = !!(me.tap.u || me.tap.use || input.dig || input.u || touch.on && (touch.aim.id >= 0 || touch.move.id >= 0)), skip = role === 'solo' && touched && !r.tap; r.tap = touched; me.tap.u = me.tap.use = 0;
  if (r.at === 'board') {
    if (skip && t > 30) r.t = Math.max(t, BOARD - 26); r.gate = 1 - glide((t - 14) / 22); const go = Math.max(0, t - 54);
    r.off = r.dir * (go * go * .019 + (t > 42 && t < 54 ? Math.sin(t * 1.9) * .7 : 0)); if (t === 16) sfx.slide(); if (t === 36) { sfx.clank(); me.shake = 3; } if (t === 44) { sfx.clank(); me.shake = 5; puffAt(r.door); } if (t > 50 && t % 9 === 0) { sfx.rumble(); me.shake = Math.max(me.shake, 1.6); }
    seat(r.door.x, r.door.y + r.off, glide(t / 16)); if (role !== 'guest' && depth) stepMobs(); P = me; stepParts(); stepReal(); fade(); follow(); calm();
    if (r.t >= BOARD && role !== 'guest') { const cargo = r.cargo; depart(r.door); if (mode === 'win') return; ride.cargo = cargo; phase('trip'); Object.assign(ride, { s: 0, v: 0, tap: true }); }
    return;
  }
  if (r.at === 'trip') {
    if (skip && t > 14) r.t = Math.max(t, TRIP - 24); r.v = 8.5 * Math.min(1, t / 34, Math.max(.12, (TRIP - r.t) / 40)); r.s += r.v; if (t % 9 === 0) sfx.rumble(); if (t === TRIP - 38) sfx.brake(); modeT = 0;
    if (r.t >= TRIP) { phase('land'); r.off = -200; r.gate = 0; modeT = 26; cam.x = clamp(start.x - VW / 2, 0, W - VW - 2); cam.y = clamp(start.y - 12 - VH / 2, 0, H - VH - 2); seat(start.x, start.y + r.off, 1); }
    return;
  }
  const u = Math.min(1, t / 52); r.off = -170 * (1 - u) ** 2 * (1 - u * .35); if (t < 48 && t % 9 === 0) sfx.rumble();
  if (t === 50) { sfx.clank(); me.shake = 6; puffAt(start); } if (t > 50 && t < 62) r.off = Math.sin((t - 50) * .9) * (62 - t) * .12; if (t === 62) sfx.slide(); if (t === 68) sfx.ding(); r.gate = glide((t - 62) / 20);
  seat(start.x, start.y + r.off, 1); stepParts(); stepReal(); fade(); calm();
  if (t >= LAND) { r.on = false; seat(start.x, start.y, 1); for (const p of team) p.inv = 60; }
}
function puffAt(o) { for (let k = 0; k < 18; k++) toss(o.x + (R() - .5) * 38, o.y - 2, (R() - .5) * 3, -R() * 1.4, SMOKE, true); }
// ---------- 그림 ----------
bake('cab', 30, CABH, 3, p => {
  p.sh(p.lg(0, 0, 0, 9, '#8d8794', '#3c3844'), 'M3 9L7 4H23L27 9Z').el('#24202c', 15, 3.4, 3.4).el('#a49cae', 15, 3.4, 2.5).el('#24202c', 15, 3.4, .9).bx(p.lg(0, 8, 0, 11, '#e0b568', '#7a5628'), 0, 8, 30, 2.6, .6);
  p.bx(p.lg(0, 10, 0, 40, '#5a4334', '#3a2a24', '#201820'), 1.5, 10, 27, 30); for (const x of [2.6, 11.3, 20]) p.bx('rgba(0,0,0,.3)', x, 13, 7.6, 13, .5).bx('rgba(255,220,170,.09)', x + .5, 13.5, 6.6, 12, .4).bx('rgba(0,0,0,.3)', x, 29.5, 7.6, 9, .5);
  p.el(p.rg(15, 14, 15, 'rgba(255,214,140,.7)', 'rgba(255,190,110,.2)', 'rgba(255,170,90,0)'), 15, 15, 14, 15).bx('#2a2028', 12, 10, 6, 1.6, .4).el('#fff2c8', 15, 12.6, 2.1, 1.7);
  p.bx('#1c141a', 2, 27.4, 26, 1).bx('#dcb068', 2, 26.7, 26, 1, .4); for (const x of [0, 28]) p.bx(p.lg(x, 0, x + 2, 0, '#f0cd88', '#7a5628'), x, 9, 2, 31); p.bx(p.lg(0, 39, 0, 42, '#a59caa', '#4a4450'), 0, 39, 30, 3, .5); for (let k = 0; k < 6; k++) p.el('#2a2530', 3 + k * 4.8, 40.5, .5);
}, 1.6);
// 접이식 철문. open 이 1 이면 양옆으로 접혀 있다
function drawGate(x, y, open) {
  const p = brush, w = 1.6 + 12 * (1 - open); for (const s of [-1, 1]) {
    const X = k => x + s * (14 - w * k / 2), top = y - 31, low = y - 3; for (const [c, z] of [[INK, 1.1], ['#c79a55', .55]]) { for (let k = 0; k <= 2; k++) p.seg(c, z, X(k), top, X(k), low); for (let k = 0; k < 2; k++) for (let v = 0; v < 2; v++) p.seg(c, z * .7, X(k), top + v * 14, X(k + 1), top + v * 14 + 14).seg(c, z * .7, X(k + 1), top + v * 14, X(k), top + v * 14 + 14); }
    p.bx(INK, X(2) - 1, top - .5, 2, 29.5, .5).bx('#f0cd88', X(2) - .5, top, 1, 28.5, .4);
  }
}
const drawCab = (x, y) => lay(SPR.cab, x - 15, y - CABH);
function rails(x, y0, y1, far) { // 레일과 가새
  const p = brush, c = far ? '#2b2834' : '#1a1721', h = far ? '#5d5668' : '#4a4454'; for (let y = y1; y > y0; y -= 15) { const t = Math.max(y0, y - 15); p.seg(c, 1.3, x - 14, y, x + 14, t).seg(c, 1.3, x + 14, y, x - 14, t).seg(c, 1.6, x - 14, y, x + 14, y); }
  for (const s of [-1, 1]) p.seg(INK, 3.2, x + s * 15, y0, x + s * 15, y1).seg(h, 1.6, x + s * 15, y0, x + s * 15, y1).seg('rgba(255,240,220,.35)', .4, x + s * 15 - .5, y0, x + s * 15 - .5, y1);
}
const cable = (x, y0, y1) => { if (y1 > y0) for (const s of [-1.6, 1.6]) brush.seg(INK, 1.1, x + s, y0, x + s, y1).seg('#8a8494', .45, x + s, y0, x + s, y1); };
function frameAt(x, y, quiet, id) { const c = SPR['lift' + (quiet ? 1 : 0)]; vg.drawImage(c, x - 26, y - 60, c.width / RES, c.height / RES); if (id) emblem(vg, id, x - 3.9, y - 45.6, 1.1, quiet ? '#e6f2ff' : '#ffeebb'); else brush.el('#fff0c0', x, y - 41, 2.6).ln('#ffe6a4', .8, `M${x - 6} ${y - 39}h12`); }
const well = (x, y) => brush.bx('#08060c', x - 15.5, y - 36, 31, 34);
function drawLift(x, y, e) {
  const p = brush, mine = ride.on && ride.at === 'board' && ride.door === e, off = mine ? ride.off : 0, near = !mine && !guarded(e) && team.some(q => !q.dead && Math.hypot(q.x + 3 - e.x, q.y + 11 - e.y) < 46); e.open = (e.open || 0) + ((near ? 1 : 0) - (e.open || 0)) * .14;
  well(x, y); if (mine && t0(off)) { // 움직이는 동안에만 갱도가 드러난다
    const a = clamp(Math.abs(off) / 6, 0, 1); vg.globalAlpha = a; if (ride.dir > 0) { p.bx(INK, x - 19, y, 38, VH + 20).bx(p.lg(x - 18, 0, x + 18, 0, '#2a2430', '#0c0a11', '#0c0a11', '#2a2430'), x - 18, y, 36, VH + 20); rails(x, y, y + VH, false); } else { p.bx(INK, x - 19, y - VH - 50, 38, VH + 4).bx(p.lg(x - 18, 0, x + 18, 0, '#2a2430', '#0c0a11', '#0c0a11', '#2a2430'), x - 18, y - VH - 50, 36, VH + 4); rails(x, y - VH - 50, y - 46, false); } vg.globalAlpha = 1;
  }
  cable(x, ride.dir < 0 && mine ? y - VH : y - 36, y + off - CABH); drawCab(x, y + off); if (!mine) drawGate(x, y, e.open); frameAt(x, y, e.quiet, e.to);
  if (!mine && e.open < .5) { const pale = e.quiet ? '#e6f2ff' : '#ffeebb', k = Math.floor(tick / 9) % 4; for (let q = 0; q < 3; q++) { vg.globalAlpha = ((q + 4 - k) % 4 === 0 ? 1 : .28) * (1 - e.open * 2); p.ln(pale, 1, `M${x - 3} ${y - 24 + q * 5}l3 ${e.to || !depth ? 2.4 : -2.4}l3 ${e.to || !depth ? -2.4 : 2.4}`); } vg.globalAlpha = 1; }
}
const t0 = off => Math.abs(off) > .01;
// 내려온 자리. 천장에서 레일이 이어진다
function drawLanding(x, y) { const off = ride.on && ride.at === 'land' ? ride.off : 0; rails(x, Math.max(-20, y - start.y), y - 50, true); cable(x, Math.max(-20, y - start.y), y + off - CABH); well(x, y); drawCab(x, y + off); frameAt(x, y, false, stage); if (!off && !(ride.on && ride.at === 'land')) drawGate(x, y, 1); }
// 사람 앞을 가리는 것: 닫힌 철문과 문틀
function drawRideFront(ox, oy) {
  if (!ride.on || ride.at === 'trip') return; const o = ride.at === 'board' ? ride.door : start, x = o.x - ox, y = o.y - oy; drawGate(x, y + ride.off, ride.gate); frameAt(x, y, ride.at === 'board' && o.quiet, ride.at === 'board' ? o.to : stage);
}
function lightRide(spot) { const r = ride; if (r.on && r.at !== 'trip') { const o = r.at === 'board' ? r.door : start; spot(o.x, o.y - 26 + r.off, 1.5, 1.1, .65); spot(o.x, o.y - 8 + r.off, 1.1, .8, .5); } else if (depth) spot(start.x, start.y - 24, .95, .72, .46); }
// 어둠과 위아래 띠, 도착한 구역의 이름
function drawRideOver() {
  if (!ride.on) return; const t = ride.t, w = cv.width, h = cv.height, bars = k => { g.fillStyle = '#05050a'; g.fillRect(0, 0, w, h * .085 * k); g.fillRect(0, h - h * .085 * k, w, h * .085 * k); };
  // 승강기를 당겨 보며 따라간다
  const k = ride.at === 'board' ? glide(t / 44) : 1 - glide((t - LAND + 26) / 26), z = 1 + .8 * k * (opt.shake ? 1 : .5), o = ride.at === 'board' ? ride.door : start, X = (o.x - cam.x) * w / VW, Y = (o.y - 24 + clamp(ride.at === 'board' ? ride.off : 0, -70, 70) - cam.y) * h / VH, w1 = w / z, h1 = h / z; if (z > 1.004) g.drawImage(cv, clamp(X - w1 / 2, 0, w - w1), clamp(Y - h1 / 2, 0, h - h1), w1, h1, 0, 0, w, h);
  if (ride.at === 'land') { const a = Math.min(1, (t - 10) / 14, (LAND - t) / 18); if (a > 0) { g.globalAlpha = a; heading(STAGES[stage - 1].name, w / 2, h * .77, 54 * unit(), css(theme.moon)); g.globalAlpha = 1; } }
  bars(ride.at === 'board' ? glide(t / 24) : 1 - glide((t - LAND + 22) / 20)); const a = ride.at === 'board' ? (t - BOARD + 24) / 22 : 1 - t / 14; if (a > 0) { g.fillStyle = `rgba(4,4,9,${Math.min(1, a)})`; g.fillRect(0, 0, w, h); }
}
// ---------- 수직갱 ----------
const WALLW = 460, WALLH = 340, walls = {};
// 구역마다 갱도 벽 한 장. 창 너머로 그 구역의 도시가 보인다
function shaftWall(id) {
  if (walls[id]) return walls[id]; const T = id ? THEMES[id - 1] : THEMES[0], Q = 3, [c, q] = sheet(WALLW * Q, WALLH * Q), p = pen(() => q), d0 = dice(900 + id * 31), d = () => d0(1000) / 1000, dim1 = (a, k) => css(a.map(v => v * k)); q.scale(Q, Q);
  p.bx(dim1(T.c[0], .5), 0, 0, WALLW, WALLH); for (let y = 0; y < WALLH; y += 10) for (let x = (y / 10 & 1) * -11; x < WALLW; x += 22) { const k = d(); p.bx(css(mix(T.c[0], T.c[1], k * .3).map(v => v * (.44 + k * .16))), x + .5, y + .5, 21, 9, .8).bx('rgba(255,240,220,.04)', x + .8, y + .7, 20, .8); if (k > .93) p.bx(dim1(T.a[2], .3), x + 2, y + 7, 9 + k * 6, 2.4, 1); }
  // 도시가 보이는 큰 창
  for (const [X, Y] of [[88, 22], [372, 188]]) {
    const win = `M${X - 44} ${Y + 122}V${Y + 42}A44 44 0 0 1 ${X + 44} ${Y + 42}V${Y + 122}Z`, rim = `M${X - 50} ${Y + 128}V${Y + 42}A50 50 0 0 1 ${X + 50} ${Y + 42}V${Y + 128}Z`; p.sh('#0a0810', rim).sh(p.lg(X - 50, 0, X + 50, 0, dim1(T.c[2], .62), dim1(T.c[1], .7), dim1(T.c[0], .8)), rim); q.save(); q.clip(path(win));
    p.bx(p.lg(0, Y, 0, Y + 122, css(T.sky[0].map(v => v * .8)), css(T.sky[1].map(v => v * .85))), X - 44, Y - 4, 88, 128).el(p.rg(X + 16, Y + 34, 34, css(T.moon, .34), css(T.moon, 0)), X + 16, Y + 34, 34).el(css(T.moon, .9), X + 16, Y + 34, 8);
    for (const [col, lo, hi, step] of [[T.far, 40, 78, 13], [T.mid, 16, 56, 17]]) for (let x = X - 48; x < X + 48; x += step) { const h = lo + d() * (hi - lo), w = step - 1; p.bx(css(col), x, Y + 124 - h, w, h).sh(css(col), new Path2D(`M${x} ${Y + 124.4 - h}L${x + w / 2} ${Y + 117 - h - d() * 7}L${x + w} ${Y + 124.4 - h}Z`)); for (let v = Y + 129 - h; v < Y + 120; v += 6) for (let u = 2.4; u < w - 2; u += 4) if (d() > .62) p.bx(css(T.win, .85), x + u, v, 1.6, 2.4); }
    p.bx(p.lg(0, Y + 80, 0, Y + 124, css(T.sky[1], 0), css(T.sky[1], .4)), X - 44, Y + 80, 88, 44); q.restore(); for (const v of [-15, 15]) p.seg('#0d0b12', 2.6, X + v, Y + 4, X + v, Y + 122); p.seg('#0d0b12', 2.6, X - 44, Y + 48, X + 44, Y + 48).seg('#0d0b12', 2.6, X - 44, Y + 86, X + 44, Y + 86).ln(dim1(T.c[2], .8), .7, win).bx(dim1(T.c[2], .5), X - 54, Y + 126, 108, 5, 1).bx('rgba(0,0,0,.45)', X - 52, Y + 131, 104, 5);
  }
  // 관과 이음쇠
  for (const [x, w] of [[152, 7], [163, 4], [305, 5], [14, 9], [446, 8]]) { p.bx('rgba(0,0,0,.4)', x + 1.5, 0, w + 2, WALLH).bx(p.lg(x, 0, x + w, 0, '#2c2932', '#6a6472', '#211e27'), x, 0, w, WALLH); for (let y = 30; y < WALLH; y += 85) p.bx('#1a171f', x - 1.6, y - .6, w + 3.2, 7.2, 1).bx(p.lg(x, 0, x + w, 0, '#7a5a30', '#d9ad66', '#5c4222'), x - 1, y, w + 2, 6, .8); }
  // 가운데 승강로와 레일
  p.bx(p.lg(180, 0, 280, 0, 'rgba(4,4,9,.85)', 'rgba(4,4,9,.55)', 'rgba(4,4,9,.85)'), 180, 0, 100, WALLH); for (let y = 0; y < WALLH; y += 42.5) p.seg('#121018', 4, 184, y, 276, y).seg('#4a4454', 1, 184, y - 1.4, 276, y - 1.4).seg('#15121b', 2.4, 184, y, 276, y + 42.5).seg('#15121b', 2.4, 276, y, 184, y + 42.5);
  for (const x of [182, 278]) { p.bx('#0b0910', x - 5, 0, 10, WALLH).bx(p.lg(x - 4, 0, x + 4, 0, '#3a3542', '#8d8698', '#2c2833'), x - 4, 0, 8, WALLH).bx('#17141c', x - 1, 0, 2, WALLH); for (let y = 8; y < WALLH; y += 17) p.el('#17141c', x - 2.6, y, .7).el('#17141c', x + 2.6, y, .7); }
  for (const [x, y] of [[172, 85], [288, 255]]) p.bx('#17141c', x - 3.4, y - 8, 6.8, 3, .8).bx('#ffe2a0', x - 2.4, y - 5, 4.8, 9, 1.6).bx('#fffbe8', x - 1.1, y - 4, 2.2, 7, 1).bx('#17141c', x - 3.4, y + 4, 6.8, 2, .6);
  return walls[id] = c;
}
function drawTrip() {
  const r = ride, t = r.t, W1 = VW + 1, H1 = VH + 1, p = brush, cx = VW / 2, floor = VH * .69, z = VH / 118, left = cx - WALLW / 2, edge = 560, rnd1 = k => { const v = Math.sin(k * 127.1) * 43758.5; return v - Math.floor(v); };
  vg.imageSmoothingEnabled = true; vg.globalAlpha = 1; p.bx('#07060b', 0, 0, W1, H1);
  // 앞 구역의 벽이 위로 지나가고, 경계의 들보 다음부터 새 구역의 벽이 올라온다
  const line = floor + edge - r.s, wall = (id, y0, y1) => { if (y1 <= 0 || y0 >= H1) return; vg.save(); vg.beginPath(); vg.rect(0, Math.max(0, y0), W1, Math.min(H1, y1) - Math.max(0, y0)); vg.clip(); const c = shaftWall(id); for (let q = 0; q < 2; q++) { vg.globalAlpha = q ? .5 : 1; let y = (-(r.s + q * r.v * .55) % WALLH) - WALLH * 0; for (; y < H1; y += WALLH) vg.drawImage(c, left, y, WALLW, WALLH); } vg.restore(); };
  wall(r.from, -1, line); wall(stage, line, H1 + 1);
  // 지나가는 등불이 갱도와 승강기를 훑는다
  let lit = 0; vg.globalCompositeOperation = 'lighter'; for (let n = -1; n < H1 / WALLH + 2; n++) for (const [x, y0] of [[172, 85], [288, 255]]) { const x1 = left + x, y = y0 + n * WALLH - r.s % WALLH; if (y < -90 || y > H1 + 90) continue; vg.fillStyle = p.rg(x1, y, 88, 'rgba(255,204,120,.42)', 'rgba(255,170,90,.12)', 'rgba(255,150,70,0)'); vg.fillRect(x1 - 88, y - 88, 176, 176); lit += Math.exp(-(((y - floor + 40) / 46) ** 2)); } vg.globalCompositeOperation = 'source-over';
  if (line > -30 && line < H1 + 30) { const T = THEMES[stage - 1]; p.bx('#07060b', 0, line - 13, W1, 26).bx(p.lg(0, line - 11, 0, line + 11, '#77707f', '#3c3743', '#201c26'), 0, line - 11, W1, 22).bx('#d9ad66', 0, line - 11, W1, 1.4); for (let x = 6; x < W1; x += 14) p.el('#17141c', x, line - 6, 1.1).el('#17141c', x, line + 7, 1.1); for (const s of [-1, 1]) { const X = cx + s * 78; p.el('#17141c', X, line, 15).el('#d9ad66', X, line, 13.6).el(css(T.mid), X, line, 12.4); emblem(vg, stage, X - 7, line - 7, 2, css(T.moon)); } }
  // 승강기
  const sway = Math.sin(t * .13) * .9 + (R() - .5) * r.v * .07, X = cx + sway, Y = floor + Math.sin(t * .21) * .5; for (const s of [-1.6, 1.6]) p.seg('#07060b', 2.6, cx + s * z, -5, X + s * z, Y - 40 * z).seg('#9b94a6', .9, cx + s * z, -5, X + s * z, Y - 40 * z);
  vg.fillStyle = p.rg(X, Y - 20 * z, 74 * z, 'rgba(255,196,110,.3)', 'rgba(255,170,90,.09)', 'rgba(255,150,70,0)'); vg.fillRect(0, 0, W1, H1);
  vg.save(); vg.translate(X, Y); vg.scale(z, z); vg.rotate(Math.sin(t * .13 + 1) * .006); for (const s of [-1, 1]) for (const y of [-33, -2]) p.bx('#17141c', s * 17.4 - 2.4, y - 2.4, 4.8, 4.8, 1).el('#a49cae', s * 18, y, 1.5).el('#17141c', s * 18, y, .5); drawCab(0, 0);
  ride.cargo.forEach((q, n) => { if (SPR[q.name] && q.mate == null) lay(SPR[q.name], -q.k.w / 2 + (n ? 8 : -6), -3 - q.k.h); });
  const look = { mx: input.mx, my: input.my, x: cam.x, y: cam.y }; cam.x = cam.y = 0; input.mx = 40 / VW; input.my = -4 / VH; [...team].reverse().forEach(q => { const n = q.n, was = { ...q }, inn = q.in; P = q; if (q !== me) q.in = { ...inn, ax: 1, ay: .1, d: 30 }; Object.assign(q, { x: -3 + (team.length > 1 ? n ? 7 : -7 : 2), y: -14, vx: 0, vy: 0, ground: true, inv: 0, jet: false, face: 1, dead: 0, grind: 0, held: null }); for (let k = 1; k < q.scarf.length; k++) q.scarf[k].y -= r.v * .045; drawPlayer(0, 0); Object.assign(q, was, { in: inn }); }); P = me; input.mx = look.mx; input.my = look.my; cam.x = look.x; cam.y = look.y;
  drawGate(0, 0, 0); if (lit > .02) { vg.globalCompositeOperation = 'lighter'; vg.fillStyle = `rgba(255,190,110,${Math.min(.2, lit * .2)})`; vg.fillRect(-15, -CABH + 8, 30, CABH - 8); vg.globalCompositeOperation = 'source-over'; } vg.restore();
  // 레일에 튀는 불꽃과 위로 스치는 먼지
  if (t > TRIP - 42 && r.v > .6) for (let k = 0; k < 16; k++) { const s = k & 1 ? 1 : -1, x = X + s * 19 * z, y = Y - (k % 4 < 2 ? 33 : 2) * z, a = -1.57 + s * R() * .9, l = 6 + R() * 26; p.seg(R() < .5 ? '#ffd890' : '#ff9a4a', .5 + R() * .6, x, y, x + Math.cos(a) * l, y + Math.sin(a) * l); }
  for (let k = 0; k < 46; k++) { const f = .7 + rnd1(k) * 1.5, y = H1 + 20 - (rnd1(k + 90) * 400 + r.s * f + t * .3) % (H1 + 40), x = rnd1(k + 40) * W1; vg.globalAlpha = .12 + rnd1(k + 7) * .3; p.seg('#ffe6bc', .5 + f * .25, x, y, x, y + 1 + r.v * f * .9); } vg.globalAlpha = 1;
  // 눈앞을 스치는 들보
  for (let k = 0; k < 3; k++) { const y = H1 + 60 - (r.s * 1.9 + k * 310) % 930; p.bx('#040307', 0, y, W1, 20).bx('rgba(255,214,150,.13)', 0, y, W1, .8); for (const x of [0, W1 - 46]) p.sh('#040307', new Path2D(x ? `M${W1} ${y - 46}V${y}H${W1 - 46}Z` : `M0 ${y - 46}V${y}H46Z`)); } p.bx(p.lg(0, 0, 26, 0, '#040307', 'rgba(4,3,7,0)'), 0, 0, 26, H1).bx(p.lg(W1 - 26, 0, W1, 0, 'rgba(4,3,7,0)', '#040307'), W1 - 26, 0, 26, H1);
  const w = cv.width, h = cv.height, u = unit(), sx = w / VW, sy = h / VH, j = (R() - .5) * r.v * .09 * opt.shake; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(view, j * sx, j * sy, W1 * sx, H1 * sy); const v = g.createRadialGradient(w / 2, h * .52, h * .3, w / 2, h * .52, w * .62); v.addColorStop(0, 'rgba(4,4,9,0)'); v.addColorStop(1, 'rgba(4,4,9,.72)'); g.fillStyle = v; g.fillRect(0, 0, w, h);
  g.fillStyle = '#05050a'; g.fillRect(0, 0, w, h * .085); g.fillRect(0, h * .915, w, h * .085); walked(w / 2, h * .85, u, false); const a = Math.max(1 - t / 16, (t - TRIP + 16) / 15); if (a > 0) { g.fillStyle = `rgba(4,4,9,${Math.min(1, a)})`; g.fillRect(0, 0, w, h); }
}
