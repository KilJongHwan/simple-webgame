'use strict';
// 연출: 화면을 당기고, 시간을 늦추고, 위아래를 닫는다. hold 는 세상이 멈춘 채 지켜보는 장면이라 아무 키로나 넘긴다
const cine = { t: 0, all: 0, x: 0, y: 0, zoom: 1, slow: 1, hold: false, bars: 0, title: '', name: '', color: '#e8344c', dark: 0, on: null, beat: 0, film: '', band: '', end: null };
function cue(o) {
  // 둘이 할 때는 가까이 있는 사람에게만, 시간을 멈추지 않고 보여 준다
  if (role !== 'solo') { if (role === 'host') { const { on, slow, hold, ...seen } = o; tell('cue', seen); } if (Math.hypot(me.x - o.x, me.y - o.y) > 230) return; o = { ...o, on: null, slow: 1, hold: false }; }
  if (cine.hold && cine.t > 0 && !o.hold) return;
  Object.assign(cine, { zoom: 1, slow: 1, hold: false, bars: 0, title: '', name: '', color: '#e8344c', dark: 0, on: null, beat: 0, film: '', band: '', end: null }, o); cine.all = cine.t;
}
const endCue = () => { cine.t = 0; cine.hold = false; };
// 부드럽게 들어갔다가 나오는 정도(0~1)
function cineK(into = 10, out = 16) { if (cine.t <= 0) return 0; const k = Math.min(1, (cine.all - cine.t + 1) / into, cine.t / out); return k * k * (3 - 2 * k); }
// 이번 틱에 세상을 멈춰 둘지 정한다. 둘이 할 때는 시간을 건드리지 않는다
function stepCine() {
  if (cine.t <= 0) return false; const at = cine.all - cine.t; cine.t--; cine.beat++;
  if (cine.on) cine.on(at); if (cine.t <= 0) cine.hold = false; if (role !== 'solo') return false;
  if (cine.hold) { if (at > 24 && (me.tap.u > 0 || me.tap.use > 0 || input.dig)) { me.tap.u = me.tap.use = me.tap.tool = 0; if (cine.t > 14) { cine.t = 14; if (cine.end) cine.end(); } } tick++; stepParts(); fade(); follow(); calm(); return true; }
  return cine.slow > 1 && cine.beat % cine.slow !== 0;
}
// 세계를 그린 화면을 한 번 더 당겨 그린다
function drawCine(sx, sy) {
  if (cine.film) { if (cine.t > 0) drawFilm(); return; } const k = cineK(); if (!k) return; const w = cv.width, h = cv.height, X = (cine.x - cam.x) * sx, Y = (cine.y - cam.y) * sy;
  if (cine.dark) { const v = g.createRadialGradient(X, Y, h * .06, X, Y, h * .62); v.addColorStop(0, 'rgba(4,5,12,0)'); v.addColorStop(1, `rgba(4,5,12,${cine.dark * k})`); g.fillStyle = v; g.fillRect(0, 0, w, h); }
  const z = 1 + (cine.zoom - 1) * k * (opt.shake ? 1 : .35); if (z > 1.004) { const W1 = w / z, H1 = h / z, x = clamp(X - W1 / 2, 0, w - W1), y = clamp(Y - H1 / 2, 0, h - H1); g.drawImage(cv, x, y, W1, H1, 0, 0, w, h); }
  if (cine.bars) { const b = h * cine.bars * k; g.fillStyle = '#05050a'; g.fillRect(0, 0, w, b); g.fillRect(0, h - b, w, b); }
  if (cine.band) drawBand(cine.all - cine.t, w, h);
  nameCard(cine.all - cine.t, cine.all * .42, w, h);
}
function nameCard(now, from, w, h) {
  if (!cine.name || now <= from) return; const at = now - from, a = Math.min(1, at / 8, cine.t / 14), u = unit(), s = 82 * u * (1 + Math.max(0, 8 - at) * .09), y = h * .73; g.save(); g.globalAlpha = a; if (cine.film) { const v = g.createLinearGradient(0, h * .5, 0, h * .9); v.addColorStop(0, 'rgba(3,3,6,0)'); v.addColorStop(.6, 'rgba(3,3,6,.72)'); v.addColorStop(1, 'rgba(3,3,6,.9)'); g.fillStyle = v; g.fillRect(0, h * .5, w, h * .4); } g.letterSpacing = s * .16 + 'px'; g.shadowColor = cine.color; g.shadowBlur = 34 * u;
  write(cine.name, w / 2 + s * .08, y, s, '#fff6e6', 'center', false, SERIF); g.shadowBlur = 0; g.letterSpacing = 7 * u + 'px'; write(cine.title, w / 2 + 3 * u, y - s * .78, 21 * u, cine.color, 'center', false, SERIF); g.letterSpacing = '0px'; const L = w * .2 * Math.min(1, at / 18); g.fillStyle = cine.color; g.fillRect(w / 2 - L, y + s * .68, L * 2, 2 * u); g.restore();
}
// 보스의 등장: 소리가 사라지고, 심장이 두 번 뛰고, 포효한다
function entrance(o, w, h, [title, name, color]) {
  if (o.met) return; o.met = true; const x = o.x + w / 2, y = o.y + h / 2; if (role !== 'solo') { cue({ t: 120, x, y: y - 6, zoom: 1.2, bars: .09, title, name, color, dark: .4 }); return; }
  const id = o.kin.by; cue({ t: FILM[id].t, x, y: y - 6, hold: true, film: id, title, name, color, on: CRIES[id] });
}
// 등장 장면의 소리
const CRIES = {
  smith: at => {
    if (at === 0) { sfx.motor(0); sfx.hiss(0); } if (at === 28 || at === 62 || at === 96) { sfx.clank(); sfx.slam(1); sfx.bell(1.6); } if (at === 140) sfx.rumble(); if (at === 172) { sfx.charge(.5); sfx.beat(1.4); } if (at === 208) sfx.charge(.35); if (at === 232) { sfx.boom(24); sfx.roar(); sfx.slam(1); sfx.toll(); }
  }, glutton: at => {
    if (at === 0) { sfx.motor(0); sfx.hiss(0); } if (at === 16 || at === 66) sfx.bell(.8); if (at === 40 || at === 92) sfx.beat(1); if (at === 118) sfx.crack(2); if (at === 142 || at === 151 || at === 160 || at === 169) sfx.tick(); if (at === 187) { sfx.roar(); sfx.boom(24); sfx.slam(1); }
  }, solen: at => {
    if (at === 0) { sfx.motor(0); sfx.hiss(0); } if ([24, 58, 92].includes(at)) sfx.note(at / 34 | 0); if (at === 118) sfx.choir(.5); if (at === 134 || at === 152 || at === 170) { sfx.clank(); sfx.bell(1.4); } if (at === 196) { sfx.gaze(); sfx.charge(.6); } if (at === 240) { sfx.toll(); sfx.choir(1); sfx.set(); sfx.boom(14); }
  }
};
