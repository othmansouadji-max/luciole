// Collisions AABB, raycasts et grille spatiale
import { PLAYER } from './config.js';

export class Box {
  constructor(x0, y0, z0, x1, y1, z1, opts = {}) {
    this.min = [Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)];
    this.max = [Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)];
    this.nonav = !!opts.nonav;      // surfaces non marchables pour la navigation
    this.noBullet = !!opts.noBullet; // les balles traversent (murs invisibles)
    this.id = 0;
  }
}

const CELL = 4;
export class World {
  constructor() {
    this.boxes = [];
    this.grid = new Map();
    this.stamp = 0;
  }
  add(box) {
    box.id = this.boxes.length;
    box._stamp = 0;
    this.boxes.push(box);
    const x0 = Math.floor(box.min[0] / CELL), x1 = Math.floor(box.max[0] / CELL);
    const z0 = Math.floor(box.min[2] / CELL), z1 = Math.floor(box.max[2] / CELL);
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
      const k = x * 1000 + z;
      let a = this.grid.get(k);
      if (!a) this.grid.set(k, (a = []));
      a.push(box);
    }
    return box;
  }
  // Boîtes dont l'emprise XZ intersecte [x0,x1]x[z0,z1]
  query(x0, z0, x1, z1, out = []) {
    out.length = 0;
    const s = ++this.stamp;
    const gx0 = Math.floor(x0 / CELL), gx1 = Math.floor(x1 / CELL);
    const gz0 = Math.floor(z0 / CELL), gz1 = Math.floor(z1 / CELL);
    for (let x = gx0; x <= gx1; x++) for (let z = gz0; z <= gz1; z++) {
      const a = this.grid.get(x * 1000 + z);
      if (!a) continue;
      for (const b of a) {
        if (b._stamp === s) continue;
        b._stamp = s;
        if (b.max[0] > x0 && b.min[0] < x1 && b.max[2] > z0 && b.min[2] < z1) out.push(b);
      }
    }
    return out;
  }
  // AABB libre ?
  free(x0, y0, z0, x1, y1, z1) {
    if (y0 < -0.001) return false;
    const list = this.query(x0, z0, x1, z1, _tmp);
    for (const b of list) if (b.max[1] > y0 && b.min[1] < y1) return false;
    return true;
  }
  // Raycast DDA simplifié : on parcourt les cellules traversées
  raycast(o, d, maxDist, bulletsOnly = true) {
    let best = maxDist, hit = null, nAxis = -1, nSign = 0;
    // sol
    if (d[1] < -1e-6) {
      const t = -o[1] / d[1];
      if (t >= 0 && t < best) { best = t; hit = 'ground'; nAxis = 1; nSign = 1; }
    }
    const s = ++this.stamp;
    const step = CELL * 0.5;
    const n = Math.ceil(Math.min(best, maxDist) / step) + 1;
    let lastKey = null;
    for (let i = 0; i <= n; i++) {
      const t = i * step;
      if (t > best + step) break;
      const px = o[0] + d[0] * t, pz = o[2] + d[2] * t;
      const gx = Math.floor(px / CELL), gz = Math.floor(pz / CELL);
      // tester la cellule + voisines (le rayon peut couper un coin)
      for (let ix = -1; ix <= 1; ix++) for (let iz = -1; iz <= 1; iz++) {
        const k = (gx + ix) * 1000 + gz + iz;
        if (k === lastKey) continue;
        const a = this.grid.get(k);
        if (!a) continue;
        for (const b of a) {
          if (b._stamp === s) continue;
          b._stamp = s;
          if (bulletsOnly && b.noBullet) continue;
          const r = rayBox(o, d, b.min, b.max, best);
          if (r) { best = r.t; hit = b; nAxis = r.axis; nSign = r.sign; }
        }
      }
      lastKey = gx * 1000 + gz;
    }
    if (!hit) return null;
    return { t: best, box: hit, axis: nAxis, sign: nSign };
  }
}
const _tmp = [];

export function rayBox(o, d, mn, mx, maxT) {
  let tmin = 0, tmax = maxT, axis = -1, sign = 0;
  for (let i = 0; i < 3; i++) {
    if (Math.abs(d[i]) < 1e-9) {
      if (o[i] < mn[i] || o[i] > mx[i]) return null;
    } else {
      const inv = 1 / d[i];
      let t1 = (mn[i] - o[i]) * inv, t2 = (mx[i] - o[i]) * inv, s = -1;
      if (t1 > t2) { const tt = t1; t1 = t2; t2 = tt; s = 1; }
      if (t1 > tmin) { tmin = t1; axis = i; sign = s; }
      if (t2 < tmax) tmax = t2;
      if (tmin > tmax) return null;
    }
  }
  if (axis < 0) return null; // origine à l'intérieur
  return { t: tmin, axis, sign };
}

// --- Déplacement d'un personnage (pos = pieds) ---
export function moveCharacter(world, c, dt) {
  const r = PLAYER.radius;
  const h = c.height;
  const p = c.pos, v = c.vel;
  const wasGrounded = c.grounded;
  c.grounded = false;

  // horizontal, axe par axe avec montée de marche
  for (const axis of [0, 2]) {
    const delta = v[axis === 0 ? 'x' : 'z'] * dt;
    if (delta === 0) continue;
    const key = axis === 0 ? 'x' : 'z';
    p[key] += delta;
    const list = world.query(p.x - r, p.z - r, p.x + r, p.z + r, _tmp2);
    for (const b of list) {
      if (!(b.max[1] > p.y + 0.001 && b.min[1] < p.y + h)) continue;
      if (!(b.max[0] > p.x - r && b.min[0] < p.x + r && b.max[2] > p.z - r && b.min[2] < p.z + r)) continue;
      const up = b.max[1] - p.y;
      if ((wasGrounded || c.vel.y <= 0) && up > 0 && up <= PLAYER.stepHeight &&
          world.free(p.x - r, b.max[1] + 0.001, p.z - r, p.x + r, b.max[1] + h, p.z + r)) {
        p.y = b.max[1];
        c.stepped = up;
        continue;
      }
      if (delta > 0) p[key] = b.min[axis] - r - 0.0001;
      else p[key] = b.max[axis] + r + 0.0001;
      v[key] = 0;
      c.blocked = true;
    }
  }

  // vertical
  const dy = v.y * dt;
  p.y += dy;
  if (p.y <= 0) { p.y = 0; if (v.y < 0) v.y = 0; c.grounded = true; }
  const list = world.query(p.x - r, p.z - r, p.x + r, p.z + r, _tmp2);
  for (const b of list) {
    if (!(b.max[1] > p.y && b.min[1] < p.y + h)) continue;
    if (dy <= 0 && b.max[1] - p.y <= Math.max(0.6, -dy + 0.05)) {
      p.y = b.max[1]; if (v.y < 0) v.y = 0; c.grounded = true;
    } else if (dy > 0) {
      p.y = b.min[1] - h; v.y = 0;
    } else {
      p.y = b.max[1]; v.y = 0; c.grounded = true;
    }
  }
  // accrochage au sol en descente d'escalier
  if (!c.grounded && wasGrounded && v.y <= 0) {
    const g = groundBelow(world, p.x, p.y, p.z, r);
    if (p.y - g <= 0.5) { p.y = g; c.grounded = true; v.y = 0; }
  }
}
const _tmp2 = [];

export function groundBelow(world, x, y, z, r = 0.3) {
  let g = 0;
  const list = world.query(x - r, z - r, x + r, z + r, _tmp3);
  for (const b of list) if (b.max[1] <= y + 0.01 && b.max[1] > g) g = b.max[1];
  return g;
}
const _tmp3 = [];
