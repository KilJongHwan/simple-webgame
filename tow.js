'use strict';
// ---------- 줄: 끌던 보물이 모퉁이나 턱에 걸리면 사람이 지나온 길을 그대로 밟아 따라온다 ----------
// P.tow: of 는 묶은 보물, path 는 사람이 지나온 자리(몸 한가운데), at 은 보물이 향하는 자리, on 은 길을 밟는 중인가, still 은 걸려 있던 틱
const TOW = { gap: 3, keep: 90, near: 15, far: 190, snag: 8 };
function openLine(x0, y0, x1, y1) {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2) || 1; for (let k = 0; k <= n; k++) if (SOLID[m[(y0 + (y1 - y0) * k / n | 0) * W + (x0 + (x1 - x0) * k / n | 0)]]) return false; return true;
}
function footing(p, t) {
  if (!p.tow || p.tow.of !== t) p.tow = { of: t, path: [], at: 0, on: false, still: 0 };
  const r = p.tow, x = p.x + 3, y = p.y + 5, last = r.path[r.path.length - 1]; if (last && Math.hypot(x - last.x, y - last.y) < TOW.gap) return r;
  r.path.push({ x, y }); if (r.path.length > TOW.keep) { r.path.shift(); r.at = Math.max(0, r.at - 1); } return r;
}
// 길을 밟아 옮겼으면 true. 그동안은 벽에 부딪히지 않고 값도 깎이지 않는다
function tow(t, hands) {
  for (const p of hands) footing(p, t); const p = hands[0], r = p.tow, { w, h } = t.k, cx = t.x + w / 2, cy = t.y + h / 2, gx = p.x + 3, gy = p.y + 5, far = Math.hypot(gx - cx, gy - cy), seen = openLine(cx, cy, gx, gy);
  if (!r.on) {
    r.still = !seen || far > REACH - 8 && Math.hypot(t.vx, t.vy) < .6 || far > REACH + 12 ? r.still + 1 : 0; if (r.still < TOW.snag) return false;
    let k = r.path.length - 1; while (k >= 0 && !openLine(cx, cy, r.path[k].x, r.path[k].y)) k--; if (k < 0) return false; Object.assign(r, { on: true, at: k, still: 0 });
  }
  if (seen && far < REACH - 6 && !hits(t.x, t.y, w, h)) { r.on = false; return false; }
  // 멀수록 빨리 따라붙고, 사람 곁에서는 멈춘다
  let left = far > TOW.near ? Math.min(6, .6 + (far - TOW.near) * .075) : 0, x = cx, y = cy; while (left > 0 && r.at < r.path.length) { const q = r.path[r.at], d = Math.hypot(q.x - x, q.y - y); if (d > left) { x += (q.x - x) / d * left; y += (q.y - y) / d * left; break; } x = q.x; y = q.y; left -= d; r.at++; }
  t.vx = clamp(x - cx, -3, 3); t.vy = clamp(y - cy, -3, 3); t.x = x - w / 2; t.y = y - h / 2; t.ground = false; t.moved = true; return true;
}
// 줄이 지나는 자리: 길을 밟는 동안은 그 길을 따라 휜다
const towLine = p => { const r = p.tow; return r && r.on && r.of === p.held ? r.path.slice(r.at) : []; };
