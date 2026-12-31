'use strict';
// ---------- 사람이 남긴 물건: 기계보다 두 배 큰 몸에 맞춰져 있다 ----------
const TRACES = 6;
function placeTraces() {
  if (lesson.on) return; let n = 0; const max = 2 + depth, d0 = rnd(TRACES); for (let k = 0; k < 1600 && n < max; k++) {
    const p = route.length && R() < .5 ? route[rnd(route.length)] : { x: 16 + rnd(W - 32), y: 16 + rnd(H - 40) }, x = clamp(p.x + rnd(81) - 40, 24, W - 24) | 0, y = p.y | 0; if (!airAt(x, y) || inShop(x - 16, y) || inShop(x + 16, y) || Math.hypot(x - start.x, y - start.y) < 60 || byExit(x, y, 60)) continue;
    const f = floorAt(x, y); let c = y; while (c > 6 && !SOLID[m[c * W + x]]) c--; if (f - c < 40 || isLiquid(m[(f - 1) * W + x]) || [-13, -6, 6, 13].some(u => !SOLID[m[(f + 2) * W + x + u]] || SOLID[m[(f - 4) * W + x + u]])) continue;
    if (decor.some(q => Math.hypot(q.x - x, q.y - f) < 34) || gims.some(q => q.kind !== 'watch' && Math.hypot(q.x - x, q.y - f) < 34) || traps.some(t => Math.hypot(t.x + 6 - x, t.y - f) < 30)) continue;
    decor.push({ v: -1, old: (d0 + n) % TRACES + 1, x, y: f, up: false, h: f - c, s: R() < .5 ? -1 : 1 }); n++;
  }
}
function drawTrace(q, x, y) {
  const p = brush, W1 = '#8a7458', L = '#b89c74', D = '#4a3c30', I = '#14121a'; vg.save(); vg.translate(x, y); vg.scale(q.s, 1);
  const chair = (a, z = 1) => { for (const [c, w] of [[I, 2.6], [W1, 1.4]]) p.seg(c, w, a, 0, a, -23 * z).seg(c, w, a + 11, 0, a + 11, -10.5).seg(c, w, a, -10.5, a + 11, -10.5); p.seg(L, .8, a + .2, -11, a + 11, -11).seg(W1, 1.2, a, -21 * z, a + 1.4, -21 * z).ln(D, .8, `M${a + .8} -20V-12`); }, shoe = (a, b = 0) => p.sh(I, `M${a - .7} .4V-4.4H${a + 3.4}L${a + 4} -2.8L${a + 7.6} -1.8Q${a + 8.4} -.6 ${a + 8} .4Z`).sh('#5a463a', `M${a} 0V-3.8H${a + 2.8}L${a + 3.4} -2.2L${a + 7} -1.2Q${a + 7.6} -.6 ${a + 7.4} 0Z`).bx('#8a6a52', a, -3.9 + b, 2.8, .7);
  if (q.old === 1) { chair(-9); shoe(4); shoe(6.5); }
  else if (q.old === 2) { for (const [c, w] of [[I, 2.8], [W1, 1.6]]) p.seg(c, w, -10, 0, -10, -13).seg(c, w, 10, 0, 10, -13); p.bx(I, -14, -15.6, 28, 3.2, .6).bx(L, -13.4, -15, 26.8, 1.1, .4).bx(W1, -13.4, -14, 26.8, 1, .3); for (const X of [-7, 5]) p.sh(I, `M${X - 2.8} -20.2h5.6l-.7 5.2h-4.2z`).sh('#d8d0c0', `M${X - 2.2} -19.6h4.4l-.6 4.6h-3.2z`).ln('#d8d0c0', .7, `M${X + 2.2} -18.8q2 .2 1.4 1.8t-1.8 .8`); }
  else if (q.old === 3) { p.ln(I, 2.4, 'M-12 -1.6Q0 3 12 -1.6').ln(W1, 1.3, 'M-12 -1.6Q0 3 12 -1.6').sh(I, 'M-11.6 -11.6H11.6L9 -.6H-9Z').sh(W1, 'M-10.8 -11H10.8L8.4 -1.2H-8.4Z'); for (let k = -3; k < 4; k++) p.seg(D, .8, k * 2.9, -10.6, k * 2.4, -1.6); p.sh('#a8a090', 'M-10 -11.4Q-4 -14.4 0 -12.2T10 -11.4Z').seg(I, 2, -11, -11, -11, -20).seg(W1, 1.1, -11, -11, -11, -20); }
  else if (q.old === 4) for (let k = 0; k < 5; k++) shoe(-23 + k * 9.4 + (k % 2) * .6);
  else if (q.old === 5) { for (const [c, w] of [[I, 2.4], [W1, 1.3]]) p.seg(c, w, 0, 0, 0, -31).seg(c, w, -5, 0, 5, 0).ln(c, w, 'M-5 -29Q-4 -26 0 -27Q4 -26 5 -29'); p.sh(I, 'M-6 -27.4Q0 -31 6 -27.4L8 -8Q0 -5.4 -8 -8Z').sh('#4c5262', 'M-5.2 -26.8Q0 -30 5.2 -26.8L7.2 -8.6Q0 -6.4 -7.2 -8.6Z').ln('#343948', .9, 'M0 -28V-7.4M-4 -24L-5.4 -10M4 -24L5.4 -10').el('#b89c74', 1, -20, .6).el('#b89c74', 1, -16, .6); }
  else { chair(-17, .9); chair(4, .9); p.sh(I, 'M8 -11.4h6v-3.4h-6z').sh('#7a4a42', 'M8.6 -11.4h5v-2.2h-5z').bx('#d8d0c0', 8.8, -12, 4.6, .4); }
  vg.restore();
}
