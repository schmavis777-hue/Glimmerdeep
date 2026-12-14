// ---------- Wächter (Bosse) ----------
// arch = Körperform, pats = Angriffsmuster
const BOSSES = [
  { arch: 'stag', z: 'A', col: '#5a4038', eye: '#ffb060', hp: 34, w: 78, h: 64, pats: ['leap', 'charge', 'rain'] },
  { arch: 'crank', z: 'U', col: '#6a5530', eye: '#7fe0c4', hp: 46, w: 76, h: 72, pats: ['spikes', 'fan', 'charge', 'summon'] },
  { arch: 'binder', z: 'N', col: '#2c3170', eye: '#ffffff', hp: 52, w: 54, h: 70, fly: 1, pats: ['teleport', 'burst', 'rain', 'fan'] },
  { arch: 'bloom', z: 'B', col: '#c05a90', eye: '#a8ffd8', hp: 58, w: 58, h: 62, fly: 1, pats: ['dive', 'fan', 'orbit', 'rain'] },
  { arch: 'mirror', z: 'C', col: '#12242a', eye: '#5ff0e0', hp: 64, w: 30, h: 50, pats: ['charge', 'leap', 'teleport', 'fan', 'sweep'], sp: 1.15 },
  { arch: 'frost', z: 'F', col: '#5a7494', eye: '#ffffff', hp: 72, w: 50, h: 84, pats: ['spikes', 'burst', 'leap', 'rain'] },
  { arch: 'wyrm', z: 'Y', col: '#7a5f32', eye: '#fff0c8', hp: 80, w: 70, h: 56, pats: ['burrow', 'spikes', 'rain', 'burrow', 'fan'] },
  { arch: 'extinct', z: 'H', col: '#140c18', eye: '#fff4d0', hp: 112, w: 62, h: 82, fly: 1, pats: ['dive', 'fan', 'spikes', 'teleport', 'rain', 'burst', 'beam', 'orbit'], phases: 3 },
  { arch: 'wisp', z: 'A', col: '#ff7030', eye: '#fff0c0', hp: 42, w: 44, h: 44, fly: 1, pats: ['dive', 'fan', 'dive', 'burst'], sp: 1.15 },
  { arch: 'clock', z: 'U', col: '#8a6a30', eye: '#7fe0c4', hp: 54, w: 60, h: 60, fly: 1, pats: ['teleport', 'spikes', 'burst', 'beam'] },
  { arch: 'binder', z: 'N', col: '#5a2a80', eye: '#ffd0ff', hp: 58, w: 54, h: 70, fly: 1, pats: ['rain', 'orbit', 'teleport', 'beam'] },
  { arch: 'bloom', z: 'B', col: '#7a1a40', eye: '#ffc0e0', hp: 60, w: 64, h: 66, fly: 1, pats: ['burst', 'dive', 'summon', 'fan'] },
  { arch: 'golem', z: 'C', col: '#1e4a52', eye: '#5ff0e0', hp: 70, w: 74, h: 78, pats: ['sweep', 'leap', 'spikes'] },
  { arch: 'golem', z: 'F', col: '#6a88a8', eye: '#ffffff', hp: 76, w: 80, h: 84, pats: ['charge', 'leap', 'rain', 'sweep'] },
  { arch: 'eye', z: 'Y', col: '#a07838', eye: '#2a1a08', hp: 74, w: 62, h: 62, fly: 1, pats: ['beam', 'burst', 'fan', 'orbit'] },
  { arch: 'golem', z: 'H', col: '#3a2446', eye: '#fff0b0', hp: 92, w: 82, h: 86, pats: ['leap', 'spikes', 'sweep', 'charge'] },
  { arch: 'wisp', z: 'W', col: '#d8e8ff', eye: '#ffe6a8', hp: 84, w: 52, h: 52, fly: 1, pats: ['dive', 'rain', 'orbit', 'dive'], sp: 1.2 },
  { arch: 'wyrm', z: 'W', col: '#c0cce8', eye: '#ffe6a8', hp: 92, w: 80, h: 60, fly: 1, pats: ['rain', 'beam', 'burst', 'fan'] },
  { arch: 'bloom', z: 'W', col: '#f0f0ff', eye: '#ffd080', hp: 88, w: 58, h: 62, fly: 1, pats: ['fan', 'dive', 'burst', 'orbit'], sp: 1.15 },
  { arch: 'binder', z: 'M', col: '#3a4a3a', eye: '#e6ffd0', hp: 88, w: 54, h: 70, fly: 1, pats: ['summon', 'teleport', 'rain', 'fan'] },
  { arch: 'golem', z: 'M', col: '#4a5a42', eye: '#e6ffd0', hp: 98, w: 86, h: 82, pats: ['leap', 'sweep', 'spikes', 'charge'] },
  { arch: 'wisp', z: 'M', col: '#b8ffb0', eye: '#ffffff', hp: 90, w: 48, h: 48, fly: 1, pats: ['orbit', 'dive', 'burst', 'teleport'], sp: 1.2 },
  { arch: 'crank', z: 'O', col: '#2a1a30', eye: '#ff3fa0', hp: 104, w: 76, h: 74, pats: ['charge', 'spikes', 'fan', 'leap'], sp: 1.1 },
  { arch: 'eye', z: 'O', col: '#401030', eye: '#ff3fa0', hp: 104, w: 66, h: 66, fly: 1, pats: ['beam', 'burst', 'rain', 'orbit'] },
  { arch: 'frost', z: 'O', col: '#3a2040', eye: '#ff90d0', hp: 108, w: 52, h: 86, pats: ['summon', 'spikes', 'charge', 'sweep'] },
  { arch: 'wyrm', z: 'O', col: '#5a1030', eye: '#ffb0e0', hp: 118, w: 84, h: 62, pats: ['burrow', 'beam', 'rain', 'burrow', 'sweep'] },
  { arch: 'stag', z: 'E', col: '#3a3a4a', eye: '#c8b8ff', hp: 112, w: 82, h: 66, pats: ['leap', 'charge', 'rain', 'sweep'], sp: 1.25 },
  { arch: 'bloom', z: 'E', col: '#4a4060', eye: '#c8b8ff', hp: 112, w: 60, h: 64, fly: 1, pats: ['dive', 'orbit', 'fan', 'burst', 'beam'], sp: 1.2 },
  { arch: 'mirror', z: 'E', col: '#101018', eye: '#c8b8ff', hp: 122, w: 32, h: 52, pats: ['charge', 'teleport', 'fan', 'leap', 'sweep'], sp: 1.35 },
  { arch: 'clock', z: 'E', col: '#3a3450', eye: '#ffffff', hp: 132, w: 66, h: 66, fly: 1, pats: ['teleport', 'beam', 'orbit', 'spikes', 'burst'], sp: 1.2 },
  { arch: 'extinct', z: 'E', col: '#050308', eye: '#c8b8ff', hp: 210, w: 80, h: 100, fly: 1, pats: ['dive', 'beam', 'orbit', 'spikes', 'teleport', 'burst', 'rain', 'fan', 'sweep'], phases: 3, sp: 1.15 }
];
BOSSES.push(
  { arch: 'owl', z: 'N', col: '#3a3460', eye: '#ffe6a0', hp: 70, w: 64, h: 62, fly: 1, pats: ['dive', 'rain', 'fan', 'orbit'] },
  { arch: 'toad', z: 'M', col: '#4a6040', eye: '#e6ffd0', hp: 98, w: 86, h: 60, pats: ['leap', 'fan', 'summon', 'sweep'] },
  { arch: 'jelly', z: 'C', col: '#2f8a90', eye: '#d0fff8', hp: 82, w: 66, h: 72, fly: 1, pats: ['orbit', 'burst', 'rain', 'teleport'] },
  { arch: 'knight', z: 'U', col: '#5a4a30', eye: '#7fe0c4', hp: 64, w: 34, h: 58, pats: ['charge', 'leap', 'spikes', 'fan'], sp: 1.15 },
  { arch: 'tree', z: 'A', col: '#3a2a22', eye: '#ffb060', hp: 48, w: 80, h: 96, pats: ['spikes', 'rain', 'summon', 'burst'] },
  { arch: 'beetle', z: 'B', col: '#5a2050', eye: '#a8ffd8', hp: 64, w: 80, h: 52, pats: ['charge', 'leap', 'sweep', 'fan'] },
  { arch: 'owl', z: 'F', col: '#b8c8dc', eye: '#ffffff', hp: 82, w: 66, h: 64, fly: 1, pats: ['dive', 'rain', 'burst', 'fan'], sp: 1.1 },
  { arch: 'knight', z: 'O', col: '#2a1a30', eye: '#ff3fa0', hp: 112, w: 36, h: 60, pats: ['charge', 'leap', 'spikes', 'beam'], sp: 1.25 },
  { arch: 'jelly', z: 'W', col: '#c8d8f0', eye: '#ffe6a8', hp: 94, w: 70, h: 76, fly: 1, pats: ['orbit', 'rain', 'burst', 'dive'] }
);
BOSSES.forEach(b => { b.hard = ZONES[b.z].i >= 5; });

// Belohnungen: ab = Fähigkeit, up = Verbesserung, blade, charm, notch, heart, glim, end, title
const REWARDS = [
  { t: 'ab', v: 'dash' }, { t: 'ab', v: 'wall' }, { t: 'ab', v: 'double' }, { t: 'ab', v: 'light' },
  { t: 'up', v: 'mirror' }, { t: 'up', v: 'frost' }, { t: 'up', v: 'dune' }, { t: 'end' },
  { t: 'blade' }, { t: 'blade' }, { t: 'charm', v: 13 }, { t: 'notch' }, { t: 'charm', v: 16 }, { t: 'heart' },
  { t: 'charm', v: 14 }, { t: 'blade' }, { t: 'notch' }, { t: 'heart' }, { t: 'glim', v: 500 }, { t: 'notch' },
  { t: 'heart' }, { t: 'glim', v: 600 }, { t: 'blade' }, { t: 'notch' }, { t: 'heart' }, { t: 'glim', v: 800 },
  { t: 'heart' }, { t: 'notch' }, { t: 'glim', v: 1000 }, { t: 'heart' }, { t: 'title' },
  { t: 'charm', v: 20 }, { t: 'heart' }, { t: 'charm', v: 21 }, { t: 'notch' }, { t: 'charm', v: 22 }, { t: 'glim', v: 700 },
  { t: 'charm', v: 23 }, { t: 'heart' }, { t: 'glim', v: 900 }
];

function bossDmg() {
  if (G.mode === 0) return 1;
  return boss && boss.def.hard ? 2 : (room && room.zi >= 6 ? 2 : 1);
}

function startBoss() {
  const D = boss.def;
  const hp = Math.round(D.hp * (G.mode === 0 ? 0.7 : 1));
  Object.assign(boss, {
    pending: false, x: player.x < VW / 2 ? VW - 160 - D.w : 160, y: D.fly ? 30 : 44, w: D.w, h: D.h, vx: 0, vy: 0, hp, max: hp,
    st: 'intro', t: 0, pi: -1, face: -1, flash: 0, alpha: 1, inv: false, onGround: false, phase: 1, n: 0, stun: 0, hidden: false, hitWall: false
  });
  room.locked = true;
  titleCard = { bi: boss.bi, t: 0 };
  sfx('boss'); sfx('roar'); shake = 14; rumble(1, 600);
  setMusic(boss.bi === 7 || boss.bi === 30 ? 'final' : 'boss');
  burst(boss.x + D.w / 2, boss.y + D.h / 2, 40, D.eye, 5, 50, 4);
}

function hitBoss(d) {
  const b = boss;
  if (!b || b.inv || b.hidden || b.st === 'intro' || b.st === 'dying') return false;
  b.hp -= d; b.flash = 6; sfx('hit');
  burst(player.x + 7 + player.face * 30, player.y + 10, 8, b.def.eye, 3, 20, 2);
  const ph = b.def.phases || 2;
  if (b.phase === 1 && b.hp <= b.max * 0.5) { b.phase = 2; shake = 14; sfx('roar'); burst(b.x + b.w / 2, b.y + b.h / 2, 40, b.def.eye, 6, 40, 4); }
  if (ph >= 3 && b.phase === 2 && b.hp <= b.max * 0.25) { b.phase = 3; shake = 18; sfx('roar'); burst(b.x + b.w / 2, b.y + b.h / 2, 60, '#ffffff', 7, 50, 4); }
  if (b.hp <= 0) {
    b.st = 'dying'; b.t = 0; b.hidden = false; b.alpha = 1;
    projs = projs.filter(q => !q.hostile); hazards = [];
    for (const e of enemies) e.dead = true;
    hitstop = 20; sfx('boom'); rumble(1, 800);
  }
  return true;
}

function bossUpdate() {
  const b = boss;
  if (!b) return;
  if (b.pending) {
    const p = player;
    if (p.x > 3 * T && p.x < VW - 3 * T - p.w && p.y > 3 * T && p.y < VH - 3 * T) startBoss();
    return;
  }
  const D = b.def, p = player, pcx = p.x + p.w / 2, pcy = p.y + p.h / 2, bcx = b.x + b.w / 2, bcy = b.y + b.h / 2;
  const sp = (D.sp || 1) * (b.phase === 3 ? 1.4 : b.phase === 2 ? 1.2 : 1);
  if (b.flash > 0) b.flash--;
  b.t++;
  if (b.st === 'dying') {
    b.vx = 0;
    if (b.t % 3 === 0) burst(bcx + (R() - 0.5) * b.w, bcy + (R() - 0.5) * b.h, 6, D.eye, 4, 40, 4);
    shake = Math.max(shake, 4);
    if (b.t > 110) { burst(bcx, bcy, 80, D.eye, 7, 70, 5); burst(bcx, bcy, 30, '#ffffff', 5, 50, 4); shake = 18; sfx('boom'); finishBoss(); }
    return;
  }
  if (b.st === 'intro') {
    if (D.fly) b.y = lerp(b.y, 150, 0.04); else groundPhys(b);
    b.face = Math.sign(pcx - bcx) || 1;
    if (b.t > 100) { b.st = 'idle'; b.t = 0; }
    return;
  }
  const shot = (x, y, a, s, r) => projs.push(hostileShot(x, y, Math.cos(a) * s * sp, Math.sin(a) * s * sp, D.eye, r || 7));
  switch (b.st) {
    case 'idle':
      if (D.fly) {
        const tx = clamp(pcx - b.w / 2 + Math.sin(time * 0.03) * 140, 50, VW - 50 - b.w), ty = 140 + Math.sin(time * 0.05) * 40;
        b.x = lerp(b.x, tx, 0.025 * sp); b.y = lerp(b.y, ty, 0.04); b.face = Math.sign(pcx - bcx) || 1;
      } else { b.face = Math.sign(pcx - bcx) || 1; b.vx = b.face * 1.3 * sp; }
      if (b.t > (b.phase === 3 ? 16 : b.phase === 2 ? 26 : 46)) {
        b.pi = (b.pi + 1) % D.pats.length;
        if (b.phase >= 2 && R() < 0.3) b.pi = Math.floor(R() * D.pats.length);
        b.st = D.pats[b.pi]; b.t = 0; b.n = 0; b.stun = 0; b.vx = 0;
      }
      break;
    case 'leap':
      if (D.fly) { b.st = 'dive'; b.t = 0; break; }
      if (b.t < 20) b.vx = 0;
      else if (b.t === 20) { b.vy = -12.5; b.vx = clamp((pcx - bcx) / 46, -7, 7) * sp; b.onGround = false; sfx('jump'); }
      else if (b.t > 22 && b.onGround) { shockwave(b); b.st = 'idle'; b.t = 0; b.vx = 0; }
      break;
    case 'charge':
      if (D.fly) { b.st = 'dive'; b.t = 0; break; }
      if (b.t < 30) { b.vx = 0; b.face = Math.sign(pcx - bcx) || 1; }
      else if (!b.stun) {
        b.vx = b.face * 8.5 * sp;
        if (time % 3 === 0) burst(b.face > 0 ? b.x : b.x + b.w, b.y + b.h - 4, 2, '#999999', 1.5, 16, 3, 0);
        if (b.hitWall) {
          b.stun = 1; shake = 12; sfx('boom'); rumble(0.6, 250);
          b.vx = -b.face * 3; b.vy = -5;
          for (let i = 0; i < (b.phase > 1 ? 5 : 3); i++) hazards.push({ type: 'drop', x: 60 + R() * (VW - 120), t: -i * 6, col: D.eye });
        }
      } else { b.stun++; b.vx *= 0.9; if (b.stun > 45) { b.st = 'idle'; b.t = 0; } }
      break;
    case 'rain':
      if (D.fly) { b.x = lerp(b.x, VW / 2 - b.w / 2, 0.05); b.y = lerp(b.y, 80, 0.05); } else b.vx = 0;
      if (b.t < 95 && b.t % (b.phase > 1 ? 8 : 12) === 0) hazards.push({ type: 'drop', x: (b.n++ % 3 === 0) ? pcx : 60 + R() * (VW - 120), t: 0, col: D.eye });
      if (b.t > 140) { b.st = 'idle'; b.t = 0; }
      break;
    case 'dive':
      if (b.t < 40) { b.x = lerp(b.x, pcx - b.w / 2, 0.08); b.y = lerp(b.y, 60, 0.08); }
      else if (b.t === 40) { const a = Math.atan2(pcy - bcy, pcx - bcx); b.dvx = Math.cos(a) * 11 * sp; b.dvy = Math.max(3, Math.sin(a) * 11 * sp); }
      else if (b.t < 54) b.x += (b.t % 4 < 2 ? 2 : -2);
      else if (!b.stun) {
        const hx = moveX(b, b.dvx), hy = moveY(b, b.dvy, false);
        if (hx || hy) { b.stun = 1; shake = 10; sfx('boom'); if (hy === 1) shockwave(b); }
        if (b.t > 140) b.stun = 1;
      } else { b.stun++; b.y -= 1.5; if (b.stun > 35) { b.st = 'idle'; b.t = 0; } }
      break;
    case 'fan':
      if (D.fly) b.y = lerp(b.y, 150, 0.03); else b.vx = 0;
      if (b.t === 24 || b.t === 58 || (b.phase > 1 && b.t === 92)) {
        const n = b.phase > 1 ? 7 : 5, a0 = Math.atan2(pcy - bcy, pcx - bcx);
        for (let i = 0; i < n; i++) shot(bcx, bcy, a0 + (i - (n - 1) / 2) * 0.2, 4.4);
        sfx('shoot');
      }
      if (b.t > 115) { b.st = 'idle'; b.t = 0; }
      break;
    case 'burst':
      if (D.fly) { b.y = lerp(b.y, 200, 0.04); b.x = lerp(b.x, VW / 2 - b.w / 2, 0.04); } else b.vx = 0;
      if (b.t === 30 || b.t === 64 || (b.phase > 1 && b.t === 98)) {
        const n = b.phase > 1 ? 16 : 12, off = b.t === 64 ? Math.PI / n : 0;
        for (let i = 0; i < n; i++) shot(bcx, bcy, off + i * Math.PI * 2 / n, 3.4);
        sfx('shoot');
      }
      if (b.t > 125) { b.st = 'idle'; b.t = 0; }
      break;
    case 'teleport':
      b.inv = b.t < 40;
      if (b.t < 20) b.alpha = 1 - b.t / 20;
      else if (b.t === 20) {
        let tries = 0;
        do { b.x = 70 + R() * (VW - 140 - b.w); b.y = D.fly ? 90 + R() * 170 : FLOOR - b.h; tries++; } while (Math.abs(b.x + b.w / 2 - pcx) < 220 && tries < 20);
        burst(b.x + b.w / 2, b.y + b.h / 2, 20, D.eye, 3, 40, 3);
      } else if (b.t < 40) b.alpha = (b.t - 20) / 20;
      else if (b.t === 40) {
        b.alpha = 1;
        const bx = b.x + b.w / 2, by = b.y + b.h / 2, a = Math.atan2(pcy - by, pcx - bx);
        for (let i = -1; i <= 1; i++) shot(bx, by, a + i * 0.15, 5.5);
        sfx('shoot');
      }
      if (b.t > 62) { b.st = 'idle'; b.t = 0; b.alpha = 1; b.inv = false; }
      break;
    case 'spikes':
      if (D.fly) b.y = lerp(b.y, 110, 0.04); else b.vx = 0;
      if (b.t % 14 === 1 && b.n < (b.phase > 1 ? 7 : 5)) {
        const k = b.n, off = k === 0 ? 0 : (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 72;
        hazards.push({ type: 'pillar', x: clamp(pcx + off, 70, VW - 70) - 16, w: 32, t: 0 });
        b.n++;
      }
      if (b.t > 125) { b.st = 'idle'; b.t = 0; }
      break;
    case 'beam':
      if (D.fly) { b.x = lerp(b.x, b.x < VW / 2 ? 60 : VW - 60 - b.w, 0.04); } else b.vx = 0;
      if (b.t === 10) hazards.push({ type: 'beam', y: clamp(pcy, 80, FLOOR - 12), t: 0 });
      if (b.phase > 1 && b.t === 40) hazards.push({ type: 'beam', y: clamp(pcy + (R() < 0.5 ? -90 : 90), 80, FLOOR - 12), t: 0 });
      if (b.t > 110) { b.st = 'idle'; b.t = 0; }
      break;
    case 'sweep':
      if (D.fly) b.y = lerp(b.y, 120, 0.05); else b.vx = 0;
      if (b.t === 20 || b.t === 55 || (b.phase > 1 && b.t === 90)) {
        [-1, 1].forEach(d => projs.push({ x: bcx, y: FLOOR - 12, vx: d * 5 * sp, vy: 0, g: 0, r: 11, life: 140, hostile: 1, col: D.eye, wave: 1 }));
        sfx('boom'); shake = Math.max(shake, 5);
      }
      if (b.t > 110) { b.st = 'idle'; b.t = 0; }
      break;
    case 'orbit':
      if (D.fly) b.y = lerp(b.y, 170, 0.04); else b.vx = 0;
      if (b.t === 15) {
        const n = b.phase > 1 ? 10 : 8;
        for (let i = 0; i < n; i++) projs.push({ x: bcx, y: bcy, vx: 0, vy: 0, g: 0, r: 7, life: 170, hostile: 1, col: D.eye, orbit: 1, ox: bcx, oy: bcy, ang: i * Math.PI * 2 / n, rad: 10, maxRad: 90, spin: 0.04 * sp });
        sfx('cast');
      }
      if (b.t > 120) { b.st = 'idle'; b.t = 0; }
      break;
    case 'summon':
      if (D.fly) b.y = lerp(b.y, 130, 0.04); else b.vx = 0;
      if (b.t === 30 && enemies.filter(e => !e.dead).length < 3) {
        const types = ETYPES[D.z] || ETYPES.A;
        for (let i = 0; i < 2; i++) {
          const ty = types[Math.floor(R() * types.length)], ex = clamp(bcx + (i ? 120 : -120), 80, VW - 100);
          const e = makeEnemy(ty, ex, isFly(ty) ? 200 : FLOOR, Math.min(8, ZONES[D.z].i));
          e.hp = Math.ceil(e.hp * 0.6); enemies.push(e);
          burst(ex, isFly(ty) ? 210 : FLOOR - 10, 20, D.eye, 3, 30, 3);
        }
        sfx('cast');
      }
      if (b.t > 80) { b.st = 'idle'; b.t = 0; }
      break;
    case 'burrow':
      if (D.fly) { b.st = 'teleport'; b.t = 0; break; }
      if (b.t < 24) { b.vx = 0; b.hidden = b.t > 18; if (b.t % 3 === 0) burst(bcx, FLOOR - 4, 4, '#c8a870', 3, 30, 3, 0.15); }
      else if (b.t < 90) {
        b.hidden = true; b.y = FLOOR + 10; b.vy = 0;
        b.x = lerp(b.x, pcx - b.w / 2, 0.06 * sp);
        if (b.t % 4 === 0) burst(b.x + b.w / 2, FLOOR - 2, 3, '#c8a870', 2, 24, 3, 0.15);
      } else if (b.t === 90) {
        b.hidden = false; b.y = FLOOR - b.h; b.vy = -14; b.vx = 0; b.onGround = false;
        shake = 12; sfx('boom'); burst(b.x + b.w / 2, FLOOR, 30, '#c8a870', 5, 40, 4, 0.2);
        for (let i = 0; i < 5; i++) projs.push(hostileShot(b.x + b.w / 2, FLOOR - 20, (i - 2) * 1.8, -7 - R() * 2, D.eye, 6)), projs[projs.length - 1].g = 0.3;
      } else if (b.t > 94 && b.onGround) { b.st = 'idle'; b.t = 0; }
      break;
  }
  if (!D.fly && !(b.st === 'burrow' && b.t >= 24 && b.t < 90)) groundPhys(b);
  if (!b.hidden && b.alpha > 0.5 && player.inv <= 0 && overlap({ x: b.x + 6, y: b.y + 6, w: b.w - 12, h: b.h - 8 }, pbox())) hurt(bossDmg(), Math.sign(pcx - bcx) || 1);
}
function groundPhys(b) {
  b.vy = Math.min(b.vy + 0.6, 13);
  b.hitWall = moveX(b, b.vx);
  const r = moveY(b, b.vy, false);
  b.onGround = r === 1; if (r) b.vy = 0;
}
function shockwave(b) {
  shake = Math.max(shake, 9); sfx('boom'); rumble(0.5, 200);
  [-1, 1].forEach(d => projs.push({ x: b.x + b.w / 2 + d * b.w / 2, y: FLOOR - 12, vx: d * 5.2, vy: 0, g: 0, r: 11, life: 110, hostile: 1, col: b.def.eye, wave: 1 }));
  burst(b.x + b.w / 2, FLOOR, 16, '#aaaaaa', 3, 30, 3, 0.1);
}

// ----- Zeichnen -----
function drawBoss(b) {
  if (!b || b.pending || b.hidden) {
    if (b && b.hidden && !b.pending) { ctx.fillStyle = 'rgba(200,170,110,0.5)'; ctx.beginPath(); ctx.ellipse(b.x + b.w / 2, FLOOR, b.w * 0.6, 6, 0, Math.PI, 0); ctx.fill(); }
    return;
  }
  const D = b.def, fl = b.flash > 0, t = time;
  const col = fl ? '#ffffff' : D.col, eye = D.eye, dk = fl ? '#ffffff' : '#08060a';
  ctx.save();
  ctx.globalAlpha = b.alpha;
  ctx.translate(b.x + b.w / 2, b.y + b.h);
  const shk = b.st === 'charge' && b.t < 30 ? (t % 4 < 2 ? 2 : -2) : 0;
  ctx.translate(shk, 0);
  ctx.scale(b.face || 1, 1);
  const s = b.w / 70;
  // Aura
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const ag = ctx.createRadialGradient(0, -b.h / 2, 0, 0, -b.h / 2, b.w * 1.2);
  ag.addColorStop(0, hexA(eye, b.phase > 1 ? 0.22 : 0.12)); ag.addColorStop(1, hexA(eye, 0));
  ctx.fillStyle = ag; ctx.fillRect(-b.w * 1.2, -b.h / 2 - b.w * 1.2, b.w * 2.4, b.w * 2.4);
  ctx.restore();
  const eyes = (pts, r) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = eye; for (const [x, y] of pts) { circ(ctx, x, y, r); } ctx.fillStyle = hexA(eye, 0.3); for (const [x, y] of pts) circ(ctx, x, y, r * 2.4); ctx.restore(); };
  switch (D.arch) {
    case 'stag': {
      const run = Math.abs(b.vx) > 1 ? Math.sin(t * 0.4) * 5 : 0;
      ctx.fillStyle = dk;
      [[-24, run], [-12, -run], [14, run], [24, -run]].forEach(([x, o]) => ctx.fillRect(x * s + o * 0.5, -24 * s, 6 * s, 24 * s));
      ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, -32 * s, 34 * s, 16 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(18 * s, -40 * s); ctx.lineTo(32 * s, -60 * s); ctx.lineTo(42 * s, -56 * s); ctx.lineTo(30 * s, -30 * s); ctx.fill();
      ctx.beginPath(); ctx.ellipse(38 * s, -60 * s, 11 * s, 7 * s, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = fl ? '#fff' : hexA(eye, 0.9); ctx.lineWidth = 3 * s; ctx.lineCap = 'round';
      [[1, 0], [-1, 0.25]].forEach(([d, o]) => {
        ctx.beginPath(); ctx.moveTo(34 * s, -66 * s); ctx.quadraticCurveTo((30 - d * 8) * s, -84 * s, (22 - d * 14) * s, (-96 + o * 10) * s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo((30 - d * 6) * s, -80 * s); ctx.lineTo((40 - d * 2) * s, -90 * s); ctx.stroke();
      });
      ctx.fillStyle = hexA(eye, 0.4); for (let i = 0; i < 6; i++) circ(ctx, (-26 + i * 9) * s, (-38 + Math.sin(t * 0.1 + i) * 2) * s, 2 * s);
      eyes([[44 * s, -62 * s]], 2.6 * s);
      break;
    }
    case 'crank': {
      ctx.fillStyle = dk; ctx.fillRect(-30 * s, -14 * s, 18 * s, 14 * s); ctx.fillRect(12 * s, -14 * s, 18 * s, 14 * s);
      ctx.fillStyle = col; ctx.fillRect(-34 * s, -62 * s, 68 * s, 50 * s);
      ctx.fillStyle = dk; ctx.fillRect(-20 * s, -82 * s, 12 * s, 22 * s);
      if (t % 10 === 0) parts.push({ x: b.x + b.w / 2 - 14 * s * (b.face || 1), y: b.y + b.h - 84 * s, vx: (R() - 0.5) * 0.4, vy: -1, life: 50, max: 50, size: 6, col: '#888888', grav: -0.01 });
      ctx.save(); ctx.translate(10 * s, -38 * s); ctx.rotate(t * 0.05 * (b.phase || 1));
      ctx.fillStyle = fl ? '#fff' : eye;
      for (let i = 0; i < 10; i++) { ctx.rotate(Math.PI / 5); ctx.fillRect(-3 * s, -20 * s, 6 * s, 6 * s); }
      circ(ctx, 0, 0, 15 * s); ctx.fillStyle = col; circ(ctx, 0, 0, 6 * s); ctx.restore();
      ctx.fillStyle = col; const arm = Math.sin(t * 0.15) * 6;
      ctx.fillRect(30 * s, (-44 + arm) * s, 18 * s, 8 * s);
      eyes([[-14 * s, -50 * s], [-4 * s, -50 * s]], 2.6 * s);
      break;
    }
    case 'binder': {
      const fl2 = Math.sin(t * 0.08) * 4;
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.moveTo(-26 * s, 0); for (let i = 0; i <= 6; i++) ctx.lineTo((-26 + i * 52 / 6) * s, ((i % 2) * 8 + fl2) * s); ctx.lineTo(16 * s, -60 * s); ctx.lineTo(-16 * s, -60 * s); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -66 * s, 15 * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = dk; ctx.beginPath(); ctx.arc(3 * s, -64 * s, 10 * s, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = eye;
      for (let i = 0; i < 9; i++) { const a = t * 0.03 + i * Math.PI * 2 / 9; circ(ctx, Math.cos(a) * 36 * s, -64 * s + Math.sin(a) * 12 * s, 2.4 * s); }
      ctx.restore();
      ctx.fillStyle = hexA(eye, 0.6); ctx.fillRect(14 * s, -40 * s, 16 * s, 12 * s);
      eyes([[2 * s, -66 * s], [8 * s, -66 * s], [5 * s, -60 * s]], 1.8 * s);
      break;
    }
    case 'bloom': {
      const sw = Math.sin(t * 0.06) * 0.2;
      ctx.strokeStyle = fl ? '#fff' : hexA(eye, 0.7); ctx.lineWidth = 4 * s;
      ctx.beginPath(); ctx.moveTo(0, -30 * s); ctx.quadraticCurveTo(-18 * s, -6 * s, -6 * s + Math.sin(t * 0.1) * 8, 14 * s); ctx.stroke();
      ctx.save(); ctx.translate(0, -36 * s); ctx.rotate(sw);
      for (let i = 0; i < 5; i++) {
        ctx.save(); ctx.rotate(-1.2 + i * 0.6);
        ctx.fillStyle = fl ? '#fff' : hexA(D.col, 0.75);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-14 * s, -18 * s, 0, -34 * s); ctx.quadraticCurveTo(14 * s, -18 * s, 0, 0); ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = fl ? '#fff' : hexA(eye, 0.6); circ(ctx, 0, -4 * s, 10 * s);
      ctx.restore();
      eyes([[0, -40 * s]], 4 * s);
      break;
    }
    case 'mirror': {
      ctx.scale(s * 2.2, s * 2.2);
      const run = Math.abs(b.vx) > 0.5 ? Math.sin(t * 0.4) * 2 : 0;
      ctx.strokeStyle = eye; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-2, -17); ctx.quadraticCurveTo(-8, -19 + Math.sin(t * 0.25) * 2, -12, -14); ctx.stroke();
      ctx.fillStyle = dk; ctx.fillRect(-5 + run, -4, 3, 4); ctx.fillRect(2 - run, -4, 3, 4);
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-6, -17); ctx.quadraticCurveTo(-9, -8, -8, -3); ctx.lineTo(8, -3); ctx.quadraticCurveTo(9, -9, 6, -17); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -20, 7.5, 0, Math.PI * 2); ctx.fill();
      eyes([[2.4, -20], [5.5, -20]], 1.3);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const fg = ctx.createRadialGradient(0, -30, 0, 0, -30, 10); fg.addColorStop(0, '#ffffff'); fg.addColorStop(0.4, hexA(eye, 0.9)); fg.addColorStop(1, hexA(eye, 0));
      ctx.fillStyle = fg; ctx.beginPath(); ctx.moveTo(-4, -27); ctx.quadraticCurveTo(-5, -34, Math.sin(t * 0.5), -40); ctx.quadraticCurveTo(5, -33, 4, -27); ctx.fill();
      ctx.restore();
      break;
    }
    case 'frost': {
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.moveTo(-24 * s, 0); ctx.lineTo(-10 * s, -60 * s); ctx.lineTo(10 * s, -60 * s); ctx.lineTo(24 * s, 0); ctx.fill();
      ctx.fillStyle = fl ? '#fff' : '#d8ecff'; ctx.fillRect(-12 * s, -76 * s, 24 * s, 20 * s);
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo((-12 + i * 6) * s, -76 * s); ctx.lineTo((-9 + i * 6) * s, (-90 - (i % 2) * 8) * s); ctx.lineTo((-6 + i * 6) * s, -76 * s); ctx.fill(); }
      ctx.strokeStyle = fl ? '#fff' : '#e8f6ff'; ctx.lineWidth = 3 * s;
      ctx.beginPath(); ctx.moveTo(22 * s, 0); ctx.lineTo(30 * s, -96 * s); ctx.stroke();
      ctx.fillStyle = fl ? '#fff' : '#ffffff'; ctx.beginPath(); ctx.moveTo(26 * s, -96 * s); ctx.lineTo(30 * s, -110 * s); ctx.lineTo(34 * s, -96 * s); ctx.fill();
      eyes([[-4 * s, -68 * s], [5 * s, -68 * s]], 2.2 * s);
      break;
    }
    case 'wyrm': {
      const segs = 6;
      for (let i = segs - 1; i >= 0; i--) {
        const x = (-i * 12) * s, y = (-20 + Math.sin(t * 0.12 - i * 0.7) * 8 - (D.fly ? i * 2 : 0)) * s;
        ctx.fillStyle = i % 2 ? col : (fl ? '#fff' : hexA(eye, 0.4)); circ(ctx, x, y, (20 - i * 1.5) * s);
        ctx.fillStyle = col; circ(ctx, x, y, (17 - i * 1.5) * s);
      }
      ctx.fillStyle = dk;
      const jaw = Math.abs(Math.sin(t * 0.1)) * 6;
      ctx.beginPath(); ctx.moveTo(14 * s, -26 * s); ctx.lineTo(32 * s, (-30 - jaw) * s); ctx.lineTo(20 * s, -18 * s); ctx.fill();
      ctx.beginPath(); ctx.moveTo(14 * s, -14 * s); ctx.lineTo(32 * s, (-10 + jaw) * s); ctx.lineTo(20 * s, -20 * s); ctx.fill();
      eyes([[8 * s, -28 * s]], 3 * s);
      break;
    }
    case 'extinct': {
      ctx.save(); ctx.globalCompositeOperation = 'source-over';
      if (t % 4 === 0) parts.push({ x: b.x + b.w / 2 + (R() - 0.5) * b.w, y: b.y + b.h - 10, vx: (R() - 0.5) * 0.5, vy: -1 - R(), life: 50, max: 50, size: 5, col: '#3a2048', grav: 0 });
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.moveTo(-32 * s, 0);
      for (let i = 0; i <= 8; i++) ctx.lineTo((-32 + i * 8) * s, (Math.sin(t * 0.15 + i) * 6 + (i % 2) * 10) * s);
      ctx.lineTo(22 * s, -70 * s); ctx.quadraticCurveTo(0, -100 * s, -22 * s, -70 * s); ctx.closePath(); ctx.fill();
      ctx.fillStyle = hexA(eye, 0.15); ctx.beginPath(); ctx.arc(0, -72 * s, 16 * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = dk; ctx.beginPath(); ctx.arc(2 * s, -70 * s, 12 * s, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = hexA(eye, 0.5); ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.35; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 18 * s, -72 * s + Math.sin(a) * 18 * s); ctx.lineTo(Math.cos(a) * (30 + Math.sin(t * 0.2 + i) * 5) * s, -72 * s + Math.sin(a) * (30 + Math.sin(t * 0.2 + i) * 5) * s); ctx.stroke(); }
      ctx.restore();
      eyes([[-2 * s, -72 * s], [8 * s, -72 * s]], 2.6 * s);
      break;
    }
    case 'wisp': {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = hexA(D.col, 0.25 - i * 0.05);
        circ(ctx, (-i * 10 - Math.abs(b.vx || 0) * 2) * s, (-24 + Math.sin(t * 0.2 + i) * 4) * s, (20 - i * 3) * s);
      }
      const fg = ctx.createRadialGradient(0, -24 * s, 0, 0, -24 * s, 24 * s);
      fg.addColorStop(0, '#ffffff'); fg.addColorStop(0.4, fl ? '#ffffff' : hexA(D.col, 0.9)); fg.addColorStop(1, hexA(D.col, 0));
      ctx.fillStyle = fg; circ(ctx, 0, -24 * s, 24 * s);
      ctx.restore();
      ctx.fillStyle = '#1a0a04'; circ(ctx, 4 * s, -26 * s, 3 * s); circ(ctx, 12 * s, -26 * s, 3 * s);
      break;
    }
    case 'clock': {
      ctx.fillStyle = col; circ(ctx, 0, -34 * s, 30 * s);
      ctx.fillStyle = fl ? '#fff' : '#f2e6c8'; circ(ctx, 0, -34 * s, 24 * s);
      ctx.strokeStyle = dk; ctx.lineWidth = 2 * s;
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 19 * s, -34 * s + Math.sin(a) * 19 * s); ctx.lineTo(Math.cos(a) * 22 * s, -34 * s + Math.sin(a) * 22 * s); ctx.stroke(); }
      ctx.lineWidth = 3 * s;
      const h1 = t * 0.02 * (b.phase || 1), h2 = t * 0.12 * (b.phase || 1);
      ctx.beginPath(); ctx.moveTo(0, -34 * s); ctx.lineTo(Math.cos(h1) * 12 * s, -34 * s + Math.sin(h1) * 12 * s); ctx.stroke();
      ctx.strokeStyle = eye; ctx.beginPath(); ctx.moveTo(0, -34 * s); ctx.lineTo(Math.cos(h2) * 19 * s, -34 * s + Math.sin(h2) * 19 * s); ctx.stroke();
      const pa = Math.sin(t * 0.08) * 0.5;
      ctx.strokeStyle = col; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(0, -4 * s); ctx.lineTo(Math.sin(pa) * 26 * s, 22 * s); ctx.stroke();
      ctx.fillStyle = fl ? '#fff' : eye; circ(ctx, Math.sin(pa) * 26 * s, 24 * s, 6 * s);
      break;
    }
    case 'golem': {
      const st = Math.abs(b.vx) > 1 ? Math.sin(t * 0.3) * 4 : 0;
      ctx.fillStyle = dk; ctx.fillRect((-26 + st) * s, -20 * s, 18 * s, 20 * s); ctx.fillRect((8 - st) * s, -20 * s, 18 * s, 20 * s);
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.moveTo(-36 * s, -20 * s); ctx.lineTo(-30 * s, -70 * s); ctx.lineTo(30 * s, -74 * s); ctx.lineTo(38 * s, -20 * s); ctx.fill();
      ctx.fillRect(-14 * s, -88 * s, 28 * s, 20 * s);
      ctx.fillRect(34 * s, -66 * s, 14 * s, 36 * s); ctx.fillRect(-48 * s, -66 * s, 14 * s, 36 * s);
      ctx.strokeStyle = fl ? '#fff' : hexA(eye, 0.7); ctx.lineWidth = 2 * s;
      ctx.beginPath(); ctx.moveTo(-10 * s, -64 * s); ctx.lineTo(-2 * s, -48 * s); ctx.lineTo(-12 * s, -34 * s); ctx.moveTo(12 * s, -60 * s); ctx.lineTo(20 * s, -40 * s); ctx.stroke();
      eyes([[-4 * s, -80 * s], [6 * s, -80 * s]], 2.4 * s);
      break;
    }
    case 'eye': {
      ctx.fillStyle = col;
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + t * 0.01; ctx.beginPath(); ctx.moveTo(Math.cos(a - 0.15) * 26 * s, -32 * s + Math.sin(a - 0.15) * 26 * s); ctx.lineTo(Math.cos(a) * 40 * s, -32 * s + Math.sin(a) * 40 * s); ctx.lineTo(Math.cos(a + 0.15) * 26 * s, -32 * s + Math.sin(a + 0.15) * 26 * s); ctx.fill(); }
      ctx.fillStyle = fl ? '#fff' : '#f4ead8'; circ(ctx, 0, -32 * s, 26 * s);
      const px = clamp((player.x - b.x - b.w / 2) * 0.05 * (b.face || 1), -9, 9), py = clamp((player.y - b.y - b.h / 2) * 0.05, -9, 9);
      ctx.fillStyle = D.eye; circ(ctx, px * s, -32 * s + py * s, 12 * s);
      ctx.fillStyle = '#000'; circ(ctx, px * s, -32 * s + py * s, 5 * s);
      ctx.fillStyle = 'rgba(255,255,255,0.8)'; circ(ctx, (px - 4) * s, (-36 + py) * s, 2.5 * s);
      break;
    }
    case 'owl': {
      const fa = Math.sin(t * 0.12);
      for (const sd of [-1, 1]) {
        ctx.save(); ctx.translate(0, -34 * s); ctx.scale(sd, 1); ctx.rotate(-0.3 - fa * 0.35);
        ctx.beginPath(); ctx.moveTo(6 * s, -8 * s); ctx.quadraticCurveTo(30 * s, -26 * s, 46 * s, -10 * s);
        for (let k = 0; k < 4; k++) ctx.lineTo((42 - k * 9) * s, (2 + k * 3) * s), ctx.lineTo((38 - k * 9) * s, (-2 + k * 3) * s);
        ctx.quadraticCurveTo(10 * s, 10 * s, 6 * s, 6 * s); ctx.closePath(); inkFill(fl ? '#fff' : mixHex(D.col, '#000000', 0.25), 1.6);
        ctx.restore();
      }
      ctx.beginPath(); ctx.ellipse(0, -30 * s, 22 * s, 28 * s, 0, 0, Math.PI * 2); inkFill(bodyGrad(0, -30 * s, 26 * s, D.col, fl), 1.8);
      ctx.fillStyle = fl ? '#fff' : mixHex(D.col, '#ffffff', 0.35);
      for (let k = 0; k < 9; k++) { const fx = (-10 + (k % 3) * 10) * s, fy = (-28 + Math.floor(k / 3) * 8) * s; ctx.beginPath(); ctx.moveTo(fx - 3 * s, fy); ctx.quadraticCurveTo(fx, fy + 5 * s, fx + 3 * s, fy); ctx.fill(); }
      ctx.beginPath(); ctx.moveTo(-20 * s, -48 * s); ctx.lineTo(-14 * s, -62 * s); ctx.lineTo(-6 * s, -50 * s); ctx.lineTo(6 * s, -50 * s); ctx.lineTo(14 * s, -62 * s); ctx.lineTo(20 * s, -48 * s); ctx.closePath(); inkFill(bodyGrad(0, -52 * s, 18 * s, D.col, fl), 1.4);
      for (const ex of [-8, 8]) { ctx.beginPath(); ctx.arc(ex * s, -46 * s, 7 * s, 0, Math.PI * 2); inkFill(fl ? '#fff' : '#f4ead0', 1.2); }
      eyes([[-8 * s, -46 * s], [8 * s, -46 * s]], 3.6 * s);
      ctx.beginPath(); ctx.moveTo(-3 * s, -42 * s); ctx.lineTo(0, -35 * s); ctx.lineTo(3 * s, -42 * s); inkFill('#e8b060', 1);
      ctx.strokeStyle = INK; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(-8 * s, -3 * s); ctx.lineTo(-9 * s, 4 * s); ctx.moveTo(8 * s, -3 * s); ctx.lineTo(9 * s, 4 * s); ctx.stroke();
      break;
    }
    case 'toad': {
      const air = !b.onGround;
      ctx.strokeStyle = INK; ctx.lineWidth = 8 * s; ctx.lineCap = 'round';
      ctx.beginPath(); if (air) { ctx.moveTo(-24 * s, -14 * s); ctx.lineTo(-40 * s, 6 * s); } else { ctx.moveTo(-26 * s, -12 * s); ctx.lineTo(-38 * s, -4 * s); ctx.lineTo(-24 * s, 0); } ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, -26 * s, 40 * s, 26 * s, 0, 0, Math.PI * 2); inkFill(bodyGrad(0, -28 * s, 38 * s, D.col, fl), 2);
      ctx.fillStyle = fl ? '#fff' : mixHex(D.col, D.eye, 0.25);
      for (let k = 0; k < 10; k++) circ(ctx, (-28 + (k * 37) % 50) * s, (-40 + (k * 13) % 22) * s, (2 + k % 3) * s);
      ctx.beginPath(); ctx.ellipse(10 * s, -14 * s, 26 * s, 9 * s, 0, 0, Math.PI); inkFill(fl ? '#fff' : mixHex(D.col, '#f0e0b0', 0.45), 1.4);
      for (const ex of [6, 22]) { ctx.beginPath(); ctx.arc(ex * s, -48 * s, 8 * s, 0, Math.PI * 2); inkFill(bodyGrad(ex * s, -48 * s, 8 * s, D.col, fl), 1.4); }
      eyes([[7 * s, -49 * s], [23 * s, -49 * s]], 3.2 * s);
      ctx.strokeStyle = INK; ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.moveTo(-6 * s, -20 * s); ctx.quadraticCurveTo(16 * s, -12 * s, 38 * s, -24 * s); ctx.stroke();
      ctx.lineWidth = 7 * s; ctx.beginPath(); ctx.moveTo(20 * s, -6 * s); ctx.lineTo(26 * s, 0); ctx.stroke();
      break;
    }
    case 'jelly': {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = hexA(D.eye, 0.5); ctx.lineWidth = 2.5 * s;
      for (let i = 0; i < 8; i++) { const x0 = (-24 + i * 7) * s; ctx.beginPath(); ctx.moveTo(x0, -40 * s); for (let k = 1; k <= 8; k++) ctx.lineTo(x0 + Math.sin(t * 0.06 + i + k * 0.6) * 6 * s, (-40 + k * 7) * s); ctx.stroke(); }
      const puls = 1 + Math.sin(t * 0.07) * 0.07;
      const jg = ctx.createRadialGradient(-6 * s, -58 * s, 2, 0, -48 * s, 34 * s); jg.addColorStop(0, fl ? '#fff' : 'rgba(255,255,255,0.5)'); jg.addColorStop(0.45, hexA(D.col, 0.65)); jg.addColorStop(1, hexA(D.col, 0.12));
      ctx.fillStyle = jg; ctx.beginPath(); ctx.ellipse(0, -46 * s, 34 * s * puls, 28 * s / puls, 0, Math.PI, 0); ctx.quadraticCurveTo(18 * s, -36 * s, 0, -40 * s); ctx.quadraticCurveTo(-18 * s, -36 * s, -34 * s * puls, -46 * s); ctx.fill();
      ctx.fillStyle = hexA(D.eye, 0.35); for (let k = 0; k < 5; k++) circ(ctx, (-14 + k * 7) * s, (-56 + Math.sin(t * 0.05 + k) * 3) * s, 3 * s);
      ctx.restore();
      ctx.strokeStyle = hexA(INK, 0.7); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(0, -46 * s, 34 * s * puls, 28 * s / puls, 0, Math.PI, 0); ctx.stroke();
      eyes([[-10 * s, -50 * s], [10 * s, -50 * s]], 3 * s);
      break;
    }
    case 'knight': {
      const run = Math.abs(b.vx) > 1 ? Math.sin(t * 0.4) * 4 : 0;
      ctx.scale(s * 2, s * 2);
      ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-3, -12); ctx.lineTo(-4 + run, 0); ctx.moveTo(3, -12); ctx.lineTo(4 - run, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-9, -12); ctx.lineTo(-7, -30); ctx.lineTo(8, -30); ctx.lineTo(10, -12); ctx.closePath(); inkFill(bodyGrad(0, -22, 12, D.col, fl), 1.2);
      ctx.beginPath(); ctx.moveTo(-10, -13); ctx.lineTo(-14, -4); ctx.lineTo(-4, -10); ctx.closePath(); inkFill(fl ? '#fff' : mixHex(D.col, D.eye, 0.2), 1);
      ctx.beginPath(); ctx.arc(0, -36, 7, 0, Math.PI * 2); inkFill(bodyGrad(0, -36, 7, mixHex(D.col, '#c0c0c0', 0.35), fl), 1.2);
      ctx.fillStyle = INK; ctx.fillRect(-1, -38, 8, 2.4);
      eyes([[4, -37]], 1.2);
      ctx.strokeStyle = fl ? '#fff' : D.eye; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-2, -43); ctx.quadraticCurveTo(-10, -50, -16, -42); ctx.stroke();
      const sw = b.st === 'charge' && b.t > 30 ? 1 : 0;
      ctx.save(); ctx.translate(7, -24); ctx.rotate(sw ? 1.3 : -0.6 + Math.sin(t * 0.05) * 0.1);
      ctx.beginPath(); ctx.moveTo(-1.5, 0); ctx.lineTo(-1.5, -26); ctx.lineTo(0, -30); ctx.lineTo(1.5, -26); ctx.lineTo(1.5, 0); ctx.closePath(); inkFill(fl ? '#fff' : '#e8eaf2', 1);
      ctx.fillStyle = INK; ctx.fillRect(-4, -1, 8, 2.5);
      ctx.restore();
      break;
    }
    case 'tree': {
      const sway = Math.sin(t * 0.03) * 3;
      ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.fillStyle = fl ? '#fff' : mixHex(D.col, '#000000', 0.3);
      for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * 10 * s, -6 * s); ctx.quadraticCurveTo(k * 18 * s, 0, k * 26 * s, 2 * s); ctx.lineTo(k * 22 * s, 2 * s); ctx.quadraticCurveTo(k * 12 * s, -2 * s, k * 8 * s, -2 * s); ctx.fill(); }
      ctx.beginPath(); ctx.moveTo(-22 * s, 0); ctx.quadraticCurveTo(-18 * s, -50 * s, -12 * s, -76 * s); ctx.lineTo(14 * s, -76 * s); ctx.quadraticCurveTo(18 * s, -50 * s, 22 * s, 0); ctx.closePath();
      inkFill(bodyGrad(0, -40 * s, 30 * s, D.col, fl), 2);
      ctx.strokeStyle = hexA(INK, 0.5); ctx.lineWidth = 1.5; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo((-14 + k * 7) * s, -4 * s); ctx.quadraticCurveTo((-12 + k * 7) * s, -38 * s, (-8 + k * 5) * s, -70 * s); ctx.stroke(); }
      ctx.strokeStyle = INK; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
      for (const [bx, by, ex, ey] of [[-10, -70, -40, -96], [10, -72, 42, -94], [0, -76, sway, -110], [-6, -60, -34, -70], [8, -62, 36, -74]]) {
        ctx.beginPath(); ctx.moveTo(bx * s, by * s); ctx.quadraticCurveTo((bx + ex) / 2 * s, (by + ey) / 2 * s - 6 * s, (ex + sway) * s, ey * s); ctx.stroke();
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = hexA(D.eye, 0.5 + Math.sin(t * 0.1 + bx) * 0.2); circ(ctx, (ex + sway) * s, ey * s, 4 * s); ctx.restore();
      }
      ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(2 * s, -40 * s, 9 * s, 12 * s, 0, 0, Math.PI * 2); ctx.fill();
      eyes([[-4 * s, -50 * s], [8 * s, -50 * s]], 3 * s);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const mg = ctx.createRadialGradient(2 * s, -36 * s, 0, 2 * s, -36 * s, 10 * s); mg.addColorStop(0, hexA(D.eye, 0.7)); mg.addColorStop(1, hexA(D.eye, 0)); ctx.fillStyle = mg; ctx.fillRect(-10 * s, -48 * s, 24 * s, 24 * s); ctx.restore();
      break;
    }
    case 'beetle': {
      const run = Math.abs(b.vx) > 1 ? Math.sin(t * 0.5) * 5 : 0;
      ctx.strokeStyle = INK; ctx.lineWidth = 4 * s; ctx.lineCap = 'round';
      for (let k = 0; k < 3; k++) { const lx = (-20 + k * 18) * s, o = (k % 2 ? run : -run) * s; ctx.beginPath(); ctx.moveTo(lx, -14 * s); ctx.lineTo(lx - 8 * s + o, -6 * s); ctx.lineTo(lx - 4 * s + o, 0); ctx.stroke(); }
      ctx.beginPath(); ctx.ellipse(-4 * s, -26 * s, 36 * s, 20 * s, 0, Math.PI, 0); ctx.quadraticCurveTo(32 * s, -10 * s, -4 * s, -10 * s); ctx.quadraticCurveTo(-40 * s, -10 * s, -40 * s, -26 * s); ctx.closePath();
      inkFill(bodyGrad(-4 * s, -30 * s, 34 * s, D.col, fl), 2);
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-4 * s, -46 * s); ctx.lineTo(-4 * s, -11 * s); ctx.stroke();
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = hexA(D.eye, 0.3); ctx.beginPath(); ctx.ellipse(-16 * s, -34 * s, 8 * s, 4 * s, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      ctx.beginPath(); ctx.ellipse(32 * s, -20 * s, 12 * s, 10 * s, 0, 0, Math.PI * 2); inkFill(bodyGrad(32 * s, -20 * s, 12 * s, mixHex(D.col, '#000000', 0.3), fl), 1.6);
      ctx.beginPath(); ctx.moveTo(38 * s, -26 * s); ctx.quadraticCurveTo(56 * s, -36 * s, 52 * s, -56 * s); ctx.quadraticCurveTo(48 * s, -40 * s, 34 * s, -30 * s); ctx.closePath(); inkFill(fl ? '#fff' : mixHex(D.eye, '#ffffff', 0.4), 1.4);
      eyes([[36 * s, -22 * s]], 2.6 * s);
      break;
    }
  }
  ctx.restore();
}

function finishBoss() {
  const bi = boss.bi;
  boss = null;
  room.locked = false;
  projs = projs.filter(q => !q.hostile); hazards = [];
  if (echoRun) { echoBossDone(bi); return; }
  stateOf(room.id).b = 1;
  SET.echo = SET.echo || {}; SET.echo[bi] = 1; saveSet();
  setMusic(room.z);
  dropGlimmer(VW / 2, 300, 20 + bi * 3);
  reward(bi);
  saveGame();
}
