'use strict';
// 캐릭터. 겉모습만 다르고 능력은 같다. need: 도감에서 찾아야 하는 수, sale: 판매 예정이라 아직 고를 수 없다
const ROUND = 'M7.7 2.6C8.6 -2 6.6 -5 2.8 -5C-.8 -5 -2.6 -2.4 -2.4 .6C-2.2 3.2 -.8 4.6 1 4.9H5.6C6.8 4.6 7.4 3.8 7.7 2.6Z';
const blink = () => tick % 210 < 7, wideEye = () => noise > 58 ? 1.25 : 1;
function dots(q, c, y = .2, r = .62, xs = [4.1, 6.4]) { for (const e of xs) if (blink()) q.ln(c, .5, `M${e - .6} ${y}h1.2`); else q.el(c, e, y, r * wideEye(), r * 1.8 * wideEye()).el('#ffffff', e + .15, y - .45, .22, .36); }
const mask = (q, a = '#ffffff', b = '#f3e9d8', c = '#b9a88e') => q.el('#0a0818', 4.7, 0, 3.3, 3.7).el(q.rg(4.6, -1, 4, a, b, c), 5, .3, 2.75, 3.05);
function hoodHead(q, h) {
  q.sh(q.lg(-2, -6, 6, 5, h.trim, h.hood, h.suit), `M7.7 2.6C8.8 -1.4 7.4 -5.4 3.2 -5.7C0 -5.9 -1.6 -4.4 ${-5.4 + h.tip} ${-3.4 - h.tip * .4}C-3 -2.9 -2.5 -1.6 -2.4 .4C-2.3 2.6 -1.2 4.3 .8 4.9H5.6C6.8 4.6 7.4 3.8 7.7 2.6Z`).ln('rgba(10,8,30,.4)', .4, 'M-1.2 -1.8Q0 -4.2 2.6 -4.6M-1 1.6Q-.4 3.4 1 4.2').ln(h.trim, .45, 'M7.5 -.9C7.4 -3.4 5.8 -4.3 4.2 -4.2C2 -4 1 -2.2 1 -.2C1 2.4 2.4 4.1 4.6 4.1');
  mask(q); dots(q, '#1a1230'); q.sh('#b8323f', 'M3.7 1.7Q4.1 2.7 3.7 3Q3.2 2.7 3.7 1.7Z').ln('rgba(120,90,80,.55)', .22, 'M6 -2.5l-.5 .9l.6 .5');
}
const LOOKS = [
  { name: '배달부', suit: '#1f2646', hood: '#38446f', trim: '#8c9ac8', scarf: ['#a83440', '#d2646a', '#ecd0b0'], head: hoodHead },
  { name: '밀수꾼', suit: '#463024', hood: '#9a7650', trim: '#e2c89a', scarf: ['#2c7a74', '#6cb8ac', '#e4f0e6'], head(q, h) {
    q.sh(q.lg(-2, -5, 7, 5, '#c79a68', '#8d6240', '#50321f'), ROUND).sh(q.lg(0, -7, 0, -1, h.trim, h.hood, '#5c4430'), 'M-2.8 -1.4C-3.6 -5 -.6 -7.4 3 -7.2C6.8 -7 8.6 -4.4 8 -1.8C4.6 -3 .6 -2.8 -2.8 -1.4Z').ln('rgba(60,36,20,.5)', .4, 'M-2.4 -3.4Q2 -6 7.6 -3.6M-1 -5.4Q3 -7 6.6 -5.2').sh(h.hood, `M-2.2 -2.6L${-5.6 + h.tip} -1L${-4.8 + h.tip} 2.4L-1.6 0Z`)
      .bx('#2b2430', -2.2, -1.2, 10, 2.8, 1.2); for (const e of [3.7, 6.9]) q.el('#c79a4c', e, .2, 1.75).el(q.rg(e - .4, -.4, 1.8, '#e8fbf4', '#5a9c94', '#1c3a40'), e, .2, 1.25); q.sh('#2c7a74', 'M-1.6 2.4Q3 4.4 8 2.2L7 5.2H.2Z').ln('#6cb8ac', .35, 'M-.8 3.1Q3 4.9 7.4 3.1');
  } },
  { name: '개구리 우비', need: 8, suit: '#28503c', hood: '#4f8d5c', trim: '#b4d690', scarf: ['#c9a04a', '#e8cf86', '#fff4d0'], head(q, h) {
    for (const [x, y] of [[.2, -5], [5.6, -5.2]]) q.el(h.hood, x, y, 2.1).el('#f4f0dc', x + .3, y - .1, 1.35).el('#1c2420', x + .6, y, .7, .9);
    q.sh(q.lg(-2, -5, 6, 5, h.trim, h.hood, h.suit), ROUND).ln(h.trim, .4, 'M1.6 -3.4Q5 -4.6 7.4 -2'); mask(q, '#ffe9d0', '#f0c8a0', '#b98a68'); dots(q, '#2a1a18', .3, .5); q.ln('#8a4a3a', .35, 'M4.6 2q.6 .5 1.2 0').el('rgba(214,96,80,.35)', 3.2, 1.5, .7, .45).el('rgba(214,96,80,.35)', 7, 1.5, .55, .45);
  } },
  { name: '여우', need: 16, suit: '#5c2a22', hood: '#b85a32', trim: '#e8b48a', scarf: ['#e6ddcc', '#ffffff', '#b8423a'], back(q, h, w) { q.sh(q.lg(-9, 4, 1, 10, '#fff4e2', '#cc6a3a', '#7c3422'), `M0 9.6C-3 11 ${-7 - w} 10 ${-9 - w} 5C${-9.4 - w} 2.6 ${-7.6 - w} 1 ${-6 - w} 2.4C${-5.6 - w} 5.4 -3 6.6 .4 6.6Z`).sh('#fff4e2', `M${-9 - w} 5C${-9.4 - w} 2.6 ${-7.6 - w} 1 ${-6 - w} 2.4C${-6.2 - w} 3.8 ${-7.4 - w} 4 ${-9 - w} 5Z`); }, head(q, h) {
    q.sh(q.lg(0, -9, 0, -2, '#3a1c1c', h.hood), 'M-2 -2L-2.4 -9L2.8 -4.6ZM3.4 -4.8L7.6 -9.2L7.9 -2Z').sh('#f0cdb0', 'M-1 -3.6L-1.3 -6.8L1.2 -4.6ZM4.9 -4.6L6.8 -7L7 -3.6Z').sh(q.lg(-2, -5, 6, 5, h.trim, h.hood, h.suit), ROUND)
      .sh(q.lg(2, -3, 8, 4, '#ffffff', '#f3e9d8', '#c4b196'), 'M1.6 -2Q4.8 -3.8 8 -1.6C8.3 .6 8.2 1.6 10 2.6C8.4 4.6 4.6 4.8 3 3.4C1.6 2 1.2 .2 1.6 -2Z').el('#1d1420', 9.7, 2.5, .65, .5).sh('#b8423a', 'M4.7 -2.8L5.4 -1L6 -2.8Z').ln('#b8423a', .4, 'M2.2 1.6l1.4 .4M2.4 2.6l1.3 .1'); if (blink()) q.ln('#1d1420', .5, 'M3.2 .2h1.3M6 .2h1.3'); else q.sh('#1d1420', 'M2.9 .8Q3.6 -1 5 .1Q4.2 1 2.9 .8ZM5.9 .1Q7 -1 7.7 .5Q6.9 1 5.9 .1Z');
  } },
  { name: '잠수부', need: 28, suit: '#27383c', hood: '#6a7a72', trim: '#c9b98c', scarf: ['#4a6a70', '#86a6a6', '#d8e4d8'], back(q) { q.ln('#2a2428', 1.2, 'M-1 2C-5 1 -6 5 -3 6.4').ln('#8a7a5a', .5, 'M-1 2C-5 1 -6 5 -3 6.4'); }, head(q) {
    q.bx(q.lg(0, 3.6, 0, 6, '#dcb878', '#7a5426'), -2.4, 3.6, 10.8, 2, .7).el(q.rg(1, -3.4, 9.5, '#f6dfa4', '#bd8c46', '#54351a'), 3, -.8, 5.7, 5.4).bx('#8a6230', 1.4, -7.2, 3.2, 1.6, .5).el('#8a6230', -2.4, -.6, 1.3, 1.7).ln('#54351a', .3, 'M-2.6 .1h.6M-2.6 -1h.6');
    q.el('#54351a', 5.4, -.6, 3.6).el('#dcb878', 5.4, -.6, 3.2).el(q.rg(4.4, -1.8, 4.4, '#5c98a4', '#1c4450', '#081a22'), 5.4, -.6, 2.5); for (let k = 0; k < 8; k++) q.el('#54351a', 5.4 + Math.cos(k * .785) * 2.85, -.6 + Math.sin(k * .785) * 2.85, .26); dots(q, '#e8f6e0', -.4, .42, [4.7, 6.4]); q.ln('rgba(255,255,255,.7)', .4, 'M3.7 -1.6Q4.2 -2.6 5.2 -2.7');
  } },
  { name: '호박', need: 42, suit: '#2b2632', hood: '#4a3b4c', trim: '#8c7f6a', scarf: ['#59734a', '#93ab70', '#dce4b4'], head(q) {
    q.ln('#4c5c34', 1.5, 'M2.8 -5Q2.6 -7.4 4.4 -8').ln('#93ab70', .4, 'M2.6 -5.4Q2.5 -7.2 4 -7.9'); for (const [x, r] of [[-.8, 2.6], [6.4, 2.6], [.8, 3], [4.9, 3], [2.8, 3.1]]) q.el(q.rg(x - .4, -3, 7, '#f0a25a', '#c86428', '#6c2c14'), x, 0, r, 4.9); q.ln('rgba(90,34,12,.5)', .3, 'M1.2 -4.4Q.2 0 1.4 4.4M4.4 -4.4Q5.6 0 4.4 4.4');
    const f = .8 + Math.sin(tick * .31) * .12 + Math.sin(tick * .13) * .08; q.sh(`rgba(255,214,110,${f})`, blink() ? 'M2.2 -.4H4.6V.1H2.2ZM5.8 -.4H8V.1H5.8Z' : 'M2.2 .2L3.5 -2.1L4.7 .2ZM5.8 .2L7 -2.1L8 .2Z').sh(`rgba(255,196,84,${f})`, 'M1.8 1.7L3 2.2L3.6 1.6L4.5 2.3L5.4 1.6L6.2 2.2L7.8 1.6C7.4 3.6 6 4 4.7 4C3.2 4 2.2 3.2 1.8 1.7Z');
  } },
  { name: '백골 신사', need: 57, suit: '#17171f', hood: '#2c2c38', trim: '#c9b98c', scarf: ['#e6ddcc', '#ffffff', '#c9b98c'], head(q) {
    q.sh(q.rg(3, -2, 8, '#ffffff', '#ece2cc', '#9a8a70'), 'M-1.8 -1C-2 -4.6 .4 -5.6 3 -5.6C6.4 -5.6 8.2 -3.6 8 -.6C7.9 1 7.2 1.6 7 2.6V4.4H1.4V2.8C-.6 2.4 -1.6 1 -1.8 -1Z').el('#17121c', 3.9, -.6, 1.25, 1.5).el('#17121c', 6.8, -.6, 1, 1.4).sh('#17121c', 'M5.1 1.2L5.6 .2L6.1 1.2Z').ln('#6b5c48', .3, 'M2.6 2.9v1.4M3.8 2.9v1.4M5 2.9v1.4M6.1 2.9v1.4'); if (!blink()) q.el('#d9b468', 4.1, -.5, .45 * wideEye()).el('#d9b468', 6.9, -.5, .4 * wideEye()); q.ln('#c9a04a', .35, 'M8.2 -.6A1.5 1.6 0 1 1 8.19 -.7M6.8 1Q6.4 3 4.4 5');
    q.bx(q.lg(-1, 0, 7, 0, '#454554', '#23232d', '#101016'), -.9, -10.6, 7.4, 6.4, .5).bx('#a83440', -.9, -5.8, 7.4, 1.2).bx(q.lg(0, -5, 0, -3.8, '#4a4a5a', '#15151c'), -3.4, -4.9, 12.4, 1.2, .6);
  } },
  { name: '달토끼', sale: true, suit: '#4a5270', hood: '#cdd2e4', trim: '#ffffff', scarf: ['#8a93bc', '#c6cce8', '#f2e2a8'], back(q) { q.el(q.rg(-2, 8, 2.4, '#ffffff', '#c4cae0'), -1.8, 8.6, 1.9); }, head(q, h) {
    for (const [x, a] of [[-.2, -.32 + h.tip * .1], [4.6, .1 + h.tip * .1]]) q.el(h.hood, x + a * 3.6, -7.2, 1.5, 3.9, a).el('#e0b4b8', x + a * 3.6 + .1, -7, .7, 2.8, a);
    q.sh(q.lg(-2, -5, 6, 5, '#ffffff', h.hood, '#7a82a6'), ROUND); mask(q, '#ffffff', '#fbf4ea', '#cabfb0'); dots(q, '#8a2c3c'); q.el('#d88a90', 5.5, 1.6, .5, .35).ln('#a0707a', .25, 'M5.5 1.9v.6M4.8 2.9q.7 .1 .7 -.4q0 .5 .7 .4').sh('#e8cf86', 'M2.3 -4.6A1.5 1.5 0 1 0 4.2 -3.2A1.3 1.3 0 0 1 2.3 -4.6Z');
  } },
  { name: '기사', sale: true, suit: '#3a4050', hood: '#7a8494', trim: '#d6dce4', scarf: ['#2f4f86', '#6a8cc4', '#e4d6a4'], back(q) { const c = Math.cos(tick * .05); q.bx('#8a6a34', -5.6, 5.4, 3, .9).el('#c9a04a', -6.4, 5.8 - 1.7 * c, 1.1, 1.3 * Math.abs(c) + .3).el('#c9a04a', -6.4, 5.8 + 1.7 * c, 1.1, 1.3 * Math.abs(c) + .3); }, head(q, h) {
    q.sh(q.lg(-8, -9, 2, -4, '#e08a80', '#a83440', '#5c1c2a'), `M3.4 -5.2C1 -9.6 -4 -9.8 ${-7.4 + h.tip} -6.6C-5 -6.8 -3.4 -6 -2.2 -3.4Z`).sh(q.lg(-2, -5, 7, 5, '#f2f5f8', '#8c97a8', '#3c4454'), 'M8.2 1C8.6 -3 6.4 -5.8 2.8 -5.8C-.8 -5.8 -2.8 -3 -2.6 .6C-2.4 3.4 -1 5 .8 5.2H5.8L8.6 3.4Z').ln('#c9a04a', .6, 'M2.8 -5.7Q5.6 -4.6 6 -1.4').sh('#0c1018', 'M2.2 -1.6L8.4 -1.2V.4L2.4 .2Z'); if (!blink()) q.bx('#9fdcf0', 3.6, -1, 1.3, .8, .3).bx('#9fdcf0', 6.1, -.9, 1.2, .8, .3); q.ln('#3c4454', .35, 'M4 1.8v1.8M5.3 1.8v1.7M6.6 1.8v1.4').el('#c9a04a', 1, -.6, .7);
  } },
  { name: '마녀', sale: true, suit: '#2c2340', hood: '#54436e', trim: '#b7a2d2', scarf: ['#c9a04a', '#ecd48c', '#ffffff'], head(q, h) {
    q.sh(q.lg(-3, -3, 2, 6, '#f2f0f6', '#b8b4cc', '#6c6888'), 'M-1.8 -3C-3.6 0 -2.8 3.6 -4 6.4C-1.4 6.2 .4 5.6 1.4 4.6L6.6 4.8C8 3 8.2 -1 7.4 -3Z'); mask(q, '#ffeede', '#efcbb0', '#a8806c'); dots(q, '#4a2f6e', .4, .52); q.ln('#a0484e', .35, 'M4.7 2.3q.7 .4 1.4 -.1');
    q.sh(q.lg(-4, -11, 6, -3, '#8a76aa', h.hood, '#231a34'), `M-2.6 -3.4C-1.6 -6.6 -1.4 -8.6 ${-5 + h.tip} -10.6C1 -11 6.4 -7.6 7.8 -3.4Z`).sh('#c9a04a', 'M-2.7 -3.2L-2 -4.9Q3 -6 7.2 -4.7L7.8 -3.2Z').el(q.lg(0, -4, 0, -1.6, '#8a76aa', h.hood, '#1c152a'), 2.7, -2.9, 8.2, 1.35, -.03); for (const [x, y, r] of [[1.4, -7.4, .4], [3.6, -6.4, .3], [-.4, -8.8, .3]]) q.el('#ecd48c', x, y, r);
  } },
  { name: '역병 의사', sale: true, suit: '#17181d', hood: '#2f3138', trim: '#7e8088', scarf: ['#5c2230', '#94424c', '#c9b98c'], head(q, h) {
    q.sh(q.lg(-2, -5, 6, 5, '#5a5c66', h.hood, h.suit), ROUND).sh(q.lg(4, -2, 10, 5, '#f4ead2', '#cbb68c', '#6c5838'), 'M2.4 -2.6C5 -3.4 7.6 -2.4 8.8 -.8C11 .4 13.4 3 14.2 6C11.6 4.2 8.4 4 5.4 4C3 3.6 1.8 .4 2.4 -2.6Z').ln('#6c5838', .3, 'M7.6 1.6Q11 2.4 13.6 5.4').ln('#6c5838', .25, 'M4 2.8l.5 .7M5.3 3l.4 .6').el('#4a3a24', 5, -.4, 1.75).el('#c9a04a', 5, -.4, 1.45).el(q.rg(4.6, -.9, 1.6, '#f0a090', '#a83440', '#3c0c18'), 5, -.4, blink() ? .3 : 1.05);
    q.bx(q.lg(0, -9, 0, -4, '#4c4e58', '#1c1d23'), -1, -8.2, 7.2, 4.6, 1).bx('#5c2230', -1, -5, 7.2, 1).el(q.lg(0, -4.6, 0, -2.6, '#5a5c66', '#121318'), 2.6, -3.7, 7.4, 1.05, .03);
  } },
  { name: '도깨비', sale: true, suit: '#23304a', hood: '#3c5276', trim: '#c9a04a', scarf: ['#c9a04a', '#ecd48c', '#fff4d0'], head(q) {
    q.sh(q.lg(-4, -6, 6, 4, '#46465a', '#22222e', '#101018'), 'M-2.6 3.4L-4.6 1.4L-3 .4L-5 -2L-2.8 -2.6L-3.8 -5.4L-.6 -5L.4 -7.6L2.8 -5.8L5.2 -7.4L6 -4.8L8.4 -4.4L7.8 -1.4L7 4Z').sh(q.rg(4, -1.4, 6, '#e08068', '#b0402e', '#5c1a1c'), 'M1 -2.4C2 -4.4 7 -4.6 8 -2.2C8.8 .6 8.2 3 7 4.2C5.4 5.4 3 5 1.8 3.6C.6 2 .4 -.6 1 -2.4Z').sh(q.lg(0, -10, 0, -3, '#fff6dc', '#dcb868', '#8a5a24'), 'M1.6 -3.8C.8 -6.6 1.4 -8.6 2.8 -10.2C3 -7.8 3.6 -5.6 4 -4ZM5.6 -4C6 -6.4 7 -8 8.8 -9C8.4 -6.8 8.2 -5 7.6 -3.4Z');
    if (blink()) q.ln('#1c0c10', .5, 'M3 .1h1.6M6 .1h1.5'); else for (const e of [3.8, 6.7]) q.el('#fff4d0', e, .1, 1.05).el('#1c0c10', e + .3, .2, .5 * wideEye(), .7 * wideEye()); q.ln('#3c1014', .7, 'M2.3 -1.6L4.9 -.9M8.1 -1.6L6 -.9').el('#8c2c24', 5.4, 1.5, .9, .6).ln('#3c1014', .4, 'M3.4 3.1Q5.4 3.8 7.2 2.9').sh('#fff6dc', 'M3.7 3.2h1l-.5 -1.7ZM6.1 3.2h1l-.4 -1.7Z');
  } }
];
LOOKS.forEach((L, n) => bake('mate' + n, 14, 9, 2, (p, c) => { c.translate(9.4, 8.4); c.rotate(1.45); c.scale(.72, .72); c.translate(-3, 4); p.sh(p.lg(0, 3, 0, 10, L.hood, L.suit, '#12121c'), 'M.4 3.6H6.2C7 6 7.2 8 7.3 11H-1.2C-.9 8 -.4 5 .4 3.6Z').sh(L.scarf[0], 'M-.6 3.6H7L6.4 5.6H0Z'); L.head(p, { ...L, tip: 0 }); }, 1.4));
// 두 사람이 같은 캐릭터를 고르면 둘째의 목도리 색을 바꿔 알아보게 한다
const SPARE = ['#c9a04a', '#ecd48c', '#fff4d0'];
const dressed = p => { const L = LOOKS[p.look]; return team.length > 1 && p === team[1] && team[0].look === p.look ? { ...L, scarf: SPARE } : L; };

// ---------- 고르기 ----------
const closet = { open: false, at: 0, over: -1, t: 0, model: null };
const earned = n => !LOOKS[n].need || bookSum()[0] >= LOOKS[n].need, owned = n => !LOOKS[n].sale && earned(n);
// 개발용으로 켠 동안에는 모두 입어 볼 수 있지만 저장하지 않는다
const wearable = n => owned(n) || dev;
const goodLook = n => Number.isInteger(n) && n >= 0 && n < LOOKS.length;
function loadLook() { let n = 0; try { n = +localStorage.getItem('hush-cargo-look') || 0; } catch { /* 저장소를 못 쓰는 환경 */ } return goodLook(n) && owned(n) ? n : 0; }
function wear(n) {
  if (!goodLook(n)) return; closet.at = n; if (!wearable(n)) { sfx.no(); return; } me.look = myLook = n; sfx.grab(); if (net.mate) send({ look: n });
  if (owned(n)) try { localStorage.setItem('hush-cargo-look', n); } catch { /* 저장소를 못 쓰는 환경 */ }
}
// 게임 속 그림 그대로, 유물 없이 q 에 그린다. (x, y) 는 발밑
function drawFigure(q, x, y, p) {
  const was = [vg, P, noise, VW, VH], bag = [...relics], look = p.look; relics.clear(); vg = q; noise = 0; P = p; Object.assign(p, { x: x - 3, y: y - 11, ground: true, face: 1, inv: 0, held: null, grind: 0 }); p.in.ax = 1; p.in.ay = .12; p.in.d = 30;
  try { drawPlayer(0, 0); } finally { [vg, P, noise, VW, VH] = was; for (const r of bag) relics.add(r); p.look = look; }
}
const doll = n => { const p = person(9, newHand()); p.look = n; p.scarf.forEach((k, i) => { k.x = 26 - i * 1.25; k.y = 26 + i * .25; }); return p; };
function openCloset() { hush(); closet.open = true; closet.over = -1; closet.at = me.look; closet.model = null; }
function closetSpots() {
  const b = sheetSpots(), { u } = b, s = 118 * u, gap = 12 * u; return { ...b, cells: LOOKS.map((_, k) => ({ x: b.x + 28 * u + k % 4 * (s + gap), y: b.y + 84 * u + (k / 4 | 0) * (s + gap), w: s, h: s })), side: { x: b.x + 566 * u, y: b.y + 84 * u, w: b.w - 594 * u, h: s * 3 + gap * 2 } };
}
function closetClick() { const b = closetSpots(), k = b.cells.findIndex(pointed); if (pointed(b.shut) || !pointed(b)) closet.open = false; else if (k >= 0) wear(k); }
function closetKey(code) {
  const go = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1, ArrowUp: -4, KeyW: -4, ArrowDown: 4, KeyS: 4 }[code]; if (code === 'Escape' || code === 'KeyE') closet.open = false; else if (code === 'Enter' || code === 'Space') wear(closet.at); else if (go && closet.at + go >= 0 && closet.at + go < LOOKS.length) closet.at += go;
}
function drawCloset() {
  const b = closetSpots(), { u } = b, h = touch.on ? -1 : b.cells.findIndex(pointed); if (h !== closet.over) { closet.over = h; if (h >= 0) closet.at = h; }
  drawSheet(b, '캐릭터');
  LOOKS.forEach((L, n) => {
    const c = b.cells[n], ok = wearable(n), pic = shot('look' + n); drawCell(c, u, n === closet.at, ok); sprite(ok || L.sale ? pic : shade1('look' + n, pic), c.x + c.w / 2, c.y + c.h * (L.sale ? .44 : .5), 84 * u);
    if (L.sale) { g.fillStyle = 'rgba(9,10,15,.72)'; g.fillRect(c.x + 1, c.y + c.h - 24 * u, c.w - 2, 23 * u); write('판매 예정', c.x + c.w / 2, c.y + c.h - 12 * u, 12.5 * u, UI.brass, 'center'); } if (n === me.look) { g.fillStyle = UI.brass; g.beginPath(); g.arc(c.x + c.w - 12 * u, c.y + 12 * u, 4 * u, 0, 7); g.fill(); }
  });
  const s = b.side, n = closet.at, L = LOOKS[n], x = s.x + s.w / 2, ok = wearable(n); drawStand(s, u);
  if (ok || L.sale) {
    if (!closet.model || closet.model.look !== n) closet.model = doll(n); const m = closet.model, [c, q] = closet.paper || (closet.paper = sheet(50 * 12, 44 * 12)), res = RES; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, c.width, c.height); q.scale(12, 12); RES = 12; try { m.step = tick * .5; m.vx = .6; drawFigure(q, 27, 36, m); } finally { RES = res; }
    const w = 300 * u; g.drawImage(c, x - w * .54, s.y + s.h * .42 - w * .5, w, w * .88);
  } else sprite(shade1('look' + n, shot('look' + n)), x, s.y + s.h * .4, 150 * u);
  write(L.name, x, s.y + s.h * .74, 25 * u, UI.bone, 'center', true); const y = s.y + s.h * .86;
  if (L.sale) write('판매 예정', x, y, 15 * u, UI.brass, 'center'); else if (!owned(n)) { const have = bookSum()[0], w = 170 * u; write(`도감 ${have} / ${L.need}`, x, y, 15 * u, UI.mute, 'center'); g.fillStyle = UI.line; g.fillRect(x - w / 2, y + 16 * u, w, 2 * u); g.fillStyle = UI.brass; g.fillRect(x - w / 2, y + 16 * u, w * have / L.need, 2 * u); } else write(n === me.look ? '사용 중' : '선택', x, y, 15 * u, n === me.look ? UI.brass : UI.mute, 'center');
  cross();
}
