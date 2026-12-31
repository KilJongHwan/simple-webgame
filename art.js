'use strict';
// 잠든 밤의 도시: 구역마다 먹색 덩어리, 테두리 빛, 안개, 건축이 다르다. 시끄러우면 창에 불이 켜지고 탐조등이 돈다(alarm.js).
const THEMES = [
  { sky: [[16, 30, 48], [64, 122, 118]], far: [36, 74, 84], mid: [21, 44, 56], win: [255, 206, 120], moon: [222, 240, 206], a: [[11, 18, 27], [27, 50, 50], [142, 212, 120]], b: [[17, 22, 33], [46, 60, 72], [150, 186, 184]], c: [[34, 36, 46], [88, 90, 96], [214, 208, 176]], amb: [112, 122, 140], tuft: 3, hang: 13, gem: [110, 236, 214], style: 'garden' },
  { sky: [[36, 40, 104], [150, 182, 236]], far: [88, 112, 186], mid: [52, 66, 138], win: [255, 226, 170], moon: [236, 244, 255], a: [[74, 80, 132], [150, 162, 212], [255, 255, 255]], b: [[46, 92, 152], [112, 180, 230], [240, 252, 255]], c: [[92, 88, 130], [178, 172, 204], [255, 246, 226]], amb: [112, 116, 150], tuft: 0, hang: 9, gem: [255, 158, 214], style: 'chapel' },
  { sky: [[34, 14, 56], [128, 68, 128]], far: [86, 44, 100], mid: [50, 25, 68], win: [255, 206, 116], moon: [238, 208, 255], a: [[38, 22, 38], [88, 48, 58], [255, 176, 120]], b: [[26, 26, 60], [58, 58, 118], [170, 168, 255]], c: [[58, 32, 30], [132, 78, 56], [255, 208, 150]], amb: [120, 108, 142], tuft: 0, hang: 0, gem: [255, 196, 92], style: 'market' },
  { sky: [[46, 10, 22], [206, 82, 46]], far: [132, 42, 36], mid: [72, 21, 29], win: [255, 208, 96], moon: [255, 206, 150], a: [[34, 34, 44], [86, 84, 100], [214, 206, 214]], b: [[24, 12, 16], [72, 32, 28], [255, 122, 62]], c: [[60, 52, 56], [136, 116, 112], [255, 216, 160]], amb: [138, 108, 112], tuft: 0, hang: 0, gem: [120, 226, 255], style: 'forge' },
  { sky: [[36, 30, 66], [150, 112, 132]], far: [112, 82, 116], mid: [70, 52, 88], win: [255, 210, 104], moon: [255, 240, 200], a: [[48, 38, 66], [100, 84, 122], [222, 206, 226]], b: [[38, 46, 70], [84, 100, 130], [198, 214, 230]], c: [[70, 54, 66], [146, 112, 116], [240, 220, 190]], amb: [112, 104, 128], tuft: 0, hang: 12, gem: [255, 112, 168], style: 'cradle' },
  { sky: [[8, 28, 36], [74, 148, 134]], far: [40, 92, 88], mid: [20, 50, 54], win: [255, 214, 130], moon: [224, 246, 214], a: [[26, 17, 18], [74, 46, 34], [232, 190, 122]], b: [[14, 34, 38], [40, 84, 80], [150, 222, 196]], c: [[46, 30, 24], [116, 76, 48], [246, 212, 146]], amb: [108, 124, 128], tuft: 0, hang: 7, gem: [255, 170, 110], style: 'library' },
  { sky: [[34, 28, 44], [198, 160, 118]], far: [120, 96, 88], mid: [56, 44, 52], win: [255, 232, 176], moon: [255, 244, 214], a: [[56, 48, 54], [140, 126, 118], [250, 236, 206]], b: [[36, 30, 38], [94, 80, 78], [226, 196, 142]], c: [[70, 58, 56], [156, 134, 112], [255, 238, 200]], amb: [116, 106, 112], tuft: 0, hang: 0, gem: [255, 210, 130], style: 'still' }
];
const MASS = new Uint8Array(KINDS); for (const c of [BEDROCK, DIRT, STONE, PLANT, ICE, BRICK]) MASS[c] = 1;
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), rgb = c => pack(c[0], c[1], c[2]), css = (c, a) => `rgba(${c.map(v => v | 0)},${a == null ? 1 : a})`;
const FW = 560, FH = 440, MW = 900, MH = 720, TILE = 64;
let theme = null, themeAt = 0, far, near, sky, relief, tones, tuft, hang, lutT, lutH;
const moonPx = new Uint32Array(100 * 100); let moonStep = -1;

function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; }
// 고정된 난수: 같은 구역은 늘 같은 도시로 보인다
function dice(seed) { let s = seed * 7919 + 13; return n => { s = (s * 1103515245 + 12345) & 0x7fffffff; const v = (s >> 8) / 0x7fffff; return n ? Math.floor(v * n) : v; }; }

// ---------- 도시 그리기 ----------
function tower(q, x, base, w, h, style, d) {
  const y = base - h; q.fillRect(x, y, w, h + 400);
  if (style === 'chapel') { q.beginPath(); q.moveTo(x - 2, y); q.lineTo(x + w / 2, y - w * 1.5); q.lineTo(x + w + 2, y); q.fill(); q.fillRect(x + w / 2 - 1, y - w * 1.5 - 9, 2, 10); q.fillRect(x + w / 2 - 3, y - w * 1.5 - 6, 7, 2); }
  else if (style === 'market') { const s = d(2) ? 7 : -7; q.beginPath(); q.moveTo(x - 7, y + 3); q.lineTo(x + w / 2 + s, y - w * .75); q.lineTo(x + w + 7, y + 3); q.fill(); q.fillRect(x + w * .7, y - w * .7, 4, 14); q.fillRect(x - 5, y + 22, w + 10, 3); }
  else if (style === 'forge') { q.fillRect(x - 2, y, w + 4, 5); if (d(2)) { q.fillRect(x + w * .2, y - 34, 8, 36); q.fillRect(x + w * .2 - 2, y - 36, 12, 4); } else { q.beginPath(); q.arc(x + w / 2, y, w * .42, Math.PI, 0); q.fill(); } }
  else if (style === 'still') { q.beginPath(); q.moveTo(x - 3, y + 4); q.quadraticCurveTo(x + w * .1, y - w * .5, x + w / 2, y - w * 1.9); q.quadraticCurveTo(x + w * .9, y - w * .5, x + w + 3, y + 4); q.fill(); for (const s of [-1, 1]) { q.beginPath(); q.moveTo(x + w / 2, y - w * .9); q.quadraticCurveTo(x + w / 2 + s * w * .8, y - w * 1.7, x + w / 2 + s * w * .7, y + 2); q.fill(); } }
  else if (style === 'cradle') { q.beginPath(); q.ellipse(x + w / 2, y, w * .62, w * .7, 0, Math.PI, 0); q.fill(); q.fillRect(x + w / 2 - 1, y - w * .7 - 10, 2, 12); q.beginPath(); q.arc(x + w / 2, y - w * .7 - 11, 3, 0, 7); q.fill(); }
  else { q.beginPath(); q.ellipse(x + w / 2, y, w * .56, w * .5, 0, Math.PI, 0); q.fill(); for (let k = 0; k < 4; k++) q.fillRect(x + d(w), y - w * .4 - d(9), 2, 14); }
}
function arch(q, x, y, w, h, pointed) { q.beginPath(); q.moveTo(x, y + h); q.lineTo(x, y + w * .5); if (pointed) { q.quadraticCurveTo(x, y + w * .1, x + w / 2, y - w * .3); q.quadraticCurveTo(x + w, y + w * .1, x + w, y + w * .5); } else q.arc(x + w / 2, y + w * .5, w / 2, Math.PI, 0); q.lineTo(x + w, y + h); q.fill(); }
// 잠든 석상: 고개를 숙이고 눈을 감았다
function sleeper(q, x, y, s, line) {
  q.beginPath(); q.ellipse(x, y, 17 * s, 21 * s, .18, 0, 7); q.fill(); q.beginPath(); q.ellipse(x - 3 * s, y + 58 * s, 40 * s, 42 * s, 0, Math.PI, 0); q.fill(); q.fillRect(x - 43 * s, y + 56 * s, 80 * s, 70 * s); q.fillRect(x - 9 * s, y + 12 * s, 14 * s, 20 * s);
  q.save(); q.strokeStyle = line; q.lineWidth = 2; for (const a of [-7, 7]) { q.beginPath(); q.arc(x + a * s + 2, y + 1 * s, 4 * s, .3, 2.8); q.stroke(); } q.beginPath(); q.moveTo(x + 2, y + 4 * s); q.lineTo(x + 4 * s, y + 10 * s); q.stroke(); q.restore();
}
function lit(q, x, y, w, h, c) { q.fillStyle = c; q.fillRect(x, y, w, h); }
function grab(q, w, h) { const d = q.getImageData(0, 0, w, h).data, o = new Uint32Array(w * h); for (let i = 0; i < o.length; i++) o[i] = d[i * 4 + 3] > 120 ? pack(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) : 0; return o; }
function paintCity(T, seed) {
  const dark1 = [], d = dice(seed), [, q] = canvas(FW, FH), [, p] = canvas(MW, MH), fog = T.sky[1];
  // 먼 거리: 뒤로 갈수록 안개에 잠긴 지붕들
  for (let row = 0; row < 3; row++) {
    const c = mix(T.far, fog, .58 - row * .29), base = 170 + row * 85;
    for (let x = -20; x < FW; x += 20 + d(30)) {
      const w = 17 + d(24), h = 28 + d(98 - row * 14); q.fillStyle = css(c); tower(q, x, base, w, h, T.style, d);
      for (let y = base - h + 11; y < FH; y += 13) for (let u = 5; u < w - 5; u += 8) { if (d() < .1) lit(q, x + u, y, 2, 4, css(mix(c, T.win, .25 + row * .27))); else if (x + u >= 0) dark1.push({ x: x + u, y, c, row }); }
    }
  }
  // 가까운 거리: 무너진 회랑
  const ink = css(T.mid), dark = css(mix(T.mid, [0, 0, 0], .3)), edge = css(mix(T.mid, T.far, .75));
  const hole = fn => { p.globalCompositeOperation = 'destination-out'; fn(); p.globalCompositeOperation = 'source-over'; }, warm = css(mix(T.mid, T.win, .8));
  for (let floor = 0; floor < 6; floor++) {
    const y = 40 + floor * 124;
    for (let x = -30 + d(40); x < MW;) {
      const span = 56 + d(44); p.fillStyle = ink;
      if (T.style === 'garden') { // 무너진 아치와 덩굴
        const kind = d(7);
        if (kind < 4) {
          p.fillStyle = ink; p.fillRect(x, y, span + 11, 13); p.fillRect(x, y, 11, 124); p.fillRect(x + span, y, 11, 124); p.fillRect(x, y, span, 40);
          p.globalCompositeOperation = 'destination-out'; arch(p, x + 11, y + 21, span - 11, 90, false); p.globalCompositeOperation = 'source-over';
          p.fillStyle = edge; p.fillRect(x - 3, y, span + 17, 2); p.fillRect(x + 1, y + 14, 1, 100); p.fillRect(x + span + 1, y + 14, 1, 100); p.fillStyle = dark; p.fillRect(x - 3, y + 11, span + 17, 3);
          if (d(3) === 0) { p.fillStyle = ink; sleeper(p, x + span / 2 + 6, y + 58, .52, edge); }
        } else if (kind === 4) { // 부서진 기둥
          p.fillStyle = ink; const h = 40 + d(60); p.fillRect(x + 14, y + 124 - h, 13, h); p.fillRect(x + 10, y + 120, 21, 5); p.fillStyle = edge; p.fillRect(x + 15, y + 126 - h, 1, h - 6);
        } else if (kind === 5) { // 매달린 등
          const L = 22 + d(44), X = x + span / 2 | 0; p.fillStyle = ink; p.fillRect(X, y, 1, L); p.fillRect(X - 4, y + L, 9, 12); p.fillRect(X - 2, y + L - 3, 5, 3); lit(p, X - 2, y + L + 3, 5, 6, css(T.win)); lit(p, X - 1, y + L + 4, 3, 4, '#fff8dc');
        }
        if (d(2)) for (let k = 0; k < 7; k++) { const X = x + d(span), L = 14 + d(46); p.fillStyle = ink; p.fillRect(X, y + 10, 1, L); for (let v = 4; v < L; v += 5) p.fillRect(X - (v % 2 ? 2 : 0), y + 10 + v, 3, 2); }
      } else if (T.style === 'chapel') { // 늑골 궁륭과 장미창
        p.fillRect(x, y, span + 10, 124); hole(() => arch(p, x + 9, y + 22, span - 8, 104, true)); p.fillStyle = edge; p.fillRect(x + 3, y + 8, 1, 116); p.fillRect(x + 6, y + 8, 1, 116); p.fillRect(x - 2, y, span + 14, 2); if (d(2)) { const X = x + span / 2 + 5, Y = y + 58, r = 13; p.fillStyle = ink; p.beginPath(); p.arc(X, Y, r + 3, 0, 7); p.fill(); for (let k = 0; k < 8; k++) { p.fillStyle = css(mix(T.mid, [[232, 120, 170], [120, 190, 250], [250, 210, 120]][k % 3], .7)); p.beginPath(); p.moveTo(X, Y); p.arc(X, Y, r, k * .785 + .08, k * .785 + .7); p.fill(); } } else if (d(2)) { p.fillStyle = ink; sleeper(p, x + span / 2 + 5, y + 66, .5, edge); }
      } else if (T.style === 'market') { // 다닥다닥 붙은 집
        const h = 74 + d(44), b = y + 124; p.fillRect(x, b - h, span, h); p.beginPath(); p.moveTo(x - 8, b - h + 2); p.lineTo(x + span / 2, b - h - 22 - d(14)); p.lineTo(x + span + 8, b - h + 2); p.fill(); p.fillStyle = edge; p.fillRect(x - 8, b - h + 1, span + 16, 2); for (let v = b - h + 12; v < b - 16; v += 22) for (let u = 8; u < span - 12; u += 17) { p.fillStyle = d(3) === 0 ? warm : dark; p.fillRect(x + u, v, 9, 12); p.fillStyle = ink; p.fillRect(x + u + 4, v, 1, 12); } if (d(2)) { p.fillStyle = css(mix(T.mid, [230, 70, 100], .5)); p.fillRect(x + span - 4, b - h + 14, 9, 28); p.fillStyle = warm; for (let k = 0; k < 3; k++) p.fillRect(x + span - 2, b - h + 18 + k * 8, 5, 4); }
      } else if (T.style === 'library') { // 천장까지 닿는 서가와 아치
        if (d(4)) { p.fillRect(x, y - 2, span, 126); for (let r = 0; r < 6; r++) { const Y = y + 6 + r * 20; p.fillStyle = dark; p.fillRect(x + 4, Y, span - 8, 16); for (let u = 5; u < span - 7; u += 3) { if (d(6) === 0) continue; const h = 9 + d(6); p.fillStyle = d(9) === 0 ? css(mix(T.mid, [[190, 90, 80], [220, 170, 90], [120, 110, 190]][d(3)], .45)) : ink; p.fillRect(x + u, Y + 16 - h, 2, h); } p.fillStyle = edge; p.fillRect(x + 2, Y + 16, span - 4, 1); } if (d(2)) { p.fillStyle = edge; const X = x + d(span - 14); for (const u of [0, 9]) p.fillRect(X + u, y, 1, 124); for (let v = 4; v < 124; v += 9) p.fillRect(X, y + v, 10, 1); } }
        else { p.fillRect(x, y, span + 10, 124); hole(() => arch(p, x + 9, y + 24, span - 8, 102, false)); p.fillStyle = edge; p.fillRect(x - 2, y, span + 14, 2); p.fillStyle = ink; if (d(2)) sleeper(p, x + span / 2 + 5, y + 62, .52, edge); else { p.fillRect(x + span / 2 + 5, y + 20, 1, 26); p.fillRect(x + span / 2 - 2, y + 46, 15, 6); p.fillStyle = warm; p.fillRect(x + span / 2, y + 52, 11, 3); } }
      } else if (T.style === 'still') { // 날개로 얼굴을 가린 석상이 늘어선 회랑
        p.fillRect(x, y, span + 10, 124); hole(() => arch(p, x + 10, y + 26, span - 10, 100, true)); p.fillStyle = edge; for (const u of [2, 5, span + 2, span + 6]) p.fillRect(x + u, y + 10, 1, 114); p.fillRect(x - 3, y, span + 16, 2); p.fillRect(x - 1, y + 8, span + 12, 1);
        if (d(5)) { const X = x + span / 2 + 5, b = y + 124; p.fillStyle = ink; p.fillRect(X - 13, b - 10, 26, 10); p.beginPath(); p.moveTo(X - 9, b - 10); p.quadraticCurveTo(X - 5, b - 44, X, b - 62); p.quadraticCurveTo(X + 5, b - 44, X + 9, b - 10); p.fill(); p.beginPath(); p.arc(X, b - 62, 5, 0, 7); p.fill(); for (const s of [-1, 1]) { p.beginPath(); p.moveTo(X, b - 52); p.quadraticCurveTo(X + s * 19, b - 84, X + s * 15, b - 16); p.quadraticCurveTo(X + s * 8, b - 36, X, b - 52); p.fill(); p.strokeStyle = edge; p.lineWidth = 1; p.beginPath(); p.moveTo(X + s * 3, b - 58); p.quadraticCurveTo(X + s * 18, b - 80, X + s * 14.5, b - 20); p.stroke(); } p.fillStyle = edge; p.fillRect(X - 13, b - 10, 26, 1); }
      } else if (T.style === 'forge') { // 탱크, 굴뚝, 배관
        const k = d(4); if (k === 0) { p.fillRect(x + 6, y + 24, span - 12, 100); p.beginPath(); p.ellipse(x + span / 2, y + 24, span / 2 - 6, 12, 0, 0, 7); p.fill(); p.fillStyle = edge; for (let v = 40; v < 120; v += 18) p.fillRect(x + 6, y + v, span - 12, 1); p.fillStyle = warm; p.fillRect(x + span / 2 - 7, y + 62, 14, 8); } else if (k === 1) { p.beginPath(); p.arc(x + span / 2, y + 66, 27, 0, 7); p.fill(); for (let q1 = 0; q1 < 12; q1++) p.fillRect(x + span / 2 + Math.cos(q1 * .524) * 27 - 4, y + 66 + Math.sin(q1 * .524) * 27 - 4, 8, 8); hole(() => { for (let q1 = 0; q1 < 5; q1++) { p.beginPath(); p.arc(x + span / 2 + Math.cos(q1 * 1.257) * 15, y + 66 + Math.sin(q1 * 1.257) * 15, 6, 0, 7); p.fill(); } }); } else { for (const u of [8, 24]) { p.fillStyle = ink; p.fillRect(x + u, y - 4, 10, 130); p.fillStyle = edge; p.fillRect(x + u + 2, y - 4, 1, 130); p.fillStyle = dark; p.fillRect(x + u - 2, y + 40 + u, 14, 6); } }
        p.fillStyle = ink; p.fillRect(x - 10, y + 6, span + 30, 8); p.fillStyle = edge; p.fillRect(x - 10, y + 7, span + 30, 1);
      } else { // 요람 난간, 커튼, 빈 배양관
        const k = d(4); if (k < 2) { for (let u = 0; u < span; u += 11) { p.fillRect(x + u, y + 44, 5, 80); p.beginPath(); p.arc(x + u + 2.5, y + 43, 4, 0, 7); p.fill(); } p.fillRect(x - 4, y + 58, span + 6, 6); p.fillStyle = edge; p.fillRect(x - 4, y + 58, span + 6, 1); } else if (k === 2) { p.fillRect(x + 8, y + 30, span - 16, 94); hole(() => p.fillRect(x + 14, y + 42, span - 28, 62)); p.fillStyle = edge; p.fillRect(x + 8, y + 38, span - 16, 1); p.fillRect(x + 8, y + 107, span - 16, 1); p.fillStyle = warm; p.fillRect(x + span / 2 - 5, y + 112, 10, 4); } else { for (let u = 0; u < 30; u += 6) { p.fillStyle = u / 6 & 1 ? ink : css(mix(T.mid, T.far, .4)); p.fillRect(x + u + Math.sin(u) * 2, y, 6, 124); } }
        p.fillStyle = ink; const X = x + span - 6 | 0, L = 14 + d(40); p.fillRect(X, y, 1, L); p.fillStyle = warm; p.fillRect(X - 2, y + L + 2, 5, 9); p.fillStyle = ink; p.fillRect(X - 4, y + L, 9, 3); p.fillRect(X - 4, y + L + 10, 9, 2);
      }
      x += span + (T.style === 'garden' ? d(3) ? 0 : 20 + d(40) : T.style === 'chapel' || T.style === 'library' || T.style === 'still' ? 0 : T.style === 'market' ? 4 + d(12) : 12 + d(44));
    }
  }
  far = grab(q, FW, FH); near = grab(p, MW, MH); keepPanes(dark1, seed);
}
// ---------- 땅속 무늬 ----------
// 0 은 그대로, 양수는 밝게, 음수는 어둡게
// 밝기 말고도 특별한 값이 있다: 100 불 켜진 곳, 101 꺼진 창, 102 색유리
const pebbles = (d, n) => { const p = Array.from({ length: n }, () => [d(TILE), d(TILE)]); return (x, y) => { let a = 1e9, b = 1e9, q = 0; p.forEach(([X, Y], k) => { const u = Math.abs(x - X), v = Math.abs(y - Y), r = Math.hypot(Math.min(u, TILE - u), Math.min(v, TILE - v)); if (r < a) { b = a; a = r; q = k; } else if (r < b) b = r; }); return [b - a, a, q]; }; };
const TEXTURE = {
  chapel: [
    (x, y) => { const b = y >> 4 & 1, X = (x + b * 16) & 31, Y = y & 15; return Y === 0 || X === 0 ? -20 : Y === 1 || X === 1 ? 16 : (x * 3 + y * 5 + Math.round(Math.sin(y * .5) * 6)) % 41 === 0 ? -8 : 0; },
    (x, y) => { const u = (x + y) & 31, v = (x - y + 64) & 31, f = ((x + y >> 5) + (x - y + 64 >> 5) * 2) % 3; return u === 0 || v === 0 ? 26 : u < 16 ? f * 9 - 8 : f * 7 - 16; }, (x, y) => y % 16 === 0 ? -18 : y % 16 < 3 ? 14 : (x & 31) === 0 ? -14 : 0],
  market: [
    // 널판벽 집에 창문이 줄지어 있다
    (x, y, v) => { const X = x & 31, Y = y & 31; if (y < 7) return y === 6 ? -20 : (x + (y >> 1) * 3) % 8 < 1 ? -16 : 12; if (X > 8 && X < 21 && Y > 10 && Y < 26) { const on = (v * 5 + (x >> 5) * 3 + (y >> 5) * 7) % 5 < 2; return X === 9 || X === 20 || Y === 11 || Y === 25 || X === 14 ? -22 : on ? 100 : 101; } return y % 6 === 0 ? -11 : x === 0 || x === 1 ? 14 : 0; },
    (x, y) => { const r = y >> 3, X = (x + (r & 1) * 5) % 10 - 5, Y = y & 7; return Y > 7 - Math.abs(X) * .6 ? -18 : Y < 2 ? 13 : 0; }, (x, y) => x % 8 === 0 ? -16 : x % 8 === 1 ? 10 : (y + x * 7) % 29 === 0 ? -10 : 0],
  forge: [
    (x, y, v) => { const X = x & 31, Y = y & 31, s = (v + (x >> 5) + (y >> 5) * 3) % 6; if (X === 0 || Y === 0) return -24; if (X === 1 || Y === 1) return 20; if ((X === 4 || X === 5 || X === 27 || X === 28) && (Y === 4 || Y === 5 || Y === 27 || Y === 28)) return X & 1 ? 34 : 10; if (s === 1 && X > 8 && X < 24 && Y > 8 && Y < 24) return Y % 4 < 2 ? 100 : -18; if (s === 2 && Y > 12 && Y < 20) return (X + Y) % 10 < 5 ? 40 : -14; return s === 4 && Math.abs(Math.hypot(X - 16, Y - 16) - 8) < 1.2 ? -20 : 0; },
    (x, y, v, d, at) => { const [e, r, q] = at(x, y); return e < 1.3 ? q % 3 ? -16 : 100 : e < 3 ? 14 : 0; }, (x, y) => { const Y = y % 16, X = x % 16; return Y < 2 || Y > 13 ? 14 : Math.abs(X - Y) < 1.5 || Math.abs(15 - X - Y) < 1.5 ? 12 : -22; }],
  library: [
    // 벽이 곧 책장이다. 칸마다 책등의 색과 키가 다르다
    (x, y, v) => { const r = y >> 4, Y = y & 15, X = x + r * 5, s = X >> 2, h = (s * 7 + r * 13 + v * 5) % 11; if (Y < 2) return Y ? 6 : 26; if (Y < 4 + h % 4) return -16; if ((X & 3) === 0) return -18; return Y === 4 + h % 4 ? 12 : h < 5 ? 110 + h : h * 2 - 14; },
    (x, y) => { const r = y >> 3, X = (x + (r & 1) * 8 & 15) - 8, d = Math.hypot(X, (y & 7) - 8); return Math.abs(d - 8) < .8 ? 16 : Math.abs(d - 5) < .6 ? -10 : 0; }, (x, y) => y % 8 === 0 ? -16 : y % 8 === 1 ? 12 : (x + (y >> 3) * 11) % 29 === 0 ? -14 : 0],
  cradle: [
    // 배양관 벽: 칸마다 세로로 선 유리관, 몇 개는 아직 불이 켜져 있다
    (x, y, v) => { const X = x & 31, Y = y & 31, on = (v * 3 + (x >> 5) * 5 + (y >> 5)) % 5 < 2, cx = Math.abs(X - 16); if (X === 0 || Y === 0) return -24; if (X === 1 || Y === 1) return 18; if (cx < 8 && Y > 6 && Y < 27) { if (cx === 7 || Y === 7 || Y === 26) return 26; if (X === 11) return on ? 100 : 20; return on ? 100 : -20; } return cx < 9 && (Y === 4 || Y === 5 || Y === 28 || Y === 29) ? 14 : cx > 11 && Y % 8 === 4 ? 24 : 0; },
    // 다발로 묶인 배관
    (x, y) => { const X = x & 7, Y = y & 31; return Y === 0 || Y === 5 ? -20 : Y < 5 ? (X === 3 ? -14 : 16) : X === 0 ? -20 : X === 2 ? 20 : X < 5 ? 6 : -8; }, (x, y) => y % 16 === 0 ? -20 : y % 16 < 3 ? 14 : (x & 15) === 0 ? -12 : 0],
  still: [
    (x, y) => { const X = (x + (y >> 5 & 1) * 32) & 63, Y = y & 31, e = Math.min(X, 63 - X, Y, 31 - Y); return e === 0 ? -22 : e === 1 ? 14 : e === 5 ? 18 : 0; },
    (x, y) => { const X = (x + (y >> 3 & 1) * 8 & 15) - 8, t = 8 - X * X * .11 - (y & 7); return Math.abs(t) < .7 ? 20 : t < 0 ? -14 : 0; }, (x, y) => y % 16 === 0 ? -18 : y % 16 < 3 ? 14 : (x & 31) === 0 ? -14 : 0]
};
// 이끼 정원: 잔잔한 흙결에 묻힌 도시의 조각이 드문드문 비친다
function paintSoil(seed) {
  const d = dice(seed + 40); relief = [];
  for (let kind = 0; kind < 3; kind++) {
    const t = new Int8Array(TILE * TILE * 8);
    for (let v = 0; v < 8; v++) {
      const at = (x, y, k) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < TILE && y < TILE) t[v * TILE * TILE + y * TILE + x] = k; };
      const bed = kind === 2 ? 8 : kind === 1 ? 16 : 11; // 돌 한 장의 높이
      for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
        if (kind === 2) { const s = (y / bed | 0) & 1 ? 8 : 0; if (y % bed === 0 || (x + s) % 16 === 0) at(x, y, -9); else if (y % bed === 1) at(x, y, 6); }
        else if (kind === 1) { const a = (x + y) % 32, b = (x - y + 64) % 32; if (a === 0 || b === 0) at(x, y, -5); else if (a === 1) at(x, y, 6); }
      }
      if (kind === 0) for (let k = 0; k < 9; k++) { const X = d(60), Y = d(58), w = 3 + d(9); for (let x = 0; x < w; x++) { at(X + x, Y, 6); at(X + x, Y + 3, -5); at(X + x, Y + 1, 3); } }
      if (kind < 2 && v > 4) { // 묻힌 도시의 조각
        const c = 32; if (v === 5) for (let a = 0; a < 6.283; a += .03) { at(c + Math.cos(a) * 17, c + Math.sin(a) * 9, 9); if (a < 3.14) at(c + Math.cos(a) * 11, c + Math.sin(a) * 4 - 1, 11); }
        if (v === 6) { for (let y = 20; y < 56; y++) { at(20, y, 9); at(44, y, 9); at(24, y, 5); at(40, y, 5); } for (let a = 3.14; a < 6.283; a += .03) { at(c + Math.cos(a) * 12, 20 + Math.sin(a) * 12, 9); at(c + Math.cos(a) * 8, 20 + Math.sin(a) * 9, 5); } for (let x = 16; x < 49; x++) at(x, 56, 9); }
        if (v === 7) { for (let a = 0; a < 6.283; a += .02) at(c + Math.cos(a) * 14, c + Math.sin(a) * 14, 9); for (let a = 1; a < 5.3; a += .03) at(c + 3 + Math.cos(a) * 9, c + Math.sin(a) * 9, 10); }
      }
    }
    relief.push(t);
  }
}
function paintRelief(seed) {
  if (theme.style === 'garden') { paintSoil(seed); return; }
  const d = dice(seed + 40), T = TEXTURE[theme.style]; relief = T.map(fn => {
    const t = new Int8Array(TILE * TILE * 8), at = pebbles(d, 22); for (let v = 0; v < 8; v++) for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) t[(v * TILE + y) * TILE + x] = fn(x, y, v, d, at); return t;
  });
  const mark = (kind, v, x, y, k) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < TILE && y < TILE) relief[kind][(v * TILE + y) * TILE + x] = k; };
  if (theme.style === 'chapel') for (const v of [2, 5]) for (let y = 12; y < 60; y++) for (let x = 20; x < 44; x++) { // 묻힌 색유리 창
    const top = 26 - Math.sqrt(Math.max(0, 1 - (Math.abs(x - 32) / 12) ** 1.5)) * 14; if (y < top) continue; const lead = x === 20 || x === 43 || y === 59 || y < top + 1 || x === 32 || (y - 12) % 12 === 0 || (x + y) % 16 === 0; mark(0, v, x, y, lead ? -30 : 102);
  }
}
// 윗면 네 줄의 무늬: 단계 번호(0 테두리 ... 4 먹)
const LIP = {
  chapel: [[0], [0], [4], [1]], market: [[0, 0, 0, 0, 0, 0, 0, 4], [0, 1, 1, 1, 1, 1, 0, 4], [4, 1, 1, 1, 1, 1, 4, 4], [3]],
  forge: [[0], [1, 1, 1, 1, 4, 4, 4, 4], [1, 1, 1, 4, 4, 4, 4, 1], [4]], library: [[0], [0], [1, 1, 1, 1, 1, 1, 1, 4], [4]], cradle: [[0], [0], [0, 0, 0, 0, 0, 2], [2, 0, 0, 0, 2, 2]], still: [[0], [0], [1], [4]]
};
// ---------- 구역 준비 ----------
function dress(n) {
  if (themeAt === n) return; themeAt = n; const T = theme = THEMES[n - 1], d = dice(n * 31); moonStep = -1;
  paintCity(T, n); paintRelief(n); lutT = LUT.slice(); lutH = LUTHI.slice();
  // 알갱이도 구역의 빛을 조금 받는다
  for (let c = SAND; c < KINDS; c++) for (let s = 0; s < 16; s++) { const tint = GLOW[c] ? 0 : c === WATER ? .22 : .3, q = v => rgb(mix([v & 255, v >> 8 & 255, v >> 16 & 255], T.sky[1], tint)); lutT[c * 16 + s] = q(LUT[c * 16 + s]); lutH[c * 16 + s] = q(LUTHI[c * 16 + s]); }
  for (let k = 0; k < 16; k++) { const e = (k / 15 - .5) * 70, q = c => c.map(v => clamp(v + e, 0, 255)); lutT[GEM * 16 + k] = rgb(q(T.gem)); lutH[GEM * 16 + k] = rgb(q(mix(T.gem, [255, 255, 255], .35))); for (const c of [SAND, POWDER]) lutT[c * 16 + k] = rgb(mix(mix(RGB[c], T.b[1], .5), T.b[0], .15).map(v => v + (k - 8) * .9)); }
  GLOW[GEM] = T.gem.map(v => v / 400);
  // 깊이 다섯 단계: 테두리, 밝은 띠, 띠, 어두운 띠, 먹
  const ramp = ([ink, band, rim]) => [rim, mix(band, rim, .38), band, mix(ink, band, .55), mix(ink, band, T.style === 'garden' ? .16 : .2)], rock = STAGES[n - 1].rock; tones = [];
  for (let c = 0; c < KINDS; c++) if (MASS[c]) tones[c] = { ramp: ramp(c === rock[0] ? T.a : c === rock[1] ? T.b : c === BEDROCK ? [mix(T.a[0], [0, 0, 0], .4), T.a[0], T.a[1]] : c === PLANT ? [[18, 44, 40], [44, 104, 66], [150, 226, 110]] : c === ICE ? [[70, 110, 168], [130, 184, 224], [236, 250, 255]] : c === DIRT || c === STONE ? T.b : T.c), kind: c === BRICK ? 2 : c === rock[0] ? 0 : 1 };
  tuft = Uint8Array.from({ length: W }, () => d(3) ? d(T.tuft + 1) : 0); hang = Uint8Array.from({ length: W }, () => T.hang === 0 ? 0 : d(9) === 0 ? 3 + d(T.hang) : d(3) === 0 ? d(3) : 0);
  sky = Uint32Array.from({ length: 256 }, (_, y) => rgb(mix(T.sky[0], T.sky[1], (y >> 3) * 8 / 256)));
}
// 화면 한 장을 칠한다
function paint(ox, oy, RW, RH) {
  const T = theme, t = tick >> 3, fx = ox * .22 | 0, fy = oy * .24 | 0, nx = ox * .5 | 0, ny = oy * .5 | 0, mx = (RW * .62 - ox * .06 + 22 | 0) - 50, my = (RH * .44 - oy * .03 | 0) - 50;
  const rimC = rgb(tones[STAGES[themeAt - 1].rock[0]].ramp[1]), leaf = rgb(tones[STAGES[themeAt - 1].rock[0]].ramp[0]), haze = rgb(mix(T.sky[1], T.moon, .14)), haze2 = rgb(mix(T.sky[1], T.moon, .3));
  const lip = LIP[T.style], glow = .82 + Math.sin(tick * .05) * .12, winC = rgb(T.win.map(v => v * glow)), darkC = rgb(mix(T.a[0], [0, 0, 0], .35)), bookC = [[112, 44, 44], [134, 98, 44], [42, 88, 82], [70, 58, 108], [104, 98, 66]].map(c => rgb(c.map(v => v * .82))), glassC = [[232, 120, 170], [120, 190, 250], [250, 210, 120], [150, 130, 230]].map(c => rgb(c.map(v => v * .8)));
  paintMoon();
  for (let y = 0; y < RH; y++) {
    const Y = y + oy, row = Y * W, SK = sky[clamp((y + fy * .5) * 256 / (RH + 110) | 0, 0, 255)], fr = ((y + fy) % FH) * FW, nr = ((y + ny) % MH) * MW, My = y - my;
    for (let x = 0; x < RW; x++) {
      const X = x + ox, i = row + X, c = m[i], o = y * RW + x;
      if (c === EMPTY) {
        const u = tuft[X], h = hang[X]; let v = 0;
        for (let k = 1; k <= u; k++) if (Y + k < H && MASS[m[i + W * k]] && m[i + W * k] !== BRICK) { v = k === u ? leaf : rimC; break; }
        if (!v && h) for (let k = 1; k <= h; k++) { const q = Y > k ? m[i - W * k] : 0; if (q) { if (MASS[q] && q !== BRICK) v = k === h ? leaf : rimC; break; } }
        if (!v) v = near[nr + (x + nx) % MW] || far[fr + (x + fx) % FW];
        if (!v) { const Mx = x - mx; if (Mx >= 0 && My >= 0 && Mx < 100 && My < 100) { v = moonPx[My * 100 + Mx]; if (!v) { const r = (Mx - 50) ** 2 + (My - 50) ** 2; if (r < 2500) v = r < 1980 ? haze2 : haze; } } }
        px[o] = v || ((X * 7919 + Y * 104729) % 1301 === 0 ? haze : SK);
      } else if (MASS[c]) {
        const s = tones[c], open = j => !MASS[m[j]] && m[j] !== GOLD && m[j] !== GEM; let d = 4, top = 0, e = 0;
        if (Y > 8 && Y < H - 9 && X > 8 && X < W - 9) {
          if (!lip) { if (open(i - W)) d = 0; else if (open(i - W * 2) || open(i - 1) || open(i + 1)) d = 1; else if (open(i - W * 4) || open(i + W) || open(i - 3) || open(i + 3)) d = 2; else if (open(i - W * 8) || open(i + W * 4) || open(i - 7) || open(i + 7)) d = 3; }
          else { if (open(i - W)) top = 1; else if (open(i - W * 2)) top = 2; else if (open(i - W * 3)) top = 3; else if (open(i - W * 4)) top = 4;
          if (top) { const r = lip[top - 1]; d = r[X % r.length]; } else if (open(i - 1) || open(i + 1)) d = 1; else if (open(i + W) || open(i - 3) || open(i + 3)) d = 2; else if (open(i - W * 9) || open(i + W * 4) || open(i - 8) || open(i + 8)) d = 3; }
        }
        const hash = ((X >> 6) * 73 ^ (Y >> 6) * 151) & 7, q = s.ramp[d]; if (!top && d > 1) e = relief[s.kind][(hash * TILE + (Y & 63)) * TILE + (X & 63)] * (lip ? 1 : d === 4 ? 1.5 : 2);
        px[o] = e >= 110 ? bookC[e - 110] : e >= 100 ? e === 100 ? winC : e === 101 ? darkC : glassC[(X >> 3) + (Y >> 3) * 2 & 3] : pack(q[0] + e, q[1] + e, q[2] + e);
      } else if (c === LAVA || c === WATER || c === ACID || c === GEM || c === GOLD || c === FIRE) {
        const top = i > W && m[i - W] === EMPTY && c !== FIRE; let a;
        if (c === LAVA || c === WATER || c === ACID) { const s = (t + (X >> 2) + (Y >> 1) * 3) % 24; a = top ? 15 : s < 2 ? 13 : Y % 7 === 0 && s < 9 ? 9 : 4; } else { const s = (sh[i] + t + (X >> 2)) & 15; a = s < 8 ? s * 2 : 30 - s * 2; }
        px[o] = (top ? lutH : lutT)[c * 16 + a];
      } else px[o] = (i > W && m[i - W] === EMPTY && c < STEAM ? lutH : lutT)[c * 16 + sh[i]];
    }
  }
  wake2(px, ox, oy, RW, RH, (x, y) => m[(y + oy) * W + x + ox] === EMPTY);
  // 떠다니는 먼지
  const mote = rgb(mix(T.moon, T.sky[1], .25)); for (let k = 0; k < 34; k++) { const x = ((k * 97 + tick * (.05 + k % 5 * .03) - ox * .8) % RW + RW) % RW | 0, y = ((k * 53 + Math.sin(tick * .01 + k) * 9 - tick * .04 * (T.style === 'forge' ? 6 : 1) - oy * .8) % RH + RH) % RH | 0; if (m[(y + oy) * W + x + ox] === EMPTY) px[y * RW + x] = mote; }
}
