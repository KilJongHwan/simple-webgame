'use strict';
// ---------- 위상 이동의 모습 ----------
// 몸이 떨리는 상이 되어 미끄러지고, 지나온 자리에 남은 상들은 도착할 때 몸으로 되돌아온다. 스쳐 간 공격은 출발한 자리의 상이 대신 맞고 부서진다
const SHADE_GAP = 13, SHADE_HOME = 10, SHADE_BREAK = 30, shadeBin = [];
function dropShades(r) { for (const s of r.shades) if (shadeBin.length < 12) shadeBin.push(s.c); r.shades.length = 0; r.homing = 0; r.mark = false; }
function stepShades(r) {
  const on = P.roll > 0, L = r.shades; r.slide = toward(r.slide, on ? 1 : 0, on ? .55 : .3); if (r.slide < .02) r.slide = 0;
  if (on && !r.slid) { dropShades(r); r.mark = true; } else if (on && L.length && L.length < 5 && Math.hypot(P.x - L[L.length - 1].x, P.y - L[L.length - 1].y) >= SHADE_GAP) r.mark = true;
  if (!on && r.slid) { r.homing = SHADE_HOME; r.mark = false; } else if (r.homing > 0 && !--r.homing) for (const s of L) if (!s.cut) s.gone = true;
  if (P.edge > r.edge && L.length && !L[0].cut) L[0].cut = 1;
  for (let k = L.length - 1; k >= 0; k--) { const s = L[k]; if (s.cut && ++s.cut > SHADE_BREAK) s.gone = true; if (s.gone) { if (shadeBin.length < 12) shadeBin.push(s.c); L.splice(k, 1); } }
  r.slid = on; r.edge = P.edge;
}
// 지금 그린 몸을 떠서 어두운 강철빛 상으로 남긴다. 지나온 쪽 가장자리에는 구리빛이 번진다
function keepShade(r, src, w, h) {
  const back = tint(src, w, h, '#8a5a38'), c = shadeBin.pop() || sheet(w, h); if (c[0].width < w || c[0].height < h) { c[0].width = w; c[0].height = h; } const q = c[1]; q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, c[0].width, c[0].height); q.drawImage(src, 0, 0, w, h, 0, 0, w, h);
  q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(100,113,144,.64)'; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'destination-over'; q.drawImage(back, 0, 0, w, h, -P.tuck * .9 * RES, 0, w, h); const wavy = ripple(c[0], w, h, .16); q.globalCompositeOperation = 'copy'; q.drawImage(wavy, 0, 0, w, h, 0, 0, w, h); q.globalCompositeOperation = 'source-over';
  r.shades.push({ c, w, h, x: P.x, y: P.y, cut: 0, gone: false }); r.mark = false;
}
// 가로로 얇게 저며 물결처럼 어긋나게 놓는다
function ripple(src, w, h, wide) {
  const [c, q] = tmpB, n = Math.max(2, Math.round(RES * 1.25)); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, w + 4, h + 4);
  for (let y = 0; y < h; y += n) { const u = y / RES, d = Math.round((Math.sin(u * 1.1 - tick * .9) + Math.sin(u * 2.7 + tick * 1.7) * .6) * wide * RES); q.drawImage(src, 0, y, w, n, d, y, w, n); } return c;
}
// 부서지는 상: 세모난 조각들이 밀려나며 떨어진다
function breakShade(s, x, y) {
  const t = s.cut, S = 4.4, a0 = vg.globalAlpha; vg.globalAlpha = a0 * (t < 4 ? .95 : .9 * (1 - (t - 4) / (SHADE_BREAK - 4)));
  for (let k = 0; k < 50; k++) {
    const i = (k >> 1) % 5, j = (k >> 1) / 5 | 0, low = k & 1, X = FIG_X - 11 + i * S, Y = FIG_Y - 20.5 + j * S, cx = X + S / 2, cy = Y + S / 2, v = Math.max(0, t - 3), seed = jag[k % 40], dx = (i - 2) * .16 * v + (seed - .5) * v * .5, dy = (j - 3) * .1 * v + v * v * (.012 + seed * .014);
    vg.save(); vg.translate(x + cx + dx, y + cy + dy); vg.rotate((seed - .5) * v * .16); vg.beginPath(); vg.moveTo(low ? S / 2 : -S / 2, low ? S / 2 : -S / 2); vg.lineTo(S / 2, -S / 2); vg.lineTo(-S / 2, S / 2); vg.closePath(); vg.clip(); vg.drawImage(s.c[0], (X - .5) * RES, (Y - .5) * RES, (S + 1) * RES, (S + 1) * RES, -S / 2 - .5, -S / 2 - .5, S + 1, S + 1); vg.restore();
  } vg.globalAlpha = a0;
}
function drawShades(r, ox, oy) {
  const a0 = vg.globalAlpha, u = r.homing ? 1 - r.homing / SHADE_HOME : 0, k = u * u * (3 - 2 * u), n = r.shades.length;
  r.shades.forEach((s, i) => {
    const x = s.x + (P.x - s.x) * (s.cut ? 0 : k) + 3 - ox - FIG_X, y = s.y + (P.y - s.y) * (s.cut ? 0 : k) + 11 - oy - FIG_Y; if (s.cut) { breakShade(s, x, y); return; }
    vg.globalAlpha = a0 * (i ? .5 + .2 * i / n : .78) * (1 - k * .55); vg.drawImage(s.c[0], 0, 0, s.w, s.h, x, y, FIG_W, FIG_H);
  }); vg.globalAlpha = a0;
}
// 미끄러지는 몸: 길게 늘어나 흐려진다. 상들이 돌아오는 순간 갑옷이 잠깐 달아오른다
function layBody(r, src, w, h) {
  const q = r.slide, back = -Math.sign(P.tuck || 1), a0 = vg.globalAlpha; if (r.mark) keepShade(r, src, w, h);
  if (!q) vg.drawImage(src, 0, 0, w, h, 0, 0, FIG_W, FIG_H); else {
    const c = ripple(src, w, h, q * .3), wide = 1 + q * .32; vg.save(); vg.translate(FIG_X, 0); vg.scale(wide, 1); for (const [d, a] of [[6.5, .2], [3.2, .34], [0, 1 - q * .2]]) { vg.globalAlpha = a0 * (d ? a * q : a); vg.drawImage(c, 0, 0, w, h, back * d * q - FIG_X, 0, FIG_W, FIG_H); } vg.restore();
  }
  if (r.homing && r.homing < 7) { vg.globalAlpha = a0 * .15 * Math.sin(r.homing / 7 * 3.14); vg.globalCompositeOperation = 'lighter'; vg.drawImage(tint(src, w, h, '#b8642c'), 0, 0, w, h, 0, 0, FIG_W, FIG_H); vg.globalCompositeOperation = 'source-over'; } vg.globalAlpha = a0;
}
