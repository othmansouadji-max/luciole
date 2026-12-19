// Navigation : graphe de nœuds sur grille 1 m générés sur toutes les surfaces praticables
import { MAP_HALF } from './config.js';

const R = 0.32, CLEAR = 1.7, MAX_UP = 1.0, MAX_DROP = 4.6;

export class NavGraph {
  constructor(world) {
    this.world = world;
    const xs = [], ys = [], zs = [];
    this.cols = new Map();
    const tmp = [];
    const N = MAP_HALF - 1;
    for (let ix = -N; ix < N; ix++) for (let iz = -N; iz < N; iz++) {
      const x = ix + 0.5, z = iz + 0.5;
      const hs = [0];
      for (const b of world.query(x - 0.01, z - 0.01, x + 0.01, z + 0.01, tmp)) if (!b.nonav) hs.push(b.max[1]);
      const list = [];
      for (const y of hs) {
        if (!world.free(x - R, y + 0.45, z - R, x + R, y + CLEAR, z + R)) continue;
        // doit vraiment reposer sur quelque chose (au centre)
        list.push(xs.length);
        xs.push(x); ys.push(y); zs.push(z);
      }
      if (list.length) this.cols.set(ix * 1000 + iz, list);
    }
    this.count = xs.length;
    this.x = Float32Array.from(xs); this.y = Float32Array.from(ys); this.z = Float32Array.from(zs);
    this.adj = new Array(this.count);
    this.cost = new Array(this.count);
    for (let i = 0; i < this.count; i++) {
      const ix = Math.floor(this.x[i]), iz = Math.floor(this.z[i]);
      const a = [], c = [];
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
        if (!dx && !dz) continue;
        const list = this.cols.get((ix + dx) * 1000 + iz + dz);
        if (!list) continue;
        for (const j of list) {
          const dy = this.y[j] - this.y[i];
          if (dy > MAX_UP || dy < -MAX_DROP) continue;
          if (!this.edgeOk(i, j, dx, dz, dy)) continue;
          a.push(j);
          c.push(Math.hypot(dx, dz) + (dy < -MAX_UP ? 2 : 0) + Math.max(0, dy) * 0.5);
        }
      }
      this.adj[i] = a; this.cost[i] = c;
    }
    // composante atteignable depuis le centre
    this.reach = new Uint8Array(this.count);
    const start = this.nearest(0.5, 0, 0.5);
    const stack = [start]; this.reach[start] = 1;
    while (stack.length) {
      const i = stack.pop();
      for (const j of this.adj[i]) if (!this.reach[j]) { this.reach[j] = 1; stack.push(j); }
    }
    // retirer les nœuds dont on ne peut pas revenir (on garde ceux atteignables dans les deux sens)
    this.good = []; this.spawns = [];
    for (let i = 0; i < this.count; i++) {
      if (!this.reach[i]) continue;
      this.good.push(i);
      if (this.y[i] === 0 && this.adj[i].length === 8 && Math.abs(this.x[i]) < 54 && Math.abs(this.z[i]) < 54) this.spawns.push(i);
    }
    const n = this.count;
    this.g = new Float32Array(n); this.f = new Float32Array(n);
    this.from = new Int32Array(n); this.seen = new Uint32Array(n); this.closed = new Uint32Array(n);
    this.gen = 0;
  }

  edgeOk(i, j, dx, dz, dy) {
    const w = this.world;
    const xi = this.x[i], zi = this.z[i], yi = this.y[i], xj = this.x[j], zj = this.z[j], yj = this.y[j];
    const top = Math.max(yi, yj);
    if (dy >= -MAX_UP) {
      const mx = (xi + xj) / 2, mz = (zi + zj) / 2;
      if (!w.free(mx - R, top + 0.45, mz - R, mx + R, top + CLEAR, mz + R)) return false;
      if (dx && dz) {
        if (!w.free(xj - R, top + 0.45, zi - R, xj + R, top + CLEAR, zi + R)) return false;
        if (!w.free(xi - R, top + 0.45, zj - R, xi + R, top + CLEAR, zj + R)) return false;
      }
      return true;
    }
    // chute : la colonne d'arrivée doit être libre à hauteur de départ
    if (dx && dz) return false;
    return w.free(xj - R, yi + 0.05, zj - R, xj + R, yi + CLEAR, zj + R);
  }

  nearest(x, y, z) {
    const ix = Math.floor(x), iz = Math.floor(z);
    let best = -1, bd = Infinity;
    for (let r = 0; r <= 4 && best < 0; r++) {
      for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
        const list = this.cols.get((ix + dx) * 1000 + iz + dz);
        if (!list) continue;
        for (const j of list) {
          const dyy = this.y[j] - y;
          if (dyy > 0.7) continue;
          const d = Math.hypot(this.x[j] - x, this.z[j] - z) + Math.abs(dyy) * 2 + (this.reach[j] ? 0 : 50);
          if (d < bd) { bd = d; best = j; }
        }
      }
    }
    return best;
  }

  // A* ; renvoie une liste de points {x,y,z}
  path(sx, sy, sz, tx, ty, tz, maxIter = 9000) {
    const s = this.nearest(sx, sy, sz), t = this.nearest(tx, ty, tz);
    if (s < 0 || t < 0) return null;
    if (s === t) return [{ x: this.x[t], y: this.y[t], z: this.z[t] }];
    const gen = ++this.gen;
    const heap = [s];
    const g = this.g, f = this.f, from = this.from;
    g[s] = 0; f[s] = this.h(s, t); from[s] = -1; this.seen[s] = gen;
    let iter = 0, found = false;
    while (heap.length && iter++ < maxIter) {
      const cur = heapPop(heap, f);
      if (cur === t) { found = true; break; }
      if (this.closed[cur] === gen) continue;
      this.closed[cur] = gen;
      const adj = this.adj[cur], cost = this.cost[cur];
      for (let k = 0; k < adj.length; k++) {
        const n = adj[k];
        if (this.closed[n] === gen) continue;
        const ng = g[cur] + cost[k];
        if (this.seen[n] !== gen || ng < g[n]) {
          this.seen[n] = gen; g[n] = ng; from[n] = cur; f[n] = ng + this.h(n, t);
          heapPush(heap, n, f);
        }
      }
    }
    if (!found) return null;
    const ids = [];
    for (let c = t; c !== -1; c = from[c]) ids.push(c);
    ids.reverse();
    return this.smooth(ids);
  }
  h(a, b) { return Math.hypot(this.x[a] - this.x[b], this.z[a] - this.z[b]) + Math.abs(this.y[a] - this.y[b]); }

  smooth(ids) {
    const out = [];
    let i = 0;
    while (i < ids.length) {
      out.push({ x: this.x[ids[i]], y: this.y[ids[i]], z: this.z[ids[i]] });
      let j = Math.min(ids.length - 1, i + 10);
      for (; j > i + 1; j--) if (this.lineFlat(ids, i, j)) break;
      i = Math.max(i + 1, j);
    }
    return out;
  }
  lineFlat(ids, i, j) {
    const y = this.y[ids[i]];
    for (let k = i + 1; k <= j; k++) if (Math.abs(this.y[ids[k]] - y) > 0.01) return false;
    const x0 = this.x[ids[i]], z0 = this.z[ids[i]], x1 = this.x[ids[j]], z1 = this.z[ids[j]];
    const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d / 0.5);
    for (let k = 1; k < n; k++) {
      const px = x0 + (x1 - x0) * k / n, pz = z0 + (z1 - z0) * k / n;
      if (!this.world.free(px - 0.36, y + 0.05, pz - 0.36, px + 0.36, y + CLEAR, pz + 0.36)) return false;
      // sol présent (pas de trou)
      const col = this.cols.get(Math.floor(px) * 1000 + Math.floor(pz));
      if (!col || !col.some(c => Math.abs(this.y[c] - y) < 0.01)) return false;
    }
    return true;
  }
  randomGood(rng = Math.random) { return this.good[(rng() * this.good.length) | 0]; }
  pos(i) { return { x: this.x[i], y: this.y[i], z: this.z[i] }; }
}

function heapPush(h, v, f) {
  h.push(v);
  let i = h.length - 1;
  while (i > 0) {
    const p = (i - 1) >> 1;
    if (f[h[p]] <= f[h[i]]) break;
    [h[p], h[i]] = [h[i], h[p]]; i = p;
  }
}
function heapPop(h, f) {
  const top = h[0], last = h.pop();
  if (h.length) {
    h[0] = last;
    let i = 0;
    for (;;) {
      const l = 2 * i + 1, r = l + 1;
      let m = i;
      if (l < h.length && f[h[l]] < f[h[m]]) m = l;
      if (r < h.length && f[h[r]] < f[h[m]]) m = r;
      if (m === i) break;
      [h[m], h[i]] = [h[i], h[m]]; i = m;
    }
  }
  return top;
}
