'use strict';
// ---------- 오르구의 몸: 난파선을 등에 지고 배 속에 쇠이빨 아가리가 있는 잠수 거인 ----------
const LEVIATHAN = (() => {
const { mass, rag, studs, spike, chain, bell, part, put, bone, ember, slit, strips, leg, rn } = COLOSSUS.kit;
const SEA = '96,236,214', RED = '255,84,70', AMB = '255,176,72', ROPE = ['#06090c', '#0a1115', '#0f191e', '#15262b'], hueOf = form => form > 2 ? AMB : form > 1 ? RED : SEA;
// 부러져 곧추선 뱃머리. (0,0) 은 등에 얹힌 자리
const PORTS = [[-30, -20], [-29, -34], [-26, -48], [-20, -62], [-13, -76]];
part('hull', -64, -136, 116, 162, q => {
  for (const [x, y, h, a] of [[-40, -6, 34, -.62], [-42, -24, 38, -.5], [-39, -44, 36, -.36], [-32, -62, 30, -.2]]) spike(q, x, y, h, a, 2.2, 501 + y, 0); // 뒤로 드러난 늑골
  mass(q, [[-34, 18], [-46, -10], [-45, -44], [-34, -76], [-14, -104], [6, -122], [9, -116], [1, -96], [5, -74], [2, -60], [9, -46], [6, -32], [14, -18], [15, 10], [-4, 20]], 511, 1, { amp: 1, hatch: 1.7 });
  for (let k = 0; k < 9; k++) { const y = 6 - k * 13; q.strokeStyle = 'rgba(0,0,0,.72)'; q.lineWidth = 1.1; const d = rag([[-45 + k * k * .62, y - 4], [-20 + k * 1.6, y + 4], [13 - k * .7, y - 7]], .7, 5, 521 + k, true); q.stroke(d); q.strokeStyle = 'rgba(150,176,186,.16)'; q.lineWidth = .4; q.translate(0, .9); q.stroke(d); q.translate(0, -.9); }
  mass(q, [[8, 12], [9, -20], [4, -52], [2, -84], [6, -121], [10, -127], [9, -96], [9, -64], [15, -34], [18, 12]], 541, 3, { amp: .5 }); // 뱃머리 뼈대
  q.fillStyle = '#030406'; for (const [p, s] of [[[[-14, -28], [-4, -34], [2, -24], [-3, -12], [-12, -14]], 547], [[[-20, 2], [-10, -4], [-6, 6], [-16, 12]], 549]]) q.fill(rag(p, 1.4, 2.6, s)); for (const [x, y] of [[-10, -32], [-5, -33], [0, -28]]) mass(q, [[x - .8, y], [x + .8, y], [x + 1.4, y + 19], [x - .6, y + 18]], 551 + x, 2, { amp: .2 });
  mass(q, [[5, -114], [8, -118], [42, -131], [43, -129.4], [10, -111]], 557, 2, { amp: .4 }); chain(q, 38, -128, 12, -66, 9, .9); chain(q, -34, -72, 4, -92, 13, .9);
  mass(q, [[-26, -66], [-22, -67], [-30, -124], [-32, -124]], 561, 1, { amp: .4 }); mass(q, [[-48, -98], [-10, -108], [-10, -105.6], [-48, -95.4]], 563, 1, { amp: .3 }); // 부러진 돛대
  for (let k = 0; k < 6; k++) { const x = -46 + k * 7, l = 10 + rn(k * 7) * 24; q.fillStyle = ROPE[k & 3]; q.beginPath(); q.moveTo(x - 3, -96 - k * 1.7); q.lineTo(x + 3.6, -97.6 - k * 1.7); q.lineTo(x + 1.4, -96 + l * .6); q.lineTo(x - .6, -96 + l); q.fill(); } chain(q, -47, -96, -40, -52, 6, .8);
  for (const [x, y] of PORTS) { q.fillStyle = '#05070a'; q.beginPath(); q.arc(x, y, 2.6, 0, 7); q.fill(); q.strokeStyle = '#3a4a54'; q.lineWidth = .8; q.stroke(); } mass(q, [[-38, 20], [-44, 4], [-20, 8], [16, 2], [20, 14], [2, 24]], 569, 2, { amp: 1.1, hatch: 1.6 }); for (const [x, l] of [[-36, 18], [-24, 11], [-8, 15]]) chain(q, x, 16, x + 1, 16 + l * .5, 0, 1);
}, q => { for (const [x, y] of PORTS) { const k = .35 + rn(x + y) * .55; if (rn(y * 3) < .3) continue; ember(q, x, y, 6, k * .6, SEA); q.fillStyle = `rgba(190,255,240,${k})`; q.beginPath(); q.arc(x, y, 1.6, 0, 7); q.fill(); } ember(q, -7, -22, 14, .35, SEA); });
part('wreck', -56, -66, 92, 92, q => { // 부서지고 남은 용골과 늑골
  for (const [x, y, h, a] of [[-34, 2, 30, -1.05], [-30, -12, 40, -.74], [-20, -22, 46, -.44], [-8, -26, 44, -.16], [5, -22, 32, .12], [15, -12, 20, .4]]) spike(q, x, y, h, a, 2.6, 601 + x, 2);
  mass(q, [[-38, 12], [-40, -4], [-30, -18], [-14, -28], [4, -27], [18, -16], [23, 2], [18, 14], [-6, 20], [-28, 19]], 607, 1, { amp: 1.4, hatch: 1.8 }); for (const y of [-14, -2, 9]) mass(q, [[-36 + Math.abs(y) * .6, y], [18, y - 3], [19, y], [-35 + Math.abs(y) * .6, y + 3.4]], 613 + y, 2, { amp: .6 }); chain(q, -36, 0, 16, -10, 16, 1.1); chain(q, -24, -30, 10, -30, 12, .9);
});
part('trunk', -36, -50, 66, 78, q => { // (0,0) 골반. 앞이 크게 패여 있고 그 안이 아가리다
  mass(q, [[-12, 8], [-24, -6], [-30, -24], [-23, -39], [-2, -45], [16, -40], [24, -29], [11, -24], [3, -14], [7, -5], [13, 5], [9, 12]], 621, 1, { amp: .9, hatch: 1.9 }); for (let k = 0; k < 6; k++) { const y = 2 - k * 7; mass(q, [[-15 - k * 2.6, y + 2], [-4, y + 4.4], [-1, y], [-4, y + .4], [-16 - k * 2.6, y - 2]], 627 + k, 2, { amp: .5 }); }
  q.fillStyle = '#020304'; q.fill(rag([[23, -28], [8, -31], [-7, -23], [-10, -11], [-3, 0], [12, 5], [17, -4], [15, -18]], .8, 3, 641)); mass(q, [[-20, -36], [0, -42], [17, -37], [25, -28], [12, -31], [-4, -34], [-19, -29]], 643, 3, { amp: .5 }); studs(q, -12, -35, -3, -38, 6, -37, 14, -34, -18, -20, -19, -10); mass(q, [[-15, 3], [13, 3], [17, 11], [8, 22], [3, 13], [-3, 25], [-9, 13], [-15, 21], [-20, 10]], 647, 2, { amp: .9 });
});
const tooth = (q, x, y, h, a, seed) => { q.save(); q.translate(x, y); q.rotate(a); mass(q, [[-2.3, 1], [-1.5, -h * .5], [.3, -h], [1.7, -h * .46], [2.3, 1]], seed, 3, { amp: .18, hatch: .7, lit: .7 }); q.restore(); };
part('jawU', -12, -16, 50, 36, q => { for (const [x, h] of [[4, 7], [9, 11], [14, 8], [19.4, 13], [25, 9], [29.4, 11]]) tooth(q, x, 3 - x * .06, h, 3.05, 661 + x); mass(q, [[-8, -5], [5, -11], [20, -9], [31, -2], [32, 3], [22, 4], [8, 4], [-6, 6]], 667, 2, { amp: .5, hatch: 1.7 }); mass(q, [[-4, -7], [6, -11.4], [20, -9.4], [29, -3], [18, -4.4], [4, -5]], 669, 3, { amp: .3 }); studs(q, 2, 0, 10, 0, 18, .4, 26, .8); });
part('jawL', -12, -24, 54, 40, q => { for (const [x, h] of [[7, 8], [12, 12], [17, 9], [22.4, 14], [28, 10], [33, 14]]) tooth(q, x, -5 - x * .1, h, .06, 673 + x); mass(q, [[-7, -4], [8, -4.6], [22, -7], [34, -10], [37, -5], [32, 5], [18, 11], [0, 10], [-8, 4]], 677, 2, { amp: .6, hatch: 1.8 }); mass(q, [[8, 1], [33, -5], [31, 1], [18, 6.4], [6, 6]], 679, 1, { amp: .4 }); studs(q, 2, 1, 14, 8, 25, 4); chain(q, -2, 6, 24, 6, 9, .9); });
part('helm', -24, -30, 46, 52, q => { // 잠수 투구
  for (const [a, b, c, d] of [[-9, -10, -20, 6], [-7, -13, -21, -4], [-10, -5, -16, 13]]) { q.strokeStyle = '#080b0f'; q.lineWidth = 3; q.beginPath(); q.moveTo(a, b); q.quadraticCurveTo(c - 1, b - 4, c, d); q.stroke(); q.strokeStyle = 'rgba(130,160,170,.22)'; q.lineWidth = .6; q.stroke(); } for (const [x, y, h, a] of [[-8, -13, 9, -.7], [-2, -17, 12, -.2], [5, -16, 9, .24]]) spike(q, x, y, h, a, 1.8, 691 + x, 2);
  mass(q, [[-12, 5], [-14, -4], [-11, -13], [-4, -18], [5, -17.6], [12, -12], [15, -4], [13, 5], [8, 10], [-6, 10]], 701, 2, { amp: .4, hatch: 2 }); mass(q, [[-15, 7], [-4, 11], [9, 10], [16, 4], [17, 9], [9, 16], [-6, 16], [-16, 12]], 703, 3, { amp: .4 }); studs(q, -10, 10.4, -3, 13, 5, 13, 12, 10); mass(q, [[0, -13], [12, -12], [16, -4], [14, 5], [3, 6], [-1, -3]], 709, 1, { amp: .3 }); q.fillStyle = '#020304'; for (const x of [2.6, 6, 9.4, 12.6]) { q.fillRect(x - 1, -10 + Math.abs(x - 7) * .3, 2, 13 - Math.abs(x - 7) * .6); } mass(q, [[-1, -5], [15.6, -4.4], [15.4, -2.4], [-.6, -2.6]], 711, 3, { amp: .2 });
}, q => { for (const x of [2.6, 6, 9.4, 12.6]) { const c = q.createLinearGradient(0, -10, 0, 3); c.addColorStop(0, 'rgba(255,255,255,.25)'); c.addColorStop(.42, '#ffffff'); c.addColorStop(1, 'rgba(255,255,255,.2)'); q.fillStyle = c; q.fillRect(x - .6, -9.4 + Math.abs(x - 7) * .3, 1.2, 4.2); q.fillRect(x - .6, -2, 1.2, 3.6 - Math.abs(x - 7) * .4); } });
part('crook', -40, -30, 152, 74, q => { // (0,0) 앞손. 등불을 거는 갈고리 장대
  mass(q, [[-36, -1.8], [66, -2.6], [66, 2.6], [-36, 1.8]], 721, 2, { amp: .4 }); for (let k = 0; k < 12; k++) { q.strokeStyle = k & 1 ? '#26343a' : '#0c1114'; q.lineWidth = 1.5; q.beginPath(); q.moveTo(-9 + k * 1.9, -2.4); q.lineTo(-7.6 + k * 1.9, 2.4); q.stroke(); } spike(q, -35, 0, 12, -1.571, 3, 723, 2); for (const x of [30, 44]) mass(q, [[x, -4], [x + 4, -4], [x + 4, 4], [x, 4]], 727 + x, 3, { amp: .3 });
  mass(q, [[56, -5], [66, -17], [82, -23], [97, -16], [105, 0], [102, 17], [92, 30], [79, 37], [89, 22], [92, 7], [86, -5], [74, -7], [64, 4], [57, 5]], 733, 2, { amp: .5, hatch: 1.8, lit: .6 }); for (const [x, y, a] of [[68, -17, -.5], [83, -22, .1], [98, -13, .8]]) spike(q, x, y, 9, a, 2, 739 + x, 2); chain(q, 48, 2, 80, 8, 12, 1);
});
part('lamp', -14, -4, 28, 36, q => { q.strokeStyle = '#2a363c'; q.lineWidth = 1.2; q.beginPath(); q.arc(0, 0, 2, 0, 7); q.stroke(); mass(q, [[-6, 7], [0, 1.6], [6, 7], [8, 10], [-8, 10]], 751, 3, { amp: .2 }); q.fillStyle = '#0a2024'; q.fillRect(-6, 10, 12, 14); for (const x of [-6.4, -2, 2.4, 6.4]) mass(q, [[x - .8, 9], [x + .8, 9], [x + .8, 25], [x - .8, 25]], 757 + x, 2, { amp: .15 }); mass(q, [[-8, 23.4], [8, 23.4], [6, 28], [-6, 28]], 761, 3, { amp: .2 }); }, q => { q.fillStyle = '#e8fff8'; for (const x of [-4.2, .2, 4.4]) q.fillRect(x - 1.1, 11, 2.2, 12); ember(q, 0, 17, 13, .9, SEA); });
part('anchor', -34, -48, 142, 96, q => { // (0,0) 앞손. 종을 끌어 올리던 큰 닻
  mass(q, [[-20, -2.6], [80, -4.6], [80, 4.6], [-20, 2.6]], 771, 2, { amp: .5, hatch: 1.6 }); mass(q, [[14, -22], [20, -21], [20, 21], [14, 22]], 773, 1, { amp: .5 }); for (const s of [-1, 1]) { mass(q, [[74, s * 3], [94, s * 2], [90, s * 20], [76, s * 36], [58, s * 45], [66, s * 32], [73, s * 18]], 787 + s, 2, { amp: .6, hatch: 1.8, lit: .6 }); mass(q, [[70, s * 40], [52, s * 46], [44, s * 40], [54, s * 27], [66, s * 28]], 797 + s, 3, { amp: .5 }); } spike(q, 92, 0, 11, 1.571, 4, 809, 3); q.strokeStyle = '#2c363c'; q.lineWidth = 2; q.beginPath(); q.arc(-24, 0, 5, 0, 7); q.stroke(); for (let k = 0; k < 9; k++) { q.strokeStyle = k & 1 ? '#26343a' : '#0c1114'; q.lineWidth = 1.6; q.beginPath(); q.moveTo(-8 + k * 2, -2.8); q.lineTo(-6.6 + k * 2, 2.8); q.stroke(); }
}, q => { for (const [w, c] of [[2.4, `rgba(${AMB},.3)`], [.8, '#ffdf9a']]) { q.lineWidth = w; q.strokeStyle = c; for (const [a, b, s] of [[[56, 0], [88, 3], 1], [[84, 6], [68, 34], 2], [[84, -6], [70, -32], 3]]) q.stroke(rag([a, b], 1.8, 4, s * 17, true)); } ember(q, 82, 0, 20, .5, AMB); });
part('crust', -30, -30, 60, 62, q => { for (let k = 2; k >= 0; k--) { const y = -5 + k * 9, w = 24 - k * 3; mass(q, [[-w, y + 8], [-w - 2, y - 3], [-w * .5, y - 14], [w * .3, y - 15], [w + 1, y - 4], [w, y + 7], [w * .3, y + 11], [-w * .4, y + 6]], 821 + k * 5, k === 1 ? 1 : 2, { amp: 1, hatch: 1.8, lit: .5 }); } for (const [x, y, h, a] of [[-16, -13, 12, -.7], [-7, -18, 15, -.3], [4, -19, 11, .1]]) spike(q, x, y, h, a, 2.6, 827 + x, 2); for (let k = 0; k < 11; k++) { const x = -18 + rn(k * 3) * 34, y = -10 + rn(k * 5) * 26, r = 1 + rn(k) * 1.6; q.fillStyle = '#020304'; q.beginPath(); q.arc(x, y, r + .5, 0, 7); q.fill(); q.strokeStyle = 'rgba(150,178,184,.45)'; q.lineWidth = .5; q.beginPath(); q.arc(x, y, r, 2.6, 5.6); q.stroke(); } chain(q, -20, 12, 16, 13, 13, 1.2); });

// ---------- 조립 ----------
// 몸통에 붙은 점의 자리
const on = (b, x, y) => { const c = Math.cos(b[2]), s = Math.sin(b[2]); return [b[0] + c * x - s * y, b[1] + s * x + c * y]; };
const hang = (b, x = 80, y = 34) => { const c = Math.cos(b[12]) * .86, s = Math.sin(b[12]) * .86; return [b[4] + c * x - s * y, b[5] + s * x + c * y]; };
function frame(b, form) {
  const [hx, hy, ln, hd, ax, ay, bx, by] = b, [sx, sy] = on(b, 0, -36), wa = b[12];
  return { sx, sy, br: Math.sin(tick * .04) * .8, fx: form === 1 ? ax - Math.cos(wa) * 18 : bx, fy: form === 1 ? ay - Math.sin(wa) * 18 : by, nx: sx + 15 + ln * 7, ny: sy + 5 + ln * 6, na: ln * .3 + hd };
}
const arm = (q, sx, sy, hx, hy, bare) => { const [ex, ey, gx, gy] = ik(sx, sy, hx, hy, 33, 34, bare ? -1 : 1); bone(q, 'uarm', sx, sy, ex, ey, 21, 1.2); bone(q, 'farm', ex, ey, gx, gy, 23, 1.28); if (bare) put(q, 'claw', gx, gy - 2, clamp(Math.atan2(gy - ey, gx - ex) - 1.5708, -1.5, .2) * (hy > -5 ? .3 : 1) - (hy > -5 ? 1.1 : 0), .9); };
const lampAt = (b, o) => { const [x, y] = hang(b); return [x, y, Math.sin(tick * .05) * .09 - (o.flow || 0) * .1]; };
const tiers = [
  (q, b, f, o) => {
    const w = o.flow, low = o.form === 2; f.tips = strips(q, f.sx - 20, f.sy + 6, 17, low ? 50 : 42, low ? 50 : 66, 10, 71, 0, w, ROPE); if (o.form === 1) put(q, 'hull', f.sx - 14, f.sy + 2 + f.br, b[2] * .6 - .2, .76); else put(q, 'wreck', f.sx - 13, f.sy + 3 + f.br, b[2] * .8 - .25, 1);
    leg(q, b[0] - 8, b[1], b[10], b[11], low); arm(q, f.sx - 9, f.sy + 6, f.fx, f.fy, low);
  },
  (q, b, f, o) => {
    leg(q, b[0] + 7, b[1], b[8], b[9], o.form === 2); strips(q, b[0] - 4, b[1] + 4, 8, 24, 28, 4, 83, 1, o.flow, ROPE); put(q, 'trunk', b[0], b[1], b[2], 1);
    const open = b[13], gut = on(b, 5, -14); if (o.form > 2 && !o.torn) { const s = Math.sin(tick * .14) * .16; put(q, 'hood', gut[0] + Math.sin(s) * 6, gut[1] - 10, s, .56); } put(q, 'jawL', ...on(b, 1, -1), b[2] * .7 + open * .5 - .02, 1.16); put(q, 'jawU', ...on(b, 2, -28), b[2] * .7 - open * .42 + .04, 1.16); put(q, 'helm', f.nx, f.ny + f.br, f.na, 1.02);
  },
  (q, b, f, o) => {
    if (o.form === 1) { put(q, 'crook', b[4], b[5], b[12], .86); const [x, y, a] = lampAt(b, o); if (!o.torn) put(q, 'lamp', x, y, a, 1.05); } if (o.form > 2 && !o.noblade) put(q, 'anchor', b[4], b[5], b[12], .86); if (o.form > 2) chain(q, b[4], b[5], ...on(b, -20, -20), 16, 1.6);
    strips(q, f.sx - 9, f.sy + 14, 7, 26, 30, 4, 97, 2, o.flow, ROPE); arm(q, f.sx - 7, f.sy + 8, b[4], b[5], o.form === 2); put(q, 'crust', f.sx - 11, f.sy + 4 + f.br * .6, b[2] * .5, .78);
  }
];
const tint = (q, id, x, y, a, s, c) => { put(q, id, x, y, a, s, 1); ember(q, x + 7, y - 3, 14, .3, c); };
const glows = [
  (q, b, f, o) => { if (o.form === 1) { q.globalAlpha = o.fire; put(q, 'hull', f.sx - 14, f.sy + 2 + f.br, b[2] * .6 - .2, .76, 1); } },
  (q, b, f, o) => { const c = hueOf(o.form), [x, y] = on(b, 14, -13), k = o.fire * (.3 + Math.min(1, b[13]) * .7); q.globalAlpha = Math.min(1, k * (.85 + Math.sin(tick * .2) * .15) + (o.gut > 1 ? .3 + Math.sin(tick * .5) * .25 : 0)); ember(q, x - 3, y, 16 + b[13] * 16, .95, o.gut > 1 ? RED : c); q.globalAlpha = 1; if (!o.dim) tint(q, 'helm', f.nx, f.ny + f.br, f.na, 1.02, c); },
  (q, b, f, o) => { if (o.form === 1 && !o.torn) { const [x, y, a] = lampAt(b, o); q.globalAlpha = o.lamp == null ? o.sleep ? .25 + Math.sin(tick * .04) * .12 : 1 : o.lamp; put(q, 'lamp', x, y, a, 1.05, 1); ember(q, x, y + 18, 46, .4, SEA); } if (o.form > 2 && !o.noblade) { q.globalAlpha = Math.min(1, .45 + o.hot * .55); put(q, 'anchor', b[4], b[5], b[12], .86, 1); } }
];
function span(k, b, f, o) {
  const [wx, wy] = hang(b, 74, 0), [tx, ty] = hang(b, -36, 0), pts = k === 0 ? [[f.sx - 14, f.sy, 76, o.form === 1 ? 106 : 74], [b[10], b[11], 30, 20], [f.fx, f.fy, 28, 22]] : k === 1 ? [[...on(b, 18, -14), 54, 54], [f.nx, f.ny, 28, 36], [b[8], b[9], 32, 20], [f.sx, f.sy, 34, 34]] : [[f.sx, f.sy, 40, 40], [b[4], b[5], 34, 32], ...o.form === 2 ? [] : [[wx, wy, 46, 46], [tx, ty, 12, 12]], ...o.form === 1 ? [[...hang(b), 24, 10]] : [[...on(b, -20, -20), 10, 10]]];
  const w = 6 * Math.abs(o.flow); return [Math.min(...pts.map(p => p[0] - p[2])) - w, Math.min(...pts.map(p => p[1] - p[3])), Math.max(...pts.map(p => p[0] + p[2])) + w];
}
return { tiers, glows, span, frame, on, hang, back: ['rgba(14,34,40,.36)', 'rgba(8,24,30,.46)', 'rgba(14,52,54,.6)'], fog: form => [`rgba(3,8,11,${form > 1 ? .34 : .18})`, `rgba(3,8,11,${form > 1 ? .44 : .34})`, 'rgba(5,22,25,.7)'], rim: ['#3fd2ca', '#e6fffa'] };
})();
