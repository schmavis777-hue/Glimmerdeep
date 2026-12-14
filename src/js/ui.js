// ---------- Oberfläche: HUD, Menüs, Karte, Händler, Talismane, Prolog, Ending ----------
let modal = null, banner = null, titleCard = null, toast = null;
let menus = [];          // Menüstapel
let overlay = null;      // 'map' | 'charms' | 'shop' | 'carto' | 'controls' | 'slots' | 'echo'
let ovSel = 0, ovScroll = 0, ovMsg = null;

function showModal(title, lines, cb) { modal = { title, lines, t: 0, cb }; }
function toastMsg(s) { toast = { s, t: 0 }; }

// ----- Text-Helfer -----
function txt(s, x, y, size, col, align = 'center', font = SANS, weight = '') {
  ctx.font = weight + ' ' + size + 'px ' + font; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = col; ctx.fillText(s, x, y);
}
function wrap(s, maxW, size, font = SANS) {
  ctx.font = size + 'px ' + font;
  const words = String(s).split(' '), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur);
  return lines;
}
function panel(x, y, w, h, a = 0.88) {
  ctx.fillStyle = 'rgba(6,6,12,' + a + ')'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(255,214,150,0.35)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.strokeStyle = 'rgba(255,214,150,0.12)'; ctx.strokeRect(x + 4.5, y + 4.5, w - 9, h - 9);
}
function fmtTime(f) { const s = Math.floor(f / 60), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, ss = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(ss).padStart(2, '0'); }
function fmtSec(f) { return (f / 60).toFixed(2) + 's'; }
function emberIcon(x, y, s, full, col = '#ff9a40') {
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(0, s); ctx.quadraticCurveTo(-s * 0.9, s * 0.3, -s * 0.5, -s * 0.2); ctx.quadraticCurveTo(-s * 0.2, -s * 0.6, 0, -s); ctx.quadraticCurveTo(s * 0.2, -s * 0.6, s * 0.5, -s * 0.2); ctx.quadraticCurveTo(s * 0.9, s * 0.3, 0, s); ctx.closePath();
  if (full) { const g = ctx.createLinearGradient(0, -s, 0, s); g.addColorStop(0, '#fff2c8'); g.addColorStop(0.5, col); g.addColorStop(1, '#a03a10'); ctx.fillStyle = g; ctx.fill(); }
  else { ctx.fillStyle = 'rgba(20,14,12,0.8)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,190,120,0.35)'; ctx.lineWidth = 1.2; ctx.stroke(); }
  ctx.restore();
}
function charmIcon(i, x, y, r, on) {
  const hue = (i * 47) % 360;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = on ? 'hsl(' + hue + ',60%,30%)' : 'rgba(40,36,48,0.9)';
  circ(ctx, 0, 0, r);
  ctx.strokeStyle = on ? 'hsl(' + hue + ',80%,70%)' : 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = on ? 'hsl(' + hue + ',90%,80%)' : 'rgba(255,255,255,0.4)';
  const n = 3 + (i % 5), rr = r * 0.5;
  ctx.beginPath();
  for (let k = 0; k < n * 2; k++) { const a = -Math.PI / 2 + k * Math.PI / n, q = k % 2 ? rr * 0.45 : rr; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

// ----- Generische Menüs -----
function pushMenu(m) { m.i = m.i || 0; menus.push(m); }
function popMenu() { menus.pop(); sfx('menu'); }
function topMenu() { return menus[menus.length - 1]; }
function menuInput(m) {
  const items = m.items.filter(it => !it.hide || !it.hide());
  if (!items.length) return;
  m.i = clamp(m.i, 0, items.length - 1);
  if (inp.p.up) { m.i = (m.i + items.length - 1) % items.length; sfx('menu'); }
  if (inp.p.down) { m.i = (m.i + 1) % items.length; sfx('menu'); }
  const it = items[m.i];
  if (it.adj) { if (inp.p.left) { it.adj(-1); sfx('menu'); } if (inp.p.right) { it.adj(1); sfx('menu'); } }
  if (inp.p.enter || inp.p.jump || inp.p.attack) {
    if (it.dis && it.dis()) { sfx('hurt'); }
    else if (it.act) { sfx('select'); it.act(); }
    else if (it.adj) { it.adj(1); sfx('menu'); }
  } else if ((inp.p.pause || inp.p.dash) && m.back !== false) { if (m.back) m.back(); else popMenu(); }
}
function drawMenu(m, cx, cy, opts = {}) {
  const items = m.items.filter(it => !it.hide || !it.hide());
  const lh = opts.lh || 40, maxV = opts.max || 7;
  if (m.title) txt(m.title, cx, cy - 64, opts.titleSize || 30, '#f6e8c8', 'center', SERIF);
  if (m.sub) txt(m.sub, cx, cy - 30, 15, 'rgba(240,225,200,0.65)', 'center', SERIF, 'italic');
  const start = items.length > maxV ? clamp(m.i - Math.floor(maxV / 2), 0, items.length - maxV) : 0;
  if (start > 0) txt('▲', cx, cy - 30, 12, 'rgba(255,220,180,0.5)');
  if (start + maxV < items.length) txt('▼', cx, cy + maxV * lh - 12, 12, 'rgba(255,220,180,0.5)');
  items.forEach((it, i) => {
    if (i < start || i >= start + maxV) return;
    const y = cy + (i - start) * lh + (m.sub ? 10 : 0);
    const sel = i === m.i, label = typeof it.label === 'function' ? it.label() : it.label;
    const dis = it.dis && it.dis();
    if (sel) {
      const w = Math.max(260, (ctx.measureText(label).width || 200) + 80);
      const g = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
      g.addColorStop(0, 'rgba(255,170,90,0)'); g.addColorStop(0.5, 'rgba(255,170,90,0.16)'); g.addColorStop(1, 'rgba(255,170,90,0)');
      ctx.fillStyle = g; ctx.fillRect(cx - w / 2, y - 16, w, 32);
    }
    txt(label, cx, y, opts.size || 21, dis ? 'rgba(200,190,180,0.35)' : sel ? '#fff3d8' : 'rgba(235,220,200,0.7)', 'center', SERIF);
    if (sel) {
      ctx.font = (opts.size || 21) + 'px ' + SERIF;
      const w = ctx.measureText(label).width;
      drawFlame(cx - w / 2 - 22, y + 7, 7, FLAMES[SET.flame || 0]);
      drawFlame(cx + w / 2 + 22, y + 7, 7, FLAMES[SET.flame || 0]);
    }
  });
  if (opts.hint !== false) txt(L().menuHint, VW / 2, VH - 22, 13, 'rgba(230,215,195,0.45)');
}
const bar = v => '■'.repeat(v) + '□'.repeat(10 - v);
function settingsMenu() {
  const T2 = L;
  return {
    title: T2().settings, items: [
      { label: () => L().lang + ':  ' + L().langname, adj: () => { SET.lang = SET.lang === 'de' ? 'en' : 'de'; saveSet(); } },
      { label: () => L().music + '  ' + bar(SET.music), adj: d => { SET.music = clamp(SET.music + d, 0, 10); saveSet(); } },
      { label: () => L().sfx + '  ' + bar(SET.sfx), adj: d => { SET.sfx = clamp(SET.sfx + d, 0, 10); saveSet(); } },
      { label: () => L().shake + ':  ' + (SET.shake ? L().on : L().off), adj: () => { SET.shake = SET.shake ? 0 : 1; saveSet(); } },
      { label: () => L().rumble + ':  ' + (SET.rumble !== 0 ? L().on : L().off), adj: () => { SET.rumble = SET.rumble === 0 ? 1 : 0; saveSet(); rumble(0.6, 200); } },
      { label: () => L().timer + ':  ' + (SET.timer ? L().on : L().off), adj: () => { SET.timer = SET.timer ? 0 : 1; saveSet(); } },
      { label: () => L().gfx + ':  ' + L().gfxNames[SET.gfx === undefined ? 2 : SET.gfx], adj: d => { SET.gfx = clamp((SET.gfx === undefined ? 2 : SET.gfx) + d, 0, 2); saveSet(); applyRes(); } },
      { label: () => L().binds, act: () => { overlay = 'binds'; ovSel = 0; ovCol = lastDevice === 'pad' ? 2 : 0; } },
      { label: () => L().fullscreen, act: toggleFullscreen },
      { label: () => L().customize, act: () => pushMenu(customizeMenu()), hide: () => mode !== 'title' },
      { label: () => L().back, act: popMenu }
    ]
  };
}
function customizeMenu() {
  return {
    title: L().customize, items: [
      { label: () => L().titleScene + ':  ' + L().zones[SET.titleScene || 'A'][0], adj: d => {
        const seen = ZK.filter(k => (SET.seen || ['A']).includes(k));
        let i = seen.indexOf(SET.titleScene || 'A'); i = (i + d + seen.length) % seen.length; SET.titleScene = seen[i]; amb = []; saveSet();
      } },
      { label: () => L().flame + ':  ' + L().flames[SET.flame || 0], adj: d => {
        const n = SET.gold ? 7 : 6; SET.flame = ((SET.flame || 0) + d + n) % n; saveSet();
      } },
      { label: () => L().back, act: popMenu }
    ]
  };
}
function toggleFullscreen() {
  if (window.desktop) window.desktop.toggleFullscreen();
  else { try { if (!document.fullscreenElement) document.documentElement.requestFullscreen(); else document.exitFullscreen(); } catch (e) {} }
}

// ----- Titelbildschirm -----
function titleMenu() {
  return {
    back: false, items: [
      { label: () => L().play, act: () => { overlay = 'slots'; ovSel = 0; ovMsg = null; } },
      { label: () => L().echo, act: () => { overlay = 'echo'; ovSel = 0; ovScroll = 0; } },
      { label: () => L().settings, act: () => pushMenu(settingsMenu()) },
      { label: () => L().controls, act: () => { overlay = 'binds'; ovSel = 0; ovCol = lastDevice === 'pad' ? 2 : 0; } },
      { label: () => L().quitGame, act: () => window.desktop && window.desktop.quit(), hide: () => !IS_DESKTOP }
    ]
  };
}
function drawTitle() {
  const z = SET.titleScene || 'A', zb = getZB(z);
  dI(zb.bg, 0, 0);
  dI(zb.far, -40 + Math.sin(time * 0.002) * 36, 0);
  dI(zb.mid, -40 + Math.sin(time * 0.003) * 50, 0);
  updateAmb(z); drawAmb();
  // Felsvorsprung mit Funke
  const Z = ZONES[z];
  ctx.fillStyle = Z.deep; ctx.beginPath(); ctx.moveTo(0, VH); ctx.lineTo(0, 430); ctx.quadraticCurveTo(160, 410, 300, 440); ctx.lineTo(330, VH); ctx.fill();
  ctx.fillStyle = Z.rock2; ctx.fillRect(0, 428, 300, 3);
  const sp = { x: 190, y: 430 };
  ctx.save(); ctx.translate(sp.x, sp.y); ctx.scale(1.8, 1.8);
  Object.assign(player, { x: -7, y: -24, face: 1, onGround: true, vx: 0, vy: 0, atkT: 0, dashT: 0, sliding: false, inv: 0, healT: 0 });
  player.anim = time; updateCloth();
  drawPlayer();
  ctx.restore();
  // Licht
  lctx.globalCompositeOperation = 'source-over'; lctx.clearRect(0, 0, VW, VH);
  lctx.fillStyle = 'rgba(2,2,6,0.5)'; lctx.fillRect(0, 0, VW, VH);
  lctx.globalCompositeOperation = 'destination-out';
  const lg = lctx.createRadialGradient(sp.x, sp.y - 40, 0, sp.x, sp.y - 40, 300); lg.addColorStop(0, 'rgba(0,0,0,1)'); lg.addColorStop(1, 'rgba(0,0,0,0)');
  lctx.fillStyle = lg; lctx.fillRect(0, 0, VW, VH);
  dI(lightCv, 0, 0); dI(zb.fore, -80 + Math.sin(time * 0.004) * 30, 0); dI(vig, 0, 0); drawGrain();
  // Titel
  ctx.save(); ctx.shadowColor = FLAMES[SET.flame || 0]; ctx.shadowBlur = 30 + Math.sin(time * 0.04) * 8;
  txt(L().game, 620, 150, 72, '#f8ecd2', 'center', SERIF, 'bold');
  ctx.restore();
  txt(L().title_sub, 620, 205, 19, 'rgba(245,230,205,0.75)', 'center', SERIF, 'italic');
  ctx.strokeStyle = 'rgba(255,214,150,0.4)'; ctx.beginPath(); ctx.moveTo(470, 232); ctx.lineTo(770, 232); ctx.stroke();
  if (!menus.length) pushMenu(titleMenu());
  if (!overlay) drawMenu(topMenu(), 620, menus.length > 1 ? 330 : 300, { size: menus.length > 1 ? 18 : 22, lh: menus.length > 1 ? 32 : 42, titleSize: 24, max: menus.length > 1 ? 5 : 7 });
  txt('v' + GAME_VERSION, VW - 14, VH - 12, 12, 'rgba(255,255,255,0.4)', 'right');
}

// ----- Spielstände -----
function slotInfo(i) { try { const s = JSON.parse(localStorage.getItem('glimmertief_slot_' + i) || 'null'); return s; } catch (e) { return null; } }
function completion(g) {
  const bosses = BOSS_ROOMS.filter(r => g.state[r] && g.state[r].b).length;
  const vis = Object.keys(g.visited).length;
  return Math.min(100, Math.round(bosses / 31 * 40 + g.shards / 24 * 15 + (g.charms.length / 20) * 15 + vis / ALL_ROOMS.length * 30));
}
function updateSlots() {
  if (ovMsg) {
    if (inp.p.left || inp.p.right) ovMsg.yes = !ovMsg.yes;
    if (inp.p.enter || inp.p.jump || inp.p.attack) { if (ovMsg.yes) ovMsg.act(); ovMsg = null; sfx('select'); }
    if (inp.p.pause || inp.p.dash) ovMsg = null;
    return;
  }
  if (overlay === 'mode') {
    if (inp.p.up) { ovSel = (ovSel + 2) % 3; sfx('menu'); }
    if (inp.p.down) { ovSel = (ovSel + 1) % 3; sfx('menu'); }
    if (inp.p.enter || inp.p.jump || inp.p.attack) { sfx('select'); overlay = null; menus = []; newGame(pendingSlot, ovSel); }
    if (inp.p.pause || inp.p.dash) { overlay = 'slots'; ovSel = pendingSlot; }
    return;
  }
  if (inp.p.up) { ovSel = (ovSel + 2) % 3; sfx('menu'); }
  if (inp.p.down) { ovSel = (ovSel + 1) % 3; sfx('menu'); }
  const info = slotInfo(ovSel);
  if (inp.p.enter || inp.p.jump || inp.p.attack) {
    sfx('select');
    if (info && !info.dead) { overlay = null; menus = []; loadGame(ovSel); }
    else { pendingSlot = ovSel; overlay = 'mode'; ovSel = 1; }
  }
  if ((inp.p.del || inp.p.cast) && info) {
    const s = ovSel;
    ovMsg = { text: L().delConfirm, yes: false, act: () => { try { localStorage.removeItem('glimmertief_slot_' + s); } catch (e) {} sfx('break'); } };
  }
  if (inp.p.pause || inp.p.dash) overlay = null;
}
let pendingSlot = 0;
function drawSlots() {
  ctx.fillStyle = 'rgba(3,3,8,0.95)'; ctx.fillRect(0, 0, VW, VH);
  if (overlay === 'mode') {
    txt(L().modeTitle, VW / 2, 110, 30, '#f6e8c8', 'center', SERIF);
    L().modes.forEach(([n, d], i) => {
      const y = 190 + i * 100, sel = i === ovSel;
      panel(230, y - 36, 500, 78, sel ? 0.95 : 0.6);
      if (sel) { ctx.strokeStyle = FLAMES[SET.flame || 0]; ctx.lineWidth = 2; ctx.strokeRect(231, y - 35, 498, 76); }
      txt(n, 260, y - 10, 24, i === 2 ? '#ff8a7a' : '#fff3d8', 'left', SERIF);
      txt(d, 260, y + 18, 14, 'rgba(230,215,195,0.7)', 'left');
    });
    txt(L().menuHint, VW / 2, VH - 22, 13, 'rgba(230,215,195,0.45)');
    return;
  }
  txt(L().slots, VW / 2, 70, 30, '#f6e8c8', 'center', SERIF);
  for (let i = 0; i < 3; i++) {
    const s = slotInfo(i), y = 130 + i * 120, sel = i === ovSel;
    panel(160, y, 640, 100, sel ? 0.95 : 0.6);
    if (sel) { ctx.strokeStyle = FLAMES[SET.flame || 0]; ctx.lineWidth = 2; ctx.strokeRect(161, y + 1, 638, 98); }
    txt(L().slot + ' ' + (i + 1), 190, y + 26, 16, 'rgba(240,225,200,0.6)', 'left', SERIF);
    if (!s) { txt(L().empty, 480, y + 54, 20, 'rgba(240,225,200,0.5)', 'center', SERIF, 'italic'); continue; }
    const z = zoneAt(...s.room.split(',').map(Number)) || 'A';
    { const fz = getZB(z).far; ctx.drawImage(fz, 0, 0, 600 * fz.sc, 300 * fz.sc, 620, y + 8, 170, 84); }
    txt(L().zones[z][0], 190, y + 56, 22, s.dead ? '#a08080' : '#fff3d8', 'left', SERIF);
    txt(L().modes[s.mode][0] + (s.dead ? ' · ' + L().deadTag : ''), 190, y + 82, 13, s.mode === 2 ? '#ff8a7a' : 'rgba(230,215,195,0.65)', 'left');
    for (let k = 0; k < 7; k++) { ctx.fillStyle = k < s.cores ? '#ffd27a' : 'rgba(255,255,255,0.15)'; ctx.save(); ctx.translate(430 + k * 16, y + 30); ctx.rotate(Math.PI / 4); ctx.fillRect(-4, -4, 8, 8); ctx.restore(); }
    txt(fmtTime(s.time) + '   ·   ' + completion(s) + '%   ·   ' + s.glimmer + ' ' + L().glimmer, 430, y + 60, 14, 'rgba(230,215,195,0.75)', 'left');
  }
  txt(L().delHint + '      ' + L().menuHint, VW / 2, VH - 22, 12, 'rgba(230,215,195,0.45)');
  if (ovMsg) {
    panel(250, 200, 460, 140, 0.97);
    txt(ovMsg.text, VW / 2, 245, 18, '#fff3d8', 'center', SERIF);
    txt(L().yes, VW / 2 - 70, 295, 20, ovMsg.yes ? '#ff9a7a' : 'rgba(230,215,195,0.5)', 'center', SERIF);
    txt(L().no, VW / 2 + 70, 295, 20, !ovMsg.yes ? '#fff3d8' : 'rgba(230,215,195,0.5)', 'center', SERIF);
  }
}

// ----- Steuerung -----
function drawControls() {
  ctx.fillStyle = 'rgba(3,3,8,0.95)'; ctx.fillRect(0, 0, VW, VH);
  txt(L().controls, VW / 2, 60, 30, '#f6e8c8', 'center', SERIF);
  const h = L().ctlHead;
  txt(h[0], 120, 110, 14, 'rgba(255,200,140,0.8)', 'left'); txt(h[1], 430, 110, 14, 'rgba(255,200,140,0.8)', 'left'); txt(h[2], 680, 110, 14, 'rgba(255,200,140,0.8)', 'left');
  const kb = a => SET.keys[a].filter(Boolean).map(keyLabel).join(' / ') || '—';
  const live = [['left', 'right', 'up', 'down'].map(a => keyLabel(SET.keys[a][0])).join(' ') + ' / ' + ['left', 'right', 'up', 'down'].map(a => keyLabel(SET.keys[a][1])).join(''),
    kb('jump'), kb('attack'), kb('dash'), kb('cast'), kb('heal'), keyLabel(SET.keys.up[0]), kb('map'), kb('pause')];
  L().ctl.forEach(([a, k0, c], i) => {
    const k = live[i] || k0;
    const y = 145 + i * 33;
    if (i % 2 === 0) { ctx.fillStyle = 'rgba(255,255,255,0.03)'; ctx.fillRect(100, y - 15, 760, 30); }
    txt(a, 120, y, 16, '#f2e6d0', 'left'); txt(k, 430, y, 15, 'rgba(240,225,200,0.8)', 'left'); txt(c, 680, y, 15, 'rgba(240,225,200,0.8)', 'left');
  });
  txt(L().closeHint, VW / 2, VH - 22, 13, 'rgba(230,215,195,0.45)');
}

// ----- Echohalle -----
function echoUnlocked(bi) { return SET.echo && SET.echo[bi]; }
function updateEchoMenu() {
  const n = BOSSES.length + 1;
  if (inp.p.up) { ovSel = (ovSel + n - 1) % n; sfx('menu'); }
  if (inp.p.down) { ovSel = (ovSel + 1) % n; sfx('menu'); }
  if (ovSel < ovScroll) ovScroll = ovSel; if (ovSel > ovScroll + 9) ovScroll = ovSel - 9;
  if (inp.p.enter || inp.p.jump || inp.p.attack) {
    if (ovSel === 0) { if (BOSSES.every((b, i) => echoUnlocked(i))) { sfx('select'); overlay = null; menus = []; startEcho([...BOSSES.keys()]); } else sfx('hurt'); }
    else if (echoUnlocked(ovSel - 1)) { sfx('select'); overlay = null; menus = []; startEcho([ovSel - 1]); }
    else sfx('hurt');
  }
  if (inp.p.pause || inp.p.dash) overlay = null;
}
function drawEchoMenu() {
  ctx.fillStyle = 'rgba(3,3,8,0.95)'; ctx.fillRect(0, 0, VW, VH);
  txt(L().echoTitle, VW / 2, 50, 30, '#f6e8c8', 'center', SERIF);
  txt(L().echoSub, VW / 2, 82, 15, 'rgba(240,225,200,0.6)', 'center', SERIF, 'italic');
  const allOk = BOSSES.every((b, i) => echoUnlocked(i));
  for (let k = 0; k < 10; k++) {
    const i = ovScroll + k; if (i > BOSSES.length) break;
    const y = 125 + k * 36, sel = i === ovSel;
    if (sel) { ctx.fillStyle = 'rgba(255,170,90,0.14)'; ctx.fillRect(150, y - 16, 660, 32); }
    if (i === 0) { txt(allOk ? L().marathon : L().marathonLocked, 180, y, 17, allOk ? '#ffd27a' : 'rgba(230,215,195,0.4)', 'left', SERIF); if (SET.bestM) txt(L().best + ' ' + fmtTime(SET.bestM), 780, y, 14, 'rgba(230,215,195,0.7)', 'right'); continue; }
    const bi = i - 1, ok = echoUnlocked(bi);
    const nm = L().bosses[bi];
    ctx.fillStyle = ok ? ZONES[BOSSES[bi].z].edge : '#333'; circ(ctx, 170, y, 5);
    txt(ok ? nm[0] + ', ' + nm[1] : L().echoLocked, 186, y, 16, ok ? (sel ? '#fff3d8' : 'rgba(240,225,200,0.8)') : 'rgba(200,190,180,0.35)', 'left', SERIF);
    if (ok && SET.best && SET.best[bi]) txt(L().best + ' ' + fmtSec(SET.best[bi]), 780, y, 14, 'rgba(230,215,195,0.7)', 'right');
  }
  txt(L().menuHint, VW / 2, VH - 22, 13, 'rgba(230,215,195,0.45)');
}

// ----- HUD -----
function drawHUD() {
  const p = player, mh = maxHp();
  // Glut-Kugel
  const ox = 46, oy = 46, r = 28;
  ctx.fillStyle = 'rgba(10,8,12,0.85)'; circ(ctx, ox, oy, r + 3);
  ctx.save(); ctx.beginPath(); ctx.arc(ox, oy, r, 0, Math.PI * 2); ctx.clip();
  const lvl = oy + r - (p.glut / 99) * r * 2;
  const g = ctx.createLinearGradient(0, lvl, 0, oy + r); g.addColorStop(0, '#ffe2a0'); g.addColorStop(0.4, '#ff9a40'); g.addColorStop(1, '#a03010');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(ox - r, oy + r);
  for (let x = -r; x <= r; x += 4) ctx.lineTo(ox + x, lvl + Math.sin(time * 0.1 + x * 0.2) * 2);
  ctx.lineTo(ox + r, oy + r); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = p.glut >= (has('thrift') ? 24 : 33) ? 'rgba(255,220,160,0.9)' : 'rgba(255,220,160,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(ox, oy, r + 1, 0, Math.PI * 2); ctx.stroke();
  // Herzglut
  for (let i = 0; i < mh; i++) emberIcon(92 + i * 22, 34, 9, i < p.hp, FLAMES[SET.flame || 0]);
  // Splitter
  for (let i = 0; i < G.shards % 3; i++) { ctx.fillStyle = '#ffb070'; ctx.beginPath(); const sx = 92 + mh * 22 + i * 8; ctx.moveTo(sx, 28); ctx.lineTo(sx + 3, 34); ctx.lineTo(sx, 40); ctx.lineTo(sx - 3, 34); ctx.fill(); }
  // Glimmer
  if (!echoRun) {
    ctx.fillStyle = '#9fe8ff'; ctx.beginPath(); ctx.moveTo(92, 56); ctx.lineTo(97, 62); ctx.lineTo(92, 68); ctx.lineTo(87, 62); ctx.fill();
    txt(String(G.glimmer), 104, 62, 16, '#e6f6ff', 'left', SANS, 'bold');
  }
  // Kerne
  if (!echoRun) for (let k = 0; k < 7; k++) {
    ctx.save(); ctx.translate(VW - 30 - (6 - k) * 18, 30); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = k < G.cores ? ZONES[ZK[k]].edge : 'rgba(255,255,255,0.12)'; ctx.fillRect(-5, -5, 10, 10); ctx.restore();
  }
  if (SET.timer || echoRun) txt(fmtTime(echoRun ? echoRun.t : G.time), VW - 20, 56, 14, 'rgba(255,255,255,0.7)', 'right', SANS);
  // Boss-Leiste
  if (boss && !boss.pending && boss.st !== 'dying') {
    const w = 520, x = VW / 2 - w / 2, y = VH - 34;
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x - 2, y - 2, w + 4, 10);
    ctx.fillStyle = boss.def.eye; ctx.fillRect(x, y, w * Math.max(0, boss.hp / boss.max), 6);
    const nm = L().bosses[boss.bi];
    txt(nm[0], VW / 2, y - 14, 14, '#f6e8c8', 'center', SERIF);
  }
  // Hinweise
  if (nearO && !boss && !overlay && !modal) {
    const k = { shrine: 'rest', lore: 'read', urlicht: 'touch', shop: 'touch', carto: 'touch' }[nearO.type];
    if (k) txt(L()[k], nearO.x, nearO.y - (nearO.type === 'shrine' ? 64 : 58), 14, '#fff3d8', 'center', SERIF);
  }
  if (hint && !overlay && !modal) { ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(0, VH - 64, VW, 30); txt(hint, VW / 2, VH - 49, 15, 'rgba(255,240,215,0.9)', 'center', SERIF, 'italic'); }
  if (toast) {
    toast.t++;
    const a = toast.t < 20 ? toast.t / 20 : toast.t > 160 ? (200 - toast.t) / 40 : 1;
    ctx.globalAlpha = clamp(a, 0, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(VW / 2 - 220, 76, 440, 34);
    txt(toast.s, VW / 2, 93, 16, '#fff3d8', 'center', SERIF);
    ctx.globalAlpha = 1;
    if (toast.t > 200) toast = null;
  }
}
function drawBanners() {
  if (banner) {
    banner.t++;
    const a = banner.t < 40 ? banner.t / 40 : banner.t > 180 ? (240 - banner.t) / 60 : 1;
    ctx.globalAlpha = clamp(a, 0, 1);
    const zn = L().zones[banner.z];
    ctx.save(); ctx.shadowColor = ZONES[banner.z].edge; ctx.shadowBlur = 20;
    txt(zn[0], VW / 2, 150, 44, '#fbf0dc', 'center', SERIF);
    ctx.restore();
    txt(zn[1], VW / 2, 192, 17, 'rgba(250,240,220,0.75)', 'center', SERIF, 'italic');
    ctx.strokeStyle = hexA(ZONES[banner.z].edge, 0.6); ctx.beginPath(); ctx.moveTo(VW / 2 - 150, 172); ctx.lineTo(VW / 2 + 150, 172); ctx.stroke();
    ctx.globalAlpha = 1;
    if (banner.t > 240) banner = null;
  }
  if (titleCard) {
    titleCard.t++;
    const a = titleCard.t < 30 ? titleCard.t / 30 : titleCard.t > 150 ? (190 - titleCard.t) / 40 : 1;
    ctx.globalAlpha = clamp(a, 0, 1);
    const nm = L().bosses[titleCard.bi];
    txt(nm[1], VW / 2, VH - 150, 18, 'rgba(250,240,220,0.8)', 'center', SERIF, 'italic');
    ctx.save(); ctx.shadowColor = BOSSES[titleCard.bi].eye; ctx.shadowBlur = 24;
    txt(nm[0].toUpperCase(), VW / 2, VH - 115, 46, '#fbf0dc', 'center', SERIF, 'bold');
    ctx.restore(); ctx.globalAlpha = 1;
    if (titleCard.t > 190) titleCard = null;
  }
}
function drawModal() {
  if (!modal) return;
  modal.t++;
  ctx.fillStyle = 'rgba(0,0,0,' + Math.min(0.6, modal.t / 20) + ')'; ctx.fillRect(0, 0, VW, VH);
  let lines = [];
  modal.lines.forEach(l => { if (l) lines = lines.concat(wrap(l, 540, 17, SERIF)); lines.push(''); });
  const h = 110 + lines.length * 22;
  panel(180, VH / 2 - h / 2, 600, h, 0.95);
  ctx.save(); ctx.shadowColor = '#ffb060'; ctx.shadowBlur = 14;
  txt(modal.title, VW / 2, VH / 2 - h / 2 + 40, 26, '#fbf0dc', 'center', SERIF); ctx.restore();
  lines.forEach((l, i) => txt(l, VW / 2, VH / 2 - h / 2 + 80 + i * 22, 17, 'rgba(245,232,210,0.88)', 'center', SERIF));
  if (modal.t > 25) txt(L().cont_key, VW / 2, VH / 2 + h / 2 - 20, 12, 'rgba(240,225,200,0.5)');
}

// ----- Karte -----
function drawMap() {
  ctx.fillStyle = 'rgba(4,4,9,0.93)'; ctx.fillRect(0, 0, VW, VH);
  txt(L().mapt, VW / 2, 34, 24, '#f6e8c8', 'center', SERIF);
  const cw = 31, ch = 25, ox = (VW - MAP_W * cw) / 2, oy = 62;
  const mapped = z => G.maps[z];
  const cur = room.id;
  // Zonenbeschriftung
  const cent = {};
  for (const id of ALL_ROOMS) {
    const [x, y] = id.split(',').map(Number), z = zoneAt(x, y);
    if (!mapped(z)) continue;
    const vis = G.visited[id];
    const rx = ox + x * cw, ry = oy + y * ch;
    ctx.fillStyle = vis ? hexA(ZONES[z].edge, 0.38) : hexA(ZONES[z].edge, 0.08);
    ctx.fillRect(rx + 3, ry + 3, cw - 6, ch - 6);
    ctx.strokeStyle = hexA(ZONES[z].edge, vis ? 0.9 : 0.35); ctx.lineWidth = 1; ctx.strokeRect(rx + 3.5, ry + 3.5, cw - 7, ch - 7);
    ctx.fillStyle = hexA(ZONES[z].edge, 0.6);
    if (link(x, y, x + 1, y)) ctx.fillRect(rx + cw - 4, ry + ch / 2 - 2, 8, 4);
    if (link(x, y, x, y + 1)) ctx.fillRect(rx + cw / 2 - 2, ry + ch - 4, 4, 8);
    const s = SPECIAL[id] || {};
    if (s.shrine) drawFlame(rx + cw / 2, ry + ch / 2 + 5, 5, '#ffb050');
    if (s.boss !== undefined && vis) { ctx.fillStyle = G.state[id] && G.state[id].b ? 'rgba(160,160,160,0.6)' : '#ff4a4a'; ctx.save(); ctx.translate(rx + cw / 2, ry + ch / 2); ctx.rotate(Math.PI / 4); ctx.fillRect(-3.5, -3.5, 7, 7); ctx.restore(); }
    if (s.npc) { ctx.fillStyle = s.npc === 'shop' ? '#9fe8ff' : '#ffe6a0'; circ(ctx, rx + cw / 2, ry + ch / 2, 3); }
    if (has('compass') && s.shard && !(G.state[id] && G.state[id].s)) { ctx.fillStyle = '#ffb070'; circ(ctx, rx + 8, ry + 8, 2); }
    (cent[z] = cent[z] || []).push([rx + cw / 2, ry + ch / 2]);
  }
  for (const z in cent) {
    const pts = cent[z], cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
    ctx.save(); ctx.shadowColor = '#000'; ctx.shadowBlur = 6; txt(L().zones[z][0], cx, cy, 13, '#fff6e6', 'center', SERIF, 'italic'); ctx.restore();
  }
  if (room.id !== 'echo') {
    const [x, y] = cur.split(',').map(Number);
    if (has('compass') && mapped(room.z)) {
      const rx = ox + x * cw + cw / 2, ry = oy + y * ch + ch / 2;
      const pulse = 4 + Math.sin(time * 0.15) * 2;
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(rx, ry, pulse + 4, 0, Math.PI * 2); ctx.stroke();
      drawFlame(rx, ry + 5, 6, FLAMES[SET.flame || 0]);
    }
    if (!mapped(room.z)) txt(L().noMap, VW / 2, VH - 52, 15, 'rgba(255,220,190,0.85)', 'center', SERIF, 'italic');
  }
  // Legende
  const ly = VH - 24;
  drawFlame(250, ly + 5, 5, '#ffb050'); txt(L().lg_shrine, 262, ly, 12, 'rgba(240,225,200,0.6)', 'left');
  ctx.fillStyle = '#ff4a4a'; ctx.save(); ctx.translate(380, ly); ctx.rotate(Math.PI / 4); ctx.fillRect(-3.5, -3.5, 7, 7); ctx.restore(); txt(L().lg_boss, 392, ly, 12, 'rgba(240,225,200,0.6)', 'left');
  ctx.fillStyle = '#9fe8ff'; circ(ctx, 490, ly, 3); txt(TXT[SET.lang].shopT.split(',')[0], 500, ly, 12, 'rgba(240,225,200,0.6)', 'left');
  ctx.fillStyle = '#ffe6a0'; circ(ctx, 590, ly, 3); txt(TXT[SET.lang].cartoT.split(',')[0], 600, ly, 12, 'rgba(240,225,200,0.6)', 'left');
  txt(L().map_hint, VW - 20, ly, 12, 'rgba(240,225,200,0.45)', 'right');
}

// ----- Talismane -----
function updateCharms() {
  const owned = G.charms.slice().sort((a, b) => a - b);
  const n = owned.length;
  if (!n) { if (inp.p.pause || inp.p.dash || inp.p.enter || inp.p.jump) overlay = null; return; }
  ovSel = clamp(ovSel, 0, n - 1);
  if (inp.p.left) { ovSel = (ovSel + n - 1) % n; sfx('menu'); }
  if (inp.p.right) { ovSel = (ovSel + 1) % n; sfx('menu'); }
  if (inp.p.up) { ovSel = clamp(ovSel - 7, 0, n - 1); sfx('menu'); }
  if (inp.p.down) { ovSel = clamp(ovSel + 7, 0, n - 1); sfx('menu'); }
  if (inp.p.enter || inp.p.jump || inp.p.attack) {
    const c = owned[ovSel], idx = G.equipped.indexOf(c);
    if (idx >= 0) { G.equipped.splice(idx, 1); sfx('menu'); }
    else {
      const used = G.equipped.reduce((a, i) => a + CHARMS[i][0], 0);
      if (used + CHARMS[c][0] <= G.notches) { G.equipped.push(c); sfx('select'); }
      else { toastMsg(L().noNotch); sfx('hurt'); }
    }
    player.hp = Math.min(player.hp, maxHp());
  }
  if (inp.p.pause || inp.p.dash) { overlay = null; saveGame(); }
}
function drawCharms() {
  ctx.fillStyle = 'rgba(4,4,9,0.93)'; ctx.fillRect(0, 0, VW, VH);
  txt(L().charmsT, VW / 2, 44, 28, '#f6e8c8', 'center', SERIF);
  const used = G.equipped.reduce((a, i) => a + CHARMS[i][0], 0);
  txt(L().notchesT, 140, 96, 15, 'rgba(240,225,200,0.7)', 'left', SERIF);
  for (let i = 0; i < G.notches; i++) { ctx.fillStyle = i < used ? '#ffd27a' : 'rgba(255,255,255,0.15)'; circ(ctx, 250 + i * 22, 96, 7); }
  G.equipped.forEach((c, k) => charmIcon(c, 150 + k * 52, 150, 20, true));
  ctx.strokeStyle = 'rgba(255,214,150,0.2)'; ctx.beginPath(); ctx.moveTo(120, 190); ctx.lineTo(840, 190); ctx.stroke();
  const owned = G.charms.slice().sort((a, b) => a - b);
  owned.forEach((c, k) => {
    const x = 170 + (k % 7) * 100, y = 240 + Math.floor(k / 7) * 76;
    charmIcon(c, x, y, 24, G.equipped.includes(c));
    if (k === ovSel) { ctx.strokeStyle = '#fff3d8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2); ctx.stroke(); }
    for (let j = 0; j < CHARMS[c][0]; j++) { ctx.fillStyle = '#ffd27a'; circ(ctx, x - (CHARMS[c][0] - 1) * 5 + j * 10, y + 34, 3); }
  });
  if (owned.length) {
    const c = owned[ovSel], nm = L().charms[c];
    panel(120, VH - 120, 720, 80, 0.9);
    txt(nm[0], 150, VH - 96, 20, '#fff3d8', 'left', SERIF);
    txt(nm[1], 150, VH - 66, 15, 'rgba(240,225,200,0.8)', 'left', SERIF);
  }
  txt(L().equipHint, VW / 2, VH - 18, 12, 'rgba(230,215,195,0.45)');
}

// ----- Händler & Kartografin -----
const SHOP_ITEMS = [
  { k: 'c0', t: 'charm', v: 0, p: 150 }, { k: 'c8', t: 'charm', v: 8, p: 120 }, { k: 'c4', t: 'charm', v: 4, p: 220 },
  { k: 'c15', t: 'charm', v: 15, p: 260 }, { k: 'c18', t: 'charm', v: 18, p: 240 },
  { k: 's1', t: 'shard', p: 150 }, { k: 's2', t: 'shard', p: 250 }, { k: 's3', t: 'shard', p: 350 }, { k: 's4', t: 'shard', p: 450 },
  { k: 's5', t: 'shard', p: 600 }, { k: 's6', t: 'shard', p: 800 },
  { k: 'n1', t: 'notch', p: 300 }, { k: 'n2', t: 'notch', p: 650 }, { k: 'n3', t: 'notch', p: 1000 }
];
function shopList() { return SHOP_ITEMS.filter(it => !G.bought[it.k]); }
function itemName(it) { return it.t === 'charm' ? L().charms[it.v][0] : it.t === 'shard' ? L().itemShard : L().itemNotch; }
function updateShop() {
  if (overlay === 'carto') {
    const price = 30 + room.zi * 25;
    if (inp.p.enter || inp.p.jump || inp.p.attack) {
      if (G.maps[room.z]) { toastMsg(L().haveMap); }
      else if (G.glimmer >= price) { G.glimmer -= price; G.maps[room.z] = 1; sfx('pick'); toastMsg(L().bought); saveGame(); }
      else { sfx('hurt'); toastMsg(L().tooPoor); }
    }
    if (inp.p.pause || inp.p.dash) overlay = null;
    return;
  }
  const list = shopList(), n = list.length + 1;
  if (inp.p.up) { ovSel = (ovSel + n - 1) % n; sfx('menu'); }
  if (inp.p.down) { ovSel = (ovSel + 1) % n; sfx('menu'); }
  if (ovSel < ovScroll) ovScroll = ovSel; if (ovSel > ovScroll + 7) ovScroll = ovSel - 7;
  if (inp.p.enter || inp.p.jump || inp.p.attack) {
    if (ovSel >= list.length) { overlay = null; return; }
    const it = list[ovSel];
    if (G.glimmer < it.p) { sfx('hurt'); toastMsg(L().tooPoor); return; }
    G.glimmer -= it.p; G.bought[it.k] = 1; sfx('pick');
    if (it.t === 'charm') { if (!G.charms.includes(it.v)) G.charms.push(it.v); }
    else if (it.t === 'notch') G.notches++;
    else addShard();
    toastMsg(L().bought); saveGame();
  }
  if (inp.p.pause || inp.p.dash) overlay = null;
}
function drawShop() {
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, VW, VH);
  if (overlay === 'carto') {
    panel(220, 140, 520, 240, 0.95);
    txt(L().cartoT, VW / 2, 176, 22, '#ffe6a0', 'center', SERIF);
    wrap(L().cartoHello, 440, 16, SERIF).forEach((l, i) => txt(l, VW / 2, 216 + i * 22, 16, 'rgba(240,225,200,0.85)', 'center', SERIF, 'italic'));
    const price = 30 + room.zi * 25;
    txt(L().mapOf + L().zones[room.z][0], VW / 2, 290, 19, '#fff3d8', 'center', SERIF);
    txt(G.maps[room.z] ? L().sold : price + ' ' + L().glimmer + '   ·   ' + L().buy + ' (Enter / A)', VW / 2, 322, 15, G.glimmer >= price || G.maps[room.z] ? '#9fe8ff' : '#ff8a7a', 'center');
    txt(L().glimmer + ': ' + G.glimmer + '      ' + L().closeHint, VW / 2, 360, 12, 'rgba(230,215,195,0.5)');
    return;
  }
  panel(170, 50, 620, 440, 0.95);
  txt(L().shopT, VW / 2, 84, 22, '#9fe8ff', 'center', SERIF);
  txt(L().shopHello, VW / 2, 114, 15, 'rgba(240,225,200,0.8)', 'center', SERIF, 'italic');
  const list = shopList();
  for (let k = 0; k < 8; k++) {
    const i = ovScroll + k; if (i > list.length) break;
    const y = 160 + k * 36, sel = i === ovSel;
    if (sel) { ctx.fillStyle = 'rgba(159,232,255,0.12)'; ctx.fillRect(190, y - 16, 580, 32); }
    if (i === list.length) { txt(L().leave, 220, y, 17, sel ? '#fff3d8' : 'rgba(240,225,200,0.7)', 'left', SERIF); continue; }
    const it = list[i];
    if (it.t === 'charm') charmIcon(it.v, 206, y, 10, true); else { ctx.fillStyle = it.t === 'shard' ? '#ffb070' : '#ffd27a'; circ(ctx, 206, y, 6); }
    txt(itemName(it), 226, y, 17, sel ? '#fff3d8' : 'rgba(240,225,200,0.8)', 'left', SERIF);
    txt(it.p + ' ' + L().glimmer, 750, y, 15, G.glimmer >= it.p ? '#9fe8ff' : '#ff8a7a', 'right');
  }
  const list2 = shopList(); const it = list2[ovSel];
  if (it && it.t === 'charm') txt(L().charms[it.v][1], VW / 2, 448, 14, 'rgba(240,225,200,0.75)', 'center', SERIF, 'italic');
  txt(L().glimmer + ': ' + G.glimmer + '      ' + L().closeHint, VW / 2, 474, 12, 'rgba(230,215,195,0.5)');
}

// ----- Pause -----
function pauseMenu() {
  return {
    title: L().paused, items: [
      { label: () => L().resume, act: () => { menus = []; } },
      { label: () => L().map, act: () => { menus = []; overlay = 'map'; }, hide: () => !!echoRun },
      { label: () => L().charmsT, act: () => { menus = []; overlay = 'charms'; ovSel = 0; }, hide: () => !!echoRun },
      { label: () => L().abilT, act: () => { menus = []; overlay = 'abil'; }, hide: () => !!echoRun },
      { label: () => L().bestT, act: () => { menus = []; overlay = 'best'; ovSel = 0; ovScroll = 0; }, hide: () => !!echoRun },
      { label: () => L().settings, act: () => pushMenu(settingsMenu()) },
      { label: () => L().controls, act: () => { overlay = 'binds'; ovSel = 0; ovCol = lastDevice === 'pad' ? 2 : 0; } },
      { label: () => echoRun ? L().leaveEcho : L().quitTitle, act: () => { if (!echoRun) saveGame(); toTitle(); } }
    ], back: () => { menus = []; }
  };
}
function restMenu() {
  return {
    title: L().zones[room.z][0], items: [
      { label: () => L().restMenu[0], act: () => { menus = []; doRest(); } },
      { label: () => L().restMenu[1], act: () => { menus = []; doRest(); overlay = 'charms'; ovSel = 0; } },
      { label: () => L().restMenu[2], act: () => { menus = []; } }
    ], back: () => { menus = []; }
  };
}

// ----- Prolog -----
let prologT = 0;
const PROLOG_LEN = 330;
function updateProlog() {
  prologT++;
  updateAmb('H');
  if (inp.p.enter || inp.p.pause || inp.p.jump) { prologT = PROLOG_LEN * 6; }
  if (prologT >= PROLOG_LEN * 6) { mode = 'play'; amb = []; showModal(L().intro_t, L().intro); }
}
function drawProlog() {
  ctx.fillStyle = '#030206'; ctx.fillRect(0, 0, VW, VH);
  const panelI = Math.min(5, Math.floor(prologT / PROLOG_LEN)), lt = prologT % PROLOG_LEN, k = lt / PROLOG_LEN;
  const cx = VW / 2, cy = VH * 0.42;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const orb = (r, a) => { const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(255,255,240,' + a + ')'); g.addColorStop(0.3, 'rgba(255,210,140,' + a * 0.8 + ')'); g.addColorStop(1, 'rgba(255,140,60,0)'); ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, r * 2, r * 2); };
  if (panelI === 0) { orb(120 + Math.sin(time * 0.05) * 6, Math.min(1, k * 2)); for (let i = 0; i < 12; i++) { const a = time * 0.004 + i * Math.PI / 6; ctx.strokeStyle = 'rgba(255,230,180,' + 0.12 * Math.min(1, k * 2) + ')'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * 400, cy + Math.sin(a) * 400); ctx.stroke(); } }
  if (panelI === 1) {
    orb(90, 1);
    ZK.forEach((z, i) => { const a = i * Math.PI / 6 - Math.PI / 2, x = cx + Math.cos(a) * 190, y = cy + Math.sin(a) * 130; const ap = clamp(k * 14 - i, 0, 1);
      ctx.strokeStyle = hexA(ZONES[z].edge, 0.3 * ap); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x, y); ctx.stroke();
      const g = ctx.createRadialGradient(x, y, 0, x, y, 24); g.addColorStop(0, hexA('#ffffff', ap)); g.addColorStop(0.4, hexA(ZONES[z].edge, ap * 0.8)); g.addColorStop(1, hexA(ZONES[z].edge, 0)); ctx.fillStyle = g; ctx.fillRect(x - 24, y - 24, 48, 48); });
  }
  if (panelI === 2) { orb(90 * (1 - k * 0.5), 1 - k * 0.4); }
  if (panelI === 3) {
    orb(45 * (1 - k), 0.6 * (1 - k));
    ZK.forEach((z, i) => { const a = i * Math.PI / 6 - Math.PI / 2, x = cx + Math.cos(a) * 190, y = cy + Math.sin(a) * 130; const ap = clamp(1 - (k * 14 - i), 0, 1);
      const g = ctx.createRadialGradient(x, y, 0, x, y, 20); g.addColorStop(0, hexA(ZONES[z].edge, ap)); g.addColorStop(1, hexA(ZONES[z].edge, 0)); ctx.fillStyle = g; ctx.fillRect(x - 20, y - 20, 40, 40); });
  }
  if (panelI >= 4) {
    const s = panelI === 5 ? 6 + k * 18 : 4 + Math.sin(time * 0.2) * 1.5;
    const g = ctx.createRadialGradient(cx, cy + 40, 0, cx, cy + 40, s * 5); g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, hexA(FLAMES[SET.flame || 0], 0.9)); g.addColorStop(1, hexA(FLAMES[SET.flame || 0], 0)); ctx.fillStyle = g; ctx.fillRect(cx - s * 5, cy + 40 - s * 5, s * 10, s * 10);
  }
  ctx.restore();
  if (panelI === 2 || panelI === 3) {
    // Die Verlöschende steigt auf
    const rise = panelI === 2 ? k : 1;
    ctx.save(); ctx.translate(cx, cy + 200 - rise * 110); ctx.scale(2.2, 2.2);
    ctx.fillStyle = '#0a060c';
    ctx.beginPath(); ctx.moveTo(-32, 30); for (let i = 0; i <= 8; i++) ctx.lineTo(-32 + i * 8, 30 + Math.sin(time * 0.15 + i) * 6 + (i % 2) * 10); ctx.lineTo(22, -40); ctx.quadraticCurveTo(0, -70, -22, -40); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff4d0'; circ(ctx, -3, -42, 2.2); circ(ctx, 7, -42, 2.2);
    ctx.restore();
    const dg = ctx.createRadialGradient(cx, cy, 50, cx, cy, 600); dg.addColorStop(0, 'rgba(0,0,0,0)'); dg.addColorStop(1, 'rgba(0,0,0,' + (panelI === 3 ? 0.9 : k * 0.6) + ')');
    ctx.fillStyle = dg; ctx.fillRect(0, 0, VW, VH);
  }
  drawAmb();
  const line = L().prolog[panelI];
  const a = lt < 50 ? lt / 50 : lt > PROLOG_LEN - 50 ? (PROLOG_LEN - lt) / 50 : 1;
  ctx.globalAlpha = clamp(a, 0, 1);
  wrap(line, 700, 22, SERIF).forEach((l, i) => txt(l, VW / 2, VH - 100 + i * 30, 22, '#f6ead6', 'center', SERIF, 'italic'));
  ctx.globalAlpha = 1;
  txt(L().prologSkip, VW - 20, VH - 16, 11, 'rgba(255,255,255,0.3)', 'right');
}

// ----- Ending mit 3D-Kameraflug -----
let endT = 0, stars3d = [];
const END_FLY = 1700;
function startEnding() {
  mode = 'ending'; endT = 0; G.done = 1; saveGame(); setMusic('end');
  stars3d = []; for (let i = 0; i < 400; i++) stars3d.push({ x: (R() - 0.5) * 3000, y: (R() - 0.5) * 1800, z: R() * 4000, c: ZONES[ZK[i % ZK.length]].edge });
}
function updateEnding() {
  endT++;
  if (endT > END_FLY + 300 && (inp.p.enter || inp.p.jump)) { toTitle(); return; }
  if (endT < END_FLY && (inp.p.enter || inp.p.pause)) endT = END_FLY;
}
function drawEnding() {
  if (endT < 150) {
    // Das Urlicht entflammt
    drawWorld();
    const k = endT / 150;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(VW / 2, 300, 0, VW / 2, 300, 50 + k * 900);
    g.addColorStop(0, 'rgba(255,255,245,1)'); g.addColorStop(0.5, 'rgba(255,220,160,' + k + ')'); g.addColorStop(1, 'rgba(255,160,80,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH); ctx.restore();
    ctx.fillStyle = 'rgba(255,248,235,' + Math.max(0, k * 1.4 - 0.4) + ')'; ctx.fillRect(0, 0, VW, VH);
    return;
  }
  const t = endT - 150, cam = t * 3.2, f = 420;
  // Himmel
  const zi = clamp(Math.floor(cam / 560), 0, ZK.length - 1), Z = ZONES[ZK[zi]];
  const sky = ctx.createLinearGradient(0, 0, 0, VH); sky.addColorStop(0, Z.bg2); sky.addColorStop(0.5, Z.bg1); sky.addColorStop(1, Z.bg2);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, VW, VH);
  // Sterne im Raum
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const s of stars3d) {
    let dz = (s.z - cam * 1.4) % 4000; if (dz < 0) dz += 4000;
    if (dz < 5) continue;
    const sc = f / dz, x = VW / 2 + s.x * sc, y = VH / 2 + s.y * sc;
    if (x < -10 || x > VW + 10 || y < -10 || y > VH + 10) continue;
    ctx.globalAlpha = clamp(1 - dz / 4000, 0, 1); ctx.fillStyle = s.c;
    const sz = Math.max(1, sc * 6); ctx.fillRect(x, y, sz, sz);
  }
  ctx.restore(); ctx.globalAlpha = 1;
  // Gebiets-Portale in der Tiefe (von hinten nach vorn)
  const layers = ZK.map((z, i) => ({ z, d: 560 * i + 500 - cam })).filter(l => l.d > 20 && l.d < 3200).sort((a, b) => b.d - a.d);
  for (const l of layers) {
    const sc = f / l.d, w = 1000 * sc, h = 560 * sc, x = VW / 2 - w / 2, y = VH / 2 - h / 2 + Math.sin(l.d * 0.002) * 20 * sc;
    const lit = clamp((1400 - l.d) / 900, 0, 1);
    ctx.globalAlpha = clamp(Math.min((3200 - l.d) / 800, l.d / 140), 0, 1);
    const zb = getZB(l.z);
    ctx.drawImage(zb.bg, x, y, w, h);
    ctx.drawImage(zb.far, x, y, w, h);
    ctx.drawImage(zb.mid, x, y, w, h);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const lg = ctx.createRadialGradient(VW / 2, y + h * 0.55, 0, VW / 2, y + h * 0.55, w * 0.7);
    lg.addColorStop(0, hexA('#fff4d8', 0.55 * lit)); lg.addColorStop(1, hexA(ZONES[l.z].edge, 0));
    ctx.fillStyle = lg; ctx.fillRect(x, y, w, h);
    ctx.restore();
    // Rahmen / Bogen
    ctx.strokeStyle = hexA(ZONES[l.z].edge, 0.8); ctx.lineWidth = Math.max(1, 10 * sc);
    ctx.strokeRect(x, y, w, h);
    ctx.beginPath(); ctx.arc(VW / 2, y, w * 0.18, Math.PI, 0); ctx.stroke();
    if (sc > 0.35 && sc < 3) { ctx.save(); ctx.globalAlpha *= clamp((sc - 0.35) * 2, 0, 1); txt(L().zones[l.z][0], VW / 2, y - 24 * sc, Math.max(10, 30 * sc), '#fff6e6', 'center', SERIF); ctx.restore(); }
    ctx.globalAlpha = 1;
  }
  // Lichtstrom
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 18; i++) {
    const a = i / 18 * Math.PI * 2 + t * 0.004, r1 = 40, r2 = 700;
    ctx.strokeStyle = 'rgba(255,230,180,0.05)'; ctx.lineWidth = 18;
    ctx.beginPath(); ctx.moveTo(VW / 2 + Math.cos(a) * r1, VH / 2 + Math.sin(a) * r1); ctx.lineTo(VW / 2 + Math.cos(a) * r2, VH / 2 + Math.sin(a) * r2); ctx.stroke();
  }
  ctx.restore();
  // Text
  const lines = L().end, per = (END_FLY - 150) / lines.length, li = Math.floor(t / per), lt = t % per;
  if (li < lines.length && t < END_FLY - 150) {
    const a = lt < 60 ? lt / 60 : lt > per - 60 ? (per - lt) / 60 : 1;
    ctx.globalAlpha = clamp(a, 0, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(0, VH - 120, VW, 80);
    wrap(lines[li], 760, 22, SERIF).forEach((l, i) => txt(l, VW / 2, VH - 92 + i * 28, 22, '#fff6e6', 'center', SERIF, 'italic'));
    ctx.globalAlpha = 1;
  }
  // Abspann
  if (endT > END_FLY) {
    const k = clamp((endT - END_FLY) / 120, 0, 1);
    ctx.fillStyle = 'rgba(8,6,4,' + k * 0.85 + ')'; ctx.fillRect(0, 0, VW, VH);
    ctx.globalAlpha = k;
    ctx.save(); ctx.shadowColor = '#ffcf7a'; ctx.shadowBlur = 30; txt(L().end_title, VW / 2, 130, 60, '#fff2d8', 'center', SERIF, 'bold'); ctx.restore();
    txt(L().urlichtRelit, VW / 2, 185, 18, 'rgba(255,240,215,0.75)', 'center', SERIF, 'italic');
    const st = [[L().st_mode, L().modes[G.mode][0]], [L().st_time, fmtTime(G.time)], [L().st_deaths, String(G.deaths)], [L().st_comp, completion(G) + '%']];
    st.forEach(([a, b], i) => { txt(a, VW / 2 - 20, 260 + i * 34, 18, 'rgba(255,230,200,0.7)', 'right', SERIF); txt(b, VW / 2 + 20, 260 + i * 34, 18, '#fff6e6', 'left', SERIF); });
    txt(L().thanks, VW / 2, 420, 22, '#ffd27a', 'center', SERIF);
    if (endT > END_FLY + 300) txt(L().to_title, VW / 2, VH - 40, 14, 'rgba(255,240,215,0.6)');
    ctx.globalAlpha = 1;
  }
}

// ----- Tastenbelegung -----
let ovCol = 0;
function updateBinds() {
  if (bindCapture) return;
  const n = BIND_ACTIONS.length + 2;
  if (inp.p.up) { ovSel = (ovSel + n - 1) % n; sfx('menu'); }
  if (inp.p.down) { ovSel = (ovSel + 1) % n; sfx('menu'); }
  if (inp.p.left) { ovCol = Math.max(0, ovCol - 1); sfx('menu'); }
  if (inp.p.right) { ovCol = Math.min(2, ovCol + 1); sfx('menu'); }
  if (inp.p.enter || inp.p.jump || inp.p.attack) {
    if (ovSel === BIND_ACTIONS.length) { resetBindings(); sfx('select'); }
    else if (ovSel === n - 1) { overlay = null; sfx('menu'); }
    else {
      const a = BIND_ACTIONS[ovSel];
      if (ovCol === 2 && ['left', 'right', 'up', 'down'].includes(a)) sfx('hurt');
      else { bindCapture = { action: a, col: ovCol }; sfx('select'); }
    }
  } else if (inp.p.pause || inp.p.dash) { overlay = null; sfx('menu'); }
}
function drawBinds() {
  ctx.fillStyle = 'rgba(3,3,8,0.96)'; ctx.fillRect(0, 0, VW, VH);
  txt(L().binds, VW / 2, 34, 28, '#f6e8c8', 'center', SERIF);
  txt(L().bindHelp, VW / 2, 60, 14, 'rgba(240,225,200,0.6)', 'center', SERIF, 'italic');
  const cols = [150, 450, 610, 770], hd = L().bindHead;
  hd.forEach((h, i) => txt(h, cols[i], 82, 14, 'rgba(255,200,140,0.85)', i ? 'center' : 'left'));
  const rows = BIND_ACTIONS.length + 2;
  for (let r = 0; r < rows; r++) {
    const y = 112 + r * 29, sel = r === ovSel;
    if (r % 2 === 0) { ctx.fillStyle = 'rgba(255,255,255,0.025)'; ctx.fillRect(120, y - 14, 720, 28); }
    if (r >= BIND_ACTIONS.length) {
      const lab = r === BIND_ACTIONS.length ? L().bindReset : L().back;
      if (sel) { ctx.fillStyle = 'rgba(255,170,90,0.16)'; ctx.fillRect(120, y - 14, 720, 28); }
      txt(lab, VW / 2, y, 16, sel ? '#fff3d8' : 'rgba(235,220,200,0.7)', 'center', SERIF);
      continue;
    }
    const a = BIND_ACTIONS[r];
    txt(L().actNames[a], cols[0], y, 16, '#f2e6d0', 'left', SERIF);
    const vals = [keyLabel(SET.keys[a][0]), keyLabel(SET.keys[a][1]),
      ['left', 'right', 'up', 'down'].includes(a) ? (SET.lang === 'de' ? 'Stick / Kreuz' : 'Stick / D-pad') : (SET.pad[a] || []).map(padLabel).join(' / ') || '—'];
    for (let c = 0; c < 3; c++) {
      const cs = sel && c === ovCol, cap = bindCapture && bindCapture.action === a && bindCapture.col === c;
      if (cs) { ctx.fillStyle = cap ? 'rgba(255,120,60,0.35)' : 'rgba(255,170,90,0.2)'; ctx.fillRect(cols[c + 1] - 70, y - 13, 140, 26); ctx.strokeStyle = FLAMES[SET.flame || 0]; ctx.lineWidth = 1.5; ctx.strokeRect(cols[c + 1] - 70, y - 13, 140, 26); }
      txt(cap ? '…' : vals[c], cols[c + 1], y, 15, cs ? '#fff3d8' : 'rgba(235,220,200,0.75)', 'center');
    }
  }
  if (bindCapture) {
    panel(240, 230, 480, 80, 0.97);
    txt(bindCapture.col === 2 ? L().bindWaitPad : L().bindWait, VW / 2, 262, 17, '#fff3d8', 'center', SERIF);
    txt(L().actNames[bindCapture.action], VW / 2, 288, 14, 'rgba(255,200,140,0.9)', 'center', SERIF, 'italic');
  }
  txt(L().bindHint, VW / 2, VH - 20, 13, 'rgba(230,215,195,0.45)');
}

// ----- Fähigkeiten -----
const ABIL_KEYS = ['dash', 'wall', 'double', 'light'], ABIL_BOSS = [0, 1, 2, 3];
function abilIcon(i, x, y, r, on) {
  ctx.save(); ctx.translate(x, y);
  const g = ctx.createRadialGradient(0, -r * 0.3, 0, 0, 0, r);
  g.addColorStop(0, on ? '#4a3420' : '#1c1a22'); g.addColorStop(1, on ? '#1a0e08' : '#0c0b10');
  ctx.fillStyle = g; circ(ctx, 0, 0, r);
  ctx.strokeStyle = on ? '#ffcf7a' : 'rgba(255,255,255,0.18)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = on ? '#fff0c8' : 'rgba(255,255,255,0.25)'; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
  const s = r / 24;
  ctx.beginPath();
  if (i === 0) { for (let k = 0; k < 3; k++) { ctx.moveTo(-14 * s, (-6 + k * 6) * s); ctx.lineTo((4 - k * 3) * s, (-6 + k * 6) * s); } ctx.moveTo(4 * s, -10 * s); ctx.lineTo(14 * s, 0); ctx.lineTo(4 * s, 10 * s); }
  else if (i === 1) { ctx.moveTo(10 * s, -16 * s); ctx.lineTo(10 * s, 16 * s); ctx.moveTo(-8 * s, 10 * s); ctx.quadraticCurveTo(-2 * s, -4 * s, 8 * s, -8 * s); ctx.moveTo(-10 * s, 0); ctx.quadraticCurveTo(-2 * s, -12 * s, 8 * s, -14 * s); }
  else if (i === 2) { ctx.moveTo(0, 12 * s); ctx.quadraticCurveTo(-16 * s, 0, -14 * s, -12 * s); ctx.quadraticCurveTo(-6 * s, -4 * s, 0, 2 * s); ctx.quadraticCurveTo(6 * s, -4 * s, 14 * s, -12 * s); ctx.quadraticCurveTo(16 * s, 0, 0, 12 * s); }
  else { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, l = k % 2 ? 9 : 15; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * l * s, Math.sin(a) * l * s); } }
  ctx.stroke();
  if (on) { ctx.globalCompositeOperation = 'lighter'; const gg = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.5); gg.addColorStop(0, 'rgba(255,190,100,0.25)'); gg.addColorStop(1, 'rgba(255,150,60,0)'); ctx.fillStyle = gg; ctx.fillRect(-r * 1.5, -r * 1.5, r * 3, r * 3); }
  ctx.restore();
}
function drawAbil() {
  ctx.fillStyle = 'rgba(4,4,9,0.95)'; ctx.fillRect(0, 0, VW, VH);
  txt(L().abilT, VW / 2, 44, 28, '#f6e8c8', 'center', SERIF);
  ABIL_KEYS.forEach((k, i) => {
    const on = G.ab[k], y = 110 + i * 78, rw = L().rewards[ABIL_BOSS[i]];
    panel(130, y - 32, 700, 66, on ? 0.9 : 0.6);
    abilIcon(i, 175, y + 1, 24, on);
    txt(on ? rw[1] : '???', 220, y - 10, 21, on ? '#fff3d8' : 'rgba(220,210,200,0.45)', 'left', SERIF);
    const bn = L().bosses[ABIL_BOSS[i]][0], zn = L().zones[BOSSES[ABIL_BOSS[i]].z][0];
    txt(on ? L().abilDesc[i] : L().abilLocked + ' – ' + L().abilWhere + bn + L().abilIn + zn, 220, y + 16, 14, on ? 'rgba(240,225,200,0.8)' : 'rgba(255,160,130,0.7)', 'left', SERIF, 'italic');
  });
  txt(L().abilUp, 160, 425, 16, 'rgba(255,200,140,0.85)', 'left', SERIF);
  [['mirror', 4], ['frost', 5], ['dune', 6]].forEach(([k, bi], i) => {
    const on = G.up[k], x = 160 + i * 230;
    txt(on ? L().rewards[bi][1] : '???', x, 455, 16, on ? '#fff3d8' : 'rgba(220,210,200,0.4)', 'left', SERIF);
  });
  txt(L().bladeLvl + (G.blade + 1), 160, 488, 15, 'rgba(240,225,200,0.75)', 'left', SERIF);
  txt(L().closeHint, VW / 2, VH - 18, 12, 'rgba(230,215,195,0.45)');
}

// ----- Freischalt-Sequenz -----
let unlockFx = null;
function drawUnlockFx() {
  if (!unlockFx) return;
  const t = unlockFx.t, k = clamp(t / 30, 0, 1), out = t > 150 ? clamp((175 - t) / 25, 0, 1) : 1;
  const px = player.x + player.w / 2, py = player.y + 6;
  ctx.fillStyle = 'rgba(0,0,0,' + 0.75 * k * out + ')'; ctx.fillRect(0, 0, VW, VH);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = out;
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2 + t * 0.01, l = 80 + k * 520;
    ctx.strokeStyle = 'rgba(255,210,140,' + (0.08 + 0.05 * Math.sin(t * 0.1 + i)) + ')'; ctx.lineWidth = 10 + (i % 3) * 6;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); ctx.stroke();
  }
  const r = 30 + Math.sin(t * 0.15) * 6 + k * 30;
  const g = ctx.createRadialGradient(px, py, 0, px, py, r * 2); g.addColorStop(0, 'rgba(255,255,240,0.95)'); g.addColorStop(0.3, hexA(FLAMES[SET.flame || 0], 0.7)); g.addColorStop(1, 'rgba(255,140,60,0)');
  ctx.fillStyle = g; ctx.fillRect(px - r * 2, py - r * 2, r * 4, r * 4);
  ctx.restore();
  ctx.globalAlpha = clamp((t - 40) / 30, 0, 1) * out;
  abilIcon(unlockFx.i, VW / 2, 160, 34, true);
  txt(L().unlocked, VW / 2, 222, 14, 'rgba(255,210,150,0.9)', 'center', SERIF);
  ctx.save(); ctx.shadowColor = '#ffb060'; ctx.shadowBlur = 24; txt(unlockFx.name, VW / 2, 262, 44, '#fff6e0', 'center', SERIF, 'bold'); ctx.restore();
  ctx.globalAlpha = 1;
}

// ----- Kreaturenbuch -----
const CREATURES = ['crawler', 'hopper', 'flyer', 'diver', 'spitter', 'turret', 'charger', 'jelly', 'ghost', 'shield'];
const NOTE_KILLS = 10;
function bestEntries() {
  const list = CREATURES.map(t => ({ kind: 'c', id: t, on: !!(G.kills && G.kills[t]) }));
  BOSSES.forEach((b, i) => list.push({ kind: 'b', id: i, on: !!(G.state[BOSS_ROOMS[i]] && G.state[BOSS_ROOMS[i]].b) }));
  return list;
}
function updateBest() {
  const n = bestEntries().length;
  if (inp.p.up) { ovSel = (ovSel + n - 1) % n; sfx('menu'); }
  if (inp.p.down) { ovSel = (ovSel + 1) % n; sfx('menu'); }
  if (inp.p.left) { ovSel = Math.max(0, ovSel - 10); sfx('menu'); }
  if (inp.p.right) { ovSel = Math.min(n - 1, ovSel + 10); sfx('menu'); }
  if (ovSel < ovScroll) ovScroll = ovSel; if (ovSel > ovScroll + 12) ovScroll = ovSel - 12;
  if (inp.p.pause || inp.p.dash || inp.p.enter) overlay = null;
}
function drawBest() {
  ctx.fillStyle = 'rgba(6,5,10,0.97)'; ctx.fillRect(0, 0, VW, VH);
  // Buchseiten
  const pg = ctx.createLinearGradient(0, 0, VW, 0); pg.addColorStop(0, '#1c1712'); pg.addColorStop(0.5, '#120e0b'); pg.addColorStop(1, '#1c1712');
  ctx.fillStyle = pg; ctx.fillRect(40, 30, VW - 80, VH - 60);
  ctx.strokeStyle = 'rgba(255,214,150,0.3)'; ctx.strokeRect(40.5, 30.5, VW - 81, VH - 61);
  ctx.strokeStyle = 'rgba(255,214,150,0.15)'; ctx.beginPath(); ctx.moveTo(VW / 2 - 110, 40); ctx.lineTo(VW / 2 - 110, VH - 40); ctx.stroke();
  const list = bestEntries(), found = list.filter(e => e.on).length;
  txt(L().bestT, 70, 58, 24, '#f6e8c8', 'left', SERIF);
  txt(L().bestCount(found, list.length), 70, 84, 12, 'rgba(240,225,200,0.5)', 'left');
  for (let k = 0; k < 13; k++) {
    const i = ovScroll + k; if (i >= list.length) break;
    const e = list[i], y = 112 + k * 27, sel = i === ovSel;
    if (i === CREATURES.length || i === 0) { /* Abschnitt */ }
    if (sel) { ctx.fillStyle = 'rgba(255,170,90,0.15)'; ctx.fillRect(60, y - 12, 300, 24); }
    const name = e.on ? (e.kind === 'c' ? L().creatures[e.id][0] : L().bosses[e.id][0]) : L().bestLocked;
    ctx.fillStyle = e.kind === 'b' ? (e.on ? ZONES[BOSSES[e.id].z].edge : '#333') : (e.on ? '#c8b898' : '#333');
    if (e.kind === 'b') { ctx.save(); ctx.translate(74, y); ctx.rotate(Math.PI / 4); ctx.fillRect(-3.5, -3.5, 7, 7); ctx.restore(); } else circ(ctx, 74, y, 3.5);
    txt(name, 88, y, 15, e.on ? (sel ? '#fff3d8' : 'rgba(240,225,200,0.82)') : 'rgba(200,190,180,0.3)', 'left', SERIF);
  }
  if (ovScroll > 0) txt('▲', 210, 100, 11, 'rgba(255,220,180,0.5)');
  if (ovScroll + 13 < list.length) txt('▼', 210, VH - 52, 11, 'rgba(255,220,180,0.5)');
  // Detailseite
  const e = list[ovSel], cx = 640, cy = 210;
  const glow = ctx.createRadialGradient(cx, cy - 20, 10, cx, cy - 20, 170); glow.addColorStop(0, 'rgba(255,200,140,0.12)'); glow.addColorStop(1, 'rgba(255,200,140,0)');
  ctx.fillStyle = glow; ctx.fillRect(cx - 200, cy - 200, 400, 340);
  ctx.save();
  if (!e.on) ctx.filter = 'brightness(0)';
  if (e.kind === 'c') {
    const fe = makeEnemy(e.id, 0, 0, 2); Object.assign(fe, { face: 1, flash: 0, onGround: true, st: 0, vx: 0, vis: 1, t: time, ph: 0 });
    fe.x = -fe.w / 2; fe.y = -fe.h;
    ctx.translate(cx, cy + 40); ctx.scale(4, 4); drawEnemy(fe);
  } else {
    const D = BOSSES[e.id], sc = Math.min(2.4, 170 / Math.max(D.h, D.w));
    const fb = { def: D, bi: e.id, x: -D.w / 2, y: -D.h, w: D.w, h: D.h, face: 1, alpha: 1, flash: 0, phase: 1, st: 'idle', t: 0, vx: 0, onGround: true, hidden: false, pending: false };
    ctx.translate(cx, cy + 70); ctx.scale(sc, sc); drawBoss(fb);
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,214,150,0.2)'; ctx.beginPath(); ctx.moveTo(470, 300); ctx.lineTo(820, 300); ctx.stroke();
  if (!e.on) { txt(L().bestLocked, cx, 340, 26, 'rgba(220,210,200,0.4)', 'center', SERIF); }
  else if (e.kind === 'c') {
    const c = L().creatures[e.id], kills = G.kills[e.id] || 0;
    txt(c[0], cx, 330, 26, '#fff3d8', 'center', SERIF);
    txt(L().bestKills + kills, cx, 356, 13, 'rgba(255,200,140,0.8)', 'center');
    wrap(c[1], 380, 15, SERIF).forEach((l, i) => txt(l, cx, 388 + i * 21, 15, 'rgba(240,225,200,0.85)', 'center', SERIF, 'italic'));
    if (kills >= NOTE_KILLS) wrap('» ' + c[2], 380, 14, SERIF).forEach((l, i) => txt(l, cx, 452 + i * 20, 14, '#ffd27a', 'center', SERIF));
    else txt(L().bestNeed(NOTE_KILLS - kills), cx, 456, 13, 'rgba(240,225,200,0.4)', 'center', SERIF, 'italic');
  } else {
    const nm = L().bosses[e.id], D = BOSSES[e.id];
    txt(nm[0], cx, 330, 26, '#fff3d8', 'center', SERIF);
    txt(nm[1], cx, 356, 15, 'rgba(255,200,140,0.8)', 'center', SERIF, 'italic');
    txt(L().bestZone + L().zones[D.z][0], cx, 390, 14, 'rgba(240,225,200,0.8)', 'center', SERIF);
    const at = [...new Set(D.pats)].map(k => L().pats[k]).join(', ');
    wrap(L().bestAttacks + at, 380, 14, SERIF).forEach((l, i) => txt(l, cx, 418 + i * 20, 14, 'rgba(240,225,200,0.7)', 'center', SERIF));
    txt(L().bestBoss + ' #' + (e.id + 1), cx, 470, 12, 'rgba(240,225,200,0.35)', 'center');
  }
  txt('▲▼ / ◀▶   ' + L().closeHint, VW / 2, VH - 18, 12, 'rgba(230,215,195,0.45)');
}
