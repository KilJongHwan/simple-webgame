'use strict';
// ---------- 소리 ----------
const sfx = (() => {
  let ac, bus, loud = 1, noise, hissGain, hissF, drone, motor, motorGain, spin = 0, want = 0, last = 0, danger = 0, nextBeat = 0;
  const start = () => {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; } ac = new (window.AudioContext || window.webkitAudioContext)(); bus = ac.createGain(); bus.gain.value = loud; bus.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1;
    const s = ac.createBufferSource(); s.buffer = noise; s.loop = true; hissF = ac.createBiquadFilter(); hissF.type = 'bandpass'; hissF.Q.value = 1.2;
    hissGain = ac.createGain(); hissGain.gain.value = 0; s.connect(hissF).connect(hissGain).connect(bus); s.start();
    motor = ac.createOscillator(); motor.type = 'sawtooth'; motor.frequency.value = 60; motorGain = ac.createGain(); motorGain.gain.value = 0; const mf = ac.createBiquadFilter(); mf.type = 'lowpass'; mf.frequency.value = 900; motor.connect(mf).connect(motorGain).connect(bus); motor.start();
    drone = ac.createGain(); drone.gain.value = 0; drone.connect(bus);
    for (const f of [41, 43.5, 82]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; const l = ac.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 170; o.connect(l).connect(drone); o.start(); }
  };
  const tone = (f0, f1, t, v, type) => {
    if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime; o.type = type || 'sine';
    o.frequency.setValueAtTime(f0, n); o.frequency.exponentialRampToValueAtTime(f1, n + t); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + t);
    o.connect(g).connect(bus); o.start(); o.stop(n + t);
  };
  const burst = (f, t, v) => {
    if (!ac) return; const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), n = ac.currentTime; s.buffer = noise; b.type = 'lowpass';
    b.frequency.setValueAtTime(f, n); b.frequency.exponentialRampToValueAtTime(60, n + t); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + t);
    s.connect(b).connect(g).connect(bus); s.start(0, R() * .5); s.stop(n + t);
  };
  // 땅벌레가 가까울수록 심장 소리가 빨라진다
  const beat = () => { if (danger < .15 || ac.currentTime < nextBeat) return; nextBeat = ac.currentTime + 1.1 - danger * .7; tone(72, 38, .16, .35 * danger); setTimeout(() => tone(60, 34, .14, .25 * danger), 130); };
  const gate = (key, ms) => { const n = performance.now(); if (n - (gate[key] || 0) < ms) return false; gate[key] = n; return true; };
  return {
    start, hiss: d => { want = d; }, level: v => { loud = v; if (bus) bus.gain.value = v; },
    frame() { if (!ac) return; drone.gain.setTargetAtTime(danger * .16, ac.currentTime, .4); beat(); motorGain.gain.setTargetAtTime(spin ? .045 + spin * .025 : 0, ac.currentTime, .03); if (spin) motor.frequency.setTargetAtTime(spin === 2 ? 74 : spin === 1 ? 104 : 150, ac.currentTime, .05); if (spin >= 1 && !want) want = 1; spin = 0; hissGain.gain.setTargetAtTime(want ? .07 : 0, ac.currentTime, .03); if (want) hissF.frequency.setTargetAtTime(want === 1 ? 900 : want === 2 ? 2600 : 520, ac.currentTime, .05); want = 0; },
    boom: r => { if (gate('b', 50)) { burst(900 + r * 40, .7, .5); tone(110, 32, .5, .5); } },
    gem: () => { if (gate('g', 45)) { last = (last + 1) % 5; tone(700 * [1, 1.125, 1.25, 1.5, 1.68][last], 1400, .14, .08, 'triangle'); } },
    bell: v => { tone(2100, 1900, .16, .1 * v, 'triangle'); tone(3150, 3000, .1, .05 * v, 'sine'); },
    motor: v => { spin = v; }, set: () => { [392, 523, 659, 784, 1047, 1319, 1568].forEach((f, k) => setTimeout(() => { tone(f, f, .28, .1, 'triangle'); tone(f / 2, f / 2, .28, .05, 'square'); }, k * 70)); },
    danger: v => { danger = v; },
    roar: () => { tone(95, 38, 1.3, .3, 'sawtooth'); tone(61, 29, 1.5, .3, 'square'); burst(700, 1.3, .35); },
    crack: v => { if (gate('c', 60)) { tone(1900 - v * 200, 500, .09, .07, 'triangle'); burst(4200, .12, .16); } },
    thud: () => { if (gate('t', 90)) burst(420, .12, .16); },
    shatter: () => { for (let k = 0; k < 5; k++) setTimeout(() => tone(2400 - k * 260, 700, .12, .07, 'triangle'), k * 28); burst(6000, .35, .3); },
    bite: () => { if (gate('i', 45)) { burst(1700, .06, .22); tone(180, 90, .06, .1, 'square'); } }, stomp: () => { burst(1100, .13, .35); tone(300, 70, .13, .2, 'square'); }, block: () => { tone(1250, 900, .22, .12, 'triangle'); tone(1870, 1400, .28, .07, 'triangle'); },
    toll: () => { for (const [f, v] of [[196, .3], [294, .16], [392, .12], [494, .07]]) tone(f, f * .985, 2.2, v, 'sine'); }, chime: () => { [1568, 2093, 1760].forEach((f, k) => setTimeout(() => tone(f, f * .99, .5, .09, 'triangle'), k * 90)); },
    beat: v => { tone(62, 40, .14, .3 * v, 'sine'); setTimeout(() => tone(54, 36, .16, .22 * v, 'sine'), 150); },
    tick: () => tone(1100, 900, .07, .09, 'square'), alarm: () => { for (let k = 0; k < 4; k++) setTimeout(() => tone(k & 1 ? 620 : 880, k & 1 ? 600 : 860, .16, .1, 'square'), k * 170); }, slam: v => { if (v > .05) { burst(700, .22, .4 * v); tone(90, 40, .22, .35 * v); } },
    gaze: () => { tone(55, 110, 1.6, .28, 'sawtooth'); tone(82, 165, 1.6, .16, 'sine'); }, charge: t => { tone(220, 1500, t, .06, 'sawtooth'); }, laser: t => { tone(1700, 240, Math.max(.18, t), .13, 'sawtooth'); burst(5200, Math.max(.2, t), .2); },
    shoot: () => { burst(3200, .12, .3); tone(900, 240, .12, .1, 'square'); },
    grab: () => tone(420, 700, .08, .06), screech: () => { if (gate('q', 300)) tone(2100, 1300, .16, .05, 'sawtooth'); },
    sell: () => { [523, 659, 784, 1047, 1319].forEach((f, k) => setTimeout(() => tone(f, f, .2, .09, 'triangle'), k * 60)); },
    honk: () => { tone(330, 320, .35, .09, 'square'); tone(415, 405, .35, .07, 'square'); }, buy: () => { tone(660, 990, .12, .08, 'triangle'); }, no: () => tone(170, 120, .14, .1, 'square'),
    over: () => { [392, 330, 262, 196].forEach((f, k) => setTimeout(() => tone(f, f * .98, .4, .1, 'triangle'), k * 190)); },
    jump: () => tone(210, 380, .1, .06, 'triangle'), hurt: () => { if (gate('h', 200)) tone(260, 80, .2, .14, 'square'); },
    note: k => { const f = [523, 659, 784, 659, 587, 698, 880, 698][k % 8]; tone(f, f, .6, .07, 'sine'); tone(f * 2, f * 2, .35, .03, 'triangle'); },
    clank: () => { burst(2600, .1, .3); tone(230, 88, .2, .16, 'square'); tone(1310, 1180, .35, .05, 'triangle'); }, rumble: () => { burst(190, .42, .3); tone(47, 40, .3, .16, 'sawtooth'); }, slide: () => { for (let k = 0; k < 7; k++) setTimeout(() => { burst(3400, .05, .1); tone(520 - k * 22, 380, .04, .03, 'square'); }, k * 46); },
    brake: () => { tone(1900, 620, .8, .05, 'sawtooth'); burst(4200, .7, .16); }, ding: () => { tone(1319, 1312, .9, .09, 'sine'); tone(1976, 1968, .7, .04, 'sine'); },
    splat: () => { burst(1400, .22, .25); tone(320, 90, .18, .12); }, fizz: () => { if (gate('f', 70)) burst(5000, .16, .05); }
  };
})();
function sizzle() { sfx.fizz(); }
