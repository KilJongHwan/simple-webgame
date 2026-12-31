'use strict';
// 로비: 걸어 다니는 방. 문으로 나가면 판이 시작되고, 전화로 친구를 부르고, 옷장에서 캐릭터를, 책에서 도감을 본다
const HUB = { x0: 300, x1: 780, top: 416, floor: 520 }, inHub = () => !depth, hubEye = () => (HUB.top + HUB.floor) / 2 + 6 - VH / 2;
const SPOTS = [{ x: 416, name: '함께하기', open: () => openLobby() }, { x: 476, name: '캐릭터', open: openCloset }, { x: 536, name: '도감', open: () => openBook() }];
const spotAt = p => inHub() && mode === 'play' ? SPOTS.find(s => Math.abs(p.x + 3 - s.x) < 20 && Math.abs(p.y + 11 - HUB.floor) < 16) : null;
function buildHub() {
  form = 'zigzag'; mood = ''; now = STAGES[0]; rooms = []; traps = []; surf.fill(0); loot.length = slimes.length = bats.length = gims.length = suns.length = lamps.length = decor.length = 0; Object.assign(cycle, { t: 0, on: false, warn: false, k: 0 }); shop.on = false; openShop();
  const { x0, x1, top, floor } = HUB; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const out1 = x < 4 || y < 4 || x >= W - 4 || y >= H - 4; put(y * W + x, out1 ? BEDROCK : x >= x0 - 9 && x < x1 + 9 && y >= top - 9 && y < floor + 9 ? x >= x0 && x < x1 && y >= top && y < floor ? EMPTY : BRICK : DIRT); }
  // 드릴을 써 볼 흙더미
  if (!dev) for (let x = 704; x < x1; x++) { const h = Math.round(44 * Math.sin(Math.min(1, (x - 700) / 46) * 1.57) + Math.sin(x * .4) * 1.5); for (let y = floor - h; y < floor; y++) put(y * W + x, (x * 7 + y * 13) % 53 < 2 ? GOLD : DIRT); }
  Object.assign(start, { x: 350, y: floor }); exits.splice(0, exits.length, { x: 634, y: floor, to: 1, quiet: false, seen: true, way: [], at: 0, far: 1e9 });
  for (const x of [384, 506, 580, 690]) lamps.push({ x, y: top + 1, hang: true, a: 0, tone: 0, mark: 0 }); addLoot('vase', dev ? 612 : 684, floor); if (dev) trialDoor(floor);
}
let hubArt = null;
function hubWall() {
  if (hubArt) return hubArt; const w = HUB.x1 - HUB.x0, h = HUB.floor - HUB.top, [c, q] = sheet(w * 4, h * 4), p = pen(() => q), d0 = dice(4177), d = () => d0(1000) / 1000; q.scale(4, 4);
  p.bx(p.lg(0, 0, 0, h, '#1a2230', '#222b38', '#161b26'), 0, 0, w, h);
  // 벽널과 허리 몰딩
  for (let x = 0; x < w; x += 20) p.bx('rgba(0,0,0,.16)', x, 0, .7, h).bx('rgba(255,240,210,.035)', x + .7, 0, .5, h); p.bx(p.lg(0, 70, 0, h, '#2b2a30', '#1b1a20'), 0, 70, w, h - 70); for (let x = 4; x < w; x += 30) p.bx('rgba(0,0,0,.3)', x, 76, 22, 20, .6).bx('rgba(255,236,200,.05)', x + .8, 76.8, 20.4, 18.4, .5); p.bx('#8a7048', 0, 69, w, 1.1).bx('rgba(0,0,0,.4)', 0, 70.1, w, 1).bx('#0f1118', 0, 100, w, 4).bx('#6d5a3c', 0, 0, w, 1.6);
  // 밤의 도시가 보이는 큰 창
  const win = 'M0 48V17A17 17 0 0 1 34 17V48Z'; for (const x of [318, 226]) { q.save(); q.translate(x, 14); p.sh('#0d1016', 'M-2 50V17A19 19 0 0 1 36 17V50Z').sh(p.lg(0, 0, 0, 48, '#27405e', '#4d7088', '#8aa0a0'), win); q.save(); q.clip(path(win)); p.el('rgba(244,238,214,.16)', 23, 14, 11).el('#efe8d0', 23, 14, 5.4); for (let k = 0; k < 9; k++) { const b = 10 + d() * 16, X = k * 4 - 1; p.bx(k & 1 ? '#1a2a3e' : '#22364c', X, 48 - b, 4.6, b); for (let v = 0; v < 3; v++) if (d() < .4) p.bx('#d9b468', X + 1 + d() * 2, 50 - b + d() * (b - 4), .8, 1.1); } q.restore(); p.ln('#0d1016', 1.2, 'M17 0V48M0 26H34').bx('#8a7048', -3, 48, 40, 1.6, .3); q.restore(); }
  // 찾은 보물을 올려 두는 진열장
  q.save(); q.translate(92, 12); p.bx('#0d1016', -2, -2, 124, 50, 1).bx(p.lg(0, 0, 0, 46, '#2e2721', '#1c1815'), 0, 0, 120, 46); for (const y of [22, 45]) p.bx('#6d5a3c', 0, y, 120, 1.4).bx('rgba(0,0,0,.4)', 0, y + 1.4, 120, 1.2); for (let k = 1; k < 5; k++) p.bx('#4a3e2e', k * 24 - .5, 0, 1, 46); p.ln('#8a7048', .6, 'M-1.6 -1.6H121.6V47.6H-1.6Z'); q.restore();
  // 바닥 깔개와 천장 그늘
  p.bx(p.lg(0, 0, 0, 22, 'rgba(4,5,10,.6)', 'rgba(4,5,10,0)'), 0, 0, w, 22); return hubArt = c;
}
function drawHub(ox, oy) {
  if (!inHub()) return; const p = brush, X = HUB.x0 - ox, Y = HUB.top - oy, F = HUB.floor - oy; vg.drawImage(hubWall(), X, Y, HUB.x1 - HUB.x0, HUB.floor - HUB.top);
  // 모은 보물은 진열장에, 못 찾은 자리는 비어 있다
  PAGES[0].list.forEach((e, n) => { if (!known(e.id)) return; const c = SPR[e.id], k = Math.min(1, 17 / (c.height / RES - 4)), w = c.width / RES * k, h = c.height / RES * k, r = n < 5 ? 0 : 1, col = r ? n - 5 + .5 : n; vg.drawImage(c, X + 92 + 12 + col * 24 - w / 2, Y + 12 + (r ? 45 : 22) - h + 1.6, w, h); });
  { // 전화
    const x = SPOTS[0].x - ox, on = !!net.wire, ringing = on && !net.mate && tick % 80 < 26 ? Math.sin(tick * 1.4) * .5 : 0; p.bx(p.lg(x - 9, 0, x + 9, 0, '#6e4c34', '#3a261c'), x - 9, F - 16, 18, 1.8, .4).bx('#3a261c', x - 7.4, F - 14.2, 1.6, 14.2).bx('#3a261c', x + 5.8, F - 14.2, 1.6, 14.2).bx('#4d3526', x - 7.4, F - 8, 14.8, 1);
    p.sh('#14161d', new Path2D(`M${x - 5} ${F - 16}Q${x - 4} ${F - 20.4} ${x} ${F - 20.4}Q${x + 4} ${F - 20.4} ${x + 5} ${F - 16}Z`)).el('#cfab6b', x, F - 18, 1.7).el('#14161d', x, F - 18, .8).ln('#23262f', 1.8, new Path2D(`M${x - 5.4} ${F - 21.2 + ringing}Q${x} ${F - 24.4 + ringing} ${x + 5.4} ${F - 21.2 - ringing}`)).el('#23262f', x - 5.4, F - 20.8 + ringing, 1.5).el('#23262f', x + 5.4, F - 20.8 - ringing, 1.5); if (on) p.el(net.mate ? 'rgba(150,200,150,.3)' : 'rgba(230,180,90,.3)', x + 7, F - 17.4, 2.4).el(net.mate ? '#a9cf9f' : '#f0c26a', x + 7, F - 17.4, .9);
  }
  { // 전신 거울과 옷걸이
    const x = SPOTS[1].x - ox; p.seg('#2a1d17', 1.5, x - 13, F, x - 13, F - 36).ln('#2a1d17', 1.2, new Path2D(`M${x - 18} ${F - 32}Q${x - 13} ${F - 37} ${x - 8} ${F - 32}M${x - 17} ${F}L${x - 13} ${F - 4}L${x - 9} ${F}`)); for (const [a, c, d] of [[-17.6, '#7a2f38', '#a84a50'], [-9, '#2c4a5c', '#4c7488']]) p.sh(p.lg(x + a, 0, x + a + 6, 0, d, c), new Path2D(`M${x + a} ${F - 32}L${x + a + 3} ${F - 33}Q${x + a + 6} ${F - 20} ${x + a + 5} ${F - 12}H${x + a - 2}Q${x + a - 2} ${F - 24} ${x + a} ${F - 32}Z`));
    p.sh(p.lg(x, 0, x + 16, 0, '#d9b878', '#7a5c30'), new Path2D(`M${x - 2} ${F}V${F - 30}A8.5 8.5 0 0 1 ${x + 15} ${F - 30}V${F}Z`)).sh(p.lg(x, F - 38, x + 13, F, '#8fa9b4', '#3f5866', '#24333e'), new Path2D(`M${x} ${F - 3}V${F - 29.6}A6.5 6.5 0 0 1 ${x + 13} ${F - 29.6}V${F - 3}Z`)).ln('rgba(255,255,255,.28)', 1.2, new Path2D(`M${x + 2.4} ${F - 20}L${x + 9} ${F - 32}M${x + 4} ${F - 14}L${x + 11} ${F - 27}`));
  }
  { // 독서대
    const x = SPOTS[2].x - ox, f = Math.sin(tick * .3) * .3; p.bx(p.lg(x - 2, 0, x + 2, 0, '#6e4c34', '#3a261c'), x - 1.6, F - 15, 3.2, 14).bx('#3a261c', x - 6, F - 2, 12, 2, .5).sh(p.lg(0, F - 21, 0, F - 14, '#7c573c', '#3a261c'), new Path2D(`M${x - 9} ${F - 14.6}L${x + 9} ${F - 18.6}V${F - 16.4}L${x - 9} ${F - 12.4}Z`)).sh('#f2e9d4', new Path2D(`M${x - 7.4} ${F - 16}Q${x - 4} ${F - 20} ${x - .2} ${F - 17.6}Q${x + 3} ${F - 22} ${x + 7.6} ${F - 19.4}L${x + 7.2} ${F - 18}L${x - 7.2} ${F - 14.8}Z`)).ln('#8d8068', .3, new Path2D(`M${x - .2} ${F - 17.6}V${F - 16.4}M${x - 5.6} ${F - 16.8}L${x - 2} ${F - 18}M${x + 2} ${F - 18.8}L${x + 5.8} ${F - 19.8}`));
    p.bx('#e8dfc8', x + 12, F - 9, 2.2, 9, .4).el('rgba(255,200,110,.2)', x + 13.1, F - 12, 6).sh('#ffd98a', new Path2D(`M${x + 11.9} ${F - 10}Q${x + 13.1 + f} ${F - 15} ${x + 14.3} ${F - 10}Z`));
  }
}
function lightHub(spot) { if (!inHub()) return; const F = HUB.floor; spot(SPOTS[2].x + 13, F - 12, 1.1, .8, .45); spot(335 + 300, F - 60, .5, .6, .8); for (const x of [543, 635]) { spot(x, F - 66, .6, .8, 1.05); spot(x, F - 50, .5, .65, .85); } }
// 로비의 글자는 물건 앞에 섰을 때만 나온다
function hubHud(sx, sy) {
  const u = unit() * (touch.on ? 1.22 : 1), at = (x, y) => [(x - cam.x) * sx, (y - cam.y) * sy], tag = (name, wx, wy, extra) => { const [x, y] = at(wx, wy); g.shadowColor = '#05060a'; g.shadowBlur = 9 * u; for (let k = 0; k < 2; k++) { write(name, x, y, 18 * u, UI.bone, 'center', true); if (extra) write(extra, x, y - 24 * u, 15 * u, UI.brass, 'center', true); } g.shadowBlur = 0; if (!touch.on) keycap('E', x, y + 27 * u, u * .85); };
  if (covered()) return; const s = spotAt(me), e = !me.dead && nearExit(); if (e) { const n = team.filter(p => atDoor(p, e)).length; tag(e.trial ? WHO[{ 2: 'glutton', 4: 'smith', 7: 'solen' }[e.to]][1] : '출발', e.x, HUB.floor - 74, team.length > 1 ? `${n} / 2` : ''); }
  else if (s) tag(s.name, s.x, HUB.floor - 56, s === SPOTS[0] && net.wire && !net.mate && net.host ? `참가 코드 ${net.code}` : '');
  for (const p of pops) { const [x, y] = at(p.x, p.y - Math.min(14, p.t * .6)); g.globalAlpha = clamp((70 - p.t) / 20, 0, 1); write(p.text, x, y, 17 * u, p.color, 'center', true); } g.globalAlpha = 1; cross();
}
