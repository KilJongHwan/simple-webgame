'use strict';
// 둘이 하기. 방을 연 쪽(host)이 게임을 모두 계산하고, 바뀐 것만 친구(guest)에게 보낸다.
// 친구는 누른 것을 보내고, 제 몸만 미리 움직여 두었다가 방장의 계산에 맞춰 조금씩 바로잡는다.
const NET_VERSION = 14, NET_APP = 'kiljonghwan-hush-cargo-v1', CHUNK = 14000, QUIET_MS = 10000;
const near2 = (a, b, r) => Math.hypot(a.x - b.x, a.y - b.y) < r, r2 = v => Math.round(v * 100) / 100;
const net = { wire: null, mate: '', code: '', host: false, heard: 0, heart: null, outSeq: 0, inSeq: 0, wait: new Map(), bits: [], stats: { out: 0, in: 0 } };
const sent = new Uint8Array(N); // 친구가 알고 있는 땅

// ---------- 줄: 순서가 지켜지는 조각 ----------
const enc = new TextEncoder(), dec = new TextDecoder();
function send(obj, bin) {
  if (!net.wire || !net.mate) return; const a = enc.encode(JSON.stringify(obj)), all = new Uint8Array(4 + a.length + (bin ? bin.length : 0));
  new DataView(all.buffer).setUint32(0, a.length); all.set(a, 4); if (bin) all.set(bin, 4 + a.length);
  for (let k = 0; k < all.length; k += CHUNK) { const part = all.subarray(k, k + CHUNK), f = new Uint8Array(6 + part.length); f[0] = 2; new DataView(f.buffer).setUint32(1, net.outSeq++); f[5] = k + CHUNK >= all.length ? 1 : 0; f.set(part, 6); net.stats.out += f.length; net.wire.send(f, net.mate); }
}
const hello = to => { const a = enc.encode(JSON.stringify({ v: NET_VERSION, host: net.host })), f = new Uint8Array(1 + a.length); f[0] = 1; f.set(a, 1); net.wire.send(f, to); };
function receive(f, from) {
  if (f[0] === 1) { meet(JSON.parse(dec.decode(f.subarray(1))), from); return; } if (f[0] !== 2 || from !== net.mate) return;
  net.heard = performance.now(); net.stats.in += f.length; net.wait.set(new DataView(f.buffer, f.byteOffset).getUint32(1), f);
  for (let q; q = net.wait.get(net.inSeq); net.inSeq++) {
    net.wait.delete(net.inSeq); net.bits.push(q.subarray(6)); if (!q[5]) continue;
    const all = new Uint8Array(net.bits.reduce((n, b) => n + b.length, 0)); let at = 0; for (const b of net.bits) { all.set(b, at); at += b.length; } net.bits = [];
    const n = new DataView(all.buffer).getUint32(0); take(JSON.parse(dec.decode(all.subarray(4, 4 + n))), all.subarray(4 + n)); if (!net.mate) return;
  }
}
// 같은 브라우저의 창 두 개로 시험할 때는 주소에 ?local=1 을 붙인다
function localWire(code, on) {
  const id = Math.random().toString(36).slice(2), ch = new BroadcastChannel('hush-cargo-' + code), known = new Set();
  ch.onmessage = ({ data: d }) => {
    if (d.to && d.to !== id) return; if (d.kind === 'bye') { if (known.delete(d.from)) on.leave(d.from); return; }
    if (d.kind === 'hi' || d.kind === 'yo') { if (d.kind === 'hi') ch.postMessage({ from: id, kind: 'yo', to: d.from }); if (!known.has(d.from)) { known.add(d.from); on.join(d.from); } return; } on.data(d.f, d.from);
  };
  const bye = () => ch.postMessage({ from: id, kind: 'bye' }); addEventListener('pagehide', bye); ch.postMessage({ from: id, kind: 'hi' });
  return { send: (f, to) => ch.postMessage({ from: id, to, f }), close: () => { removeEventListener('pagehide', bye); bye(); ch.close(); }, relays: () => 1 };
}
let library = null;
const loadLibrary = () => library || (library = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'vendor/trystero-0.27.0.js'; s.onload = ok; s.onerror = () => { library = null; no(new Error('library')); }; document.head.append(s); }));
async function peerWire(code, on) {
  await loadLibrary(); const room = Trystero.joinRoom({ appId: NET_APP, identity: 'none' }, 'room-' + code), act = room.makeAction('m');
  act.onMessage((f, c) => on.data(f instanceof Uint8Array ? f : new Uint8Array(f.buffer || f, f.byteOffset || 0, f.byteLength), c.peerId)); room.onPeerJoin(c => on.join(c.peerId)); room.onPeerLeave(c => on.leave(c.peerId));
  return { send: (f, to) => { act.send(f, { target: to }).catch(() => { /* 끊긴 상대는 onPeerLeave 가 알려 준다 */ }); }, close: () => { room.leave(); }, relays: () => Object.values(Trystero.getRelaySockets()).filter(s => s.readyState === 1).length };
}

// ---------- 만남과 헤어짐 ----------
let tries = 0;
async function joinNet(code, host) {
  quitNet(); const mine = ++tries; Object.assign(net, { code, host }); const on = { join: hello, data: receive, leave: id => { if (id === net.mate) lose(); } };
  const wire = await (/[?&]local=1\b/.test(location.search) ? localWire : peerWire)(code, on); if (mine !== tries) { wire.close(); return; } net.wire = wire;
}
function meet(hi, from) {
  if (net.mate || hi.host === net.host) return; if (hi.v !== NET_VERSION) { lobbyNote('old'); return; }
  Object.assign(net, { mate: from, heard: performance.now(), outSeq: 0, inSeq: 0, bits: [] }); net.wait.clear();
  net.heart = heartbeat(); Object.assign(own, { seq: 0, ack: 0, grab: 0, held: 0, bits: -1 }); own.past.clear(); role = net.host ? 'host' : 'guest';
  const a = person(0, net.host ? input : newHand()), b = person(1, net.host ? newHand() : input); team.splice(0, team.length, a, b); me = P = net.host ? a : b; b.look = 1; loadBest(); if (net.host) { closeLobby(); newRun(0); } else lobbyNote('ready');
}
// 창이 가려져 화면이 멈춰도 게임은 계속 흘러야 친구가 멈추지 않는다
function heartbeat() { const w = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),16)'], { type: 'text/javascript' }))); w.onmessage = () => { const t = performance.now(); if (t - prev > 90) advance(t); if (net.mate && t - net.heard > QUIET_MS) lose(); }; return w; }
function quitNet() {
  tries++; if (net.heart) net.heart.terminate(); if (net.wire) net.wire.close(); Object.assign(net, { wire: null, mate: '', heart: null });
  if (role === 'solo') return; role = 'solo'; news.length = 0; const p = person(0, input); team.splice(0, team.length, p); P = me = p; loadBest(); newRun(0);
}
function lose() {
  if (role === 'guest' || mode !== 'play') { quitNet(); openLobby('lost'); return; }
  // 친구가 나가면 남은 사람이 혼자 이어서 한다
  const gone = team[1]; if (gone.body) { const i = loot.indexOf(gone.body); if (i >= 0) loot.splice(i, 1); if (me.held === gone.body) me.held = null; } net.heart.terminate(); net.wire.close(); Object.assign(net, { wire: null, mate: '', heart: null });
  role = 'solo'; news.length = 0; team.length = 1; me.n = 0; P = me; keeper.eye = null; if (me.dead) { me.body = null; endRun(); } loadBest();
}

// ---------- 땅: 바뀐 칸만 줄여서 ----------
const buf = new Uint8Array(N * 2 + 64), run = new Uint8Array(N); let at2 = 0;
function num(v) { while (v > 127) { buf[at2++] = v & 127 | 128; v >>>= 7; } buf[at2++] = v; }
function packGround(x0, y0, x1, y1) {
  at2 = 0; let gap = 0, n = 0;
  const flush = () => { num(gap); num(n); for (let k = 0; k < n;) { const c = run[k]; let q = 1; while (k + q < n && run[k + q] === c) q++; if (q < 8) buf[at2++] = c | q << 5; else { buf[at2++] = c; num(q); } k += q; } gap = n = 0; };
  for (let y = y0; y < y1; y++) for (let i = y * W + x0, e = y * W + x1; i < e; i++) { if (sent[i] !== m[i]) { sent[i] = run[n++] = m[i]; continue; } if (n) flush(); gap++; }
  if (n) flush(); return buf.slice(0, at2);
}
function layGround([x0, y0, x1], b, whole) {
  let k = 0, i = 0; const w = x1 - x0, read = () => { let v = 0, s = 0, c; do { c = b[k++]; v |= (c & 127) << s; s += 7; } while (c > 127); return v; };
  while (k < b.length) { i += read(); let n = read(); while (n > 0) { const c = b[k++]; let q = c >> 5 || read(); n -= q; for (; q > 0; q--, i++) { const j = (y0 + (i / w | 0)) * W + x0 + i % w, old = m[j]; put(j, c & 31); if (!whole && SOLID[old] && old !== SAND && old !== POWDER && !SOLID[c & 31]) bruise(j, 2, 255); } } }
}

// ---------- 것들: 지난번과 달라진 것만 ----------
// slide: 받은 자리로 미끄러지듯 옮긴다
const THINGS = {
  s: { list: () => slimes, slide: true, keys: ['x', 'y', 'vx', 'vy', 'c', 'hit', 'sq', 'awake', 'spider', 'hang', 'beetle', 'flip', 'dir'] },
  b: { list: () => bats, slide: true, keys: ['x', 'y', 'vx', 'vy', 'awake', 'gun', 'gt', 'aim'] },
  l: { list: () => loot, slide: true, keys: ['x', 'y', 'vx', 'vy', 'ang', 'name', 'v', 'full', 'price', 'hit', 'moved', 'relic', 'keep', 'mate', 'cage'] },
  o: { list: () => bombs, slide: true, keys: ['x', 'y', 't'] },
  a: { list: () => shots, keys: ['x', 'y', 'dx', 'dy', 'l', 't'] },
  g: { list: () => gims, keys: ['kind', 'x', 'y', 'w', 'cd', 'swing', 'crack', 'a', 'see', 'red', 't', 'head', 'top', 'on', 'fall', 'dir'] },
  u: { list: () => suns, keys: ['x', 'y', 'top', 'low', 'w', 'k', 'see'] },
  t: { list: () => traps, keys: ['kind', 'x', 'y', 'w', 's', 't', 'n', 'o', 'a', 'up', 'z'] },
  e: { list: () => exits, keys: ['seen'], fixed: true },
  k: { list: () => [keeper], slide: true, fixed: true, keys: ['x', 'y', 'state', 't', 'hp', 'hit', 'gun', 'gt', 'aim', 'dir', 'lock', 'see', 'alert', 'rays'] },
  w: { list: () => palms, slide: true, fixed: true, keys: ['x', 'y', 'on', 'a', 'flee', 'hit', 'seg', 'act', 't', 'shut'] },
  q: { list: () => [raid], fixed: true, keys: ['lock', 'heat', 'wake'] },
  c: { list: () => [cycle], fixed: true, keys: ['t', 'on', 'warn', 'k'] },
  f: { list: () => [foe], slide: true, fixed: true, keys: ['x', 'y', 'vx', 'on', 'state', 'phase', 'hp', 'k', 'met', 'ground', 'face', 'tears', 'kneel', 'dying', 'hit', 'stun', 'walk', 'act', 'at', 'stuck', 'goal', 'floor', 'imp', 'next', 'wind', 'gut', 'dive', 'linked'] },
  m: { list: () => [smith], slide: true, fixed: true, keys: ['x', 'y', 'vx', 'on', 'state', 'phase', 'hp', 'k', 'met', 'ground', 'face', 'tears', 'kneel', 'dying', 'hit', 'stun', 'walk', 'act', 'at', 'stuck', 'goal', 'floor', 'imp', 'next', 'wind', 'linked', 'broke'] },
  y: { list: () => [solen], slide: true, fixed: true, keys: ['x', 'y', 'vx', 'on', 'state', 'phase', 'hp', 'k', 'met', 'ground', 'face', 'tears', 'kneel', 'dying', 'hit', 'stun', 'act', 'at', 'stuck', 'goal', 'floor', 'imp', 'next', 'wind', 'dive', 'lull', 'gave', 'song', 'linked'] },
  n: { list: () => [warden], slide: true, fixed: true, keys: ['x', 'y', 'on', 't', 'face'] },
  v: { list: () => waves, slide: true, keys: ['x', 'y', 's', 'c', 'by', 't', 'all', 'r', 'tall', 'v', 'disc'] },
  j: { list: () => jets, slide: true, keys: ['x', 'y', 't', 'by', 'fire'] },
  d: { list: () => bolts, slide: true, keys: ['x', 'y', 'vx', 'vy', 't', 'by'] },
  h: { list: () => echoes, slide: true, keys: ['x', 'y', 't'] },
  r: { list: () => [altar], fixed: true, keys: ['on', 'x', 'y', 'glow'] },
  i: { list: () => [kit], fixed: true, keys: ['move', 'tool', 'load', 'drill', 'spare', 'out'] },
  p: { list: () => [engine], fixed: true, keys: ['s', 't'] },
  z: { list: () => [kiln], fixed: true, keys: ['on', 'x', 'y', 'k', 't'] }
};
const BODY = ['x', 'y', 'vx', 'vy', 'hp', 'ground', 'dead', 'face', 'step', 'inv', 'fuel', 'jet', 'air', 'burn', 'grind', 'heat', 'jam', 'shake', 'flash', 'seen', 'look', 'roll', 'tuck', 'edge', 'rest'];
let uid = 0; const idOf = o => o ? o.id || (o.id = ++uid) : 0;
const small = v => typeof v === 'number' ? r2(v) : v == null ? 0 : Array.isArray(v) ? v.map(small) : typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, q]) => [k, Math.round(q * 10) / 10])) : v;

// ---------- 방장 ----------
const out = { n: 0, ack: 0, last: {}, relics: '', toss: [], view: [0, 0, 350, 200], seq: 0, age: 0, grab: 0, ready: false };
const theirView = () => { const [x, y, w, h] = out.view; return [Math.max(3, x - 70), Math.max(2, y - 70), Math.min(W - 3, x + w + 70), Math.min(H - 3, y + h + 70)]; };
function tellToss(x, y, vx, vy, c, dust) { const [a, b, w, h] = out.view; if (out.toss.length < 1500 && x > a - 40 && x < a + w + 40 && y > b - 40 && y < b + h + 40) out.toss.push(x | 0, y | 0, Math.round(vx * 10), Math.round(vy * 10), c + (dust ? 32 : 0)); }
function sendStage() {
  if (!net.mate) return; news.length = out.toss.length = 0; out.last = {}; out.relics = ''; out.n = out.ack = 0; sent.fill(255); const q = team[1]; out.view = [clamp(q.x - 175 | 0, 0, W - 352), clamp(q.y - 100 | 0, 0, H - 202), 350, 200]; for (const k in q.in) if (k !== 'mx' && k !== 'my') q.in[k] = 0;
  send({ stage: { stage, depth, hall: hall.on, form, mood, trail, runFrom, start, shop, lamps, decor, exits: exits.map(e => ({ x: e.x, y: e.y, to: e.to, quiet: e.quiet, seen: e.seen, way: e.way.flatMap(p => [p.x, p.y]) })) } }, packGround(0, 0, W, H));
}
function hearGuest() { out.age++; if (tick & 1) tellGuest(); }
function tellGuest() {
  if (out.n - out.ack > 11) return; // 줄이 밀리면 기다린다. 다음에 한꺼번에 보내면 된다
  if (mode === 'over') { send({ n: ++out.n, over: 1, sum: total, by: killer }); return; } // 되감는 동안의 세상은 보내지 않는다
  const things = {}; for (const kind in THINGS) {
    const T = THINGS[kind], was = out.last[kind] || (out.last[kind] = new Map()), add = [], live = new Set();
    T.list().forEach((o, n) => { const id = T.fixed ? n : idOf(o), v = T.keys.map(k => small(o[k])), s = JSON.stringify(v); live.add(id); if (was.get(id) !== s) { was.set(id, s); add.push([id, ...v]); } });
    const gone = []; for (const id of was.keys()) if (!live.has(id)) { was.delete(id); gone.push(id); } if (add.length || gone.length) things[kind] = [add, gone];
  }
  const men = team.map(p => { P = p; const { ax, ay, d } = aim(); return [...BODY.map(k => small(p[k])), idOf(p.held), idOf(p.body), r2(ax), r2(ay), Math.round(d), p.beam ? [Math.round(p.beam.x), Math.round(p.beam.y), p.beam.on ? 1 : 0, p.beam.hard ? 1 : 0] : 0, p.in.dig ? 1 : 0, p.gaze ? [p.gaze.t, p.gaze.hue, ...p.gaze.rays.map(r => [r.x0, r.y0, r.x1, r.y1].map(Math.round))] : 0, p.rip && p.rip.x != null ? [bosses().indexOf(p.rip.o), r2(p.rip.x), r2(p.rip.y), r2(p.rip.u || 0)] : 0, p.hook && p !== team[1] ? [p.hook.x, p.hook.y] : 0]; }); P = me;
  const [x, y, w, h] = out.view, area = [Math.max(0, x - 50), Math.max(0, y - 50), Math.min(W, x + w + 50), Math.min(H, y + h + 50)], have = [...relics].join() + '|' + [...curses].join(), msg = { n: ++out.n, a: out.seq, age: out.age, area, men, things, now: [mode, stageT, runT, money, total, bombCount, r2(noise), killer, keeper.eye ? keeper.eye.n : -1, wanted] };
  if (have !== out.relics) msg.relics = out.relics = have; if (news.length) msg.news = news.splice(0); if (out.toss.length) msg.toss = out.toss.splice(0); send(msg, packGround(...area));
}
function hear(q) {
  const p = team[1], fin = v => Number.isFinite(v) ? v : 0;
  if (q.tap && q.tap in p.tap) { p.tap[q.tap] = 8; return; } if (q.again) { if (listName() === 'over') again(); return; } if (!q.i) return;
  const [seq, bits, ax, ay, d, grab, cx, cy, vw, vh, ack] = q.i.map(fin), a = p.in; out.seq = seq; out.age = 0; if (ack <= out.n) out.ack = Math.max(out.ack, ack); ['l', 'r', 'u', 'dig', 'use', 't', 'on', 'tool'].forEach((k, n) => { a[k] = bits >> n & 1; });
  const L = Math.hypot(ax, ay) || 1; a.ax = ax / L; a.ay = ay / L; a.d = clamp(d, 0, 400); if (!grab) a.grab = 0; else if (grab !== out.grab) a.grab = 1; out.grab = grab;
  out.view = [clamp(cx | 0, 0, W - 2), clamp(cy | 0, 0, H - 2), clamp(vw | 0, 100, 480), clamp(vh | 0, 100, 440)];
}
// 소리는 그 일이 일어난 사람 둘레에서만 들린다
const LOOP = ['start', 'song', 'level', 'frame', 'danger', 'clank', 'slide', 'ding', 'hoist']; for (const k in sfx) if (!LOOP.includes(k)) {
  const f = sfx[k], hum1 = k === 'motor' || k === 'hiss'; sfx[k] = (...a) => { if (role !== 'host') return f(...a); const q = team[1], close = near2(P, me === P ? q : me, 230); if (!hum1 && (P === q ? k !== 'jump' && k !== 'phase' : close)) news.push(['s', k, ...a]); if (P === me || close) return f(...a); };
}

// ---------- 친구 ----------
const own = { seq: 0, ack: 0, grab: 0, held: 0, bits: -1, past: new Map() };
function take(q, bin) { if (role === 'host') hear(q); else if (q.stage) enter(q.stage, bin); else if (q.n) follow2(q, bin); }
function knock(k) { send({ tap: k }); }
function askAgain() { if (modeT > 25) send({ again: 1 }); }
function enter(s, bin) {
  ({ stage, depth, form, mood, runFrom } = s); trail.splice(0, trail.length, ...s.trail); Object.assign(start, s.start); Object.assign(shop, s.shop); lamps.splice(0, lamps.length, ...s.lamps); decor.splice(0, decor.length, ...s.decor);
  exits.splice(0, exits.length, ...s.exits.map(e => ({ ...e, at: 0, far: 1e9, way: Array.from({ length: e.way.length / 2 }, (_, k) => ({ x: e.way[k * 2], y: e.way[k * 2 + 1] })) })));
  layGround([0, 0, W, H], bin, true); clearReal(); clearTape(); for (const l of [slimes, bats, loot, bombs, shots, gims, suns, traps, parts, pops, rings, booms, waves, jets, bolts, echoes]) l.length = 0; banner = null; relics.clear(); resetKit(); refresh(); clearArms(); resetRaid(); clearPalms(); foe.on = smith.on = solen.on = warden.on = altar.on = kiln.on = false; hall.on = !!s.hall; keeper.rays = keeper.eye = null; hauled.length = 0; own.ack = 0; own.past.clear();
  for (const p of team) Object.assign(p, { x: start.x - 3, y: start.y - 12, vx: 0, vy: 0, dead: 0, body: null, held: null, beam: null, climb: null, hook: null, leapt: false, fuel: maxFuel(), tx: null }); for (const k in input) if (k !== 'mx' && k !== 'my') input[k] = 0; dropTouch();
  cam.x = clamp(me.x - VW / 2, 0, W - VW - 2); cam.y = clamp(depth ? me.y - VH / 2 : hubEye(), 0, H - VH - 2); closeLobby(); setMode('play'); if (lift.on) land([]);
}
const RELIC_K = { w: 9, h: 9, v: 1, mass: .8, frag: 0 }, MATE_K = { w: 11, h: 7, v: 1, mass: 1.7, frag: 0 };
const byId = (list, id) => id ? list.find(o => o.id === id) || null : null;
function follow2(q, bin) {
  own.ack = q.n; if (q.over) { if (mode === 'play') { total = q.sum; killer = q.by; endRun(); } return; } for (const e of q.news || []) HEAR[e[0]](...e.slice(1)); layGround(q.area, bin, false);
  for (const kind in q.things) {
    const T = THINGS[kind], list = T.list(), [add, gone] = q.things[kind]; if (gone.length) { const g1 = new Set(gone); for (let k = list.length - 1; k >= 0; k--) if (g1.has(list[k].id)) list.splice(k, 1); }
    for (const [id, ...v] of add) {
      let o = T.fixed ? list[id] : byId(list, id); const first = !o; if (first) list.push(o = { id }); const x = o.x, y = o.y, on = o.on; T.keys.forEach((k, n) => { o[k] = v[n]; });
      if (T.slide) { o.tx = o.x; o.ty = o.y; if (!first && Math.hypot(x - o.x, y - o.y) < 60 && !(kind === 'w' && !on)) { o.x = x; o.y = y; } } if (kind === 'l') { o.k = o.relic ? RELIC_K : o.name.startsWith('mate') ? MATE_K : KIND[o.name]; if (o.k !== MATE_K) o.mate = null; }
    }
  }
  if (q.relics != null) { [relics, curses].forEach((set, n) => { set.clear(); for (const r of q.relics.split('|')[n].split(',')) if (r) set.add(r); }); refresh(); }
  const [, sT, rT, mo, to, bc, no, by, eye, mad] = q.now; wanted = mad; stageT = sT; runT = rT; money = mo; total = to; bombCount = bc; noise = no; killer = by; keeper.eye = eye < 0 ? null : team[eye]; if (!keeper.rays) keeper.rays = null;
  q.men.forEach((v, n) => {
    const p = team[n], o = {}; BODY.forEach((k, i) => { o[k] = v[i]; }); const [held, body, ax, ay, d, beam, dig, gaze, rip, hook] = v.slice(BODY.length); p.gaze = gaze ? { t: gaze[0], hue: gaze[1], rays: gaze.slice(2).map(([x0, y0, x1, y1]) => ({ x0, y0, x1, y1 })) } : null; p.rip = rip ? { o: bosses()[rip[0]], x: rip[1], y: rip[2], u: rip[3] } : null; if (p !== me) p.hook = hook ? { x: hook[0], y: hook[1] } : null; p.held = byId(loot, held); p.body = byId(loot, body); p.beam = beam ? { x: beam[0], y: beam[1], on: !!beam[2], hard: !!beam[3] } : null; for (const k of ['hp', 'dead', 'burn', 'heat', 'jam', 'seen', 'look', 'edge']) p[k] = o[k];
    if (p !== me) { const far = p.tx == null || Math.hypot(p.x - o.x, p.y - o.y) > 60, x = p.x, y = p.y; Object.assign(p, o, { tx: o.x, ty: o.y }); if (!far) { p.x = x; p.y = y; } Object.assign(p.in, { ax, ay, d, dig }); return; }
    if (o.hp < own.hp) buzz(40); own.hp = o.hp; p.shake = Math.max(p.shake, o.shake); p.flash = Math.max(p.flash, o.flash); p.grind = input.dig ? o.grind : 0; if (o.inv > p.inv + 5 || !o.inv) p.inv = o.inv; if (p.dead) return; if (p.held) touch.wait = 0;
    // 그때 내가 있던 자리와 방장이 계산한 자리의 차이만큼만 고친다
    const was = own.past.get(q.a + Math.max(0, q.age - 1)) || own.past.get(own.seq); if (!was) { Object.assign(p, { x: o.x, y: o.y, vx: o.vx, vy: o.vy }); return; }
    let dx = o.x - was.x, dy = o.y - was.y, dvx = o.vx - was.vx, dvy = o.vy - was.vy; if (Math.hypot(dx, dy) < 42) { dx *= .22; dy *= .22; } const kick = Math.hypot(dvx, dvy) > 1.6 ? 1 : .15; dvx *= kick; dvy *= kick;
    if (Math.hypot(dx, dy) > .02 && (Math.hypot(dx, dy) > 2 || !hits(p.x + dx, p.y + dy, 6, 11))) { p.x += dx; p.y += dy; } else dx = dy = 0; p.vx += dvx; p.vy += dvy; p.fuel += (o.fuel - p.fuel) * .2; for (const h of own.past.values()) { h.x += dx; h.y += dy; h.vx += dvx; h.vy += dvy; }
  });
  for (let k = 0; q.toss && k < q.toss.length; k += 5) { const c = q.toss[k + 4]; toss(q.toss[k], q.toss[k + 1], q.toss[k + 2] / 10, q.toss[k + 3] / 10, c & 31, c > 31); }
}
const HEAR = {
  s: (k, ...a) => { if (sfx[k]) sfx[k](...a); }, pop, puff, cue: o => cue(o), ride: k => { if (exits[k]) leave(exits[k]); }, ring: (x, y, r, c) => ring({ x, y, r, t: 0, c: c || undefined }), set: s => { banner = { text: SETS[s].name, color: SETS[s].color, t: 0 }; },
  crack: (id, k) => { for (const j of slabCells(id)) crack[j] = k; }, end: (kind, sold, mad, sum) => { hauled.splice(0, hauled.length, ...sold); robbed.clear(); for (const k of mad) robbed.add(k); total = sum; saveBest(); finish(kind); },
  slab: (id, vx, vy, va) => { const c = slabCells(id); if (!c.length) return; let x = 0, y = 0; for (const j of c) { x += j % W; y += j / W | 0; } x /= c.length; y /= c.length; slabs.push({ x, y, vx, vy, a: 0, va, t: 0, cells: c.map(j => [j % W - x, (j / W | 0) - y, sh[j]]) }); }
};
function stepGuest() {
  tick++; modeT++; shownMoney += (money - shownMoney) * .15; if (Math.abs(money - shownMoney) < 1) shownMoney = money; steer();
  if (lift.on) { tick--; modeT--; stepLift(); own.seq++; sendInput(); return; } if (mode === 'win') { stepScene(); if (tick % 20 === 0) sendInput(); return; } if (mode === 'play') stepCine(); own.seq++; sendInput(); if (mode === 'over') { stepTape(); return; }
  if (mode === 'play') { if (me.dead) { if (me.body) { me.x = me.body.x + 2; me.y = me.body.y - 4; } } else foresee(); }
  for (const kind in THINGS) if (THINGS[kind].slide) for (const o of THINGS[kind].list()) if (o.tx != null) { o.x += (o.tx - o.x) * .4; o.y += (o.ty - o.y) * .4; } const q = team[0]; if (q.tx != null) { q.x += (q.tx - q.x) * .4; q.y += (q.ty - q.y) * .4; }
  for (const p of team) if (!p.dead && near2(p, me, 230)) { if (p.beam) sfx.motor(p.beam.on ? p.beam.hard ? 2 : 1 : .4); if (p.jet) sfx.hiss(2); }
  stepWay(); hum(); stepParts(); stepReal(); fade(); follow(); calm(); recordTape();
}
// 방장의 답을 기다리지 않고 제 몸을 먼저 움직인다
function foresee() {
  const t = touching(me, 6, 11), swim = t.liquid > 22, wish = input.r - input.l, load = me.held ? me.held.k.mass / (1 + lv.power * .35) : 0; me.jet = false; if (me.inv > 0) me.inv--; if (!mantle(wish, swim) && !reel()) drive(swim, wish, load); const { ax, ay } = aim(); if (!touch.on || touch.aim.on) me.face = ax < 0 ? -1 : 1; else if (wish) me.face = Math.sign(wish);
  if (!input.dig) me.grind = 0; push(ax, ay); travel(swim); own.past.set(own.seq, { x: me.x, y: me.y, vx: me.vx, vy: me.vy }); own.past.delete(own.seq - 180);
}
function sendInput() {
  if (touch.wait > 0) touch.wait--; if (input.grab && !own.held) own.grab++; own.held = input.grab; const { ax, ay, d } = aim(), bits = [input.l, input.r, input.u, input.dig, input.use, touch.on, !touch.on || touch.aim.on, input.tool].reduce((v, b, n) => v | (b ? 1 << n : 0), 0) | (input.grab ? 1 << 9 : 0);
  if (bits === own.bits && own.seq & 1) return; own.bits = bits; send({ i: [own.seq, bits & 127, r2(ax), r2(ay), Math.round(d), input.grab ? own.grab : 0, cam.x | 0, cam.y | 0, VW, VH, own.ack] });
}
