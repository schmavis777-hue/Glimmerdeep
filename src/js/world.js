// ---------- Welt: Gebiete, Karte, Raumgenerator ----------
const ZONES = {
  A: { i: 0, bg1: '#2c201c', bg2: '#070404', far: '#241a16', rock: '#2f2725', deep: '#0c0908', rock2: '#5c4b44', edge: '#ff9a52', accent: '#ffc78a', dark: 0.38 },
  U: { i: 1, bg1: '#2a2112', bg2: '#060402', far: '#211a0e', rock: '#2b2417', deep: '#0b0805', rock2: '#6a5530', edge: '#d9a441', accent: '#7fe0c4', dark: 0.43 },
  N: { i: 2, bg1: '#151a44', bg2: '#03030d', far: '#11153a', rock: '#1b1d3a', deep: '#06061a', rock2: '#3c4280', edge: '#9fb4ff', accent: '#ffffff', dark: 0.43 },
  B: { i: 3, bg1: '#3a1530', bg2: '#0a0309', far: '#2e1027', rock: '#2f1a2a', deep: '#0e050c', rock2: '#69335a', edge: '#ff7fbf', accent: '#a8ffd8', dark: 0.39 },
  C: { i: 4, bg1: '#0c3236', bg2: '#020909', far: '#0a2a2e', rock: '#163035', deep: '#040d0f', rock2: '#2f6670', edge: '#5ff0e0', accent: '#d0fff8', dark: 0.43 },
  F: { i: 5, bg1: '#1b2d44', bg2: '#04070d', far: '#16263a', rock: '#25344a', deep: '#080d16', rock2: '#5a7494', edge: '#bfe8ff', accent: '#ffffff', dark: 0.41 },
  Y: { i: 6, bg1: '#3b2a12', bg2: '#0a0603', far: '#30220e', rock: '#3a2c18', deep: '#100b05', rock2: '#7a5f32', edge: '#f0c070', accent: '#fff0c8', dark: 0.39 },
  H: { i: 7, bg1: '#1d1024', bg2: '#030104', far: '#170c1d', rock: '#1f1524', deep: '#070409', rock2: '#4a3256', edge: '#fff0b0', accent: '#ffd9f0', dark: 0.51 },
  W: { i: 8, bg1: '#4a5a78', bg2: '#141a2a', far: '#3a4866', rock: '#3c4660', deep: '#141a28', rock2: '#8a98b8', edge: '#ffffff', accent: '#ffe6a8', dark: 0.25 },
  M: { i: 9, bg1: '#1e2a24', bg2: '#050806', far: '#1a2420', rock: '#26302a', deep: '#0a0e0b', rock2: '#55665a', edge: '#b8d0a0', accent: '#e6ffd0', dark: 0.45 },
  O: { i: 10, bg1: '#1a0a1c', bg2: '#040105', far: '#150816', rock: '#141016', deep: '#050306', rock2: '#3a2a40', edge: '#ff3fa0', accent: '#ffb0e0', dark: 0.45 },
  E: { i: 11, bg1: '#202028', bg2: '#050507', far: '#1a1a22', rock: '#24242c', deep: '#09090c', rock2: '#5c5c70', edge: '#c8b8ff', accent: '#ffffff', dark: 0.49 }
};
const ZK = ['A', 'U', 'N', 'B', 'C', 'F', 'Y', 'H', 'W', 'M', 'O', 'E'];

// Jedes Zeichen ist ein Raum (960x540 Pixel).
const MAP = [
  '..NNNNNNNNBBBBBB.....WWW.WWW',
  '..N..NN.NN.B..BBBCC.WW.WWW.W',
  '..NNNN..N..BBBB.B.CWW..W.WWW',
  '...U....AAAA.....CC.WWWW..W.',
  '.UUUU..AA..AAA..CCC...W..WW.',
  'UU..UUUA.AAAA...C.C...MMM..M',
  '.UUU..U.AA.A...CCC...MM.MMMM',
  '...UUUU..AAA....C...MM..M..M',
  '........YYYY..FFFF..M.MMMM.M',
  '..HHH..YY..YYFF..FF.MMM..MMM',
  '..H.HHHY.YYY..FFFF..M..MMM.M',
  '...HH..YYYY..FF..FMMMM.MMM..',
  '..EEEE.E.OOOO.OOO...........',
  'EE.E.EEE.O..OOO.OOO.........',
  'E.EEE.E.OOO.O...O.OO........',
  'EEE..EEE..OOOOOOO..O........'
];
const MAP_W = 28, MAP_H = MAP.length;
// Zusätzliche Wächter-Kammern
[['7,2', 'N'], ['26,11', 'M'], ['19,5', 'C'], ['7,7', 'U'], ['12,7', 'A'], ['14,3', 'B'], ['14,7', 'F'], ['20,14', 'O'], ['24,3', 'W']].forEach(([id, z]) => {
  const [x, y] = id.split(',').map(Number); MAP[y] = MAP[y].slice(0, x) + z + MAP[y].slice(x + 1);
});

// Übergänge: [Raum A, Raum B, Art, Raum mit dem Hindernis, benötigte Kerne]
const GATES = {};
[
  ['7,5', '6,5', 'dash', '7,5'],
  ['3,3', '3,2', 'wall', '3,3'],
  ['9,0', '10,0', 'double', '9,0'],
  ['16,1', '17,1', 'light', '16,1'],
  ['16,7', '16,8', 'seal', '16,7', 5],
  ['13,9', '12,9', 'seal', '13,9', 6],
  ['7,10', '6,10', 'seal', '7,10', 7],
  ['12,4', '13,4', 'double', '12,4'],
  ['1,5', '0,5', 'light', '1,5'],
  ['18,2', '19,2', 'light', '18,2'],
  ['17,11', '18,11', 'light', '17,11'],
  ['9,11', '9,12', 'wall', '9,12'],
  ['3,11', '3,12', 'seal', '3,11', 7]
].forEach(([a, b, t, o, n]) => { GATES[[a, b].sort().join('|')] = { t, o, n: n || 0 }; });

const SPECIAL = {};
function sp(id, o) { SPECIAL[id] = Object.assign(SPECIAL[id] || {}, o); }
sp('9,3', { start: 1, shrine: 1 });
['4,4', '4,0', '12,0', '17,4', '15,10', '11,9', '5,10', '23,1', '22,8', '14,13', '3,13'].forEach(i => sp(i, { shrine: 1 }));
// 31 Wächter: 0-7 Hauptweg (7 = Verlöschende), 8-30 optional
const BOSS_ROOMS = ['8,6', '1,6', '6,1', '16,2', '15,6', '18,9', '10,8', '2,10',
  '13,4', '0,5', '2,2', '11,1', '18,4', '14,9', '7,9', '4,11',
  '27,2', '25,4', '22,4', '27,10', '20,10', '24,6',
  '19,15', '8,14', '17,13', '12,15',
  '7,12', '2,12', '0,13', '7,15', '0,15',
  '7,2', '26,11', '19,5', '7,7', '12,7', '14,3', '14,7', '20,14', '24,3'];
BOSS_ROOMS.forEach((i, b) => sp(i, { boss: b }));
const SHARD_ROOMS = ['11,3', '8,4', '2,6', '6,7', '2,1', '8,2', '14,1', '11,2', '18,5', '17,6', '14,11', '17,11', '7,11', '9,10', '3,11', '4,9',
  '24,1', '27,0', '21,6', '27,8', '9,14', '16,14', '0,14', '6,13'];
SHARD_ROOMS.forEach(i => sp(i, { shard: 1 }));
// Talismane, die irgendwo in der Welt liegen: Raum -> Talisman-Nummer
const CHARM_ROOMS = { '12,5': 1, '5,7': 2, '5,0': 3, '13,0': 5, '16,6': 6, '17,10': 7, '10,10': 9, '6,10': 12, '25,0': 17, '22,9': 10, '13,15': 19, '1,13': 11 };
Object.keys(CHARM_ROOMS).forEach(i => sp(i, { charm: CHARM_ROOMS[i] }));
const SHOP_ROOMS = ['11,4', '17,3', '11,10', '21,0', '11,12'];
SHOP_ROOMS.forEach(i => sp(i, { npc: 'shop' }));
const CARTO = { A: '8,3', U: '3,4', N: '4,2', B: '15,0', C: '16,4', F: '15,8', Y: '9,8', H: '2,9', W: '20,1', M: '23,5', O: '10,12', E: '4,12' };
Object.values(CARTO).forEach(i => sp(i, { npc: 'carto' }));
Object.keys(TXT.de.lore).forEach(i => sp(i, { lore: 1 }));

function zoneAt(x, y) { const r = MAP[y]; if (!r) return null; const c = r[x]; return c && c !== '.' ? c : null; }
function link(x1, y1, x2, y2) {
  const z1 = zoneAt(x1, y1), z2 = zoneAt(x2, y2);
  if (!z1 || !z2) return null;
  const g = GATES[[x1 + ',' + y1, x2 + ',' + y2].sort().join('|')];
  if (g) return g;
  return z1 === z2 ? { t: 'open' } : null;
}
const ALL_ROOMS = [];
for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) if (zoneAt(x, y)) ALL_ROOMS.push(x + ',' + y);

let rooms = {};
function getRoom(id) { if (!rooms[id]) rooms[id] = genRoom(id); return rooms[id]; }

function blankGrid() {
  const g = [];
  for (let y = 0; y < H; y++) {
    const row = [];
    for (let x = 0; x < W; x++) row.push(x < 2 || x >= W - 2 || y < 2 || y >= H - 2 ? '#' : ' ');
    g.push(row);
  }
  return g;
}

// Kampfarena der Echohalle
function genArena(z, bi) {
  const g = blankGrid();
  for (let x = 6; x <= 11; x++) g[19][x] = '=';
  for (let x = 36; x <= 41; x++) g[19][x] = '=';
  return { id: 'echo', rx: -1, ry: -1, z, zi: ZONES[z].i, g, ex: {}, spc: { boss: bi, arena: 1 }, objs: [], stair: false, o: 0,
    shaft: false, pit: false, gtop: () => FLOOR, cache: null, lights: [], live: [], locked: false };
}

function genRoom(id) {
  const [rx, ry] = id.split(',').map(Number), z = zoneAt(rx, ry), spc = SPECIAL[id] || {};
  const rnd = mulberry(rx * 7919 + ry * 104729 + 1337);
  const g = blankGrid();
  const set = (x, y, c) => { if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = c; };
  const fill = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, c); };
  const ex = { l: link(rx, ry, rx - 1, ry), r: link(rx, ry, rx + 1, ry), u: link(rx, ry, rx, ry - 1), d: link(rx, ry, rx, ry + 1) };
  const own = s => ex[s] && ex[s].o === id ? ex[s].t : null;
  const rf = new Array(W).fill(false), rc = new Array(W).fill(false);
  for (let x = 0; x < 9; x++) { rf[x] = rf[W - 1 - x] = true; }
  const isBoss = spc.boss !== undefined;
  const objs = [];
  let seal = 0;

  if (ex.l) fill(0, 20, 1, 24, ' ');
  if (ex.r) fill(W - 2, 20, W - 1, 24, ' ');
  if (ex.u) fill(22, 0, 25, 1, ' ');
  if (ex.d) { fill(22, H - 2, 25, H - 1, ' '); for (let x = 18; x <= 29; x++) rf[x] = true; }

  let stair = false, o = 0;
  const shaft = own('u') === 'wall';
  if (shaft) {
    fill(20, 2, 21, 19, '#'); fill(26, 2, 27, 19, '#');
    for (let x = 16; x <= 31; x++) rf[x] = rc[x] = true;
  } else if (ex.u) {
    stair = true; o = Math.floor(rnd() * 3) - 1;
    [[21, 16], [17, 25], [13, 16], [9, 25]].forEach(([yy, xx]) => fill(xx + o, yy, xx + o + 6, yy, '='));
    fill(20, 5, 27, 5, '=');
    for (let x = 12; x <= 36; x++) rc[x] = true;
    for (let x = 14; x <= 34; x++) rf[x] = true;
  }
  // Hindernisse an Seitenausgängen
  [['l', 2, 3], ['r', W - 4, W - 3]].forEach(([s, a, b]) => {
    const t = own(s);
    if (t === 'dash') fill(a, 20, b, 24, 'X');
    if (t === 'light') fill(a, 20, b, 24, 'T');
    if (t === 'seal') { fill(a, 20, b, 24, 'D'); seal = ex[s].n; }
  });
  if (own('d') === 'seal') { fill(22, H - 2, 25, H - 1, 'D'); seal = ex.d.n; }
  const pitR = own('r') === 'double', pitL = own('l') === 'double', pit = pitR || pitL;
  if (pitR) { fill(28, 24, 43, 24, '^'); for (let x = 20; x < W; x++) rf[x] = rc[x] = true; }
  if (pitL) { fill(4, 24, 19, 24, '^'); for (let x = 0; x < 28; x++) rf[x] = rc[x] = true; }
  if (spc.shrine) for (let x = 6; x <= 14; x++) rf[x] = true;
  if (spc.lore) for (let x = 33; x <= 40; x++) rf[x] = true;
  if (spc.npc) for (let x = 26; x <= 33; x++) rf[x] = true;
  if (isBoss) for (let x = 0; x < W; x++) rf[x] = rc[x] = true;
  const zi = ZONES[z].i;

  if (!isBoss) {
    const nh = 2 + Math.floor(rnd() * 3);
    let placed = 0;
    for (let tries = 0; tries < 24 && placed < nh; tries++) {
      const w = 3 + Math.floor(rnd() * 6), x0 = 9 + Math.floor(rnd() * (W - 18 - w)), h = 1 + Math.floor(rnd() * 3);
      let ok = true;
      for (let x = x0 - 1; x <= x0 + w; x++) if (rf[x]) ok = false;
      if (!ok) continue;
      fill(x0, H - 2 - h, x0 + w - 1, H - 3, '#');
      for (let x = x0 - 2; x <= x0 + w + 1; x++) if (x >= 0 && x < W) rf[x] = true;
      placed++;
    }
    if (zi >= 1) {
      const ns = 1 + Math.floor(rnd() * (zi >= 4 ? 3 : 2));
      let pl = 0;
      for (let tries = 0; tries < 30 && pl < ns; tries++) {
        const w = 2 + Math.floor(rnd() * 2), x0 = 10 + Math.floor(rnd() * (W - 20 - w));
        let ok = true;
        for (let x = x0 - 2; x <= x0 + w + 1; x++) if (rf[x]) ok = false;
        if (!ok) continue;
        fill(x0, H - 3, x0 + w - 1, H - 3, '^');
        for (let x = x0 - 2; x <= x0 + w + 1; x++) rf[x] = true;
        pl++;
      }
    }
    const nt = 3 + Math.floor(rnd() * 4);
    for (let i = 0; i < nt; i++) {
      const x = 3 + Math.floor(rnd() * (W - 7));
      if (rc[x] || rc[x + 1]) continue;
      const len = 1 + Math.floor(rnd() * 5);
      fill(x, 2, x + 1, 1 + Math.ceil(len / 2), '#');
      fill(x, 2, x, 1 + len, '#');
    }
    if (!pit) {
      const np = Math.floor(rnd() * 3);
      for (let i = 0; i < np; i++) {
        const w = 4 + Math.floor(rnd() * 3), x0 = 6 + Math.floor(rnd() * (W - 12 - w)), yy = 14 + Math.floor(rnd() * 6);
        let ok = true;
        for (let x = x0 - 1; x <= x0 + w; x++) for (let y = yy - 3; y <= yy + 3; y++) if (g[y][x] !== ' ') ok = false;
        if (ok) fill(x0, yy, x0 + w - 1, yy, '=');
      }
    }
  } else if (!stair) {
    fill(6, 19, 11, 19, '='); fill(36, 19, 41, 19, '=');
  }

  if (spc.shard) {
    if (stair) objs.push({ type: 'shard', x: (28 + o) * T + 10, y: 7 * T });
    else {
      fill(8, 21, 13, 21, '='); fill(15, 17, 20, 17, '='); fill(8, 13, 12, 13, '=');
      objs.push({ type: 'shard', x: 10 * T + 10, y: 11 * T });
    }
  }
  const gtop = x => {
    for (let y = H - 3; y >= 2; y--) if (g[y][x] !== '#' && g[y + 1][x] === '#') return (y + 1) * T;
    return FLOOR;
  };
  if (spc.shrine) objs.push({ type: 'shrine', x: 10 * T + 10, y: gtop(10) });
  if (spc.lore) objs.push({ type: 'lore', x: 36 * T + 10, y: gtop(36), id });
  if (spc.npc) objs.push({ type: spc.npc, x: 30 * T, y: gtop(30) });
  if (spc.charm !== undefined) objs.push({ type: 'charm', id: spc.charm, x: (spc.shard ? 38 : 12) * T, y: gtop(spc.shard ? 38 : 12) - 40 });

  return { id, rx, ry, z, zi, g, ex, spc, objs, stair, o, shaft, pit, pitL, seal, gtop, cache: null, lights: [], live: [], locked: false };
}
