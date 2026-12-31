'use strict';
// 도감. 처음 손에 넣거나 마주친 것이 기록되고, 쓰러져도 남는다. 둘이 할 때는 각자 자기 도감을 채운다
const book = { open: false, page: 0, at: 0, over: -1, fresh: [], was: '', seen: {}, pic: {} };
try { const s = JSON.parse(localStorage.getItem('hush-cargo-book')); if (s && typeof s === 'object') book.seen = s; } catch { /* 저장소를 못 쓰는 환경 */ }
const DEATHS = { spike: '가시', arrow: '화살', fall: '추락', burn: '화상', bomb: '폭발', slime: '감지기', spider: '집게 기계', bat: '회수 드론', gunner: '무장 드론', palm: '더듬는 손', keeper: '상인', beam: '광선', shelf: '책장', press: '프레스', glutton: '오르구', warden: '야경꾼', beetle: '순찰 기갑', smith: '바르단', echo: '메아리' };
const MOBS = { slime: { [WATER]: '냉각액 감지기', [OIL]: '윤활유 감지기', [ACID]: '산성 감지기', [LAVA]: '쇳물 감지기', [POWDER]: '화약 감지기' }, spider: '집게 기계', bat: '회수 드론', gunner: '무장 드론', palm: '더듬는 손' };
const where = f => STAGES.filter(f).map(s => s.name).join(' · ');
const PAGES = [
  { name: '보물', list: [['vase', '도자기', '깨뜨리면 금이나 체력'], ['crown', '왕관', '주변의 금과 보석을 끌어당김'], ['chest', '상자', '단단해서 무기로 쓸 수 있음'], ['sun', '태양로', '가까운 적을 태우고 얼음을 녹임'], ['skull', '수정 해골', '적이 피하지만 계속 소리가 남'], ['idol', '황금 기관상', '피해를 대신 받음'], ['musicbox', '오르골', '들고 있으면 적이 깨지 않음'], ['egg', '배양 알', '더듬는 손이 해치지 않음'], ['moai', '석상', '벽을 부수며 이동'], ['tooth', OFFER_NAME.tooth, '신전에 바치면 굶주린 드릴'], ['eyeball', OFFER_NAME.eyeball, '신전에 바치면 뜬 눈'], ['glassheart', OFFER_NAME.glassheart, '신전에 바치면 유리 심장'], ['pauldron', '바르단의 어깨 갑옷', '몸에서 뜯어낸 철'], ['breastplate', '바르단의 가슴 갑옷', '용광로를 가리던 철'], ['ironheart', '바르단의 심장', '도시의 종을 녹인 불'], ['lantern', '오르구의 등불', '사람을 꾀던 빛'], ['deadbell', '마지막 종', '오르구가 삼킨 도시의 종']].map(([id, name, note]) => ({ id, name, note, art: () => shot(id) })) },
  { name: '장비', list: [['leap', '공중에서 한 번 더 뛰어오름'], ['hook', '겨눈 벽으로 몸을 끌어당김'], ['jet', '연료가 있는 동안 날아오름'], ['clock', '적과 상인을 소리로 유인'], ['echo', '모은 소음을 한꺼번에 터뜨림'], ['lens', '여섯 번 쏘는 광선, 아주 시끄러움'], ['steel', '단단한 돌과 벽돌을 뚫음'], ['hunger', '과열이 없지만 돈이나 체력을 먹음'], ['gaze', '모든 보물이 보이지만 소음이 가라앉지 않음'], ['glass', '보물값 두 배, 체력은 하나']].map(([id, note]) => ({ id, name: GOODS[id], note, art: () => shot(id) })) },
  { name: '유물', list: [['socks', '드릴과 비행 소리 감소'], ['mitts', '보물 손상 절반'], ['bell', '적이 소리에 깨지 않음'], ['claw', '드릴 강화'], ['lamp', '시야 확장'], ['nose', '먼 보물의 위치 표시'], ['wings', '천천히 내려오고 연료가 늘어남'], ['fangs', '적 여섯 처치마다 체력 회복'], ['cape', '낙하 피해 없음'], ['drum', '밟을 때 충격파'], ['horn', '공격력 증가'], ['cracker', '메아리가 커지고, 깨진 보물이 충격파를 냄']].map(([id, note]) => ({ id, name: GOODS[id], note, art: () => shot(id) })) },
  { name: '몬스터', list: [
    ...Object.entries(MOBS.slime).map(([c, name]) => ({ id: 'slime' + c, name, note: where(s => s.slime.includes(+c)), art: () => shot('slime' + c) })),
    { id: 'spider', name: MOBS.spider, note: '천장에 매달려 있다가 떨어짐', art: () => shot('spider') }, { id: 'bat', name: MOBS.bat, note: '보물을 훔쳐 감', art: () => shot('bat') }, { id: 'gunner', name: MOBS.gunner, note: '벽을 뚫고 쫓아와 겨눠 쏨', art: () => shot('gunner') }, { id: 'palm', name: MOBS.palm, note: '소리가 난 곳을 더듬어 움켜쥠', art: () => shot('palm') }, { id: 'glutton', name: '오르구', note: '메아리를 삼킨 자', art: () => shot('glutton') }, { id: 'warden', name: '야경꾼', note: '한 층에 오래 머물면 나타남', art: () => shot('warden') }, { id: 'beetle', name: '순찰 기갑', note: '밟으면 뒤집힘', art: () => shot('beetle') }, { id: 'smith', name: '바르단', note: '종을 녹인 자', art: () => shot('smith') },
    ...['채굴 상인', '성당 상인', '전당 상인', '화로 상인', '요람 상인', '기록 상인'].map((name, k) => ({ id: KEEPERS[k].id + '!', name, note: STAGES[k].name, art: () => shot('boss' + k) }))] },
  { name: '지역', list: [...[1, 2, 3, 6, 4, 5].map(s => ({ id: 'map' + s, name: STAGES[s - 1].name, note: ['1층', '2층', '2~3층', '3층', '4층', '5층'][[1, 2, 3, 6, 4, 5].indexOf(s)], draw: (x, y, r) => scenery(s - 1, { x: x - r, y: y - r * .66, w: r * 2, h: r * 1.32 }, r / 37) })), ...ENDS.map((e, n) => ({ id: 'end-' + e, name: ['새벽', '추격', '자장가'][n], note: '엔딩', draw: (x, y, r) => endMark(n, x, y, r / 24, true) }))] },
  { name: '기록', list: Object.keys(TAPES).map(id => ({ id: 'rec-' + id, tape: id, name: TAPES[id].name, note: '', draw: (x, y, r) => drawReel(g, x, y + r * .8, r / 9, TAPES[id].c, .6) })) },
  { name: '사망 원인', list: Object.keys(DEATHS).map(id => ({ id: 'die-' + id, name: DEATHS[id], note: '', draw: (x, y, r) => { const was = killer; killer = id; cause(x, y, r / (id === 'keeper' || id === 'beam' ? 88 : 66)); killer = was; } })) }
];
const known = id => id.startsWith('end-') ? foundEnds.includes(id.slice(4)) : !!book.seen[id];
const filled = p => p.list.filter(e => known(e.id)).length, bookSum = () => [PAGES.reduce((n, p) => n + filled(p), 0), PAGES.reduce((n, p) => n + p.list.length, 0)];
// 도감의 그림은 게임보다 세 배 촘촘하게 다시 그리고 빈 테두리를 잘라 낸다
function fine(name) { const was = [SPR[name], WHITE[name]], c = bake(name, ...was[0].how); [SPR[name], WHITE[name]] = was; return c; }
function trimmed(c, q) {
  const { width: w, height: h } = c, d = q.getImageData(0, 0, w, h).data; let a = w, b = h, x1 = 0, y1 = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 8) { a = Math.min(a, x); b = Math.min(b, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const [o, p] = sheet(x1 - a + 1, y1 - b + 1); p.drawImage(c, -a, -b); return o;
}
function shot(id) {
  if (book.pic[id]) return book.pic[id]; const res = RES; RES = 12;
  const was = [vg, slimes.splice(0), bats.splice(0), VW, VH, palms.map(o => ({ ...o }))], look1 = id.startsWith('look') ? +id.slice(4) : -1, boss1 = id.startsWith('boss') && KEEPERS[+id[4]], s = { x: 30, y: 30, c: +id.slice(5) || STONE, awake: true, hp: 1, hit: 0, sq: 0 }; let [c, q] = sheet(840, 840);
  try {
    if (SPR[id] && !boss1) { c = fine(id); q = c.getContext('2d'); }
    else {
      vg = q; q.scale(RES, RES); VW = VH = 400;
      if (boss1) { const old = SPR[boss1.id]; SPR[boss1.id] = fine(boss1.id); try { drawBoss(boss1, 25, 25, 'open', 0); } finally { SPR[boss1.id] = old; } }
      else if (look1 >= 0) { q.translate(30, 34); q.scale(1.35, 1.35); q.translate(-30, -34); drawFigure(q, 32, 41, doll(look1)); }
      else if (id === 'palm') { Object.assign(palms[0], newPalm(), { on: true, x: 36, y: 26, a: -.5, seg: [4, 62, 8, 52, 14, 43, 22, 35] }); drawPalm(palms[0], 0, 0); }
      else { if (id === 'bat' || id === 'gunner') bats.push({ ...s, gun: id === 'gunner' ? 1 : 0, vx: 1, vy: .2 }); else slimes.push({ ...s, spider: id === 'spider' }); drawMobs(0, 0); }
    }
  } finally { RES = res; vg = was[0]; slimes.splice(0, slimes.length, ...was[1]); bats.splice(0, bats.length, ...was[2]); [VW, VH] = [was[3], was[4]]; palms.forEach((o, k) => Object.assign(o, was[5][k])); }
  return book.pic[id] = trimmed(c, q);
}
function shade1(id, c) {
  const k = '?' + id; if (book.pic[k]) return book.pic[k]; const [d, q] = sheet(c.width, c.height);
  q.drawImage(c, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#2f3342'; q.fillRect(0, 0, d.width, d.height); return book.pic[k] = d;
}

// ---------- 기록 ----------
function note(id) {
  const n = book.seen[id] || 0; if (n && !id.startsWith('die-')) return; const had = LOOKS.map((_, k) => owned(k)); book.seen[id] = n + 1; LOOKS.forEach((L, k) => { if (!had[k] && owned(k)) book.fresh.push({ e: { id: 'look' + (k * 2 + (myLook & 1)), name: L.name, art: () => shot('look' + (k * 2 + (myLook & 1))) }, t: 0, open: true }); });
  // 구역 이름과 쓰러진 까닭은 화면에 이미 크게 나온다
  if (!n && !/^(map|die-)/.test(id)) { const e = PAGES.flatMap(p => p.list).find(v => v.id === id); if (e) { book.fresh.push({ e, t: 0 }); sfx.gem(); } }
  try { localStorage.setItem('hush-cargo-book', JSON.stringify(book.seen)); } catch { /* 저장소를 못 쓰는 환경 */ }
}
// 화면에 보이는 상태만 읽으므로 방장과 친구 모두 같은 방법으로 기록한다
function jot() {
  const now1 = mode, ended = now1 === 'over' && book.was !== 'over'; book.was = now1; if (ended && runFrom === 1 && DEATHS[killer]) note('die-' + killer); if (now1 === 'win' && runFrom === 1) note('rec-' + scene.kind); if (now1 !== 'play' || !depth) return; if (book.fresh.length && ++book.fresh[0].t > 150) book.fresh.shift();
  for (const r of reels) if (r.got && Math.hypot(r.x - me.x, r.y - me.y) < 60) note('rec-' + r.tape);
  if (runFrom !== 1 || P.dead) return;
  const near = (o, r) => Math.hypot(o.x - me.x, o.y - me.y) < r; note('map' + stage);
  if (me.held && KIND[me.held.name]) note(me.held.name); for (const id of relics) note(id); for (const id of [kit.move, kit.tool, kit.drill ? 'steel' : '', ...curses]) if (id) note(id);
  for (const s of slimes) if (near(s, 34)) note(s.beetle ? 'beetle' : s.spider ? 'spider' : 'slime' + s.c); for (const b of bats) if (near(b, 40)) note('bat');
  if (palms.some(o => o.on && near(o, 110))) note('palm'); if (foe.on && near(foe, 150)) note('glutton'); if (smith.on && near(smith, 150)) note('smith'); if (warden.on && near(warden, 200)) note('warden'); if (shop.on && here()) note(boss().id + '!');
}

// ---------- 화면 ----------
const wide = () => { const n = PAGES[book.page].list.length; return n > 15 ? 6 : n > 12 ? 5 : 4; };
function bookSpots() {
  const b = sheetSpots(), { u } = b, p = PAGES[book.page], cols = wide(), s = [114, 92, 76][cols - 4] * u, gap = 12 * u; let tx = b.x + 128 * u; g.font = `600 ${16 * u}px ${SANS}`;
  return { ...b, tabs: PAGES.map(q => { const w = g.measureText(q.name).width + 30 * u, t = { x: tx, y: b.y + 18 * u, w, h: 44 * u }; tx += w; return t; }), cells: p.list.map((_, k) => ({ x: b.x + 28 * u + k % cols * (s + gap), y: b.y + 92 * u + (k / cols | 0) * (s + gap), w: s, h: s })), side: { x: b.x + 566 * u, y: b.y + 92 * u, w: b.w - 594 * u, h: 366 * u } };
}
function openBook() { hush(); book.open = true; book.over = -1; turnPage(book.page); }
function turnPage(k) { book.page = (k + PAGES.length) % PAGES.length; book.at = Math.max(0, PAGES[book.page].list.findIndex(e => known(e.id))); }
function bookClick() {
  const b = bookSpots(), tab = b.tabs.findIndex(pointed), cell = b.cells.findIndex(pointed); if (pointed(b.shut) || !pointed(b)) { book.open = false; return; }
  if (tab >= 0) turnPage(tab); else if (cell >= 0) book.at = cell;
}
function bookKey(code) {
  const n = PAGES[book.page].list.length, go = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1, ArrowUp: -wide(), KeyW: -wide(), ArrowDown: wide(), KeyS: wide() }[code];
  if (code === 'Escape' || code === 'Enter' || code === 'Space' || code === 'KeyE') book.open = false; else if (code === 'Tab') turnPage(book.page + 1); else if (go && book.at + go >= 0 && book.at + go < n) book.at += go;
}
function entry(e, x, y, r) {
  const got = e.id.startsWith('look') || known(e.id); if (e.art) sprite(got ? e.art() : shade1(e.id, e.art()), x, y, r * 1.7); else if (got) { g.save(); e.draw(x, y, r); g.restore(); } else write('?', x, y, r * .9, 'rgba(236,229,214,.16)', 'center');
}
function drawBook() {
  const b = bookSpots(), { u } = b, p = PAGES[book.page], h = touch.on ? -1 : b.cells.findIndex(pointed); if (h !== book.over) { book.over = h; if (h >= 0) book.at = h; }
  drawSheet(b, '도감'); PAGES.forEach((q, k) => { const t = b.tabs[k], on = k === book.page, hot = !touch.on && pointed(t), x = t.x + t.w / 2; write(q.name, x, t.y + t.h / 2, 16 * u, on || hot ? UI.bone : UI.mute, 'center', on); if (on) { g.fillStyle = UI.brass; g.fillRect(t.x + 15 * u, t.y + t.h - 4 * u, t.w - 30 * u, 1.6 * u); } });
  write(`${filled(p)} / ${p.list.length}`, b.shut.x - 14 * u, b.y + 40 * u, 15 * u, filled(p) === p.list.length ? UI.brass : UI.mute, 'right'); g.fillStyle = UI.line; g.fillRect(b.x + 28 * u, b.y + 72 * u, b.w - 56 * u, u);
  p.list.forEach((e, k) => { const c = b.cells[k]; drawCell(c, u, k === book.at, known(e.id)); g.save(); g.beginPath(); g.rect(c.x, c.y, c.w, c.h); g.clip(); entry(e, c.x + c.w / 2, c.y + c.h / 2, c.w * .37); g.restore(); });
  const e = p.list[book.at], s = b.side, got = known(e.id), x = s.x + s.w / 2, fit = (t, y, size, c, bold) => { g.font = `${bold ? 600 : 400} ${size}px ${SANS}`; const w = g.measureText(t).width, m = s.w - 32 * u; write(t, x, y, Math.min(size, size * m / w), c, 'center', bold); };
  drawStand(s, u); if (got && e.tape) { drawTape(e, s, u); cross(); return; } g.save(); g.beginPath(); g.rect(s.x, s.y, s.w, s.h); g.clip(); entry(e, x, s.y + s.h * .4, 80 * u); g.restore(); fit(got ? e.name : '미발견', s.y + s.h * .76, 24 * u, got ? UI.bone : UI.mute, true); const line = !got ? '' : e.id.startsWith('die-') ? `${book.seen[e.id]}회` : e.note; if (line) fit(line, s.y + s.h * .87, 15 * u, UI.mute); cross();
}
// 새로 찾은 것과 새로 열린 캐릭터 알림
function drawFresh() {
  const f = book.fresh[0]; if (!f) return; const u = unit(), k = clamp(Math.min(f.t / 14, (150 - f.t) / 14), 0, 1), w = 250 * u, h = 58 * u, x = cv.width / 2 - w / 2, y = cv.height * .15 - (1 - k) * 14 * u; g.globalAlpha = k;
  box(x, y, w, h, 3 * u, UI.panel, UI.line, u); g.fillStyle = UI.brass; g.fillRect(x, y, 2.5 * u, h); g.save(); entry(f.e, x + 36 * u, y + h / 2, 21 * u); g.restore(); write(f.e.tape ? '기록 발견' : f.open ? '캐릭터 해금' : '도감 등록', x + 72 * u, y + 19 * u, 12 * u, UI.brass, 'left'); write(f.e.name, x + 72 * u, y + 38 * u, 17 * u, UI.bone, 'left', true); g.globalAlpha = 1;
}
let myLook = loadLook(); me.look = myLook;
