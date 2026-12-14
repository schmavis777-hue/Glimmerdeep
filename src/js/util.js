// ---------- Grundlagen ----------
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const VW = 960, VH = 540, T = 20, W = 48, H = 27, FLOOR = 500;

// Render-Skalierung: das Spiel rechnet in 960x540, gezeichnet wird in voller Bildschirmauflösung (bis 4K)
let RS = 1;
function fit() {
  const s = Math.min(innerWidth / VW, innerHeight / VH);
  cv.style.width = Math.floor(VW * s) + 'px';
  cv.style.height = Math.floor(VH * s) + 'px';
}
function computeRS() {
  const dpr = window.devicePixelRatio || 1;
  const cap = [1.34, 2, 4][SET.gfx === undefined ? 2 : SET.gfx];
  let s = Math.min(innerWidth * dpr / VW, innerHeight * dpr / VH, cap);
  return Math.max(1, Math.round(s * 4) / 4);
}
function applyRes() {
  const s = computeRS();
  if (s !== RS || cv.width !== Math.round(VW * s)) {
    RS = s; cv.width = Math.round(VW * RS); cv.height = Math.round(VH * RS);
    if (typeof onResChange === 'function') onResChange();
  }
  fit();
}
addEventListener('resize', () => applyRes());

// Offscreen-Canvas in logischen Einheiten, intern in voller Auflösung
const mk = (w, h, sc) => {
  sc = sc || RS;
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * sc)); c.height = Math.max(1, Math.round(h * sc));
  c.lw = w; c.lh = h; c.sc = sc;
  const g = c.getContext('2d'); g.setTransform(sc, 0, 0, sc, 0, 0); c.g = g;
  return c;
};
function dI(c, x, y, w, h) { ctx.drawImage(c, x, y, w === undefined ? c.lw : w, h === undefined ? c.lh : h); }
function mulberry(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const R = Math.random;
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
function circleRect(c, r) {
  const nx = clamp(c.x, r.x, r.x + r.w), ny = clamp(c.y, r.y, r.y + r.h), dx = c.x - nx, dy = c.y - ny;
  return dx * dx + dy * dy < c.r * c.r;
}
function hexA(h, a) {
  const n = parseInt(h.slice(1), 16);
  return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')';
}
function circ(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }

const SKEY = 'glimmertief_save_v1', SETKEY = 'glimmertief_settings_v1';
let SET = { lang: 'de', music: 6, sfx: 8, shake: 1, gfx: 2 };
try { const s = JSON.parse(localStorage.getItem(SETKEY) || 'null'); if (s) Object.assign(SET, s); } catch (e) {}
function saveSet() {
  try { localStorage.setItem(SETKEY, JSON.stringify(SET)); } catch (e) {}
  if (typeof applyVol === 'function') applyVol();
}
const IS_DESKTOP = !!window.desktop;
const GAME_VERSION = (window.desktop && window.desktop.version) || '1.3.0';
const SERIF = 'Georgia, "Palatino Linotype", "Book Antiqua", serif';
const SANS = '"Segoe UI", system-ui, sans-serif';
