// ---------- Grafik: Hintergründe, Raum-Cache, Licht, Partikel ----------
const zoneBgs = {};
function getZB(k) { if (!zoneBgs[k]) zoneBgs[k] = buildZoneBg(k); return zoneBgs[k]; }

function buildZoneBg(k) {
  const Z = ZONES[k], rnd = mulberry(Z.i * 7777 + 3), FW = VW + 80;
  const bg = mk(VW, VH), b = bg.g;
  let gr = b.createLinearGradient(0, 0, 0, VH);
  gr.addColorStop(0, Z.bg2); gr.addColorStop(0.5, Z.bg1); gr.addColorStop(1, Z.bg2);
  b.fillStyle = gr; b.fillRect(0, 0, VW, VH);
  const rg = b.createRadialGradient(VW / 2, VH * 0.55, 10, VW / 2, VH * 0.55, VW * 0.6);
  rg.addColorStop(0, hexA(Z.edge, 0.12)); rg.addColorStop(1, 'rgba(0,0,0,0)');
  b.fillStyle = rg; b.fillRect(0, 0, VW, VH);
  const far = mk(FW, VH), f = far.g, mid = mk(FW, VH), m = mid.g;
  const farC = hexA(Z.far, 0.95), midC = hexA(Z.rock, 0.6);
  f.fillStyle = farC; f.strokeStyle = farC; m.fillStyle = midC; m.strokeStyle = midC;

  if (k === 'A') { // verbrannter Wald
    for (let i = 0; i < 11; i++) {
      const x = rnd() * FW, w = 10 + rnd() * 18, h = 260 + rnd() * 260;
      f.fillRect(x - w / 2, VH - h, w, h);
      f.lineWidth = 5; f.lineCap = 'round';
      for (let j = 0; j < 5; j++) {
        const by = VH - h + 30 + rnd() * h * 0.5, d = rnd() < 0.5 ? -1 : 1, len = 30 + rnd() * 70;
        f.beginPath(); f.moveTo(x, by); f.quadraticCurveTo(x + d * len * 0.6, by - 10, x + d * len, by - 30 - rnd() * 30); f.stroke();
      }
    }
    for (let i = 0; i < 40; i++) { f.fillStyle = hexA(Z.edge, 0.08 + rnd() * 0.1); circ(f, rnd() * FW, rnd() * VH, 1 + rnd() * 2); }
    m.fillStyle = midC;
    for (let i = 0; i < 6; i++) { const x = rnd() * FW, w = 18 + rnd() * 20, h = 50 + rnd() * 90; m.beginPath(); m.moveTo(x - w, VH); m.lineTo(x - w / 2, VH - h); m.lineTo(x + w / 3, VH - h + 10); m.lineTo(x + w, VH); m.fill(); }
  } else if (k === 'U') { // Zahnräder und Rohre
    const gear = (g, x, y, r, teeth) => {
      g.beginPath();
      for (let i = 0; i < teeth * 2; i++) {
        const a = i / (teeth * 2) * Math.PI * 2, rr = i % 2 ? r : r * 1.14;
        g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      g.closePath(); g.fill();
      g.save(); g.globalCompositeOperation = 'destination-out'; circ(g, x, y, r * 0.35); g.restore();
    };
    for (let i = 0; i < 9; i++) gear(f, rnd() * FW, rnd() * VH, 50 + rnd() * 110, 10 + Math.floor(rnd() * 8));
    f.fillStyle = hexA(Z.accent, 0.07);
    for (let i = 0; i < 6; i++) f.fillRect(0, rnd() * VH, FW, 3);
    m.fillStyle = midC;
    for (let i = 0; i < 5; i++) { const y = 60 + rnd() * 380; m.fillRect(0, y, FW, 10); for (let x = rnd() * 120; x < FW; x += 120 + rnd() * 80) m.fillRect(x, y - 4, 10, 18); }
    for (let i = 0; i < 4; i++) { const x = rnd() * FW; m.fillRect(x, 0, 12, VH); }
  } else if (k === 'N') { // Archiv mit Sternen
    for (let i = 0; i < 200; i++) { f.fillStyle = hexA('#ffffff', 0.08 + rnd() * 0.35); const s = rnd() < 0.1 ? 2 : 1; f.fillRect(rnd() * FW, rnd() * VH, s, s); }
    f.strokeStyle = hexA(Z.edge, 0.12); f.lineWidth = 1;
    for (let c = 0; c < 6; c++) { let x = rnd() * FW, y = rnd() * VH * 0.6; f.beginPath(); f.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (rnd() - 0.5) * 120; y += (rnd() - 0.3) * 70; f.lineTo(x, y); f.fillStyle = hexA('#ffffff', 0.5); f.fillRect(x - 1, y - 1, 3, 3); } f.stroke(); }
    f.fillStyle = farC;
    for (let x = 0; x < FW; x += 150 + rnd() * 60) { const h = 220 + rnd() * 180, w = 90; f.fillRect(x, VH - h, w, h); f.beginPath(); f.arc(x + w / 2, VH - h, w / 2, Math.PI, 0); f.fill();
      f.fillStyle = hexA(Z.rock2, 0.35); for (let s = VH - h + 30; s < VH - 20; s += 26) f.fillRect(x + 8, s, w - 16, 3); f.fillStyle = farC; }
    m.fillStyle = midC;
    for (let i = 0; i < 7; i++) { const x = rnd() * FW, y = 80 + rnd() * 300; for (let j = 0; j < 3 + rnd() * 4; j++) m.fillRect(x + (rnd() - 0.5) * 6, y - j * 7, 34, 6); }
  } else if (k === 'B') { // Glasblüten
    for (let i = 0; i < 12; i++) {
      const x = rnd() * FW, h = 200 + rnd() * 260;
      f.strokeStyle = farC; f.lineWidth = 6;
      f.beginPath(); f.moveTo(x, VH); f.quadraticCurveTo(x + (rnd() - 0.5) * 80, VH - h / 2, x + (rnd() - 0.5) * 40, VH - h); f.stroke();
      const bx = x, by = VH - h, s = 24 + rnd() * 26;
      f.fillStyle = hexA(Z.edge, 0.1 + rnd() * 0.08);
      f.beginPath(); f.moveTo(bx - s, by + s); f.quadraticCurveTo(bx - s * 0.8, by - s * 0.6, bx, by - s * 0.7); f.quadraticCurveTo(bx + s * 0.8, by - s * 0.6, bx + s, by + s); f.quadraticCurveTo(bx, by + s * 0.6, bx - s, by + s); f.fill();
    }
    m.fillStyle = midC;
    for (let i = 0; i < 14; i++) { const x = rnd() * FW, y = VH - rnd() * 60; m.beginPath(); m.ellipse(x, y, 30 + rnd() * 30, 8, (rnd() - 0.5) * 0.8, 0, Math.PI * 2); m.fill(); }
  } else if (k === 'C') { // Spiegelsee
    for (let i = 0; i < 18; i++) { const x = rnd() * FW, w = 20 + rnd() * 50, h = 60 + rnd() * 200; f.beginPath(); f.moveTo(x - w / 2, 0); f.lineTo(x, h); f.lineTo(x + w / 2, 0); f.fill(); }
    const wy = VH * 0.72;
    f.fillStyle = hexA(Z.far, 1); f.fillRect(0, wy, FW, VH - wy);
    for (let i = 0; i < 60; i++) { f.fillStyle = hexA(Z.edge, 0.05 + rnd() * 0.12); f.fillRect(rnd() * FW, wy + rnd() * (VH - wy), 20 + rnd() * 60, 1.5); }
    m.strokeStyle = midC; m.lineWidth = 2;
    for (let i = 0; i < 40; i++) { const x = rnd() * FW, h = 30 + rnd() * 60; m.beginPath(); m.moveTo(x, VH); m.quadraticCurveTo(x + 6, VH - h / 2, x + (rnd() - 0.5) * 16, VH - h); m.stroke(); }
  } else if (k === 'F') { // Frost
    for (let i = 0; i < 26; i++) { const x = rnd() * FW, w = 8 + rnd() * 26, h = 50 + rnd() * 220; f.beginPath(); f.moveTo(x - w / 2, 0); f.lineTo(x, h); f.lineTo(x + w / 2, 0); f.fill(); }
    for (let i = 0; i < 8; i++) { const x = rnd() * FW, w = 30 + rnd() * 40, h = 150 + rnd() * 250; f.beginPath(); f.moveTo(x - w / 2, VH); f.lineTo(x - w / 3, VH - h); f.lineTo(x, VH - h - 30); f.lineTo(x + w / 3, VH - h); f.lineTo(x + w / 2, VH); f.fill();
      f.strokeStyle = hexA(Z.accent, 0.1); f.lineWidth = 2; f.beginPath(); f.moveTo(x, VH - h - 30); f.lineTo(x + w / 3, VH - h); f.lineTo(x + w / 2, VH); f.stroke(); }
    m.fillStyle = midC;
    for (let i = 0; i < 10; i++) { const x = rnd() * FW, s = 10 + rnd() * 24; m.beginPath(); m.moveTo(x, VH - s * 2); m.lineTo(x + s, VH); m.lineTo(x - s, VH); m.fill(); }
  } else if (k === 'Y') { // Dünen und Ruinen
    for (let layer = 0; layer < 3; layer++) {
      f.fillStyle = hexA(Z.far, 0.5 + layer * 0.2);
      f.beginPath(); f.moveTo(0, VH);
      const base = VH * (0.55 + layer * 0.12), ph = rnd() * 6, fr = 0.004 + rnd() * 0.004;
      for (let x = 0; x <= FW; x += 10) f.lineTo(x, base + Math.sin(x * fr + ph) * 30 + Math.sin(x * fr * 2.7) * 12);
      f.lineTo(FW, VH); f.fill();
    }
    f.fillStyle = farC;
    for (let i = 0; i < 4; i++) { const x = rnd() * FW, h = 100 + rnd() * 140, w = 70 + rnd() * 50; f.fillRect(x, VH * 0.6 - h, 14, h); f.fillRect(x + w, VH * 0.6 - h * 0.7, 14, h * 0.7); f.beginPath(); f.arc(x + w / 2 + 7, VH * 0.6 - h * 0.7, w / 2 + 7, Math.PI, 0); f.lineWidth = 12; f.strokeStyle = farC; f.stroke(); }
    m.fillStyle = midC;
    for (let i = 0; i < 6; i++) { const x = rnd() * FW; m.fillRect(x, VH - 40 - rnd() * 60, 16, 120); }
  } else if (k === 'W') { // Wolkenhöhen
    for (let i = 0; i < 26; i++) { f.fillStyle = hexA('#ffffff', 0.05 + rnd() * 0.07); const x = rnd() * FW, y = rnd() * VH, s = 40 + rnd() * 90; for (let j = 0; j < 5; j++) circ(f, x + (rnd() - 0.5) * s, y + (rnd() - 0.5) * s * 0.3, s * (0.3 + rnd() * 0.3)); }
    f.fillStyle = farC;
    for (let i = 0; i < 6; i++) { const x = rnd() * FW, y = 120 + rnd() * 280, w = 60 + rnd() * 90; f.beginPath(); f.moveTo(x - w, y); f.lineTo(x + w, y); f.lineTo(x + w * 0.3, y + w * 0.9); f.lineTo(x - w * 0.2, y + w * 0.7); f.fill(); }
    m.fillStyle = hexA('#ffffff', 0.08);
    for (let i = 0; i < 10; i++) { const x = rnd() * FW, y = rnd() * VH; for (let j = 0; j < 4; j++) circ(m, x + j * 26, y + Math.sin(j) * 8, 22 + rnd() * 10); }
  } else if (k === 'M') { // Nebelmoor
    f.strokeStyle = farC; f.lineWidth = 3;
    for (let i = 0; i < 50; i++) { const x = rnd() * FW, h = 80 + rnd() * 220; f.beginPath(); f.moveTo(x, VH); f.quadraticCurveTo(x + (rnd() - 0.5) * 30, VH - h / 2, x + (rnd() - 0.5) * 40, VH - h); f.stroke(); }
    for (let i = 0; i < 8; i++) { const x = rnd() * FW, w = 14 + rnd() * 14, h = 200 + rnd() * 200; f.fillRect(x, VH - h, w, h); }
    for (let i = 0; i < 12; i++) { f.fillStyle = hexA(Z.edge, 0.04 + rnd() * 0.04); f.fillRect(0, rnd() * VH, FW, 30 + rnd() * 60); }
    m.fillStyle = midC;
    for (let i = 0; i < 8; i++) { const x = rnd() * FW; m.beginPath(); m.ellipse(x, VH - 6, 60 + rnd() * 60, 10, 0, 0, Math.PI * 2); m.fill(); }
  } else if (k === 'O') { // Obsidianfeste
    for (let i = 0; i < 14; i++) { const x = rnd() * FW, w = 20 + rnd() * 50, h = 160 + rnd() * 300; f.fillStyle = farC; f.beginPath(); f.moveTo(x - w / 2, VH); f.lineTo(x - w / 4, VH - h); f.lineTo(x + w / 4, VH - h - 20); f.lineTo(x + w / 2, VH); f.fill();
      f.strokeStyle = hexA(Z.edge, 0.18); f.lineWidth = 1.5; f.beginPath(); f.moveTo(x, VH - h * 0.8); f.lineTo(x + 4, VH - h * 0.5); f.lineTo(x - 3, VH - h * 0.2); f.stroke(); }
    const lava = f.createLinearGradient(0, VH - 70, 0, VH); lava.addColorStop(0, 'rgba(0,0,0,0)'); lava.addColorStop(1, hexA(Z.edge, 0.25));
    f.fillStyle = lava; f.fillRect(0, VH - 70, FW, 70);
    m.fillStyle = midC;
    for (let i = 0; i < 6; i++) { const x = rnd() * FW, h = 60 + rnd() * 120; m.fillRect(x, VH - h, 22, h); m.fillRect(x - 8, VH - h, 38, 8); }
  } else if (k === 'E') { // Echolabyrinth
    f.strokeStyle = farC; f.lineWidth = 10;
    for (let i = 0; i < 9; i++) { const x = rnd() * FW, y = rnd() * VH, s = 60 + rnd() * 120; f.strokeRect(x - s / 2, y - s / 2, s, s); }
    for (let x = 0; x < FW; x += 110) { f.fillStyle = farC; f.fillRect(x, 0, 18, VH); }
    f.fillStyle = hexA(Z.edge, 0.12);
    for (let i = 0; i < 30; i++) { const x = rnd() * FW, y = rnd() * VH; f.fillRect(x, y, 6, 2); f.fillRect(x + 2, y - 2, 2, 6); }
    m.strokeStyle = midC; m.lineWidth = 4;
    for (let i = 0; i < 6; i++) { const x = rnd() * FW, y = 100 + rnd() * 300; m.beginPath(); m.arc(x, y, 30 + rnd() * 40, Math.PI, 0); m.stroke(); }
  } else { // Herz der Tiefe
    f.strokeStyle = hexA(Z.edge, 0.07); f.lineWidth = 3;
    for (let r = 60; r < 520; r += 46) { f.beginPath(); f.arc(FW / 2, VH * 0.55, r, 0, Math.PI * 2); f.stroke(); }
    f.strokeStyle = hexA('#c0305a', 0.12); f.lineWidth = 4;
    for (let i = 0; i < 14; i++) { const a = rnd() * Math.PI * 2; f.beginPath(); f.moveTo(FW / 2, VH * 0.55); let x = FW / 2, y = VH * 0.55; for (let j = 0; j < 8; j++) { x += Math.cos(a + (rnd() - 0.5)) * 60; y += Math.sin(a + (rnd() - 0.5)) * 60; f.lineTo(x, y); } f.stroke(); }
    m.fillStyle = midC;
    for (let i = 0; i < 12; i++) { const x = rnd() * FW, y = rnd() * VH, s = 6 + rnd() * 14; m.beginPath(); m.moveTo(x, y - s); m.lineTo(x + s * 0.6, y); m.lineTo(x, y + s); m.lineTo(x - s * 0.6, y); m.fill(); }
  }
  // Nebel am Boden
  const fog = f.createLinearGradient(0, VH * 0.6, 0, VH);
  fog.addColorStop(0, 'rgba(0,0,0,0)'); fog.addColorStop(1, hexA(Z.edge, 0.07));
  f.fillStyle = fog; f.fillRect(0, 0, FW, VH);
  // Tiefenunschärfe für die ferne Ebene
  const farB = mk(FW, VH);
  farB.g.save(); farB.g.setTransform(1, 0, 0, 1, 0, 0); farB.g.filter = 'blur(' + (2.2 * RS) + 'px)'; farB.g.drawImage(far, 0, 0); farB.g.restore();
  // Lichtstrahlen
  b.save(); b.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) {
    const x = rnd() * VW, w = 40 + rnd() * 90, sk = 120 + rnd() * 160;
    const gr2 = b.createLinearGradient(0, 0, 0, VH); gr2.addColorStop(0, hexA(Z.accent, 0.07)); gr2.addColorStop(1, hexA(Z.accent, 0));
    b.fillStyle = gr2; b.beginPath(); b.moveTo(x, 0); b.lineTo(x + w, 0); b.lineTo(x + w + sk, VH); b.lineTo(x + sk, VH); b.fill();
  }
  b.restore();
  // Vordergrund-Silhouetten (unscharf, bewegen sich schneller)
  const fore = mk(FW + 80, VH), fg = fore.g;
  fg.fillStyle = hexA(Z.deep, 0.97);
  for (let i = 0; i < 7; i++) {
    const x = rnd() * (FW + 80), w = 60 + rnd() * 140, bottom = rnd() < 0.65;
    const y0 = bottom ? VH + 10 : -10, h = (bottom ? 50 : 34) + rnd() * 40;
    fg.beginPath(); fg.moveTo(x - w / 2, y0);
    for (let k = 0; k <= 8; k++) { const t = k / 8; fg.lineTo(x - w / 2 + w * t + (rnd() - 0.5) * 18, y0 + (bottom ? -1 : 1) * h * Math.sin(t * Math.PI) * (0.6 + rnd() * 0.5)); }
    fg.lineTo(x + w / 2, y0); fg.fill();
    if (k_fronds(k)) { fg.strokeStyle = hexA(Z.deep, 0.95); fg.lineWidth = 3; for (let j = 0; j < 4; j++) { const sx = x + (rnd() - 0.5) * w * 0.6; fg.beginPath(); fg.moveTo(sx, y0); fg.quadraticCurveTo(sx + (rnd() - 0.5) * 50, y0 + (bottom ? -1 : 1) * 50, sx + (rnd() - 0.5) * 80, y0 + (bottom ? -1 : 1) * (70 + rnd() * 50)); fg.stroke(); } }
  }
  const foreB = mk(FW + 80, VH);
  foreB.g.save(); foreB.g.setTransform(1, 0, 0, 1, 0, 0); foreB.g.filter = 'blur(' + (3 * RS) + 'px)'; foreB.g.drawImage(fore, 0, 0); foreB.g.restore();
  return { bg, far: farB, mid, fore: foreB };
}
function k_fronds(k) { return k === 'A' || k === 'B' || k === 'M' || k === 'C'; }

// ----- Raum-Cache (Felsen, Plattformen, Stacheln, Deko) -----
const cacheOrder = [];
const zoneTex = {};
function rockTexture(k) {
  if (zoneTex[k]) return zoneTex[k];
  const Z = ZONES[k], rnd = mulberry(ZONES[k].i * 313 + 9), S = 256;
  const t = mk(S, S), g = t.g;
  g.fillStyle = Z.rock; g.fillRect(0, 0, S, S);
  // weiche Flecken (wiederholt an den Rändern für nahtlose Kacheln)
  const blob = (x, y, r, c) => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); gr.addColorStop(0, c); gr.addColorStop(1, hexA(Z.rock, 0)); g.fillStyle = gr; g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2); } };
  for (let i = 0; i < 26; i++) blob(rnd() * S, rnd() * S, 18 + rnd() * 50, hexA(rnd() < 0.5 ? Z.rock2 : Z.deep, 0.22 + rnd() * 0.2));
  // Gesteinsschichten
  g.strokeStyle = hexA(Z.deep, 0.35); g.lineWidth = 1.2;
  for (let i = 0; i < 7; i++) { const y = rnd() * S; g.beginPath(); for (let x = -4; x <= S + 4; x += 8) g.lineTo(x, y + Math.sin(x * 0.05 + i) * 4); g.stroke(); }
  // Risse
  g.strokeStyle = hexA('#000000', 0.35); g.lineWidth = 0.9;
  for (let i = 0; i < 9; i++) { let x = rnd() * S, y = rnd() * S; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (rnd() - 0.5) * 26; y += rnd() * 16; g.lineTo(x, y); } g.stroke(); }
  // Körnung
  for (let i = 0; i < 700; i++) { g.fillStyle = rnd() < 0.5 ? hexA('#ffffff', 0.035) : hexA('#000000', 0.08); g.fillRect(rnd() * S, rnd() * S, 1 + rnd() * 1.5, 1 + rnd() * 1.5); }
  zoneTex[k] = t;
  return t;
}
function devCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function remapAlpha(c, lo, hi) {
  const g = c.getContext('2d'), id = g.getImageData(0, 0, c.width, c.height), d = id.data, k = 255 / (hi - lo);
  for (let i = 3; i < d.length; i += 4) { const a = d[i]; d[i] = a <= lo ? 0 : a >= hi ? 255 : (a - lo) * k; }
  g.putImageData(id, 0, 0);
}
function tinted(src, col, alpha) {
  const c = devCanvas(src.width, src.height), g = c.getContext('2d');
  g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.globalAlpha = alpha; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height);
  return c;
}
function shiftedDiff(src, dx, dy) {
  const c = devCanvas(src.width, src.height), g = c.getContext('2d');
  g.drawImage(src, 0, 0); g.globalCompositeOperation = 'destination-out'; g.drawImage(src, dx, dy);
  return c;
}
// Weiche, organische Felsformen statt eckiger Kacheln
function buildTerrain(rm, Z, rnd) {
  const ms = Math.min(RS, 2), W1 = Math.round(VW * ms), H1 = Math.round(VH * ms);
  const m = devCanvas(W1, H1), mg = m.getContext('2d');
  mg.setTransform(ms, 0, 0, ms, 0, 0); mg.fillStyle = '#000';
  const S = (x, y) => { if (x < 0 || x >= W || y < 0 || y >= H) return true; return rm.g[y][x] === '#'; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (rm.g[y][x] !== '#') continue;
    const ex = x === 0 ? 30 : 0, ey = y === 0 ? 30 : 0, ex2 = x === W - 1 ? 30 : 0, ey2 = y === H - 1 ? 30 : 0;
    mg.fillRect(x * T - 0.5 - ex, y * T - 0.5 - ey, T + 1 + ex + ex2, T + 1 + ey + ey2);
    // kleine Unebenheiten an freien Kanten
    if (!S(x, y - 1)) for (let k = 0; k < 2; k++) { mg.beginPath(); mg.arc(x * T + rnd() * T, y * T + 3, 2 + rnd() * 3, 0, Math.PI * 2); mg.fill(); }
    if (!S(x, y + 1) && rnd() < 0.35) { mg.beginPath(); mg.moveTo(x * T + 4, y * T + T - 2); mg.lineTo(x * T + 10, y * T + T + 4 + rnd() * 5); mg.lineTo(x * T + 16, y * T + T - 2); mg.fill(); }
    if (!S(x - 1, y) && rnd() < 0.5) { mg.beginPath(); mg.arc(x * T + 2, y * T + rnd() * T, 2 + rnd() * 2.5, 0, Math.PI * 2); mg.fill(); }
    if (!S(x + 1, y) && rnd() < 0.5) { mg.beginPath(); mg.arc(x * T + T - 2, y * T + rnd() * T, 2 + rnd() * 2.5, 0, Math.PI * 2); mg.fill(); }
  }
  const b = devCanvas(W1, H1), bgc = b.getContext('2d');
  bgc.filter = 'blur(' + (4.5 * ms) + 'px)'; bgc.drawImage(m, 0, 0); bgc.filter = 'none';
  remapAlpha(b, 104, 150);
  // Tiefe im Inneren
  const dpc = devCanvas(W1, H1), dg = dpc.getContext('2d');
  dg.filter = 'blur(' + (16 * ms) + 'px)'; dg.drawImage(b, 0, 0); dg.filter = 'none';
  remapAlpha(dpc, 150, 245);
  const deep = tinted(dpc, Z.deep, 0.92);
  const topRim = tinted(shiftedDiff(b, 0, 3 * ms), Z.rock2, 1);
  const topGlow = tinted(shiftedDiff(b, 0, 10 * ms), Z.rock2, 0.35);
  const botShade = tinted(shiftedDiff(b, 0, -6 * ms), '#000000', 0.5);
  const sideL = tinted(shiftedDiff(b, 2 * ms, 0), Z.rock2, 0.35);
  const sideR = tinted(shiftedDiff(b, -2 * ms, 0), '#000000', 0.3);
  const edgeLine = tinted(shiftedDiff(b, 0, 4.5 * ms), Z.edge, 0.4);
  const inkC = devCanvas(W1, H1), ig = inkC.getContext('2d'), dd = 1.7 * ms;
  for (const [dx, dy] of [[dd, 0], [-dd, 0], [0, dd], [0, -dd]]) ig.drawImage(shiftedDiff(b, dx, dy), 0, 0);
  const ink = tinted(inkC, '#07050b', 0.92);
  // zusammensetzen in voller Auflösung
  const t = mk(VW, VH), tg = t.g;
  tg.save(); tg.setTransform(1, 0, 0, 1, 0, 0); tg.imageSmoothingEnabled = true; tg.imageSmoothingQuality = 'high';
  const DW = t.width, DH = t.height;
  tg.drawImage(b, 0, 0, DW, DH);
  tg.globalCompositeOperation = 'source-in';
  tg.fillStyle = tg.createPattern(rockTexture(rm.z), 'repeat'); tg.fillRect(0, 0, DW, DH);
  tg.globalCompositeOperation = 'source-atop';
  for (const l of [deep, topGlow, sideL, sideR, botShade, topRim, edgeLine, ink]) tg.drawImage(l, 0, 0, DW, DH);
  tg.restore();
  return t;
}
function buildCache(rm) {
  const c = mk(VW, VH), g = c.g, Z = ZONES[rm.z];
  const rnd = mulberry(rm.rx * 31 + rm.ry * 977 + 5 + rm.zi * 13);
  const G2 = rm.g;
  rm.lights = [];
  const S = (x, y) => { if (x < 0 || x >= W || y < 0 || y >= H) return true; return G2[y][x] === '#'; };
  bgProps(g, rm, Z, rnd);
  g.drawImage(buildTerrain(rm, Z, mulberry(rm.rx * 17 + rm.ry * 131 + 3)), 0, 0, VW, VH);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (G2[y][x] !== '#') continue;
    if (!S(x, y - 1)) topDeco(g, x * T, y * T, Z, rnd, rm);
    if (!S(x, y + 1)) bottomDeco(g, x * T, y * T + T, Z, rnd, rm);
    // Schraffur wie mit Feder gezeichnet
    g.strokeStyle = 'rgba(7,5,11,0.32)'; g.lineWidth = 0.8; g.lineCap = 'round';
    if (!S(x, y - 1) && rnd() < 0.55) for (let k = 0; k < 2; k++) { const hx = x * T + 3 + rnd() * 14; g.beginPath(); g.moveTo(hx, y * T + 6 + rnd() * 2); g.lineTo(hx - 3 - rnd() * 2, y * T + 11 + rnd() * 4); g.stroke(); }
    if (!S(x - 1, y) && rnd() < 0.4) { const hy = y * T + 4 + rnd() * 12; g.beginPath(); g.moveTo(x * T + 5, hy); g.lineTo(x * T + 10 + rnd() * 3, hy + 2); g.stroke(); }
    if (!S(x + 1, y) && rnd() < 0.4) { const hy = y * T + 4 + rnd() * 12; g.beginPath(); g.moveTo(x * T + 15, hy); g.lineTo(x * T + 9 - rnd() * 3, hy + 2); g.stroke(); }
  }
  placeProps(g, rm, Z);
  for (let y = 0; y < H; y++) {
    let x = 0;
    while (x < W) {
      if (G2[y][x] === '=') { let x1 = x; while (x1 < W && G2[y][x1] === '=') x1++; drawPlat(g, x * T, y * T, (x1 - x) * T, Z, rnd, rm); x = x1; }
      else x++;
    }
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (G2[y][x] === '^') drawSpikes(g, x * T, y * T, Z, rnd);
  rm.cache = c;
  cacheOrder.push(rm);
  while (cacheOrder.length > 8) { const old = cacheOrder.shift(); if (old === rm || (typeof room !== 'undefined' && old === room)) { cacheOrder.push(old); if (cacheOrder.length <= 9) break; } else old.cache = null; }
}

// ----- Handplatzierte Requisiten -----
const ZONE_PROPS = {
  A: ['stump', 'sign', 'lamp'], U: ['gear', 'pipe', 'lamp'], N: ['shelf', 'lectern', 'lamp'], B: ['flower', 'arch', 'urn'],
  C: ['pier', 'statue', 'crystal'], F: ['statue', 'crystal', 'banner'], Y: ['bones', 'urn', 'pillar'], H: ['obelisk', 'banner', 'crystal'],
  W: ['banner', 'arch', 'statue'], M: ['stump', 'pier', 'lamp'], O: ['obelisk', 'cage', 'pipe'], E: ['arch', 'statue', 'obelisk']
};
const PROP_W = { stump: 3, sign: 2, lamp: 2, gear: 4, pipe: 3, shelf: 4, lectern: 2, flower: 3, arch: 5, pier: 3, statue: 3, crystal: 3, banner: 2, bones: 5, urn: 2, pillar: 3, obelisk: 3, cage: 3 };
function placeProps(g, rm, Z) {
  if (rm.id === 'echo' || rm.spc.boss !== undefined) return;
  const rnd = mulberry(rm.rx * 4111 + rm.ry * 977 + 77), kinds = ZONE_PROPS[rm.z] || ['statue'];
  const blocked = new Array(W).fill(false);
  const block = (a, b) => { for (let x = Math.max(0, a); x <= Math.min(W - 1, b); x++) blocked[x] = true; };
  block(0, 5); block(W - 6, W - 1);
  if (rm.spc.shrine) block(6, 14); if (rm.spc.npc) block(25, 34); if (rm.spc.lore) block(33, 40); if (rm.spc.charm !== undefined) block(9, 15);
  if (rm.ex.d) block(17, 30); if (rm.shaft) block(16, 31); if (rm.pit) block(20, W - 1);
  const want = 1 + Math.floor(rnd() * 2) + (rnd() < 0.3 ? 1 : 0);
  let placed = 0;
  for (let tries = 0; tries < 40 && placed < want; tries++) {
    const kind = kinds[Math.floor(rnd() * kinds.length)], w = PROP_W[kind], x0 = 6 + Math.floor(rnd() * (W - 12 - w));
    let ok = true; const gy = rm.gtop(x0);
    for (let x = x0 - 1; x <= x0 + w; x++) { if (blocked[x] || rm.gtop(x) !== gy) ok = false; const ty = gy / T - 1; if (rm.g[ty] && (rm.g[ty][x] === '^' || rm.g[ty][x] !== ' ')) ok = false; }
    if (!ok || gy < 200) continue;
    block(x0 - 2, x0 + w + 1);
    drawProp(g, kind, x0 * T + w * T / 2, gy, Z, rnd, rm);
    placed++;
  }
}
function pInk(g, fill, lw = 1.3) { g.fillStyle = fill; g.fill(); g.strokeStyle = '#07050b'; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); }
function pGrad(g, x, y, r, col) { const gr = g.createLinearGradient(x - r, y - r, x + r, y + r); gr.addColorStop(0, mixHex(col, '#ffffff', 0.18)); gr.addColorStop(1, mixHex(col, '#000000', 0.45)); return gr; }
function drawProp(g, kind, x, y, Z, rnd, rm) {
  const stone = mixHex(Z.rock2, '#8a8070', 0.25), wood = mixHex('#4a3626', Z.rock2, 0.3), metal = mixHex('#7a6a48', Z.rock2, 0.35);
  g.save();
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(x, y, PROP_W[kind] * 8, 3, 0, 0, Math.PI * 2); g.fill();
  switch (kind) {
    case 'stump': {
      g.beginPath(); g.moveTo(x - 22, y); g.quadraticCurveTo(x - 14, y - 4, x - 13, y - 26); g.lineTo(x - 9, y - 32); g.lineTo(x - 2, y - 27); g.lineTo(x + 4, y - 34); g.lineTo(x + 12, y - 26); g.quadraticCurveTo(x + 14, y - 6, x + 24, y); g.closePath(); pInk(g, pGrad(g, x, y - 16, 24, wood));
      g.strokeStyle = 'rgba(7,5,11,0.4)'; g.lineWidth = 0.9; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x - 8 + k * 5, y - 2); g.quadraticCurveTo(x - 9 + k * 5, y - 14, x - 7 + k * 5, y - 26); g.stroke(); }
      g.strokeStyle = '#07050b'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x + 8, y - 24); g.quadraticCurveTo(x + 18, y - 36, x + 30, y - 40); g.stroke();
      break;
    }
    case 'sign': {
      g.beginPath(); g.rect(x - 2, y - 34, 4, 34); pInk(g, wood, 1);
      g.save(); g.translate(x, y - 30); g.rotate(-0.08 + (rnd() - 0.5) * 0.1);
      g.beginPath(); g.moveTo(-16, -6); g.lineTo(12, -6); g.lineTo(18, 0); g.lineTo(12, 6); g.lineTo(-16, 6); g.closePath(); pInk(g, pGrad(g, 0, 0, 16, wood), 1.2);
      g.strokeStyle = hexA(Z.edge, 0.55); g.lineWidth = 1.2; g.beginPath(); g.moveTo(-10, 0); g.lineTo(6, 0); g.moveTo(2, -3); g.lineTo(6, 0); g.lineTo(2, 3); g.stroke();
      g.restore(); break;
    }
    case 'lamp': {
      g.beginPath(); g.rect(x - 1.8, y - 46, 3.6, 46); pInk(g, metal, 1);
      g.beginPath(); g.moveTo(x, y - 46); g.quadraticCurveTo(x + 10, y - 52, x + 14, y - 44); g.strokeStyle = '#07050b'; g.lineWidth = 2; g.stroke();
      g.beginPath(); g.moveTo(x + 9, y - 44); g.lineTo(x + 19, y - 44); g.lineTo(x + 17, y - 32); g.lineTo(x + 11, y - 32); g.closePath(); pInk(g, hexA('#ffd890', 0.85), 1.2);
      rm.lights.push({ x: x + 14, y: y - 38, r: 110, c: '#ffc070' });
      break;
    }
    case 'gear': {
      g.save(); g.translate(x, y - 14); g.rotate(rnd());
      g.beginPath(); for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, r = i % 2 ? 26 : 31; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); pInk(g, pGrad(g, 0, 0, 30, metal), 1.6);
      g.beginPath(); g.arc(0, 0, 9, 0, Math.PI * 2); pInk(g, mixHex(metal, '#000000', 0.5), 1.2);
      for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2); g.beginPath(); g.rect(-2, 9, 4, 14); pInk(g, metal, 0.8); g.restore(); }
      g.restore();
      g.fillStyle = Z.rock; g.fillRect(x - 34, y - 3, 68, 6);
      break;
    }
    case 'pipe': {
      g.beginPath(); g.moveTo(x - 24, y); g.lineTo(x - 24, y - 30); g.quadraticCurveTo(x - 24, y - 40, x - 14, y - 40); g.lineTo(x + 24, y - 40); g.lineTo(x + 24, y - 32); g.lineTo(x - 12, y - 32); g.quadraticCurveTo(x - 16, y - 32, x - 16, y - 28); g.lineTo(x - 16, y); g.closePath(); pInk(g, pGrad(g, x, y - 20, 24, metal), 1.4);
      g.beginPath(); g.arc(x + 4, y - 36, 6, 0, Math.PI * 2); pInk(g, '#8a2a20', 1); g.fillStyle = '#07050b'; g.fillRect(x + 1, y - 37, 6, 2);
      break;
    }
    case 'shelf': {
      g.beginPath(); g.rect(x - 30, y - 62, 60, 62); pInk(g, pGrad(g, x, y - 30, 32, wood), 1.6);
      for (let r = 0; r < 4; r++) {
        const sy = y - 58 + r * 15; g.fillStyle = '#07050b'; g.fillRect(x - 27, sy + 11, 54, 2);
        let bx = x - 26; while (bx < x + 22) { const bw = 3 + rnd() * 4, bh = 7 + rnd() * 4; g.fillStyle = ['#7a2a2a', '#2a4a7a', '#7a6a2a', '#3a6a4a', '#5a3a7a'][Math.floor(rnd() * 5)]; g.fillRect(bx, sy + 11 - bh, bw, bh); g.strokeStyle = 'rgba(7,5,11,0.6)'; g.lineWidth = 0.5; g.strokeRect(bx, sy + 11 - bh, bw, bh); bx += bw + 0.6; }
      }
      break;
    }
    case 'lectern': {
      g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x - 3, y - 22); g.lineTo(x + 3, y - 22); g.lineTo(x + 4, y); g.closePath(); pInk(g, wood, 1);
      g.beginPath(); g.moveTo(x - 14, y - 22); g.lineTo(x + 14, y - 28); g.lineTo(x + 14, y - 24); g.lineTo(x - 14, y - 18); g.closePath(); pInk(g, wood, 1.1);
      g.beginPath(); g.moveTo(x - 12, y - 23); g.quadraticCurveTo(x - 6, y - 28, x, y - 25); g.quadraticCurveTo(x + 6, y - 31, x + 12, y - 28); g.lineTo(x + 12, y - 27); g.lineTo(x - 12, y - 21); g.closePath(); pInk(g, '#efe4c8', 0.8);
      rm.lights.push({ x, y: y - 28, r: 50, c: '#fff0c0' });
      break;
    }
    case 'flower': {
      g.strokeStyle = '#07050b'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 8, y - 30, x + 4, y - 56); g.stroke();
      g.strokeStyle = mixHex(Z.accent, '#000000', 0.3); g.lineWidth = 1.6; g.stroke();
      g.save(); g.translate(x + 4, y - 56); g.rotate(0.4);
      g.beginPath(); g.moveTo(-12, 14); g.quadraticCurveTo(-14, -4, 0, -6); g.quadraticCurveTo(14, -4, 12, 14); g.quadraticCurveTo(6, 10, 0, 14); g.quadraticCurveTo(-6, 10, -12, 14); pInk(g, hexA(Z.edge, 0.7), 1.2);
      g.restore();
      rm.lights.push({ x: x + 8, y: y - 50, r: 70, c: Z.edge });
      break;
    }
    case 'arch': {
      g.beginPath(); g.moveTo(x - 40, y); g.lineTo(x - 40, y - 50); g.arc(x, y - 50, 40, Math.PI, 0); g.lineTo(x + 40, y); g.lineTo(x + 30, y); g.lineTo(x + 30, y - 50); g.arc(x, y - 50, 30, 0, Math.PI, true); g.lineTo(x - 30, y); g.closePath();
      pInk(g, pGrad(g, x, y - 50, 40, stone), 1.5);
      g.strokeStyle = 'rgba(7,5,11,0.4)'; g.lineWidth = 0.9; for (let k = 0; k < 7; k++) { const a = Math.PI + k * Math.PI / 6; g.beginPath(); g.moveTo(x + Math.cos(a) * 30, y - 50 + Math.sin(a) * 30); g.lineTo(x + Math.cos(a) * 40, y - 50 + Math.sin(a) * 40); g.stroke(); }
      if (rnd() < 0.5) { g.fillStyle = Z.rock; g.beginPath(); g.moveTo(x + 22, y - 82); g.lineTo(x + 42, y - 62); g.lineTo(x + 40, y - 40); g.lineTo(x + 30, y - 52); g.closePath(); g.fill(); }
      break;
    }
    case 'pier': {
      for (const px of [-18, 0, 18]) { g.beginPath(); g.rect(x + px - 3, y - 26 - (px === 0 ? 6 : 0), 6, 26 + (px === 0 ? 6 : 0)); pInk(g, pGrad(g, x + px, y - 14, 6, wood), 1); }
      g.beginPath(); g.rect(x - 24, y - 22, 48, 5); pInk(g, wood, 1);
      g.strokeStyle = 'rgba(200,180,140,0.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 18, y - 24); g.quadraticCurveTo(x - 9, y - 18, x, y - 30); g.stroke();
      break;
    }
    case 'statue': {
      g.beginPath(); g.rect(x - 16, y - 12, 32, 12); pInk(g, pGrad(g, x, y - 6, 16, stone), 1.2);
      g.beginPath(); g.moveTo(x - 11, y - 12); g.quadraticCurveTo(x - 14, y - 40, x - 6, y - 50); g.quadraticCurveTo(x - 14, y - 58, x - 10, y - 66); g.quadraticCurveTo(x - 2, y - 72, x + 6, y - 64); g.quadraticCurveTo(x + 8, y - 56, x + 4, y - 50); g.quadraticCurveTo(x + 13, y - 40, x + 11, y - 12); g.closePath();
      pInk(g, pGrad(g, x, y - 40, 18, stone), 1.4);
      g.fillStyle = 'rgba(7,5,11,0.65)'; g.beginPath(); g.ellipse(x - 1, y - 60, 4, 4.5, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(7,5,11,0.35)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x - 4, y - 46); g.lineTo(x - 2, y - 30); g.lineTo(x + 3, y - 20); g.stroke();
      if (rm.z === 'F') { g.fillStyle = '#eef8ff'; g.beginPath(); g.ellipse(x - 2, y - 68, 9, 3, 0, Math.PI, 0); g.fill(); }
      break;
    }
    case 'crystal': {
      for (const [ox, h, a] of [[-10, 30, -0.3], [2, 44, 0.05], [12, 24, 0.35]]) {
        g.save(); g.translate(x + ox, y); g.rotate(a);
        g.beginPath(); g.moveTo(-5, 0); g.lineTo(-5, -h * 0.75); g.lineTo(0, -h); g.lineTo(5, -h * 0.75); g.lineTo(5, 0); g.closePath();
        const cg = g.createLinearGradient(-5, 0, 5, 0); cg.addColorStop(0, hexA(Z.edge, 0.9)); cg.addColorStop(1, hexA(mixHex(Z.edge, '#000000', 0.5), 0.9)); pInk(g, cg, 1.1);
        g.restore();
      }
      rm.lights.push({ x, y: y - 24, r: 80, c: Z.edge });
      break;
    }
    case 'banner': {
      g.beginPath(); g.rect(x - 1.5, y - 60, 3, 60); pInk(g, metal, 0.8);
      g.beginPath(); g.moveTo(x + 1, y - 58); g.lineTo(x + 20, y - 56); g.lineTo(x + 18, y - 30); g.lineTo(x + 11, y - 36); g.lineTo(x + 3, y - 28); g.closePath(); pInk(g, pGrad(g, x + 10, y - 44, 14, mixHex(Z.edge, '#5a1a2a', 0.5)), 1.1);
      g.strokeStyle = hexA(Z.accent, 0.6); g.lineWidth = 1; g.beginPath(); g.arc(x + 11, y - 46, 4, 0, Math.PI * 2); g.stroke();
      break;
    }
    case 'bones': {
      g.strokeStyle = '#07050b'; g.lineWidth = 5; g.lineCap = 'round';
      for (let k = 0; k < 5; k++) { const bx = x - 36 + k * 16, h = 26 + Math.sin(k) * 10; g.beginPath(); g.moveTo(bx, y); g.quadraticCurveTo(bx + 10, y - h, bx + 22, y - h * 0.8); g.stroke(); }
      g.strokeStyle = '#e6dcc4'; g.lineWidth = 3;
      for (let k = 0; k < 5; k++) { const bx = x - 36 + k * 16, h = 26 + Math.sin(k) * 10; g.beginPath(); g.moveTo(bx, y); g.quadraticCurveTo(bx + 10, y - h, bx + 22, y - h * 0.8); g.stroke(); }
      g.beginPath(); g.ellipse(x + 36, y - 8, 12, 9, 0.2, 0, Math.PI * 2); pInk(g, '#e6dcc4', 1.3);
      g.fillStyle = '#07050b'; g.beginPath(); g.arc(x + 38, y - 10, 2.5, 0, Math.PI * 2); g.fill();
      break;
    }
    case 'urn': {
      g.beginPath(); g.moveTo(x - 6, y); g.quadraticCurveTo(x - 14, y - 12, x - 7, y - 24); g.lineTo(x - 5, y - 28); g.lineTo(x + 5, y - 28); g.lineTo(x + 7, y - 24); g.quadraticCurveTo(x + 14, y - 12, x + 6, y); g.closePath();
      pInk(g, pGrad(g, x, y - 14, 12, mixHex('#8a5a3a', Z.rock2, 0.35)), 1.2);
      g.strokeStyle = hexA(Z.edge, 0.5); g.lineWidth = 1; g.beginPath(); g.moveTo(x - 10, y - 14); g.lineTo(x + 10, y - 14); g.stroke();
      break;
    }
    case 'pillar': {
      const h = 40 + rnd() * 30;
      g.beginPath(); g.moveTo(x - 10, y); g.lineTo(x - 10, y - h); g.lineTo(x - 4, y - h - 6); g.lineTo(x + 2, y - h + 2); g.lineTo(x + 10, y - h - 3); g.lineTo(x + 10, y); g.closePath(); pInk(g, pGrad(g, x, y - h / 2, 14, stone), 1.4);
      g.strokeStyle = 'rgba(7,5,11,0.35)'; g.lineWidth = 0.8; for (let k = -6; k <= 6; k += 4) { g.beginPath(); g.moveTo(x + k, y - 2); g.lineTo(x + k, y - h + 4); g.stroke(); }
      g.fillStyle = hexA(Z.edge, 0.45); g.font = '9px serif'; g.fillText('ᚠ', x - 3, y - h / 2);
      break;
    }
    case 'obelisk': {
      g.beginPath(); g.moveTo(x - 10, y); g.lineTo(x - 7, y - 62); g.lineTo(x, y - 72); g.lineTo(x + 7, y - 62); g.lineTo(x + 10, y); g.closePath(); pInk(g, pGrad(g, x, y - 36, 14, mixHex(Z.rock, '#000000', 0.2)), 1.5);
      g.strokeStyle = hexA(Z.edge, 0.85); g.lineWidth = 1.3;
      for (let k = 0; k < 4; k++) { const ry = y - 54 + k * 12; g.beginPath(); g.moveTo(x - 3, ry); g.lineTo(x + 3, ry + 3); g.lineTo(x - 2, ry + 6); g.stroke(); }
      rm.lights.push({ x, y: y - 40, r: 70, c: Z.edge });
      break;
    }
    case 'cage': {
      g.strokeStyle = '#07050b'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y - 76); g.lineTo(x, y - 54); g.stroke();
      g.beginPath(); g.moveTo(x - 14, y - 10); g.lineTo(x - 14, y - 44); g.quadraticCurveTo(x, y - 58, x + 14, y - 44); g.lineTo(x + 14, y - 10); g.closePath(); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fill();
      g.strokeStyle = metal; g.lineWidth = 2; for (let k = -12; k <= 12; k += 6) { g.beginPath(); g.moveTo(x + k, y - 10); g.lineTo(x + k, y - 46 + Math.abs(k) * 0.3); g.stroke(); }
      g.strokeStyle = '#07050b'; g.lineWidth = 1.2; g.strokeRect(x - 15, y - 12, 30, 4);
      g.beginPath(); g.rect(x - 15, y - 12, 30, 12); pInk(g, metal, 1);
      break;
    }
  }
  g.restore();
}

function bgProps(g, rm, Z, rnd) {
  g.save();
  const n = 2 + Math.floor(rnd() * 3);
  for (let i = 0; i < n; i++) {
    const x = 60 + rnd() * (VW - 120);
    g.fillStyle = hexA(Z.rock2, 0.18); g.strokeStyle = hexA(Z.rock2, 0.22);
    switch (rm.z) {
      case 'A': { g.lineWidth = 3; g.beginPath(); g.moveTo(x, 40); g.bezierCurveTo(x + 20, 120, x - 20, 200, x + 10, 260 + rnd() * 100); g.stroke(); break; }
      case 'U': { g.lineWidth = 2; const y = 40 + rnd() * 200; g.beginPath(); g.moveTo(x, 40); g.lineTo(x, y); g.stroke(); g.fillStyle = hexA(Z.edge, 0.6); g.fillRect(x - 5, y, 10, 12); rm.lights.push({ x, y: y + 6, r: 90, c: Z.edge }); break; }
      case 'N': { g.fillRect(x - 30, 160 + rnd() * 120, 60, 300); g.fillStyle = hexA(Z.edge, 0.15); for (let s = 0; s < 6; s++) g.fillRect(x - 26, 180 + s * 34 + rnd() * 6, 52, 3); break; }
      case 'B': { g.lineWidth = 3; g.beginPath(); g.moveTo(x, VH); g.quadraticCurveTo(x + 30, 300, x - 10, 200 + rnd() * 80); g.stroke(); break; }
      case 'C': { g.fillStyle = hexA(Z.edge, 0.05); g.fillRect(0, 300 + rnd() * 160, VW, 2); break; }
      case 'F': { g.beginPath(); g.moveTo(x - 20, 40); g.lineTo(x, 120 + rnd() * 120); g.lineTo(x + 20, 40); g.fill(); break; }
      case 'Y': { g.fillRect(x - 12, 220 + rnd() * 100, 24, 300); g.fillRect(x - 20, 220, 40, 10); break; }
      default: { g.lineWidth = 2; g.beginPath(); g.arc(x, 200 + rnd() * 100, 40 + rnd() * 50, 0, Math.PI * 2); g.stroke(); }
    }
  }
  g.restore();
}

function topDeco(g, x, y, Z, rnd, rm) {
  switch (rm.z) {
    case 'A':
      g.fillStyle = hexA('#bdb1aa', 0.35); for (let k = 0; k < 3; k++) g.fillRect(x + rnd() * T, y - 1, 2 + rnd() * 3, 1.5);
      if (rnd() < 0.05) { g.fillStyle = Z.edge; circ(g, x + 10, y - 2, 2); rm.lights.push({ x: x + 10, y: y - 2, r: 46, c: Z.edge }); }
      break;
    case 'U':
      g.fillStyle = hexA(Z.edge, 0.6); g.fillRect(x, y, T, 1.5);
      if (rnd() < 0.3) { g.fillStyle = hexA(Z.edge, 0.5); circ(g, x + 4 + rnd() * 12, y + 7, 1.6); }
      if (rnd() < 0.04) { g.fillStyle = Z.accent; g.fillRect(x + 7, y - 7, 6, 7); rm.lights.push({ x: x + 10, y: y - 4, r: 60, c: Z.accent }); }
      break;
    case 'N':
      g.fillStyle = hexA(Z.edge, 0.5); g.fillRect(x, y, T, 1);
      if (rnd() < 0.05) { g.fillStyle = '#f2e6c8'; g.fillRect(x + 8, y - 8, 3, 8); g.fillStyle = '#ffd27a'; circ(g, x + 9.5, y - 10, 2); rm.lights.push({ x: x + 9.5, y: y - 10, r: 70, c: '#ffd27a' }); }
      break;
    case 'B':
      g.strokeStyle = hexA(Z.accent, 0.7); g.lineWidth = 1.2;
      for (let k = 0; k < 3; k++) { const gx = x + rnd() * T, h = 3 + rnd() * 6; g.beginPath(); g.moveTo(gx, y + 2); g.quadraticCurveTo(gx + (rnd() - 0.5) * 4, y - h / 2, gx + (rnd() - 0.5) * 5, y - h); g.stroke(); }
      if (rnd() < 0.07) { g.fillStyle = hexA(Z.edge, 0.85); g.beginPath(); g.moveTo(x + 6, y - 4); g.quadraticCurveTo(x + 10, y - 14, x + 14, y - 4); g.fill(); rm.lights.push({ x: x + 10, y: y - 8, r: 55, c: Z.edge }); }
      break;
    case 'C':
      g.fillStyle = hexA(Z.edge, 0.55); g.fillRect(x, y, T, 1);
      if (rnd() < 0.06) { g.fillStyle = Z.edge; circ(g, x + 10, y - 1, 2.5); rm.lights.push({ x: x + 10, y: y - 2, r: 50, c: Z.edge }); }
      break;
    case 'F':
      g.fillStyle = '#e8f4ff';
      for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(x + rnd() * T, y, 4 + rnd() * 5, 2.5 + rnd() * 2, 0, 0, Math.PI * 2); g.fill(); }
      break;
    case 'Y':
      g.fillStyle = hexA(Z.edge, 0.7);
      for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(x + rnd() * T, y, 5 + rnd() * 5, 2 + rnd() * 1.5, 0, 0, Math.PI * 2); g.fill(); }
      break;
    case 'W':
      g.fillStyle = 'rgba(255,255,255,0.85)';
      for (let k = 0; k < 3; k++) circ(g, x + rnd() * T, y, 3 + rnd() * 4);
      break;
    case 'M':
      g.strokeStyle = hexA(Z.edge, 0.6); g.lineWidth = 1;
      for (let k = 0; k < 2; k++) { const gx = x + rnd() * T, h = 6 + rnd() * 10; g.beginPath(); g.moveTo(gx, y + 1); g.lineTo(gx + (rnd() - 0.5) * 3, y - h); g.stroke(); }
      break;
    case 'O':
      g.fillStyle = hexA(Z.edge, 0.7); g.fillRect(x, y, T, 1);
      if (rnd() < 0.1) { g.strokeStyle = hexA(Z.edge, 0.8); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + 4, y + 2); g.lineTo(x + 9, y + 9); g.lineTo(x + 7, y + 15); g.stroke(); rm.lights.push({ x: x + 8, y: y + 8, r: 40, c: Z.edge }); }
      break;
    case 'E':
      g.fillStyle = hexA(Z.edge, 0.5); g.fillRect(x, y, T, 1);
      if (rnd() < 0.05) { g.fillStyle = Z.edge; g.fillRect(x + 8, y - 6, 4, 4); rm.lights.push({ x: x + 10, y: y - 4, r: 50, c: Z.edge }); }
      break;
    default:
      g.fillStyle = hexA(Z.edge, 0.55); g.fillRect(x, y, T, 1);
      if (rnd() < 0.2) { g.strokeStyle = hexA('#c0305a', 0.5); g.lineWidth = 1; g.beginPath(); g.moveTo(x, y + 4); g.lineTo(x + T, y + 8 + rnd() * 6); g.stroke(); }
      if (rnd() < 0.04) { g.fillStyle = Z.accent; circ(g, x + 10, y - 2, 2); rm.lights.push({ x: x + 10, y: y - 2, r: 60, c: Z.accent }); }
  }
}

function bottomDeco(g, x, y, Z, rnd, rm) {
  switch (rm.z) {
    case 'A': case 'B': case 'M':
      if (rnd() < 0.3) {
        g.strokeStyle = rm.z === 'A' ? hexA('#1e1714', 0.95) : hexA(rm.z === 'B' ? Z.accent : Z.edge, 0.35); g.lineWidth = 0.9 + rnd();
        const gx = x + rnd() * T, h = 10 + rnd() * 34, sw = (rnd() - 0.5) * 10;
        g.beginPath(); g.moveTo(gx, y - 2); g.bezierCurveTo(gx + sw, y + h * 0.35, gx - sw, y + h * 0.7, gx + sw * 0.5, y + h); g.stroke();
        if (rm.z === 'B' && rnd() < 0.4) { g.fillStyle = hexA(Z.edge, 0.7); circ(g, gx + sw * 0.5, y + h, 1.8); }
      }
      break;
    case 'F':
      g.fillStyle = hexA('#dff2ff', 0.85);
      if (rnd() < 0.6) { const gx = x + rnd() * 14, h = 4 + rnd() * 12; g.beginPath(); g.moveTo(gx, y); g.lineTo(gx + 3, y + h); g.lineTo(gx + 6, y); g.fill(); }
      break;
    case 'C': case 'U':
      if (rnd() < 0.15) { g.fillStyle = hexA(Z.edge, 0.5); g.beginPath(); g.ellipse(x + 10, y + 2, 1.5, 2.5, 0, 0, Math.PI * 2); g.fill(); }
      break;
    case 'Y':
      if (rnd() < 0.15) { g.fillStyle = hexA(Z.edge, 0.4); g.fillRect(x + 9, y, 1, 6 + rnd() * 10); }
      break;
    case 'N':
      if (rnd() < 0.06) { g.strokeStyle = hexA('#ffffff', 0.15); g.lineWidth = 0.8; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10, y + 10, x + 20, y); g.stroke(); }
      break;
    default:
      if (rnd() < 0.2) { g.strokeStyle = hexA('#c0305a', 0.45); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + rnd() * T, y); g.lineTo(x + rnd() * T, y + 6 + rnd() * 10); g.stroke(); }
  }
}

function drawPlat(g, x, y, w, Z, rnd, rm) {
  g.save();
  // Schatten
  const sh = g.createLinearGradient(0, y + 6, 0, y + 22); sh.addColorStop(0, 'rgba(0,0,0,0.45)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = sh; g.fillRect(x + 4, y + 6, w - 8, 16);
  // Körper mit abgerundeten Enden
  const body = g.createLinearGradient(0, y, 0, y + 10); body.addColorStop(0, Z.rock2); body.addColorStop(1, Z.rock);
  g.fillStyle = body;
  g.beginPath(); g.moveTo(x + 4, y); g.lineTo(x + w - 4, y); g.quadraticCurveTo(x + w, y, x + w, y + 4); g.lineTo(x + w - 6, y + 10); g.lineTo(x + 6, y + 10); g.lineTo(x, y + 4); g.quadraticCurveTo(x, y, x + 4, y); g.fill();
  g.fillStyle = hexA(Z.edge, 0.8); g.fillRect(x + 3, y, w - 6, 1.6);
  g.fillStyle = hexA('#ffffff', 0.08); g.fillRect(x + 3, y + 2, w - 6, 2);
  g.globalAlpha = 0.25; g.drawImage(rockTexture(rm.z), 0, 0, 40, 10, x, y + 3, w, 6); g.globalAlpha = 1;
  if (rm.z === 'U') { g.fillStyle = hexA(Z.edge, 0.7); for (let i = x + 7; i < x + w - 5; i += 13) circ(g, i, y + 5, 1.4);
    g.strokeStyle = hexA(Z.rock2, 0.8); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + 8, y); g.lineTo(x + 8, y - 40); g.moveTo(x + w - 8, y); g.lineTo(x + w - 8, y - 40); g.stroke(); }
  else if (rm.z === 'B' || rm.z === 'A' || rm.z === 'M') { g.strokeStyle = rm.z === 'B' ? hexA(Z.accent, 0.6) : hexA(rm.z === 'M' ? Z.edge : '#3a2e2a', 0.8); g.lineWidth = 1;
    g.globalAlpha = 0.6; for (let i = 0; i < w / 18; i++) { const gx = x + 6 + rnd() * (w - 12), h = 6 + rnd() * 16; g.beginPath(); g.moveTo(gx, y + 9); g.bezierCurveTo(gx + 3, y + 9 + h * 0.4, gx - 3, y + 9 + h * 0.7, gx + (rnd() - 0.5) * 4, y + 9 + h); g.stroke(); } g.globalAlpha = 1; }
  else if (rm.z === 'F' || rm.z === 'W') { g.fillStyle = '#eef8ff'; g.beginPath(); g.ellipse(x + w / 2, y, w / 2 - 2, 3, 0, Math.PI, 0); g.fill(); }
  else if (rm.z === 'C') { g.fillStyle = hexA(Z.edge, 0.12); g.fillRect(x, y + 14, w, 2); }
  g.restore();
}

function drawSpikes(g, x, y, Z, rnd) {
  const col = Z.accent;
  for (let i = 0; i < 3; i++) {
    const bx = x + 1 + i * 6, h = 10 + (rnd ? rnd() * 4 : 2), tip = bx + 3 + (rnd ? (rnd() - 0.5) * 2 : 0);
    const gr = g.createLinearGradient(0, y + T - h, 0, y + T); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, col); gr.addColorStop(1, hexA(Z.deep, 1));
    g.fillStyle = 'rgba(0,0,0,0.5)'; g.beginPath(); g.moveTo(bx - 0.8, y + T); g.lineTo(tip, y + T - h - 1); g.lineTo(bx + 6.8, y + T); g.fill();
    g.fillStyle = gr; g.beginPath(); g.moveTo(bx, y + T); g.lineTo(tip, y + T - h); g.lineTo(bx + 6, y + T); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(tip, y + T - h); g.lineTo(bx + 1.5, y + T); g.stroke();
  }
}

// ----- Bewegliche Kacheln: Risse, Ranken, Siegel -----
function computeLive(rm) {
  rm.live = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = rm.g[y][x]; if (c === 'X' || c === 'T' || c === 'D') rm.live.push([x, y, c]); }
}
function drawLiveTiles() {
  const Z = ZONES[room.z];
  for (const [x, y, c] of room.live) {
    if (room.g[y][x] !== c) continue;
    const px = x * T, py = y * T;
    if (c === 'X') {
      ctx.fillStyle = Z.rock2; ctx.fillRect(px, py, T, T);
      ctx.strokeStyle = hexA(Z.edge, 0.55 + Math.sin(time * 0.08) * 0.2); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(px + 3 + (x * 7 % 5), py); ctx.lineTo(px + 10, py + 8 + (y % 3)); ctx.lineTo(px + 6, py + 14); ctx.lineTo(px + 12, py + T); ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.strokeRect(px + 0.5, py + 0.5, T - 1, T - 1);
    } else if (c === 'T') {
      ctx.fillStyle = '#26080e'; ctx.fillRect(px, py, T, T);
      ctx.strokeStyle = '#6e1a28'; ctx.lineWidth = 3;
      const sw = Math.sin(time * 0.05 + y) * 2;
      ctx.beginPath(); ctx.moveTo(px, py + 4); ctx.bezierCurveTo(px + 8 + sw, py + 2, px + 12 - sw, py + 16, px + T, py + 12); ctx.stroke();
      ctx.fillStyle = '#ff8a7a';
      for (let i = 0; i < 3; i++) { const sx = px + 3 + i * 6, sy = py + 6 + ((x + i) % 3) * 4; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 2, sy - 5); ctx.lineTo(sx + 4, sy); ctx.fill(); }
    } else {
      ctx.fillStyle = '#2a2016'; ctx.fillRect(px, py, T, T);
      ctx.strokeStyle = hexA('#ffd27a', 0.25 + Math.sin(time * 0.05) * 0.1); ctx.lineWidth = 1;
      ctx.strokeRect(px + 2.5, py + 2.5, T - 5, T - 5);
    }
  }
  // Siegel-Fassungen
  if (room.seal) {
    let sx = 0, sy = 0, n = 0;
    for (const [x, y, c] of room.live) if (c === 'D' && room.g[y][x] === 'D') { sx += x * T + 10; sy += y * T + 10; n++; }
    if (n) {
      sx /= n; sy /= n;
      for (let i = 0; i < room.seal; i++) {
        const a = -Math.PI / 2 + i / room.seal * Math.PI * 2, r = room.g[H - 1] && n === 8 && sy > 480 ? 22 : 26;
        const cx = sx + Math.cos(a) * r, cy = sy + Math.sin(a) * r;
        ctx.fillStyle = i < G.cores ? '#ffd27a' : '#120c06';
        circ(ctx, cx, cy, 4);
        ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.stroke();
      }
    }
  }
}

// ----- Objekte -----
function drawObjects() {
  const Z = ZONES[room.z];
  for (const o of room.objs) {
    if (o.type === 'shrine') {
      const x = o.x, y = o.y;
      const sg = ctx.createLinearGradient(x - 20, y - 30, x + 20, y); sg.addColorStop(0, mixHex(Z.rock2, '#ffffff', 0.15)); sg.addColorStop(1, Z.deep);
      ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.ellipse(x, y, 26, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.moveTo(x - 22, y); ctx.lineTo(x - 18, y - 6); ctx.lineTo(x - 11, y - 8); ctx.lineTo(x - 9, y - 24); ctx.lineTo(x + 9, y - 24); ctx.lineTo(x + 11, y - 8); ctx.lineTo(x + 18, y - 6); ctx.lineTo(x + 22, y); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = hexA(Z.edge, 0.45); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - 9, y - 24); ctx.lineTo(x + 9, y - 24); ctx.stroke();
      ctx.strokeStyle = hexA('#ffcf7a', 0.35 + Math.sin(time * 0.05) * 0.15); ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(x, y - 15, 4.5, 0, Math.PI * 2); ctx.moveTo(x, y - 21); ctx.lineTo(x, y - 9); ctx.stroke();
      const bw = ctx.createLinearGradient(0, y - 32, 0, y - 24); bw.addColorStop(0, '#5a4630'); bw.addColorStop(1, '#1a120a');
      ctx.fillStyle = bw; ctx.beginPath(); ctx.moveTo(x - 15, y - 31); ctx.quadraticCurveTo(x, y - 20, x + 15, y - 31); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffcf7a'; ctx.fillRect(x - 15, y - 31.5, 30, 1.2);
      drawFlame(x, y - 31, 12 + Math.sin(time * 0.1) * 1.5, '#ffb050');
    } else if (o.type === 'lore') {
      const x = o.x, y = o.y;
      ctx.fillStyle = Z.rock2;
      ctx.beginPath(); ctx.moveTo(x - 11, y); ctx.lineTo(x - 11, y - 30); ctx.quadraticCurveTo(x, y - 44, x + 11, y - 30); ctx.lineTo(x + 11, y); ctx.fill();
      ctx.strokeStyle = hexA(Z.accent, 0.5 + Math.sin(time * 0.05) * 0.3); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(x, y - 24, 5, 0, Math.PI * 2); ctx.moveTo(x, y - 32); ctx.lineTo(x, y - 12); ctx.moveTo(x - 6, y - 16); ctx.lineTo(x + 6, y - 16); ctx.stroke();
    } else if (o.type === 'shard') {
      if (stateOf(room.id).s) continue;
      const bob = Math.sin(time * 0.06) * 4, sx = Math.cos(time * 0.05);
      ctx.save(); ctx.translate(o.x, o.y + bob); ctx.scale(Math.abs(sx) * 0.7 + 0.3, 1);
      ctx.globalCompositeOperation = 'lighter';
      const gg = ctx.createRadialGradient(0, 0, 0, 0, 0, 22); gg.addColorStop(0, 'rgba(255,190,110,0.7)'); gg.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.fillStyle = gg; ctx.fillRect(-22, -22, 44, 44);
      ctx.fillStyle = '#ffd9a0'; ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(6, 0); ctx.lineTo(0, 10); ctx.lineTo(-6, 0); ctx.fill();
      ctx.restore();
    } else if (o.type === 'shop' || o.type === 'carto') {
      const x = o.x, y = o.y, bob = Math.sin(time * 0.05) * 1;
      ctx.fillStyle = '#1a1620';
      if (o.type === 'shop') {
        ctx.fillStyle = '#5a4030'; ctx.fillRect(x - 22, y - 34 + bob, 18, 26);
        ctx.fillStyle = '#7a5838'; ctx.fillRect(x - 24, y - 38 + bob, 22, 6);
        ctx.strokeStyle = '#3a2a20'; ctx.lineWidth = 2; ctx.strokeRect(x - 21, y - 30 + bob, 16, 18);
      }
      ctx.fillStyle = o.type === 'shop' ? '#3a5060' : '#5a4a2a';
      ctx.beginPath(); ctx.moveTo(x - 12, y); ctx.quadraticCurveTo(x - 14, y - 22, x - 6, y - 30 + bob); ctx.lineTo(x + 6, y - 30 + bob); ctx.quadraticCurveTo(x + 14, y - 22, x + 12, y); ctx.fill();
      ctx.fillStyle = '#16141c'; circ(ctx, x, y - 36 + bob, 9);
      ctx.fillStyle = o.type === 'shop' ? '#9fe8ff' : '#ffe6a0'; ctx.fillRect(x - 4, y - 38 + bob, 2, 2.5); ctx.fillRect(x + 2, y - 38 + bob, 2, 2.5);
      if (o.type === 'shop') { ctx.strokeStyle = '#8a7a6a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + 12, y - 20); ctx.lineTo(x + 18, y - 34); ctx.stroke(); drawFlame(x + 19, y - 33, 5, '#9fe8ff'); }
      else { ctx.fillStyle = '#e8dcc0'; ctx.fillRect(x + 8, y - 24 + bob, 14, 10); ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 1; ctx.strokeRect(x + 8, y - 24 + bob, 14, 10); ctx.beginPath(); ctx.moveTo(x + 10, y - 20 + bob); ctx.lineTo(x + 18, y - 18 + bob); ctx.stroke(); }
    } else if (o.type === 'charm') {
      if (G.charms.includes(o.id)) continue;
      const bob = Math.sin(time * 0.06) * 4;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const gg = ctx.createRadialGradient(o.x, o.y + bob, 0, o.x, o.y + bob, 28); gg.addColorStop(0, 'rgba(255,230,180,0.6)'); gg.addColorStop(1, 'rgba(255,200,120,0)');
      ctx.fillStyle = gg; ctx.fillRect(o.x - 28, o.y + bob - 28, 56, 56); ctx.restore();
      charmIcon(o.id, o.x, o.y + bob, 11, true);
    } else if (o.type === 'urlicht') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const p = 1 + Math.sin(time * 0.05) * 0.08;
      for (let i = 0; i < 10; i++) {
        const a = time * 0.01 + i * Math.PI / 5;
        ctx.strokeStyle = 'rgba(255,240,200,0.15)'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(o.x + Math.cos(a) * 140, o.y + Math.sin(a) * 140); ctx.stroke();
      }
      const gg = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, 60 * p);
      gg.addColorStop(0, 'rgba(255,255,240,1)'); gg.addColorStop(0.3, 'rgba(255,220,150,0.8)'); gg.addColorStop(1, 'rgba(255,160,80,0)');
      ctx.fillStyle = gg; ctx.fillRect(o.x - 70, o.y - 70, 140, 140);
      ctx.restore();
    }
  }
}

function drawFlame(x, y, s, col) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const f = Math.sin(time * 0.4 + x) * s * 0.12;
  const gg = ctx.createRadialGradient(x, y - s * 0.4, 0, x, y - s * 0.4, s * 1.4);
  gg.addColorStop(0, 'rgba(255,245,210,1)'); gg.addColorStop(0.35, hexA(col, 0.9)); gg.addColorStop(1, hexA(col, 0));
  ctx.fillStyle = gg;
  ctx.beginPath(); ctx.moveTo(x - s * 0.5, y); ctx.quadraticCurveTo(x - s * 0.6, y - s * 0.8, x + f, y - s * 1.6); ctx.quadraticCurveTo(x + s * 0.6, y - s * 0.8, x + s * 0.5, y); ctx.quadraticCurveTo(x, y + s * 0.3, x - s * 0.5, y); ctx.fill();
  ctx.restore();
}

// ----- Partikel -----
let parts = [], amb = [], ghosts = [];
function burst(x, y, n, col, spd = 3, life = 30, size = 3, grav = 0.05) {
  for (let i = 0; i < n; i++) {
    const a = R() * Math.PI * 2, s = R() * spd;
    parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: life * (0.5 + R() * 0.5), max: life, size: size * (0.5 + R() * 0.7), col, grav });
  }
  if (parts.length > 900) parts.splice(0, parts.length - 900);
}
function updateParts() {
  for (const p of parts) { p.x += p.vx; p.y += p.vy; p.vy += p.grav; p.vx *= 0.97; p.life--; }
  parts = parts.filter(p => p.life > 0);
  for (const g of ghosts) g.life--;
  ghosts = ghosts.filter(g => g.life > 0);
}
function drawParts() {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const p of parts) {
    ctx.globalAlpha = clamp(p.life / p.max, 0, 1);
    ctx.fillStyle = p.col;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.restore();
}
function spawnAmb(z, init) {
  const Z = ZONES[z];
  const a = { x: R() * VW, y: R() * VH, life: 0, max: 300 + R() * 300, s: 1 + R() * 2, ph: R() * 6.28, col: Z.accent, vx: 0, vy: 0 };
  switch (z) {
    case 'A': if (R() < 0.6) { a.vx = (R() - 0.5) * 0.4; a.vy = 0.3 + R() * 0.4; a.col = '#9a8f8a'; a.ash = 1; } else { a.vx = (R() - 0.5) * 0.3; a.vy = -0.3 - R() * 0.5; a.col = Z.edge; } break;
    case 'U': a.vx = (R() - 0.5) * 0.3; a.vy = -0.2 - R() * 0.3; a.col = R() < 0.5 ? Z.edge : Z.accent; break;
    case 'N': a.tw = 1; a.col = '#ffffff'; a.vx = (R() - 0.5) * 0.05; a.vy = (R() - 0.5) * 0.05; break;
    case 'B': a.vx = 0.2 + R() * 0.3; a.vy = (R() - 0.5) * 0.2; a.col = R() < 0.5 ? Z.edge : Z.accent; a.petal = 1; break;
    case 'C': a.vx = 0; a.vy = -0.2 - R() * 0.3; a.col = Z.edge; break;
    case 'F': a.vx = (R() - 0.5) * 0.5; a.vy = 0.4 + R() * 0.6; a.col = '#ffffff'; a.snow = 1; break;
    case 'Y': a.vx = 0.8 + R() * 1.2; a.vy = (R() - 0.5) * 0.2; a.col = Z.edge; a.s = 1; break;
    case 'W': a.vx = 0.3 + R() * 0.5; a.vy = (R() - 0.5) * 0.1; a.col = '#ffffff'; a.s = 1 + R() * 3; break;
    case 'M': a.vx = (R() - 0.5) * 0.2; a.vy = -0.05; a.col = Z.edge; a.s = 2 + R() * 3; break;
    case 'O': a.vx = (R() - 0.5) * 0.4; a.vy = -0.5 - R() * 0.8; a.col = Z.edge; break;
    case 'E': a.tw = 1; a.col = Z.edge; a.vx = 0; a.vy = -0.05; break;
    default: a.vx = (R() - 0.5) * 0.15; a.vy = -0.1 - R() * 0.2; a.col = R() < 0.5 ? Z.edge : '#ff7aa8';
  }
  if (init) a.life = R() * a.max;
  amb.push(a);
}
function updateAmb(z) {
  while (amb.length < 60) spawnAmb(z, amb.length < 50 && time < 5);
  for (const a of amb) { a.x += a.vx + Math.sin(a.life * 0.02 + a.ph) * 0.2; a.y += a.vy; a.life++; }
  amb = amb.filter(a => a.life < a.max && a.x > -20 && a.x < VW + 20 && a.y > -20 && a.y < VH + 20);
}
function drawAmb() {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const a of amb) {
    let al = Math.sin(Math.PI * a.life / a.max) * 0.7;
    if (a.tw) al *= 0.4 + 0.6 * Math.abs(Math.sin(time * 0.05 + a.ph));
    ctx.globalAlpha = al; ctx.fillStyle = a.col;
    if (a.petal) { ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(a.life * 0.03); ctx.fillRect(-2, -1, 4, 2); ctx.restore(); }
    else ctx.fillRect(a.x, a.y, a.s, a.s);
  }
  ctx.restore();
}

// ----- Licht -----
let lightCv, lctx, vig;
function buildScreenFx() {
  lightCv = mk(VW, VH, Math.max(1, RS / 2)); lctx = lightCv.g;
  vig = mk(VW, VH, 1);
  const g = vig.g, r = g.createRadialGradient(VW / 2, VH / 2, VH * 0.35, VW / 2, VH / 2, VW * 0.66);
  r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, 'rgba(0,0,0,0.55)'); g.fillStyle = r; g.fillRect(0, 0, VW, VH);
}
let grainPat = null;
function buildGrain() {
  const S = Math.round(256 * RS), c = devCanvas(S, S), g = c.getContext('2d'), id = g.createImageData(S, S), d = id.data;
  for (let i = 0; i < d.length; i += 4) { const v = 128 + (Math.random() - 0.5) * 90; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
  g.putImageData(id, 0, 0);
  // feine Fasern wie Papier
  g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 1;
  for (let i = 0; i < 120; i++) { const x = Math.random() * S, y = Math.random() * S, a = Math.random() * Math.PI; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 8 * RS, y + Math.sin(a) * 8 * RS); g.stroke(); }
  grainPat = ctx.createPattern(c, 'repeat');
}
function drawGrain() {
  if (!grainPat) buildGrain();
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.09;
  ctx.fillStyle = grainPat; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.restore();
}
function onResChange() {
  grainPat = null;
  for (const k in zoneBgs) delete zoneBgs[k];
  for (const k in zoneTex) delete zoneTex[k];
  for (const rm of cacheOrder) rm.cache = null;
  cacheOrder.length = 0;
  if (typeof room !== 'undefined' && room) room.cache = null;
  buildScreenFx();
}

function drawLighting(extra) {
  const Z = ZONES[room.z], p = player;
  lctx.globalCompositeOperation = 'source-over';
  lctx.clearRect(0, 0, VW, VH);
  lctx.fillStyle = 'rgba(2,2,6,' + Z.dark + ')';
  lctx.fillRect(0, 0, VW, VH);
  lctx.globalCompositeOperation = 'destination-out';
  const Lt = (x, y, r, a) => {
    const g = lctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(0,0,0,' + a + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
    lctx.fillStyle = g; lctx.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const pcx = p.x + p.w / 2, pcy = p.y + 4;
  Lt(pcx, pcy, (has('farsight') ? 420 : 300) + Math.sin(time * 0.13) * 6, 1);
  for (const l of room.lights) Lt(l.x, l.y, l.r, 0.85);
  for (const o of room.objs) {
    if (o.type === 'shrine') Lt(o.x, o.y - 30, 190, 0.9);
    else if (o.type === 'lore') Lt(o.x, o.y - 24, 80, 0.6);
    else if (o.type === 'shard' && !stateOf(room.id).s) Lt(o.x, o.y, 90, 0.8);
    else if (o.type === 'urlicht') Lt(o.x, o.y, 420, 1);
    else if (o.type === 'shop' || o.type === 'carto') Lt(o.x, o.y - 30, 130, 0.8);
    else if (o.type === 'charm' && !G.charms.includes(o.id)) Lt(o.x, o.y, 90, 0.8);
  }
  for (const q of projs) if (!q.hostile) Lt(q.x, q.y, 120, 0.9); else Lt(q.x, q.y, 40, 0.5);
  if (boss && !boss.pending) Lt(boss.x + boss.w / 2, boss.y + boss.h / 2, 170, 0.75);
  for (const e of enemies) Lt(e.x + e.w / 2, e.y + e.h / 2, 46, 0.4);
  if (extra) extra(Lt);
  dI(lightCv, 0, 0);
  // farbiges Glühen
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const gg = ctx.createRadialGradient(pcx, pcy - 10, 0, pcx, pcy - 10, 120);
  gg.addColorStop(0, 'rgba(255,150,60,0.16)'); gg.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = gg; ctx.fillRect(pcx - 120, pcy - 130, 240, 240);
  for (const l of room.lights) {
    const g2 = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r * 0.6);
    g2.addColorStop(0, hexA(l.c, 0.16)); g2.addColorStop(1, hexA(l.c, 0));
    ctx.fillStyle = g2; ctx.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
  }
  ctx.restore();
  dI(vig, 0, 0);
}
