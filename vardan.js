'use strict';
// ---------- 바르단: 도시의 종을 모두 녹이고 마지막 하나는 차마 녹이지 못한 종지기 ----------
// 1 기사: 망치를 끌고 다닌다. 2 짐승: 갑옷을 잃고 네 발로 달려든다. 3 검사: 제 가슴에서 쇳물의 칼을 뽑아 든다
// 빈틈에 때리면 충격(imp)이 쌓이고, 가득 차면 무릎을 꿇는다. 그때만 줄을 걸어 갑옷과 심장을 뜯을 수 있다
const SMW = 26, SMH = 34, DYING = 150, REEL = 190, TALL = 1.3, smith = { on: false };
const FRESH = { vx: 0, vy: 0, state: 'sleep', phase: 1, tears: 0, k: 0, imp: 0, calm0: 0, kneel: 0, stun: 0, hp: 100, dying: 0, hit: 0, met: false, cd: 0, safe: 0, calm: 0, face: 1, ground: false, walk: 0, act: '', at: 0, stuck: 0, goal: null, floor: 0, turn: 0, next: 0, body: null, trail: null };
// wind 예고, live 휘두르는 동안, rest 빈틈. hit 은 발밑 가운데에서 앞쪽으로 잰 네모 [x, y, 너비, 높이]
const TECH = {
  slam: { wind: 50, live: 5, rest: 92, hit: [48, -46, 72, 52], dmg: 2, surge: 100, heavy: 1 }, sweep: { wind: 44, live: 7, rest: 76, hit: [-6, -17, 126, 17], dmg: 1, low: 1 }, leap: { wind: 36, rest: 90 }, charge: { wind: 38, rest: 88 },
  claw: { wind: 30, live: 6, rest: 14, hit: [14, -40, 66, 42], dmg: 1, step: 3.4, then: 'claw2' }, claw2: { wind: 22, live: 6, rest: 72, hit: [14, -40, 74, 42], dmg: 1, step: 3.8 }, pounce: { wind: 26, rest: 76 }, rush: { wind: 30, rest: 80 }, breath: { wind: 40, live: 6, rest: 84, jets: 7 },
  cut: { wind: 26, live: 6, rest: 12, hit: [-4, -17, 116, 17], dmg: 1, low: 1, then: 'fall' }, fall: { wind: 32, live: 5, rest: 78, hit: [38, -56, 68, 62], dmg: 2, jets: 5, surge: 88 }, thrust: { wind: 30, rest: 74 }, meteor: { wind: 30, rest: 80 }
};
const HOPS = { leap: [5.2, 1], pounce: [4, 1], meteor: [5.8, 1] }, RUNS = { charge: 2.9, rush: 3.5, thrust: 5.4 }, KIT = [[], ['slam', 'sweep', 'leap', 'charge'], ['claw', 'pounce', 'breath', 'rush'], ['cut', 'thrust', 'meteor', 'fall']];
function placeSmith() {
  const e = exits[0]; jets.length = bolts.length = 0; smith.on = depth > 0 && level().boss === 'smith' && !!e; if (!smith.on) return;
  Object.assign(smith, FRESH, { x: e.x - SMW / 2, y: e.y - SMH, face: e.x > W / 2 ? -1 : 1 }); addLoot('moai', clamp(e.x + (e.x > W / 2 ? 60 : -60), 14, W - 14), e.y);
}
// 무기가 닿는 몸통. 네발일 때는 낮고 길다
function smithBody() { const o = smith, x = o.x + SMW / 2, y = o.y + SMH; if (o.kneel > 0 || o.stun > 0 || o.state === 'sleep') return { x: x - 30, y: y - 78, w: 60, h: 78 }; return o.phase === 2 ? { x: x - 50, y: y - 70, w: 100, h: 70 } : { x: x - 25, y: y - 110, w: 50, h: 110 }; }
function rouseSmith() { if (smith.state !== 'sleep') return; smith.state = 'awake'; smith.calm = 0; smith.cd = 50; smith.safe = 0; sfx.roar(); P.shake = Math.max(P.shake, 6); note('smith'); entrance(smith, SMW, SMH, WHO.smith); }
// 보스는 자기가 낸 소리를 쫓지 않는다
function ownNoise(v, x, y) { const was = { ...ear }; makeNoise(v, x, y); Object.assign(ear, was); }
// 거인이 휩쓴 자리의 벽과 발코니는 무너진다. 바닥은 남는다
function smash(x0, y0, w, h) {
  const fy = smith.y + SMH | 0; let n = 0; for (let y = Math.max(6, y0 | 0); y < Math.min(fy, y0 + h | 0); y++) for (let x = Math.max(6, x0 | 0); x < Math.min(W - 6, x0 + w | 0); x++) { const i = y * W + x; if (!SOLID[m[i]] || m[i] === BEDROCK || inShop(x, y)) continue; n++; if (R() < .1) toss(x, y, (R() - .5) * 4, -R() * 3, m[i], true); put(i, EMPTY); } if (n > 20) sfx.crack(1); return n;
}
const quake = (x, v) => everyone(() => { P.shake = Math.max(P.shake, clamp(v - Math.abs(P.x + 3 - x) / 34, 0, v)); });
// 휘두른 자리에 있는 것들을 때린다
function strike(M) {
  const o = smith, cx = o.x + SMW / 2, fy = o.y + SMH, [a, b, w, h] = M.hit, x0 = o.face > 0 ? cx + a : cx - a - w; everyone(() => { if (P.dead || P.inv || !overlap(P, 6, 11, { x: x0, y: fy + b }, w, h)) return; hurt(M.dmg, 'smith'); P.vx = o.face * 4.6; P.vy = -3; });
  for (const s of slimes) if (inBox(s.x + 4, s.y + 3, { x: x0, y: fy + b }, w, h)) { if (s.beetle) s.flip = 260; else s.hp -= 30; s.vy = -2; s.hit = 6; } for (const t of loot) if (!t.price && !t.keep && overlap(t, t.k.w, t.k.h, { x: x0, y: fy + b }, w, h) && !t.hit) damageLoot(t, .2);
}
function landBlow(M) { // 휘두르기 시작하는 순간 한 번
  const o = smith, cx = o.x + SMW / 2, fy = o.y + SMH, hx = cx + o.face * (M.surge || 60); if (M.hit) smash(o.face > 0 ? cx : cx - M.hit[0] - M.hit[2], fy + M.hit[1], M.hit[0] + M.hit[2], -M.hit[1] - 3);
  if (M.surge) crash(hx, fy, o.phase); else { sfx.slam(.6); sfx.hiss(0); } if (M.step) o.vx = o.face * M.step;
  // 파도가 지나간 뒤에 기둥이 솟는다. 둘을 한꺼번에 피하게 하지 않는다
  if (M.jets) { if (o.act === 'breath') sfx.roar(); for (let n = 0; n < M.jets; n++) jets.push({ x: clamp(cx + o.face * (62 + n * 27), 14, W - 14), y: fy, t: JET + (M.surge ? 52 : 24) + n * 9, by: 'smith' }); }
}
function crash(x, y, phase) {
  sfx.slam(1); sfx.boom(12); ownNoise(9, x, y); quake(x, 10); ring({ x, y: y - 2, r: 84, t: 0, c: '#ffa04a' }); surge(x, y, '255,120,40', 'smith', 90); puff(x, y - 4, 26, .5); for (let k = 0; k < 44; k++) toss(x + (R() - .5) * 26, y - 2, (R() - .5) * 7, -R() * 5, k & 1 ? FIRE : SMOKE, true);
  if (phase > 2) for (let k = 0; k < 5; k++) { const a = -.95 - k * .31; bolts.push({ x, y: y - 14, vx: Math.cos(a) * 1.9, vy: Math.sin(a) * 1.9, t: 240, by: 'smith' }); }
}
function reelSmith() { // 자세가 무너진다
  const o = smith; Object.assign(o, { imp: 100, act: '', at: 0, stuck: 0, goal: null, vx: 0, k: 0 }); if (o.phase > 2) o.kneel = REEL + 30; else o.stun = REEL; stop = 7; quake(o.x, 9); sfx.stomp(); sfx.slam(1); sfx.toll(); ring({ x: o.x + SMW / 2, y: o.y, r: 110, t: 0, c: '#fff0c0' }); puff(o.x + SMW / 2, o.y + SMH - 4, 34, .5); cue({ t: 40, x: o.x + SMW / 2, y: o.y - 10, zoom: 1.25, slow: 3, dark: .35 });
}
function stagger(v) { const o = smith; if (o.stun > 0 || o.kneel > 0 || o.phase === 2) return; o.calm0 = 0; o.imp += v; if (o.imp >= 100) reelSmith(); }
// breaks: 메아리처럼 갑옷째 흔드는 충격
function hurtSmith(v, breaks, x, y) {
  const o = smith; if (!o.on || o.dying || cine.hold) return; if (o.state === 'sleep') { rouseSmith(); return; } for (let k = 0; k < (v > 5 ? 22 : 1); k++) toss(x, y, (R() - .5) * 6, -1 - R() * 3, FIRE, true); o.hit = v > 5 ? 7 : 2; if (v > 5) { P.shake = Math.max(P.shake, 6); sfx.stomp(); sfx.boom(8); stop = 4; }
  if (o.phase !== 2) { stagger(breaks ? 46 : v * (v > 5 ? .8 : 1)); return; }
  o.hp -= v; if (o.hp > 0) return; Object.assign(o, { hp: 0, phase: 3, stun: 0, stuck: 0, act: '', at: 0, goal: null, cd: 24, k: 0, imp: 0, vx: 0 }); waves.length = jets.length = bolts.length = 0; turn(o, SMW, SMH, '#ffd27a', () => {});
}
function smithTorn(id) {
  const o = smith; Object.assign(o, { stuck: 0, act: '', at: 0, goal: null, cd: 24, vx: 0, imp: 0, k: 0, kneel: 0 }); note('smith'); o.stun = 0; if (id === 'pauldron') { o.tears = 1; o.stuck = 40; return; }
  if (id === 'breastplate') { Object.assign(o, { tears: 2, phase: 2, hp: 100, next: 40, stuck: 0 }); return; }
  Object.assign(o, { dying: DYING }); waves.length = jets.length = bolts.length = 0; everyone(() => { P.inv = Math.max(P.inv, DYING + 60); }); cue({ t: DYING + 40, x: o.x + SMW / 2, y: o.y - 8, zoom: 1.3, bars: .1, dark: .72 });
}
// 드릴은 갑옷에서 밀려나지만 빈틈에 대면 충격이 쌓인다
function grindSmith(v, x, y, ax) {
  const o = smith, soft = o.stuck > 0 || o.phase === 2; if (tick % 4 === 0) { sfx.bite(); toss(x, y, -ax * R() * 4, -1 - R() * 2, FIRE, true); P.shake = Math.max(P.shake, 2); } P.heat += .3; if (o.stun > 0 || o.kneel > 0) { const s = gap(o); if (s) o.k = Math.max(o.k, Math.min(PIECE[s.id].need - 8, o.k + .4)); return; }
  if (!soft) P.vx -= ax * .4; hurtSmith(o.phase === 2 ? v * (o.stuck > 0 ? .2 : .1) : o.stuck > 0 ? 1.05 : .22, false, x, y);
}
function dieSmith() {
  const o = smith, x = o.x + SMW / 2, y = o.y - 10, k = 1 - --o.dying / DYING; o.vy = Math.min(5, o.vy + .2); o.vx = 0; move(o, SMW, SMH, 5);
  if (o.dying > 0) { if (o.dying === DYING - 24 || o.dying === DYING - 60) sfx.beat(1.2); if (o.dying === 56) { sfx.toll(); sfx.charge(.95); } if (R() < .25 + k) toss(x + (R() - .5) * 34, o.y + SMH - R() * 80, (R() - .5) * 3 * (1 + k), -1 - R() * 3 * (1 + k), FIRE, true); P.shake = Math.max(P.shake, k * 5); return; }
  o.on = false; stop = 6; P.flash = .6; P.shake = 14; sfx.boom(27); sfx.roar(); sfx.toll(); sfx.set(); for (let n = 0; n < 6; n++) ring({ x, y, r: 70 + n * 52, t: -n * 4, c: n & 1 ? '#fff2cc' : '#ff8a3a' }); for (let k = 0; k < 6; k++) puff(x + (R() - .5) * 50, y + (R() - .5) * 60, 30, .6);
  for (let n = 0; n < 260; n++) { const a = R() * 6.283, s = 2 + R() * 8; toss(x + (R() - .5) * 30, o.y + SMH - R() * 80, Math.cos(a) * s, Math.sin(a) * s - 2, n % 3 ? n & 1 ? FIRE : STONE : GOLD, n % 3 > 0); }
  addGood(kit.drill ? pickRelic() : 'steel', x, o.y + SMH - 12, 0); heal(1); pop(x, o.y - 6, '+', '#cf5a4e', true);
}
function stepSmith() {
  stepWaves(); stepJets(); const o = smith; if (!o.on) return; const cx = o.x + SMW / 2, fy = o.y + SMH, cy = fy - 20; whom(cx, cy); const near = Math.hypot(P.x + 3 - cx, P.y + 5 - cy); if (o.hit > 0) o.hit--; if (o.dying) { dieSmith(); P = me; return; } if (near < 170) note('smith');
  const air = !o.ground, M = TECH[o.act], runs = RUNS[o.act], flying = HOPS[o.act] && o.at >= M.wind; o.vy = Math.min(6, o.vy + .2); move(o, SMW, SMH, 5); if (o.ground && !(runs && o.at >= M.wind)) o.vx *= .82; if (o.safe > 0) o.safe--;
  if (++o.calm0 > 200 && o.imp > 0 && !o.stun && !o.kneel) o.imp = Math.max(0, o.imp - .12);
  if (o.next > 0) { if (--o.next === 0) turn(o, SMW, SMH, '#ff8a3a', () => {}); P = me; return; }
  if (o.stun > 0 || o.kneel > 0) {
    if (tick % (BEAT / 2) === 0) { sfx.beat(1); ring({ x: cx, y: fy - 34, r: 40, t: 0, c: '#ff7a3a' }); } const left = o.stun > 0 ? --o.stun : --o.kneel; if (left === 0) { o.imp = 35; o.cd = 16; o.safe = 20; sfx.roar(); surge(cx, fy, '255,120,40', 'smith', 120); quake(cx, 9); } P = me; return;
  }
  const clock = bombs.find(b => b.t < RING1 && Math.hypot(b.x - cx, b.y - cy) < (b.t >= RING0 ? W : 50)), heard = noise > 12 && ear.age < 90 && Math.abs(ear.y - cy) < 210, seen = !P.dead && near < 300 && P.y > hall.top;
  if (o.state === 'sleep') { if (clock || noise > 18 && heard && Math.hypot(ear.x - cx, ear.y - cy) < 200 || near < 34 && !P.dead) rouseSmith(); P = me; return; }
  const spot = clock || (seen ? { x: P.x + 3, y: P.y + 5 } : heard ? ear : null), busy = o.act || o.stuck > 0;
  if (spot || busy || o.phase > 1) o.calm = 0; else if (++o.calm > 300 && o.ground && Math.abs(exits[0].x - cx) < 8 || o.calm > 2400) { o.state = 'sleep'; o.imp = 0; P = me; return; }
  const goal = spot || (o.calm > 200 ? { x: exits[0].x, y: fy, home: true } : o.phase > 1 && !P.dead ? { x: P.x + 3, y: fy } : null); if (o.cd > 0 && !busy) o.cd--;
  if (near < 360 && tick % (o.phase > 2 ? 3 : 6) === 0) toss(cx - o.face * (8 + R() * 14), fy - 60 - R() * 20, (R() - .5) * .6, -1 - R() * 1.4, R() < .3 + o.phase * .1 ? FIRE : SMOKE, true);
  const begin = k => { o.act = k; o.at = 0; o.goal = null; o.vx = 0; sfx.charge(TECH[k].wind / 60); sfx.clank(); }, end = rest => { o.act = ''; o.at = 0; o.goal = null; o.stuck = rest; };
  if (o.stuck > 0) { if (--o.stuck === 0) { o.cd = [0, 34, 20, 16][o.phase]; o.safe = 24; } }
  else if (o.act) {
    const n = o.at++; if (n < M.wind) { // 예고하는 동안 상대를 보다가 마지막 순간에 방향을 굳힌다
      if (goal && n < M.wind - 12 && Math.abs(goal.x - cx) > 8) o.face = Math.sign(goal.x - cx); if (HOPS[o.act] && goal && n < M.wind - 8) { o.goal = clamp(goal.x, 40, W - 40); o.floor = fy; }
    } else if (HOPS[o.act]) {
      if (n === M.wind) { const v = HOPS[o.act][0], T = v * 10; o.vy = -v; o.y -= 1; o.ground = false; o.vx = clamp(((o.goal == null ? cx : o.goal) - cx) / T, -5.2, 5.2); sfx.slam(.6); quake(cx, 5); puff(cx, fy - 3, 22, .4); }
      else if (o.ground && air) { o.vx = 0; crash(cx, fy, o.phase); smash(cx - 30, fy - 60, 60, 57); everyone(() => { if (!P.dead && !P.inv && Math.abs(P.x + 3 - cx) < 30 && fy - P.y < 44) { hurt(2, 'smith'); P.vx = Math.sign(P.x + 3 - cx || 1) * 4.5; P.vy = -3; } }); end(M.rest); }
      else if (n > M.wind + 160) end(M.rest); else if (hits(o.x + Math.sign(o.vx) * 5, o.y - 20, SMW, SMH + 16)) smash(cx - 34, fy - 90, 68, 88);
    } else if (runs) {
      const k = n - M.wind; if (k === 0) { sfx.roar(); quake(cx, 6); } o.vx = o.face * runs; o.walk += runs * .09; if (hits(o.x + o.face * 6, o.y - 30, SMW, SMH + 26)) smash(o.face > 0 ? cx : cx - 46, fy - 88, 46, 86); if (k % 8 === 0) { sfx.thud(); quake(cx, 4); ownNoise(3, cx, fy); puff(cx - o.face * 16, fy - 3, 12, .3); if (o.phase > 2 && k % 16 === 0) jets.push({ x: cx, y: fy, t: JET + 26, by: 'smith' }); } toss(cx - o.face * 18, fy - 1, -o.face * R() * 2, -R() * 1.6, tick & 1 ? FIRE : SMOKE, true);
      const wall = o.face > 0 ? o.x > W - SMW - 34 : o.x < 34, past = (cx - P.x - 3) * o.face; if (wall) { sfx.boom(12); quake(cx, 11); o.vx = -o.face * 2; stagger(20); if (!o.stun && !o.kneel) end(M.rest + 30); } else if (past > 70 || k > (o.act === 'thrust' ? 46 : 120)) end(M.rest);
    } else {
      if (n === M.wind) landBlow(M); if (M.hit) strike(M); if (o.at >= M.wind + M.live) { const then = M.then; end(M.rest); if (then && !P.dead && near < 130) { o.stuck = 0; begin(then); } }
    }
  } else if (goal && o.ground) {
    const dx = goal.x - cx, dist = Math.abs(dx); if (dist > 8) o.face = Math.sign(dx); const K = KIT[o.phase];
    if (o.cd <= 0 && !goal.home && dist < 280) { // 가까우면 휘두르고 멀면 덮치거나 달려든다. 같은 기술을 잇달아 쓰지 않는다
      const close = o.phase === 2 ? 100 : 126, pool = K.filter(k => k !== o.last && (TECH[k].hit ? dist < close || k === 'fall' && dist < 170 : k === 'breath' ? dist > 40 && dist < 220 : dist > 46)), k = pool[rnd(pool.length)]; if (k) { o.last = k; begin(k); } else o.cd = 8;
    } else if (dist > (goal.home ? 3 : 54)) { const v = [0, .8, 1.9, 1.15][o.phase] + (dist > 150 ? .5 : 0), was = Math.sin(o.walk); o.vx = o.face * v; o.walk += v * (o.phase === 2 ? .09 : .075); if (was > 0 !== Math.sin(o.walk) > 0) { sfx.thud(); quake(cx, 3); puff(cx + o.face * 12, fy - 2, 7, .2); } }
    if (hits(o.x + o.face * 5, o.y - 16, SMW, SMH + 12)) smash(o.face > 0 ? cx : cx - 30, fy - 86, 30, 84);
  }
  const low = runs && o.at >= M.wind; everyone(() => { // 달려드는 거인은 다리 사이의 낮은 곳만 위험해서 뛰어넘을 수 있다
    if (P.dead || P.inv || o.stuck || o.safe || flying && o.vy < 1 || !overlap(P, 6, 11, { x: cx - (low ? 12 : 15), y: fy - (low ? 15 : 30) }, low ? 24 : 30, low ? 15 : 30)) return; hurt(1, 'smith'); P.vx = Math.sign(P.x + 3 - cx || 1) * 3.6; P.vy = -2.6;
  });
  P = me;
}

// ---------- 몸과 자세 ----------
// 골반, 상체 기울기, 머리, 두 발, 두 손, 무기의 각도로 자세를 정하고 매 순간 다음 자세로 이어 붙인다
// 차례: 골반 x y, 기울기, 머리, 앞손 x y, 뒷손 x y, 앞발 x y, 뒷발 x y, 무기의 각도, 벌어짐
const STAND = {
  idle1: [-3, -42, .16, .05, 2, -31, -14, -36, 13, 0, -14, 0, 2.9, 0], slamA: [-6, -43, -.26, -.2, -4, -96, -12, -90, 14, 0, -18, 0, -2.45, .3], slamB: [10, -30, .86, .3, 36, -27, 26, -32, 27, 0, -24, 0, .36, .6], sweepA: [-6, -36, -.12, -.1, -16, -34, -22, -38, 15, 0, -19, 0, 2.95, .3], sweepB: [6, -31, .62, .1, 34, -17, 18, -24, 24, 0, -22, 0, .1, .5], crouch: [-4, -25, .66, .1, -14, -36, -20, -30, 13, 0, -17, 0, 2.7, .4], air: [0, -48, .3, .2, 6, -98, -4, -94, 16, -14, -12, -9, -2.2, .7], charge: [2, -35, .74, -.3, -16, -34, 20, -44, 0, 0, 0, 0, 2.7, .4], reel: [-6, -24, .62, .55, 26, -34, 14, -20, 17, 0, -26, 0, .5, .1], sleep: [-6, -23, .5, .62, 15, -28, 8, -20, 17, 0, -26, 0, 2.9, 0],
  idle2: [-27, -36, 1.24, -.95, 36, 0, 24, 0, -22, 0, -35, 0, 0, .25], clawA: [-25, -40, .98, -.8, 6, -84, 26, 0, -20, 0, -35, 0, 0, .7], clawB: [-14, -30, 1.36, -.9, 54, -7, 22, 0, -12, 0, -36, 0, 0, 1], pounceA: [-30, -23, 1.36, -1.1, 30, 0, 20, 0, -24, 0, -38, 0, 0, .5], pounceB: [-18, -42, 1.1, -.9, 40, -58, 32, -66, -28, -12, -38, -8, 0, 1], breathA: [-28, -36, .92, -1, 30, 0, 18, 0, -20, 0, -36, 0, 0, .5], breathB: [-24, -30, 1.42, -.9, 38, 0, 26, 0, -20, 0, -36, 0, 0, 1.3], rest2: [-28, -26, 1.42, -.45, 42, 0, 30, 0, -22, 0, -38, 0, 0, .6],
  idle3: [-3, -44, -.03, 0, 15, -40, -13, -38, 11, 0, -13, 0, .55, .2], cutA: [-6, -40, -.16, .1, -18, -44, -16, -50, 15, 0, -20, 0, 3.05, .4], cutB: [8, -33, .56, 0, 38, -14, -14, -38, 26, 0, -24, 0, .03, .7], fallA: [-5, -44, -.24, -.25, 0, -98, -7, -92, 12, 0, -17, 0, -1.95, .5], fallB: [9, -32, .78, .2, 36, -26, 26, -30, 26, 0, -24, 0, .3, .8], thrustA: [-10, -36, .2, -.1, -20, -48, 22, -52, 13, 0, -24, 0, .02, .5], thrustB: [6, -34, .82, -.4, 46, -46, -20, -42, 26, 0, -30, 0, 0, .8], rest3: [2, -34, .46, .3, 28, -30, -10, -26, 20, 0, -20, 0, .5, .4], reel3: [-6, -24, .5, .5, 22, -40, 10, -26, 17, 0, -26, 0, 1.5, 1]
};
const WAYS = { slam: ['slamA', 'slamB'], sweep: ['sweepA', 'sweepB'], leap: ['crouch', 'air'], charge: ['crouch', 'charge'], claw: ['clawA', 'clawB'], claw2: ['clawA', 'clawB'], pounce: ['pounceA', 'pounceB'], rush: ['pounceA', 'idle2'], breath: ['breathA', 'breathB'], cut: ['cutA', 'cutB'], fall: ['fallA', 'fallB'], thrust: ['thrustA', 'thrustB'], meteor: ['crouch', 'air'] };
const SWORD = { crouch: 'thrustA', air: 'fallA' };
function smithGoal(o) {
  const M = TECH[o.act], f = o.phase; let name = 'idle' + f, k = .14; if (o.state === 'sleep') name = 'sleep'; else if (o.dying || o.kneel > 0) { name = 'reel3'; k = .2; } else if (o.stun > 0 || o.next > 0) { name = 'reel'; k = .24; } else if (M) { const go = o.at >= M.wind; name = WAYS[o.act][go ? 1 : 0]; if (f > 2 && SWORD[name]) name = SWORD[name]; k = go ? .62 : .13; } else if (o.stuck > 0) { name = o.stuck > 16 ? o.pose0 || name : name; k = .16; }
  if (M && o.at >= M.wind) o.pose0 = f === 2 ? 'rest2' : f > 2 ? 'rest3' : name === 'air' ? 'slamB' : name === 'charge' ? 'reel' : name; const g = STAND[name].slice(), move1 = Math.abs(o.vx) > .3 && o.ground && !o.stuck, w = o.walk;
  if (move1) { // 걸음: 두 발(짐승은 네 발)이 번갈아 나간다
    const run = RUNS[o.act] && o.at >= M.wind, s = run ? 24 : f === 2 ? 15 : 15, a = Math.sin(w * 3.1), b = Math.cos(w * 3.1); g[8] += a * s - (f === 2 ? 0 : 8); g[9] = Math.min(0, -b * 9); g[10] -= a * s - (f === 2 ? 0 : 10); g[11] = Math.min(0, b * 9); if (f === 2) { g[4] -= b * s; g[5] = Math.min(0, a * 10); g[6] += b * s; g[7] = Math.min(0, -a * 10); } g[1] += Math.abs(a) * 2.4; g[2] += .03 * b;
  } else if (!o.dying) { const b = Math.sin(tick * (o.kneel || o.stun ? .2 : .05)); g[1] += b * .8; g[2] += b * .015; if (f !== 2) { g[5] += b * .9; g[7] += b * .9; } }
  if (M && o.at < M.wind && o.at > M.wind - 14) { const z = Math.sin(o.at * 2.4) * .9; g[4] += z; g[5] += z * .6; } if (o.dying) { g[3] += .3; g[0] += Math.sin(tick * 1.9) * (1 - o.dying / DYING) * 1.6; } return [g, k];
}
function poseSmith(o) { const [g, k] = smithGoal(o); if (!o.body || o.body.length !== g.length) o.body = g; else if (o.posed !== tick) { o.body = o.body.map((v, i) => v + (g[i] - v) * k); } o.posed = tick; return o.body; }
function ik(x0, y0, x1, y1, a, b, s) { const dx = x1 - x0, dy = y1 - y0, d = clamp(Math.hypot(dx, dy), Math.abs(a - b) + .5, a + b - .1), t = Math.atan2(dy, dx), c = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)); return [x0 + Math.cos(t + c * s) * a, y0 + Math.sin(t + c * s) * a, x0 + Math.cos(t) * d, y0 + Math.sin(t) * d]; }
// 뼈 하나를 감싼 쇠판. (0,0)에서 아래로 뻗는 모양을 그 방향으로 돌려 그린다
function shell(q, x0, y0, x1, y1, f) { q.save(); q.translate(x0, y0); q.rotate(Math.atan2(y1 - y0, x1 - x0) - 1.5708); f(Math.hypot(x1 - x0, y1 - y0)); q.restore(); }
const STEELS = [['#4c5268', '#20222f', '#0b0b12'], ['#a7b0c8', '#474d64', '#15161f']]; // 뒤쪽 팔다리, 앞쪽 팔다리
const poly = a => 'M' + a.map(v => v.map(n => Math.round(n * 100) / 100).join(' ')).join('L');
function legOf(p, q, hx, hy, fx, fy, c, F, fire, bare, beast) {
  const [kx, ky, ex, ey] = ik(hx, hy, fx, fy - 5, 22, 21, beast ? 1 : -1), S = STEELS[c];
  shell(q, hx, hy, kx, ky, L => { p.ln('#05060a', 4.4, `M0 0V${L}`).ln(bare ? '#2a1a1c' : '#23252f', 3, `M0 0V${L}`); if (bare) p.ln(`rgba(${F},${.3 + fire * .5})`, .9, `M.6 2V${L - 2}`); plate(p, p.lg(-5, 0, 5, 0, ...S), poly([[-4.6, -2], [4.4, -3], [5.6, L * .42], [3, L * .82], [-2.6, L * .8], [-5.4, L * .4]]), poly([[4, -2.6], [5.2, L * .42], [2.8, L * .8]])); p.ln('#05060a', .5, `M-4.8 ${L * .26}L5 ${L * .2}M-4.6 ${L * .5}L4.6 ${L * .46}`); });
  shell(q, kx, ky, ex, ey, L => { p.ln('#05060a', 4, `M0 0V${L}`).ln('#3a3f52', 2.4, `M0 0V${L}`).ln('#c9d2e6', .7, `M-2.4 1V${L * .7}`); plate(p, p.lg(-5, 0, 5, 0, ...S), poly([[-3, -4.4], [2, -6.4], [5, -1], [4.2, L * .5], [2.2, L + 1], [-2.6, L + 1], [-4.2, L * .4]]), poly([[2, -6], [4.7, -1], [3.9, L * .5], [2, L]])); p.ln('#05060a', .5, `M-3.8 ${L * .34}L4.4 ${L * .26}M-3.2 ${L * .66}L3.6 ${L * .6}`); });
  p.el('#05060a', kx, ky, 3.2).el(S[0], kx, ky, 2.2).el('#0b0b12', kx, ky, .9); q.save(); q.translate(ex, ey + 5); plate(p, p.lg(0, -6, 0, 0, ...S), 'M-5 0L-4.4 -4.6L1 -6.8L5.4 -4L13.4 -.6L13 0', 'M-4 -4.4L1 -6.4L5.2 -3.7L12.6 -.7'); p.ln('#05060a', .5, 'M4.4 -4L3.6 0M8 -2.6L7.6 0'); q.restore();
}
function armOf(p, q, sx, sy, hx, hy, c, F, fire, claw, bare) {
  const [ex, ey, gx, gy] = ik(sx, sy, hx, hy, 21, 23, claw ? -1 : 1), S = STEELS[c];
  shell(q, sx, sy, ex, ey, L => { p.ln('#05060a', 4.2, `M0 0V${L}`).ln('#23252f', 2.8, `M0 0V${L}`); if (bare) p.ln(`rgba(${F},${.35 + fire * .55})`, 1, `M-.4 2V${L}`); plate(p, p.lg(-4, 0, 4, 0, ...S), poly([[-3.4, 1], [3.6, 0], [4, L * .5], [2.4, L * .84], [-2.4, L * .84], [-3.8, L * .5]]), poly([[-3.1, 1.2], [-3.5, L * .5], [-2.2, L * .8]])); });
  shell(q, ex, ey, gx, gy, L => { p.ln('#05060a', 4.2, `M0 0V${L}`).ln('#3a3f52', 2.6, `M0 0V${L}`); plate(p, p.lg(-5, 0, 5, 0, ...S), poly([[-2.6, -5], [3.4, -2], [5.2, L * .4], [3.4, L * .92], [-3.4, L * .92], [-4.8, L * .36]]), poly([[-2.4, -4.6], [-4.4, L * .36], [-3.1, L * .9]])); p.ln('#05060a', .5, `M-4.4 ${L * .3}L4.8 ${L * .36}M-4 ${L * .56}L4.6 ${L * .6}`); if (claw) { for (const [u, h] of [[-3, 9], [-.6, 11.4], [1.8, 11], [4, 8.6]]) p.sh('#05060a', poly([[u - 1.3, L - 1], [u + .4 - u * .2, L + h + .8], [u + 1.5, L - 1]]) + 'Z').sh(p.lg(0, L, 0, L + h, '#59627c', '#e8eefa'), poly([[u - .9, L - .6], [u + .4 - u * .2, L + h], [u + 1.1, L - .6]]) + 'Z'); } else plate(p, p.lg(-4, 0, 4, 0, ...S), poly([[-3.4, L - 2], [3.4, L - 2], [3.8, L + 2.4], [1, L + 4.4], [-3, L + 3.6]])); });
  p.el('#05060a', ex, ey, 3).el(S[0], ex, ey, 2).el('#0b0b12', ex, ey, .8); return [gx, gy];
}
// 어깨에서 흘러내린 넝마. 3국면에는 끝이 불탄다
function tatters(p, q, sx, sy, hx, hy, form, wind, F) {
  const n = 9, L = form === 2 ? 26 : 62, top = [], tip = []; for (let k = 0; k <= n; k++) { const u = k / n, x = sx + 6 - u * (form === 2 ? 40 : 22), y = sy - 3 + (hy - sy) * (form === 2 ? u * .9 : 0) + u * 2, s = Math.sin(tick * .07 + k * 1.1) * (2 + wind), len = L * (.62 + .38 * Math.abs(Math.sin(k * 2.7 + 1))) * (k & 1 ? 1 : .74); top.push([x, y]); tip.push([x - 7 - u * 14 - wind * (3 + u * 5) + s, Math.min(-1.5, y + len - wind * 3 * u)]); }
  const d = [...top, ...tip.reverse().flatMap((v, k, a) => { const b = a[k + 1]; return b ? [v, [(v[0] + b[0]) / 2 + 1, (v[1] + b[1]) / 2 - L * .16]] : [v]; })]; const cloth = new Path2D(poly(d) + 'Z'), folds = new Path2D(); p.ln('#05060a', 1, cloth).sh(form > 2 ? p.lg(0, sy, 0, sy + 66, '#1a0c10', '#3a0f12', '#a8300e', '#ffb03c') : p.lg(0, sy, 0, sy + 64, '#5a1c20', '#34101a', '#150810'), cloth); for (let k = 1; k < n; k += 2) { folds.moveTo(top[k][0], top[k][1] + 2); folds.quadraticCurveTo(top[k][0] - 5, (top[k][1] + tip[n - k][1]) / 2, tip[n - k][0], tip[n - k][1] - 5); } p.ln('rgba(0,0,0,.45)', .8, folds); if (form > 2) for (const v of tip) if (v) aura(p, q, v[0], v[1], 7, F, .3);
}
// 망치: 녹이다 만 종을 통째로 쇠테에 물렸다
function maul(p, q, x, y, a, hot, F) {
  q.save(); q.translate(x, y); q.rotate(a); p.bx('#05060a', -19, -2, 72, 4, 1).bx(p.lg(0, -1.5, 0, 1.5, '#a7b0c8', '#4c5268', '#15161f'), -18.4, -1.4, 71, 2.8, .8); for (const u of [-12, -5, 8, 15, 22, 29]) p.bx('#0b0b12', u, -1.8, 1.4, 3.6); plate(p, p.lg(0, -3, 0, 3, ...STEELS[1]), 'M-18 -2.6L-26 0L-18 2.6');
  const dir = Math.cos(a) < 0 ? -1 : 1; q.translate(52, 0); q.scale(1, dir); plate(p, p.lg(0, -20, 0, 20, '#59627c', '#1c1e2a', '#0b0b12'), 'M-10 -13L-7 -17H9L12 -13V12L9 15H-7L-10 11', 'M-9.6 -13L-6.8 -16.6H8.8L11.6 -13'); p.sh(p.lg(-8, 0, 10, 0, ...BELL), 'M-6.6 13.6Q-5 6 -4.6 -4Q-4 -13.4 1 -13.8Q6 -13.4 6.6 -4Q7 6 8.6 13.6Z').ln('#2c180c', .6, 'M-4.8 -1Q1 1 6.8 -1M-6 9Q1 11.4 8 9').ln('rgba(255,250,220,.8)', .7, 'M-2.4 -10Q-3 0 -4.4 10').ln('#05060a', 1.6, 'M-10 -6H12M-10 5H12').ln('#8d99b6', .7, 'M-10 -6.3H12M-10 4.7H12');
  plate(p, p.lg(0, 14, 0, 23, hot > .3 ? '#ff7a24' : '#4c5268', hot > .3 ? '#fff4c0' : '#15161f'), 'M-11 14H13L15 22H-13'); for (const u of [-6, 1, 8]) plate(p, '#20222f', `M${u - 2.4} -17L${u - 3} -23H${u + 3}L${u + 2.4} -17`); if (hot > .05) { aura(p, q, 1, 20, 26, F, hot * .8); aura(p, q, 1, -24, 14 + Math.sin(tick * 1.1) * 2, F, hot * .8); } p.ln(`rgba(${F},${.3 + hot * .7})`, .8 + hot, 'M1 -8L-1.4 -2L2.6 2L-.6 8'); q.restore();
}
// 가슴에서 뽑은 칼: 식지 않은 쇳물
function brand(p, q, x, y, a, hot, F, len = 74) {
  q.save(); q.translate(x, y); q.rotate(a); const w = u => Math.sin(tick * .5 + u) * .5; aura(p, q, len * .5, 0, len * .5, F, .28 + hot * .25); p.ln('#2a0804', 9, `M6 0L${len - 4} 0`).sh(p.lg(4, 0, len, 0, '#ff6a1c', '#ffb43c', '#fff6cc'), `M5 -3.4L${len * .3} ${-4.2 + w(1)}L${len * .62} ${-3.4 + w(2)}L${len} 0L${len * .66} ${3.6 + w(3)}L${len * .32} ${4.4 + w(4)}L5 3.4Z`).sh('#fffdf0', `M8 -1.1L${len * .7} -1L${len * .93} 0L${len * .7} 1L8 1.1Z`); for (const u of [.24, .46, .66]) p.sh('rgba(60,10,4,.7)', `M${len * u} -4L${len * u + 3} -1.6L${len * u + 6} -3.8Z`);
  p.bx('#05060a', -12, -1.8, 18, 3.6, 1).bx('#4c5268', -11.4, -1.2, 17, 2.4, .8); plate(p, p.lg(0, -8, 0, 8, ...BELL), 'M3 -8.4L7.6 -5L6 0L7.6 5L3 8.4L2 0'); q.restore();
}
// 몸 전체. 원점은 발밑 가운데이고 오른쪽을 본다
function giant(p, q, b, o) {
  const [hx, hy, ln, hd, ax, ay, bx, by, cx, cy, dx, dy, wa, op] = b, form = o.form, fire = o.fire == null ? .8 : o.fire, F = form > 2 ? '255,210,130' : '255,136,50', hum = .5 + Math.sin(tick * .15) * .5, T = form === 2 ? 34 : 27, ux = Math.sin(ln), uy = -Math.cos(ln), sx = hx + ux * T, sy = hy + uy * T, bare = form > 1, wind = Math.min(3, o.wind || 0), beast = form === 2;
  const nx = sx + ux * (beast ? 8 : 5) + (beast ? 4 : 3), ny = sy + uy * 5 - (beast ? 0 : 6);
  tatters(p, q, sx, sy, hx, hy, form, wind, F); legOf(p, q, hx - 4, hy, dx, dy, 0, F, fire, bare, beast);
  const grip = !beast && !o.sleep; let far = [bx, by]; if (form === 1 && grip) far = [ax - Math.cos(wa) * 15, ay - Math.sin(wa) * 15]; armOf(p, q, sx - 8, sy + 3, far[0], far[1], 0, F, fire, beast, bare);
  legOf(p, q, hx + 4, hy, cx, cy, 1, F, fire, bare, beast);
  // 몸통은 골반에서 어깨로 뻗은 축을 따라 그린다
  q.save(); q.translate(hx, hy); q.rotate(ln); const t = T;
  if (beast) for (let k = 0; k < 6; k++) { const y = -4 - k * 6, h = [9, 13, 17, 18, 14, 9][k]; plate(p, p.lg(-8 - h, 0, -4, 0, '#fff0b8', '#ff8a30', '#5a1c10', '#15161f'), poly([[-6, y + 3], [-9 - h, y - 5 - k * .6], [-6, y - 4]])); aura(p, q, -10 - h * .5, y - 2, 6, F, fire * .4); }
  p.sh('#07070c', poly([[-6, 2], [6, 2], [7, -t * .5], [-7, -t * .5]]) + 'Z'); for (let k = 0; k < 4; k++) { const y = -1 - k * t * .13; plate(p, p.lg(-7, 0, 7, 0, ...STEELS[1]), poly([[-6.4 + k * .3, y + 1.4], [6.6 - k * .2, y + .6], [6.8, y - 2.2], [-6.4, y - 1.6]])); if (bare) p.ln(`rgba(${F},${.3 + fire * .5})`, .5, `M-5.6 ${y + 1.8}L6 ${y + 1.1}`); }
  // 골반 갑옷과 허리에 매단 작은 종들
  plate(p, p.lg(0, -2, 0, 11, ...STEELS[1]), poly([[-8, -1.6], [8, -2.4], [9.4, 4], [5, 11.6], [1.6, 5], [-3.4, 11], [-9.4, 5]]), poly([[-7.6, -1.2], [7.8, -2], [9, 4]])); if (!beast) for (const [x, l] of [[-6, 9], [-1.6, 13], [6.6, 10]]) { const s = Math.sin(tick * .08 + x) * 1.4 - wind; p.ln('#8d99b6', .5, `M${x} 1L${x + s} ${l}`).sh(p.lg(x + s - 2, 0, x + s + 2, 0, ...BELL), `M${x + s - 2.4} ${l + 4.4}Q${x + s - 1.4} ${l + 2} ${x + s - 1} ${l}H${x + s + 1}Q${x + s + 1.4} ${l + 2} ${x + s + 2.4} ${l + 4.4}Z`); }
  const y0 = -t * .46, y1 = -t - 5; plate(p, p.lg(-13, 0, 14, 0, '#2a2d3c', bare ? '#2c2026' : '#5d667f', '#15161f'), poly([[-6, y0 + 2], [-12.6, -t * .8], [-11, y1], [2, y1 - 2.4], [11, y1 + 1], [13.6, -t * .78], [7, y0 + 1]]), poly([[2, y1 - 2], [10.6, y1 + 1.2], [13.1, -t * .78], [6.8, y0 + 1]]));
  const mx = 3.4, my = -t * .79; if (bare) { // 드러난 화로: 갈비 사이로 쇳물이 돈다
    p.sh('#0a0406', poly([[-4, y0], [-6.4, my], [-3, y1 + 1.6], [6, y1 + 1.4], [10.6, my], [6.4, y0]]) + 'Z').el(p.rg(mx, my + 1, 10, ...(form > 2 ? ['#ffffff', '#fff0b0', '#ff9a34', '#7a1c0c'] : MOLTEN)), mx, my + 1.4, 7, 8.4); q.save(); q.globalAlpha = (1 - fire) * .8; p.el('#0a0406', mx, my + 1.4, 7, 8.4); q.restore(); for (let k = 0; k < 4; k++) { const y = my - 6 + k * 4.4; p.ln('#05060a', 2, `M-5.6 ${y + 1}Q${mx + 1} ${y + 4.4} 10.4 ${y - .6}`).ln('#8d99b6', .9, `M-5.4 ${y + .7}Q${mx + 1} ${y + 4} 10.2 ${y - .9}`); } if (op > .8 && form > 2 && o.heart !== false) { p.el('#fffdf0', mx, my + 1, 3.4 + hum); }
  } else { plate(p, p.lg(-8, 0, 13, 0, '#a7b0c8', '#5d667f', '#20222f'), poly([[-7.4, y0 - 1], [-9.6, -t * .84], [-6, y1 + .4], [2, y1 - 1.4], [9.6, y1 + 1.4], [12.4, -t * .8], [6.4, y0]]), poly([[2, y1 - 1], [9.2, y1 + 1.7], [11.9, -t * .8]])); p.ln('#05060a', .7, `M2 ${y1 - 1}L3.4 ${y0}M-9 ${-t * .84}L3 ${my + 5}L12 ${-t * .78}`).ln('#c08a48', .6, `M-7 ${y0 - 2.4}L6.2 ${y0 - 1.6}`); for (const u of [-2.4, 0, 2.4]) p.sh('#05060a', poly([[mx + u - .8, my - 5], [mx + u + .7, my - 5.2], [mx + u + .9, my + 3], [mx + u - .6, my + 3.2]]) + 'Z').ln(`rgba(${F},${.3 + fire * .7})`, .8, `M${mx + u} ${my - 4.2}L${mx + u + .1} ${my + 2.2}`); if (o.tears) p.ln('#ffb050', .7, `M9 ${y1 + 3}L5 ${my}L8 ${my + 4}L3 ${y0 - 1}`); }
  aura(p, q, mx, my, (bare ? 26 : 15) + hum * 3 + op * 5, F, fire * (bare ? .6 : .4) + op * .12); q.restore();
  // 뒤 어깨, 머리, 앞팔, 앞 어깨 순서로 겹친다
  if (!beast) spaulder(p, q, sx - 9, sy + 1, ln, -1, bare);
  if (o.sleep) { p.sh(p.lg(8, 0, 30, 0, ...BELL), 'M8 -9Q11.4 -15 12 -23Q13 -33 19.4 -33.4Q26 -33 27 -23Q27.6 -15 31 -9Z').ln('#2c180c', .7, 'M12 -20Q19.4 -18 27 -20M9.6 -12Q19.4 -9.4 29.4 -12').ln('rgba(255,250,220,.7)', .9, 'M15 -29Q13.4 -20 11.6 -13').el('#2c180c', 19.4, -8.6, 2.6); }
  helm(p, q, nx, ny, ln * (beast ? .9 : .45) + hd, form, o.dim ? 0 : 1, op, F, hum);
  if (form === 1 && !o.sleep) maul(p, q, ax, ay, wa, o.hot || 0, F); if (form === 1 && o.sleep) maul(p, q, -34, -4, 3.02, 0, F); if (form > 2 && !o.noblade) brand(p, q, ax, ay, wa, o.hot || 0, F);
  armOf(p, q, sx + 7, sy + 3, ax, ay, 1, F, fire, beast, bare); if (!o.tears) spaulder(p, q, sx + 3, sy + 2, ln, 1, false); else { p.el('#05060a', sx + 7, sy + 2, 5).el('#5d667f', sx + 7, sy + 2, 3.8).el('#15161f', sx + 7, sy + 2, 2.3).el(`rgba(${F},${.4 + fire * .5})`, sx + 7, sy + 2, 1.2); }
}
function spaulder(p, q, x, y, a, s, bare) {
  const S = STEELS[s > 0 ? 1 : 0]; q.save(); q.translate(x, y); q.rotate(a * .6 - (s > 0 ? .12 : .3)); q.scale(.8, .84); for (let k = 2; k >= 0; k--) plate(p, p.lg(0, -10 + k * 5, 0, 4 + k * 5, ...S), poly([[-7.4 + k * .8, 1 + k * 5.4], [-8.4 + k, -5 + k * 5], [-3, -10.6 + k * 5], [4, -10 + k * 5], [8.6 - k * .6, -4 + k * 5], [8 - k, 2.4 + k * 5]]), poly([[-8 + k, -5 + k * 5], [-2.8, -10.2 + k * 5], [3.8, -9.6 + k * 5], [8.2 - k * .6, -4 + k * 5]]));
  if (!bare) for (const [u, h] of s > 0 ? [[-5, 6]] : [[-3.6, 9], [1.4, 12.6]]) plate(p, p.lg(0, -10 - h, 0, -8, '#dfe6f6', '#2a2d3c'), poly([[u - 1.8, -8.4], [u - 3.4, -9 - h], [u + 2, -9]])); rivets(p, '#c9d2e6', .4, -5, -3, 5.4, -3); q.restore();
}
function helm(p, q, x, y, a, form, awake, op, F, hum) {
  q.save(); q.translate(x, y); q.rotate(a); p.sh('#0a0a10', 'M-4 5L4 6L4.6 -2L-4 -2Z'); const jaw = form === 2 ? op * 5 : 0;
  for (const [r, h, u] of [[-.8, 8, -5], [-.42, 12, -2.6], [-.02, 14.5, .6], [.4, 9.5, 3.6]]) { if (form > 1 && (u === .6 || form > 2 && u > 0)) continue; q.save(); q.translate(u, -11); q.rotate(r); plate(p, p.lg(0, -h, 0, 0, ...BELL), poly([[-1.8, 2], [-1.5, -h * .55], [.6, -h], [1.6, -h * .5], [1.9, 2]]), poly([[-1.3, -h * .5], [.5, -h + .6]])); q.restore(); }
  if (jaw > .4) { p.sh(p.lg(0, -2, 0, 8, '#fff0b0', '#f0521c', '#2a0804'), poly([[0, -2], [10, -3.6], [9, 3 + jaw], [1, 6 + jaw]]) + 'Z'); for (const u of [2.6, 5, 7.4]) p.sh('#e8eefa', poly([[u - .8, -3], [u, 1.4], [u + .8, -3.2]]) + 'Z'); aura(p, q, 6, 1, 14, F, .7); }
  plate(p, p.lg(-6, 0, 9, 0, '#2a2d3c', '#5d667f', '#20222f'), poly([[-1, 0 + jaw], [9.4, -1.6 + jaw * 1.2], [7.6, 5 + jaw], [2.6, 9 + jaw], [-3.4, 5 + jaw * .5]]), poly([[9, -1.4 + jaw * 1.2], [7.3, 4.8 + jaw], [2.5, 8.6 + jaw]]));
  plate(p, p.lg(-7, 0, 10, 0, '#20222f', '#8d99b6', '#3a4056'), poly([[-6.4, 3], [-7.4, -5], [-4, -11.6], [2.4, -13], [7.8, -9.4], [10.6, -3.4], [10.2, -.8], [1, .8]]), poly([[-7, -5], [-3.8, -11.2], [2.4, -12.6], [7.5, -9.1], [10.2, -3.4]])); p.ln('#05060a', .7, 'M3.2 -12.8L4.8 -6.8M-6.8 -2L-1 -1.4').ln('#c08a48', .6, 'M-3.4 -11.6L-1.6 -6').sh('#030306', 'M-1.8 -6.6L4.6 -5.6L10.4 -6L10 -3.2L4.6 -2.4L-1 -4Z'); for (const u of [2.6, 4.4, 6.2]) p.ln('#05060a', .55, `M${u} ${1.6 + jaw}L${u - .2} ${5.4 + jaw}`);
  if (awake) { const c = form > 2 ? '#fff2c4' : '#ff7a24'; p.sh(c, 'M1 -5.4L4.6 -4.8L9.6 -5.2L9.2 -4L4.6 -3.4L1.6 -4.2Z').sh('#fffdf0', 'M4 -4.7L8.6 -4.9L8.2 -4.2L4.4 -3.9Z'); aura(p, q, 6, -4.4, 12, F, .75 + hum * .25); } else p.ln('rgba(255,96,36,.25)', .5, 'M1 -4.8L9 -4.6'); q.restore();
}
bake('smith', 62, 62, 3, (p, q) => { q.translate(26, 61); q.scale(.58, .58); giant(p, q, STAND.idle3, { form: 3, tears: 2, fire: 1 }); });
function weaponTip(b, form) { return form === 1 ? 66 : form > 2 ? 74 : 0; }
function drawSmith(ox, oy) {
  const o = smith; if (!o.on) return; const x = o.x + SMW / 2 - ox, y = o.y + SMH - oy; if (x < -150 || y < -20 || x > VW + 150 || y > VH + 170) return; const sleep = o.state === 'sleep', M = TECH[o.act], hot = M ? o.at >= M.wind ? 1 : Math.min(1, o.at / M.wind) : o.stuck > 0 ? Math.min(1, o.stuck / 60) * .5 : 0, b = poseSmith(o);
  const fire = sleep ? .16 + Math.sin(tick * .04) * .1 : o.dying ? o.dying < 56 ? 1 : .15 + Math.sin(tick * .3) * .1 : o.kneel || o.stun ? .55 + throb() * .45 : .75 + hot * .25, how = { form: o.phase, tears: o.tears, sleep, fire, hot, wind: Math.abs(o.vx) * .8 + (o.ground ? 0 : 1.6), dim: sleep || o.dying > 0 && o.dying > 56 || o.stun > 0 || o.kneel > 0, noblade: o.next > 0 };
  // 휘두른 자국
  const reach = weaponTip(b, o.phase), tr = o.trail || (o.trail = []); if (o.trailAt !== tick) { o.trailAt = tick; tr.push(reach ? [b[4], b[5], b[4] + Math.cos(b[12]) * reach, b[5] + Math.sin(b[12]) * reach] : [b[4] - 6, b[5] - 14, b[4] + 8, b[5] + 4]); if (tr.length > 9) tr.shift(); }
  vg.save(); vg.beginPath(); vg.rect(-300, -300, VW + 600, y + 300.6); vg.clip(); vg.translate(x, y); vg.scale(o.face * TALL, TALL); if (M && M.hit && o.at >= M.wind && o.at < M.wind + 12) { vg.save(); vg.globalCompositeOperation = 'lighter'; for (let k = 1; k < tr.length; k++) { const a = tr[k - 1], c = tr[k], u = k / tr.length; vg.fillStyle = `rgba(255,${120 + u * 110 | 0},${40 + u * 90 | 0},${u * u * .6})`; vg.beginPath(); vg.moveTo(a[0] + (a[2] - a[0]) * .45, a[1] + (a[3] - a[1]) * .45); vg.lineTo(a[2], a[3]); vg.lineTo(c[2], c[3]); vg.lineTo(c[0] + (c[2] - c[0]) * .45, c[1] + (c[3] - c[1]) * .45); vg.fill(); } vg.restore(); }
  if (RUNS[o.act] && o.at >= M.wind) for (let k = 3; k > 0; k--) { vg.save(); vg.globalAlpha = .1 * (4 - k); vg.translate(-k * 11, 0); giant(brush, vg, b, how); vg.restore(); }
  giant(brush, vg, b, how); if (o.hit > 3) { vg.save(); vg.globalCompositeOperation = 'lighter'; vg.globalAlpha = .7; giant(brush, vg, b, how); vg.restore(); } vg.restore();
  if (M && o.at === Math.max(1, M.wind - 16)) ring({ x: o.x + SMW / 2 + o.face * b[4] * TALL, y: o.y + SMH + b[5] * TALL, r: 22, t: 6, c: '#fff6cc' });
  if (sleep && tick % 80 < 55) { const u = tick % 80 / 55; snore(x + o.face * 28 + u * 5, y - 80 - u * 12, u); }
}
