'use strict';
// ---------- 사람의 몸과 움직임 ----------
// 몸 좌표: 발밑이 원점, 위가 음수, 앞이 양수. 키는 18 이고 부딪히는 몸(6 x 11)보다 크므로 천장이 낮으면 웅크린다.
// 다리는 가는 쪽, 상체와 머리는 겨누는 쪽을 따른다. 발이 땅에 닿은 동안은 몸이 나아간 만큼만 뒤로 밀려 미끄러지지 않는다.
const HIGH = 18, SHIN = 4.35, DUTY = .3, PACE = 4.9, STRIDE = PACE * 2 / DUTY, REST_AT = -2.62;
const glide1 = v => v * v * (3 - 2 * v), toward = (a, b, k) => a + (b - a) * k, frac1 = v => v - Math.floor(v);
const newRig = () => ({ t: -1, x: 0, y: 0, s: 1, cyc: 0, a: 0, seen: 0, still: 0, ready: 1, run: 0, tilt: 0, tv: 0, sink: 0, sv: 0, low: 0, kick: 0, hit: 0, ouch: false, inv: 0, vx: 0, vy: 0, ground: true, feet: [[-1.9, 0, 0], [1.9, 0, 0]], hem: 0, hv: 0, puff: 0, pv: 0, strands: null, dust: [], shades: [], slide: 0, slid: false, mark: false, homing: 0, edge: 0, look: -1, j: null });
// 두 마디 관절. 닿지 않으면 뻗은 만큼만 간다. bend 는 꺾이는 쪽
function twoBone(x, y, tx, ty, l, bend) {
  let dx = tx - x, dy = ty - y, d = Math.hypot(dx, dy) || .01; const max = l * 1.985; if (d > max) { dx *= max / d; dy *= max / d; d = max; }
  const h = Math.sqrt(Math.max(0, l * l - d * d / 4)) * bend; return [[x + dx / 2 + dy / d * h, y + dy / 2 - dx / d * h], [x + dx, y + dy]];
}
// 달리는 발 하나. 딛기, 차고 오르기, 앞으로 뻗기
function stride(ph, back) {
  if (ph < DUTY) { const u = ph / DUTY; return [PACE * (1 - 2 * u), 0, back ? .1 : u < .2 ? -.35 * (1 - u * 5) : u > .6 ? (u - .6) * 1.7 : 0]; }
  const u = (ph - DUTY) / (1 - DUTY), k = glide1(u), up = Math.sin(Math.PI * Math.pow(u, .8)); return [PACE * (2 * k - 1) - up * (back ? 0 : 1.1), -up * (back ? 2.2 : 4.8 - u * 2), back ? .15 : toward(.8, -.4, k) + up * .7];
}
// 머리 위로 빈 높이만큼만 선다
function headroom() { if (P.bare || !P.ground || mode === 'win') return 0; for (let k = 1; k <= HIGH - 11; k++) if (hits(P.x, P.y - k, 6, 11)) return HIGH - 10 - k; return 0; }
function stepRig(r) {
  const f = P.face, { ax, ay } = aim(), side = Math.abs(ax) < .12 ? Math.abs(ax) + .12 : ax * f, want = clamp(Math.atan2(ay, side), -1.5, 1.5), v = P.vx * f, back = v < -.25;
  if (Math.hypot(P.x - r.x, P.y - r.y) > 40) { dropShades(r); r.strands = null; r.vx = P.vx; r.vy = P.vy; r.ground = P.ground; } r.x = P.x; r.y = P.y;
  r.s = clamp(r.s + clamp(f - r.s, -.5, .5), -1, 1);
  // 겨누는 쪽이 한동안 그대로면 무기를 어깨에 걸친다
  const busy = P.in.dig || P.held || P.grind > 0 || P.gaze; if (busy || Math.abs(want - r.seen) > .05) { r.still = 0; r.seen = want; } else r.still++; const hold = busy || r.still < (touch.on && P === me ? 24 : 80); r.ready = toward(r.ready, P.climb || P.bare ? 0 : hold ? 1 : 0, hold ? .4 : .13); r.a += (want - r.a) * .45;
  r.run = toward(r.run, P.ground ? Math.min(1, Math.abs(P.vx) / 1.05) : 0, .3); if (P.ground) r.cyc += v / (back ? STRIDE * .8 : STRIDE); else r.cyc += .004;
  // 가속하면 앞으로 쏠리고 멈추면 뒤로 버틴다. 다치면 젖혀진다
  const acc = (P.vx - r.vx) * f, dig = P.in.dig && !P.jam ? 1 : 0; if (P.inv > r.inv + 30 && !P.roll && P.inv > 66 && P.inv < 90) { r.tv -= .2; r.sv += .5; r.hit = 6; r.ouch = true; } if (P.inv <= 12) r.ouch = false; r.inv = P.inv; if (r.hit > 0) r.hit--;
  const tilt = P.climb ? .1 : P.ground ? clamp(v * (back ? .08 : .2) + acc * .6, -.36, .46) + dig * .16 * Math.cos(r.a) : clamp(v * .1 - P.vy * .03, -.3, .4); r.tv = (r.tv + (tilt + r.a * .2 * r.ready - r.tilt) * .15) * .66; r.tilt += r.tv;
  // 떨어진 만큼 무릎이 접히고 튀어 오를 때 늘어난다
  if (P.ground && !r.ground) r.sv += clamp(r.vy * .34, 0, 1.7); if (!P.ground && r.ground && P.vy < -1) r.sv -= .55; r.low = toward(r.low, headroom(), .4); r.sv = (r.sv + (dig * .5 * (P.ground ? 1 : 0) - r.sink) * .2) * .7; r.sink = clamp(r.sink + r.sv, -1, 3.4); r.kick = toward(r.kick, dig ? .5 + Math.sin(tick * 2.1) * .5 : 0, .5);
  const calm = P.ground ? 1 - r.run : 0, set = (n, x, y, a, k) => { const q = r.feet[n]; q[0] = toward(q[0], x, k); q[1] = toward(q[1], y, k); q[2] = toward(q[2], a, k); };
  for (const n of [0, 1]) {
    if (P.climb) { set(n, .8 + n * .5, -1.4 - n * 2.2 - Math.sin(P.climb.t * .3 + n * 3) * .5, .6, .4); continue; }
    if (!P.ground) { const u = clamp((P.vy + 1.6) / 3.6, 0, 1); set(n, n ? toward(3, 2.2, u) : toward(-3.6, -2, u), n ? toward(-4.4, -1.2, u) : toward(-1.1, 0, u), n ? toward(.35, .15, u) : toward(1, .5, u), .32); continue; }
    const [x, y, a] = stride(frac1(r.cyc + n * .5), back), wide = dig ? 3.1 : 1.8; set(n, toward(n ? wide : -wide, x, r.run), y * r.run, a * r.run, r.run > .3 ? .8 : .3);
  }
  r.hv = (r.hv + (clamp(-v * .9 - acc * 2, -2.4, 2.4) - r.hem) * .13) * .8; r.hem += r.hv; r.pv = (r.pv + (P.ground ? Math.min(.35, Math.abs(P.vx) * .2) : clamp(P.vy * .5, -.5, 1.7) - r.puff) * .16) * .76; r.puff = clamp(r.puff + r.pv - r.puff * .06, -.7, 2);
  dusty(r, acc); stepShades(r); r.vx = P.vx; r.vy = P.vy; r.ground = P.ground; pose(r); sway(r);
}
// 내려앉을 때, 급히 멈추거나 돌아설 때, 힘껏 디딜 때 발밑에서 먼지가 인다
function dusty(r, acc) {
  for (let k = r.dust.length - 1; k >= 0; k--) { const d = r.dust[k]; d.x += d.vx; d.y -= .05; d.vx *= .9; if (++d.t > d.n) r.dust.splice(k, 1); } if (P.bare || !P.ground || r.dust.length > 14) return; const puff = (dx, vx, z) => r.dust.push({ x: P.x + 3 + dx, y: P.y + 10.6, vx, z, t: 0, n: 15 + z * 4 });
  if (!r.ground && r.vy > 1.4) for (const e of [-1, 1]) for (let k = 0; k < 2; k++) puff(e * 2, e * (.5 + k * .45), 1 + Math.min(1, r.vy * .2)); else if (Math.abs(r.vx) > 1 && Math.abs(P.vx - r.vx) > .24) puff(Math.sign(r.vx) * 3, r.vx * .3, 1.1); else if (Math.abs(P.vx) > 1.1 && Math.floor(r.cyc * 2) !== r.foot) { r.foot = Math.floor(r.cyc * 2); puff(-Math.sign(P.vx) * 3, -P.vx * .15, .7); }
}
// 지금 상태에서 관절 자리를 정한다
function pose(r) {
  const breath = Math.sin(tick * .045 + P.n * 2), ph = frac1(r.cyc) * 2, bob = Math.cos((ph - DUTY) * 6.2832) * .85 * r.run, q = r.slide, low = r.low, hip = [r.run * .3 - r.sink * .25 - low * .12, -8.45 + r.sink + bob + low * .5 + (1 - r.run) * (breath * .07 - .6)]; let tilt = r.tilt + low * .11;
  // 위상 이동: 낮게 몸을 던진 채 미끄러지고 무기는 뒤로 끌린다
  const ahead = P.tuck * P.face > 0; if (q) { hip[0] = toward(hip[0], -.4, q); hip[1] = toward(hip[1], -6.7 + low * .2, q); tilt = toward(tilt, (ahead ? .6 : .3) + low * .07, q); }
  const legs = [0, 1].map(n => { const to = n ? [5, 0, 0] : [-6, -.5, .8], F = q ? r.feet[n].map((v, i) => toward(v, to[i], q)) : r.feet[n], h = [hip[0] + (n ? -.5 : .5), hip[1] + .2], [k, a] = twoBone(h[0], h[1], F[0] - Math.sin(F[2]) * .8, F[1] - Math.cos(F[2]) * .85, SHIN, 1); return { h, k, a, r: F[2] }; });
  const up = 4.9 - low * .05 + breath * .06, c = Math.cos(tilt), s = Math.sin(tilt), on = (x, y) => [hip[0] + x * c - y * s, hip[1] + x * s + y * c], chest = on(0, -up), look = r.ready * r.a, glance = !P.bare && r.still > 260 ? Math.sin(r.still * .017) * .22 : 0, nod = tilt * .35 + clamp(look, -1, 1) * .5 + glance, neck = on(.25, -up - .5);
  // 무기: 겨눌 때는 두 손으로 잡아 끝이 실제로 파는 곳을 향하고, 쉴 때는 어깨에 걸친다
  const k = glide1(r.ready) * (1 - q), aimed1 = [chest[0] + .5 - Math.cos(r.a) * r.kick, chest[1] + 2.4 - Math.sin(r.a) * r.kick], T = [Math.cos(r.a) * 17, -6 + Math.sin(r.a) * 17], real = Math.atan2(T[1] - aimed1[1], T[0] - aimed1[0]), restAt = [chest[0] + 2, chest[1] + 2.7 + breath * .12 + bob * .35], wa = toward(REST_AT - tilt * .3 + r.sv * .1 + Math.sin(tick * .045) * .015 + bob * .04, real, k), wx = toward(restAt[0], aimed1[0], k), wy = toward(restAt[1], aimed1[1], k) - Math.sin(k * 3.14) * .8, W1 = [wx, wy, wa], hold = u => [wx + Math.cos(wa) * u, wy + Math.sin(wa) * u];
  const sh = [on(1.05, -up + .55), on(-1, -up + .55)], swing = Math.sin(r.cyc * 6.2832) * r.run, free = P.climb ? [chest[0] + 2.7, chest[1] - 1.6] : P.ground ? [sh[1][0] + 1 + swing * 3.1 - r.tilt * 2, sh[1][1] + 5 - Math.abs(swing) * 1.6 + breath * .08] : [sh[1][0] - 1.6, sh[1][1] + 3 - clamp(P.vy, -1, 2.4)], back2 = hold(-1.5), near = [toward(free[0], back2[0], k), toward(free[1], back2[1], k)], far = hold(toward(.9, 2.6, k));
  const arm = (p, q) => { const [e, h] = twoBone(p[0], p[1], q[0], q[1], 3.05, -1); return { s: p, e, h }; };
  r.j = { hip, chest, tilt, up, neck, nod, legs, arms: [arm(sh[0], far), arm(sh[1], near)], w: W1, grip: k, on, hem: r.hem, puff: r.puff, run: r.run, c: {} };
}
// 천과 머리카락: 매단 점들을 세상 좌표로 흔든다
function sway(r) {
  const L = garb(P.look), j = r.j, X = P.x + 3, Y = P.y + 11, s = (r.s < 0 ? -1 : 1) * Math.max(.5, Math.abs(r.s)); if (r.look !== P.look) { r.look = P.look; r.strands = null; }
  const fresh = !r.strands; if (fresh) r.strands = {}; for (const id in L.cloth) {
    const [spot, n, len, dx, dy, stiff, weight = .16] = L.cloth[id], a = spot(j), ax = X + a[0] * s, ay = Y + a[1], S = r.strands[id] || (r.strands[id] = Array.from({ length: n }, (_, k) => ({ x: ax + dx * len * k * s, y: ay + dy * len * k, px: ax + dx * len * k * s, py: ay + dy * len * k })));
    S.forEach((q, k) => { if (!k) return; const vx = (q.x - q.px) * .84, vy = (q.y - q.py) * .84; q.px = q.x; q.py = q.y; q.x += vx + Math.sin(tick * .045 + k * .8 + P.n) * .014 * k + (ax + dx * len * k * s - q.x) * stiff; q.y += vy + weight + (ay + dy * len * k - q.y) * stiff; });
    for (let pass = 0; pass < 3; pass++) { S[0].x = ax; S[0].y = ay; for (let k = 1; k < n; k++) { const p = S[k - 1], q = S[k], D = Math.hypot(q.x - p.x, q.y - p.y) || .01, u = (D - len) / D; if (k > 1) { q.x -= (q.x - p.x) * u * .5; q.y -= (q.y - p.y) * u * .5; p.x += (q.x - p.x) * u * .5; p.y += (q.y - p.y) * u * .5; } else { q.x -= (q.x - p.x) * u; q.y -= (q.y - p.y) * u; } const front = (q.x - ax) * Math.sign(s) - .28 * k; if (front > 0) q.x -= front * Math.sign(s) * .6; if (P.ground && !P.body && q.y > Y - .3) { q.y = Y - .3; q.px = toward(q.px, q.x, .5); } } }
    j.c[id] = S.map(q => [(q.x - X) / s, q.y - Y]);
  }
}
const rigOf = p => p.rig || (p.rig = newRig());
function drawPlayer(ox, oy) {
  const r = rigOf(P); if (r.t !== tick || !r.j) { const n = r.t < 0 || !r.j ? 1 : clamp(tick - r.t, 1, 4); r.t = tick; for (let k = 0; k < n; k++) stepRig(r); }
  const j = r.j, x = P.x + 3 - ox, y = P.y + 11 - oy, s = (r.s < 0 ? -1 : 1) * Math.max(.5, Math.abs(r.s)), L = garb(P.look), tip = [x + (j.w[0] + Math.cos(j.w[2]) * 14) * s, y + j.w[1] + Math.sin(j.w[2]) * 14];
  for (const d of r.dust) { const u = d.t / d.n; brush.el(`rgba(196,186,170,${.34 * (1 - u)})`, d.x - ox, d.y - oy - u, d.z * (.8 + u * 1.7), d.z * (.6 + u)); }
  if (P.held) { // 줄: 모퉁이에 걸렸을 때는 지나온 길을 따라 휜다
    const way = [tip, ...towLine(P).map(q => [q.x - ox, q.y - oy]).reverse(), [P.held.x + P.held.k.w / 2 - ox, P.held.y + P.held.k.h / 2 - oy]], from1 = [0]; for (let k = 1; k < way.length; k++) from1.push(from1[k - 1] + Math.hypot(way[k][0] - way[k - 1][0], way[k][1] - way[k - 1][1])); const all = from1[from1.length - 1] || 1;
    for (const [c, w, z] of [['rgba(196,170,116,.3)', 2.2, 0], ['#d8bb7c', .7, 0], ['#fff4d8', .3, 1.6]]) { vg.strokeStyle = c; vg.lineWidth = w; vg.beginPath(); for (let k = 0, n = 1; k <= all; k += 2) { while (n < way.length - 1 && from1[n] < k) n++; const [a, b] = way[n - 1], [e, f] = way[n], l = Math.hypot(e - a, f - b) || 1, u = (k - from1[n - 1]) / l, v = Math.sin(k * .5 - tick * .5 + z) * 1.5 * Math.sin(k / all * 3.14); vg.lineTo(a + (e - a) * u - (f - b) / l * v, b + (f - b) * u + (e - a) / l * v); } vg.stroke(); }
  }
  if (P.jet) { const n = 3 + R() * 3, a = j.on(-2, -1.6); vg.save(); vg.translate(x + a[0] * s, y + a[1]); brush.sh('#c8602c', new Path2D(`M-1.4 0L0 ${n + 2}L1.4 0Z`)).sh('#ffe2a0', new Path2D(`M-.7 0L0 ${n}L.7 0Z`)); vg.restore(); }
  drawShades(r, ox, oy);
  if (P.in.dig && !P.jam && !P.roll && !P.bare) resonate(tip, Math.atan2(Math.sin(j.w[2]), Math.cos(j.w[2]) * (s < 0 ? -1 : 1)), P.beam && P.beam.on);
  const was = vg.globalAlpha; if (r.ouch && tick % 8 < 3) vg.globalAlpha = was * .35;
  cast(x - FIG_X, y - FIG_Y, FIG_W, FIG_H, 0, (q, c) => { c.translate(FIG_X, FIG_Y); drawBody(q, c, L, j, P.bare ? null : P, r.s); }, { hit: r.hit > 2, line: 1.05, soft: .2, lay: (c, w, h) => layBody(r, c, w, h) }); vg.globalAlpha = was;
}
// 랜스 끝에서 번지는 떨림. 무언가를 부수는 동안 넓고 짙다
function resonate([x, y], a, biting) {
  const dyed = curses.has('hunger') ? '255,110,90' : '206,222,250'; for (let k = 0; k < 3; k++) { const u = (tick * .07 + k / 3) % 1, R1 = 2 + u * (biting ? 11 : 6); vg.strokeStyle = `rgba(${dyed},${(1 - u) * (biting ? .5 : .24)})`; vg.lineWidth = .9 - u * .6; vg.beginPath(); vg.arc(x - Math.cos(a) * 4, y - Math.sin(a) * 4, 4 + R1, a - .75, a + .75); vg.stroke(); }
}
// 등에 단 장비를 먼저 그리고 그 앞에 입체로 그린 몸을 얹는다
function drawBody(q, c, L, j, p, s) {
  if (p) { c.save(); c.scale(s < 0 ? -1 : 1, 1); c.translate(j.hip[0], j.hip[1]); c.rotate(j.tilt); trinkets(q, p); c.restore(); } const m = c.getTransform(), res = Math.min(24, Math.max(4, Math.hypot(m.a, m.b))), body = sculpted(LOOKS.indexOf(L), j, s, res, p);
  if (body) c.drawImage(body, 0, 0, FIG_W * res, FIG_H * res, -FIG_X, -FIG_Y, FIG_W, FIG_H); else plain(q, L, j, s < 0 ? -1 : 1);
}
// 등과 허리에 다는 장비. 허리 등불은 늘 있다
function trinkets(q, p) {
  if (kit.move === 'jet') for (const y of [-3.4, -1.6]) q.bx(INK, -3.8, y - .2, 2.7, 1.8, .4).bx(q.lg(-3.6, 0, -1.2, 0, '#6b758a', '#1a1e29'), -3.6, y, 2.3, 1.4, .3).bx(COPPER, -3, y + .1, .5, 1.2, .1);
  if (has('wings')) { const w = p.jet && tick & 4 ? -2 : 0; q.sh('#3c3448', new Path2D(`M-1 -4C-4 ${-7 + w} -8 ${-8 + w} -11 ${-6 + w}C-9 ${-5 + w} -9 -4 -8.6 ${-2.6 + w}C-6.6 -3.6 -5.4 -3 -5 ${-1.2 + w}C-3.6 -2.6 -2 -2.4 -1 -2Z`)).ln('#8a7c98', .3, new Path2D(`M-1 -3.6L-10 ${-6 + w}M-1.4 -3L-8 ${-3 + w}`)); }
}
