'use strict';
// 캐릭터. 마지막으로 남은 사람 둘이 쇠탈과 두건으로 기계인 척하고 다닌다
// 겉모습 번호는 탈 * 2 + 사람이다. 능력은 모두 같다
const FOLK = [
  { name: '카르엔', from: '버려진 역의 짐꾼', scarf: ['#74222c', '#a8444a', '#d8b090'], skin: ['#b98a6a', '#7a5140', '#38231f'], iris: '#8a6a3c' },
  { name: '리스네', from: '귀가 밝은 종탑의 아이', scarf: ['#4c5c66', '#8fa2a8', '#dcd8c8'], skin: ['#d2ab90', '#94685a', '#452c2c'], iris: '#6f8a92' }
];
const blink = () => tick % 210 < 7, wideEye = () => noise > 58 ? 1.3 : 1;
// 탈의 구멍 속에서 젖어 빛나는 사람의 눈
function peer(q, xs, y, c = '#e9dcc2') { for (const e of xs) { q.el('#040406', e, y, .95, .62 * wideEye()); if (!blink()) q.el(c, e + .12, y, .5, .36 * wideEye()).el('#1a1210', e + .3, y, .2, .3); } }
const FERRO = ['#8b8d92', '#4b4e56', '#1b1c22'], AGED = ['#d6cbb2', '#8f8069', '#3a3028'], COPPER = ['#a88a58', '#6a4c2c', '#271a12'], rivet = (q, c, ...at) => { for (let k = 0; k < at.length; k += 2) q.el(c, at[k], at[k + 1], .28); };
// need: 도감에서 찾아야 하는 수, sale: 판매 예정이라 아직 고를 수 없다. mask(q, 사람) 는 얼굴 (1.6, -4)~(8.4, 4.4) 위에 그린다
const LOOKS = [
  { name: '짐꾼의 탈', from: '허쉬 운송조합', suit: '#1b1e26', hood: '#3a3f4a', trim: '#8b93a2', mask(q, who) {
    if (who) q.sh(q.lg(1, -3, 8, 4, ...AGED), 'M2.4 -3.8Q5.8 -4.8 7.8 -3Q8.8 .2 7 3.4Q5.4 5 3.6 3.6Q2 .6 2.4 -3.8Z').ln('rgba(30,20,16,.75)', .35, 'M5.4 -4.2L5 -2.2L5.7 -.6M3.4 2L4.6 2.6').ln('rgba(255,248,226,.55)', .35, 'M2.9 -3.4Q5.6 -4.2 7.4 -2.8'), peer(q, [4.4, 7], -.5), q.ln('#4a2a28', .4, 'M4.7 2.7H6.7');
    else q.sh(q.lg(1, -4, 8, 4, ...FERRO), 'M1.6 -4.4L6 -5L8.6 -3L9 .8L7.4 4.6L4.4 5.4L2 3.4Z').sh('#050507', 'M2.8 -1.2L8.8 -1.6L8.7 -.1L3 .4Z').ln('#14151a', .4, 'M5.9 .4V4.8M7.3 1.8V3.6M4.6 2V3.9').ln('rgba(226,230,238,.6)', .4, 'M2 -4.1L6 -4.6L8.2 -2.9').ln('#6a4030', .35, 'M2.4 2.6L3.8 4.4'), rivet(q, '#b6b0a0', 2.6, -2.8, 7.7, -2.8, 2.7, 1.8), peer(q, [4.6, 7.2], -.6); } },
  { name: '종지기의 탈', from: 'MOSSGATE 종탑', suit: '#241c17', hood: '#54432f', trim: '#a88c5c', mask(q) {
    q.sh(q.lg(1, 0, 9, 0, ...COPPER), 'M2 3.8Q2.9 1 2.9 -2Q3.2 -5 5.4 -5Q7.8 -5 8 -2Q8 1 9.2 3.8Q5.6 5.4 2 3.8Z').ln('#2a1c12', .4, 'M2.8 -2.4Q5.4 -1.7 8 -2.4M2.3 2.7Q5.6 4 8.9 2.7').ln('rgba(236,214,164,.6)', .4, 'M3.4 -3.6Q4 -4.6 5.4 -4.6').ln('#5f7a68', .5, 'M3.3 .8L3 2.2M7.8 1.2L8.2 2.4M6 -1.2V.2').el('#1a120e', 5.6, 4.9, .9).el('#7a5c38', 5.5, 4.7, .5); peer(q, [4.4, 6.9], -.4); } },
  { name: '온실의 탈', need: 8, from: 'MOSSGATE 온실', suit: '#1a211c', hood: '#3b4738', trim: '#8a9a74', mask(q) {
    q.ln('#15110d', 1.3, 'M3.4 -4C2.8 -6.4 1.4 -7 .4 -8.8M2.6 -6.2L3.6 -8.4M7 -4C7.8 -6 8.8 -6.4 9.2 -8.2').ln('#6e5a40', .7, 'M3.4 -4C2.8 -6.4 1.4 -7 .4 -8.8M2.6 -6.2L3.6 -8.4M7 -4C7.8 -6 8.8 -6.4 9.2 -8.2').sh(q.lg(1, -4, 8, 5, '#8c765a', '#574534', '#231b16'), 'M2.2 -4.4Q5.4 -5.4 8 -3.8L8.8 .4L7 4.8L5.6 5.8L3.4 4.4L1.8 .4Z').ln('#1c1510', .35, 'M3.2 -3.8L2.9 3.4M4.9 -4.6L4.6 -2M5.4 1L5.2 5M7.4 -3.6L7.8 .4L6.9 4').ln('#6f8456', .7, 'M2 -2.6L2.6 -4M7.9 1.6L7.2 3.4M3 3.4L4 4.4'); peer(q, [4.1, 6.9], -.7); } },
  { name: '밀수꾼의 탈', need: 16, from: 'NIGHT MARKET', suit: '#211519', hood: '#4a2630', trim: '#9a6a5c', mask(q) {
    q.sh('#0c0a0c', 'M1.8 -4.2Q5.6 -5.4 8.4 -3.4L8.6 1L6.6 4.8L3 4.2Z').sh(q.lg(1, -4, 7, 4, '#e2d6c0', '#a08a78', '#4a3834'), 'M2.2 -3.9Q5 -4.8 6 -4.3L5.3 -2.4L6.2 -.6L5 1L5.8 3.2L4.8 4.4L3 3.6Q1.8 .4 2.2 -3.9Z').ln('#7e2630', .55, 'M4 .2L3.7 3.2M3.2 -2.6L4.8 -2.1').ln('rgba(150,120,110,.6)', .3, 'M6.6 -2.4H8M6.6 2.6L7.6 1.6'); peer(q, [4, 7.1], -.7); } },
  { name: '사서의 탈', need: 28, from: 'SUNKEN LIBRARY', suit: '#161f22', hood: '#33474a', trim: '#7f9a94', mask(q) {
    q.el('#0b0f11', 5.2, -.1, 4.1, 4.7).el(q.rg(4, -2, 7, '#8f8a6c', '#4c5a50', '#1a2422'), 5.2, -.1, 3.7, 4.3).el('#050709', 5.6, -.3, 2.7, 2.9); peer(q, [4.8, 6.8], -.5); for (const X of [4, 5.6, 7.2]) q.seg('#5f6a5c', .5, X, -3, X, 2.4); q.seg('#5f6a5c', .5, 3, .9, 8.2, .9).ln('#a8a894', .35, 'M2.4 -2.4Q3.6 -4.2 5.6 -4'); for (const [X, Y, r] of [[2.6, 2.4, .7], [3.5, 3.4, .55], [2.1, 1.2, .45]]) q.el('#b8b09a', X, Y, r).el('#2a2620', X, Y, r * .4); } },
  { name: '등지기의 탈', need: 42, from: '끝나지 않는 밤거리', suit: '#17181d', hood: '#2f3138', trim: '#8c7a58', mask(q) {
    const f = .55 + Math.sin(tick * .31) * .1 + Math.sin(tick * .13) * .08; q.sh('#0b0a0c', 'M2 -4L5.4 -6.4L8.8 -4L8.6 4.2L5.4 5.6L2.2 4.2Z').el(q.rg(5.4, 1.6, 4.4, `rgba(255,190,104,${f})`, `rgba(170,84,34,${f * .55})`, 'rgba(40,16,8,0)'), 5.4, .6, 3, 4); peer(q, [4.4, 6.8], -.8, '#ffe2b0'); for (const X of [2.4, 4.1, 5.6, 7.1, 8.5]) q.seg('#101014', .9, X, -4, X, 4.2).seg('#5a564e', .4, X, -4, X, 4.2); q.sh(q.lg(0, -7, 0, -3, '#7a7264', '#2e2b2a'), 'M1.6 -3.6L5.4 -6.6L9.2 -3.6Z').bx('#4a463e', 1.9, 3.7, 7.1, 1, .3); } },
  { name: '색유리 사제의 탈', need: 57, from: 'GLASS CHAPEL', suit: '#191a26', hood: '#34374e', trim: '#8e93b4', mask(q) {
    q.sh('#09090e', 'M1.8 4.8V-2.4Q2 -6 5.4 -9.4Q8.8 -6 9 -2.4V4.8Q5.4 6 1.8 4.8Z'); for (const [c, d] of [['#6d2f3e', 'M2.4 4.2V.6L4.6 1L4.3 4.7Z'], ['#38546e', 'M2.4 0V-2.6Q2.8 -5 4.9 -7.6L4.7 -2.4L4.4 -1.8Z'], ['#8c7040', 'M5.8 -7.8Q8 -5 8.4 -2.6V-1.6L5.6 -2.4Z'], ['#3f6656', 'M8.4 .6V4.2L6.4 4.8L6 1Z'], ['#574a78', 'M4.9 4.8L5.1 1.2H5.6L5.9 4.8Z']]) q.sh(c, d); q.sh('rgba(255,250,230,.16)', 'M2.4 -2.6Q2.8 -5 5.4 -8.2V-3Z').ln('#6a6a78', .35, 'M1.8 4.8V-2.4Q2 -6 5.4 -9.4Q8.8 -6 9 -2.4V4.8'); peer(q, [4.1, 7], -.5); } },
  { name: '요람지기의 탈', sale: true, from: 'THE CRADLE', suit: '#201c26', hood: '#4a4152', trim: '#a89cac', mask(q) {
    q.sh(q.lg(1, -4, 8, 4, '#e8dcca', '#b89f8c', '#5c463e'), 'M2.2 -3.4Q3 -5 5.4 -5Q8.2 -4.8 8.6 -1.4Q8.8 2.4 5.8 4.6Q2.8 3.6 2 .2Z').sh('#07060a', 'M6.2 -4.9L7.2 -3.2L6.3 -2L7.4 -1.4L8.6 -1.8Q8.4 -4.4 6.2 -4.9Z').ln('#4a3430', .3, 'M6.3 -2L5.4 -2.8M7.4 -1.4L7.2 .6L7.8 1.6').el('rgba(150,60,60,.35)', 3.5, 1.4, .9, .6).ln('#6a2c30', .45, 'M5 2.9Q5.7 2.6 6.3 2.9').ln('rgba(214,204,214,.6)', .35, 'M1.6 -3.8Q5 -6.4 8.8 -3.6M2 -3Q2 0 1.4 3.4M2.9 -4.2Q2.6 -2 2.8 -.6'); peer(q, [4, 6.7], -.3); } },
  { name: '용광로 기사의 탈', sale: true, from: 'EMBER WORKS', suit: '#15141a', hood: '#2c2b32', trim: '#7a685a', mask(q) {
    const f = .7 + Math.sin(tick * .19) * .2; q.sh('#0a090c', 'M3 -4C.2 -5 -1.6 -7.4 -1 -10.6C.4 -8 2.6 -7 4.6 -5.4Z').sh('#8d7c66', 'M2.8 -4.4C.6 -5.4 -.7 -7.4 -.6 -9.4C.8 -7.6 2.6 -6.6 4 -5.4Z').sh('#0a090c', 'M1.4 -4.2L5.8 -5.6L9 -3.4L9.4 1L7.4 5.4L4.8 6L1.8 3.8Z').sh(q.lg(1, -4, 9, 5, '#5c5a60', '#2e2c32', '#100f13'), 'M1.8 -3.9L5.8 -5.1L8.5 -3.2L8.9 1L7.1 5L4.9 5.4L2.2 3.5Z').sh('#050406', 'M2.6 -1.6L5.4 -.6L8.8 -1.8L8.4 .2L5.6 .9L3 .2Z').ln(`rgba(222,108,44,${f})`, .4, 'M4.4 2V4.2M5.6 2.2V4.6M6.8 2V4.2').ln('rgba(200,190,186,.5)', .35, 'M2.2 -3.6L5.8 -4.7L8 -3.1M5.6 -4.6V-.8'); peer(q, [4.1, 7.2], -.5, '#ffc890'); } },
  { name: '수집가의 탈', sale: true, from: '금지된 음반 가게', suit: '#1d1822', hood: '#3d3446', trim: '#9a8460', mask(q) {
    q.el('#0c090b', 5.6, -.2, 4, 5).el(q.lg(2, -5, 9, 5, ...COPPER), 5.6, -.2, 3.6, 4.6); for (const [r, c] of [[2.9, '#1c1210'], [2.3, '#6a5034'], [1.8, '#120b0b'], [1.2, '#4a3524'], [.8, '#050304']]) q.el(c, 5.9, 0, r, r * 1.32); for (let k = 0; k < 8; k++) { const a = k * .785; q.seg('rgba(24,14,10,.7)', .3, 5.7 + Math.cos(a) * 2.9, -.1 + Math.sin(a) * 3.8, 5.6 + Math.cos(a) * 3.5, -.2 + Math.sin(a) * 4.5); } q.ln('rgba(238,214,160,.6)', .35, 'M2.7 -2Q3.6 -4.4 5.6 -4.5'); if (!blink()) q.el('#e9dcc2', 6, -.1, .4, .5).el('#1a1210', 6.1, -.1, .18, .3); } },
  { name: '손 사냥꾼의 탈', sale: true, from: '도시 아래', suit: '#1b1817', hood: '#40352c', trim: '#a08c70', mask(q) {
    q.sh('#070608', 'M1.8 -4Q5.4 -5.4 8.6 -3.4L8.8 2L6.4 5L3 4.2Z'); peer(q, [4.5, 7], -.4); const bone1 = (x0, y0, x1, y1, x2, y2) => { for (const [c, w] of [['#0c0a0a', 1.8], ['#a8987c', 1.1]]) q.seg(c, w, x0, y0, x1, y1).seg(c, w * .85, x1, y1, x2, y2); q.el('#d0c2a4', x1, y1, .65).sh('#5a4a3a', `M${x2 - .4} ${y2 - .3}L${x2 + 1.3} ${y2 + .5}L${x2 - .1} ${y2 + .6}Z`); }; bone1(1.2, -4, 4.2, -4.4, 7.4, -3); bone1(.8, -2.2, 3.4, -2.4, 5.6, -1.6); bone1(.8, .8, 3.8, 1.3, 7.2, .9); bone1(1.2, 2.8, 4, 3.3, 6.8, 2.8); } },
  { name: '상속자의 탈', sale: true, from: '상인 길드', suit: '#121317', hood: '#26282e', trim: '#b89c60', mask(q) {
    q.sh('#070709', 'M2 -4Q5.4 -6 8.6 -4L9 1Q8 4.4 5.4 6Q2.8 4.4 1.8 1Z').sh(q.lg(1, -5, 9, 5, '#3c3d44', '#1b1c21', '#0b0b0e'), 'M2.5 -3.7Q5.4 -5.3 8.2 -3.6L8.5 .8Q7.6 3.8 5.4 5.3Q3.2 3.8 2.3 .8Z').ln('#c9ac6c', .35, 'M2.8 -.4Q5.4 -2.9 8.3 -.4Q5.4 2 2.8 -.4ZM5.5 -2.4V-4.3M4.2 -2.1L3.4 -3.6M6.8 -2.1L7.6 -3.6M5.5 1.4V4.4M4.4 1.2L3.8 2.8M6.6 1.2L7.2 2.8').el('#c9ac6c', 5.5, -.4, 1.15).el('#08080a', 5.5, -.4, .85); if (!blink()) q.el('#e9dcc2', 5.55, -.4, .6, .5).el('#1a1210', 5.7, -.4, .24, .4); } }
];
const garb = n => LOOKS[n >> 1], folk = n => FOLK[n & 1];
const dressed = p => ({ ...garb(p.look), scarf: folk(p.look).scarf, who: p.look & 1 });
// 두건과 머리. 카르엔은 넓고 낮은 두건에 털깃, 리스네는 뒤로 길게 빠진 두건 밑으로 머리카락이 흘러나온다
function drawHead(q, L, h) {
  if (L.who) {
    q.sh(q.lg(-3, -7, 6, 5, h.trim, h.hood, h.suit, '#0d0e12'), `M8 3C9 -1.6 7.6 -5.8 4 -7.2C1.6 -8 -2.4 -7 ${-7.4 + h.tip} ${-4.6 - h.tip * .5}C-4.4 -4 -3 -2.2 -2.8 .6C-2.7 3.2 -1.4 4.9 .8 5.2H6Z`).ln('rgba(0,0,0,.5)', .5, 'M-2 -.6Q-1 -4.6 3 -5.8M-1.8 2Q-1 3.8 .8 4.6').ln(h.trim, .45, `M${-6.6 + h.tip} ${-4.7 - h.tip * .5}C-2 -6.8 1.4 -7.4 4 -6.6Q6.8 -5.4 7.6 -2.4`).sh('#060608', 'M8 2.8C8.7 -1.4 7.2 -4.8 4.6 -5.2C2 -5 1 -2 1.2 .6C1.4 3 2.6 4.6 4.6 5H6Z');
    L.mask(q, 1); q.ln('#1a1614', 1, `M2.4 1.6Q.8 5 ${1.8 + h.tip * .4} 9`).ln('#b8ac98', .55, `M2.4 1.6Q.8 5 ${1.8 + h.tip * .4} 9M2 .4Q.2 4 ${.7 + h.tip * .5} 7.4`);
  } else {
    q.sh(q.lg(-3, -5, 7, 5, h.trim, h.hood, h.suit, '#0d0e12'), 'M8.4 3.2C9.6 -1.6 8 -5.8 3.4 -6C-1 -6.2 -3.6 -3.4 -3.6 .6C-3.6 3.4 -2 5.4 .6 5.6H6Z').ln('rgba(0,0,0,.5)', .5, 'M-2.6 -.6Q-1.6 -4 1.6 -5M-2.4 2.4Q-1.4 4.2 .4 5').ln(h.trim, .45, 'M-3 -1.6C-2 -4.6 .4 -5.6 3.4 -5.5Q6.8 -5.2 7.9 -2.6').sh('#060608', 'M8.4 3C9.2 -1.4 7.8 -4.6 4.6 -4.8C1.8 -4.6 .8 -2 1 .8C1.2 3.4 2.4 5 4.6 5.4H6Z');
    L.mask(q, 0); q.sh('#0c0a0b', 'M-4.6 6.6L-4 4.2L-2.4 3.6L-1 4.6L1.2 4.4L3 5.4L5.4 4.8L7.6 5.2L9.4 4.8L9.6 7L7.8 7.6L6.2 8.6L4.4 7.6L2.4 8.8L.4 7.6L-1.6 8.6L-3 7.2Z').sh(q.lg(0, 4, 0, 8.4, '#84766a', '#4a4038', '#231d1b'), 'M-4 6.3L-3.5 4.6L-2.2 4.1L-.8 5.1L1.2 4.9L3 5.9L5.4 5.3L7.6 5.7L9 5.4L9 6.6L7.6 7L6.2 8L4.4 7L2.4 8.2L.4 7L-1.6 8L-2.7 6.7Z'); for (let k = 0; k < 7; k++) q.seg('rgba(196,180,160,.45)', .35, -3 + k * 1.8, 5.6 + k % 2 * .4, -3.4 + k * 1.8, 6.8 + k % 2 * .5);
  }
}
// 머리는 사람 비율에 맞춰 줄여 어깨 위에 얹는다
const SKULL = .6, NECK = [3, 1.1]; function onHead(c) { c.translate(NECK[0], NECK[1]); c.scale(SKULL, SKULL); c.translate(-2.6, -4.9); }
// 외투. k 는 뒤로 쏠림, fl 은 부풀기
function drawCoat(q, L, h, k, fl) {
  const w = tick * .06, t = n => Math.sin(w + n) * .25;
  if (L.who) q.sh(q.lg(-2, 0, 7, 10, h.trim, h.hood, h.suit, '#0b0b10'), `M1.4 .4H4.8C5.8 1.6 5.9 3.6 5.6 5.2C5.9 7 6.2 8.2 ${6.4 + k * .7} ${9.6 - fl}L${5.2 + k} ${8.4 - fl}L${4.2 + k} ${10.1 - fl + t(0)}L${2.8 + k} ${8.6 - fl}L${1.2 + k * 1.2} ${10.3 - fl + t(1)}L${-.2 + k * 1.3} ${8.6 - fl}L${-2.4 + k * 1.5} ${9.9 - fl + t(2)}C-1 6.8 .6 5.6 .5 4.4C.2 2.8 .4 1.4 1.4 .4Z`).ln('rgba(0,0,0,.55)', .4, `M2.2 5.6L${.8 + k * .8} 8.8M4 5.6L${4 + k * .6} 8.8M2.4 1.6L2 4.4`).ln(h.trim, .3, `M1.2 .7C.2 1.8 .2 3.2 .6 4.6C.4 6 -.8 7.4 ${-2 + k * 1.4} ${9.4 - fl}`);
  else q.sh(q.lg(-3, 0, 9, 7, h.trim, h.hood, h.suit, '#0b0b10'), `M-.8 .6Q3 -.6 6.8 .6C8 1.8 7.6 4 7 5.4L${7.6 + k * .6} ${8 - fl}L${5.4 + k * .8} ${7.6 - fl}L${3.4 + k} ${8.4 - fl + t(0)}L${1 + k} ${7.5 - fl}L${-1.8 + k * 1.2} ${8.2 - fl + t(1)}L-.9 5.4C-1.8 4 -2 1.8 -.8 .6Z`).ln('rgba(0,0,0,.55)', .45, `M3.6 1.4L3.4 7.4M.8 5.8L${.4 + k * .6} 7.4M5.8 5.8L${6 + k * .4} 7.4`).ln(h.trim, .3, `M-1 .9C-1.9 2 -1.7 4 -.9 5.4L${-1.7 + k} ${7.8 - fl}`);
}
for (let n = 0; n < LOOKS.length * 2; n++) bake('mate' + n, 14, 9, 2, (p, c) => { const L = dressed({ look: n }), h = { suit: L.suit, hood: L.hood, trim: L.trim, tip: 0 }; c.translate(9.4, 8.4); c.rotate(1.45); c.scale(.72, .72); c.translate(-3, 3); for (const s of [-1, 1]) p.seg('#17151a', 1.6, 3 + s, 5, 3 + s * 1.4, 10.4); drawCoat(p, L, h, 0, 0); p.sh(L.scarf[0], 'M.4 .2H5.6L5.2 1.8H.8Z'); onHead(c); drawHead(p, L, h); }, 1.4);

// ---------- 고르기 ----------
const closet = { open: false, at: 0, over: -1, t: 0, model: null };
const earned = n => !LOOKS[n].need || bookSum()[0] >= LOOKS[n].need, owned = n => !LOOKS[n].sale && earned(n);
// 개발용으로 켠 동안에는 모두 입어 볼 수 있지만 저장하지 않는다
const wearable = n => owned(n) || dev;
const goodLook = n => Number.isInteger(n) && n >= 0 && n < LOOKS.length * 2;
let chosen = false; const keepLook = () => { chosen = true; if (owned(myLook >> 1)) try { localStorage.setItem('hush-cargo-face', myLook); } catch { /* 저장소를 못 쓰는 환경 */ } };
function loadLook() { let v = null; try { v = localStorage.getItem('hush-cargo-face'); } catch { /* 저장소를 못 쓰는 환경 */ } chosen = v !== null && goodLook(+v); return chosen ? owned(+v >> 1) ? +v : +v & 1 : 0; }
// 둘이 할 때는 늘 카르엔과 리스네가 한 쌍이다. 방에 들어온 쪽이 남은 사람을 맡는다
const pairUp = (look, other) => (look & ~1) | (other & 1 ^ 1);
function wear(n) { if (!LOOKS[n]) return; closet.at = n; if (!wearable(n)) { sfx.no(); return; } me.look = n * 2 + (me.look & 1); myLook = n * 2 + (myLook & 1); sfx.grab(); if (net.mate) send({ look: me.look }); keepLook(); }
function become(who) { if (role !== 'solo' || (me.look & 1) === who) return; me.look = myLook = (myLook & ~1) | who; sfx.grab(); keepLook(); }
// 게임 속 그림 그대로, 유물 없이 q 에 그린다. (x, y) 는 발밑
function drawFigure(q, x, y, p) {
  const was = [vg, P, noise, VW, VH], bag = [...relics], look = p.look; relics.clear(); vg = q; noise = 0; P = p; Object.assign(p, { x: x - 3, y: y - 11, ground: true, face: 1, inv: 0, held: null, grind: 0, bare: true }); p.in.ax = 1; p.in.ay = .1; p.in.d = 30;
  try { drawPlayer(0, 0); } finally { [vg, P, noise, VW, VH] = was; for (const r of bag) relics.add(r); p.look = look; }
}
const doll = n => { const p = person(9, newHand()); p.look = n; p.scarf.forEach((k, i) => { k.x = 26 - i * .62; k.y = 26 + i * .78; }); return p; };
function openCloset() { hush(); closet.open = true; closet.over = -1; closet.at = me.look >> 1; closet.model = null; }
function closetSpots() {
  const b = sheetSpots(), { u } = b, s = 118 * u, gap = 12 * u, side = { x: b.x + 566 * u, y: b.y + 84 * u, w: b.w - 594 * u, h: s * 3 + gap * 2 }; return { ...b, cells: LOOKS.map((_, k) => ({ x: b.x + 28 * u + k % 4 * (s + gap), y: b.y + 84 * u + (k / 4 | 0) * (s + gap), w: s, h: s })), side, folk: FOLK.map((_, k) => ({ x: side.x + k * side.w / 2, y: side.y, w: side.w / 2, h: 40 * u })) };
}
function closetClick() { const b = closetSpots(), k = b.cells.findIndex(pointed), f = b.folk.findIndex(pointed); if (pointed(b.shut) || !pointed(b)) closet.open = false; else if (k >= 0) wear(k); else if (f >= 0) become(f); }
function closetKey(code) {
  const go = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1, ArrowUp: -4, KeyW: -4, ArrowDown: 4, KeyS: 4 }[code]; if (code === 'Escape' || code === 'KeyE') closet.open = false; else if (code === 'Tab' || code === 'KeyQ') become(me.look & 1 ^ 1); else if (code === 'Enter' || code === 'Space') wear(closet.at); else if (go && closet.at + go >= 0 && closet.at + go < LOOKS.length) closet.at += go;
}
// 크게 그린 한 사람. (x, y) 가 그림 가운데
function likeness(slot, look, x, y, w) {
  if (!slot.model || slot.model.look !== look) slot.model = doll(look); const m1 = slot.model, [c, q] = slot.paper || (slot.paper = sheet(50 * 12, 44 * 12)), res = RES; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, c.width, c.height); q.scale(12, 12); RES = 12; try { m1.step = 0; m1.vx = 0; drawFigure(q, 27, 36, m1); } finally { RES = res; } g.drawImage(c, x - w * .54, y - w * .5, w, w * .88);
}
function drawCloset() {
  const b = closetSpots(), { u } = b, h = touch.on ? -1 : b.cells.findIndex(pointed), who = me.look & 1; if (h !== closet.over) { closet.over = h; if (h >= 0) closet.at = h; }
  drawSheet(b, '캐릭터');
  LOOKS.forEach((L, n) => {
    const c = b.cells[n], ok = wearable(n), id = 'look' + (n * 2 + who), pic = shot(id); drawCell(c, u, n === closet.at, ok); sprite(ok || L.sale ? pic : shade1(id, pic), c.x + c.w / 2, c.y + c.h * (L.sale ? .44 : .5), 84 * u);
    if (L.sale) { g.fillStyle = 'rgba(9,10,15,.72)'; g.fillRect(c.x + 1, c.y + c.h - 24 * u, c.w - 2, 23 * u); write('판매 예정', c.x + c.w / 2, c.y + c.h - 12 * u, 12.5 * u, UI.brass, 'center'); } if (n === me.look >> 1) { g.fillStyle = UI.brass; g.beginPath(); g.arc(c.x + c.w - 12 * u, c.y + 12 * u, 4 * u, 0, 7); g.fill(); }
  });
  const s = b.side, n = closet.at, L = LOOKS[n], x = s.x + s.w / 2, ok = wearable(n), id = 'look' + (n * 2 + who); drawStand(s, u);
  b.folk.forEach((c, k) => { const on = k === who; if (role !== 'solo' && !on) return; write(FOLK[k].name, c.x + c.w / 2, c.y + 22 * u, 17 * u, on ? UI.bone : pointed(c) && !touch.on ? UI.bone : UI.mute, 'center', on); if (on) { g.fillStyle = UI.brass; g.fillRect(c.x + c.w / 2 - 20 * u, c.y + 37 * u, 40 * u, 2 * u); } });
  if (ok || L.sale) likeness(closet, n * 2 + who, x, s.y + s.h * .45, 400 * u); else sprite(shade1(id, shot(id)), x, s.y + s.h * .44, 150 * u);
  write(L.name, x, s.y + s.h * .75, 23 * u, UI.bone, 'center', true); write(L.from, x, s.y + s.h * .815, 13 * u, UI.mute, 'center'); const y = s.y + s.h * .895;
  if (L.sale) write('판매 예정', x, y, 15 * u, UI.brass, 'center'); else if (!owned(n)) { const have = bookSum()[0], w = 170 * u; write(`도감 ${have} / ${L.need}`, x, y, 15 * u, UI.mute, 'center'); g.fillStyle = UI.line; g.fillRect(x - w / 2, y + 16 * u, w, 2 * u); g.fillStyle = UI.brass; g.fillRect(x - w / 2, y + 16 * u, w * have / L.need, 2 * u); } else write(n === me.look >> 1 ? '사용 중' : '선택', x, y, 15 * u, n === me.look >> 1 ? UI.brass : UI.mute, 'center');
  cross();
}

// ---------- 처음 시작할 때 누구로 내려갈지 고른다 ----------
const muster = { open: false, at: 0, then: null, slots: [{}, {}] };
function openMuster(then) { if (chosen || role !== 'solo') { then(); return; } hush(); Object.assign(muster, { open: true, at: 0, then }); }
const musterSpots = () => { const u = unit(), w = Math.min(330 * u, cv.width * .4), h = cv.height * .72; return FOLK.map((_, k) => ({ x: cv.width / 2 + (k ? 14 * u : -w - 14 * u), y: cv.height * .16, w, h })); };
function enlist(k) { muster.open = false; me.look = myLook = (myLook & ~1) | k; keepLook(); sfx.bell(1); hush(); muster.then(); }
function musterClick() { const k = musterSpots().findIndex(pointed); if (k >= 0) enlist(k); }
function musterKey(code) { if (/^(ArrowLeft|KeyA)$/.test(code)) muster.at = 0; else if (/^(ArrowRight|KeyD)$/.test(code)) muster.at = 1; else if (/^(Enter|Space|KeyE)$/.test(code)) enlist(muster.at); else if (code === 'Escape') muster.open = false; }
function drawMuster() {
  const u = unit(), list = musterSpots(); g.fillStyle = 'rgba(6,7,11,.94)'; g.fillRect(0, 0, cv.width, cv.height); const h = touch.on ? -1 : list.findIndex(pointed); if (h >= 0) muster.at = h;
  list.forEach((b, k) => { const on = touch.on || k === muster.at, x = b.x + b.w / 2, y = b.y + b.h * .42, v = g.createRadialGradient(x, y, 0, x, y, b.w * .5); v.addColorStop(0, `rgba(190,176,140,${on ? .2 : .06})`); v.addColorStop(1, 'rgba(190,176,140,0)'); g.fillStyle = v; g.fillRect(b.x, b.y, b.w, b.h); g.globalAlpha = on ? 1 : .42; likeness(muster.slots[k], k, x, y, Math.min(b.w * 1.9, b.h * 1.5)); write(FOLK[k].name, x, b.y + b.h * .8, 30 * u, UI.bone, 'center', true, SERIF); write(FOLK[k].from, x, b.y + b.h * .885, 14.5 * u, UI.mute, 'center'); g.globalAlpha = 1; if (on && !touch.on) { g.fillStyle = UI.brass; g.fillRect(x - 24 * u, b.y + b.h * .95, 48 * u, 2 * u); } });
  cross();
}
