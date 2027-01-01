'use strict';
// ---------- 촘촘한 그림: 한 칸을 네 점으로 그린다 ----------
// 모양만 그리면 gild 가 아래 그늘, 왼쪽 위 테두리 빛, 먹선을 입혀 모두 같은 결이 된다.
let RES = 4; const INK = '#0d0a16', SPR = {}, WHITE = {};
const paths = new Map(), path = d => { let p = paths.get(d); if (!p) { if (paths.size > 900) paths.clear(); paths.set(d, p = new Path2D(d)); } return p; };
// 붓: 타원, 네모, 선, 면, 그러데이션
function pen(at) {
  const me = {
    el(c, x, y, rx, ry = rx, a = 0) { const q = at(); q.fillStyle = c; q.beginPath(); q.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), a, 0, 6.2832); q.fill(); return me; },
    bx(c, x, y, w, h, r = 0) { const q = at(); q.fillStyle = c; if (!r) q.fillRect(x, y, w, h); else { q.beginPath(); q.roundRect(x, y, w, h, r); q.fill(); } return me; },
    ln(c, w, d) { const q = at(); q.strokeStyle = c; q.lineWidth = w; q.lineCap = q.lineJoin = 'round'; q.stroke(typeof d === 'string' ? path(d) : d); return me; },
    sh(c, d) { const q = at(); q.fillStyle = c; q.fill(typeof d === 'string' ? path(d) : d); return me; },
    lg(x0, y0, x1, y1, ...s) { const v = at().createLinearGradient(x0, y0, x1, y1); s.forEach((c, i) => v.addColorStop(i / (s.length - 1), c)); return v; },
    rg(x, y, r, ...s) { const v = at().createRadialGradient(x, y, 0, x, y, r); s.forEach((c, i) => v.addColorStop(i / (s.length - 1), c)); return v; },
    seg(c, w, ...p) { const q = at(); q.strokeStyle = c; q.lineWidth = w; q.lineCap = q.lineJoin = 'round'; q.beginPath(); q.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) q.lineTo(p[i], p[i + 1]); q.stroke(); return me; }
  };
  return me;
}
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return [c, c.getContext('2d')]; };
const tmpA = sheet(600, 600), tmpB = sheet(600, 600);
function tint(src, w, h, color) { const [c, q] = tmpB; q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, w + 4, h + 4); q.drawImage(src, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = color; q.fillRect(0, 0, w + 4, h + 4); return c; }
function gild(src, sq, w, h, line = 1.8, soft = 1) {
  const z = RES / 4; line *= z;
  sq.save(); sq.setTransform(1, 0, 0, 1, 0, 0);
  // 테두리 빛과 그늘: 어긋난 실루엣을 빼고 남은 초승달
  for (const [dx, dy, c, a] of [[2.2, 2.6, '#fff6e0', .34], [-2.4, -3, '#120a24', .42]]) { const b = tint(src, w, h, c), q = tmpB[1]; q.globalCompositeOperation = 'destination-out'; q.drawImage(src, 0, 0, w, h, dx * z, dy * z, w, h); sq.globalCompositeOperation = 'source-atop'; sq.globalAlpha = a * soft; sq.drawImage(b, 0, 0, w, h, 0, 0, w, h); }
  sq.globalAlpha = .2 * soft; const v = sq.createLinearGradient(0, h * .2, 0, h * .85); v.addColorStop(0, 'rgba(255,246,224,.5)'); v.addColorStop(.45, 'rgba(0,0,0,0)'); v.addColorStop(1, '#0a0620'); sq.fillStyle = v; sq.fillRect(0, 0, w, h); sq.globalAlpha = 1;
  if (line) { const b = tint(src, w, h, INK); sq.globalCompositeOperation = 'destination-over'; for (let k = 0; k < 8; k++) sq.drawImage(b, 0, 0, w, h, Math.cos(k * .7854) * line, Math.sin(k * .7854) * line, w, h); }
  sq.restore();
}
function bake(name, w, h, pad, draw, line, soft) {
  const cw = (w + pad * 2) * RES, ch = (h + pad * 2) * RES, [c, q] = sheet(cw, ch); q.scale(RES, RES); q.translate(pad, pad); draw(pen(() => q), q); gild(c, q, cw, ch, line, soft); c.pad = pad; c.how = [w, h, pad, draw, line, soft]; SPR[name] = c;
  const [d, e] = sheet(cw, ch); e.drawImage(c, 0, 0); e.globalCompositeOperation = 'source-in'; e.fillStyle = '#fff'; e.fillRect(0, 0, cw, ch); d.pad = pad; WHITE[name] = d; return c;
}
const lay = (c, x, y) => vg.drawImage(c, x - c.pad, y - c.pad, c.width / RES, c.height / RES);
// 움직이는 것은 매번 작은 종이에 그려 먹선을 두른 뒤 옮긴다. (ax, ay) 는 돌리는 축
function cast(x, y, w, h, pad, draw, o = {}) {
  const [c, q] = tmpA, cw = (w + pad * 2) * RES, ch = (h + pad * 2) * RES; q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, cw + 4, ch + 4); q.save(); q.scale(RES, RES); q.translate(pad, pad); draw(pen(() => q), q); q.restore();
  if (o.hit) { q.globalCompositeOperation = 'source-in'; q.fillStyle = '#fff'; q.fillRect(0, 0, cw, ch); } gild(c, q, cw, ch, o.line == null ? 1.8 : o.line, o.hit ? 0 : o.soft == null ? 1 : o.soft);
  vg.save(); vg.translate(x, y); if (o.flip) { vg.translate(w, 0); vg.scale(-1, 1); } if (o.rot) { vg.translate(o.ax || 0, o.ay || 0); vg.rotate(o.rot); vg.translate(-(o.ax || 0), -(o.ay || 0)); } if (o.lay) o.lay(c, cw, ch); else vg.drawImage(c, 0, 0, cw, ch, -pad, -pad, w + pad * 2, h + pad * 2); vg.restore();
}
// 작은 글자 그림을 네 배로 매끈하게 키운다
function smooth(rows) {
  let a = rows.map(r => [...r].map(c => c === '.' ? '' : PAL[c]));
  for (let n = 0; n < 2; n++) { const H1 = a.length, W1 = a[0].length, at = (x, y) => a[y] && a[y][x] || '', o = Array.from({ length: H1 * 2 }, () => Array(W1 * 2)); for (let y = 0; y < H1; y++) for (let x = 0; x < W1; x++) { const P0 = at(x, y), A = at(x, y - 1), B = at(x + 1, y), C = at(x - 1, y), D = at(x, y + 1); o[y * 2][x * 2] = C === A && C !== D && A !== B ? A : P0; o[y * 2][x * 2 + 1] = A === B && A !== C && B !== D ? B : P0; o[y * 2 + 1][x * 2] = D === C && D !== B && C !== A ? C : P0; o[y * 2 + 1][x * 2 + 1] = B === D && B !== A && D !== C ? D : P0; } a = o; }
  return (_, q) => { a.forEach((r, y) => r.forEach((c, x) => { if (c) { q.fillStyle = c; q.fillRect(x / 4, y / 4, .26, .26); } })); };
}
for (const n in ART) bake(n, ART[n][0].length, ART[n].length, 1, smooth(ART[n]), 1.8, .8);

// ---------- 보물 ----------
// 소리를 금한 도시가 거두어 봉인한 것들: 검은 쇠와 놋쇠, 봉인마다 불빛 하나
const PIG = ['#7d879c', '#3a4152', '#141821'], GILD1 = ['#ffe6ae', '#c08c42', '#54321a'];
bake('ampoule', 8, 10, 1, p => { p.sh(p.lg(1, 0, 7, 0, '#ff9a86', '#c3202e', '#3e0812'), 'M2.2 1.4H5.8L7 3.4V7.4L6 8.8H2L1 7.4V3.4Z').sh('rgba(20,4,8,.5)', 'M2.4 1.6H5.6L6.3 2.9H1.7Z').ln('rgba(255,236,226,.9)', .5, 'M2.3 4V6.8').el('rgba(255,190,170,.8)', 5.1, 5.6, .45).el('rgba(255,190,170,.6)', 4.4, 4.1, .3); p.bx(p.lg(0, 0, 0, 1.8, ...PIG), 1.7, 0, 4.6, 1.8, .4).bx(p.lg(0, 8, 0, 10, ...PIG), 1.1, 8.3, 5.8, 1.7, .4).ln(PIG[2], .75, 'M.8 3.3V8.6M7.2 3.3V8.6M.8 5.9H7.2').ln(PIG[0], .25, 'M.6 3.4V8.4M1 5.7H7').bx(GILD1[1], 3.1, .5, 1.8, .8, .2); });
bake('fork', 8, 15, 1, p => { p.sh(p.lg(1, 0, 7, 0, '#f2f6ff', '#98a2b6', '#3a4152'), 'M1.2 .2H3V7.2C3 8 3.4 8.4 4 8.4C4.6 8.4 5 8 5 7.2V.2H6.8V7.6C6.8 9.2 5.9 10 4.8 10.2V13H3.2V10.2C2.1 10 1.2 9.2 1.2 7.6Z').ln('#ffffff', .35, 'M1.7 .7V7.6M5.4 .7V7').el(p.rg(3.6, 13.2, 2, ...GILD1), 4, 13.4, 1.4); p.bx(p.lg(0, 3, 0, 6, ...PIG), -.4, 3.2, 8.8, 2.5, .5).ln(PIG[0], .3, 'M0 3.6H8').el('#1a0508', 4, 4.45, 1.05).el('#e2342c', 4, 4.45, .65).ln(GILD1[1], .5, 'M.5 5.7L2.2 9.4M7.5 5.7L5.8 9.4'); });
bake('coffer', 14, 10, 1, p => { p.bx(p.lg(0, 3, 0, 10, '#5c6679', '#272d3a', '#0e1118'), .3, 3.4, 13.4, 6.4, .5).sh(p.lg(0, 0, 0, 4, '#8791a6', '#3a4152'), 'M.2 3.9L1.7 .5H12.3L13.8 3.9Z').ln('rgba(0,0,0,.55)', .45, 'M.3 3.9H13.7M.6 6.9H4.6M9.4 6.9H13.4').ln('rgba(210,222,244,.4)', .3, 'M2 .9H12M.7 4.5H5M9 4.5H13.3'); for (const x of [2.1, 10.5]) p.bx(p.lg(x, 0, x + 1.4, 0, ...GILD1), x, .3, 1.4, 9.5, .2).el('#2a1608', x + .7, 2.2, .3).el('#2a1608', x + .7, 8.4, .3); p.sh(p.lg(4, 3, 10, 8, ...GILD1), 'M7 2.7L10 4.2V6.5L7 8.7L4 6.5V4.2Z').el('#0c0a10', 7, 5.5, 1.6).el('#f0b25c', 7, 5.5, .85).el('#fff4d4', 6.7, 5.2, .3).ln('#8e1c24', .5, 'M1 9.2L5 7.2M13 9.2L9 7.2'); });
bake('ember', 9, 9, 1, (p, q) => { p.el(p.rg(4.5, 4.7, 3.4, '#fff8dc', '#ffc04a', '#f0601a', '#7a1608'), 4.5, 4.6, 3.3); for (let k = 0; k < 6; k++) { q.save(); q.translate(4.5, 4.6); q.rotate(k * 1.0472 + .52); p.sh(p.lg(0, -4.6, 0, -1, ...PIG), 'M-1.15 -4.5H1.15L.5 -1.7L0 -1.1L-.5 -1.7Z'); q.restore(); } p.ln(PIG[2], .9, 'M4.5 .7A3.9 3.9 0 1 1 4.4 .7').ln(PIG[0], .3, 'M2 1.7A3.9 3.9 0 0 1 6.9 1.6').el('#fffbe8', 4.5, 4.6, .8); });
bake('siren', 11, 9, 1, p => { p.bx(p.lg(0, 2, 0, 7, ...PIG), 0, 2.4, 3.2, 4.2, .6).ln('rgba(0,0,0,.6)', .4, 'M1.1 2.6V6.4M2.1 2.6V6.4').sh(p.lg(0, 0, 0, 9, ...GILD1), 'M2.8 3C5.4 2.8 7.4 1.8 9.2 .1V8.9C7.4 7.2 5.4 6.2 2.8 6Z').ln('rgba(60,30,12,.55)', .35, 'M4.8 2.7V6.3M6.8 1.9V7.1').el(PIG[2], 9.3, 4.5, 1.5, 4.4).el(p.rg(9.3, 4.5, 3.4, '#f2ffff', '#76c8d8', '#123a48'), 9.4, 4.5, 1, 3.6).ln(PIG[2], .35, 'M8.6 2.7H10.3M8.4 4.5H10.5M8.6 6.3H10.3').sh(PIG[1], 'M3.6 6.1H5.6L6.2 8.9H3Z').ln('rgba(255,246,220,.7)', .3, 'M3.4 3.3Q6.6 2.9 8.8 1'); });
bake('helm', 10, 11, 1, p => { p.sh(p.lg(0, 0, 10, 4, '#a4adbf', '#4a5266', '#171b25'), 'M5 .2C7.8 .2 9.4 2 9.5 4.4L9.2 7.6L7.2 10.8H2.8L.8 7.6L.5 4.4C.6 2 2.2 .2 5 .2Z').sh(p.lg(3, 0, 7, 0, ...GILD1), 'M4.2 0H5.8L5.6 5L5 6L4.4 5Z').sh('#07080c', 'M1 4.5L4.2 5.3L5 6.4L5.8 5.3L9 4.5L8.7 6.1L6.2 6.7L5 8L3.8 6.7L1.3 6.1Z').ln('#ffb04c', .6, 'M1.9 5.4L3.7 5.9M8.1 5.4L6.3 5.9').ln('#07080c', .4, 'M3.1 8.2V10M4.3 8.7V10.3M5.7 8.7V10.3M6.9 8.2V10').ln('rgba(224,234,252,.7)', .35, 'M1.3 3.8C1.6 2.2 2.6 1.2 3.8 .9').el(PIG[2], 1.5, 7.4, .3).el(PIG[2], 8.5, 7.4, .3).ln('rgba(0,0,0,.5)', .3, 'M7.4 1.6L6.8 2.8L7.6 3.6'); });
bake('cradle', 11, 13, 1, p => { p.bx(p.lg(1, 0, 10, 0, '#d4fff0', '#4c9c8a', '#0c2c30'), 1.2, 1.6, 8.6, 9.8, 2.2).el('rgba(4,24,28,.55)', 5.7, 6.6, 3.2, 4).sh('rgba(214,236,214,.85)', 'M5.4 3.7C7 3.6 7.7 5 7 6.1C8.2 6.9 8.1 8.9 6.4 9.4C4.9 9.8 3.7 8.8 4.3 7.7C4.7 7 5.6 7.4 5.5 8.1C6.4 7.9 6.2 6.7 5.2 6.4C3.9 5.9 3.9 3.9 5.4 3.7Z').ln('#d0503c', .4, 'M4.4 8.4Q2.6 9 2.8 11').ln('rgba(255,255,255,.85)', .5, 'M2.5 3.6V7.6').el('rgba(230,255,246,.7)', 8.4, 4, .35).el('rgba(230,255,246,.6)', 8.1, 7.4, .25); p.bx(p.lg(0, 0, 0, 2.6, ...PIG), .5, 0, 10, 2.5, .6).bx(p.lg(0, 10, 0, 13, ...PIG), .1, 10.5, 10.8, 2.5, .6).ln(PIG[2], .7, 'M.9 2.4V10.6M10.1 2.4V10.6').bx(GILD1[1], 3.8, .7, 3.4, .8, .3).el('#8ff5c0', 5.5, 11.7, .6).el('#c08c42', 2, 11.7, .4).el('#c08c42', 9, 11.7, .4); });
bake('clapper', 14, 20, 1, p => { p.ln(PIG[2], 2.1, 'M7 3.9A2 2 0 1 1 7.1 3.9').ln(PIG[0], .8, 'M7 3.7A1.9 1.9 0 1 1 7.1 3.7').sh(p.lg(4, 0, 10, 0, '#7d879c', '#3a4152', '#10131b'), 'M5.6 3.4H8.4L9 9H5Z').ln('rgba(0,0,0,.5)', .4, 'M5.3 5.6H8.7M5.2 7.2H8.8').el(p.rg(4.6, 10.8, 10, '#a2abbd', '#4c5468', '#1c212d', '#0c0e14'), 7, 13.4, 6.7, 5.7).sh(p.lg(4, 17, 10, 20, '#4c5468', '#0c0e14'), 'M4.4 18.2H9.6L8.8 20H5.2Z').ln('#090a10', .9, 'M.5 12.4Q7 15.2 13.5 12.4').ln(GILD1[1], .4, 'M.6 11.9Q7 14.6 13.4 11.9').ln('#ff8a34', .6, 'M9.8 8.6L8.6 10.9L10.4 12.6L9.4 15.4L10.6 17.4').ln('#fff0c0', .25, 'M9.7 9L8.8 10.9L10.3 12.6L9.6 15').ln('rgba(230,238,255,.6)', .5, 'M1.9 11.2Q2.8 9.2 4.9 8.6'); });
bake('musicbox', 9, 8, 1, p => { p.bx(p.lg(0, 3, 0, 8, '#4a3a34', '#1c1416'), .3, 4.2, 8.4, 3.4, .4).bx('#c8954a', .3, 4.2, 8.4, .6).bx(p.lg(0, 1, 0, 4.4, '#ffe9a8', '#c8903c', '#6e4418'), 1.6, 1, 5, 3.2, .5).ln('#5c3410', .35, 'M2.6 1.6V2M3.6 2.6V3M4.6 1.4V1.8M5.6 2.8V3.2M3 3.4V3.6M5 2.2V2.5').ln('#d8deec', .4, 'M2 4.2V3.6M3 4.2V3.6M4 4.2V3.6M5 4.2V3.6M6 4.2V3.6').el('#c8903c', 7.6, 2.6, 1.3).el('#3c220e', 7.6, 2.6, .5).ln('#8ff5ff', .4, 'M1.4 6.2H3.4M5.4 6.2H7.4'); });
// 고치개: 수혈 팩. 유물
bake('heartpack', 9, 9, 1, p => p.bx(p.lg(0, 0, 9, 9, '#d8deec', '#7c859c', '#353a4c'), .5, 1.6, 8, 6.8, .9).bx('#353a4c', 3, .4, 3, 1.4, .4).bx('#1c2030', 1.5, 2.7, 6, 4.6, .5).ln('#ff4a5c', .75, 'M1.9 5.2H3.3L3.9 3.7L4.9 6.6L5.6 5.2H7.1'));


// ---------- 가게 주인 ----------
// 너비 20칸, 키 K.h 칸. 눈은 K.eyes 자리에 따로 그린다
const PLATE = (p, x0, x1) => p.lg(x0, 0, x1, 0, '#8a93aa', '#4c5368', '#1e2230'), GILT = (p, x0, x1) => p.lg(x0, 0, x1, 0, '#f0cc84', '#a8702c', '#4a2a10');
const FACE = {
  // 채굴 상인: 이끼 낀 잠수종 몸통에 굴착 팔 둘
  mole(p) {
    const s = PLATE(p, 2, 18), b = GILT(p, 2, 18); for (const q of [-1, 1]) { const x = 10 + q * 7.4; p.ln('#1e2230', 2.4, `M${10 + q * 5} 9.6L${x} 10.6V12.4`).ln('#6a738a', 1.4, `M${10 + q * 5} 9.6L${x} 10.6V12.4`).bx(b, x - 1.8, 12, 3.6, 1.4, .4).sh('#c4ccdc', `M${x - 1.6} 13.4H${x + 1.6}L${x} 17Z`).ln('#4c5368', .4, `M${x - 1.2} 14.2L${x + 1} 14.8M${x - .8} 15.2L${x + .6} 15.8`); }
    p.sh(s, 'M4.4 8H15.6L16.4 14.6L14.6 16.8H5.4L3.6 14.6Z').bx('#12141e', 6.2, 10.4, 7.6, 4, .6); for (const y of [11.2, 12.4, 13.6]) p.bx('#3a4156', 6.8, y, 6.4, .5); p.sh(s, 'M4 8.6C3.4 1.6 6.4 -1.4 10 -1.4C13.6 -1.4 16.6 1.6 16 8.6Z').bx(b, 3.2, 7.6, 13.6, 1.7, .5); for (const x of [4.6, 7.3, 10, 12.7, 15.4]) p.el('#4a2a10', x, 8.4, .4); p.ln('#2a3040', .5, 'M10 -1.2V1.4').bx(b, 8.6, -2.6, 2.8, 1.4, .4); for (const [x, y, r] of [[5.4, 1.8, 1.2], [13.8, .6, .9], [4.6, 13.8, 1], [15, 12, .8]]) p.el('rgba(110,170,90,.6)', x, y, r, r * .55);
  },
  // 성당 상인: 강철 두건과 금장 어깨띠, 등 뒤의 색유리 고리
  owl(p) {
    const s = PLATE(p, 3, 17), b = GILT(p, 3, 17); p.ln('#c8954a', .8, 'M10 -2.6A7.6 7.6 0 1 1 9.9 -2.6'); for (let k = 0; k < 8; k++) { const a = k * .7854; p.el(['#4aa8f0', '#c77dff', '#5ad0a0', '#ffc04a'][k % 4], 10 + Math.cos(a) * 7.6, 5 + Math.sin(a) * 7.6, .8); }
    p.sh(p.lg(0, 8, 0, 19, '#3c4a7a', '#1e2648', '#0e1226'), 'M5.4 9H14.6L18 18.8H2Z').ln('rgba(150,176,230,.4)', .5, 'M6.6 11L4.8 18.4M13.4 11L15.2 18.4').sh(b, 'M7.6 10.4L9.2 10.8V18.8H6.6ZM12.4 10.4L10.8 10.8V18.8H13.4Z').ln('#4a2a10', .4, 'M7.2 14H8.6M7.9 13V15.2M11.4 14H12.8M12.1 13V15.2').sh(s, 'M3.8 10.8L5 7.8H15L16.2 10.8Q10 13 3.8 10.8Z').sh(s, 'M5 9.4C4.4 3.4 6.6 -1 10 -4.4C13.4 -1 15.6 3.4 15 9.4Q10 11 5 9.4Z').sh('#0c0e18', 'M6.6 8.6C6.2 4.4 7.6 1.6 10 -.6C12.4 1.6 13.8 4.4 13.4 8.6Q10 9.8 6.6 8.6Z').ln(b, .7, 'M5.2 9.2C4.8 3.6 6.8 -.6 10 -4C13.2 -.6 15.2 3.6 14.8 9.2').ln('#4c5368', .5, 'M8.2 7.8H11.8M8.6 8.8H11.4');
  },
  // 전당 상인: 검은 외투, 옻칠한 가면, 저울 추를 든 손
  cat(p) {
    const s = PLATE(p, 3, 17), b = GILT(p, 3, 17); p.sh(p.lg(0, 8, 0, 17, '#3a2030', '#1c0e1a', '#0a060c'), 'M5 9H15L18.4 17H1.6Z').sh('#7a1c34', 'M8.4 9.4H11.6L12.4 17H7.6Z').ln(b, .5, 'M8.2 9.4L7.4 17M11.8 9.4L12.6 17').sh(p.lg(0, 5, 0, 11, '#4a2a3c', '#1c0e1a'), 'M3.4 10.6L3.8 4.6L7.4 9.6ZM16.6 10.6L16.2 4.6L12.6 9.6Z').ln(b, .4, 'M3.8 5L7.2 9.6M16.2 5L12.8 9.6');
    p.sh(p.lg(4, 0, 16, 0, '#5a2438', '#2c1220', '#10060c'), 'M5.4 1.6L10 -1.6L14.6 1.6L14 6.8L10 10.4L6 6.8Z').ln('#ff5abe', .45, 'M6.4 5.6L8 7M13.6 5.6L12 7').ln('rgba(255,170,210,.45)', .4, 'M6.2 2L10 -.6').ln(b, .5, 'M10 7.4V9.6M8.8 8.4H11.2').bx(b, 5, 1.2, 10, .8, .3);
    for (const q of [-1, 1]) { const x = 10 + q * 6.6; p.ln('#1c0e1a', 1.8, `M${10 + q * 5.4} 11L${x + q * .6} 13.4`).bx(s, x - 1.1 + q * .6, 12.8, 2.2, 1.8, .5); } p.ln(b, .35, 'M17.4 14.4L16.2 16.4M17.4 14.4L18.8 16.4').el('#d8a850', 16.2, 16.4, .8, .4).el('#d8a850', 18.8, 16.4, .8, .4);
  },
  // 화로 상인: 무쇠 화덕 배와 굴뚝
  stove(p) {
    const s = PLATE(p, 3, 17), r = p.lg(0, 0, 20, 0, '#8a5a4a', '#4c2a24', '#22100e'); p.bx(s, 4.2, -4, 2.6, 6.4, .5).bx('#12141e', 3.8, -4.6, 3.4, 1.2, .3).el('#ff8a3c', 5.5, -4.1, 1, .3).bx(s, 13.6, -2, 1.8, 4, .4).bx('#12141e', 13.3, -2.6, 2.4, 1, .3); p.bx(s, 3.4, .4, 13.2, 7.8, 1.6).bx('#0e0f18', 5.2, 1.6, 9.6, 5.2, 1); for (const x of [4.3, 15.7]) for (const y of [1.6, 6.8]) p.el('#aab4cc', x, y, .35);
    p.bx('#12141e', 7, 8, 6, 1.4).bx(r, 3, 9, 14, 7.4, 1.2).bx('#120608', 5.4, 10.2, 9.2, 4.8, .6).el(p.rg(10, 14, 5, '#fff2b0', '#ff8a2c', 'rgba(180,40,10,.2)'), 10, 13.4, 4.4, 2.1); for (let k = 0; k < 6; k++) p.bx('#2a1614', 5.7 + k * 1.6, 10.2, .6, 4.8); for (const x of [4.2, 15.8]) for (const y of [10, 12.6, 15.2]) p.el('#c89a80', x, y, .35);
    for (const q of [-1, 1]) { const x = 10 + q * 8.6; p.ln('#1e2230', 2.2, `M${10 + q * 6.8} 10.2L${x} 11.4V13`).ln('#6a738a', 1.2, `M${10 + q * 6.8} 10.2L${x} 11.4V13`).sh('#4c5368', `M${x - 1.7} 12.8H${x + 1.7}L${x + 1.2} 15.8H${x + .3}V14.4H${x - .3}V15.8H${x - 1.2}Z`); } p.bx('#1e2230', 4.4, 16.2, 4, 1.8, .4).bx('#1e2230', 11.6, 16.2, 4, 1.8, .4);
  },
  // 요람 상인: 비어 있는 배양 유리관을 머리로 쓴 관리 기계
  baby(p) {
    const s = PLATE(p, 3, 17), b = GILT(p, 3, 17); for (const q of [-1, 1]) p.ln('#1e2230', 1.4, `M${10 + q * 4} 12C${10 + q * 9} 11 ${10 + q * 9.6} 5 ${10 + q * 6} 3`).ln('#7a6a8a', .5, `M${10 + q * 4} 12C${10 + q * 9} 11 ${10 + q * 9.6} 5 ${10 + q * 6} 3`); p.sh(s, 'M4 11H16L18 16.9H2Z').bx('#0e0f18', 6.4, 12.4, 7.2, 3, .5).ln('#ffd76e', .5, 'M7 14H8.4L9 12.9L10 15L10.8 14H13'); for (const x of [4.6, 15.4]) p.el('#ffd76e', x, 14.4, .6);
    p.bx('rgba(24,20,40,.95)', 4.4, -.6, 11.2, 11, 3.4).bx(p.rg(10, 5, 9, 'rgba(255,232,170,.75)', 'rgba(190,130,80,.55)', 'rgba(60,30,60,.8)'), 4.9, -.1, 10.2, 10, 3).ln('rgba(255,255,255,.7)', .6, 'M6.4 7.6V3.4Q6.6 1.6 8 1').bx(b, 3.8, 9.4, 12.4, 1.8, .5).bx(b, 5, -1.8, 10, 1.7, .6).ln('#4a2a10', .4, 'M7 -1V-.2M10 -1.2V-.2M13 -1V-.2'); for (const [x, y] of [[7.4, 8.4], [12.8, 7.6], [13.2, 2.6]]) p.el('rgba(255,250,220,.6)', x, y, .4);
  },
  // 기록 상인: 잠수모 머리에 집게 달린 기록 팔 넷
  octopus(p) {
    const s = PLATE(p, 3, 17), b = GILT(p, 3, 17); for (const [d, x, y] of [['M5.4 9C1 9 -.6 11 .6 13.6', .6, 13.8], ['M14.6 9C19 9 20.6 11 19.4 13.6', 19.4, 13.8], ['M6 11C3.6 12 3 13.4 4 14.6', 4, 14.8], ['M14 11C16.4 12 17 13.4 16 14.6', 16, 14.8]]) p.ln('#12141e', 2, d).ln('#5f8a8a', 1.1, d).ln('#12141e', .3, d).sh('#aab4cc', `M${x - 1.2} ${y - .4}H${x + 1.2}L${x + .9} ${y + 1.6}H${x + .3}V${y + .6}H${x - .3}V${y + 1.6}H${x - .9}Z`);
    p.sh(p.lg(0, 9, 0, 16, '#2f5a58', '#122a2c'), 'M6 9H14L15.4 15.8H4.6Z').bx('#e8dcc0', 7.6, 11.6, 4.8, 3.2, .2).ln('#4a3a2a', .3, 'M8.2 12.4H11.8M8.2 13.2H11.2M8.2 14H11.6').el(p.rg(7.6, 2, 11, '#8ab0ac', '#3f6a68', '#122c30'), 10, 4.8, 6.8, 6.2).bx(b, 3.8, 8.6, 12.4, 1.9, .6).el('#12141e', 10, 4.8, 4.3).ln(b, .8, 'M10 .2A4.6 4.6 0 1 1 9.9 .2').bx(b, 8.8, -2.6, 2.4, 1.6, .4); for (let k = 0; k < 6; k++) p.el('#4a2a10', 10 + Math.cos(k * 1.047) * 4.6, 4.8 + Math.sin(k * 1.047) * 4.6, .35);
  }
};
for (const K of KEEPERS) bake(K.id, 20, K.h, 6, FACE[K.id]);
// 주인 한 명. mood: sleep, warn, open, angry. look 은 눈동자가 향하는 쪽(-1~1)
// 상인 길드의 눈: 조리개가 닫히면 잠든 것이고, 다 열리면 도둑을 지지는 광선이 나온다
function drawBoss(K, x, y, mood, look, hit) {
  lay((hit ? WHITE : SPR)[K.id], x, y); if (hit) return; const p = brush, col = css(K.color), [X, Y, r] = K.lens, mad = mood === 'angry', open = { sleep: 0, warn: .45, open: .8, angry: 1 }[mood]; vg.save(); vg.translate(x, y);
  if (mad) p.el(css(K.color, .28), X, Y, r * 2.4); p.el('#3c220e', X, Y, r + .7).el('#e0b058', X, Y, r + .35).el('#07080e', X, Y, r);
  if (!open) p.ln(css(K.color, .35 + Math.sin(tick * .04) * .15), .5, `M${X - r * .7} ${Y}H${X + r * .7}`);
  else { p.el(p.rg(X, Y, r, '#ffffff', col, css(mix(K.color, [0, 0, 0], .7))), X + look * r * .22, Y, r * .86, r * .86 * open).el('#07080e', X + look * r * .34, Y, r * (mad ? .16 : .24), r * .6 * open).el('#ffffff', X - r * .35, Y - r * .4 * open, r * .16); for (let k = 0; k < 6; k++) { const a = k * 1.047 + open; p.seg('rgba(10,12,20,.75)', .3, X + Math.cos(a) * r, Y + Math.sin(a) * r, X + Math.cos(a + .9) * r * .62, Y + Math.sin(a + .9) * r * .62); } }
  vg.restore();
}
const brush = pen(() => vg);
// 멈춰 있는 기계에서 새는 김
function snore(x, y, q) { brush.el(`rgba(200,214,230,${.26 * (1 - q)})`, x, y, 1.2 + q * 2.4, 1 + q * 1.8).el(`rgba(200,214,230,${.18 * (1 - q)})`, x + 1.6, y + 1.4, .9 + q * 1.6); }

// ---------- 몬스터 ----------
function drawMobs(ox, oy) {
  for (const s of slimes) {
    const x = s.x - ox, y = s.y - oy; if (x < -20 || y < -20 || x > VW + 20 || y > VH + 20) continue;
    if (s.beetle) { drawBeetle(s, x, y); continue; }
    if (s.spider) {
      if (s.hang) brush.ln('rgba(255,255,255,.4)', .3, `M${x + 4} ${y - 12}V${y}`);
      // 천장 집게: 매달려 있다가 떨어지는 네 다리 기계
      cast(x, y, 8, 6, 5, p => {
        for (const q of [-1, 1]) for (let k = 0; k < 2; k++) { const w = s.awake ? Math.sin(tick * .5 + k * 2.4 + q) * .9 : 0, a = 4 + q * (4.4 + k * 1.2), b = -1 + k * 1.6 + w * .4, c = 4 + q * (4.6 + k * 1.2) + w; p.seg('#6a738a', 1, 4 + q * 2, 2.4 + k, a, b).seg('#aab4cc', .7, a, b, c, 6.2).el('#c8954a', a, b, .55); }
        p.sh(p.lg(0, -1, 0, 6, '#8a93aa', '#3a4054', '#161a26'), 'M.8 2.4L2.2 -.4H5.8L7.2 2.4L6 5H2Z').bx('#c8954a', 2.4, -1, 3.2, .8, .2).el('#07080e', 4, 2.6, 1.6).el(s.awake ? '#ff4a3c' : '#5a2420', 4, 2.6, 1.05, s.awake ? 1.05 : .3); if (s.awake) p.el('#ffd8c8', 4, 2.6, .4);
      }, { hit: s.hit }); continue;
    }
    const c = mix(RGB[s.c], [52, 58, 74], .42), w = s.sq > 0 ? 1.2 : Math.sin(tick * (s.awake ? .2 : .05) + s.x) * .35, L = v => css(mix(c, [255, 255, 255], v)), D = v => css(mix(c, [16, 10, 40], v)), e = P.x > s.x ? .5 : -.5;
    cast(x, y, 8, 6, 5, p => {
      const d = `M${-1 - w} 6.2C${-1.6 - w} ${2 + w} 1 ${-1.6 + w} 4 ${-1.6 + w}C7 ${-1.6 + w} ${9.6 + w} ${2 + w} ${9 + w} 6.2Q4 7 ${-1 - w} 6.2Z`; p.sh(p.rg(3, 1, 8, L(.5), css(c), D(.55)), d).el(D(.45), 4.4, 3.8, 2.4, 1.7).el(L(.3), 6.6, 1.8 + w, .5).el(L(.3), 1.2, 4.4, .4).el(L(.3), 7.4, 4.6, .35).ln('rgba(255,255,255,.75)', .6, `M.7 ${2.2 + w}Q1.7 ${.1 + w} 3.3 ${-.4 + w}`);
      // 액체 속에 떠 있는 감지기
      const X = 4 + (s.awake ? e * 1.4 : 0), Y = 2.6 + w; p.el('#0c0e16', X, Y, 2).el('#6a738a', X, Y, 1.75).el('#0c0e16', X, Y, 1.3); if (s.awake) p.el(p.rg(X, Y, 1.2, '#ffffff', '#ff6a4a', '#7a1410'), X + e * .4, Y, .95); else p.ln('#8a5a4a', .35, `M${X - .8} ${Y}h1.6`); p.ln('#3a4156', .4, `M${X - 1.7} ${Y + .4}L${X - 3} ${Y + 2}M${X + 1.7} ${Y + .4}L${X + 3} ${Y + 2}`);
    }, { hit: s.hit });
  }
  for (const b of bats) {
    const x = b.x - ox, y = b.y - oy; if (x < -20 || y < -20 || x > VW + 20 || y > VH + 20) continue; const u = Math.sin(tick * .75 + b.x * .1) * 3.4;
    // 회수 드론: 보물을 집어 가는 비행 기계
    if (b.gun) { drawGunner(b, x, y); continue; }
    cast(x, y, 7, 6, 8, p => {
      const on = b.awake, sp = Math.abs(Math.sin(tick * .9 + b.x)); for (const q of [-1, 1]) { const X = 3.5 + q * 4.8; if (on) p.el('rgba(200,220,240,.35)', X, -.4, 3 * (.4 + sp * .6), .5).el('#aab4cc', X, -.4, 3 * sp * .5 + .3, .25); else p.seg('#6a738a', .5, X, -.2, X + q * .5, 3.4); p.seg('#4c5368', .9, 3.5 + q * 1.8, 2, X, .6).bx('#c8954a', X - .6, -.2, 1.2, 1.2, .2); }
      p.sh(p.lg(0, 0, 0, 6, '#8a93aa', '#3a4054', '#141824'), 'M1 1.4L2.4 .2H4.6L6 1.4L5.4 4.2L3.5 5.2L1.6 4.2Z').el('#07080e', 3.5, 2.5, 1.35).el(on ? '#ffb43c' : '#4a3418', 3.5, 2.5, .9, on ? .9 : .25); if (on) p.el('#fff4d0', 3.5, 2.5, .35); p.ln('#aab4cc', .5, `M2.4 4.8L${1.6 - (on ? .5 : 0)} 6.4L2.6 7M4.6 4.8L${5.4 + (on ? .5 : 0)} 6.4L4.4 7`);
    }, { hit: b.hit });
  } if (tick % 90 < 60) for (const s of slimes) if (!s.awake && !s.spider && s.x > ox && s.x < ox + VW && s.y > oy && s.y < oy + VH) snore(s.x - ox + 9 + (tick % 90) * .05, s.y - oy - 6 - (tick % 90) * .12, (tick % 90) / 60);
}
// 무장 드론: 어두운 장갑과 붉은 렌즈 하나, 겨누는 총신
function drawGunner(b, x, y) {
  const a = b.gun === 2 ? b.aim : Math.atan2(b.vy, b.vx || .01), sp = Math.sin(tick * .9 + b.x), hot = b.gun === 2;
  cast(x - 3, y - 2, 13, 10, 10, (p, q) => {
    for (const s of [-1, 1]) p.seg('#2a2f3e', 1.5, 6.5 + s * 2, 4, 6.5 + s * 7, 1.4).el('rgba(210,225,245,.3)', 6.5 + s * 7, .2, 4.6 * Math.abs(sp) + .6, .6).bx('#c0301e', 6.5 + s * 7 - .8, .4, 1.6, 1.8, .3);
    q.save(); q.translate(6.5, 6.4); q.rotate(a); p.bx('#0b0d14', 1, -1.3, 7.6, 2.6, .5).bx(p.lg(0, -1, 0, 1, '#8a93aa', '#2a2f3e'), 1, -.9, 7, 1.8, .3).bx(hot ? '#ffd0b0' : '#5c1210', 7.4, -.9, 1, 1.8, .2); q.restore();
    p.sh(p.lg(0, 0, 0, 10, '#6a7288', '#262b3a', '#0c0e16'), 'M1.6 3.6L4 .8H9L11.4 3.6L10 8L6.5 10L3 8Z').ln('rgba(200,215,240,.55)', .5, 'M2.4 3.5L4.4 1.4H8.6').el('#07080e', 6.5, 4.8, 2.3).el(p.rg(6.5, 4.8, 1.8, '#ffffff', '#ff4a30', '#7a1410'), 6.5, 4.8, 1.6 + (hot ? .3 : 0));
  }, { hit: b.hit });
}
// 혼자 쓰러질 때는 짐이 아니라 사람 모습 그대로 나가떨어진다. 더듬는 손에 쥐이면 그 손의 방향으로 들린다
function drawFallen(ox, oy) {
  if (!dying() || mode === 'title') return; const b = P.body, x = b.x + 5.5 - ox, y = b.y + 3.5 - oy, held1 = b.by && b.by.on; vg.save();
  const turn = held1 ? b.by.a + 1.57 + Math.sin(tick * .5) * .25 : b.ang - P.face * 1.5; vg.translate(x, y - Math.max(0, Math.cos(turn)) * 2); vg.rotate(turn); vg.translate(-(P.x + 3 - ox), -(P.y + 5.5 - oy)); drawPlayer(ox, oy); vg.restore();
}

// ---------- 문, 창문, 폭탄 ----------
bake('window', 34, 46, 2, (p, q) => { const d = 'M4 44V15A13 13 0 0 1 30 15V44Z'; p.sh(p.lg(0, 0, 34, 0, '#8a7e90', '#5a5068', '#3a3248'), 'M1 44V15A16 16 0 0 1 33 15V44Z').sh(p.lg(0, 4, 0, 44, '#f4ffe8', '#a8cfc4', '#4a7a88'), d); q.save(); q.clip(path(d)); p.el('rgba(255,255,240,.9)', 11, 13, 5).sh('rgba(20,40,60,.55)', 'M0 46V34H6V29L9 26L12 29V33H18V27H24V32L28 30V46Z'); for (let k = 0; k < 5; k++) p.bx('#ffe9a0', 7 + k * 4.6, 36 + k % 2 * 3, 1.2, 1.8); q.restore(); p.ln('#2a2238', 1.3, 'M17 2V44M4 24H30').ln('#2a2238', .8, 'M4 15H30M10.5 15V44M23.5 15V44').bx(p.lg(0, 42, 0, 46, '#a89aac', '#4a4058'), -1, 42.6, 36, 3.2, .8).ln('#e8c890', .9, 'M25 8C26 20 24 30 25.5 45').ln('#a87a40', .3, 'M25 12l1 .6M25.2 18l1 .6M24.8 24l1 .6M24.8 30l1 .6M25 36l1 .6'); });
for (const quiet of [0, 1]) bake('lift' + quiet, 48, 60, 2, (p, q) => {
  const [hi, md, lo, glow] = quiet ? ['#f0f6ff', '#9fb8e8', '#46568e', '#cfe4ff'] : ['#fff0c0', '#e9a04c', '#8a3c20', '#ffd890'], m1 = p.lg(4, 0, 44, 0, hi, md, lo); p.sh('#241a34', 'M4 58V24A20 20 0 0 1 44 24V58H38.6V24A14.6 14.6 0 0 0 9.4 24V58Z').sh(m1, 'M5 58V24A19 19 0 0 1 43 24V58H39V24A15 15 0 0 0 9 24V58Z');
  p.sh(p.lg(0, 9, 0, 24, '#3a3340', '#1d1924'), 'M9 24A15 15 0 0 1 39 24Z').bx(p.lg(0, 22.6, 0, 25, hi, lo), 9, 22.8, 30, 2.2);
  for (let k = 0; k < 9; k++) { const a = Math.PI * (1 + k / 8); p.el(lo, 24 + Math.cos(a) * 17, 24 + Math.sin(a) * 17, .6); } for (const y of [30, 38, 46, 54]) p.el(lo, 7, y, .5).el(lo, 41, y, .5); p.bx(m1, 3, 55, 42, 3.4, .8).bx(lo, 3, 57.2, 42, 1).ln(hi, .5, 'M7 55V24A17 17 0 0 1 24 7');
  for (const s of [-1, 1]) { const X = 24 + s * 21.4; p.ln(INK, 1.2, `M${24 + s * 18} 24Q${X} 21 ${X} 25`).ln(md, .5, `M${24 + s * 18} 24Q${X} 21 ${X} 25`).sh('#3a2c30', `M${X - 2.4} 27L${X} 24.4L${X + 2.4} 27Z`).bx(glow, X - 1.7, 27, 3.4, 5.2, .6).bx('#fff', X - .8, 28, 1.6, 3.2, .5).bx('#3a2c30', X - 2.2, 32, 4.4, 1, .3).seg('#3a2c30', .3, X, 27, X, 32); }
  if (quiet) p.bx('#14131c', 20.8, .8, 6.4, 8.6, 1.4).bx('#c8954a', 21.2, 1.2, 5.6, 7.8, 1.2).bx('#cf5a4e', 22, 2.6, 4, 5, .4).bx('rgba(255,240,220,.7)', 22.6, 3.2, .9, 3.8, .3); else p.el(p.rg(23, 4, 4.4, '#fff6c0', '#ffce4a', '#a8641a'), 24, 5.2, 3.7).ln('#8a4a12', .5, 'M24 3v4.4M22.8 4.2h2M23.2 6.2h2');
});
function drawDoors(ox, oy) {
  let x = start.x - ox, y = start.y - oy; if (x > -40 && x < VW + 40 && y > -10 && y < VH + 200) { if (depth) drawLanding(x, y); else { const c = SPR.window; vg.drawImage(c, x - 19, y - 47, c.width / RES, c.height / RES); } }
  for (const e of exits) { x = e.x - ox; y = e.y - oy; if (x > -40 && y > -10 && x < VW + 40 && y < VH + 70) drawLift(x, y, e); }
}
// 보물 값이 깎인 만큼 금이 간다
function drawLoot(ox, oy) {
  for (const o of loot) {
    if (o === P.body && dying()) continue; const x = o.x - ox, y = o.y - oy, w = o.k.w, h = o.k.h; if (x < -20 || y < -24 || x > VW + 20 || y > VH + 20) continue; vg.save(); if (Math.abs(o.ang) > .06) { vg.translate(x + w / 2, y + h / 2); vg.rotate(o.ang); vg.translate(-x - w / 2, -y - h / 2); } lay((o.hit > 19 ? WHITE : SPR)[o.name], x, y);
    const n = Math.floor((1 - o.v / o.full) * 6); for (let k = 0; k < n; k++) { const a = x + 1.4 + (k * 5) % (w - 3), b = y + 2 + (k * 7) % Math.max(1, h - 4); brush.seg('#1d1626', .4, a, b, a + .9, b + 1, a + .3, b + 1.8, a + 1.2, b + 2.8); } vg.restore();
    if (tick % 90 < 14 && !o.moved) { const q = Math.sin(tick % 90 / 14 * 3.14) * 2.6, a = x + w - 1.5, b = y + 1.5; brush.seg('#fff', .5, a - q, b, a + q, b).seg('#fff', .5, a, b - q, a, b + q); }
  }
}
