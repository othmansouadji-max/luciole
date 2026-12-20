// Textures générées par canvas (aucun fichier externe)
import * as THREE from 'three';

// Générateur pseudo-aléatoire déterministe
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function canvas(w, h = w) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

// Bruit grossier ajouté pixel par pixel (salissures, grain)
function noise(ctx, w, h, amount, seed = 1) {
  const r = rng(seed);
  const img = ctx.getImageData(0, 0, w, h); const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (r() - 0.5) * amount;
    d[i] += n; d[i + 1] += n; d[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
}

// Taches sombres (humidité, suie)
function stains(ctx, w, h, count, color, seed = 7, maxR = 0.25) {
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = r() * w, y = r() * h, rad = (0.05 + r() * maxR) * w;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
}

function toTex(c, repeat = true) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  t.anisotropy = 4;
  return t;
}

const makers = {
  stone() {
    const S = 256, [c, x] = canvas(S); const r = rng(3);
    x.fillStyle = '#3a3733'; x.fillRect(0, 0, S, S);
    const rows = 6, bh = S / rows;
    for (let j = 0; j < rows; j++) {
      const off = (j % 2) * 40; let i = -off;
      while (i < S) {
        const bw = 60 + r() * 40, v = 50 + r() * 30;
        x.fillStyle = `rgb(${v + 4},${v},${v - 4})`;
        x.fillRect(i + 2, j * bh + 2, bw - 4, bh - 4);
        i += bw;
      }
    }
    stains(x, S, S, 10, 'rgba(10,12,8,0.35)', 4);
    noise(x, S, S, 26, 5);
    return c;
  },
  marble() {
    const S = 256, [c, x] = canvas(S); const r = rng(11);
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
      x.fillStyle = (i + j) % 2 ? '#1c1a1a' : '#8a8478';
      x.fillRect(i * 128, j * 128, 128, 128);
    }
    x.strokeStyle = 'rgba(40,36,34,0.5)'; x.lineWidth = 1.5;
    for (let k = 0; k < 14; k++) {
      x.beginPath(); let px = r() * S, py = r() * S; x.moveTo(px, py);
      for (let s = 0; s < 8; s++) { px += (r() - 0.5) * 50; py += (r() - 0.5) * 50; x.lineTo(px, py); }
      x.stroke();
    }
    x.strokeStyle = '#0c0b0a'; x.lineWidth = 2; x.strokeRect(0, 0, 128, 128); x.strokeRect(128, 128, 128, 128);
    stains(x, S, S, 6, 'rgba(0,0,0,0.3)', 12);
    noise(x, S, S, 14, 13);
    return c;
  },
  parquet() {
    const S = 256, [c, x] = canvas(S); const r = rng(21);
    const n = 8, pw = S / n;
    for (let i = 0; i < n; i++) {
      let y = -r() * 120;
      while (y < S) {
        const len = 90 + r() * 90, v = r() * 25;
        x.fillStyle = `rgb(${70 + v},${44 + v * 0.6},${26 + v * 0.3})`;
        x.fillRect(i * pw + 1, y + 1, pw - 2, len - 2);
        x.strokeStyle = 'rgba(30,18,10,0.4)';
        for (let g = 0; g < 4; g++) { x.beginPath(); const gx = i * pw + 4 + r() * (pw - 8); x.moveTo(gx, y); x.lineTo(gx + (r() - 0.5) * 4, y + len); x.stroke(); }
        y += len;
      }
    }
    stains(x, S, S, 5, 'rgba(15,8,4,0.35)', 22);
    noise(x, S, S, 16, 23);
    return c;
  },
  wood() {
    const S = 128, [c, x] = canvas(S); const r = rng(31);
    x.fillStyle = '#4a2e1a'; x.fillRect(0, 0, S, S);
    for (let i = 0; i < 40; i++) {
      x.strokeStyle = `rgba(${20 + r() * 30},${12 + r() * 15},6,0.5)`;
      x.beginPath(); const y = r() * S; x.moveTo(0, y);
      x.bezierCurveTo(S / 3, y + (r() - 0.5) * 10, 2 * S / 3, y + (r() - 0.5) * 10, S, y); x.stroke();
    }
    noise(x, S, S, 14, 32);
    return c;
  },
  panel() {
    const S = 256, [c, x] = canvas(S);
    x.drawImage(makers.wood(), 0, 0, S, S);
    x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(0, 0, S, S);
    for (const [px, py, pw, ph] of [[16, 20, 100, 140], [140, 20, 100, 140], [16, 180, 224, 60]]) {
      x.strokeStyle = 'rgba(10,5,2,0.8)'; x.lineWidth = 5; x.strokeRect(px, py, pw, ph);
      x.strokeStyle = 'rgba(140,100,60,0.25)'; x.lineWidth = 2; x.strokeRect(px + 4, py + 4, pw - 8, ph - 8);
    }
    stains(x, S, S, 4, 'rgba(0,0,0,0.3)', 33);
    return c;
  },
  plaster() {
    const S = 256, [c, x] = canvas(S); const r = rng(41);
    x.fillStyle = '#6e675b'; x.fillRect(0, 0, S, S);
    stains(x, S, S, 14, 'rgba(40,34,24,0.35)', 42, 0.3);
    x.strokeStyle = 'rgba(30,26,20,0.6)'; x.lineWidth = 1;
    for (let k = 0; k < 6; k++) {
      x.beginPath(); let px = r() * S, py = r() * S; x.moveTo(px, py);
      for (let s = 0; s < 6; s++) { px += (r() - 0.5) * 40; py += (r() - 0.5) * 40; x.lineTo(px, py); }
      x.stroke();
    }
    noise(x, S, S, 18, 43);
    return c;
  },
  beams() {
    const S = 256, [c, x] = canvas(S);
    x.drawImage(makers.plaster(), 0, 0);
    const w = makers.wood();
    for (let i = 0; i < 2; i++) { x.drawImage(w, i * 128 + 40, 0, 48, S); x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(i * 128 + 84, 0, 6, S); }
    return c;
  },
  tiles() {
    const S = 256, [c, x] = canvas(S); const r = rng(51);
    x.fillStyle = '#2a1e16'; x.fillRect(0, 0, S, S);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const v = r() * 20; x.fillStyle = `rgb(${110 + v},${60 + v * 0.5},${40})`;
      x.fillRect(i * 64 + 2, j * 64 + 2, 60, 60);
    }
    stains(x, S, S, 8, 'rgba(10,6,2,0.4)', 52);
    noise(x, S, S, 20, 53);
    return c;
  },
  carpet() {
    const S = 256, [c, x] = canvas(S);
    x.fillStyle = '#4a1014'; x.fillRect(0, 0, S, S);
    x.strokeStyle = '#7a5a22'; x.lineWidth = 6; x.strokeRect(12, 12, S - 24, S - 24);
    x.fillStyle = 'rgba(120,80,30,0.35)';
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      x.beginPath(); x.ellipse(32 + i * 64, 32 + j * 64, 14, 22, 0, 0, Math.PI * 2); x.fill();
    }
    stains(x, S, S, 8, 'rgba(0,0,0,0.4)', 61);
    noise(x, S, S, 18, 62);
    return c;
  },
  charred() {
    const S = 256, [c, x] = canvas(S); const r = rng(71);
    x.fillStyle = '#141110'; x.fillRect(0, 0, S, S);
    for (let i = 0; i < 16; i++) {
      x.fillStyle = `rgb(${24 + r() * 14},${18 + r() * 8},${14})`; x.fillRect(i * 16, 0, 14, S);
    }
    x.strokeStyle = 'rgba(0,0,0,0.9)'; x.lineWidth = 2;
    for (let k = 0; k < 60; k++) { const px = r() * S, py = r() * S; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 14, py + 6 + r() * 10); x.stroke(); }
    stains(x, S, S, 10, 'rgba(70,50,30,0.25)', 72);
    noise(x, S, S, 22, 73);
    return c;
  },
  charredFloor() {
    const S = 256, [c, x] = canvas(S);
    x.drawImage(makers.parquet(), 0, 0);
    x.fillStyle = 'rgba(8,6,5,0.75)'; x.fillRect(0, 0, S, S);
    stains(x, S, S, 14, 'rgba(0,0,0,0.6)', 81, 0.3);
    stains(x, S, S, 6, 'rgba(90,80,70,0.25)', 82, 0.15);
    return c;
  },
  crypt() {
    const S = 256, [c, x] = canvas(S); const r = rng(91);
    x.fillStyle = '#1b1a18'; x.fillRect(0, 0, S, S);
    for (let j = 0; j < 8; j++) {
      const off = (j % 2) * 24;
      for (let i = -1; i < 6; i++) {
        const v = 34 + r() * 18; x.fillStyle = `rgb(${v},${v + 2},${v - 2})`;
        x.fillRect(i * 48 + off + 2, j * 32 + 2, 44, 28);
      }
    }
    stains(x, S, S, 10, 'rgba(20,40,16,0.35)', 92);
    noise(x, S, S, 24, 93);
    return c;
  },
  flag() {
    const S = 256, [c, x] = canvas(S); const r = rng(101);
    x.fillStyle = '#151413'; x.fillRect(0, 0, S, S);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const v = 46 + r() * 22; x.fillStyle = `rgb(${v},${v - 2},${v - 5})`;
      const jx = (r() - 0.5) * 6, jy = (r() - 0.5) * 6;
      x.fillRect(i * 64 + 3 + jx, j * 64 + 3 + jy, 58, 58);
    }
    stains(x, S, S, 8, 'rgba(0,0,0,0.4)', 102);
    noise(x, S, S, 22, 103);
    return c;
  },
};

// Papier peint damassé, teinte paramétrable
function wallpaper(base, motif, seed) {
  const S = 256, [c, x] = canvas(S);
  x.fillStyle = base; x.fillRect(0, 0, S, S);
  x.fillStyle = motif;
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
    const cx = i * 96 + (j % 2) * 48, cy = j * 96;
    x.beginPath(); x.moveTo(cx, cy - 30);
    x.bezierCurveTo(cx + 26, cy - 12, cx + 20, cy + 18, cx, cy + 34);
    x.bezierCurveTo(cx - 20, cy + 18, cx - 26, cy - 12, cx, cy - 30); x.fill();
  }
  x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(0, S - 40, S, 40); // lambris bas
  stains(x, S, S, 9, 'rgba(25,18,8,0.45)', seed, 0.3);
  noise(x, S, S, 16, seed + 1);
  return c;
}

const cache = {};
export function tex(name) {
  if (cache[name]) return cache[name];
  let c;
  if (name === 'wallpaperRed') c = wallpaper('#5a2020', 'rgba(120,60,36,0.5)', 111);
  else if (name === 'wallpaperGreen') c = wallpaper('#2e4232', 'rgba(90,110,60,0.45)', 121);
  else if (name === 'wallpaperRose') c = wallpaper('#5a3a3a', 'rgba(140,100,90,0.4)', 131);
  else c = makers[name]();
  return (cache[name] = toTex(c));
}

// ---------- Portraits et dessins ----------
// Portrait peint : silhouette sur fond sombre + plaque nominative
export function portraitTex(name, dates, hue = 30, child = false, woman = false) {
  const [c, x] = canvas(192, 256);
  const g = x.createRadialGradient(96, 100, 10, 96, 110, 150);
  g.addColorStop(0, `hsl(${hue},25%,22%)`); g.addColorStop(1, `hsl(${hue},20%,5%)`);
  x.fillStyle = g; x.fillRect(0, 0, 192, 256);
  // buste
  x.fillStyle = woman ? '#2a1418' : '#16120f';
  x.beginPath(); x.ellipse(96, 232, child ? 48 : 70, 70, 0, Math.PI, 0); x.fill();
  if (woman) { x.beginPath(); x.moveTo(40, 256); x.lineTo(96, 150); x.lineTo(152, 256); x.fill(); }
  // visage
  x.fillStyle = '#b8a08a';
  x.beginPath(); x.ellipse(96, child ? 120 : 108, child ? 26 : 30, child ? 32 : 40, 0, 0, Math.PI * 2); x.fill();
  // cheveux
  x.fillStyle = woman ? '#1a0e08' : child ? '#5a3a1a' : '#2a2a28';
  x.beginPath(); x.ellipse(96, child ? 100 : 84, child ? 30 : 34, child ? 18 : 22, 0, Math.PI, 0); x.fill();
  if (woman) { x.fillRect(62, 84, 10, 70); x.fillRect(120, 84, 10, 70); }
  if (!woman && !child) { x.fillStyle = '#3a3634'; x.fillRect(80, 128, 32, 10); } // moustache
  // yeux
  x.fillStyle = '#100a08';
  const ey = child ? 118 : 104;
  x.fillRect(82, ey, 8, 4); x.fillRect(102, ey, 8, 4);
  // vernis craquelé
  x.globalAlpha = 0.25; x.drawImage(makers.plaster(), 0, 0, 192, 256); x.globalAlpha = 1;
  // plaque
  x.fillStyle = '#6a5528'; x.fillRect(46, 222, 100, 30);
  x.fillStyle = '#1a1206'; x.font = 'bold 13px serif'; x.textAlign = 'center';
  x.fillText(name, 96, 236); x.font = '10px serif'; x.fillText(dates, 96, 248);
  return toTex(c, false);
}

// Dessin d'enfant (craie grasse)
export function drawingTex(kind) {
  const [c, x] = canvas(128, 96);
  x.fillStyle = '#d8cfb4'; x.fillRect(0, 0, 128, 96);
  x.lineWidth = 3; x.lineCap = 'round';
  if (kind === 0) { // maman et moi
    x.strokeStyle = '#a02020'; x.beginPath(); x.moveTo(40, 80); x.lineTo(50, 40); x.lineTo(60, 80); x.closePath(); x.stroke();
    x.beginPath(); x.arc(50, 32, 8, 0, 7); x.stroke();
    x.strokeStyle = '#2040a0'; x.beginPath(); x.moveTo(80, 82); x.lineTo(84, 60); x.lineTo(88, 82); x.stroke();
    x.beginPath(); x.arc(84, 54, 6, 0, 7); x.stroke();
    x.strokeStyle = '#d0a020'; x.beginPath(); x.arc(110, 16, 9, 0, 7); x.stroke();
  } else if (kind === 1) { // le chandelier
    x.strokeStyle = '#303030'; x.beginPath(); x.moveTo(64, 0); x.lineTo(64, 30); x.moveTo(30, 40); x.lineTo(98, 40); x.stroke();
    x.strokeStyle = '#e08010';
    for (const px of [30, 52, 76, 98]) { x.beginPath(); x.moveTo(px, 40); x.lineTo(px - 4, 28); x.lineTo(px + 4, 28); x.closePath(); x.stroke(); }
    x.strokeStyle = '#c02010'; x.beginPath(); x.moveTo(20, 90); x.quadraticCurveTo(64, 50, 108, 90); x.stroke();
  } else { // maison et soleil noir
    x.strokeStyle = '#402020'; x.strokeRect(34, 44, 60, 40);
    x.beginPath(); x.moveTo(30, 44); x.lineTo(64, 16); x.lineTo(98, 44); x.stroke();
    x.fillStyle = '#101010'; x.beginPath(); x.arc(108, 18, 9, 0, 7); x.fill();
  }
  noise(x, 128, 96, 18, 140 + kind);
  return toTex(c, false);
}

// Vitrail (chapelle)
export function stainedGlassTex() {
  const [c, x] = canvas(64, 128); const r = rng(150);
  const cols = ['#5a1020', '#10305a', '#5a4a10', '#204a20', '#3a1a5a'];
  for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { x.fillStyle = cols[Math.floor(r() * cols.length)]; x.fillRect(i * 16, j * 16, 16, 16); }
  x.strokeStyle = '#050505'; x.lineWidth = 2;
  for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 16, 0); x.lineTo(i * 16, 128); x.stroke(); }
  for (let j = 0; j <= 8; j++) { x.beginPath(); x.moveTo(0, j * 16); x.lineTo(64, j * 16); x.stroke(); }
  return toTex(c, false);
}

// Fenêtre nocturne (lune derrière des carreaux)
export function windowTex() {
  const [c, x] = canvas(64, 128);
  const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#22304a'); g.addColorStop(1, '#0a0e18');
  x.fillStyle = g; x.fillRect(0, 0, 64, 128);
  x.fillStyle = 'rgba(200,215,255,0.8)'; x.beginPath(); x.arc(44, 30, 8, 0, 7); x.fill();
  x.strokeStyle = '#080604'; x.lineWidth = 4;
  x.strokeRect(0, 0, 64, 128); x.beginPath(); x.moveTo(32, 0); x.lineTo(32, 128); x.moveTo(0, 64); x.lineTo(64, 64); x.stroke();
  return toTex(c, false);
}

// Texture d'étiquette (gravure sur tombe, plaque)
export function labelTex(text, w = 256, h = 64, bg = '#2a2824', fg = '#b8ad90') {
  const [c, x] = canvas(w, h);
  x.fillStyle = bg; x.fillRect(0, 0, w, h);
  x.fillStyle = fg; x.font = `bold ${Math.floor(h * 0.42)}px serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(text, w / 2, h / 2);
  noise(x, w, h, 20, text.length * 7);
  return toTex(c, false);
}

// Petite texture douce pour les flammes / particules
export function glowTex() {
  if (cache.__glow) return cache.__glow;
  const [c, x] = canvas(64);
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  return (cache.__glow = t);
}
