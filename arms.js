'use strict';
// ---------- 도시의 무기 ----------
// 상인의 눈: 허쉬의 상인들이 도둑을 지지던 눈. 여섯 번 뜨면 감긴다. 뜰 때마다 도시를 깨운다
// 메아리 축전기: 내가 낸 소리를 삼켜 두었다가 한꺼번에 돌려준다. 다 차야 열리고, 열고 나면 다시 채운다
const EYE_SHOTS = 6, EYE_AIM = 20, EYE_FIRE = 13, echoes = [];
Object.assign(SLOT, { lens: 'tool', echo: 'tool' }); Object.assign(PRICE, { lens: 640, echo: 420 }); Object.assign(GOODS, { lens: '상인의 눈', echo: '메아리 축전기' });
const freshLoad = id => id === 'lens' ? { n: EYE_SHOTS, hue: Math.min(5, stage - 1) } : id === 'echo' ? { n: 0 } : null;
function dropTool(id, x, y, load) { addGood(id, x, y, 0); loot[loot.length - 1].load = load || freshLoad(id); }
const pickTool = () => { const l = (depth === 1 ? ['clock', 'echo'] : ['clock', 'echo', 'lens']).filter(id => id !== kit.tool); return l[rnd(l.length)]; };
function useTool(gx, gy, ax, ay) {
  if (kit.tool === 'clock') return throwClock(gx, gy, ax, ay); const L = kit.load; if (!L) return;
  if (kit.tool === 'lens') { if (P.gaze) return; P.gaze = { t: 0, a: Math.atan2(ay, ax), hue: L.hue, hit: new Set(), rays: [] }; sfx.charge(EYE_AIM / 60); return; }
  if (L.n < 100) { sfx.no(); return; } L.n = 0; echoes.push({ x: gx + ax * 8, y: gy + ay * 8, vx: ax * 4.4 + P.vx * .3, vy: ay * 4.4 - .3, t: 0, by: P }); P.vx -= ax * 1.6; sfx.jump(); sfx.gem();
}
// 병을 들고 있으면 곁에서 난 소리의 일부가 병으로 들어간다
function bottle(v, x, y, lock) {
  const L = kit.load; if (role === 'guest' || kit.tool !== 'echo' || !L || lock || L.n >= 100 || !team.some(p => !p.dead && Math.hypot(p.x - x, p.y - y) < 44)) return v;
  L.n = Math.min(100, L.n + v * 1.3); if (L.n >= 100) { sfx.chime(); pop(P.x + 3, P.y - 8, '●', '#8ff5ff', true); ring({ x: P.x + 3, y: P.y + 5, r: 30, t: 0, c: '#8ff5ff' }); } return v * .6;
}

// ---------- 상인의 눈 ----------
const inBox = (x, y, o, w, h) => x > o.x && x < o.x + w && y > o.y && y < o.y + h;
function eyeRay(x, y, a, live) {
  const r = castRay({ x: x - 9, y: y - 4 }, a, 1, live && depth ? 1 : 0, live), len = Math.hypot(r.x1 - x, r.y1 - y); r.a = a;
  for (const o of bosses()) { const body = o.on && !o.dying && !o.dive && o.state !== 'full' && titanBody(o); if (body) for (let n = 0; n < len; n += 2) if (inBox(x + Math.cos(a) * n, y + Math.sin(a) * n, body, body.w, body.h)) { r.x1 = x + Math.cos(a) * n; r.y1 = y + Math.sin(a) * n; r.boss = o; return r; } } return r;
}
function burnAlong(r, hit, back) {
  const once = o => { if (hit.has(o)) return false; hit.add(o); return true; };
  for (const q of [...slimes, ...bats]) if (toRay(r, q.x + 4, q.y + 3) < 7) { q.hp -= 60; q.hit = 6; q.awake = true; }
  for (const q of loot) if (!q.keep && q !== P.held && toRay(r, q.x + q.k.w / 2, q.y + q.k.h / 2) < 6 && once(q)) damageLoot(q, .2);
  for (const q of gims) if (q.kind === 'watch' && !q.dead && toRay(r, q.x, q.y) < 9) breakWatch(q);
  for (const o of palms) if (o.on && Math.min(toRay(r, o.x, o.y), toRay(r, gripAt(o).x, gripAt(o).y)) < PALM + 4 && once(o)) hitPalm(o, 55);
  if (shop.on && keeper.state !== 'dead' && toRay(r, keeper.x + 9, keeper.y + 8) < 11 && once(keeper)) hitKeeper(80);
  if (r.boss && once(r.boss)) batter(r.boss, 36, false, r.x1, r.y1);
  if (back) everyone(() => { if (!P.dead && !P.inv && toRay(r, P.x + 3, P.y + 5) < 5) { hurt(1, 'beam'); P.vy = -1.8; } });
}
function stepGaze() {
  const G = P.gaze; if (!G) return; if (P.dead) { P.gaze = null; return; }
  const { gx, gy, ax, ay } = aim(), to = Math.atan2(ay, ax), turn = G.t < EYE_AIM ? .4 : .05; G.a += Math.atan2(Math.sin(to - G.a), Math.cos(to - G.a)) * turn; G.t++; const c = Math.cos(G.a), s = Math.sin(G.a), x = gx + c * 5, y = gy - 4 + s * 5;
  if (G.t <= EYE_AIM) {
    G.rays = [eyeRay(x, y, G.a, false)]; const a = R() * 6.283, d = 14 + R() * 12; if (depth) toss(x + Math.cos(a) * d, y + Math.sin(a) * d, -Math.cos(a) * 1.6, -Math.sin(a) * 1.6, GEM, true);
    if (G.t === EYE_AIM) { kit.load.n--; sfx.laser(.34); sfx.boom(9); P.shake = Math.max(P.shake, 8); P.flash = .22; P.vx -= c * 2.6; P.vy -= s * 1.4; stop = 3; makeNoise(42, x, y, 70); wake(x, y, 230); cue({ t: 20, x, y, zoom: 1.07 }); } return;
  }
  const who = P, r = eyeRay(x, y, G.a, true); G.rays = [r]; if (depth) burnAlong(r, G.hit);
  // 갑옷은 거울처럼 빛을 튕겨 낸다
  if (r.boss === smith && smith.phase === 1) { const b = eyeRay2(r.x1 - c * 3, r.y1, Math.atan2(s - .55, -c)); G.rays.push(b); if (depth) burnAlong(b, G.hit, true); P = who; if (tick % 3 === 0) sfx.block(); }
  for (let k = 0; k < 3; k++) toss(r.x1, r.y1, -c * R() * 3 + (R() - .5) * 2, -R() * 3, FIRE, true); P.shake = Math.max(P.shake, 3);
  if (G.t > EYE_AIM + EYE_FIRE) { P.gaze = null; if (kit.tool === 'lens' && kit.load && kit.load.n <= 0) { kit.tool = ''; kit.load = null; sfx.shatter(); for (let k = 0; k < 26; k++) toss(gx, gy - 4, (R() - .5) * 3, -R() * 3, GLASS, true); } }
}
const eyeRay2 = (x, y, a) => Object.assign(castRay({ x: x - 9, y: y - 4 }, a, 1, depth ? 1 : 0, true), { a });

// ---------- 메아리 ----------
function release(x, y) {
  // 공명 코어는 메아리를 키우고, 든 사람에게는 닿지 않게 한다
  const core = has('cracker'), r = core ? 30 : 21; stop = 7; sfx.boom(20); sfx.toll(); makeNoise(46, x, y, 110); wake(x, y, 260); for (let k = 0; k < 4; k++) ring({ x, y, r: 34 + k * 34, t: -k * 4, c: k & 1 ? '#ffffff' : '#8ff5ff' });
  cue({ t: 34, x, y, zoom: 1.16, slow: 2, dark: .55 });
  if (depth) for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) { const d = Math.hypot(u, v), X = x + u | 0, Y = y + v | 0; if (d > r - R() * 3 || X < 4 || Y < 4 || X > W - 5 || Y > H - 5) continue; const i = Y * W + X, c = m[i]; if (!SOLID[c] || c === BEDROCK || inShop(X, Y)) continue; if (c === GOLD || c === GEM || R() < .16) toss(X, Y, u / r * 4 + (R() - .5), v / r * 4 - 1.5, c, c !== GOLD && c !== GEM); put(i, EMPTY); }
  crumbs(x, y, r + 3, 900);
  const push = (o, w, h, far, f) => { const dx = o.x + w / 2 - x, dy = o.y + h / 2 - y, d = Math.hypot(dx, dy) || 1, k = 1 - d / far; if (k <= 0) return; o.vx += dx / d * k * 6; o.vy += dy / d * k * 4 - k * 2.4; f(k); };
  for (const s of slimes) push(s, 8, 6, 62, k => { s.hp -= 90 * k; s.hit = 8; s.awake = true; if (s.beetle) s.flip = 260; }); for (const b of bats) push(b, 7, 5, 70, k => { b.hp -= 80 * k; });
  for (const t of loot) push(t, t.k.w, t.k.h, 46, k => { if (!t.keep) damageLoot(t, k * .28); });
  everyone(() => { P.shake = Math.max(P.shake, clamp(13 - Math.hypot(P.x - x, P.y - y) / 22, 0, 13)); if (!P.dead) push(P, 6, 11, 40, k => { if (k > .3 && !P.inv && !core) hurt(1, 'echo'); }); });
  for (const o of palmHit(x, y, 34)) hitPalm(o, 70); if (shop.on && keeper.state !== 'dead' && Math.hypot(keeper.x + 9 - x, keeper.y + 8 - y) < 44) hitKeeper(90);
  for (const o of bosses()) { const b = o.on && !o.dying && o.state !== 'full' && titanBody(o); if (b && overlap({ x: x - 22, y: y - 22 }, 44, 44, b, b.w, b.h)) batter(o, 52, true, x, y); }
}
function stepEchoes() {
  for (let k = echoes.length - 1; k >= 0; k--) {
    const e = echoes[k]; let hit = ++e.t > 95; e.vy += .06; for (let n = 0; n < 3 && !hit; n++) { e.x += e.vx / 3; e.y += e.vy / 3; hit = e.x < 6 || e.y < 6 || e.x > W - 7 || e.y > H - 7 || !!SOLID[m[(e.y | 0) * W + (e.x | 0)]] || slimes.some(s => inBox(e.x, e.y, { x: s.x - 2, y: s.y - 2 }, 12, 10)) || [smith, solen].some(o => o.on && !o.dying && !o.dive && inBox(e.x, e.y, titanBody(o), titanBody(o).w, titanBody(o).h)); }
    // 아귀는 소리째 삼킨다. 배 속에서 울리는 동안 더듬는 손이 찾아온다
    if (foe.on && foe.state !== 'full' && !foe.dive && inBox(e.x, e.y, titanBody(foe), titanBody(foe).w, titanBody(foe).h)) { echoes.splice(k, 1); rouse(); swallow({ echo: true }); hurtFoe(34, true, e.x, e.y); continue; }
    if (tick & 1) toss(e.x, e.y, (R() - .5) * .6, (R() - .5) * .6, GEM, true); if (hit) { echoes.splice(k, 1); release(e.x, e.y); }
  }
}

function stepArms() {
  everyone(stepGaze); everyone(stepRip); stepEchoes();
  // 맨몸이 된 뒤에는 휘두르거나 던진 짐도 먹힌다
  for (const [o, b] of bosses().filter(o => o.on).map(o => [o, titanBody(o)])) if (o.on && o.state === 'awake' && !o.hit && !o.dive) for (const t of loot) { const sp = Math.hypot(t.vx, t.vy); if (t.moved && sp > 2.4 && !t.relic && !PIECE[t.name] && overlap(t, t.k.w, t.k.h, b, b.w, b.h)) { batter(o, Math.min(30, sp * t.k.mass * 2.4), false, t.x, t.y); damageLoot(t, .06 * t.k.frag); t.vx *= -.4; break; } } P = me;
}
function clearArms() { echoes.length = 0; for (const p of team) p.gaze = p.rip = null; endCue(); }

// ---------- 개발용: 로비에서 보스에게 가는 문. 앞에 놓인 무기를 들고 바로 보스에게 간다 ----------
let trial = null;
function trialDoor(y) { for (const [x, to] of [[684, 4], [734, 2], [584, 7]]) exits.push({ x, y, to, trial: true, quiet: false, seen: true, way: [], at: 0, far: 1e9 }); dropTool('lens', 446, y, { n: EYE_SHOTS, hue: 0 }); dropTool('echo', 506, y, { n: 100 }); }
function placeTrial() {
  const e = exits[0], s = e.x > W / 2 ? -1 : 1; for (const p of team) { let x = e.x + s * 250; for (let k = 0; k < 60 && hits(x + p.n * 8, hall.floor - 12, 6, 11); k++) x -= s * 3; Object.assign(p, { x: x + p.n * 8, y: hall.floor - 12, face: -s }); }
  cam.x = clamp(me.x - VW / 2, 0, W - VW - 2); cam.y = clamp(me.y - VH / 2, 0, H - VH - 2); addLoot('coffer', me.x + s * 14, hall.floor);
}

// ---------- 그림 ----------
bake('lens', 9, 9, 1, p => p.el(p.lg(0, 0, 9, 9, '#8791a6', '#3a4152', '#10131b'), 4.5, 4.5, 4.4).el('#07080c', 4.5, 4.5, 3.4).el(p.rg(4.2, 4.2, 3.2, '#fff4d0', '#f0a040', '#5a2408'), 4.5, 4.5, 2.8).el('#1a0a04', 4.5, 4.5, .7, 2.2).el('rgba(255,250,236,.95)', 3.3, 3.2, .6).ln('#c08c42', .6, 'M.4 4.5H1.4M7.6 4.5H8.6M4.5 .3V1.2M4.5 7.8V8.7'));
bake('echo', 9, 11, 1, p => p.bx(p.lg(0, 0, 9, 0, '#8791a6', '#3a4152', '#10131b'), 1.4, .2, 6.2, 2.6, .5).bx(p.lg(1, 0, 8, 0, '#a8e4ee', '#2c7c90', '#0a2430'), 1.8, 2.6, 5.4, 6.2, .4).ln('#e6ffff', .5, 'M2.4 5.8Q3.1 3.8 3.8 5.8T5.2 5.8T6.6 5.8').ln('rgba(255,255,255,.7)', .4, 'M2.5 3.4V4.6').bx(p.lg(0, 0, 9, 0, '#8791a6', '#3a4152', '#10131b'), 1, 8.6, 7, 2.2, .5).ln('#141821', .6, 'M1.6 2.8V8.6M7.4 2.8V8.6').bx('#c08c42', 3.6, .8, 1.8, .7, .2).el('#8fe0f0', 4.5, 9.7, .5));
function drawArms(ox, oy) {
  const p = brush; for (const e of echoes) { const x = e.x - ox, y = e.y - oy; for (let k = 0; k < 3; k++) { const r = 4 + (e.t * .8 + k * 4) % 12; vg.globalAlpha = 1 - r / 17; vg.strokeStyle = '#8ff5ff'; vg.lineWidth = .9; vg.beginPath(); vg.arc(x, y, r, 0, 7); vg.stroke(); } vg.globalAlpha = 1; p.el('#e8ffff', x, y, 3).el('#ffffff', x, y, 1.6); }
}
// 빛줄기와 메아리의 빛은 어둠 위에 얹는다
function drawGlare(sx, sy) {
  const at = (x, y) => [(x - cam.x) * sx, (y - cam.y) * sy], line = (r, c, w) => { const [a, b] = at(r.x0, r.y0), [u, v] = at(r.x1, r.y1); g.strokeStyle = c; g.lineWidth = w * sx; g.beginPath(); g.moveTo(a, b); g.lineTo(u, v); g.stroke(); }, glow = (x, y, r, c, a) => { const [X, Y] = at(x, y), v = g.createRadialGradient(X, Y, 0, X, Y, r * sx); v.addColorStop(0, `rgba(255,255,255,${a})`); v.addColorStop(.3, css(c, a * .6)); v.addColorStop(1, css(c, 0)); g.fillStyle = v; g.fillRect(X - r * sx, Y - r * sx, r * 2 * sx, r * 2 * sx); };
  g.save(); g.lineCap = 'round';
  if (foe.on && foe.phase > 1 && foe.state === 'awake') { // 등불이 꺼진 홀: 내 등불 둘레와 투구의 빛만 보인다
    const [X, Y] = at(P.x + 3, P.y + 4), v = g.createRadialGradient(X, Y, 60 * sx, X, Y, 230 * sx); v.addColorStop(0, 'rgba(2,6,12,0)'); v.addColorStop(1, `rgba(2,6,12,${foe.phase > 2 ? .12 : .42})`); g.fillStyle = v; g.fillRect(0, 0, cv.width, cv.height); g.globalCompositeOperation = 'lighter'; if (!foe.dive) if (foe.rig) { const F = LEVIATHAN.frame(foe.rig.p, foe.phase); glow(foe.x + TW / 2 + foe.face * TALL * (F.nx + 7), foe.y + TH + TALL * (F.ny - 3), 15, foe.phase > 2 ? [255, 190, 90] : [255, 80, 80], .4); } g.globalCompositeOperation = 'source-over';
  }
  for (const p of team) { const G = p.gaze; if (!G) continue; const c = KEEPERS[G.hue].color, k = G.t / EYE_AIM; for (const r of G.rays) {
    if (G.t <= EYE_AIM) { g.setLineDash([sx * 3, sx * 3]); g.lineDashOffset = -tick * sx; line(r, css(c, .25 + k * .6), .5 + k * .5); g.setLineDash([]); g.globalCompositeOperation = 'lighter'; glow(r.x0, r.y0, 5 + k * 20, c, .35 + k * .6); g.globalCompositeOperation = 'source-over'; continue; }
    const f = Math.min(1, (EYE_AIM + EYE_FIRE + 1 - G.t) / 6), w = (5 + Math.sin(tick * 1.7)) * f; g.globalCompositeOperation = 'lighter'; line(r, css(c, .16), w * 4.4); line(r, css(c, .45), w * 2.2); g.globalCompositeOperation = 'source-over'; line(r, css(c), w * 1.2); line(r, '#fff', w * .62); g.globalCompositeOperation = 'lighter'; glow(r.x0, r.y0, 30 * f, c, .9); glow(r.x1, r.y1, 34 * f, c, .9); g.globalCompositeOperation = 'source-over';
  } }
  g.globalCompositeOperation = 'lighter'; for (const e of echoes) glow(e.x, e.y, 34, [110, 235, 255], .7); if (smith.on && smith.dying) glow(smith.x + TW / 2, smith.y + 14, 30 + (1 - smith.dying / DYING) * 80, [255, 150, 60], .4 + (1 - smith.dying / DYING) * .6); g.restore();
}
function lightArms(spot) {
  for (const p of team) if (p.gaze) { const c = KEEPERS[p.gaze.hue].color.map(v => v / 130); for (const r of p.gaze.rays) for (let k = 0; k <= 12; k++) if (p.gaze.t > EYE_AIM || !k) spot(r.x0 + (r.x1 - r.x0) * k / 12, r.y0 + (r.y1 - r.y0) * k / 12, ...c); }
  for (const e of echoes) spot(e.x, e.y, .7, 1.6, 1.8); if (solen.on && !solen.dive) { const [x, y] = [solen.x + TW / 2, solen.y + TH - 90], k = solen.state === 'sleep' ? .55 : solen.phase > 2 ? .9 : 1.25; for (const u of [-70, 0, 70]) spot(x + u, y - Math.abs(u) * .3, 1.9 * k, (solen.phase > 2 ? .9 : 1.5) * k, (solen.phase > 2 ? .45 : 1) * k); } for (const o of bosses()) { const v = gap(o); if (v) spot(v.x, v.y, ...(v.id === 'ironheart' || v.id === 'haloheart' ? [1.9, .7, .25] : [.6, 1.1, 1.2])); }
}
// 남은 눈금이나 병에 찬 소리
function drawLoad(x, Y, u) {
  const L = kit.load; if (!L) return; if (kit.tool === 'lens') for (let k = 0; k < EYE_SHOTS; k++) { g.beginPath(); g.arc(x + (3.6 + k * 4.2) * u, Y + 33 * u, 1.7 * u, 0, 7); g.fillStyle = k < L.n ? '#96ff78' : 'rgba(255,255,255,.18)'; g.fill(); }
  else if (kit.tool === 'echo') { g.fillStyle = 'rgba(13,10,22,.8)'; g.fillRect(x, Y + 31 * u, 28 * u, 4 * u); g.fillStyle = L.n >= 100 && tick & 8 ? '#fff' : '#8ff5ff'; g.fillRect(x, Y + 31 * u, 28 * u * L.n / 100, 4 * u); }
}
