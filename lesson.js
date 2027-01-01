'use strict';
// ---------- 튜토리얼: 짧은 첫 털이 한 판. 네 층을 내려가며 금고를 열고, 보물을 팔고, 산 장비로 벽을 넘고, 더듬는 손에 쫓겨 승강기로 달린다 ----------
// 구간마다 할 일을 한 줄로 알려 주고, 홀로그램이 그 동작을 먼저 보여 준다
const LV = [212, 452, 700, 960], ROOMH = [100, 104, 142, 110], PRICE1 = 120, VAULT = { x: 612, r: 38, calm: 14, open: 46 }, BLAST = { x: 226, h: 78 }, BEAMX = 744;
const lesson = { on: false, next: false, at: 0, was: 0, new: 0, gate: 0, chase: 0, stun: 0, blast: 0 };
let taught = false; try { taught = !!localStorage.getItem('hush-cargo-lesson'); } catch { /* 저장소를 못 쓰는 환경 */ }
function keepTaught() { taught = true; try { localStorage.setItem('hush-cargo-lesson', 1); } catch { /* 저장소를 못 쓰는 환경 */ } }
function startLesson() { if (role !== 'solo' || net.wire) { newRun(0); return; } lesson.next = true; newRun(1); runFrom = 9; }
function endLesson() { keepTaught(); newRun(0); }
// 층마다 바닥에서 솟거나 꺼진 자리: [왼쪽, 오른쪽, 높이]
const BUMPS = [
  [[230, 340, 18], [340, 500, 56], [610, 660, -26], [780, 830, 14]],
  [[499, 561, 4], [505, 555, 8]],
  [[300, 500, 54], [578, 720, 54], [820, 870, 16]],
  [[770, 825, 18], [470, 525, -24], [340, 390, 20]]
], SHAFT = [[960, 1040], [70, 150], [960, 1040]];
function buildLesson() {
  form = 'zigzag'; mood = ''; now = STAGES[0]; rooms = []; traps = []; surf.fill(0); for (const l of [loot, slimes, bats, gims, suns, lamps, decor, exits]) l.length = 0; Object.assign(cycle, { t: 0, on: false, warn: false, k: 0 }); hall.on = altar.on = foe.on = smith.on = solen.on = false; resetRaid();
  Object.assign(lesson, { at: 0, was: 0, new: 0, gate: 0, chase: 0, stun: 0, blast: 0 }); Object.assign(start, { x: 92, y: LV[0] });
  const grain = noiseMaker(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) put(y * W + x, x < 4 || y < 4 || x >= W - 4 || y >= H - 4 ? BEDROCK : grain(x / 26, y / 20) > .56 ? STONE : DIRT);
  LV.forEach((F, l) => { // 방, 천장의 갈빗대, 철판 바닥
    for (let x = 40; x < 1080; x++) { const up = BUMPS[l].reduce((v, [a, b, h]) => x >= a && x < b ? h : v, 0), rib = x % 130 < 14 ? 12 : 0, top = F - ROOMH[l] + rib + Math.round(Math.sin(x * .045 + l) * 4); slab(x, x + 1, top - 8, top, BRICK); slab(x, x + 1, top, F - up, EMPTY); slab(x, x + 1, F - up, F - up + 7, BRICK); }
    slab(33, 40, F - ROOMH[l], F + 7, BRICK); slab(1080, 1087, F - ROOMH[l], F + 7, BRICK);
  });
  SHAFT.forEach(([a, b], l) => { const F = LV[l], G1 = LV[l + 1]; slab(a - 6, b + 6, F, G1 - ROOMH[l + 1] + 14, BRICK); slab(a, b, F, G1 - ROOMH[l + 1] + 16, EMPTY); for (let k = 0; k < 2; k++) { const y = F + 62 + k * 74, s = k ? b - 34 : a; slab(s, s + 34, y, y + 4, BRICK); } });
  // 2층: 흙으로 막힌 자리, 금고 문, 받침대, 상점
  const F = LV[1]; for (let y = F - 116; y < F; y++) for (let x = 716; x < 760; x++) if (m[y * W + x] === EMPTY) put(y * W + x, DIRT);
  slab(556, 668, F - 116, F - 76, BRICK); slab(VAULT.x - 5, VAULT.x + 5, F - 76, F, BEDROCK); slab(424, 440, F - 116, F - 44, BRICK); for (const [x, y] of [[486, 92], [530, 96], [574, 0]]) if (y) blob(x, F - y - 10, 5, GOLD, c => c !== EMPTY);
  Object.assign(shop, { on: true, x: 296, y: F, s: -1 }); const { x, half } = shop; slab(x - half - 4, x + half + 4, F - 50, F - 46, BRICK); for (const s of [-1, 1]) slab(x + s * half - (s < 0 ? 4 : 0), x + s * half + (s < 0 ? 0 : 4), F - 46, F - 24, BRICK);
  openShop(); loot.length = 0; goodBack(); prizeBack();
  // 4층: 더듬는 손을 등지고 뚫어야 하는 흙벽
  for (let y = LV[3] - 124; y < LV[3]; y++) for (let x = 636; x < 654; x++) if (m[y * W + x] === EMPTY) put(y * W + x, DIRT);
  for (const X of [872, 824]) slimes.push({ x: X, y: F - 7, vx: 0, vy: 0, c: WATER, hp: 28, hop: 30, hit: 0, sq: 0, awake: false, spider: false, hang: false });
  exits.push({ x: 116, y: LV[3], to: 1, quiet: false, seen: true, way: [], at: 0, far: 1e9 });
  for (const [x, l, h] of [[190, 0, 0], [420, 0, 56], [580, 0, 0], [740, 0, 0], [920, 0, 0], [930, 1, 0], [785, 1, 0], [470, 1, 0], [400, 1, 0], [190, 1, 0], [220, 2, 0], [400, 2, 54], [650, 2, 54], [900, 2, 0], [900, 3, 0], [700, 3, 0], [560, 3, 0], [300, 3, 0]]) lamps.push({ x, y: LV[l] - h, hang: false, a: l % 2 ? Math.PI : 0, tone: l === 3 ? 2 : 0, mark: 0 });
}
function prizeBack() { addLoot('fork', 530, LV[1] - 8); }
function goodBack() { addGood('leap', shop.x + 42, LV[1] - 6, PRICE1); }
const bought = () => kit.move === 'leap', prize = () => loot.find(t => t.name === 'fork'), holdsPrize = () => !!P.held && P.held.name === 'fork', onLevel = l => P.y > LV[l] - ROOMH[l] - 6 && P.y < LV[l] + 30;
// say: 할 일과 까닭. till: 이 구간을 마친 때. dir: 가는 쪽. keys: 띄울 조작. ghost(t): 홀로그램의 자세
const ease1 = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }, hop = (u, x0, x1, y0, y1, h) => ({ x: x0 + (x1 - x0) * u, y: y0 + (y1 - y0) * u - 4 * h * u * (1 - u), ground: u <= 0 || u >= 1, vx: Math.sign(x1 - x0) * 1.3, vy: u < .5 ? -1.5 : 1.5 });
const walk = (t, x0, x1, y, sp = .9) => { const d = Math.min(Math.abs(x1 - x0), t * sp), s = Math.sign(x1 - x0); return { x: x0 + s * d, y, vx: d < Math.abs(x1 - x0) ? s : 0 }; };
// 벽을 붙잡고 오르는 동작. twice 면 공중에서 한 번 더 뛴다
const scale = (t, x, y, h, twice) => { const s = twice ? 34 : 18, up = twice ? h - 8 : h - 12; if (t < 24) return walk(t, x - 26, x - 8, y); if (t < 24 + s) { const u = (t - 24) / s, v = twice ? (u < .5 ? Math.sin(u * 3.14) * .55 : .55 + Math.sin((u - .5) * 3.14) * .45) : Math.sin(u * 1.57); return { x: x - 8 + u * 4, y: y - v * up, ground: false, vx: .6, vy: -1.4, puff: twice && u > .5 && u < .75 ? 1 : 0 }; } if (t < 70 + s) return { x: x - 4, y: y - up - ease1((t - 24 - s) / 40) * (h - up), ground: false, vy: -.3 }; return walk(t - 70 - s, x - 2, x + 18, y - h); };
const [F1, F2, F3, F4] = LV;
const LESSON = [
  { say: ['오른쪽으로 이동하세요', '이 통로 끝에서 아래층 금고로 내려갑니다'], x: 170, y: F1, dir: 1, len: 120, till: () => P.x > 192, keys: ['move'], ghost: t => walk(t, 130, 196, F1) },
  { say: ['턱을 뛰어넘으세요', '낮은 턱은 점프 한 번으로 올라갑니다'], x: 216, y: F1, dir: 1, len: 110, till: () => P.x > 242, keys: ['jump'], ghost: t => t < 40 ? walk(t, 186, 214, F1) : t < 72 ? hop((t - 40) / 32, 214, 246, F1, F1 - 18, 20) : { x: 246, y: F1 - 18 } },
  { say: ['높은 벽은 붙잡고 오르세요', '벽 쪽으로 뛰면 손이 닿은 턱을 스스로 붙잡습니다'], x: 322, y: F1 - 18, dir: 1, len: 150, till: () => P.x > 346 && P.y < F1 - 60, keys: ['jump', 'side'], ghost: t => scale(t, 340, F1 - 18, 38) },
  { say: ['위상 이동으로 광선을 지나가세요', '이동하는 동안에는 무엇에도 맞지 않습니다. 보스의 공격도 이렇게 피합니다'], x: BEAMX - 34, y: F1, dir: 1, len: 90, till: () => P.x > BEAMX + 6, keys: ['side', 'roll'], ghost: t => t < 30 ? walk(t, BEAMX - 62, BEAMX - 36, F1) : t < 50 ? { x: BEAMX - 36 + (t - 30) * 3, y: F1, vx: 1, roll: 1 - (t - 30) / 20 } : { x: BEAMX + 24, y: F1 } },
  { say: ['통로 끝의 수직갱으로 내려가세요', '너무 높은 곳에서 떨어지면 다칩니다. 중간 발판을 밟으세요'], x: 1000, y: F1 - 20, dir: 1, len: 100, till: () => P.y > F1 + 40, keys: ['fall'], ghost: null },
  { say: ['잠든 감지기를 위에서 밟으세요', '조용할 때는 꺼져 있습니다. 옆에서 부딪히면 다칩니다'], x: 868, y: F2, dir: -1, len: 120, till: () => !slimes.length || onLevel(1) && P.x < 800, keys: ['jump', 'side'], ghost: t => t < 34 ? walk(t, 930, 904, F2) : t < 66 ? hop((t - 34) / 32, 904, 876, F2, F2 - 7, 22) : hop(Math.min(1, (t - 66) / 34), 876, 846, F2 - 7, F2, 20) },
  { say: ['랜스로 흙을 뚫으세요', '랜스는 시끄럽습니다. 위쪽 소음계가 차오르면 도시가 깨어납니다'], x: 776, y: F2, dir: -1, len: 90, till: () => onLevel(1) && P.x < 712, keys: ['dig'], ghost: t => ({ x: 770 + Math.sin(t * .9) * .5, y: F2, dig: true }) },
  { say: ['멈춰서 소음이 가라앉기를 기다리세요', '금고는 주위가 조용해야 열립니다'], x: 676, y: F2, dir: -1, len: 90, till: () => lesson.gate >= VAULT.open, keys: [], ghost: () => ({ x: 680, y: F2 }) },
  { say: ['소리굽쇠를 붙잡은 채 끌고 가세요', '세게 부딪히면 깨져서 값이 떨어집니다'], x: 530, y: F2 - 8, dir: -1, len: 150, till: () => holdsPrize() || sold(), keys: ['grab'], ghost: t => ({ x: 550 - (t > 50 ? Math.min(34, (t - 50) * .6) : 0), y: F2 - 8, vx: t > 50 && t < 106 ? -1 : 0, held: t < 26 ? 0 : ease1((t - 26) / 24) }) },
  { say: ['상점 안에서 소리굽쇠를 놓으세요', '상점이나 출구 승강기에 놓은 보물은 돈이 됩니다'], x: 316, y: F2, dir: -1, len: 130, till: () => sold(), keys: ['drop'], ghost: t => ({ ...walk(t, 340, 318, F2, .6), held: t < 70 ? 1 : 0, fell: t < 70 ? 0 : t - 70 }) },
  { say: ['공중 추진기를 붙잡고 사세요', '값을 치르지 않고 가게를 나가면 주인이 깨어나 쫓아옵니다'], x: 338, y: F2, dir: -1, len: 90, till: () => bought(), keys: ['grab', 'use'], ghost: null },
  { say: ['왼쪽 수직갱으로 내려가세요', '한 번 산 장비는 이번 판이 끝날 때까지 남습니다'], x: 110, y: F2 - 20, dir: -1, len: 100, till: () => P.y > F2 + 40, keys: ['fall'], ghost: null },
  { say: ['공중에서 한 번 더 뛰어 벽을 넘으세요', '추진기는 땅에 닿을 때마다 다시 쓸 수 있습니다'], x: 282, y: F3, dir: 1, len: 150, till: () => P.x > 306 && P.y < F3 - 58, keys: ['twice', 'side'], ghost: t => scale(t, 300, F3, 54, true) },
  { say: ['두 번 뛰어 구덩이를 건너세요', '빠져도 벽을 두 번 뛰어 다시 올라올 수 있습니다'], x: 540, y: F3 - 54, dir: 1, len: 130, till: () => onLevel(2) && P.x > 582 && P.y < F3 - 58, keys: ['twice', 'side'], ghost: t => t < 30 ? walk(t, 472, 497, F3 - 54) : t < 60 ? hop((t - 30) / 60, 497, 584, F3 - 54, F3 - 54, 24) : t < 94 ? { ...hop((t - 34) / 60, 497, 584, F3 - 54, F3 - 54, 28), puff: t < 70 ? 1 : 0 } : { x: 588, y: F3 - 54 } },
  { say: ['마지막 수직갱으로 내려가세요', '아래층에 승강기가 있습니다'], x: 1000, y: F3 - 20, dir: 1, len: 100, till: () => P.y > F3 + 40, keys: ['fall'], ghost: null },
  { say: ['승강기는 왼쪽 끝에 있습니다', '여기까지 낸 소리를 누군가 듣고 있었습니다'], x: 930, y: F4, dir: -1, len: 100, till: () => lesson.chase > 0, keys: ['move'], ghost: null },
  { say: ['소리를 들은 손이 옵니다. 왼쪽으로 달리세요', '턱은 뛰어넘고 흙벽은 랜스로 뚫으세요. 멈추면 붙잡힙니다'], hot: true, x: 230, y: F4, dir: -1, len: 60, till: () => lesson.blast > 0, keys: ['move', 'jump', 'dig'], ghost: null },
  { say: ['승강기를 타세요', '이제 층마다 하나씩 있는 심장 조각을 승강기에 끼우며 내려갑니다'], x: 116, y: F4, dir: -1, len: 90, till: () => false, keys: ['use'], ghost: null }
], CARRY = 8, SELL = 9;
const sold = () => bought() || !prize() && money >= PRICE1;
function stepLesson() {
  if (!lesson.on) return; P = me; stageT = 0; raid.rest = 99; noise = Math.min(noise, 90); if (!P.dead) P.hp = 4; lesson.new++;
  while (lesson.at < LESSON.length - 1 && LESSON[lesson.at].till()) { lesson.at++; lesson.new = 0; sfx.chime(); }
  // 놓친 소리굽쇠는 다시 집으라고 보여 준다. 주인은 깨지 않고, 값을 안 치른 물건은 가게 밖으로 나가지 않는다
  if (lesson.at === SELL && !P.held && prize() && !prize().sale) { lesson.at = CARRY; lesson.new = 0; }
  keeper.alert = 0; keeper.t = 1e9; if (stealing() && Math.abs(P.x + 3 - shop.x) > shop.half - 8) { loot.splice(loot.indexOf(P.held), 1); P.held = null; P.in.grab = 0; goodBack(); sfx.no(); }
  // 소리굽쇠가 깨졌거나 값이 모자라게 되면 새로 놓인다
  if (tick % 60 === 0 && !bought() && money < PRICE1 && !loot.some(t => t.name === 'fork' && t.v >= PRICE1 && t.y < F2 + 10)) { for (let k = loot.length - 1; k >= 0; k--) if (loot[k].name === 'fork' && loot[k] !== P.held) loot.splice(k, 1); prizeBack(); }
  stepBeam(); stepVault(); stepChase();
}
// 1층의 광선 장막: 위상 이동하지 않으면 튕겨 난다
function stepBeam() {
  if (Math.abs(P.x + 3 - BEAMX) > 5 || !onLevel(0) || evade()) return; if (!P.inv) hurt(1, 'beam'); P.vx = P.x + 3 > BEAMX ? 2.6 : -3.4; P.vy = Math.min(P.vy, -1.4);
}
// 흙을 뚫은 뒤에는 기계음이 남아 금고가 잠겨 있고, 조용해지면 조리개처럼 열린다
function stepVault() {
  const L = lesson, by = onLevel(1) && P.x > VAULT.x && P.x < 780; if (!L.gate && by) { if (P.in.dig && P.grind > 0) noise = Math.min(84, noise + .7); else if (P.x < 716) noise = Math.max(0, noise - .26); }
  if (!L.gate && (!by || P.x > 712 || noise > VAULT.calm) || L.gate >= VAULT.open) return; if (!L.gate) { sfx.clank(); sfx.slide(); me.shake = 4; } L.gate++; if (L.gate === 16) sfx.slide();
  if (L.gate === VAULT.open) { slab(VAULT.x - 5, VAULT.x + 5, F2 - 74, F2, EMPTY); sfx.ding(); }
}
// 등장: 벽이 떨리다 터지고 손이 밀고 나온다
function wakePalm() { Object.assign(palms[0], newPalm(), { on: true, x: 1112, y: F4 - 17, a: Math.PI, seg: [1210, F4 - 40, 1190, F4 - 30, 1170, F4 - 22, 1150, F4 - 18, 1136, F4 - 17] }); sfx.slam(1); sfx.choir(1); me.shake = 12; for (let k = 0; k < 90; k++) toss(1078 - R() * 8, F4 - R() * 40, -1 - R() * 5, -R() * 3.4, k % 3 ? BRICK : DIRT, true); }
function burst1(at) {
  me.shake = Math.max(me.shake, at < 46 ? 1 + at * .07 : 3); if (at % 15 === 0) sfx.rumble(); if (at < 46 && at % 2 === 0) toss(1079, F4 - 4 - R() * 34, -R() * 2, -R(), at % 4 ? DIRT : BRICK, true); if (at === 46) wakePalm();
  const o = palms[0]; if (o.on) { o.t++; o.act = at < 78 ? 'wind' : ''; advanceArm(o, at < 70 ? 2.6 : .5); o.y = F4 - 17 + Math.sin(at * .1) * 2; melt(o); }
}
// 손은 달리는 이의 바로 뒤를 쫓는다. 멈추면 따라잡아 앞으로 튕겨 내고, 방폭문에 막혀 문을 두드린다
function stepChase() {
  const L = lesson, o = palms[0]; if (P.y < F4 - ROOMH[3] || P.dead) return;
  if (!L.chase) { if (P.x > 925 || !P.ground) return; L.chase = 1; noise = 90; sfx.duck(1); sfx.choir(.5); me.shake = 9; cue({ t: 110, x: 1000, y: F4 - 34, zoom: 1.25, bars: .08, dark: .35, hold: true, on: burst1, end: () => { if (!o.on) wakePalm(); } }); return; }
  L.chase++; noise = Math.max(noise, 82); if (L.stun > 0) L.stun--; if (L.chase === 2 && !o.on) wakePalm();
  const stop1 = BLAST.x + 40, gap = o.x - REACHES - P.x - 3, sp = L.stun ? -.5 : clamp(1.35 + (gap - 66) * .022, .75, 3.4), was = o.x, x = Math.max(L.blast ? stop1 : 60, o.x - sp); o.a = Math.PI + Math.sin(L.chase * .13) * .1; advanceArm(o, was - x); o.x = x; o.y = F4 - 17 + Math.sin(L.chase * .13) * 3; o.hp = 999; if (o.hit > 0) o.hit--;
  o.act = L.blast > 30 ? 'hold' : L.stun > 26 ? 'grip' : L.stun ? 'hold' : gap < 34 ? 'wind' : ''; o.t = o.act === 'grip' ? 34 - L.stun : o.act === 'wind' ? 20 : 1;
  if (was !== o.x) { melt(o); if (L.chase % 6 === 0) { const X = o.x - 30 - R() * 70 | 0; let Y = F4 - 40; while (Y > F4 - 130 && !SOLID[m[Y * W + X]]) Y--; for (let k = 0; k < 4; k++) toss(X + k, Y + 1, 0, 0, SAND, true); } } if (L.chase % 26 === 0) sfx.rumble();
  me.shake = Math.max(me.shake, clamp(3.4 - gap / 60, .4, 3));
  if (!L.blast && gap < PALM + 1 && !L.stun && !P.inv) { L.stun = 34; P.vx = -4.6; P.vy = -3; hurt(1, 'palm'); sfx.choir(.5); }
  if (!L.blast && P.x < BLAST.x - 16) { L.blast = 1; sfx.slide(); }
  if (L.blast) { const n = ++L.blast; if (n < 14) slab(BLAST.x, BLAST.x + 10, F4 - 130, F4 - BLAST.h + (n / 13 * BLAST.h | 0), BEDROCK); if (n === 13) { sfx.slam(1); sfx.clank(); me.shake = 9; } if (n > 30 && n % 64 === 0) { L.bang = 10; sfx.slam(.8); sfx.clank(); me.shake = 6; for (let k = 0; k < 12; k++) toss(BLAST.x + 11, F4 - 6 - R() * 34, 1 + R() * 2, -R() * 2, FIRE, true); } if (n > 30) o.x = stop1 + Math.abs(Math.sin(n * .0491)) * 14; if (L.bang > 0) L.bang--; }
}

// ---------- 그림 ----------
const seen1 = (x, y, r, ox, oy) => x - ox > -r && x - ox < VW + r && y - oy > -r && y - oy < VH + r;
function gear1(x, y, r, a, teeth) { const p = brush; for (let k = 0; k < teeth; k++) { const b = a + k / teeth * 6.283, C = Math.cos(b), S = Math.sin(b); p.seg('#15131b', r * .3, x + C * r * .86, y + S * r * .86, x + C * r * 1.06, y + S * r * 1.06).seg('#4b4653', r * .2, x + C * r * .86, y + S * r * .86, x + C * r * 1.04, y + S * r * 1.04); } p.el('#15131b', x, y, r * .98).el(p.rg(x - r * .3, y - r * .4, r * 1.7, '#5d5665', '#35313d', '#1b1922'), x, y, r * .93).el('#17151d', x, y, r * .66); for (let k = 0; k < 5; k++) { const b = a + k * 1.2566; p.seg('#15131b', r * .24, x, y, x + Math.cos(b) * r * .74, y + Math.sin(b) * r * .74).seg('#47424f', r * .15, x, y, x + Math.cos(b) * r * .74, y + Math.sin(b) * r * .74); } p.el('#15131b', x, y, r * .27).el('#8a6a3c', x, y, r * .2).el('#2a2028', x, y, r * .09); }
function crate1(x, y, w, h, c) { const p = brush; p.bx(INK, x - .8, y - h - .8, w + 1.6, h + .8, .6).bx(p.lg(0, y - h, 0, y, ...c), x, y - h, w, h); for (let k = 3; k < w - 1; k += 4) p.bx('rgba(0,0,0,.28)', x + k, y - h + 2.4, 1.3, h - 4.8); p.bx('rgba(255,235,200,.2)', x, y - h, w, 1).bx('rgba(0,0,0,.4)', x, y - 1.6, w, 1.6); for (const q of [0, w - 2.4]) p.bx('#1e1b25', x + q, y - h, 2.4, h).bx('#b98d4c', x + q + .6, y - h + 1.4, 1.2, 1.2).bx('#b98d4c', x + q + .6, y - 3, 1.2, 1.2); }
const RUST = ['#7a4a38', '#54322b', '#33211f'], SLATE = ['#4c5866', '#343d49', '#20262f'];
function drawLessonGate(ox, oy) {
  if (!lesson.on) return; const p = brush;
  // 1층: 화물 컨테이너와 천장 기중기
  if (oy < F1 + 60) {
    for (const [x, h, w, k, c] of [[520, 0, 54, 26, RUST], [576, 0, 30, 20, SLATE], [534, 26, 40, 20, SLATE], [690, 0, 60, 26, SLATE], [700, 26, 44, 22, RUST], [852, 0, 50, 24, RUST], [372, 56, 34, 18, SLATE]]) if (seen1(x + w / 2, F1 - h, 80, ox, oy)) crate1(x - ox, F1 - h - oy, w, k, c);
    const Y = F1 - ROOMH[0] + 15 - oy, X = 660 + Math.sin(tick * .006) * 120 - ox, a = Math.sin(tick * .017) * 2.4; p.bx('#15131b', 500 - ox, Y, 420, 3.6).bx('#4b4653', 500 - ox, Y + .7, 420, 1.4); for (let x = 506; x < 920; x += 16) p.bx('#8a6a3c', x - ox, Y + .9, 1, 1);
    p.bx(INK, X - 9, Y + 2, 18, 6, 1).bx('#b98d4c', X - 8, Y + 2.8, 16, 4.2, .8).seg(INK, 1.6, X, Y + 8, X + a, Y + 25).seg('#8a8494', .6, X, Y + 8, X + a, Y + 25).seg('#8a8494', .7, X + a, Y + 25, X + a - 11, Y + 31).seg('#8a8494', .7, X + a, Y + 25, X + a + 11, Y + 31); crate1(X + a - 14, Y + 45, 28, 14, RUST);
  }
  if (oy < F1 + 60 && seen1(BEAMX, F1 - 40, 90, ox, oy)) { const X = BEAMX - ox, top = F1 - ROOMH[0] + 14 - oy, low = F1 - oy, j = Math.sin(tick * .9) * .4; p.bx(INK, X - 7, top - 1, 14, 6, 1).bx('#6a6474', X - 6, top, 12, 4, .8).bx(INK, X - 7, low - 3, 14, 4, 1).bx('#6a6474', X - 6, low - 2, 12, 2.4, .6); vg.save(); vg.globalCompositeOperation = 'lighter'; for (const [w, c] of [[13, 'rgba(255,60,40,.14)'], [5, 'rgba(255,70,44,.45)'], [1.6, 'rgba(255,230,214,.95)']]) { vg.fillStyle = c; vg.fillRect(X - w / 2 + j, top + 4, w, low - top - 6); } vg.restore(); }
  drawVault(ox, oy);
  // 3층: 벽 뒤에서 맞물려 도는 톱니
  if (oy > F2 - VH && oy < F3 + 20) for (const [x, y, r, s, n] of [[430, 100, 30, 1, 14], [478, 74, 20, -1.5, 10], [785, 60, 34, -1, 16], [842, 88, 22, 1.55, 10]]) if (seen1(x, F3 - y, 50, ox, oy)) gear1(x - ox, F3 - y - oy, r, tick * .006 * s, n);
  // 4층: 경광등과 방폭문
  if (oy > F3 - 60) {
    for (const x of [880, 720, 560, 420, 280]) { const X = x - ox, Y = F4 - ROOMH[3] + 16 - oy, on = lesson.chase > 0 && !lift.on; if (X < -90 || X > VW + 90) continue; if (on) { const a = tick * .11 + x; for (const s of [0, 3.1416]) { const c = Math.cos(a + s); if (Math.sin(a + s) < 0) continue; p.sh(p.lg(X, 0, X + c * 70, 0, 'rgba(255,70,44,.34)', 'rgba(255,60,40,0)'), new Path2D(`M${X} ${Y + 3}L${X + c * 74} ${Y - 12}V${Y + 40}Z`)); } } p.bx(INK, X - 4.6, Y - 1.4, 9.2, 3, .6).el(INK, X, Y + 3, 3.8).el(on ? '#ff5a3c' : '#5c1f1a', X, Y + 3, 3).el('rgba(255,255,255,.6)', X - 1, Y + 2, .8); }
    const X = BLAST.x - ox, top = F4 - BLAST.h - oy, k = Math.min(1, lesson.blast / 13), Y = top - BLAST.h * (1 - k), j = lesson.bang > 0 ? Math.sin(lesson.bang * 2) * 1.2 : 0;
    p.bx(INK, X - 7, top - 8, 24, 9, 1).bx(p.lg(0, top - 7, 0, top, '#8d8794', '#3b3744'), X - 6, top - 7, 22, 7, .8); for (let q = 0; q < 5; q++) p.bx(q % 2 ? '#1a1820' : '#d6a24a', X - 5 + q * 4, top - 3, 4, 2.2); for (const q of [-3, 11]) p.bx('#15131b', X + q, top, 2.4, BLAST.h).bx('#4b4653', X + q + .5, top, 1, BLAST.h);
    if (k > 0) { vg.save(); vg.beginPath(); vg.rect(X - 2, top, 14, BLAST.h); vg.clip(); p.bx(INK, X - 1 + j, Y, 12, BLAST.h).bx(p.lg(X, 0, X + 10, 0, '#8d8794', '#5a5464', '#2b2833'), X + j, Y, 10, BLAST.h); for (let q = 5; q < BLAST.h; q += 15) p.bx('rgba(0,0,0,.42)', X + j, Y + q, 10, 1.4).el('#c8954a', X + 2.4 + j, Y + q + 6, .9).el('#c8954a', X + 7.6 + j, Y + q + 6, .9); for (let q = 0; q < 4; q++) p.bx(q % 2 ? '#1a1820' : '#d6a24a', X + q * 2.5 + j, Y + BLAST.h - 5, 2.5, 3.6); vg.restore(); }
  }
}
function drawVault(ox, oy) { if (seen1(VAULT.x, F2 - VAULT.r, 90, ox, oy)) drawIris(VAULT.x - ox, F2 - VAULT.r - oy, VAULT.r, lesson.gate / VAULT.open, lesson.gate ? 0 : Math.ceil(clamp((noise - VAULT.calm) / 56, 0, 1) * 12)); }
// 둥근 조리개 문. 둘레의 등은 소음만큼 붉게 켜지고, 다 꺼지면 열린다. k 열린 정도, n 켜진 등
function drawIris(x, y, r, k, n) {
  const p = brush, turn = ease1(k * 2.4) * 1.1, wide = ease1((k - .3) / .7);
  p.el(INK, x, y, r + 5).el(p.lg(x - r, y - r, x + r, y + r, '#9a92a2', '#57505f', '#25222c'), x, y, r + 4);
  vg.save(); vg.globalCompositeOperation = 'destination-out'; p.el('#000', x, y, r - 1.4); vg.restore(); p.el(`rgba(14,12,18,${1 - wide})`, x, y, r - 1.4).el(p.rg(x, y, r, `rgba(255,214,140,${.2 * wide})`, `rgba(255,190,110,${.06 * wide})`, 'rgba(12,10,16,.25)'), x, y, r - 2);
  vg.save(); vg.beginPath(); vg.arc(x, y, r - 1.6, 0, 7); vg.clip(); for (let q = 0; q < 8; q++) { // 날개 여덟 장이 비틀리며 물러난다
    const a = q * .7854 + turn, C = Math.cos(a), S = Math.sin(a), out = wide * r * 1.02, X = x + C * out, Y = y + S * out, at = (d, v) => `${X + C * d - S * v} ${Y + S * d + C * v}`, d = new Path2D(`M${at(-.5, 0)}L${at(r * 1.1, -r * .47)}L${at(r * 1.1, r * .47)}Z`); p.sh(p.lg(X, Y, X + C * r - S * r * .5, Y + S * r + C * r * .5, '#8a8392', q % 2 ? '#4c4655' : '#5d5767', '#2b2832'), d).ln('#121018', 1, d).el('#c8954a', X + C * r * .78, Y + S * r * .78, 1.7).el('#4a3218', X + C * r * .78, Y + S * r * .78, .7);
  } vg.restore();
  if (wide < 1) { vg.globalAlpha = 1 - ease1(wide * 2); for (let q = 0; q < 4; q++) { const a = q * 1.5708 + turn * 2.4; p.seg(INK, 4, x, y, x + Math.cos(a) * 13, y + Math.sin(a) * 13).seg('#c8954a', 2.4, x, y, x + Math.cos(a) * 13, y + Math.sin(a) * 13).el(INK, x + Math.cos(a) * 13, y + Math.sin(a) * 13, 2.8).el('#e6bd74', x + Math.cos(a) * 13, y + Math.sin(a) * 13, 2); } p.el(INK, x, y, 6).el('#c8954a', x, y, 5).el('#3a2a1a', x, y, 2); vg.globalAlpha = 1; }
  for (let q = 0; q < 12; q++) { const a = -1.5708 + (q + .5) / 12 * 6.283, X = x + Math.cos(a) * (r + 1.4), Y = y + Math.sin(a) * (r + 1.4); p.el(INK, X, Y, 2.3).el(q < n ? q > 7 ? '#ff5a3c' : '#ffb45c' : n ? '#3a3743' : '#8fd8a0', X, Y, 1.6); }
}
const holo = {};
function drawGhost(at, sx, G, dir) {
  const S = 5, D = 64, C = D / 2; if (!holo.c) { [holo.c, holo.q] = canvas(D * S, D * S); holo.man = person(3, { ...newHand(), ax: 1, ay: .1, d: 30 }); }
  const { c, q, man } = holo, was = vg, fy = G.y - 11; Object.assign(man, { look: me.look, x: G.x - 3, y: fy, vx: G.vx || 0, vy: G.vy || 0, ground: G.ground !== false && !G.vy, face: dir, step: tick * .8, grind: G.dig ? 5 : 0, roll: G.roll > 0 ? G.roll * ROLL : 0, tuck: dir }); man.in.ax = dir; man.in.dig = G.dig ? 1 : 0; man.in.ay = G.dig ? 0 : .1;
  q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, D * S, D * S); q.setTransform(S, 0, 0, S, 0, 0); const X0 = G.x - D / 2, Y0 = fy - D / 2, hx = C + dir * 11 - 5;
  vg = q; P = man; try { drawPlayer(X0, Y0); if (G.held > 0) lay(SPR.fork, hx, C + 3 - G.held * 7); if (G.fell > 0 && G.fell < 24) lay(SPR.fork, hx, C - 4 + G.fell * .5); if (G.puff) for (const w of [-3, 0, 3]) brush.seg('#fff', 1.2, C + w, C + 12, C + w * 1.8, C + 18); } finally { P = me; vg = was; }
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
  roll: (x, y, u, b) => cap('SHIFT', x, y, u, b),
  move: (x, y, u, b, d) => { cap('A', x - 18 * u, y, u, b && d < 0); cap('D', x + 18 * u, y, u, b && d > 0); }, jump: (x, y, u, b) => cap('SPACE', x, y, u, b), side: (x, y, u, b, d) => cap(d < 0 ? 'A' : 'D', x, y, u, true), twice: (x, y, u) => { const t = tick % 60; cap('SPACE', x - 42 * u, y, u, t < 14); cap('SPACE', x + 42 * u, y, u, t > 24 && t < 38); }, use: (x, y, u, b) => cap('E', x, y, u, b),
  dig: (x, y, u) => mouseCap(x, y, u, false, true), grab: (x, y, u, b) => mouseCap(x, y, u, true, b), drop: (x, y, u, b) => mouseCap(x, y, u, true, !b, b),
  fall: (x, y, u, b) => { g.strokeStyle = UI.brass; g.lineWidth = 3 * u; g.lineCap = g.lineJoin = 'round'; const Y = y + (b ? 4 : 0) * u; g.beginPath(); g.moveTo(x, Y - 12 * u); g.lineTo(x, Y + 9 * u); g.moveTo(x - 8 * u, Y + 1 * u); g.lineTo(x, Y + 9 * u); g.lineTo(x + 8 * u, Y + 1 * u); g.stroke(); }
};
// 폰에서는 실제 패드 위에서 어느 엄지를 어디로 밀지 보여 준다. 손을 대면 사라진다
const teaching = () => lesson.on && !P.dead && !lift.on && modeT >= 40;
function drawLessonThumbs(p, D) {
  if (!teaching()) return; const L = LESSON[lesson.at], keys = L.keys, has1 = k => keys.includes(k), t = tick % 60, k = clamp(t < 40 ? t / 16 : (60 - t) / 12, 0, 1), r = p.r * D, buy = has1('use') && stealing() || !!nearExit();
  const glow = (x, y, R0) => { g.lineWidth = 3 * D; g.strokeStyle = UI.brass; g.beginPath(); g.arc(x, y, R0, 0, 7); g.stroke(); }, slide = ([x, y], dx, R0) => { g.globalAlpha = .35; g.strokeStyle = UI.brass; g.lineWidth = 9 * D; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx * R0 * k, y); g.stroke(); g.globalAlpha = .95; g.fillStyle = UI.brass; g.beginPath(); g.arc(x + dx * R0 * k, y, R0 * .36, 0, 7); g.fill(); g.globalAlpha = 1; };
  if ((has1('move') || has1('side') || has1('roll')) && touch.move.id < 0) { const c = p.move.map(q => q * D); glow(...c, r); slide(c, .85 * L.dir, r); }
  const tap1 = (b, beat) => { const [x, y, R0] = b.map(q => q * D); g.globalAlpha = 1 - beat / 60; glow(x, y, R0 + (3 + beat * .35) * D); g.globalAlpha = 1; glow(x, y, R0 + 3 * D); };
  if (has1('dig') && touch.aim.id < 0) tap1(p.dig, t); if (has1('twice')) tap1(p.jump, t < 18 ? t * 3 : Math.min(59, (t - 18) * 2)); else if (has1('jump')) tap1(p.jump, t); if (has1('roll')) tap1(p.roll, t);
  if (buy) tap1(p.use, t); else if ((has1('grab') || has1('drop')) && (keys[0] === 'drop' || !P.held)) tap1(p.grab, t);
}
// 안내판: 할 일, 까닭, 몇 번째 구간인지
function drawOrder(L, u) {
  const [head, why] = L.say, k = ease1(lesson.new / 14), c = L.hot ? UI.red : UI.brass, hs = 23 * u, ws = 16 * u; g.font = `600 ${hs}px ${SANS}`; const a = g.measureText(head).width; g.font = `400 ${ws}px ${SANS}`; const w = Math.max(a, g.measureText(why).width) + 48 * u, h = 72 * u, x = cv.width / 2 - w / 2, y = touch.on ? 58 * u - (1 - k) * 16 * u : cv.height - h - 30 * u + (1 - k) * 16 * u;
  g.save(); g.globalAlpha = k; box(x, y, w, h, 3 * u, 'rgba(12,14,20,.86)', L.hot ? 'rgba(196,85,74,.7)' : UI.line, 1.2 * u); g.fillStyle = c; g.fillRect(x, y, 4 * u, h * ease1(lesson.new / 24)); write(head, x + 24 * u, y + 26 * u, hs, UI.bone, 'left', true); write(why, x + 24 * u, y + 52 * u, ws, '#b9b4ae');
  const n = LESSON.length, W1 = w - 4 * u; g.fillStyle = 'rgba(236,226,204,.12)'; g.fillRect(x + 4 * u, y + h - 2.4 * u, W1, 2.4 * u); g.fillStyle = c; g.fillRect(x + 4 * u, y + h - 2.4 * u, W1 * (lesson.at + 1) / n, 2.4 * u); g.restore();
}
function drawLesson(at, sx, u) {
  if (!teaching()) return; const L = LESSON[lesson.at], t = tick % L.len, half = t % 60 < 34, pot = lesson.at === CARRY && prize(), dx = pot ? pot.x + pot.k.w / 2 - 530 : 0, dy = pot ? pot.y + pot.k.h - F2 + 8 : 0; if (L.ghost) { const q = L.ghost(t); drawGhost(at, sx, { ground: true, ...q, x: q.x + dx, y: q.y + dy }, L.dir); }
  if (!touch.on || L.keys[0] === 'fall') { const wide = L.keys.map(k => k === 'twice' ? 176 : k === 'move' ? 84 : k === 'jump' || k === 'roll' ? 92 : 64), all = wide.reduce((a, b) => a + b, 0), [X, Y] = L.hot ? [cv.width / 2, cv.height * .27] : at(L.x + dx, L.y + dy - 46), x0 = clamp(X, all / 2 * u + 20 * u, cv.width - all / 2 * u - 20 * u); let x = x0 - all / 2 * u; L.keys.forEach((k, n) => { GLYPH[k](x + wide[n] / 2 * u, Y, u * 1.15, k === 'drop' ? t > 66 : half, L.dir); x += wide[n] * u; }); }
  // 화면 밖에 있으면 가는 쪽을 가리킨다
  const [x] = at(L.x + dx, 0), off = x > cv.width - 30 * u ? 1 : x < 30 * u ? -1 : 0; if (off) { const X = (off > 0 ? cv.width - 34 * u : 34 * u) + Math.sin(tick * .12) * 5 * u * off, Y = cv.height * .5; g.strokeStyle = L.hot ? UI.red : UI.brass; g.lineWidth = 4 * u; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(X - 7 * u * off, Y - 13 * u); g.lineTo(X + 6 * u * off, Y); g.lineTo(X - 7 * u * off, Y + 13 * u); g.stroke(); }
  drawOrder(L, u);
}
