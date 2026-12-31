'use strict';
// ---------- 오르구: 도시의 마지막 종과 그 메아리를 삼킨 잠수부 ----------
// 1 등불: 등불을 건 갈고리 장대를 휘두르고 배의 아가리로 빨아들인다. 2 어둠: 등불을 잃고 네 발로 소리를 쫓으며 바닥 밑으로 잠긴다. 3 종: 닻을 뽑아 들고 삼킨 종을 울린다
const DIVE = 96, BREACH = 134, CAST = { out: 14, hold: 24, all: 46, reach: 200 };
const DEEDS = {
  poke: { wind: 28, link: 19, live: 5, rest: 35, dmg: 1, step: 2.4, part: 'butt' }, sweep: { wind: 46, link: 30, live: 9, rest: 52, arc: -1, dmg: 1, step: 3 }, rise: { wind: 36, link: 24, live: 8, rest: 49, arc: -1, dmg: 1, step: 2.4, lift: 1.6 },
  slam: { wind: 50, link: 35, live: 6, rest: 72, arc: 1, dmg: 2, step: 2.4, surge: 1 }, stomp: { wind: 28, link: 22, live: 4, rest: 39, dmg: 1, part: 'foot', surge: 1 }, leap: { wind: 36, link: 30, rest: 69 }, gulp: { wind: 38, link: 30, live: 72, rest: 64 },
  claw: { wind: 25, link: 15, live: 6, rest: 42, dmg: 1, step: 4.2, part: 'claw' }, claw2: { wind: 23, link: 14, live: 6, rest: 45, dmg: 1, step: 4.4, part: 'claw' }, pounce: { wind: 26, link: 19, rest: 49 }, maw: { wind: 32, link: 25, rest: 55 }, spout: { wind: 42, link: 34, live: 6, rest: 54, jets: 7 }, dive: { wind: 28, link: 24, live: 999, rest: 0 }, breach: { wind: 0, link: 0, rest: 62 }, back: { wind: 8, link: 8, rest: 0 },
  swing: { wind: 31, link: 18, live: 7, rest: 45, arc: -1, dmg: 1, step: 3.6 }, heave: { wind: 26, link: 16, live: 7, rest: 45, arc: -1, dmg: 1, step: 2.8, lift: 1.6 }, sink: { wind: 42, link: 28, live: 6, rest: 66, arc: 1, dmg: 2, step: 2.8, surge: 1, jets: 5 }, cast: { wind: 31, link: 23, live: CAST.all, rest: 50 }, knell: { wind: 44, link: 36, live: 62, rest: 57 }
};
const HAULS = [null, [
  [['poke', 'sweep'], ['stomp', 'slam~'], ['gulp'], ['poke', 'rise', 'sweep~', 'slam']], [['sweep', 'rise'], ['slam~', 'rise'], ['gulp', 'sweep'], ['sweep', 'slam'], ['rise', 'sweep', 'slam~']], [['leap', 'sweep~'], ['gulp', 'leap~'], ['leap', 'rise', 'slam~']]
], [
  [['claw', 'claw2', 'claw~'], ['claw', 'claw2~', 'claw', 'claw2'], ['back', 'maw~', 'claw2'], ['dive']], [['pounce', 'claw', 'claw2~'], ['claw~', 'claw2', 'claw'], ['spout', 'maw'], ['dive']], [['dive'], ['maw', 'claw~', 'claw2'], ['pounce', 'pounce~', 'claw2']]
], [
  [['swing', 'heave', 'sink~'], ['heave', 'swing'], ['stomp', 'knell'], ['swing', 'swing~', 'heave', 'sink']], [['swing', 'heave~', 'sink'], ['cast', 'heave~', 'swing'], ['knell', 'cast'], ['sink~', 'swing', 'heave']], [['cast', 'cast~', 'leap'], ['dive'], ['cast', 'leap~', 'swing'], ['knell', 'leap~']]
]];
// 바르단보다 깊이 웅크리고 팔이 길다. 이름이 같은 동작은 그 자세를 낮춰 쓴다
const HUNCH = (() => {
  const S = {}; for (const id of ['slamA', 'slamB', 'sweepA', 'sweepB', 'riseA', 'riseB', 'pokeA', 'pokeB', 'stompA', 'stompB', 'crouch', 'air', 'rest1', 'fallA', 'fallB']) { const a = STAND[id].slice(); a[1] *= .88; a[2] += .16; a[3] -= .06; a[8] *= 1.12; a[10] *= 1.15; a[13] *= .6; S[id] = a; } return Object.assign(S, {
    idle1: [-6, -38, .42, .08, 25, -42, 14, -30, 17, 0, -18, 0, -1.28, .1], sleep: [-10, -19, .72, .45, 23, -34, 8, -18, 24, 0, -30, 0, -1.34, 0], reel: [-8, -22, .72, .5, 28, -26, 12, -16, 21, 0, -30, 0, .1, .5], gulpA: [-13, -34, .06, -.1, -14, -58, -20, -40, 15, 0, -26, 0, -1.72, .5], gulpB: [3, -30, .36, -.24, -14, -50, -22, -34, 26, 0, -24, 0, -1.9, 1.3],
    idle2: [-14, -34, .86, -.34, 36, 0, 18, 0, -3, 0, -27, 0, 0, .3], clawA: [-19, -36, .56, -.2, 0, -86, 14, 0, -6, 0, -29, 0, 0, .5], clawB: [1, -29, 1.04, -.36, 56, -4, 16, 0, 5, 0, -27, 0, 0, .9], swipeA: [-17, -30, .82, -.2, -6, -16, 20, 0, -5, 0, -29, 0, 0, .4], swipeB: [1, -36, .7, -.5, 56, -58, 18, 0, 6, 0, -25, 0, 0, 1], pounceA: [-21, -23, 1.04, -.5, 26, 0, 12, 0, -11, 0, -31, 0, 0, .5], pounceB: [-6, -42, .7, -.4, 46, -66, 32, -72, -19, -12, -31, -8, 0, 1.2], mawA: [-22, -30, .5, -.3, 24, 0, 6, 0, -8, 0, -33, 0, 0, .5], mawB: [-6, -34, .74, -.4, 42, -48, 30, -52, 2, 0, -27, 0, 0, 1.35], spoutA: [-18, -36, .6, -.5, 30, 0, 14, 0, -5, 0, -29, 0, 0, .4], spoutB: [-10, -28, 1.02, -.5, 44, 0, 28, 0, -3, 0, -28, 0, 0, 1.35], diveA: [-12, -22, 1.05, .3, 36, 0, 18, 0, 0, 0, -28, 0, 0, .3], back2: [-13, -30, .8, -.4, 36, -8, 22, -8, -4, -4, -26, -4, 0, .4], rest2: [-13, -25, 1.06, .1, 42, 0, 26, 0, -4, 0, -30, 0, 0, .75],
    idle3: [-3, -38, .4, .08, 8, -36, 24, -34, 15, 0, -18, 0, 2.74, .34], castA: [-14, -36, -.02, .1, -18, -60, 12, -44, 14, 0, -27, 0, 3.7, .4], castB: [9, -29, .74, .1, 46, -36, -12, -36, 30, 0, -28, 0, .1, .7], knellA: [-9, -29, .66, .3, 10, -34, 22, -28, 19, 0, -26, 0, 2.7, .2], knellB: [-6, -42, -.16, -.34, -8, -40, -26, -50, 19, 0, -24, 0, 2.6, 1.35], rest3: [3, -30, .7, .34, 32, -28, -8, -24, 26, 0, -25, 0, .4, .8], reel3: [-9, -21, .3, .55, 26, -20, -20, -10, 22, 0, -30, 0, .12, 1.35]
  });
})();
const swayed = (o, x, y) => { const b = o.rig ? o.rig.p : HUNCH.idle1, [X, Y] = LEVIATHAN.on(b, x, y); return { x: o.x + TW / 2 + o.face * TALL * X, y: o.y + TH + TALL * Y }; }, mouthAt = () => swayed(foe, 24, -12);
const submerged = o => o.act !== 'dive' ? 0 : clamp((o.at - 6) / Math.max(1, o.wind - 6), 0, 1), castOut = o => { const n = o.act === 'cast' ? o.at - o.wind : 0; return n <= 0 || n >= CAST.all ? 0 : n < CAST.out ? 1 - (1 - n / CAST.out) ** 2 : n < CAST.hold ? 1 : 1 - (n - CAST.hold) / (CAST.all - CAST.hold); };
const ORGU = {
  by: 'glutton', rgb: '60,200,190', glow: '190,255,240', ring: '#8fd8c8', grit: WATER, tech: DEEDS, hops: { leap: [5.2, 1], pounce: [3.5, 1], breach: [4.7, 1], back: [2.3, 0] }, runs: { maw: 4.1 }, strings: HAULS, stand: HUNCH, far: /pounce|maw|cast|dive|leap/, pace: [0, .85, 1.8, 1.15], cool: [0, 10, 3, 4, 26, 14, 18],
  ways: { poke: ['pokeA', 'pokeB'], sweep: ['sweepA', 'sweepB'], rise: ['riseA', 'riseB'], slam: ['slamA', 'slamB'], stomp: ['stompA', 'stompB'], leap: ['crouch', 'air'], gulp: ['gulpA', 'gulpB'], claw: ['clawA', 'clawB'], claw2: ['swipeA', 'swipeB'], pounce: ['pounceA', 'pounceB'], maw: ['mawA', 'mawB'], spout: ['spoutA', 'spoutB'], dive: ['diveA', 'diveA'], breach: ['pounceA', 'pounceB'], swing: ['sweepA', 'sweepB'], heave: ['riseA', 'riseB'], sink: ['fallA', 'fallB'], cast: ['castA', 'castB'], knell: ['knellA', 'knellB'] },
  beats: { knell: [0, 28] }, tip: Object.fromEntries(['gulp', 'maw', 'spout', 'dive', 'knell'].map(id => [id, b => LEVIATHAN.on(b, 26, -12)])), turned: spit, die() {}, before: innards,
  // 등불을 잃은 뒤에는 앞이 보이지 않는다. 소리를 쫓고, 들리지 않으면 헤맨다
  blind: (o, near) => o.phase === 2 && near > 150, lost(o, cx, fy) { if (tick % 110 === 0 || !o.roam) o.roam = 60 + R() * (W - 120); return { x: o.roam, y: fy, home: true }; },
  arts: {
    gulp(o, n) { if (n === 1) sfx.hiss(4); suck(o, n); },
    // 바닥 밑으로 물결만 보이며 쫓아오다가, 멈춘 자리에서 솟구친다
    dive(o, n, cx, fy, begin) {
      if (n < DIVE) { const dx = P.dead || o.phase === 2 && noise < 3 && Math.abs(P.x + 3 - cx) > 120 ? 0 : P.x + 3 - cx; o.vx = clamp(dx * .07, -3, 3); if (Math.abs(dx) > 3) o.face = Math.sign(dx); if (n % 2 === 0) toss(cx + (R() - .5) * 40, fy - 1, (R() - .5) * 2, -1 - R() * 2, WATER, true); if (n % 22 === 0) { sfx.thud(); ring({ x: cx, y: fy, r: 40, t: 0, c: `rgb(${o.phase > 2 ? '255,190,90' : '255,90,80'})` }); quake(cx, 3); } }
      else { o.vx = 0; if (n === DIVE) { sfx.charge(.6); for (const u of [-44, -22, 0, 22, 44]) jets.push({ x: cx + u, y: fy, t: 40 + JET, by: 'glutton' }); } everyone(() => { P.shake = Math.max(P.shake, 2); }); if (n >= BREACH) { sfx.roar(); sfx.splat(); quake(cx, 12); smash(cx - 50, fy - 110, 100, 108); for (let k = 0; k < 80; k++) toss(cx + (R() - .5) * 70, fy - 4, (R() - .5) * 6, -2 - R() * 6, WATER, true); begin('breach', true); } } return true;
    },
    // 닻을 던졌다가 사슬로 끌어당긴다. 나갈 때와 돌아올 때 모두 맞는다
    cast(o, n, cx, fy) {
      const u = castOut(o), x = clamp(cx + o.face * (70 + CAST.reach * u), 14, W - 14), y = fy - 12; if (n === 0) { sfx.slam(.6); sfx.clank(); } if (n === CAST.out) { sfx.slam(1); quake(x, 7); puff(x, fy - 3, 18, .4); ring({ x, y: fy - 4, r: 46, t: 0, c: '#ffd27a' }); } if (n === CAST.hold) { o.struck = []; sfx.clank(); sfx.crack(2); } if (n > CAST.hold && n % 4 === 0) toss(x, fy - 2, -o.face * R() * 3, -R() * 2, STONE, true); smash(x - 16, y - 22, 32, 30);
      if (n > 1 && (n < CAST.out + 2 || n > CAST.hold)) everyone(() => { if (P.dead || o.struck.includes(P) || Math.abs(P.x + 3 - x) > 24 || P.y + 11 < fy - 34) return; if (evade()) { o.struck.push(P); return; } if (P.inv) return; o.struck.push(P); hurt(1, 'glutton'); P.vx = (n > CAST.hold ? -o.face : o.face) * 4; P.vy = -2.8; });
    },
    knell(o, n) { const { x, y } = mouthAt(); if (n === 0 || n === 28) tollAt(o, x, y, '255,206,120'); if (n === 44) { sfx.toll(); for (let k = 0; k < 7; k++) { const a = -.8 - k * .257; bolts.push({ x: x + Math.cos(a) * 20, y: y - 20 + Math.sin(a) * 14, vx: Math.cos(a) * 1.9, vy: Math.sin(a) * 1.9, t: 240, by: 'glutton' }); } } }
  },
  gap(o) { if (o.kneel > 0) return { o, id: 'deadbell', ...swayed(o, 6, -8) }; if (o.phase !== 1 || !o.stun) return null; const [x, y] = LEVIATHAN.hang(o.rig ? o.rig.p : HUNCH.reel, 72, 10); return { o, id: 'lantern', x: o.x + TW / 2 + o.face * TALL * x, y: Math.min(o.y + TH - 10, o.y + TH + TALL * y) }; }
}, foe = { on: false, belly: [], gut: 0, kin: ORGU };
function placeFoe() { foe.belly = []; foe.gut = foe.roam = 0; settle(foe); }
const rouse = () => rouseTitan(foe), hurtFoe = (...a) => batter(foe, ...a), noisy = b => b.clock || b.echo || OFFER[b.name];
const guarded = e => [smith, foe].some(o => o.on && o.state !== 'full' && Math.abs(o.x + TW / 2 - e.x) < 42 && Math.abs(o.y + TH - e.y) < 46);
// 배 속: 삼킨 것이 울리면 더듬는 손이 오르구에게 오고, 움켜쥔 손은 속까지 흔든다
function innards(o, cx, cy) {
  o.dive = submerged(o) > .6 ? 1 : 0; o.gut = o.belly.length ? o.belly.some(noisy) ? 2 : 1 : 0; const grab1 = !o.dive && o.state !== 'sleep' && palmHit(cx, cy, 28).find(q => !q.flee); if (grab1) { grab1.flee = 1; batter(o, 50, true, cx, cy); return true; }
  if (o.gut > 1) { const loud = o.belly.some(b => b.clock || b.echo); if (tick % (loud ? 8 : BEAT / 2) === 0) makeNoise(loud ? 3 : 6, cx, cy, 30); if (loud ? tick % 42 === 0 : tick % (BEAT / 2) === 0) { loud ? sfx.alarm() : sfx.beat(1); ring({ x: cx, y: cy, r: 60, t: 0, c: '#c4554a' }); } raid.rest = Math.min(raid.rest, 60); if (o.state === 'full') o.state = 'awake'; }
  if (o.state === 'full') { o.vy = Math.min(5, o.vy + .2); o.vx = 0; move(o, TW, TH, 5); return true; } return false;
}
function swallow(b) {
  foe.belly.push(b); sfx.bite(); sfx.slam(.4); const m1 = mouthAt(); ring({ x: m1.x, y: m1.y, r: 26, t: 0, c: '#8fd8c8' }); if (foe.act === 'gulp') foe.at = Math.max(foe.at, foe.wind + DEEDS.gulp.live - 8);
  // 보물을 셋 먹으면 배가 불러 잠들고, 문을 막지 않는다
  if (foe.phase === 1 && foe.belly.filter(b => !noisy(b)).length >= 3 && !foe.belly.some(noisy)) { Object.assign(foe, { state: 'full', act: '', at: 0, stuck: 0, string: [] }); sfx.toll(); }
}
const hurl = (b, x, y) => { Object.assign(b, { x: x - b.k.w / 2, y: y - b.k.h, vx: (R() - .5) * 4, vy: -2.5 - R(), moved: true, hit: 30, sell: 0, sale: false, thief: null }); if (!loot.includes(b)) loot.push(b); };
function burst() {
  const x = foe.x + TW / 2, y = foe.y + TH - 2; foe.on = false; dropReel('orgu', x - 26, y - 20); palms.forEach(q => { if (q.on) q.flee = 1; }); stop = 6; cue({ t: 90, x, y: y - 40, zoom: 1.4, slow: 3, bars: .09, dark: .5 }); P.flash = .4; P.shake = 14; sfx.roar(); sfx.splat(); sfx.boom(22); sfx.sell(); for (let k = 0; k < 4; k++) ring({ x, y: y - 40, r: 80 + k * 50, t: -k * 4, c: k & 1 ? '#fff2cc' : '#8fd8c8' }); note('glutton'); for (let k = 0; k < 5; k++) puff(x + (R() - .5) * 60, y - 20 - R() * 70, 32, .6);
  for (let k = 0; k < 260; k++) toss(x + (R() - .5) * 60, y - R() * 110, (R() - .5) * 8, -1 - R() * 6, k % 3 ? k & 1 ? WATER : STONE : GOLD, k % 3 > 0);
  for (const b of foe.belly) if (b.echo) continue; else if (b.clock) bombs.push({ x, y: y - 12, vx: 1.5, vy: -3, t: RING1 }); else hurl(b, x, y - 6); foe.belly = [];
  addLoot('sun', x, y); hurl(loot[loot.length - 1], x, y - 6); addGood(pickRelic(), x, y - 10, 0); heal(1); pop(x, y - 60, '+', '#cf5a4e', true);
}
function spit() { const { x, y } = mouthAt(); for (const b of foe.belly) if (!b.clock && !b.echo) hurl(b, x, y); foe.belly = []; }
function foeTorn(id) {
  const o = foe; note('glutton'); if (id === 'deadbell') { sfx.toll(); burst(); return; } Object.assign(o, { stun: 0, kneel: 0, stuck: 0, act: '', at: 0, goal: null, string: [], cd: 30, vx: 0, imp: 0, k: 0, phase: 2, hp: 100 }); turn(o, TW, TH, '#8fd8c8', spit);
}
// 아가리 앞의 것을 빨아들이다가 마지막에 이를 다문다
function suck(o, n) {
  const m1 = mouthAt(), last = n === DEEDS.gulp.live - 3, pull = (q, w, h, f) => { const dx = m1.x - q.x - w / 2, dy = m1.y - q.y - h / 2, d = Math.hypot(dx, dy) || 1; if (d > 190 || dx * o.face > 24) return 1e9; const k = f * (1.15 - d / 190); q.vx += dx / d * k; q.vy += dy / d * k - .04; return d; };
  for (let k = bombs.length - 1; k >= 0; k--) if (pull(bombs[k], 5, 5, .5) < 24) { bombs.splice(k, 1); swallow({ clock: true }); return; }
  for (let k = loot.length - 1; k >= 0; k--) { const t = loot[k]; if (t.price || t.relic || t.mate != null || SLOT[t.name] || t.k.mass > 4.5) continue; if (pull(t, t.k.w, t.k.h, .42) < 26) { for (const p of holders(t)) p.held = null; loot.splice(k, 1); swallow(t); return; } }
  for (const s of slimes) if (pull(s, 8, 6, .35) < 24) s.hp = 0; for (const b of bats) if (pull(b, 7, 5, .35) < 24) b.hp = 0; if (last) { sfx.bite(); sfx.slam(1); sfx.block(); quake(m1.x, 7); for (let k = 0; k < 14; k++) toss(m1.x, m1.y, o.face * R() * 3, (R() - .5) * 4, WATER, true); }
  everyone(() => { if (P.dead) return; const d = pull(P, 6, 11, P.climb || P.roll ? 0 : .15); if (o.struck.includes(P) || d > (last ? 50 : 20)) return; if (evade()) { o.struck.push(P); return; } if (P.inv) return; o.struck.push(P); hurt(last ? 2 : 1, 'glutton'); P.vx = o.face * 4.6; P.vy = -3; });
  if (tick % 2 === 0) { const a = o.face * (40 + R() * 120), b = (R() - .5) * 90; toss(m1.x + a, m1.y + b, -a * .07, -b * .07, SMOKE, true); }
}
function stepFoe() { stepTitan(foe); }

// ---------- 그림 ----------
bake('glutton', 62, 62, 3, (p, q) => COLOSSUS.draw(q, 25, 61, .46, 1, HUNCH.idle1, { body: LEVIATHAN, form: 1 }), 0, .4);
function drawFoe(ox, oy) {
  const o = foe; if (!o.on) return; const x = o.x + TW / 2 - ox, y = o.y + TH - oy, deep = submerged(o), out = castOut(o), c = o.phase > 2 ? '255,190,90' : '255,84,70';
  if (deep < 1) drawTitan(o, ox, oy, { body: LEVIATHAN, sink: deep * 128, gut: o.gut, sleep: o.state !== 'awake', noblade: out > 0, lamp: o.stun > 0 ? tick % 14 < 7 ? .9 : .25 : null }); else poseTitan(o);
  if (deep > .2) { const w = Math.sin(tick * .4); aura(brush, vg, x, y, 60 * deep, c, .3 + w * .1); vg.fillStyle = `rgba(${c},.55)`; vg.beginPath(); vg.ellipse(x, y, (54 + w * 5) * deep, 2.2, 0, 0, 7); vg.fill(); }
  if (deep >= 1) { vg.save(); vg.beginPath(); vg.rect(x - 120, y - 80, 240, 80.4); vg.clip(); for (const [u, h, s] of [[-46, 20, 0], [-22, 36, 1], [4, 46, 2], [28, 30, 3]]) { const X = x + u * o.face, T = y - h + Math.sin(tick * .3 + s) * 3, L = X - 15 * o.face; vg.fillStyle = '#080d11'; vg.beginPath(); vg.moveTo(X - 9 * o.face, y + 2); vg.quadraticCurveTo(L, y - h * .5, L, T); vg.quadraticCurveTo(X + 4 * o.face, y - h * .4, X + 9 * o.face, y + 2); vg.fill(); vg.strokeStyle = '#3fb8b0'; vg.lineWidth = .8; vg.stroke(); } vg.restore(); }
  if (out > 0 && o.rig) { // 던져진 닻과 팽팽한 사슬
    const b = o.rig.p, hx = x + o.face * b[4] * TALL, hy = y + b[5] * TALL, X = x + o.face * (70 + CAST.reach * out), Y = y - 12, RX = X - o.face * 110; vg.save(); vg.beginPath(); vg.rect(-300, -300, VW + 600, y + 300.4); vg.clip(); if ((RX - hx) * o.face > 4) { brush.seg('#05070a', 4.4, hx, hy, RX, Y).seg('#5a6a72', 1.4, hx, hy, RX, Y); const n = Math.ceil(Math.hypot(RX - hx, Y - hy) / 7); for (let k = 0; k <= n; k++) { const u = k / n; vg.strokeStyle = k & 1 ? '#1c262c' : '#6d7e86'; vg.lineWidth = 1.1; vg.beginPath(); vg.ellipse(hx + (RX - hx) * u, hy + (Y - hy) * u, 2.8, 1.8, 0, 0, 7); vg.stroke(); } } vg.translate(X - o.face * 78, Y); vg.scale(o.face * 1.1, 1.1); COLOSSUS.kit.put(vg, 'anchor', 0, 0, 0); COLOSSUS.kit.put(vg, 'anchor', 0, 0, 0, 1, 1); vg.restore();
  }
}
