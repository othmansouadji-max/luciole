// Construction de l'arène : géométrie low-poly + colliders AABB
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Box } from './physics.js';
import { MAP_HALF } from './config.js';

const mat = (c) => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
export const MATS = {
  wall: mat(0xd8cbb0), wall2: mat(0xb9c4cc), wall3: mat(0xc98f6b), floor: mat(0x8d7a63), roof: mat(0x6f6a64),
  stair: mat(0xa08a6e), wood: mat(0x9a6b3f), crate: mat(0xb88a4a), metal: mat(0x7d8790),
  contRed: mat(0xb5473a), contBlue: mat(0x3d6fa8), contGreen: mat(0x4f8a4a), contYellow: mat(0xd1a23a),
  sand: mat(0xc9b47a), rock: mat(0x8a8580), rock2: mat(0x6e6a66), trunk: mat(0x6b4a2b),
  leaf: mat(0x3f8a3a), leaf2: mat(0x5aa04a), sandbag: mat(0xa89a6a), grass: mat(0x6fa651),
};

export function buildMap(scene, world) {
  const geoms = new Map(); // matériau -> [geometries]
  const pushGeo = (m, g) => { if (!geoms.has(m)) geoms.set(m, []); geoms.get(m).push(g); };

  function solid(x0, y0, z0, x1, y1, z1, m = MATS.wall, opts = {}) {
    const b = world.add(new Box(x0, y0, z0, x1, y1, z1, opts));
    if (m) {
      const g = new THREE.BoxGeometry(b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]);
      g.translate((b.min[0] + b.max[0]) / 2, (b.min[1] + b.max[1]) / 2, (b.min[2] + b.max[2]) / 2);
      pushGeo(m, g);
    }
    return b;
  }

  // Mur aligné avec ouvertures. axis 'x' : le mur court selon x de a0 à a1, épaisseur c0..c1 en z
  function wall(axis, a0, a1, c0, c1, y0, y1, openings, m) {
    const cuts = new Set([a0, a1]);
    for (const o of openings) { cuts.add(Math.max(a0, Math.min(a1, o.a))); cuts.add(Math.max(a0, Math.min(a1, o.b))); }
    const pts = [...cuts].sort((p, q) => p - q);
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i], q = pts[i + 1];
      if (q - p < 0.01) continue;
      const mid = (p + q) / 2;
      const op = openings.find(o => o.a <= mid && o.b >= mid);
      const spans = [];
      if (!op) spans.push([y0, y1]);
      else {
        if (op.y0 > y0 + 0.01) spans.push([y0, op.y0]);
        if (op.y1 < y1 - 0.01) spans.push([op.y1, y1]);
      }
      for (const [s0, s1] of spans) {
        if (axis === 'x') solid(p, s0, c0, q, s1, c1, m);
        else solid(c0, s0, p, c1, s1, q, m);
      }
    }
  }

  const windowsFor = (a0, a1, y, avoid = []) => {
    const len = a1 - a0, res = [];
    for (const f of [0.25, 0.75]) {
      const c = a0 + len * f;
      const o = { a: c - 0.7, b: c + 0.7, y0: y + 1.1, y1: y + 2.2 };
      if (!avoid.some(d => d.a < o.b + 0.3 && d.b > o.a - 0.3)) res.push(o);
    }
    return res;
  };

  // Bâtiment à étages avec escaliers intérieurs alternés (ouest / est)
  function building({ cx, cz, w, d, levels, H = 3.6, doors = ['s'], m = MATS.wall, roof = true }) {
    const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2, t = 0.3, sw = 1.6;
    const rise = 0.3, n = Math.round(H / rise), run = 0.42;
    for (let k = 0; k <= levels; k++) {
      const y = k * H;
      const top = k === levels ? y + 1.0 : y + H;
      if (k === levels && !roof) break;
      const doorS = k === 0 && doors.includes('s') ? [{ a: cx - 1.0, b: cx + 1.0, y0: y, y1: y + 2.5 }] : [];
      const doorN = k === 0 && doors.includes('n') ? [{ a: cx - 1.0, b: cx + 1.0, y0: y, y1: y + 2.5 }] : [];
      const winS = k < levels ? windowsFor(x0, x1, y, doorS) : [];
      const winN = k < levels ? windowsFor(x0, x1, y, doorN) : [];
      const winW = k < levels ? windowsFor(z0 + t, z1 - t, y) : [];
      const winE = k < levels ? windowsFor(z0 + t, z1 - t, y) : [];
      wall('x', x0, x1, z0, z0 + t, y, top, [...doorS, ...winS], m);
      wall('x', x0, x1, z1 - t, z1, y, top, [...doorN, ...winN], m);
      wall('z', z0 + t, z1 - t, x0, x0 + t, y, top, winW, m);
      wall('z', z0 + t, z1 - t, x1 - t, x1, y, top, winE, m);
      if (k === levels) break;
      // escalier
      const west = k % 2 === 0;
      const sx0 = west ? x0 + t : x1 - t - sw, sx1 = sx0 + sw;
      const dir = west ? 1 : -1;
      const zs = west ? z0 + t + 1.0 : z1 - t - 1.0;
      for (let i = 0; i < n; i++) {
        const za = zs + dir * i * run, zb = za + dir * run;
        solid(sx0, y, Math.min(za, zb), sx1, y + (i + 1) * rise, Math.max(za, zb), MATS.stair);
      }
      const fy = (k + 1) * H;
      const zEnd = zs + dir * n * run;
      // dalle de l'étage supérieur, trouée au-dessus de l'escalier
      const fm = k + 1 === levels ? MATS.roof : MATS.floor;
      if (west) solid(sx1, fy - 0.3, z0, x1, fy, z1, fm);
      else solid(x0, fy - 0.3, z0, sx0, fy, z1, fm);
      // palier au bout de l'escalier
      if (west) solid(sx0, fy - 0.3, zEnd, sx1, fy, z1 - t, fm);
      else solid(sx0, fy - 0.3, z0 + t, sx1, fy, zEnd, fm);
    }
  }

  // ---------- Sol ----------
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 180, 36, 36), MATS.grass);
  ground.rotation.x = -Math.PI / 2;
  const gp = ground.geometry.attributes.position;
  for (let i = 0; i < gp.count; i++) {
    const x = gp.getX(i), y = gp.getY(i);
    if (Math.abs(x) > 64 || Math.abs(y) > 64) gp.setZ(i, 1 + Math.random() * 3);
  }
  ground.geometry.computeVertexNormals();
  ground.receiveShadow = true;
  scene.add(ground);
  const rng = mulberry(1337);
  // plaques de sable
  for (const [x, z, r] of [[0, 0, 14], [-12, 40, 8], [40, 12, 9], [-45, -8, 10], [18, -44, 8]]) {
    const g = new THREE.CircleGeometry(r, 9);
    g.rotateX(-Math.PI / 2); g.translate(x, 0.02, z);
    pushGeo(MATS.sand, g);
  }

  // ---------- Bordures ----------
  const H = MAP_HALF;
  solid(-H - 2, 0, -H - 2, H + 2, 40, -H, null, { nonav: true, noBullet: true });
  solid(-H - 2, 0, H, H + 2, 40, H + 2, null, { nonav: true, noBullet: true });
  solid(-H - 2, 0, -H, -H, 40, H, null, { nonav: true, noBullet: true });
  solid(H, 0, -H, H + 2, 40, H, null, { nonav: true, noBullet: true });
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    const s = 1.3 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)));
    const x = Math.cos(a) * (H + 3) * s * 0.77, z = Math.sin(a) * (H + 3) * s * 0.77;
    const g = new THREE.DodecahedronGeometry(3 + rng() * 3, 0);
    g.scale(1, 0.8 + rng() * 0.8, 1);
    g.rotateY(rng() * 6);
    g.translate(clamp(x, -H - 4, H + 4), 1, clamp(z, -H - 4, H + 4));
    pushGeo(rng() < 0.5 ? MATS.rock : MATS.rock2, g);
  }

  // ---------- Bâtiments ----------
  building({ cx: 0, cz: 32, w: 7, d: 7.6, levels: 3, doors: ['s'], m: MATS.wall2 });          // tour
  building({ cx: -32, cz: 20, w: 12, d: 9, levels: 2, doors: ['s', 'n'], m: MATS.wall });       // maison A
  building({ cx: 32, cz: -22, w: 12, d: 9, levels: 2, doors: ['n', 's'], m: MATS.wall3 });      // maison B
  building({ cx: 36, cz: 30, w: 7, d: 7.6, levels: 1, doors: ['s'], m: MATS.wall });            // cabane, toit accessible
  building({ cx: -44, cz: -6, w: 7, d: 7.6, levels: 2, doors: ['n', 's'], m: MATS.wall2 });     // poste de guet

  // Hangar
  {
    const x0 = -36, x1 = -18, z0 = -42, z1 = -28, h = 7, t = 0.3;
    wall('z', z0, z1, x0, x0 + t, 0, h, [{ a: -38, b: -36, y0: 1.2, y1: 2.4 }, { a: -34, b: -32, y0: 1.2, y1: 2.4 }], MATS.metal);
    wall('z', z0, z1, x1 - t, x1, 0, h, [{ a: -36, b: -34, y0: 0, y1: 2.5 }, { a: -40, b: -38.4, y0: 1.2, y1: 2.4 }, { a: -31, b: -29.4, y0: 1.2, y1: 2.4 }], MATS.metal);
    // façades partielles (grandes ouvertures)
    wall('x', x0, x1, z0, z0 + t, 0, h, [{ a: -32, b: -22, y0: 0, y1: 5 }], MATS.metal);
    wall('x', x0, x1, z1 - t, z1, 0, h, [{ a: -32, b: -22, y0: 0, y1: 5 }], MATS.metal);
    solid(x0 - 0.4, h, z0 - 0.4, x1 + 0.4, h + 0.4, z1 + 0.4, MATS.roof, { nonav: true });
    // mezzanine
    const my = 3.6, rise = 0.3, n = 12, run = 0.42;
    for (let i = 0; i < n; i++) solid(x0 + t, 0, z0 + 1 + i * run, x0 + t + 1.6, (i + 1) * rise, z0 + 1 + (i + 1) * run, MATS.stair);
    const mz = z0 + 1 + n * run;
    solid(x0 + t, my - 0.3, mz, x0 + 4.2, my, z1 - t, MATS.wood);
    solid(x0 + 4.0, my, mz + 1.2, x0 + 4.2, my + 0.9, z1 - 1.5, MATS.metal);
    // caisses intérieures
    solid(-24, 0, -38, -22.8, 1.2, -36.8, MATS.crate);
    solid(-24, 1.2, -38, -22.8, 2.4, -36.8, MATS.crate);
    solid(-27, 0, -33, -25.8, 1.2, -31.8, MATS.crate);
    solid(-21.5, 0, -32, -19.5, 1.0, -31.4, MATS.sandbag);
  }

  // ---------- Containers ----------
  const conts = [
    [10, -8, 'x', MATS.contRed], [-12, 8, 'z', MATS.contBlue], [14, 14, 'z', MATS.contGreen],
    [-16, -14, 'x', MATS.contYellow], [22, 2, 'z', MATS.contBlue], [-6, -26, 'x', MATS.contRed],
    [44, -40, 'x', MATS.contGreen], [-48, 40, 'z', MATS.contYellow], [48, 46, 'x', MATS.contRed],
  ];
  for (const [x, z, ax, m] of conts) {
    const hl = 3, hw = 1.25;
    if (ax === 'x') solid(x - hl, 0, z - hw, x + hl, 2.6, z + hw, m);
    else solid(x - hw, 0, z - hl, x + hw, 2.6, z + hl, m);
  }
  // container empilé
  solid(44 - 3, 2.6, -40 - 1.25, 44 + 3, 5.2, -40 + 1.25, MATS.contBlue);

  // ---------- Caisses, murets ----------
  const crates = [[4, 6], [-5, -6], [6, -16], [-20, 2], [20, -10], [-8, 18], [28, 12], [-26, -14], [12, 40], [-20, 44], [48, -10], [-50, 22], [24, 46], [-38, 48], [2, -50], [52, 22]];
  for (const [x, z] of crates) {
    solid(x - 0.6, 0, z - 0.6, x + 0.6, 1.2, z + 0.6, MATS.crate);
    if (rng() < 0.4) solid(x + 0.6, 0, z - 0.6, x + 1.8, 1.2, z + 0.6, MATS.crate);
    if (rng() < 0.3) solid(x - 0.6, 1.2, z - 0.6, x + 0.6, 2.4, z + 0.6, MATS.crate);
  }
  const lows = [[0, -10, 'x'], [-10, 0, 'z'], [10, 0, 'z'], [0, 12, 'x'], [-26, 6, 'x'], [24, -34, 'z'], [-8, -40, 'x'], [40, 18, 'x'], [-36, 34, 'z'], [16, 26, 'x'], [-52, -30, 'z'], [52, -26, 'x']];
  for (const [x, z, ax] of lows) {
    if (ax === 'x') solid(x - 2, 0, z - 0.3, x + 2, 1.0, z + 0.3, MATS.sandbag);
    else solid(x - 0.3, 0, z - 2, x + 0.3, 1.0, z + 2, MATS.sandbag);
  }

  // ---------- Rochers ----------
  const rocks = [[-6, 2, 1.6], [7, -3, 1.3], [-28, -2, 2.2], [28, 34 - 14, 2], [-14, -32, 1.8], [12, -30, 2.4], [42, -4, 2], [-40, 10, 1.7], [-18, 30, 2], [6, 48, 2.2], [54, 8, 2.5], [-54, -46, 2.8], [30, 52, 1.8], [-30, -52, 2]];
  for (const [x, z, r] of rocks) {
    const g = new THREE.DodecahedronGeometry(r, 0);
    g.scale(1.2, 0.75, 1); g.rotateY(rng() * 6); g.translate(x, r * 0.45, z);
    pushGeo(rng() < 0.5 ? MATS.rock : MATS.rock2, g);
    const hx = r * 0.95, hz = r * 0.8;
    solid(x - hx, 0, z - hz, x + hx, r * 1.05, z + hz, null);
  }

  // ---------- Arbres ----------
  const trees = [[-20, -22], [-14, 24], [20, 20], [26, -2], [-46, 30], [-52, 10], [50, -30], [40, 40], [-8, 52], [12, -54], [-24, 52], [54, 34], [-54, -20], [34, -48], [-6, -50], [8, 28], [-30, 36], [46, 8]];
  for (const [x, z] of trees) {
    const th = 2.6 + rng() * 1.2;
    const tg = new THREE.CylinderGeometry(0.22, 0.32, th, 6);
    tg.translate(x, th / 2, z);
    pushGeo(MATS.trunk, tg);
    solid(x - 0.3, 0, z - 0.3, x + 0.3, th, z + 0.3, null, { nonav: true });
    const lm = rng() < 0.5 ? MATS.leaf : MATS.leaf2;
    for (let i = 0; i < 2; i++) {
      const cg = new THREE.ConeGeometry(2.0 - i * 0.5, 2.4, 7);
      cg.translate(x, th + 0.6 + i * 1.3, z);
      pushGeo(lm, cg);
    }
  }

  // ---------- fusion des géométries ----------
  for (const [m, list] of geoms) {
    const merged = mergeGeometries(list.map(g => g.index ? g.toNonIndexed() : g), false);
    merged.computeVertexNormals();
    const mesh = new THREE.Mesh(merged, m);
    mesh.castShadow = true; mesh.receiveShadow = true;
    scene.add(mesh);
  }

  // Points de ramassage (x, y, z, type)
  const pickups = [
    // armes
    [0, 0, 0, 'rocket'], [0, 3 * 3.6, 32, 'sniper'], [-35, 3.6, -30, 'sniper'],
    [-32, 0, 20, 'smg'], [32, 0, -22, 'smg'], [-27, 0, -36, 'ar'], [36, 3.6, 30, 'ar'],
    [14, 0, -20, 'shotgun'], [-44, 3.6, -6, 'shotgun'], [18, 0, 8, 'ar'], [-14, 0, -4, 'smg'], [0, 3.6, 32, 'shotgun'],
    // soins / boucliers / munitions
    [-30, 3.6, 20, 'medkit'], [30, 3.6, -22, 'medkit'], [-22, 0, -30, 'medkit'], [44, 0, 20, 'medkit'], [-40, 0, 40, 'medkit'], [20, 0, -46, 'medkit'],
    [0, 2 * 3.6, 32, 'shield'], [-44, 7.2, -6, 'shield'], [44, 0, -36, 'shield'], [-6, 0, 10, 'shield'],
    [-34, 0, 22, 'ammo'], [34, 0, -20, 'ammo'], [6, 0, -8, 'ammo'], [-24, 0, -40, 'ammo'], [38, 0, 32, 'ammo'], [-10, 0, 40, 'ammo'], [50, 0, 0, 'ammo'],
  ];
  return { pickups };
}

export function mulberry(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
