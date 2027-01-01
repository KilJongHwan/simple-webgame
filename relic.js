'use strict';
// 유물 열두 개와 네 세트. 하나씩도 쓸모가 있고, 셋을 모으면 크게 달라진다.
const SETS = {
  cat: { name: '무음', color: '#8ff5c0', parts: ['socks', 'mitts', 'bell'] },
  mole: { name: '굴착', color: '#ffb13d', parts: ['claw', 'lamp', 'nose'] },
  bat: { name: '활공', color: '#c77dff', parts: ['wings', 'fangs', 'cape'] },
  boom: { name: '공명', color: '#ff6b5d', parts: ['drum', 'horn', 'cracker'] }
};
const GOODS = {
  socks: '무음 밑창', mitts: '완충 장갑', bell: '소음 상쇄기', claw: '이중 공명자', lamp: '투광 헤드램프', nose: '음파 탐지기',
  wings: '접이식 날개', fangs: '수혈 펌프', cape: '낙하 완충기', drum: '진동 부츠', horn: '출력 증폭기', cracker: '공명 코어', heartpack: '체력 +2', bombpack: '폭탄 +4'
};
const setOf = {}; for (const s in SETS) for (const p of SETS[s].parts) setOf[p] = s;
const relics = new Set(), lv = { power: 0, fuel: 0, drill: 0, lamp: 0 };
const has = id => relics.has(id), full = s => SETS[s].parts.every(has);
let kills = 0, wanted = 0;
function refresh() {
  lv.power = has('mitts') ? 2 : 0; lv.fuel = has('wings') ? 3 : 0; lv.lamp = (has('lamp') ? 3 : 0) + (curses.has('gaze') ? 3 : 0); lv.drill = (has('claw') ? 2 : 0) + (full('mole') ? 1 : 0);
}
const might = () => (has('horn') ? 1.7 : 1) * (full('boom') && noise > 45 ? 2 : 1);
function shock(x, y, r, v) {
  ring({ x, y, r, t: 0 }); P.shake = Math.max(P.shake, 5);
  for (const o of [...slimes, ...bats]) { const d = Math.hypot(o.x + 4 - x, o.y + 3 - y); if (d < r) { o.hp -= v; o.hit = 8; o.awake = true; o.vx += (o.x - x) / (d || 1) * 2.5; o.vy -= 1.5; } }
}
const rings = [];
function onKill() { if (has('fangs') && ++kills % 6 === 0 && P.hp < 9) { heal(1); pop(P.x + 3, P.y - 6, '+', '#cf5a4e', true); sfx.buy(); } }
// 가진 세트의 남은 조각이 더 자주 나온다
function pickRelic() {
  const left = Object.keys(setOf).filter(id => !has(id) && !loot.some(t => t.name === id)), mine = left.filter(id => SETS[setOf[id]].parts.some(has)), from = mine.length && R() < .6 ? mine : left;
  return from.length ? from[rnd(from.length)] : 'heartpack';
}
function addGood(id, x, y, price) { loot.push({ name: id, relic: true, keep: true, price, k: { w: 9, h: 9, v: 1, mass: .8, frag: 0 }, x: x - 4, y: y - 9, vx: 0, vy: 0, full: 1, v: 1, moved: false, hit: 0, sell: 0, ground: false, ang: 0, av: 0 }); }
function equip(t) {
  if (t.k.part) { claim(t); return; }
  const i = loot.indexOf(t); if (i >= 0) loot.splice(i, 1); for (const p of team) if (p.held === t) { p.held = null; p.in.grab = 0; }
  const x = P.x + 3, y = P.y - 6;
  if (SLOT[t.name]) { wearGear(t.name, t.load); return; }
  if (t.name === 'heartpack') { heal(2); pop(x, y, '♥♥', '#cf5a4e', true); sfx.buy(); return; }
  if (t.name === 'bombpack') { bombCount += 4; pop(x, y, '+4', '#c98a52', true); sfx.buy(); return; }
  relics.add(t.name); refresh(); const s = setOf[t.name]; pop(x, y, GOODS[t.name], SETS[s].color, true); sfx.buy(); ring({ x, y: y + 10, r: 30, t: 0, c: SETS[s].color });
  if (full(s)) { banner = { text: SETS[s].name, color: SETS[s].color, t: 0 }; tell('set', s); shock(x, y + 10, 90, 60); P.flash = .4; stop = 8; sfx.set(); }
}
let banner = null;

// ---------- 잠든 가게 주인: 눈을 뜬 동안 물건을 들고 움직이면 들킨다 ----------
const shop = { on: false, x: 0, y: 0, s: 1, half: 68 };
const keeper = { state: 'sleep', t: 0, x: 0, y: 0, vx: 0, vy: 0, hp: 260, alert: 0, see: 0, hit: 0, cd: 0, gun: 'rest', gt: 0, aim: 0, dir: 1, shots: 0, rays: null, lock: false };
const inShop = (x, y) => shop.on && Math.abs(x - shop.x) < shop.half + 3 && y > shop.y - 52 && y < shop.y + 4;
const here = () => inShop(P.x + 3, P.y + 5), stealing = () => !!P.held && P.held.price > 0;
function openShop() {
  Object.assign(keeper, { state: 'sleep', miss: 0, t: wanted ? 60 : 160, x: shop.x + shop.s * 8 - 9, y: shop.y - 15, vx: 0, vy: 0, hp: 320 + depth * 40, alert: 0, see: 0, hit: 0, cd: 0, gun: 'rest', gt: 0, dir: 1, shots: 0, rays: null, eye: null }); if (!shop.on) return;
  const up = DEAR[depth] * (1 + wanted * .5), cost = v => Math.round(v * up / 10) * 10;
  shopGoods().forEach((f, k) => { const id = f(); addGood(id, shop.x - shop.s * (26 + k * 16), shop.y - 6, cost(PRICE[id] || RELIC_PRICE)); }); if (!kit.spare) addGood('spare', shop.x + shop.s * 56, shop.y - 6, cost(PRICE.spare));
}
// grudge: 수배 전단을 보고 덤비는 것이라 새 죄가 되지 않는다
function rage(grudge) {
  if (lesson.on || keeper.state === 'angry' || keeper.state === 'dead') return; keeper.state = 'angry'; keeper.t = 0; if (!grudge) { crime(); lockdown(); } sfx.roar(); P.shake = 10; stop = 6;
  for (const t of loot) if (t.price && !holders(t).length) t.price = Math.round(t.price * 1.5);
}
function hearNoise(v, x, y) { if (shop.on && keeper.state !== 'angry' && keeper.state !== 'dead' && Math.hypot(x - keeper.x, y - keeper.y) < 190) keeper.alert += v * 4; }
function hitKeeper(v) { if (keeper.state === 'dead') return; keeper.hp -= v; keeper.hit = Math.max(keeper.hit, 5); rage(); }
function stepKeeper() {
  if (!shop.on || keeper.state === 'dead') return; const o = keeper; if (o.hit > 0) o.hit--; if (o.cd > 0) o.cd--;
  everyone(() => { if (!stealing() || here()) return; crime(); if (o.state !== 'angry' && !o.miss) o.miss = 600; P.held.price = 0; pop(P.x + 3, P.y - 14, '!', '#e3c486', true); equip(P.held); });
  if (errand(o)) { P = me; return; } if (o.miss > 0 && o.state !== 'angry' && --o.miss === 0) rage(); if (o.state === 'dead') { P = me; return; }
  if (wanted > 1 && !robbed.has(stage) && o.state !== 'angry' && team.some(p => !p.dead && inShop(p.x + 3, p.y + 5))) { rage(true); P = me; return; }
  const thief = team.find(p => { P = p; return !p.dead && stealing() && here(); }); if (thief && o.state !== 'angry') P = thief; else whom(o.x + 9, o.y + 8);
  if (!P.dead && stomp(o, 18, 15)) rage();
  const dx = P.x + 3 - o.x - 9, dy = P.y + 5 - o.y - 8, d = Math.hypot(dx, dy) || 1;
  if (o.state !== 'angry') {
    // 가격표에 달린 방울은 빨리 움직일수록 크게 울린다
    const sp = Math.hypot(P.vx, P.vy); if (stealing() && here() && sp > .3) { o.alert += sp * 3.5 * (has('socks') ? .6 : 1) * (full('cat') ? .4 : 1) * (muffle(P.x, P.y) ? 1 : .15); if (tick % 7 === 0) sfx.bell(clamp(o.alert / 100, .15, 1)); }
    o.alert = clamp(o.alert - .9, 0, 100); o.t--;
    if (o.alert >= 100) { o.alert = 40; if (o.state === 'sleep') { o.state = 'warn'; o.t = 24; } else if (o.state === 'open') o.t = Math.max(o.t, 60); }
    if (o.t <= 0) {
      if (o.state === 'sleep') { o.state = 'warn'; o.t = 26; } else if (o.state === 'warn') { o.state = 'open'; o.see = 0; o.t = full('cat') ? 24 : 60 + rnd(35); }
      else { o.state = 'sleep'; o.t = (55 + rnd(80)) * (wanted ? .5 : 1) * (full('cat') ? 2 : 1); }
    }
    // 빈손인 친구가 가게에서 움직이면 그쪽으로 눈이 팔려 훔치는 쪽을 놓치기 쉽다
    const taking = stealing() && here(), who = P, lure = taking && team.find(p => { P = p; return p !== who && !p.dead && !p.held && here() && Math.hypot(p.vx, p.vy) > .45; }); P = who;
    o.eye = o.state === 'open' && taking ? lure || who : null; if (o.eye && Math.hypot(P.vx, P.vy) > .45 && (!lure || tick % 5 === 0) && ++o.see > 7) rage();
    P = me; return;
  }
  o.eye = null; // 화난 주인은 벽을 뚫고 천천히 쫓아오며 광선을 쏜다. 그 소리가 더듬는 손도 부른다
  o.t++; const sp = o.gun === 'rest' ? 1 + depth * .06 : .25, hold = d < 58 ? -.4 : 1; o.vx += (dx / d * sp * hold - o.vx) * .06; o.vy += (dy / d * sp * hold - o.vy) * .06; if (o.t < 40) { o.vx = 0; o.vy = 0; o.aim = Math.atan2(dy, dx); o.gt = 60; }
  o.x = clamp(o.x + o.vx, 8, W - 28); o.y = clamp(o.y + o.vy, 8, H - 26); if (o.t >= 40 && d < 250) shootEyes(o); else o.rays = null;
  plow(o);
  if (!P.dead && !P.inv && !o.cd && o.t > 50 && overlap(P, 6, 11, o, 18, 15)) { o.cd = 60; hurt(1, 'keeper'); P.vx = Math.sign(dx || 1) * 3.4; P.vy = -2.6; o.vx *= -1; o.vy *= -1; }
  if (o.hp <= 0) {
    o.state = 'dead'; dropTool('lens', o.x + 9, o.y + 8, { n: EYE_SHOTS, hue: stage - 1 }); cue({ t: 60, x: o.x + 9, y: o.y + 7, zoom: 1.4, slow: 3, dark: .5 }); sfx.splat(); P.shake = 10; for (let k = 0; k < 60; k++) toss(o.x + 9, o.y + 7, (R() - .5) * 6, -R() * 4, k % 3 ? GOLD : GEM);
    wanted = 3; robbed.add(stage); for (let k = loot.length - 1; k >= 0; k--) if (loot[k].price && !holders(loot[k]).length) { if (loot[k].k.part) { claim(loot[k]); continue; } sfx.shatter(); loot.splice(k, 1); }
  }
  P = me;
}
