'use strict';
// ---------- 함정: 산 것이 지나가면 무는 도시의 장치 ----------
// jaw 처형 덫(가운데 판을 밟으면 물고 다시 벌어진다), lance 침묵의 포(붉은 선을 끊으면 쏜다), blade 참수 추(쉬지 않고 흔들린다)
// 세 가지 모두 움직이기 전에 보이고 들린다. t: 덫과 포는 지난 틱(0 은 대기), 추는 흔들림의 시작
const JAW = 22, SNAP = 14, HELD = 34, GAPE = 176, AIMED = 14, RELOAD = 230, SIGHT = 125, SWING = .042;
const arrows = [];
const swingOf = t => Math.sin(t.t + stageT * SWING) * t.s, headOf = (t, a = swingOf(t), r = t.w - 5) => [t.x + Math.sin(a) * r, t.y + Math.cos(a) * r];
// 추가 지나는 자리가 비어 있는가
function arcClear(t) { for (let a = -t.s; a <= t.s + .01; a += t.s / 6) for (const r of [t.w * .35, t.w * .7, t.w + 2]) if (!airAt(t.x + Math.sin(a) * r, t.y + 1 + Math.cos(a) * r)) return false; return true; }
const rooted = t => t.kind === 'jaw' ? [3, 8, 13, 18].filter(u => SOLID[m[(t.y + 1) * W + t.x + u]]).length > 1 : t.kind === 'lance' ? !!SOLID[m[t.y * W + t.x - t.s * 3]] : [-3, 0, 3].some(u => SOLID[m[(t.y - 2) * W + t.x + u]]);
function placeTraps(th, safe) {
  const far = (x, y) => safe.every(q => Math.hypot(q.x - x, q.y - y) > 95) && rooms.every(q => Math.hypot(q.x - x, q.y - y) > 26), apart = (kind, x, y, r) => traps.every(t => t.kind !== kind || Math.hypot(t.x - x, t.y - y) >= r); let n = 0;
  for (let k = 0; k < 6000 && n < th.jaws; k++) {
    const x = 12 + rnd(W - 46), y = 20 + rnd(H - 50); if (!airAt(x, y)) continue;
    const f = floorAt(x, y); if (!far(x, f) || f - y < 10 || f > H - 10 || isLiquid(m[(f - 1) * W + x])) continue;
    let ok = true; for (let u = 0; u < JAW && ok; u++) ok = SOLID[m[f * W + x + u]] + SOLID[m[(f + 1) * W + x + u]] > 0 && !SOLID[m[(f - 3) * W + x + u]] && !SOLID[m[(f - 14) * W + x + u]];
    // 뛰어넘을 틈이 없는 굴이나, 보이지 않는 구멍 바로 아래에는 두지 않는다
    for (let u = -8; u <= JAW + 8 && ok; u += 4) { let up = 4; while (up < 85 && !SOLID[m[(f - up) * W + x + u]] && f - up > 4) up++; ok = up < 85 && up > 34; }
    if (!ok || !apart('jaw', x, f, 60)) continue;
    slab(x, x + JAW, f - 3, f, EMPTY); slab(x, x + JAW, f, f + 3, STONE); traps.push({ kind: 'jaw', x, y: f, w: JAW, t: 0 }); n++;
  }
  n = 0; for (let k = 0; k < 8000 && n < th.lances; k++) {
    const y = 20 + rnd(H - 40); let x = 12 + rnd(W - 24); const s = R() < .5 ? 1 : -1; if (!airAt(x, y) || isLiquid(m[y * W + x])) continue;
    while (x > 10 && x < W - 10 && airAt(x, y)) x -= s;
    const f = floorAt(x + s * 8, y); let len = 0; while (len < 130 && airAt(x + s * (len + 1), y)) len++;
    if (len < 45 || f - y > 26 || f - y < 5 || !far(x, y) || x < 14 || x > W - 14 || !apart('lance', x, y, 80)) continue;
    const l = s > 0 ? x - 6 : x; slab(l, l + 7, y - 4, y + 5, BRICK); traps.push({ kind: 'lance', x, y, s, t: 0 }); n++;
  }
  n = 0; for (let k = 0; k < 14000 && n < th.blades; k++) {
    const x = 40 + rnd(W - 80), y = 24 + rnd(H - 60); if (!airAt(x, y)) continue; let c = y; while (c > 8 && airAt(x, c - 1)) c--; const f = floorAt(x, y), h = f - c;
    if (h < 40 || h > 92 || f > H - 10 || isLiquid(m[(f - 1) * W + x]) || !far(x, f) || !far(x, c) || traps.some(t => Math.hypot(t.x - x, t.y - f) < 46) || !apart('blade', x, c, 90)) continue;
    const t = { kind: 'blade', x, y: c, w: Math.min(66, h - 5), s: 0, t: R() * 6.28 }; for (const s of [1, .8, .6]) { t.s = s; if (arcClear(t)) break; t.s = 0; } if (!t.s || t.w * Math.sin(t.s) < 20) continue;
    slab(x - 5, x + 6, c - 4, c, BRICK); traps.push(t); n++;
  }
}
// 덫 양옆에 뛰어오르고 내려설 자리가 있는가
const banked = t => [-13, -6, t.w + 6, t.w + 13].every(u => { let y = t.y - 9; const x = t.x + u; if (!airAt(x, y)) return false; while (y < t.y + 9 && airAt(x, y)) y++; return y < t.y + 9; });
// 땅을 다 만든 뒤에 추린다: 붙은 벽이 사라졌거나, 추가 걸리거나, 덫이 발판을 다 차지하거나, 안내하는 길이 덫 위로 뛰어내리게 하는 것
function pruneTraps() {
  const drops = t => exits.some(e => (e.way || []).some(p => p.x > t.x - 6 && p.x < t.x + t.w + 6 && t.y - p.y > 18 && t.y - p.y < 85));
  traps = traps.filter(t => !(hall.on && inHall(t.y)) && rooted(t) && (t.kind !== 'blade' || arcClear(t)) && (t.kind !== 'jaw' || banked(t) && !drops(t)));
}
const lineOf = t => { let u = 4; while (u < SIGHT && !SOLID[m[t.y * W + t.x + t.s * u]]) u++; return u; };
function stepJaw(t) {
  const box = { x: t.x + 2, y: t.y - 5 }, plate = { x: t.x + 7, y: t.y - 3 }, inside = (o, w, h) => overlap(o, w, h, box, t.w - 4, 6), on = (o, w, h) => overlap(o, w, h, plate, 8, 4);
  if (t.t > 0) {
    t.t++; if (t.t === GAPE) { t.t = 0; sfx.tick(); return; } if (t.t !== SNAP) return;
    sfx.clank(); sfx.bite(); makeNoise(9, t.x + 11, t.y, 80); for (let k = 0; k < 10; k++) toss(t.x + 11, t.y - 8, (R() - .5) * 4, -R() * 2.5, FIRE, true);
    everyone(() => { if (P.dead || !inside(P, 6, 11.5)) return; const was = P.hp; hurt(P.fell > 3.3 ? 99 : 2, 'jaw'); if (P.hp < was) { P.x = clamp(P.x, t.x + 6, t.x + t.w - 12); P.vx = 0; P.vy = -1.2; } });
    for (const s of slimes) if (inside(s, 8, 6)) s.hp = 0; for (const o of loot) if (o.mate == null && inside(o, o.k.w, o.k.h)) { o.vy = -2.2; damageLoot(o, .3 * o.k.frag); } return;
  }
  // 높은 데서 떨어지면 기다려 주지 않는다
  let fast = false, press = false; everyone(() => { if (P.dead || !inside(P, 6, 11.5)) return; if (P.fell > 1.3) fast = true; else if (on(P, 6, 11.5)) press = true; });
  if (!press) press = slimes.some(s => s.awake && on(s, 8, 6)) || loot.some(o => o.moved && on(o, o.k.w, o.k.h)); if (!fast && !press) return; t.t = fast ? SNAP - 1 : 1; if (!fast) sfx.tick();
}
function stepLance(t) {
  if (t.t > 0) {
    t.t++; if (t.t === AIMED) { arrows.push({ x: t.x + t.s * 9, y: t.y, s: t.s, t: 0 }); sfx.shoot(); makeNoise(7, t.x, t.y, 80); for (let k = 0; k < 8; k++) toss(t.x + t.s * 9, t.y, t.s * R() * 3, (R() - .5) * 2, k & 1 ? FIRE : SMOKE, true); } else if (t.t > RELOAD) { t.t = 0; sfx.tick(); } return;
  }
  const len = lineOf(t), sees = (o, w, h) => { const dx = (o.x + w / 2 - t.x) * t.s; return dx > 5 && dx - w / 2 < len && t.y >= o.y - 2 && t.y <= o.y + h + 1; };
  if (team.some(p => !p.dead && sees(p, 6, 11)) || loot.some(o => o.moved && Math.hypot(o.vx, o.vy) > .5 && sees(o, o.k.w, o.k.h)) || slimes.some(o => o.awake && sees(o, 8, 6))) { t.t = 1; sfx.ding(); }
}
function stepBlade(t) {
  const a = swingOf(t), [x, y] = headOf(t, a), v = Math.cos(t.t + stageT * SWING), dir = Math.sign(v) || 1; if (Math.abs(a) < .05 && Math.hypot(x - P.x, y - P.y) < 150 && !P.dead) sfx.slide();
  const cut = (o, w, h) => Math.hypot(clamp(x, o.x, o.x + w) - x, clamp(y, o.y, o.y + h) - y) < 5.5;
  everyone(() => { if (P.dead || P.inv || !cut(P, 6, 11)) return; const was = P.hp; hurt(2, 'blade'); if (P.hp < was) { P.vx = dir * 4; P.vy = -2.4; } });
  for (const o of [...slimes, ...bats]) if (o.awake && cut(o, 8, 6)) o.hp = 0; for (const o of loot) if (o.moved && o.mate == null && !o.hit && cut(o, o.k.w, o.k.h)) { o.vx += dir * 2.5 / o.k.mass; o.vy -= 1; damageLoot(o, .12 * o.k.frag); }
}
function stepTraps() {
  for (const e of exits) if (!e.seen && team.some(p => Math.hypot(p.x - e.x, p.y - e.y) < 125)) e.seen = true;
  for (let k = traps.length - 1; k >= 0; k--) {
    const t = traps[k]; whom(t.x, t.y); if (Math.hypot(t.x - P.x, t.y - P.y) > 300) continue; if (!rooted(t)) { traps.splice(k, 1); for (let q = 0; q < 14; q++) toss(t.x, t.y - 2, (R() - .5) * 3, -R() * 2, BRICK, true); continue; }
    if (t.kind === 'jaw') stepJaw(t); else if (t.kind === 'lance') stepLance(t); else stepBlade(t);
  }
  for (let k = arrows.length - 1; k >= 0; k--) {
    const a = arrows[k]; let dead = ++a.t > 120; whom(a.x, a.y);
    for (let q = 0; q < 6 && !dead; q++) {
      a.x += a.s; const box = { x: a.x - 2, y: a.y - 1 };
      if (SOLID[m[a.y * W + (a.x | 0)]]) { dead = true; sfx.thud(); for (let j = 0; j < 8; j++) toss(a.x - a.s * 2, a.y, -a.s * R() * 2, (R() - .5) * 3, FIRE, true); }
      else if (!P.dead && !P.inv && overlap(P, 6, 11, box, 4, 2)) { hurt(2, 'lance'); P.vx = a.s * 3; P.vy = -2; dead = true; }
      else for (const o of loot) if (overlap(o, o.k.w, o.k.h, box, 4, 2)) { o.vx += a.s * 2.5 / o.k.mass; damageLoot(o, .15 * o.k.frag); dead = true; break; }
      if (!dead) for (const o of [...slimes, ...bats]) if (overlap(o, 8, 6, box, 4, 2)) { o.hp = 0; dead = true; break; }
    }
    if (dead) arrows.splice(k, 1);
  }
  P = me;
}

// ---------- 그리기 ----------
// 턱 한 짝: 왼쪽 끝이 축이고 이가 위로 난다. 세우면 두 짝의 이가 맞물린다
bake('fang', 17, 11, 1, p => { for (const [x, y, h, a] of [[4.2, 7.4, 4.6, .2], [7.4, 7.6, 5.4, -.3], [10.6, 6.6, 5, -.9], [13.6, 4.8, 4.2, -1.3]]) p.sh(p.lg(x, y - h, x, y, '#ffffff', '#a4aec2', '#5a1a20'), `M${x - 1.4} ${y}L${x + a} ${y - h}L${x + 1.4} ${y - .5}Z`); p.sh(p.lg(0, 4, 0, 11, '#98a2b6', '#424a5c', '#10131b'), 'M.4 5.6C4.6 8.2 10.4 7.6 15.6 2.8L16.6 4.4C12 10.6 5 12 .2 9Z').ln('rgba(236,242,255,.8)', .4, 'M1.4 6.4C5.4 8.6 10.6 8 15.6 3.6').el('#141821', 2, 7.4, 1.7).el('#c08c42', 2, 7.4, .9); }, 1.3);
bake('jawbase', 24, 6, 1, p => { p.bx(p.lg(0, 0, 0, 6, '#6a748a', '#2a303e', '#0c0e14'), 0, 2, 24, 3.6, .8).ln('rgba(226,236,255,.6)', .35, 'M.8 2.3H23.2').bx('#0a0b10', 7, .9, 10, 1.8, .5).bx('#8a3a30', 7.6, 1.1, 8.8, .7, .3); for (const x of [2.4, 21.6]) p.el('#0c0e14', x, 3.9, 1).el('#c08c42', x, 3.8, .5); }, 1.3);
bake('snout', 15, 13, 1, p => { p.bx(p.lg(0, 0, 0, 13, '#5c667a', '#262c39', '#0c0e14'), 0, .6, 6, 11.8, .8).sh(p.lg(0, 2, 0, 11, '#98a2b6', '#424a5c', '#141821'), 'M4.6 1.8H9L14.4 4.6V8.4L9 11.2H4.6Z').ln('rgba(230,238,255,.75)', .4, 'M5 2.2H8.9L14 4.8').bx('#06070b', 10.6, 5.1, 4.2, 2.8, .4).ln('#c08c42', .5, 'M7 2.4V10.6').el('#0c0e14', 2.4, 2.6, .8).el('#0c0e14', 2.4, 10.4, .8).el('#8a93a8', 2.4, 2.5, .35).el('#8a93a8', 2.4, 10.3, .35); }, 1.3);
bake('cleaver', 28, 16, 1, p => { p.sh(p.lg(0, 0, 0, 14, '#5c667a', '#99a3b8', '#eef3ff'), 'M10.4 1.6H17.6L18.4 4.2C22 5 25.4 4.2 27.6 1.8C27 9.6 21.4 14.8 14 15.4C6.6 14.8 1 9.6 .4 1.8C2.6 4.2 6 5 9.6 4.2Z').ln('#ffffff', .5, 'M1.2 4.6C2.8 10.2 7.8 14.2 14 14.7C20.2 14.2 25.2 10.2 26.8 4.6').sh('rgba(150,20,28,.75)', 'M5 11C7.4 13.4 10.4 14.8 14 15.1L13 12.6L11.4 13.2L10 11.4L8.4 12Z').ln('rgba(10,12,20,.6)', .4, 'M6 6.6C8.6 9.6 11 10.6 14 10.8M22 6.6C19.4 9.6 17 10.6 14 10.8').el('#141821', 14, 5.2, 2.9).el('#1a0508', 14, 5.2, 2).el('#e2342c', 14, 5.2, 1.3).el('#ffd0b8', 13.6, 4.8, .45); }, 1.3);
bake('hinge', 14, 7, 1, p => { p.bx(p.lg(0, 0, 0, 7, '#5c667a', '#262c39', '#0c0e14'), 0, 0, 14, 3.4, .5).ln('rgba(226,236,255,.5)', .35, 'M.6 .5H13.4').sh('#3a4152', 'M3.4 3.2H10.6L9 6.6H5Z').el('#0c0e14', 7, 4.4, 1.7).el('#c08c42', 7, 4.4, .9); }, 1.3);
// 덫이 다문 정도(0 벌림, 1 다묾)와 눈의 세기
const jawShut = t => t.t < 1 ? 0 : t.t < SNAP - 2 ? -.08 * Math.sin(t.t * 1.4) : t.t < SNAP + HELD ? 1 : t.t < GAPE - 40 ? 1 - Math.min(.2, (t.t - SNAP - HELD) * .01) : (GAPE - t.t) / 40 * .8, lensOf = t => t.kind === 'blade' ? .8 : t.t < 1 ? .75 + Math.sin(tick * .08 + t.x) * .15 : t.t <= (t.kind === 'jaw' ? SNAP : AIMED) ? t.t & 2 ? 1.5 : .6 : .12;
function drawJaw(t, x, y) {
  const a = .04 + jawShut(t) * 1.26, half = s => { vg.save(); vg.translate(x + 11 + s * 2.4, y - 2.4); vg.scale(s, 1); vg.rotate(-a); lay(SPR.fang, -2, -7.4); vg.restore(); };
  half(1); half(-1); lay(SPR.jawbase, x - 1, y - 3.6); const l = lensOf(t); brush.el('#120406', x + 11, y - 1.9, 1.9).el(`rgb(${70 + l * 150 | 0},${14 + l * 46 | 0},${12 + l * 30 | 0})`, x + 11, y - 1.9, 1.25); if (l > .5) brush.el('rgba(255,216,196,.9)', x + 10.7, y - 2.2, .4);
}
function drawLance(t, x, y) {
  const l = lensOf(t), back = t.t > AIMED && t.t < AIMED + 20 ? (1 - (t.t - AIMED) / 20) * 3 : 0; vg.save(); vg.translate(x, y); vg.scale(t.s, 1);
  if (t.t <= AIMED) { const len = lineOf(t), hot = t.t > 0, v = vg.createLinearGradient(8, 0, len, 0); v.addColorStop(0, `rgba(255,64,48,${hot ? .95 : .5})`); v.addColorStop(1, `rgba(255,64,48,${hot ? .6 : .14})`); brush.bx(v, 9, hot ? -.6 : -.3, len - 9, hot ? 1.2 : .6).el(`rgba(255,90,70,${hot ? .9 : .5})`, len, 0, hot ? 1.6 : 1); }
  lay(SPR.snout, -5 - back, -6.5); if (t.t < 1 || t.t > RELOAD - 60 || t.t <= AIMED && t.t > 0) brush.sh('#e6ecf8', new Path2D(`M${11 - back} -.9L${13.6 - back} 0L${11 - back} .9Z`)); brush.el('#120406', 6.4 - back, 0, 1.8).el(`rgb(${70 + l * 150 | 0},${14 + l * 46 | 0},${12 + l * 30 | 0})`, 6.4 - back, 0, 1.15); vg.restore();
}
function drawBlade(t, x, y) {
  const a = swingOf(t), v = Math.cos(t.t + stageT * SWING) * t.s, L = t.w - 13; lay(SPR.hinge, x - 7, y - 1);
  // 지나온 자국
  if (Math.abs(v) > .25) for (let k = 3; k > 0; k--) { vg.save(); vg.globalAlpha = .13 * (4 - k) * Math.abs(v); vg.translate(x, y + 3); vg.rotate(-a + v * SWING * k * 3); vg.strokeStyle = '#cfdcf4'; vg.lineWidth = 1.4; vg.beginPath(); vg.arc(0, L - 1, 12.6, .5, 2.64); vg.stroke(); vg.restore(); }
  vg.save(); vg.translate(x, y + 3); vg.rotate(-a); brush.seg(INK, 3, 0, 0, 0, L).seg('#4a5266', 1.9, 0, 0, 0, L).seg('#a4aec2', .5, -.5, 0, -.5, L); for (let k = 10; k < L; k += 11) brush.bx('#c08c42', -1.5, k, 3, 1.3, .3); lay(SPR.cleaver, -14, L - 5); vg.restore();
}
function drawTraps(ox, oy) {
  for (const t of traps) { const x = t.x - ox, y = t.y - oy, far = t.kind === 'blade' ? 70 : 30; if (x < -far - (t.kind === 'lance' ? SIGHT : 0) || y < -far || x > VW + far + (t.kind === 'lance' ? SIGHT : 0) || y > VH + 30) continue; if (t.kind === 'jaw') drawJaw(t, x, y); else if (t.kind === 'lance') drawLance(t, x, y); else drawBlade(t, x, y); }
  for (const a of arrows) { const x = a.x - ox, y = a.y - oy + .5, s = a.s; brush.seg('rgba(255,120,80,.35)', 1.2, x - s * 24, y, x - s * 8, y).seg(INK, 2.4, x - s * 9, y, x + s * 4, y).seg('#6a748a', 1.4, x - s * 9, y, x + s * 3, y).seg('#d8e0f0', .4, x - s * 9, y - .4, x + s * 3, y - .4).sh('#eef3ff', new Path2D(`M${x + s * 8} ${y}L${x + s * 2} ${y - 2.4}L${x + s * 3.4} ${y}L${x + s * 2} ${y + 2.4}Z`)); }
}
function lightTraps(spot) { for (const t of traps) { const l = lensOf(t), [x, y] = t.kind === 'jaw' ? [t.x + 11, t.y - 5] : t.kind === 'lance' ? [t.x + t.s * 8, t.y] : headOf(t); spot(x, y, .3 + l * .75, .16 + l * .2, .16 + l * .14); } }
