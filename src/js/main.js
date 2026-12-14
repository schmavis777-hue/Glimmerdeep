// ---------- Spielablauf ----------
let G = null, mode = 'title', deathT = 0, echoRun = null, curZone = null;

const slotKey = i => 'glimmertief_slot_' + i;
function freshG(slot, m) {
  return { v: 1, slot, mode: m, room: '9,3', shrine: '9,3', ab: { dash: 0, wall: 0, double: 0, light: 0 }, up: { mirror: 0, frost: 0, dune: 0 },
    cores: 0, maxHp: 5, shards: 0, blade: 0, charms: [], equipped: [], notches: 3, glimmer: 0, maps: {}, state: {}, visited: {}, bought: {},
    deaths: 0, time: 0, done: 0, kills: {} };
}
function stateOf(id) { return G.state[id] || (G.state[id] = {}); }
function saveGame() {
  if (!G || echoRun || G.slot < 0) return;
  if (room && room.id !== 'echo') G.room = room.id;
  try { localStorage.setItem(slotKey(G.slot), JSON.stringify(G)); } catch (e) {}
}
function resetPlayer() {
  Object.assign(player, { vx: 0, vy: 0, dashT: 0, dashCd: 0, inv: 0, glut: 0, atkT: 0, healT: 0, rest: false, lockT: 0, recoil: 0, sliding: false, onGround: false });
}
function newGame(slot, m) {
  G = freshG(slot, m); rooms = {}; resetPlayer(); curZone = null; menus = []; overlay = null;
  enterRoom('9,3');
  player.x = 14 * T; player.y = room.gtop(14) - player.h;
  afterEnter();
  player.hp = maxHp();
  saveGame();
  mode = 'prolog'; prologT = 0; amb = []; banner = null; setMusic('prolog');
}
function loadGame(slot) {
  const s = slotInfo(slot);
  if (!s) return;
  G = Object.assign(freshG(slot, s.mode), s); G.slot = slot;
  rooms = {}; resetPlayer(); curZone = null;
  placeAtShrine(G.shrine);
  player.hp = maxHp();
  mode = 'play';
}
function placeAtShrine(id) {
  enterRoom(id);
  const sh = room.objs.find(o => o.type === 'shrine');
  player.x = sh ? sh.x + 20 : 14 * T; player.y = (sh ? sh.y : room.gtop(14)) - player.h;
  player.vx = player.vy = 0;
  afterEnter();
}
function afterEnter() { spawnEnemies(); player.safe = { x: player.x, y: player.y }; }

function applyState(rm) {
  const s = G.state[rm.id]; if (!s) return;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = rm.g[y][x];
    if ((s.x && c === 'X') || (s.t && c === 'T') || (s.d && c === 'D')) rm.g[y][x] = ' ';
  }
}
function enterRoom(id) {
  room = getRoom(id);
  G.visited[id] = 1;
  applyState(room);
  if (!room.cache) buildCache(room);
  computeLive(room);
  enemies = []; projs = []; hazards = []; drops = []; parts = []; ghosts = []; boss = null; room.locked = false; titleCard = null;
  setupBoss();
  if (curZone !== room.z) {
    curZone = room.z; banner = { z: room.z, t: 0 }; amb = [];
    SET.seen = SET.seen || ['A'];
    if (!SET.seen.includes(room.z)) { SET.seen.push(room.z); saveSet(); }
  }
  setMusic(room.z);
  prebuildNeighbours(room);
}
let prebuildTimer = null;
function prebuildNeighbours(rm) {
  clearTimeout(prebuildTimer);
  const list = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => link(rm.rx, rm.ry, rm.rx + dx, rm.ry + dy)).map(([dx, dy]) => (rm.rx + dx) + ',' + (rm.ry + dy));
  const next = () => {
    if (!list.length || !G || room !== rm) return;
    const r = getRoom(list.shift());
    if (!r.cache) { if (G.state[r.id]) applyState(r); buildCache(r); }
    prebuildTimer = setTimeout(next, 120);
  };
  prebuildTimer = setTimeout(next, 400);
}
function setupBoss() {
  const bi = room.spc.boss;
  if (bi === undefined) return;
  if (G.state[room.id] && G.state[room.id].b) { if (bi === 7) spawnUrlicht(); return; }
  boss = { def: BOSSES[bi], bi, pending: true };
}
function spawnUrlicht() { if (!room.objs.some(o => o.type === 'urlicht')) room.objs.push({ type: 'urlicht', x: VW / 2, y: FLOOR - 80 }); }

function go(dx, dy) {
  const p = player, nx = room.rx + dx, ny = room.ry + dy;
  if (!zoneAt(nx, ny) || !link(room.rx, room.ry, nx, ny)) { p.x = clamp(p.x, 0, VW - p.w); p.y = clamp(p.y, 0, VH - p.h); return; }
  if (dx < 0) p.x = VW - p.w - 3;
  if (dx > 0) p.x = 3;
  if (dy < 0) { p.y = VH - p.h - 4; p.vy = Math.min(p.vy, -12.5); p.pogoT = 22; p.canDouble = true; p.airDash = true; }
  if (dy > 0) p.y = 4;
  enterRoom(nx + ',' + ny);
  afterEnter();
  saveGame();
}

// ----- Interaktion -----
function interact(o) {
  if (o.type === 'shrine') { pushMenu(restMenu()); sfx('select'); }
  else if (o.type === 'lore') showModal(L().zones[room.z][0], [L().lore[o.id] || '']);
  else if (o.type === 'shop') { overlay = 'shop'; ovSel = 0; ovScroll = 0; sfx('select'); }
  else if (o.type === 'carto') { overlay = 'carto'; sfx('select'); }
  else if (o.type === 'urlicht') startEnding();
}
function doRest() {
  player.rest = true; player.hp = maxHp(); G.shrine = room.id;
  saveGame(); toastMsg(L().saved); sfx('rest');
  burst(player.x + 7, player.y + 10, 30, '#ffd08a', 2, 50, 3, -0.02);
}
function addShard() {
  G.shards++;
  if (G.shards % 3 === 0) { G.maxHp++; player.hp = maxHp(); showModal(L().heartUp, L().shard2); sfx('ability'); }
  else toastMsg(L().shardN(G.shards % 3));
}
function reward(bi) {
  const rw = REWARDS[bi], a = L().rewards[bi];
  switch (rw.t) {
    case 'ab': G.ab[rw.v] = 1; G.cores++; sfx('ability'); rumble(0.7, 900);
      unlockFx = { t: 0, i: ABIL_KEYS.indexOf(rw.v), name: a[1], done: () => showModal(L().core + ' (' + G.cores + '/7)', [L().newab + a[1], a[2], a[3]]) }; break;
    case 'up': G.up[rw.v] = 1; G.cores++; showModal(L().core + ' (' + G.cores + '/7)', [L().upgrade + a[1], a[2]]); sfx('ability'); break;
    case 'end': spawnUrlicht(); showModal(L().final_t, L().final); break;
    case 'blade': G.blade++; showModal(L().rw_blade, [L().rw_bladeD]); sfx('ability'); break;
    case 'charm': if (!G.charms.includes(rw.v)) G.charms.push(rw.v); showModal(L().charmGot, [L().charms[rw.v][0], L().charms[rw.v][1], L().charmGotD]); sfx('ability'); break;
    case 'notch': G.notches++; showModal(L().rw_notch, [L().rw_notchD]); sfx('ability'); break;
    case 'heart': G.maxHp++; showModal(L().rw_heart, [L().rw_heartD]); sfx('ability'); break;
    case 'glim': G.glimmer += rw.v; showModal(L().rw_glim, ['+' + rw.v + ' ' + L().glimmer]); sfx('pick'); break;
    case 'title': SET.gold = 1; saveSet(); G.maxHp++; showModal(L().rw_title, [L().rw_titleD, L().rw_heartD]); sfx('ability'); break;
  }
  player.hp = maxHp();
}

function die() {
  mode = 'dead'; deathT = 0;
  burst(player.x + 7, player.y + 12, 50, FLAMES[SET.flame || 0], 5, 70, 4);
  sfx('boom'); rumble(1, 700);
  if (echoRun) return;
  G.deaths++;
  if (G.mode === 2) { try { localStorage.removeItem(slotKey(G.slot)); } catch (e) {} }
  else saveGame();
}
function respawn() {
  if (echoRun) { const r = echoRun; toTitle(); showModal(L().echoFail, [L().echoTime + ': ' + fmtTime(r.t)], () => { overlay = 'echo'; }); return; }
  if (G.mode === 2) { toTitle(); showModal(L().hcDied, [L().hcDied2]); return; }
  placeAtShrine(G.shrine);
  player.hp = maxHp(); player.glut = 0; player.inv = 60; mode = 'play';
}
function toTitle() {
  mode = 'title'; menus = []; overlay = null; echoRun = null; unlockFx = null; boss = null; amb = []; modal = null; banner = null; titleCard = null; G = null;
  setMusic('T');
}

// ----- Echohalle -----
function startEcho(list) {
  G = freshG(-1, 1);
  G.ab = { dash: 1, wall: 1, double: 1, light: 1 }; G.up = { mirror: 1, frost: 1, dune: 1 }; G.maxHp = 9;
  echoRun = { list, idx: 0, t: 0, bt: 0, wait: 0 };
  resetPlayer(); mode = 'play'; curZone = null; menus = []; overlay = null; modal = null;
  echoNext();
}
function echoNext() {
  const bi = echoRun.list[echoRun.idx], D = BOSSES[bi];
  G.blade = Math.min(4, Math.floor(bi / 4));
  room = genArena(D.z, bi); buildCache(room); computeLive(room);
  enemies = []; projs = []; hazards = []; drops = []; parts = []; amb = [];
  player.x = 200; player.y = FLOOR - player.h; player.vx = player.vy = 0; player.face = 1;
  player.hp = echoRun.idx === 0 ? maxHp() : Math.min(maxHp(), player.hp + 3);
  boss = { def: D, bi, pending: true };
  echoRun.bt = 0; setMusic(D.z);
}
function echoBossDone(bi) {
  SET.best = SET.best || {};
  const sec = echoRun.bt;
  let nb = false;
  if (!SET.best[bi] || sec < SET.best[bi]) { SET.best[bi] = sec; nb = true; }
  saveSet();
  if (echoRun.idx < echoRun.list.length - 1) { echoRun.idx++; echoRun.wait = 150; toastMsg(L().next); return; }
  const r = echoRun, marathon = r.list.length > 1;
  if (marathon && (!SET.bestM || r.t < SET.bestM)) { SET.bestM = r.t; saveSet(); nb = true; }
  const lines = [L().echoTime + ': ' + (marathon ? fmtTime(r.t) : fmtSec(sec))];
  if (nb) lines.push(L().newBest);
  toTitle();
  showModal(marathon ? L().marathonDone : L().victory, lines, () => { overlay = 'echo'; });
}

// ----- Aktualisierung -----
function updateNear() {
  nearO = null;
  const p = player, pcx = p.x + p.w / 2;
  for (const o of room.objs) {
    if (o.type === 'shard' || o.type === 'charm') {
      const taken = o.type === 'shard' ? stateOf(room.id).s : G.charms.includes(o.id);
      if (taken) continue;
      if (Math.abs(pcx - o.x) < 18 && Math.abs(p.y + 12 - o.y) < 26) {
        if (o.type === 'shard') { stateOf(room.id).s = 1; addShard(); }
        else { G.charms.push(o.id); showModal(L().charmGot, [L().charms[o.id][0], L().charms[o.id][1], L().charmGotD]); }
        sfx('pick'); burst(o.x, o.y, 30, '#ffd08a', 3, 40, 3); saveGame();
      }
      continue;
    }
    if (o.type === 'urlicht') { if (Math.hypot(pcx - o.x, p.y - o.y) < 120) nearO = o; continue; }
    if (Math.abs(pcx - o.x) < 34 && Math.abs(p.y + p.h - o.y) < 30) nearO = o;
  }
}
function updateGates() {
  if (room.id === 'echo') return;
  const p = player, pcx = p.x + p.w / 2;
  let dx = 0, dy = 0, n = 0;
  for (const [x, y, c] of room.live) if (room.g[y][x] === c && c === 'D') { dx += x * T; dy += y * T; n++; }
  if (n) {
    dx /= n; dy /= n;
    if (Math.hypot(pcx - dx, p.y - dy) < 150) {
      if (G.cores >= room.seal) { floodBreak(Math.round(dx / T), Math.round(dy / T), 'D'); computeLive(room); toastMsg(L().door_open); sfx('ability'); saveGame(); }
      else hint = L().hint_d + ' (' + G.cores + '/' + room.seal + ')';
    }
  }
  for (const [x, y, c] of room.live) {
    if (room.g[y][x] !== c || Math.hypot(pcx - x * T, p.y - y * T) > 130) continue;
    if (c === 'X' && !G.ab.dash) hint = L().hint_x;
    if (c === 'T' && !G.ab.light) hint = L().hint_t;
  }
  if (room.shaft && !G.ab.wall && pcx > 400 && pcx < 560) hint = L().hint_shaft;
  if (room.pit && !G.ab.double && ((!room.pitL && pcx > 460) || (room.pitL && pcx < 500))) hint = L().hint_pit;
}
function updatePlay() {
  if (unlockFx) { unlockFx.t++; updateParts(); if (unlockFx.t === 40) sfx('roar'); if (unlockFx.t > 175) { const d = unlockFx.done; unlockFx = null; d(); } return; }
  if (modal) { if (modal.t > 25 && (inp.p.enter || inp.p.jump || inp.p.attack)) { const cb = modal.cb; modal = null; sfx('menu'); if (cb) cb(); } return; }
  if (overlay) {
    if (overlay === 'map') { if (inp.p.map || inp.p.pause || inp.p.dash) overlay = null; }
    else if (overlay === 'charms') updateCharms();
    else if (overlay === 'shop' || overlay === 'carto') updateShop();
    else if (overlay === 'controls') { if (inp.p.pause || inp.p.dash || inp.p.enter) overlay = null; }
    else if (overlay === 'binds') updateBinds();
    else if (overlay === 'abil') { if (inp.p.pause || inp.p.dash || inp.p.enter || inp.p.jump) overlay = null; }
    else if (overlay === 'best') updateBest();
    return;
  }
  if (menus.length) { menuInput(topMenu()); return; }
  if (inp.p.pause) { pushMenu(pauseMenu()); sfx('menu'); return; }
  if (inp.p.map && !echoRun) { overlay = 'map'; sfx('menu'); return; }
  if (hitstop > 0) { hitstop--; return; }
  if (echoRun) {
    echoRun.t++; if (boss && !boss.pending) echoRun.bt++;
    if (echoRun.wait) { echoRun.wait--; if (echoRun.wait === 0) echoNext(); }
  } else G.time++;
  hint = '';
  updateNear();
  updatePlayer();
  if (mode !== 'play') return;
  const hb = pbox();
  for (const e of enemies) {
    if (e.dead) continue;
    updateEnemy(e);
    if (player.inv <= 0 && (e.type !== 'ghost' || (e.vis || 0) > 0.3) && overlap({ x: e.x + 3, y: e.y + 3, w: e.w - 6, h: e.h - 4 }, hb)) hurt(enemyDmg(), Math.sign(player.x - e.x) || 1);
  }
  enemies = enemies.filter(e => !e.dead && e.y < VH + 60);
  bossUpdate(); updateProjs(); updateHazards(); updateDrops(); updateAmb(room.z);
  updateGates();
}
function step() {
  pollInput();
  time++;
  if (shake > 0) { shake *= 0.88; if (shake < 0.3) shake = 0; }
  if (flashRed > 0) flashRed--;
  if (mode === 'title') {
    if (modal) { if (modal.t > 25 && (inp.p.enter || inp.p.jump || inp.p.attack)) { const cb = modal.cb; modal = null; if (cb) cb(); } }
    else if (overlay === 'slots' || overlay === 'mode') updateSlots();
    else if (overlay === 'echo') updateEchoMenu();
    else if (overlay === 'controls') { if (inp.p.pause || inp.p.dash || inp.p.enter) overlay = null; }
    else if (overlay === 'binds') updateBinds();
    else if (menus.length) menuInput(topMenu());
  } else if (mode === 'prolog') updateProlog();
  else if (mode === 'play') { updatePlay(); updateParts(); }
  else if (mode === 'dead') { deathT++; updateParts(); if (deathT > 110) respawn(); }
  else if (mode === 'ending') { updateEnding(); updateAmb('H'); }
  endInput();
}

// ----- Zeichnen -----
function drawWorld() {
  const zb = getZB(room.z), px = player.x + player.w / 2;
  dI(zb.bg, 0, 0);
  dI(zb.far, -40 - (px - 480) * 0.04, 0);
  dI(zb.mid, -40 - (px - 480) * 0.09, 0);
  if (!room.cache) buildCache(room);
  dI(room.cache, 0, 0);
  drawLiveTiles(); drawObjects(); drawHazards();
  for (const e of enemies) drawEnemy(e);
  drawBoss(boss);
  drawPlayer(); drawProjs(); drawDrops(); drawParts(); drawAmb();
  drawLighting();
  dI(zb.fore, -80 - (px - 480) * 0.16, 0);
  drawGrain();
}
function render() {
  ctx.setTransform(RS, 0, 0, RS, 0, 0);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, VH);
  if (mode === 'title') {
    drawTitle();
    if (overlay === 'slots' || overlay === 'mode') drawSlots();
    else if (overlay === 'echo') drawEchoMenu();
    else if (overlay === 'controls') drawControls();
    else if (overlay === 'binds') drawBinds();
    drawModal();
    return;
  }
  if (mode === 'prolog') { drawProlog(); drawModal(); return; }
  if (mode === 'ending') { drawEnding(); return; }
  const s = SET.shake ? shake : 0;
  ctx.save(); ctx.translate((R() - 0.5) * s, (R() - 0.5) * s); drawWorld(); ctx.restore();
  if (flashRed > 0) { ctx.fillStyle = 'rgba(255,40,30,' + flashRed / 50 + ')'; ctx.fillRect(0, 0, VW, VH); }
  drawHUD(); drawBanners(); drawUnlockFx();
  if (mode === 'dead') {
    const k = clamp(deathT / 80, 0, 1);
    ctx.fillStyle = 'rgba(0,0,0,' + k + ')'; ctx.fillRect(0, 0, VW, VH);
    ctx.globalAlpha = k; txt(G.mode === 2 && !echoRun ? L().hcDied : L().died, VW / 2, VH / 2, 34, '#e8dccb', 'center', SERIF, 'italic'); ctx.globalAlpha = 1;
  }
  if (overlay === 'map') drawMap();
  else if (overlay === 'charms') drawCharms();
  else if (overlay === 'shop' || overlay === 'carto') drawShop();
  else if (overlay === 'controls') drawControls();
  else if (overlay === 'binds') drawBinds();
  else if (overlay === 'abil') drawAbil();
  else if (overlay === 'best') drawBest();
  else if (menus.length) { ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, VW, VH); drawMenu(topMenu(), VW / 2, 210); }
  drawModal();
}

let last = performance.now(), acc = 0;
function frame(now) {
  acc += Math.min(100, now - last); last = now;
  let n = 0;
  while (acc >= 1000 / 60 && n < 5) { step(); acc -= 1000 / 60; n++; }
  if (n === 5) acc = 0;
  try { render(); } catch (e) { console.error(e); }
  requestAnimationFrame(frame);
}
applyRes(); if (!lightCv) buildScreenFx();
setMusic('T');
requestAnimationFrame(frame);
cv.focus();
window.__glim = { closeModal() { modal = null; }, get G() { return G; }, get mode() { return mode; }, get room() { return room; }, get player() { return player; }, newGame, startEcho, enterRoom, afterEnter, go, get boss() { return boss; } };
