'use strict';
// ---------- 마지막 순간 되감기 ----------
// 노는 동안 화면 둘레의 모습을 틱마다 적어 두었다가, 쓰러지면 그 장면을 다시 그린다. 맞기 직전부터 느려지며 상대와 나를 함께 당겨 보여 준다
// 결과 화면 뒤에서도 되풀이된다. 이때는 세상을 적어 둔 것으로 덮어써도 된다: 다음 판이 처음부터 다시 만든다
const BEFORE = 118, AFTER = 46, STILL = 4, RUSH = 26, REACH1 = 330;
const tape = { list: [], hit: -1, on: false, done: true, at: 0, last: -1, laid: null, spare: [], toss: [], heard: [], who: null, hand: null, now: null, loops: 0 };
const SHELVES = [() => slimes, () => bats, () => loot, () => gims, () => traps, () => bombs, () => shots, () => suns, () => waves, () => jets, () => bolts, () => echoes, () => rings, () => slabs], FIXED1 = () => [keeper, foe, smith, solen, warden, cycle, raid, ...palms];
const copyOf = o => { const c = { ...o }; for (const k in c) if (Array.isArray(c[k])) c[k] = c[k].slice(); return c; };
function clearTape() { for (const f of tape.list) if (f.ground) tape.spare.push(f.ground); Object.assign(tape, { list: [], hit: -1, on: false, done: true, at: 0, last: -1, laid: null, toss: [], heard: [], who: null, hand: null, loops: 0 }); }
// 화면보다 조금 넓게 땅을 떠 둔다
function copyGround() {
  const x0 = clamp((cam.x | 0) - 60, 0, W - 1), y0 = clamp((cam.y | 0) - 60, 0, H - 1), w = Math.min(W - x0, VW + 120), h = Math.min(H - y0, VH + 120), n = w * h; let G1 = tape.spare.pop(); if (!G1 || G1.d.length < n) G1 = { d: new Uint8Array(n) };
  Object.assign(G1, { x0, y0, w, h }); for (let y = 0; y < h; y++) { const i = (y0 + y) * W + x0; G1.d.set(m.subarray(i, i + w), y * w); } return G1;
}
function layBack(G1) { if (!G1 || tape.laid === G1) return; tape.laid = G1; const { x0, y0, w, h, d } = G1; for (let y = 0; y < h; y++) m.set(d.subarray(y * w, y * w + w), (y0 + y) * W + x0); }
function recordTape() {
  const T = tape; if (!depth || lesson.on || lift.on || mode !== 'play') { T.toss.length = T.heard.length = 0; return; }
  if (T.hit >= 0 && !me.dead) T.hit = -1; if (T.hit >= 0 && T.list.length - T.hit > AFTER) { T.toss.length = T.heard.length = 0; return; }
  const cx = cam.x + VW / 2, cy = cam.y + VH / 2, near = o => o.x == null || Math.abs(o.x - cx) < REACH1 && Math.abs(o.y - cy) < REACH1;
  const lists = SHELVES.map(get => { const o = get().filter(near); return { o, c: o.map(copyOf) }; }), men = team.map(p => { const { rig, in: hand, held, body, ...c } = p; return { c, hand: { ...hand }, held: lists[2].o.indexOf(held), body: lists[2].o.indexOf(body) }; });
  T.list.push({ tick, stageT, x: cam.x, y: cam.y, lists, men, fixed: FIXED1().map(copyOf), ground: tick % STILL && T.list.length ? null : copyGround(), toss: T.toss, heard: T.heard }); T.toss = []; T.heard = [];
  if (me.dead && T.hit < 0) T.hit = T.list.length - 1;
  if (T.hit < 0) while (T.list.length > BEFORE) { const f = T.list.shift(); if (f.ground) { if (!T.list[0].ground) T.list[0].ground = f.ground; else T.spare.push(f.ground); } }
}
// 무엇에 당했는지 그 자리를 찾는다
const CULPRIT = { slime: 0, spider: 0, beetle: 0, bat: 1, gunner: 1, shelf: 3, press: 3, grav: 4, rail: 4, gate: 4 }, BOSSY = { keeper: 0, beam: 0, glutton: 1, smith: 2, solen: 3, warden: 4 };
function culprit(f) {
  const p = f.men[me.n] || f.men[0], x = p.c.x + 3, y = p.c.y + 5; let list = killer in CULPRIT ? f.lists[CULPRIT[killer]].c : killer in BOSSY ? [f.fixed[BOSSY[killer]]] : killer === 'palm' ? f.fixed.slice(7) : [];
  list = list.filter(o => (o.on !== false || o.kind) && (!['grav', 'rail', 'gate'].includes(killer) || o.kind === killer)); let best = null, d0 = 190;
  for (const o of list) { const tall = o.imp != null, [X, Y] = o.kind === 'gate' ? [o.x, clamp(y, o.y, o.y + o.w)] : [o.x + (tall ? TW / 2 : o.kind === 'grav' ? 12 : 4), o.y + (tall ? -20 : 0)], d = Math.hypot(X - x, Y - y); if (d < d0) { d0 = d; best = { x: X, y: Y }; } } return best;
}
function startTape() {
  const T = tape; if (T.hit < 0 || T.list.length < 12) { T.done = true; T.on = false; return; }
  Object.assign(T, { on: true, done: false, at: 0, last: -1, laid: null, loops: 0, who: culprit(T.list[Math.max(0, T.hit - 1)]) }); rewind1();
}
function rewind1() { tape.at = 0; tape.last = -1; tape.laid = null; parts.length = pops.length = 0; banner = null; cine.t = 0; for (const p of team) p.rig = null; }
function skipTape() { if (!tape.done && modeT > 14) { tape.done = true; modeT = 0; } }
const tapeK = () => { const u = clamp((tape.at - tape.hit + RUSH + 8) / RUSH, 0, 1); return u * u * (3 - 2 * u); };
function stepTape() {
  const T = tape; if (!T.on) return; const left = T.hit - T.at, sp = left > RUSH ? 1 : left > -6 ? .36 : .7; T.at += sp;
  for (let k = parts.length - 1; k >= 0; k--) { const p = parts[k]; p.x += p.vx * sp; p.y += p.vy * sp; p.vy += .12 * sp; p.t += sp; if (p.t > 90 || p.x < 1 || p.y < 1 || p.x > W - 2 || p.y > H - 2 || SOLID[m[(p.y | 0) * W + (p.x | 0)]]) parts.splice(k, 1); }
  while (T.last < Math.min(T.at | 0, T.list.length - 1)) { const f = T.list[++T.last]; if (f.ground) layBack(f.ground); for (let k = 0; k < f.toss.length; k += 5) if (parts.length < 900) { const c = f.toss[k + 4]; parts.push({ x: f.toss[k], y: f.toss[k + 1], vx: f.toss[k + 2], vy: f.toss[k + 3], c, s: rnd(16), dust: true, t: 0 }); } if (!T.loops && !T.done) for (const [k, a] of f.heard) RAW[k](...a); }
  if (T.at >= T.list.length - 1) { if (!T.loops && !T.done) { T.done = true; modeT = 0; } T.loops++; rewind1(); }
}
// 그리는 동안만 그때로 돌아간다. 마우스는 메뉴가 쓰므로 세계를 다 그리면 되돌린다
function tapeIn() {
  const T = tape; if (mode !== 'over' || !T.on || !T.list.length) return; const i = Math.min(T.at | 0, T.list.length - 1), a = T.list[i], b = T.list[Math.min(i + 1, T.list.length - 1)], u = T.at - i, mix = (p, q) => q && Math.hypot(q.x - p.x, q.y - p.y) < 40 ? { x: p.x + (q.x - p.x) * u, y: p.y + (q.y - p.y) * u } : null;
  T.hand = { ...input }; T.now = [tick, stageT]; tick = a.tick; stageT = a.stageT; cam.x = a.x + (b.x - a.x) * u; cam.y = a.y + (b.y - a.y) * u;
  SHELVES.forEach((get, n) => { const A = a.lists[n], B = b.lists[n], list = get(); list.length = 0; A.c.forEach((c, k) => { const j = c.x == null || !u ? -1 : B.o.indexOf(A.o[k]); list.push(j < 0 ? c : { ...c, ...mix(c, B.c[j]) }); }); });
  FIXED1().forEach((o, n) => Object.assign(o, a.fixed[n], o.x == null ? null : mix(a.fixed[n], b.fixed[n])));
  a.men.forEach((q, n) => { const p = team[n]; if (!p) return; Object.assign(p, q.c, b.men[n] && mix(q.c, b.men[n].c)); Object.assign(p.in, q.hand); p.held = loot[q.held] || null; p.body = loot[q.body] || null; p.flash *= .3; p.shake *= .5; }); P = me;
}
function tapeOut(sx, sy) {
  const T = tape; if (!T.hand) return; Object.assign(input, T.hand); T.hand = null; [tick, stageT] = T.now; const k = tapeK(), w = cv.width, h = cv.height, o = T.who, px1 = me.x + 3, py1 = me.y + 5, X = ((o ? px1 + (o.x - px1) * .4 : px1) - cam.x) * sx, Y = ((o ? py1 + (o.y - py1) * .4 : py1) - cam.y) * sy;
  if (k > 0) {
    const v = g.createRadialGradient(X, Y, h * .1, X, Y, h * .7); v.addColorStop(0, 'rgba(4,5,12,0)'); v.addColorStop(1, `rgba(4,5,12,${.62 * k})`); g.fillStyle = v; g.fillRect(0, 0, w, h);
    const z = 1 + k * (opt.shake ? .62 : .3), W1 = w / z, H1 = h / z; g.drawImage(cv, clamp(X - W1 / 2, 0, w - W1), clamp(Y - H1 / 2, 0, h - H1), W1, H1, 0, 0, w, h);
  }
  if (T.done) return; const b = h * .095 * Math.min(1, modeT / 12); g.fillStyle = '#05050a'; g.fillRect(0, 0, w, b); g.fillRect(0, h - b, w, b);
  const at = clamp((T.at - T.hit - 3) / 12, 0, 1), name = DEATHS[killer]; if (!at || !name) return; const un = unit(); g.globalAlpha = at; g.letterSpacing = 9 * un + 'px'; write(name, w / 2 + 4.5 * un, h * .82, 30 * un, UI.bone, 'center', false, SERIF); g.letterSpacing = '0px'; g.fillStyle = UI.red; const L = 70 * un * at; g.fillRect(w / 2 - L, h * .82 + 26 * un, L * 2, 1.4 * un); g.globalAlpha = 1;
}
// 들린 소리도 적는다. 계속 이어지는 소리와 화면 조작 소리는 뺀다
const RAW = {}; for (const k in sfx) if (!['start', 'song', 'level', 'frame', 'danger', 'motor', 'hiss', 'duck', 'over', 'note'].includes(k)) { const f = RAW[k] = sfx[k]; sfx[k] = (...a) => { if (mode === 'play' && tape.heard.length < 40) tape.heard.push([k, a]); return f(...a); }; }
