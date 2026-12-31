'use strict';
// ---------- 야경꾼: 시간이 다 되면 벽을 지나 다가온다. 막을 수도 속일 수도 없고, 닿으면 끝이다 ----------
const WARN = 30, warden = { on: false, x: 0, y: 0, t: 0, face: 1 };
const timeLeft = () => level().time - stageT / 60;
function comeWarden() {
  // 화면 밖에서, 사람에게서 먼 쪽으로 들어온다
  const s = me.x < W / 2 ? 1 : -1; Object.assign(warden, { on: true, t: 0, face: -s, x: clamp(me.x + s * 270, -30, W + 30), y: clamp(me.y - 90, 20, H - 40) }); sfx.toll(); sfx.gaze(); P.shake = Math.max(P.shake, 6); note('warden');
}
function stepWarden() {
  const left = timeLeft(), o = warden;
  if (!o.on) { if (left <= 0) comeWarden(); else if (left <= WARN && Math.ceil(left) % 10 === 0 && stageT % 60 === 0) sfx.toll(); return; }
  whom(o.x, o.y); if (P.dead) { P = me; return; } o.t++; const dx = P.x + 3 - o.x, dy = P.y + 5 - o.y, d = Math.hypot(dx, dy) || 1, sp = Math.min(1.2, .55 + o.t / 60 * .011);
  o.x += dx / d * sp; o.y += dy / d * sp; if (Math.abs(dx) > 4) o.face = Math.sign(dx); if (o.t % 150 === 0) sfx.toll();
  // 등불이 닿으면 자던 것들이 깬다
  if (tick % 10 === 0) { for (const s of [...slimes, ...bats]) if (Math.hypot(s.x - o.x, s.y - o.y) < 75) s.awake = true; if (foe.on && Math.hypot(foe.x + TW / 2 - o.x, foe.y + TH / 2 - o.y) < 75) rouse(); if (smith.on && Math.hypot(smith.x + TW / 2 - o.x, smith.y + TH / 2 - o.y) < 75) rouseSmith(); if (solen.on && !solen.lull && Math.hypot(solen.x + TW / 2 - o.x, solen.y - o.y) < 75) rouseTitan(solen); }
  if (Math.abs(dx) < 9 && Math.abs(dy) < 18) hurt(99, 'warden'); P = me;
}

// ---------- 그림 ----------
function wardenShape(p, sw) {
  p.sh(p.lg(0, 0, 0, 44, '#8fa2c4', '#3d4766', 'rgba(20,24,44,.15)'), `M13 1C19 1 22 6 22 13L25 32Q${25 + sw} 40 ${23 + sw} 44L${19 + sw} 39L${15 + sw} 44L${11 + sw} 39L${6 + sw} 43Q${2 + sw} 38 2 31L4 13C4 6 7 1 13 1Z`);
  p.sh('#0b0e1c', 'M14 5C18.4 5 20 8.4 19.6 12.4C19.2 16 17 18 14.4 18C11 18 8.8 15.6 8.8 12C8.8 8 10.6 5 14 5Z').el('#fff2b8', 12.8, 11.4, 1.1, 1.5).el('#fff2b8', 16.8, 11.4, 1.1, 1.5);
  p.sh('#2a3150', 'M5 1.8H21L18.6 -4.6H8.4Z').bx('#dcb877', 6.4, -.4, 13.4, 1.5, .5).bx('#1d2238', 2.6, 1.4, 21, 1.9, .9);
  p.ln('#3d4766', 3, 'M20 20Q25 21 28.4 18').ln('#6a4a28', 1, `M29 9V${17}`).sh('#6a4a28', 'M25.6 19.4L29 16.4L32.4 19.4Z').bx(p.rg(29, 24, 6, '#ffffff', '#fff0b0', '#ffb84a'), 26, 19.4, 6, 8.6, 1).ln('#6a4a28', .7, 'M26 19.4V28M32 19.4V28M29 19.4V28').bx('#6a4a28', 25.4, 27.8, 7.2, 1.4, .5);
}
bake('warden', 34, 52, 2, (p, q) => { q.translate(0, 6); wardenShape(p, 0); });
function drawWarden(ox, oy) {
  const o = warden; if (!o.on) return; const x = o.x - ox - 16, y = o.y - oy - 22 + Math.sin(tick * .05) * 2; if (x < -90 || y < -90 || x > VW + 60 || y > VH + 60) return;
  const lx = o.face > 0 ? x + 29 : x + 5; brush.el(brush.rg(lx, y + 24, 78, 'rgba(255,226,150,.34)', 'rgba(255,196,96,.12)', 'rgba(255,180,80,0)'), lx, y + 24, 78);
  vg.globalAlpha = .93; cast(x, y, 34, 46, 9, p => wardenShape(p, Math.sin(tick * .07) * 2), { flip: o.face < 0 }); vg.globalAlpha = 1;
}
// 남은 시간만큼 차 있는 달
function drawMoon(x, y, r) {
  const k = clamp(timeLeft() / level().time, 0, 1), hot = timeLeft() <= WARN; g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = 'rgba(13,10,22,.85)'; g.fill();
  if (k > 0) { g.beginPath(); g.moveTo(x, y); g.arc(x, y, r * .82, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); g.closePath(); g.fillStyle = hot ? UI.red : UI.bone; g.fill(); }
  g.beginPath(); g.arc(x, y, r, 0, 7); g.lineWidth = r * .16; g.strokeStyle = hot && tick % 40 < 20 ? '#fff' : hot ? UI.red : UI.brass; g.stroke();
}
