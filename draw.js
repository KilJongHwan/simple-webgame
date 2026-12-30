'use strict';
function layer(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
const TINT = { sun: [1.5, 1.15, .5], skull: [.2, .5, .6], egg: [.2, .55, .25] };

// ---------- 화면 ----------
const cv = document.getElementById('c'), g = cv.getContext('2d');
// FS: 그림 층은 한 칸을 네 점(폰은 세 점)으로 그린다
let DPR = 1, FS = 4, VW = 350, VH = 190, view, low, lowg, vg, img, px, LW, LH, lc, lg, limg, ec, eg, eimg, lr, op;
function resize() {
  DPR = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(innerWidth * DPR); cv.height = Math.round(innerHeight * DPR);
  VW = touch.on ? 290 : 350; VH = clamp(Math.round(VW * cv.height / Math.max(1, cv.width)), 120, 420);
  // 한 칸씩 여유를 두고 그려서 카메라가 칸 사이를 부드럽게 지나간다
  FS = touch.on ? 3 : 4; [view, vg] = layer((VW + 1) * FS, (VH + 1) * FS); vg.scale(FS, FS); [low, lowg] = layer(VW + 1, VH + 1); img = lowg.createImageData(VW + 1, VH + 1); px = new Uint32Array(img.data.buffer);
  LW = Math.ceil(VW / 4) + 2; LH = Math.ceil(VH / 4) + 2; [lc, lg] = layer(LW, LH); [ec, eg] = layer(LW, LH); limg = lg.createImageData(LW, LH); eimg = eg.createImageData(LW, LH);
  lr = new Float32Array(LW * LH * 3); op = new Float32Array(LW * LH);
}
addEventListener('resize', resize); resize();
function render() {
  if (mode === 'win') { vg.imageSmoothingEnabled = true; drawScene(); if (portrait()) turnPhone(); return; }
  const ox = cam.x | 0, oy = cam.y | 0;
  const RW = VW + 1, RH = VH + 1;
  dress(stage); const real = isReal(); vg.clearRect(0, 0, RW, RH); if (!real) { paint(ox, oy, RW, RH); lowg.putImageData(img, 0, 0); vg.imageSmoothingEnabled = false; vg.drawImage(low, 0, 0); vg.imageSmoothingEnabled = true; }
  drawParts(ox, oy); drawSlabs(ox, oy);
  vg.globalAlpha = .7; drawDecor(ox, oy); vg.globalAlpha = 1; drawDoors(ox, oy); drawShop(ox, oy); drawGims(ox, oy); drawTraps(ox, oy); drawMobs(ox, oy);
  drawLoot(ox, oy);
  if (mode !== 'title') everyone(() => { if (!P.held || P.dead) return; // 능력이 미치는 범위
    const [c, r] = { crown: ['#ffd24a', 62], sun: ['#ff9a3c', 46], skull: ['#8ff5ff', 90], idol: ['#ffd24a', 12] }[P.held.name] || ['', 0], self = P.held.name !== 'sun', X = (self ? P.x + 3 : P.held.x + 4) - ox, Y = (self ? P.y + 5 : P.held.y + 4) - oy, n = Math.round(r * .55) + 6;
    if (r) { vg.fillStyle = c; for (let k = 0; k < n; k++) { const a = k / n * 6.283 + tick * .012; vg.fillRect(Math.round(X + Math.cos(a) * r), Math.round(Y + Math.sin(a) * r), 1, 1); } }
  });
  drawBombs(ox, oy);
  if (mode !== 'title') everyone(() => { if (!P.dead) drawPlayer(ox, oy); });
  if (keeper.state === 'angry') drawKeeper(ox, oy);
  for (const q of rings) { const u = q.t / 18, r = q.r * (1 - (1 - u) ** 2), n = Math.round(r * 1.6) + 8; vg.fillStyle = q.c || '#ffe066'; for (let k = 0; k < n; k++) { const a = k / n * 6.283; vg.fillRect(Math.round(q.x - ox + Math.cos(a) * r), Math.round(q.y - oy + Math.sin(a) * r), u < .6 ? 2 : 1, u < .6 ? 2 : 1); } }
  drawWorm(ox, oy); light(ox, oy); const shot = real && compose(ox, oy, RW, RH);

  const sx = cv.width / VW, sy = cv.height / VH, jx = (R() - .5) * P.shake * sx * .5, jy = (R() - .5) * P.shake * sy * .5;
  if (shot) { g.setTransform(1, 0, 0, 1, jx, jy); g.imageSmoothingEnabled = true; g.drawImage(shot, 0, 0, cv.width, cv.height); g.setTransform(1, 0, 0, 1, jx - (cam.x - ox) * sx, jy - (cam.y - oy) * sy); }
  else { g.setTransform(1, 0, 0, 1, jx - (cam.x - ox) * sx, jy - (cam.y - oy) * sy); g.imageSmoothingEnabled = false; g.drawImage(view, 0, 0, (VW + 1) * sx, (VH + 1) * sy); }
  g.imageSmoothingEnabled = true; const lx = -(ox & 3) * sx, ly = -(oy & 3) * sy, w = LW * 4 * sx, h = LH * 4 * sy;
  if (!shot) { g.globalCompositeOperation = 'multiply'; g.drawImage(lc, lx, ly, w, h); }
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = .55; g.drawImage(ec, lx, ly, w, h); g.globalAlpha = 1;
  const halo = (X, Y, r, c, a) => { if (shot) a *= .45; const x = (X - ox) * sx, y = (Y - oy) * sy, q = g.createRadialGradient(x, y, 0, x, y, r * sx); q.addColorStop(0, css(c, a)); q.addColorStop(1, css(c, 0)); g.fillStyle = q; g.fillRect(x - r * sx, y - r * sx, r * 2 * sx, r * 2 * sx); };
  if (mode !== 'title') for (const p of team) if (!p.dead) halo(p.x + 3, p.y + 4, 70, [255, 176, 96], .2); for (const e of exits) halo(e.x, e.y - 24, 70, e.quiet ? [110, 180, 255] : [255, 150, 80], .28); if (shop.on) for (const a of [-52, 52]) halo(shop.x + a, shop.y - 30, 44, boss().halo, .3); for (const l of lamps) if (Math.abs(l.x - cam.x - VW / 2) < VW && Math.abs(l.y - cam.y - VH / 2) < VH) halo(l.x + (l.hang ? 0 : Math.cos(l.a) < 0 ? -6 : 6), l.y + (l.hang ? 15 : -18), 30, [255, 196, 100], .3);
  for (const o of loot) if (!o.price && o.mate == null) halo(o.x + o.k.w / 2, o.y + o.k.h / 2, 24, [255, 214, 120], .16);
  if (P.flash > .01) { g.fillStyle = `rgba(255,210,140,${P.flash})`; g.fillRect(0, 0, cv.width * 1.1, cv.height * 1.1); }
  g.globalCompositeOperation = 'source-over'; g.setTransform(1, 0, 0, 1, 0, 0);
  const vig = g.createRadialGradient(cv.width / 2, cv.height / 2, cv.height * .42, cv.width / 2, cv.height / 2, cv.width * .66); vig.addColorStop(0, 'rgba(6,4,16,0)'); vig.addColorStop(1, 'rgba(6,4,16,.62)'); g.fillStyle = vig; g.fillRect(0, 0, cv.width, cv.height);
  if (mode === 'title') title(); else { hud(sx, sy); if (mode === 'over' || mode === 'win') over(); else if (touch.on) thumbs(); drawFresh(); }
  if (mode === 'play' && modeT < 26) { const r = (modeT / 26) ** 2 * cv.width * .8, x = (P.x + 3 - cam.x) * sx, y = (P.y + 5 - cam.y) * sy; g.fillStyle = '#07060c'; g.beginPath(); g.rect(0, 0, cv.width, cv.height); g.arc(x, y, r, 0, 7, true); g.fill(); }
  if (portrait()) turnPhone();
}
function light(ox, oy) {
  const bx = ox >> 2, by = oy >> 2;
  for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) {
    const o = y * LW + x; let solid = 0, sky = 0, r = 0, G = 0, b = 0;
    for (let q = 0; q < 8; q++) {
      const X = Math.min(W - 1, (bx + x) * 4 + (q & 3)), Y = Math.min(H - 1, (by + y) * 4 + (q > 3 ? 2 : 0) + (q & 1)), c = m[Y * W + X];
      if (SOLID[c]) solid++; if (Y < surf[X] && !SOLID[c]) sky++; const e = GLOW[c]; if (e) { r += e[0]; G += e[1]; b += e[2]; }
    }
    op[o] = .95 - solid / 8 * .2; const s = sky / 8 * .85; r /= 5; G /= 5; b /= 5;
    lr[o * 3] = Math.max(s, r); lr[o * 3 + 1] = Math.max(s, G); lr[o * 3 + 2] = Math.max(s * 1.15, b);
    eimg.data[o * 4] = r * 150; eimg.data[o * 4 + 1] = G * 150; eimg.data[o * 4 + 2] = b * 150; eimg.data[o * 4 + 3] = 255;
  }
  const spot = (x, y, r, G, b) => { const X = (x >> 2) - bx, Y = (y >> 2) - by; if (X < 0 || Y < 0 || X >= LW || Y >= LH) return; const o = (Y * LW + X) * 3; lr[o] = Math.max(lr[o], r); lr[o + 1] = Math.max(lr[o + 1], G); lr[o + 2] = Math.max(lr[o + 2], b); };
  if (mode !== 'title') everyone(() => {
    if (P.dead) return; const { gx, gy, ax, ay } = aim(), a = 1.15 + lv.lamp * .3; spot(gx, gy, a, a * .92, a * .8);
    // 머리 전등: 보는 쪽으로 멀리 비춘다
    for (let k = 8; k < 120 + lv.lamp * 40; k += 4) { const X = (gx + ax * k) | 0, Y = (gy + ay * k) | 0; if (X < 1 || X >= W - 1 || Y < 1 || Y >= H - 1) break; const u = a * (1.05 - k / (230 + lv.lamp * 60)); spot(X, Y, u, u * .93, u * .78); if (SOLID[m[Y * W + X]]) break; }
  });
  glowSpots(spot);
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) spread(x, y, -1);
    for (let y = LH - 1; y >= 0; y--) for (let x = LW - 1; x >= 0; x--) spread(x, y, 1);
  }
  const A = mode === 'title' ? theme.amb.map(v => v + 60) : stage === 5 && cycle.on ? [190, 70, 84] : stage === 2 && cycle.on ? theme.amb.map(v => v + 34) : mood === 'dark' ? theme.amb.map(v => v * .55) : theme.amb, D = limg.data; for (let o = 0; o < LW * LH; o++) { D[o * 4] = A[0] + lr[o * 3] * 170; D[o * 4 + 1] = A[1] + lr[o * 3 + 1] * 165; D[o * 4 + 2] = A[2] + lr[o * 3 + 2] * 150; D[o * 4 + 3] = 255; }
  lg.putImageData(limg, 0, 0); eg.putImageData(eimg, 0, 0);
}
// 빛나는 것들
function glowSpots(spot) {
  if (shop.on) { const open = keeper.state === 'open', r = open && stealing() ? .35 : 1; for (const a of [-52, 52]) { const l = boss().light; spot(shop.x + a, shop.y - 31, l[0], l[1] * r, l[2] * r); } if (open) spot(keeper.x + 9, keeper.y - 2, 1.6, 1.2 * r, .5 * r); if (keeper.state === 'angry') spot(keeper.x + 9, keeper.y + 5, ...boss().color.map(v => v / 170)); }
  lightGims(spot);
  for (const e of exits) { const c = e.quiet ? [.8, 1.2, 1.7] : [1.7, 1, .5]; spot(e.x, e.y - 26, ...c); spot(e.x, e.y - 10, ...c.map(v => v * .75)); } spot(start.x, start.y - 12, .7, .6, .7);
  for (const t of traps) if (t.kind === 'arrow' && t.on) spot(t.x + t.s * 2, t.y, .5, .14, .12);
  for (const p of team) if (p.beam && p.beam.on) spot(p.beam.x, p.beam.y, 1.4, 1, .5);
  if (worm.on) spot(worm.x, worm.y, .9, .25, .3);
  for (const o of loot) { const e = TINT[o.name] || [.42, .36, .2]; spot(o.x + o.k.w / 2, o.y + o.k.h / 2, e[0], e[1], e[2]); }
  for (const b of bombs) spot(b.x, b.y, 1, .5, .2);
  for (const p of parts) { const e = GLOW[p.c]; if (e) spot(p.x, p.y, e[0] * .8, e[1] * .8, e[2] * .8); }
  for (const s of slimes) { const e = GLOW[s.c]; if (e) spot(s.x + 4, s.y + 3, e[0], e[1], e[2]); }
}
function spread(x, y, d) {
  const o = y * LW + x, a = op[o], hx = x + d >= 0 && x + d < LW ? o + d : -1, vy = y + d >= 0 && y + d < LH ? o + d * LW : -1;
  for (let c = 0; c < 3; c++) { let v = lr[o * 3 + c]; if (hx >= 0) v = Math.max(v, lr[hx * 3 + c] * a); if (vy >= 0) v = Math.max(v, lr[vy * 3 + c] * a); lr[o * 3 + c] = v; }
}

// ---------- 화면 글자와 표시 ----------
const unit = () => clamp(Math.min(cv.height / 620, cv.width / 1000), .4, 4);
const font = (s, w) => { g.font = `${w || 900} ${s}px "Arial Rounded MT Bold","Malgun Gothic",system-ui,sans-serif`; };
function label(t, x, y, size, color, align, line) { font(size); g.textAlign = align || 'left'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = line || size * .24; g.strokeStyle = '#0d0a16'; g.strokeText(t, x, y); g.fillStyle = color || '#fff'; g.fillText(t, x, y); }
function box(x, y, w, h, r, fill, stroke, lw) { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.lineWidth = lw || 2; g.strokeStyle = stroke; g.stroke(); } }
function sprite(c, x, y, size) { const k = size / Math.max(c.width, c.height); g.imageSmoothingEnabled = true; g.drawImage(c, x - c.width * k / 2, y - c.height * k / 2, c.width * k, c.height * k); }
function keycap(t, x, y, u) { const w = Math.max(30, 16 + t.length * 13) * u; box(x - w / 2, y - 13 * u, w, 30 * u, 7 * u, '#8d8aa0'); box(x - w / 2, y - 15 * u, w, 28 * u, 7 * u, '#f7f3ff'); font(15 * u); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#241c33'; g.fillText(t, x, y); }
function mouse(x, y, u, right) { box(x - 12 * u, y - 17 * u, 24 * u, 34 * u, 12 * u, '#f7f3ff'); g.save(); g.beginPath(); g.roundRect(x - 12 * u, y - 17 * u, 24 * u, 34 * u, 12 * u); g.clip(); g.fillStyle = '#ff8a3c'; g.fillRect(right ? x + u : x - 12 * u, y - 17 * u, 11 * u, 15 * u); g.restore(); }
function cross() {
  if (touch.on) return;
  const u = unit(), x = input.mx * cv.width, y = input.my * cv.height; g.lineWidth = 5 * u; for (const [c, w] of [['#0d0a16', 5], [P.held ? '#8ff5ff' : '#fff', 2.4]]) { g.strokeStyle = c; g.lineWidth = w * u; g.beginPath(); g.arc(x, y, (P.held ? 6 : 9) * u, 0, 7); g.stroke(); }
}
// 보물 능력 표시: 자석, 불꽃, 도망, 방패, 망치, 땅벌레, 선물
function sign(n, x, y, u) {
  const f = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(x + a * u, y + b * u, w * u, h * u); };
  g.beginPath(); g.arc(x, y, 12 * u, 0, 7); g.fillStyle = '#0d0a16'; g.fill(); g.lineWidth = 1.5 * u; g.strokeStyle = '#fff'; g.stroke();
  if (n === 'crown') { f('#ff5d5d', -7, -6, 4, 9); f('#ff5d5d', 3, -6, 4, 9); f('#ff5d5d', -7, 2, 14, 4); f('#fff', -7, -7, 4, 3); f('#fff', 3, -7, 4, 3); }
  if (n === 'sun') { f('#ff8a3c', -5, -2, 10, 9); f('#ff8a3c', -2, -8, 5, 7); f('#ffe066', -2, 2, 5, 5); }
  if (n === 'skull') { f('#8ff5ff', -6, -7, 12, 9); f('#8ff5ff', -4, 2, 8, 4); f('#0d0a16', -4, -4, 3, 4); f('#0d0a16', 1, -4, 3, 4); }
  if (n === 'idol') { f('#5cd0ff', -6, -7, 12, 8); f('#5cd0ff', -4, 1, 8, 4); f('#5cd0ff', -2, 5, 4, 2); f('#fff', -1, -5, 2, 9); f('#fff', -4, -3, 8, 2); }
  if (n === 'chest' || n === 'moai') { f(n === 'moai' ? '#b9bfcc' : '#ffb13d', -7, -7, 14, 7); f('#c98a4b', -1.5, 0, 3, 8); }
  if (n === 'egg') { f('#e8647c', -7, -7, 14, 14); f('#2a0a18', -4, -4, 8, 8); f('#fff', -4, -4, 2, 3); f('#fff', 2, -4, 2, 3); f('#fff', -1, 1, 2, 3); }
  if (n === 'musicbox') { f('#bfe6ff', -4, 2, 5, 5); f('#bfe6ff', 0, -8, 2, 13); f('#bfe6ff', 2, -8, 5, 4); }
  if (n === 'vase') { f('#58d977', -7, -3, 14, 10); f('#fff', -1.5, -3, 3, 10); f('#fff', -6, -6, 5, 3); f('#fff', 1, -6, 5, 3); }
}
function heart(x, y, s, c) { for (const [col, o] of [['#0d0a16', 1], [c, 0]]) { g.fillStyle = col; for (const [a, b, w, h] of [[-4, -3, 3, 3], [1, -3, 3, 3], [-4, -1, 8, 2], [-3, 1, 6, 1], [-2, 2, 4, 1], [-1, 3, 2, 1]]) g.fillRect(x + (a - o * .8) * s, y + (b - o * .8) * s, (w + o * 1.6) * s, (h + o * 1.6) * s); } }
function hud(sx, sy) {
  const u = unit() * (touch.on ? 1.22 : 1), at = (x, y) => [(x - cam.x) * sx, (y - cam.y) * sy];
  drawRays(at, sx);
  // 땅벌레가 다가오면 가장자리가 붉어진다
  if (worm.on && !worm.flee) { const d = Math.hypot(worm.x - P.x, worm.y - P.y), k = clamp(1.1 - d / 260, .1, .8) * (.75 + Math.sin(tick * .16) * .25), v = g.createRadialGradient(cv.width / 2, cv.height / 2, cv.height * .35, cv.width / 2, cv.height / 2, cv.width * .62); v.addColorStop(0, 'rgba(190,0,30,0)'); v.addColorStop(1, `rgba(190,0,30,${k})`); g.fillStyle = v; g.fillRect(0, 0, cv.width, cv.height); }
  let pick = null, best = 24; for (const o of loot) if (o.relic) { const d = Math.hypot(o.x + 4 - P.x - 3, o.y - P.y); if (d < best) { best = d; pick = o; } }
  for (const o of loot) {
    if (o.mate != null) continue; const near = Math.hypot(o.x + o.k.w / 2 - P.x - 3, o.y + o.k.h / 2 - P.y - 5) < 68; if (o !== P.held && !o.hit && !near) continue;
    if (o.relic) {
      const [x, y] = at(o.x + 4.5, o.y - 6), set = SETS[setOf[o.name]], close = o === P.held || o === pick || !o.price; if (o.price) label(won(o.price), x, y, 15 * u, money >= o.price ? '#ffe066' : '#ff7b6b', 'center');
      if (close) { const Y = y - (o.price ? 21 : 2) * u; label(GOODS[o.name], x, Y, 17 * u, set ? set.color : '#fff', 'center'); if (set) set.parts.forEach((p, k) => { g.beginPath(); g.arc(x + (k - 1) * 13 * u, Y - 17 * u, 4.5 * u, 0, 7); g.fillStyle = has(p) ? set.color : p === o.name && tick % 40 < 20 ? '#fff' : '#0d0a16'; g.fill(); g.lineWidth = 1.5 * u; g.strokeStyle = set.color; g.stroke(); }); }
      continue;
    }
    const [x, y] = at(o.x + o.k.w / 2, o.y - 8), s = 17 * u; font(s); const w = g.measureText(won(o.v)).width; label(won(o.v), x + 11 * u, y, s, '#ffe066', 'center'); sign(o.name, x - w / 2 - 4 * u, y, u);
  }
  for (const p of pops) { const [x, y] = at(p.x, p.y - Math.min(14, p.t * .6)); g.globalAlpha = clamp((70 - p.t) / 20, 0, 1); label(p.text, x, y, (p.big ? 34 : 19) * u * (p.t < 6 ? 1.35 - p.t * .058 : 1), p.color, 'center'); } g.globalAlpha = 1;
  // 화면 밖 트럭과 가까운 보물
  const edge = (wx, wy, draw) => { const [x, y] = at(wx, wy), M = 40 * u, X = clamp(x, M, cv.width - M), Y = clamp(y, M + 74 * u, cv.height - M); if (X !== x || Y !== y) draw(X, Y, Math.atan2(y - Y, x - X)); };
  const arrow = (x, y, a, c, r) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(r + 9 * u, 0); g.lineTo(r, -6 * u); g.lineTo(r, 6 * u); g.closePath(); g.fillStyle = c; g.fill(); g.restore(); };
  if (!P.dead) for (const e of exits) if (e.seen) edge(e.x, e.y - 16, (x, y, a) => { const c = exits.length < 2 ? '#ffcf3f' : LAMP[e.quiet ? 1 : 2][0]; box(x - 15 * u, y - 15 * u, 30 * u, 30 * u, 15 * u, 'rgba(13,10,22,.85)', c, 2 * u); emblem(g, e.to, x - 8.75 * u, y - 8.75 * u, 2.5 * u, c); arrow(x, y, a, c, 17 * u); });
  for (const o of loot) if (o !== P.held && !o.price && o.mate == null && Math.hypot(o.x - P.x, o.y - P.y) < (has('nose') ? 620 : 190)) edge(o.x + 5, o.y + 5, (x, y, a) => { g.globalAlpha = .55 + Math.sin(tick * .1) * .3; arrow(x, y, a, '#ffe066', 0); g.globalAlpha = 1; });
  // 친구: 화면 밖이면 어느 쪽인지, 쓰러졌으면 하트를 나눠 줄 수 있는지
  for (const q of team) if (q !== P) {
    const c = LOOKS[q.look], face = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c.hood; g.fill(); g.lineWidth = 2 * u; g.strokeStyle = c.scarf[1]; g.stroke(); g.beginPath(); g.ellipse(x, y + r * .1, r * .55, r * .62, 0, 0, 7); g.fillStyle = '#fbf1de'; g.fill(); g.fillStyle = '#1a1230'; for (const k of [-1, 1]) g.fillRect(x + k * r * .24 - r * .08, y - r * .12, r * .16, r * .34); };
    edge(q.x + 3, q.y + 5, (x, y, a) => { face(x, y, 14 * u); arrow(x, y, a, q.dead && tick % 30 < 15 ? '#ff5d5d' : c.scarf[1], 16 * u); });
    const rx = cv.width - (touch.on ? 40 : 18) * u, ry = 98 * u; face(rx - 11 * u, ry, 11 * u); for (let k = 0; k < Math.max(4, q.hp); k++) heart(rx - (36 + k * 17) * u, ry, 1.8 * u, k < q.hp ? '#ff5d5d' : 'rgba(13,10,22,.7)');
    if (q.dead && q.body) { const [x, y] = at(q.x + 3, q.y - 6 + Math.sin(tick * .1) * 1.5), can = fallen() === q && P.hp > 1 && !P.dead; heart(x, y, (can ? 3 : 2) * u, can ? '#ff5d5d' : 'rgba(255,93,93,.55)'); if (can && !touch.on) keycap('E', x, y - 26 * u, u); }
  }
  // 체력, 연료, 폭탄
  const X = (touch.on ? 40 : 18) * u, Y = 18 * u, bar = (y, h, k, w, c) => { box(X, y, w, h, h / 2, 'rgba(13,10,22,.78)'); if (k > .01) { g.save(); g.beginPath(); g.roundRect(X, y, w, h, h / 2); g.clip(); g.fillStyle = c; g.fillRect(X, y, w * k, h); g.restore(); } };
  for (let k = 0; k < Math.max(4, P.hp); k++) heart(X + 10 * u + k * 25 * u, Y + 6 * u, 2.7 * u, k < P.hp && (P.hp > 1 || tick % 30 < 20) ? '#ff5d5d' : 'rgba(13,10,22,.7)');
  bar(Y + 20 * u, 9 * u, Math.max(0, P.fuel) / maxFuel(), (110 + lv.fuel * 20) * u, '#5cd0ff'); if (P.heat > 1) bar(Y + 32 * u, 6 * u, P.heat / 100, 110 * u, P.jam ? tick & 8 ? '#fff' : '#ff3b4e' : P.heat > 65 ? '#ff8a3c' : '#ffcf6a');
  g.fillStyle = '#ff5a3c'; for (let k = 0; k < Math.min(bombCount, 12); k++) { g.beginPath(); g.arc(X + 8 * u + k * 19 * u, Y + 51 * u, 6.5 * u, 0, 7); g.fillStyle = '#3a3448'; g.fill(); g.lineWidth = 1.5 * u; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#ff8a3c'; g.fillRect(X + 7 * u + k * 19 * u, Y + 41 * u, 3 * u, 4 * u); }
  // 모은 유물: 세트마다 한 줄
  let row = 0; for (const s in SETS) { const set = SETS[s]; if (!set.parts.some(has)) continue; const y = Y + (73 + row++ * 27) * u, done = full(s); box(X - 2 * u, y - 3 * u, 77 * u, 25 * u, 7 * u, 'rgba(13,10,22,.75)', set.color, (done ? 3.5 : 1.2) * u); set.parts.forEach((p, k) => { g.globalAlpha = has(p) ? 1 : .22; sprite(SPR[p], X + (12 + k * 25) * u, y + 9.5 * u, 19 * u); }); g.globalAlpha = 1; g.imageSmoothingEnabled = true; }
  if (banner) { const k = banner.t; g.globalAlpha = clamp((130 - k) / 30, 0, 1); label(banner.text, cv.width / 2, cv.height * .27, (k < 8 ? 110 - k * 5 : 70) * u, banner.color, 'center'); SETS[Object.keys(SETS).find(s => SETS[s].name === banner.text)].parts.forEach((p, q) => sprite(SPR[p], cv.width / 2 + (q - 1) * 64 * u, cv.height * .4, 46 * u)); g.globalAlpha = 1; }
  // 돈과 목표
  const R0 = cv.width - (touch.on ? 40 : 18) * u; label(won(shownMoney), R0, Y + 10 * u, 28 * u, '#ffe066', 'right');
  label(STAGES[stage - 1].name, R0, Y + 36 * u, 15 * u, '#fff', 'right'); for (let k = 0; k < FLOORS; k++) { g.beginPath(); g.arc(R0 - 6 * u - (FLOORS - 1 - k) * 16 * u, Y + 55 * u, 5 * u, 0, 7); g.fillStyle = k < depth ? '#ffcf3f' : 'rgba(13,10,22,.8)'; g.fill(); g.lineWidth = 1.5 * u; g.strokeStyle = '#fff'; g.stroke(); }
  // 소음: 도시의 눈이 떠진다. 다 뜨면 땅벌레가 온다
  const hunting = worm.on && !worm.flee, open = hunting ? 1 : clamp(noise / 100, 0, 1), ex = cv.width / 2, ey = Y + 17 * u, rx = 44 * u, up = (8 - open * 27) * u, low = (8 + open * 11) * u, eye = () => { g.beginPath(); g.moveTo(ex - rx, ey + 2 * u); g.quadraticCurveTo(ex, ey + up * 1.6, ex + rx, ey + 2 * u); g.quadraticCurveTo(ex, ey + low * 1.6, ex - rx, ey + 2 * u); g.closePath(); }, col = hunting || open > .75 ? '#ff3b4e' : open > .45 ? '#ffb45c' : '#ffeebb';
  const jx = open > .75 ? (R() - .5) * 3 * u : 0; g.save(); g.translate(jx, 0); g.lineCap = 'round'; g.lineJoin = 'round';
  if (open > .06) { eye(); g.fillStyle = '#fff8ea'; g.fill(); g.save(); eye(); g.clip(); const lx = clamp((P.x + 3 - cam.x) / VW - .5, -.5, .5) * 22 * u; g.fillStyle = col === '#ffeebb' ? '#e9b04c' : col; g.beginPath(); g.arc(ex + lx, ey + 3 * u, 12 * u, 0, 7); g.fill(); g.fillStyle = '#0d0a16'; g.beginPath(); g.ellipse(ex + lx, ey + 3 * u, (hunting ? 2.5 : 5) * u, 8 * u, 0, 0, 7); g.fill(); g.restore(); }
  for (const [c, w] of [['#0d0a16', 9], [col, 3.6]]) { g.strokeStyle = c; g.lineWidth = w * u; if (open > .06) { eye(); g.stroke(); } else { g.beginPath(); g.moveTo(ex - rx, ey + 2 * u); g.quadraticCurveTo(ex, ey + 14 * u, ex + rx, ey + 2 * u); g.stroke(); } for (const k of [-2, -1, 0, 1, 2]) { const q = k / 2.6, bx = ex + q * rx, by = ey + (2 + (open > .06 ? up / u * .8 : 6) * (1 - q * q)) * u, dir = open > .3 ? -1 : 1; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + k * 3 * u, by + dir * 9 * u); g.stroke(); } }
  g.restore();
  if (RHYTHM[stage]) {
    const x = ex, y = ey + 40 * u, r = 12 * u, hot = cycle.on || cycle.warn, c = stage === 2 ? cycle.on ? '#fff2c4' : '#9fc4ff' : hot ? '#ff3b4e' : '#ffb0d0'; g.lineWidth = 7 * u; g.strokeStyle = '#0d0a16'; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.fillStyle = 'rgba(13,10,22,.85)'; g.fill(); g.lineWidth = 3 * u; g.strokeStyle = c; g.beginPath(); g.arc(x, y, r, -1.57, -1.57 + 6.283 * cycle.k); g.stroke();
    g.save(); g.translate(x, y); g.fillStyle = c; if (stage === 2) { g.rotate(cycle.on ? Math.sin(tick * .15) * .5 : 0); g.beginPath(); g.moveTo(-6 * u, 4 * u); g.quadraticCurveTo(-4 * u, 2 * u, -4 * u, -2 * u); g.quadraticCurveTo(0, -10 * u, 4 * u, -2 * u); g.quadraticCurveTo(4 * u, 2 * u, 6 * u, 4 * u); g.fill(); g.fillRect(-1.5 * u, 4 * u, 3 * u, 3 * u); } else { g.beginPath(); g.ellipse(0, 0, 7 * u, (hot ? 5 : 1.4) * u, 0, 0, 7); g.fill(); if (hot) { g.fillStyle = '#0d0a16'; g.beginPath(); g.arc(0, 0, 2.6 * u, 0, 7); g.fill(); } } g.restore();
  }
  // 큰 눈: 화면 뒤편 전체에서 내려다본다
  if (stage === 5 && (cycle.on || cycle.warn)) {
    const B = RHYTHM[5], k = cycle.on ? 1 : (cycle.t - B.rest) / B.warn * .35, cx = cv.width / 2, cy = cv.height * .46, w = cv.width * .36, h = cv.height * .34 * k, safe = hidden('veil'), a = P.seen ? .5 : safe ? .1 : .26; g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,70,90,${a})`; g.lineWidth = 7 * u; g.beginPath(); g.moveTo(cx - w, cy); g.quadraticCurveTo(cx, cy - h * 2, cx + w, cy); g.quadraticCurveTo(cx, cy + h * 2, cx - w, cy); g.fillStyle = `rgba(255,60,80,${a * .22})`; g.fill(); g.stroke();
    if (cycle.on) { const X = cx + clamp((P.x - cam.x) / VW - .5, -.4, .4) * w * .9, Y = cy + clamp((P.y - cam.y) / VH - .5, -.4, .4) * h * .7; g.beginPath(); g.arc(X, Y, h * .6, 0, 7); g.stroke(); g.fillStyle = `rgba(255,70,90,${a * .7})`; g.beginPath(); g.ellipse(X, Y, h * .16, h * .46, 0, 0, 7); g.fill(); } g.restore();
  }
  if (stealing() && here() && !touch.on && money >= P.held.price) { const [x, y] = at(P.x + 3, P.y - 22); keycap('E', x, y, u); }
  if (mode === 'play' && nearExit() && !P.dead && !touch.on) { const e = nearExit(), [x, y] = at(e.x, e.y - 62); keycap('E', x, y + Math.sin(tick * .12) * 4 * u, u * 1.2); }
  if (mode === 'play' && modeT < 90) { g.globalAlpha = clamp((90 - modeT) / 30, 0, 1); heading(STAGES[stage - 1].name, cv.width / 2, cv.height * .3, 54 * u, css(theme.moon)); g.globalAlpha = 1; }
  if (mode === 'play') cross();
}
// 구역 이름은 넓게 벌려 쓴다
function heading(t, x, y, s, c) { g.letterSpacing = s * .22 + 'px'; label(t, x + s * .11, y, s, c, 'center', s * .16); g.letterSpacing = '0px'; const w = s * t.length * .5; g.fillStyle = c; for (const k of [-1, 1]) g.fillRect(x + (k < 0 ? -w : s * .4), y + s * .85, w - s * .4, s * .04); g.save(); g.translate(x, y + s * .87); g.rotate(.785); g.fillRect(-s * .09, -s * .09, s * .18, s * .18); g.restore(); }
function dim(k) { g.fillStyle = `rgba(14,9,22,${k})`; g.fillRect(0, 0, cv.width, cv.height); }
// 로고: 땅벌레 입이 O 자리를 차지한다
function maw(x, y, r) { g.fillStyle = '#0d0a16'; g.beginPath(); g.arc(x, y, r * 1.16, 0, 7); g.fill(); g.fillStyle = '#d8647c'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#2a0a18'; g.beginPath(); g.arc(x, y, r * .64, 0, 7); g.fill(); g.fillStyle = '#fff3d6'; for (let q = 0; q < 10; q++) { const a = q * .628 + tick * .02, o = r * (.58 + Math.sin(tick * .08) * .04); g.beginPath(); g.moveTo(x + Math.cos(a - .2) * r * .7, y + Math.sin(a - .2) * r * .7); g.lineTo(x + Math.cos(a + .2) * r * .7, y + Math.sin(a + .2) * r * .7); g.lineTo(x + Math.cos(a) * o * .66, y + Math.sin(a) * o * .66); g.closePath(); g.fill(); } }
function logo(x, y, u) {
  const M = [242, 236, 206], S = 104 * u; g.lineCap = 'round';
  g.fillStyle = css(M, .1); g.beginPath(); g.arc(x, y - 6 * u, 172 * u, 0, 7); g.fill(); g.fillStyle = css(M, .13); g.beginPath(); g.arc(x, y - 6 * u, 146 * u, 0, 7); g.fill();
  g.fillStyle = css(M); g.beginPath(); g.arc(x, y - 6 * u, 122 * u, 0, 7); g.fill(); g.fillStyle = 'rgba(120,120,150,.22)'; for (const [a, b, r] of [[-62, -52, 17], [52, -74, 11], [80, -30, 15], [-84, -8, 9], [-46, 74, 13], [58, 70, 9]]) { g.beginPath(); g.arc(x + a * u, y + b * u, r * u, 0, 7); g.fill(); }
  // 감은 눈: 가끔 살짝 떠서 엿본다
  const k = tick % 420, o = k > 360 ? Math.sin((k - 360) / 60 * 3.14) : 0, ey = y - 66 * u; g.strokeStyle = '#1a1433'; g.lineWidth = 7 * u;
  if (o > .05) { g.beginPath(); g.moveTo(x - 50 * u, ey); g.quadraticCurveTo(x, ey - 24 * o * u, x + 50 * u, ey); g.quadraticCurveTo(x, ey + 28 * u, x - 50 * u, ey); g.fillStyle = '#fffdf2'; g.fill(); g.save(); g.clip(); g.fillStyle = '#e8344c'; g.beginPath(); g.arc(x + (input.mx - .5) * 40 * u, ey + 3 * u, 12 * u, 0, 7); g.fill(); g.fillStyle = '#1a1433'; g.beginPath(); g.arc(x + (input.mx - .5) * 40 * u, ey + 3 * u, 5 * u, 0, 7); g.fill(); g.restore(); g.beginPath(); g.moveTo(x - 50 * u, ey); g.quadraticCurveTo(x, ey - 24 * o * u, x + 50 * u, ey); g.stroke(); }
  g.beginPath(); g.moveTo(x - 50 * u, ey); g.quadraticCurveTo(x, ey + 28 * u, x + 50 * u, ey); g.stroke(); g.lineWidth = 5 * u; for (const a of [-32, -16, 0, 16, 32]) { const b = ey + 14 * (1 - (a / 50) ** 2) * u; g.beginPath(); g.moveTo(x + a * u, b + 2 * u); g.lineTo(x + a * 1.25 * u, b + 14 * u); g.stroke(); }
  g.letterSpacing = S * .1 + 'px'; label('HUSH', x + S * .05, y + 14 * u, S, '#fff', 'center', S * .2); g.letterSpacing = S * .16 + 'px'; label('CARGO', x + S * .05, y + 88 * u, S * .5, '#ffcf6a', 'center', S * .15); g.letterSpacing = '0px';
}
function pad(x, y, r, kx, ky) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = 'rgba(255,255,255,.12)'; g.fill(); g.lineWidth = r * .07; g.strokeStyle = 'rgba(255,255,255,.4)'; g.stroke(); g.beginPath(); g.arc(x + kx * r, y + ky * r, r * .42, 0, 7); g.fillStyle = 'rgba(255,255,255,.65)'; g.fill(); }
function hand(x, y, u, shut) { g.fillStyle = '#fff'; for (let k = 0; k < 4; k++) g.fillRect(x + (-10 + k * 5.2) * u, y - (shut ? 5 : 12 - Math.abs(k - 1.5) * 2) * u, 4 * u, 12 * u); g.fillRect(x - 10 * u, y - u, 19.6 * u, 11 * u); if (!shut) g.fillRect(x + 10 * u, y - 2 * u, 4 * u, 8 * u); }
// 엄지 버튼
function thumbs() {
  const p = pads(), D = DPR, r = p.r * D, { move: v, aim: a } = touch, at = (s, home) => s.id < 0 ? [home[0] * D, home[1] * D] : [s.ox * D, s.oy * D];
  g.globalAlpha = v.id < 0 ? .55 : 1; pad(...at(v, p.move), r, v.x, v.y); g.globalAlpha = a.id < 0 ? .55 : 1; pad(...at(a, p.aim), r, a.on ? a.x * Math.min(1, a.k) : 0, a.on ? a.y * Math.min(1, a.k) : 0); g.globalAlpha = 1;
  const near = P.held || loot.some(t => Math.hypot(t.x + t.k.w / 2 - P.x - 3, t.y + t.k.h / 2 - P.y - 5) < 68), btn = (b, c) => { g.beginPath(); g.arc(b[0] * D, b[1] * D, b[2] * D, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = 2 * D; g.strokeStyle = 'rgba(255,255,255,.7)'; g.stroke(); };
  btn(p.grab, P.held ? '#ff8a3c' : near ? '#3fb8e0' : 'rgba(255,255,255,.14)'); hand(p.grab[0] * D, p.grab[1] * D, p.grab[2] * D / 21, !!P.held);
  const pal = fallen() && P.hp > 1 && !P.dead, pay = !pal && stealing() && here(), leave = nearExit() || pay && money >= P.held.price, x = p.use[0] * D, y = p.use[1] * D, k = p.use[2] * D / 22; btn(p.use, pal ? '#e8344c' : leave ? '#58d977' : 'rgba(13,10,22,.6)');
  if (pal) heart(x, y, 3 * k, '#fff'); else if (pay) label('$', x, y, 26 * k, '#fff', 'center'); else if (leave) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - 7 * k, y - 11 * k); g.lineTo(x + 12 * k, y); g.lineTo(x - 7 * k, y + 11 * k); g.fill(); } else icon('bomb', x, y, k * .75);
}
function turnPhone() {
  dim(.94); const s = Math.min(cv.width, cv.height) * .16, x = cv.width / 2, y = cv.height / 2; g.save(); g.translate(x, y); g.rotate(-Math.PI / 2 * clamp(Math.sin(performance.now() / 500) + .5, 0, 1)); box(-s * .55, -s, s * 1.1, s * 2, s * .18, '#32294a', '#ffcf3f', s * .08); g.fillStyle = '#ffcf3f'; g.fillRect(-s * .18, s * .78, s * .36, s * .06); g.restore();
}
// 구역 고르기: 누르면 그 구역부터 연습한다
const cards = () => { const u = unit(), w = 74 * u, h = 46 * u, y = cv.height * (touch.on ? .59 : .605); return STAGES.map((_, k) => ({ x: cv.width / 2 + (k - 2.5) * (w + 12 * u) - w / 2, y: y - h / 2, w, h })); };
const pointed = b => { const x = input.mx * cv.width, y = input.my * cv.height; return x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h; };
// 시작 화면의 세 단추: 단독 잠입, 2인 잠입, 도감
const doorsTo = () => { const u = unit(); return [-1, 0, 1].map(k => ({ x: cv.width / 2 + k * 186 * u - 86 * u, y: cv.height * .85, w: 172 * u, h: 52 * u })); };
const pickStage = () => cards().findIndex(pointed) + 1;
// 구역의 풍경 조각
function scenery(k, b, u) {
  const T = THEMES[k], q = g.createLinearGradient(0, b.y, 0, b.y + b.h); q.addColorStop(0, css(T.sky[0])); q.addColorStop(1, css(T.sky[1])); g.save(); g.beginPath(); g.roundRect(b.x, b.y, b.w, b.h, 8 * u); g.fillStyle = q; g.fill(); g.clip();
    g.fillStyle = css(T.moon); g.beginPath(); g.arc(b.x + b.w * .74, b.y + b.h * .34, 7 * u, 0, 7); g.fill(); g.fillStyle = css(T.mid); for (let i = 0; i < 6; i++) { const h = (12 + (i * 7 + k * 5) % 16) * u; g.fillRect(b.x + i * 13 * u, b.y + b.h - h, 10 * u, h); if (k === 1 || k === 4) { g.beginPath(); g.moveTo(b.x + i * 13 * u, b.y + b.h - h); g.lineTo(b.x + (i * 13 + 5) * u, b.y + b.h - h - 8 * u); g.lineTo(b.x + (i * 13 + 10) * u, b.y + b.h - h); g.fill(); } } g.fillStyle = css(T.a[2]); g.fillRect(b.x, b.y + b.h - 4 * u, b.w, 4 * u); g.restore();
}
function stageCards(u) {
  const hot = pickStage();
  cards().forEach((b, k) => {
    const T = THEMES[k], on = hot === k + 1; scenery(k, b, u);
    g.lineWidth = (on ? 4 : 2) * u; g.strokeStyle = on ? '#fff' : css(T.a[2], .8); g.beginPath(); g.roundRect(b.x, b.y, b.w, b.h, 8 * u); g.stroke(); if (on) label(STAGES[k].name, b.x + b.w / 2, b.y - 14 * u, 15 * u, '#fff', 'center');
  });
}
function title() {
  if (book.open) return drawBook();
  const u = unit(), x = cv.width / 2, y = cv.height; { const q = g.createLinearGradient(0, 0, 0, y); q.addColorStop(0, 'rgba(10,8,30,.3)'); q.addColorStop(.55, 'rgba(10,8,30,.1)'); q.addColorStop(1, 'rgba(6,4,16,.85)'); g.fillStyle = q; g.fillRect(0, 0, cv.width, y); }
  logo(x, y * (touch.on ? .29 : .3), u * .9); if (dev) stageCards(u); else endMarks(x, y * .575, u);
  const Y = y * .74, list = touch.on
    ? [[X => pad(X, Y, 20 * u, 0, -.6), '이동·비행'], [X => pad(X, Y, 20 * u, .7, .3), '굴착'], [X => { box(X - 19 * u, Y - 19 * u, 38 * u, 38 * u, 19 * u, '#3fb8e0', '#fff', 2 * u); hand(X, Y, u, false); }, '운반'], [X => icon('bomb', X, Y, u), '폭탄']]
    : [[X => { keycap('A', X - 18 * u, Y, u); keycap('D', X + 18 * u, Y, u); }, '이동'], [X => keycap('SPACE', X, Y, u), '비행'], [X => mouse(X, Y, u, false), '굴착'], [X => mouse(X, Y, u, true), '운반'], [X => keycap('E', X, Y, u), '폭탄']];
  list.forEach(([draw, name], k) => { const X = x + (k - (list.length - 1) / 2) * 118 * u; draw(X); label(name, X, Y + 38 * u, 16 * u, '#fff', 'center'); });
  doorsTo().forEach((b, k) => { const on = !touch.on && pointed(b); box(b.x, b.y, b.w, b.h, 26 * u, ['#e8344c', '#1f9e94', '#6a4fc0'][k], on ? '#fff' : '#0d0a16', 4 * u); label(k > 1 ? `도감 ${bookSum().join('/')}` : ['단독 잠입', '2인 잠입'][k], b.x + b.w / 2, b.y + b.h * .52, 23 * u, '#fff', 'center'); }); if (record) label(`BEST ${won(record)}`, x, y * .97, 15 * u, '#ffe066', 'center'); cross();
}
function icon(k, x, y, u) {
  const f = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(x + a * u, y + b * u, w * u, h * u); };
  if (k === 'bomb') { g.fillStyle = '#4a4360'; g.beginPath(); g.arc(x, y + 3 * u, 15 * u, 0, 7); g.fill(); f('#8d86a8', -8, -5, 5, 5); f('#c9c2dd', -2, -18, 4, 8); f('#ff8a3c', -3, -24, 6, 6); }
}
// 무엇에 당했는지 그림으로 보여 준다
function cause(x, y, u) {
  const f = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(x + a * u, y + b * u, w * u, h * u); };
  if (killer === 'spike') for (let k = -2; k < 3; k++) { g.fillStyle = k & 1 ? '#aab2c4' : '#d9dee8'; g.beginPath(); g.moveTo(x + (k * 20 - 11) * u, y + 34 * u); g.lineTo(x + k * 20 * u, y - 34 * u); g.lineTo(x + (k * 20 + 11) * u, y + 34 * u); g.fill(); }
  else if (killer === 'arrow') { f('#c99a5b', -50, -4, 90, 8); f('#fff', 34, -13, 10, 26); f('#fff', 44, -7, 10, 14); f('#ff5d5d', -58, -14, 18, 10); f('#ff5d5d', -58, 4, 18, 10); }
  else if (killer === 'burn') { f('#ff701c', -26, -10, 52, 44); f('#ff701c', -16, -32, 16, 24); f('#ff701c', 6, -22, 14, 14); f('#ffcf3f', -14, 6, 28, 28); f('#fff6c8', -6, 18, 12, 16); }
  else if (killer === 'keeper' || killer === 'beam') { sprite(shot('boss' + (stage - 1)), x, y, 116 * u); if (killer === 'beam') { g.fillStyle = css(boss().color); g.fillRect(x - 170 * u, y - 14 * u, 160 * u, 9 * u); g.fillStyle = '#fff'; g.fillRect(x - 170 * u, y - 11 * u, 160 * u, 3 * u); } }
  else if (killer === 'shelf') { f('#8a5632', -30, -44, 60, 88); f('#3a2218', -23, -37, 46, 74); for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) f(['#b84a4a', '#e0b050', '#4f9a8c', '#7d68b8', '#d8c8a0'][(k + r * 2) % 5], -21 + k * 9, -34 + r * 25, 7, 20); }
  else if (killer === 'press') { f('#b98a78', -7, -50, 14, 40); f('#6b4348', -44, -14, 88, 32); f('#ff7a3c', -44, 12, 88, 8); f('#ffcf3f', -44, 34, 88, 6); }
  else if (killer === 'bomb') icon('bomb', x, y, u * 2);
  else if (killer === 'fall') { for (let k = 0; k < 3; k++) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - 26 * u, y + (k * 24 - 34) * u); g.lineTo(x + 26 * u, y + (k * 24 - 34) * u); g.lineTo(x, y + (k * 24 - 12) * u); g.fill(); } }
  else sprite(shot(killer === 'bat' || killer === 'spider' ? killer : 'slime' + now.slime[0]), x, y, 116 * u);
}
// 지나온 구역들. 아직 못 간 층은 비어 있고, 쓰러진 층은 붉다
function walked(x, y, u, fell) {
  for (let k = 0; k < FLOORS; k++) { const X = x + (k - 2) * 58 * u, s = trail[k], T = s && THEMES[s - 1], end = fell && k === trail.length - 1; if (k) { g.fillStyle = s ? '#fff' : '#4a4360'; g.fillRect(X - 38 * u, y - 1.5 * u, 18 * u, 3 * u); } box(X - 19 * u, y - 19 * u, 38 * u, 38 * u, 11 * u, s ? css(T.mid) : '#1a1526', end ? '#ff4b5e' : s ? css(T.a[2]) : '#4a4360', (end ? 4 : 2.5) * u); if (s) emblem(g, s, X - 10.5 * u, y - 10.5 * u, 3 * u, css(T.moon)); }
}
function over() {
  const u = unit(), k = clamp(modeT / 25, 0, 1), x = cv.width / 2; dim(.75 * k); g.globalAlpha = k;
  const y0 = cv.height * .2;
  if (killer === 'worm') maw(x, y0, 44 * u); else cause(x, y0, u);
  label(won(total), x, cv.height * .43, 72 * u, '#ffe066', 'center'); walked(x, cv.height * .565, u, true); label(`BEST ${won(record)}`, x, cv.height * .665, 22 * u, total >= record && total ? '#58d977' : '#c9c2dd', 'center');
  box(x - 90 * u, cv.height * .73, 180 * u, 52 * u, 26 * u, '#e8344c', '#0d0a16', 4 * u); label('재도전', x, cv.height * .73 + 27 * u, 26 * u, '#fff', 'center'); g.globalAlpha = 1; cross();
}

// ---------- 시작 ----------
startStage();
let prev = performance.now(), acc = 0;
let wasTouch = touch.on;
function frame(now) {
  if (wasTouch !== touch.on) { wasTouch = touch.on; resize(); }
  advance(now); sfx.frame(); render(); requestAnimationFrame(frame);
}
function advance(now) {
  acc = Math.min(acc + Math.max(0, now - prev), 60); prev = now;
  while (acc >= 1000 / 60) { step(); jot(); acc -= 1000 / 60; }
}
requestAnimationFrame(frame);
