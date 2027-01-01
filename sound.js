'use strict';
// ---------- 소리 ----------
// 효과음은 audio/effects.m4a 한 파일에 이어 붙어 있다. [시작, 길이]는 앞머리의 표시 신호부터 잰 초이며 audio/make.py 가 만든 표와 같아야 한다
const CLIPS = { boom: [0.4, 2.04844], gem0: [2.56844, 0.79921], gem1: [3.48764, 0.64365], gem2: [4.25129, 0.61592], gem3: [4.98721, 0.71605], gem4: [5.82327, 0.65172], bell: [6.59499, 0.50342], set: [7.21841, 5.22082], roar: [12.5592, 4.87238], choir: [17.5516, 5.34726], voice0: [23.0189, 1.60227], voice1: [24.7411, 2.00952], voice2: [26.8707, 2.98422], crack: [29.9749, 0.55322], thud: [30.6481, 0.59825], shatter: [31.3664, 0.84002], bite: [32.3264, 0.11964], stomp: [32.566, 0.54433], block: [33.2303, 1.92449], toll: [35.2748, 6.06989], chime: [41.4647, 4.25143], beat: [45.8362, 0.89], tick: [46.8462, 0.33671], alarm: [47.3029, 5.11506], slam: [52.5379, 1.76993], gaze: [54.4278, 5.14356], charge: [59.6914, 0.9988], laser: [60.8102, 2.03435], shoot: [62.9646, 0.57023], grab: [63.6548, 0.14998], screech: [63.9248, 1.68374], sell: [65.7285, 1.68295], buy: [67.5315, 0.61302], no: [68.2645, 0.57338], over: [68.9578, 6.33361], jump: [75.4115, 0.1868], hurt: [75.7182, 0.66079], note: [76.499, 3.6549], clank: [80.2739, 1.87991], rumble: [82.2738, 2.35088], hoist: [84.7447, 0.48887], slide: [85.3536, 1.90395], ding: [87.3775, 3.17433], splat: [90.6719, 0.63571], fizz: [91.4276, 0.32088], '~motor': [92.0685, 1.5], '~hiss': [94.0885, 1.5], phase: [95.90848, 0.80429] };
// 이어 도는 구간의 길이(초). 파일은 앞뒤로 반 초씩 더 길다
const SONGS = { title: 71.11111, deep: 84, dawn: 80, hunt: 31.30435, orgu: 41.73913, vardan: 53.33333, solen: 80 }, RUNUP = .5;
const sfx = (() => {
  let ac, bus, tune, all, bank, zero = 0, loud = 1, music = 1, motor, jet, spin = 0, want = 0, last = 0, danger = 0, nextBeat = 0, now = null; const discs = new Map();
  const load = name => fetch(`audio/${name}.m4a`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => ac.decodeAudioData(b));
  const loop = name => { const s = ac.createBufferSource(), v = ac.createGain(), [at, len] = CLIPS[name]; s.buffer = bank; s.loop = true; s.loopStart = zero + at; s.loopEnd = zero + at + len; v.gain.value = 0; s.connect(v).connect(bus); s.start(0, zero + at); return { s, v }; };
  const start = () => {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; } ac = new (window.AudioContext || window.webkitAudioContext)(); const c = ac.createDynamicsCompressor(); c.threshold.value = -10; c.ratio.value = 8; c.attack.value = .004; c.release.value = .18; [all, bus, tune] = [1, loud, music * 1.3].map(v => { const q = ac.createGain(); q.gain.value = v; return q; }); bus.connect(all); tune.connect(all); all.connect(c).connect(ac.destination);
    load('effects').then(b => { const d = b.getChannelData(0), n = d.findIndex(v => Math.abs(v) > .25); zero = n / b.sampleRate; bank = b; motor = loop('~motor'); jet = loop('~hiss'); }).catch(() => { /* 소리 없이도 놀 수 있다 */ });
    document.addEventListener('visibilitychange', () => { if (document.hidden) ac.suspend(); else ac.resume(); });
  };
  const play = (name, v = 1, rate = 1, wait = 0) => { if (!bank || v < .01) return; const s = ac.createBufferSource(), q = ac.createGain(), [at, len] = CLIPS[name]; s.buffer = bank; s.playbackRate.value = rate; q.gain.value = v; s.connect(q).connect(bus); s.start(ac.currentTime + wait, zero + at, len); };
  // 같은 소리가 되풀이되어도 기계처럼 들리지 않게 높이를 조금씩 바꾼다
  const vary = (k = .05) => 1 + (Math.random() - .5) * 2 * k, near = (p, v, t) => p.setTargetAtTime(v, ac.currentTime, t);
  // 더듬는 손이 가까울수록 심장 소리가 빨라진다
  const beat = () => { if (danger < .15 || ac.currentTime < nextBeat) return; nextBeat = ac.currentTime + 1.1 - danger * .6; play('beat', .25 + danger * .75); };
  const gate = (key, ms) => { const n = performance.now(); if (n - (gate[key] || 0) < ms) return false; gate[key] = n; return true; };
  // 곡 바꾸기. 최근 세 곡만 풀어 둔다
  const song = (name, v = 1, fade = 1.4) => {
    if (!ac) return; if (now && now.name === name) { if (now.v !== v && now.gain) near(now.gain.gain, v, .8); now.v = v; return; }
    if (now && now.gain) { const { gain, s } = now; near(gain.gain, 0, fade / 3); s.stop(ac.currentTime + fade * 2.4); } const me1 = now = { name, v }; if (!name) return;
    if (!discs.has(name)) discs.set(name, load(name)); const disc = discs.get(name); discs.delete(name); discs.set(name, disc); if (discs.size > 3) discs.delete(discs.keys().next().value);
    disc.then(b => { if (now !== me1) return; const s = me1.s = ac.createBufferSource(), q = me1.gain = ac.createGain(); s.buffer = b; s.loop = true; s.loopStart = RUNUP; s.loopEnd = RUNUP + SONGS[name]; q.gain.value = 0; s.connect(q).connect(tune); s.start(0, RUNUP); near(q.gain, me1.v, fade / 3); }).catch(() => { discs.delete(name); });
  };
  return {
    start, song, hiss: d => { want = d; }, level: (v, m) => { loud = v; music = m; if (ac) { bus.gain.value = v; tune.gain.value = m * 1.3; } },
    frame() { if (!bank) return; beat(); near(motor.v.gain, spin ? .3 + spin * .12 : 0, .03); if (spin) near(motor.s.playbackRate, spin === 2 ? .74 : spin === 1 ? 1 : 1.35, .05); if (spin >= 1 && !want) want = 1; spin = 0; near(jet.v.gain, want === 1 ? .16 : want ? .42 : 0, .03); if (want) near(jet.s.playbackRate, want === 1 ? .8 : want === 2 ? 1.35 : .5, .05); want = 0; },
    motor: v => { spin = v; }, danger: v => { danger = v; },
    // 둘레의 소리가 잠깐 멎는다
    duck: t => { if (!ac) return; const n = ac.currentTime, v = all.gain; v.cancelScheduledValues(n); v.setValueAtTime(1, n); v.linearRampToValueAtTime(.15, n + .12); v.setValueAtTime(.15, n + t * .6); v.linearRampToValueAtTime(1, n + t); },
    boom: r => { if (gate('b', 50)) play('boom', clamp(.45 + r * .025, .4, 1), clamp(1.3 - r * .02, .75, 1.3) * vary()); }, gem: () => { if (gate('g', 45)) { last = (last + 1) % 5; play('gem' + last, .7); } }, bell: v => play('bell', Math.min(1.2, v), vary(.03)), set: () => play('set'),
    roar: () => play('roar', 1, vary(.06)), choir: v => play('choir', v), voice: n => play(n < 8 ? 'voice0' : n < 11 ? 'voice1' : 'voice2'), crack: v => { if (gate('c', 60)) play('crack', .8, 1.2 - v * .12 * vary()); }, thud: () => { if (gate('t', 90)) play('thud', .8, vary(.1)); },
    shatter: () => play('shatter', 1, vary()), bite: () => { if (gate('i', 45)) play('bite', .8, vary(.12)); }, stomp: () => play('stomp', 1, vary()), block: () => play('block', 1, vary(.04)), toll: () => play('toll'), chime: () => play('chime'), beat: v => play('beat', v), tick: () => play('tick'), alarm: () => play('alarm'), slam: v => play('slam', Math.min(1, v), vary()),
    gaze: () => play('gaze'), charge: t => play('charge', 1, clamp(1 / t, .5, 2.4)), laser: () => play('laser', 1, vary()), shoot: () => play('shoot', 1, vary()), grab: () => play('grab', 1, vary()), screech: () => { if (gate('q', 300)) play('screech', .8, vary(.1)); },
    sell: () => play('sell'), buy: () => play('buy'), no: () => play('no'), over: () => play('over'), jump: () => play('jump', 1, vary(.08)), phase: () => play('phase', 1, vary(.05)), hurt: () => { if (gate('h', 200)) play('hurt', 1, vary()); }, note: k => play('note', .8, [523, 659, 784, 659, 587, 698, 880, 698][k % 8] / 523),
    clank: () => play('clank', 1, vary(.04)), rumble: () => play('rumble', 1, vary()), hoist: () => play('hoist', .8, vary(.03)), slide: () => play('slide'), ding: () => play('ding'), splat: () => play('splat', 1, vary(.1)), fizz: () => { if (gate('f', 70)) play('fizz', .5, vary(.15)); }
  };
})();
function sizzle() { sfx.fizz(); }

// ---------- 곡 고르기 ----------
// 평소에는 거의 비워 두고, 손이나 보스가 깨어났을 때만 곡이 앞으로 나온다
const HUSH_HOLD = 200; let chased = 0;
function score() {
  const fight = [[smith, 'vardan'], [foe, 'orgu'], [solen, 'solen']].find(([o]) => o.on && o.met && o.state !== 'sleep'); chased = mode === 'play' && depth && !fight && (palms.some(o => o.on && !o.flee) || raid.lock > 0) ? HUSH_HOLD : Math.max(0, chased - 1);
  if (mode === 'title') sfx.song('title', .9); else if (mode === 'over') sfx.song('', 1, 1);
  else if (mode === 'win') { if (robbed.size && scene.kind !== 'song' && modeT < scene.done) sfx.song('hunt', .9); else if (scene.kind !== 'pulse') sfx.song('', 1, 4); else sfx.song('dawn', .9, 3); }
  else if (!depth) sfx.song('title', .5, 3); else if (fight) { const o = fight[0]; if (o.dying > 0) sfx.song('', 1, .6); else sfx.song(fight[1], o.phase > 1 ? 1 : .85, .8); } else if (chased) sfx.song('hunt', .9, 1); else if (solen.on) sfx.song('', 1, 4); else sfx.song(depth > 3 ? 'dawn' : 'deep', .75, 3);
}
