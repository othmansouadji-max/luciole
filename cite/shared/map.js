// Carte de la ville, générée de façon déterministe (même résultat sur client et serveur).
export const MAP_N = 8;          // blocs par côté
export const BLOCK = 64;         // taille d'un bloc
export const ROAD = 16;          // largeur des routes
export const CELL = BLOCK + ROAD;
export const HALF = (MAP_N * CELL + ROAD) / 2;   // 328 : bord extérieur des routes périphériques
export const WORLD = 430;        // limite du monde (mur)
export const SIDEWALK = 4;
export const CURB = 0.2;

export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BUILDING_COLORS = ['#e8d5b7', '#c9ada7', '#9a8c98', '#f2cc8f', '#81b29a', '#e07a5f', '#a8dadc', '#cdb4db', '#b8c0ff', '#ffd6a5', '#d4a373', '#8ecae6', '#bde0fe', '#f4a261'];

const SPECIAL = {
  '1,1': 'garage', '2,1': 'hospital', '5,2': 'park', '2,5': 'park', '4,3': 'bank',
  '6,5': 'jewelry', '1,6': 'store', '6,1': 'store', '3,5': 'store', '0,3': 'park',
};

export function buildMap(seed = 20261221) {
  const rnd = mulberry32(seed);
  const roads = [];
  for (let k = 0; k <= MAP_N; k++) roads.push(-HALF + ROAD / 2 + k * CELL);

  const blocks = [], obstacles = [], heists = [], pickups = [], spawns = [], trees = [], lamps = [], props = [];
  let garage = null, hospital = null;

  const addB = (x0, z0, x1, z1, h, color, kind = 'building', extra = {}) => {
    const b = { x0, z0, x1, z1, h, color, kind, ...extra };
    obstacles.push(b); return b;
  };

  for (let i = 0; i < MAP_N; i++) for (let j = 0; j < MAP_N; j++) {
    const x0 = roads[i] + ROAD / 2, z0 = roads[j] + ROAD / 2, x1 = x0 + BLOCK, z1 = z0 + BLOCK;
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const type = SPECIAL[`${i},${j}`] || 'city';
    blocks.push({ i, j, x0, z0, x1, z1, type });
    const ix0 = x0 + SIDEWALK, iz0 = z0 + SIDEWALK, ix1 = x1 - SIDEWALK, iz1 = z1 - SIDEWALK;
    const dCenter = Math.hypot(cx, cz);
    const tall = Math.max(0, 1 - dCenter / 260);

    // lampadaires aux coins
    lamps.push([x0 + 1.2, z0 + 1.2], [x1 - 1.2, z0 + 1.2], [x0 + 1.2, z1 - 1.2], [x1 - 1.2, z1 - 1.2]);

    const cityLots = (lx0, lz0, lx1, lz1) => {
      const r = rnd();
      const lots = [];
      if (r < 0.25) lots.push([lx0, lz0, lx1, lz1]);
      else if (r < 0.55) {
        if (lx1 - lx0 > lz1 - lz0 || rnd() < 0.5) { const m = (lx0 + lx1) / 2; lots.push([lx0, lz0, m - 1.5, lz1], [m + 1.5, lz0, lx1, lz1]); }
        else { const m = (lz0 + lz1) / 2; lots.push([lx0, lz0, lx1, m - 1.5], [lx0, m + 1.5, lx1, lz1]); }
      } else {
        const mx = (lx0 + lx1) / 2, mz = (lz0 + lz1) / 2;
        lots.push([lx0, lz0, mx - 1.5, mz - 1.5], [mx + 1.5, lz0, lx1, mz - 1.5], [lx0, mz + 1.5, mx - 1.5, lz1], [mx + 1.5, mz + 1.5, lx1, lz1]);
      }
      for (const [a, b, c, d] of lots) {
        if (rnd() < 0.1 && lots.length > 1) { props.push({ kind: 'parking', x0: a, z0: b, x1: c, z1: d }); continue; }
        const inset = rnd() * 2;
        const h = 8 + rnd() * 18 + tall * (20 + rnd() * 55);
        addB(a + inset, b + inset, c - inset, d - inset, Math.round(h), BUILDING_COLORS[(rnd() * BUILDING_COLORS.length) | 0]);
      }
    };

    if (type === 'city') cityLots(ix0, iz0, ix1, iz1);
    else if (type === 'park') {
      for (let k = 0; k < 16; k++) {
        const tx = ix0 + 3 + rnd() * (ix1 - ix0 - 6), tz = iz0 + 3 + rnd() * (iz1 - iz0 - 6);
        const s = 0.8 + rnd() * 0.7;
        trees.push({ x: tx, z: tz, s, kind: rnd() < 0.4 ? 'pine' : 'round' });
        addB(tx - 0.4, tz - 0.4, tx + 0.4, tz + 0.4, 4, '#6b4f2a', 'tree');
      }
      props.push({ kind: 'grass', x0: ix0, z0: iz0, x1: ix1, z1: iz1 });
      props.push({ kind: 'fountain', x: cx, z: cz });
      addB(cx - 2.5, cz - 2.5, cx + 2.5, cz + 2.5, 1.2, '#b0b8c0', 'fountain');
    } else if (type === 'garage') {
      addB(ix0, iz0, ix1, iz0 + 18, 9, '#5c677d', 'garage');
      garage = { x: cx, z: cz + 6, slots: [] };
      // voitures exposées en deux rangées, face au sud
      for (let k = 0; k < 8; k++) {
        const row = k < 4 ? 0 : 1, col = k % 4;
        garage.slots.push({ x: ix0 + 7 + col * 14, z: iz0 + 26 + row * 14, yaw: 0, v: k });
      }
      props.push({ kind: 'asphalt', x0: ix0, z0: iz0 + 18, x1: ix1, z1: iz1 });
      spawns.push([cx - 8, z1 - 1.5], [cx + 8, z1 - 1.5], [x0 + 1.5, cz + 10], [x1 - 1.5, cz + 10]);
    } else if (type === 'hospital') {
      hospital = addB(cx - 20, iz0, cx + 20, iz0 + 28, 22, '#f8f9fa', 'hospital');
      props.push({ kind: 'asphalt', x0: ix0, z0: iz0 + 28, x1: ix1, z1: iz1 });
      spawns.push([cx - 10, iz0 + 32], [cx, iz0 + 32], [cx + 10, iz0 + 32], [cx - 5, iz0 + 36], [cx + 5, iz0 + 36]);
    } else if (type === 'bank') {
      addB(cx - 20, iz0 + 2, cx + 20, iz1 - 14, 30, '#d9d4c7', 'bank');
      for (let k = 0; k < 6; k++) props.push({ kind: 'column', x: cx - 17 + k * 6.8, z: iz1 - 12 });
      props.push({ kind: 'plaza', x0: ix0, z0: iz1 - 14, x1: ix1, z1: iz1 });
      heists.push({ id: heists.length, kind: 'bank', name: 'Banque Centrale', x: cx, z: iz1 - 8, reward: 32000, duration: 40, wanted: 4, cooldown: 150 });
    } else if (type === 'jewelry' || type === 'store') {
      const jw = type === 'jewelry';
      const w = jw ? 26 : 20, d = jw ? 16 : 13;
      addB(cx - w / 2, iz1 - d - 4, cx + w / 2, iz1 - 4, jw ? 8 : 5.5, jw ? '#3d405b' : '#f4f1de', type, { awning: jw ? '#e9c46a' : '#2a9d8f' });
      cityLots(ix0, iz0, ix1, iz1 - d - 9);
      const names = ['Supérette du Port', 'Épicerie Nuit', 'Mini-Market 24/7'];
      heists.push(jw
        ? { id: heists.length, kind: 'jewelry', name: 'Bijouterie Diamant', x: cx, z: iz1 - 1, reward: 14000, duration: 25, wanted: 3, cooldown: 120 }
        : { id: heists.length, kind: 'store', name: names[heists.filter(h => h.kind === 'store').length % 3], x: cx, z: iz1 - 1, reward: 4500, duration: 14, wanted: 2, cooldown: 90 });
    }
  }

  // arbres décoratifs à l'extérieur de la ville
  for (let k = 0; k < 90; k++) {
    const a = rnd() * Math.PI * 2, r = HALF + 14 + rnd() * (WORLD - HALF - 22);
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.abs(x) < HALF + 10 && Math.abs(z) < HALF + 10) continue;
    if (Math.abs(x) > WORLD - 6 || Math.abs(z) > WORLD - 6) continue;
    trees.push({ x, z, s: 1 + rnd() * 0.8, kind: rnd() < 0.5 ? 'pine' : 'round' });
    addB(x - 0.45, z - 0.45, x + 0.45, z + 0.45, 4, '#6b4f2a', 'tree');
  }

  // objets à ramasser (santé, gilet, billets) sur les trottoirs
  const pkTypes = ['health', 'armor', 'cash'];
  let pid = 0;
  for (const b of blocks) {
    if ((b.i + b.j * 3) % 4 !== 0) continue;
    const corner = pid % 4;
    const px = corner % 2 ? b.x1 - 2.2 : b.x0 + 2.2;
    const pz = corner < 2 ? b.z0 + (b.z1 - b.z0) / 2 : b.z1 - 2.2;
    pickups.push({ id: pid, kind: pkTypes[pid % 3], x: px, z: pz });
    pid++;
  }

  // grille de recherche spatiale
  const grid = new Map();
  const cellOf = v => Math.floor((v + WORLD) / CELL);
  for (const o of obstacles) {
    for (let gx = cellOf(o.x0); gx <= cellOf(o.x1); gx++) for (let gz = cellOf(o.z0); gz <= cellOf(o.z1); gz++) {
      const k = gx * 1000 + gz;
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push(o);
    }
  }

  return { roads, blocks, obstacles, heists, pickups, spawns, trees, lamps, props, garage, hospital, grid, cellOf };
}

// Obstacles proches d'un point (rayon r)
export function nearObstacles(map, x, z, r = 4) {
  const out = [];
  const a = map.cellOf(x - r), b = map.cellOf(x + r), c = map.cellOf(z - r), d = map.cellOf(z + r);
  for (let gx = a; gx <= b; gx++) for (let gz = c; gz <= d; gz++) {
    const l = map.grid.get(gx * 1000 + gz);
    if (l) for (const o of l) if (!out.includes(o)) out.push(o);
  }
  return out;
}

// Repousse un cercle hors des obstacles. Renvoie la normale de collision (ou null).
export function collideCircle(map, p, r, yMin = 0) {
  let hit = null;
  for (const o of nearObstacles(map, p.x, p.z, r + 1)) {
    if (o.h <= yMin + 0.3) continue;
    const cx = Math.max(o.x0, Math.min(p.x, o.x1)), cz = Math.max(o.z0, Math.min(p.z, o.z1));
    let dx = p.x - cx, dz = p.z - cz;
    const d2 = dx * dx + dz * dz;
    if (d2 >= r * r) continue;
    if (d2 < 1e-8) {
      // centre à l'intérieur : sortir par le côté le plus proche
      const opts = [[p.x - o.x0, -1, 0], [o.x1 - p.x, 1, 0], [p.z - o.z0, 0, -1], [o.z1 - p.z, 0, 1]].sort((u, v) => u[0] - v[0]);
      const [d, nx, nz] = opts[0];
      p.x += nx * (d + r); p.z += nz * (d + r);
      hit = { nx, nz, o };
    } else {
      const d = Math.sqrt(d2);
      dx /= d; dz /= d;
      p.x += dx * (r - d); p.z += dz * (r - d);
      hit = { nx: dx, nz: dz, o };
    }
  }
  const lim = WORLD - r;
  if (p.x > lim) { p.x = lim; hit = { nx: -1, nz: 0 }; }
  if (p.x < -lim) { p.x = -lim; hit = { nx: 1, nz: 0 }; }
  if (p.z > lim) { p.z = lim; hit = { nx: 0, nz: -1 }; }
  if (p.z < -lim) { p.z = -lim; hit = { nx: 0, nz: 1 }; }
  return hit;
}

// Hauteur du sol (trottoir surélevé dans les blocs)
export function groundY(map, x, z) {
  const lx = x - (map.roads[0] + ROAD / 2), lz = z - (map.roads[0] + ROAD / 2);
  if (lx < 0 || lz < 0) return 0;
  const i = Math.floor(lx / CELL), j = Math.floor(lz / CELL);
  if (i >= MAP_N || j >= MAP_N) return 0;
  return (lx - i * CELL < BLOCK && lz - j * CELL < BLOCK) ? CURB : 0;
}

// Ligne de vue 2D (les bâtiments hauts bloquent)
export function lineClear(map, ax, az, bx, bz) {
  const minx = Math.min(ax, bx), maxx = Math.max(ax, bx), minz = Math.min(az, bz), maxz = Math.max(az, bz);
  const dx = bx - ax, dz = bz - az;
  for (const o of map.obstacles) {
    if (o.h < 3 || o.x1 < minx || o.x0 > maxx || o.z1 < minz || o.z0 > maxz) continue;
    let t0 = 0, t1 = 1;
    if (Math.abs(dx) < 1e-9) { if (ax < o.x0 || ax > o.x1) continue; }
    else {
      let u = (o.x0 - ax) / dx, v = (o.x1 - ax) / dx;
      if (u > v) [u, v] = [v, u];
      t0 = Math.max(t0, u); t1 = Math.min(t1, v);
    }
    if (Math.abs(dz) < 1e-9) { if (az < o.z0 || az > o.z1) continue; }
    else {
      let u = (o.z0 - az) / dz, v = (o.z1 - az) / dz;
      if (u > v) [u, v] = [v, u];
      t0 = Math.max(t0, u); t1 = Math.min(t1, v);
    }
    if (t0 <= t1) return false;
  }
  return true;
}

// Indice de route la plus proche (pour la navigation de la police)
export function nearestRoadIndex(map, v) {
  let best = 0, bd = Infinity;
  map.roads.forEach((r, k) => { const d = Math.abs(r - v); if (d < bd) { bd = d; best = k; } });
  return best;
}
