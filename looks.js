'use strict';
// ---------- 고르기 ----------
const closet = { open: false, at: 0, over: -1, t: 0, model: null };
const earned = n => !LOOKS[n].need || bookSum()[0] >= LOOKS[n].need, owned = n => !LOOKS[n].sale && earned(n);
// 개발용으로 켠 동안에는 모두 입어 볼 수 있지만 저장하지 않는다
const wearable = n => owned(n) || dev;
const goodLook = n => Number.isInteger(n) && n >= 0 && n < LOOKS.length;
let chosen = false; const keepLook = () => { chosen = true; if (owned(myLook)) try { localStorage.setItem('hush-cargo-skin', myLook); } catch { /* 저장소를 못 쓰는 환경 */ } };
function loadLook() { let v = null; try { v = localStorage.getItem('hush-cargo-skin'); } catch { /* 저장소를 못 쓰는 환경 */ } chosen = v !== null && goodLook(+v); return chosen ? owned(+v) ? +v : +v & 1 : 0; }
// 둘이 할 때는 늘 카르엔과 리스네가 한 쌍이다. 방에 들어온 쪽이 남은 사람을 맡는다
const pairUp = (look, other) => (look & ~1) | (other & 1 ^ 1);
// 둘이 할 때는 자기 사람의 옷만 입는다
const fits = n => role === 'solo' || (n & 1) === (me.look & 1);
function wear(n) { if (!LOOKS[n]) return; closet.at = n; if (!wearable(n) || !fits(n)) { sfx.no(); return; } me.look = myLook = n; sfx.grab(); if (net.mate) send({ look: n }); keepLook(); }
// 게임 속 그림 그대로, 유물 없이 q 에 그린다. (x, y) 는 발밑
function drawFigure(q, x, y, p) {
  const was = [vg, P, noise, VW, VH], bag = [...relics], look = p.look; relics.clear(); vg = q; noise = 0; P = p; Object.assign(p, { x: x - 3, y: y - 11, ground: true, face: 1, inv: 0, held: null, grind: 0, bare: true }); p.in.ax = 1; p.in.ay = .1; p.in.d = 30; const r = rigOf(p); if (r.t < 0) { for (let k = 0; k < 50; k++) stepRig(r); r.t = tick; }
  try { drawPlayer(0, 0); } finally { [vg, P, noise, VW, VH] = was; for (const r of bag) relics.add(r); p.look = look; }
}
const doll = n => { const p = person(9, newHand()); p.look = n; return p; };
function openCloset() { hush(); Object.assign(closet, { open: true, over: -1, at: me.look, slots: LOOKS.map(() => ({})) }); }
// 위 줄은 카르엔, 아래 줄은 리스네
function closetSpots() {
  const b = sheetSpots(), { u } = b, gap = 12 * u, w = (b.w - 56 * u - gap * (3 - 1)) / 3, h = (b.h - 104 * u - gap) / 2; return { ...b, cells: LOOKS.map((_, n) => ({ x: b.x + 28 * u + (n >> 1) * (w + gap), y: b.y + 80 * u + (n & 1) * (h + gap), w, h })) };
}
function closetClick() { const b = closetSpots(), k = b.cells.findIndex(pointed); if (pointed(b.shut) || !pointed(b)) closet.open = false; else if (k >= 0) wear(k); }
function closetKey(code) {
  const go = { ArrowLeft: -2, KeyA: -2, ArrowRight: 2, KeyD: 2, ArrowUp: -1, KeyW: -1, ArrowDown: 1, KeyS: 1 }[code]; if (code === 'Escape' || code === 'KeyE') closet.open = false; else if (code === 'Enter' || code === 'Space') wear(closet.at); else if (go && LOOKS[closet.at + go] && (Math.abs(go) > 1 || closet.at + go >> 1 === closet.at >> 1)) closet.at += go;
}
// 숨 쉬고 천이 흔들리는 한 사람. (x, y) 는 발밑, h 는 키
function likeness(slot, look, x, y, h, fine1 = 12) {
  const need = Math.ceil(fine1 * 50) + 4; for (const [c] of [tmpA, tmpB]) if (c.width < need) c.width = c.height = need;
  if (!slot.man || slot.man.look !== look) slot.man = doll(look); const [c, q] = slot.paper || (slot.paper = sheet(40 * (fine1 + 2), 34 * (fine1 + 2))), res = RES, z = h / HIGH; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, c.width, c.height); q.scale(fine1 + 2, fine1 + 2); RES = fine1; try { slot.man.vx = 0; drawFigure(q, 22, 31, slot.man); } finally { RES = res; } g.drawImage(c, x - 22 * z, y - 31 * z, 40 * z, 34 * z);
}
function drawCloset() {
  const b = closetSpots(), { u } = b, h = touch.on ? -1 : b.cells.findIndex(pointed); if (h !== closet.over) { closet.over = h; if (h >= 0) closet.at = h; }
  drawSheet(b, '캐릭터'); b.cells.forEach((c, n) => { const L = LOOKS[n], on = n === closet.at, ok = wearable(n) && fits(n), x = c.x + c.w / 2, tall = Math.min(c.h * .56, c.w * .62); drawCell(c, u, on, ok); g.save(); g.beginPath(); g.rect(c.x, c.y, c.w, c.h); g.clip(); const v = g.createRadialGradient(x, c.y + c.h * .45, 0, x, c.y + c.h * .45, c.h * .6); v.addColorStop(0, `rgba(178,166,140,${on ? .26 : .13})`); v.addColorStop(1, 'rgba(178,166,140,0)'); g.fillStyle = v; g.fillRect(c.x, c.y, c.w, c.h); g.globalAlpha = ok || L.sale ? 1 : .55; likeness(closet.slots[n], n, x + c.w * .03, c.y + c.h * .79, tall); g.globalAlpha = 1; g.restore();
    write(L.name, c.x + 14 * u, c.y + c.h - 18 * u, 17 * u, ok ? UI.bone : UI.mute, 'left', true); const tag = L.sale ? '판매 예정' : !owned(n) ? `도감 ${bookSum()[0]} / ${L.need}` : n === me.look ? '사용 중' : ''; if (tag) write(tag, c.x + c.w - 14 * u, c.y + c.h - 18 * u, 13 * u, L.sale || n === me.look ? UI.brass : UI.mute, 'right'); });
  cross();
}

// ---------- 처음 시작할 때 누구로 내려갈지 고른다 ----------
const muster = { open: false, at: 0, then: null, slots: [{}, {}] };
function openMuster(then) { if (chosen || role !== 'solo') { then(); return; } hush(); Object.assign(muster, { open: true, at: 0, then }); }
const musterSpots = () => { const u = unit(), w = Math.min(400 * u, cv.width * .42), h = cv.height * .8; return FOLK.map((_, k) => ({ x: cv.width / 2 + (k ? 10 * u : -w - 10 * u), y: cv.height * .1, w, h })); };
function enlist(k) { muster.open = false; me.look = myLook = k; keepLook(); sfx.bell(1); hush(); muster.then(); }
function musterClick() { const k = musterSpots().findIndex(pointed); if (k >= 0) enlist(k); }
function musterKey(code) { if (/^(ArrowLeft|KeyA)$/.test(code)) muster.at = 0; else if (/^(ArrowRight|KeyD)$/.test(code)) muster.at = 1; else if (/^(Enter|Space|KeyE)$/.test(code)) enlist(muster.at); else if (code === 'Escape') muster.open = false; }
function drawMuster() {
  const u = unit(), list = musterSpots(); g.fillStyle = 'rgba(6,7,11,.94)'; g.fillRect(0, 0, cv.width, cv.height); const h = touch.on ? -1 : list.findIndex(pointed); if (h >= 0) muster.at = h;
  list.forEach((b, k) => { const on = touch.on || k === muster.at, x = b.x + b.w / 2, y = b.y + b.h * .5, v = g.createRadialGradient(x, y, 0, x, y, b.w * .62); v.addColorStop(0, `rgba(178,166,140,${on ? .3 : .08})`); v.addColorStop(1, 'rgba(178,166,140,0)'); g.fillStyle = v; g.fillRect(b.x - b.w * .15, b.y, b.w * 1.3, b.h); g.globalAlpha = on ? 1 : .4; likeness(muster.slots[k], k, x + b.w * .04, b.y + b.h * .78, Math.min(b.h * .56, b.w * .86), 20); write(FOLK[k], x, b.y + b.h * .88, 30 * u, UI.bone, 'center', true, SERIF); write(LOOKS[k].name, x, b.y + b.h * .95, 15 * u, UI.mute, 'center'); g.globalAlpha = 1; });
  cross();
}
