'use strict';
// 캐릭터. 소리가 금지된 도시 허쉬에서 일하던 사람들이라 모두 입을 봉했다. from 은 일하던 곳이다
// 겉모습만 다르고 능력은 같다. need: 도감에서 찾아야 하는 수, sale: 판매 예정이라 아직 고를 수 없다
const ROUND = 'M7.7 2.6C8.6 -2 6.6 -5 2.8 -5C-.8 -5 -2.6 -2.4 -2.4 .6C-2.2 3.2 -.8 4.6 1 4.9H5.6C6.8 4.6 7.4 3.8 7.7 2.6Z';
const blink = () => tick % 210 < 7, wideEye = () => noise > 58 ? 1.25 : 1;
function dots(q, c, y = .2, r = .62, xs = [4.1, 6.4]) { for (const e of xs) if (blink()) q.ln(c, .5, `M${e - .6} ${y}h1.2`); else q.el(c, e, y, r * wideEye(), r * 1.8 * wideEye()).el('#ffffff', e + .15, y - .45, .22, .36); }
const mask = (q, a = '#ffffff', b = '#f3e9d8', c = '#b9a88e') => q.el('#0a0818', 4.7, 0, 3.3, 3.7).el(q.rg(4.6, -1, 4, a, b, c), 5, .3, 2.75, 3.05);
// 도시의 법: 입을 붉은 실로 꿰맨다
const sealed = (q, x = 5.2, y = 2.3, c = '#a83440') => q.ln(c, .42, `M${x - 1.5} ${y}H${x + 1.5}M${x - 1} ${y - .6}V${y + .6}M${x} ${y - .6}V${y + .6}M${x + 1} ${y - .6}V${y + .6}`);
const ember = (q, x, y, c = '#ffd98a', r = .7) => { if (blink()) q.ln(c, .4, `M${x - .7} ${y}h1.4`); else q.el(c, x, y, r * wideEye(), r * 1.25 * wideEye()).el('#ffffff', x, y, r * .4, r * .55); };
const LOOKS = [
  { name: '운반꾼', from: '허쉬 운송조합', suit: '#1f2646', hood: '#38446f', trim: '#8c9ac8', scarf: ['#a83440', '#d2646a', '#ecd0b0'], back(q) { q.bx(q.lg(0, 2, 0, 9, '#a8764a', '#5a3820'), -4.2, 3.2, 4, 5.6, .7).ln('#d8b070', .5, 'M-4 5H-.4M-2.2 3.4V8.6'); }, head(q, h) {
    q.sh(q.lg(-2, -6, 6, 5, h.trim, h.hood, h.suit), `M7.7 2.6C8.8 -1.4 7.4 -5.4 3.2 -5.7C0 -5.9 -1.6 -4.4 ${-5.4 + h.tip} ${-3.4 - h.tip * .4}C-3 -2.9 -2.5 -1.6 -2.4 .4C-2.3 2.6 -1.2 4.3 .8 4.9H5.6C6.8 4.6 7.4 3.8 7.7 2.6Z`).ln('rgba(10,8,30,.4)', .4, 'M-1.2 -1.8Q0 -4.2 2.6 -4.6M-1 1.6Q-.4 3.4 1 4.2').ln(h.trim, .45, 'M7.5 -.9C7.4 -3.4 5.8 -4.3 4.2 -4.2C2 -4 1 -2.2 1 -.2C1 2.4 2.4 4.1 4.6 4.1');
    mask(q); dots(q, '#1a1230', -.2); sealed(q); q.el('#c9a04a', 4.9, -2.1, .55).ln('rgba(120,90,80,.55)', .22, 'M6.6 -2l-.5 .9l.5 .5');
  } },
  { name: '종지기', from: 'MOSSGATE 종탑', suit: '#3a2a1e', hood: '#8a5e2c', trim: '#e6c078', scarf: ['#7a2430', '#b84a50', '#ecd0a0'], head(q) {
    q.ln('#5a3a18', 1.1, 'M1.7 -6.2A1.4 1.4 0 1 1 4.3 -6.2').sh(q.lg(-3, 0, 9, 0, '#7a4e20', '#f0c870', '#b07a34', '#4a2c14'), 'M-3.4 4.6C-1.6 2.4 -2 -1.4 -.8 -3.8C.4 -6 5.6 -6 6.8 -3.8C8 -1.4 7.6 2.4 9.4 4.6Q3 6.2 -3.4 4.6Z').ln('#5a3a18', .4, 'M-1.2 -2.6Q3 -1.4 7.2 -2.6M-2.3 3Q3 4.4 8.3 3').sh('#120a0c', 'M2.2 -.9Q5 -1.7 7.8 -.9L7.6 1.1Q5 .5 2.4 1.1Z'); ember(q, 4, 0); ember(q, 6.4, 0);
    q.sh('#8e2a36', 'M-2.9 3.4Q3 5.4 8.8 3.3L9.2 5Q3 6.9 -3.2 5.1Z').ln('#d8646a', .35, 'M-2.6 4.1Q3 6 8.8 4').el('#8e2a36', -2.8, 5, 1.1);
  } },
  { name: '온실 관리인', need: 8, from: 'MOSSGATE 온실', suit: '#26402f', hood: '#3f6248', trim: '#a8cc7a', scarf: ['#7a5a34', '#b08a54', '#dce8a8'], back(q) { q.bx(q.lg(-5, 0, -1, 0, '#8ab09a', '#2a4a3c'), -5, 2.4, 3.4, 6.6, 1.2).bx('#c8954a', -5.2, 3.6, 3.8, .7).bx('#c8954a', -5.2, 7, 3.8, .7).ln('#2a3a30', .9, 'M-3 2.4C-3 -.4 -1 3.6 2.4 3.4'); }, head(q, h) {
    q.sh(q.lg(-2, -6, 6, 5, '#7a9a6a', h.hood, h.suit), ROUND).ln('rgba(196,226,130,.5)', .5, 'M-1.8 -1.6Q-.6 -4 2 -4.4').sh('#1a2420', 'M.8 -2.6H8.6L9 1L7.4 4.6H2.4L.8 1.4Z').el('#c8954a', 3.3, -.6, 1.6).el('#c8954a', 7.1, -.6, 1.4); ember(q, 3.3, -.6, '#c4f08a', .95); ember(q, 7.1, -.6, '#c4f08a', .8);
    q.bx(q.lg(4, 0, 8, 0, '#8a93aa', '#2a3040'), 3.6, 1.7, 4.4, 2.6, .8).ln('#12161e', .4, 'M4.6 2.2V3.8M5.8 2.2V3.8M7 2.2V3.8').el(q.rg(1, 3.2, 1.8, '#8ab09a', '#2a4a3c'), 1.4, 3.4, 1.5).el('#c8954a', 1.4, 3.4, .6);
  } },
  { name: '밀수꾼', need: 16, from: 'NIGHT MARKET', suit: '#2a1622', hood: '#5a2434', trim: '#e0a868', scarf: ['#8a2e3a', '#c8505a', '#f0c8a0'], back(q, h, w) { q.bx(q.lg(-6, 0, -1, 0, '#6a4a3a', '#2a1a18'), -5.4, 2.6, 4.6, 6.2, .8).ln('#c8954a', .5, 'M-5.2 4.6H-1M-5.2 6.8H-1').el('#ff9a4c', -3.1, 5.7, .7); }, head(q, h) {
    q.sh(q.lg(-2, -6, 6, 5, '#8a3a4a', h.hood, h.suit), 'M8.4 1.4C9.6 -2.4 7.4 -6.6 2.8 -6.4C-1.6 -6.2 -3.4 -2.4 -2.8 .8C-2.4 3.4 -1 4.8 .8 5H6Z').sh(q.lg(0, -4, 0, 5, '#f0e4d0', '#b8a488', '#5a4a40'), 'M1.8 -3.6L8.2 -3L8.6 .4L7 4.2L4.6 5.2L2.2 3.2L1.4 0Z').ln('#5a2434', .4, 'M5.4 -3.2V-1.4M3.4 3.6L4 1.8M7 3.4L6.4 1.8').sh('#160c12', 'M2.2 -1.6L4.6 -.8L4.4 .6L2.4 .2ZM8.3 -1.4L6.2 -.8L6.3 .6L8.2 .2Z');
    if (!blink()) q.ln('#ffb45c', .55, 'M2.8 -.6L4.1 -.1M7.8 -.5L6.6 -.1'); sealed(q, 5.2, 3.1);
  } },
  { name: '가라앉은 사서', need: 28, from: 'SUNKEN LIBRARY', suit: '#1e3438', hood: '#4a7a72', trim: '#d8c48c', scarf: ['#4a6a70', '#86a6a6', '#d8e4d8'], back(q) { for (const [y, c] of [[2.6, '#9a3c3c'], [4.6, '#c8954a'], [6.6, '#3f766c']]) q.bx(c, -5, y, 4.4, 1.8, .3).bx('#f0e4c8', -5.2, y + .4, .9, 1); q.ln('#2a1c14', .5, 'M-3 2.4V8.6'); }, head(q) {
    q.bx(q.lg(0, 3.6, 0, 6, '#8ac0a8', '#2f5a50'), -2.6, 3.6, 11.2, 2.1, .7).el(q.rg(1, -3.6, 10, '#c8f0d8', '#5a9a86', '#1c3e3c'), 3, -.9, 5.9, 5.6).bx('#c8954a', 1.2, -7.6, 3.4, 1.8, .5).el('#c8954a', -2.7, -.6, 1.3, 1.8).ln('rgba(200,140,70,.7)', .6, 'M-1.4 -4Q0 -2 -1.6 .6M.4 3.4Q1 2 .2 1');
    q.el('#7a5426', 5.4, -.7, 3.8).el('#e8c078', 5.4, -.7, 3.4).el(q.rg(5.4, .6, 4, '#9af0dc', '#2a7a78', '#06222a'), 5.4, -.7, 2.7); for (let k = 0; k < 8; k++) q.el('#7a5426', 5.4 + Math.cos(k * .785) * 3.05, -.7 + Math.sin(k * .785) * 3.05, .28); dots(q, '#04161a', -.8, .5, [4.5, 6.4]); const u = tick * .02 % 1; q.el(`rgba(230,255,248,${.8 * (1 - u)})`, 3.9, .8 - u * 2.6, .35).ln('rgba(255,255,255,.75)', .45, 'M3.4 -1.8Q4 -2.9 5.2 -3');
  } },
  { name: '등지기', need: 42, from: '끝나지 않는 밤거리', suit: '#20242e', hood: '#3c4250', trim: '#d8a850', scarf: ['#3c4a68', '#7088b0', '#ffe0a0'], head(q) {
    const f = .85 + Math.sin(tick * .31) * .1 + Math.sin(tick * .13) * .07, w = Math.sin(tick * .23) * .5; q.ln('#c08a3c', .8, 'M1.6 -8.2A1.6 1.6 0 1 1 4.6 -8.2').sh(q.lg(0, -8, 0, -4, '#e8b860', '#6a4420'), 'M-2.8 -4.4L.8 -7.8H5.4L9 -4.4Z').bx(q.lg(0, -4.4, 0, 4, '#ffe6a0', '#ff9a3c', '#7a2c14'), -2, -4.2, 10.2, 8.2, .8);
    q.sh(`rgba(255,250,214,${f})`, new Path2D(`M.6 3.4C-.6 .8 1.6 -.4 ${3 + w} -3.8C${4.6 + w} -1.6 7.4 -.4 6.2 2.2L5.6 3.4Z`)); if (blink()) q.ln('#5a1c0c', .55, 'M1.8 .6h1.4M4.6 .6h1.4'); else q.el('#4a140a', 2.5, .6, .7 * wideEye(), 1.15 * wideEye()).el('#4a140a', 5.2, .6, .7 * wideEye(), 1.15 * wideEye());
    for (const x of [-2.4, 7.8]) q.bx(q.lg(x, 0, x + 1, 0, '#e8b860', '#5a3818'), x, -4.6, .9, 9); q.bx('#7a5224', 1, -4.2, .5, 8.2).bx(q.lg(0, 3.8, 0, 6, '#e8b860', '#5a3818'), -3, 3.8, 12.2, 1.7, .5).ln('rgba(255,255,255,.65)', .4, 'M6.8 -3.4V.2');
  } },
  { name: '색유리 사제', need: 57, from: 'GLASS CHAPEL', suit: '#1c2048', hood: '#4a569c', trim: '#c4ccf4', scarf: ['#e8e4f4', '#ffffff', '#c9a04a'], back(q) { const a = tick * .008; q.ln('#e8c468', .5, 'M3 -8.6A7.4 7.4 0 1 1 2.9 -8.6'); for (let k = 0; k < 8; k++) q.seg('#e8c468', .4, 3 + Math.cos(a + k * .785) * 7.4, -1.2 + Math.sin(a + k * .785) * 7.4, 3 + Math.cos(a + k * .785) * 8.8, -1.2 + Math.sin(a + k * .785) * 8.8); }, head(q) {
    const C = [['#ff6a9a', 'M-2 4.6V-1.6L2.2 .4L1.4 4.6Z'], ['#4aa8f0', 'M-2 -1.6C-1.8 -4.4 .2 -6.6 3 -8.4L2.2 .4Z'], ['#ffc04a', 'M3 -8.4C6 -6.6 8 -4.4 8.2 -1.6L5.2 -1.4L2.2 .4Z'], ['#5ad0a0', 'M8.2 -1.6V4.6H5.4L5.2 -1.4Z'], ['#a88aff', 'M1.4 4.6L2.2 .4L5.2 -1.4L5.4 4.6Z']]; q.sh('#14163a', 'M-3 5.4V-1.6C-2.8 -5 -.2 -7.8 3 -9.8C6.2 -7.8 9 -5 9.2 -1.6V5.4Z'); for (const [c, d] of C) q.sh(c, d); q.sh(q.lg(0, -8, 0, 5, 'rgba(255,255,255,.55)', 'rgba(255,255,255,0)', 'rgba(20,16,60,.45)'), 'M-2 4.6V-1.6C-1.8 -4.4 .2 -6.6 3 -8.4C6 -6.6 8 -4.4 8.2 -1.6V4.6Z').ln('#14163a', .6, 'M-2 -1.6L2.2 .4L1.4 4.6M3 -8.4L2.2 .4L5.2 -1.4L8.2 -1.6M5.2 -1.4L5.4 4.6').ln('#c4ccf4', .5, 'M-2.7 5V-1.6C-2.5 -4.8 -.2 -7.4 3 -9.4C6.2 -7.4 8.7 -4.8 8.9 -1.6V5');
    q.sh('#0e1030', blink() ? 'M2.6 .8H4.6V1.2H2.6ZM5.8 .8H7.6V1.2H5.8Z' : 'M2.4 1L3.6 -.6L4.8 1L3.6 2.2ZM5.8 1L6.8 -.6L7.9 1L6.8 2.2Z'); if (!blink()) q.el('#ffffff', 3.6, .8, .45).el('#ffffff', 6.8, .8, .42);
  } },
  { name: '요람 감시인', sale: true, from: 'THE CRADLE', suit: '#2a2238', hood: '#6a5878', trim: '#ffe0a0', scarf: ['#7a5a94', '#b89ad0', '#ffe0a0'], back(q) { q.ln('#1c1428', 1.6, 'M0 3.6C-5 3 -5.4 7 -3.4 9').ln('#c8954a', .5, 'M0 3.6C-5 3 -5.4 7 -3.4 9').bx('#c8954a', -4.6, 8.2, 2.4, 1.4, .4); }, head(q) {
    const f = .6 + Math.sin(tick * .06) * .15; q.bx(q.lg(-2, 0, 9, 0, '#e0b058', '#7a4a20', '#2a180c'), -2.6, 3.2, 11.4, 2, .5).bx('rgba(24,18,40,.95)', -2, -6.6, 10.2, 10, 3).bx(q.rg(3.4, -1.4, 7.4, `rgba(255,236,180,${f})`, `rgba(190,130,90,${f * .7})`, 'rgba(50,30,60,.9)'), -1.5, -6.1, 9.2, 9.2, 2.6).bx(q.lg(-1, 0, 7, 0, '#e0b058', '#7a4a20', '#2a180c'), -.6, -8, 7.4, 1.8, .5); ember(q, 4, -1, '#3a1a3c', .9); ember(q, 6.6, -1, '#3a1a3c', .8);
    q.ln('rgba(255,255,255,.75)', .55, 'M-.2 1V-3Q0 -4.6 1.4 -5').ln('rgba(120,70,40,.8)', .4, 'M3.8 1.6H7M4.4 1V2.2M5.4 1V2.2M6.4 1V2.2');
  } },
  { name: '용광로 기사', sale: true, from: 'EMBER WORKS', suit: '#1e1e2a', hood: '#3a4056', trim: '#c08a48', scarf: ['#8a2a1c', '#e0602c', '#ffd070'], back(q) { q.bx(q.lg(-4, 0, -1, 0, '#6a7088', '#1c1e2a'), -4.4, .4, 2.6, 7.4, .5).bx('#0b0a12', -4.8, .2, 3.4, 1, .3).el('#ff8a34', -3.1, .4, 1, .35); const u = tick * .03 % 1; q.el(`rgba(150,140,150,${.4 * (1 - u)})`, -3.1 - u * 2, -1 - u * 4, .8 + u * 1.2); }, head(q) {
    const f = .8 + Math.sin(tick * .19) * .2; q.sh(q.lg(0, -9, 0, 0, '#efe0bc', '#8a745a', '#2a1e1e'), 'M-1 -4C-4.6 -5 -5.6 -7.4 -4.6 -10C-3.4 -7.4 -1.6 -6.4 .8 -5.6Z').sh(q.rg(.6, -3.4, 12, ...IRON), 'M-2.8 1.4C-3.6 -4 -.6 -6.4 3 -6.4C7 -6.4 8.8 -3.6 8.6 0L7.4 4.4L4.6 5.6L-.6 4.8Z').sh('#07060c', 'M1.6 -1.8L4.8 -.8L8.4 -1.8L8 .4L6 .8L5.8 4.2L4.4 4.6L4 .8L1.9 .2Z');
    if (!blink()) q.sh('#ff7a20', 'M2.2 -1.2L4.5 -.4L4.3 .5L2.5 0ZM5.6 -.4L7.9 -1.1L7.6 0L5.7 .5Z').sh('#fff0b0', 'M3 -.7L4.3 -.3L4.2 .2ZM5.9 -.2L7.3 -.7L7 -.1Z'); q.el(`rgba(255,120,40,${.35 * f})`, 5, .4, 4).ln(`rgba(255,140,50,${f})`, .45, 'M4.6 1.8V3.6M5.4 1.8V3.4').ln('#c08a48', .55, 'M3.2 -6.3Q5 -4.6 4.9 -1.4M-2.6 1.6Q-.4 2.6 1.6 2').ln('rgba(200,210,236,.7)', .4, 'M-1.8 -2Q-.8 -5 1.8 -5.5');
  } },
  { name: '메아리 수집가', sale: true, from: '금지된 음반 가게', suit: '#2c2340', hood: '#54436e', trim: '#d8a850', scarf: ['#2c7a84', '#8ff5ff', '#ffffff'], back(q) { const k = .6 + Math.sin(tick * .09) * .3; q.el(`rgba(120,240,255,${.3 * k})`, -3.4, 5.6, 4).sh(q.lg(0, 2, 0, 9, '#e8ffff', '#4ab0c8', '#174a64'), 'M-4.4 3.4H-2.4V4.4C-.6 5.4 -.6 8 -1.6 9H-5.2C-6.2 8 -6.2 5.4 -4.4 4.4Z').bx('#d8a050', -4.7, 2.4, 2.6, 1.2, .3).ln('#ffffff', .4, 'M-5 7Q-4.2 5.8 -3.4 7T-1.8 7'); }, head(q) {
    q.ln('#8a5a24', 2.4, 'M.4 4.8C-3.4 3.6 -3.2 -1.2 .6 -1.4').ln('#f0c870', .6, 'M-.2 4.2C-3 3 -2.8 -1 .4 -1.6').sh(q.lg(0, -8, 0, 6, '#ffe49a', '#c8862c', '#5a3014'), 'M-.6 -2.6C2 -3 4.4 -5.4 5.8 -8.4C9.4 -6.4 9.6 3.6 6.6 6C4.6 2.8 2 .8 -.6 .4Z').ln('#7a4a1c', .35, 'M0 -1.8Q3.4 -2.6 6 -6.4M0 -1.1Q4 -1.2 7.2 -2.4M0 -.4Q3.8 .6 6.8 3.8');
    q.el('#f6d080', 6.6, -1.2, 2.9, 7.3, -.05).el(q.rg(6.8, -1, 6, '#1a0c1e', '#3a1c34', '#8a5a2c'), 6.8, -1.2, 2.3, 6.4, -.05); ember(q, 6, -1.4, '#8ff5ff', .75); ember(q, 7.9, -1.4, '#8ff5ff', .6);
  } },
  { name: '벌레 사냥꾼', sale: true, from: '도시 아래', suit: '#1e1a1c', hood: '#5a4436', trim: '#d8a878', scarf: ['#4a3a2c', '#8a7050', '#f4ead2'], back(q) { q.seg('#6a4a2c', .9, -5.4, 9, -1, -2).sh(q.lg(0, -5, 0, 0, '#ffffff', '#c8b490'), 'M-2 -1.4L-.4 -6L.6 -1.2Z').ln('#a83440', .7, 'M-1.9 -.6L.3 -.2'); }, head(q) {
    q.sh(q.rg(1, -3, 10, '#c89a70', '#6e4a34', '#241814'), 'M8.4 3.4C9.4 -3.4 7.2 -7 2.6 -7C-2 -7 -4 -3.6 -3.6 .8C-3.4 3.6 -2 5.6 .6 5.6H6Z').ln('rgba(20,10,8,.55)', .45, 'M-3.2 -1.6Q-1 -1 .4 -2.8M-3.4 1.4Q-1.4 1.6 0 .4M-1.8 -5Q0 -4 1.4 -5M-2.4 4Q-.8 3.6 .4 3').el('#1a0610', 5, -.2, 3.8, 4.4).el(q.rg(5, .4, 4, '#4a2418', '#120806'), 5.2, 0, 3.1, 3.7);
    for (let k = 0; k < 13; k++) { const a = k / 13 * 6.283, c = Math.cos(a), s = Math.sin(a); q.sh('#d8deec', `M${(5 + c * 3.9 - s * .55).toFixed(2)} ${(-.2 + s * 4.5 + c * .55).toFixed(2)}L${(5 + c * 2.4).toFixed(2)} ${(-.2 + s * 2.9).toFixed(2)}L${(5 + c * 3.9 + s * .55).toFixed(2)} ${(-.2 + s * 4.5 - c * .55).toFixed(2)}Z`); } ember(q, 4.3, -.1, '#ffe066', .65); ember(q, 6.4, -.1, '#ffe066', .6);
  } },
  { name: '외눈 상속자', sale: true, from: '상인 길드', suit: '#14161e', hood: '#2c313e', trim: '#96ff78', scarf: ['#2a5a34', '#96ff78', '#e8ffe0'], head(q) {
    const look = clamp(P.vx * .4, -.6, .6), r = blink() ? .35 : 3.1; q.sh(q.lg(-3, -7, 6, 6, '#5a6274', '#2c313e', '#0e1016'), 'M8.6 3.2C9.8 -1.6 8 -6.6 3 -8.4C2.4 -6.6 -1.8 -6 -3 -1.8C-3.8 1.4 -2.6 4.8 .4 5.4H6.4Z').ln('rgba(170,184,210,.5)', .4, 'M3 -7.8C2.4 -6 -1 -5.4 -2.2 -1.8').el('rgba(150,255,120,.22)', 4.8, -.4, 5.4).el('#5a3818', 4.8, -.4, 4.1).el('#e0b058', 4.8, -.4, 3.7).el('#07120a', 4.8, -.4, 3.2).el(q.rg(4.8 + look, -.4, 3.2, '#f4fff0', '#96ff78', '#1c6a34'), 4.8, -.4, 3, r); if (!blink()) q.el('#06140a', 5 + look, -.4, .75, 2.4 * wideEye()).el('#ffffff', 3.7, -1.6, .7);
    for (const a of [.8, 2.36, 3.93, 5.5]) q.el('#7a4a20', 4.8 + Math.cos(a) * 3.7, -.4 + Math.sin(a) * 3.7, .5); q.ln('#96ff78', .35, 'M2.6 4.6H7M3.4 4.1V5.1M4.8 4.1V5.1M6.2 4.1V5.1');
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
  write(L.name, x, s.y + s.h * .72, 25 * u, UI.bone, 'center', true); write(L.from, x, s.y + s.h * .79, 13 * u, UI.mute, 'center'); const y = s.y + s.h * .88;
  if (L.sale) write('판매 예정', x, y, 15 * u, UI.brass, 'center'); else if (!owned(n)) { const have = bookSum()[0], w = 170 * u; write(`도감 ${have} / ${L.need}`, x, y, 15 * u, UI.mute, 'center'); g.fillStyle = UI.line; g.fillRect(x - w / 2, y + 16 * u, w, 2 * u); g.fillStyle = UI.brass; g.fillRect(x - w / 2, y + 16 * u, w * have / L.need, 2 * u); } else write(n === me.look ? '사용 중' : '선택', x, y, 15 * u, n === me.look ? UI.brass : UI.mute, 'center');
  cross();
}
