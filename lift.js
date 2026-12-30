'use strict';
// 승강기: 층의 출구. 가까이 가면 철문이 열리고, 타면 곧바로 다음 층에 선다
const CABH = 42;
function leave(door) {
  for (const p of team) Object.assign(p, { beam: null, jet: false, rip: null, hook: null, climb: null, grind: 0 }); sfx.motor(0); sfx.hiss(0); const who = P; P = me; depart(door); P = who; sfx.slide(); sfx.ding();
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
const drawCab = (x, y) => lay(SPR.cab, x - 15, y - CABH);
function rails(x, y0, y1, far) { // 레일과 가새
  const p = brush, c = far ? '#2b2834' : '#1a1721', h = far ? '#5d5668' : '#4a4454'; for (let y = y1; y > y0; y -= 15) { const t = Math.max(y0, y - 15); p.seg(c, 1.3, x - 14, y, x + 14, t).seg(c, 1.3, x + 14, y, x - 14, t).seg(c, 1.6, x - 14, y, x + 14, y); }
  for (const s of [-1, 1]) p.seg(INK, 3.2, x + s * 15, y0, x + s * 15, y1).seg(h, 1.6, x + s * 15, y0, x + s * 15, y1).seg('rgba(255,240,220,.35)', .4, x + s * 15 - .5, y0, x + s * 15 - .5, y1);
}
const cable = (x, y0, y1) => { if (y1 > y0) for (const s of [-1.6, 1.6]) brush.seg(INK, 1.1, x + s, y0, x + s, y1).seg('#8a8494', .45, x + s, y0, x + s, y1); };
function frameAt(x, y, quiet, id) { const c = SPR['lift' + (quiet ? 1 : 0)]; vg.drawImage(c, x - 26, y - 60, c.width / RES, c.height / RES); if (id) emblem(vg, id, x - 3.9, y - 45.6, 1.1, quiet ? '#e6f2ff' : '#ffeebb'); else brush.el('#fff0c0', x, y - 41, 2.6).ln('#ffe6a4', .8, `M${x - 6} ${y - 39}h12`); }
const well = (x, y) => brush.bx('#08060c', x - 15.5, y - 36, 31, 34);
function drawLift(x, y, e) {
  const p = brush, shut = barred(), near = !shut && !guarded(e) && team.some(q => !q.dead && Math.hypot(q.x + 3 - e.x, q.y + 11 - e.y) < 46); e.open = (e.open || 0) + ((near ? 1 : 0) - (e.open || 0)) * .14;
  well(x, y); cable(x, y - 36, y - CABH); drawCab(x, y); drawGate(x, y, e.open); frameAt(x, y, e.quiet, e.to);
  if (shut) { // 봉쇄: 붉은 차단봉이 하나씩 풀린다
    const left = Math.ceil(raid.lock / LOCK * 4), lit1 = tick % 30 < 18; for (let q = 0; q < left; q++) { const Y = y - 8 - q * 6.4; p.bx(INK, x - 16, Y - 1.8, 32, 3.6, .8).bx(p.lg(0, Y - 1.3, 0, Y + 1.3, '#ff8a6a', '#c0301e', '#5c1210'), x - 15.5, Y - 1.3, 31, 2.6, .6); for (const s of [-9, 0, 9]) p.bx('rgba(20,8,8,.55)', x + s - 1.6, Y - 1.3, 3.2, 2.6); }
    p.el(INK, x, y - 52, 3.4).el(lit1 ? '#ff5a3c' : '#5c1210', x, y - 52, 2.5); if (lit1) p.el(p.rg(x, y - 52, 20, 'rgba(255,80,50,.6)', 'rgba(255,60,40,.18)', 'rgba(255,60,40,0)'), x, y - 52, 20); return;
  }
  if (e.open < .5) { const pale = e.quiet ? '#e6f2ff' : '#ffeebb', k = Math.floor(tick / 9) % 4; for (let q = 0; q < 3; q++) { vg.globalAlpha = ((q + 4 - k) % 4 === 0 ? 1 : .28) * (1 - e.open * 2); p.ln(pale, 1, `M${x - 3} ${y - 24 + q * 5}l3 ${e.to || !depth ? 2.4 : -2.4}l3 ${e.to || !depth ? -2.4 : 2.4}`); } vg.globalAlpha = 1; }
}
// 내려온 자리. 천장에서 레일이 이어진다
function drawLanding(x, y) { rails(x, Math.max(-20, y - start.y), y - 50, true); cable(x, Math.max(-20, y - start.y), y - CABH); well(x, y); drawCab(x, y); frameAt(x, y, false, stage); drawGate(x, y, 1); }
