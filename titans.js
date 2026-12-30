'use strict';
// ---------- 두 거신의 몸: 도시가 버린 기계가 종소리를 먹고 자란 모습 ----------
// 좌표는 몸통 상자(오르구 32x24, 바르단 26x34) 기준이고 오른쪽을 본다. 크게 당겨 그려도 깨지지 않게 모두 선과 면으로만 그린다
const BULK = 2.4; // 몸통 상자보다 크게 그린다. 발밑 가운데가 기준이다
const bulk = (o, w, h) => ({ x: o.x - w * (BULK - 1) / 2, y: o.y - h * (BULK - 1), w: w * BULK, h: h * BULK });
const spotOn = (o, w, h, x, y) => ({ x: o.x + w / 2 + (x - w / 2) * o.face * BULK, y: o.y + h + (y - h) * BULK });
const IRON = ['#6f7a96', '#343a50', '#161824', '#08080e'], MOLTEN = ['#fffbe0', '#ffc24a', '#f4561c', '#74120c'], DEEP = ['#5d8a94', '#21414c', '#0d1c25', '#04080c'], BELL = ['#ffe9ae', '#d59a44', '#7a4a1e', '#2c180c'];
function aura(p, q, x, y, r, c, k) { if (k <= 0) return; q.save(); q.globalCompositeOperation = 'lighter'; q.globalAlpha = Math.min(1, k); p.el(p.rg(x, y, r, `rgba(${c},.95)`, `rgba(${c},.32)`, `rgba(${c},0)`), x, y, r); q.restore(); }
const rivets = (p, c, r, ...at) => { for (let k = 0; k < at.length; k += 2) p.el('#05060a', at[k] + .12, at[k + 1] + .14, r * 1.3).el(c, at[k], at[k + 1], r); };
// 면 하나: 밑색, 어두운 테, 윗모서리의 빛
function plate(p, fill, d, rim, edge = '#05060a') { p.ln(edge, .9, d + 'Z').sh(fill, d + 'Z'); if (rim) p.ln('rgba(214,228,250,.72)', .42, rim); }

// ---------- 오르구 ----------
// open 입, torn 등불을 뜯김, phase 3 이면 옆구리가 터져 삼킨 종이 보인다
function foeShape(p, q, o) {
  const open = o.open || 0, sq = o.sq || 0, awake = o.awake, ph = o.phase || (o.torn ? 2 : 1), lit = o.lit == null ? 1 : o.lit, t = 2 + sq * 2.6 - (o.up || 0), wag = Math.sin(tick * .07) * 1.6, hum = .5 + Math.sin(tick * .13) * .5, C = ph > 2 ? '255,176,72' : ph > 1 ? '255,72,84' : '110,255,226', hot = ph > 2 ? '#ffe2a0' : ph > 1 ? '#ffb0a8' : '#e2fff6', fat = o.full ? 2 : 0;
  // 꼬리: 마디마디 이어진 추진축과 스크루
  for (let k = 5; k >= 0; k--) { const u = k / 5, x = 2 - u * 17, y = 15.5 - u * 3 + wag * u + sq * (1 - u), r = 6.4 - u * 3.9; plate(p, p.lg(x, y - r, x, y + r, ...DEEP), `M${x - 2.6} ${y - r * .72}L${x + 2.2} ${y - r}L${x + 3} ${y + r}L${x - 2} ${y + r * .8}`, `M${x - 2.2} ${y - r * .68}L${x + 2} ${y - r * .94}`); if (k) p.ln(`rgba(${C},${.2 + lit * .35})`, .45, `M${x + 2.4} ${y - r * .5}V${y + r * .55}`); }
  const X = -17.6, Y = 12.5 + wag * 1.1; for (let k = 0; k < 4; k++) { const a = tick * (awake ? .22 : .03) + k * 1.571, h = Math.cos(a) * 9; p.sh(p.lg(0, Y - 9, 0, Y + 9, '#9fc0c6', '#2b4a54', '#0a151c'), `M${X} ${Y - 1}L${X - 2.6} ${Y + h}L${X - 4.6} ${Y + h * .82}L${X - 2} ${Y + 1.2}Z`); } p.el('#05080c', X, Y, 2).el(DEEP[0], X - .3, Y - .3, 1.2);
  // 등: 뒤로 누운 날개판
  for (const [x, y, h, w] of [[-1, 9.4, 9, 4], [4, 5, 12, 4.6], [9.6, 2.2, 13.6, 5], [15.2, 1.2, 10.6, 4.4]]) { const b = y + t, tx = x - h * .62; plate(p, p.lg(tx, b - h, x, b + 3, '#8fb4ba', '#2d525e', '#0b1820'), `M${x - w * .5} ${b + 3.4}L${tx} ${b - h}L${tx + 2.2} ${b - h * .82}L${x + w * .62} ${b + 2}`, `M${tx + .3} ${b - h + .6}L${x + w * .5} ${b + 1.4}`); p.ln(`rgba(${C},${.25 + lit * .5})`, .5, `M${tx + 1.4} ${b - h * .7}L${x} ${b + 1.2}`); }
  // 목 안: 붉은 화덕과 겹이빨
  const uy = t + 8.4 - open * 8.4, ly = 19 + open * 2.6; p.sh('#050308', `M7 ${12 + sq}L35 ${uy}L38 ${ly + 1}L13 23Z`);
  if (open > .04) { p.sh(p.rg(17, 16, 17, ph > 2 ? '#ffd27a' : '#ff5a4a', '#8c1626', '#1a0410'), `M10 ${13 + sq}Q22 ${uy + 2} 34 ${uy + 1.6}L36.4 ${ly}Q23 ${ly + 2.6} 13 21.8Z`); for (let k = 0; k < 4; k++) p.ln(`rgba(10,2,8,${.75 - k * .12})`, .8, `M${15 + k * 3.4} ${13.4 + sq * .6 - open * (1 + k)}Q${12.6 + k * 3.4} 17.4 ${16 + k * 3.2} ${20.6 + open}`); p.el('#050206', 14.6, 16.8, 2.6 + open * 2, 2 + open * 3.4); aura(p, q, 20, 16, 13, ph > 2 ? '255,180,80' : '255,80,60', open * .6); if (ph > 2) aura(p, q, 15, 17, 7, '255,220,130', open * (.6 + hum * .4)); }
  const blade = (x, y, h, d, w = 1) => { p.sh('#05060a', `M${x - 1.35 * w} ${y}L${x + .5} ${y + (h + .7) * d}L${x + 1.4 * w} ${y}Z`).sh(p.lg(0, y, 0, y + h * d, '#6d8088', '#dfeef0', '#ffffff'), `M${x - 1 * w} ${y}L${x + .5} ${y + h * d}L${x + 1.05 * w} ${y}Z`).ln('rgba(20,34,44,.6)', .28, `M${x + .1} ${y + d * .3}L${x + .45} ${y + h * d * .8}`); };
  // 아래턱: 유압으로 들어 올리는 굴삭 삽
  const jy = x => ly + 1.2 - Math.max(0, x - 16) * .13; for (const [x, h] of [[14.6, 3], [18, 5.6], [21.6, 4], [25, 6.8], [28.6, 4.6], [32.2, 7.8], [35.6, 5]]) blade(x, jy(x) + .8, h + open * 1.8, -1);
  plate(p, p.lg(0, 16, 0, 25, ...DEEP), `M${4 - fat} 24L7 ${14.6 + sq}L12 ${ly - 1}L18 ${ly + 1}L37 ${ly - 1.4}L41 ${ly + .4}L38.6 ${22.4 + open * .8}L33 ${24.4 + open * .4}L20 25`, `M18.4 ${ly + 1.3}L36.8 ${ly - 1.1}L40.4 ${ly + .5}`); p.ln('#05060a', .55, `M23 ${ly + .8}L22 24.8M29.6 ${ly}L29.4 24.8`).ln(`rgba(${C},${.2 + lit * .3})`, .4, `M31 ${ly + 2.2}L37.4 ${ly + 1.6}`); rivets(p, '#8fb4ba', .34, 20.4, ly + 2.4, 26, ly + 1.9, 35, ly + 3);
  // 유압 실린더
  p.seg('#05060a', 2.6, 6.6, 12 + t * .4, 14, ly + 2.6).seg('#3c4a58', 1.7, 6.6, 12 + t * .4, 10.6, (12 + t * .4 + ly + 2.6) / 2).seg('#dfe8f2', .8, 10, (12 + t * .4 + ly + 2.6) / 2, 14, ly + 2.6);
  // 몸통 장갑
  plate(p, p.rg(10, t + 2, 24, ...DEEP), `M${-3 - fat} 24L${-5 - fat} ${15 + sq}L-1 ${t + 7}L5 ${t + 2}L11 ${t}L15 ${t + 4}L13 ${13 + sq}L9 ${17 + sq * .6}L11 24`, `M${-4.4 - fat} ${14.6 + sq}L-.8 ${t + 7}L5 ${t + 2.2}L10.8 ${t + .3}`);
  p.ln('#05060a', .6, `M-1 ${t + 7}L2 ${15 + sq}L1 24M5 ${t + 2}L7 ${12 + sq}L5.4 24`); rivets(p, '#8fb4ba', .36, -2.6, 16 + sq, -2.6, 21, 3.4, t + 6.6, 9.4, t + 3.4);
  if (ph > 2) { // 터진 옆구리의 갈비 사이로 종이 흔들린다
    const w = Math.sin(tick * .16) * .9; p.sh('#100608', `M-2 ${15 + sq}L1.6 ${11 + sq}L5 ${13 + sq}L9 ${11.6 + sq}L8 17L10 22L4 23L-1.4 22L0 18Z`); aura(p, q, 4 + w * .4, 17.4, 9, '255,190,90', .5 + hum * .4); p.sh(p.lg(0, 0, 8, 0, ...BELL), `M${.6 + w} 21.4Q${1.8 + w} 19 ${2 + w} 15.6Q${4.2 + w * .5} 12.6 ${6.4 + w} 15.6Q${6.6 + w} 19 ${7.8 + w} 21.4Z`).el('#fff2c4', 4.2 + w * 1.6, 21.8, .9); for (const x of [.2, 3.2, 6.2]) p.ln('#05060a', 1.5, `M${x} ${12 + sq}Q${x - 1.8} 17 ${x + .6} 23`).ln('#7f9fa6', .7, `M${x} ${12 + sq}Q${x - 1.8} 17 ${x + .6} 23`);
  } else for (const x of [-.6, 2.4, 5.4]) p.ln('#05060a', 1.5, `M${x + 1} ${14 + sq}L${x} 20`).ln(`rgba(${C},${(.25 + lit * .6) * (ph > 1 ? .6 + hum * .4 : 1)})`, .75, `M${x + 1} ${14 + sq}L${x} 20`);
  // 머리: 겹친 장갑과 부리
  const tip = 39.4, brow = t + 1.4 - open * 5; plate(p, p.lg(0, brow - 3, 0, uy + 3, ...DEEP), `M9 ${t + 1}L15 ${t - 1.8 - open * 1.6}L24 ${brow - 1.6}L32 ${uy - 5.4}L${tip} ${uy - 1.4}L${tip - 1} ${uy + 1.2}L33 ${uy + 1.9}L24 ${uy + 2.6 + open}L16 ${11.4 + sq + open}L11 ${14.4 + sq}L8 ${8 + t * .4}`, `M9.4 ${t + .9}L15 ${t - 1.5 - open * 1.6}L24 ${brow - 1.3}L32 ${uy - 5.1}L${tip - .4} ${uy - 1.4}`);
  p.ln('#05060a', .6, `M15 ${t - 1.8 - open * 1.6}L18 ${11 + sq + open * .6}M24 ${brow - 1.6}L26 ${uy + 2.2}`); plate(p, p.lg(0, brow - 4, 0, brow + 4, '#8db1b8', '#2d525e', '#122732'), `M14 ${t - 1.2 - open * 1.6}L23.6 ${brow - 3.4}L31.6 ${uy - 6}L28.6 ${uy - 3.8}L20 ${brow + 1.4}`, `M14.4 ${t - 1.3 - open * 1.6}L23.6 ${brow - 3.1}L31 ${uy - 5.8}`);
  for (const [x, h] of [[15.8, 3.2], [19, 5.8], [22.6, 4.2], [26, 7.2], [29.6, 4.8], [33, 8], [36.6, 4.8]]) blade(x, uy + 1.5 + Math.max(0, 33 - x) * (.1 + open * .15), h + open * 1.6, 1);
  rivets(p, '#8fb4ba', .34, 13, t + 5, 13.6, t + 9, 34.6, uy - .8, 30.4, uy - .4);
  // 눈: 크기가 다른 렌즈 넷
  const ex = 22, ey = brow + 3.6; for (const [x, y, r] of [[ex + 5.4, ey + 1, 1.7], [ex + .8, ey + .5, 1.25], [ex + 2.9, ey + 3.4, .85], [ex - 2, ey + 1.6, .75]]) { p.el('#05060a', x, y, r + .75).el('#3c5660', x, y, r + .4).el('#0a0d12', x, y, r); if (awake) { p.el(`rgb(${C})`, x, y, r * .82).el(hot, x + r * .18, y, r * .5); aura(p, q, x, y, r * 3.6, C, .55 + hum * .25); } else p.ln('#4a6670', .4, `M${x - r * .8} ${y}H${x + r * .8}`); }
  if (awake) p.ln('#05060a', 1.1, `M${ex - 3.4} ${ey - .5}L${ex + 8} ${ey - 1.1}`);
  // 앞발: 바닥을 긁는 갈고리
  for (const [x, c] of [[8, 0], [28, 1]]) { plate(p, c ? DEEP[1] : DEEP[2], `M${x - 3.4} 21L${x + 1} 19.6L${x + 5} 22L${x + 6} 24.2H${x - 4}`, `M${x - 3} 21L${x + 1} 19.9L${x + 4.8} 22`); for (const u of [.4, 3.2, 6]) p.sh('#05060a', `M${x + u - 1.4} 22.6L${x + u + 3} 24.8H${x + u - 1.6}Z`).sh('#dfeef0', `M${x + u - .9} 23L${x + u + 2.2} 24.5H${x + u - 1.1}Z`); }
  // 등불을 매단 기중기 팔
  const top = t - 14, lx = 40 + Math.sin(tick * .05) * 1.2, y1 = t - 1 + Math.sin(tick * .07) * .8, arm = o.torn ? `M13 ${t}L19 ${top}L29 ${top + 1.4}` : `M13 ${t}L19 ${top}L34 ${top - .6}L${lx} ${top + 5}`; p.ln('#05060a', 2.7, arm).ln('#3b5a64', 1.6, arm).ln('rgba(214,232,240,.7)', .4, arm); p.el('#05060a', 19, top, 1.7).el('#7fa4ac', 19, top, 1);
  if (o.torn) { p.ln('#05060a', .8, `M29 ${top + 1.4}l2 1.6M29 ${top + 1.4}l2.4 -.6`); if (tick % 9 < 4) aura(p, q, 30, top + 1.6, 5, '255,190,120', .9); return; }
  p.ln('#05060a', 1.1, `M${lx} ${top + 5}V${y1 - 3}`).ln('#9fc0c6', .45, `M${lx} ${top + 5}V${y1 - 3}`); plate(p, p.lg(0, y1 - 4, 0, y1, '#8db1b8', '#21414c'), `M${lx - 3} ${y1 - 1.4}L${lx - 1.4} ${y1 - 3.8}H${lx + 1.4}L${lx + 3} ${y1 - 1.4}`); p.el('#05060a', lx, y1 + .6, 2.9).el(p.rg(lx, y1 + .4, 2.8, '#ffffff', lit > .5 ? '#a8ffe8' : '#4c8278', '#1c4a48'), lx, y1 + .6, 2.4).ln('#05060a', .5, `M${lx - 2.4} ${y1 + .6}H${lx + 2.4}M${lx} ${y1 - 1.8}V${y1 + 3}`); aura(p, q, lx, y1 + .6, 12, '130,255,226', .1 + lit * .85);
}
