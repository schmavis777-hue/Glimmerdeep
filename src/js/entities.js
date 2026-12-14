// ---------- Spieler, Gegner, Geschosse, Glimmer ----------
let room = null, enemies = [], projs = [], hazards = [], drops = [], boss = null;
let time = 0, shake = 0, hitstop = 0, flashRed = 0, nearO = null, hint = '';

// Talismane: [Kosten in Fassungen, Effekt]
const CHARMS = [
  [1, 'glutfang'], [2, 'reach'], [2, 'quick'], [2, 'iron'], [1, 'swift'],
  [1, 'dashcd'], [2, 'heal'], [1, 'thorns'], [1, 'magnet'], [2, 'lens'],
  [2, 'shade'], [3, 'might'], [1, 'calm'], [2, 'thrift'], [1, 'compass'],
  [1, 'luck'], [1, 'feather'], [1, 'fury'], [1, 'spring'], [2, 'sparks'],
  [2, 'lifesteal'], [2, 'shield'], [1, 'farsight'], [2, 'trail']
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
  updateCloth();
  if (p.shieldCd > 0) p.shieldCd--;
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
    if (has('trail') && p.anim % 3 === 0) projs.push({ x: p.x + p.w / 2, y: p.y + p.h - 6, vx: 0, vy: -0.3, g: 0, r: 7, life: 50, hostile: 0, dmg: 1 + Math.floor(G.blade / 2), col: '#ff8a40', hits: new Set(), small: 1, trail: 1 });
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
    if (overlap(ab, e)) {
      p.hitSet.add(e);
      if (e.type === 'ghost' && (e.vis || 0) < 0.3) continue;
      if (e.type === 'shield' && p.atkDir === 'side' && Math.sign((p.x + p.w / 2) - (e.x + e.w / 2)) === e.face) {
        sfx('wall'); p.recoil = -p.face * 6; burst(e.x + e.w / 2 + e.face * 10, e.y + 10, 10, '#ffffff', 3, 16, 2); hitstop = Math.max(hitstop, 3); continue;
      }
      hitEnemy(e, dmg, p.atkDir === 'side' ? p.face : Math.sign(e.x - p.x) || 1); hit = true;
    }
  }
  if (boss && !boss.pending && !p.hitSet.has(boss) && overlap(ab, boss)) { p.hitSet.add(boss); if (hitBoss(dmg)) hit = true; }
  if (hit) {
    if (has('lifesteal')) { p.lsCount = (p.lsCount || 0) + 1; if (p.lsCount >= 12) { p.lsCount = 0; if (p.hp < maxHp()) { p.hp++; burst(p.x + 7, p.y + 10, 14, '#ff6a7a', 2, 30, 3, -0.02); sfx('heal'); } } }
    gainGlut(11); hitstop = Math.max(hitstop, 3);
    if (p.atkDir === 'down') { p.vy = -9.8; p.pogoT = 14; p.canDouble = true; p.airDash = true; }
    else if (p.atkDir === 'side') p.recoil = -p.face * 3.5;
  }
}

function hurt(n, dir) {
  const p = player;
  if (p.inv > 0 || mode !== 'play') return;
  if (p.dashT > 0 && has('shade')) return;
  if (has('shield') && !(p.shieldCd > 0)) { p.shieldCd = 1800; p.inv = 60; sfx('wall'); burst(p.x + 7, p.y + 10, 24, '#9fe8ff', 4, 30, 3, 0); rumble(0.4, 150); return; }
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
const FLY_TYPES = ['flyer', 'diver', 'jelly', 'ghost'];
const isFly = t => FLY_TYPES.includes(t);
const ETYPES = {
  A: ['crawler', 'hopper', 'flyer'], U: ['crawler', 'turret', 'charger', 'shield'], N: ['flyer', 'spitter', 'diver', 'ghost'], B: ['hopper', 'flyer', 'spitter', 'diver'],
  C: ['crawler', 'diver', 'jelly', 'spitter', 'jelly'], F: ['charger', 'turret', 'hopper', 'shield'], Y: ['crawler', 'charger', 'spitter', 'diver', 'shield'],
  H: ['diver', 'turret', 'ghost', 'shield', 'spitter'], W: ['flyer', 'diver', 'jelly', 'hopper'], M: ['crawler', 'spitter', 'ghost', 'hopper', 'jelly'],
  O: ['charger', 'turret', 'diver', 'shield', 'spitter'], E: ['diver', 'charger', 'turret', 'ghost', 'shield', 'jelly']
};
function makeEnemy(type, x, y, zi) {
  const d = { crawler: [24, 16, 3], hopper: [20, 20, 4], flyer: [22, 18, 3], spitter: [22, 24, 5], charger: [28, 22, 6], diver: [24, 18, 4], turret: [22, 22, 6], jelly: [22, 22, 5], ghost: [20, 24, 3], shield: [20, 26, 7] }[type];
  const lvl = Math.min(zi, 8);
  const e = { type, w: d[0], h: d[1], hp: d[2] + lvl * 1.5, x, y: isFly(type) ? y : y - d[1], vx: 0, vy: 0,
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
      if (isFly(type)) { const ty = 6 + Math.floor(rnd() * 10); if (room.g[ty][cx] !== ' ') continue; y = ty * T; }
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
  const flying = isFly(e.type);
  if (e.kb > 0) {
    e.kb--; e.vx *= 0.85;
    if (flying) { e.vy *= 0.85; if (e.type === 'ghost') { e.x += e.vx; e.y += e.vy; } else { moveX(e, e.vx); moveY(e, e.vy, false); } return; }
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
    case 'jelly': {
      const sp = 0.55 + e.zi * 0.05;
      e.vx = lerp(e.vx, clamp(dx * 0.01, -sp, sp), 0.03);
      e.vy = lerp(e.vy, clamp(dy * 0.01, -sp, sp), 0.03) + Math.sin(e.t * 0.06) * 0.05;
      if (e.t % 70 === 0 && e.t > 0) e.vy -= 1.4;
      if (moveX(e, e.vx)) e.vx *= -0.5;
      if (moveY(e, e.vy, false)) e.vy *= -0.5;
      return;
    }
    case 'ghost': {
      const vis = (Math.sin(e.t * 0.025 + e.ph) + 1) / 2;
      e.vis = vis;
      const sp = 0.9 + e.zi * 0.08;
      e.vx = lerp(e.vx, Math.sign(dx) * sp, 0.04); e.vy = lerp(e.vy, Math.sign(dy) * sp * 0.7 + Math.sin(e.t * 0.05) * 0.4, 0.04);
      e.face = Math.sign(dx) || 1;
      e.x += e.vx; e.y += e.vy;
      return;
    }
    case 'shield':
      if (e.st === 0) { e.vx = e.face * 0.55; if (Math.abs(dy) < 40 && Math.abs(dx) < 160 && e.t > 60) { e.face = Math.sign(dx) || 1; e.st = 1; e.t = 0; } }
      else if (e.st === 1) { e.vx = 0; if (e.t > 22) { e.st = 2; e.t = 0; } }
      else { e.vx = e.face * 3.6; if (e.t > 16) { e.st = 0; e.t = 0; } }
      break;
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
  if (e.onGround && (e.type === 'crawler' || e.type === 'charger' || e.type === 'shield') && e.kb <= 0) {
    const fx = e.face > 0 ? e.x + e.w + 2 : e.x - 2, ty = Math.floor((e.y + e.h + 2) / T), tx = Math.floor(fx / T);
    if (!(isSolid(tx, ty) || tileC(tx, ty) === '=')) { if (e.st === 2) { e.st = 0; e.t = 0; } e.face *= -1; }
  }
}
function hitEnemy(e, d, dir) {
  e.hp -= d; e.flash = 8; e.kb = 10; e.vx = dir * 4.5;
  if (isFly(e.type)) e.vy = -1; else e.vy = Math.min(e.vy, -2);
  if (e.type === 'shield') e.vx = dir * 2;
  if (e.type === 'turret' || e.type === 'spitter') e.vx = dir * 1;
  sfx('hit');
  burst(e.x + e.w / 2, e.y + e.h / 2, 6, ZONES[room.z].accent, 3, 20, 2);
  if (e.hp <= 0 && !e.dead) {
    e.dead = true; sfx('kill');
    if (G && !echoRun) { G.kills = G.kills || {}; const first = !G.kills[e.type]; G.kills[e.type] = (G.kills[e.type] || 0) + 1; if (first) toastMsg(L().bestT + ': ' + L().creatures[e.type][0]); }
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
const PSC = 1.22; // Zeichenmaßstab der Figur
// ----- Stoff-Physik für Umhang und Schal -----
const cloth = { cape: [], scarf: [] };
function initCloth() {
  const p = player, ax = p.x + p.w / 2, ay = p.y + p.h - 20 * PSC;
  cloth.cape = []; cloth.scarf = [];
  for (let i = 0; i < 7; i++) cloth.cape.push({ x: ax, y: ay + i * 3.5, px: ax, py: ay + i * 3.5 });
  for (let i = 0; i < 7; i++) cloth.scarf.push({ x: ax, y: ay, px: ax, py: ay });
}
function simChain(ch, ax, ay, seg, grav, wind, wave = 0) {
  if (!ch.length || Math.hypot(ch[0].x - ax, ch[0].y - ay) > 80) { for (const q of ch) { q.x = q.px = ax; q.y = q.py = ay; } }
  ch[0].x = ax; ch[0].y = ay; ch[0].px = ax; ch[0].py = ay;
  for (let i = 1; i < ch.length; i++) {
    const q = ch[i], vx = (q.x - q.px) * 0.9, vy = (q.y - q.py) * 0.9;
    q.px = q.x; q.py = q.y; q.x += vx + wind; q.y += vy + grav + Math.sin(time * 0.12 + i * 0.8) * wave;
  }
  for (let it = 0; it < 4; it++) for (let i = 1; i < ch.length; i++) {
    const a = ch[i - 1], q = ch[i], dx = q.x - a.x, dy = q.y - a.y, d = Math.hypot(dx, dy) || 1, k = (d - seg) / d;
    if (i === 1) { q.x -= dx * k; q.y -= dy * k; } else { a.x += dx * k * 0.5; a.y += dy * k * 0.5; q.x -= dx * k * 0.5; q.y -= dy * k * 0.5; }
  }
}
initCloth();
function updateCloth() {
  const p = player, f = p.face, cx = p.x + p.w / 2, base = p.y + p.h;
  const wind = Math.sin(time * 0.04) * 0.04 - f * 0.05;
  simChain(cloth.cape, cx - f * 2.5 * PSC, base - 21 * PSC, 3.6 * PSC, 0.32, wind);
  simChain(cloth.scarf, cx - f * 1.5 * PSC, base - 22.5 * PSC, 2.7 * PSC, 0.08, wind * 1.6 - f * 0.16, 0.09);
}
function drawChain(ch, w0, w1, fill) {
  if (ch.length < 2) return;
  const L = [], Rr = [];
  for (let i = 0; i < ch.length; i++) {
    const a = ch[Math.max(0, i - 1)], b = ch[Math.min(ch.length - 1, i + 1)];
    let nx = -(b.y - a.y), ny = b.x - a.x; const d = Math.hypot(nx, ny) || 1; nx /= d; ny /= d;
    const w = lerp(w0, w1, i / (ch.length - 1)) / 2;
    L.push([ch[i].x + nx * w, ch[i].y + ny * w]); Rr.push([ch[i].x - nx * w, ch[i].y - ny * w]);
  }
  ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i < L.length; i++) ctx.lineTo(L[i][0], L[i][1]);
  for (let i = Rr.length - 1; i >= 0; i--) ctx.lineTo(Rr[i][0], Rr[i][1]);
  ctx.closePath(); ctx.fill();
}
function drawLimb(x0, y0, a1, a2, l1, l2, w, col) {
  const kx = x0 + Math.sin(a1) * l1, ky = y0 + Math.cos(a1) * l1, fx = kx + Math.sin(a2) * l2, fy = ky + Math.cos(a2) * l2;
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke();
  return [fx, fy];
}
function drawPlayer() {
  const p = player;
  if (mode === 'dead') return;
  const fc = FLAMES[SET.flame || 0];
  for (const g of ghosts) {
    ctx.save(); ctx.globalAlpha = g.life / 30; ctx.globalCompositeOperation = 'lighter';
    const gg = ctx.createRadialGradient(g.x + 7, g.y + 10, 0, g.x + 7, g.y + 10, 18); gg.addColorStop(0, hexA(fc, 0.6)); gg.addColorStop(1, hexA(fc, 0));
    ctx.fillStyle = gg; ctx.fillRect(g.x - 12, g.y - 10, 38, 40); ctx.restore();
  }
  const blinkInv = p.inv > 0 && Math.floor(p.inv / 4) % 2 === 0;
  ctx.save();
  if (blinkInv) ctx.globalAlpha = 0.5;
  // Bodenschatten
  if (p.onGround) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(p.x + p.w / 2, p.y + p.h, 10, 2.5, 0, 0, Math.PI * 2); ctx.fill(); }
  // Umhang (Weltkoordinaten)
  const cg = ctx.createLinearGradient(0, p.y, 0, p.y + p.h + 10); cg.addColorStop(0, '#2b2740'); cg.addColorStop(1, '#100e18');
  drawChain(cloth.cape, 11 * PSC, 5 * PSC, cg);
  // Körper (lokal, gespiegelt)
  const t = p.anim, run = p.onGround && Math.abs(p.vx) > 0.5 && p.dashT <= 0;
  const ph = t * 0.32, bob = run ? Math.abs(Math.sin(ph)) * 1.4 : Math.sin(t * 0.05) * 0.4;
  ctx.translate(p.x + p.w / 2, p.y + p.h); ctx.scale(p.face * PSC, PSC);
  let sq = 1;
  if (!p.onGround && p.dashT <= 0) sq = clamp(1 + p.vy * 0.012, 0.92, 1.1);
  if (p.dashT > 0) sq = 0.88;
  ctx.scale(1 / sq, sq);
  if (p.dashT > 0) ctx.rotate(0.12);
  const dark = '#14121c', mid = '#221f30';
  // Beine
  let aB = 0, aF = 0, kB = 0, kF = 0;
  if (p.sliding) { aB = -0.6; kB = 0.6; aF = 0.5; kF = -0.3; }
  else if (!p.onGround) { if (p.vy < 0) { aB = 0.6; kB = -0.9; aF = -0.3; kF = 0.6; } else { aB = 0.25; kB = -0.2; aF = -0.15; kF = 0.15; } }
  else if (run) { aB = Math.sin(ph) * 0.75; kB = aB - Math.max(0, Math.cos(ph)) * 0.9; aF = -Math.sin(ph) * 0.75; kF = aF - Math.max(0, -Math.cos(ph)) * 0.9; }
  const hipY = -8 - bob;
  const fb = drawLimb(-1.5, hipY, aB, kB, 4.2, 4.2, 2.8, dark);
  ctx.fillStyle = '#0c0a10'; ctx.beginPath(); ctx.ellipse(fb[0] + 0.8, fb[1], 2.4, 1.4, 0, 0, Math.PI * 2); ctx.fill();
  // Tunika
  const tg = ctx.createLinearGradient(-7, -24, 6, -6); tg.addColorStop(0, '#3a3552'); tg.addColorStop(1, '#15131f');
  ctx.fillStyle = tg;
  ctx.beginPath(); ctx.moveTo(-5, -21 - bob); ctx.quadraticCurveTo(-8, -12 - bob, -7, -6 - bob); ctx.quadraticCurveTo(0, -4 - bob, 7, -6 - bob); ctx.quadraticCurveTo(7.5, -13 - bob, 5, -21 - bob); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = hexA(fc, 0.35); ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(5.5, -20 - bob); ctx.quadraticCurveTo(7.3, -13 - bob, 6.6, -6.5 - bob); ctx.stroke();
  ctx.fillStyle = '#4a3a2c'; ctx.fillRect(-6.5, -10.5 - bob, 13, 1.6);
  ctx.fillStyle = hexA(fc, 0.9); ctx.fillRect(1, -10.8 - bob, 2, 2.2);
  // Glutkern
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const pulse = 0.6 + Math.sin(t * 0.08) * 0.25 + (p.healT > 0 ? 0.5 : 0);
  const core = ctx.createRadialGradient(1.5, -15 - bob, 0, 1.5, -15 - bob, 6); core.addColorStop(0, hexA('#fff4d8', pulse)); core.addColorStop(0.4, hexA(fc, pulse * 0.7)); core.addColorStop(1, hexA(fc, 0));
  ctx.fillStyle = core; ctx.fillRect(-5, -21 - bob, 13, 13);
  ctx.restore();
  const ff = drawLimb(1.5, hipY, aF, kF, 4.2, 4.2, 2.8, mid);
  ctx.fillStyle = '#1a1622'; ctx.beginPath(); ctx.ellipse(ff[0] + 0.8, ff[1], 2.4, 1.4, 0, 0, Math.PI * 2); ctx.fill();
  // Arm mit Glutklinge
  let handX = 4.5, handY = -12 - bob, armA = 0.3;
  if (p.atkT > 0) {
    const k = 1 - p.atkT / 10;
    if (p.atkDir === 'up') { handX = 3; handY = -27; armA = Math.PI; }
    else if (p.atkDir === 'down') { handX = 3; handY = -1; armA = 0; }
    else { handX = 9 + k * 2; handY = -17 + k * 6; armA = 1.6; }
  } else if (p.sliding) { handX = -6; handY = -18; }
  else if (run) { handX = 3 + Math.sin(ph + Math.PI) * 3; handY = -12 - bob; }
  ctx.strokeStyle = '#2a2638'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(2.5, -19 - bob); ctx.quadraticCurveTo((2.5 + handX) / 2 + 1, (handY - 19 - bob) / 2 + 2, handX, handY); ctx.stroke();
  if (p.atkT > 0) {
    ctx.save(); ctx.translate(handX, handY);
    ctx.rotate(p.atkDir === 'up' ? -Math.PI / 2 : p.atkDir === 'down' ? Math.PI / 2 : -0.2 + (1 - p.atkT / 10) * 0.6);
    ctx.globalCompositeOperation = 'lighter';
    const bg2 = ctx.createLinearGradient(0, 0, 16, 0); bg2.addColorStop(0, '#fff8e8'); bg2.addColorStop(1, hexA(fc, 0.2));
    ctx.fillStyle = bg2; ctx.beginPath(); ctx.moveTo(0, -1.2); ctx.quadraticCurveTo(10, -4, 17, -1); ctx.quadraticCurveTo(9, 1.5, 0, 1.2); ctx.fill();
    ctx.restore();
  }
  // Schal (Weltkoordinaten) wird nach dem Kopf gezeichnet – vorher Kopf vorbereiten
  // Kopf mit Kapuze
  const hx = 0.5, hy = -27 - bob;
  const hg = ctx.createRadialGradient(hx - 2, hy - 3, 1, hx, hy, 9); hg.addColorStop(0, '#3c3656'); hg.addColorStop(1, '#151320');
  ctx.fillStyle = hg;
  ctx.beginPath(); ctx.moveTo(hx - 6.5, hy + 4); ctx.quadraticCurveTo(hx - 8.5, hy - 5, hx - 3, hy - 7.5);
  const tipSw = Math.sin(t * 0.06) * 1.5 - Math.min(4, Math.abs(p.vx)) * 0.6 + (p.vy < 0 ? 2 : 0);
  ctx.quadraticCurveTo(hx - 9, hy - 11 + tipSw * 0.3, hx - 13, hy - 9 + tipSw);
  ctx.quadraticCurveTo(hx - 6, hy - 14, hx + 1, hy - 8.5);
  ctx.quadraticCurveTo(hx + 8, hy - 6, hx + 7.5, hy + 1);
  ctx.quadraticCurveTo(hx + 6, hy + 5.5, hx, hy + 5.5); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = hexA(fc, 0.3); ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(hx + 1, hy - 8.5); ctx.quadraticCurveTo(hx + 8, hy - 6, hx + 7.5, hy + 1); ctx.stroke();
  // Gesicht
  ctx.fillStyle = '#05040a'; ctx.beginPath(); ctx.ellipse(hx + 2.6, hy + 0.3, 4.2, 4.3, 0.1, 0, Math.PI * 2); ctx.fill();
  const blink = (t % 240) < 7;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const eh = blink ? 0.35 : 1.6;
  ctx.fillStyle = '#ffe9b8';
  ctx.beginPath(); ctx.ellipse(hx + 1.2, hy + 0.2, 0.9, eh, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(hx + 4.4, hy + 0.2, 0.9, eh, 0, 0, Math.PI * 2); ctx.fill();
  const eg = ctx.createRadialGradient(hx + 2.8, hy, 0, hx + 2.8, hy, 7); eg.addColorStop(0, hexA('#ffe2a0', 0.35)); eg.addColorStop(1, hexA('#ffe2a0', 0));
  ctx.fillStyle = eg; ctx.fillRect(hx - 5, hy - 7, 16, 14);
  // Glut an der Kapuzenspitze
  const ex = hx - 13, ey = hy - 9 + tipSw;
  const fl = Math.sin(t * 0.5) * 0.8 + Math.sin(t * 0.83) * 0.6;
  const fg2 = ctx.createRadialGradient(ex, ey - 2, 0, ex, ey - 2, 7); fg2.addColorStop(0, 'rgba(255,250,225,1)'); fg2.addColorStop(0.35, hexA(fc, 0.9)); fg2.addColorStop(1, hexA(fc, 0));
  ctx.fillStyle = fg2; ctx.beginPath(); ctx.moveTo(ex - 2.6, ey); ctx.quadraticCurveTo(ex - 3.4, ey - 4, ex + fl - 1.5, ey - 9 - Math.abs(fl)); ctx.quadraticCurveTo(ex + 3, ey - 4, ex + 2.6, ey); ctx.quadraticCurveTo(ex, ey + 2, ex - 2.6, ey); ctx.fill();
  ctx.restore();
  ctx.restore();
  // Schal (Weltkoordinaten)
  ctx.save(); if (blinkInv) ctx.globalAlpha = 0.5;
  const sg = ctx.createLinearGradient(p.x - 20, 0, p.x + 30, 0); sg.addColorStop(0, hexA(fc, 0.95)); sg.addColorStop(1, hexA(fc, 0.75));
  drawChain(cloth.scarf, 4.2 * PSC, 1.6 * PSC, sg);
  ctx.restore();
  if (has('shield') && !(p.shieldCd > 0)) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(159,232,255,' + (0.25 + Math.sin(time * 0.1) * 0.1) + ')'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(p.x + p.w / 2, p.y + p.h / 2 - 4, 17, 22, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }
  // Hiebbogen
  if (p.atkT > 0) {
    const cx = p.x + p.w / 2, cy = p.y + p.h / 2 - 3, k = has('reach') ? 1.3 : 1;
    ctx.save(); ctx.translate(cx, cy);
    ctx.rotate(p.atkDir === 'up' ? -Math.PI / 2 : p.atkDir === 'down' ? Math.PI / 2 : (p.face > 0 ? 0 : Math.PI));
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, p.atkT / 6);
    const sw2 = (10 - p.atkT) * 0.09;
    for (let layer = 0; layer < 2; layer++) {
      const r0 = (layer ? 26 : 22) * k, r1 = (layer ? 36 : 31) * k;
      const gg = ctx.createRadialGradient(8, 0, r0 * 0.6, 8, 0, r1);
      gg.addColorStop(0, hexA(fc, 0)); gg.addColorStop(0.75, layer ? 'rgba(255,248,230,0.95)' : hexA(fc, 0.6)); gg.addColorStop(1, hexA(fc, 0));
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.arc(8, 0, r1, -1.3 + sw2, 1.2 + sw2); ctx.arc(2, 0, r0, 1.05 + sw2, -1.15 + sw2, true); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
}
function mixHex(h, t, a) {
  const n = parseInt(h.slice(1), 16), m = parseInt(t.slice(1), 16);
  const r = Math.round(lerp(n >> 16 & 255, m >> 16 & 255, a)), g = Math.round(lerp(n >> 8 & 255, m >> 8 & 255, a)), b = Math.round(lerp(n & 255, m & 255, a));
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}
function shadedEllipse(x, y, rx, ry, col, flash, start = 0, end = Math.PI * 2) {
  const g = ctx.createRadialGradient(x - rx * 0.35, y - ry * 0.45, Math.min(rx, ry) * 0.1, x, y, Math.max(rx, ry) * 1.1);
  if (flash) { g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#ffe8d8'); }
  else { g.addColorStop(0, mixHex(col, '#ffffff', 0.28)); g.addColorStop(0.55, col); g.addColorStop(1, mixHex(col, '#000000', 0.6)); }
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, start, end); if (end - start < 6.28) ctx.closePath(); ctx.fill();
}
function glowEye(x, y, r, col) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.6); g.addColorStop(0, hexA(col, 0.5)); g.addColorStop(1, hexA(col, 0));
  ctx.fillStyle = g; ctx.fillRect(x - r * 2.6, y - r * 2.6, r * 5.2, r * 5.2);
  ctx.fillStyle = mixHex(col, '#ffffff', 0.5); ctx.beginPath(); ctx.arc(x, y, r * 0.8, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
const INK = '#07050b';
function inkFill(fill, lw = 1.3) { ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
function bodyGrad(x, y, r, col, fl) {
  if (fl) return '#ffffff';
  const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.5, r * 0.1, x, y, r * 1.2);
  g.addColorStop(0, mixHex(col, '#ffffff', 0.25)); g.addColorStop(0.6, col); g.addColorStop(1, mixHex(col, '#000000', 0.55));
  return g;
}
function drawEnemy(e) {
  const Z = ZONES[room.z], fl = e.flash > 0, t = time + e.ph * 50;
  const col = mixHex(Z.rock2, Z.edge, 0.18), dark = mixHex(Z.rock2, '#000000', 0.45), eye = Z.accent, edge = Z.edge;
  const flying = isFly(e.type);
  if (!flying && e.onGround) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(e.x + e.w / 2, e.y + e.h, e.w * 0.55, 3, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.save(); ctx.translate(e.x + e.w / 2, e.y + e.h); ctx.scale(e.face, 1);
  if (e.type === 'ghost') ctx.globalAlpha = 0.15 + (e.vis || 0) * 0.75;
  switch (e.type) {
    case 'crawler': { // Panzerschnecke
      const crawl = Math.sin(t * 0.18) * 1.2;
      ctx.beginPath(); ctx.moveTo(-13, 0); ctx.quadraticCurveTo(-12, -6, 0, -5); ctx.lineTo(10 + crawl, -5); ctx.quadraticCurveTo(16 + crawl, -5, 16 + crawl, -1); ctx.lineTo(-13, 0); ctx.closePath();
      inkFill(bodyGrad(0, -3, 10, mixHex(col, '#c8a890', 0.25), fl));
      // Fühler mit Augen
      ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
      for (const k of [0, 1]) { const ex = 12 + crawl + k * 3, ey = -13 - k * 2 + Math.sin(t * 0.1 + k) * 1.5; ctx.beginPath(); ctx.moveTo(10 + crawl + k * 2, -5); ctx.quadraticCurveTo(13 + crawl + k * 3, -9, ex, ey); ctx.stroke(); glowEye(ex, ey, 1.4, eye); }
      // Spiralhaus
      ctx.beginPath(); ctx.ellipse(-2, -11, 11, 10, -0.2, 0, Math.PI * 2); inkFill(bodyGrad(-2, -11, 11, col, fl));
      ctx.strokeStyle = fl ? '#ddd' : mixHex(edge, '#000000', 0.2); ctx.lineWidth = 1.4; ctx.beginPath();
      for (let a = 0; a < Math.PI * 4.2; a += 0.2) { const r = 9 - a * 0.62; ctx.lineTo(-2 + Math.cos(a) * r, -11 + Math.sin(a) * r * 0.9); } ctx.stroke();
      break;
    }
    case 'hopper': { // Glutkröte
      const air = !e.onGround, crouch = e.onGround ? clamp((e.t - 45) / 25, 0, 1) : 0;
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); if (air) { ctx.moveTo(-6, -6); ctx.lineTo(-14, 2); } else { ctx.moveTo(-6, -5); ctx.lineTo(-12, -1); ctx.lineTo(-7, 0); } ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, -8 + crouch * 2, 12, 9 - crouch * 2, 0, 0, Math.PI * 2); inkFill(bodyGrad(0, -9, 12, col, fl));
      ctx.fillStyle = hexA(edge, 0.5); for (const [wx, wy] of [[-5, -12], [-1, -14], [-7, -7], [3, -10]]) circ(ctx, wx, wy + crouch * 2, 1.2);
      for (const ex of [3, 9]) { ctx.beginPath(); ctx.arc(ex, -15 + crouch * 2, 3.4, 0, Math.PI * 2); inkFill(bodyGrad(ex, -15, 3.4, col, fl), 1); glowEye(ex + 0.5, -15.5 + crouch * 2, 1.5, eye); }
      ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(4, -6 + crouch * 2); ctx.quadraticCurveTo(9, -4 + crouch * 2, 12, -7 + crouch * 2); ctx.stroke();
      ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(6, -3); ctx.lineTo(8, 0); ctx.stroke();
      break;
    }
    case 'flyer': { // Rußfledermaus
      const fa = Math.sin(t * 0.55);
      for (const sd of [-1, 1]) {
        ctx.save(); ctx.translate(0, -12); ctx.scale(sd, 1); ctx.rotate(-fa * 0.6);
        ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(9, -7); ctx.lineTo(16, -4); ctx.lineTo(20, 2); ctx.quadraticCurveTo(16, 0, 14, 4); ctx.quadraticCurveTo(10, 1, 8, 5); ctx.quadraticCurveTo(5, 2, 2, 4); ctx.closePath();
        inkFill(fl ? '#fff' : hexA(mixHex(col, '#000000', 0.25), 0.95), 1.1);
        ctx.strokeStyle = hexA(edge, 0.4); ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(9, -7); ctx.lineTo(8, 5); ctx.moveTo(16, -4); ctx.lineTo(14, 4); ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath(); ctx.ellipse(0, -11, 6.5, 7, 0, 0, Math.PI * 2); inkFill(bodyGrad(0, -11, 7, col, fl));
      ctx.beginPath(); ctx.moveTo(-4, -16); ctx.lineTo(-3, -22); ctx.lineTo(0, -17); ctx.lineTo(3, -22); ctx.lineTo(4, -16); inkFill(bodyGrad(0, -18, 5, col, fl), 1);
      glowEye(-1.8, -13, 1.3, eye); glowEye(2.4, -13, 1.3, eye);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-1, -8.5); ctx.lineTo(-0.3, -6.5); ctx.lineTo(0.4, -8.5); ctx.fill();
      break;
    }
    case 'diver': { // Klingenfalke
      const tuck = e.st === 2 ? 1 : 0, fa = tuck ? 0 : Math.sin(t * 0.4);
      ctx.beginPath(); ctx.moveTo(-14, -9); ctx.lineTo(-20, -12); ctx.lineTo(-19, -7); ctx.lineTo(-21, -4); ctx.lineTo(-12, -7); ctx.closePath(); inkFill(fl ? '#fff' : mixHex(col, '#000000', 0.3), 1);
      for (const sd of [-1, 1]) {
        ctx.save(); ctx.translate(-2, -11); ctx.rotate(sd * (tuck ? 0.15 : 0.5 + fa * 0.5) - (tuck ? 0.3 : 0));
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-6, sd * -10, -14, sd * -12); ctx.lineTo(-10, sd * -6); ctx.lineTo(-13, sd * -5); ctx.lineTo(-8, sd * -2); ctx.closePath();
        inkFill(fl ? '#fff' : mixHex(col, edge, 0.25), 1); ctx.restore();
      }
      ctx.beginPath(); ctx.ellipse(0, -10, 10, 5.5, 0, 0, Math.PI * 2); inkFill(bodyGrad(0, -10, 10, col, fl));
      ctx.beginPath(); ctx.arc(8, -12, 4.5, 0, Math.PI * 2); inkFill(bodyGrad(8, -12, 4.5, col, fl), 1);
      ctx.beginPath(); ctx.moveTo(11, -14); ctx.quadraticCurveTo(18, -13, 17, -9); ctx.lineTo(11, -10.5); ctx.closePath(); inkFill(fl ? '#fff' : '#e8c070', 1);
      glowEye(9.5, -13, 1.3, e.st === 1 ? '#ff4a3a' : eye);
      break;
    }
    case 'spitter': { // Speiknospe
      ctx.strokeStyle = INK; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-2, -6, 0, -11); ctx.stroke();
      ctx.strokeStyle = fl ? '#fff' : mixHex(edge, '#000000', 0.35); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-2, -6, 0, -11); ctx.stroke();
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -3); ctx.quadraticCurveTo(sd * 10, -9, sd * 13, -2); ctx.quadraticCurveTo(sd * 7, -1, 0, -3); inkFill(fl ? '#fff' : mixHex(edge, Z.rock2, 0.5), 1); }
      const open = e.st > 0 ? 1 : Math.max(0, Math.sin(t * 0.05)) * 0.2;
      ctx.save(); ctx.translate(0, -17); ctx.rotate(-0.2);
      ctx.beginPath(); ctx.ellipse(0, 0, 10, 9, 0, 0, Math.PI * 2); inkFill(bodyGrad(0, 0, 10, mixHex(col, edge, 0.3), fl));
      ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(3, -2 - open * 4); ctx.lineTo(11, -1 - open * 3); ctx.lineTo(11, 1 + open * 3); ctx.lineTo(3, 2 + open * 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f4ecd8'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(4 + i * 2.4, -2 - open * 3.5); ctx.lineTo(5.2 + i * 2.4, open * 1.5); ctx.lineTo(6.4 + i * 2.4, -2 - open * 3.5); ctx.fill(); }
      ctx.strokeStyle = hexA(edge, 0.5); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-8, -3); ctx.quadraticCurveTo(-3, -7, 2, -7); ctx.stroke();
      ctx.restore();
      glowEye(-3, -21, 1.4, eye);
      break;
    }
    case 'turret': { // Wachwerk
      ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-4, -8); ctx.moveTo(8, 0); ctx.lineTo(4, -8); ctx.moveTo(0, 0); ctx.lineTo(0, -8); ctx.stroke();
      ctx.beginPath(); ctx.rect(-10, -21, 18, 14); inkFill(bodyGrad(-1, -14, 12, mixHex(col, '#b08a50', 0.35), fl));
      ctx.fillStyle = INK; for (const [rx, ry] of [[-8, -19], [6, -19], [-8, -9], [6, -9]]) circ(ctx, rx, ry, 0.9);
      const bl = e.st > 8 ? -3 : 0;
      ctx.beginPath(); ctx.rect(6 + bl, -17, 12, 6); inkFill(fl ? '#fff' : mixHex(edge, '#000000', 0.25), 1.1);
      ctx.save(); ctx.translate(-4, -21); ctx.rotate(t * 0.04);
      ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 4.5 : 6; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); inkFill(fl ? '#fff' : mixHex(edge, '#000000', 0.15), 1);
      ctx.restore();
      ctx.beginPath(); ctx.arc(1, -14, 3.6, 0, Math.PI * 2); inkFill('#120c08', 1); glowEye(1, -14, 1.8, e.st > 0 ? '#ff6a40' : eye);
      break;
    }
    case 'charger': { // Hornbock
      const run = e.st === 2 ? Math.sin(t * 0.8) * 4 : Math.abs(e.vx) > 0.2 ? Math.sin(t * 0.3) * 2 : 0;
      ctx.strokeStyle = INK; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-9, -6); ctx.lineTo(-10 + run, 0); ctx.moveTo(-4, -6); ctx.lineTo(-4 - run, 0); ctx.moveTo(5, -6); ctx.lineTo(5 + run, 0); ctx.moveTo(9, -6); ctx.lineTo(10 - run, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-15, -9); ctx.quadraticCurveTo(-15, -21, -2, -21); ctx.quadraticCurveTo(10, -22, 13, -14); ctx.quadraticCurveTo(15, -6, 8, -5); ctx.lineTo(-10, -5); ctx.quadraticCurveTo(-15, -5, -15, -9); ctx.closePath();
      inkFill(bodyGrad(-1, -14, 14, col, fl));
      ctx.fillStyle = fl ? '#fff' : mixHex(col, '#000000', 0.4); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-10 + i * 4, -20); ctx.lineTo(-8 + i * 4, -26 + (i % 2) * 2); ctx.lineTo(-6 + i * 4, -20); ctx.fill(); }
      ctx.beginPath(); ctx.moveTo(11, -15); ctx.quadraticCurveTo(22, -20, 19, -31); ctx.quadraticCurveTo(17, -22, 8, -19); ctx.closePath(); inkFill(fl ? '#fff' : '#efe2c4', 1.1);
      ctx.beginPath(); ctx.moveTo(13, -8); ctx.lineTo(17, -6); ctx.lineTo(13, -6); inkFill('#efe2c4', 0.8);
      glowEye(9, -14, 1.7, e.st >= 1 ? '#ff4a3a' : eye);
      if (e.st === 2 && time % 3 === 0) burst(e.x + e.w / 2 - e.face * 12, e.y + e.h, 2, '#999999', 1.5, 14, 2, 0);
      break;
    }
    case 'jelly': { // Glimmqualle
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = hexA(edge, 0.55); ctx.lineWidth = 1.4;
      for (let i = 0; i < 5; i++) { const x0 = -8 + i * 4; ctx.beginPath(); ctx.moveTo(x0, -10); for (let k = 1; k <= 6; k++) ctx.lineTo(x0 + Math.sin(t * 0.08 + i + k * 0.7) * 2.5, -10 + k * 3.2); ctx.stroke(); }
      const puls = 1 + Math.sin(t * 0.09) * 0.08;
      const jg = ctx.createRadialGradient(-2, -18, 1, 0, -14, 12); jg.addColorStop(0, fl ? '#fff' : hexA('#ffffff', 0.85)); jg.addColorStop(0.4, hexA(edge, 0.55)); jg.addColorStop(1, hexA(edge, 0.1));
      ctx.fillStyle = jg; ctx.beginPath(); ctx.ellipse(0, -14, 11 * puls, 9 / puls, 0, Math.PI, 0); ctx.quadraticCurveTo(6, -9, 0, -10); ctx.quadraticCurveTo(-6, -9, -11 * puls, -14); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = hexA(INK, 0.6); ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(0, -14, 11 * puls, 9 / puls, 0, Math.PI, 0); ctx.stroke();
      glowEye(-3, -15, 1.2, eye); glowEye(3, -15, 1.2, eye);
      break;
    }
    case 'ghost': { // Irrgeist
      const sw = Math.sin(t * 0.1) * 3;
      const gg = ctx.createLinearGradient(0, -26, 0, 4); gg.addColorStop(0, fl ? '#fff' : hexA('#f0eaff', 0.85)); gg.addColorStop(1, hexA(edge, 0));
      ctx.fillStyle = gg; ctx.beginPath(); ctx.moveTo(-9, -14); ctx.quadraticCurveTo(-9, -27, 0, -27); ctx.quadraticCurveTo(9, -27, 9, -14);
      ctx.quadraticCurveTo(10 + sw, -2, 4 + sw, 4); ctx.quadraticCurveTo(2, -3, 0 + sw * 0.5, 2); ctx.quadraticCurveTo(-3, -4, -6 - sw * 0.5, 3); ctx.quadraticCurveTo(-10, -4, -9, -14); ctx.fill();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(-2.5, -18, 2, 3, 0, 0, Math.PI * 2); ctx.ellipse(3.5, -18, 2, 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0.5, -11.5, 2, 2.8 + Math.sin(t * 0.07), 0, 0, Math.PI * 2); ctx.fill();
      glowEye(-2.5, -18, 0.8, eye); glowEye(3.5, -18, 0.8, eye);
      break;
    }
    case 'shield': { // Schildträger
      const walk = Math.abs(e.vx) > 0.2 ? Math.sin(t * 0.3) * 2.5 : 0;
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-3, -9); ctx.lineTo(-4 + walk, 0); ctx.moveTo(2, -9); ctx.lineTo(3 - walk, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-7, -9); ctx.lineTo(-6, -20); ctx.lineTo(5, -20); ctx.lineTo(6, -9); ctx.closePath(); inkFill(bodyGrad(0, -15, 8, dark, fl));
      ctx.beginPath(); ctx.arc(0, -24, 5.5, 0, Math.PI * 2); inkFill(bodyGrad(0, -24, 6, mixHex(col, '#c0c0c0', 0.3), fl), 1.1);
      ctx.fillStyle = INK; ctx.fillRect(0, -25.5, 6, 2); glowEye(3.5, -24.5, 1, eye);
      ctx.beginPath(); ctx.moveTo(-1, -31); ctx.quadraticCurveTo(-6, -36, -9, -31); ctx.strokeStyle = fl ? '#fff' : edge; ctx.lineWidth = 2; ctx.stroke();
      // Speer
      const lunge = e.st === 2 ? 6 : e.st === 1 ? -3 : 0;
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-6 + lunge, -15); ctx.lineTo(18 + lunge, -17); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(18 + lunge, -19.5); ctx.lineTo(24 + lunge, -17); ctx.lineTo(18 + lunge, -14.5); inkFill('#e8e8f0', 0.8);
      // Schild
      ctx.beginPath(); ctx.moveTo(6, -24); ctx.quadraticCurveTo(14, -24, 14, -20); ctx.lineTo(13, -8); ctx.quadraticCurveTo(10, -2, 7, -4); ctx.closePath();
      inkFill(bodyGrad(10, -15, 9, mixHex(edge, Z.rock2, 0.45), fl), 1.4);
      ctx.strokeStyle = hexA('#ffffff', 0.3); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(10, -21); ctx.lineTo(10, -7); ctx.stroke();
      break;
    }
  }
  ctx.restore();
}
