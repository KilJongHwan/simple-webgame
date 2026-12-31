'use strict';
// ---------- 솔렌의 눈: 조용하면 감긴 금빛 선이고, 소리가 커지면 장미창 같은 고리가 풀리며 열린다. 소음계, 달, 로고, 더듬는 손이 같은 문양을 쓴다 ----------
const HALO = '#d8bb7c', BLAZE = '#fff3cf';
// q 화폭, r 눈의 반너비, k 열린 정도(0~1). look 눈길 [-1~1, -1~1], c 선의 빛깔, dark 눈 안쪽, rays 위로 퍼지는 빛살
function oculus(q, x, y, r, k, { look = [0, 0], c = HALO, dark = 'rgba(9,10,16,.82)', core = BLAZE, rays = true, w = r * .036, turn = tick * .004 } = {}) {
  const up = r * (.13 - k * .78), low = r * (.13 + k * .5), lid = (h, first) => { if (first) q.moveTo(-r, 0); q.bezierCurveTo(-r * .52, h * 1.34, r * .52, h * 1.34, r, 0); }, at = (h, u) => [u * r, h * (1 - u * u)];
  q.save(); q.translate(x, y); q.lineCap = 'round'; q.lineJoin = 'round'; q.strokeStyle = c; q.lineWidth = w;
  if (k > .03) {
    const almond = () => { q.beginPath(); lid(up, true); q.bezierCurveTo(r * .52, low * 1.34, -r * .52, low * 1.34, -r, 0); q.closePath(); }, R1 = r * .47, X = look[0] * r * .26, Y = (up + low) * .46 + look[1] * r * .08, hole = R1 * (.5 - k * .2);
    q.save(); almond(); q.fillStyle = dark; q.fill(); q.clip(); q.translate(X, Y);
    const glow = q.createRadialGradient(0, 0, hole * .4, 0, 0, R1 * 1.7); glow.addColorStop(0, core); glow.addColorStop(.42, c); glow.addColorStop(1, 'rgba(0,0,0,0)'); q.globalAlpha = .16 + k * .34; q.fillStyle = glow; q.beginPath(); q.arc(0, 0, R1 * 1.7, 0, 7); q.fill(); q.globalAlpha = 1;
    for (const [s, l] of [[1, 1], [.88, .5], [.56, .7]]) { q.lineWidth = w * l; q.beginPath(); q.arc(0, 0, R1 * s, 0, 7); q.stroke(); }
    q.lineWidth = w * .5; q.beginPath(); for (let n = 0; n < 32; n++) { const a = turn + n * .19635, s = n % 4 ? .95 : 1.09; q.moveTo(Math.cos(a) * R1 * .88, Math.sin(a) * R1 * .88); q.lineTo(Math.cos(a) * R1 * s, Math.sin(a) * R1 * s); } q.stroke();
    // 꽃잎 여덟, 그 안에서 돌며 닫히고 열리는 조리개
    q.beginPath(); for (let n = 0; n < 8; n++) { const a = n * .7854 - turn, C = Math.cos(a), S = Math.sin(a); q.moveTo(C * R1 * .88, S * R1 * .88); q.arc(C * R1 * .72, S * R1 * .72, R1 * .16, a, a + 6.283); } q.stroke();
    q.beginPath(); for (let n = 0; n < 8; n++) { const a = n * .7854 + k * 1.3, b = a + 1.15; q.moveTo(Math.cos(a) * R1 * .56, Math.sin(a) * R1 * .56); q.lineTo(Math.cos(b) * hole, Math.sin(b) * hole); } q.stroke();
    q.fillStyle = dark; q.beginPath(); q.arc(0, 0, hole, 0, 7); q.fill(); q.stroke(); q.fillStyle = core; q.beginPath(); q.ellipse(0, 0, hole * (.16 + k * .16), hole * (.3 + k * .62), 0, 0, 7); q.fill(); q.restore();
    q.lineWidth = w * 1.5; q.beginPath(); lid(up, true); q.stroke(); q.lineWidth = w * .9; q.beginPath(); lid(low, true); q.stroke();
    // 쌍꺼풀처럼 얇게 겹친 선
    q.globalAlpha = .55; q.lineWidth = w * .5; q.beginPath(); q.moveTo(-r * .86, up * .24 - r * .05); q.bezierCurveTo(-r * .46, up * 1.42 - r * .1, r * .46, up * 1.42 - r * .1, r * .86, up * .24 - r * .05); q.stroke(); q.globalAlpha = 1;
  } else { q.lineWidth = w * 1.4; q.beginPath(); lid(low, true); q.stroke(); }
  // 감겼을 때는 아래로 내린 속눈썹, 열리면 위로 퍼지는 빛살
  const lift = clamp((k - .03) / .3, 0, 1); q.lineWidth = w * .8;
  if (lift < 1) { q.globalAlpha = 1 - lift; q.beginPath(); for (let n = -4; n <= 4; n++) { const u = n / 5.2, [a, b] = at(low, u), l = r * (.2 - Math.abs(n) * .022) * (n & 1 ? .62 : 1); q.moveTo(a + u * r * .03, b + r * .05); q.lineTo(a + u * l * .9, b + r * .05 + l); } q.stroke(); }
  if (rays && lift > 0) { q.globalAlpha = lift; q.beginPath(); for (let n = -5; n <= 5; n++) { const u = n / 6.4, [a, b] = at(up, u), l = r * (.12 + k * (n & 1 ? .16 : .34)) * (1 - Math.abs(u) * .5); q.moveTo(a + u * r * .1, b - r * .13); q.lineTo(a + u * (r * .1 + l), b - r * .13 - l); } q.stroke(); }
  q.globalAlpha = 1; q.fillStyle = c; for (const s of [-1, 1]) { const X = s * r * 1.14, d = r * .055; q.beginPath(); q.moveTo(X - d, 0); q.lineTo(X, -d * 1.5); q.lineTo(X + d, 0); q.lineTo(X, d * 1.5); q.fill(); q.lineWidth = w * .5; q.beginPath(); q.moveTo(X + s * d * 2, 0); q.lineTo(X + s * r * .42, 0); q.stroke(); }
  q.restore();
}
// 눈이 보는 곳: 마지막 소리 쪽
const gazeAt = () => [clamp((ear.x - cam.x) / VW * 2 - 1, -1, 1), clamp((ear.y - cam.y) / VH * 2 - 1, -1, 1)];
let lidK = 0;
// 소음계: 화면 위 가운데의 눈. 길드에 쫓기는 동안에는 붉다
function drawMeter(x, y, u) {
  lidK += (alertness() - lidK) * .14; const k = lidK, chased = raid.lock > 0 || raid.heat > 0, seen = sought(), r = 41 * u, shake = k > .8 ? Math.sin(tick * 1.7) * u * (k - .8) * 5 : 0, c = chased && !seen ? '#ef6a52' : css(mix([216, 187, 124], [255, 243, 207], clamp(k * 1.5 - .5, 0, 1)));
  const v = g.createRadialGradient(0, 0, 0, 0, 0, 1); v.addColorStop(0, 'rgba(6,7,12,.72)'); v.addColorStop(.6, 'rgba(6,7,12,.4)'); v.addColorStop(1, 'rgba(6,7,12,0)'); g.save(); g.translate(x, y); g.scale(78 * u, 36 * u); g.fillStyle = v; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore();
  if (k > .55) { const h = g.createRadialGradient(x, y, 0, x, y, 120 * u); h.addColorStop(0, `rgba(255,232,170,${(k - .55) * .8})`); h.addColorStop(1, 'rgba(255,220,140,0)'); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = h; g.fillRect(x - 120 * u, y - 120 * u, 240 * u, 240 * u); g.restore(); }
  oculus(g, x + shake, y, r, k, { c, look: k > .3 ? gazeAt() : [Math.sin(tick * .013) * .4, 0] });
}
// 달: 하늘에 걸린 같은 눈. 열린 정도를 열두 단계로 나눠 바뀔 때만 다시 그린다
const [moonC, moonQ] = sheet(100, 100);
function paintMoon() {
  const k = Math.round(alertness() * 12), key = k + (hunted() && !sought() ? 100 : 0); if (key === moonStep) return; moonStep = key; const red = key > 99, M = red ? mix(theme.moon, [214, 66, 48], .6) : mix(theme.moon, [255, 240, 200], k / 20), S = theme.sky[1], tone = v => css(mix(M, S, v)), q = moonQ; q.clearRect(0, 0, 100, 100);
  const disc = q.createRadialGradient(40, 38, 6, 50, 50, 40); disc.addColorStop(0, tone(.12)); disc.addColorStop(.7, tone(.2)); disc.addColorStop(1, tone(.4)); q.fillStyle = disc; q.beginPath(); q.arc(50, 50, 39, 0, 7); q.fill();
  oculus(q, 50, 50, 27, k / 12, { c: k ? css(mix(theme.sky[0], M, .1)) : tone(.62), dark: css(mix(theme.sky[0], [0, 0, 0], .35)), core: css(mix(M, [255, 255, 255], .6)), rays: false, w: 1.5, turn: 0 });
  const d = q.getImageData(0, 0, 100, 100); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 120 ? 255 : 0; moonPx.set(new Uint32Array(d.data.buffer).map(v => v >>> 24 ? v : 0));
}
