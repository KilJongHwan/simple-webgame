'use strict';
// ---------- 해골 기사 ----------
// 둘이 할 때는 망토 빛깔로 가린다: 0 은 핏빛, 1 은 잿빛. 몸은 bodies.js, 그리기와 펼치는 천은 statue.js 에 있다
// cloth: 흔들리는 줄. [매단 자리, 점 수, 마디 길이, 늘어지는 쪽 x, y, 뻣뻣함, 무게]
const CLOTH = { a: [j => j.on(-1.6, -j.up), 8, 1.62, -.5, .87, .05, .11] };
const LOOKS = [{ tint: ['#30333d', '#a8343a'], cape: '#7a1620', cloth: CLOTH }, { tint: ['#30333d', '#9fb0c4'], cape: '#5c6c80', cloth: CLOTH }];
const garb = n => LOOKS[n] || LOOKS[n & 1];
// 입체로 그릴 수 없는 기기에서 쓰는 단순한 모습
function plain(q, L, j, s) {
  const [dark, light] = L.tint, line = (w, ...p) => q.seg(dark, w, ...p.flatMap(([x, y]) => [x * s, y])); for (const g1 of j.legs) line(1.6, g1.h, g1.k, g1.a, [g1.a[0] + 1.4, g1.a[1] + .5]); for (const k in j.c) q.seg(light, 1.8, ...j.c[k].flatMap(([x, y]) => [x * s, y]));
  line(3.6, j.hip, j.chest); if (!j.out) q.seg('#8a8f9c', 1.8, (j.w[0] + Math.cos(j.w[2]) * 4) * s, j.w[1] + Math.sin(j.w[2]) * 4, (j.w[0] + Math.cos(j.w[2]) * 13) * s, j.w[1] + Math.sin(j.w[2]) * 13); for (const A of j.arms) line(1.3, A.s, A.e, A.h); q.el(light, (j.neck[0] + .3) * s, j.neck[1] - 2.8, 2.3, 2.6).el(dark, (j.neck[0] + 1.2) * s, j.neck[1] - 2.6, .5);
}
// 쓰러진 몸: 가만히 누운 자세를 한 번만 그려 둔다
function limp(n) { const was = P, p = person(9, newHand()); Object.assign(p, { look: n, bare: true, ground: true }); p.in.ax = 1; P = p; try { const r = rigOf(p); for (let k = 0; k < 30; k++) stepRig(r); r.j.out = true; return r.j; } finally { P = was; } }
for (let n = 0; n < LOOKS.length; n++) bake('mate' + n, 14, 9, 5, (p, c) => { const j = limp(n); c.translate(-1.5, 6); c.rotate(1.5); c.scale(.86, .86); drawBody(p, c, LOOKS[n], j, null, 1); }, 1.4, .3);
