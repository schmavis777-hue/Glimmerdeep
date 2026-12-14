// ---------- Eingabe: Tastatur + Gamepad ----------
const KEYMAP = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  Space: 'jump', KeyZ: 'jump', KeyY: 'jump', KeyK: 'jump',
  KeyX: 'attack', KeyJ: 'attack',
  KeyC: 'dash', ShiftLeft: 'dash', ShiftRight: 'dash', KeyL: 'dash',
  KeyV: 'cast', KeyI: 'cast',
  KeyF: 'heal', KeyH: 'heal',
  KeyM: 'map', Tab: 'map',
  Escape: 'pause', KeyP: 'pause',
  Enter: 'enter', NumpadEnter: 'enter', Delete: 'del', Backspace: 'del'
};
const ACTIONS = ['left', 'right', 'up', 'down', 'jump', 'attack', 'dash', 'cast', 'heal', 'map', 'pause', 'enter', 'del'];
const kh = {}, kp = {};
let gpPrev = {}, anyKey = false;
const inp = { h: {}, p: {} };

addEventListener('keydown', e => {
  anyKey = true;
  initAudio();
  if (e.code === 'F11' || e.code === 'F12') return;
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
  for (const gp of pads) {
    if (!gp) continue;
    const b = i => gp.buttons[i] && gp.buttons[i].pressed;
    const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
    if (ax < -0.4 || b(14)) gh.left = 1;
    if (ax > 0.4 || b(15)) gh.right = 1;
    if (ay < -0.5 || b(12)) gh.up = 1;
    if (ay > 0.5 || b(13)) gh.down = 1;
    if (b(0)) gh.jump = 1;
    if (b(2)) gh.attack = 1;
    if (b(1) || b(5) || b(7)) gh.dash = 1;
    if (b(3)) gh.cast = 1;
    if (b(4) || b(6)) gh.heal = 1;
    if (b(8)) gh.map = 1;
    if (b(9)) gh.pause = 1;
  }
  for (const a of ACTIONS) {
    inp.h[a] = !!(held[a] || gh[a]);
    inp.p[a] = !!(kp[a] || (gh[a] && !gpPrev[a]));
  }
  if (Object.keys(gh).length && Object.keys(gh).some(k => !gpPrev[k])) anyKey = true;
  gpPrev = gh;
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
