'use strict';
// 층마다 주어진 시간(초), 몬스터, 소리를 크게 내면 오는 것, 문을 지키는 보스. 보스는 짝수 층에 있다
const LEVELS = {
  1: { time: 300, mobs: ['slime', 'bat'], hunter: 'worm', boss: '' },
  2: { time: 300, mobs: ['slime', 'bat', 'spider'], hunter: 'worm', boss: 'glutton' },
  3: { time: 300, mobs: ['bat', 'spider', 'beetle'], hunter: 'flock', boss: '' },
  4: { time: 330, mobs: ['slime', 'bat', 'beetle'], hunter: 'flock', boss: 'smith' },
  5: { time: 330, mobs: ['slime', 'bat', 'spider', 'beetle'], hunter: 'flock', boss: '' }
};
const level = () => LEVELS[depth] || LEVELS[1];

// ---------- 제물: 팔 수 없고 신전에만 바친다. 들고 있으면 두근거린다 ----------
const OFFER = { tooth: 'hunger', eyeball: 'gaze', glassheart: 'glass' }, OFFER_NAME = { tooth: '굶주린 이빨', eyeball: '감기지 않는 눈', glassheart: '금 간 심장' }, BEAT = 40;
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
bake('tooth', 11, 11, 1, p => p.sh(p.lg(0, 0, 11, 11, '#fffaf0', '#d8c49a', '#7a5a3c'), 'M1 2.4Q5.5 -.6 10 2.4Q9.6 7 5 11Q5.6 7.4 4 6Q1.2 5 1 2.4Z').ln('#a03038', .8, 'M1.2 2.8Q5.5 .8 9.8 2.8').ln('rgba(120,80,50,.6)', .4, 'M7 4Q7.2 6 6 8'));
bake('eyeball', 11, 11, 1, p => p.el(p.rg(4, 4, 7, '#ffffff', '#f4e2d0', '#b87a70'), 5.5, 5.5, 5.3).ln('#c4554a', .4, 'M1 4Q2.4 4.6 3 4M1.4 8Q2.6 7.4 3.2 7.8M9 9.4Q8.4 8.4 8.8 7.6').el(p.rg(5.8, 5.2, 3, '#f0a070', '#a83440', '#3c0c18'), 6.2, 5.4, 2.8).el('#120810', 6.2, 5.4, 1, 2).el('#fff', 5.2, 4.2, .7));
bake('glassheart', 11, 11, 1, (p, q) => { q.scale(1.22, 1.22); ((p, q) => p.ln('#3a3f55', 1.3, 'M3 2.6L2.4 .6M5.8 2.6L6.6 .6').sh(p.rg(3.6, 3.4, 6, '#ffffff', '#c8dcf0', '#5a7aa8'), 'M4.5 8.7C1 6.6 .4 4.6 1 3.2C1.8 1.6 3.8 1.8 4.5 3C5.2 1.8 7.2 1.6 8 3.2C8.6 4.6 8 6.6 4.5 8.7Z').el(p.rg(4.5, 5, 2.2, '#ffffff', '#ff5a6a', 'rgba(140,20,40,0)'), 4.5, 5, 2.2).ln('#26304c', .4, 'M5.6 2.8L4.4 4.6L5.6 5.6L4.4 7.6M4.4 4.6L2.6 5'))(p, q); });
