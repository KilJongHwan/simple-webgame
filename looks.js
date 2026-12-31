'use strict';
// ---------- 사람 그리기 ----------
// 게임 속 그림 그대로, 유물 없이 q 에 그린다. (x, y) 는 발밑
function drawFigure(q, x, y, p) {
  const was = [vg, P, noise, VW, VH], bag = [...relics], look = p.look; relics.clear(); vg = q; noise = 0; P = p; Object.assign(p, { x: x - 3, y: y - 11, ground: true, face: 1, inv: 0, held: null, grind: 0, bare: true }); p.in.ax = 1; p.in.ay = .1; p.in.d = 30; const r = rigOf(p); if (r.t < 0) { for (let k = 0; k < 50; k++) stepRig(r); r.t = tick; }
  try { drawPlayer(0, 0); } finally { [vg, P, noise, VW, VH] = was; for (const r of bag) relics.add(r); p.look = look; }
}
const doll = n => { const p = person(9, newHand()); p.look = n; return p; };
