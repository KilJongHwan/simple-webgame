'use strict';
// 도감. 처음 손에 넣거나 마주친 것이 기록되고, 쓰러져도 남는다. 둘이 할 때는 각자 자기 도감을 채운다
const book = { open: false, page: 0, at: 0, over: -1, fresh: [], was: '', seen: {}, pic: {} };
try { const s = JSON.parse(localStorage.getItem('hush-cargo-book')); if (s && typeof s === 'object') book.seen = s; } catch { /* 저장소를 못 쓰는 환경 */ }
const DEATHS = { spike: '가시 위의 추락', arrow: '벽에서 날아온 화살', fall: '너무 높은 곳', burn: '불길', bomb: '제 손의 폭탄', slime: '덩이의 몸통', spider: '천장에서 온 거미', bat: '밤박쥐의 습격', worm: '땅벌레의 한입', keeper: '주인의 주먹', beam: '주인의 눈빛', shelf: '넘어진 책장', press: '프레스 아래' };
const MOBS = { slime: { [WATER]: '이슬 덩이', [OIL]: '기름 덩이', [ACID]: '독 덩이', [LAVA]: '용암 덩이', [POWDER]: '화약 덩이' }, spider: '천장 거미', bat: '밤박쥐', worm: '눈먼 땅벌레' };
const where = f => STAGES.filter(f).map(s => s.name).join(' · ');
const PAGES = [
  { name: '보물', color: '#ffd24a', list: [['vase', '백자 항아리', '깨면 금이나 폭탄, 하트'], ['crown', '잠든 왕의 왕관', '금과 보석을 끌어당긴다'], ['chest', '봉인된 상자', '휘두르는 망치'], ['sun', '태양석', '곁의 적을 태우고 얼음을 녹인다'], ['skull', '수정 해골', '적이 달아나지만 소리가 샌다'], ['idol', '황금 불상', '다칠 일을 대신 받는다'], ['musicbox', '오르골', '드는 동안 아무도 깨지 않는다'], ['egg', '땅벌레의 알', '땅벌레가 물지 않는다'], ['moai', '거대 석상', '벽을 부수며 나아간다']].map(([id, name, note]) => ({ id, name, note, art: () => shot(id) })) },
  { name: '유물', color: '#8ff5c0', list: [['socks', '날아도 소리가 나지 않는다'], ['mitts', '보물이 덜 깨진다'], ['bell', '몬스터가 소리에 깨지 않는다'], ['claw', '드릴이 세진다'], ['lamp', '멀리까지 밝힌다'], ['nose', '먼 보물의 냄새를 맡는다'], ['wings', '연료통이 커진다'], ['fangs', '여섯을 잡으면 하트 하나'], ['cape', '높이 떨어져도 다치지 않는다'], ['drum', '밟으면 충격파가 인다'], ['horn', '공격이 세진다'], ['cracker', '폭탄이 커지고 나는 안 다친다']].map(([id, note]) => ({ id, name: GOODS[id], note, tone: SETS[setOf[id]].color, art: () => shot(id) })) },
  { name: '주민', color: '#c77dff', list: [
    ...Object.entries(MOBS.slime).map(([c, name]) => ({ id: 'slime' + c, name, note: where(s => s.slime.includes(+c)), art: () => shot('slime' + c) })),
    { id: 'spider', name: MOBS.spider, note: '머리 위에서 기다린다', art: () => shot('spider') }, { id: 'bat', name: MOBS.bat, note: '보물을 채 간다', art: () => shot('bat') }, { id: 'worm', name: MOBS.worm, note: '소리가 난 자리를 덮친다', art: () => shot('worm') },
    ...['온실지기 두더지', '고해 신부 부엉이', '전당포 고양이', '화부 로봇', '달 아기', '사서 문어'].map((name, k) => ({ id: KEEPERS[k].id + '!', name, note: STAGES[k].name, art: () => shot('boss' + k) }))] },
  { name: '여정', color: '#6ae8d0', list: [...[1, 2, 3, 6, 4, 5].map(s => ({ id: 'map' + s, name: STAGES[s - 1].name, note: ['잠의 문턱', '유리로 지은 기도', '밤에만 서는 장', '식지 않은 화로', '도시의 요람', '가라앉은 서고'][s - 1], draw: (x, y, r) => scenery(s - 1, { x: x - r, y: y - r * .66, w: r * 2, h: r * 1.32 }, r / 37) })), ...ENDS.map((e, n) => ({ id: 'end-' + e, name: ['새벽', '추격', '자장가'][n], note: ['들키지 않고 떠났다', '성난 주인들이 따라왔다', '오르골과 함께 떠났다'][n], draw: (x, y, r) => endMark(n, x, y, r / 24, true) }))] },
  { name: '최후', color: '#ff6b7d', list: Object.keys(DEATHS).map(id => ({ id: 'die-' + id, name: DEATHS[id], note: '', draw: (x, y, r) => { if (id === 'worm') return maw(x, y, r * .75); const was = killer; killer = id; cause(x, y, r / (id === 'keeper' || id === 'beam' ? 88 : 66)); killer = was; } })) }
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
  const was = [vg, slimes.splice(0), bats.splice(0), VW, VH, { ...worm }], boss1 = id.startsWith('boss') && KEEPERS[+id[4]], s = { x: 30, y: 30, c: +id.slice(5) || STONE, awake: true, hp: 1, hit: 0, sq: 0 }; let [c, q] = sheet(840, 840);
  try {
    if (SPR[id] && !boss1) { c = fine(id); q = c.getContext('2d'); }
    else {
      vg = q; q.scale(RES, RES); VW = VH = 400;
      if (boss1) { const old = SPR[boss1.id]; SPR[boss1.id] = fine(boss1.id); try { drawBoss(boss1, 25, 25, 'open', 0); } finally { SPR[boss1.id] = old; } }
      else if (id === 'worm') { Object.assign(worm, { on: true, x: 38, y: 20, a: .5, hit: 0, bite: 0, seg: Array.from({ length: 22 }, (_, k) => ({ x: 38 - k * 1.1 + Math.sin(k * .42) * 9, y: 20 + k * 1.5 })) }); drawWorm(0, 0); }
      else { if (id === 'bat') bats.push(s); else slimes.push({ ...s, spider: id === 'spider' }); drawMobs(0, 0); }
    }
  } finally { RES = res; vg = was[0]; slimes.splice(0, slimes.length, ...was[1]); bats.splice(0, bats.length, ...was[2]); [VW, VH] = [was[3], was[4]]; Object.assign(worm, was[5]); }
  return book.pic[id] = trimmed(c, q);
}
function shade1(id, c) {
  const k = '?' + id; if (book.pic[k]) return book.pic[k]; const [d, q] = sheet(c.width, c.height);
  q.drawImage(c, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#3b3266'; q.fillRect(0, 0, d.width, d.height); return book.pic[k] = d;
}

// ---------- 기록 ----------
function note(id) {
  const n = book.seen[id] || 0; if (n && !id.startsWith('die-')) return; book.seen[id] = n + 1;
  // 구역 이름과 쓰러진 까닭은 화면에 이미 크게 나온다
  if (!n && !/^(map|die-)/.test(id)) { const e = PAGES.flatMap(p => p.list).find(v => v.id === id); if (e) { book.fresh.push({ e, t: 0 }); sfx.gem(); } }
  try { localStorage.setItem('hush-cargo-book', JSON.stringify(book.seen)); } catch { /* 저장소를 못 쓰는 환경 */ }
}
// 화면에 보이는 상태만 읽으므로 방장과 친구 모두 같은 방법으로 기록한다
function jot() {
  const now1 = mode, ended = now1 === 'over' && book.was !== 'over'; book.was = now1; if (now1 !== 'play') book.fresh.length = 0; if (book.fresh.length && ++book.fresh[0].t > 150) book.fresh.shift();
  if (runFrom !== 1) return; if (ended && DEATHS[killer]) note('die-' + killer); if (now1 !== 'play' || P.dead) return;
  const near = (o, r) => Math.hypot(o.x - me.x, o.y - me.y) < r; note('map' + stage);
  if (me.held && KIND[me.held.name]) note(me.held.name); for (const id of relics) note(id);
  for (const s of slimes) if (near(s, 34)) note(s.spider ? 'spider' : 'slime' + s.c); for (const b of bats) if (near(b, 40)) note('bat');
  if (worm.on && near(worm, 110)) note('worm'); if (shop.on && here()) note(boss().id + '!');
}

// ---------- 화면 ----------
const wide = () => PAGES[book.page].list.length > 12 ? 5 : 4;
function bookSpots() {
  const u = Math.min(cv.width / 960, cv.height / 560), w = 900 * u, h = 510 * u, x = (cv.width - w) / 2, y = (cv.height - h) / 2 + 8 * u, p = PAGES[book.page], cols = wide(), s = (cols > 4 ? 92 : 118) * u, gap = 12 * u, x0 = x + 28 * u, y0 = y + 104 * u;
  return { u, x, y, w, h, shut: { x: x + w - 34 * u, y: y - 18 * u, w: 52 * u, h: 52 * u }, tabs: PAGES.map((_, k) => ({ x: x + 28 * u + k * 106 * u, y: y + 24 * u, w: 98 * u, h: 54 * u })), cells: p.list.map((_, k) => ({ x: x0 + k % cols * (s + gap), y: y0 + (k / cols | 0) * (s + gap), w: s, h: s })), side: { x: x + 566 * u, y: y0, w: w - 594 * u, h: h - 132 * u } };
}
function openBook() { book.open = true; book.over = -1; turnPage(book.page); }
function turnPage(k) { book.page = (k + PAGES.length) % PAGES.length; book.at = Math.max(0, PAGES[book.page].list.findIndex(e => known(e.id))); }
function bookClick() {
  const b = bookSpots(), tab = b.tabs.findIndex(pointed), cell = b.cells.findIndex(pointed); if (pointed(b.shut) || !pointed(b) && tab < 0) { book.open = false; return; }
  if (tab >= 0) turnPage(tab); else if (cell >= 0) book.at = cell;
}
function bookKey(code) {
  const n = PAGES[book.page].list.length, go = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1, ArrowUp: -wide(), KeyW: -wide(), ArrowDown: wide(), KeyS: wide() }[code];
  if (code === 'Escape' || code === 'Enter' || code === 'Space') book.open = false; else if (code === 'Tab') turnPage(book.page + 1); else if (go && book.at + go >= 0 && book.at + go < n) book.at += go;
}
function entry(e, x, y, r) {
  const got = known(e.id); if (e.art) sprite(got ? e.art() : shade1(e.id, e.art()), x, y, r * 1.7); else if (got) { g.save(); e.draw(x, y, r); g.restore(); } else label('?', x, y, r * 1.1, '#4d4380', 'center');
}
function drawBook() {
  const b = bookSpots(), { u } = b, p = PAGES[book.page], h = touch.on ? -1 : b.cells.findIndex(pointed); if (h !== book.over) { book.over = h; if (h >= 0) book.at = h; }
  dim(.78); box(b.x, b.y, b.w, b.h, 26 * u, '#1d1836', '#0d0a16', 6 * u); box(b.x + 5 * u, b.y + 5 * u, b.w - 10 * u, b.h - 10 * u, 21 * u, null, '#4a3f7a', 2 * u);
  PAGES.forEach((q, k) => { const t = b.tabs[k], on = k === book.page, n = filled(q), all = n === q.list.length; box(t.x, t.y, t.w, t.h, 16 * u, on ? q.color : pointed(t) && !touch.on ? '#3a3068' : '#282148', all ? '#fff4cc' : null, 3 * u); font(20 * u); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = on ? '#1d1226' : '#cfc8f0'; g.fillText(q.name, t.x + t.w / 2, t.y + 20 * u); font(13 * u); g.fillText(`${n} / ${q.list.length}`, t.x + t.w / 2, t.y + 41 * u); });
  p.list.forEach((e, k) => { const c = b.cells[k], on = k === book.at, got = known(e.id); box(c.x, c.y, c.w, c.h, 16 * u, got ? '#2f2758' : '#17122c', on ? '#fff' : got ? e.tone || p.color : '#2c2450', (on ? 4 : 2) * u); g.save(); g.beginPath(); g.roundRect(c.x, c.y, c.w, c.h, 16 * u); g.clip(); entry(e, c.x + c.w / 2, c.y + c.h / 2, c.w * .38); g.restore(); });
  const e = p.list[book.at], s = b.side, got = known(e.id), x = s.x + s.w / 2, fit = (t, y, size, c) => { font(size); const w = g.measureText(t).width, m = s.w - 28 * u; label(t, x, y, Math.min(size, size * m / w), c, 'center'); };
  box(s.x, s.y, s.w, s.h, 20 * u, '#120e26', '#4a3f7a', 2 * u); const v = g.createRadialGradient(x, s.y + s.h * .38, 0, x, s.y + s.h * .38, 130 * u); v.addColorStop(0, got ? 'rgba(255,226,160,.26)' : 'rgba(120,100,200,.12)'); v.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = v; g.fillRect(s.x, s.y, s.w, s.h);
  g.save(); g.beginPath(); g.roundRect(s.x + 2 * u, s.y + 2 * u, s.w - 4 * u, s.h - 4 * u, 18 * u); g.clip(); entry(e, x, s.y + s.h * .38, 86 * u); g.restore(); fit(got ? e.name : '미발견', s.y + s.h * .74, 28 * u, got ? e.tone || p.color : '#6d659a'); const n = book.seen[e.id], line = !got ? '' : e.id.startsWith('die-') ? `${n}회` : e.note; if (line) fit(line, s.y + s.h * .86, 16 * u, '#e6e0ff');
  const c = b.shut; box(c.x, c.y, c.w, c.h, c.w / 2, '#4a3f7a', '#0d0a16', 4 * u); g.strokeStyle = '#fff'; g.lineWidth = 4 * u; g.lineCap = 'round'; g.beginPath(); for (const q of [-1, 1]) { g.moveTo(c.x + c.w / 2 - 8 * u, c.y + c.h / 2 - 8 * u * q); g.lineTo(c.x + c.w / 2 + 8 * u, c.y + c.h / 2 + 8 * u * q); } g.stroke(); cross();
}
// 새로 적힌 것 알림
function drawFresh() {
  const f = book.fresh[0]; if (!f) return; const u = unit(), k = Math.min(1, f.t / 14, (150 - f.t) / 14), w = 250 * u, h = 62 * u, x = cv.width / 2 - w / 2, y = cv.height * .15; g.globalAlpha = Math.max(0, k);
  box(x, y - (1 - k) * 20 * u, w, h, 18 * u, 'rgba(18,14,38,.92)', f.e.tone || '#ffd24a', 2.5 * u); g.save(); entry(f.e, x + 36 * u, y + h / 2 - (1 - k) * 20 * u, 23 * u); g.restore(); font(20 * u); const m = Math.min(1, 160 * u / g.measureText(f.e.name).width); label(f.e.name, x + 74 * u, y + h / 2 - (1 - k) * 20 * u, 20 * u * m, '#fff', 'left'); g.globalAlpha = 1;
}
