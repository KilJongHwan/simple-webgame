'use strict';
// 화면의 공통 모양: 먹색 바탕, 상아색 글자, 황동색 하나만 강조로 쓴다
const UI = { ink: '#0b0d13', panel: 'rgba(15,17,24,.96)', cell: '#1a1d27', line: 'rgba(236,226,204,.15)', bone: '#ece5d6', mute: '#8f8d92', brass: '#cfab6b', red: '#c4554a' };
const SANS = '"Pretendard","Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",system-ui,sans-serif', SERIF = 'Georgia,"Noto Serif KR","Nanum Myeongjo",Batang,serif';
function write(t, x, y, size, color, align, bold, face) { g.font = `${bold ? 600 : 400} ${size}px ${face || SANS}`; g.textAlign = align || 'left'; g.textBaseline = 'middle'; g.fillStyle = color || UI.bone; g.fillText(t, x, y); }
const opt = { vol: 8, tune: 7, shake: 1, buzz: 1 }; try { const o = JSON.parse(localStorage.getItem('hush-cargo-options')); if (o) { if (o.vol >= 0 && o.vol <= 10) opt.vol = Math.round(o.vol); if (o.tune >= 0 && o.tune <= 10) opt.tune = Math.round(o.tune); opt.shake = o.shake ? 1 : 0; opt.buzz = o.buzz ? 1 : 0; } } catch { /* 저장소를 못 쓰는 환경 */ }
function keepOpt() { sfx.level(opt.vol / 10, opt.tune / 10); try { localStorage.setItem('hush-cargo-options', JSON.stringify(opt)); } catch { /* 저장소를 못 쓰는 환경 */ } }
sfx.level(opt.vol / 10, opt.tune / 10);
// 화면을 덮는 것이 열리면 누르고 있던 조작을 모두 놓는다
function hush() { for (const k in input) if (k !== 'mx' && k !== 'my') input[k] = 0; dropTouch(); }
const covered = () => !!(menu.on || book.open || lobby.open);

// ---------- 도감과 캐릭터가 함께 쓰는 판 ----------
function sheetSpots() { const u = Math.min(cv.width / 960, cv.height / 560), w = 900 * u, h = 490 * u, x = (cv.width - w) / 2, y = (cv.height - h) / 2; return { u, x, y, w, h, shut: { x: x + w - 60 * u, y: y + 16 * u, w: 44 * u, h: 44 * u } }; }
function drawSheet(b, name) {
  const { u } = b; dim(.72); box(b.x, b.y, b.w, b.h, 4 * u, UI.panel, UI.line, 1.5 * u); write(name, b.x + 30 * u, b.y + 40 * u, 24 * u, UI.bone, 'left', true);
  const c = b.shut, m = c.w / 2, r = 7 * u; g.strokeStyle = pointed(c) && !touch.on ? UI.bone : UI.mute; g.lineWidth = 1.6 * u; g.lineCap = 'round'; g.beginPath(); for (const q of [-1, 1]) { g.moveTo(c.x + m - r, c.y + m - r * q); g.lineTo(c.x + m + r, c.y + m + r * q); } g.stroke();
}
function drawCell(c, u, on, full1) { box(c.x, c.y, c.w, c.h, 3 * u, full1 ? UI.cell : 'rgba(255,255,255,.02)', on ? UI.brass : UI.line, (on ? 2 : 1) * u); }
function drawStand(s, u) { box(s.x, s.y, s.w, s.h, 3 * u, UI.ink, UI.line, u); const x = s.x + s.w / 2, y = s.y + s.h * .4, v = g.createRadialGradient(x, y, 0, x, y, 150 * u); v.addColorStop(0, 'rgba(236,214,170,.13)'); v.addColorStop(1, 'rgba(236,214,170,0)'); g.fillStyle = v; g.fillRect(s.x, s.y, s.w, s.h); }

// ---------- 메뉴 ----------
const menu = { on: '', at: 0, hot: -1, was: '' };
const onOff = v => v ? '켜기' : '끄기';
const LISTS = {
  title: () => [['시작', () => taught ? newRun(0) : startLesson()], ['튜토리얼', startLesson], ['설정', () => openMenu('option')]],
  pause: () => [['계속하기', closeMenu], ...(depth && role !== 'guest' ? [[lesson.on ? '건너뛰기' : '로비로', () => { closeMenu(); if (lesson.on) endLesson(); else newRun(0); }]] : []), ['설정', () => openMenu('option')], [role === 'solo' ? '타이틀로' : '나가기', () => { closeMenu(); toTitle(); }]],
  over: () => [['다시 시작', again], ...(role === 'guest' ? [['나가기', toTitle]] : [['로비로', () => newRun(0)]])],
  option: () => [['음악', d => { opt.tune = d ? clamp(opt.tune + d, 0, 10) : (opt.tune + 1) % 11; keepOpt(); }, `${opt.tune * 10}%`], ['효과음', d => { opt.vol = d ? clamp(opt.vol + d, 0, 10) : (opt.vol + 1) % 11; keepOpt(); sfx.gem(); }, `${opt.vol * 10}%`], ['화면 흔들림', () => { opt.shake ^= 1; keepOpt(); }, onOff(opt.shake)], ...(touch.on ? [['진동', () => { opt.buzz ^= 1; keepOpt(); }, onOff(opt.buzz)]] : []), ...(document.documentElement.requestFullscreen ? [['전체 화면', () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => { /* 막힌 환경 */ }); }, onOff(document.fullscreenElement)]] : []), ['조작법', () => openMenu('keys')], ['돌아가기', closeMenu]],
  keys: () => [['돌아가기', closeMenu]]
};
const trailMenu = [];
function openMenu(k) { if (!menu.on) hush(); trailMenu.push([menu.on, menu.at]); menu.on = k; menu.at = 0; menu.hot = -1; }
function closeMenu() { [menu.on, menu.at] = trailMenu.pop() || ['', 0]; menu.hot = -1; menu.was = listName(); }
const listName = () => menu.on || (mode === 'title' ? 'title' : mode === 'over' && tape.done && modeT > 25 || mode === 'win' && modeT >= scene.done ? 'over' : '');
function toTitle() { quitNet(); newRun(1); setMode('title'); }
function again() { if (role === 'guest') askAgain(); else newRun(mode === 'win' ? 1 : runFrom || 1, mode === 'win' ? null : trial); }
function menuSpots() {
  const k = listName(); if (!k) return []; const u = unit() * (touch.on ? 1.2 : 1), list = LISTS[k](), H1 = 46 * u, w = 300 * u, y0 = k === 'title' ? cv.height * .7 : k === 'over' ? cv.height * (mode === 'win' ? .87 : .78) : k === 'keys' ? cv.height * (touch.on ? .9 : .74) : cv.height / 2 - list.length * H1 / 2 + 10 * u;
  // 결과 화면에서는 가로로 놓는다
  return list.map((v, n) => k === 'over' ? { v, x: cv.width / 2 + (n - (list.length - 1) / 2) * 180 * u - 85 * u, y: y0 - H1 / 2, w: 170 * u, h: H1 } : { v, x: cv.width / 2 - w / 2, y: y0 + n * H1 - (k === 'title' ? 0 : H1 / 2), w, h: H1 });
}
function menuClick() { const n = menuSpots().findIndex(b => pointed(b)); if (n < 0) return false; menu.at = n; pickMenu(0); return true; }
function pickMenu(d) { const b = menuSpots()[menu.at]; if (!b || d && b.v.length < 3) return; if (b.v.length < 3) sfx.tick(); b.v[1](d); }
function menuKey(code) {
  const n = menuSpots().length, go = { ArrowUp: -1, KeyW: -1, ArrowDown: 1, KeyS: 1 }[code], side = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }[code]; if (!n) return false; const flat = listName() === 'over';
  if (go || flat && side) menu.at = (menu.at + (go || side) + n) % n; else if (side) pickMenu(side); else if (code === 'Enter' || code === 'Space') pickMenu(0); else if (code === 'Escape' && menu.on) closeMenu(); else return false; return true;
}
function drawMenu() {
  const k = listName(); if (k !== menu.was) { menu.was = k; if (!menu.on) menu.at = 0; } if (!k) return; const u = unit() * (touch.on ? 1.2 : 1), list = menuSpots(); menu.at = Math.min(menu.at, list.length - 1);
  if (menu.on) { dim(.74); write({ pause: '일시 정지', option: '설정', keys: '조작법' }[k], cv.width / 2, (k === 'keys' ? cv.height * (touch.on ? .1 : .26) : list[0].y - 34 * u), 26 * u, UI.bone, 'center', true); if (k === 'keys') controls(cv.width / 2, cv.height * (touch.on ? .5 : .48), unit() * 1.1); }
  if (!touch.on) { const h = list.findIndex(b => pointed(b)); if (h !== menu.hot) { menu.hot = h; if (h >= 0) menu.at = h; } }
  list.forEach((b, n) => {
    const on = n === menu.at, x = b.x + b.w / 2, y = b.y + b.h / 2, [name, , val] = b.v, c = on ? UI.bone : UI.mute; g.letterSpacing = 1.2 * u + 'px';
    if (val === undefined) { write(name, x, y, 20 * u, c, 'center', on); if (on) { const w = g.measureText(name).width / 2 + 16 * u; g.fillStyle = UI.brass; for (const s of [-1, 1]) { g.save(); g.translate(x + s * w, y); g.rotate(.785); g.fillRect(-2.6 * u, -2.6 * u, 5.2 * u, 5.2 * u); g.restore(); } } }
    else { write(name, b.x + 14 * u, y, 18 * u, c, 'left', on); write(val, b.x + b.w - 14 * u, y, 18 * u, on ? UI.brass : UI.mute, 'right', on); g.fillStyle = UI.line; g.fillRect(b.x + 6 * u, b.y + b.h - u, b.w - 12 * u, u); } g.letterSpacing = '0px';
  });
  if (menu.on || mode === 'title') cross();
}
// 폰에서는 세 개씩 두 줄로 크게 놓는다
function controls(x, mid, size) {
  const rows = touch.on ? 2 : 1, u = touch.on ? Math.min(cv.height / 330, cv.width / 720) : size; let y = mid;
  const key = t => X => keycap(t, X, y, u), btn = draw => X => { padBtn(X, y, 20 * u, PAD_INK, false); draw(X); }, list = touch.on
    ? [[X => pad(X, y, 20 * u, .7, 0), '이동'], [btn(X => chevrons(X, y, 8 * u, 1, -Math.PI / 2)), '점프', '공중에서 한 번 더'], [btn(X => chevrons(X, y, 6 * u, 2, 0)), '구르기'], [btn(X => prongs(X, y, 11 * u, 0)), '랜스', '누른 채 밀어 조준'], [btn(X => hand(X, y, u * .8, false)), '잡기 / 놓기', '밀었다 놓으면 던지기'], [btn(X => sprite(SPR.lens, X, y, 28 * u)), '도구']]
    : [[X => { keycap('A', X - 18 * u, y, u); keycap('D', X + 18 * u, y, u); }, '이동'], [key('SPACE'), '점프', '공중에서 한 번 더'], [key('SHIFT'), '구르기'], [X => mouse(X, y, u, false), '랜스'], [X => mouse(X, y, u, true), '잡기', '휘두르며 놓으면 던지기'], [key('Q'), '도구'], [key('E'), '타기 / 사기']];
  const n = Math.ceil(list.length / rows), gap = Math.min((touch.on ? 215 : 128) * u, cv.width * .96 / n);
  list.forEach(([draw, name, more], k) => { const X = x + (k % n - (n - 1) / 2) * gap; y = mid + ((k / n | 0) - (rows - 1) / 2) * 104 * u - (rows - 1) * 16 * u; draw(X); write(name, X, y + 38 * u, 14 * u, UI.bone, 'center', true); if (more) write(more, X, y + 57 * u, 11.5 * u, touch.on ? '#b9b4ae' : UI.mute, 'center'); });
}
// 폰에서는 오른쪽 위에 멈춤 표시가 있다
const pauseSpot = () => { const s = 44 * DPR; return { x: cv.width - s - 10 * DPR, y: 6 * DPR, w: s, h: s }; };
function drawPause() { if (!touch.on || mode !== 'play') return; const b = pauseSpot(); g.fillStyle = 'rgba(236,229,214,.8)'; for (const k of [-1, 1]) g.fillRect(b.x + b.w / 2 + k * 5 * DPR - 1.7 * DPR, b.y + b.h / 2 - 8 * DPR, 3.4 * DPR, 16 * DPR); }
// 어떤 화면이 열려 있든 누름은 여기로 온다
function tapUI() { if (book.open) bookClick(); else if (menu.on && !menuClick() && menu.on === 'pause') closeMenu(); }
function keyUI(code) { if (book.open) bookKey(code); else menuKey(code); }
function drawUI() { if (book.open) drawBook(); else drawMenu(); }
