// ---------- Eingabe: Tastatur + Gamepad, frei belegbar ----------
const BIND_ACTIONS = ['left', 'right', 'up', 'down', 'jump', 'attack', 'dash', 'cast', 'heal', 'map', 'pause'];
const DEFAULT_KEYS = {
  left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'],
  jump: ['Space', 'KeyZ'], attack: ['KeyX', 'KeyJ'], dash: ['KeyC', 'ShiftLeft'], cast: ['KeyV', 'KeyI'],
  heal: ['KeyF', 'KeyH'], map: ['KeyM', 'Tab'], pause: ['Escape', 'KeyP']
};
const DEFAULT_PAD = { jump: [0], attack: [2], dash: [1, 5, 7], cast: [3], heal: [4, 6], map: [8], pause: [9] };
const FIXED_KEYS = { Enter: 'enter', NumpadEnter: 'enter', Delete: 'del', Backspace: 'del' };
const ACTIONS = ['left', 'right', 'up', 'down', 'jump', 'attack', 'dash', 'cast', 'heal', 'map', 'pause', 'enter', 'del'];
const PAD_NAMES = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Select', 'Start', 'LS', 'RS', '▲', '▼', '◀', '▶', 'Home'];

if (!SET.keys) SET.keys = JSON.parse(JSON.stringify(DEFAULT_KEYS));
if (!SET.pad) SET.pad = JSON.parse(JSON.stringify(DEFAULT_PAD));
for (const a of BIND_ACTIONS) { if (!SET.keys[a]) SET.keys[a] = DEFAULT_KEYS[a].slice(); }
for (const a in DEFAULT_PAD) if (!SET.pad[a]) SET.pad[a] = DEFAULT_PAD[a].slice();

let KEYMAP = {};
function rebuildKeymap() {
  KEYMAP = Object.assign({}, FIXED_KEYS);
  for (const a of BIND_ACTIONS) for (const c of SET.keys[a]) if (c) KEYMAP[c] = a;
}
rebuildKeymap();
function resetBindings() { SET.keys = JSON.parse(JSON.stringify(DEFAULT_KEYS)); SET.pad = JSON.parse(JSON.stringify(DEFAULT_PAD)); rebuildKeymap(); saveSet(); }

// Tastennamen passend zum echten Tastaturlayout (z. B. QWERTZ)
let layoutMap = null;
try { if (navigator.keyboard && navigator.keyboard.getLayoutMap) navigator.keyboard.getLayoutMap().then(m => { layoutMap = m; }).catch(() => {}); } catch (e) {}
function keyLabel(code) {
  if (!code) return '—';
  const sp = { Space: SET.lang === 'de' ? 'Leertaste' : 'Space', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', ShiftLeft: 'Shift L', ShiftRight: 'Shift R',
    ControlLeft: 'Strg L', ControlRight: 'Strg R', AltLeft: 'Alt', AltRight: 'Alt Gr', Escape: 'Esc', Tab: 'Tab', Enter: 'Enter', Backspace: '⌫', CapsLock: 'Caps' };
  if (sp[code]) return sp[code];
  if (layoutMap && layoutMap.get(code)) return layoutMap.get(code).toUpperCase();
  return code.replace(/^Key/, '').replace(/^Digit/, '').replace(/^Numpad/, 'Num ');
}
function padLabel(i) { return i === undefined ? '—' : (PAD_NAMES[i] || 'B' + i); }

// Belegung aufnehmen
let bindCapture = null; // { action, col }
let lastDevice = 'kb';
const kh = {}, kp = {};
let gpPrev = {}, gpRawPrev = [], anyKey = false;
const inp = { h: {}, p: {} };

addEventListener('keydown', e => {
  anyKey = true; lastDevice = 'kb';
  initAudio();
  if (e.code === 'F11' || e.code === 'F12') return;
  if (bindCapture) {
    e.preventDefault();
    if (e.repeat) return;
    if (bindCapture.col < 2) {
      if (e.code !== 'Escape' || bindCapture.action === 'pause') {
        if (e.code === 'Escape' && bindCapture.action !== 'pause') { bindCapture = null; return; }
        for (const a of BIND_ACTIONS) SET.keys[a] = SET.keys[a].map(c => c === e.code ? '' : c);
        SET.keys[bindCapture.action][bindCapture.col] = e.code;
        rebuildKeymap(); saveSet(); sfx('select');
      }
    }
    bindCapture = null;
    return;
  }
  const a = KEYMAP[e.code];
  if (a) {
    e.preventDefault();
    if (!e.repeat) kp[a] = true;
    kh[e.code] = a;
  }
});
addEventListener('keyup', e => { delete kh[e.code]; });
addEventListener('blur', () => { for (const k in kh) delete kh[k]; });
addEventListener('mousedown', () => { anyKey = true; initAudio(); cv.focus(); });

function pollInput() {
  const held = {};
  for (const code in kh) held[kh[code]] = true;
  const gh = {};
  let pads = [];
  try { pads = navigator.getGamepads ? navigator.getGamepads() : []; } catch (e) {}
  const raw = [];
  for (const gp of pads) {
    if (!gp) continue;
    const b = i => gp.buttons[i] && gp.buttons[i].pressed;
    gp.buttons.forEach((bt, i) => { if (bt && bt.pressed) raw[i] = true; });
    const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
    if (ax < -0.4 || b(14)) gh.left = 1;
    if (ax > 0.4 || b(15)) gh.right = 1;
    if (ay < -0.5 || b(12)) gh.up = 1;
    if (ay > 0.5 || b(13)) gh.down = 1;
    for (const a in SET.pad) for (const i of SET.pad[a]) if (b(i)) gh[a] = 1;
  }
  if (raw.some((v, i) => v && !gpRawPrev[i])) lastDevice = 'pad';
  // Tastatur-Aufnahme mit einem Controller-Knopf abbrechen
  if (bindCapture && bindCapture.col < 2 && raw.some((v, i) => v && !gpRawPrev[i])) {
    bindCapture = null; gpRawPrev = raw; gpPrev = gh;
    for (const a2 of ACTIONS) { inp.h[a2] = false; inp.p[a2] = false; }
    inp.p.confirm = inp.p.back = false;
    return;
  }
  if (bindCapture && bindCapture.col === 2) {
    for (let i = 0; i < raw.length; i++) if (raw[i] && !gpRawPrev[i] && i < 12) {
      const a = bindCapture.action;
      for (const k in SET.pad) SET.pad[k] = SET.pad[k].filter(x => x !== i || k === a);
      SET.pad[a] = [i].concat((SET.pad[a] || []).filter(x => x !== i).slice(1));
      saveSet(); sfx('select'); bindCapture = null;
      gpRawPrev = raw; gpPrev = gh;
      for (const a2 of ACTIONS) { inp.h[a2] = false; inp.p[a2] = false; }
      inp.p.confirm = inp.p.back = false;
      return;
    }
  }
  gpRawPrev = raw;
  for (const a of ACTIONS) {
    inp.h[a] = !!(held[a] || gh[a]);
    inp.p[a] = !!(kp[a] || (gh[a] && !gpPrev[a]));
  }
  if (Object.keys(gh).some(k => !gpPrev[k])) anyKey = true;
  gpPrev = gh;
  if (bindCapture) { for (const a of ACTIONS) inp.p[a] = false; }
  inp.p.confirm = inp.p.enter || inp.p.jump || inp.p.attack;
  inp.p.back = inp.p.pause;
}
function endInput() { for (const k in kp) delete kp[k]; anyKey = false; }

function rumble(mag, dur) {
  if (SET.rumble === 0) return;
  try {
    for (const gp of navigator.getGamepads ? navigator.getGamepads() : []) {
      if (gp && gp.vibrationActuator) gp.vibrationActuator.playEffect('dual-rumble', { duration: dur, strongMagnitude: mag, weakMagnitude: mag * 0.6 });
    }
  } catch (e) {}
}
