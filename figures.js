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
const tmpA = sheet(400, 400), tmpB = sheet(400, 400);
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
  if (o.hit) { q.globalCompositeOperation = 'source-in'; q.fillStyle = '#fff'; q.fillRect(0, 0, cw, ch); } gild(c, q, cw, ch, o.line == null ? 1.8 : o.line, o.hit ? 0 : 1);
  vg.save(); vg.translate(x, y); if (o.flip) { vg.translate(w, 0); vg.scale(-1, 1); } if (o.rot) { vg.translate(o.ax || 0, o.ay || 0); vg.rotate(o.rot); vg.translate(-(o.ax || 0), -(o.ay || 0)); } vg.drawImage(c, 0, 0, cw, ch, -pad, -pad, w + pad * 2, h + pad * 2); vg.restore();
}
// 작은 글자 그림을 네 배로 매끈하게 키운다
function smooth(rows) {
  let a = rows.map(r => [...r].map(c => c === '.' ? '' : PAL[c]));
  for (let n = 0; n < 2; n++) { const H1 = a.length, W1 = a[0].length, at = (x, y) => a[y] && a[y][x] || '', o = Array.from({ length: H1 * 2 }, () => Array(W1 * 2)); for (let y = 0; y < H1; y++) for (let x = 0; x < W1; x++) { const P0 = at(x, y), A = at(x, y - 1), B = at(x + 1, y), C = at(x - 1, y), D = at(x, y + 1); o[y * 2][x * 2] = C === A && C !== D && A !== B ? A : P0; o[y * 2][x * 2 + 1] = A === B && A !== C && B !== D ? B : P0; o[y * 2 + 1][x * 2] = D === C && D !== B && C !== A ? C : P0; o[y * 2 + 1][x * 2 + 1] = B === D && B !== A && D !== C ? D : P0; } a = o; }
  return (_, q) => { a.forEach((r, y) => r.forEach((c, x) => { if (c) { q.fillStyle = c; q.fillRect(x / 4, y / 4, .26, .26); } })); };
}
for (const n in ART) bake(n, ART[n][0].length, ART[n].length, 1, smooth(ART[n]), 1.8, .8);

// ---------- 보물 ----------
bake('vase', 8, 10, 1, p => { const b = p.lg(0, 0, 8, 0, '#eaf4ff', '#ffffff', '#a9c4e6'); p.sh(b, 'M2.6 1.6C2.4 3 .3 3.8 .3 6C.3 8.4 2.2 9.8 4 9.8C5.8 9.8 7.7 8.4 7.7 6C7.7 3.8 5.6 3 5.4 1.6Z').bx('#e9b04c', 2, .3, 4, 1.4, .6).ln('#2b62b8', .5, 'M.6 5Q4 6.4 7.4 5M.9 7.6Q4 8.9 7.1 7.6').el('#2b62b8', 4, 6.6, 1.35).el('#eaf4ff', 4.5, 6.3, 1).ln('#4a8ae0', .4, 'M1.6 6.8l.8 .4M6.4 7.2l.6 -.5M2.8 3.4h2.4').bx('#e9b04c', 2.4, 9.2, 3.2, .7, .3); });
bake('crown', 10, 7, 1, p => { const g1 = p.lg(0, 0, 10, 6, '#fff0a0', '#ffce4a', '#c07a1e'); p.sh('#8e2438', 'M1.4 5Q5 .4 8.6 5Z').sh(g1, 'M.4 6.8L.1 1.6L2.5 3.8L5 .4L7.5 3.8L9.9 1.6L9.6 6.8Z').bx('#b8741e', .5, 5.2, 9, .5).el('#e8344c', 5, 4.1, .95, 1.1).el('#ffb0bc', 4.7, 3.7, .35).el('#4ac0ff', 2.3, 4.7, .6).el('#4ac0ff', 7.7, 4.7, .6).el('#fff6cc', .3, 1.4, .5).el('#fff6cc', 9.7, 1.4, .5).el('#fff6cc', 5, .4, .55); });
bake('chest', 14, 10, 1, p => { const w = p.lg(0, 0, 0, 10, '#b0723c', '#7c4722', '#4c2814'); p.bx(w, .3, 3.6, 13.4, 6.2, .6).sh(p.lg(0, 0, 0, 4, '#c98a4c', '#8a5228'), 'M.3 4.4C.3 1.2 2 .3 4 .3H10C12 .3 13.7 1.2 13.7 4.4Z'); for (const y of [6, 7.9]) p.bx('rgba(30,12,8,.5)', .5, y, 13, .3); for (const x of [2, 11]) p.bx(p.lg(x, 0, x + 1.4, 0, '#ffe08a', '#b8741e'), x, .5, 1.3, 9.2, .2).el('#7a4a12', x + .65, 2, .25).el('#7a4a12', x + .65, 8, .25); p.bx('#ffce4a', .3, 4, 13.4, .9).bx(p.lg(0, 3, 0, 7, '#fff0a0', '#c98a22'), 5.5, 3.4, 3, 3.2, .6).el('#2a1408', 7, 4.7, .5).bx('#2a1408', 6.8, 4.9, .4, 1); });
bake('sun', 9, 9, 1, (p, q) => { for (let k = 0; k < 12; k++) { q.save(); q.translate(4.5, 4.5); q.rotate(k * .5236); p.sh(k & 1 ? '#e8902a' : '#ffd24a', k & 1 ? 'M-.7 -2.6L0 -3.9L.7 -2.6Z' : 'M-.8 -2.6L0 -4.7L.8 -2.6Z'); q.restore(); } p.el('#b8641a', 4.5, 4.5, 3).el(p.rg(3.9, 3.8, 3, '#fff8d0', '#ffd24a', '#e8902a'), 4.5, 4.5, 2.6).ln('#8a4210', .4, 'M3 4.1q.5 .5 1 0M5 4.1q.5 .5 1 0M3.6 5.6q.9 .7 1.8 0'); });
bake('skull', 10, 9, 1, p => { const c = p.lg(1, 0, 9, 9, '#eaffff', '#8fe8f8', '#3a9cc4'); p.sh(c, 'M5 .2C8.3 .2 9.8 2.2 9.8 4.4C9.8 5.9 9 6.4 8.4 6.8L8.2 8.8H1.8L1.6 6.8C1 6.4 .2 5.9 .2 4.4C.2 2.2 1.7 .2 5 .2Z').el('#0d2a44', 3.1, 4.4, 1.35, 1.5).el('#0d2a44', 6.9, 4.4, 1.35, 1.5).el('#c77dff', 3.2, 4.7, .6).el('#c77dff', 6.8, 4.7, .6).sh('#0d2a44', 'M5 5.5L5.6 6.8H4.4Z').ln('#2a7a9c', .35, 'M3.4 7.4V8.7M5 7.4V8.7M6.6 7.4V8.7').ln('rgba(255,255,255,.85)', .5, 'M2 2.4Q3 1.1 4.6 1').ln('rgba(255,255,255,.4)', .3, 'M6 .9L7.2 2.4L9 3'); });
bake('idol', 9, 13, 1, p => { const c = p.lg(0, 0, 9, 13, '#fff0a0', '#f0b838', '#a8641a'); p.bx(c, 1.4, 11, 6.2, 1.8, .5).bx(c, 1.6, 6.2, 5.8, 5.4, 1.2).bx(c, .1, 6.8, 1.7, 3.8, .8).bx(c, 7.2, 6.8, 1.7, 3.8, .8).bx(c, 1, .5, 7, 5.9, 1.6).ln('#8a4a12', .35, 'M1.4 1.8H7.6M2 10H7M4.5 7V9.4').el('#fff6d0', 3, 3.2, .95, .75).el('#fff6d0', 6, 3.2, .95, .75).el('#e8344c', 3, 3.2, .45).el('#e8344c', 6, 3.2, .45).bx('#4a2008', 2.7, 4.7, 3.6, 1, .3).bx('#fff6d0', 3.2, 4.7, .6, .5).bx('#fff6d0', 5.2, 4.7, .6, .5).el('#4ad0a8', 4.5, 8.2, .8).el('#e8344c', 4.5, 1.2, .45); });
bake('egg', 11, 13, 1, p => { p.sh(p.rg(4, 5, 9, '#d8ffd8', '#6fe08a', '#1f8a52'), 'M5.5 .2C8.6 .2 10.8 5 10.8 8C10.8 11 8.4 12.8 5.5 12.8C2.6 12.8 .2 11 .2 8C.2 5 2.4 .2 5.5 .2Z'); for (const [x, y, r] of [[3, 8.8, 1.3], [7.4, 5, 1.2], [7.7, 9.9, 1], [4.5, 11.3, .7], [5.2, 6.6, .6]]) p.el('#8a4ad0', x, y, r, r * .85).el('#c79aff', x - r * .25, y - r * .25, r * .5, r * .4); p.ln('rgba(255,255,255,.8)', .7, 'M2.4 5.4Q3.2 2.9 4.6 2').ln('#ffe066', .35, 'M5.6 .8l-.5 1.4l.9 .7l-.4 1.3'); });
bake('moai', 14, 20, 1, p => { const c = p.lg(0, 0, 14, 20, '#b8bcc4', '#83889a', '#4a4e62'); p.sh(c, 'M2.6 .4H11.4L12.8 4L12.4 14.5L13.8 19.8H.2L1.6 14.5L1.2 4Z').sh('#4a4e62', 'M1.4 4.4H12.6L12.3 6.6H8.8L8.4 5.8H5.6L5.2 6.6H1.7Z').el('#161226', 3.7, 7.2, 1.5, .8).el('#161226', 10.3, 7.2, 1.5, .8).el('#9ff2ff', 3.9, 7.2, .4).el('#9ff2ff', 10.1, 7.2, .4).sh('#a4a8b4', 'M6 5.6H8L9.4 11.6H4.6Z').ln('#4a4e62', .5, 'M4.6 11.8H9.4').bx('#3a3e52', 3.8, 13.6, 6.4, 1.1, .5).ln('#a4a8b4', .5, 'M3.8 15.6H10.2'); for (const [x, y, r] of [[2.6, 17.8, 1.4], [11.6, 1.8, 1], [11.9, 16.4, .9], [3, 1.8, .7]]) p.el('rgba(98,140,82,.75)', x, y, r, r * .55); p.ln('rgba(22,18,38,.5)', .3, 'M11 9l-1.4 1.6l.8 1.2M2.4 11l.8 1.6l-.5 1'); });
bake('musicbox', 9, 8, 1, p => { p.bx(p.lg(0, 3, 0, 7, '#4a7ad8', '#22387e'), .4, 2.8, 8.2, 4.3, .6).bx('#ffce4a', .2, 2.4, 8.6, .8, .3).bx('#ffce4a', .2, 6.5, 8.6, .8, .3).el('#ffe9a0', 4.5, 4.9, 1.2).el('#4a7ad8', 5, 4.6, .95).ln('#ffce4a', .3, 'M1.6 4.9h.9M6.5 4.9h.9').el('#fff', 4.4, .9, .55).sh('#fff', 'M3.4 2.4L4.4 1.1L5.4 2.4Z').ln('#fff', .3, 'M3.3 1.2L5.6 .5').ln('#c98a22', .45, 'M8.7 4.6h.7v-1.2').bx('#b8741e', 1, 7.2, 1, .7).bx('#b8741e', 7, 7.2, 1, .7); });

// ---------- 가게 주인 ----------
// 너비 20칸, 키 K.h 칸. 눈은 K.eyes 자리에 따로 그린다
const FACE = {
  // 온실지기 두더지: 밀짚모자, 잎 앞치마, 분홍 발톱
  mole(p) { const fur = p.rg(8, 8, 11, '#9a6a48', '#6e4630', '#452a20'); p.sh(fur, 'M10 3C15.4 3 18 7 18 11C18 15 15 16.8 10 16.8C5 16.8 2 15 2 11C2 7 4.6 3 10 3Z'); for (let k = 0; k < 16; k++) p.seg('rgba(255,220,180,.13)', .25, 3 + k * .9, 5 + (k * 5) % 4, 3.2 + k * .9, 6.2 + (k * 5) % 4); p.sh(p.lg(0, 10, 0, 17, '#5fa06a', '#2c5e44'), 'M5.4 11.4Q10 13 14.6 11.4L15.6 16.6H4.4Z').ln('#8fd08a', .35, 'M5.4 11.4Q10 13 14.6 11.4').bx('#244c38', 7.6, 13.6, 4.8, 2.3, .5).ln('#8fd08a', .3, 'M9 13.6l-.4 -1.5M10.6 13.6l.6 -1.8').el('#8fe08a', 8.4, 11.9, .7, .35, -.5).el('#ffd24a', 11.3, 11.6, .55); p.el('#f0dcc0', 10, 9.6, 4.4, 2.3).el('#e9708a', 10, 8.6, 1.5, 1.05).el('#ffd0da', 9.6, 8.2, .5, .3).ln('#6e4630', .3, 'M10 9.8V10.8M8.6 11Q10 11.8 11.4 11').bx('#fff', 9.4, 10.6, .55, .9).bx('#fff', 10.1, 10.6, .55, .9); for (const s of [-1, 1]) { const x = 10 + s * 7.6; p.el('#f0a8a0', x, 13, 1.8, 1.7); for (const u of [-1, 0, 1]) p.seg('#fff0dc', .65, x + u * 1.05, 14, x + u * 1.35, 15.5); } const st = p.lg(0, -2, 0, 5, '#ffe9a0', '#d9a13c', '#9a6a22'); p.el(st, 10, 3.9, 9.4, 1.8).sh(st, 'M5.4 3.6C5.4 -.4 7.6 -1.8 10 -1.8C12.4 -1.8 14.6 -.4 14.6 3.6Z').sh('#c23a48', 'M5.4 2.2Q10 3.6 14.6 2.2V3.6Q10 5 5.4 3.6Z'); for (let k = 0; k < 9; k++) p.seg('rgba(120,70,20,.4)', .2, 6 + k, -.6 + Math.abs(k - 4) * .2, 5.7 + k * 1.08, 1.8); p.ln('#8a5a20', .25, 'M1.4 4.3Q10 6.2 18.6 4.3').el('#8fe08a', 15, 1.6, 1.3, .6, -.7).el('#5fa06a', 15.8, 2.7, 1, .5, .3); },
  // 고해 신부 부엉이: 주교관, 금실 영대
  owl(p) { const f = p.lg(0, 5, 0, 19, '#5b86d8', '#33529e', '#1f2f68'); p.sh(f, 'M10 5C15.2 4.4 17.4 6.6 17.4 11.4C17.4 16 15 18.4 10 18.4C5 18.4 2.6 16 2.6 11.4C2.6 6.6 4.8 4.4 10 5Z').sh('#33529e', 'M3.4 4.4L7 6.6L3.4 9.4ZM16.6 4.4L13 6.6L16.6 9.4Z'); for (let r = 0; r < 4; r++) for (let k = 0; k < 6 - (r > 2 ? 1 : 0); k++) p.ln('rgba(200,226,255,.42)', .32, `M${4.3 + k * 2.1 + (r & 1)} ${12.6 + r * 1.3}q.9 1.1 1.8 0`); for (const s of [-1, 1]) p.sh(p.lg(0, 8, 0, 17, '#2b468e', '#18254f'), s < 0 ? 'M3 8.6C.2 10 .4 15 2.4 17C3.8 15.4 4.6 12 3 8.6Z' : 'M17 8.6C19.8 10 19.6 15 17.6 17C16.2 15.4 15.4 12 17 8.6Z'); p.sh(p.lg(0, 11, 0, 18, '#ffe9a8', '#d9a13c'), 'M7.2 12L8.8 12.6V18H6.8ZM12.8 12L11.2 12.6V18H13.2Z').ln('#8a4a12', .3, 'M7.8 14.6v1.8M7 15.4h1.6M12.2 14.6v1.8M11.4 15.4h1.6'); for (const x of [6.5, 13.5]) p.el('#e8f2ff', x, 9.4, 3.2, 3).el('#a9c4ee', x, 9.4, 2.7, 2.5).el('#dcecff', x, 9.4, 2.2, 2); p.sh('#ffb83c', 'M10 9.6L11.2 11L10 13L8.8 11Z').ln('#ffe9a8', .3, 'M10 10V12'); p.sh(p.lg(0, -3, 0, 5, '#fffaf0', '#d8c8e8'), 'M6 5.2C5.4 1.4 8 -.8 10 -3C12 -.8 14.6 1.4 14 5.2Q10 4 6 5.2Z').ln('#e9b04c', .6, 'M6.1 4.6Q10 3.4 13.9 4.6M10 -2.4V3.6').el('#e8344c', 10, 1.2, .8).el('#ffc0cc', 9.8, 1, .3); for (const x of [7, 12]) for (const u of [0, .8, 1.6]) p.seg('#ffb83c', .5, x + u - .3, 18, x + u - .3, 18.9); },
  // 전당포 고양이: 붉은 하오리, 방울 목줄
  cat(p) { const f = p.rg(8, 5, 12, '#9a62c8', '#6a3a96', '#3e2060'); p.ln('#6a3a96', 1.7, 'M16.4 15C20.6 14.6 20.8 10.6 18.6 9.4'); p.sh(f, 'M2.6 4.2L3 -1L7 2.2ZM17.4 4.2L17 -1L13 2.2Z').sh('#f08ab4', 'M3.5 2.8L3.7 .8L5.5 2.4ZM16.5 2.8L16.3 .8L14.5 2.4Z').sh(p.lg(0, 9, 0, 17, '#d8404c', '#7e1c30'), 'M5 9.4H15C17.6 11 18 14.6 17.4 16.8H2.6C2 14.6 2.4 11 5 9.4Z').sh('#f3e3c3', 'M7.6 9.6L10 13.4L12.4 9.6L11.6 9.2L10 11.6L8.4 9.2Z').ln('#ffce6a', .5, 'M7.2 9.8L10 14V16.6M12.8 9.8L10 14').el('#ffd8a0', 5.2, 13.6, 1.1).ln('#c23a48', .3, 'M4.6 13.6h1.2M5.2 13v1.2').el('#ffd8a0', 14.8, 13.6, 1.1).ln('#c23a48', .3, 'M14.2 13.6h1.2M14.8 13v1.2').el(f, 10, 5.6, 7.8, 5).el('#8a52b8', 10, 3, 4, 1.6); p.ln('#3e2060', .5, 'M10 .9V2.6M8.4 1.2V2.5M11.6 1.2V2.5').el('#f8ecff', 8.8, 8.2, 1.7, 1.2).el('#f8ecff', 11.2, 8.2, 1.7, 1.2).sh('#ff8ab0', 'M9.2 7H10.8L10 7.9Z').ln('#3e2060', .25, 'M10 7.9V8.6M8.8 8.9Q9.6 9.3 10 8.6Q10.4 9.3 11.2 8.9').ln('rgba(255,255,255,.75)', .2, 'M6.6 7.8L1.4 7M6.6 8.4L1.6 8.9M13.4 7.8L18.6 7M13.4 8.4L18.4 8.9').bx('#ffce4a', 6.4, 9.9, 7.2, .7, .3).el(p.rg(9.7, 10.8, 1.2, '#fff6c0', '#ffce4a', '#b8741e'), 10, 11.1, 1.15).bx('#5c3410', 9.4, 11.2, 1.2, .3); for (const x of [4.6, 15.4]) p.el('#f8ecff', x, 16.2, 1.7, 1.1).ln('#b89ac8', .2, `M${x - .5} 16v.8M${x + .5} 16v.8`); },
  // 화부 로봇: 무쇠 화덕 배, 굴뚝, 압력계
  stove(p) { const s = p.lg(3, 0, 17, 0, '#8d8c9c', '#5a596a', '#2e2d3a'), r = p.lg(0, 0, 20, 0, '#b0705a', '#6e3a30', '#3c1e1c'); p.bx(s, 4.4, -3.6, 2.6, 5.6, .5).bx('#a8a6b4', 4, -4.2, 3.4, 1.1, .4).el('#ff8a3c', 5.7, -3.7, 1, .3).bx(s, 13.4, -1.2, 1.6, 3).el('#ff5a3c', 14.2, -1.4, 1).bx(s, 3, 1.4, 14, 7.4, 2.2).bx('#14101c', 4.2, 3.4, 11.6, 4, 1.2); for (const x of [4.4, 7, 13, 15.6]) p.el('#c8c6d0', x, 2.4, .32); p.bx(s, 7, 8.4, 6, 1.4).bx(r, 3.4, 9.2, 13.2, 7, 1.6).bx('#1c0c0e', 5.4, 10.2, 9.2, 4.8, .8).el(p.rg(10, 13.6, 5, '#fff2b0', '#ff9a3c', 'rgba(200,40,20,.2)'), 10, 13, 4.3, 2.1).sh('#fff2b0', 'M7.4 15Q7 13 8.4 11.8Q8.6 13 9.4 13Q9.4 11.4 10.6 10.8Q10.6 12.6 12 13Q12.8 13.8 12.2 15Z'); for (let k = 0; k < 5; k++) p.bx('#3a2a2c', 5.8 + k * 1.95, 10.2, .5, 4.8); for (const x of [4.4, 15.6]) for (const y of [10, 12.6, 15.2]) p.el('#e0b090', x, y, .35); for (const q of [-1, 1]) { const x = 10 + q * 8.3; p.ln('#5a596a', 1.6, `M${10 + q * 6.6} 10.4L${x} 11.6V13.4`).el('#8d8c9c', x, 11.2, 1.3).sh('#b0705a', `M${x - 1.7} 13.2H${x + 1.7}L${x + 1.2} 15.8H${x + .3}V14.6H${x - .3}V15.8H${x - 1.2}Z`); } p.bx('#4a4858', 4.6, 16.2, 3.8, 1.8, .5).bx('#4a4858', 11.6, 16.2, 3.8, 1.8, .5).el('#f3e3c3', 16.4, 8.6, 1.3).seg('#c23a48', .35, 16.4, 8.6, 17.2, 7.9); },
  // 달 아기: 레이스 보닛, 별 포대기, 고무젖꼭지
  baby(p, q) { for (let k = 0; k < 15; k++) { const a = Math.PI * (.95 + k / 14 * 1.1); p.el('#fff4fa', 10 + Math.cos(a) * 8.4, 7 + Math.sin(a) * 7.6, 1.35); } p.sh(p.rg(8, 4, 12, '#ffe0f0', '#e8a0c8', '#a85a90'), 'M10 -.6C15.6 -.6 18.4 3 18.4 7.4C18.4 10 16.8 12 15 12.6H5C3.2 12 1.6 10 1.6 7.4C1.6 3 4.4 -.6 10 -.6Z'); p.el(p.rg(8, 5, 9, '#fff8d8', '#ffe9a8', '#e8b860'), 10, 6.9, 6.7, 5.9).ln('#e0a850', .5, 'M9.4 1.6Q11.4 1.4 11 3Q10.4 3.8 9.8 3').el('rgba(255,120,130,.55)', 5.6, 8.9, 1.3, .8).el('rgba(255,120,130,.55)', 14.4, 8.9, 1.3, .8); for (const [x, y, r] of [[13.6, 4, .8], [6.4, 3.8, .6], [12.6, 10.8, .6]]) p.el('rgba(200,150,60,.3)', x, y, r); p.sh(p.lg(0, 11, 0, 17, '#d87ac0', '#7a3a8a'), 'M3.4 12.6Q10 15 16.6 12.6C19 14 18.8 16.2 17 16.9H3C1.2 16.2 1 14 3.4 12.6Z').ln('#ffd9ec', .4, 'M2.4 13.6Q10 17 17.6 13.6'); for (const [x, y] of [[5, 15.2], [9.2, 16], [14.6, 15]]) { q.save(); q.translate(x, y); p.sh('#ffe066', 'M0 -.9L.25 -.25L.9 0L.25 .25L0 .9L-.25 .25L-.9 0L-.25 -.25Z'); q.restore(); } p.el('#7ac8f0', 10, 9.9, 1.6, 1).el('#fff', 10, 9.9, .8).ln('#7ac8f0', .45, 'M9 10.8Q10 12.6 11 10.8').sh('#ff6a9a', 'M10 12.7L7.4 11.6V14.2ZM10 12.7L12.6 11.6V14.2Z').el('#ff9ac0', 10, 12.8, .8); },
  // 사서 문어: 외알 안경, 나비넥타이, 책과 깃펜
  octopus(p) { const s = p.rg(7.6, 3, 13, '#ff8a6a', '#dc4438', '#7e1c2c'); for (const [d, w] of [['M4.4 10C1.6 11 -.6 12.6 .6 14.6C1.4 15.6 2.8 15 2.4 13.9', 2.1], ['M15.6 10C18.4 11 20.6 12.6 19.4 14.6C18.6 15.6 17.2 15 17.6 13.9', 2.1], ['M6.4 11C5 13 3.6 14.6 5 15.7', 2.3], ['M13.6 11C15 13 16.4 14.6 15 15.7', 2.3], ['M9 11C8.6 13.4 7.6 15 8.8 15.8', 2.2], ['M11 11C11.4 13.4 12.4 15 11.2 15.8', 2.2]]) p.ln('#b8342f', w, d).ln('#e8604c', w * .45, d); for (const [x, y] of [[1, 13.4], [1.9, 14.7], [19, 13.4], [18.1, 14.7], [4.6, 14.4], [15.4, 14.4], [8.2, 14.2], [11.8, 14.2]]) p.el('#ffc8b0', x, y, .42).el('#b8342f', x, y, .16); p.sh(s, 'M10 -.4C15.6 -.4 18.4 3.4 18.2 7.4C18 10 16.6 12.2 14.4 12.4H5.6C3.4 12.2 2 10 1.8 7.4C1.6 3.4 4.4 -.4 10 -.4Z'); for (const [x, y, r] of [[5.4, 2.4, 1], [8, 1.2, .6], [14.8, 2.6, .8], [12.8, 1.2, .5], [16.4, 5, .5]]) p.el('rgba(255,190,150,.55)', x, y, r, r * .75); p.ln('#6e1826', .4, 'M8 10.4Q10 11.4 12 10.4').sh('#2f6a5a', 'M10 12.4L6.6 11V14.2ZM10 12.4L13.4 11V14.2Z').el('#5fc0a0', 10, 12.5, .85).ln('#e9c06a', .4, 'M15.6 9.4Q17 11.4 15.6 13').bx('#f3e3c3', .2, 10.6, 3.4, 2.4, .3).bx('#8e3b3b', 0, 10.3, 3.8, .6, .2).bx('#8e3b3b', 0, 12.7, 3.8, .6, .2).ln('#fff6e0', .7, 'M18.8 13L20.6 8.4').ln('#e9c06a', .3, 'M18.7 13.4L19 12.6'); }
};
for (const K of KEEPERS) bake(K.id, 20, K.h, 6, FACE[K.id]);
// 주인 한 명. mood: sleep, warn, open, angry. look 은 눈동자가 향하는 쪽(-1~1)
function drawBoss(K, x, y, mood, look, hit) {
  lay((hit ? WHITE : SPR)[K.id], x, y); if (hit) return; const p = brush, col = css(K.color), pale = K.id === 'stove';
  vg.save(); vg.translate(x, y);
  for (const [a, b, w, h] of K.eyes) {
    const cx = a + w / 2, cy = b + h / 2, rx = w / 2, ry = h / 2 + .2;
    if (mood === 'sleep') { if (pale) p.bx('rgba(255,122,60,.35)', a, cy - .7, w, 1.4, .7).bx('#ff9a4c', a, cy - .25, w, .5, .2); else p.ln('#1d1226', .6, `M${a + .2} ${cy - .2}Q${cx} ${cy + 1.5} ${a + w - .2} ${cy - .2}`).ln('#1d1226', .35, `M${a + .7} ${cy + .5}l-.4 .7M${cx} ${cy + .8}v.8M${a + w - .7} ${cy + .5}l.4 .7`); continue; }
    const mad = mood === 'angry', u = look * rx * .4;
    if (pale) { p.bx(mad ? col : '#ffb060', a, b, w, h, 1.2).bx('#fff', cx + look * w * .28 - 1.1, b + .4, 2.2, h - .8, .8); if (mad) p.sh('#14101c', `M${a - .4} ${b - .6}H${a + w + .4}L${cx} ${b + 1.3}Z`); continue; }
    p.el('#1d1226', cx, cy, rx + .45, ry + .45).el(mad ? col : '#fffaf0', cx, cy, rx, ry).el(mad ? '#fff' : '#2a1430', cx + u, cy + .1, mad ? .7 : .95, mad ? 1.1 : 1.15); if (!mad) p.el('#fff', cx + u - .35, cy - .4, .35);
    if (mood === 'warn') p.sh('#1d1226', `M${a - .5} ${b - .8}H${a + w + .5}V${cy + .2}Q${cx} ${cy + .9} ${a - .5} ${cy + .2}Z`);
    if (mad) { const s = cx < 10 ? 1 : -1; p.seg('#1d1226', 1, cx - s * (rx + .6), b - 1.2, cx + s * (rx + .3), b + .5); }
  }
  if (K.id === 'octopus') p.ln('#e9c06a', .45, 'M15.6 7.4A2.6 2.5 0 1 1 15.59 7.3').ln('rgba(255,255,255,.7)', .3, 'M11.6 6.3l1 -.9');
  if (K.id === 'mole' && mood !== 'angry') p.ln('#e9c06a', .4, 'M9.2 7.5A2.2 2 0 1 1 9.19 7.4M14.2 7.5A2.2 2 0 1 1 14.19 7.4M9.2 7.4Q9.6 6.9 9.9 7.4');
  vg.restore();
}
const brush = pen(() => vg);
function snore(x, y, q) { vg.globalAlpha = 1 - q; brush.ln('#fff', .7, `M${x} ${y}h${2.2 + q * 1.6}l${-2.2 - q * 1.6} ${2.4 + q * 1.6}h${2.2 + q * 1.6}`); vg.globalAlpha = 1; }
// 잠든 것들은 모두 잠옷 모자를 쓰고 있다
const capOf = c => SPR['cap' + c] || bake('cap' + c, 12, 7, 1, p => { p.sh(p.lg(0, 0, 0, 7, c, '#2a1430'), 'M1 5.6C1.2 2 4 .4 7 .8C9.6 1.2 10.8 3 10.7 5.2L9.6 5.4C9.2 4 8.6 3.6 7.8 4L9 5.8Z').bx('#fff4e4', .4, 5, 8.8, 1.7, .8).el('#fff4e4', 10.4, 5.6, 1.15); }, 1.4);
function nightcap(x, y, c) { lay(capOf(c), x - .6, y - 5); }

// ---------- 도둑 ----------
// 도자기 가면을 쓴 밤 배달부. 큰 두건, 허리 등불, 등에 멘 놋쇠 분사통, 붉은 목도리
// 옷차림: 옷, 두건, 테두리, 목도리 [바탕, 밝은 결, 술]. 세트를 모으면 세트 색이 되지만, 둘이 할 때는 두건과 목도리가 그대로라 서로를 알아본다
const LOOKS = [
  { suit: '#232a58', hood: '#3d4a90', trim: '#8fa0f0', scarf: ['#c8283e', '#f0586a', '#ffd8b0'] },
  { suit: '#4e2f22', hood: '#a8643a', trim: '#ffc890', scarf: ['#1f9e94', '#6ae8d0', '#eafff4'] }
];
LOOKS.forEach((L, n) => bake('mate' + n, 11, 7, 1, p => p.sh(p.lg(0, 0, 0, 7, L.trim, L.hood, L.suit), 'M.4 6.8C-.2 4 1.4 1.6 4.4 1.2C7.6 .6 10.4 2.4 10.7 6.8Z').sh(L.scarf[0], 'M5.4 1.6L7.2 1.4L6.8 6.8H5Z').ln(L.scarf[1], .4, 'M6 1.8L5.7 6.6').el('#0a0818', 8.7, 4.6, 2, 2.1).el('#fbf1de', 8.9, 4.8, 1.6, 1.7).ln('#1a1230', .4, 'M7.9 4.3l.7 .7M8.6 4.3l-.7 .7M9.3 4.3l.7 .7M10 4.3l-.7 .7').bx('#2a2038', .2, 5.4, 2, 1.5, .4), 1.4));
function drawPlayer(ox, oy) {
  if (P.inv > 12 && tick % 8 < 3) return;
  const x = P.x - ox, y = P.y - oy, f = P.face, { gx, gy, ax, ay } = aim(), p = brush, run = P.ground && Math.abs(P.vx) > .3, sw = run ? Math.sin(P.step * .63) : 0, bob = run ? Math.abs(Math.cos(P.step * .63)) * .6 : Math.sin(tick * .05) * .2;
  if (P.held) { const hx = P.held.x + P.held.k.w / 2 - ox, hy = P.held.y + P.held.k.h / 2 - oy, a = gx - ox + ax * 12, b = gy - oy + 2.5 + ay * 12, l = Math.hypot(hx - a, hy - b) || 1; for (const [c, w, z] of [['rgba(80,200,255,.35)', 2.4, 0], ['#8ff5ff', .7, 0], ['#ffffff', .35, 1.6]]) { vg.strokeStyle = c; vg.lineWidth = w; vg.beginPath(); for (let k = 0; k <= l; k += 2) { const u = k / l, v = Math.sin(k * .5 - tick * .5 + z) * 1.7 * Math.sin(u * 3.14); vg.lineTo(a + (hx - a) * u - ay * v, b + (hy - b) * u + ax * v); } vg.stroke(); } } // 끄는 줄
  const L0 = LOOKS[P.look], [red, pale, fringe] = L0.scarf, [suit, hood0, trim] = full('boom') ? ['#8e2f3e', '#c84a52', '#ffb48a'] : full('mole') ? ['#5c3e2a', '#8f6846', '#e0b87a'] : full('bat') ? ['#432c74', '#6f4fb0', '#c8a8ff'] : full('cat') ? ['#23544e', '#3f8a80', '#a8f0d8'] : [L0.suit, L0.hood, L0.trim], hood = team.length > 1 ? L0.hood : hood0;
  const dug = P.grind > 0 ? clamp(Math.atan2(ay, ax * f), -1.2, 1.2) : 0;
  // 목도리: 뒤에서 휘날린다
  const nk = P.scarf; nk[0].x = P.x + 3 - f * 1.4; nk[0].y = P.y + 4.4; for (let k = 1; k < nk.length; k++) { const a = nk[k], q = nk[k - 1]; if (Math.hypot(a.x - q.x, a.y - q.y) > 60) { a.x = q.x; a.y = q.y; } a.x += -P.vx * .1 - f * .34; a.y += .1 + Math.sin(tick * .11 - k * .7) * .2; const D = Math.hypot(a.x - q.x, a.y - q.y) || 1; if (D > 1.45) { a.x = q.x + (a.x - q.x) / D * 1.45; a.y = q.y + (a.y - q.y) / D * 1.45; } }
  const tail = (c, w0, w1, dy = 0) => { for (let k = nk.length - 1; k > 0; k--) p.seg(c, w0 + (w1 - w0) * k / nk.length, nk[k].x - ox, nk[k].y - oy + dy, nk[k - 1].x - ox, nk[k - 1].y - oy + dy); }; tail(INK, 3, 3.6); tail(red, 2.1, 2.7); tail(pale, .7, .8, -.6); for (const k of [9, 10]) p.seg(fringe, .5, nk[k].x - ox, nk[k].y - oy - 1, nk[k].x - ox, nk[k].y - oy + 1);
  if (P.jet) { const L = 3 + R() * 3; vg.save(); vg.translate(x + 3 - f * 3.4, y + 9); p.sh('#ff7a2c', `M-1.5 0L0 ${L + 2}L1.5 0Z`).sh('#ffe9a0', `M-.8 0L0 ${L}L.8 0Z`); vg.restore(); }
  cast(x, y - bob, 6, 11, 11, (q, c) => {
    if (dug) { c.translate(3, 5); c.rotate(dug); c.translate(-3, -5); }
    if (has('cape')) { const w = Math.sin(tick * .2) * .8 + Math.abs(P.vx); q.sh(q.lg(-6, 0, 3, 0, '#5a1f72', '#a048b8'), `M2 3C-2 4 ${-4.5 - w} 7 ${-5.5 - w} 11.4Q${-2 - w} 10 1 11.2Z`).ln('#ffce6a', .4, `M${-5.5 - w} 11.4Q${-2 - w} 10 1 11.2`); }
    if (has('wings')) { const w = P.jet && tick & 4 ? -3 : 0; q.sh('#7a4ac0', `M0 4C-3 ${1 + w} -7 ${1 + w} -9 ${3 + w}C-7.4 ${3.8 + w} -7.6 5 -7 ${6.4 + w}C-5.6 5.4 -4.6 6 -4 ${7.6 + w}C-3 6.4 -1 6.6 0 7Z`).ln('#c8a8ff', .35, `M0 4.6L-8 ${3.2 + w}M-.4 5.4L-6.6 ${6 + w}`); }
    // 분사통
    q.bx(q.lg(-3.6, 0, 0, 0, '#f0c070', '#b8742c', '#6e3e18'), -3.4, 3.2, 3.2, 5.8, 1.3).bx('#6e3e18', -3.4, 5, 3.2, .5).bx('#6e3e18', -3.4, 7, 3.2, .5).ln('#d8a050', .6, 'M-1.8 3.2V1.8H.6').bx('#4a4860', -2.7, 8.8, 1.8, 1.1, .3); if (has('drum')) q.bx('#c23a48', -6.6, 2.6, 3, 6, .8).bx('#ffe08a', -6.8, 2.4, 3.4, .9, .3).bx('#ffe08a', -6.8, 7.9, 3.4, .9, .3);
    // 다리와 장화
    const boot = has('socks') ? '#f0e8d8' : '#2a2038'; for (const s of [-1, 1]) { const u = P.ground ? sw * s * 1.7 : s * .5 - P.vx * .3, v = P.ground ? Math.max(0, -Math.cos(P.step * .63) * s) * (run ? .9 : 0) : -.4; q.seg('#1a1a38', 1.5, 3 + s, 8, 3 + s + u * .6, 9.6 - v).sh(boot, `M${1.9 + s + u} ${9.2 - v}H${3.9 + s + u}V${10}H${5.1 + s + u}V${11.2 - v}H${1.9 + s + u}Z`).bx(trim, 1.8 + s + u, 9 - v, 2.2, .5, .2); }
    // 망토
    const k = -P.vx * f * .5, fl = P.ground ? 0 : clamp(P.vy * .5, -1, 1.2); q.sh(q.lg(0, 3, 0, 10, hood, suit, '#12122a'), `M.4 3.6H6.2C7 6 ${7.2 + k * .3} 8 ${7.3 + k} ${9.6 - fl}Q${5.4 + k} ${8.9 - fl} ${3.4 + k} ${9.9 - fl}Q${1 + k} ${9 - fl} ${-1.2 + k} ${9.8 - fl}C-.9 7 -.4 5 .4 3.6Z`).ln(trim, .4, `M${7.2 + k} ${9 - fl}Q${5.4 + k} ${8.3 - fl} ${3.4 + k} ${9.2 - fl}Q${1 + k} ${8.4 - fl} ${-1 + k} ${9.1 - fl}`).ln('rgba(0,0,0,.35)', .4, 'M2 5.4L1.2 8.4M4.8 5.4L5.3 8.2');
    q.bx('#7a4a2a', 0, 6.4, 6.6, .9, .3).bx('#ffce6a', 3, 6.2, 1.3, 1.3, .3).el(q.rg(6.2, 8, 1.4, '#fff8d8', '#ffc85a', '#a8641a'), 6.2, 8.1, .95, 1.15).bx('#4a3018', 5.6, 6.7, 1.2, .5, .2); if (has('cracker')) q.bx('#ff5d5d', -.6, 6, 1, 3, .3).bx('#fff', -.6, 7, 1, .6);
    // 두건
    const tip = Math.sin(tick * .09) * .5 - Math.abs(P.vx) * .4; if (full('cat')) q.sh(hood, 'M-.8 -3L-1.6 -8L2.6 -5ZM4 -5L7.6 -8L7.8 -3Z').sh('#a8f0d8', 'M-.4 -4.4L-.8 -6.4L1.2 -5ZM5.2 -5L6.9 -6.5L6.9 -4.2Z');
    q.sh(q.lg(-2, -6, 6, 5, trim, hood, suit), `M7.7 2.6C8.8 -1.4 7.4 -5.4 3.2 -5.7C0 -5.9 -1.6 -4.4 ${-5.4 + tip} ${-3.4 - tip * .4}C-3 -2.9 -2.5 -1.6 -2.4 .4C-2.3 2.6 -1.2 4.3 .8 4.9H5.6C6.8 4.6 7.4 3.8 7.7 2.6Z`).ln('rgba(10,8,30,.4)', .4, 'M-1.2 -1.8Q0 -4.2 2.6 -4.6M-1 1.6Q-.4 3.4 1 4.2').ln(trim, .45, 'M7.5 -.9C7.4 -3.4 5.8 -4.3 4.2 -4.2C2 -4 1 -2.2 1 -.2C1 2.4 2.4 4.1 4.6 4.1');
    q.el('#0a0818', 4.7, 0, 3.3, 3.7).el(q.rg(4.6, -1, 4, '#ffffff', '#fbf1de', '#c8b69c'), 5, .3, 2.75, 3.05);
    // 가면의 눈: 시끄러우면 커지고, 가끔 깜빡인다
    const big = noise > 58 ? 1.25 : 1, shut = tick % 210 < 7; for (const e of [4.1, 6.4]) { if (shut) q.ln('#1a1230', .5, `M${e - .6} .3h1.2`); else q.el('#1a1230', e, .2, .62 * big, 1.15 * big).el('#9fe8ff', e + .15, -.25, .24, .4); } q.sh('#d8344c', 'M3.7 1.7Q4.1 2.7 3.7 3Q3.2 2.7 3.7 1.7Z').ln('rgba(120,90,80,.55)', .22, 'M6 -2.5l-.5 .9l.6 .5'); q.el('#ffce6a', 1.6, 4.4, .8).el(hood, 1.9, 4.2, .6);
    if (has('nose')) q.el('#ff5d72', 7.4, 1.4, 1.1); if (has('fangs')) q.sh('#fff', 'M4.4 2.4h.8l-.4 1.3ZM6 2.4h.8l-.4 1.3Z'); if (has('lamp')) q.bx('#e9b04c', 2.6, -6.2, 3.4, 2, .6).el('#fffbe0', 6.2, -5.2, 1.1, 1.2); if (has('horn')) q.sh('#e9b04c', 'M-2 0L-5.6 -2.4V2.8L-2 1.4Z'); if (has('bell')) q.el(q.rg(3.8, 5, 1.2, '#fff6c0', '#ffce4a', '#b8741e'), 4.2, 5.2, 1.05);
  }, { flip: f < 0 });
  // 드릴: 톱니 상자와 돌아가는 나선 날
  const big = full('mole') ? 1.3 : has('claw') ? 1.16 : 1, L = (has('claw') ? 14.5 : 12) * (full('mole') ? 1.1 : 1), jig = P.in.dig ? (R() - .5) * 1.1 : 0, hot = P.heat / 100;
  cast(gx - ox + ax * 1.5 - ay * jig, gy - oy + 2.7 + ay * 1.5 + ax * jig, 16, 1, 7, (q, c) => {
    q.bx(q.lg(0, -3, 0, 3, '#aab4e8', '#5d68ac', '#2c3262'), -1.8, -2.5, 5, 5, 1.1).el('#ffce6a', .6, 0, 1.2).el('#6e3e18', .6, 0, .5).bx(q.lg(0, -3, 0, 3, '#ffe9a0', '#c98a34', '#6e3e18'), 2.6, -3.1 * big, 1.6, 6.2 * big, .5); q.el(has('mitts') ? '#fff' : '#3a2a4a', -1.2, .6, 1.5);
    const w = 3 * big, d = `M4 ${-w}Q${4 + L * .55} ${-w * .62} ${4 + L} 0Q${4 + L * .55} ${w * .62} 4 ${w}Z`; q.sh(q.lg(0, -w, 0, w, '#fff8dc', '#d8c090', '#6a5038'), d); c.save(); c.clip(path(d)); const o = P.in.dig ? (tick * .9) % 2.6 : 0; for (let k = -2; k < 8; k++) { const X = 4 + k * 2.6 + o; q.seg('#5a3a24', .95, X, -w - .4, X + 2.4, w + .4).seg('#fffbe8', .4, X + .8, -w - .4, X + 3.2, w + .4); } if (hot > .25) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = hot * .75; q.sh(q.lg(4, 0, 4 + L, 0, 'rgba(255,80,20,0)', '#ff5a1c', '#ffd070'), d); } c.restore();
  }, { rot: Math.atan2(ay, ax) });
}

// ---------- 몬스터 ----------
function drawMobs(ox, oy) {
  for (const s of slimes) {
    const x = s.x - ox, y = s.y - oy; if (x < -20 || y < -20 || x > VW + 20 || y > VH + 20) continue;
    if (s.spider) {
      if (s.hang) brush.ln('rgba(255,255,255,.4)', .3, `M${x + 4} ${y - 12}V${y}`);
      cast(x, y, 8, 6, 5, p => { for (const q of [-1, 1]) for (let k = 0; k < 4; k++) { const w = s.awake ? Math.sin(tick * .5 + k * 1.7 + q) * .9 : 0, a = 4 + q * (3.4 + k * .75), b = -.6 + k * .7 + w * .4; p.seg('#2a1638', .75, 4 + q * 1.4, 2.6 + k * .3, a, b, 4 + q * (4.2 + k * .55) + w, 6 - (k ? 0 : .6)); } p.el(p.rg(3, 1.4, 4.4, '#8a5aa8', '#4a2a60', '#241030'), 4, 2.6, 3.7, 3.1).sh('#ff4a5c', 'M4 .5Q5.4 1.8 4 3.1Q2.6 1.8 4 .5Z').el('#321a44', 4, 4.8, 2.2, 1.4); for (const a of [2.7, 4, 5.3]) p.el(s.awake ? '#ffe066' : '#1a0c24', a, 4.7, .45, s.awake ? .55 : .2); p.ln('#e8d8f0', .3, 'M3.4 5.8v.7M4.6 5.8v.7'); }, { hit: s.hit }); continue;
    }
    const c = RGB[s.c], w = s.sq > 0 ? 1.2 : Math.sin(tick * (s.awake ? .2 : .05) + s.x) * .35, L = v => css(mix(c, [255, 255, 255], v)), D = v => css(mix(c, [16, 10, 40], v)), e = P.x > s.x ? .5 : -.5;
    cast(x, y, 8, 6, 5, p => {
      const d = `M${-1 - w} 6.2C${-1.6 - w} ${2 + w} 1 ${-1.6 + w} 4 ${-1.6 + w}C7 ${-1.6 + w} ${9.6 + w} ${2 + w} ${9 + w} 6.2Q4 7 ${-1 - w} 6.2Z`; p.sh(p.rg(3, 1, 8, L(.5), css(c), D(.55)), d).el(D(.45), 4.4, 3.8, 2.4, 1.7).el(L(.3), 6.6, 1.8 + w, .5).el(L(.3), 1.2, 4.4, .4).el(L(.3), 7.4, 4.6, .35).ln('rgba(255,255,255,.75)', .6, `M.7 ${2.2 + w}Q1.7 ${.1 + w} 3.3 ${-.4 + w}`);
      if (!s.awake) p.ln('#140c24', .5, `M1.5 ${3 + w}q.9 .9 1.8 0M4.9 ${3 + w}q.9 .9 1.8 0`); else { for (const a of [2.4, 5.8]) p.el('#fff', a + e * .4, 2.6 + w, 1.3, 1.5).el('#140c24', a + e * 1.3, 2.8 + w, .65, .9); p.seg('#140c24', .6, .9, .7 + w, 3.4, 1.5 + w).seg('#140c24', .6, 7.3, .7 + w, 4.8, 1.5 + w).ln('#140c24', .4, `M3 ${4.9 + w}q1 .7 2 0`); }
    }, { hit: s.hit }); if (!s.awake && !s.hit) nightcap(x - .4, y - 1 + w, '#a8507a');
  }
  for (const b of bats) {
    const x = b.x - ox, y = b.y - oy; if (x < -20 || y < -20 || x > VW + 20 || y > VH + 20) continue; const u = Math.sin(tick * .75 + b.x * .1) * 3.4;
    cast(x, y, 7, 6, 8, p => {
      if (!b.awake) { p.sh(p.lg(0, 0, 7, 0, '#8d5fae', '#5a3478', '#35204a'), 'M3.5 -.8C6.4 0 7.2 3 6 5.4L3.5 7.2L1 5.4C-.2 3 .6 0 3.5 -.8Z').ln('#2a1638', .3, 'M3.5 0V6.4M2 .6L1.6 5M5 .6L5.4 5').el('#6b3f86', 3.5, 7, 1.5, 1.2).ln('#1a0c24', .35, 'M2.6 7q.4 .4 .8 0M3.7 7q.4 .4 .8 0'); return; }
      for (const s of [-1, 1]) { const X = v => 3.5 + s * v; p.sh(p.lg(X(1), 0, X(8), 0, '#7a4a9c', '#4a2a68'), `M${X(.8)} 1.6L${X(4)} ${-1 - u}L${X(8.2)} ${.6 - u * .8}Q${X(6.4)} ${1.6 - u * .5} ${X(6)} ${3.4 - u * .4}Q${X(4.4)} ${2.6 - u * .2} ${X(3.4)} ${4.4 - u * .1}Q${X(2)} 3.4 ${X(.6)} 4.4Z`).seg('#c08ad8', .3, X(.8), 1.8, X(4), -.9 - u, X(6), 3.2 - u * .4).seg('#c08ad8', .3, X(4), -.9 - u, X(3.4), 4.2 - u * .1); }
      p.el('#6b3f86', 3.5, 2.8, 1.9, 2.5).sh('#6b3f86', 'M2 1.4L1.6 -1.4L3.3 .5ZM5 1.4L5.4 -1.4L3.7 .5Z').el('#c8a0dc', 3.5, 4, 1, 1.1).el('#ffe066', 2.8, 2, .5).el('#ffe066', 4.2, 2, .5).sh('#fff', 'M2.9 3h.5l-.25 .8ZM3.6 3h.5l-.25 .8Z');
    }, { hit: b.hit });
  } if (tick % 90 < 60) for (const s of slimes) if (!s.awake && !s.spider && s.x > ox && s.x < ox + VW && s.y > oy && s.y < oy + VH) snore(s.x - ox + 9 + (tick % 90) * .05, s.y - oy - 6 - (tick % 90) * .12, (tick % 90) / 60);
}
function drawWorm(ox, oy) {
  if (!worm.on) return; const p = brush, n = worm.seg.length, hit = worm.hit > 8, X = worm.x - ox, Y = worm.y - oy;
  const ring = (x, y, r, k) => { p.el(INK, x, y, r + .6).el(hit ? '#fff' : p.rg(x - r * .3, y - r * .4, r * 1.5, k & 1 ? '#e88a98' : '#f4a4a8', k & 1 ? '#a8415a' : '#b84a62', '#4a1630'), x, y, r); if (!hit && r > 3) p.ln('rgba(60,14,40,.4)', .5, `M${x - r * .8} ${y + r * .3}Q${x} ${y + r * .8} ${x + r * .8} ${y + r * .3}`); };
  for (let k = n - 1; k >= 0; k--) { const s = worm.seg[k]; ring(s.x - ox, s.y - oy, Math.max(2, 8.2 - k / n * 6), k); } ring(X, Y, 9.4, 0);
  const c = Math.cos(worm.a), s = Math.sin(worm.a), open = 4.6 + Math.sin(tick * .22) * 1.8 + (worm.bite ? 1 : 0), mx = X + c * 3, my = Y + s * 3; p.el('#6e1c34', mx, my, open + 1.2).el(p.rg(mx, my, open, '#050208', '#2a0a18', '#5a1428'), mx, my, open);
  for (const [N, r, l, d] of [[13, open + .4, 2.4, 1], [9, open * .62, 1.6, -1]]) for (let k = 0; k < N; k++) { const a = k / N * 6.283 + tick * .03 * d, C = Math.cos(a), S = Math.sin(a), t = .55; p.sh('#fff3d6', new Path2D(`M${mx + C * r - S * t} ${my + S * r + C * t}L${mx + C * (r - l)} ${my + S * (r - l)}L${mx + C * r + S * t} ${my + S * r - C * t}Z`)); }
}

// ---------- 문, 창문, 함정, 폭탄 ----------
bake('window', 34, 46, 2, (p, q) => { const d = 'M4 44V15A13 13 0 0 1 30 15V44Z'; p.sh(p.lg(0, 0, 34, 0, '#8a7e90', '#5a5068', '#3a3248'), 'M1 44V15A16 16 0 0 1 33 15V44Z').sh(p.lg(0, 4, 0, 44, '#f4ffe8', '#a8cfc4', '#4a7a88'), d); q.save(); q.clip(path(d)); p.el('rgba(255,255,240,.9)', 11, 13, 5).sh('rgba(20,40,60,.55)', 'M0 46V34H6V29L9 26L12 29V33H18V27H24V32L28 30V46Z'); for (let k = 0; k < 5; k++) p.bx('#ffe9a0', 7 + k * 4.6, 36 + k % 2 * 3, 1.2, 1.8); q.restore(); p.ln('#2a2238', 1.3, 'M17 2V44M4 24H30').ln('#2a2238', .8, 'M4 15H30M10.5 15V44M23.5 15V44').bx(p.lg(0, 42, 0, 46, '#a89aac', '#4a4058'), -1, 42.6, 36, 3.2, .8).ln('#e8c890', .9, 'M25 8C26 20 24 30 25.5 45').ln('#a87a40', .3, 'M25 12l1 .6M25.2 18l1 .6M24.8 24l1 .6M24.8 30l1 .6M25 36l1 .6'); });
for (const quiet of [0, 1]) bake('lift' + quiet, 48, 60, 2, (p, q) => {
  const [hi, md, lo, glow] = quiet ? ['#f0f6ff', '#9fb8e8', '#46568e', '#cfe4ff'] : ['#fff0c0', '#e9a04c', '#8a3c20', '#ffd890'], m1 = p.lg(4, 0, 44, 0, hi, md, lo); p.sh('#241a34', 'M4 58V24A20 20 0 0 1 44 24V58Z').sh(m1, 'M5 58V24A19 19 0 0 1 43 24V58H39V24A15 15 0 0 0 9 24V58Z');
  const d = 'M9 56V24A15 15 0 0 1 39 24V56Z'; p.sh(p.lg(0, 10, 0, 56, quiet ? '#2a3260' : '#5a2420', '#1a1026'), d); q.save(); q.clip(path(d)); p.el(p.rg(24, 20, 20, quiet ? 'rgba(170,205,255,.55)' : 'rgba(255,170,90,.55)', 'rgba(0,0,0,0)'), 24, 20, 20); for (let k = 0; k < 7; k++) p.seg('#0d0a16', 1.5, 11 + k * 4.35, 32, 11 + k * 4.35, 57).seg(md, .7, 10.8 + k * 4.35, 32, 10.8 + k * 4.35, 57); for (let k = 0; k < 6; k++) p.ln(md, .6, `M${11 + k * 4.35} 38q2.2 -4.4 4.35 0q-2.2 3 -4.35 0`); p.seg(md, 1.1, 9, 32, 39, 32).seg(md, .9, 9, 46, 39, 46); q.restore();
  for (let k = 0; k < 9; k++) { const a = Math.PI * (1 + k / 8); p.el(lo, 24 + Math.cos(a) * 17, 24 + Math.sin(a) * 17, .6); } for (const y of [30, 38, 46, 54]) p.el(lo, 7, y, .5).el(lo, 41, y, .5); p.bx(m1, 3, 55, 42, 3.4, .8).bx(lo, 3, 57.2, 42, 1).ln(hi, .5, 'M7 55V24A17 17 0 0 1 24 7');
  for (const s of [-1, 1]) { const X = 24 + s * 21.4; p.ln(INK, 1.2, `M${24 + s * 18} 24Q${X} 21 ${X} 25`).ln(md, .5, `M${24 + s * 18} 24Q${X} 21 ${X} 25`).sh('#3a2c30', `M${X - 2.4} 27L${X} 24.4L${X + 2.4} 27Z`).bx(glow, X - 1.7, 27, 3.4, 5.2, .6).bx('#fff', X - .8, 28, 1.6, 3.2, .5).bx('#3a2c30', X - 2.2, 32, 4.4, 1, .3).seg('#3a2c30', .3, X, 27, X, 32); }
  if (quiet) p.sh('#ff5d72', 'M24 8.8C21 6.6 20.6 5.6 20.6 4.4C20.6 2.4 23.2 2.2 24 4C24.8 2.2 27.4 2.4 27.4 4.4C27.4 5.6 27 6.6 24 8.8Z').el('#ffc0cc', 22.2, 4.3, .6); else p.el(p.rg(23, 4, 4.4, '#fff6c0', '#ffce4a', '#a8641a'), 24, 5.2, 3.7).ln('#8a4a12', .5, 'M24 3v4.4M22.8 4.2h2M23.2 6.2h2');
});
function drawLift(x, y, e) {
  vg.save(); vg.translate(x - 24, y - 58); const c = SPR['lift' + (e.quiet ? 1 : 0)]; vg.drawImage(c, -2, -2, c.width / RES, c.height / RES); vg.restore(); const pale = e.quiet ? '#e6f2ff' : '#ffeebb'; emblem(vg, e.to, x - 4.2, y - 46, 1.2, pale);
  const k = Math.floor(tick / 9) % 4; for (let q = 0; q < 3; q++) { vg.globalAlpha = (q + 4 - k) % 4 === 0 ? 1 : .28; brush.ln(pale, 1, `M${x - 3} ${y - 24 + q * 5}l3 2.4l3 -2.4`); } vg.globalAlpha = 1;
}
function drawDoors(ox, oy) {
  let x = start.x - ox, y = start.y - oy; if (x > -40 && x < VW + 40 && y > -10 && y < VH + 60) { const c = SPR.window; vg.drawImage(c, x - 19, y - 47, c.width / RES, c.height / RES); }
  for (const e of exits) { x = e.x - ox; y = e.y - oy; if (x > -40 && y > -10 && x < VW + 40 && y < VH + 70) drawLift(x, y, e); }
}
bake('spike', 5, 8, 1, p => { p.sh(p.lg(1, 0, 4, 0, '#ffffff', '#b8bccc', '#5a5e78'), 'M2.4 .1L4.2 7H.6Z').sh('rgba(216,40,64,.85)', 'M2.4 .1L3 2.4L2.5 3.2L1.9 2.2Z').bx('#6e4a5a', 0, 6.7, 5, 1.2, .4); }, 1.4);
bake('trap', 9, 13, 1, p => { p.bx(p.lg(0, 0, 9, 13, '#a8a090', '#6e6660', '#3a3438'), .3, .3, 8.4, 12.4, 1).ln('rgba(0,0,0,.35)', .35, 'M.4 4H8.6M.4 9H8.6M4.5 .4V4M3 9V12.6').el('#1a1220', 5.6, 6.5, 2.1, 1.7).sh('#d8d0c0', 'M3.8 5.6l.7 .7l-.7 .4ZM7.2 5.4l-.6 .8l.8 .4Z'); }, 1.4);
function drawTraps(ox, oy) {
  for (const t of traps) {
    const x = t.x - ox, y = t.y - oy; if (x < -30 || y < -10 || x > VW + 10 || y > VH + 10) continue;
    if (t.kind === 'spike') for (let u = 0; u + 4 < t.w + 1; u += 5) lay(SPR.spike, x + u, y - 7.6); else { vg.save(); vg.translate(x, y - 7); if (t.s < 0) { vg.translate(2, 0); vg.scale(-1, 1); vg.translate(-9, 0); } else vg.translate(-7, 0); lay(SPR.trap, 0, 0); brush.el(t.on ? '#ff4a4a' : '#5c4a38', 2, 6.5, .9); vg.restore(); }
  }
  for (const a of arrows) { const x = a.x - ox, y = a.y - oy + .5, s = a.s; brush.seg(INK, 1.6, x - s * 5, y, x + s * 4, y).seg('#c99a5b', .8, x - s * 5, y, x + s * 3, y).sh('#eef2ff', new Path2D(`M${x + s * 6} ${y}L${x + s * 2.6} ${y - 1.6}V${y + 1.6}Z`)).seg('#ff5d5d', 1, x - s * 5, y, x - s * 6.6, y - 1.5).seg('#ff5d5d', 1, x - s * 5, y, x - s * 6.6, y + 1.5); }
}
function drawBombs(ox, oy) { for (const b of bombs) { const x = b.x - ox + 1.5, y = b.y - oy + 1.2, hot = b.t % 12 < 6 || b.t < 14; brush.el(INK, x, y, 2.9).el(hot ? '#ff6a4a' : brush.rg(x - .8, y - .8, 3, '#8a90b0', '#3a3a50', '#161420'), x, y, 2.4).ln('#d8a860', .5, new Path2D(`M${x + .8} ${y - 2.2}q.6 -1.6 1.6 -1.3`)).el('#ffe28a', x + 2.5, y - 3.5, .8 + R() * .5); } }
// 보물 값이 깎인 만큼 금이 간다
function drawLoot(ox, oy) {
  for (const o of loot) {
    const x = o.x - ox, y = o.y - oy, w = o.k.w, h = o.k.h; if (x < -20 || y < -24 || x > VW + 20 || y > VH + 20) continue; vg.save(); if (Math.abs(o.ang) > .06) { vg.translate(x + w / 2, y + h / 2); vg.rotate(o.ang); vg.translate(-x - w / 2, -y - h / 2); } lay((o.hit > 19 ? WHITE : SPR)[o.name], x, y);
    const n = Math.floor((1 - o.v / o.full) * 6); for (let k = 0; k < n; k++) { const a = x + 1.4 + (k * 5) % (w - 3), b = y + 2 + (k * 7) % Math.max(1, h - 4); brush.seg('#1d1626', .4, a, b, a + .9, b + 1, a + .3, b + 1.8, a + 1.2, b + 2.8); } vg.restore();
    if (tick % 90 < 14 && !o.moved) { const q = Math.sin(tick % 90 / 14 * 3.14) * 2.6, a = x + w - 1.5, b = y + 1.5; brush.seg('#fff', .5, a - q, b, a + q, b).seg('#fff', .5, a, b - q, a, b + q); }
  }
}
