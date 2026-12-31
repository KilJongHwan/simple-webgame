'use strict';
// ---------- 해골 기사를 입체로 그린다 ----------
// 조각한 몸(bodies.js)을 뼈대(rig.js)의 관절에 붙이고, 망토와 허리 천은 매번 새로 펼쳐 빛을 비춘 뒤 평면 그림으로 넘긴다.
// 여기서는 위가 양수, z 가 보는 쪽이다
const FIG_W = 60, FIG_H = 54, FIG_X = 30, FIG_Y = 38;
// 재질: 색, 쇠, 거칠기, 스스로 내는 빛, 가장자리의 결. 순서는 model/sculpt.js 의 M 과 같다
const STUFF = [
  ['#d8caa8', 0, .7, 0, .4], ['#09080c', 0, 1, 0, 0], ['#7d828f', 1, .4, 0, .8], ['#282b36', 1, .5, 0, .75], ['#84652f', 1, .5, 0, .5], ['#ff6a24', 0, 1, 1, 0], ['#7a1620', 0, 1, 0, .2], ['#2e2320', 0, .75, 0, .3],
  ['#2a2c36', 1, .7, 0, .35], ['#f3d9ce', 0, .7, 0, 0], ['#d3cede', 0, .35, 0, .2], ['#1c1925', 0, .85, 0, .3], ['#e9e3ec', 0, .9, 0, .15], ['#8e2033', 0, .65, 0, .4], ['#5a3a2a', 0, .5, 0, .4], ['#1d1a25', 0, .25, 0, .5]
];
const FIG_VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 d;
uniform mat4 M; uniform vec3 lo, size; uniform float mirror, swell, push;
uniform vec4 tone[16], feel[16]; out vec3 N, L; out vec2 S; out vec4 T, F; out float W;
void main() { L = p * size + lo; vec3 q = (M * vec4(L, 1.)).xyz; int kind = int(d.x * 255. + .5); T = tone[kind]; F = feel[kind]; W = float(kind == 0); N = normalize(mat3(M) * n); q += N * swell; N.x *= mirror; q.x *= mirror; S = d.yz; gl_Position = vec4((q.x + ${FIG_X}.) / ${FIG_W}. * 2. - 1., (q.y + ${FIG_H - FIG_Y}.) / ${FIG_H}. * 2. - 1., -q.z / 24. + push, 1.); }`;
const FIG_FS = `#version 300 es
precision highp float; in vec3 N, L; in vec2 S; in vec4 T, F; in float W; uniform float drill, ink, heat, edge; uniform vec3 blade; out vec4 o;
float h3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float no(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + 1.), f.x), f.y), f.z); }
void main() {
  if (ink > 0.) { o = vec4(.035, .028, .06, 1.); return; }
  vec3 n = normalize(N), c = T.rgb; if (n.z < 0.) { n = -n; if (F.w > 0.) c *= .55; } float ao = S.x, cv = S.y, metal = T.a, rough = F.x;
  if (drill * blade.x > 0.) c = mix(c, blade, .6);
  float g = no(L * 2.3) * .6 + no(L * 7.) * .4, worn = smoothstep(.56, .8, cv + (g - .5) * .22) * F.z, pit = smoothstep(.47, .28, cv);
  c = mix(c, vec3(.42, .33, .22), W * (smoothstep(.45, .8, g) * .35 + pit * .45));
  c *= mix(1., .82 + g * .36, metal * .8 + .2); c = mix(c, c * 1.7 + vec3(.1, .095, .085) * metal, worn); c *= 1. - pit * .4;
  vec3 k = normalize(vec3(-.5, .72, .62)), v = vec3(0., 0., 1.); float w = dot(n, k), sh = mix(smoothstep(-.35, .85, w), smoothstep(-.04, .12, w) * .55 + smoothstep(.5, .62, w) * .45, .5) * mix(.35, 1., ao);
  vec3 cool = vec3(.2, .23, .36), warm = vec3(1.18, 1.05, .88), light = mix(cool * (.75 + .45 * n.y) * mix(.3, 1., ao), warm, sh); vec3 q = c * light;
  vec3 r = reflect(-v, n); float sky = smoothstep(-.25, .75, r.y - r.x * .25), bar = smoothstep(.62, .92, dot(r, k)); q = mix(q, c * (mix(.2, 1.12, sky) * mix(.4, 1., ao) * warm + bar * mix(2., .5, rough)), metal * .72);
  q += (1. - metal) * pow(max(dot(normalize(k + v), n), 0.), mix(70., 8., rough)) * (1. - rough) * .55 * ao; float rim = pow(1. - max(n.z, 0.), 2.6) * smoothstep(-.1, .8, n.x * .75 + n.y * .5) * ao; q += rim * mix(c, vec3(.55, .66, .9), .6) * .75;
  q += F.y * vec3(1.2, .5, .16); if (drill * heat > 0.) q += heat * vec3(1.1, .3, .06) * smoothstep(1., 10., L.x); if (drill * edge > 0.) q += edge * vec3(.5, .4, .2);
  o = vec4(pow(max(q, 0.), vec3(.88)), 1.);
}`;
const rgb1 = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16) / 255);
// ---------- 자리 잡기 ----------
const mul4 = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const frame3 = (o, x, y, z) => new Float32Array([...x, 0, ...y, 0, ...z, 0, ...o, 1]), swing4 = a => frame3([0, 0, 0], [Math.cos(a), Math.sin(a), 0], [-Math.sin(a), Math.cos(a), 0], [0, 0, 1]), spin4 = a => frame3([0, 0, 0], [Math.cos(a), 0, Math.sin(a)], [0, 1, 0], [-Math.sin(a), 0, Math.cos(a)]), move4 = (x, y, z) => frame3([x, y, z], [1, 0, 0], [0, 1, 0], [0, 0, 1]), roll4 = a => frame3([0, 0, 0], [1, 0, 0], [0, Math.cos(a), Math.sin(a)], [0, -Math.sin(a), Math.cos(a)]);
const put4 = (m, x, y, z) => [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]];
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit3 = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
// a 에서 b 로 뻗은 뼈. 부위는 아래로 len 만큼 뻗게 조각되어 있다
function bone4(a, b, len, yaw) { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || .01, y = d.map(v => -v / l), f = [Math.cos(yaw), 0, Math.sin(yaw)], k = f[0] * y[0] + f[2] * y[2], x = unit3(f.map((v, i) => v - k * y[i])), z = cross3(x, y), s = l / len; return frame3(a, x, y.map(v => v * s), z); }
// ---------- 펼치는 천 ----------
const weave = { v: new Float32Array(9 * 9000), q: new Uint16Array(60000), n: 0, m: 0 };
function unfurl(nu, nv, kind, at, loop = false) {
  const { v, q } = weave, o = weave.n, W1 = nu + 1, P1 = []; if (o + W1 * (nv + 1) > 9000) return; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P1.push(at(i / nu, j / nv));
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = P1[j * W1 + i], a = P1[j * W1 + (i ? i - 1 : loop ? nu - 1 : 0)], b = P1[j * W1 + (i < nu ? i + 1 : loop ? 1 : nu)], c = P1[Math.max(0, j - 1) * W1 + i], d = P1[Math.min(nv, j + 1) * W1 + i], n = unit3(cross3([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [d[0] - c[0], d[1] - c[1], d[2] - c[2]])), k = (o + j * W1 + i) * 9; v[k] = p[0]; v[k + 1] = p[1]; v[k + 2] = p[2]; v[k + 3] = n[0]; v[k + 4] = n[1]; v[k + 5] = n[2]; v[k + 6] = kind / 255; v[k + 7] = p[3] ?? 1; v[k + 8] = p[4] ?? .5; }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * W1 + i; q[weave.m++] = a; q[weave.m++] = a + 1; q[weave.m++] = a + W1; q[weave.m++] = a + 1; q[weave.m++] = a + W1 + 1; q[weave.m++] = a + W1; } weave.n += W1 * (nv + 1);
}
const along = (S, u) => { const k = Math.min(S.length - 1.001, u * (S.length - 1)), i = k | 0, f = k - i; return [S[i][0] + (S[i + 1][0] - S[i][0]) * f, S[i][1] + (S[i + 1][1] - S[i][1]) * f]; };
// ---------- 그리기 ----------
let studio = null, studioDead = false;
function openStudio() {
  if (studio || studioDead) return studio; const cv3 = document.createElement('canvas'), G = cv3.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true }); if (!G) { studioDead = true; return null; }
  cv3.addEventListener('webglcontextlost', e => { e.preventDefault(); studio = null; }); const pr = G.createProgram(); for (const [t, s] of [[G.VERTEX_SHADER, FIG_VS], [G.FRAGMENT_SHADER, FIG_FS]]) { const h = G.createShader(t); G.shaderSource(h, s); G.compileShader(h); G.attachShader(pr, h); } G.linkProgram(pr); if (!G.getProgramParameter(pr, G.LINK_STATUS)) { console.error('statue', pr && G.getProgramInfoLog(pr), ...G.getAttachedShaders(pr).map(h => G.getShaderInfoLog(h))); studioDead = true; return null; }
  G.useProgram(pr); const U = {}; for (const n of ['M', 'lo', 'size', 'mirror', 'swell', 'push', 'tone', 'feel', 'ink', 'heat', 'edge', 'blade', 'drill']) U[n] = G.getUniformLocation(pr, n); U.cape = G.getUniformLocation(pr, 'tone[6]'); G.uniform4fv(U.tone, STUFF.flatMap(m => [...rgb1(m[0]), m[1]])); G.uniform4fv(U.feel, STUFF.flatMap((m, k) => [m[2], m[3], m[4], k === 6 || k === 11 || k === 12 || k === 13 ? 1 : 0]));
  const raw = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), load = (t, b, h = G.STATIC_DRAW) => { const x = G.createBuffer(); G.bindBuffer(t, x); G.bufferData(t, b, h); return x; }, mesh = {};
  for (const n in BODIES) { const [lo, hi, v, q] = BODIES[n], a = G.createVertexArray(), idx = raw(q); G.bindVertexArray(a); load(G.ARRAY_BUFFER, raw(v)); G.vertexAttribPointer(0, 3, G.UNSIGNED_SHORT, true, 12, 0); G.vertexAttribPointer(1, 3, G.BYTE, true, 12, 6); G.vertexAttribPointer(2, 3, G.UNSIGNED_BYTE, true, 12, 9); for (const k of [0, 1, 2]) G.enableVertexAttribArray(k); load(G.ELEMENT_ARRAY_BUFFER, idx); mesh[n] = { a, n: idx.length / 2, lo, size: hi.map((h, i) => h - lo[i]) }; }
  const a = G.createVertexArray(); G.bindVertexArray(a); const vb = load(G.ARRAY_BUFFER, weave.v.byteLength, G.DYNAMIC_DRAW), ib = load(G.ELEMENT_ARRAY_BUFFER, weave.q.byteLength, G.DYNAMIC_DRAW); [0, 12, 24].forEach((o, k) => { G.vertexAttribPointer(k, 3, G.FLOAT, false, 36, o); G.enableVertexAttribArray(k); });
  G.enable(G.DEPTH_TEST); G.clearColor(0, 0, 0, 0); return studio = { cv: cv3, G, U, mesh, cloth: { a, vb, ib } };
}
// 랜스의 날. 켜면 벌어져 떨리고, 과열되면 활짝 열려 열을 뿜는다. 저주받은 날은 가만히 있지 못한다
function lance4(p, m, add) {
  const on = p && p.in.dig && !p.jam, wild = p && curses.has('hunger'), shiver = on ? Math.sin(tick * 2.3) * .035 : 0, open = (p && p.jam > 0 ? .1 + Math.min(1, p.jam / 40) * .2 : on ? .085 : .012) + (p ? Math.max(0, p.heat - 60) * .0012 : 0);
  for (const s of [1, -1]) { const a = open + shiver * s + (wild ? Math.sin(tick * .17 + s) * .05 + .04 : 0); add('kBladeBit', mul4(m, mul4(move4(4.1 + (on ? Math.sin(tick * 2.9 + s) * .14 : 0), s * .62, 0), mul4(swing4(a * s), frame3([0, 0, 0], [1, 0, 0], [0, s, 0], [0, 0, 1])))), s < 0); }
  add('kCoreBit', mul4(m, mul4(move4(4.2, 0, 0), roll4(on ? tick * .5 : tick * .02)))); if (p && kit.drill && !wild) add('kSpikeBit', mul4(m, move4(3.4 + (on ? Math.sin(tick * 3.1) * .3 : 0), 0, 0)));
}
// 한 사람을 그려 그림판을 돌려준다. s 는 보는 쪽(-1~1), 돌아서는 동안에는 몸이 앞을 지나 돈다
function sculpted(look, j, s, res, p) {
  const st = openStudio(); if (!st) return null; const { cv: cv3, G, U, mesh, cloth } = st, w = Math.ceil(FIG_W * res), h = Math.ceil(FIG_H * res); if (cv3.width < w || cv3.height < h) { cv3.width = Math.max(w, cv3.width); cv3.height = Math.max(h, cv3.height); }
  const turn1 = Math.min(1, Math.abs(s)), yaw = 1.5 + (BUILD.yaw - 1.5) * turn1, squash = .4 + .6 * turn1, at = (q, z) => [q[0] * squash, -q[1], z], list = [], add = (n, m, flip = false) => list.push([n, m, flip]); weave.n = weave.m = 0;
  const hipM = mul4(move4(j.hip[0] * squash, -j.hip[1], 0), mul4(swing4(-j.tilt), spin4(yaw))), neckM = mul4(move4(j.neck[0] * squash, -j.neck[1], 0), mul4(swing4(-j.nod), spin4(yaw + BUILD.gaze))), k = j.grip, wz = -1.9 + k * 3.9;
  const legs = j.legs.map((g1, n) => { const z = n ? BUILD.hip : -BUILD.hip, a = at(g1.h, z), b = at(g1.k, z * 1.12), c = at(g1.a, z * 1.05); return { a, b, c, r: -g1.r }; }), arms = j.arms.map((A, n) => { const z = n ? BUILD.wide : -BUILD.wide, held = n ? k : 1, a = at(A.s, z), c = at(A.h, n ? 2.5 + (wz + .25 - 2.5) * held : wz - .1), b = at(A.e, n ? (a[2] + c[2]) / 2 + .7 : (a[2] + c[2]) / 2 - .5); return { a, b, c }; });
  add('kTorso', mul4(hipM, new Float32Array([BUILD.bulk, 0, 0, 0, 0, 1, 0, 0, 0, 0, BUILD.bulk, 0, 0, 0, 0, 1]))); add('kHead', neckM);
  legs.forEach(g1 => { add('kThigh', bone4(g1.a, g1.b, SHIN, yaw)); add('kShin', bone4(g1.b, g1.c, SHIN, yaw)); add('kFoot', mul4(move4(...g1.c), mul4(swing4(g1.r), spin4(yaw * .8)))); });
  arms.forEach((A, n) => { const m = bone4(A.a, A.b, 3.05, yaw), f = n ? m : mul4(m, frame3([0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, -1])), tiltS = mul4(move4(...A.a), mul4(swing4(-j.tilt + (Math.atan2(A.b[0] - A.a[0], A.a[1] - A.b[1])) * .35), mul4(spin4(yaw), n ? move4(0, 0, 0) : frame3([0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, -1])))); add('kShoulder', tiltS, !n); add('kUpper', f, !n); const e = bone4(A.b, A.c, 3.05, yaw); add('kFore', n ? e : mul4(e, frame3([0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, -1])), !n); });
  if (!(p && p.roll > 0)) { const a = -j.w[2], m = mul4(move4(j.w[0] * squash, -j.w[1], wz), swing4(a)); add('kHaft', m); lance4(p, m, add); }
  BUILD.dress({ j, hipM, neckM, yaw, legs, squash, add });
  G.viewport(0, cv3.height - h, w, h); G.enable(G.SCISSOR_TEST); G.scissor(0, cv3.height - h, w, h); G.clear(G.COLOR_BUFFER_BIT | G.DEPTH_BUFFER_BIT);
  G.uniform1f(U.mirror, s < 0 ? -1 : 1); G.uniform4f(U.cape, ...rgb1(LOOKS[look].cape), 0); G.uniform1f(U.heat, p ? Math.max(0, p.heat - 25) / 75 : 0); G.uniform1f(U.edge, p && p.edge > 0 ? .6 + Math.sin(tick * .6) * .4 : 0); G.uniform3fv(U.blade, p && curses.has('hunger') ? [.62, .12, .14] : p && kit.drill ? [.8, .85, .95] : [0, 0, 0]);
  G.bindVertexArray(cloth.a); if (weave.n) { G.bindBuffer(G.ARRAY_BUFFER, cloth.vb); G.bufferSubData(G.ARRAY_BUFFER, 0, weave.v, 0, weave.n * 9); G.bindBuffer(G.ELEMENT_ARRAY_BUFFER, cloth.ib); G.bufferSubData(G.ELEMENT_ARRAY_BUFFER, 0, weave.q, 0, weave.m); }
  const one = frame3([0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]), draw = hull => { for (const [n, m, flip] of list) { const q = mesh[n]; if (hull) { G.cullFace(s < 0 !== flip ? G.BACK : G.FRONT); G.uniform1f(U.swell, .08); G.uniform1f(U.push, .02); } G.uniformMatrix4fv(U.M, false, m); G.uniform3fv(U.lo, q.lo); G.uniform3fv(U.size, q.size); G.uniform1f(U.drill, n.endsWith('Bit') ? 1 : 0); G.bindVertexArray(q.a); G.drawElements(G.TRIANGLES, q.n, G.UNSIGNED_SHORT, 0); } if (weave.m && !hull) { G.uniformMatrix4fv(U.M, false, one); G.uniform3f(U.lo, 0, 0, 0); G.uniform3f(U.size, 1, 1, 1); G.uniform1f(U.drill, 0); G.bindVertexArray(cloth.a); G.drawElements(G.TRIANGLES, weave.m, G.UNSIGNED_SHORT, 0); } };
  G.uniform1f(U.swell, 0); G.uniform1f(U.push, 0); G.uniform1f(U.ink, 0); draw(); G.uniform1f(U.ink, 1); G.enable(G.CULL_FACE); draw(true); G.disable(G.CULL_FACE); return cv3;
}
// ---------- 매번 펼치는 천 ----------
const jag = Array.from({ length: 40 }, (_, k) => noise1(k * 7 + 3)), BUILD = { yaw: .72, gaze: .1, wide: 2.3, hip: 1.05, bulk: 1.12, dress({ j, hipM, yaw, legs, add }) {
    // 허리 갑옷 자락: 허벅지를 따라 들린다
    for (const [f, n] of [[.55, 1], [-.55, 0], [1.6, 1], [-1.6, 0], [2.6, 1], [-2.6, 0]]) { const g1 = legs[n], lift = Math.atan2(g1.b[0] - g1.a[0], g1.a[1] - g1.b[1]), c = Math.cos(f); add('kTasset', mul4(hipM, mul4(move4(Math.cos(f) * .95, .1, Math.sin(f) * 1), mul4(spin4(f), swing4(c > 0 ? Math.max(0, lift + j.tilt) * .8 * c + .12 : Math.max(0, -lift - j.tilt) * .7 * -c + .14))))); }
    const S = j.c.a, top = u => put4(hipM, -1.2 - .5 * (1 - u * u), j.up - .1 + (1 - Math.abs(u)) * .15, u * 2.25);
    unfurl(26, 14, 6, (u, v) => { const x = u * 2 - 1, k = Math.min(39, Math.round(u * 26)), end = 1 - (jag[k] * .22 + (k & 1 ? .1 : 0)) * 1, V = v * end, a = along(S, V), t = top(x), fold = Math.sin(x * 10 + V * 1.6 + tick * .03) * .38 * V; return [t[0] + a[0] - S[0][0] + fold * .7 - V * .35, t[1] - (a[1] - S[0][1]) - Math.abs(x) * V * .3, t[2] * (1 + V * .8) + fold * .5 - V * .3, .45 + .55 * (.5 + .5 * Math.sin(x * 10 + V * 1.6 + tick * .03)), .5]; });
    // 어깨를 덮는 해진 천
    unfurl(24, 5, 6, (u, v) => { const t = u * 6.283, k = Math.round(u * 24) % 24, l = v * (1.1 + jag[k] * .9), q = put4(hipM, Math.cos(t) * (1.2 + v * 1.05), j.up + .75 - l + Math.sin(t * 7) * .06, Math.sin(t) * (1.35 + v * 1.5)); return [...q, .55 + .45 * Math.abs(Math.sin(t * 4)), .5]; }, true);
    for (const [f, l] of [[1, 4.6], [-1, 5]]) unfurl(8, 9, 6, (u, v) => { const x = u * 2 - 1, k = Math.round(u * 8) + (f > 0 ? 3 : 14), V = v * (1 - jag[k] * .22 * v), q = put4(hipM, f * (1.35 + V * .35), -.1 - V * l, x * (.75 + V * .15)), knee = f > 0 ? Math.max(legs[0].b[0], legs[1].b[0]) * .55 : Math.min(legs[0].c[0], legs[1].c[0]) * .4; return [q[0] + (j.hem * .7 + knee * f * f) * V * V + Math.sin(x * 4 + V * 3) * .16 * V, q[1] + Math.abs(j.hem) * .2 * V, q[2] + .25 * V, .6 + .4 * Math.sin(x * 4 + V * 3), .5]; });
  } };
