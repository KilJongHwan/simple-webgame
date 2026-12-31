'use strict';
// ---------- 솔렌의 몸: 여섯 날개를 단 기계 여신 ----------
// 도자기 장갑판 사이로 검은 뼈대와 관절이 드러난다. 판과 깃은 구워 두고 등뼈를 따라 이어 붙인다. 국면이 바뀔 때마다 타락한다: 순백 → 검은 부식이 번진 몸 → 가면이 깨진 검은 몸과 핏빛으로 타는 날개
const SERAPH = (() => {
const PR = 12, PART = {}, noise = k => { const v = Math.sin(k * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); }, hex = c => [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16)), lerp = (a, b, u) => a + (b - a) * u;
const grad = (q, x0, y0, x1, y1, ...s) => { const v = q.createLinearGradient(x0, y0, x1, y1); s.forEach((c, k) => v.addColorStop(k / (s.length - 1), c)); return v; };
const orb = (q, x, y, r, c, k) => { if (k <= .004) return; const v = q.createRadialGradient(x, y, 0, x, y, r); v.addColorStop(0, `rgba(${c},${Math.min(1, k)})`); v.addColorStop(.35, `rgba(${c},${Math.min(1, k) * .36})`); v.addColorStop(1, `rgba(${c},0)`); q.fillStyle = v; q.fillRect(x - r, y - r, r * 2, r * 2); };
function bakePart(id, x0, y0, w, h, f, res = PR) { const c = document.createElement('canvas'); c.width = Math.ceil(w * res); c.height = Math.ceil(h * res); const q = c.getContext('2d'); q.scale(res, res); q.translate(-x0, -y0); q.lineCap = q.lineJoin = 'round'; f(q, res); PART[id] = { c, x0, y0, w, h }; }
const put1 = (q, id) => { const p = PART[id]; q.drawImage(p.c, p.x0, p.y0, p.w, p.h); };
// 번진 붓자국: 화면 밖에 그린 모양의 그림자만 남긴다
const soft = (q, res, d, c, blur, w = 0) => { q.save(); q.shadowColor = c; q.shadowBlur = blur * res; q.shadowOffsetX = 4000; q.translate(-4000 / res, 0); if (w) { q.lineWidth = w; q.strokeStyle = '#000'; q.stroke(new Path2D(d)); } else { q.fillStyle = '#000'; q.fill(new Path2D(d)); } q.restore(); };
const inside = (q, d, f) => { q.save(); q.clip(new Path2D(d)); f(); q.restore(); }, stroke1 = (q, d, c, w) => { q.strokeStyle = c; q.lineWidth = w; q.stroke(new Path2D(d)); }, gold = (q, d, w) => { stroke1(q, d, 'rgba(58,34,14,.75)', w + .28); stroke1(q, d, '#c8944a', w); stroke1(q, d, '#fff0c4', w * .36); };
const TONE = {
  pale: { plate: ['#ffffff', '#eeeae2', '#bdb8ba', '#625f70'], shade: 'rgba(66,62,88,.62)', lit: 'rgba(255,255,255,.95)', seam: '#2a2733', wire: ['#4a3420', '#a87a3e', '#e8c788', '#fff6dc'], leak: 'rgba(255,214,140,.55)' },
  half: { plate: ['#f6f1ec', '#d9d2cf', '#a19aa2', '#4c4656'], shade: 'rgba(50,40,62,.7)', lit: 'rgba(255,255,255,.8)', seam: '#1c1620', wire: ['#1c1210', '#6e4a2c', '#b98f58', '#f0dcae'], leak: 'rgba(255,120,50,.7)' },
  dark: { plate: ['#6a6474', '#2c2934', '#131118', '#050407'], shade: 'rgba(0,0,0,.75)', lit: 'rgba(206,196,222,.6)', seam: '#ff6a30', wire: ['#050407', '#17131b', '#40221e', '#e0603a'], leak: 'rgba(255,100,40,.95)' }
};
// ---------- 부품 ----------
// 판을 가르는 달아오른 금
function cracks(q, seed, box, n, len = 1.3) { for (let k = 0; k < n; k++) { let x = box[0] + noise(seed + k) * box[2], y = box[1] + noise(seed + k * 3) * box[3], a = noise(seed + k * 5) * 6.28, d = `M${x} ${y}`; for (let i = 0; i < 5; i++) { a += (noise(seed + k * 7 + i) - .5) * 1.7; x += Math.cos(a) * len; y += Math.sin(a) * len; d += `L${x} ${y}`; } stroke1(q, d, 'rgba(255,70,30,.42)', .7); stroke1(q, d, 'rgba(255,206,150,.95)', .17); } }
const shape = (q, d, c) => { q.fillStyle = c; q.fill(new Path2D(d)); }, disc = (q, x, y, r, c) => { q.fillStyle = c; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); };
// 장갑판: 어두운 테두리, 비스듬한 빛, 안쪽 그늘, 모서리의 흰 빛
function plate(q, res, d, C, [x0, y0, x1, y1], edge = .16) { stroke1(q, d, '#0c0a12', edge * 2.6); q.fillStyle = grad(q, x0, y0, x1, y1, ...C.plate); q.fill(new Path2D(d)); inside(q, d, () => { soft(q, res, d, C.shade, .55, .5); stroke1(q, d, C.lit, edge * 1.7); }); stroke1(q, d, 'rgba(16,13,24,.85)', edge * .7); }
const steel = (q, d, x0, x1) => { stroke1(q, d, '#050408', .3); q.fillStyle = grad(q, x1, 0, x0, 0, '#17151d', '#8b889a', '#3b3947', '#0d0c12'); q.fill(new Path2D(d)); };
function cog(q, x, y, r, n) { q.save(); q.translate(x, y); q.fillStyle = '#2a1a0c'; q.beginPath(); for (let k = 0; k < n * 4; k++) { const a = k / n / 4 * 6.2832, R = k % 4 < 2 ? r * 1.2 : r; q.lineTo(Math.cos(a) * R, Math.sin(a) * R); } q.fill(); q.fillStyle = grad(q, r, -r, -r, r, '#fff0c4', '#cf9a4e', '#6e4822'); q.beginPath(); for (let k = 0; k < n * 4; k++) { const a = k / n / 4 * 6.2832, R = (k % 4 < 2 ? r * 1.13 : r * .94); q.lineTo(Math.cos(a) * R, Math.sin(a) * R); } q.fill(); disc(q, 0, 0, r * .7, '#15111a'); disc(q, 0, 0, r * .52, '#b98540'); disc(q, r * .07, -r * .07, r * .4, '#f4d79a'); disc(q, 0, 0, r * .19, '#1a1218'); q.restore(); }
// 부식: 등 쪽에서 안으로 뻗는 검은 뿌리와 달아오른 가장자리. 이미 구운 판 위에만 번진다
function blight(id, seed, n, z) {
  const P = PART[id], q = P.c.getContext('2d'); q.save(); q.globalCompositeOperation = 'source-atop'; const roots = [];
  for (let k = 0; k < n; k++) { let x = P.x0 + noise(seed + k) ** 1.6 * P.w * .8, y = P.y0 + noise(seed + k * 3.3) * P.h, a = (noise(seed + k * 5) - .5) * 2.4; const pts = [[x, y]]; for (let i = 0; i < 9; i++) { a += (noise(seed + k * 7 + i) - .5) * 1.9; x += Math.cos(a) * z * 1.1; y += Math.sin(a) * z * 1.1; pts.push([x, y]); } roots.push(pts); }
  for (const [c, m, o] of [['rgba(255,84,36,.75)', 2.5, .34], ['#0b080c', 2.5, 0], ['rgba(74,56,70,.8)', .5, 0]]) { q.strokeStyle = c; for (const pts of roots) for (let i = 0; i < 9; i++) { q.lineWidth = z * m * (1 - i / 10) ** 1.5 + o * z * .8; q.beginPath(); q.moveTo(...pts[i]); q.lineTo(...pts[i + 1]); q.stroke(); } } q.restore();
}
// 피스톤: 굵은 통과 번쩍이는 가는 대
const piston = (q, x, y0, y1, w) => { const m = lerp(y0, y1, .55); stroke1(q, `M${x} ${y0}V${m}`, '#0a0910', w * 1.5); stroke1(q, `M${x} ${y0}V${m}`, '#77748a', w); stroke1(q, `M${x + w * .2} ${y0}V${m}`, '#e4e2ec', w * .22); stroke1(q, `M${x} ${m}V${y1}`, '#0a0910', w * .9); stroke1(q, `M${x} ${m}V${y1}`, '#e9d3a0', w * .45); };

// ---------- 깃: 벼린 금속 날 ----------
const FL = 60, BLADE = 'M0 -1.1L6 -2.5L46 -3.4L60 1.6L50 3.5L8 2.5L0 1.1Z', SCALE = 'M0 -2L8 -5.4L44 -5.6L60 .6L46 5.4L8 5L0 2Z';
[['#ffffff', '#f3f0ea', '#c9c6ca', '#74748a'], ['#f4f2f0', '#d2cfd2', '#9c9aa8', '#50506a'], ['#cfccd2', '#a09eac', '#6c6c82', '#34344a'], ['#4a3438', '#2a1e26', '#161119', '#09070b']].forEach((C, t) => { for (let v = 0; v < 3; v++) for (const [id, whole, h] of [['f', BLADE, 3.5], ['c', SCALE, 5.6]]) { const rot = t > 2, d = rot && id === 'f' ? ['M0 -1.1L6 -2.5L24 -3L27 -1L31 -3.1L44 -3.4L60 1.6L47 1.4L43 3.4L30 3L27 1L22 2.9L8 2.5L0 1.1Z', 'M0 -1.1L6 -2.5L38 -3.3L41 -.6L52 .2L45 3.4L18 2.8L15 .8L11 2.6L0 1.1Z', 'M0 -1.1L6 -2.5L16 -2.8L19 -.8L23 -3L48 -3.2L58 2.6L38 3.3L35 1.2L31 3L8 2.5L0 1.1Z'][v] : whole; bakePart(`${id}${t}${v}`, -1, -7, 63, 14, (q, res) => {
  stroke1(q, d, 'rgba(14,12,24,.9)', .9); shape(q, d, grad(q, 0, 0, 60, 0, C[3], C[2], C[1], C[0])); inside(q, d, () => {
    // 등마루 아래는 그늘진 면
    q.fillStyle = grad(q, 0, 0, 60, 0, 'rgba(24,22,44,.6)', 'rgba(40,38,66,.38)', 'rgba(60,56,84,.2)'); q.fill(new Path2D(id === 'f' ? 'M0 .2L46 .3L60 1.6L50 8H0Z' : 'M0 0L46 .1L60 .6L46 9H0Z')); soft(q, res, `M4 ${-h}H46`, 'rgba(255,255,255,.95)', .5, .5);
    if (id === 'f') { stroke1(q, `M9 -.9H${22 + v * 3}`, 'rgba(34,32,54,.4)', .4); stroke1(q, `M9 -.66H${22 + v * 3}`, 'rgba(255,255,255,.6)', .16); for (const X of [38 + v * 3, 41 + v * 3]) stroke1(q, `M${X} -4L${X + 2.4} 4`, 'rgba(24,20,36,.5)', .24); } else stroke1(q, 'M14 -6L20 6', 'rgba(24,20,36,.45)', .3);
    if (rot) cracks(q, v * 17 + h, [6, -2, 40, 4], 5, 2.6); });
  if (rot) { stroke1(q, d, 'rgba(255,72,30,.6)', .34); return; }
  stroke1(q, id === 'f' ? 'M46 -3.4L60 1.6L50 3.5' : 'M44 -5.6L60 .6L46 5.4', '#c8944a', id === 'f' ? .5 : .9); stroke1(q, id === 'f' ? 'M46 -3.4L60 1.6' : 'M44 -5.6L60 .6', '#fff0c8', .3); disc(q, 4.4, 0, .8, '#1a1626'); disc(q, 4.2, -.2, .5, '#e8bf74');
}, 5); } });
bakePart('ray', -2, -7, 66, 14, q => { for (const [w, a] of [[6, .13], [3.4, .26], [1.4, .7]]) { q.fillStyle = grad(q, 0, 0, 62, 0, `rgba(255,232,180,${a})`, `rgba(255,168,72,${a})`, `rgba(226,44,30,${a})`, 'rgba(130,0,24,0)'); q.fill(new Path2D(`M0 ${-w * .3}C16 ${-w} 42 ${-w * .8} 62 3C42 ${w * .9} 16 ${w * .8} 0 ${w * .3}Z`)); } }, 5);

// ---------- 얼굴과 몸 (오른쪽을 본다) ----------
const FACE1 = 'M.4 -4.7C2.3 -4.8 3.45 -3.5 3.52 -2.05C3.54 -1.5 3.36 -1.2 3.42 -.85C3.66 -.1 4.2 .55 4.46 1.05C4.56 1.36 4.2 1.52 3.84 1.56C3.8 1.78 3.96 1.94 4 2.14C4.02 2.36 3.82 2.42 3.7 2.48C3.88 2.54 3.94 2.74 3.82 2.94C3.7 3.1 3.5 3.14 3.52 3.38C3.66 3.8 3.44 4.4 2.76 4.6C1.8 4.7 .7 3.9 -.3 2.9C-.5 1.6 -.9 .4 -1.2 -.6C-1.4 -2.6 -.8 -4.4 .4 -4.7Z';
const CHEST = 'M-1.6 -73.6C-3.4 -73.6 -5.4 -72.6 -5.7 -70.6C-5.8 -67.6 -4.8 -65 -3.6 -62.8L-.6 -61.4L2.4 -62.2C4.4 -62.8 6 -64.2 6 -66C5.9 -68 4.8 -69.6 4.4 -71.4C4 -72.8 3 -73.6 1.7 -73.8L.2 -72.6Z', HIP = 'M-3.7 -56.8L-.4 -55.6L2.9 -57C4.6 -55 5.4 -52.6 5.2 -50L1.4 -46.4L-.2 -44L-2 -46.6L-5.8 -49.6C-5.8 -52.4 -5 -55 -3.7 -56.8Z';
for (const id in TONE) {
  const C = TONE[id], broken = id === 'dark', W = C.wire;
  bakePart('head' + id, -10, -14, 19, 24, (q, res) => {
    // 목: 검은 척추 고리와 금선 다발
    steel(q, 'M-2.3 2L1.7 3L1.3 10H-2Z', -2.4, 1.7); for (let k = 0; k < 6; k++) { const y = 3.5 + k * 1.05; stroke1(q, `M-2.3 ${y}Q-.2 ${y + .7} 1.6 ${y + .2}`, '#07060b', .62); stroke1(q, `M-2.2 ${y - .1}Q-.2 ${y + .5} 1.5 ${y}`, k % 3 ? '#a3a0b2' : '#e0ae62', .28); } stroke1(q, 'M-1.8 2Q-3 5.6 -1.9 9.6', '#1c1210', .55); stroke1(q, 'M-1.8 2Q-3 5.6 -1.9 9.6', '#d8a452', .3);
    // 머리뼈: 뒤로 젖혀 겹친 판
    shape(q, 'M2.6 -4.4C.4 -7 -5 -7.2 -6.6 -3C-7 0 -5.4 3.4 -2.6 4.2L0 3L1 -3Z', '#0b0a10'); if (broken) { q.save(); soft(q, res, 'M1 -4L-.8 2L-2 3.6', C.leak, .8, .5); q.restore(); }
    for (const d of ['M-3.4 4.6C-5.2 3.8 -6.6 1.8 -7 -.4L-9.4 1.6C-8.4 3.6 -6.2 5.2 -3.4 4.6Z', 'M-2.6 3.4C-4.6 2.6 -6.2 .6 -6.4 -1.8L-9 -1.4C-8.4 1.2 -6 3.8 -2.6 3.4Z', 'M-2.4 1.2C-3.8 .4 -4.6 -1.2 -4.4 -3L-8.6 -4.4C-8.6 -1.4 -6 1.6 -2.4 1.2Z', 'M3.2 -3.9C1.6 -7 -3.4 -8 -7.6 -6.2C-6.6 -3.4 -4.4 -1.4 -1.7 -.9C-1.7 -2.6 -.6 -4 .8 -4.4C1.8 -4.5 2.6 -4.3 3.2 -3.9Z']) plate(q, res, d, C, [3, -6, -8, 3], .13);
    stroke1(q, 'M.6 -5.6C-1.6 -5.9 -4 -5.6 -5.8 -4.8', C.seam, .16); gold(q, 'M3.2 -3.9C1.6 -7 -3.4 -8 -7.6 -6.2', .22);
    // 얼굴판
    plate(q, res, FACE1, C, [4, -3, -2.4, 3.6], .09); inside(q, FACE1, () => { soft(q, res, 'M-2 -5L.2 -3C-.4 -1 .2 1.6 1 3.4L2 5H-3Z', C.shade, 1.1); soft(q, res, 'M1.3 -.9Q2.6 -.2 3.3 -.75L3.1 .15Q2.2 .4 1.4 -.05Z', C.shade, .4); soft(q, res, 'M3.1 2.95Q3.7 3 4 2.85V3.6H3Z', C.shade, .3); soft(q, res, 'M3 -3.8Q3.4 -2.6 3.2 -1.5M3.7 -.1L4.2 .9', C.lit, .3, .26); soft(q, res, 'M1.7 .9Q2.4 1.3 2.9 1', C.lit, .5, .5);
      // 턱을 여닫는 이음매, 뺨에서 관자놀이로 오르는 이음매
      for (const d of ['M3.72 2.48L2.9 2.46L2.2 3L.2 3.1', 'M2.9 2.46L2.7 4.8', 'M3.5 -2.4L2 -2.6L.9 -1.4L.6 .6L1.5 1.7L1.3 3']) { stroke1(q, d, broken ? 'rgba(255,150,50,.6)' : 'rgba(255,255,255,.9)', .24); stroke1(q, d, broken ? '#ffe2a4' : C.seam, .1); } disc(q, .95, 2.5, .13, C.seam); disc(q, 2.2, -3.4, .13, C.seam); if (broken) cracks(q, 44, [-1, -4, 4, 8], 6, .8); });
    // 이마의 금 상감과 귀 자리의 톱니
    stroke1(q, 'M3.3 -3.1L2.5 -3.5L1.7 -4.4', '#d8a452', .2); disc(q, 3.2, -3, .28, '#c8944a'); disc(q, 3.24, -3.04, .16, '#fffdf0'); cog(q, -1.75, .7, 1.5, 11);
    if (broken) { const gap1 = 'M3.5 -2.3L2.3 -3.3L1 -2.6L1.4 -1.5L.5 -.3L1.6 .5L1.3 1.6L2.5 1.3L3 2.1L4.3 1.5L4.5 1L3.4 -.8Z'; shape(q, gap1, '#060408'); inside(q, gap1, () => { orb(q, 2.5, -.6, 2.6, '255,60,24', .8); for (let k = 0; k < 4; k++) stroke1(q, `M${1 + k * .75} 2L${1.5 + k * .7} -3.4`, '#08060a', .26); stroke1(q, 'M.8 .7Q2.4 .1 4.6 1', '#8b889a', .2); }); stroke1(q, gap1, '#ff6a30', .22); stroke1(q, gap1, '#ffe0b0', .08); }
    if (broken) for (const [x, y, d] of [[-2.4, -7, 'M-1 .6C-2.4 -2.4 -2 -5.4 1.6 -8C0 -5 .2 -2.4 1 .4Z'], [-5.6, -6.4, 'M-1 .8C-4 -1.6 -5 -4.6 -3.4 -7.4C-3.2 -4.4 -1.4 -2 .9 0Z']]) { q.save(); q.translate(x, y); plate(q, res, d, C, [2, -7, -2, 1], .14); stroke1(q, d, '#ff6a30', .12); q.restore(); }
    // 관: 머리판에 박힌 날
    for (const [x, y, a, l] of [[2.1, -5.4, .5, 3.4], [.7, -6.4, .2, 5], [-1, -6.95, -.1, 6.8], [-2.8, -7.1, -.4, 5], [-4.5, -6.9, -.7, 3.6]]) { q.save(); q.translate(x, y + .4); q.rotate(a); shape(q, `M-.62 0L-.34 ${-l * .55}L0 ${-l - .3}L.34 ${-l * .55}L.62 0Z`, '#2a1a0c'); shape(q, `M-.42 0L-.2 ${-l * .55}L0 ${-l}V0Z`, '#a8733a'); shape(q, `M.42 0L.2 ${-l * .55}L0 ${-l}V0Z`, grad(q, 0, 0, 0, -l, '#e8bf74', '#ffffff')); q.restore(); }
  }, 18);
  bakePart('torso' + id, -9, -77, 18, 35, (q, res) => {
    // 드러난 허리: 등뼈 마디, 피스톤, 금선
    if (broken) orb(q, -.5, -59, 7, '255,160,60', .7); steel(q, 'M-2.9 -64H2.2L1.5 -59L2 -54H-2.7L-2.1 -59Z', -3, 2.2); for (let k = 0; k < 7; k++) { const y = -62.6 + k * 1.12, w = 1.9 - Math.sin(k / 6 * 3.14) * .5; stroke1(q, `M${-.5 - w} ${y}Q-.4 ${y + .8} ${-.3 + w} ${y}`, '#06050a', .8); stroke1(q, `M${-.5 - w} ${y - .12}Q-.4 ${y + .6} ${-.3 + w} ${y - .12}`, k % 2 ? '#e0ae62' : '#b4b1c2', .3); } piston(q, -2.7, -63.4, -55, .62); piston(q, 1.9, -63, -55, .62);
    plate(q, res, CHEST, C, [5, -72, -6, -62]); inside(q, CHEST, () => { soft(q, res, 'M-7 -74L-3.6 -72C-3.6 -67 -2.8 -64 -1.6 -61H-7Z', C.shade, 1.3); soft(q, res, 'M-2 -64.6Q2 -62.8 6 -65.2V-61H-2Z', C.shade, .9); soft(q, res, 'M3.7 -70.4Q5.4 -67.6 5.1 -65.8', C.lit, .6, .7); if (broken) cracks(q, 9, [-5, -73, 10, 11], 11, 1.1); });
    for (const d of ['M-1.6 -73.4L-.9 -70.4M-.9 -67.4L-.8 -61.6', 'M-5.6 -69.4L-2 -69', 'M4.8 -69.4L3.6 -69', 'M-4.8 -66L-.9 -65.4L5.9 -66.6']) { stroke1(q, d, C.lit, .3); stroke1(q, d, C.seam, .15); } gold(q, 'M-3.6 -62.8L-.6 -61.4L2.4 -62.2C4.4 -62.8 6 -64.2 6 -66', .26); gold(q, 'M-1.6 -73.6L.2 -72.6L1.7 -73.8', .26);
    // 가슴의 심장: 조리개 렌즈
    cog(q, 1.1, -69, 2.15, 16); disc(q, 1.1, -69, 1.45, '#120c10'); for (let k = 0; k < 6; k++) { const a = k * 1.0472; stroke1(q, `M${1.1 + Math.cos(a) * 1.4} ${-69 + Math.sin(a) * 1.4}L${1.1 + Math.cos(a + 1.3) * .75} ${-69 + Math.sin(a + 1.3) * .75}`, '#c8944a', .2); } disc(q, 1.1, -69, .72, '#ffcf78'); disc(q, 1.1, -69, .42, '#ffffff');
  }, 14);
  bakePart('hip' + id, -8, -60, 16, 18, (q, res) => { plate(q, res, HIP, C, [5, -56, -6, -46]); inside(q, HIP, () => { soft(q, res, 'M-7 -57L-3.6 -56L-2 -46L-7 -48Z', C.shade, 1); if (broken) cracks(q, 21, [-5, -56, 9, 9], 6, 1); }); for (const d of ['M-.4 -55.6L-.3 -44.6', 'M-4.9 -53.6L-.4 -51.4L4.6 -54']) { stroke1(q, d, C.lit, .3); stroke1(q, d, C.seam, .15); } gold(q, 'M-3.7 -56.8L-.4 -55.6L2.9 -57', .4); gold(q, 'M-5.8 -49.6L-2 -46.6L-.2 -44L1.4 -46.4L5.2 -50', .26); cog(q, -.4, -53.4, 1.15, 10); }, 14);
  // 팔: 어깨 공, 위팔 판, 팔꿈치 톱니, 토시, 마디진 손가락
  bakePart('upper' + id, -4, -4, 8, 20, (q, res) => { steel(q, 'M-.8 0H.8L.6 14H-.6Z', -.8, .8); piston(q, -.75, 7, 13.4, .42); plate(q, res, 'M-1.35 3.4L1.4 3L1.2 8.6L.75 11.8L-.7 11.6L-1.25 8Z', C, [1.6, 2, -1.6, 10], .1); stroke1(q, 'M.1 4.4V10.4', C.seam, .16); gold(q, 'M-.72 11.5L.75 11.7', .22); for (const d of ['M-2 1.2C-1.9 3 -1.4 4.6 0 5.6C1.4 4.6 2 3 2.1 1Z', 'M-2.4 .4C-2.6 -1.8 -1.2 -2.8 .2 -2.7C1.8 -2.6 2.7 -1.4 2.5 .4C2 2 1.2 2.8 .1 3.4C-1.2 2.8 -2 2 -2.4 .4Z']) plate(q, res, d, C, [2.2, -2, -2.2, 3.6], .12); gold(q, 'M-2.4 .4C-2 2 -1.2 2.8 .1 3.4C1.2 2.8 2 2 2.5 .4', .2); disc(q, .1, -.2, .5, '#8e6330'); disc(q, .15, -.25, .3, '#ffe6a8'); if (broken) cracks(q, 35, [-1, 0, 2, 11], 5, .9); }, 16);
  bakePart('fore' + id, -4, -3, 8, 26, (q, res) => {
    steel(q, 'M-.6 0H.6L.5 13H-.5Z', -.6, .6); for (let k = 0; k < 4; k++) stroke1(q, `M-.6 ${10.4 + k * .55}H.6`, k & 1 ? '#e0ae62' : '#a3a0b2', .22); piston(q, .8, .6, 5, .36);
    // 손가락: 마디마다 끊긴 가는 판
    for (const [x, y, a, L] of [[-.75, 13.4, .34, 4.2], [-.5, 15, .1, 5.8], [0, 15.2, -.02, 6.4], [.45, 15, -.14, 5.6]]) { q.save(); q.translate(x, y); q.rotate(a); for (let k = 0; k < 3; k++) { const y0 = L * [0, .42, .7][k], y1 = L * [.38, .66, 1][k], w = .3 - k * .06; disc(q, 0, y0, w * .95, '#0a0910'); disc(q, 0, y0, w * .5, '#d8a452'); plate(q, res, k < 2 ? `M${-w} ${y0 + .15}H${w}L${w * .85} ${y1}H${-w * .85}Z` : `M${-w} ${y0 + .15}H${w}L0 ${y1}Z`, C, [w, 0, -w, L], .06); } q.restore(); }
    plate(q, res, 'M-.75 12.4H.72L.8 14.4L.4 15.4H-.6L-.95 14Z', C, [1, 12, -1, 15], .08); plate(q, res, 'M-1.05 1.6L.9 1.2C1.5 3.4 1.4 6 1.1 8.4L1.5 10.6L0 9.9L-1.5 10.8L-1.1 8C-1.4 5.8 -1.4 3.6 -1.05 1.6Z', C, [1.5, 1, -1.5, 9], .1); stroke1(q, 'M-.1 2.6V9.2', C.seam, .16); gold(q, 'M1.5 10.6L0 9.9L-1.5 10.8', .24); if (broken) cracks(q, 28, [-1, 1, 2, 9], 5, .9); cog(q, 0, 0, .95, 9);
  }, 16);
  // 치마를 이루는 긴 판. 위쪽 판이 아래쪽을 덮는다
  for (let t = 0; t < 3; t++) { const D = { ...C, plate: C.plate.map(c => `rgb(${hex(c).map(v => v * [1, .8, .56][t] | 0)})`) }; for (const [n, d, w] of [['lame', 'M0 -1.7L9.6 -1.75L13 0L9.6 1.75L0 1.7Z', 14], ['sting', 'M0 -1.7L8 -1.6L26 0L8 1.6L0 1.7Z', 27]]) bakePart(n + id + t, -.6, -2.4, w + .4, 4.8, (q, res) => { plate(q, res, d, D, [w, -2, 0, 2], .16); inside(q, d, () => { q.fillStyle = 'rgba(20,16,36,.34)'; q.fillRect(0, .05, 30, 3); stroke1(q, 'M0 0H30', D.lit, .16); if (broken && w > 20) cracks(q, t * 9 + w, [1, -1, w - 4, 2], 2, 1.6); }); stroke1(q, n === 'lame' ? 'M9.6 -1.75L13 0L9.6 1.75' : 'M8 -1.6L26 0L8 1.6', broken ? '#ff9c3a' : '#c8944a', .32); stroke1(q, n === 'lame' ? 'M9.6 -1.75L13 0' : 'M8 -1.6L26 0', '#fff0c8', .14); }, 10); }
}
// 날개 뼈대: 판을 씌운 대와 관절 톱니, 머리 다발을 묶는 고리
for (const id in TONE) bakePart('strut' + id, -1, -4, 32, 8, (q, res) => { const C = TONE[id]; stroke1(q, 'M0 1.7H30', '#0a0910', 1.3); stroke1(q, 'M0 1.7H16', '#77748a', .8); stroke1(q, 'M16 1.7H30', '#e9d3a0', .4); plate(q, res, 'M0 -1.3L5 -2.6L22 -2.1L30 -.9V.9L22 1.2L5 1.3L0 1Z', C, [20, -3, 14, 2.4], .16); stroke1(q, 'M7 -.6H21', C.seam, .3); for (const X of [5.4, 23]) stroke1(q, `M${X} -3V2`, C.seam, .18); gold(q, 'M1 -1.6L5 -2.6L22 -2.1L29 -1', .24); }, 8);
bakePart('cog', -3, -3, 6, 6, q => cog(q, 0, 0, 2.3, 14), 14);
bakePart('clamp', -1.2, -3, 2.4, 6, q => { shape(q, 'M-1 -2.7H1V2.7H-1Z', '#2a1a0c'); shape(q, 'M-.8 -2.5H.8V2.5H-.8Z', grad(q, 0, -2.5, 0, 2.5, '#fff0c4', '#cf9a4e', '#5a3a1c')); stroke1(q, 'M-.3 -2.5V2.5M.35 -2.5V2.5', 'rgba(50,30,14,.7)', .16); }, 14);
// 후광: 맞물려 도는 세 겹 고리
bakePart('halo', -27, -27, 54, 54, q => {
  const ring1 = (r, w, c) => { q.strokeStyle = c; q.lineWidth = w; q.beginPath(); q.arc(0, 0, r, 0, 7); q.stroke(); }; for (let k = 0; k < 24; k++) { const big = k % 2 === 0, l = big ? 25.5 : 21.4, w = big ? .8 : .45; q.save(); q.rotate(k * .2618); shape(q, `M17 ${-w - .2}L${l - 3} ${-w * .7 - .15}L${l + .5} 0L${l - 3} ${w * .7 + .15}L17 ${w + .2}Z`, '#2a1a0c'); shape(q, `M17 ${-w}L${l - 3} ${-w * .7}L${l} 0H17Z`, '#ffeec0'); shape(q, `M17 ${w}L${l - 3} ${w * .7}L${l} 0H17Z`, '#a8733a'); q.restore(); }
  ring1(16.6, 2.1, '#2a1a0c'); ring1(16.6, 1.6, '#c8944a'); ring1(17, .3, '#fff0c4'); for (let k = 0; k < 48; k++) { q.save(); q.rotate(k * .1309); q.fillStyle = k % 4 ? 'rgba(50,30,14,.8)' : '#fff6d8'; q.fillRect(16, -.12, 1.1, .24); q.restore(); }
}, 9);
bakePart('orbit', -15, -15, 30, 30, q => { q.fillStyle = '#6e4822'; for (let k = 0; k < 40; k++) { q.save(); q.rotate(k * .15708); q.fillRect(13, -.45, 1.5, .9); q.restore(); } q.lineWidth = 1.1; q.strokeStyle = '#2a1a0c'; q.beginPath(); q.arc(0, 0, 12.9, 0, 7); q.stroke(); q.lineWidth = .7; q.strokeStyle = '#e0ae62'; q.stroke(); for (let k = 0; k < 3; k++) { const a = k * 2.0944; disc(q, Math.cos(a) * 12.9, Math.sin(a) * 12.9, 1.1, '#2a1a0c'); disc(q, Math.cos(a) * 12.9, Math.sin(a) * 12.9, .75, '#fff0c4'); } }, 9);

// 타락한 후광: 이가 빠져 삭은 고리, 그리고 검은 가시관
bakePart('halohalf', -27, -27, 54, 54, q => { put1(q, 'halo'); q.globalCompositeOperation = 'destination-out'; for (const [a, b] of [[.5, .95], [2.7, 2.95], [4.05, 4.75]]) { q.beginPath(); q.moveTo(0, 0); for (let k = 0; k <= 6; k++) { const t = lerp(a, b, k / 6) + (k & 1 ? .05 : -.03); q.lineTo(Math.cos(t) * 28, Math.sin(t) * 28); } q.fill(); } q.globalCompositeOperation = 'source-over'; }, 9);
bakePart('halodark', -31, -31, 62, 62, q => { for (let k = 0; k < 34; k++) { const a = k * .1848; if (Math.sin(a * 1.5 + 1) > .86) continue; const l = 19 + noise(k * 3) ** 2 * 11, b = (noise(k) - .3) * .5, d = `M15.6 -1.7L${lerp(16, l, .5)} ${b * 3 - 1}L${l} ${b * 9}L${lerp(16, l, .5)} ${b * 3 + .9}L15.6 1.7L14 .6L13.4 -.8Z`; q.save(); q.rotate(a); stroke1(q, d, 'rgba(255,72,30,.85)', .8); shape(q, d, grad(q, 14, 0, l, 0, '#2c2028', '#0a070b', '#060407')); stroke1(q, `M15 0L${l - 1} ${b * 8}`, 'rgba(255,176,110,.9)', .16); q.restore(); } }, 9);
['head', 'torso', 'hip', 'upper', 'fore', 'strut', 'halo'].forEach((n, k) => blight(n + 'half', 31 + k * 13, [15, 14, 9, 5, 5, 6, 18][k], [.48, .62, .6, .4, .4, .7, 1.1][k])); for (let t = 0; t < 3; t++) for (const n of ['lame', 'sting']) blight(n + 'half' + t, t * 5 + n.length, 2 + t, .5);

// ---------- 등뼈를 따라 이어 붙이기 ----------
// spine(t) 는 [x, y], width(t) 는 반폭
const curve = (...p) => t => { const n = p.length - 1, k = Math.min(n - 1, t * n | 0), u = t * n - k, a = p[Math.max(0, k - 1)], b = p[k], c = p[k + 1], d = p[Math.min(n, k + 2)]; return [0, 1].map(i => .5 * (2 * b[i] + (c[i] - a[i]) * u + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * u * u + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * u * u * u)); };
const rail = (spine, width, m) => { const P1 = []; for (let k = 0; k <= m; k++) { const t = k / m, [x, y] = spine(t), [a, b] = spine(Math.min(1, t + .03)), [c, d] = spine(Math.max(0, t - .03)), l = Math.hypot(a - c, b - d) || 1, w = width(t); P1.push([x, y, (b - d) / l * w, -(a - c) / l * w]); } return (u, t) => { const f = clamp(t, 0, .9999) * m, k = f | 0, w = f - k, a = P1[k], b = P1[k + 1]; return [lerp(a[0], b[0], w) + lerp(a[2], b[2], w) * u, lerp(a[1], b[1], w) + lerp(a[3], b[3], w) * u]; }; };
// 판 치마: n 줄, 줄마다 m 마디
function lames(q, spine, width, n, m, id, seed, dim) {
  const at = rail(spine, width, 14), order = [...Array(n).keys()].sort((a, b) => Math.abs(b - (n - 1) / 2) - Math.abs(a - (n - 1) / 2));
  for (const k of order) { const u = k / (n - 1) * 2 - 1, T = 1 - noise(seed + k * 3) * .2, tone = Math.min(2, dim + (u < -.55 ? 1 : 0) + (k & 1 && Math.abs(u) > .2 ? 1 : 0)); for (let j = m - 1; j >= 0; j--) { const a = at(u, j / m * T), b = at(u, (j + 1) / m * T), e = at(u + 2 / (n - 1), j / m * T), w = Math.hypot(e[0] - a[0], e[1] - a[1]) * .74, L = Math.hypot(b[0] - a[0], b[1] - a[1]); q.save(); q.translate(a[0], a[1]); q.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); q.scale(L * 1.34 / 13, w / 1.75); put1(q, (j === m - 1 ? 'sting' : 'lame') + id + tone); q.restore(); } }
}
// 금선 머리: 다발마다 고리로 묶이고 끝에 추가 달린다
function wires(q, spine, width, n, C, seed, clamps) {
  const at = rail(spine, width, 16); for (const [tone, w] of [[0, .62], [1, .44], [2, .26], [3, .12]]) { q.strokeStyle = C.wire[tone]; q.lineWidth = w; q.beginPath(); for (let k = 0; k < n; k++) { const u = (k + .5) / n * 2 - 1; if (tone > 1 && noise(seed + k) < (tone > 2 ? .5 : .2)) continue; const T = 1 - noise(seed * 3 + k) * .34; for (let j = 0; j <= 14; j++) { const [x, y] = at(u + Math.sin(j * .7 + k * 1.9 + seed) * .07, j / 14 * T); j ? q.lineTo(x, y) : q.moveTo(x, y); } } q.stroke(); }
  for (const c of ['#2a1a0c', '#ffe6a8']) { q.fillStyle = c; q.beginPath(); for (let k = 0; k < n; k += 2) { const u = (k + .5) / n * 2 - 1, T = 1 - noise(seed * 3 + k) * .34, [x, y] = at(u + Math.sin(9.8 + k * 1.9 + seed) * .07, T), r = c === '#2a1a0c' ? .62 : .4; q.moveTo(x + r, y); q.arc(x, y, r, 0, 7); } q.fill(); }
  for (const t of clamps) { const a = at(-1, t), b = at(1, t), c = at(0, t); q.save(); q.translate(c[0], c[1]); q.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2); q.scale(1, Math.hypot(b[0] - a[0], b[1] - a[1]) / 4.6); put1(q, 'clamp'); q.restore(); }
}

// ---------- 날개 ----------
// 어깨 [x, y], 위팔, 아래팔, 깃의 길이. 각도는 바깥이 0, 위가 음수
const WING = [{ x: 2, y: -68, a: 26, b: 30, f: 74, n: 25 }, { x: 2.4, y: -64, a: 21, b: 25, f: 60, n: 22 }, { x: 2, y: -58, a: 16, b: 20, f: 50, n: 19 }];
function limb(p, side, pair) { const G = WING[pair], o = (side > 0 ? 0 : 12) + pair * 4, [a, e, t, i] = [p[o], p[o + 1], p[o + 2], p[o + 3]], x1 = G.x + Math.cos(a) * G.a, y1 = G.y + Math.sin(a) * G.a, x2 = x1 + Math.cos(e) * G.b, y2 = y1 + Math.sin(e) * G.b; return { G, a, e, t, i, x1, y1, x2, y2 }; }
// 날개 끝까지의 선분 (거울에 비춘 자리까지 셈한 몸 좌표)
function wingLine(p, side, pair) { const w = limb(p, side, pair), f = w.G.f; return [side * (w.x1 + w.x2) / 2, (w.y1 + w.y2) / 2, side * (w.x2 + Math.cos(w.t) * f * .92), w.y2 + Math.sin(w.t) * f * .92]; }
function wing(q, p, side, pair, how) {
  const w = limb(p, side, pair), { G } = w, burn = how.form > 2, bone = how.form === 2 && how.bone, far = side > 0 ? 1 : 0, arch = curve([G.x - 3, G.y + 2], [G.x + Math.cos(w.a) * G.a * .5, G.y + Math.sin(w.a) * G.a * .5 + 1], [w.x1, w.y1], [lerp(w.x1, w.x2, .55), lerp(w.y1, w.y2, .55) - 1], [w.x2, w.y2]);
  q.save(); q.scale(side, 1); if (burn) q.globalCompositeOperation = 'screen';
  // 뿌리 쪽 깃은 나란히 늘어지고, 손목을 지나서야 끝으로 휘어 나간다
  const row = (n, len, u0, u1, kind, T, off, thin) => { for (let k = 0; k < n; k++) { const u = k / (n - 1), [x, y] = arch(u0 + (u1 - u0) * u), bias = Math.pow(u, 2.1), r = w.i + (w.t - w.i) * bias + off + Math.sin(tick * .04 + k * .42 + pair) * .014 * (1 + how.flow), L = G.f * len * (.42 + .62 * Math.pow(u, .85) - (u > .9 ? (u - .9) * 1.1 : 0)) * (.97 + noise(k + pair * 9) * .06) / FL; q.save(); q.translate(x, y); q.rotate(r); q.scale(L, (L * .5 + .4) * thin); const sick = noise(k * 1.7 + pair * 9 + (far ? 50 : 0) + len * 7) < how.rot * (far ? .75 : 1.1) * (1.15 - u * .45); if (bone && noise(k * 2.3 + pair * 5) < .3) { q.restore(); continue; } put1(q, burn && kind !== 'f' ? 'ray' : kind + (bone || sick ? 3 : T) + k % 3); q.restore(); } };
  if (burn && !how.bones) { q.globalAlpha = .72 * how.fire; row(G.n - 5, 1.12, .06, 1, '', 0, 0, 1.4); q.globalAlpha = .9 * how.fire; row(G.n - 8, .62, .04, .97, '', 0, -.05, 1.2); q.globalAlpha = how.fire; row(G.n - 10, .3, .02, .95, '', 0, -.1, 1); q.globalAlpha = 1; q.restore(); return; }
  if (burn) { q.globalCompositeOperation = 'source-over'; row(8, .5, .1, .98, 'f', 3, -.06, 1.5); }
  else if (bone) row(12, .86, .1, 1, 'f', 3, 0, 1.5);
  else { const T = Math.min(2, (pair === 1 ? 0 : 1) + far); row(G.n - 3, 1, .06, 1, 'f', T, 0, 1.3); row(G.n - 5, .62, .05, .99, 'f', Math.max(0, T - 1 + far), -.04, 1.4); row(G.n - 6, .34, .03, .97, 'c', T, -.1, .95); row(G.n - 7, .19, .02, .97, 'c', Math.max(0, T - 1), -.18, .85); }
  // 깃을 문 뼈대
  const id = burn || bone ? 'dark' : how.form > 1 ? 'half' : 'pale', k = pair ? .8 : 1; for (const [x, y, a, L] of [[w.x1, w.y1, w.e, G.b], [G.x, G.y, w.a, G.a]]) { q.save(); q.translate(x, y); q.rotate(a); q.scale(L / 30, k); put1(q, 'strut' + id); q.restore(); } for (const [x, y, r] of [[w.x2, w.y2, .6], [w.x1, w.y1, 1], [G.x, G.y, .9]]) { q.save(); q.translate(x, y); q.rotate(w.a * 2 + tick * .01); q.scale(r * k, r * k); put1(q, 'cog'); q.restore(); }
  q.restore();
}
// 뜯겨 나간 자리: 부러진 대, 늘어진 전선, 새는 빛
function stub(q, p, side, pair) { const { G, a } = limb(p, side, pair); q.save(); q.scale(side, 1); q.translate(G.x + 2, G.y); q.rotate(a * .6 + .3); q.lineCap = 'round'; for (const [y, l] of [[-1, 6], [0, 11], [1.2, 7]]) for (const [c, k] of [['#060508', 1.2], ['#9a7440', .4]]) { q.strokeStyle = c; q.lineWidth = k; q.beginPath(); q.moveTo(0, y * .4); q.quadraticCurveTo(l * .5, y - 1, l, y * 1.9); q.stroke(); } put1(q, 'cog'); orb(q, 1, 0, 6, '255,200,110', .6 + Math.sin(tick * .2) * .15); q.restore(); }

// ---------- 붙이기 ----------
function arm(q, sx, sy, hx, hy, id, over) { // 어깨에서 손목까지 두 마디
  const dx = hx - sx, dy = hy - sy, A = 13.6, B = 12, d = clamp(Math.hypot(dx, dy), 7, A + B - .3), t = Math.atan2(dy, dx), c = Math.acos(clamp((A * A + d * d - B * B) / (2 * A * d), -1, 1)), a = t + c * over, ex = sx + Math.cos(a) * A, ey = sy + Math.sin(a) * A, b = Math.atan2(sy + Math.sin(t) * d - ey, sx + Math.cos(t) * d - ex);
  q.save(); q.translate(ex, ey); q.rotate(b - Math.PI / 2); put1(q, 'fore' + id); q.restore(); q.save(); q.translate(sx, sy); q.rotate(a - Math.PI / 2); put1(q, 'upper' + id); q.restore();
}
// p 자세(32칸): 뒤쪽 날개 셋, 앞쪽 날개 셋(각 4칸), 기울기, 떠오름, 고개, 앞으로 뻗은 손 x y, 뒤로 뻗은 손 x y(바깥이 양수), 앞을 감쌈. 오른쪽을 보고 그린다
function draw(q, x, y, s, p, how) {
  const { form = 1, tears = 0, fire = 1, flow = 0, eye = 0, still = false, face = 1 } = how, dark = form > 2, id = dark ? 'dark' : form > 1 ? 'half' : 'pale', C = TONE[id], glow = dark ? '255,120,56' : form > 1 ? '255,176,104' : '255,206,140', H = { ...how, form, flow, fire, rot: how.rot ?? (form > 2 ? 1 : form > 1 ? .55 : 0) }, front = p[31] > .5, pairs = form > 2 ? [0, 1, 2] : tears > 1 ? [0] : tears ? [0, 2] : [0, 1, 2], low = (-p[25]) - .4, down = v => Math.min(low, v), wave = (k, a = 1) => Math.sin(tick * .035 + k) * a;
  q.save(); q.translate(x, y); q.scale(s * face, s); q.rotate(p[24]); q.translate(0, p[25]);
  q.save(); q.globalCompositeOperation = 'lighter'; orb(q, 0, -68, 122, glow, (dark ? .46 : .4) * fire); orb(q, 2, -78, 48, '255,240,208', (dark ? .5 : .62) * fire);
  if (!still) for (let k = 0; k < 16; k++) { const a = k * .3927 + tick * .0014 * (k & 1 ? 1 : -1.3), l = 80 + noise(k) * 66 + wave(k * 2, 8), w = .02 + noise(k + 7) * .045; q.fillStyle = grad(q, 2, -80, 2 + Math.cos(a) * l, -80 + Math.sin(a) * l, `rgba(255,232,186,${.09 * fire})`, `rgba(255,226,170,${.05 * fire})`, 'rgba(255,226,160,0)'); q.beginPath(); q.moveTo(2, -80); q.lineTo(2 + Math.cos(a - w) * l, -80 + Math.sin(a - w) * l); q.lineTo(2 + Math.cos(a + w) * l, -80 + Math.sin(a + w) * l); q.fill(); } q.restore();
  if (eye > .02) oculus(q, 2, -81, 17 + eye * 33, eye, { look: how.look || [0, 0], c: '#f2cf86', dark: 'rgba(24,14,8,.9)', core: '#fffdf0', w: 1.1 });
  const drawWing = (n, d) => { if (pairs.includes(n)) wing(q, p, d, n, H); else if (form === 2) wing(q, p, d, n, { ...H, bone: true }); else stub(q, p, d, n); };
  for (const bones of dark ? [false, true] : [false]) { H.bones = bones; for (const d of [1, -1]) for (const n of [0, 2, 1]) if (!(front && n)) drawWing(n, d); }
  // 몸 뒤의 그늘과 후광
  if (!dark) { q.save(); q.globalCompositeOperation = 'multiply'; q.translate(-2, -52); q.scale(.62, 1); orb(q, 0, 0, 56, '44,38,62', 1); orb(q, 2, -30, 42, '70,48,52', .9); q.restore(); }
  if (!how.nohalo) { q.save(); q.translate(1, -82 + p[26] * 2); if (dark) { q.save(); q.rotate(tick * .002); put1(q, 'halodark'); q.restore(); q.rotate(-tick * .004); q.globalCompositeOperation = 'lighter'; for (const [a, b, r] of [[.2, 1.5, 12.6], [2, 3.4, 13], [3.9, 5.6, 12.2]]) for (const [w, c] of [[2, 'rgba(255,84,30,.4)'], [.5, 'rgba(255,226,180,.95)']]) { q.strokeStyle = c; q.lineWidth = w; q.beginPath(); q.arc(0, 0, r, a, b); q.stroke(); } } else { q.globalAlpha = .5 + fire * .5; q.save(); q.rotate(tick * .003); put1(q, form > 1 ? 'halohalf' : 'halo'); q.restore(); if (form > 1) q.scale(1, .82); q.rotate(-tick * .009); put1(q, 'orbit'); } q.restore(); }
  const bow = p[26], hx = 2.6 + bow * 2.6, hy = -80.7 + bow * 2.4, back = 1 + flow, hang = 1 / (1 + flow * .6);
  for (const [k, l, w] of [[2, 1.36, 2.6], [0, 1.12, 3.4], [1, .82, 3]]) wires(q, curve([hx - 6, hy - 2.6 + k * 1.6], [hx - 9.4 - k * .4 - flow * 2, hy + 3 + k], [hx - 11 * back - k * 1.6 + wave(k, .8), hy + 14 * hang], [hx - 13.5 * back - k * 2 + wave(k + .7, 2), hy + 27 * hang * l], [hx - 12 - 13 * back * l + wave(k + 1.4, 3.4), down(hy + 41 * hang * l)], [hx - 20 - 24 * back * l + wave(k + 2.6, 5.4), down(hy + (50 + k * 5) * hang * l)]), t => w * (.42 + Math.abs(Math.sin(t * 6.6 + .5)) * .5 + t * .7), 13, C, 3 + k * 2.2, [.4]);
  // 등뼈를 뚫고 나온 가시
  if (form > 1) for (let k = 0; k < (dark ? 7 : 4); k++) { const u = k / 6; q.save(); q.translate(-3.6 + Math.sin(u * 3) * 1.4, -71 + k * 3.1); q.rotate(3.5 - u * .75 + wave(k, .05)); q.scale((dark ? .95 : .55) * (1 - Math.abs(u - .35) * .7), .8); put1(q, 'stingdark0'); q.restore(); }
  arm(q, 3.2, -69.6, p[27] + 1, p[28] - 2, id, -1);
  // 치마: 뒤, 앞, 가운데 세 겹의 판
  const skirt = (x0, w, far1, hem, n, m, dim) => lames(q, curve([-.4, -54], [-.8 + x0 * .3, -46], [1.7 + x0 * .7 - flow * 1.4, -33], [.4 + x0 - flow * 5 + wave(1 + x0, .7), -18], [-7 * back * far1 + x0 + wave(2 + x0, 1.8), down(-8)], [-22 * back * far1 + x0 + wave(3 + x0, 4), down(-2)]), t => w * (t < .2 ? lerp(3.6, 5.8, Math.sin(t * 7.8)) : 5.8 - Math.sin(clamp((t - .2) * 2.6, 0, 1) * 3.14) * 1.3 + Math.max(0, t - .45) ** 1.7 * hem), n, m, id, x0 + 9, dim);
  skirt(-4, .95, 1.3, 24, 7, 8, 2); skirt(2.6, .8, .3, 18, 5, 8, 1); skirt(0, .92, 1, 20, 7, 7, 0);
  put1(q, 'torso' + id); put1(q, 'hip' + id); q.save(); q.globalCompositeOperation = 'lighter'; orb(q, 1.1, -69, (dark ? 9 : 7) + wave(0, .8), dark ? '255,96,40' : glow, (dark ? .95 : .7) * fire); q.restore();
  q.save(); q.translate(hx, hy); q.rotate(.12 + bow * .3); put1(q, 'head' + id);
  // 눈꺼풀 판: 닫히면 틈으로 빛이 새고, 열리면 렌즈가 드러난다
  const e = dark ? 1 : Math.max(form > 1 ? .55 : 0, clamp((eye - .15) * 1.3, 0, 1)); if (e <= 0) { stroke1(q, 'M1.4 -1.15Q2.4 -1.35 3.2 -1.05', 'rgba(60,56,76,.7)', .1); stroke1(q, 'M1.35 -.4C1.9 .16 2.7 .2 3.22 -.32', '#1c1822', .34); stroke1(q, 'M1.55 -.28C2 .12 2.7 .14 3.1 -.24', '#ffc766', .13); }
  else { shape(q, `M1.25 -.35L2.3 ${-.4 - .9 * e}L3.3 -.6L2.6 ${-.3 + .4 * e}Z`, '#0b0910'); stroke1(q, `M1.25 -.35L2.3 ${-.4 - .9 * e}L3.3 -.6`, '#d8a452', .16); disc(q, 2.45, -.55, .42 * e, form > 1 ? '#ff4a1e' : '#ff9c2c'); disc(q, 2.5, -.57, .22 * e, '#fffdf0'); } q.globalCompositeOperation = 'lighter'; orb(q, 2.45, -.4, 1.2 + e * (dark ? 3.4 : 2), form > 1 ? '255,90,40' : '255,206,120', .35 + e * .55); q.restore();
  arm(q, -3.7, -70.6, -p[29] + 2, p[30], id, 1);
  if (front) for (const bones of dark ? [false, true] : [false]) { H.bones = bones; for (const d of [1, -1]) for (const n of [2, 1]) drawWing(n, d); }
  // 흘러내리는 검은 기름과 떠오르는 불티
  if (form > 1 && !still) { for (let k = 0; k < (dark ? 16 : 9); k++) { const t = (tick * (.006 + noise(k) * .005) + noise(k * 3)) % 1, X = (noise(k * 7) - .5) * (dark ? 74 : 62) - 4, Y = down(-62 + noise(k * 5) * 30 + t * t * 62), l = 1.6 + t * 4.2, a = 1 - Math.max(0, t - .8) * 5; q.globalAlpha = a; shape(q, `M${X} ${Y - l}Q${X + .8} ${Y - .6} ${X} ${Y}Q${X - .8} ${Y - .6} ${X} ${Y - l}Z`, '#0a070b'); q.fillStyle = 'rgba(255,96,44,.8)'; q.fillRect(X + .1, Y - .9, .22, .5); } q.globalCompositeOperation = 'lighter'; for (let k = 0; k < (dark ? 26 : 10); k++) { const t = (tick * (.004 + noise(k + 9) * .005) + noise(k * 11)) % 1, r1 = .25 + noise(k * 13) * .4; q.globalAlpha = Math.sin(t * 3.14); q.fillStyle = k % 3 ? '#ff6a2c' : '#ffd08a'; q.fillRect((noise(k * 17) - .5) * 130 + wave(k, 3), -20 - noise(k * 19) * 60 - t * 46, r1, r1 * 1.8); } q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; }
  if (how.flash) { q.globalCompositeOperation = 'lighter'; orb(q, 0, -66, 60, '255,255,240', .7); }
  q.restore();
}
return { draw, wingLine, orb, put: put1, noise };
})();

// ---------- 자세 ----------
// W(위 날개, 가운데, 아래, 그 밖). 각도는 도. L 을 주면 왼쪽만 다르다
const POISE = (() => {
  const d = v => v.map(a => a * Math.PI / 180), W1 = (u, c, l, { L = {}, lean = 0, rise = 0, bow = 0, hand = [15, -45], left = hand, front = 0 } = {}) => [...d(u), ...d(c), ...d(l), ...d(L.u || u), ...d(L.c || c), ...d(L.l || l), lean, rise, bow, ...hand, ...left, front];
  const up = [-84, -34, -30, 74], out1 = [-40, 4, 10, 88], low = [22, 58, 62, 104];
  return {
    sleep: W1([-76, 62, 98, 104], [-58, 74, 101, 108], [-30, 82, 101, 110], { bow: 1, hand: [2, -56], front: 1 }), lull: W1([-60, 24, 74, 98], [-20, 44, 84, 104], [30, 74, 92, 108], { bow: 1, hand: [3, -50] }),
    idle1: W1(up, out1, low, { hand: [17, -44] }), idle2: W1([-80, -24, -20, 78], [-36, 10, 16, 90], [18, 60, 66, 106], { hand: [20, -52], bow: .3 }), idle3: W1([-78, -44, -44, 50], [-34, -14, -14, 72], [14, 30, 28, 94], { hand: [21, -38], left: [17, -33], lean: .06, bow: .6 }),
    openA: W1([-46, -22, -26, 50], [-12, 0, -4, 66], [24, 34, 30, 84], { hand: [26, -62], rise: -4 }), foldB: W1([-28, 58, 88, 100], [2, 72, 100, 112], [36, 94, 108, 118], { hand: [4, -52], bow: .7, front: 1, rise: 3 }),
    slashA: W1([-88, -112, -118, -30], [-20, 10, 0, 86], [34, 60, 58, 104], { L: { u: [-40, -10, -10, 74] }, lean: -.16, hand: [18, -66], left: [18, -40] }), slashB: W1([-2, 40, 48, 96], [0, 30, 26, 96], [40, 66, 66, 108], { L: { u: [-84, -70, -80, 40] }, lean: .22, hand: [24, -40], left: [12, -54] }),
    raise: W1([-84, -76, -82, 10], [-54, -38, -42, 40], [-6, 6, 0, 70], { hand: [15, -86], rise: -5 }), pour: W1([-50, -8, -10, 70], [-10, 20, 14, 90], [36, 62, 60, 106], { hand: [22, -38], bow: .4 }),
    dive: W1([-92, -98, -100, -70], [-78, -88, -90, -60], [-60, -80, -84, -50], { hand: [8, -34], bow: .8 }), land: W1([-34, 10, 12, 72], [0, 34, 30, 90], [40, 66, 64, 108], { hand: [22, -34], bow: 1, rise: 8 }),
    cast: W1([-62, -40, -46, 60], [-18, 8, 0, 86], [34, 58, 56, 104], { lean: .12, hand: [32, -66], left: [10, -56] }), throwA: W1([-74, -60, -66, 40], [-34, -10, -16, 74], [28, 54, 52, 102], { lean: -.14, hand: [8, -92], left: [20, -46] }),
    hush: W1([-70, 40, 88, 100], [-48, 62, 98, 108], [-20, 78, 100, 110], { hand: [2, -72], bow: .5, front: 1 }), bloom: W1([-70, -58, -62, 30], [-24, -20, -24, 60], [26, 30, 24, 88], { hand: [30, -70], rise: -6 }),
    skimA: W1([-30, 0, 4, 60], [-10, 10, 8, 80], [30, 50, 48, 96], { lean: -.24, hand: [20, -60] }), skimB: W1([-26, -4, -2, 40], [-6, 4, 2, 60], [20, 24, 20, 74], { lean: .5, hand: [30, -58], left: [12, -44], bow: .3 }),
    rest1: W1([-38, 26, 40, 88], [6, 46, 56, 100], [44, 76, 84, 110], { bow: 1, hand: [14, -36], rise: 6 }), rest2: W1([-34, 30, 44, 90], [6, 46, 56, 100], [44, 76, 84, 110], { bow: 1, hand: [12, -34], rise: 7 }), rest3: W1([-20, 20, 30, 84], [10, 40, 50, 98], [44, 70, 76, 108], { bow: 1, lean: .12, hand: [16, -32], rise: 8 }),
    reel: W1([-8, 52, 64, 98], [18, 66, 76, 106], [50, 84, 92, 112], { bow: 1.2, lean: .14, hand: [12, -30], left: [18, -34], rise: 14 }), fade: W1([-74, -50, -56, 54], [-34, -8, -14, 78], [26, 52, 50, 100], { bow: 1, hand: [28, -58], rise: -6 })
  };
})();
