'use strict';
// ---------- 솔렌: 도시가 깨우지 않으려고 귀를 막은 여신. 문을 품에 안고 잔다 ----------
// 1 순백: 떠서 천천히, 안아 들이듯 친다. 2 부식: 같은 몸짓의 박자가 어긋나고 눈이 열린다. 3 타락: 땅을 태우며 짐승처럼 몰아친다
// 걷지 않고 떠다니므로 판단과 자세는 따로 두고, 충격과 무너짐, 뜯기는 두 거신과 같은 규칙을 쓴다
const SPAN = 1.5, FADING = 170, LIVID = '255,96,44', PURE = '255,214,132', CORE = [1.6, -69];
// low 는 치는 동안 바닥에서 떠 있는 높이. 나머지 칸의 뜻은 TECH 와 같다
const RITES = {
  slash: { wind: 36, link: 24, live: 9, rest: 50, dmg: 1, low: 10, step: 3 }, sweep2: { wind: 30, link: 20, live: 9, rest: 54, dmg: 1, low: 10, step: 3.4, lift: 1 }, fold: { wind: 50, link: 38, live: 72, rest: 60, low: 14 }, rain: { wind: 42, link: 34, live: 70, rest: 58, low: 46 }, disc: { wind: 38, link: 30, live: 22, rest: 54, low: 20 },
  hush: { wind: 52, link: 42, live: 50, rest: 68, low: 26 }, dive: { wind: 56, link: 46, live: 60, rest: 76, low: 0 }, skim: { wind: 32, link: 22, live: 60, rest: 54, low: 3 }, gaze: { wind: 58, link: 48, live: 88, rest: 72, low: 40 }, back: { wind: 6, link: 6, live: 15, rest: 0, low: 24 }
};
const RITE_WAYS = { slash: ['slashA', 'slashB'], sweep2: ['slashB', 'slashA'], fold: ['openA', 'foldB'], rain: ['raise', 'pour'], disc: ['throwA', 'cast'], hush: ['hush', 'bloom'], dive: ['raise', 'dive'], skim: ['skimA', 'skimB'], gaze: ['hush', 'raise'], back: ['foldB', 'skimA'] };
const LITANY = [null, [
  [['slash', 'sweep2'], ['back', 'disc'], ['slash', 'sweep2', 'fold~'], ['hush']], [['slash', 'sweep2'], ['fold'], ['hush'], ['slash', 'fold~'], ['disc', 'slash~']], [['rain'], ['disc'], ['dive'], ['skim', 'sweep2~'], ['fold', 'rain~']]
], [
  [['slash~', 'sweep2'], ['back', 'skim~'], ['slash', 'sweep2~', 'slash'], ['hush~'], ['back', 'gaze']], [['slash', 'sweep2~', 'hush'], ['fold~', 'slash'], ['skim', 'skim~'], ['disc~', 'slash~'], ['gaze']], [['gaze'], ['dive~', 'sweep2'], ['rain', 'skim~'], ['disc', 'disc~'], ['skim~', 'slash']]
], [
  [['slash', 'sweep2', 'slash~', 'hush'], ['back', 'skim', 'sweep2~'], ['sweep2', 'slash', 'back', 'dive~']], [['skim', 'slash', 'sweep2~'], ['slash', 'sweep2', 'skim~'], ['fold', 'hush~'], ['dive', 'slash~']], [['skim', 'skim', 'skim~'], ['dive', 'dive~'], ['gaze', 'skim~'], ['rain', 'dive~'], ['disc', 'skim', 'slash~']]
]];
const SOLEN = {
  by: 'solen', rgb: PURE, glow: '255,246,214', get firm() { return solen.phase > 2 ? .68 : .9; }, ring: '#ffe6a8', get grit() { return solen.phase > 2 ? FIRE : GOLD; }, tech: RITES, hops: {}, runs: { skim: 6.2 }, strings: LITANY, far: /skim|dive|rain|disc|gaze/, arts: {}, pace: [0, 1.15, 1.35, 2.1], cool: [0, 22, 12, 6, 28, 22, 14], turned() { grace(solen); }, die: dieSolen,
  before(o, cx) { soar(o, cx); return true; }, pose: poseSolen,
  body(o) { const x = o.x + TW / 2, y = o.y + TH, down = o.kneel > 0 || o.stun > 0 || o.stuck > 26, w = down ? 40 : 28; return { x: x - w, y: y - 128, w: w * 2, h: 128 }; },
  // 앞날개가 지나간 자리
  edge(o) { const [x0, y0, x1, y1] = wingAt(o, 0); return [x0, y0, x1, y1, 9]; },
  gap(o) { const id = o.kneel > 0 ? 'haloheart' : o.phase === 1 && o.stun > 0 && o.tears < 2 ? o.tears ? 'pinion' : 'plume' : ''; if (!id) return null; const b = o.rig ? o.rig.p : POISE.reel; if (id !== 'haloheart') { const [x, y] = wingAt(o, o.tears ? 2 : 1); return { o, id, x, y }; } const [x, y] = bodyPoint(o, b, ...CORE); return { o, id, x, y }; }
}, solen = { on: false, kin: SOLEN };
const bosses = () => [smith, foe, solen], bossOn = () => bosses().find(o => o.on);
function bodyPoint(o, b, x, y) { const c = Math.cos(b[24]), s = Math.sin(b[24]); y += b[25]; return [o.x + TW / 2 + o.face * SPAN * (x * c - y * s), o.y + TH + SPAN * (x * s + y * c)]; }
function wingAt(o, pair) { const b = o.rig ? o.rig.p : POISE.idle1, [x0, y0, x1, y1] = SERAPH.wingLine(b, 1, pair); return [...bodyPoint(o, b, x0, y0), ...bodyPoint(o, b, x1, y1)]; }
// 오르골을 든 사람이 곁에 있으면 깨지 않고, 날개를 풀어 길을 내준다
const soothed = o => team.some(p => !p.dead && p.held && p.held.name === 'musicbox' && Math.hypot(p.x - o.x, p.y - o.y) < 330);
function placeSolen() { solen.lull = 0; if (settle(solen)) solen.y = hall.floor - 5 - TH; }
const float = (o, h, k) => { const to = hall.floor - h - TH; o.y += (to - o.y) * k; o.x = clamp(o.x + o.vx, 26, W - 26 - TW); o.ground = hall.floor - o.y - TH < 2; };
const flame = (o, x, t) => jets.push({ x: clamp(x, 14, W - 14), y: hall.floor, t: JET + t, by: 'solen' });
// 눈에서 나온 빛이 바닥에 닿는 자리. 몸에서 가까운 곳부터 먼 곳으로 훑고, 3국면에서는 되돌아온다
function rayOf(o) {
  const n = o.at - o.wind; if (o.act !== 'gaze' || n < 0 || n > RITES.gaze.live) return null; const u = n / RITES.gaze.live, v = o.phase > 2 ? 1 - Math.abs(1 - u * 2) : u, [x0, y0] = bodyPoint(o, o.rig ? o.rig.p : POISE.raise, 2, -81);
  return { x0, y0, x1: o.x + TW / 2 + o.face * (34 + (v * v * .6 + v * .4) * 400), y1: hall.floor, k: Math.min(1, n / 7, (RITES.gaze.live - n) / 9) };
}
function soar(o, cx) {
  const F = hall.floor, fy = o.y + TH, D = SOLEN, M = RITES[o.act], near = Math.hypot(P.x + 3 - cx, P.y + 5 - F + 20), dx = P.x + 3 - cx, dist = Math.abs(dx); if (near < 260) note('solen');
  if (o.safe > 0) o.safe--; if (++o.calm0 > 200 && o.imp > 0 && !o.stun && !o.kneel) o.imp = Math.max(0, o.imp - .12);
  if (o.state === 'sleep') {
    float(o, 5 + Math.sin(tick * .02) * 2, .1); o.lull = soothed(o) ? 1 : 0; if (o.lull) { if (tick % 34 === 0) sfx.note(tick / 34 | 0); return; }
    const clock = bombs.some(b => b.t < RING1 && Math.hypot(b.x - cx, b.y - F) < (b.t >= RING0 ? W : 50)); if (!P.dead && P.y > hall.top && (clock || dist < 118 || noise > 18 && ear.age < 90 && inHall(ear.y))) rouseTitan(o); return;
  }
  if (o.next > 0) { o.vx *= .9; float(o, 46, .04); if (--o.next === 0) turn(o, TW, TH, '#ff8a4a', () => {}); return; }
  if (o.stun > 0 || o.kneel > 0) {
    o.vx *= .86; float(o, 0, .14); if (tick % (BEAT / 2) === 0) { sfx.beat(1); ring({ x: cx, y: F - 90, r: 40, t: 0, c: D.ring }); }
    if ((o.stun > 0 ? --o.stun : --o.kneel) === 0) { o.imp = 35; o.cd = 20; o.safe = 20; sfx.choir(1); surge(cx, F, hue(o), D.by, 120); quake(cx, 9); } return;
  }
  const begin = (name, linked) => { const k = name.replace('~', ''), T = RITES[k]; Object.assign(o, { act: k, at: 0, goal: null, struck: [], edge0: null, linked, wind: (linked ? T.link : T.wind) + (name === k ? 0 : 14 + rnd(16)) - (o.phase > 2 && k !== 'back' ? 4 : 0) }); if (k === 'gaze') sfx.gaze(); else if (!linked) sfx.charge(o.wind / 60); if (k !== 'back') sfx.chime(); };
  const end = rest => { const next = o.string.shift(); Object.assign(o, { act: '', at: 0, goal: null, dive: 0 }); if (next && !P.dead && (D.far.test(next) ? dist < 420 : dist < 230)) { begin(next, true); return; } o.string = []; o.stuck = Math.max(1, rest); };
  if (o.stuck > 0) { o.vx *= .86; float(o, o.stuck > 14 ? 0 : 18, .13); if (--o.stuck === 0) { o.cd = D.cool[o.phase] + rnd(D.cool[o.phase + 3]); o.safe = 24; } return; }
  if (!o.act) { // 거리를 재며 떠돈다. 타락한 뒤에는 지나간 자리에 불이 남는다
    if (o.cd > 0) o.cd--; if (dist > 20) o.face = Math.sign(dx); const want = 128, go = dist > want + 18 ? 1 : dist < want - 40 ? -.7 : 0; o.vx += (o.face * D.pace[o.phase] * (dist > 230 ? 1.9 : 1) * go - o.vx) * .07; float(o, 18 + Math.sin(tick * .045) * 5, .08);
    if (o.phase > 2 && tick % 26 === 0 && Math.abs(o.vx) > .8) flame(o, cx, 30); if (o.cd <= 0 && !P.dead && P.y > hall.top - 40 && (o.phase > 2 || !waves.some(w => w.by === 'solen'))) { const pool = LITANY[o.phase][dist < 84 ? 0 : dist < 200 ? 1 : 2].filter(q => q !== o.last), q = pool[rnd(pool.length)]; o.last = q; o.string = q.slice(1); begin(q[0]); } return;
  }
  const n = o.at++ - o.wind, left = -n;
  if (n < 0) { // 예고: 상대를 보며 다가서고, 번쩍인 뒤에는 방향을 굳힌다
    if (left > GLINT - 3 && dist > 18) o.face = Math.sign(dx); if (left === GLINT && o.act !== 'back') { sfx.bell(1.5); sfx.tick(); }
    const reach = M.step ? 118 : o.act === 'skim' ? 190 : 0; o.vx += ((reach && left > GLINT ? Math.sign(dx) * clamp((dist - reach) * .06, -2.4, 3.4) : 0) - o.vx) * .16;
    if (o.act === 'dive') { if (left < o.wind - 18) { if (!o.dive) { o.dive = 1; sfx.choir(.6); ring({ x: cx, y: fy - 90, r: 90, t: 0, c: D.ring }); } if (left > 13 || o.goal == null) o.goal = clamp(P.x + 3 + P.vx * 5, 40, W - 40); o.floor = F; o.vx = 0; o.x = o.goal - TW / 2; o.y = F - 160 - TH; } else float(o, 80, .1); } else float(o, left > 12 ? Math.max(M.low, 22) : M.low, left > 12 ? .09 : .2); return;
  }
  const rite = PRAYER[o.act]; rite(o, n, cx, F, dx, dist, end); if (o.act && RITES[o.act] === M && n >= M.live + 5) end(M.rest);
}
const hue = o => o.phase > 2 ? LIVID : PURE;
const PRAYER = {
  slash(o, n) { const M = RITES[o.act]; if (n === 0) { sfx.slam(.4); sfx.grab(); o.vx = o.face * M.step * (1 + o.phase * .12); } o.vx *= .93; float(o, M.low, .2); if (n === M.live - 2) { const x = clamp(o.x + TW / 2 + o.face * 104, 14, W - 14); for (let k = 0; k < 16; k++) toss(x + (R() - .5) * 60, hall.floor - 2, o.face * R() * 3, -R() * 3, SOLEN.grit, true); if (o.phase > 2) for (let k = 0; k < 3; k++) flame(o, o.x + TW / 2 + o.face * (60 + k * 38), 22 + k * 8); } },
  sweep2(...a) { PRAYER.slash(...a); },
  // 감싸 안기: 양쪽 끝에서 빛의 날이 좁혀 든다. 등 뒤의 날이 늦게 닿아 두 번 구를 틈이 있다
  fold(o, n, cx, F) {
    o.vx *= .8; float(o, 14, .2); const front = n === 0 || o.phase > 1 && n === 38; if (!front) return; sfx.slam(.7); sfx.bell(1.1); const room = s => Math.min(236, s < 0 ? cx - 14 : W - 14 - cx), send = (s, v) => { const d = room(s), t = (d + (room(-s) < 130 ? room(-s) : 0)) / v | 0; if (d >= 130) waves.push({ x: cx + s * d, y: F, s: -s, c: hue(o), by: 'solen', t, all: t, tall: 40, v }); };
    send(o.face, 3.3); if (n === 0) send(-o.face, o.phase > 1 ? 1.9 : 2.6);
  },
  // 깃의 비: 서 있던 자리를 차례로 꿰뚫는다
  rain(o, n, cx, F) { o.vx *= .9; float(o, 46, .08); const gap1 = [0, 11, 9, 8][o.phase]; if (n % gap1 === 0 && n < gap1 * (4 + o.phase * 2)) { flame(o, P.x + 3 + P.vx * 9, 30); if (o.phase > 1 && n % (gap1 * 2) === 0) flame(o, P.x + 3 + P.vx * 9 + (R() < .5 ? -1 : 1) * 46, 40); sfx.gem(); } },
  // 굴러갔다가 되돌아오는 후광
  disc(o, n, cx, F) { o.vx *= .9; float(o, 20, .1); if (n === 3 || o.phase > 1 && n === 15) { waves.push({ x: cx + o.face * 34, y: F, s: o.face, c: hue(o), by: 'solen', t: 122, all: 122, tall: 0, disc: 1, v: n > 3 ? 4 : 5.1 }); sfx.shoot(); sfx.bell(1.3); } },
  hush(o, n) { o.vx *= .8; float(o, 26, .1); if ([[], [0], [0, 38], [0, 7, 45]][o.phase].includes(n)) { const [x, y] = bodyPoint(o, o.rig.p, ...CORE); tollAt(o, x, y, hue(o)); if (!n) sfx.choir(.8); } },
  dive(o, n, cx, F, dx, dist, end) {
    if (n === 0) { sfx.roar(); o.dive = 0; o.vx = 0; } o.y = Math.min(F - TH, o.y + 5 + n * 3.2); if (o.y < F - TH) return; crash(o, cx, F, o.phase > 2 ? 2 : 1); smash(cx - 40, F - 70, 80, 67); if (o.phase > 1) tollAt(o, cx, F - 30, hue(o)); if (o.phase > 2) for (const s of [-1, 1]) for (let k = 1; k < 4; k++) flame(o, cx + s * (40 + k * 34), 18 + k * 10);
    everyone(() => { if (P.dead || Math.abs(P.x + 3 - cx) > 44 || F - P.y > 60 || evade() || P.inv) return; hurt(2, 'solen'); P.vx = Math.sign(P.x + 3 - cx || 1) * 4.5; P.vy = -3; }); end(RITES.dive.rest);
  },
  // 바닥을 스치며 지나간다
  skim(o, n, cx, F, dx, dist, end) {
    if (n === 0) { sfx.slam(.6); sfx.grab(); o.vx = 0; } o.vx = o.face * SOLEN.runs.skim * Math.min(1, .45 + n * .14); float(o, 3, .3); smash(cx - 30, F - 90, 60, 88); toss(cx - o.face * 20, F - 1, -o.face * R() * 2, -R() * 1.6, SOLEN.grit, true); if (o.phase > 2 && n % 9 === 4) flame(o, cx, 26);
    everyone(() => { if (P.dead || o.struck.includes(P) || !overlap(P, 6, 11, { x: cx - 30, y: F - 66 }, 60, 66)) return; if (evade()) { o.struck.push(P); return; } if (P.inv) return; o.struck.push(P); hurt(1, 'solen'); P.vx = o.face * 3.8; P.vy = -2.8; }); if ((cx - P.x - 3) * o.face > 96 || o.x < 30 || o.x > W - TW - 30) { o.vx = o.face * 2; end(RITES.skim.rest); }
  },
  gaze(o, n, cx, F) {
    o.vx *= .8; float(o, 40, .08); if (n === 0) { sfx.laser(.9); sfx.choir(1); } const r = rayOf(o); if (!r) return; if (n % 8 === 0) { sfx.laser(.4); quake(r.x1, 4); } for (let k = 0; k < 2; k++) toss(r.x1, F - 2, (R() - .5) * 5, -1 - R() * 4, k ? FIRE : SOLEN.grit, true); if (n % 13 === 6) flame(o, r.x1, 34);
    everyone(() => { if (P.dead || o.struck.includes(P) || toLine([r.x0, r.y0, r.x1, r.y1], P.x + 3, P.y + 5) > 8) return; if (evade()) { o.struck.push(P); return; } if (P.inv) return; o.struck.push(P); hurt(1, 'solen'); P.vx = o.face * 3; P.vy = -2.6; }); if (o.phase > 2 && n === RITES.gaze.live >> 1) o.struck = [];
  },
  back(o, n) { if (n === 0) { sfx.jump(); o.vx = -o.face * 5; } o.vx *= .95; float(o, 24, .1); }
};
// 긴 싸움이라 국면을 넘길 때마다 숨을 하나 돌려준다
function grace(o) { everyone(() => { if (!P.dead) heal(1); }); pop(o.x + TW / 2, o.y - 30, '+', '#cf5a4e', true); }
function solenTorn(id) {
  const o = solen; Object.assign(o, { stuck: 0, act: '', at: 0, goal: null, string: [], cd: 24, vx: 0, imp: 0, k: 0, kneel: 0, stun: 0 }); note('solen'); sfx.choir(1); if (id === 'plume') { o.tears = 1; o.stuck = 40; return; }
  if (id === 'pinion') { Object.assign(o, { tears: 2, phase: 2, hp: 100, next: 50 }); grace(o); return; }
  Object.assign(o, { dying: FADING }); waves.length = jets.length = bolts.length = 0; everyone(() => { P.inv = Math.max(P.inv, FADING + 60); }); cue({ t: FADING + 40, x: o.x + TW / 2, y: hall.floor - 90, zoom: 1.25, bars: .1, dark: .5 });
}
// 울음도 폭발도 없이 떠올라 빛으로 흩어진다
function dieSolen() {
  const o = solen, x = o.x + TW / 2, k = 1 - --o.dying / FADING, y = o.y + TH - 90; o.vx = 0; float(o, 10 + ease(k) * 46, .05);
  if (o.dying > 0) { if (o.dying === FADING - 30 || o.dying === FADING - 74) sfx.beat(1.2); if (o.dying === 64) { sfx.toll(); sfx.choir(1); } if (R() < .3 + k) { const a = R() * 6.283, r = 20 + R() * 100; toss(x + Math.cos(a) * r, y + Math.sin(a) * r * .6, (R() - .5) * .8, -.8 - R() * 2, R() < .7 ? GOLD : FIRE, true); } P.shake = Math.max(P.shake, k * 2.4); return; }
  o.on = false; stop = 5; P.flash = .8; P.shake = 9; sfx.toll(); sfx.set(); sfx.choir(1); for (let n = 0; n < 6; n++) ring({ x, y, r: 80 + n * 60, t: -n * 5, c: n & 1 ? '#ffffff' : '#ffe6a8' });
  for (let n = 0; n < 280; n++) { const a = R() * 6.283, s = R() * 5; toss(x + Math.cos(a) * R() * 120, y + Math.sin(a) * R() * 60, Math.cos(a) * s, Math.sin(a) * s - 2, n % 3 ? n & 1 ? GOLD : FIRE : GOLD, n % 3 > 0); } heal(2); pop(x, y, '+', '#cf5a4e', true);
}
function stepSolen() { stepTitan(solen); }

// ---------- 자세 ----------
function wantOf(o) {
  const M = RITES[o.act], f = o.phase; if (o.state === 'sleep') return [o.lull ? 'lull' : 'sleep', .02, .3]; if (o.dying) return ['fade', .02, .26]; if (o.kneel > 0 || o.stun > 0) return ['reel', .05, .3]; if (o.next > 0) return ['fade', .04, .3];
  if (M) { const go = o.at > o.wind, name = RITE_WAYS[o.act][go ? 1 : 0]; if (go && M.dmg && o.at <= o.wind + M.live) return [name, 0, 0]; if (o.act === 'dive' && !go && o.dive) return ['dive', .2, .5]; return [name, go ? .1 : clamp(2.6 / o.wind, .04, .12), go ? .4 : .34]; }
  return [(o.stuck > 26 ? 'rest' : 'idle') + f, o.stuck > 26 ? .03 : .026, .28];
}
function poseSolen(o) {
  const [name, k, d] = wantOf(o); let r = o.rig; if (r && r.at === tick) return r.p; if (!r || !r.p || r.p.length !== 32) r = o.rig = { p: POISE[name].slice(), v: Array(32).fill(0), from: null, d: o.face, flow: 0, eye: 0, x: o.x };
  const g1 = POISE[name], p = r.p, v = r.v, n = o.at - o.wind, M = RITES[o.act]; r.at = tick; r.flow += (clamp((o.x - r.x) * o.face, -6, 6) * .28 - r.flow) * .08; r.x = o.x; r.d += clamp(o.face - r.d, -.2, .2);
  const eye = o.act === 'gaze' ? o.at > o.wind + RITES.gaze.live ? .3 : 1 : o.state === 'sleep' || o.dying ? 0 : [0, 0, .34, .22][o.phase]; r.eye += (eye - r.eye) * .07;
  if (!k) { if (n <= 1 || !r.from) r.from = p.slice(); const u = Math.min(1, n / M.live); for (let i = 0; i < 32; i++) { const lag = i < 24 ? (i & 3) * .13 : 0, e = ease(clamp(u * 1.35 - lag, 0, 1)), was = p[i]; p[i] = r.from[i] + (g1[i] - r.from[i]) * e; v[i] = (p[i] - was) * .3; } }
  else { // 날개는 뿌리에서 끝으로 갈수록 늦게 따라온다
    r.from = null; const heavy = o.stuck > 26 || o.stun > 0 || o.kneel > 0, breath = Math.sin(tick * (heavy ? .13 : .045)); for (let i = 0; i < 31; i++) { let to = g1[i]; if (i < 24) to += Math.sin(tick * (heavy ? .13 : .05) - (i & 3) * .7 - (i >> 2) * .4) * (o.state === 'sleep' ? .015 : heavy ? .05 : .045); else if (i === 25) to += breath * (heavy ? 1.6 : .8); v[i] += (to - p[i]) * k * (i < 24 ? 1.25 - (i & 3) * .16 : 1); v[i] *= 1 - d; p[i] += v[i]; } p[31] = g1[31];
    if (M && n < 0 && -n < 9) p[24] += Math.sin(tick * 2.3) * .006;
  }
  const tr = o.trail || (o.trail = []); tr.push(SERAPH.wingLine(p, 1, 0)); if (tr.length > 7) tr.shift(); return p;
}

// ---------- 그림 ----------
bake('solen', 62, 62, 3, (p, q) => SERAPH.draw(q, 31, 58, .5, POISE.idle1, { form: 1, still: true }), 0, .4);
function drawSolen(ox, oy) {
  const o = solen; if (!o.on) return; const x = o.x + TW / 2 - ox, y = o.y + TH - oy, F = hall.floor - oy; if (x < -300 || x > VW + 300 || y < -40 || F > VH + 420) return; const b = poseSolen(o), r = o.rig, M = RITES[o.act], n = o.at - o.wind, form = o.next > 0 ? 1 : o.phase, c = hue(o), sleep = o.state === 'sleep';
  if (o.act === 'dive' && o.goal != null && o.at < o.wind + 14) { // 내려올 자리에 빛기둥과 고리가 먼저 선다
    const X = o.goal - ox, u = clamp(1 - (o.wind - o.at) / 40, 0, 1), w = 44 * (1.5 - u * .5); vg.save(); vg.globalCompositeOperation = 'lighter'; const q = vg.createLinearGradient(0, F - 230, 0, F); q.addColorStop(0, `rgba(${c},0)`); q.addColorStop(1, `rgba(${c},${.12 + u * .3})`); vg.fillStyle = q; vg.fillRect(X - w, F - 230, w * 2, 230); vg.strokeStyle = `rgba(${c},${.4 + u * .6})`; vg.lineWidth = 1.6; vg.beginPath(); vg.ellipse(X, F - 1, w, 5, 0, 0, 7); vg.stroke(); vg.restore();
  }
  if (o.dive) return; const gone = o.dying ? ease((FADING - o.dying - 70) / 100) : 0;
  if (o.act === 'skim' && n >= 0) for (let k = 3; k > 0; k--) aura(brush, vg, x - o.face * k * 30, y - 80, 70, c, .1 * (4 - k));
  vg.save(); vg.globalAlpha = 1; const cold = sleep ? .55 : o.stun || o.kneel ? .5 + throb() * .5 : 1; SERAPH.draw(vg, x, y, SPAN, b, { form, tears: o.tears, fire: o.dying ? 1 + gone : cold, flow: clamp(r.flow, -.6, 1.4), eye: r.eye, face: (Math.sign(r.d) || o.face) * (.82 + .18 * Math.abs(r.d)), look: [clamp((me.x - o.x) * o.face / 200, -1, 1), .5], flash: o.hit > 3, fade: gone, poor: FS < 3 });
  vg.restore(); if (gone > 0) aura(brush, vg, x, y - 95, 60 + gone * 170, '255,244,214', gone);
  if (M && M.dmg && n >= 0 && n < M.live + 7) { const tr = o.trail, fade1 = clamp((M.live + 7 - n) / 7, 0, 1); vg.save(); vg.translate(x, y); vg.scale(o.face * SPAN, SPAN); vg.rotate(b[24]); vg.translate(0, b[25]); vg.globalCompositeOperation = 'lighter'; for (let k = 1; k < tr.length; k++) { const q = [k - 2, k - 1, k, k + 1].map(i => tr[clamp(i, 0, tr.length - 1)]); let a = q[1]; for (let j = 1; j <= 5; j++) { const e = bend(...q, j / 5), u = (k - 1 + j / 5) / (tr.length - 1); vg.fillStyle = `rgba(${u > .7 ? '255,248,226' : c},${u * u * .5 * fade1})`; vg.beginPath(); vg.moveTo((a[0] + a[2]) / 2, (a[1] + a[3]) / 2); vg.lineTo(a[2], a[3]); vg.lineTo(e[2], e[3]); vg.lineTo((e[0] + e[2]) / 2, (e[1] + e[3]) / 2); vg.fill(); a = e; } } vg.restore(); }
  const ray = rayOf(o); if (ray) { // 눈에서 바닥까지 긋는 빛
    const [a, e, u, v] = [ray.x0 - ox, ray.y0 - oy, ray.x1 - ox, ray.y1 - oy]; vg.save(); vg.globalCompositeOperation = 'lighter'; vg.lineCap = 'round'; for (const [w, l] of [[15, `rgba(${c},.16)`], [8, `rgba(${c},.45)`], [3, 'rgba(255,252,236,1)']]) { vg.strokeStyle = l; vg.lineWidth = w * ray.k * (1 + Math.sin(tick * 1.7) * .12); vg.beginPath(); vg.moveTo(a, e); vg.lineTo(u, v); vg.stroke(); } vg.restore(); aura(brush, vg, u, v, 34, c, .9 * ray.k); aura(brush, vg, a, e, 26, '255,236,190', ray.k);
  }
  if (o.act === 'gaze' && n < 0 && n > -34) { const u = (n + 34) / 34, X = x + o.face * 34; vg.save(); vg.globalCompositeOperation = 'lighter'; vg.fillStyle = `rgba(${c},${u * .8})`; vg.beginPath(); vg.ellipse(X, F - 1, 20 - u * 12, 2.4, 0, 0, 7); vg.fill(); vg.restore(); } // 시선이 먼저 닿는 자리
  // 치기 직전의 번쩍임은 늘 같은 때에 빛난다
  const left = M ? -n : 0; if (M && o.act !== 'back' && left > 0 && left <= GLINT) { const [X0, Y0] = M.dmg ? wingAt(o, 0).slice(2) : bodyPoint(o, b, ...o.act === 'gaze' ? [2, -81] : o.act === 'skim' ? [20, -58] : [b[27], b[28]]); glint(X0 - ox, Math.min(F - 4, Y0 - oy), 1 - left / GLINT, SOLEN.glow); }
  if (sleep && tick % 90 < 60) { const u = tick % 90 / 60; snore(x + 20 + u * 6, y - 128 - u * 14, u); }
}
function glint(X, Y, u, glow) { const R1 = Math.sin(Math.min(1, u * 1.5) * 3.14) * 34 + 3; vg.save(); vg.globalCompositeOperation = 'lighter'; vg.translate(X, Y); vg.rotate(u * .5); for (const [w, l, col] of [[2.4, R1, `rgba(${glow},.55)`], [1, R1 * .8, 'rgba(255,250,230,.95)']]) for (let k = 0; k < 2; k++) { vg.fillStyle = col; vg.beginPath(); vg.moveTo(-l, 0); vg.lineTo(0, -w); vg.lineTo(l, 0); vg.lineTo(0, w); vg.fill(); vg.rotate(1.5708); } vg.restore(); }
// 떨어지는 깃의 창
function lance(j, x, y) {
  const c = solen.phase > 2 ? LIVID : PURE; if (j.t > JET) { const u = clamp(1 - (j.t - JET) / 30, 0, 1); vg.save(); vg.globalCompositeOperation = 'lighter'; vg.fillStyle = `rgba(${c},${.15 + u * .35})`; vg.fillRect(x - .6, y - 190, 1.2, 190); vg.fillStyle = `rgba(${c},${.3 + u * .6})`; vg.beginPath(); vg.ellipse(x, y - .4, 13 - u * 4, 1.4 + u, 0, 0, 7); vg.fill(); vg.restore(); const h = y - 210 + u * u * 60; if (u > .3) spear(x, h, .5 * u, c); return; }
  const u = 1 - j.t / JET, a = clamp(j.t / 10, 0, 1), drop = Math.min(1, (u * JET + 1) / 3); aura(brush, vg, x, y - 6, 26, c, .8 * a); spear(x, y - 96 * (1 - drop), a, c);
}
function spear(x, y, a, c) { vg.save(); vg.globalAlpha = a; for (const [w, col] of [[7, `rgba(${c},.5)`], [4.4, c === LIVID ? '#3a1410' : '#e8dcc0'], [1.4, '#fffbea']]) { vg.fillStyle = col; vg.beginPath(); vg.moveTo(x, y); vg.quadraticCurveTo(x - w, y - 22, x - w * .7, y - 58); vg.lineTo(x, y - 82); vg.lineTo(x + w * .7, y - 58); vg.quadraticCurveTo(x + w, y - 22, x, y); vg.fill(); } vg.strokeStyle = c === LIVID ? '#ff7a34' : '#c99a4a'; vg.lineWidth = .7; vg.beginPath(); for (let k = 0; k < 6; k++) { vg.moveTo(x, y - 18 - k * 9); vg.lineTo(x - 3.6, y - 25 - k * 9); vg.moveTo(x, y - 18 - k * 9); vg.lineTo(x + 3.6, y - 25 - k * 9); } vg.stroke(); vg.restore(); }
function halo2(w, x, y) { const a = Math.min(1, w.t / 16), r = 13; aura(brush, vg, x, y - r, 30, w.c, .7 * a); vg.save(); vg.globalAlpha = a; vg.translate(x, y - r); vg.rotate(w.x * .09); vg.scale(r / 21, r / 21); SERAPH.put(vg, solen.phase > 2 ? 'halodark' : solen.phase > 1 ? 'halohalf' : 'halo'); vg.restore(); vg.save(); vg.globalAlpha = a; vg.strokeStyle = '#fffbe8'; vg.lineWidth = 1; vg.beginPath(); vg.arc(x, y - r, r * .72, 0, 7); vg.stroke(); vg.restore(); }
