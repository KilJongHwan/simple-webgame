'use strict';
// ---------- 보스들이 함께 쓰는 싸움의 뼈대: 연속기, 무기 판정, 자세, 걸음, 그리기 ----------
// 보스마다 다른 것은 o.kin 에 모은다. by 이름, tech 기술, hops 뛰기, runs 돌진, arts 따로 움직이는 기술, strings 연속기, stand 자세, ways 기술의 두 자세
// 빈틈에 때리면 충격(imp)이 쌓이고, 가득 차면 무너진다(stun, 마지막 국면은 kneel). 그때만 줄을 걸어 몸의 일부를 뜯을 수 있다
const TW = 26, TH = 34, REEL = 190, TALL = 1.7, GLINT = 15, NEAR = 74, MID = 178, IRON = ['#6f7a96', '#343a50', '#161824', '#08080e'], MOLTEN = ['#fffbe0', '#ffc24a', '#f4561c', '#74120c'];
const FRESH = { vx: 0, vy: 0, state: 'sleep', phase: 1, tears: 0, k: 0, imp: 0, calm0: 0, kneel: 0, stun: 0, hp: 100, dying: 0, hit: 0, met: false, cd: 0, safe: 0, calm: 0, face: 1, ground: false, walk: 0, act: '', at: 0, wind: 0, stuck: 0, goal: null, floor: 0, next: 0, string: [], last: null, struck: null, rig: null, trail: null, dive: 0, linked: false, edge0: null, broke: 0 };
function aura(p, q, x, y, r, c, k) { if (k <= 0) return; q.save(); q.globalCompositeOperation = 'lighter'; q.globalAlpha = Math.min(1, k); p.el(p.rg(x, y, r, `rgba(${c},.95)`, `rgba(${c},.32)`, `rgba(${c},0)`), x, y, r); q.restore(); }
// 보스는 문 앞에서 잔다. 싸움터에는 등불도 햇빛도 잡동사니도 두지 않는다
function settle(o) {
  const e = exits[0]; o.on = depth > 0 && level().boss === o.kin.by && !!e; if (!o.on) return false; jets.length = bolts.length = waves.length = 0;
  for (const l of [decor, lamps, gims, suns]) for (let k = l.length - 1; k >= 0; k--) if (inHall(l[k].y)) l.splice(k, 1); Object.assign(o, FRESH, { string: [], x: e.x - TW / 2, y: e.y - TH, face: e.x > W / 2 ? -1 : 1 }); return true;
}
// 무기가 닿는 몸통. 네발일 때는 낮고 길다
function titanBody(o) { if (o.kin.body) return o.kin.body(o); const x = o.x + TW / 2, y = o.y + TH; if (o.kneel > 0 || o.stun > 0 || o.state === 'sleep') return { x: x - 42, y: y - 100, w: 84, h: 100 }; return o.phase === 2 ? { x: x - 60, y: y - 92, w: 120, h: 92 } : { x: x - 34, y: y - 138, w: 68, h: 138 }; }
function rouseTitan(o) { if (o.state !== 'sleep') return; o.state = 'awake'; o.calm = 0; o.cd = 50; o.safe = 0; sfx.roar(); P.shake = Math.max(P.shake, 6); note(o.kin.by); entrance(o, TW, TH, WHO[o.kin.by]); }
// 보스는 자기가 낸 소리를 쫓지 않는다
function ownNoise(v, x, y) { const was = { ...ear }; makeNoise(v, x, y); Object.assign(ear, was); }
// 거인이 휩쓴 자리의 벽과 발코니는 무너진다. 바닥과 천장은 남는다
function smash(x0, y0, w, h) {
  const fy = hall.on ? hall.floor : H - 6; let n = 0; for (let y = Math.max(hall.on ? hall.top + 8 : 6, y0 | 0); y < Math.min(fy, y0 + h | 0); y++) for (let x = Math.max(6, x0 | 0); x < Math.min(W - 6, x0 + w | 0); x++) { const i = y * W + x; if (!SOLID[m[i]] || m[i] === BEDROCK || inShop(x, y)) continue; n++; if (R() < .1) toss(x, y, (R() - .5) * 4, -R() * 3, m[i], true); put(i, EMPTY); } if (n > 20) sfx.crack(1); return n;
}
const quake = (x, v) => everyone(() => { P.shake = Math.max(P.shake, clamp(v - Math.abs(P.x + 3 - x) / 34, 0, v)); });
// ---------- 때리기: 무기가 실제로 지나간 자리만 맞는다 ----------
// 지금 자세에서 위험한 선분 [x0, y0, x1, y1, 굵기]
function edgeOf(o, M) {
  if (o.kin.edge) return o.kin.edge(o);
  const b = o.rig.p, cx = o.x + TW / 2, fy = o.y + TH, at = (x, y) => [cx + o.face * TALL * x, fy + TALL * y], c = Math.cos(b[12]), s = Math.sin(b[12]), line = (x0, y0, x1, y1, r) => [...at(x0, y0), ...at(x1, y1), r];
  if (M.part === 'butt') return line(b[4] - c * 8, b[5] - s * 8, b[4] - c * 25, b[5] - s * 25, 11); if (M.part === 'foot') return line(b[8] - 4, b[9] - 4, b[8] + 14, b[9] - 2, 9); if (M.part === 'claw') return line(b[4] - 6, b[5] - 12, b[4] + 11, b[5] + 4, 15);
  return o.kin.blade && o.phase > 2 ? line(b[4] + c * 10, b[5] + s * 10, b[4] + c * 80, b[5] + s * 80, 6) : line(b[4] + c * 60 + s * 20, b[5] + s * 60 - c * 20, b[4] + c * 60 - s * 24, b[5] + s * 60 + c * 24, 20);
}
const toLine = ([x0, y0, x1, y1], x, y) => { const dx = x1 - x0, dy = y1 - y0, u = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(x - x0 - dx * u, y - y0 - dy * u); };
function strike(o, M) {
  const now = edgeOf(o, M), was = o.edge0 || now, fy = o.y + TH, near = (x, y, r) => { for (let k = 1; k < 6; k++) if (toLine(now.map((v, i) => was[i] + (v - was[i]) * k / 5), x, y) < now[4] + r) return true; return false; }; o.edge0 = now;
  everyone(() => { if (P.dead || o.struck.includes(P) || !near(P.x + 3, P.y + 5, 3)) return; if (evade()) { o.struck.push(P); return; } if (P.inv) return; o.struck.push(P); hurt(M.dmg, o.kin.by); P.vx = o.face * 4.4; P.vy = M.lift ? -4 : -2.8; });
  for (const s of slimes) if (near(s.x + 4, s.y + 3, 2)) { if (s.beetle) s.flip = 260; else s.hp -= 30; s.vy = -2; s.hit = 6; } for (const t of loot) if (!t.price && !t.keep && !t.hit && near(t.x + t.k.w / 2, t.y + t.k.h / 2, 2)) damageLoot(t, .2);
  const x = (now[0] + now[2]) / 2, y = Math.min((now[1] + now[3]) / 2, fy - 30); smash(x - 26, y - 26, 52, 52);
}
// 휘두름이 끝까지 닿은 순간
function landBlow(o, M) {
  const cx = o.x + TW / 2, fy = o.y + TH, e = M.live && M.part !== 'foot' ? edgeOf(o, M) : null, hx = e ? clamp((e[0] + e[2]) / 2, 14, W - 14) : cx + o.face * 24;
  if (M.surge) crash(o, hx, fy, M.part === 'foot' ? 0 : o.phase); if (M.wave) { waves.push({ x: cx + o.face * 60, y: fy, s: o.face, c: o.kin.glow, by: o.kin.by, t: 120, all: 120, tall: 34, v: 3.4 }); sfx.slam(.7); }
  if (M.jets) { if (!M.surge) sfx.roar(); for (let n = 0; n < M.jets; n++) jets.push({ x: clamp(cx + o.face * (72 + n * 30), 14, W - 14), y: fy, t: JET + (M.surge ? 52 : 24) + n * 9, by: o.kin.by }); }
}
function crash(o, x, y, phase) {
  sfx.slam(1); sfx.boom(phase ? 12 : 7); ownNoise(9, x, y); quake(x, phase ? 11 : 6); stop = Math.max(stop, phase ? 5 : 2); ring({ x, y: y - 2, r: phase ? 96 : 50, t: 0, c: o.kin.ring }); surge(x, y, o.kin.rgb, o.kin.by, phase ? 86 : 34); puff(x, y - 4, 26, .5); for (let k = 0; k < 44; k++) toss(x + (R() - .5) * 26, y - 2, (R() - .5) * 7, -R() * 5, k & 1 ? o.kin.grit : SMOKE, true);
  if (phase > 2) for (let k = 0; k < 5; k++) { const a = -.95 - k * .31; bolts.push({ x, y: y - 14, vx: Math.cos(a) * 1.9, vy: Math.sin(a) * 1.9, t: 240, by: o.kin.by }); }
}
// 소리의 고리. 닿는 순간 위상 이동하면 지나간다
function tollAt(o, x, y, c) { waves.push({ x, y, s: 0, c, by: o.kin.by, t: 100, all: 100, r: 10 }); sfx.toll(); sfx.bell(1.4); quake(x, 5); ring({ x, y, r: 60, t: 0, c: `rgb(${c})` }); }
function reelTitan(o) { // 자세가 무너진다
  Object.assign(o, { broke: 1, imp: 100, act: '', at: 0, stuck: 0, goal: null, string: [], vx: 0, k: 0 }); if (o.phase > 2) o.kneel = REEL + 30; else o.stun = REEL; stop = 9; quake(o.x, 9); sfx.stomp(); sfx.slam(1); sfx.toll(); ring({ x: o.x + TW / 2, y: o.y, r: 110, t: 0, c: '#fff0c0' }); puff(o.x + TW / 2, o.y + TH - 4, 34, .5); cue({ t: 40, x: o.x + TW / 2, y: o.y - 30, zoom: 1.2, slow: 3, dark: .35 });
}
function stagger(o, v) { if (o.stun > 0 || o.kneel > 0 || o.phase === 2) return; o.calm0 = 0; o.imp += v * (o.kin.firm || 1); if (o.imp >= 100) reelTitan(o); }
// breaks: 메아리처럼 갑옷째 흔드는 충격
function batter(o, v, breaks, x, y) {
  if (!o.on || o.dying || o.dive || cine.hold) return; if (o.state === 'sleep') { rouseTitan(o); return; } for (let k = 0; k < (v > 5 ? 22 : 1); k++) toss(x, y, (R() - .5) * 6, -1 - R() * 3, o.kin.grit, true); o.hit = v > 5 ? 7 : 2; if (v > 5) { P.shake = Math.max(P.shake, 6); sfx.stomp(); sfx.boom(8); stop = 4; if (o.rig) { o.rig.v[2] -= .05; o.rig.v[3] -= .09; } }
  if (o.phase !== 2) { stagger(o, breaks ? 46 : v * (v > 5 ? .8 : 1)); return; }
  o.hp -= v * (o.kin.soak || 1); if (o.hp > 0) return; Object.assign(o, { hp: 0, phase: 3, stun: 0, stuck: 0, act: '', at: 0, goal: null, string: [], cd: 24, k: 0, imp: 0, vx: 0 }); waves.length = jets.length = bolts.length = 0; turn(o, TW, TH, '#ffd27a', o.kin.turned);
}
// 랜스는 갑옷에서 밀려나지만 빈틈에 대면 충격이 쌓인다. 아슬아슬하게 피한 직후의 첫 일격은 깊이 박힌다
function grind(o, v, x, y, ax) {
  const soft = o.stuck > 0 || o.phase === 2; if (riposte(x, y)) batter(o, o.phase === 2 ? 7 : 20, false, x, y); if (tick % 4 === 0) { sfx.bite(); toss(x, y, -ax * R() * 4, -1 - R() * 2, o.kin.grit, true); P.shake = Math.max(P.shake, 2); } P.heat += .3; if (o.stun > 0 || o.kneel > 0) { const s = gap(o); if (s) o.k = Math.max(o.k, Math.min(PIECE[s.id].need - 8, o.k + .4)); return; }
  if (!soft) P.vx -= ax * .4; batter(o, o.phase === 2 ? v * (o.stuck > 0 ? .18 : .07) : o.stuck > 0 ? .8 : .16, false, x, y);
}
// ---------- 판단 ----------
function stepTitan(o) {
  if (!o.on) return; think(o); if (o.on) (o.kin.pose || poseTitan)(o); const M = o.kin.tech[o.act]; if (o.on && M && M.live && M.dmg && !M.wave && !o.kin.arts[o.act] && o.at > o.wind && o.at <= o.wind + M.live + 1) strike(o, M); else o.edge0 = null; P = me;
}
function think(o) {
  const cx = o.x + TW / 2, fy = o.y + TH, cy = fy - 20; whom(cx, cy); const near = Math.hypot(P.x + 3 - cx, P.y + 5 - cy); if (o.hit > 0) o.hit--; if (o.dying) { o.kin.die(); return; } if (o.kin.before && o.kin.before(o, cx, cy, near)) return; if (near < 170) note(o.kin.by);
  const air = !o.ground, D = o.kin, M = D.tech[o.act], runs = D.runs[o.act], flying = D.hops[o.act] && o.at >= o.wind; o.vy = Math.min(6, o.vy + .2); move(o, TW, TH, 5); if (o.ground && !(runs && o.at >= o.wind)) o.vx *= .84; if (o.safe > 0) o.safe--;
  if (++o.calm0 > 200 && o.imp > 0 && !o.stun && !o.kneel) o.imp = Math.max(0, o.imp - .12);
  if (o.next > 0) { if (--o.next === 0) turn(o, TW, TH, '#ff8a3a', () => {}); return; }
  if (o.stun > 0 || o.kneel > 0) {
    if (tick % (BEAT / 2) === 0) { sfx.beat(1); ring({ x: cx, y: fy - 60, r: 40, t: 0, c: D.ring }); } const left = o.stun > 0 ? --o.stun : --o.kneel; if (left === 0) { o.imp = 35; o.cd = 16; o.safe = 20; sfx.roar(); surge(cx, fy, D.rgb, D.by, 120); quake(cx, 9); } return;
  }
  const clock = bombs.find(b => b.t < RING1 && Math.hypot(b.x - cx, b.y - cy) < (b.t >= RING0 ? W : 50)), blind = !!D.blind && D.blind(o, near), heard = noise > (blind ? 5 : 12) && ear.age < 90 && Math.abs(ear.y - cy) < 210, seen = !P.dead && !blind && near < 420 && P.y > hall.top;
  if (o.state === 'sleep') { if (clock || noise > 18 && heard && Math.hypot(ear.x - cx, ear.y - cy) < 200 || near < 44 && !P.dead) rouseTitan(o); return; }
  const spot = clock || (seen ? { x: P.x + 3, y: P.y + 5 } : heard ? ear : null), busy = o.act || o.stuck > 0;
  if (spot || busy || o.phase > 1) o.calm = 0; else if (++o.calm > 300 && o.ground && Math.abs(exits[0].x - cx) < 8 || o.calm > 2400) { o.state = 'sleep'; o.imp = 0; return; }
  const goal = spot || (o.calm > 200 ? { x: exits[0].x, y: fy, home: true } : blind ? D.lost(o, cx, fy) : o.phase > 1 && !P.dead ? { x: P.x + 3, y: fy } : null); if (o.cd > 0 && !busy) o.cd--;
  if (near < 400 && tick % (o.phase > 2 ? 3 : 6) === 0) toss(cx - o.face * (12 + R() * 34), fy - 90 - R() * 50, (R() - .5) * .6, -1 - R() * 1.4, R() < .3 + o.phase * .1 ? D.grit : SMOKE, true);
  const begin = (name, linked) => { const k = name.replace('~', ''), T = D.tech[k]; Object.assign(o, { act: k, at: 0, goal: null, struck: [], edge0: null, linked, wind: (linked ? T.link : T.wind) + (name === k ? 0 : 16 + rnd(12)) }); if (!linked) sfx.charge(o.wind / 60); sfx.clank(); };
  // 이어 칠 것이 남았고 상대가 닿을 만한 데 있으면 잇는다. 아니면 숨을 고른다
  const end = rest => { const next = o.string.shift(), reach = Math.abs(P.x + 3 - cx) < (D.far.test(next) ? 330 : 214); o.act = ''; o.at = 0; o.goal = null; if (next && !P.dead && reach && o.ground) { begin(next, true); return; } o.string = []; o.stuck = Math.max(1, rest); };
  const aimAt = left => { if (goal && left > GLINT - 3 && Math.abs(goal.x - cx) > 18) o.face = Math.sign(goal.x - cx); };
  if (o.stuck > 0) { if (--o.stuck === 0) { o.cd = D.cool[o.phase] + rnd(D.cool[o.phase + 3]); o.safe = 24; } }
  else if (o.act) {
    const n = o.at++, left = o.wind - n; if (n < o.wind) { // 예고하는 동안 상대를 보다가, 날이 번쩍인 뒤에는 방향을 굳힌다
      aimAt(left); if (left === GLINT && o.act !== 'back') { sfx.tick(); sfx.clank(); } if (D.hops[o.act] && goal && left > 7) { o.goal = clamp(goal.x, 40, W - 40); o.floor = fy; } if (o.linked && goal && o.ground && left > GLINT && Math.abs(goal.x - cx) > 130 && !D.hops[o.act] && !runs) o.vx = o.face * 1.5;
    } else if (D.hops[o.act]) {
      const away = o.act === 'back'; if (n === o.wind) { const v = D.hops[o.act][0], T = v * 10; o.vy = -v; o.y -= 1; o.ground = false; o.vx = away ? -o.face * 4 : clamp(((o.goal == null ? cx : o.goal) - cx) / T, -6, 6); sfx.slam(away ? .3 : .6); quake(cx, away ? 2 : 5); puff(cx, fy - 3, 22, .4); }
      else if (o.ground && air) { o.vx *= away ? .5 : 0; if (away) { sfx.thud(); end(1); } else { crash(o, cx, fy, o.phase); smash(cx - 40, fy - 70, 80, 67); everyone(() => { if (P.dead || Math.abs(P.x + 3 - cx) > 44 || fy - P.y > 60 || evade() || P.inv) return; hurt(2, D.by); P.vx = Math.sign(P.x + 3 - cx || 1) * 4.5; P.vy = -3; }); end(M.rest); } }
      else if (n > o.wind + 160) end(M.rest); else if (hits(o.x + Math.sign(o.vx) * 5, o.y - 20, TW, TH + 16)) smash(cx - 44, fy - 120, 88, 118);
    } else if (runs) {
      const k = n - o.wind; if (k === 0) { sfx.roar(); quake(cx, 6); } o.vx = o.face * runs * Math.min(1, .4 + k * .12); if (hits(o.x + o.face * 6, o.y - 30, TW, TH + 26)) smash(o.face > 0 ? cx : cx - 60, fy - 120, 60, 118); if (k % 10 === 0) { ownNoise(3, cx, fy); quake(cx, 3); if (o.phase > 2 && k % 20 === 0) jets.push({ x: cx, y: fy, t: JET + 26, by: D.by }); } toss(cx - o.face * 26, fy - 1, -o.face * R() * 2, -R() * 1.6, tick & 1 ? D.grit : SMOKE, true);
      const wall = o.face > 0 ? o.x > W - TW - 44 : o.x < 44, past = (cx - P.x - 3) * o.face; if (wall) { sfx.boom(12); quake(cx, 11); o.vx = -o.face * 2; o.string = []; stagger(o, 20); if (!o.stun && !o.kneel) end(M.rest + 30); } else if (past > 60 || k > (o.act === 'thrust' ? 34 : 110)) end(M.rest);
    } else if (D.arts[o.act]) { if (!D.arts[o.act](o, n - o.wind, cx, fy, begin) && n >= o.wind + M.live) end(M.rest); }
    else { if (n === o.wind) { sfx.slam(.5); sfx.hiss(0); if (M.step) o.vx = o.face * M.step; } if (n === o.wind + M.live - 1) landBlow(o, M); if (n >= o.wind + M.live + 5) end(M.rest); }
  } else if (goal && o.ground) {
    const dx = goal.x - cx, dist = Math.abs(dx); if (dist > 26) o.face = Math.sign(dx);
    if (o.cd <= 0 && !goal.home && dist < 400) { // 거리에 맞는 연속기를 고른다. 같은 것을 잇달아 쓰지 않는다
      const pool = D.strings[o.phase][dist < NEAR ? 0 : dist < MID ? 1 : 2].filter(q => q !== o.last), q = pool[rnd(pool.length)]; o.last = q; o.string = q.slice(1); begin(q[0]);
    } else { // 틈을 재며 간격을 맞춘다
      const want = o.phase === 2 ? 96 : 116, v = D.pace[o.phase] + (dist > 190 ? .7 : 0), go = goal.home ? dist > 3 ? 1 : 0 : dist > want + 14 ? 1 : dist < want - 34 && (o.face > 0 ? o.x > 60 : o.x < W - 90) ? -.62 : 0; o.vx += (o.face * v * go - o.vx) * .16;
    }
    if (hits(o.x + Math.sign(o.vx || o.face) * 5, o.y - 16, TW, TH + 12)) smash(o.vx > 0 ? cx : cx - 36, fy - 110, 36, 108);
  }
  // 달려들 때만 몸에 부딪힌다. 다리 사이는 위험하지 않다
  if (runs && o.at >= o.wind || flying && o.act !== 'back' && o.vy > 1) { const long = o.act === 'thrust', x0 = long ? o.face > 0 ? cx : cx - 150 : cx - 24, w = long ? 150 : 48, h = long ? 24 : 58, y0 = long ? fy - 92 + 40 : fy - 58; everyone(() => { if (P.dead || o.struck.includes(P) || !overlap(P, 6, 11, { x: x0, y: y0 }, w, long ? 52 : h)) return; if (evade()) { o.struck.push(P); return; } if (P.inv) return; o.struck.push(P); hurt(1, D.by); P.vx = Math.sign(P.x + 3 - cx || 1) * 3.8; P.vy = -2.8; }); }
}

// ---------- 자세 ----------
// 자세의 차례: 골반 x y, 상체 기울기, 머리, 앞손 x y, 뒷손 x y, 앞발 x y, 뒷발 x y, 무기의 각도, 벌어짐
const LEAD = [.26, .26, .2, .1, 0, 0, .06, .06, .3, .3, .3, .3, -.08, 0], HEFT = [1, 1, .9, .55, 1.05, 1.05, .8, .8, 1, 1, 1, 1, .8, 1], TAU = Math.PI * 2;
// 마디마다 용수철을 달아 골반, 어깨, 손, 무기가 차례로 따라오고 멈출 때는 조금 지나쳤다가 돌아온다
function goalOf(o) {
  const D = o.kin, M = D.tech[o.act], f = o.phase; if (o.state === 'sleep') return ['sleep', .02, .3]; if (o.dying || o.kneel > 0) return ['reel3', .03, .3]; if (o.stun > 0 || o.next > 0) return ['reel', .035, .28];
  if (M) { if (o.act === 'back') return [f === 2 ? 'back2' : f > 2 ? 'back3' : 'crouch', .08, .5]; const go = o.at > o.wind, name = D.ways[o.act][go ? 1 : 0]; if (go && M.live && !D.arts[o.act] && o.at <= o.wind + M.live) return [name, 0, 0]; return [name, go ? D.hops[o.act] ? .07 : .09 : clamp(3.2 / o.wind, .04, .12) * .7, go ? .42 : .34]; }
  if (o.stuck > 0) return o.stuck > 26 ? ['rest' + f, .02, .24] : ['idle' + f, .018, .25]; return ['idle' + f, .024, .28];
}
function poseTitan(o) {
  const { stand: STAND, tech: TECH, beats } = o.kin, f = o.phase, [name, k, d] = goalOf(o), cx = o.x + TW / 2, fy = o.y + TH; let r = o.rig; if (r && r.at === tick) return r.p;
  if (!r || r.f !== f && !cine.hold && Math.abs(r.f - f) > 1) r = o.rig = { p: STAND[name].slice(), v: Array(14).fill(0), from: null, d: o.face, feet: null, flow: 0, x: cx, f, face: o.face }; if (r.f !== f) { r.f = f; r.feet = null; }
  const g = STAND[name].slice(), p = r.p, v = r.v, M = TECH[o.act], n = o.at - o.wind; r.at = tick; r.flow += (clamp((cx - r.x) * o.face, -5, 5) * .5 + (o.ground ? 0 : 1) - r.flow) * .09; r.x = cx; r.d += clamp(o.face - r.d, -.24, .24);
  if (r.face !== o.face) { r.face = o.face; if (r.feet) for (const pair of [[0, 1], [2, 3]]) { const [a, b] = pair, q = r.feet[a]; r.feet[a] = r.feet[b]; r.feet[b] = q; } v[1] += 1.5; v[2] += .035; v[3] += .05; }
  if (!k) { // 휘두르기: 힘을 준 자세에서 단숨에 뻗는다. 골반이 먼저 나가고 무기가 마지막에 따라온다
    if (n <= 1 || !r.from) { r.from = p.slice(); const w = r.from[12], turn1 = ((g[12] - w) % TAU + TAU) % TAU; r.to = !M.arc ? w + Math.atan2(Math.sin(g[12] - w), Math.cos(g[12] - w)) : M.arc > 0 ? w + turn1 : w + turn1 - TAU; } g[12] = r.to;
    const u = Math.min(1, n / M.live); for (let i = 0; i < 14; i++) { if (i > 7 && i < 12) continue; const e = clamp(u + LEAD[i] * (1 - u) * u * 4, 0, 1), was = p[i]; p[i] = r.from[i] + (g[i] - r.from[i]) * Math.pow(e, 1.7 - LEAD[i]); v[i] = clamp((p[i] - was) * .35, -6, 6); } if (Math.abs(v[12]) > .16) v[12] = Math.sign(v[12]) * .16;
  } else {
    r.from = null; const breath = Math.sin(tick * (o.stuck > 26 ? .13 : o.kneel || o.stun ? .17 : .045)), deep = o.stuck > 26 || o.kneel || o.stun ? 2.2 : .8; if (o.state !== 'sleep' && !o.dying) { g[1] += breath * deep; g[2] += breath * .02 * deep; if (f !== 2) { g[5] += breath * deep * .8; g[7] += breath * deep * .8; } }
    if (M && k && n < 0) { const left = -n; if (left < o.wind * .45) { const s = 1 + (1 - left / (o.wind * .45)) * .1, a = STAND['idle' + f]; for (const i of [0, 1, 2, 4, 5]) g[i] = a[i] + (g[i] - a[i]) * s; } if (left < 10) { g[4] += Math.sin(tick * 2.4) * .8; g[5] += Math.cos(tick * 2.1) * .6; } } if (beats[o.act] && n > 0) { const a = beats[o.act].reduce((q, t) => n > t && n - t < 14 ? Math.sin((n - t) / 14 * 3.14) : q, 0); g[2] += .5 * a; g[1] += 5 * a; }
    if (o.dying) { g[3] += .3; g[0] += Math.sin(tick * 1.9) * (1 - o.dying / DYING) * 1.6; }
    p[12] += Math.round((g[12] - p[12]) / TAU) * TAU; for (let i = 0; i < 14; i++) { if (i > 7 && i < 12) continue; v[i] += (g[i] - p[i]) * k * HEFT[i]; v[i] *= 1 - d * (i === 12 ? .85 : 1); p[i] += v[i]; }
  }
  // 두 손으로 짚는 자세에서는 손도 발처럼 땅에 박힌다
  plant(o, r, g, cx, fy); p[1] = Math.min(p[1], -14); p[13] = clamp(p[13], 0, 1.4); mark(o, p); return p;
}
// 무기 끝이 지나온 자리
function mark(o, b) {
  const c = Math.cos(b[12]), s = Math.sin(b[12]), blade = o.kin.blade && o.phase > 2, [near, tip] = blade ? [30, 84] : [44, 78], tr = o.trail || (o.trail = []);
  tr.push(o.phase === 2 ? [b[4] - 6, b[5] - 14, b[4] + 12, b[5] + 6] : [b[4] + c * near, b[5] + s * near, b[4] + c * tip, b[5] + s * tip]); if (tr.length > 8) tr.shift();
}
const bend = (a, b, c, d, u) => b.map((v, i) => .5 * (2 * v + (c[i] - a[i]) * u + (2 * a[i] - 5 * v + 4 * c[i] - d[i]) * u * u + (3 * v - a[i] - 3 * c[i] + d[i]) * u * u * u));
// 발은 땅에 박혀 있다가, 몸이 너무 멀어지면 한 발씩 떼어 옮긴다
function plant(o, r, g, cx, fy) {
  const p = r.p, quad = o.phase === 2, at = quad ? [8, 10, 4, 6] : [8, 10], S = o.face * TALL, free = !o.ground || o.dying && o.phase < 3; if (!r.feet) r.feet = [8, 10, 4, 6].map(i => ({ x: cx + g[i] * S, y: 0, t: 0, n: 0, a: 0, b: 0 }));
  const speed = Math.abs(o.vx), moving = r.feet.filter((q, k) => k < at.length && q.t > 0).length, T = clamp(Math.round(17 - speed * 3), 6, 17), off = 9 + speed * 8;
  at.forEach((i, k) => {
    const q = r.feet[k], hand1 = k > 1, up = g[i + 1] < -5; if (free || up) { if (hand1) { q.x = cx + p[i] * S; q.y = p[i + 1]; } else { p[i] += (g[i] - p[i]) * .22; p[i + 1] += (g[i + 1] - p[i + 1]) * .22; q.x = cx + p[i] * S; q.y = p[i + 1]; } q.t = 0; q.up = true; return; }
    const aim1 = cx + g[i] * S; if (q.up) { q.up = false; if (q.y > -3) q.y = 0; else { q.a = q.x; q.b = aim1; q.n = q.t = 5; q.h = -q.y; } }
    if (q.t > 0) { q.t--; const u = 1 - q.t / q.n, e = u * u * (3 - 2 * u); q.b += (aim1 + o.vx * q.t - q.b) * .3; q.x = q.a + (q.b - q.a) * e; q.y = -Math.sin(u * 3.14) * q.h; if (!q.t) { q.y = 0; r.v[1] += .5 + speed * .28; if (role !== 'guest' && o.state === 'awake' && Math.abs(q.b - q.a) > 12) { sfx.thud(); quake(q.x, 2 + speed * .5); puff(q.x, fy - 2, 6 + speed * 2, .22); } } }
    else if (Math.abs(aim1 - q.x) > off && (moving < (quad ? 2 : 1) && !r.feet.some((w, j) => j < at.length && j !== k && w.t > w.n * .5) || Math.abs(aim1 - q.x) > off + 46)) { q.a = q.x; q.b = aim1 + o.vx * T; q.n = q.t = o.act && o.at > o.wind ? 5 : T; q.h = 5 + Math.min(10, Math.abs(q.b - q.a) * .13); }
    p[i] = (q.x - cx) / S; p[i + 1] = q.y;
  });
}
function ik(x0, y0, x1, y1, a, b, s) { const dx = x1 - x0, dy = y1 - y0, d = clamp(Math.hypot(dx, dy), Math.abs(a - b) + .5, a + b - .1), t = Math.atan2(dy, dx), c = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)); return [x0 + Math.cos(t + c * s) * a, y0 + Math.sin(t + c * s) * a, x0 + Math.cos(t) * d, y0 + Math.sin(t) * d]; }
function drawTitan(o, ox, oy, more) {
  if (!o.on) return; const D = o.kin, { rgb, glow } = D; const x = o.x + TW / 2 - ox, y = o.y + TH - oy; if (x < -260 || y < -20 || x > VW + 260 || y > VH + 190) return; const sleep = o.state === 'sleep', M = D.tech[o.act], hot = M ? o.at >= o.wind ? 1 : Math.min(1, o.at / o.wind) : o.stuck > 0 ? Math.min(1, o.stuck / 60) * .5 : 0, b = poseTitan(o), r = o.rig;
  const fire = sleep ? .16 + Math.sin(tick * .04) * .1 : o.dying ? o.dying < 56 ? 1 : .15 + Math.sin(tick * .3) * .1 : o.kneel || o.stun ? .55 + throb() * .45 : .75 + hot * .25, how = { form: o.phase, tears: o.tears, sleep, fire, hot, flow: r.flow, dim: sleep || o.dying > 0 && o.dying > 56 || o.stun > 0 || o.kneel > 0, noblade: o.next > 0, flash: o.hit > 3, ...more };
  // 휘두른 자국
  const c = Math.cos(b[12]), s = Math.sin(b[12]), tr = o.trail || [];
  if (D.runs[o.act] && o.at >= o.wind) for (let k = 2; k > 0; k--) { vg.save(); vg.fillStyle = `rgba(${rgb},${.05 * (3 - k)})`; vg.beginPath(); vg.ellipse(x - o.face * k * 34, y - 60, 46, 58, 0, 0, 7); vg.fill(); vg.restore(); }
  COLOSSUS.draw(vg, x, y, TALL, (Math.sign(r.d) || o.face) * (.8 + .2 * Math.abs(r.d)), b, how); // 돌아설 때도 몸의 두께는 남는다
  if (M && M.live && M.dmg && !D.arts[o.act] && o.at >= o.wind && o.at < o.wind + M.live + 7) { const fade1 = clamp((o.wind + M.live + 7 - o.at) / 7, 0, 1); vg.save(); vg.beginPath(); vg.rect(-300, -300, VW + 600, y + 300.6); vg.clip(); vg.translate(x, y); vg.scale(o.face * TALL, TALL); vg.globalCompositeOperation = 'lighter'; for (let k = 1; k < tr.length; k++) { const q = [k - 2, k - 1, k, k + 1].map(i => tr[clamp(i, 0, tr.length - 1)]); let a = q[1]; for (let n = 1; n <= 5; n++) { const e = bend(...q, n / 5), u = (k - 1 + n / 5) / (tr.length - 1); vg.fillStyle = `rgba(${u > .7 ? glow : rgb},${u * u * .5 * fade1})`; vg.beginPath(); vg.moveTo(a[0], a[1]); vg.lineTo(a[2], a[3]); vg.lineTo(e[2], e[3]); vg.lineTo(e[0], e[1]); vg.fill(); a = e; } } vg.restore(); }
  // 치기 직전의 번쩍임. 늘 같은 때에 빛나므로 이걸 보고 구른다
  const left = M ? o.wind - o.at : 0; if (M && o.act !== 'back' && left > 0 && left <= GLINT) { const [gx, gy] = D.tip && D.tip[o.act] ? D.tip[o.act](b) : o.phase === 2 ? [b[4], b[5] - 4] : M.part === 'butt' ? [b[4] - c * 22, b[5] - s * 22] : M.part === 'foot' ? [b[8] + 6, b[9] - 2] : D.blade && o.phase > 2 ? [b[4] + c * 70, b[5] + s * 70] : [b[4] + c * 60, b[5] + s * 60], X = x + o.face * gx * TALL, Y = Math.min(y - 3, y + gy * TALL), u = 1 - left / GLINT, R1 = Math.sin(Math.min(1, u * 1.5) * 3.14) * 34 + 3; vg.save(); vg.globalCompositeOperation = 'lighter'; vg.translate(X, Y); vg.rotate(u * .5); for (const [w, l, col] of [[2.4, R1, `rgba(${glow},.55)`], [1, R1 * .8, 'rgba(255,250,230,.95)']]) for (let k = 0; k < 2; k++) { vg.fillStyle = col; vg.beginPath(); vg.moveTo(-l, 0); vg.lineTo(0, -w); vg.lineTo(l, 0); vg.lineTo(0, w); vg.fill(); vg.rotate(1.5708); } vg.restore(); }
  if (sleep && tick % 80 < 55) { const u = tick % 80 / 55; snore(x + o.face * 40 + u * 5, y - 100 - u * 12, u); }
}
