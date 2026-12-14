// ---------- Spieler, Gegner, Geschosse, Glimmer ----------
let room = null, enemies = [], projs = [], hazards = [], drops = [], boss = null;
let time = 0, shake = 0, hitstop = 0, flashRed = 0, nearO = null, hint = '';

// Talismane: [Kosten in Fassungen, Effekt]
const CHARMS = [
  [1, 'glutfang'], [2, 'reach'], [2, 'quick'], [2, 'iron'], [1, 'swift'],
  [1, 'dashcd'], [2, 'heal'], [1, 'thorns'], [1, 'magnet'], [2, 'lens'],
  [2, 'shade'], [3, 'might'], [1, 'calm'], [2, 'thrift'], [1, 'compass'],
  [1, 'luck'], [1, 'feather'], [1, 'fury'], [1, 'spring'], [2, 'sparks']
];
const has = eff => G && G.equipped.some(i => CHARMS[i][1] === eff);

// ----- Kollision -----
function tileC(x, y) { if (x < 0 || x >= W || y < 0 || y >= H) return ' '; return room.g[y][x]; }
function isSolid(x, y) {
  if (x < 0 || x >= W || y < 0 || y >= H) return room.locked;
  const c = room.g[y][x];
  if (c === '#' || c === 'X' || c === 'D') return true;
  if (room.locked && (x < 2 || x >= W - 2 || y < 2 || y >= H - 2)) return true;
  return false;
}
function moveX(e, dx) {
  e.x += dx;
  const y0 = Math.floor(e.y / T), y1 = Math.floor((e.y + e.h - 0.01) / T);
  if (dx > 0) { const x = Math.floor((e.x + e.w - 0.01) / T); for (let y = y0; y <= y1; y++) if (isSolid(x, y)) { e.x = x * T - e.w; return true; } }
  else if (dx < 0) { const x = Math.floor(e.x / T); for (let y = y0; y <= y1; y++) if (isSolid(x, y)) { e.x = (x + 1) * T; return true; } }
  return false;
}
function moveY(e, dy, oneWay) {
  const prevBottom = e.y + e.h;
  e.y += dy;
  const x0 = Math.floor(e.x / T), x1 = Math.floor((e.x + e.w - 0.01) / T);
  if (dy > 0) {
    const y = Math.floor((e.y + e.h - 0.01) / T);
    for (let x = x0; x <= x1; x++) if (isSolid(x, y) || (oneWay && tileC(x, y) === '=' && prevBottom <= y * T + 0.01)) { e.y = y * T - e.h; return 1; }
  } else if (dy < 0) {
    const y = Math.floor(e.y / T);
    for (let x = x0; x <= x1; x++) if (isSolid(x, y)) { e.y = (y + 1) * T; return -1; }
  }
  return 0;
}
function touchHazard(r) {
  const x0 = Math.floor(r.x / T), x1 = Math.floor((r.x + r.w) / T), y0 = Math.floor(r.y / T), y1 = Math.floor((r.y + r.h) / T);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const c = tileC(x, y);
    if (c === '^' && overlap(r, { x: x * T + 3, y: y * T + 9, w: T - 6, h: 11 })) return true;
    if (c === 'T' && overlap(r, { x: x * T, y: y * T, w: T, h: T })) return true;
  }
  return false;
}
function floodBreak(x, y, c) {
  const st = [[x, y]];
  while (st.length) {
    const [a, b] = st.pop();
    if (tileC(a, b) !== c) continue;
    room.g[b][a] = ' ';
    burst(a * T + 10, b * T + 10, 5, c === 'T' ? '#ff8a7a' : c === 'D' ? '#ffd27a' : ZONES[room.z].edge, 3, 40, 3, 0.15);
    st.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]);
  }
  if (room.id !== 'echo') { const s = stateOf(room.id); if (c === 'X') s.x = 1; if (c === 'T') s.t = 1; if (c === 'D') s.d = 1; }
  shake = Math.max(shake, 9); sfx('break'); rumble(0.5, 200);
}

// ----- Spieler -----
const player = { x: 0, y: 0, w: 14, h: 24, vx: 0, vy: 0, face: 1, onGround: false, coyote: 0, jbuf: 0, canDouble: true, airDash: true,
  dashT: 0, dashCd: 0, dashDir: 1, lockT: 0, wallDir: 0, wallT: 0, sliding: false, inv: 0, hp: 5, glut: 0, atkT: 0, atkCd: 0,
  atkDir: 'side', hitSet: null, healT: 0, dropT: 0, pogoT: 0, safe: { x: 0, y: 0 }, rest: false, anim: 0, recoil: 0, castCd: 0, stepT: 0 };
const pbox = () => ({ x: player.x + 2, y: player.y + 3, w: player.w - 4, h: player.h - 4 });
function maxHp() { return G.maxHp + (has('iron') ? 2 : 0); }
function playerDmg() { let d = 2 + G.blade + (has('might') ? 1 : 0); if (has('fury') && player.hp <= 1) d *= 2; return d; }
function touchWall(dir) {
  const p = player, x = dir > 0 ? Math.floor((p.x + p.w + 1) / T) : Math.floor((p.x - 1) / T);
  for (let y = Math.floor((p.y + 4) / T); y <= Math.floor((p.y + p.h - 4) / T); y++) if (isSolid(x, y)) return true;
  return false;
}
function onPlatform() {
  const p = player, y = Math.floor((p.y + p.h + 1) / T);
  let plat = false;
  for (let x = Math.floor(p.x / T); x <= Math.floor((p.x + p.w - 0.01) / T); x++) { const c = tileC(x, y); if (isSolid(x, y)) return false; if (c === '=') plat = true; }
  return plat;
}
function attackBox() {
  const p = player, k = has('reach') ? 1.35 : 1;
  if (p.atkDir === 'up') return { x: p.x - 12 * k, y: p.y - 40 * k, w: p.w + 24 * k, h: 42 * k };
  if (p.atkDir === 'down') return { x: p.x - 12 * k, y: p.y + p.h - 4, w: p.w + 24 * k, h: 40 * k };
  return p.face > 0 ? { x: p.x + p.w - 2, y: p.y - 6, w: 42 * k, h: 34 } : { x: p.x - 40 * k, y: p.y - 6, w: 42 * k, h: 34 };
}
function gainGlut(n) { player.glut = Math.min(99, player.glut + n * (G.up.dune ? 1.4 : 1) * (has('glutfang') ? 1.5 : 1)); }

function updatePlayer() {
  const p = player, I = inp;
  if (p.inv > 0) p.inv--; if (p.dashCd > 0) p.dashCd--; if (p.atkCd > 0) p.atkCd--; if (p.castCd > 0) p.castCd--;
  if (p.dropT > 0) p.dropT--; if (p.pogoT > 0) p.pogoT--;
  p.anim++;
  if (p.rest) { if (I.p.left || I.p.right || I.p.jump || I.p.down || I.p.attack) p.rest = false; else return; }
  if (I.p.up && p.onGround && nearO && !boss) { interact(nearO); return; }
  const spd = 3.6 * (has('swift') ? 1.15 : 1);
  // Heilen
  const healNeed = Math.round(50 * (G.up.mirror ? 0.62 : 1) * (has('heal') ? 0.65 : 1));
  if (I.h.heal && p.onGround && p.glut >= 33 && p.hp < maxHp() && p.dashT <= 0) {
    p.healT++; p.vx = 0;
    if (p.anim % 3 === 0) parts.push({ x: p.x + R() * p.w, y: p.y + p.h, vx: 0, vy: -1 - R(), life: 30, max: 30, size: 2, col: '#ffd08a', grav: 0 });
    if (p.healT >= healNeed) { p.healT = 0; p.hp++; p.glut -= 33; burst(p.x + 7, p.y + 10, 20, '#ffd08a', 2.5, 40, 3, -0.02); sfx('heal'); }
  } else p.healT = 0;
  const healing = p.healT > 0;
  if (I.p.jump) p.jbuf = 7; else if (p.jbuf > 0) p.jbuf--;
  if (p.onGround) p.coyote = 6; else if (p.coyote > 0) p.coyote--;
  // Glutsprint
  if (I.p.dash && G.ab.dash && p.dashCd <= 0 && p.dashT <= 0 && (p.onGround || p.airDash) && !healing) {
    p.dashT = 11;
    p.dashDir = p.sliding ? -p.wallDir : (I.h.left ? -1 : I.h.right ? 1 : p.face);
    p.face = p.dashDir;
    if (!p.onGround) p.airDash = false;
    p.dashCd = has('dashcd') ? 13 : 26; p.sliding = false;
    sfx('dash'); burst(p.x + 7, p.y + 14, 8, '#ffb070', 2, 20, 3, 0);
  }
  if (p.dashT > 0) {
    p.dashT--;
    p.vx = p.dashDir * 11; p.vy = 0;
    if (moveX(p, p.vx)) {
      const x = p.dashDir > 0 ? Math.floor((p.x + p.w + 1) / T) : Math.floor((p.x - 1) / T);
      for (let y = Math.floor(p.y / T); y <= Math.floor((p.y + p.h - 1) / T); y++) if (tileC(x, y) === 'X') { floodBreak(x, y, 'X'); break; }
    }
    if (p.anim % 2 === 0) ghosts.push({ x: p.x, y: p.y, face: p.face, life: 14 });
    if (p.dashT === 0) p.vx = p.dashDir * spd;
  } else {
    let target = 0;
    if (!healing) { if (I.h.left) target -= spd; if (I.h.right) target += spd; }
    if (p.lockT > 0) { p.lockT--; p.vx = lerp(p.vx, target, 0.12); } else p.vx = target;
    if (p.recoil) { p.vx += p.recoil; p.recoil *= 0.6; if (Math.abs(p.recoil) < 0.2) p.recoil = 0; }
    if (target !== 0 && p.atkT <= 0) p.face = Math.sign(target);
    p.vy = Math.min(p.vy + 0.55, 11);
    if (has('feather') && I.h.jump && p.vy > 2.2 && !p.sliding) p.vy = 2.2;
    p.sliding = false;
    if (G.ab.wall && !p.onGround && p.vy > -2) {
      const dir = I.h.left ? -1 : I.h.right ? 1 : 0;
      if (dir && touchWall(dir)) {
        if (p.vy > 0) { p.sliding = true; p.vy = Math.min(p.vy, 2.2); if (p.anim % 6 === 0) { burst(dir > 0 ? p.x + p.w : p.x, p.y + 6, 1, '#bbbbbb', 1, 15, 2, 0.05); } }
        p.wallDir = dir; p.wallT = 7; p.canDouble = true; p.airDash = true;
      }
    }
    if (p.wallT > 0 && !p.sliding) p.wallT--;
    if (p.jbuf > 0 && !healing) {
      const wallNear = touchWall(-1) ? -1 : touchWall(1) ? 1 : 0;
      if (I.h.down && p.onGround && onPlatform()) { p.dropT = 14; p.jbuf = 0; }
      else if (p.onGround || p.coyote > 0) {
        p.vy = has('spring') ? -11.8 : -10.8; p.jbuf = 0; p.coyote = 0; p.onGround = false;
        sfx('jump'); burst(p.x + 7, p.y + p.h, 5, '#999999', 1.5, 18, 2, 0);
      } else if (G.ab.wall && (p.wallT > 0 || wallNear)) {
        const d = p.wallT > 0 ? p.wallDir : wallNear;
        p.vy = -10.2; p.vx = -d * 6; p.lockT = 10; p.face = -d; p.jbuf = 0; p.wallT = 0; p.sliding = false;
        sfx('jump'); burst(d > 0 ? p.x + p.w : p.x, p.y + 12, 6, '#cccccc', 2, 18, 2, 0);
      } else if (G.ab.double && p.canDouble) {
        p.vy = -9.6; p.canDouble = false; p.jbuf = 0;
        sfx('double'); burst(p.x + 7, p.y + p.h, 14, '#c8c0b8', 2.5, 30, 3, 0.05);
      }
    }
    if (!I.h.jump && p.vy < -3 && p.pogoT <= 0) p.vy = -3;
    moveX(p, p.vx);
    const wasAir = !p.onGround, fallV = p.vy;
    const r = moveY(p, p.vy, p.dropT <= 0);
    if (r === 1) {
      if (wasAir && fallV > 5) { sfx('land'); burst(p.x + 7, p.y + p.h, 6, '#888888', 1.5, 16, 2, 0); }
      p.onGround = true; p.vy = 0; p.canDouble = true; p.airDash = true;
    } else { p.onGround = false; if (r === -1) p.vy = 0.5; }
    if (p.onGround && Math.abs(p.vx) > 1) { p.stepT++; if (p.stepT % 16 === 0) sfx('step'); }
  }
  // Angriff
  if (I.p.attack && p.atkCd <= 0 && !healing && p.dashT <= 0) {
    p.atkT = 10; p.atkCd = has('quick') ? 11 : 17;
    p.atkDir = I.h.up ? 'up' : (I.h.down && !p.onGround) ? 'down' : 'side';
    p.hitSet = new Set(); sfx('slash');
    if (has('sparks')) projs.push({ x: p.x + 7 + p.face * 14, y: p.y + 10, vx: p.face * 7, vy: 0, g: 0, r: 5, life: 34, hostile: 0, dmg: 1, col: '#ffcf8a', hits: new Set(), small: 1 });
  }
  if (p.atkT > 0) { p.atkT--; if (p.atkT >= 5) doAttackHits(); }
  // Lichtschlag
  const cost = has('thrift') ? 24 : 33;
  if (I.p.cast && G.ab.light && p.glut >= cost && p.castCd <= 0) {
    p.glut -= cost; p.castCd = 30;
    projs.push({ x: p.x + p.w / 2 + p.face * 10, y: p.y + 10, vx: p.face * 10, vy: 0, g: 0, r: has('lens') ? 16 : 11, life: 70, hostile: 0,
      dmg: 5 + G.blade + (has('lens') ? 3 : 0), col: '#ffe6a0', hits: new Set() });
    sfx('cast'); p.recoil = -p.face * 2; rumble(0.3, 120);
  }
  // Gefahren
  const hb = pbox();
  if (touchHazard(hb)) { hazardHit(); return; }
  if (p.onGround && p.dashT <= 0) {
    const test = { x: p.x - 26, y: p.y, w: p.w + 52, h: p.h + 4 };
    if (!touchHazard(test)) p.safe = { x: p.x, y: p.y };
  }
  // Raumwechsel
  const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
  if (room.id !== 'echo') {
    if (cx < 0) go(-1, 0); else if (cx > VW) go(1, 0); else if (cy < 0) go(0, -1); else if (cy > VH) go(0, 1);
  }
}

function doAttackHits() {
  const p = player, ab = attackBox();
  let hit = false;
  const dmg = playerDmg();
  for (const e of enemies) {
    if (p.hitSet.has(e) || e.dead) continue;
    if (overlap(ab, e)) { p.hitSet.add(e); hitEnemy(e, dmg, p.atkDir === 'side' ? p.face : Math.sign(e.x - p.x) || 1); hit = true; }
  }
  if (boss && !boss.pending && !p.hitSet.has(boss) && overlap(ab, boss)) { p.hitSet.add(boss); if (hitBoss(dmg)) hit = true; }
  if (hit) {
    gainGlut(11); hitstop = Math.max(hitstop, 3);
    if (p.atkDir === 'down') { p.vy = -9.8; p.pogoT = 14; p.canDouble = true; p.airDash = true; }
    else if (p.atkDir === 'side') p.recoil = -p.face * 3.5;
  }
}

function hurt(n, dir) {
  const p = player;
  if (p.inv > 0 || mode !== 'play') return;
  if (p.dashT > 0 && has('shade')) return;
  if (G.mode === 0) n = 1;
  p.hp -= n;
  p.inv = 80 + (G.up.frost ? 30 : 0) + (has('calm') ? 30 : 0);
  hitstop = 8; shake = 10; flashRed = 14;
  p.recoil = dir * 5; p.vy = -5; p.lockT = 10; p.dashT = 0; p.healT = 0; p.rest = false;
  sfx('hurt'); rumble(0.9, 260);
  burst(p.x + 7, p.y + 12, 16, '#ff9a5a', 3, 30, 3);
  if (has('thorns')) {
    burst(p.x + 7, p.y + 12, 24, '#ff7a7a', 5, 24, 3, 0);
    for (const e of enemies) if (Math.hypot(e.x - p.x, e.y - p.y) < 100) hitEnemy(e, 3, Math.sign(e.x - p.x) || 1);
    if (boss && !boss.pending && Math.hypot(boss.x + boss.w / 2 - p.x, boss.y + boss.h / 2 - p.y) < 110) hitBoss(3);
  }
  if (p.hp <= 0) die();
}
function hazardHit() {
  const p = player;
  if (p.inv <= 0) {
    p.hp -= 1; flashRed = 14; sfx('hurt'); shake = 8; rumble(0.8, 200);
    if (p.hp <= 0) { die(); return; }
  }
  p.inv = Math.max(p.inv, 50); hitstop = 10;
  burst(p.x + 7, p.y + 12, 14, '#ffffff', 3, 30, 3);
  p.x = p.safe.x; p.y = p.safe.y; p.vx = p.vy = 0; p.dashT = 0; p.lockT = 0;
}

// ----- Gegner -----
const ETYPES = {
  A: ['crawler', 'hopper', 'flyer'], U: ['crawler', 'turret', 'charger'], N: ['flyer', 'spitter', 'diver'], B: ['hopper', 'flyer', 'spitter', 'diver'],
  C: ['crawler', 'diver', 'charger', 'spitter'], F: ['charger', 'turret', 'hopper', 'flyer'], Y: ['crawler', 'charger', 'spitter', 'diver'],
  H: ['diver', 'turret', 'charger', 'flyer', 'spitter'], W: ['flyer', 'diver', 'hopper'], M: ['crawler', 'spitter', 'flyer', 'hopper'],
  O: ['charger', 'turret', 'diver', 'spitter'], E: ['diver', 'charger', 'turret', 'flyer', 'spitter', 'hopper']
};
function makeEnemy(type, x, y, zi) {
  const d = { crawler: [24, 16, 3], hopper: [20, 20, 4], flyer: [22, 18, 3], spitter: [22, 24, 5], charger: [28, 22, 6], diver: [24, 18, 4], turret: [22, 22, 6] }[type];
  const lvl = Math.min(zi, 8);
  const e = { type, w: d[0], h: d[1], hp: d[2] + lvl * 1.5, x, y: (type === 'flyer' || type === 'diver') ? y : y - d[1], vx: 0, vy: 0,
    face: R() < 0.5 ? -1 : 1, t: Math.floor(R() * 90), flash: 0, kb: 0, onGround: false, zi: lvl, st: 0, ph: R() * 6.28 };
  e.maxhp = e.hp;
  return e;
}
function spawnEnemies() {
  enemies = [];
  const s = room.spc;
  if (!s || s.shrine || s.boss !== undefined || s.start || s.npc || room.id === 'echo') return;
  const zi = room.zi, types = ETYPES[room.z];
  const rnd = R;
  const n = 2 + Math.floor(rnd() * 3) + (zi >= 3 ? 1 : 0) + (zi >= 8 ? 1 : 0);
  for (let i = 0; i < n; i++) {
    const type = types[Math.floor(rnd() * types.length)];
    for (let tries = 0; tries < 25; tries++) {
      const cx = 6 + Math.floor(rnd() * (W - 12));
      let x = cx * T, y;
      if (type === 'flyer' || type === 'diver') { const ty = 6 + Math.floor(rnd() * 10); if (room.g[ty][cx] !== ' ') continue; y = ty * T; }
      else {
        if (cx >= 18 && cx <= 29 && room.ex.d) continue;
        y = room.gtop(cx);
        const ty = y / T - 1;
        if (room.g[ty] && (room.g[ty][cx] === '^' || room.g[ty][cx + 1] === '^')) continue;
      }
      if (Math.hypot(x - player.x, y - player.y) < 230) continue;
      enemies.push(makeEnemy(type, x, y, zi));
      break;
    }
  }
}
function enemyDmg() { return G.mode === 0 ? 1 : (room.zi >= 6 ? 2 : 1); }

function updateEnemy(e) {
  e.t++; if (e.flash > 0) e.flash--;
  const p = player, dx = (p.x + p.w / 2) - (e.x + e.w / 2), dy = (p.y + p.h / 2) - (e.y + e.h / 2), dist = Math.hypot(dx, dy);
  const flying = e.type === 'flyer' || e.type === 'diver';
  if (e.kb > 0) {
    e.kb--; e.vx *= 0.85;
    if (flying) { e.vy *= 0.85; moveX(e, e.vx); moveY(e, e.vy, false); return; }
  } else switch (e.type) {
    case 'crawler': e.vx = e.face * (0.7 + e.zi * 0.1); break;
    case 'hopper':
      if (e.onGround) { e.vx = 0; if (e.t > 70) { e.t = 0; e.face = Math.sign(dx) || 1; e.vy = -7.5 - R() * 2; e.vx = e.face * (2 + e.zi * 0.25); } }
      break;
    case 'flyer': {
      const sp = 1.3 + e.zi * 0.15;
      if (dist < 330) { e.vx += Math.sign(dx) * 0.07; e.vy += Math.sign(dy) * 0.07; }
      else { e.vy += Math.sin(e.t * 0.05) * 0.03; e.vx += Math.cos(e.t * 0.03) * 0.02; }
      e.vx = clamp(e.vx, -sp, sp); e.vy = clamp(e.vy, -sp, sp);
      if (Math.abs(e.vx) > 0.1) e.face = Math.sign(e.vx);
      if (moveX(e, e.vx)) e.vx *= -0.5;
      if (moveY(e, e.vy, false)) e.vy *= -0.5;
      return;
    }
    case 'diver': {
      if (e.st === 0) {
        const tx = p.x + p.w / 2 - e.w / 2, ty = p.y - 130;
        e.vx = clamp((tx - e.x) * 0.03, -2, 2); e.vy = clamp((ty - e.y) * 0.03, -2, 2);
        e.face = Math.sign(dx) || 1;
        if (e.t > 90 && dist < 260) { e.st = 1; e.t = 0; }
      } else if (e.st === 1) { e.vx = 0; e.vy = -0.5; if (e.t > 20) { e.st = 2; e.t = 0; const a = Math.atan2(dy, dx); e.vx = Math.cos(a) * 7; e.vy = Math.sin(a) * 7; } }
      else { if (e.t > 40) { e.st = 0; e.t = 0; } }
      const hx = moveX(e, e.vx), hy = moveY(e, e.vy, false);
      if ((hx || hy) && e.st === 2) { e.st = 0; e.t = 0; burst(e.x + e.w / 2, e.y + e.h / 2, 6, ZONES[room.z].edge, 2, 20, 2); }
      return;
    }
    case 'spitter':
      e.vx = 0; e.face = Math.sign(dx) || 1;
      if (e.t > 120 && dist < 440) {
        e.t = 0; e.st = 20;
        const tt = 45, gx = 0.22;
        projs.push({ x: e.x + e.w / 2, y: e.y + 4, vx: dx / tt, vy: (dy - 0.5 * gx * tt * tt) / tt, g: gx, r: 6, life: 200, hostile: 1, col: ZONES[room.z].accent });
        sfx('spit');
      }
      if (e.st > 0) e.st--;
      break;
    case 'turret':
      e.vx = 0; e.face = Math.sign(dx) || 1;
      if (e.t > 100 && dist < 480 && Math.abs(dy) < 120) {
        e.t = 0; e.st = 16;
        projs.push({ x: e.x + e.w / 2 + e.face * 12, y: e.y + 8, vx: e.face * 5.5, vy: 0, g: 0, r: 5, life: 160, hostile: 1, col: ZONES[room.z].edge });
        sfx('shoot');
      }
      if (e.st > 0) e.st--;
      break;
    case 'charger':
      if (e.st === 0) { e.vx = e.face * 0.6; if (Math.abs(dy) < 40 && Math.abs(dx) < 300 && Math.sign(dx) === e.face && e.t > 40) { e.st = 1; e.t = 0; } }
      else if (e.st === 1) { e.vx = 0; if (e.t > 24) { e.st = 2; e.t = 0; } }
      else if (e.st === 2) { e.vx = e.face * (5.5 + e.zi * 0.25); if (e.t > 70) { e.st = 0; e.t = 0; } }
      break;
  }
  e.vy = Math.min(e.vy + 0.5, 10);
  if (moveX(e, e.vx)) { if (e.type === 'charger' && e.st === 2) { e.st = 0; e.t = 0; shake = Math.max(shake, 4); } e.face *= -1; }
  const r = moveY(e, e.vy, true);
  e.onGround = r === 1; if (r) e.vy = 0;
  if (e.onGround && (e.type === 'crawler' || e.type === 'charger') && e.kb <= 0) {
    const fx = e.face > 0 ? e.x + e.w + 2 : e.x - 2, ty = Math.floor((e.y + e.h + 2) / T), tx = Math.floor(fx / T);
    if (!(isSolid(tx, ty) || tileC(tx, ty) === '=')) { if (e.st === 2) { e.st = 0; e.t = 0; } e.face *= -1; }
  }
}
function hitEnemy(e, d, dir) {
  e.hp -= d; e.flash = 8; e.kb = 10; e.vx = dir * 4.5;
  if (e.type === 'flyer' || e.type === 'diver') e.vy = -1; else e.vy = Math.min(e.vy, -2);
  if (e.type === 'turret' || e.type === 'spitter') e.vx = dir * 1;
  sfx('hit');
  burst(e.x + e.w / 2, e.y + e.h / 2, 6, ZONES[room.z].accent, 3, 20, 2);
  if (e.hp <= 0 && !e.dead) {
    e.dead = true; sfx('kill');
    burst(e.x + e.w / 2, e.y + e.h / 2, 22, ZONES[room.z].accent, 4, 40, 3);
    burst(e.x + e.w / 2, e.y + e.h / 2, 8, '#ffffff', 3, 20, 2);
    dropGlimmer(e.x + e.w / 2, e.y + e.h / 2, 1 + Math.floor(R() * 3) + Math.floor(e.zi / 2));
  }
}
function dropGlimmer(x, y, n) {
  if (room.id === 'echo') return;
  if (has('luck')) n *= 2;
  for (let i = 0; i < n; i++) drops.push({ x, y, vx: (R() - 0.5) * 5, vy: -2 - R() * 4, life: 900, v: 1 });
}
function updateDrops() {
  const p = player, cx = p.x + p.w / 2, cy = p.y + p.h / 2, mag = has('magnet') ? 220 : 40;
  for (const d of drops) {
    const dist = Math.hypot(cx - d.x, cy - d.y);
    if (dist < mag) { d.vx += (cx - d.x) / dist * 0.9; d.vy += (cy - d.y) / dist * 0.9; d.vx *= 0.9; d.vy *= 0.9; d.x += d.vx; d.y += d.vy; }
    else {
      d.vy = Math.min(d.vy + 0.3, 8); d.vx *= 0.98;
      d.x += d.vx;
      if (isSolid(Math.floor(d.x / T), Math.floor(d.y / T))) { d.x -= d.vx; d.vx *= -0.5; }
      d.y += d.vy;
      if (isSolid(Math.floor(d.x / T), Math.floor((d.y + 3) / T)) || tileC(Math.floor(d.x / T), Math.floor((d.y + 3) / T)) === '=') { d.y = Math.floor((d.y + 3) / T) * T - 3; d.vy *= -0.35; if (Math.abs(d.vy) < 1) d.vy = 0; d.vx *= 0.8; }
    }
    d.life--;
    if (dist < 18) { d.life = 0; G.glimmer += d.v; sfx('menu'); }
  }
  drops = drops.filter(d => d.life > 0 && d.y < VH + 20);
}
function drawDrops() {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const d of drops) {
    ctx.globalAlpha = d.life < 120 ? d.life / 120 : 1;
    ctx.fillStyle = '#9fe8ff';
    ctx.beginPath(); ctx.moveTo(d.x, d.y - 4); ctx.lineTo(d.x + 3, d.y); ctx.lineTo(d.x, d.y + 4); ctx.lineTo(d.x - 3, d.y); ctx.fill();
  }
  ctx.restore();
}

// ----- Geschosse & Gefahren -----
function hostileShot(x, y, vx, vy, col, r = 7) { return { x, y, vx, vy, g: 0, r, life: 260, hostile: 1, col }; }
function updateProjs() {
  const hb = pbox();
  for (const q of projs) {
    q.x += q.vx; q.y += q.vy; q.vy += q.g || 0; q.life--;
    if (q.orbit) { q.ang += q.spin; q.x = q.ox + Math.cos(q.ang) * q.rad; q.y = q.oy + Math.sin(q.ang) * q.rad; if (q.rad < q.maxRad) q.rad += 1.5; if (q.life < 60 && !q.released) { q.released = 1; q.orbit = 0; q.vx = Math.cos(q.ang) * 4; q.vy = Math.sin(q.ang) * 4; } }
    const tx = Math.floor(q.x / T), ty = Math.floor(q.y / T);
    if (q.hostile) {
      if (!q.orbit && isSolid(tx, ty)) { q.life = 0; burst(q.x, q.y, 4, q.col, 2, 15, 2); continue; }
      if (player.inv <= 0 && circleRect(q, hb)) { hurt(q.dmg || bossDmg(), Math.sign(q.vx) || 1); if (!q.wave) q.life = 0; }
    } else {
      for (let y = Math.floor((q.y - q.r) / T); y <= Math.floor((q.y + q.r) / T); y++)
        for (let x = Math.floor((q.x - q.r) / T); x <= Math.floor((q.x + q.r) / T); x++)
          if (tileC(x, y) === 'T' && !q.small) floodBreak(x, y, 'T');
      if (isSolid(tx, ty)) { q.life = 0; burst(q.x, q.y, 10, q.col, 3, 25, 3); continue; }
      for (const e of enemies) if (!e.dead && !q.hits.has(e) && circleRect(q, e)) { q.hits.add(e); hitEnemy(e, q.dmg, Math.sign(q.vx) || 1); if (q.small) q.life = 0; }
      if (boss && !boss.pending && !q.hits.has(boss) && circleRect(q, boss)) { q.hits.add(boss); hitBoss(q.dmg); if (q.small) q.life = 0; }
      if (time % 2 === 0) parts.push({ x: q.x, y: q.y, vx: -q.vx * 0.1, vy: (R() - 0.5), life: 16, max: 16, size: q.small ? 2 : 4, col: q.col, grav: 0 });
    }
  }
  projs = projs.filter(q => q.life > 0 && q.x > -40 && q.x < VW + 40 && q.y > -60 && q.y < VH + 40);
}
function updateHazards() {
  const hb = pbox();
  for (const h of hazards) {
    h.t++;
    if (h.type === 'drop') {
      if (h.t === 36) projs.push({ x: h.x, y: 46, vx: 0, vy: 1, g: 0.38, r: 9, life: 200, hostile: 1, col: h.col || ZONES[room.z].accent });
    } else if (h.type === 'pillar') {
      if (h.t > 38 && h.t < 66 && player.inv <= 0) {
        const k = Math.min(1, (h.t - 38) / 6), hh = 110 * k;
        if (overlap(hb, { x: h.x + 3, y: FLOOR - hh, w: h.w - 6, h: hh })) hurt(bossDmg(), Math.sign(player.x - h.x) || 1);
      }
      if (h.t === 39) { sfx('break'); shake = Math.max(shake, 4); }
    } else if (h.type === 'beam') {
      if (h.t > 50 && h.t < 80 && player.inv <= 0 && hb.y < h.y + 14 && hb.y + hb.h > h.y - 14) hurt(bossDmg(), 1);
      if (h.t === 51) { sfx('cast'); shake = Math.max(shake, 6); }
    }
  }
  hazards = hazards.filter(h => (h.type === 'drop' ? h.t < 37 : h.type === 'pillar' ? h.t < 72 : h.t < 84));
}
function drawHazards() {
  const Z = ZONES[room.z];
  for (const h of hazards) {
    if (h.type === 'drop') {
      const a = 0.2 + (h.t / 36) * 0.5;
      ctx.fillStyle = hexA(h.col || Z.accent, a * 0.4); ctx.fillRect(h.x - 2, 40, 4, 120);
      ctx.fillStyle = hexA(h.col || Z.accent, a); circ(ctx, h.x, 44, 6);
    } else if (h.type === 'pillar') {
      if (h.t < 38) { ctx.fillStyle = hexA(Z.edge, 0.25 + 0.35 * Math.abs(Math.sin(h.t * 0.3))); ctx.beginPath(); ctx.ellipse(h.x + h.w / 2, FLOOR - 2, h.w * 0.7, 5, 0, 0, Math.PI * 2); ctx.fill(); }
      else {
        const k = Math.min(1, (h.t - 38) / 6) * (h.t > 60 ? (72 - h.t) / 12 : 1), hh = 110 * k;
        ctx.fillStyle = Z.edge;
        ctx.beginPath(); ctx.moveTo(h.x, FLOOR); ctx.lineTo(h.x + h.w * 0.3, FLOOR - hh * 0.6); ctx.lineTo(h.x + h.w / 2, FLOOR - hh); ctx.lineTo(h.x + h.w * 0.7, FLOOR - hh * 0.6); ctx.lineTo(h.x + h.w, FLOOR); ctx.fill();
        ctx.fillStyle = hexA('#ffffff', 0.5); ctx.fillRect(h.x + h.w / 2 - 1, FLOOR - hh * 0.9, 2, hh * 0.8);
      }
    } else if (h.type === 'beam') {
      if (h.t <= 50) { ctx.fillStyle = hexA(Z.edge, 0.1 + 0.25 * Math.abs(Math.sin(h.t * 0.25))); ctx.fillRect(0, h.y - 2, VW, 4); }
      else if (h.t < 80) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const gg = ctx.createLinearGradient(0, h.y - 16, 0, h.y + 16);
        gg.addColorStop(0, hexA(Z.edge, 0)); gg.addColorStop(0.5, 'rgba(255,255,255,0.95)'); gg.addColorStop(1, hexA(Z.edge, 0));
        ctx.fillStyle = gg; ctx.fillRect(0, h.y - 16, VW, 32); ctx.restore();
      }
    }
  }
}
function drawProjs() {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const q of projs) {
    if (q.hostile) {
      const gg = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.r * 2);
      gg.addColorStop(0, '#ffffff'); gg.addColorStop(0.35, hexA(q.col, 0.95)); gg.addColorStop(1, hexA(q.col, 0));
      ctx.fillStyle = gg;
      if (q.wave) { ctx.beginPath(); ctx.ellipse(q.x, q.y + 2, q.r * 1.2, q.r * 1.6, 0, 0, Math.PI * 2); ctx.fill(); }
      else { ctx.beginPath(); ctx.arc(q.x, q.y, q.r * 2, 0, Math.PI * 2); ctx.fill(); }
    } else {
      ctx.save(); ctx.translate(q.x, q.y); ctx.scale(Math.sign(q.vx) || 1, 1);
      const gg = ctx.createRadialGradient(0, 0, 0, 0, 0, q.r * 2.2);
      gg.addColorStop(0, '#ffffff'); gg.addColorStop(0.4, hexA(q.col, 0.9)); gg.addColorStop(1, hexA(q.col, 0));
      ctx.fillStyle = gg; ctx.beginPath(); ctx.ellipse(-q.r * 0.5, 0, q.r * 2.4, q.r * 1.1, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}

// ----- Zeichnen: Spieler & Gegner -----
const FLAMES = ['#ff9a40', '#5fb4ff', '#6fe08a', '#c080ff', '#f4f0ff', '#ff4f6a', '#ffd23a'];
function drawPlayer() {
  const p = player;
  if (mode === 'dead') return;
  const fc = FLAMES[SET.flame || 0];
  for (const g of ghosts) {
    ctx.save(); ctx.globalAlpha = g.life / 28; ctx.fillStyle = fc;
    ctx.beginPath(); ctx.ellipse(g.x + 7, g.y + 14, 7, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  if (p.inv > 0 && Math.floor(p.inv / 4) % 2 === 0) ctx.globalAlpha = 0.45;
  ctx.save(); ctx.translate(p.x + p.w / 2, p.y + p.h); ctx.scale(p.face, 1);
  const run = p.onGround && Math.abs(p.vx) > 0.5, bob = run ? Math.abs(Math.sin(p.anim * 0.35)) * 1.5 : 0, t = p.anim;
  const sq = p.onGround ? 1 : clamp(1 + p.vy * 0.015, 0.9, 1.12);
  ctx.scale(1 / sq, sq);
  // Schal
  ctx.strokeStyle = fc; ctx.lineWidth = 3; ctx.lineCap = 'round';
  const sw = Math.sin(t * 0.25) * 3, trail = -8 - Math.min(10, Math.abs(p.vx) * 2 + (p.onGround ? 0 : 4));
  ctx.beginPath(); ctx.moveTo(-2, -17 - bob); ctx.quadraticCurveTo(trail * 0.6, -18 + sw - bob, trail, -14 + sw * 1.4 - bob + p.vy * 0.6); ctx.stroke();
  // Beine
  ctx.fillStyle = '#14121a';
  const lg = run ? Math.sin(t * 0.35) * 3 : 0;
  if (p.sliding) { ctx.fillRect(2, -6, 3, 4); ctx.fillRect(4, -12, 3, 4); }
  else { ctx.fillRect(-5 + lg, -4, 3, 4); ctx.fillRect(2 - lg, -4, 3, 4); }
  // Umhang
  ctx.fillStyle = p.rest ? '#2c2838' : '#24212f';
  ctx.beginPath(); ctx.moveTo(-6, -17 - bob); ctx.quadraticCurveTo(-9, -8, -8 - (run ? Math.sin(t * 0.35) : 0), -3); ctx.lineTo(8, -3); ctx.quadraticCurveTo(9, -9, 6, -17 - bob); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a3550'; ctx.fillRect(-6, -10, 12, 1.5);
  // Kopf
  ctx.fillStyle = '#1c1a26'; ctx.beginPath(); ctx.arc(0, -20 - bob, 7.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2416'; ctx.beginPath(); ctx.ellipse(2, -19.5 - bob, 4.6, 4, 0, 0, Math.PI * 2); ctx.fill();
  const blink = (t % 220) < 6;
  ctx.fillStyle = '#ffe2a0';
  if (!blink) { ctx.fillRect(1.5, -21 - bob, 1.8, 2.6); ctx.fillRect(4.6, -21 - bob, 1.8, 2.6); }
  else { ctx.fillRect(1.5, -20 - bob, 1.8, 0.8); ctx.fillRect(4.6, -20 - bob, 1.8, 0.8); }
  // Flamme
  ctx.globalCompositeOperation = 'lighter';
  const fl = Math.sin(t * 0.5) * 1.2 + Math.sin(t * 0.83) * 0.8;
  const fg = ctx.createRadialGradient(0, -30 - bob, 0, 0, -30 - bob, 10);
  fg.addColorStop(0, 'rgba(255,250,225,1)'); fg.addColorStop(0.4, hexA(fc, 0.9)); fg.addColorStop(1, hexA(fc, 0));
  ctx.fillStyle = fg;
  ctx.beginPath(); ctx.moveTo(-4, -27 - bob); ctx.quadraticCurveTo(-5, -34 - bob, fl - 1, -39 - bob - Math.abs(fl)); ctx.quadraticCurveTo(5, -33 - bob, 4, -27 - bob); ctx.quadraticCurveTo(0, -24 - bob, -4, -27 - bob); ctx.fill();
  ctx.restore(); ctx.globalAlpha = 1;
  // Hieb
  if (p.atkT > 0) {
    const cx = p.x + p.w / 2, cy = p.y + p.h / 2 - 2, k = has('reach') ? 1.3 : 1;
    ctx.save(); ctx.translate(cx, cy);
    ctx.rotate(p.atkDir === 'up' ? -Math.PI / 2 : p.atkDir === 'down' ? Math.PI / 2 : (p.face > 0 ? 0 : Math.PI));
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, p.atkT / 6);
    const sw2 = (10 - p.atkT) * 0.08;
    const gg = ctx.createRadialGradient(10, 0, 8, 10, 0, 36 * k);
    gg.addColorStop(0, hexA(fc, 0)); gg.addColorStop(0.7, 'rgba(255,240,210,0.95)'); gg.addColorStop(1, hexA(fc, 0.2));
    ctx.fillStyle = gg;
    ctx.beginPath(); ctx.arc(8, 0, 32 * k, -1.25 + sw2, 1.25 + sw2); ctx.arc(0, 0, 24 * k, 1.1 + sw2, -1.1 + sw2, true); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}
function drawEnemy(e) {
  const Z = ZONES[room.z], fl = e.flash > 0;
  const body = fl ? '#ffffff' : Z.rock2, dark = fl ? '#ffffff' : '#0c0a10', eye = Z.accent, edge = fl ? '#fff' : Z.edge;
  ctx.save(); ctx.translate(e.x + e.w / 2, e.y + e.h); ctx.scale(e.face, 1);
  switch (e.type) {
    case 'crawler': {
      ctx.strokeStyle = dark; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-8 + i * 8, -4); ctx.lineTo(-10 + i * 8 + Math.sin(time * 0.3 + i) * 2, 0); ctx.stroke(); }
      ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(0, -6, 13, 10, 0, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = hexA(edge, 0.6); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(0, -6, 9, 6, 0, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = eye; circ(ctx, 9, -6, 2.2); break;
    }
    case 'hopper': {
      const s = e.onGround ? 1 + Math.max(0, e.t - 50) / 60 * 0.3 : 0.85;
      ctx.scale(1 / s, s);
      ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(0, -10, 11, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = edge; ctx.beginPath(); ctx.moveTo(-4, -19); ctx.lineTo(0, -26); ctx.lineTo(3, -19); ctx.fill();
      ctx.fillStyle = eye; circ(ctx, 4, -12, 2.2); circ(ctx, 8, -11, 1.8); break;
    }
    case 'flyer': case 'diver': {
      const fa = Math.sin(time * (e.type === 'diver' && e.st === 2 ? 0.2 : 0.6)) * 0.7;
      ctx.fillStyle = hexA(fl ? '#ffffff' : Z.edge, 0.45);
      ctx.save(); ctx.translate(-2, -12); ctx.rotate(-0.4 + fa); ctx.beginPath(); ctx.ellipse(-6, -4, 10, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      ctx.save(); ctx.translate(2, -12); ctx.rotate(0.4 - fa); ctx.beginPath(); ctx.ellipse(6, -4, 10, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(0, -9, 9, 8, 0, 0, Math.PI * 2); ctx.fill();
      if (e.type === 'diver') { ctx.fillStyle = edge; ctx.beginPath(); ctx.moveTo(6, -6); ctx.lineTo(16, -9); ctx.lineTo(6, -12); ctx.fill(); }
      ctx.fillStyle = e.type === 'diver' && e.st === 1 ? '#ff6060' : eye; circ(ctx, 4, -10, 2.4); break;
    }
    case 'spitter': {
      ctx.fillStyle = dark; ctx.fillRect(-3, -10, 6, 10);
      ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(0, -15, 11, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = edge; for (let i = 0; i < 5; i++) { const a = Math.PI + i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 9, -15 + Math.sin(a) * 9); ctx.lineTo(Math.cos(a) * 15, -15 + Math.sin(a) * 15); ctx.lineTo(Math.cos(a + 0.3) * 9, -15 + Math.sin(a + 0.3) * 9); ctx.fill(); }
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(6, -14, 3, e.st > 0 ? 4 : 1.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = eye; circ(ctx, 2, -19, 2); break;
    }
    case 'turret': {
      ctx.fillStyle = dark; ctx.fillRect(-11, -8, 22, 8);
      ctx.fillStyle = body; ctx.beginPath(); ctx.arc(0, -10, 10, Math.PI, 0); ctx.fill(); ctx.fillRect(-10, -10, 20, 4);
      ctx.fillStyle = edge; ctx.fillRect(4, -15 - (e.st > 0 ? 1 : 0), 12 - (e.st > 8 ? 4 : 0), 5);
      ctx.fillStyle = eye; circ(ctx, -2, -13, 2.4); break;
    }
    case 'charger': {
      const shake2 = e.st === 1 ? (time % 4 < 2 ? 1 : -1) : 0;
      ctx.translate(shake2, 0);
      ctx.fillStyle = dark; const lgg = e.st === 2 ? Math.sin(time * 0.8) * 3 : 0;
      ctx.fillRect(-9 + lgg, -5, 4, 5); ctx.fillRect(5 - lgg, -5, 4, 5);
      ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(0, -12, 14, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = edge; ctx.beginPath(); ctx.moveTo(8, -16); ctx.quadraticCurveTo(18, -24, 14, -30); ctx.quadraticCurveTo(14, -22, 6, -19); ctx.fill();
      ctx.fillStyle = e.st >= 1 ? '#ff6050' : eye; circ(ctx, 9, -12, 2.4); break;
    }
  }
  ctx.restore();
}
