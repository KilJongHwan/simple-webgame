'use strict';
// 세 가지 엔딩. dawn: 한 번도 들키지 않음, chase: 화난 주인이 따라 나옴, lullaby: 첫 층의 오르골을 끝까지 가지고 나옴
const ENDS = ['dawn', 'chase', 'lullaby'], scene = { kind: 'dawn', at: 0, pack: 0, act: 0, done: 0, beams: [] };
let foundEnds = []; try { foundEnds = JSON.parse(localStorage.getItem('hush-cargo-ends')) || []; } catch { /* 저장소를 못 쓰는 환경 */ }
function finish(kind) {
  const n = Math.min(24, hauled.length), stand = Math.round(VW * .34 / .6); Object.assign(scene, { kind, pack: 70 + stand + 20, beams: [] }); scene.act = scene.pack + n * 7 + 50; scene.done = scene.act + 90;
  if (!foundEnds.includes(kind) && runFrom === 1) { foundEnds.push(kind); try { localStorage.setItem('hush-cargo-ends', JSON.stringify(foundEnds)); } catch { /* 저장소를 못 쓰는 환경 */ } }
  tell('end', kind, hauled.slice(), [...robbed], total); for (const k in input) if (k !== 'mx' && k !== 'my') input[k] = 0; P.inv = 0; setMode('win'); sfx.set();
}
function stepScene() {
  const t = modeT, n = Math.min(24, hauled.length); if (t >= scene.pack && t < scene.pack + n * 7 && (t - scene.pack) % 7 === 0) sfx.gem();
  if (scene.kind === 'lullaby' && t > 60 && t % 34 === 0) sfx.note(t / 34 | 0);
  if (scene.kind === 'chase') { if (t === scene.act) { sfx.roar(); P.shake = 8; } if (t > scene.act + 30 && t < scene.act + 260 && t % 34 === 0) { scene.beams.push({ t: 0, k: R() }); sfx.laser(.25); } }
  for (const b of scene.beams) b.t++; P.shake *= .9;
}
// 엔딩에서 주인을 그린다. mood 는 'sleep' 이나 'angry'
function drawFace(k, x, y, mood) { const K = KEEPERS[k - 1]; drawBoss(K, x, y - K.h, mood, 1); }
function drawScene() {
  const t = modeT, W1 = VW + 1, H1 = VH + 1, G = Math.round(VH * .76), kind = scene.kind, lull = kind === 'lullaby', ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }, k = lull ? 0 : ease((t - 60) / 330), f = (c, x, y, w, h) => { vg.fillStyle = c; vg.fillRect(Math.round(x), Math.round(y), w, h); }, disc = (c, x, y, r) => { vg.fillStyle = c; vg.beginPath(); vg.arc(x, y, r, 0, 7); vg.fill(); };
  const warm = kind === 'chase' ? [[96, 38, 74], [255, 128, 84]] : [[74, 112, 176], [255, 196, 140]], top = mix([12, 12, 40], warm[0], k), low = mix(lull ? [54, 58, 124] : [48, 40, 92], warm[1], k);
  const p = brush; f(p.lg(0, 0, 0, G, css(top), css(mix(top, low, .55)), css(low)), 0, 0, W1, H1);
  vg.globalAlpha = 1 - k; for (let n = 0; n < 70; n++) if ((tick + n * 31) % 140 > 12) p.el(n % 7 ? '#cfd8ff' : '#fff6d8', (n * n * 37 + n * 61) % W1, (n * n * 13 + n * 53) % (G * .8 | 0), .25 + n % 5 * .11); vg.globalAlpha = 1;
  // 지는 달은 눈을 감고 있고, 쫓길 때는 뜨고 있다
  const mr = lull ? 30 : 17, mx = lull ? VW * .84 : VW * .2, my = lull ? VH * .27 : VH * .22 + k * VH * .75; { const c = mix([255, 244, 206], low, k * .4); p.el(p.rg(mx, my, mr * 3, 'rgba(232,236,255,.34)', 'rgba(232,236,255,.1)', 'rgba(232,236,255,0)'), mx, my, mr * 3).el(p.rg(mx - mr * .3, my - mr * .35, mr * 1.5, css(mix(c, [255, 255, 255], .4)), css(c), css(mix(c, low, .45))), mx, my, mr); for (const [a, b, q] of [[.5, -.45, .16], [-.55, -.35, .12], [.3, .62, .1], [-.42, .5, .14]]) p.el(css(mix(c, low, .5), .35), mx + a * mr, my + b * mr, q * mr); }
  if (kind === 'chase') { vg.fillStyle = '#fff'; vg.beginPath(); vg.ellipse(mx, my + 1, mr * .66, mr * .4, 0, 0, 7); vg.fill(); disc('#e8344c', mx + 4, my + 1, mr * .3); disc('#1d1226', mx + 5, my + 1, mr * .14); }
  else { vg.strokeStyle = '#3a3560'; vg.lineWidth = lull ? 2 : 1.4; vg.beginPath(); vg.arc(mx, my - mr * .22, mr * .52, .5, 2.64); vg.stroke(); for (const a of [.75, 1.2, 1.57, 1.94, 2.4]) { vg.beginPath(); vg.moveTo(mx + Math.cos(a) * mr * .52, my - mr * .22 + Math.sin(a) * mr * .52); vg.lineTo(mx + Math.cos(a) * mr * .72, my - mr * .22 + Math.sin(a) * mr * .72); vg.stroke(); } }
  if (k > 0) { const sx = VW * .8, sy = G + 26 - k * 74; p.el(p.rg(sx, sy, 130, 'rgba(255,240,192,.75)', 'rgba(255,214,150,.22)', 'rgba(255,200,140,0)'), sx, sy, 130).el(p.rg(sx, sy, 18, '#ffffff', '#fff4cc', '#ffe6a4'), sx, sy, 17); }
  // 멀리 겹친 언덕과, 땅에 반쯤 잠긴 도시의 지붕
  const line = (h, c) => { vg.fillStyle = c; vg.beginPath(); vg.moveTo(0, H1); for (let x = 0; x <= W1 + 3; x += 3) vg.lineTo(x, h(x)); vg.lineTo(W1 + 3, H1); vg.fill(); };
  for (const [d, a, w, o] of [[.82, 15, .015, 2], [.62, 12, .021, 1], [.36, 9, .034, 4]]) { const c = mix(mix([20, 18, 48], [70, 74, 116], k), low, d); line(x => G - 26 * d - 4 + Math.sin(x * w + o) * a * d + Math.sin(x * w * 2.7) * 3, p.lg(0, G - 40, 0, G, css(c), css(mix(c, low, .35)))); }
  const wall = mix([16, 15, 38], [54, 48, 84], k), roof = mix([26, 24, 58], [92, 72, 108], k), glow = mix(low, [255, 240, 210], .3);
  for (let n = 0; n < 9; n++) {
    const x = n * VW / 8.4 - 6, w = 17 + (n * 7) % 13, h = 14 + (n * 11) % 24, y = G + 3 - h, R1 = p.lg(x - 3, 0, x + w + 3, 0, css(roof), css(mix(roof, glow, .3 * k + .06))); f(p.lg(x, 0, x + w, 0, css(wall), css(mix(wall, glow, .22 * k + .05))), x, y, w, h + 4); vg.fillStyle = R1; vg.beginPath(); if (n % 3 === 0) { vg.moveTo(x - 3, y + .6); vg.quadraticCurveTo(x + w * .34, y - w * .4, x + w / 2, y - w); vg.quadraticCurveTo(x + w * .66, y - w * .4, x + w + 3, y + .6); } else if (n % 3 === 1) vg.arc(x + w / 2, y + .5, w * .54, Math.PI, 0); else { vg.roundRect(x - 2, y - 3, w + 4, 4, .8); vg.rect(x + w * .6, y - 11, 4, 9); vg.rect(x + w * .6 - .7, y - 12, 5.4, 1.4); } vg.fill();
    if (n % 3 !== 2) p.seg(css(roof), .7, x + w / 2, y - w * (n % 3 ? .5 : .95), x + w / 2, y - w * (n % 3 ? .5 : .95) - 5).el(css(mix(roof, glow, .4)), x + w / 2, y - w * (n % 3 ? .5 : .95) - 5, .9); if (n % 3 === 2 && k > .3) for (let q = 0; q < 4; q++) { const a = (t * .16 + q * 9 + n) % 36; p.el(`rgba(240,230,240,${.16 * (1 - a / 36)})`, x + w * .6 + 2 + a * .35, y - 13 - a, 1.6 + a * .1); }
    const lit1 = kind === 'chase' ? t > scene.act + n * 9 : t < 110 + n * 34; for (let u = 3; u < w - 4; u += 6) for (let v = 5; v < h - 4; v += 8) { if (lit1) p.el('rgba(255,190,100,.2)', x + u + 1.5, y + v + 2, 4); p.bx(lit1 ? '#ffd68a' : css(mix(wall, [0, 0, 0], .3)), x + u, y + v, 3, 4.2, 1.2).seg(css(wall), .35, x + u + 1.5, y + v, x + u + 1.5, y + v + 4.2); }
  }
  const hill = x => G + Math.sin(x * .05) * 1.2 + Math.sin(x * .13) * .6, soil = mix([18, 26, 40], [40, 62, 58], k), rim = mix([70, 120, 116], [214, 232, 140], k); line(hill, p.lg(0, G, 0, H1, css(mix(soil, rim, .28)), css(soil), css(mix(soil, [6, 6, 20], .55))));
  for (let n = 0; n < W1; n += 1.3) { const q = Math.abs(Math.sin(n * 91.7)), h = 1.2 + q * 3.2, w = Math.sin(tick * .025 + n * .08) * .9; p.ln(css(mix(soil, rim, .45 + q * .55)), .55, new Path2D(`M${n} ${hill(n) + .6}q0 ${-h * .6} ${w + q - .5} ${-h}`)); }
  for (let n = 0; n < 60; n++) { const x = n * 59 % W1, y = G + 7 + n * 23 % Math.max(1, H1 - G - 8); p.ln(css(mix(soil, rim, .3), .6), .5, new Path2D(`M${x} ${y}q.2 -1.6 -.6 -2.6M${x + .8} ${y}q.1 -1.4 .9 -2.2`)); if (n % 9 === 0) p.el(lull ? '#9fb8ff' : '#fff0c0', x + 2, y - 2.4, .6); }
  // 승강기가 올라오고 도둑이 걸어 나온다
  const lx = Math.round(VW * .2), stopX = Math.round(VW * .54), rise = Math.round((1 - ease(t / 55)) * 60); vg.save(); vg.beginPath(); vg.rect(0, 0, W1, G + 1); vg.clip(); drawLift(lx, G + rise, { quiet: kind !== 'chase', to: 0 }); vg.restore();
  const n = Math.min(24, hauled.length), out = Math.max(0, Math.floor((t - scene.pack) / 7)), pile = k1 => { let row = 0, left = k1, wide = 7; while (left >= wide) { left -= wide; row++; wide = Math.max(1, wide - 1); } return [stopX + 24 + row * 6 + left * 12, G - row * 9]; };
  const flee = kind === 'chase' ? Math.max(0, t - scene.act - 26) * 1.5 : 0, X = Math.min(stopX, lx + Math.max(0, t - 62) * .6) + flee, walking = X < stopX || flee > 0, bag = Math.min(1, 1 - out / Math.max(1, n));
  // 쫓아 나온 주인들, 또는 자장가에 잠든 주인들
  if (kind === 'chase' && t > scene.act - 10) [...robbed].forEach((id, q) => { const a = t - scene.act - q * 9, up = ease(a / 26), x = Math.round(lx - 34 + q * 30 + Math.max(0, a - 40) * .62); if (a > 0) { vg.save(); vg.beginPath(); vg.rect(0, 0, W1, G + 1); vg.clip(); drawFace(id, x, G + Math.round((1 - up) * 24) - (a > 40 ? Math.abs(Math.round(Math.sin(a * .3) * 3)) : 0), 'angry'); vg.restore(); } });
  if (lull) [1, 2, 3, 4, 5, 6].forEach((id, q) => { const up = ease((t - 150 - q * 26) / 50); if (up <= 0) return; const x = Math.round(q < 4 ? 5 + q * 23 : VW - 50 + (q - 4) * 24), y = G + Math.round((1 - up) * 24); vg.save(); vg.beginPath(); vg.rect(0, 0, W1, G + 1); vg.clip(); drawFace(id, x, y + Math.round(Math.sin(tick * .04 + q)), 'sleep'); nightcap(x + 6, y - KEEPERS[id - 1].h + 1, ['#5b6fd8', '#c8507a', '#4f9a7c'][q % 3]); vg.restore(); });
  if (X > lx + 4 && bag > 0 && n) { const r = Math.round((4 + Math.min(8, n * .5)) * (.5 + bag * .5)), bx = X - 9 - r * .5, by = G - r + 1; p.el(INK, bx, by, r + .5).el(p.rg(bx - r * .3, by - r * .4, r * 1.5, '#d8aa70', '#a8794a', '#5c3a20'), bx, by, r).ln('rgba(60,34,16,.6)', .4, new Path2D(`M${bx - r * .4} ${by - r * .5}q${r * .3} ${r * .6} 0 ${r}`)).bx('#ffce6a', bx + r * .5, by - r * .85, 3, 1.3, .5); }
  for (let q = 0; q < Math.min(n, out + 1); q++) { const [px1, py] = pile(q), a = clamp((t - scene.pack - q * 7) / 18, 0, 1), c = SPR[hauled[hauled.length - n + q]], x = stopX - 6 + (px1 - stopX + 6) * a, y = py - Math.sin(a * 3.14) * 34; if (t >= scene.pack + q * 7) lay(c, x - c.width / RES / 2 + 1, y - c.height / RES + 2); }
  if (t > 62) {
    const look = { mx: input.mx, my: input.my, x: cam.x, y: cam.y }; cam.x = cam.y = 0; input.mx = (X + 60) / VW; input.my = (G - 4) / VH;
    [...team].reverse().forEach(p => { const x = X - (p === me ? 0 : 19), was = { ...p }; P = p; if (p !== me) p.in = { ...p.in, ax: 1, ay: .1, d: 30 }; Object.assign(P, { x, y: G - 11, vx: walking ? flee ? 1.6 : .6 : 0, ground: true, step: t * (flee ? 1.4 : .7) + (p === me ? 0 : 2), inv: 0, jet: false, face: 1, dead: 0, grind: 0, held: null }); if (x < VW + 30 && x > lx - 6) drawPlayer(0, 0); Object.assign(P, was); });
    P = me; input.mx = look.mx; input.my = look.my; cam.x = look.x; cam.y = look.y;
    if (kind !== 'chase' && t > scene.act) { nightcap(Math.round(X) - 1, G - 14, '#e8344c'); if (team.length > 1) nightcap(Math.round(X) - 20, G - 14, '#1f9e94'); const q = t % 80 / 80; snore(X + 9 + q * 6, G - 18 - q * 14, q); }
    if (lull && t > scene.pack) { lay(SPR.musicbox, stopX - 15, G - 8); for (let q = 0; q < 6; q++) { const a = (t * .5 + q * 20) % 120, x = stopX - 12 + Math.sin(a * .06 + q) * 14 + (q - 3) * a * .25, y = G - 14 - a; vg.globalAlpha = 1 - a / 120; p.el('#bfe6ff', x, y, 1.4, 1.05, -.4).ln('#bfe6ff', .55, new Path2D(`M${x + 1.2} ${y - .3}v-5q1 1.4 2.4 1.6`)); } vg.globalAlpha = 1; }
  }
  if (kind === 'dawn') for (let q = 0; q < 6; q++) { const x = (t * .5 + q * 47) % (VW + 60) - 30, y = VH * .3 + Math.sin(q * 2 + t * .02) * 10 + q * 5, w = Math.sin(t * .22 + q) * 2; vg.globalAlpha = k; p.ln('#2c2a4a', .8, new Path2D(`M${x - 4} ${y - w}q2.4 -1.6 4 1q1.6 -2.6 4 -1`)); vg.globalAlpha = 1; }
  const u = unit(), sx = cv.width / VW, sy = cv.height / VH, j = (R() - .5) * P.shake * sx * .5; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(view, j, 0, (VW + 1) * sx, (VH + 1) * sy); g.imageSmoothingEnabled = true;
  for (const b of scene.beams) if (b.t < 16 && robbed.size) { const c = KEEPERS[[...robbed][b.k * robbed.size | 0] - 1].color, y0 = (G - 11) * sy, y1 = (G - 40 - b.k * 50) * sy; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (const [w, a, q] of [[9, .25, c], [4, .8, c], [1.6, 1, [255, 255, 255]]]) { g.strokeStyle = css(q, a * (1 - b.t / 16)); g.lineWidth = w * sx * .6; g.beginPath(); g.moveTo(lx * sx, y0); g.lineTo(cv.width * 1.1, y1); g.stroke(); } g.restore(); }
  // 결과: 판 돈, 걸린 시간, 지나온 길
  const a = ease((t - scene.act) / 60), x = cv.width / 2; if (t < 20) { g.fillStyle = `rgba(7,6,12,${1 - t / 20})`; g.fillRect(0, 0, cv.width, cv.height); } if (a <= 0) return;
  g.globalAlpha = a; label('END', x, cv.height * .1, 30 * u, lull ? '#bfe6ff' : kind === 'chase' ? '#ff9a7a' : '#fff4cc', 'center'); label(won(Math.round(total * ease((t - scene.act) / 90))), x, cv.height * .21, 62 * u, '#ffe066', 'center'); const s = Math.floor(runT / 60); label(`${s / 60 | 0}:${String(s % 60).padStart(2, '0')}   BEST ${won(record)}`, x, cv.height * .305, 20 * u, '#fff', 'center'); walked(x, cv.height * .4, u, false); endMarks(x, cv.height * .505, u);
  if (t >= scene.done) { box(x - 90 * u, cv.height * .85, 180 * u, 52 * u, 26 * u, '#e8344c', '#0d0a16', 4 * u); label('재도전', x, cv.height * .85 + 27 * u, 26 * u, '#fff', 'center'); cross(); } g.globalAlpha = 1;
}
// 본 엔딩만 그림이 채워진다: 해, 뜬 눈, 오르골
function endMark(n, X, y, u, got) {
  g.beginPath(); g.arc(X, y, 18 * u, 0, 7); g.fillStyle = got ? ['#4a6aa8', '#6a2a4a', '#2a2c66'][n] : '#1a1526'; g.fill(); g.lineWidth = 2.5 * u; g.strokeStyle = got ? '#fff4cc' : '#4a4360'; g.stroke(); if (!got) { label('?', X, y + u, 18 * u, '#8d86a8', 'center'); return; }
  if (n === 0) { g.fillStyle = '#ffe08a'; g.beginPath(); g.arc(X, y + 4 * u, 8 * u, Math.PI, 0); g.fill(); g.fillRect(X - 12 * u, y + 5 * u, 24 * u, 2.5 * u); for (const a of [-2.4, -1.57, -.74]) g.fillRect(X + Math.cos(a) * 12.5 * u - 1.2 * u, y + 4 * u + Math.sin(a) * 12.5 * u - 1.2 * u, 2.4 * u, 2.4 * u); }
  if (n === 1) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(X, y, 12 * u, 7 * u, 0, 0, 7); g.fill(); g.fillStyle = '#e8344c'; g.beginPath(); g.arc(X, y, 5 * u, 0, 7); g.fill(); }
  if (n === 2) sprite(SPR.musicbox, X, y, 22 * u);
}
function endMarks(x, y, u) {
  if (!foundEnds.length && mode !== 'win') return; ENDS.forEach((e, n) => endMark(n, x + (n - 1) * 52 * u, y, u, foundEnds.includes(e) || mode === 'win' && scene.kind === e));
}
