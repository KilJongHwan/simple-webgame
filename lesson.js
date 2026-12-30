'use strict';
// ---------- 튜토리얼: 말 대신 홀로그램이 동작을 보여 주고, 누를 키만 띄운다. 구간마다 해 보면 다음으로 넘어간다 ----------
const FL = 560, PRICE1 = 120, lesson = { on: false, next: false, at: 0, gate: 0, ghost: null }, GATE = { x: 610, h: 86, calm: 14 };
let taught = false; try { taught = !!localStorage.getItem('hush-cargo-lesson'); } catch { /* 저장소를 못 쓰는 환경 */ }
function keepTaught() { taught = true; try { localStorage.setItem('hush-cargo-lesson', 1); } catch { /* 저장소를 못 쓰는 환경 */ } }
function startLesson() { if (role !== 'solo' || net.wire) { newRun(0); return; } lesson.next = true; newRun(1); runFrom = 9; }
function endLesson() { keepTaught(); newRun(0); }
// 바닥의 높이: 평지, 낮은 턱, 붙잡아야 하는 벽, 아래로 뛰어내리는 자리, 다시 평지
const groundAt = x => x < 190 ? FL : x < 300 ? FL - 18 : x < 425 ? FL - 56 : FL;
function buildLesson() {
  form = 'zigzag'; mood = ''; now = STAGES[0]; rooms = []; traps = []; surf.fill(0); for (const l of [loot, slimes, bats, gims, suns, lamps, decor, exits]) l.length = 0; Object.assign(cycle, { t: 0, on: false, warn: false, k: 0 }); hall.on = altar.on = foe.on = smith.on = false; flockRest = 0; resetRaid();
  Object.assign(lesson, { at: 0, gate: 0 }); Object.assign(start, { x: 70, y: FL });
  const grain = noiseMaker(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const f = groundAt(x), top = f - 92 + Math.round(Math.sin(x * .05) * 6 + Math.sin(x * .13) * 3), room = x > 36 && x < 1070 && y >= top && y < f, shell = x < 4 || y < 4 || x >= W - 4 || y >= H - 4 || x > 26 && x < 1080 && y >= top - 9 && y < f + 10; put(y * W + x, room ? EMPTY : shell ? BEDROCK : grain(x / 26, y / 20) > .56 ? STONE : DIRT); }
  for (let y = FL - 110; y < FL; y++) for (let x = 520; x < 566; x++) if (m[y * W + x] === EMPTY) put(y * W + x, (x * 7 + y * 13) % 61 < 2 ? GOLD : DIRT);
  for (let y = FL - GATE.h; y < FL; y++) for (let x = GATE.x; x < GATE.x + 8; x++) put(y * W + x, BEDROCK); slab(GATE.x - 4, GATE.x + 12, FL - 110, FL - GATE.h, BEDROCK);
  Object.assign(shop, { on: true, x: 835, y: FL, s: 1 }); const { x, half } = shop; slab(x - half - 4, x + half + 4, FL - 50, FL - 46, BRICK); for (const s of [-1, 1]) slab(x + s * half - (s < 0 ? 4 : 0), x + s * half + (s < 0 ? 0 : 4), FL - 46, FL - 24, BRICK);
  openShop(); loot.length = 0; goodBack(); vaseBack();
  slimes.push({ x: 446, y: FL - 7, vx: 0, vy: 0, c: WATER, hp: 28, hop: 30, hit: 0, sq: 0, awake: false, spider: false, hang: false });
  exits.push({ x: 1000, y: FL, to: 1, quiet: false, seen: true, way: [], at: 0, far: 1e9 }); for (const [x, y] of [[150, FL], [270, FL - 18], [500, FL], [590, FL], [745, FL], [940, FL]]) lamps.push({ x, y, hang: false, a: 0, tone: 0, mark: 0 });
}
function vaseBack() { addLoot('vase', 690, FL); const t = loot[loot.length - 1]; t.v = t.full = 160; }
function goodBack() { addGood('leap', shop.x - 42, FL - 6, PRICE1); }
const bought = () => kit.move === 'leap';
// till: 이 구간을 마친 때. keys: 띄울 조작. ghost(t): 홀로그램의 자세 { x, y, ... }. x 는 화면에 띄울 자리
const ease1 = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }, hop = (u, x0, x1, y0, y1, h) => ({ x: x0 + (x1 - x0) * u, y: y0 + (y1 - y0) * u - 4 * h * u * (1 - u), ground: u <= 0 || u >= 1, vx: 1.3, vy: u < .5 ? -1.5 : 1.5 });
const LESSON = [
  { x: 122, y: FL, len: 130, till: () => P.x > 150, keys: ['move'], ghost: t => ({ x: 96 + Math.min(60, t * .6), y: FL, vx: t < 100 ? 1 : 0 }) },
  { x: 176, y: FL, len: 110, till: () => P.x > 200, keys: ['jump'], ghost: t => t < 40 ? { x: 142 + t * .8, y: FL, vx: 1 } : t < 72 ? hop((t - 40) / 32, 174, 206, FL, FL - 18, 20) : { x: 206, y: FL - 18 } },
  { x: 278, y: FL - 18, len: 150, till: () => P.x > 306 && P.y < FL - 60, keys: ['jump', 'side'], ghost: t => t < 30 ? { x: 262 + t, y: FL - 18, vx: 1 } : t < 48 ? { ...hop((t - 30) / 36, 292, 296, FL - 18, FL - 18, 26) } : t < 90 ? { x: 296, y: FL - 44 - ease1((t - 48) / 40) * 12, vy: -.3 } : { x: 296 + Math.min(16, (t - 90) * .8), y: FL - 56, vx: t < 110 ? 1 : 0 } },
  { x: 446, y: FL, len: 130, till: () => !slimes.length || P.x > 480, keys: ['fall'], ghost: t => t < 40 ? { x: 398 + t * .65, y: FL - 56, vx: 1 } : t < 76 ? { ...hop((t - 40) / 36, 424, 450, FL - 56, FL - 7, 10) } : { ...hop(Math.min(1, (t - 76) / 34), 450, 478, FL - 7, FL, 22) } },
  { x: 496, y: FL, len: 90, till: () => P.x > 566, keys: ['dig'], ghost: t => ({ x: 506 + Math.sin(t * .9) * .5, y: FL, dig: true }) },
  { x: 586, y: FL, len: 90, till: () => lesson.gate >= GATE.h, keys: [], ghost: () => ({ x: 588, y: FL }) },
  { x: 690, y: FL, len: 150, till: () => holdsVase() || money >= PRICE1 || bought() || P.held && P.held.price, keys: ['grab'], ghost: t => ({ x: 668 + (t > 50 ? Math.min(46, (t - 50) * .6) : 0), y: FL, vx: t > 50 && t < 126 ? 1 : 0, held: t < 26 ? 0 : ease1((t - 26) / 24) }) },
  { x: 800, y: FL, len: 130, till: () => money >= PRICE1 || bought(), keys: ['drop'], ghost: t => ({ x: 790 + Math.min(26, t * .6), y: FL, vx: t < 44 ? 1 : 0, held: t < 70 ? 1 : 0, fell: t < 70 ? 0 : t - 70 }) },
  { x: 800, y: FL, len: 90, till: () => bought(), keys: ['grab', 'use'], ghost: null },
  { x: 1000, y: FL, len: 90, till: () => false, keys: [], ghost: null }
];
const holdsVase = () => !!P.held && P.held.name === 'vase';
function stepLesson() {
  if (!lesson.on) return; P = me; stageT = 0; worm.rest = 99; noise = Math.min(noise, 90); if (!P.dead) P.hp = 4;
  while (lesson.at < LESSON.length - 1 && LESSON[lesson.at].till()) { lesson.at++; sfx.tick(); }
  // 놓친 항아리는 다시 집으라고 보여 준다. 주인은 깨지 않고, 값을 안 치른 물건은 가게 밖으로 나가지 않는다
  if (lesson.at === 7 && !P.held && !loot.some(t => t.name === 'vase' && t.sale)) lesson.at = 6;
  keeper.alert = 0; keeper.t = 1e9; if (stealing() && Math.abs(P.x + 3 - shop.x) > shop.half - 8) { loot.splice(loot.indexOf(P.held), 1); P.held = null; P.in.grab = 0; goodBack(); sfx.no(); }
  // 흙벽을 지난 뒤에는 기계음이 남아 문이 닫혀 있고, 조용해지면 열린다
  if (P.in.dig && P.grind > 0 && P.x > 480 && P.x < GATE.x) noise = Math.min(80, noise + .7);
  if (P.x > 540 && P.x < GATE.x && !(P.in.dig)) noise = Math.max(0, noise - .28);
  const open = lesson.gate > 0 || P.x > 562 && P.x < GATE.x && noise < GATE.calm; if (open && lesson.gate < GATE.h) { if (!lesson.gate) sfx.slide(); for (let k = 0; k < 2 && lesson.gate < GATE.h; k++) { const y = FL - 1 - lesson.gate++; for (let x = GATE.x; x < GATE.x + 8; x++) put(y * W + x, EMPTY); } }
  // 항아리를 깨뜨렸거나 잃어버리면 새로 놓인다. 살 돈이 모자라게 되지도 않는다
  if (tick % 60 === 0 && !bought() && money < PRICE1 && !loot.some(t => t.name === 'vase' && t.v >= PRICE1)) { for (let k = loot.length - 1; k >= 0; k--) if (loot[k].name === 'vase' && loot[k] !== P.held) loot.splice(k, 1); vaseBack(); }
}

// ---------- 그림 ----------
function drawLessonGate(ox, oy) {
  if (!lesson.on) return; const p = brush, x = GATE.x - ox, y0 = FL - GATE.h - oy, h = GATE.h - lesson.gate, y = FL - oy; if (x < -40 || x > VW + 40) return;
  if (h > 0) { vg.save(); vg.beginPath(); vg.rect(x - 2, y0, 12, h); vg.clip(); const Y = y0 - lesson.gate; p.bx(INK, x - 1, Y, 10, GATE.h).bx(p.lg(x, 0, x + 8, 0, '#8d8794', '#4a4654', '#25222d'), x, Y, 8, GATE.h); for (let q = 6; q < GATE.h; q += 16) p.bx('rgba(0,0,0,.4)', x, Y + q, 8, 1.2).bx('#c8954a', x + 2.6, Y + q + 5, 2.8, 5, .5); vg.restore(); }
  // 문 옆의 소음 표시. 다 꺼지면 열린다
  const n = lesson.gate ? 0 : Math.ceil(clamp((noise - GATE.calm) / 50, 0, 1) * 6), X = x - 16; p.bx(INK, X - 3.6, y - 60, 7.2, 34, 1.4).bx('#24212c', X - 3, y - 59.4, 6, 32.8, 1); for (let q = 0; q < 6; q++) p.bx(q < n ? q > 3 ? '#e2503c' : '#ffb45c' : n ? '#3a3743' : '#8fd8a0', X - 2, y - 32.4 - q * 5.2, 4, 3.6, .5);
}
const holo = {};
function drawGhost(at, sx, G) {
  const S = 5, D = 64; if (!holo.c) { [holo.c, holo.q] = canvas(D * S, D * S); holo.man = person(3, { ...newHand(), ax: 1, ay: .1, d: 30 }); }
  const { c, q, man } = holo, was = vg, fy = G.y - 11; Object.assign(man, { look: me.look, x: G.x - 3, y: fy, vx: G.vx || 0, vy: G.vy || 0, ground: G.ground !== false && !G.vy, face: 1, step: tick * .8, grind: G.dig ? 5 : 0 }); man.in.dig = G.dig ? 1 : 0; man.in.ay = G.dig ? 0 : .1;
  q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, D * S, D * S); q.setTransform(S, 0, 0, S, 0, 0); const X0 = G.x - D / 2, Y0 = fy - D / 2;
  vg = q; P = man; try { drawPlayer(X0, Y0); if (G.held > 0) lay(SPR.vase, 16 - 6 + D / 2 - 1, D / 2 + 1 - G.held * 7); if (G.fell > 0 && G.fell < 24) lay(SPR.vase, 16 - 6 + D / 2 - 1, D / 2 - 6 + G.fell * .5); } finally { P = me; vg = was; }
  q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(120,226,255,.62)'; q.fillRect(0, 0, D * S, D * S); q.globalCompositeOperation = 'destination-out'; q.fillStyle = 'rgba(0,0,0,.34)'; for (let y = tick * .5 % 8; y < D * S; y += 8) q.fillRect(0, y, D * S, 3);
  const [x, y] = at(X0, Y0); g.save(); g.globalAlpha = .82 + Math.sin(tick * .3) * .06; g.drawImage(c, x, y, D * sx, D * sx); g.globalCompositeOperation = 'lighter'; const [bx, by] = at(G.x, G.y), v = g.createRadialGradient(bx, by, 0, bx, by, 16 * sx); v.addColorStop(0, 'rgba(90,200,255,.4)'); v.addColorStop(1, 'rgba(90,200,255,0)'); g.fillStyle = v; g.translate(0, by * .8); g.scale(1, .2); g.fillRect(bx - 16 * sx, by - 16 * sx, 32 * sx, 32 * sx); g.restore();
}
// 키 하나하나의 그림. 눌리는 동안 황동색으로 켜진다
function cap(t, x, y, u, on) { const w = Math.max(30, 18 + t.length * 11) * u, d = on ? 2 * u : 0; box(x - w / 2, y - 14 * u + 3 * u, w, 28 * u, 5 * u, '#06070b'); box(x - w / 2, y - 14 * u + d, w, 28 * u, 5 * u, on ? UI.brass : 'rgba(16,18,26,.95)', on ? '#ffe2a4' : 'rgba(236,229,214,.7)', 1.5 * u); write(t, x, y + d, 14 * u, on ? UI.ink : UI.bone, 'center', true); }
function mouseCap(x, y, u, right, on, up) {
  g.save(); g.beginPath(); g.roundRect(x - 12 * u, y - 17 * u, 24 * u, 34 * u, 12 * u); g.fillStyle = 'rgba(16,18,26,.95)'; g.fill(); g.save(); g.clip(); if (on) { g.fillStyle = UI.brass; g.fillRect(right ? x + .8 * u : x - 12 * u, y - 17 * u, 11.2 * u, 15 * u); } g.restore(); g.strokeStyle = 'rgba(236,229,214,.75)'; g.lineWidth = 1.5 * u; g.stroke(); g.beginPath(); g.moveTo(x - 12 * u, y - 2 * u); g.lineTo(x + 12 * u, y - 2 * u); g.moveTo(x, y - 17 * u); g.lineTo(x, y - 2 * u); g.stroke();
  if (up) { g.strokeStyle = UI.brass; g.lineWidth = 2.4 * u; g.lineCap = g.lineJoin = 'round'; const X = x + 22 * u, Y = y - 9 * u; g.beginPath(); g.moveTo(X, Y + 9 * u); g.lineTo(X, Y - 7 * u); g.moveTo(X - 5 * u, Y - 2 * u); g.lineTo(X, Y - 7 * u); g.lineTo(X + 5 * u, Y - 2 * u); g.stroke(); } g.restore();
}
const GLYPH = {
  move: (x, y, u, b) => { cap('A', x - 18 * u, y, u, false); cap('D', x + 18 * u, y, u, b); }, jump: (x, y, u, b) => cap('SPACE', x, y, u, b), side: (x, y, u) => cap('D', x, y, u, true), use: (x, y, u, b) => cap('E', x, y, u, b),
  dig: (x, y, u) => mouseCap(x, y, u, false, true), grab: (x, y, u, b) => mouseCap(x, y, u, true, b), drop: (x, y, u, b) => mouseCap(x, y, u, true, !b, b),
  fall: (x, y, u, b) => { g.strokeStyle = UI.brass; g.lineWidth = 3 * u; g.lineCap = g.lineJoin = 'round'; const Y = y + (b ? 4 : 0) * u; g.beginPath(); g.moveTo(x, Y - 12 * u); g.lineTo(x, Y + 9 * u); g.moveTo(x - 8 * u, Y + 1 * u); g.lineTo(x, Y + 9 * u); g.lineTo(x + 8 * u, Y + 1 * u); g.stroke(); }
};
// 폰에서는 실제 패드 위에서 어느 엄지를 어디로 밀지 보여 준다. 손을 대면 사라진다
const teaching = () => lesson.on && !P.dead && !lift.on && modeT >= 40;
function drawLessonThumbs(p, D) {
  if (!teaching()) return; const L = LESSON[lesson.at], keys = L.keys, t = tick % 60, k = clamp(t < 40 ? t / 16 : (60 - t) / 12, 0, 1), r = p.r * D, v = keys.includes('jump') ? [keys.includes('side') ? .62 : 0, -.72] : keys.includes('move') ? [.85, 0] : keys.includes('dig') ? [.85, 0] : null;
  const glow = (x, y, R0) => { g.lineWidth = 3 * D; g.strokeStyle = UI.brass; g.beginPath(); g.arc(x, y, R0, 0, 7); g.stroke(); };
  if (v) { const dig = keys.includes('dig'), s = dig ? touch.aim : touch.move, [x, y] = (dig ? p.aim : p.move).map(q => q * D); if (s.id < 0) { glow(x, y, r); g.globalAlpha = .35; g.lineWidth = 9 * D; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + v[0] * r * k, y + v[1] * r * k); g.stroke(); g.globalAlpha = .95; g.fillStyle = UI.brass; g.beginPath(); g.arc(x + v[0] * r * k, y + v[1] * r * k, r * .4, 0, 7); g.fill(); g.globalAlpha = 1; } }
  const b = keys.includes('use') && stealing() || nearExit() ? p.use : keys.some(q => q === 'grab' || q === 'drop') && (keys[0] === 'drop' || !P.held) ? p.grab : null; if (b) { g.globalAlpha = 1 - t / 60; glow(b[0] * D, b[1] * D, (b[2] + 3 + t * .35) * D); g.globalAlpha = 1; glow(b[0] * D, b[1] * D, (b[2] + 3) * D); }
}
function drawLesson(at, sx, u) {
  if (!teaching()) return; const L = LESSON[lesson.at], t = tick % L.len, half = t % 60 < 34, pot = lesson.at === 6 && loot.find(o => o.name === 'vase'), dx = pot ? pot.x + pot.k.w / 2 - 690 : 0; if (L.ghost) { const q = L.ghost(t); drawGhost(at, sx, { ground: true, ...q, x: q.x + dx }); }
  if (!touch.on || L.keys[0] === 'fall') L.keys.forEach((k, n) => { const [x, y] = at(L.x + dx, L.y - 46); GLYPH[k](clamp(x, 80 * u, cv.width - 80 * u) + (n - (L.keys.length - 1) / 2) * 74 * u, y, u * 1.15, k === 'drop' ? t > 66 : half); });
  // 화면 밖에 있으면 가는 쪽을 가리킨다
  const [x] = at(L.x + dx, 0), off = x > cv.width - 30 * u ? 1 : x < 30 * u ? -1 : 0; if (off) { const X = (off > 0 ? cv.width - 34 * u : 34 * u) + Math.sin(tick * .12) * 5 * u * off, Y = cv.height * .5; g.strokeStyle = UI.brass; g.lineWidth = 4 * u; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(X - 7 * u * off, Y - 13 * u); g.lineTo(X + 6 * u * off, Y); g.lineTo(X - 7 * u * off, Y + 13 * u); g.stroke(); }
}
