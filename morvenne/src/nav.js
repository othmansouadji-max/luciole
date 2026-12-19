// Recherche de chemin A* sur la grille du château (pour la Veilleuse)
import { CELL } from './castle.js';

export function findPath(world, sx, sz, tx, tz, allowOutside = false) {
  const W = world.W, H = world.H;
  const s = [Math.floor(sx / CELL), Math.floor(sz / CELL)], t = [Math.floor(tx / CELL), Math.floor(tz / CELL)];
  if (!world.walkable(t[0], t[1], allowOutside)) return null;
  const key = (x, z) => z * W + x;
  const g = new Map([[key(...s), 0]]), came = new Map();
  const open = [[0, s[0], s[1]]]; const closed = new Set();
  const h = (x, z) => Math.hypot(x - t[0], z - t[1]);
  let guard = 0;
  while (open.length && guard++ < 4000) {
    // tas minimal simplifié : tri partiel
    let bi = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[bi][0]) bi = i;
    const [, x, z] = open.splice(bi, 1)[0]; const k = key(x, z);
    if (closed.has(k)) continue; closed.add(k);
    if (x === t[0] && z === t[1]) {
      const path = []; let c = k;
      while (c !== undefined) { const cx = c % W, cz = Math.floor(c / W); path.push([(cx + 0.5) * CELL, (cz + 0.5) * CELL]); c = came.get(c); }
      path.reverse(); path[path.length - 1] = [tx, tz];
      return smooth(world, path);
    }
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dz) continue;
      const nx = x + dx, nz = z + dz;
      if (nx < 0 || nz < 0 || nx >= W || nz >= H || !world.walkable(nx, nz, allowOutside)) continue;
      // pas de coupe en diagonale au ras d'un mur
      if (dx && dz && (!world.walkable(x + dx, z, allowOutside) || !world.walkable(x, z + dz, allowOutside))) continue;
      const nk = key(nx, nz), ng = g.get(k) + (dx && dz ? 1.414 : 1);
      if (ng < (g.get(nk) ?? Infinity)) { g.set(nk, ng); came.set(nk, k); open.push([ng + h(nx, nz), nx, nz]); }
    }
  }
  return null;
}

// Supprime les points intermédiaires quand la ligne droite est libre
function smooth(world, path) {
  if (path.length < 3) return path;
  const out = [path[0]]; let i = 0;
  while (i < path.length - 1) {
    let j = path.length - 1;
    while (j > i + 1 && !clear(world, path[i], path[j])) j--;
    out.push(path[j]); i = j;
  }
  return out;
}
function clear(world, a, b) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / 0.4);
  let h0 = world.floorAt(a[0], a[1]);
  for (let i = 1; i <= n; i++) {
    for (const o of [-0.45, 0.45]) { // couloir de largeur ~1 m
      const px = a[0] + (b[0] - a[0]) * i / n, pz = a[1] + (b[1] - a[1]) * i / n;
      const nx = -(b[1] - a[1]) / d, nz = (b[0] - a[0]) / d;
      const c = world.cellAt(px + nx * o, pz + nz * o);
      if (!c) return false;
    }
    const h = world.floorAt(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n);
    if (Math.abs(h - h0) > 0.6) return false; h0 = h;
  }
  return true;
}
