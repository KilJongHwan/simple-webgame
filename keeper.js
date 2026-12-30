'use strict';
// 구역마다 다른 가게와 주인. 모두 자고 있다가, 화나면 눈에서 광선을 쏜다.
// eyes: 그림 안에서 눈이 놓인 자리 [x, y, 너비, 높이], lights: 가게 등불 빛
const KEEPERS = [
  { id: 'mole', h: 17, color: [150, 255, 120], eyes: [[5, 6, 4, 3], [10, 6, 4, 3]], light: [1.1, 1.15, .55], halo: [170, 230, 110] },
  { id: 'owl', h: 19, color: [130, 220, 255], eyes: [[4, 8, 5, 3], [11, 8, 5, 3]], light: [.95, 1.05, 1.4], halo: [140, 180, 255] },
  { id: 'cat', h: 17, color: [255, 90, 190], eyes: [[4, 4, 4, 3], [12, 4, 4, 3]], light: [1.35, .8, .55], halo: [255, 90, 70] },
  { id: 'stove', h: 18, color: [255, 140, 50], eyes: [[5, 4, 10, 3]], light: [1.5, .8, .35], halo: [255, 130, 50] },
  { id: 'baby', h: 17, color: [255, 215, 110], eyes: [[5, 5, 4, 3], [11, 5, 4, 3]], light: [1.3, .85, 1.1], halo: [255, 160, 200] },
  { id: 'octopus', h: 16, color: [120, 255, 214], eyes: [[5, 6, 4, 3], [11, 6, 4, 3]], light: [.9, 1.25, .8], halo: [140, 240, 180] }
];
const boss = () => KEEPERS[stage - 1];

// ---------- 광선 ----------
// burn: 한 틱에 태우는 땅의 두께. 벽돌도 뚫으므로 잠긴 방을 열게 꾈 수 있다
const GUNS = [
  { aim: 50, fire: 16, rest: 72, burn: 3, w: 2 },
  { aim: 46, fire: 46, rest: 78, burn: 2, w: 2, sweep: .5 },
  { aim: 24, fire: 9, rest: 16, burn: 3, w: 1, burst: 3, pause: 88 },
  { aim: 78, lock: 30, fire: 14, rest: 96, burn: 6, w: 4, hurt: 2, fire2: true },
  { aim: 48, fire: 100, rest: 84, burn: 1, w: 1, rays: 4, spin: .011 },
  { aim: 56, lock: 20, fire: 44, rest: 84, burn: 2, w: 2, rays: 2, pinch: .75 }
];
function castRay(o, a, w, burn, live) {
  const x0 = o.x + 9, y0 = o.y + 4, c = Math.cos(a), s = Math.sin(a), g = GUNS[stage - 1]; let n = 0, left = burn;
  for (; n < 270; n++) {
    const X = x0 + c * n, Y = y0 + s * n, i = (Y | 0) * W + (X | 0); if (X < 4 || Y < 4 || X >= W - 4 || Y >= H - 4) break; if (!SOLID[m[i]]) continue;
    if (!live || m[i] === BEDROCK || left-- <= 0) break;
    for (let v = -w - 1; v <= w + 1; v++) for (let u = 0; u < 2; u++) { const j = (Y + c * v + s * u | 0) * W + (X - s * v + c * u | 0), q = m[j]; if (!SOLID[q] || q === BEDROCK) continue; put(j, g.fire2 && R() < .3 ? FIRE : EMPTY); if (q === GOLD || q === GEM || R() < .15) toss(X, Y, -c * 2 + (R() - .5) * 2, -s * 2 - R(), q === GOLD || q === GEM ? q : FIRE, q !== GOLD && q !== GEM); }
  }
  return { x0, y0, x1: x0 + c * n, y1: y0 + s * n, w };
}
const toRay = (r, x, y) => { const dx = r.x1 - r.x0, dy = r.y1 - r.y0, u = clamp(((x - r.x0) * dx + (y - r.y0) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(x - r.x0 - dx * u, y - r.y0 - dy * u); };
function shootEyes(o) {
  const g = GUNS[stage - 1], n = g.rays || 1, to = Math.atan2(P.y + 5 - o.y - 4, P.x + 3 - o.x - 9); o.rays = []; o.gt++;
  const each = (a, live) => { for (let k = 0; k < n; k++) o.rays.push(castRay(o, a + (g.pinch ? (k ? g.pinch : -g.pinch) * (live ? 1 - o.gt / g.fire : 1) : k * 6.283 / n), g.w, live ? g.burn : 0, live)); };
  if (o.gun === 'aim') {
    // 조준선이 굳은 뒤에 쏘므로 보고 피할 수 있다
    const lock = g.aim - (g.lock || 15); if (o.gt < lock) o.aim += Math.atan2(Math.sin(to - o.aim), Math.cos(to - o.aim)) * .3; if (o.gt === 1) sfx.charge(g.aim / 60); each(o.aim + (g.sweep ? -g.sweep * o.dir : 0), false); o.lock = o.gt >= lock;
    if (o.gt >= g.aim) { o.gun = 'fire'; o.gt = 0; sfx.laser(g.fire / 60); P.shake = Math.max(P.shake, 5); makeNoise(9, o.x + 9, o.y + 5); }
  } else if (o.gun === 'fire') {
    each(o.aim + (g.sweep ? g.sweep * o.dir * (o.gt / g.fire * 2 - 1) : (g.spin || 0) * o.gt * o.dir), true);
    for (const r of o.rays) {
      const who = P; for (P of team) if (!P.dead && !P.inv && toRay(r, P.x + 3, P.y + 5) < g.w + 4) { hurt(g.hurt || 1, 'beam'); P.vy = -1.8; } P = who;
      for (const q of [...slimes, ...bats]) if (toRay(r, q.x + 4, q.y + 3) < g.w + 4) q.hp = 0; for (const q of loot) if (!q.keep && q.hit <= 0 && toRay(r, q.x + q.k.w / 2, q.y + q.k.h / 2) < g.w + 5) damageLoot(q, .12); for (const q of gims) if (q.kind === 'watch' && !q.dead && toRay(r, q.x, q.y) < g.w + 6) breakWatch(q);
    }
    P.shake = Math.max(P.shake, g.w > 3 ? 4 : 2); if (o.gt >= g.fire) { o.gun = 'rest'; o.gt = 0; o.rays = []; o.shots = (o.shots + 1) % (g.burst || 1); o.dir *= -1; }
  } else if (o.gt >= (g.burst && !o.shots ? g.pause : g.rest)) { o.gun = 'aim'; o.gt = 0; o.aim = to; }
}

// 광선은 어둠 위에 그려서 스스로 빛나게 한다
function drawRays(at, sx) {
  const o = keeper, K = boss(), c = K.color; g.lineCap = 'round';
  if (shop.on && o.eye) { const [a, b] = at(o.x + 9, o.y - 8), [p, q] = at(o.eye.x + 3, o.eye.y + 4); g.strokeStyle = css(c, .25 + o.see * .07); g.lineWidth = sx * .6; g.beginPath(); g.moveTo(a, b); g.lineTo(p, q); g.stroke(); }
  if (o.state !== 'angry' || !o.rays) return;
  for (const r of o.rays) {
    const [a, b] = at(r.x0, r.y0), [p, q] = at(r.x1, r.y1), line = (col, w) => { g.strokeStyle = col; g.lineWidth = w * sx; g.beginPath(); g.moveTo(a, b); g.lineTo(p, q); g.stroke(); };
    if (o.gun === 'aim') { g.setLineDash([sx * 3, sx * 3]); g.lineDashOffset = -tick * sx * .5; line(css(o.lock ? [255, 255, 255] : c, o.lock ? .9 : .45), o.lock ? 1 : .6); g.setLineDash([]); continue; }
    const w = (r.w * 2 + 2) * (1 + Math.sin(tick * 1.3) * .12); g.globalCompositeOperation = 'lighter'; line(css(c, .18), w * 3.4); line(css(c, .45), w * 1.9); g.globalCompositeOperation = 'source-over'; line(css(c), w * 1.15); line('#fff', w * .55);
    g.globalCompositeOperation = 'lighter'; for (const [X, Y, R0] of [[p, q, 13], [a, b, 9]]) { const v = g.createRadialGradient(X, Y, 0, X, Y, R0 * sx); v.addColorStop(0, css([255, 255, 255], .9)); v.addColorStop(.3, css(c, .6)); v.addColorStop(1, css(c, 0)); g.fillStyle = v; g.fillRect(X - R0 * sx, Y - R0 * sx, R0 * 2 * sx, R0 * 2 * sx); } g.globalCompositeOperation = 'source-over';
  }
}
