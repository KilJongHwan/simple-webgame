'use strict';
// ---------- 바르단: 도시의 종을 모두 녹이고 마지막 하나는 차마 녹이지 못한 종지기 ----------
// 1 기사: 종으로 만든 망치를 끌고 다닌다. 2 짐승: 갑옷을 잃고 네 발로 달려든다. 3 검사: 제 가슴에서 쇳물의 칼을 뽑아 든다
const DYING = 150;
// wind 첫 동작의 예고, link 이어서 나올 때의 예고, live 휘두르는 동안, rest 연속기가 이 기술로 끝났을 때의 빈틈
// arc 는 무기가 도는 방향(1 위로 넘겨 앞으로, -1 아래나 앞에서 위로), step 은 휘두르며 내딛는 빠르기, lift 는 맞은 사람을 띄우는 정도
const TECH = {
  poke: { wind: 26, link: 18, live: 5, rest: 35, dmg: 1, step: 2.2, part: 'butt' }, sweep: { wind: 44, link: 28, live: 8, rest: 55, arc: -1, dmg: 1, step: 2.6 }, rise: { wind: 34, link: 22, live: 8, rest: 51, arc: -1, dmg: 1, step: 2.2, lift: 1.6 },
  slam: { wind: 48, link: 34, live: 6, rest: 74, arc: 1, dmg: 2, step: 2.4, surge: 1 }, stomp: { wind: 28, link: 22, live: 4, rest: 40, dmg: 1, part: 'foot', surge: 1 }, leap: { wind: 34, link: 28, rest: 69 }, charge: { wind: 40, link: 30, rest: 62 }, peal: { wind: 46, link: 40, live: 64, rest: 58 },
  claw: { wind: 26, link: 17, live: 6, rest: 42, dmg: 1, step: 4.4, part: 'claw' }, claw2: { wind: 24, link: 15, live: 6, rest: 48, dmg: 1, step: 4.6, part: 'claw' }, pounce: { wind: 26, link: 20, rest: 49 }, rush: { wind: 30, link: 24, rest: 55 }, breath: { wind: 40, link: 34, live: 6, rest: 58, jets: 7 }, back: { wind: 7, link: 7, rest: 0 },
  cut: { wind: 28, link: 17, live: 6, rest: 42, arc: -1, dmg: 1, step: 4 }, up: { wind: 24, link: 15, live: 6, rest: 44, arc: -1, dmg: 1, step: 3.4, lift: 1.6 }, fall: { wind: 36, link: 24, live: 5, rest: 63, arc: 1, dmg: 2, step: 3, surge: 1, jets: 5 }, thrust: { wind: 28, link: 20, rest: 51 }, meteor: { wind: 30, link: 26, rest: 65 }, crescent: { wind: 32, link: 24, live: 6, rest: 48, arc: -1, dmg: 1, step: 1.6, wave: 1 }
};
const HOPS = { leap: [5.4, 1], pounce: [3.6, 1], meteor: [5.9, 1], back: [2.3, 0] }, RUNS = { charge: 3.1, rush: 3.9, thrust: 6.2 };
// 거리마다 고르는 연속기. ~ 는 박자를 늦춘다. 두 번째부터는 상대가 닿을 만한 데 있을 때만 이어진다
const STRINGS = [null, [
  [['poke', 'sweep'], ['stomp', 'slam~'], ['sweep', 'rise'], ['poke', 'poke', 'rise', 'slam']], [['slam'], ['slam~'], ['sweep', 'rise', 'slam~'], ['sweep', 'slam'], ['slam', 'sweep', 'rise']], [['leap'], ['charge', 'sweep~'], ['leap', 'rise', 'slam~'], ['peal']]
], [
  [['claw', 'claw2'], ['claw', 'claw2~', 'claw'], ['back', 'pounce~'], ['claw', 'back', 'pounce', 'claw2']], [['pounce', 'claw'], ['rush', 'claw~'], ['claw~', 'claw2', 'claw', 'claw2~'], ['breath']], [['pounce', 'pounce', 'claw~'], ['rush', 'pounce~'], ['breath']]
], [
  [['cut', 'up', 'fall~'], ['back', 'thrust~'], ['up', 'cut'], ['cut', 'cut~', 'up', 'fall']], [['cut', 'fall'], ['thrust', 'up~'], ['fall~'], ['cut', 'up', 'cut~', 'thrust']], [['thrust', 'thrust~'], ['meteor', 'cut~'], ['crescent', 'crescent~', 'thrust'], ['meteor', 'up', 'fall~']]
]];
const STAND = {
  idle1: [-3, -43, .2, .05, 16, -44, -14, -36, 15, 0, -15, 0, 3.62, 0], sleep: [-8, -24, .5, .5, 17, -24, 8, -18, 20, 0, -26, 0, 2.96, 0], slamA: [-9, -41, -.2, -.1, -6, -72, -14, -76, 15, 0, -21, 0, 3.6, .3], slamB: [10, -30, .84, .2, 38, -30, 26, -32, 30, 0, -24, 0, .5, .6], sweepA: [-9, -34, -.05, .1, -20, -36, -22, -38, 14, 0, -24, 0, 2.86, .3], sweepB: [9, -31, .6, .1, 40, -26, 18, -24, 30, 0, -22, 0, -.12, .5], riseA: [4, -28, .74, .1, 32, -20, 18, -24, 26, 0, -22, 0, .34, .3], riseB: [2, -44, -.04, -.2, 22, -86, 10, -80, 22, 0, -20, 0, -2.2, .5], pokeA: [-8, -36, .1, 0, -8, -46, -20, -40, 14, 0, -22, 0, 3.3, .2], pokeB: [8, -33, .56, .1, 40, -46, 18, -44, 28, 0, -20, 0, 3.24, .5], stompA: [-8, -44, -.12, .2, 10, -58, -14, -40, 18, -30, -14, 0, 3.7, .2], stompB: [6, -34, .5, .3, 20, -40, -8, -30, 22, 0, -18, 0, 3.5, .5], crouch: [-4, -26, .66, .1, 6, -36, -14, -30, 16, 0, -20, 0, 3.5, .4], air: [0, -48, .3, .2, 0, -74, -6, -78, 16, -14, -12, -9, 3.62, .7], charge: [4, -36, .74, -.3, 10, -46, 20, -44, 18, 0, -18, 0, 3.3, .4], pealA: [-4, -32, .5, .4, 20, -40, -8, -34, 20, 0, -22, 0, 3.8, .2], pealB: [-6, -44, -.3, -.5, 6, -60, -22, -54, 18, 0, -20, 0, 4.0, .8], reel: [-6, -24, .62, .55, 26, -30, 14, -20, 20, 0, -28, 0, .9, .1], rest1: [4, -33, .66, .34, 34, -30, 16, -28, 26, 0, -22, 0, .52, .2],
  idle2: [-27, -38, 1.2, -.95, 36, 0, 22, 0, -20, 0, -38, 0, 0, .25], clawA: [-30, -40, .9, -.7, 10, -78, 22, 0, -20, 0, -40, 0, 0, .7], clawB: [-14, -30, 1.36, -.8, 54, -4, 18, 0, -12, 0, -38, 0, 0, 1], swipeA: [-28, -34, 1.1, -.7, 4, -20, 24, 0, -20, 0, -40, 0, 0, .5], swipeB: [-12, -40, 1.02, -1, 52, -54, 20, 0, -10, 0, -36, 0, 0, 1], pounceA: [-34, -24, 1.36, -1.1, 28, 0, 16, 0, -26, 0, -42, 0, 0, .5], pounceB: [-18, -42, 1.06, -.9, 44, -58, 34, -66, -30, -12, -40, -8, 0, 1], breathA: [-30, -38, .86, -1, 28, 0, 14, 0, -20, 0, -38, 0, 0, .5], breathB: [-24, -30, 1.42, -.8, 40, 0, 26, 0, -20, 0, -38, 0, 0, 1.3], rest2: [-28, -27, 1.44, -.4, 42, 0, 28, 0, -22, 0, -40, 0, 0, .6],
  idle3: [-3, -44, .02, 0, 18, -40, -15, -40, 13, 0, -14, 0, .62, .2], cutA: [-9, -38, -.1, .1, -20, -42, -18, -52, 14, 0, -24, 0, 2.9, .4], cutB: [10, -32, .56, 0, 42, -30, -14, -38, 30, 0, -24, 0, -.16, .7], upA: [2, -30, .56, .1, 24, -18, -12, -30, 24, 0, -22, 0, .5, .4], upB: [4, -44, -.06, -.2, 24, -82, -18, -46, 24, 0, -20, 0, -2.0, .8], fallA: [-8, -43, -.2, -.1, -4, -72, -12, -74, 14, 0, -22, 0, 3.72, .5], fallB: [11, -30, .78, .2, 40, -28, 28, -30, 30, 0, -26, 0, .34, .8], thrustA: [-16, -28, .3, -.1, -24, -34, 18, -42, 12, 0, -30, 0, .1, .5], thrustB: [8, -28, .92, -.4, 48, -26, -22, -36, 30, 0, -32, 0, .16, .8], air3: [0, -46, .2, .1, 0, -76, -8, -76, 14, -14, -14, -8, 3.8, .7], back3: [-2, -34, .3, 0, 22, -40, -16, -40, 16, -4, -14, -4, .3, .4], back2: [-26, -34, 1.1, -.9, 34, -8, 22, -8, -20, -4, -36, -4, 0, .4], rest3: [4, -33, .5, .36, 32, -30, -8, -26, 24, 0, -22, 0, .62, .4], reel3: [-6, -24, .5, .5, 24, -40, 10, -26, 20, 0, -28, 0, 1.5, 1]
};
const WAYS = { slam: ['slamA', 'slamB'], sweep: ['sweepA', 'sweepB'], rise: ['riseA', 'riseB'], poke: ['pokeA', 'pokeB'], stomp: ['stompA', 'stompB'], leap: ['crouch', 'air'], charge: ['crouch', 'charge'], peal: ['pealA', 'pealB'], claw: ['clawA', 'clawB'], claw2: ['swipeA', 'swipeB'], pounce: ['pounceA', 'pounceB'], rush: ['pounceA', 'idle2'], breath: ['breathA', 'breathB'], cut: ['cutA', 'cutB'], up: ['upA', 'upB'], fall: ['fallA', 'fallB'], crescent: ['upA', 'upB'], thrust: ['thrustA', 'thrustB'], meteor: ['thrustA', 'air3'] };
// 등에 진 종이 울릴 때마다 고리가 퍼진다
const PEALS = [0, 22, 54], VARDAN = {
  by: 'smith', rgb: '255,120,40', glow: '255,190,90', ring: '#ff9a4a', grit: FIRE, blade: true, tech: TECH, hops: HOPS, runs: RUNS, strings: STRINGS, stand: STAND, ways: WAYS, beats: { peal: PEALS }, far: /pounce|thrust|crescent|rush/, pace: [0, .95, 1.9, 1.25], cool: [0, 14, 6, 8, 34, 20, 26], turned() {}, die: dieSmith,
  arts: { peal(o, n, cx, fy) { if (PEALS.includes(n)) tollAt(o, cx - o.face * 20, fy - 150, '255,206,120'); } },
  gap(o) { const id = o.kneel > 0 ? 'ironheart' : o.phase === 1 && o.stun > 0 ? o.tears ? 'breastplate' : 'pauldron' : '', b = o.rig ? o.rig.p : STAND.reel, k = id === 'pauldron' ? 32 : 19, side = id === 'pauldron' ? 0 : 5; return id && { o, id, x: o.x + TW / 2 + o.face * TALL * (b[0] + Math.sin(b[2]) * k + side), y: o.y + TH + TALL * (b[1] - Math.cos(b[2]) * k) }; }
}, smith = { on: false, kin: VARDAN };
function placeSmith() { if (settle(smith)) { const e = exits[0]; addLoot('moai', clamp(e.x + (e.x > W / 2 ? 60 : -60), 14, W - 14), e.y); } }
const rouseSmith = () => rouseTitan(smith), hurtSmith = (...a) => batter(smith, ...a);
function smithTorn(id) {
  const o = smith; Object.assign(o, { stuck: 0, act: '', at: 0, goal: null, string: [], cd: 24, vx: 0, imp: 0, k: 0, kneel: 0 }); note('smith'); o.stun = 0; if (id === 'pauldron') { o.tears = 1; o.stuck = 40; return; }
  if (id === 'breastplate') { Object.assign(o, { tears: 2, phase: 2, hp: 100, next: 40, stuck: 0 }); return; }
  Object.assign(o, { dying: DYING }); waves.length = jets.length = bolts.length = 0; everyone(() => { P.inv = Math.max(P.inv, DYING + 60); }); cue({ t: DYING + 40, x: o.x + TW / 2, y: o.y - 8, zoom: 1.3, bars: .1, dark: .72 });
}
function dieSmith() {
  const o = smith, x = o.x + TW / 2, y = o.y - 10, k = 1 - --o.dying / DYING; o.vy = Math.min(5, o.vy + .2); o.vx = 0; move(o, TW, TH, 5);
  if (o.dying > 0) { if (o.dying === DYING - 24 || o.dying === DYING - 60) sfx.beat(1.2); if (o.dying === 56) { sfx.toll(); sfx.charge(.95); } if (R() < .25 + k) toss(x + (R() - .5) * 34, o.y + TH - R() * 80, (R() - .5) * 3 * (1 + k), -1 - R() * 3 * (1 + k), FIRE, true); P.shake = Math.max(P.shake, k * 5); return; }
  o.on = false; dropReel('vardan', x - 26, o.y + TH - 20); stop = 6; P.flash = .6; P.shake = 14; sfx.boom(27); sfx.roar(); sfx.toll(); sfx.set(); for (let n = 0; n < 6; n++) ring({ x, y, r: 70 + n * 52, t: -n * 4, c: n & 1 ? '#fff2cc' : '#ff8a3a' }); for (let k = 0; k < 6; k++) puff(x + (R() - .5) * 50, y + (R() - .5) * 60, 30, .6);
  for (let n = 0; n < 260; n++) { const a = R() * 6.283, s = 2 + R() * 8; toss(x + (R() - .5) * 30, o.y + TH - R() * 80, Math.cos(a) * s, Math.sin(a) * s - 2, n % 3 ? n & 1 ? FIRE : STONE : GOLD, n % 3 > 0); }
  addGood(kit.drill ? pickRelic() : 'steel', x, o.y + TH - 12, 0); heal(1); pop(x, o.y - 6, '+', '#cf5a4e', true);
}
function stepSmith() { stepWaves(); stepJets(); stepTitan(smith); }
function giant(q, x, y, z, d, b, how) { COLOSSUS.draw(q, x, y, z, d, b, how); }
bake('smith', 62, 62, 3, (p, q) => giant(q, 24, 61, .5, 1, STAND.idle3, { form: 3, tears: 2 }), 0, .4);
const drawSmith = (ox, oy) => drawTitan(smith, ox, oy);
