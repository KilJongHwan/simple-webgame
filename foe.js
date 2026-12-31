'use strict';
// 층마다 주어진 시간(초), 몬스터, 소리를 크게 내면 오는 것, 문을 지키는 보스. 보스는 짝수 층에 있다
const LEVELS = {
  1: { time: 300, mobs: ['slime', 'bat'], boss: '' },
  2: { time: 300, mobs: ['slime', 'bat', 'spider'], boss: 'glutton' },
  3: { time: 300, mobs: ['bat', 'spider', 'beetle'], boss: '' },
  4: { time: 330, mobs: ['slime', 'bat', 'beetle'], boss: 'smith' },
  5: { time: 330, mobs: ['slime', 'bat', 'spider', 'beetle'], boss: '' },
  6: { time: 480, mobs: [], boss: 'solen' }
};
const level = () => LEVELS[depth] || LEVELS[1];

// ---------- 제물: 팔 수 없고 신전에만 바친다. 들고 있으면 두근거린다 ----------
const OFFER = { tooth: 'hunger', eyeball: 'gaze', glassheart: 'glass' }, OFFER_NAME = { tooth: '피 먹은 날', eyeball: '감기지 않는 렌즈', glassheart: '금 간 인공심장' }, BEAT = 40;
for (const id in OFFER) KIND[id] = { w: 11, h: 11, v: 100, mass: 1.8, frag: 0 };
function placeOffer(spots) {
  const ids = Object.keys(OFFER).filter(k => !curses.has(OFFER[k])), id = ids[rnd(ids.length)], on = r => { for (let y = r.y - 26; y < r.y; y++) for (let x = r.x - 8; x < r.x + 8; x++) if (from[y * W + x] >= 0) return true; return false; };
  let r = spots.filter(q => on(q) && Math.hypot(q.x - start.x, q.y - start.y) > 260); r = r[rnd(r.length)];
  if (!r) { const way = exits[0].way, p = way[way.length >> 1]; r = { x: p.x, y: floorAt(p.x, p.y) }; }
  addLoot(id, r.x, r.y); Object.assign(loot[loot.length - 1], { keep: true, trap: false }); return r;
}
function stepOffer() {
  for (const t of loot) if (OFFER[t.name] && tick % BEAT === 0) {
    const near = Math.hypot(t.x - me.x, t.y - me.y), x = t.x + 5, y = t.y + 5; if (near < 200) sfx.beat(clamp(1.1 - near / 200, .15, 1));
    if (holders(t).length) { makeNoise(4, x, y); ring({ x, y, r: 46, t: 0, c: '#c4554a' }); } else if (near < 200) ring({ x, y, r: 18, t: 0, c: '#c4554a' });
  }
}
const throb = () => Math.max(0, 1 - tick % BEAT / 12);

// ---------- 그림 ----------
bake('tooth', 11, 11, 1, p => p.bx(p.lg(0, 0, 0, 3, ...DARK), 1.4, .2, 8.2, 2.8, .5).bx(COPPER, 2.4, .6, .8, 2).bx(COPPER, 7.8, .6, .8, 2).sh(p.lg(0, 2, 0, 11, '#d8e0f0', '#7a849a', '#2a1a22'), 'M2 3H4.7V8.4L4.1 10.9Q2 8 2 3ZM9 3H6.3V8.4L6.9 10.9Q9 8 9 3Z').sh('rgba(150,16,26,.9)', 'M2.7 7.2L4.7 6.4V8.4L4.1 10.9Q3 9.4 2.7 7.2ZM8.3 7.8L6.3 7.2V8.4L6.9 10.9Q7.9 9.6 8.3 7.8Z').ln('#ffffff', .3, 'M2.3 3.4Q2.4 6 2.9 7.4').el('#1a0508', 5.5, 1.5, .9).el('#e2342c', 5.5, 1.5, .5));
bake('eyeball', 11, 11, 1, p => p.ln('#141821', 1.1, 'M8.8 8.6Q10.6 9.2 10.2 10.8M7.6 9.6Q8.4 10.4 7.8 11').ln('#8e2430', .5, 'M8.8 8.6Q10.6 9.2 10.2 10.8').el(p.lg(1, 1, 9, 10, '#8791a6', '#3a4152', '#10131b'), 5.3, 5, 4.9).el('#07080c', 5, 5, 3.6).el(p.rg(4.6, 4.6, 3, '#ff8a5c', '#b01c24', '#26040a'), 5, 5, 2.9).el('#080206', 5, 5, .75, 2.2).sh('#2a303e', 'M1.5 3.5Q5 .8 8.5 3.5Q5 2.7 1.5 3.5Z').ln('#c08c42', .45, 'M.9 5H1.9M8.2 5H9.3M5 8.7V9.6').el('rgba(255,226,206,.9)', 3.9, 3.8, .5));
bake('glassheart', 11, 11, 1, (p, q) => { q.scale(1.22, 1.22); HEART1(p); });
