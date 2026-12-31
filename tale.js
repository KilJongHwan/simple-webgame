'use strict';
// ---------- 이야기: 첫 시작의 짧은 영상, 사람 목소리가 담긴 녹음, 사람이 남긴 물건 ----------
// at: 녹음기가 숨은 층. 없으면 보스나 엔딩, 첫 영상에서 얻는다
const OLD = '천 년 전', TAPES = {
  cargo: { name: '화물 속의 목소리', day: '날짜 손상', c: '#d8bb7c', say: '들려요? 누구든, 이걸 듣고 있다면. 아직 여기 사람이 있어요. 소리를 따라 내려와 주세요. 제발, 조용히.' },
  bells: { at: 1, name: '종지기', day: OLD, c: '#8fb7a4', say: '종을 치던 사람이 먼저 사라졌다. 비명도 없었다. 다들 종이 문제라고 했다. 그날 밤 우리는 종을 묻기로 했다.' },
  orgu: { name: '삼킨 목소리', day: OLD, c: '#6fc4b8', say: '이 아이는 무엇이든 삼킨다. 그래서 우리 목소리를 전부 먹였다. 빛은 물속까지 듣지 못한다. 언젠가 누가 꺼내 주기를.' },
  class: { at: 3, name: '침묵 수업', day: OLD, c: '#a48fc4', say: '오늘은 이름을 부르지 않는 법을 배웠다. 내일은 웃지 않는 법을 배운다. 선생님은 이게 우리를 구할 거라고 했다.' },
  vardan: { name: '문지기', day: OLD, c: '#d08a54', say: '종을 모두 녹여 문을 만들었다. 문지기도 만들었다. 이름은 바르단. 우리가 없어져도 이 문은 지켜질 것이다.' },
  window: { at: 5, name: '창가의 손', day: OLD, c: '#c49aa0', say: '손이 창문까지 왔다. 때리지 않았다. 오래 더듬다가 그냥 돌아갔다. 무언가를 찾는 것 같았다. 그럼 사람들은 다 어디로 간 걸까.' },
  dawn: { name: '열린 문', day: '사흘 전', c: '#fff0c4', say: '문은 안쪽에서 열려 있었어요. 이 도시 사람들은 잡혀간 게 아니에요. 제 발로 걸어 나갔어요.' },
  chase: { name: '지우는 자들', day: '사흘 전', c: '#ff9a7a', say: '이 기록을 지우려는 이들이 있어요. 멈추지 말고 다음 도시로 가세요. 거기는 빛이 금지된 곳이에요.' },
  lullaby: { name: '그 노래', day: '사흘 전', c: '#bfe6ff', say: '그 노래를 아는군요. 그럼 그녀도 당신을 알아볼 거예요. 누가 그 노래를 가르쳐 줬는지 물어보세요.' }
};
const reels = [], heard = id => !!book.seen['rec-' + id];
function dropReel(tape, x, y) { if (runFrom === 1 && !heard(tape)) reels.push({ tape, x, y, got: 0 }); }
// 이 층에 숨길 녹음. 이미 들은 것은 다시 나오지 않는다
const tapeHere = () => runFrom === 1 && Object.keys(TAPES).find(id => TAPES[id].at === depth && !heard(id));
function stepReels() {
  for (let k = reels.length - 1; k >= 0; k--) {
    const r = reels[k], i = (r.y + 1 | 0) * W + (r.x | 0); if (r.y < H - 6 && !SOLID[m[i]]) r.y += 1; if (r.got) { if (++r.got > 40) reels.splice(k, 1); continue; }
    if (team.some(p => !p.dead && Math.hypot(p.x + 3 - r.x, p.y + 6 - r.y) < 13)) { r.got = 1; sfx.voice(7); ring({ x: r.x, y: r.y - 4, r: 40, t: 0, c: TAPES[r.tape].c }); }
  }
}
// 릴 두 개가 도는 낡은 녹음기. s 는 배율, 바닥 가운데가 원점
function drawReel(q, x, y, s, c, turn) {
  const f = (col, a, b, w, h, r = 0) => { q.fillStyle = col; q.beginPath(); q.roundRect(a, b, w, h, r); q.fill(); }, disc = (col, a, b, r) => { q.fillStyle = col; q.beginPath(); q.arc(a, b, r, 0, 7); q.fill(); }; q.save(); q.translate(x, y); q.scale(s, s);
  f('#0a0b12', -8.6, -10.6, 17.2, 10.8, 1.6); f('#4a4038', -8, -10, 16, 9.8, 1.2); f('#6a5a48', -8, -10, 16, 1.4, .7); f('#2a2422', -7, -8.2, 14, 5.6, 2.6);
  for (const X of [-3.6, 3.6]) { disc('#0a0b12', X, -5.4, 2.5); disc('#b9a888', X, -5.4, 2.1); for (let k = 0; k < 3; k++) { const a = turn + k * 2.094; disc('#2a2422', X + Math.cos(a) * 1.2, -5.4 + Math.sin(a) * 1.2, .55); } disc('#efe2c4', X, -5.4, .5); }
  f(c, -6.6, -2, 6, 1.1, .3); for (let k = 0; k < 3; k++) f('#c8b48c', 1.6 + k * 1.8, -2, 1.2, 1.1, .2); disc('#ff7a54', 6.7, -8.9, .45); q.strokeStyle = '#8a7a60'; q.lineWidth = .7; q.beginPath(); q.arc(0, -10, 4.4, 3.5, 5.9); q.stroke(); q.restore();
}
function drawReels(ox, oy) {
  for (const r of reels) { const x = r.x - ox, y = r.y + 1 - oy, k = r.got ? r.got / 40 : 0; if (x < -20 || x > VW + 20 || y < -20 || y > VH + 20) continue; vg.globalAlpha = 1 - k * k; drawReel(vg, x, y - k * 16, .82, TAPES[r.tape].c, tick * (r.got ? .4 : .05)); vg.strokeStyle = TAPES[r.tape].c; vg.lineWidth = .5; for (let n = 0; n < 2; n++) { const u = (tick * .012 + n * .5) % 1; vg.globalAlpha = (1 - u) * .5 * (1 - k); vg.beginPath(); vg.arc(x, y - 8 - k * 16, 5 + u * 13, -2.3, -.84); vg.stroke(); } vg.globalAlpha = 1; }
}
// 글을 너비에 맞춰 나눈다
function wrap(t, size, w, face) { g.font = `400 ${size}px ${face || SANS}`; const out = ['']; for (const s of t.split(' ')) { const n = out[out.length - 1], v = n ? n + ' ' + s : s; if (n && g.measureText(v).width > w) out.push(s); else out[out.length - 1] = v; } return out; }
// 목소리의 파형 한 줄
function wave1(x, y, w, h, c, at) { g.strokeStyle = c; g.lineWidth = Math.max(1, h * .07); g.lineJoin = 'round'; g.beginPath(); for (let k = 0; k <= 70; k++) { const v = k / 35 - 1, a = Math.exp(-v * v * 4) * (.35 + .65 * Math.abs(Math.sin(at * .045 + k * .21))); g.lineTo(x + v * w / 2, y + Math.sin(k * 1.9 + at * .22) * a * h / 2); } g.stroke(); }
// 도감의 기록 한 장
function drawTape(e, s, u) {
  const T = TAPES[e.tape], x = s.x + s.w / 2; drawReel(g, x, s.y + 92 * u, 5.6 * u, T.c, tick * .03); write(e.name, x, s.y + 126 * u, 22 * u, UI.bone, 'center', true); write(T.day, x, s.y + 151 * u, 14 * u, T.day === OLD ? UI.mute : T.c, 'center'); wave1(x, s.y + 176 * u, s.w * .7, 18 * u, T.c, tick);
  wrap(T.say, 16 * u, s.w - 44 * u, SERIF).forEach((t, k) => write(t, x, s.y + (208 + k * 25) * u, 16 * u, UI.bone, 'center', false, SERIF));
}
// 엔딩에서 흐르는 목소리
function sayTape(id, y, u, a) { const T = TAPES[id]; g.save(); g.globalAlpha = a; g.shadowColor = 'rgba(4,5,10,.9)'; g.shadowBlur = 12 * u; wrap(T.say, 19 * u, cv.width * .8, SERIF).forEach((t, k) => write(t, cv.width / 2, y + k * 29 * u, 19 * u, '#fff6e6', 'center', false, SERIF)); g.restore(); }

// ---------- 사람이 남긴 물건: 기계보다 두 배 큰 몸에 맞춰져 있다 ----------
const TRACES = 6;
function placeTraces() {
  if (lesson.on) return; let n = 0; const max = 2 + depth, d0 = rnd(TRACES); for (let k = 0; k < 1600 && n < max; k++) {
    const p = route.length && R() < .5 ? route[rnd(route.length)] : { x: 16 + rnd(W - 32), y: 16 + rnd(H - 40) }, x = clamp(p.x + rnd(81) - 40, 24, W - 24) | 0, y = p.y | 0; if (!airAt(x, y) || inShop(x - 16, y) || inShop(x + 16, y) || Math.hypot(x - start.x, y - start.y) < 60 || byExit(x, y, 60)) continue;
    const f = floorAt(x, y); let c = y; while (c > 6 && !SOLID[m[c * W + x]]) c--; if (f - c < 40 || isLiquid(m[(f - 1) * W + x]) || [-13, -6, 6, 13].some(u => !SOLID[m[(f + 2) * W + x + u]] || SOLID[m[(f - 4) * W + x + u]])) continue;
    if (decor.some(q => Math.hypot(q.x - x, q.y - f) < 34) || gims.some(q => q.kind !== 'watch' && Math.hypot(q.x - x, q.y - f) < 34) || traps.some(t => Math.hypot(t.x + 6 - x, t.y - f) < 30)) continue;
    decor.push({ v: -1, old: (d0 + n) % TRACES + 1, x, y: f, up: false, h: f - c, s: R() < .5 ? -1 : 1 }); n++;
  }
}
function drawTrace(q, x, y) {
  const p = brush, W1 = '#8a7458', L = '#b89c74', D = '#4a3c30', I = '#14121a'; vg.save(); vg.translate(x, y); vg.scale(q.s, 1);
  const chair = (a, z = 1) => { for (const [c, w] of [[I, 2.6], [W1, 1.4]]) p.seg(c, w, a, 0, a, -23 * z).seg(c, w, a + 11, 0, a + 11, -10.5).seg(c, w, a, -10.5, a + 11, -10.5); p.seg(L, .8, a + .2, -11, a + 11, -11).seg(W1, 1.2, a, -21 * z, a + 1.4, -21 * z).ln(D, .8, `M${a + .8} -20V-12`); }, shoe = (a, b = 0) => p.sh(I, `M${a - .7} .4V-4.4H${a + 3.4}L${a + 4} -2.8L${a + 7.6} -1.8Q${a + 8.4} -.6 ${a + 8} .4Z`).sh('#5a463a', `M${a} 0V-3.8H${a + 2.8}L${a + 3.4} -2.2L${a + 7} -1.2Q${a + 7.6} -.6 ${a + 7.4} 0Z`).bx('#8a6a52', a, -3.9 + b, 2.8, .7);
  if (q.old === 1) { chair(-9); shoe(4); shoe(6.5); }
  else if (q.old === 2) { for (const [c, w] of [[I, 2.8], [W1, 1.6]]) p.seg(c, w, -10, 0, -10, -13).seg(c, w, 10, 0, 10, -13); p.bx(I, -14, -15.6, 28, 3.2, .6).bx(L, -13.4, -15, 26.8, 1.1, .4).bx(W1, -13.4, -14, 26.8, 1, .3); for (const X of [-7, 5]) p.sh(I, `M${X - 2.8} -20.2h5.6l-.7 5.2h-4.2z`).sh('#d8d0c0', `M${X - 2.2} -19.6h4.4l-.6 4.6h-3.2z`).ln('#d8d0c0', .7, `M${X + 2.2} -18.8q2 .2 1.4 1.8t-1.8 .8`); }
  else if (q.old === 3) { p.ln(I, 2.4, 'M-12 -1.6Q0 3 12 -1.6').ln(W1, 1.3, 'M-12 -1.6Q0 3 12 -1.6').sh(I, 'M-11.6 -11.6H11.6L9 -.6H-9Z').sh(W1, 'M-10.8 -11H10.8L8.4 -1.2H-8.4Z'); for (let k = -3; k < 4; k++) p.seg(D, .8, k * 2.9, -10.6, k * 2.4, -1.6); p.sh('#a8a090', 'M-10 -11.4Q-4 -14.4 0 -12.2T10 -11.4Z').seg(I, 2, -11, -11, -11, -20).seg(W1, 1.1, -11, -11, -11, -20); }
  else if (q.old === 4) for (let k = 0; k < 5; k++) shoe(-23 + k * 9.4 + (k % 2) * .6);
  else if (q.old === 5) { for (const [c, w] of [[I, 2.4], [W1, 1.3]]) p.seg(c, w, 0, 0, 0, -31).seg(c, w, -5, 0, 5, 0).ln(c, w, 'M-5 -29Q-4 -26 0 -27Q4 -26 5 -29'); p.sh(I, 'M-6 -27.4Q0 -31 6 -27.4L8 -8Q0 -5.4 -8 -8Z').sh('#4c5262', 'M-5.2 -26.8Q0 -30 5.2 -26.8L7.2 -8.6Q0 -6.4 -7.2 -8.6Z').ln('#343948', .9, 'M0 -28V-7.4M-4 -24L-5.4 -10M4 -24L5.4 -10').el('#b89c74', 1, -20, .6).el('#b89c74', 1, -16, .6); }
  else { chair(-17, .9); chair(4, .9); p.sh(I, 'M8 -11.4h6v-3.4h-6z').sh('#7a4a42', 'M8.6 -11.4h5v-2.2h-5z').bx('#d8d0c0', 8.8, -12, 4.6, .4); }
  vg.restore();
}

// ---------- 첫 영상 ----------
const tale = { on: false, at: 0, then: null }, CUT1 = 250, CUT2 = 560, TALE_END = 860;
let toldOnce = false; try { toldOnce = !!localStorage.getItem('hush-cargo-tale'); } catch { /* 저장소를 못 쓰는 환경 */ }
function openTale(then) { if (toldOnce) { then(); return; } hush(); Object.assign(tale, { on: true, at: 0, then }); for (const k of ['u', 'use']) me.tap[k] = 0; }
function endTale() { toldOnce = true; try { localStorage.setItem('hush-cargo-tale', 1); } catch { /* 저장소를 못 쓰는 환경 */ } tale.on = false; runFrom = 1; note('rec-cargo'); book.fresh.length = 0; hush(); tale.then(); }
function stepTale() {
  const at = tale.at++; tick++; if (at === 20 || at === 110 || at === 200) sfx.rumble(); if (at === CUT1 - 34) { sfx.clank(); sfx.crack(1); } if (at === CUT1 + 50) sfx.voice(9); if (at === CUT1 + 175) sfx.voice(8); if (at === CUT2 + 40) sfx.voice(10); if (at === CUT2 + 170) { sfx.duck(2); sfx.choir(.8); } if (at === CUT2 + 238) sfx.slam(.6); if (at >= TALE_END) endTale();
}
const skipTale = () => { if (tale.at > 20 && tale.at < TALE_END - 16) tale.at = TALE_END - 16; };
const SAY = [[CUT1 + 46, CUT1 + 168, '들려요? 누구든, 이걸 듣고 있다면.'], [CUT1 + 172, CUT2 - 6, '아직 여기 사람이 있어요.'], [CUT2 + 36, CUT2 + 176, '소리를 따라 내려와 주세요. 제발, 조용히.']];
const HUSK = '#050609';
// 두건 쓴 운반 기계. 제 몸보다 큰 짐을 지고 긴 장대 끝의 등불을 든다. rim 은 뒤에서 비치는 빛
function pilgrim(x, y, z, at, rim) {
  const q = g, p = ink, s = Math.sin(at * .085), c = Math.cos(at * .085), bob = Math.abs(s) * -.9, sway = Math.sin(at * .085 + .8); q.save(); q.translate(x, y); q.scale(z, z); q.lineCap = q.lineJoin = 'round';
  for (const [k, l] of [[-1, '#0c0d12'], [1, '#15161c']]) { const fx = 1 + s * k * 8, fy = -Math.max(0, c * k) * 3.4, kx = 3.6 + s * k * 4.6, ky = -8.4 + fy * .5; p.seg(l, 2.6, 0, -17 + bob, kx, ky).seg(l, 1.9, kx, ky, fx, fy - 1).sh(l, `M${fx - 2} ${fy}L${fx - 1.4} ${fy - 2}L${fx + 2} ${fy - 1.8}L${fx + 5} ${fy}Z`).el('#4c4638', kx, ky, .9); }
  q.translate(0, bob);
  // 짐: 끈으로 묶은 궤짝, 그 위에 포갠 천 뭉치
  q.save(); q.translate(-10, -30); q.rotate(-.1 + sway * .012); p.sh(HUSK, 'M-12 -15H9V13H-12Z').sh(p.lg(-11, 0, 8, 0, '#1a1613', '#32281f', '#1c1713'), 'M-11 -14H8V12H-11Z'); for (const Y of [-8, -1, 6]) p.seg('rgba(0,0,0,.55)', .5, -11, Y, 8, Y); for (const X of [-8.6, 4]) p.bx('#0e0d10', X, -14, 2.2, 26).bx('#5a4a30', X + .5, -11, 1, 1).bx('#5a4a30', X + .5, 8, 1, 1); p.sh(HUSK, 'M-13 -14.4Q-9 -23 -2 -21Q6 -23 10 -14.4Z').sh('#1f1d20', 'M-12 -14.6Q-8 -21.6 -2 -19.8Q5 -21.6 9 -14.6Z').ln(rim, .6, 'M-12.4 -15Q-8.6 -22 -2 -20.4Q5.4 -22.2 9.4 -15M-11.8 -14V11'); for (let k = 0; k < 4; k++) { const X = -10 + k * 5.6, l = 6 + k * 3 % 5; p.ln('#16151a', 1.1, `M${X} 13q${sway * 1.4} ${l * .6} ${sway * 2.4} ${l}`); } q.restore();
  // 망토: 등에서 흘러 해진 끝이 바람에 끌린다
  const w = k => Math.sin(at * .06 + k) * 1.6; p.sh(HUSK, `M3 -40Q-7 -38 -8 -24Q-11 -14 ${-15 + w(0)} -5L${-10 + w(1)} -8L${-9 + w(1.6)} -2L${-4 + w(2.2)} -7L${-1 + w(3)} -1.6L${3 + w(3.6)} -7L${7 + w(4)} -4Q9 -16 8 -26L12 -32Z`).sh(p.lg(-10, -30, 9, -10, '#25252b', '#17171c', '#0c0c10'), `M3 -39Q-6 -37 -7 -24Q-10 -14 ${-13.6 + w(0)} -6.6L${-9.6 + w(1)} -9.4L${-8.4 + w(1.6)} -3.6L${-4 + w(2.2)} -8.4L${-1 + w(3)} -3L${3 + w(3.6)} -8.4L${6 + w(4)} -5.6Q8 -16 7 -26L11 -32Z`); for (const [X, k] of [[-4, 1], [0, 2.4], [4, 3.8]]) p.ln('rgba(0,0,0,.55)', .8, `M${X + 1} -30Q${X - 2} -18 ${X - 4 + w(k)} -8`); p.ln(rim, .55, `M2.6 -39.2Q-6.4 -37 -7.4 -24.4`);
  // 두건 속 어둠과 두 눈
  p.sh(HUSK, 'M-2 -36Q-1 -48 9 -46.4Q17 -44.4 16.6 -36Q16 -31 11 -29.6Q3 -29 -2 -36Z').sh('#1d1d23', 'M-1 -36.2Q0 -46.8 8.8 -45.4Q15.8 -43.6 15.4 -36.4Q13 -41 9 -39.4Q5.6 -36.6 8 -30.6Q2 -30.4 -1 -36.2Z').ln(rim, .6, 'M-.8 -37Q.4 -46.4 8.8 -45.2Q14 -44 15.2 -39'); q.save(); q.globalCompositeOperation = 'lighter'; for (const [X, r] of [[13.2, 1], [10.2, .8]]) p.el('rgba(255,214,140,.16)', X, -35.4, r * 4.4).el('#ffe2a6', X, -35.4, r); q.restore();
  // 장대와 등불
  const lx = 23 + sway * 1.6, ly = -42; p.seg(HUSK, 1.9, 10, -8, 17, -58).seg('#3a2f24', 1, 10, -8, 17, -58).ln('#3a2f24', 1, 'M17 -58Q20 -62 23 -58').seg('#6a5a40', .5, 23, -58, lx, ly - 6).seg('#17171c', 2.6, 4, -28, 11.6, -20).el('#4c4638', 12, -20, 1.6); q.save(); q.globalCompositeOperation = 'lighter'; p.el(p.rg(lx, ly, 34, 'rgba(255,190,100,.42)', 'rgba(255,160,70,.12)', 'rgba(255,150,60,0)'), lx, ly, 34); q.restore(); p.sh(HUSK, `M${lx - 3.4} ${ly - 5}h6.8l1 9.4h-8.8z`).sh('#ffcf86', `M${lx - 2.2} ${ly - 3.6}h4.4l.7 6.6h-5.8z`).seg(HUSK, .7, lx, ly - 4, lx, ly + 3).sh('#2a221a', `M${lx - 4} ${ly - 4.6}L${lx} ${ly - 8}L${lx + 4} ${ly - 4.6}Z`); q.restore();
}
// 첨탑 하나: 버팀벽, 좁고 긴 창, 뾰족한 지붕. cut 은 부러진 정도
function spire(x, y, w, h, c, lit, seed, cut = 0) {
  const q = g, r = noise1(seed), b = h * (.5 + r * .12), t = (X, Y, W1, H1) => { q.beginPath(); q.moveTo(X - W1, Y); q.lineTo(X - W1 * .16, Y - H1 * .8); q.lineTo(X, Y - H1); q.lineTo(X + W1 * .16, Y - H1 * .8); q.lineTo(X + W1, Y); q.fill(); }; q.fillStyle = c; q.fillRect(x - w * .5, y - b, w, b + 2);
  for (const e of [-1, 1]) { q.beginPath(); q.moveTo(x + e * w * .5, y - b * .86); q.lineTo(x + e * w * .72, y - b * .5); q.lineTo(x + e * w * .72, y + 2); q.lineTo(x + e * w * .4, y + 2); q.fill(); t(x + e * w * .68, y - b * .5, w * .09, h * .13); t(x + e * w * .43, y - b, w * .12, h * .2); }
  if (cut) { q.beginPath(); q.moveTo(x - w * .5, y - b + 1); q.lineTo(x - w * .38, y - b - h * .16); q.lineTo(x - w * .1, y - b - h * .06); q.lineTo(x + w * .08, y - b - h * .22 * cut); q.lineTo(x + w * .26, y - b - h * .05); q.lineTo(x + w * .5, y - b + 1); q.fill(); } else { t(x, y - b + 1, w * .46, h - b); q.fillRect(x - w * .56, y - b - h * .012, w * 1.12, h * .024); }
  q.fillStyle = lit; for (const e of [-.26, 0, .26]) { const W1 = w * .085, Y = y - b * .24, H1 = b * (e ? .36 : .48); if (noise1(seed + e * 9) < .3) continue; q.beginPath(); q.moveTo(x + e * w - W1, Y); q.lineTo(x + e * w - W1, Y - H1 * .7); q.quadraticCurveTo(x + e * w - W1 * .8, Y - H1 * .92, x + e * w, Y - H1); q.quadraticCurveTo(x + e * w + W1 * .8, Y - H1 * .92, x + e * w + W1, Y - H1 * .7); q.lineTo(x + e * w + W1, Y); q.fill(); }
}
function ridge(w, h, base, amp, f, seed, c) { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let k = 0; k <= 90; k++) { const v = k / 90; g.lineTo(v * w, h * (base - amp * (Math.sin(v * f + seed) * .5 + Math.sin(v * f * 2.7 + seed * 2) * .3 + noise1(k + seed * 9) * .1))); } g.lineTo(w, h); g.fill(); }
function mist(w, h, y, tall, c, at, k) { for (let n = 0; n < 5; n++) { const x = ((at * (.6 + n * .24) * w * .0011 + n * w * .41) % (w * 1.8)) - w * .5, v = g.createRadialGradient(0, 0, 0, 0, 0, 1); v.addColorStop(0, `rgba(${c},${k})`); v.addColorStop(1, `rgba(${c},0)`); g.save(); g.translate(x + w * .25, h * (y + n * .028)); g.scale(w * .42, h * tall); g.fillStyle = v; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); } }
function drawTale() {
  const at = tale.at, w = cv.width, h = cv.height, u = unit(), cut = at < CUT1 ? 0 : at < CUT2 ? 1 : 2, p = ink; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true; g.globalAlpha = 1;
  if (cut === 0) {
    // 감긴 눈이 뜬 밤, 비어 있는 땅. 사람 크기의 의자가 재에 반쯤 잠겨 있다
    const v = at / CUT1, gy = h * .83, M = h * .2, mx = w * .62, my = h * .36; sweep(w, h, '#080b12', '#2e3942', '#0d0f14'); aura(p, g, mx, my, h * .75, '176,180,164', .34); p.el(p.rg(mx - M * .3, my - M * .3, M * 1.8, '#c9c3ac', '#8d8a7c', '#3f4446'), mx, my, M); oculus(g, mx, my, M * .74, 0, { c: '#2b2e31', w: M * .034, rays: false });
    const far1 = (n, base, s, seed, c, lit, slide) => { for (let k = 0; k < n; k++) { const r = noise1(k + seed), x = (k + .2 + noise1(k + seed + 5) * .7) / n * w * 1.16 - w * .08 - v * w * slide; spire(x, base, h * s * (.42 + r * .3), h * s * (1.1 + r * 1.5), c, lit, k + seed, r < .34 ? .5 + r : 0); } };
    far1(11, gy - h * .05, .13, 4, '#26303a', '#1c242d', .01); mist(w, h, .74, .1, '120,132,136', at, .16); far1(6, gy, .24, 22, '#141a21', '#0c1016', .03); mist(w, h, .8, .07, '110,120,124', at + 300, .16); ridge(w, h, .84, .016, 5, 2, '#0b0d12');
    pilgrim(w * (.16 + v * .2), h * .862, h * .0062, at, 'rgba(190,196,180,.62)'); ridge(w, h, .885, .02, 4, 5, '#07080c');
    { const s = h * .0135, x = w * .86 - v * w * .07; g.save(); g.translate(x, h * .97); g.rotate(.17); g.scale(s, s); for (const [c, W1] of [['#030407', 3.6], ['#14151a', 2.2]]) p.seg(c, W1, 0, 6, 0, -36).seg(c, W1, 17, 6, 17, -14).seg(c, W1, 0, -15, 17, -15).seg(c, W1, 0, -33, 3, -34).seg(c, 1.2, 1, -27, 1, -16); p.ln('rgba(170,176,164,.5)', .5, 'M-1 5V-36M1 -16.2H17'); g.restore(); }
    motes(w, h, at, 90, '188,184,170', .7, h * .0017);
  } else if (cut === 1) {
    // 부서진 짐에서 흘러나온 녹음기. 불빛이 두건 속 얼굴에 닿는다
    const a = at - CUT1, talk = SAY.slice(0, 2).some(([b, e]) => at > b && at < e - 14) ? 1 : .15, warm = ramp(a, 10, 70), beat1 = warm * (.8 + Math.abs(Math.sin(a * .19)) * .2 * talk), rx = w * .7, ry = h * .84, z = h * .0135 * (1 + a * .00012); sweep(w, h, '#040508', '#0d0f14', '#060609'); aura(p, g, rx, ry - h * .08, h * .85, '226,150,72', .4 * beat1); ridge(w, h, .84, .01, 7, 3, '#0a090b');
    for (let k = 0; k < 9; k++) { const x = rx + (noise1(k + 2) - .5) * h * .75, r = (noise1(k + 5) - .5) * 1.8, l = h * (.06 + noise1(k + 8) * .08); g.save(); g.translate(x, h * (.86 + noise1(k) * .035)); g.rotate(r); p.sh('#050507', new Path2D(`M${-l} ${-h * .011}L${l * .9} ${-h * .013}L${l * 1.1} 0L${l * .8} ${h * .012}L${-l * 1.05} ${h * .01}Z`)).sh('#2c2119', new Path2D(`M${-l * .96} ${-h * .007}L${l * .86} ${-h * .009}L${l} 0L${l * .76} ${h * .006}L${-l} ${h * .005}Z`)); g.fillStyle = `rgba(255,190,110,${.4 * beat1})`; g.fillRect(-l * .9, -h * .009, l * 1.7, h * .002); g.restore(); }
    drawReel(g, rx, ry, h * .0118, '#b0915a', a * .08); aura(p, g, rx, ry - h * .07, h * .3, '255,190,104', .3 * beat1);
    // 두건: 화면 왼쪽을 채우는 옆얼굴
    g.save(); g.translate(w * .36 + warm * h * .02, h * .5 + Math.sin(a * .03) * h * .004); g.scale(z, z); const lit = k => `rgba(255,186,108,${k * beat1})`; p.sh(HUSK, 'M10 -31Q-6 -38 -22 -26Q-34 -15 -34 4Q-50 12 -62 44H22Q24 26 16 18Q8 20 4 14Z').sh(p.lg(-40, 0, 16, 0, '#08090c', '#121217', '#26211f'), 'M9 -29.6Q-6 -36 -21 -25Q-32.4 -14 -32.4 5Q-48 13 -59 44H20Q21.6 27 14 19.4Q5 20 1 12Z');
    for (const d of ['M-20 -22Q-27 -8 -22 10Q-24 26 -34 43', 'M-10 -28Q-19 -12 -13 12Q-12 28 -18 43', 'M-30 8Q-36 22 -46 43', 'M2 20Q0 30 2 43']) p.ln('rgba(0,0,0,.6)', 2, d).ln(lit(.1), .6, d); p.sh('#020203', 'M9.6 -28Q-7 -25 -9 -6Q-9 10 4 14.6Q14 16 16 6Q19 -12 9.6 -28Z');
    // 탈 밑의 얼굴. 목소리를 듣고 탈을 밀어 올린다
    const F = folk(me.look), who = me.look & 1, up = ramp(a, 128, 196), [s0, s1, s2] = F.skin, open1 = a % 170 < 6 ? .1 : 1; g.save(); g.clip(new Path2D('M9.6 -28Q-7 -25 -9 -6Q-9 10 4 14.6Q14 16 16 6Q19 -12 9.6 -28Z')); p.sh(p.lg(-3, 0, 17, 0, '#0c0809', s2, s1), who ? 'M3 -22Q-3 -16 -3 -5Q-2.6 6 5 11.6Q10 12.6 12 8.6L12.6 5.4L13 3.8L12.4 2.6L14.6 .6L12.8 -4.4L13.4 -8Q13.6 -17 9 -22Z' : 'M2 -22Q-4 -16 -4 -4Q-3.6 8 3.6 12.8Q10 14.4 12.6 10L13 6L13.6 4L12.8 2.8L15.4 .8L13.2 -4.6L14 -8Q14 -18 9 -22Z');
    p.sh(`rgba(255,178,104,${.5 * beat1})`, 'M12.8 -4.4L14.6 .6L12.4 2.6L13 3.8L12.4 8Q10 12 7 11.6Q10.4 8 10.6 3Q12 .6 11.4 -4Z').sh(`rgba(255,178,104,${.2 * beat1})`, 'M3 1Q7 -1 9.6 2Q8 8 4 9Z').ln('rgba(20,8,8,.75)', .6, 'M9.4 5.3Q11.4 4.6 12.8 5.2').ln('rgba(20,8,8,.4)', .5, 'M10.6 1.8Q11.4 2.8 12.4 2.6').ln('rgba(14,8,8,.9)', who ? .8 : 1.3, 'M3.4 -9.6Q7 -11.6 11 -9.2');
    p.el('rgba(10,4,6,.5)', 7.4, -5.6, 4, 2.8).sh('#d9cdbd', `M4.2 -5.2Q7 ${-5.2 - 2.4 * open1} 10.4 -5.4Q7.4 ${-5.2 + 1.4 * open1} 4.2 -5.2Z`); if (open1 > .5) p.el(F.iris, 8, -5.7, 1.35).el('#0a0606', 8.2, -5.7, .7).el(`rgba(255,226,170,${beat1})`, 8.6, -6.2, .36); p.ln('#0c0607', .55, `M4 -5Q7 ${-5.4 - 2.4 * open1} 10.6 -5.4`); const tear = ramp(a, 210, 300); if (tear > 0) p.ln(`rgba(255,226,180,${.8 * tear})`, .4, `M8.4 -4.4Q8.8 ${-3 + tear * 3} 8.2 ${-4 + tear * 9}`);
    if (who) p.ln('#0d0a0a', 2.2, 'M4 -24Q-2 -14 .4 -2Q1 6 -1.4 13').ln(`rgba(226,206,176,${.25 + .5 * beat1})`, .7, 'M4 -24Q-1 -14 1 -2Q1.6 6 -.6 13M6 -23Q1.6 -16 2 -8M2.6 -24Q-3 -14 -.8 -2'); else p.sh('rgba(14,10,10,.72)', 'M-3.6 -1Q1 7 8.6 7.4L12.6 7.6L12.4 10.4Q9.6 14.6 3.4 13Q-3.4 8 -3.6 -1Z').ln(`rgba(180,130,90,${.4 * beat1})`, .35, 'M2 8L3 10M5 9.4L5.6 11.6M8 9.6L8.4 12M10.6 9L11.4 11'); g.restore();
    // 탈: 이마 위로 젖혀진다
    g.save(); g.translate(2, -13); g.rotate(-up * .8); g.translate(-2 - up * 3, 13 - up * 19); p.sh('#050506', who ? 'M5 -21Q-4.4 -17 -4.6 -4Q-4 9 4.6 14Q12.4 14 15 6Q18.4 -9 11.6 -20Z' : 'M3.6 -21.6L-4.6 -15L-5 6L4 14.6L12 14L16.2 5L17.6 -9L12.4 -20.6Z').sh(p.lg(-5, 0, 17, 0, ...(who ? ['#1a1613', '#4e453a', '#a08c6c'] : ['#101114', '#2f3036', '#75695a'])), who ? 'M5 -20Q-3.4 -16 -3.6 -4Q-3 8 4.6 12.8Q11.4 13 14 5.6Q17.4 -9 11 -19Z' : 'M4 -20.4L-3.6 -14.4L-4 5.6L4.4 13.4L11.4 12.8L15.2 4.6L16.6 -9L12 -19.4Z');
    if (who) { for (const [X, Y, r] of [[4.4, -6.6, 2.5], [12, -7, 1.9]]) p.el('#040405', X, Y, r, r * .62); p.ln('rgba(20,12,10,.8)', .5, 'M8.4 -19.6L7.4 -13L9.6 -9.4L8.6 -4M1 3L4.6 5.4').ln('#2a1412', .7, 'M6.4 6.6H11.6'); } else { p.sh('#040405', 'M-1.6 -8L16.2 -9.4L15.8 -5.4L-1.4 -3.4Z').ln('rgba(0,0,0,.7)', .8, 'M8.6 -4V12.6M11.4 0V7M5.6 1V8'); for (const [X, Y] of [[-1.6, -12], [13.4, -13], [-1.8, 2], [13, 3]]) p.el('#8a7a60', X, Y, .6); } p.ln(lit(.75), .5, who ? 'M11 -19Q17.4 -9 14 5.6Q11.6 12.4 7 12.6' : 'M12 -19.4L16.6 -9L15.2 4.6L11.4 12.8L6 13.2'); g.restore();
    p.ln(lit(.75), .7, 'M10 -30.4Q20 -13 16.4 7Q15 14 14.6 18.6Q22 27 21.4 43').ln(lit(.22), .6, 'M9.4 -30.6Q-6 -37 -21.6 -25.6'); g.restore();
    g.fillStyle = `rgba(255,214,150,${.5 * beat1})`; wave1(rx, h * .56, h * .34, h * .06 * talk, `rgba(255,214,150,${.55 * warm})`, a); motes(w, h, at, 46, '255,200,130', 1.2, h * .0019); shroud(w, h, [[rx, ry - h * .1, h * 1.1, 1], [w * .4, h * .46, h * .62, .9]], .8);
  } else {
    // 땅속으로 뒤집혀 내려가는 첨탑의 도시. 바닥의 빛 속에서 눈이 열린다
    const a = at - CUT2, v = a / (TALE_END - CUT2), cx = w * .5, cy = h * .66, k = ramp(a, 150, 236); sweep(w, h, '#04050a', '#151a22', '#4a4436'); aura(p, g, cx, h * .86, h * (.62 + k * .45), '236,206,146', .42 + k * .5);
    oculus(g, cx, cy, h * .25 * (1 + k * .12), k, { c: `rgba(255,232,184,${.42 + k * .58})`, dark: 'rgba(30,22,12,.5)', look: [0, -.5 * k], w: h * .0044 }); mist(w, h, .8, .12, '196,180,140', at, .14);
    for (let L = 0; L < 3; L++) {
      const c = ['#2b2c2e', '#15171c', '#07080c'][L], lit = [`rgba(226,190,124,${.3 + k * .3})`, `rgba(226,176,104,${.34 + k * .3})`, '#0f1015'][L], step = h * [.3, .44, .72][L], drift = a * h * [.0009, .0019, .0042][L], inner = w * .5 - Math.min(w * .5, h * [.3, .46, .66][L]);
      for (const e of [-1, 1]) for (let n = -1; n < 5; n++) { const n1 = n + Math.floor(drift / step), y = n * step - drift % step + step * (e > 0 ? .5 : 0), r = noise1(n1 * 3 + L * 17 + (e > 0 ? 9 : 0)), W1 = h * [.13, .2, .3][L] * (.8 + r * .5), X = e < 0 ? inner : w - inner; g.fillStyle = c; const far2 = e < 0 ? -4 : w + 4, tip = X - e * W1 * (.1 + r * .4); g.beginPath(); g.moveTo(far2, y); g.lineTo(tip, y); g.lineTo(tip + e * W1 * .1, y + step * .1); g.lineTo(X + e * W1 * .3, y + step * .24); g.lineTo(X + e * W1 * .42, y + step * 1.02); g.lineTo(far2, y + step * 1.02); g.fill(); for (let b = 0; b < 3; b++) spire(tip + e * W1 * (.42 + b * .92), y + 1, W1 * (.42 + noise1(n1 + b) * .2), step * (.4 + noise1(n1 * 5 + b + L) * .42), c, lit, n1 * 7 + b + L * 5 + e); }
      if (L < 2) mist(w, h, .62 + L * .12, .12, '170,158,128', at + L * 200, .09 + k * .06);
      if (L === 1) { const ly = h * (.16 + v * .32), s = h * .00125 * (1.25 - v * .5), sw = Math.sin(at * .03) * h * .003; g.strokeStyle = '#040508'; g.lineWidth = h * .0032; for (const e of [-1, 1]) { g.beginPath(); g.moveTo(cx + e * h * .006, 0); g.lineTo(cx + sw + e * h * .004, ly); g.stroke(); } g.save(); g.translate(cx + sw, ly); g.scale(s, s); p.sh(HUSK, 'M-30 78V22Q-30 -8 0 -14Q30 -8 30 22V78H34V84H-34V78Z').sh('#e6b468', 'M-20 74V26Q-20 6 0 2Q20 6 20 26V74Z').sh(HUSK, 'M-9 74V52Q-12 40 -4 34Q6 31 9 40Q13 56 11 74ZM-24 50V22H-8V50Z').ln('rgba(255,220,160,.7)', 1.4, 'M-28 22Q-28 -6 0 -12Q28 -6 28 22'); g.restore(); aura(p, g, cx + sw, ly + 40 * s, h * .16, '255,190,100', .3); }
    }
    motes(w, h, at, 70, '255,226,170', 2.4, h * .0019); if (a > 252) { g.fillStyle = `rgba(255,248,228,${ramp(a, 252, 284)})`; g.fillRect(0, 0, w, h); }
  }
  const b = h * .085; g.fillStyle = '#05050a'; g.fillRect(0, 0, w, b); g.fillRect(0, h - b, w, b);
  for (const [t0, t1, text] of SAY) if (at > t0 && at < t1) { g.save(); g.globalAlpha = Math.min(1, (at - t0) / 16, (t1 - at) / 14); g.shadowColor = 'rgba(3,3,6,.95)'; g.shadowBlur = 14 * u; write(text, w / 2, h * .865, 25 * u, '#fff6e6', 'center', false, SERIF); g.restore(); }
  const f = Math.max(1 - at / 26, at < CUT1 ? (at - CUT1 + 16) / 16 : 0, at >= CUT1 && at < CUT1 + 16 ? 1 - (at - CUT1) / 16 : 0, at < CUT2 ? (at - CUT2 + 14) / 14 : 0, at >= CUT2 && at < CUT2 + 22 ? 1 - (at - CUT2) / 22 : 0, (at - TALE_END + 14) / 14); if (f > 0) { g.fillStyle = `rgba(5,5,10,${Math.min(1, f)})`; g.fillRect(0, 0, w, h); }
}
