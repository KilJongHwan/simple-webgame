'use strict';
// ---------- 뜯어내기: 틈이 난 보스의 몸에 줄을 걸고 버티면 그 부분이 떨어져 나와 내 짐이 된다 ----------
// need: 버텨야 하는 양. 보스가 정신을 차리면 줄이 끊기지만 벌어진 만큼은 남는다
const PIECE = { pauldron: { need: 46, c: '#cfd6ea' }, breastplate: { need: 58, c: '#ffcf8a' }, ironheart: { need: 100, c: '#ff7a3a' }, lantern: { need: 50, c: '#8ff0d8' }, deadbell: { need: 90, c: '#ffd27a' }, plume: { need: 46, c: '#fff0c8' }, pinion: { need: 54, c: '#fff0c8' }, haloheart: { need: 110, c: '#ffb070' } };
Object.assign(KIND, { pauldron: { w: 14, h: 11, v: 170, mass: 2.4, frag: .2 }, breastplate: { w: 15, h: 14, v: 300, mass: 3.6, frag: .2 }, ironheart: { w: 12, h: 13, v: 900, mass: 2.6, frag: .3 }, lantern: { w: 10, h: 12, v: 280, mass: 1.6, frag: .5 }, deadbell: { w: 13, h: 14, v: 760, mass: 3.6, frag: .3 }, plume: { w: 17, h: 9, v: 260, mass: 1.2, frag: .3 }, pinion: { w: 16, h: 10, v: 340, mass: 1.2, frag: .3 }, haloheart: { w: 13, h: 13, v: 1100, mass: 2, frag: .4 } });
const WHO = { smith: ['종을 녹인 자', '바르단', '#ff6a2a'], glutton: ['메아리를 삼킨 자', '오르구', '#5fd8c8'], solen: ['잠든 도시의 여신', '솔렌', '#f2cf86'] };
// 보스마다 뜯어내는 차례. 마지막 것이 숨통이다
const PARTS = { smith: ['pauldron', 'breastplate', 'ironheart'], glutton: ['lantern', 'deadbell'], solen: ['plume', 'pinion', 'haloheart'] }, TORN = { smith: id => smithTorn(id), glutton: id => foeTorn(id), solen: id => solenTorn(id) };
// 지금 줄을 걸 수 있는 자리
function gap(o) {
  if (!o.on || o.state !== 'awake' || o.dying) return null;
  return o.kin.gap(o) || null;
}
function gapAt() {
  const { gx, gy, ax, ay, d } = aim(), free = thumb() && !aimed(); let best = null, bestD = 24;
  for (const o of bosses()) { const s = gap(o); if (!s) continue; const dx = s.x - gx, dy = s.y - gy, far = Math.hypot(dx, dy); if (far > 125) continue; const along = dx * ax + dy * ay, near = free ? far / 5 : Math.min(Math.hypot(gx + ax * d - s.x, gy + ay * d - s.y) - 6, along > 0 ? Math.abs(dx * ay - dy * ax) : 99); if (near < bestD) { bestD = near; best = s; } }
  return best;
}
function hookOn() { if (P.rip) return true; const s = gapAt(); if (!s) return false; P.rip = { o: s.o, id: s.id, t: 0 }; sfx.grab(); sfx.block(); P.shake = Math.max(P.shake, 2); return true; }
function stepRip() {
  const r = P.rip; if (!r) return; const o = r.o, s = gap(o); if (!P.in.grab || P.dead || P.held) { P.rip = null; return; }
  const from = Math.sign(P.x + 3 - o.x - TW / 2) || 1;
  if (!s || s.id !== r.id) { P.rip = null; P.in.grab = 0; if (!o.on || o.dying) return; P.vx = -from * 4.4; P.vy = -3.4; P.inv = Math.max(P.inv, 40); P.shake = 7; sfx.roar(); sfx.crack(3); return; }
  const dx = P.x + 3 - s.x, dy = P.y + 5 - s.y, d = Math.hypot(dx, dy) || 1, need = PIECE[s.id].need, wish = P.in.r - P.in.l, hard = wish && wish === from; r.t++; r.x = s.x; r.y = s.y;
  o.k += (hard ? 1.5 : .4) * (1 + lv.power * .15); const u = Math.min(1, o.k / need); r.u = u;
  if (d > 96) { P.vx -= dx / d * Math.min(1.6, (d - 96) * .1); P.vy -= dy / d * Math.min(.6, (d - 96) * .04); } if (d > 165) { P.rip = null; sfx.no(); return; }
  P.shake = Math.max(P.shake, .6 + u * 3.4); if (r.t % Math.max(3, 11 - u * 8 | 0) === 0) { sfx.crack(3 - u * 2); toss(s.x, s.y, Math.sign(dx) * R() * 4, -R() * 3, FIRE, true); } if (hard && tick % 4 === 0) toss(P.x + 3, P.y + 10, -from * R() * 1.5, -R(), SAND, true);
  if (role === 'solo' && !cine.hold) Object.assign(cine, { t: 17, all: 40, x: (s.x + P.x + 3) / 2, y: (s.y + P.y) / 2 - 6, zoom: 1 + u * .42, slow: 1, bars: 0, name: '', dark: u * .4, on: null, film: '', band: '', end: null });
  if (o.k >= need) tear(s, from);
}
// 떨어져 나온 조각은 뜯은 사람의 손에 매달려 온다
function tear(s, from = 1) {
  const { o, id } = s, who = P.rip && P.rip.o === o ? P : null, K = KIND[id], c = PIECE[id].c; o.k = 0; addLoot(id, s.x, s.y + K.h / 2); const t = loot[loot.length - 1]; Object.assign(t, { x: s.x - K.w / 2, y: s.y - K.h / 2, vx: from * 4.6, vy: -2.6, moved: true, hit: 28, av: from * .2 });
  for (const p of team) p.rip = null; if (who) { P.held = t; P.vx = from * 3.4; P.vy = -1.8; P.inv = Math.max(P.inv, 50); }
  stop = 11; P.shake = 12; P.flash = .3; sfx.boom(18); sfx.shatter(); sfx.stomp(); for (let k = 0; k < 3; k++) ring({ x: s.x, y: s.y, r: 46 + k * 36, t: -k * 3, c: k & 1 ? '#ffffff' : c });
  for (let k = 0; k < 70; k++) { const a = R() * 6.283, v = 1.5 + R() * 5; toss(s.x, s.y, Math.cos(a) * v + from * 1.5, Math.sin(a) * v - 1.4, o === foe ? k % 3 ? WATER : GEM : k % 3 ? o.kin.grit : STONE, true); }
  cue({ t: 46, x: s.x, y: s.y, zoom: 1.5, slow: 3, dark: .45 }); TORN[o.kin.by](id);
}
// 국면이 바뀌는 장면. 세상이 멈추고, 웅크렸던 보스가 다시 일어선다
function turn(o, w, h, color, done) {
  const x = o.x + w / 2, y = o.y + h / 2; const cry = () => { everyone(() => { if (!P.dead) { heal(1); pop(P.x + 3, P.y - 6, '+', '#cf5a4e', true); } }); sfx.roar(); sfx.boom(16); everyone(() => { P.shake = 12; }); for (let k = 0; k < 4; k++) ring({ x, y, r: 60 + k * 44, t: -k * 3, c: k & 1 ? '#fff6e0' : color }); done(); };
  if (role !== 'solo') { cry(); return; } let said = false; const once = () => { if (!said) { said = true; cry(); } }; cue({ t: 104, x, y: y - 24, zoom: 1.3, hold: true, bars: .1, dark: .75, band: o.kin.by, end: once, on(at) { if (at === 14 || at === 32) { sfx.beat(1.3); me.shake = 3; } if (at === 48) once(); if (at > 48 && at < 78) me.shake = Math.max(me.shake, 4); if (at < 48 && at % 3 === 0) { const a = R() * 6.283; toss(x + Math.cos(a) * 40, y + Math.sin(a) * 30, -Math.cos(a) * 2, -Math.sin(a) * 1.6, o === foe ? GEM : o.kin.grit, true); } } });
}

// ---------- 그림 ----------
bake('pauldron', 14, 11, 2, p => { p.sh(p.rg(5, 2, 13, ...IRON), 'M.2 10.6C-.6 4.6 3 1.6 7.4 1.8C12 2 14.4 5.4 13.8 10.6Q7 7.6 .2 10.6Z'); for (const [x, y, h] of [[3.6, 3.4, 4], [7.4, 2.4, 5], [11, 4, 4]]) p.sh(p.lg(0, y - h, 0, y + 2, '#dfe5f4', '#3a3f55'), `M${x - 1.6} ${y + 1.4}L${x} ${y - h}L${x + 1.6} ${y + 1.4}Z`); p.ln('#c08a48', .7, 'M1 9.6Q7 6.4 13 9.6').ln('#ff8a30', .6, 'M4 10L5 8.6M9.4 10L8.6 8.4'); });
bake('breastplate', 15, 14, 2, p => p.sh(p.lg(0, 0, 0, 14, ...IRON), 'M.6 1L5 2.4Q7.5 3.6 10 2.4L14.4 1L13.6 9Q12 13 7.5 13.8Q3 13 1.4 9Z').sh(p.rg(7.5, 7, 5, ...MOLTEN), 'M4 5H11L10 10.4H5Z').ln('#14121c', .9, 'M5.8 5V10.4M7.5 5V10.4M9.2 5V10.4').ln('#c08a48', .7, 'M4 5H11L10 10.4H5Z').ln('rgba(210,220,240,.7)', .5, 'M1.8 2.4L2.4 8.4'));
bake('ironheart', 12, 13, 2, p => { for (const [d, w] of [['M3 3.4L2 .4', 2], ['M6 3V.2', 2.2], ['M9 3.4L10 .4', 2]]) p.ln('#14121c', w + .8, d).ln('#7a86a4', w - .4, d); p.sh(p.rg(4, 4, 12, ...IRON), 'M2 2.8H10L11.8 6.4L9.6 11.4L6 13L2.4 11.4L.2 6.4Z').el('#c08a48', 6, 7.4, 4).el('#14121c', 6, 7.4, 3.3).el(p.rg(6, 7.4, 3, ...MOLTEN), 6, 7.4, 2.9).ln('#14121c', .6, 'M6 4.4V10.4M3.4 5.9L8.6 8.9M8.6 5.9L3.4 8.9').el('#fff6cc', 6, 7.4, .9).ln('rgba(210,220,240,.6)', .5, 'M2.6 3.8L1.6 6.2'); });
bake('lantern', 10, 12, 2, p => p.ln('#4a7480', 1.1, 'M5 3Q4.4 .6 1.6 .4').el('rgba(120,255,226,.35)', 5, 7, 5).sh('#1c3744', 'M2 4.6Q5 .8 8 4.6Z').el(p.rg(4, 6, 5, '#ffffff', '#a8ffe6', '#2a8a80'), 5, 7.2, 3.6, 4).el('#ffffff', 3.8, 5.8, .9).ln('#4a7480', .5, 'M5 11.2L4.4 12'));
bake('deadbell', 13, 14, 2, p => p.ln('#5a3a18', 1.1, 'M5 1.8A1.5 1.5 0 1 1 8 1.8').sh(p.lg(0, 0, 13, 0, '#7a4e20', '#f0c870', '#b07a34', '#3c2412'), 'M.2 11.4C2.4 9 1.6 5.4 3 3.4C4.6 1.4 8.4 1.4 10 3.4C11.4 5.4 10.6 9 12.8 11.4Q6.5 13.4 .2 11.4Z').ln('#5a3a18', .5, 'M2.6 5Q6.5 6.4 10.4 5M1.6 9.8Q6.5 11.6 11.4 9.8').el('#3c2412', 6.5, 12.6, 1.6).ln('#5fc0a8', .5, 'M8.4 3.6L7.6 5.4L8.8 6.8M4 8.4L5 9.4'));
const quill = (p, x, y, r, l, c, d) => { const u = Math.cos(r), v = Math.sin(r), q = (a, b) => `${x + u * a - v * b} ${y + v * a + u * b}`; p.sh(p.lg(x, y, x + u * l, y + v * l, c, d), `M${q(0, 0)}Q${q(l * .4, -1.7)} ${q(l, -.2)}Q${q(l * .5, 1.8)} ${q(0, 0)}Z`).ln('#a87a3a', .35, `M${q(.4, 0)}L${q(l * .9, 0)}`); };
bake('plume', 17, 9, 2, p => { for (let k = 0; k < 6; k++) quill(p, 3.4 + k * .5, 3.2 + k * .2, .62 - k * .13, 9 + k * .8, '#fffdf2', k & 1 ? '#b9a98e' : '#d8c8a8'); p.sh(p.lg(0, 0, 0, 5, '#fff6da', '#8a6a3a'), 'M.6 2.2Q6 -.8 15.4 1.2L15 2.6Q7 1.8 1.4 4.8Z').el('#2a1a0c', 2, 3.2, 1.7).el('#e8c070', 2, 3.2, 1.1).el('#fff', 2, 3.2, .4); });
bake('pinion', 16, 10, 2, p => { for (let k = 0; k < 7; k++) quill(p, 3 + k * .6, 3 + k * .1, 1.2 - k * .17, 7.6 + k * .7, '#fff8e6', k & 1 ? '#a08a78' : '#cbb89a'); p.sh(p.lg(0, 0, 0, 5, '#ffefc4', '#74502a'), 'M.8 2Q6 -.6 14.4 .6L14 2Q7 1.6 1.6 4.6Z').el('#2a1a0c', 2, 3, 1.6).el('#ff9a4a', 2, 3, 1).el('#fff0d0', 2, 3, .4); });
bake('haloheart', 13, 13, 2, p => { p.el('rgba(255,120,60,.3)', 6.5, 6.5, 6.4); for (let k = 0; k < 12; k++) { const a = k * .5236, l = k & 1 ? 5.4 : 6.4; p.ln('#2a1410', 1.3, `M${6.5 + Math.cos(a) * 3.6} ${6.5 + Math.sin(a) * 3.6}L${6.5 + Math.cos(a) * l} ${6.5 + Math.sin(a) * l}`).ln('#f0c070', .6, `M${6.5 + Math.cos(a) * 3.6} ${6.5 + Math.sin(a) * 3.6}L${6.5 + Math.cos(a) * l} ${6.5 + Math.sin(a) * l}`); } p.el('#2a1410', 6.5, 6.5, 4.5).el('#e2b060', 6.5, 6.5, 4).el('#1a0c0a', 6.5, 6.5, 3.3).el(p.rg(6.5, 6.5, 3, '#fffdf0', '#ffb040', '#e8401c'), 6.5, 6.5, 2.9).el('#fffef4', 6.5, 6.5, 1.2); });
function drawRip(ox, oy) {
  for (const o of bosses()) { const s = gap(o); if (!s) continue; const x = s.x - ox, y = s.y - oy, c = PIECE[s.id].c; if (s.id === 'deadbell') lay(SPR.deadbell, x - 6.5, y - 7); if (s.id === 'ironheart' || s.id === 'haloheart') { const z = 1 + throb() * .25, k = KIND[s.id]; vg.save(); vg.translate(x, y); vg.scale(z, z); lay(SPR[s.id], -k.w / 2, -k.h / 2); vg.restore(); }
    if (team.some(p => p.rip && p.rip.o === o)) continue; const r = 9 + Math.sin(tick * .22) * 1.6; vg.strokeStyle = INK; vg.lineWidth = 2.4; for (const col of [INK, '#8ff5ff']) { vg.strokeStyle = col; vg.lineWidth = col === INK ? 2.6 : 1.2; vg.beginPath(); vg.arc(x, y, r, 0, 7); vg.stroke(); } }
  for (const p of team) { const r = p.rip; if (!r || r.x == null) continue; const x = r.x - ox, y = r.y - oy, a = p.x + 3 - ox, b = p.y + 5 - oy, u = r.u || 0, n = Math.sin(tick * 2.2) * u * 1.6, hot = css(mix([143, 245, 255], [255, 92, 60], u)); brush.seg(INK, 3.4, a, b, (a + x) / 2 + n, (b + y) / 2 - n, x, y).seg(hot, 1.6 + u, a, b, (a + x) / 2 + n, (b + y) / 2 - n, x, y).seg('#ffffff', .5, a, b, (a + x) / 2 + n, (b + y) / 2 - n, x, y).el('#ffffff', x, y, 2 + u * 2); vg.strokeStyle = hot; vg.lineWidth = 2; vg.beginPath(); vg.arc(x, y, 10, -1.57, -1.57 + 6.283 * u); vg.stroke(); }
}
// 세 칸은 세 국면이다
function bossBar(u) {
  const o = bosses().find(b => b.on && b.state === 'awake' && b.met && !b.dying); if (!o) return; const [title, name, c] = WHO[o.kin.by], parts = PARTS[o.kin.by], n1 = parts.length - 1, s = gap(o), id = s ? s.id : o.phase > 2 ? parts[n1] : parts[Math.min(o.tears | 0, n1 - 1)], k = Math.min(1, o.k / PIECE[id].need), left = o.phase === 1 ? 1 - ((n1 > 1 ? o.tears : 0) + k) / n1 : o.phase === 2 ? Math.max(0, o.hp / 100) : 1 - k;
  const w = 124 * u, gap1 = 7 * u, x = cv.width / 2 - w * 1.5 - gap1, y = cv.height - 36 * u; label(`${title}, ${name}`, cv.width / 2, y - 15 * u, 17 * u, '#fff6e6', 'center'); for (let n = 1; n < 4; n++) { const X = x + (n - 1) * (w + gap1), v = n < 4 - o.phase ? 1 : n === 4 - o.phase ? left : 0; box(X, y, w, 9 * u, 4 * u, 'rgba(9,8,14,.85)', v > 0 ? c : '#3a3440', 1.5 * u); g.fillStyle = o.hit > 0 ? '#fff' : c; if (v > 0) g.fillRect(X + 2 * u, y + 2 * u, (w - 4 * u) * v, 5 * u); }
  if (o.phase !== 2) { const W1 = w * 1.6, i = Math.min(1, o.imp / 100), X = cv.width / 2, Y = y + 14 * u; g.fillStyle = 'rgba(9,8,14,.8)'; g.fillRect(X - W1 / 2, Y, W1, 5 * u); g.fillStyle = s ? tick % 10 < 5 ? '#ffffff' : '#8ff5ff' : i > .7 ? '#fff0b0' : '#d8dcea'; g.fillRect(X - W1 / 2 * i, Y + u, W1 * i, 3 * u); }
}
