'use strict';
// 구역마다 하나씩 있는 규칙과, 출구까지 이끄는 불빛
// 1 이끼와 종꽃  2 성당 종과 유리 바닥  3 순찰 등불  4 프레스와 증기구  5 스캐너와 차광막  6 쓰러지는 책장과 물속
// 4층부터는 도시가 깨어나 천장 틈으로 햇빛이 든다. 빛 속에 서 있으면 들킨다
const suns = [], gims = [], lamps = [], decor = [], cycle = { t: 0, on: false, warn: false, k: 0 };
const RHYTHM = { 2: { rest: 900, warn: 0, on: 330 }, 5: { rest: 780, warn: 110, on: 170 } };
let route = [], ways = []; // ways: 갈림길 앞의 줄기와 가지를 겹치지 않게 나눈 길

// ---------- 배치 ----------
function placeGims() {
  gims.length = lamps.length = decor.length = 0; Object.assign(cycle, { t: 0, on: false, warn: false, k: 0 });
  const [e0, e1] = exits, trunk = p => e0.way.some(q => Math.hypot(q.x - p.x, q.y - p.y) < 16); ways = [e0.way]; if (e1) { const k = e1.way.findIndex(p => !trunk(p)); ways.push(k < 0 ? [] : e1.way.slice(k)); } route = ways.flat();
  const clear = (x, y, r) => !inHall(y) && Math.hypot(x - start.x, y - start.y) > 80 && !byExit(x, y, 80) && !inShop(x - 12, y) && !inShop(x + 12, y) && traps.every(t => Math.hypot(t.x + (t.w || 0) / 2 - x, t.y - y) > 34) && gims.every(q => Math.hypot(q.x - x, q.y - y) > r);
  const roof = (x, y) => { let k = 0; while (k < 140 && y - k > 5 && !SOLID[m[(y - k) * W + x]]) k++; return y - k; };
  const flat = (x, f, w) => { for (let u = -w; u <= w; u += 3) if (!SOLID[m[(f + 2) * W + x + u]] || SOLID[m[(f - 4) * W + x + u]] || isLiquid(m[(f - 1) * W + x + u])) return false; return true; };
  // 길을 따라 고른 자리와 아무 데나 고른 자리를 섞는다
  const spots = (n, near, fn) => { let got = 0; for (let k = 0; k < 900 && got < n; k++) { let x, y; if (route.length && R() < near) { const p = route[rnd(route.length)]; x = p.x + rnd(17) - 8; y = p.y; } else { x = 20 + rnd(W - 40); y = 20 + rnd(H - 50); if (!airAt(x, y)) continue; } if (x > 24 && x < W - 24 && fn(x | 0, y | 0)) got++; } };
  if (stage === 1) {
    spots(9, .7, (x, y) => { const f = floorAt(x, y); if (f - y > 60 || !flat(x, f, 15) || !clear(x, f, 70)) return false; gims.push({ kind: 'moss', x, y: f, w: 21 }); return true; });
    spots(11, .75, (x, y) => { const f = floorAt(x, y); if (f - y > 60 || !flat(x, f, 4) || !clear(x, f, 46)) return false; gims.push({ kind: 'bell', x, y: f, cd: 0, swing: 0 }); return true; });
  }
  if (stage === 2) for (const way of ways) for (let k = 8, n = 0; k < way.length - 12 && n < 6; k++) {
    const p = way[k], q = way[k + 5]; if (q.y - p.y < 15 || !clear(p.x, p.y, 75)) continue; let a = p.x, b = p.x; const y = p.y + 8;
    while (a > p.x - 45 && !SOLID[m[y * W + a]]) a--; while (b < p.x + 45 && !SOLID[m[y * W + b]]) b++; if (b - a < 14 || b - a > 66 || a <= p.x - 45 || b >= p.x + 45) continue;
    slab(a, b + 1, y, y + 3, GLASS); gims.push({ kind: 'pane', x: (a + b) >> 1, y, w: (b - a) >> 1, crack: 0 }); n++; k += 8;
  }
  if (stage === 3) for (const way of ways) for (let k = 14, n = 0; k < way.length - 14 && n < 5; k += 6) { const p = way[k]; if (clear(p.x, p.y, 125)) { gims.push({ kind: 'watch', way, x: p.x, y: p.y, at: k, a: 1.57, see: 0, red: 0, hp: 16, t: rnd(600) }); n++; } }
  if (stage === 4) {
    spots(8, 1, (x, y) => { const f = floorAt(x, y), c = roof(x, y), g = f - c; if (g < 32 || g > 78 || !clear(x, f, 85)) return false; for (const u of [-16, 16]) { const F = floorAt(x + u, y); if (SOLID[m[y * W + x + u]] || Math.abs(F - f) > 14) return false; } gims.push({ kind: 'press', x, y: f, top: c, t: rnd(170), head: c + 9 }); return true; });
    spots(8, .5, (x, y) => { const f = floorAt(x, y); if (!flat(x, f, 6) || f - roof(x, f - 2) < 62 || !clear(x, f, 70)) return false; gims.push({ kind: 'vent', x, y: f, t: rnd(220), on: false }); return true; });
  }
  if (stage === 5) spots(11, .85, (x, y) => { const f = floorAt(x, y); if (f - y > 60 || !flat(x, f, 12) || f - roof(x, f - 2) < 30 || !clear(x, f, 62)) return false; gims.push({ kind: 'veil', x, y: f, w: 19 }); return true; });
  // 가로등: 길을 따라 서거나 매달려서 다음 길을 가리킨다
  // 갈라진 뒤에는 달 문 쪽이 푸르고 등불 문 쪽이 붉다. 갈림길 첫 등에는 다음 구역의 문장이 걸린다
  if (stage === 6) spots(11, .7, (x, y) => { const f = floorAt(x, y); if (f - y > 60 || !flat(x, f, 8) || f - roof(x, f - 2) < 46 || !clear(x, f, 66)) return false; gims.push({ kind: 'shelf', x, y: f, fall: 0, dir: 1 }); return true; });
  ways.forEach((way, n) => {
    const e = exits[n]; let first = true; for (let k = n ? 3 : 14; k < way.length - 6; k += 19) {
      const p = way[k], q = way[Math.min(way.length - 1, k + 9)], f = floorAt(p.x, p.y), c = roof(p.x, p.y), hang = f - p.y > 34, own = e1 && (n || !e1.way.some(o => Math.hypot(o.x - p.x, o.y - p.y) < 16)); if (hang && p.y - c > 60 || inShop(p.x, p.y) || isLiquid(m[(f - 1) * W + p.x])) continue;
      lamps.push({ x: p.x, y: hang ? c + 1 : f, hang, a: Math.atan2(q.y - p.y, q.x - p.x), tone: own ? e.quiet ? 1 : 2 : 0, mark: own && first ? e.to : 0 }); if (own) first = false;
    }
  });
}

// ---------- 꾸밈 ----------
// 바닥에 선 것(up 0)과 천장에 매달린 것(up 1). 천장까지 닿는 것은 h 로 높이를 안다
function placeDecor() {
  if (stage === 1) return;
  let n = 0; for (let k = 0; k < 2600 && n < 46; k++) {
    let x, y; if (route.length && R() < .6) { const p = route[rnd(route.length)]; x = p.x + rnd(61) - 30; y = p.y; } else { x = 16 + rnd(W - 32); y = 16 + rnd(H - 40); } if (x < 16 || x > W - 16 || !airAt(x, y) || inShop(x - 14, y) || inShop(x + 14, y) || Math.hypot(x - start.x, y - start.y) < 45 || byExit(x, y, 50)) continue;
    const f = floorAt(x, y); let c = y | 0; while (c > 6 && !SOLID[m[c * W + x]]) c--; const h = f - c, v = rnd(6), up = styleHang[stage - 1].includes(v); if (h < 26 || isLiquid(m[(f - 1) * W + x])) continue;
    if (!up && [-6, 6].some(u => !SOLID[m[(f + 3) * W + x + u]]) || up && !SOLID[m[(c - 3) * W + x]]) continue; const Y = up ? c + 1 : f; if (decor.some(q => Math.hypot(q.x - x, q.y - Y) < 24) || gims.some(q => q.kind !== 'watch' && Math.hypot(q.x - x, q.y - Y) < 22) || traps.some(t => Math.hypot(t.x + 6 - x, t.y - Y) < 20)) continue;
    decor.push({ v, x, y: Y, up, h, s: R() < .5 ? -1 : 1 }); n++;
  }
}
const styleHang = [[], [4], [0, 1, 4], [0, 3], [0, 1, 4], [4, 5], []];
function drawDecor(ox, oy) {
  const T = theme, ink = '#0d0a16', dark = css(mix(T.mid, [0, 0, 0], .25)), base = css(mix(T.c[0], T.c[1], .55)), lite = css(T.c[1]), rim = css(T.c[2]);
  for (const q of decor) {
    const x = q.x - ox, y = q.y - oy; if (x < -50 || x > VW + 50 || y < -90 || y > VH + 90) continue; if (q.old && SOLID[m[(q.y + 2) * W + q.x]]) { drawTrace(q, x, y); continue; } const anchor = !q.old && SOLID[m[(q.up ? q.y - 3 : q.y + 2) * W + q.x]]; if (!anchor) continue;
    const f = (c, a, b, w, h) => { vg.fillStyle = c; vg.fillRect(x + a, y + b, w, h); }, disc = (c, a, b, r) => { vg.fillStyle = c; vg.beginPath(); vg.arc(x + a + .5, y + b + .5, r, 0, 7); vg.fill(); }, sway = Math.sin(tick * .025 + q.x) * 2, v = q.v;
    if (stage === 2) {
      if (v < 3) { const h = Math.min(q.h, 100); f(ink, -8, -h, 17, h); f(base, -6, -h, 13, h); for (const a of [-5, -1, 3]) { f(lite, a, -h, 2, h); f(rim, a, -h, 1, h); } f(ink, -11, -h, 23, 7); f(lite, -10, -h, 21, 5); f(rim, -10, -h + 4, 21, 1); f(ink, -11, -7, 23, 7); f(lite, -10, -6, 21, 6); f(rim, -10, -6, 21, 1); }
      else if (v === 4) { const L = Math.min(q.h * .4, 26) | 0; f(ink, 0, 0, 1, L); f('#e9b04c', -11, L, 23, 2); for (const a of [-11, -4, 3, 10]) { f('#fff4e0', a, L - 5, 2, 5); f('#ffcf6a', a, L - 8 - (tick + a >> 3 & 1), 2, 3); } f('#e9b04c', -3, L + 2, 7, 2); }
      else { f(ink, -1, -26, 3, 26); f('#e9b04c', 0, -25, 1, 24); f('#e9b04c', -4, -2, 9, 2); f('#e9b04c', -8, -20, 17, 1); for (const a of [-8, 0, 8]) { f('#fff4e0', a - 1, -25 - (a ? 0 : 5), 2, 5); f('#ffcf6a', a - 1, -28 - (a ? 0 : 5) - (tick + a >> 3 & 1), 2, 3); } }
    } else if (stage === 3) {
      if (v < 2) { const c = v ? '#ff5a8a' : '#6ae0ff', on = (tick + q.x * 7) % 190 > 9; f(ink, 0, 0, 1, 7); f(ink, -10, 6, 21, 17); f(on ? c : dark, -9, 7, 19, 15); f(ink, -8, 8, 17, 13); if (on) { if (v) { disc(c, 0, 14, 5); disc(ink, 2, 13, 4); } else { f(c, -5, 12, 9, 5); f(c, 4, 11, 3, 7); f(ink, -3, 13, 2, 2); } } }
      else if (v === 4) { for (let u = -30; u <= 30; u++) { const b = 14 - (u / 30) ** 2 * 12; if (!SOLID[m[(q.y + b | 0) * W + q.x + u]]) f(ink, u, b, 1, 1); if (u % 12 === 0 && !SOLID[m[(q.y + b + 6 | 0) * W + q.x + u]]) { const c = ['#ff6a5a', '#ffcf5a', '#8ae08a'][Math.abs(u / 12) % 3]; f(ink, u - 3, b + 1, 7, 8); f(c, u - 2, b + 2, 5, 6); f('#fff4d0', u - 1, b + 3, 2, 4); } } }
      else if (v === 2) { for (const [a, b, w] of [[-13, -11, 13], [1, -11, 12], [-6, -22, 13]]) { f(ink, a - 1, b - 1, w + 2, 13); f('#8a5a3c', a, b, w, 11); f('#b87c50', a, b, w, 2); f('#5c3a2a', a + w / 2, b + 2, 1, 9); } f('#ff9a5a', -3, -26, 4, 4); f('#ffcf5a', 2, -25, 4, 3); }
      else { f(ink, -9, -15, 19, 15); f('#5a4a86', -8, -14, 17, 14); for (let k = 0; k < 3; k++) f('#8f80c8', -8, -13 + k * 5, 17, 1); f(ink, -10, -17, 21, 3); f('#e9d6b4', -8, -21, 5, 4); f('#c9485a', -1, -23, 4, 6); f('#6ab07a', 5, -20, 4, 3); }
    } else if (stage === 4) {
      if (v === 0) { const L = Math.min(q.h * .6, 46); for (let u = 0; u < L; u += 5) { f(ink, -2, u, 5, 5); f('#b0a4a8', u % 10 ? 0 : -1, u, u % 10 ? 1 : 3, 4); } f('#d8c8c0', -3, L, 7, 2); f('#d8c8c0', 2, L, 2, 7); f('#d8c8c0', -2, L + 6, 5, 2); }
      else if (v === 1 || v === 2) { const h = Math.min(q.h, 96); f(ink, -7, -h, 15, h); f('#8a5a48', -6, -h, 13, h); f('#c08a68', -4, -h, 3, h); f('#5c3830', 4, -h, 2, h); for (let u = 14; u < h; u += 26) { f(ink, -9, -u, 19, 6); f('#b87a58', -8, -u + 1, 17, 4); } if (v === 2) { disc(ink, 0, -h * .45, 7); disc('#e8503c', 0, -h * .45, 6); disc('#8a5a48', 0, -h * .45, 3); } }
      else if (v === 3) { const a = tick * .012 * q.s, r = 15; for (let k = 0; k < 10; k++) { const b = a + k * .628; f('#6b5a60', Math.cos(b) * r - 2, r + Math.sin(b) * r - 2, 5, 5); } disc('#6b5a60', 0, r, r - 1); disc('#8a767a', 0, r, r - 4); disc(ink, 0, r, 4); for (let k = 0; k < 5; k++) { const b = a + k * 1.257; disc('#3a2c34', Math.cos(b) * 8, r + Math.sin(b) * 8, 2); } }
      else for (const [a, b, c] of [[-13, 0, '#a8493a'], [0, 0, '#5a6478'], [-6, -15, '#a8493a']].slice(0, v === 4 ? 3 : 1)) { f(ink, a - 1, b - 16, 14, 16); f(c, a, b - 15, 12, 15); f('rgba(255,255,255,.25)', a + 2, b - 15, 2, 15); f(ink, a, b - 11, 12, 1); f(ink, a, b - 5, 12, 1); f('#ffcf3f', a + 4, b - 9, 4, 3); }
    } else if (stage === 6) {
      const book = (c, a, b, w) => { f(ink, a - 1, b - 1, w + 2, 5); f(c, a, b, w, 3); f('#f3e3c3', a + w - 2, b + 1, 2, 1); };
      if (v < 2) { const n = v ? 6 : 4; for (let k = 0; k < n; k++) book(['#8e3b3b', '#c9954a', '#3f6e6a', '#5b4a86', '#7f8f4a', '#a85a3c'][(k + q.x) % 6], -7 + (k * 5) % 4, -4 - k * 4, 13); if (v) { f('#fff4e0', -1, -32, 2, 5); f('#ffcf6a', -1, -34 - (tick >> 3 & 1), 2, 2); } }
      else if (v === 2) { f(ink, -1, -9, 3, 9); f('#c9954a', -6, -2, 13, 2); disc(ink, 0, -17, 10); disc('#3f6e8a', 0, -17, 9); for (const [a, b, w, h] of [[-5, -22, 6, 5], [2, -19, 5, 7], [-3, -12, 5, 3]]) f('#7f9f5a', a, b, w, h); vg.strokeStyle = '#c9954a'; vg.lineWidth = 1; vg.beginPath(); vg.arc(x + .5, y - 16.5, 11, -1.2, 2); vg.stroke(); }
      else if (v === 3) { const h = Math.min(q.h - 2, 62), s = q.s; for (let u = 0; u < h; u++) { f('#7a4a2c', s * (u * .22 | 0) - 5, -u, 2, 1); f('#7a4a2c', s * (u * .22 | 0) + 5, -u, 2, 1); if (u % 8 === 4) f('#a86a3c', s * (u * .22 | 0) - 4, -u, 10, 2); } }
      else if (v === 4) { const L = Math.min(q.h * .4, 24) | 0; f(ink, 0, 0, 1, L); f(ink, -7, L, 15, 6); f('#2f7a62', -6, L, 13, 5); f('#7fd0a8', -6, L, 13, 1); f('#fff0c0', -4, L + 5, 9, 2); }
      else { const b = Math.round(18 + sway * 2), w = tick + q.x >> 4 & 1; f(ink, -9, b, 19, 4); f('#f3e3c3', -8, b - w, 8, 3); f('#f3e3c3', 1, b - w, 8, 3); f('#8e3b3b', 0, b, 1, 4); f('#b8a27a', -6, b + 1 - w, 5, 1); f('#b8a27a', 3, b + 1 - w, 5, 1); }
    } else {
      // 요람: 멈추지 않은 보육 기계들
      const p = brush, metal = (a, b) => p.lg(a, 0, b, 0, '#8a86a0', '#4a465e', '#1c1a2a'), gilt = (a, b) => p.lg(a, 0, b, 0, '#e0b058', '#8a5a24', '#2a180c'); vg.save(); vg.translate(x + .5, y);
      if (v === 0) { // 천장 집게팔
        const L = Math.min(q.h * .45, 34), a = Math.sin(tick * .018 + q.x) * 3; p.bx(gilt(-6, 6), -6, 0, 12, 3, .6).ln('#12101c', 4, new Path2D(`M0 2L${5 * q.s} ${L * .5}L${a} ${L}`)).ln('#7a7692', 2.2, new Path2D(`M0 2L${5 * q.s} ${L * .5}L${a} ${L}`)).el('#e0b058', 5 * q.s, L * .5, 2.2).el('#2a180c', 5 * q.s, L * .5, .9); for (const w of [-1, 1]) p.ln('#aab4cc', 1.2, new Path2D(`M${a} ${L}L${a + w * 4} ${L + 3}L${a + w * 1.6} ${L + 7}`)); p.el('#e0b058', a, L, 1.8);
      } else if (v === 1) { // 매달린 수액 통 셋
        p.bx(metal(-15, 15), -15, 0, 30, 2.6, .5); for (const [a, k] of [[-10, 5], [0, 11], [10, 7]]) p.ln('#2a2638', 1, new Path2D(`M${a} 2V${k}`)).bx(gilt(a - 3, a + 3), a - 3, k, 6, 2, .4).bx(p.lg(a - 3, 0, a + 3, 0, 'rgba(255,220,150,.85)', 'rgba(190,110,50,.75)'), a - 2.6, k + 2, 5.2, 9, 1).seg('rgba(255,255,255,.6)', .6, a - 1.4, k + 3.4, a - 1.4, k + 9).ln('#6a4a5c', .7, new Path2D(`M${a} ${k + 11}q2 5 0 9`));
      } else if (v === 2) { // 쌓아 둔 동력 전지
        for (const [a, b, on] of [[-14, 0, 1], [0, 0, 0], [-7, -12, 1]]) p.bx(metal(a, a + 13), a, b - 12, 13, 12, 1).bx('#0e0c16', a + 2.4, b - 9.6, 8.2, 6.4, .6).bx(on ? '#ffb43c' : '#3a2a20', a + 3.4, b - 8.4, on ? 2 + (tick + q.x >> 4 & 3) * 1.4 : 1.6, 4, .3).bx(gilt(a, a + 13), a, b - 2, 13, 1.2);
      } else if (v === 3) { // 문이 열린 빈 배양기
        const k = .55 + Math.sin(tick * .04 + q.x) * .15; p.bx(gilt(-12, 12), -12, -5, 24, 5, 1).bx(metal(-11, 11), -11, -31, 22, 5, 1.6).bx('rgba(18,14,30,.9)', -9, -26, 18, 21, 1).bx(p.rg(0, -14, 14, `rgba(255,210,130,${k})`, 'rgba(150,80,50,.35)', 'rgba(20,14,30,0)'), -9, -26, 18, 21).ln('#2a2638', 1.4, 'M-5 -26C-5 -19 1 -20 1 -13M5 -26V-18').seg('rgba(255,255,255,.5)', .8, -7, -24, -7, -9).bx('#0e0c16', -4, -4, 8, 2.6, .4).ln('#8ff5c0', .5, 'M-3 -2.7H-.8L0 -3.7L1 -1.9H3');
      } else if (v === 4) { // 늘어진 전선 다발
        const L = Math.min(q.h - 14, 60); for (const [a, c, k] of [[-3, '#2a2638', 1], [0, '#5a3a2c', .8], [3, '#3a4456', .9]]) { const w = Math.sin(tick * .02 + a) * 2; p.ln('#0e0c16', 2.2, new Path2D(`M${a} 0Q${a + w} ${L * k * .6} ${a * 1.6 + w} ${L * k}`)).ln(c, 1.3, new Path2D(`M${a} 0Q${a + w} ${L * k * .6} ${a * 1.6 + w} ${L * k}`)).bx('#e0b058', a * 1.6 + w - 1, L * k - 1, 2, 3, .3); } p.bx(gilt(-7, 7), -7, 0, 14, 3, .6);
      } else { // 압력 통
        p.bx(metal(-9, 9), -9, -22, 18, 21, 4).bx(gilt(-10, 10), -10, -17, 20, 1.8).bx(gilt(-10, 10), -10, -6, 20, 1.8).bx('#1c1a2a', -8, -2, 4, 2).bx('#1c1a2a', 4, -2, 4, 2).el('#e0b058', 0, -11, 3.6).el('#f0e6d0', 0, -11, 2.8); const a = -2.2 + Math.sin(tick * .05 + q.x) * .5; p.seg('#a8300c', .7, 0, -11, Math.cos(a) * 2.3, -11 + Math.sin(a) * 2.3).ln('#7a7692', 1.6, 'M0 -22V-26H6');
      }
      vg.restore();
    }
  }
}

// ---------- 규칙 ----------
const within = (q, h) => Math.abs(P.x + 3 - q.x) < q.w && P.y + 11 > q.y - h && P.y < q.y + 3;
const hidden = kind => gims.some(q => q.kind === kind && within(q, kind === 'veil' ? 32 : 14));
// 이끼 위의 발소리와 종이 울리는 동안의 소리는 들리지 않는다
function muffle(x, y) { return stage === 2 && cycle.on || stage === 1 && Math.hypot(x - P.x, y - P.y) < 45 && hidden('moss') || stage === 6 && isLiquid(m[(P.y + 6 | 0) * W + (P.x + 3 | 0)]) ? 0 : 1; }
function wake(x, y, r) { for (const o of [...slimes, ...bats]) if (Math.hypot(o.x - x, o.y - y) < r && !o.hang) o.awake = true; }
function shatterPane(q) { for (let y = q.y - 1; y < q.y + 4; y++) for (let x = q.x - q.w - 1; x <= q.x + q.w + 1; x++) if (m[y * W + x] === GLASS) { put(y * W + x, EMPTY); if (R() < .3) toss(x, y, (R() - .5) * 2, -R(), GLASS, true); } sfx.shatter(); makeNoise(15, q.x, q.y); P.shake = Math.max(P.shake, 4); }
function breakWatch(q) { q.dead = true; sfx.shatter(); makeNoise(5, q.x, q.y); for (let k = 0; k < 26; k++) toss(q.x, q.y, (R() - .5) * 4, -R() * 3, k & 1 ? FIRE : GLASS, true); for (let k = 0; k < 5; k++) toss(q.x, q.y, (R() - .5) * 3, -R() * 3, GOLD); }
const pressPhase = t => { t %= 170; return t < 96 ? 0 : t < 122 ? 1 : t < 128 ? 2 : t < 148 ? 3 : 4; }; // 쉼, 예고, 찍기, 멈춤, 올라감
function placeSuns() {
  suns.length = 0; const want = depth < 4 ? 0 : depth === 4 ? 9 : 16; if (!want || !route.length) return;
  for (let k = 0; k < 1200 && suns.length < want; k++) {
    const p = route[rnd(route.length)], x = p.x + rnd(13) - 6, f = floorAt(x, p.y); let c = p.y | 0; while (c > 8 && !SOLID[m[c * W + (x | 0)]]) c--;
    if (f - c < 34 || f - c > 170 || Math.hypot(x - start.x, p.y - start.y) < 110 || byExit(x, p.y, 70) || inShop(x, p.y) || suns.some(s => Math.hypot(s.x - x, s.y - p.y) < 96)) continue;
    suns.push({ x, y: p.y, top: c, low: f, w: 11 + rnd(6), t: rnd(600), k: 0, see: 0 });
  }
}
// 빛줄기는 숨 쉬듯 켜졌다 꺼진다. 몸이 빛에 잠긴 동안 소리처럼 눈금이 찬다
const SLANT = .16;
function stepSuns() {
  const all = depth === 4 ? 480 : 540, lit = depth === 4 ? 270 : 370;
  for (const s of suns) {
    s.t = (s.t + 1) % all; whom(s.x, s.y); if (Math.hypot(s.x - P.x, s.y - P.y) > 330) continue; if (tick % 12 === 0) { let c = s.y | 0; while (c > 5 && !SOLID[m[c * W + (s.x | 0)]]) c--; s.top = c; s.low = floorAt(s.x, s.y); }
    s.k = clamp(Math.min(s.t, lit - s.t) / 50, 0, 1); const y = P.y + 5, x = s.x + (y - s.y) * SLANT, inn = s.k > .55 && !P.dead && y > s.top && y < s.low + 3 && Math.abs(P.x + 3 - x) < s.w * .75 && !hidden('veil') && !hidden('moss');
    if (inn) { makeNoise(depth === 4 ? .34 : .42, P.x + 3, P.y + 5); if (tick % 16 === 0) sfx.tick(); } s.see += ((inn ? 1 : 0) - s.see) * .12;
  }
  P = me;
}
function drawSuns(ox, oy) {
  if (isReal()) return; for (const s of suns) if (s.k > 0) { const a = s.x - ox + (s.top - s.y) * SLANT, b = s.x - ox + (s.low - s.y) * SLANT; vg.fillStyle = `rgba(255,${230 - s.see * 110 | 0},${170 - s.see * 90 | 0},${.3 * s.k})`; vg.beginPath(); vg.moveTo(a - s.w, s.top - oy); vg.lineTo(a + s.w, s.top - oy); vg.lineTo(b + s.w, s.low - oy); vg.lineTo(b - s.w, s.low - oy); vg.fill(); }
}
// 길 위에서 지금 어디쯤인가
function stepWay() {
  if (tick % 8 === 0) for (const e of exits) { let best = 1e9; const was = e.at; for (let k = 0; k < e.way.length; k++) { const d = Math.hypot(e.way[k].x - P.x - 3, e.way[k].y - P.y - 5) - (k > was ? 2 : 0); if (d < best) { best = d; e.at = k; } } e.far = best; }
}
function stepGims() {
  stepSuns();
  stepWay();
  const beat = RHYTHM[stage];
  if (beat) {
    const all = beat.rest + beat.warn + beat.on, t = cycle.t = (cycle.t + 1) % all, was = cycle.on; cycle.warn = t >= beat.rest && t < beat.rest + beat.warn; cycle.on = t >= beat.rest + beat.warn; cycle.k = cycle.on ? 1 - (t - beat.rest - beat.warn) / beat.on : Math.min(1, t / (beat.rest + beat.warn));
    if (stage === 2 && cycle.on && (t - beat.rest) % 82 === 0) { sfx.toll(); everyone(() => { ring({ x: P.x + 3, y: P.y + 5, r: 150, t: 0, c: '#fff2c4' }); P.shake = Math.max(P.shake, 2.5); }); }
    if (stage === 5) {
      if (cycle.warn && (t - beat.rest) % 28 === 0) sfx.tick(); if (cycle.on && !was) { sfx.gaze(); for (const p of team) p.shake = 6; }
      // 스캐너가 켜져 있는 동안 움직이면 들킨다
      everyone(() => { P.seen = cycle.on && !P.dead && !hidden('veil') && (Math.hypot(P.vx, P.vy) > .55 || P.in.dig); if (P.seen && t > beat.rest + beat.warn + 12) { makeNoise(1.35, P.x + 3, P.y + 5); if (tick % 10 === 0) sfx.tick(); } });
    }
  }
  for (let k = gims.length - 1; k >= 0; k--) {
    const q = gims[k]; if (q.dead) { gims.splice(k, 1); continue; } whom(q.x, q.y); if (Math.hypot(q.x - P.x, q.y - P.y) > 330) continue;
    if (q.kind === 'moss' || q.kind === 'veil' || q.kind === 'bell' || q.kind === 'vent' || q.kind === 'shelf' && !q.fall) { let base = 0; for (let u = -4; u <= 4; u += 2) base += SOLID[m[(q.y + 1) * W + q.x + u]]; if (base < 2) { gims.splice(k, 1); continue; } }
    if (q.kind === 'bell') {
      if (q.cd > 0) q.cd--; q.swing *= .95; if (q.cd) continue; const box = { x: q.x - 4, y: q.y - 15 }, near = o => Math.hypot(o.vx, o.vy) > .5;
      if (!P.dead && near(P) && overlap(P, 6, 11, box, 8, 15) || loot.some(o => o.moved && near(o) && overlap(o, o.k.w, o.k.h, box, 8, 15)) || arrows.some(o => Math.hypot(o.x - q.x, o.y - q.y + 8) < 8)) { q.cd = 110; q.swing = 1; sfx.chime(); makeNoise(13, q.x, q.y, 90); wake(q.x, q.y, 95); ring({ x: q.x, y: q.y - 9, r: 95, t: 0, c: '#ffe066' }); }
    } else if (q.kind === 'shelf') {
      // 달려가 부딪히거나 큰 소리가 나면 넘어진다. 깔리면 누구든 다치고, 넘어진 책장은 발판이 된다
      const box = { x: q.x - 5, y: q.y - 30 }, push = o => overlap(o, o === P ? 6 : o.k.w, o === P ? 11 : o.k.h, box, 10, 30) && Math.abs(o.vx) > 1.1;
      if (!q.fall) { const o = !P.dead && push(P) ? P : loot.find(o => o.moved && push(o)); if (o) { q.dir = Math.sign(o.vx); q.fall = 1; q.by = o; } else if (noise > 58 && Math.hypot(P.x - q.x, P.y - q.y) < 150 && R() < .012) { q.dir = Math.sign(P.x + 3 - q.x) || 1; q.fall = 1; } if (q.fall) sfx.crack(.4); continue; }
      const a = Math.min(1.57, (++q.fall / 30) ** 2 * 1.57); for (let u = 8; u <= 30; u += 5) { const X = q.x + Math.sin(a) * u * q.dir, Y = q.y - Math.cos(a) * u; for (const o of [...slimes, ...bats]) if (Math.abs(o.x + 4 - X) < 7 && Math.abs(o.y + 3 - Y) < 7) o.hp = 0; if (!P.dead && !P.inv && q.by !== P && Math.abs(P.x + 3 - X) < 5 && Math.abs(P.y + 5 - Y) < 7) hurt(1, 'shelf'); }
      if (a >= 1.57) { gims.splice(k, 1); sfx.slam(.7); makeNoise(11, q.x + q.dir * 15, q.y, 80); P.shake = Math.max(P.shake, 5); const x0 = q.dir > 0 ? q.x : q.x - 30; for (let y = q.y - 3; y < q.y; y++) for (let x = x0; x < x0 + 30; x++) if (m[y * W + x] === EMPTY && !overlap(P, 6, 11, { x, y }, 1, 1)) put(y * W + x, WOOD); for (let u = 0; u < 22; u++) toss(x0 + R() * 30, q.y - 5, (R() - .5) * 3, -R() * 3, u & 1 ? SAND : WOOD, true); }
    } else if (q.kind === 'pane') {
      if (m[(q.y + 1) * W + q.x] !== GLASS && m[(q.y + 1) * W + q.x - (q.w >> 1)] !== GLASS) { gims.splice(k, 1); continue; }
      const on = o => o.x + 5 > q.x - q.w && o.x < q.x + q.w && Math.abs(o.y - q.y) < 2.5;
      for (P of team) if (!P.dead && P.ground && on({ x: P.x, y: P.y + 11 })) { const was = q.crack; q.crack += 1 + (P.held ? P.held.k.mass * .4 : 0) + (P.fell > 2.4 ? 60 : 0); if ((q.crack / 18 | 0) !== (was / 18 | 0)) sfx.crack(.2); }
      if (loot.some(o => !holders(o).length && o.moved && o.k.mass > 2.5 && on({ x: o.x, y: o.y + o.k.h }))) q.crack += 2; if (q.crack > 62) { gims.splice(k, 1); shatterPane(q); }
    } else if (q.kind === 'watch') {
      q.t++; const u = q.at + Math.sin(q.t * .006) * 11, i = clamp(u | 0, 0, q.way.length - 1), p = q.way[i]; q.x += (p.x - q.x) * .03; q.y += (p.y - 8 - q.y) * .03; if (q.red > 0) q.red--;
      const dx = P.x + 3 - q.x, dy = P.y + 5 - q.y, d = Math.hypot(dx, dy), to = Math.atan2(dy, dx), off = Math.atan2(Math.sin(to - q.a), Math.cos(to - q.a)); let sees = !P.dead && d < 82 && Math.abs(off) < .42; for (let s = 6; sees && s < d - 5; s += 4) if (SOLID[m[(q.y + dy / d * s | 0) * W + (q.x + dx / d * s | 0)]]) sees = false;
      if (sees) { q.a += off * .06; q.see += q.red ? 0 : 1; if (q.see === 8) sfx.tick(); } else { q.a += (1.57 + Math.sin(q.t * .017) * .95 - q.a) * .05; q.see = Math.max(0, q.see - .6); }
      if (q.see > 34) { q.see = 0; q.red = 420; sfx.alarm(); makeNoise(34, P.x + 3, P.y + 5, 60); wake(q.x, q.y, 210); P.shake = 6; ring({ x: q.x, y: q.y, r: 160, t: 0, c: '#ff3b4e' }); }
      const box = { x: q.x - 6, y: q.y - 7 }; if (stomp(Object.assign(box, { hp: 1, hit: 0 }), 12, 14) || loot.some(o => o.moved && Math.hypot(o.vx, o.vy) > 1.4 && overlap(o, o.k.w, o.k.h, box, 12, 14)) || arrows.some(o => Math.hypot(o.x - q.x, o.y - q.y) < 9) || bombs.some(o => o.t < 2 && Math.hypot(o.x - q.x, o.y - q.y) < 34)) breakWatch(q);
    } else if (q.kind === 'press') {
      if (!SOLID[m[(q.top - 1) * W + q.x]] || !SOLID[m[(q.y + 1) * W + q.x]]) { gims.splice(k, 1); continue; }
      q.t++; const ph = pressPhase(q.t), up = q.top + 9, low = q.y - 1, T = q.t % 170; q.head = ph === 0 ? up : ph === 1 ? up + (tick & 2 ? 1 : 0) : ph === 2 ? up + (low - up) * (T - 121) / 6 : ph === 3 ? low : low + (up - low) * (T - 148) / 22;
      if (ph === 2 && T === 127) { sfx.slam(clamp(1.2 - Math.hypot(P.x - q.x, P.y - q.y) / 260, 0, 1)); if (Math.hypot(P.x - q.x, P.y - q.y) < 130) P.shake = Math.max(P.shake, 5); for (let u = 0; u < 12; u++) toss(q.x + (R() - .5) * 18, q.y - 1, (R() - .5) * 4, -R() * 2, u & 1 ? FIRE : SMOKE, true); }
      if (ph === 2 || ph === 3) {
        const box = { x: q.x - 9, y: q.top }, h = q.head - q.top; if (!P.dead && overlap(P, 6, 11, box, 18, h)) { if (!P.inv) hurt(2, 'press'); P.vx = (Math.sign(P.x + 3 - q.x) || 1) * 3.6; P.x += Math.sign(P.vx) * (hits(P.x + Math.sign(P.vx), P.y, 6, 11) ? 0 : 1); }
        for (const o of [...slimes, ...bats]) if (overlap(o, 8, 6, box, 18, h)) o.hp = 0; for (const o of loot) if (!o.keep && o.hit <= 0 && overlap(o, o.k.w, o.k.h, box, 18, h)) { damageLoot(o, .22); o.vx = (Math.sign(o.x + o.k.w / 2 - q.x) || 1) * 3; }
      }
    } else if (q.kind === 'vent') {
      q.t++; q.on = q.t % 230 < 140; if (!q.on) continue; const lift = (o, w, h, f) => { const y = q.y - o.y - h; if (Math.abs(o.x + w / 2 - q.x) < 11 && y > -4 && y < 92) { o.vy -= f; if (o.vy < -2.7) o.vy = -2.7; return true; } };
      if (!P.dead && lift(P, 6, 11, .34)) { P.fuel = Math.min(maxFuel(), P.fuel + 1.5); P.drop = 0; } for (const o of loot) if (o.k.mass < 3.5 && !o.relic) lift(o, o.k.w, o.k.h, .24);
      if (tick % 2 === 0) toss(q.x + (R() - .5) * 10, q.y - 3, (R() - .5) * .5, -3 - R() * 2, STEAM, true); if (tick % 6 === 0 && Math.hypot(q.x - P.x, q.y - P.y) < 150) sfx.hiss(2);
    }
  }
  P = me;
}

// ---------- 그림 ----------
const LAMP = [['#ffcf6a', '#fff8dc'], ['#6ab4ff', '#dff2ff'], ['#ff7a4a', '#ffe0c0']];
// 구역의 문장: 잎, 종, 등, 톱니, 초승달, 책. 0 은 해 뜨는 바깥
const EMBLEMS = [['...#...', '.#...#.', '..###..', '#.###.#', '..###..', '.#...#.', '...#...'], ['....##.', '..####.', '.#####.', '.####..', '.###...', '#......', '.......'], ['...#...', '..###..', '..###..', '..###..', '.#####.', '...#...', '.......'], ['...#...', '..###..', '.#####.', '.#.#.#.', '.#####.', '..###..', '...#...'], ['.#.#.#.', '.#####.', '##...##', '.#...#.', '##...##', '.#####.', '.#.#.#.'], ['.#####.', '..###..', '.#...#.', '.#.#.#.', '.#...#.', '..###..', '.#####.'], ['.......', '###.###', '#..#..#', '#..#..#', '#..#..#', '###.###', '...#...'], ['#.....#', '##.#.##', '.#####.', '..#.#..', '.#####.', '##.#.##', '#.....#']];
function emblem(q, k, x, y, s, c) { q.fillStyle = c; EMBLEMS[k].forEach((row, j) => { for (let i = 0; i < 7; i++) if (row[i] === '#') q.fillRect(x + i * s, y + j * s, s, s); }); }
function drawGims(ox, oy) {
  const ink = '#0d0a16', T = theme, moon = css(T.moon);
  drawLamps(ox, oy);
  // 앞장서는 반딧불
  if (mode === 'play' && !P.dead) for (const e of exits) if (e.far < 75) for (let k = 0; k < 9; k++) {
    const c = LAMP[exits.length < 2 ? 0 : e.quiet ? 1 : 2], u = (tick * .11 + k * 3.4 + (e === exits[0] ? 0 : 1.7)) % 31, i = e.at + u, a = e.way[i | 0], b = e.way[(i | 0) + 1]; if (!b) continue; const v = i % 1, x = Math.round(a.x + (b.x - a.x) * v + Math.sin(tick * .07 + k * 2) * 2.5) - ox, y = Math.round(a.y + (b.y - a.y) * v + Math.cos(tick * .06 + k) * 2.5) - oy, g1 = Math.min(1, u / 5, (31 - u) / 8);
    vg.globalAlpha = g1 * .4; vg.fillStyle = c[0]; brush.el(c[0], x + .5, y + .5, 2); vg.globalAlpha = g1; brush.el(c[1], x + .5, y + .5, .7);
  } vg.globalAlpha = 1;
  for (const q of gims) {
    const x = Math.round(q.x) - ox, y = Math.round(q.y) - oy; if (x < -90 || y < -100 || x > VW + 90 || y > VH + 100) continue; const f = (c, a, b, w, h) => { vg.fillStyle = c; vg.fillRect(x + a, y + b, w, h); };
    if (q.kind === 'moss' || q.kind === 'bell') drawPlant(q, x, y); else drawRig(q, x, y);
  }
  drawSuns(ox, oy);
}
function lightGims(spot) {
  for (const l of lamps) { const s = Math.cos(l.a) < 0 ? -6 : 6; spot(l.x + (l.hang ? 0 : s), l.y + (l.hang ? 15 : -18), ...[[1.25, .92, .45], [.6, .95, 1.4], [1.45, .6, .35]][l.tone]); }
  for (const q of gims) {
    if (q.kind === 'moss') spot(q.x, q.y - 4, .2, .6, .4); if (q.kind === 'bell') spot(q.x, q.y - 12, .6, .35, .5); if (q.kind === 'watch') { const c = q.red ? [1.4, .2, .3] : [1.1, 1.1, .6]; for (let k = 0; k < 70; k += 12) { const X = q.x + Math.cos(q.a) * k, Y = q.y + Math.sin(q.a) * k; if (SOLID[m[(Y | 0) * W + (X | 0)]]) break; spot(X, Y, ...c); } }
    if (q.kind === 'press' && pressPhase(q.t) === 1) spot(q.x, q.head, 1.1, .4, .15); if (q.kind === 'veil') spot(q.x, q.y - 34, .8, .5, .6);
  }
}
