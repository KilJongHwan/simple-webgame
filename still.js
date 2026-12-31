'use strict';
// ---------- 마지막 층: 가게도 적도 없는 긴 계단, 그 끝의 홀에서 솔렌이 문을 안고 잔다 ----------
const STEP = { x0: 44, x1: 1010, y: 430, w: 54, h: 10 }, stepY = x => STEP.y + Math.max(0, Math.floor((x - STEP.x0) / STEP.w)) * STEP.h;
function buildStillness() {
  form = 'halls'; mood = ''; now = STAGES[6]; rooms = []; traps = []; surf.fill(0); for (const l of [loot, slimes, bats, gims, suns, lamps, decor, exits]) l.length = 0; Object.assign(cycle, { t: 0, on: false, warn: false, k: 0 }); shop.on = altar.on = false; hall.on = true;
  const { top, floor: F } = hall, { x0, x1, w } = STEP, a = noiseMaker(), d = noiseMaker(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) put(y * W + x, x < 4 || y < 4 || x >= W - 4 || y >= H - 4 ? BEDROCK : d(x / 60, y / 24) > .56 ? DIRT : STONE);
  for (let k = 0; k < 90; k++) blob(8 + rnd(W - 16), 8 + rnd(H - 16), 1 + rnd(3), k % 3 ? GOLD : GEM, c => c === STONE || c === DIRT);
  // 뾰족한 궁륭이 이어지는 내리막 계단
  const roofAt = x => stepY(x) - 76 - Math.round((1 - Math.abs((x - x0) % (w * 2) - w) ** 1.6 / w ** 1.6) * 40);
  for (let x = x0; x < x1 + 80; x++) { const y = stepY(Math.min(x, x1 - 1)), c = x < x1 ? roofAt(x) : stepY(x1) - 96; slab(x, x + 1, c - 7, c, BRICK); slab(x, x + 1, c, y, EMPTY); if (x < x1) slab(x, x + 1, y, y + 8, BRICK); }
  // 계단 끝의 수직굴: 엇갈린 디딤판을 밟고 내려간다
  const y0 = stepY(x1 - 1), L = x1, R1 = x1 + 80; slab(L - 7, L, y0, top + 30, BRICK); slab(R1, R1 + 7, y0 - 96, F, BRICK); slab(L, R1, y0, top + 36, EMPTY);
  // 홀. 천장은 문 쪽으로 갈수록 높아진다
  for (let x = 12; x < W - 12; x++) { const bay = Math.abs((x - 12) % 122 - 61) / 61, u = Math.round(6 + bay ** 1.8 * 24 + (a(x / 9, 3) - .5) * 5); slab(x, x + 1, top + u - 6, top + u, BRICK); if (x < R1) slab(x, x + 1, top + u, F, EMPTY); } slab(L, R1, y0, top + 40, EMPTY); slab(4, W - 4, F, F + 8, BRICK);
  for (let y = y0 + 27, s = 1; y < F - 20; y += 27, s = -s) slab(s > 0 ? L : R1 - 46, s > 0 ? L + 46 : R1, y, y + 4, BRICK);
  Object.assign(start, { x: 124, y: stepY(124) }); const door = { x: 236, y: F, to: 0, quiet: true, seen: false, way: [], at: 0, far: 1e9 }; slab(door.x - 20, door.x + 20, F, F + 3, BEDROCK); exits.push(door);
  for (let k = 1; k < 9; k += 2) { const x = x0 + w * 2 * k; lamps.push({ x, y: stepY(x), hang: false, a: 0, tone: 0, mark: 0 }); }
  for (let k = 2; k < 9; k += 2) { const x = x0 + w * 2 * k - w, y = stepY(x); suns.push({ x, y: y - 30, top: roofAt(x), low: y, w: 13, t: k * 60, k: 0, see: 0 }); }
  for (const x of [250, 520, 790]) addLoot('ampoule', x, stepY(x)); reachable();
}
