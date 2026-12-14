// ---------- Klang: alles live mit WebAudio synthetisiert ----------
let AC = null, master = null, sfxGain = null, musGain = null, noiseBuf = null;
let musKey = 'T', musStep = 0;
const SCALES = {
  T: [57, 60, 64, 67, 69, 72, 76],
  M: [57, 60, 62, 64, 67, 69, 72],
  S: [50, 53, 55, 57, 60, 62, 65, 69],
  K: [61, 63, 66, 68, 70, 73, 75],
  D: [52, 53, 56, 57, 59, 60, 64],
  H: [55, 59, 62, 64, 66, 67, 71, 74],
  B: [62, 64, 66, 69, 71, 74, 76],
  E: [59, 62, 63, 66, 67, 70, 71],
  W: [64, 67, 69, 71, 74, 76, 79],
  M: [52, 55, 57, 58, 62, 64, 67],
  O: [48, 49, 52, 53, 55, 56, 60],
  boss: [45, 46, 49, 50, 52, 53, 56],
  final: [44, 45, 48, 50, 51, 53, 56],
  end: [60, 64, 67, 71, 72, 74, 76, 79],
  prolog: [57, 60, 64, 67, 69, 72]
};
// Eigene Musikdateien: liegen in src/music/<name>.mp3 und ersetzen die synthetische Musik
const MUSIC_FILES = { T: 'title', prolog: 'prologue', A: 'ashen_grove', U: 'clockwork_foundry', N: 'star_archive', B: 'glassbloom_garden', C: 'mirror_lake',
  F: 'frost_vaults', Y: 'sunken_dunes', H: 'heart_of_the_deep', W: 'cloud_heights', M: 'mist_marsh', O: 'obsidian_keep', E: 'echo_labyrinth',
  boss: 'boss', final: 'final_boss', end: 'ending' };
const tracks = {};
function loadTrack(k) {
  if (!MUSIC_FILES[k] || tracks[k] !== undefined) return;
  tracks[k] = null;
  const a = new Audio(); a.loop = true; a.preload = 'auto'; a.volume = 0;
  a.addEventListener('canplaythrough', () => { if (!tracks[k]) tracks[k] = a; }, { once: true });
  a.addEventListener('error', () => { tracks[k] = false; }, { once: true });
  a.src = 'music/' + MUSIC_FILES[k] + '.mp3';
}
function hasTrack(k) { return !!tracks[k]; }
setInterval(() => {
  for (const k in tracks) {
    const a = tracks[k]; if (!a) continue;
    const target = (k === musKey && SET.music > 0) ? Math.min(1, SET.music / 10) * 0.85 : 0;
    a.volume = clamp(a.volume + clamp(target - a.volume, -0.035, 0.035), 0, 1);
    if (target > 0 && a.paused) { if (k !== musKey) continue; a.play().catch(() => {}); }
    if (target === 0 && a.volume <= 0.001 && !a.paused) { a.pause(); }
  }
}, 50);
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

function initAudio() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    master = AC.createGain(); master.connect(AC.destination);
    const comp = AC.createDynamicsCompressor(); comp.connect(master);
    sfxGain = AC.createGain(); sfxGain.connect(comp);
    musGain = AC.createGain();
    const dl = AC.createDelay(1); dl.delayTime.value = 0.43;
    const fb = AC.createGain(); fb.gain.value = 0.42;
    const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1700;
    musGain.connect(comp); musGain.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(comp);
    noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    applyVol();
    setInterval(musicTick, 400);
  } catch (e) { AC = null; }
}
function applyVol() {
  if (!AC) return;
  sfxGain.gain.value = SET.sfx / 10 * 0.75;
  musGain.gain.value = SET.music / 10 * 0.4;
}
function setMusic(k) { if (k !== musKey && tracks[k] && tracks[k].paused) { tracks[k].currentTime = 0; } musKey = k; loadTrack(k); }

function musicTick() {
  if (!AC || document.hidden || SET.music === 0 || hasTrack(musKey)) return;
  musStep++;
  const sc = SCALES[musKey] || SCALES.A || SCALES.M, boss = musKey === 'boss' || musKey === 'final';
  if (musStep % (boss ? 8 : 16) === 1) pad(sc[0] - 12, boss ? 3.4 : 6.6, boss);
  if (boss) {
    if (musStep % 2 === 0) pluck(sc[0] - 24 + (musStep % 8 === 0 ? 7 : 0), 0.35, 'triangle', 0.28);
    if (Math.random() < 0.55) pluck(sc[(Math.random() * sc.length) | 0], 0.35, 'square', 0.045);
  } else if (Math.random() < (musKey === 'end' ? 0.6 : 0.36)) {
    pluck(sc[(Math.random() * sc.length) | 0] + (Math.random() < 0.25 ? 12 : 0), 2.2, 'sine', 0.13);
  }
}
function pluck(m, dur, type, vol) {
  const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.value = mtof(m);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(musGain); o.start(t); o.stop(t + dur + 0.05);
}
function pad(m, dur, boss) {
  const t = AC.currentTime, f = AC.createBiquadFilter();
  f.type = 'lowpass'; f.frequency.value = boss ? 900 : 520;
  const g = AC.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(boss ? 0.08 : 0.065, t + dur * 0.35);
  g.gain.linearRampToValueAtTime(0.0001, t + dur);
  f.connect(g); g.connect(musGain);
  [0, 7, 12].forEach(iv => [-7, 7].forEach(dt => {
    const o = AC.createOscillator(); o.type = 'sawtooth';
    o.frequency.value = mtof(m + iv); o.detune.value = dt;
    o.connect(f); o.start(t); o.stop(t + dur + 0.1);
  }));
}

function sfx(k) {
  if (!AC || SET.sfx === 0) return;
  const t = AC.currentTime;
  const tone = (f1, f2, d, type, v, delay = 0) => {
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f1, t + delay);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + delay + d);
    g.gain.setValueAtTime(0.0001, t + delay);
    g.gain.exponentialRampToValueAtTime(v, t + delay + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + delay + d);
    o.connect(g); g.connect(sfxGain); o.start(t + delay); o.stop(t + delay + d + 0.03);
  };
  const noise = (d, f, v, type = 'bandpass', q = 1) => {
    const s = AC.createBufferSource(); s.buffer = noiseBuf;
    const fl = AC.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    const g = AC.createGain();
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(fl); fl.connect(g); g.connect(sfxGain);
    s.start(t, Math.random() * 0.5); s.stop(t + d);
  };
  switch (k) {
    case 'jump': tone(210, 420, 0.12, 'triangle', 0.16); noise(0.08, 1500, 0.06); break;
    case 'double': tone(330, 900, 0.2, 'triangle', 0.14); noise(0.2, 3000, 0.1); break;
    case 'land': noise(0.08, 400, 0.12, 'lowpass'); break;
    case 'slash': noise(0.1, 2600, 0.28, 'highpass'); tone(900, 300, 0.07, 'sine', 0.04); break;
    case 'hit': tone(170, 55, 0.14, 'square', 0.1); noise(0.09, 1100, 0.25); break;
    case 'kill': noise(0.25, 1800, 0.22); tone(320, 70, 0.25, 'triangle', 0.14); break;
    case 'hurt': tone(320, 45, 0.4, 'sawtooth', 0.18); noise(0.3, 700, 0.25, 'lowpass'); break;
    case 'dash': noise(0.22, 900, 0.3, 'bandpass', 0.7); tone(140, 380, 0.15, 'sine', 0.06); break;
    case 'break': noise(0.5, 380, 0.45, 'lowpass'); tone(95, 35, 0.45, 'sine', 0.35); break;
    case 'boom': tone(85, 28, 0.55, 'sine', 0.5); noise(0.4, 300, 0.35, 'lowpass'); break;
    case 'shoot': tone(620, 210, 0.16, 'sine', 0.07); break;
    case 'spit': tone(380, 140, 0.14, 'sine', 0.08); noise(0.1, 900, 0.06); break;
    case 'cast': tone(480, 1300, 0.32, 'sawtooth', 0.07); noise(0.3, 4200, 0.14); break;
    case 'heal': [0, 0.08, 0.16].forEach((dl, i) => tone(523 * [1, 1.26, 1.5][i], 523 * [1, 1.26, 1.5][i] * 2, 0.45, 'sine', 0.09, dl)); break;
    case 'pick': tone(660, 1320, 0.28, 'sine', 0.14); tone(990, 1980, 0.4, 'sine', 0.08, 0.06); break;
    case 'rest': [0, 0.15, 0.3].forEach((dl, i) => tone([392, 494, 587][i], [392, 494, 587][i], 1.0, 'sine', 0.09, dl)); break;
    case 'boss': tone(55, 38, 1.8, 'sawtooth', 0.22); noise(1.4, 200, 0.2, 'lowpass'); break;
    case 'roar': tone(110, 50, 0.9, 'sawtooth', 0.2); noise(0.8, 500, 0.3); break;
    case 'menu': tone(520, 620, 0.05, 'sine', 0.06); break;
    case 'select': tone(520, 1040, 0.12, 'sine', 0.08); break;
    case 'ability': [0, 0.12, 0.24, 0.36].forEach((dl, i) => tone([523, 659, 784, 1047][i], [523, 659, 784, 1047][i], 1.2, 'triangle', 0.08, dl)); break;
    case 'step': noise(0.04, 300, 0.035, 'lowpass'); break;
    case 'wall': noise(0.06, 600, 0.06, 'lowpass'); break;
  }
}
