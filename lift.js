'use strict';
// 승강기: 층의 출구. 가까이 가면 철문이 열리고, 타면 칸이 아래로 내려가 다음 층에 선다
const CABH = 42;
// down: 문이 닫히고 칸이 바닥 아래로 내려간다. land: 천장에서 내려와 문이 열린다. 마지막 문만 위로 올라간다
const DOWN = 104, LAND = 60, lift = { on: false, at: '', t: 0, door: null, dir: 1, off: 0, gate: 1, cargo: [], seats: [], tap: false };
const glide = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
function leave(door) {
  tell('ride', exits.indexOf(door)); endCue(); Object.assign(lift, { on: true, at: 'down', t: 0, door, dir: door.to || door.trial || !depth ? 1 : -1, off: 0, gate: 1, tap: true, cargo: team.map(p => p.held).filter(Boolean), seats: team.map(p => p.x) });
  for (const p of team) Object.assign(p, { beam: null, jet: false, rip: null, hook: null, climb: null, grind: 0 }); sfx.motor(0); sfx.hiss(0);
}
function land(cargo) { Object.assign(lift, { on: true, at: 'land', t: 0, off: -150, gate: 0, dir: 1, cargo, tap: true }); modeT = 26; cam.x = clamp(start.x - VW / 2, 0, W - VW - 2); cam.y = clamp(start.y - 12 - VH / 2, 0, H - VH - 2); seat(start.x, start.y + lift.off, 1); }
// 사람과 짐을 승강기 칸에 맞춰 놓는다
function seat(x, y, k) {
  team.forEach((p, n) => { if (p.body) return; const to = x - 3 + (team.length > 1 ? n ? 7 : -7 : 0), was = p.x; p.x = lift.at === 'down' ? lift.seats[n] + (to - lift.seats[n]) * k : to; p.y = y - 11; p.vx = p.x - was; p.vy = 0; p.ground = true; p.step += Math.abs(p.vx); p.drop = p.fell = p.inv = 0; });
  if (role !== 'guest') lift.cargo.forEach((t, n) => { if (loot.includes(t)) Object.assign(t, { x: x - t.k.w / 2 + (n ? 8 : 0), y: y - t.k.h, vx: 0, vy: 0, ang: 0, av: 0 }); });
}
function puffAt(o) { for (let k = 0; k < 18; k++) toss(o.x + (R() - .5) * 38, o.y - 2, (R() - .5) * 3, -R() * 1.4, SMOKE, true); }
function stepLift() {
  const r = lift; tick++; modeT++; r.t++; const t = r.t, held = !!(me.tap.u || me.tap.use || input.dig || input.u), skip = role === 'solo' && held && !r.tap; r.tap = held; me.tap.u = me.tap.use = me.tap.tool = 0;
  if (r.at === 'down') {
    if (skip && t > 20) r.t = Math.max(t, DOWN - 16); r.gate = 1 - glide((t - 8) / 14); const go = Math.max(0, t - 30); r.off = r.dir * go * go * .026;
    if (t === 8) sfx.slide(); if (t === 22) { sfx.clank(); me.shake = 3; } if (t === 30) { sfx.clank(); me.shake = 5; puffAt(r.door); } if (t === 46 && role !== 'guest' && depth && !lesson.on) sever(r.door); if (t > 32 && t % 9 === 0) { sfx.hoist(); me.shake = Math.max(me.shake, 1.4); }
    seat(r.door.x, r.door.y + r.off, glide(t / 12)); if (role !== 'guest' && depth) stepMobs(); P = me; stepParts(); stepReal(); fade(); follow(); calm();
    if (r.t >= DOWN && role !== 'guest') { const cargo = r.cargo, door = r.door; depart(door); r.on = false; if (mode === 'play' && depth) land(cargo); }
    return;
  }
  const u = Math.min(1, t / 34); r.off = -150 * (1 - u) ** 2; if (t < 32 && t % 9 === 0) sfx.hoist(); if (t === 34) { sfx.clank(); me.shake = 5; puffAt(start); } if (t > 34 && t < 44) r.off = Math.sin((t - 34) * 1.1) * (44 - t) * .12; if (t === 40) sfx.slide(); if (t === 44) sfx.ding(); r.gate = glide((t - 40) / 16);
  seat(start.x, start.y + r.off, 1); stepParts(); stepReal(); fade(); calm(); if (skip) r.t = LAND;
  if (r.t >= LAND) { r.on = false; seat(start.x, start.y, 1); for (const p of team) p.inv = 60; }
}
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
// 칸의 뒷벽에 도시의 심장이 걸려 있다
function drawCab(x, y) { lay(SPR.cab, x - 15, y - CABH); if (!lesson.on) drawEngine(vg, x, y - 25, 8, engine.s, { age: tick - engine.t, dim: stilled() }); }
function rails(x, y0, y1, far) { // 레일과 가새
  const p = brush, c = far ? '#2b2834' : '#1a1721', h = far ? '#5d5668' : '#4a4454'; for (let y = y1; y > y0; y -= 15) { const t = Math.max(y0, y - 15); p.seg(c, 1.3, x - 14, y, x + 14, t).seg(c, 1.3, x + 14, y, x - 14, t).seg(c, 1.6, x - 14, y, x + 14, y); }
  for (const s of [-1, 1]) p.seg(INK, 3.2, x + s * 15, y0, x + s * 15, y1).seg(h, 1.6, x + s * 15, y0, x + s * 15, y1).seg('rgba(255,240,220,.35)', .4, x + s * 15 - .5, y0, x + s * 15 - .5, y1);
}
const cable = (x, y0, y1) => { if (y1 > y0) for (const s of [-1.6, 1.6]) brush.seg(INK, 1.1, x + s, y0, x + s, y1).seg('#8a8494', .45, x + s, y0, x + s, y1); };
function frameAt(x, y, quiet, id) { const c = SPR['lift' + (quiet ? 1 : 0)]; vg.drawImage(c, x - 26, y - 60, c.width / RES, c.height / RES); if (id) emblem(vg, id, x - 3.9, y - 45.6, 1.1, quiet ? '#e6f2ff' : '#ffeebb'); else brush.el('#fff0c0', x, y - 41, 2.6).ln('#ffe6a4', .8, `M${x - 6} ${y - 39}h12`); }
const well = (x, y) => brush.bx('#08060c', x - 15.5, y - 36, 31, 34);
function drawLift(x, y, e) {
  const p = brush, shut = barred(), mine = lift.on && lift.at === 'down' && lift.door === e, off = mine ? lift.off : 0, near = !mine && !shut && !guarded(e) && team.some(q => !q.dead && Math.hypot(q.x + 3 - e.x, q.y + 11 - e.y) < 46); e.open = (e.open || 0) + ((near ? 1 : 0) - (e.open || 0)) * .14;
  well(x, y); if (off) { // 움직이는 동안에만 갱도가 드러난다
    const top = lift.dir > 0 ? y : y - VH - 50, h = VH + 20; vg.globalAlpha = clamp(Math.abs(off) / 6, 0, 1); p.bx(INK, x - 19, top, 38, h).bx(p.lg(x - 18, 0, x + 18, 0, '#2a2430', '#0c0a11', '#0c0a11', '#2a2430'), x - 18, top, 36, h); rails(x, top, top + VH, false); for (let q = 40; q < h; q += 62) p.bx('#ffe2a0', x - 16.4, top + q, 2, 6, .6).bx('#ffe2a0', x + 14.4, top + q, 2, 6, .6); vg.globalAlpha = 1;
  }
  cable(x, lift.dir < 0 && mine ? y - VH : y - 36, y + off - CABH); drawCab(x, y + off); if (!mine) drawGate(x, y, e.open); frameAt(x, y, e.quiet, e.to); if (mine) return;
  if (shut) { // 봉쇄: 붉은 차단봉이 하나씩 풀린다
    const left = Math.ceil(raid.lock / LOCK * 4), lit1 = tick % 30 < 18; for (let q = 0; q < left; q++) { const Y = y - 8 - q * 6.4; p.bx(INK, x - 16, Y - 1.8, 32, 3.6, .8).bx(p.lg(0, Y - 1.3, 0, Y + 1.3, '#ff8a6a', '#c0301e', '#5c1210'), x - 15.5, Y - 1.3, 31, 2.6, .6); for (const s of [-9, 0, 9]) p.bx('rgba(20,8,8,.55)', x + s - 1.6, Y - 1.3, 3.2, 2.6); }
    p.el(INK, x, y - 52, 3.4).el(lit1 ? '#ff5a3c' : '#5c1210', x, y - 52, 2.5); if (lit1) p.el(p.rg(x, y - 52, 20, 'rgba(255,80,50,.6)', 'rgba(255,60,40,.18)', 'rgba(255,60,40,0)'), x, y - 52, 20); return;
  }
  const S = depth && mode === 'play' && sealer(); if (S) { drawSeal(x, y, WHO[S.kin.by][2]); return; }
  if (e.open < .5) { const pale = e.quiet ? '#e6f2ff' : '#ffeebb', k = Math.floor(tick / 9) % 4; for (let q = 0; q < 3; q++) { vg.globalAlpha = ((q + 4 - k) % 4 === 0 ? 1 : .28) * (1 - e.open * 2); p.ln(pale, 1, `M${x - 3} ${y - 24 + q * 5}l3 ${e.to || !depth ? 2.4 : -2.4}l3 ${e.to || !depth ? -2.4 : 2.4}`); } vg.globalAlpha = 1; }
}
// 내려온 자리. 천장에서 레일이 이어진다
function drawLanding(x, y) { const on = lift.on && lift.at === 'land', off = on ? lift.off : 0, top = Math.max(-20, y - start.y); rails(x, top, y - 50, true); cable(x, top, y + off - CABH); well(x, y); drawCab(x, y + off); frameAt(x, y, false, stage); if (!on) drawGate(x, y, 1); }
// 사람 앞을 가리는 것: 닫힌 철문과 문틀
function drawLiftFront(ox, oy) { if (!lift.on) return; const down = lift.at === 'down', o = down ? lift.door : start, x = o.x - ox, y = o.y - oy; drawGate(x, y + lift.off, lift.gate); if (depth || down) frameAt(x, y, down && o.quiet, down ? o.to : stage); }
function lightLift(spot) { if (!lift.on) { if (depth) spot(start.x, start.y - 24, .95, .72, .46); return; } const o = lift.at === 'down' ? lift.door : start; spot(o.x, o.y - 26 + lift.off, 1.5, 1.1, .65); spot(o.x, o.y - 8 + lift.off, 1.1, .8, .5); }
function drawLiftOver() { if (!lift.on) return; const t = lift.t, a = lift.at === 'down' ? (t - DOWN + 16) / 15 : 1 - t / 12; if (a > 0) { g.fillStyle = `rgba(4,4,9,${Math.min(1, a)})`; g.fillRect(0, 0, cv.width, cv.height); } }
