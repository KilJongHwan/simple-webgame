'use strict';
// 세 가지 엔딩. silence: 심장이 덜 찬 채로 나와 도시와 인류가 꺼진다, pulse: 다섯 조각으로 심장이 다시 뛴다, song: 솔렌이 핵까지 내주고 풀려난다
// 가게를 털었다면 어느 쪽이든 주인들이 따라 나오고, 노래를 들은 주인만 잠든다
const ENDS = ['silence', 'pulse', 'song'], END_NAMES = ['침묵', '고동', '자장가'], scene = { kind: 'silence', at: 0, pack: 0, act: 0, show: 0, done: 0, beams: [] };
const endingOf = () => !whole() ? 'silence' : engine.s[SHARD.core - 1] ? 'song' : 'pulse', stilled = () => mode === 'win' && scene.kind === 'silence' && modeT > scene.act + 70;
let foundEnds = []; try { foundEnds = JSON.parse(localStorage.getItem('hush-cargo-ends')) || []; } catch { /* 저장소를 못 쓰는 환경 */ }
function finish(kind) {
  const n = Math.min(24, hauled.length), stand = Math.round(VW * .34 / .6); Object.assign(scene, { kind, pack: 70 + stand + 20, beams: [] }); scene.act = scene.pack + n * 7 + 50; scene.show = scene.act + (kind === 'silence' ? 150 : 0); scene.done = scene.show + 90;
  if (!foundEnds.includes(kind) && runFrom === 1) { foundEnds.push(kind); try { localStorage.setItem('hush-cargo-ends', JSON.stringify(foundEnds)); } catch { /* 저장소를 못 쓰는 환경 */ } }
  tell('end', kind, hauled.slice(), [...robbed], total); for (const k in input) if (k !== 'mx' && k !== 'my') input[k] = 0; P.inv = 0; resetRaid(); lift.on = false; setMode('win'); sfx.set();
}
function stepScene() {
  const t = modeT, n = Math.min(24, hauled.length); if (t >= scene.pack && t < scene.pack + n * 7 && (t - scene.pack) % 7 === 0) sfx.gem();
  if (scene.kind === 'song') { if (t > 60 && t % 34 === 0) sfx.note(t / 34 | 0); if (t === scene.act) sfx.choir(.8); }
  if (scene.kind === 'pulse') { if (t > 60 && t % BEAT === 0) sfx.beat(.8); if (t === scene.act) { sfx.toll(); sfx.choir(.6); } }
  if (scene.kind === 'silence') { const gap1 = t < scene.act - 120 ? BEAT : t < scene.act ? BEAT * 2 : 0; if (gap1 && t > 60 && t % gap1 === 0) sfx.beat(t < scene.act - 120 ? .7 : .4); if (t === scene.act + 70) { sfx.beat(1.4); sfx.crack(1); } }
  if (robbed.size && scene.kind !== 'song' && !stilled()) { if (t === scene.act) { sfx.roar(); P.shake = 8; } if (t > scene.act + 30 && t < scene.act + 260 && t % 34 === 0) { scene.beams.push({ t: 0, k: R() }); sfx.laser(.25); } }
  for (const b of scene.beams) b.t++; P.shake *= .9;
}
// 엔딩에서 주인을 그린다. mood 는 'sleep' 이나 'angry'
function drawFace(k, x, y, mood) { const K = KEEPERS[k - 1]; drawBoss(K, x, y - K.h, mood, 1); }
function drawScene() {
  const t = modeT, W1 = VW + 1, H1 = VH + 1, G = Math.round(VH * .76), kind = scene.kind, lull = kind === 'song', dark = kind === 'silence', mad = robbed.size > 0 && !lull, ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }, k = kind === 'pulse' ? ease((t - 60) / 330) : 0, still1 = dark ? ease((t - scene.act - 40) / 150) : 0, f = (c, x, y, w, h) => { vg.fillStyle = c; vg.fillRect(Math.round(x), Math.round(y), w, h); }, disc = (c, x, y, r) => { vg.fillStyle = c; vg.beginPath(); vg.arc(x, y, r, 0, 7); vg.fill(); };
  const warm = mad ? [[34, 16, 26], [166, 68, 44]] : [[44, 54, 74], [188, 152, 116]], top = mix([8, 9, 18], warm[0], k), low = mix(lull ? [38, 44, 62] : [30, 30, 46], warm[1], k);
  const p = brush; f(p.lg(0, 0, 0, G, css(top), css(mix(top, low, .55)), css(low)), 0, 0, W1, H1);
  vg.globalAlpha = (1 - k) * (1 - still1); for (let n = 0; n < 70; n++) if ((tick + n * 31) % 140 > 12) p.el(n % 7 ? '#cfd8ff' : '#fff6d8', (n * n * 37 + n * 61) % W1, (n * n * 13 + n * 53) % (G * .8 | 0), .25 + n % 5 * .11); vg.globalAlpha = 1;
  // 지는 달. 쫓길 때는 도시의 탐조등이 하늘을 훑는다
  const mr = lull ? 30 : 17, mx = lull ? VW * .84 : VW * .2, my = lull ? VH * .27 : VH * .22 + k * VH * .75; { const c = mix([196, 190, 168], low, k * .4); p.el(p.rg(mx, my, mr * 3, 'rgba(232,236,255,.34)', 'rgba(232,236,255,.1)', 'rgba(232,236,255,0)'), mx, my, mr * 3).el(p.rg(mx - mr * .3, my - mr * .35, mr * 1.5, css(mix(c, [255, 255, 255], .4)), css(c), css(mix(c, low, .45))), mx, my, mr); oculus(vg, mx, my, mr * .74, 0, { c: css(mix([43, 46, 49], low, k * .4)), w: mr * .04, rays: false }); }
  if (mad && !stilled()) for (let n = 0; n < 4; n++) { const x = VW * (.08 + n * .28), a = Math.sin(t * .013 + n * 1.9) * .55, X = x + Math.sin(a) * VH * 1.1, Y = G - Math.cos(a) * VH * 1.1, w = 26 * clamp((t - 20 - n * 14) / 30, 0, 1); if (w > 0) p.sh(p.lg(x, G, X, Y, 'rgba(206,64,42,.4)', 'rgba(206,74,46,0)'), new Path2D(`M${x - 2} ${G}L${X - w * Math.cos(a)} ${Y - w * Math.sin(a)}L${X + w * Math.cos(a)} ${Y + w * Math.sin(a)}L${x + 2} ${G}Z`)); }
  if (k > 0) { const sx = VW * .8, sy = G + 26 - k * 74; p.el(p.rg(sx, sy, 130, 'rgba(255,240,192,.75)', 'rgba(255,214,150,.22)', 'rgba(255,200,140,0)'), sx, sy, 130).el(p.rg(sx, sy, 18, '#ffffff', '#fff4cc', '#ffe6a4'), sx, sy, 17); }
  // 멀리 겹친 언덕과, 땅에 반쯤 잠긴 도시의 지붕
  const line = (h, c) => { vg.fillStyle = c; vg.beginPath(); vg.moveTo(0, H1); for (let x = 0; x <= W1 + 3; x += 3) vg.lineTo(x, h(x)); vg.lineTo(W1 + 3, H1); vg.fill(); };
  for (const [d, a, w, o] of [[.82, 15, .015, 2], [.62, 12, .021, 1], [.36, 9, .034, 4]]) { const c = mix(mix([12, 13, 22], [52, 54, 66], k), low, d); line(x => G - 26 * d - 4 + Math.sin(x * w + o) * a * d + Math.sin(x * w * 2.7) * 3, p.lg(0, G - 40, 0, G, css(c), css(mix(c, low, .35)))); if (!dark) farLights(d, x => G - 26 * d - 4 + Math.sin(x * w + o) * a * d + Math.sin(x * w * 2.7) * 3, t); }
  if (lull) farCity(p, VW * .44, G - 27, ease((t - scene.act) / 130)); if (lull) SERAPH.draw(vg, VW * .85, G - 30 + Math.sin(tick * .02) * 3, .8, POISE.idle1, { form: 1, tears: 0, fire: .9, flow: Math.sin(tick * .013) * .3, eye: .5, face: -1, look: [1, 0], poor: FS < 3 });
  const wall = mix([12, 12, 20], [38, 35, 44], k), roof = mix([18, 18, 28], [54, 46, 54], k), glow = mix(low, [255, 240, 210], .3);
  for (let n = 0; n < 9; n++) {
    const x = n * VW / 8.4 - 6, w = 17 + (n * 7) % 13, h = 14 + (n * 11) % 24, y = G + 3 - h, R1 = p.lg(x - 3, 0, x + w + 3, 0, css(roof), css(mix(roof, glow, .3 * k + .06))); f(p.lg(x, 0, x + w, 0, css(wall), css(mix(wall, glow, .22 * k + .05))), x, y, w, h + 4); vg.fillStyle = R1; vg.beginPath(); for (const [X, w2, h2] of [[x + w / 2, w * .6, w * (1.1 + n % 3 * .4)], [x + 1, 2.6, 9], [x + w - 1, 2.6, 9]]) { vg.moveTo(X - w2, y + .6); vg.lineTo(X - w2 * .2, y - h2 * .75); vg.lineTo(X, y - h2); vg.lineTo(X + w2 * .2, y - h2 * .75); vg.lineTo(X + w2, y + .6); } vg.fill();
    const lit1 = dark ? t < scene.act - 150 + n * 24 : t > 90 + n * 30; for (let u = 3; u < w - 4; u += 6) for (let v = 5; v < h - 4; v += 8) { if (lit1) p.el('rgba(255,190,100,.2)', x + u + 1.5, y + v + 2, 4); p.bx(lit1 ? '#ffd68a' : css(mix(wall, [0, 0, 0], .3)), x + u, y + v, 3, 4.2, 1.2).seg(css(wall), .35, x + u + 1.5, y + v, x + u + 1.5, y + v + 4.2); }
  }
  const hill = x => G + Math.sin(x * .05) * 1.2 + Math.sin(x * .13) * .6, soil = mix([13, 16, 22], [30, 33, 32], k), rim = mix([62, 74, 76], [146, 138, 104], k); line(hill, p.lg(0, G, 0, H1, css(mix(soil, rim, .28)), css(soil), css(mix(soil, [6, 6, 20], .55))));
  for (let n = 0; n < W1; n += 1.3) { const q = Math.abs(Math.sin(n * 91.7)), h = 1.2 + q * 3.2, w = Math.sin(tick * .025 + n * .08) * .9; p.ln(css(mix(soil, rim, .45 + q * .55)), .55, new Path2D(`M${n} ${hill(n) + .6}q0 ${-h * .6} ${w + q - .5} ${-h}`)); }
  for (let n = 0; n < 60; n++) { const x = n * 59 % W1, y = G + 7 + n * 23 % Math.max(1, H1 - G - 8); p.ln(css(mix(soil, rim, .3), .6), .5, new Path2D(`M${x} ${y}q.2 -1.6 -.6 -2.6M${x + .8} ${y}q.1 -1.4 .9 -2.2`)); if (n % 9 === 0) p.el(lull ? '#9fb8ff' : '#fff0c0', x + 2, y - 2.4, .6); }
  // 승강기가 올라오고 도둑이 걸어 나온다
  const lx = Math.round(VW * .2), stopX = Math.round(VW * .54), rise = Math.round((1 - ease(t / 55)) * 60); vg.save(); vg.beginPath(); vg.rect(0, 0, W1, G + 1); vg.clip(); drawLift(lx, G + rise, { quiet: !mad, to: 0, open: 1 }); vg.restore();
  const n = Math.min(24, hauled.length), out = Math.max(0, Math.floor((t - scene.pack) / 7)), pile = k1 => { let row = 0, left = k1, wide = 7; while (left >= wide) { left -= wide; row++; wide = Math.max(1, wide - 1); } return [stopX + 24 + row * 6 + left * 12, G - row * 9]; };
  const flee = mad ? Math.max(0, (dark ? Math.min(t, scene.act + 70) : t) - scene.act - 26) * 1.5 : 0, X = Math.min(stopX, lx + Math.max(0, t - 62) * .6) + flee, walking = X < stopX || flee > 0 && !stilled(), bag = Math.min(1, 1 - out / Math.max(1, n));
  // 쫓아 나온 주인들, 또는 자장가에 잠든 주인들
  if (mad && t > scene.act - 10) [...robbed].forEach((id, q) => { const a = (dark ? Math.min(t, scene.act + 70) : t) - scene.act - q * 9, up = ease(a / 26), x = Math.round(lx - 34 + q * 30 + Math.max(0, a - 40) * .62); if (a > 0) { vg.save(); vg.beginPath(); vg.rect(0, 0, W1, G + 1); vg.clip(); drawFace(id, x, G + Math.round((1 - up) * 24) - (a > 40 && !stilled() ? Math.abs(Math.round(Math.sin(a * .3) * 3)) : 0), stilled() ? 'sleep' : 'angry'); vg.restore(); } });
  if (lull) [1, 2, 3, 4, 5, 6].forEach((id, q) => { const up = ease((t - 150 - q * 26) / 50); if (up <= 0) return; const x = Math.round(q < 4 ? 5 + q * 23 : VW - 50 + (q - 4) * 24), y = G + Math.round((1 - up) * 24); vg.save(); vg.beginPath(); vg.rect(0, 0, W1, G + 1); vg.clip(); drawFace(id, x, y + Math.round(Math.sin(tick * .04 + q)), 'sleep'); vg.restore(); });
  if (X > lx + 4 && bag > 0 && n) { const r = Math.round((4 + Math.min(8, n * .5)) * (.5 + bag * .5)), bx = X - 9 - r * .5, by = G - r + 1; p.el(INK, bx, by, r + .5).el(p.rg(bx - r * .3, by - r * .4, r * 1.5, '#d8aa70', '#a8794a', '#5c3a20'), bx, by, r).ln('rgba(60,34,16,.6)', .4, new Path2D(`M${bx - r * .4} ${by - r * .5}q${r * .3} ${r * .6} 0 ${r}`)).bx('#ffce6a', bx + r * .5, by - r * .85, 3, 1.3, .5); }
  for (let q = 0; q < Math.min(n, out + 1); q++) { const [px1, py] = pile(q), a = clamp((t - scene.pack - q * 7) / 18, 0, 1), c = SPR[hauled[hauled.length - n + q]], x = stopX - 6 + (px1 - stopX + 6) * a, y = py - Math.sin(a * 3.14) * 34; if (t >= scene.pack + q * 7) lay(c, x - c.width / RES / 2 + 1, y - c.height / RES + 2); }
  if (t > 62) {
    const look = { mx: input.mx, my: input.my, x: cam.x, y: cam.y }; cam.x = cam.y = 0; input.mx = (X + 60) / VW; input.my = (G - 4) / VH;
    [...team].reverse().forEach(p => { const x = X - (p === me ? 0 : 19), was = { ...p }; P = p; if (p !== me) p.in = { ...p.in, ax: 1, ay: .1, d: 30 }; Object.assign(P, { x, y: G - 11, vx: walking ? flee ? 1.6 : .6 : 0, ground: true, step: t * (flee ? 1.4 : .7) + (p === me ? 0 : 2), inv: 0, jet: false, face: 1, dead: 0, grind: 0, held: null }); if (x < VW + 30 && x > lx - 6) drawPlayer(0, 0); Object.assign(P, was); });
    P = me; input.mx = look.mx; input.my = look.my; cam.x = look.x; cam.y = look.y;
    if (lull && t > scene.act) { const q = t % 80 / 80; snore(X + 9 + q * 6, G - 18 - q * 14, q); }
    if (lull && t > scene.pack) { lay(SPR.musicbox, stopX - 15, G - 8); for (let q = 0; q < 6; q++) { const a = (t * .5 + q * 20) % 120, x = stopX - 12 + Math.sin(a * .06 + q) * 14 + (q - 3) * a * .25, y = G - 14 - a; vg.globalAlpha = 1 - a / 120; p.el('#bfe6ff', x, y, 1.4, 1.05, -.4).ln('#bfe6ff', .55, new Path2D(`M${x + 1.2} ${y - .3}v-5q1 1.4 2.4 1.6`)); } vg.globalAlpha = 1; }
  }
  if (kind === 'pulse') for (let q = 0; q < 6; q++) { const x = (t * .5 + q * 47) % (VW + 60) - 30, y = VH * .3 + Math.sin(q * 2 + t * .02) * 10 + q * 5, w = Math.sin(t * .22 + q) * 2; vg.globalAlpha = k; p.ln('#2c2a4a', .8, new Path2D(`M${x - 4} ${y - w}q2.4 -1.6 4 1q1.6 -2.6 4 -1`)); vg.globalAlpha = 1; }
  if (still1 > 0) { const r = 150 * (1 - still1) + 1; p.sh(p.rg(X + 3, G - 6, r * 1.6, `rgba(3,4,8,0)`, `rgba(3,4,8,${still1 * .5})`, `rgba(3,4,8,${still1 * .86})`), new Path2D(`M0 0H${W1}V${H1}H0Z`)); }
  const u = unit(), sx = cv.width / VW, sy = cv.height / VH, j = (R() - .5) * P.shake * sx * .5; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(view, j, 0, (VW + 1) * sx, (VH + 1) * sy); g.imageSmoothingEnabled = true;
  for (const b of scene.beams) if (b.t < 16 && robbed.size) { const c = KEEPERS[[...robbed][b.k * robbed.size | 0] - 1].color, y0 = (G - 11) * sy, y1 = (G - 40 - b.k * 50) * sy; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (const [w, a, q] of [[9, .25, c], [4, .8, c], [1.6, 1, [255, 255, 255]]]) { g.strokeStyle = css(q, a * (1 - b.t / 16)); g.lineWidth = w * sx * .6; g.beginPath(); g.moveTo(lx * sx, y0); g.lineTo(cv.width * 1.1, y1); g.stroke(); } g.restore(); }
  // 결과: 판 돈, 걸린 시간, 지나온 길
  const a = ease((t - scene.show) / 60), x = cv.width / 2; if (t < 20) { g.fillStyle = `rgba(7,6,12,${1 - t / 20})`; g.fillRect(0, 0, cv.width, cv.height); } if (a <= 0) return;
  g.globalAlpha = a; heading(END_NAMES[ENDS.indexOf(kind)] || '', x, cv.height * .09, 34 * u, lull ? '#ffe6a8' : dark ? '#8d93a6' : '#ffc79a'); label(won(Math.round(total * ease((t - scene.show) / 90))), x, cv.height * .21, 62 * u, '#e3c486', 'center'); const s = Math.floor(runT / 60); label(`${s / 60 | 0}:${String(s % 60).padStart(2, '0')}   최고 기록 ${won(record)}`, x, cv.height * .305, 18 * u, UI.bone, 'center'); walked(x, cv.height * .4, u, false); endMarks(x, cv.height * .505, u);
  g.globalAlpha = 1; if (t >= scene.done) cross();
}
// 먼 언덕의 불빛. 살아남은 사람들이 하나씩 등을 켠다
function farLights(d, h, t) { for (let n = 0; n < 9; n++) { const on = clamp((t - 130 - n * 26 - d * 90) / 20, 0, 1); if (!on) continue; const x = (n * 47 + d * 190) % VW, y = h(x) + 2 + n % 3 * 2.4; vg.globalAlpha = on; brush.el('rgba(255,178,96,.22)', x, y, 3.4).el('#ffe2ac', x, y, .75); vg.globalAlpha = 1; } }
// 지평선 너머의 다른 도시. 솔렌이 풀려난 뒤 그곳에도 불이 들어온다
function farCity(p, x, y, k) {
  aura(p, vg, x, y - 6, 58, '255,206,130', k * (.45 + throb() * .25)); for (let n = 0; n < 13; n++) { const X = x - 32 + n * 5.2, h = 7 + (n * 7) % 11 + (n === 6 ? 13 : 0); p.bx(css([22 + k * 20, 24 + k * 16, 36 + k * 8]), X, y - h, 4.4, h + 9).sh(css([22 + k * 20, 24 + k * 16, 36 + k * 8]), new Path2D(`M${X - .4} ${y - h}L${X + 2.2} ${y - h - 5}L${X + 4.8} ${y - h}Z`)); if (k * 13 > n) for (let v = 2; v < h; v += 3) p.bx('#ffdf9a', X + 1 + (n + v) % 2 * 1.4, y - h + v, .9, 1.2); }
}
// 본 엔딩만 그림이 채워진다: 깨진 심장, 뛰는 심장, 오르골
function endMark(n, X, y, u, got) {
  g.beginPath(); g.arc(X, y, 18 * u, 0, 7); g.fillStyle = got ? ['#20232e', '#4a2422', '#3a3148'][n] : 'rgba(15,17,24,.7)'; g.fill(); g.lineWidth = (got ? 1.8 : 1) * u; g.strokeStyle = got ? UI.brass : UI.line; g.stroke(); if (!got) { write('?', X, y + u, 17 * u, UI.mute, 'center'); return; }
  if (n < 2) drawEngine(g, X, y, 11 * u, n ? [1, 1, 1, 1, 1, 0] : [1, 2, 1, 2, 2, 0], { dim: !n });
  if (n === 2) sprite(SPR.musicbox, X, y, 22 * u);
}
function endMarks(x, y, u) { ENDS.forEach((e, n) => endMark(n, x + (n - 1) * 52 * u, y, u, foundEnds.includes(e) || scene.kind === e)); }
