// Construction du château à partir du plan (castle.js) :
// géométrie fusionnée par matériau, portes, collisions, ligne de vue,
// hauteur du sol (escaliers), sources lumineuses et poussière.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CELL, MAP, ROOMS, DOORS, PROPS, LIGHTS, HIDES, SAVEPOINTS, ITEMS } from './castle.js';
import { tex, glowTex } from './textures.js';
import { BUILDERS, buildHide, buildSavepoint, buildLightMesh, mats, flame } from './props.js';

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export const POOL_SIZE = 5; // lumières ponctuelles réutilisées

export class World {
  constructor(scene) {
    this.scene = scene;
    this.W = MAP[0].length; this.H = MAP.length;
    this.root = new THREE.Group(); scene.add(this.root);
    this.doors = {}; this.propById = {}; this.hides = []; this.savepoints = []; this.items = {};
    this.lights = []; this.flames = [];
    this.propHash = new Map(); this.staticBuckets = {};
    this.parse();
    this.buildGeometry();
    this.buildDoors();
    this.buildProps();
    this.buildLightSources();
    this.buildItems();
    this.buildPool();
    this.buildDust();
    this.flushStatic();
  }

  // Fusionne la géométrie du mobilier immobile (beaucoup moins d'appels de rendu)
  mergeStatic(group) {
    group.updateMatrixWorld(true);
    const rm = [];
    group.traverse(o => {
      if (!o.isMesh) return;
      const key = o.material.uuid + (o.castShadow ? 'c' : 'n');
      const b = this.staticBuckets[key] || (this.staticBuckets[key] = { mat: o.material, cast: o.castShadow, geos: [] });
      let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      g.applyMatrix4(o.matrixWorld);
      for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(a)) g.deleteAttribute(a);
      b.geos.push(g); rm.push(o);
    });
    for (const o of rm) o.parent.remove(o);
  }
  flushStatic() {
    for (const b of Object.values(this.staticBuckets)) {
      const m = new THREE.Mesh(mergeGeometries(b.geos), b.mat);
      m.castShadow = b.cast; m.receiveShadow = true; this.root.add(m);
    }
    this.staticBuckets = {};
  }

  // ------------------------------------------------------------------
  //  Lecture du plan
  // ------------------------------------------------------------------
  parse() {
    const stairsBox = {};
    this.grid = MAP.map((row, z) => [...row].map((ch, x) => {
      if (ch === '#') return null;
      if (DOORS[ch]) return { ch, kind: 'door', x, z };
      const room = ROOMS[ch];
      if (!room) throw new Error('Case inconnue ' + ch);
      if (room.stairs) {
        const b = stairsBox[ch] || (stairsBox[ch] = { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 });
        b.x0 = Math.min(b.x0, x); b.x1 = Math.max(b.x1, x + 1); b.z0 = Math.min(b.z0, z); b.z1 = Math.max(b.z1, z + 1);
        return { ch, kind: 'stairs', room, x, z };
      }
      return { ch, kind: 'room', room, x, z, floor: room.floor, ceil: room.floor + room.h };
    }));
    // escaliers : hauteur continue le long de l'axe
    for (const row of this.grid) for (const c of row) {
      if (!c || c.kind !== 'stairs') continue;
      const s = c.room.stairs, b = stairsBox[c.ch];
      c.sMin = (s.axis === 'x' ? b.x0 : b.z0) * CELL; c.sMax = (s.axis === 'x' ? b.x1 : b.z1) * CELL;
      c.ceil = Math.max(s.from, s.to) + c.room.h;
      const a = this.stairsH(c, (s.axis === 'x' ? c.x : c.z) * CELL), bb = this.stairsH(c, (s.axis === 'x' ? c.x + 1 : c.z + 1) * CELL);
      c.floor = Math.min(a, bb); c.floorMax = Math.max(a, bb);
    }
    // portes : sens de passage et hauteur prises aux voisins
    for (const row of this.grid) for (const c of row) {
      if (!c || c.kind !== 'door') continue;
      const wallsX = !this.cell(c.x - 1, c.z) && !this.cell(c.x + 1, c.z);
      c.axis = wallsX ? 'x' : 'z'; // axe le long duquel s'étend le battant
      const nbs = wallsX ? [this.cell(c.x, c.z - 1), this.cell(c.x, c.z + 1)] : [this.cell(c.x - 1, c.z), this.cell(c.x + 1, c.z)];
      const ref = nbs.find(n => n && n.kind === 'room') || nbs.find(n => n);
      const bx = wallsX ? (c.x + 0.5) * CELL : (c.x + (ref === nbs[0] ? 0 : 1)) * CELL;
      const bz = wallsX ? (c.z + (ref === nbs[0] ? 0 : 1)) * CELL : (c.z + 0.5) * CELL;
      c.floor = ref.kind === 'stairs' ? this.stairsH(ref, ref.room.stairs.axis === 'x' ? bx : bz) : ref.floor;
      c.ceil = c.floor + 2.7; c.room = ref.room;
      c.neighbors = nbs;
    }
  }
  stairsH(c, s) {
    const st = c.room.stairs; const t = THREE.MathUtils.clamp((s - c.sMin) / (c.sMax - c.sMin), 0, 1);
    return st.from + (st.to - st.from) * t;
  }
  cell(cx, cz) {
    if (cz < 0 || cz >= this.H || cx < 0 || cx >= this.W) return null;
    return this.grid[cz][cx];
  }
  cellAt(wx, wz) { return this.cell(Math.floor(wx / CELL), Math.floor(wz / CELL)); }
  floorAt(wx, wz) {
    const c = this.cellAt(wx, wz);
    if (!c) return 0;
    if (c.kind === 'stairs') return this.stairsH(c, c.room.stairs.axis === 'x' ? wx : wz);
    return c.floor;
  }
  roomAt(wx, wz) { const c = this.cellAt(wx, wz); return c ? (c.kind === 'door' ? null : c.ch) : null; }
  zoneAt(wx, wz) { const c = this.cellAt(wx, wz); return c && c.room ? c.room.zone : 0; }

  // ------------------------------------------------------------------
  //  Géométrie (sols, plafonds, murs, marches)
  // ------------------------------------------------------------------
  buildGeometry() {
    const buckets = {};
    const bucket = (key) => buckets[key] || (buckets[key] = { pos: [], nor: [], uv: [] });
    const quad = (key, pts, n, uvs) => {
      const b = bucket(key);
      // ordre des sommets corrigé pour que la face regarde la normale
      const [a, bb, c] = pts;
      const e1 = new THREE.Vector3().subVectors(bb, a), e2 = new THREE.Vector3().subVectors(c, a);
      const flip = new THREE.Vector3().crossVectors(e1, e2).dot(n) < 0;
      const order = flip ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3];
      for (const i of order) { b.pos.push(pts[i].x, pts[i].y, pts[i].z); b.nor.push(n.x, n.y, n.z); b.uv.push(uvs[i][0], uvs[i][1]); }
    };
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const T = 2.5; // une texture couvre 2,5 m
    const wallQuad = (key, cx, cz, dir, y0, y1) => {
      if (y1 - y0 < 0.01) return;
      const [dx, dz] = dir; const x0 = cx * CELL, z0 = cz * CELL;
      let p, n, u0, u1;
      if (dx !== 0) { // mur perpendiculaire à x
        const x = dx > 0 ? x0 + CELL : x0;
        p = [V(x, y0, z0), V(x, y0, z0 + CELL), V(x, y1, z0 + CELL), V(x, y1, z0)];
        n = V(-dx, 0, 0); u0 = z0 / T; u1 = (z0 + CELL) / T;
      } else {
        const z = dz > 0 ? z0 + CELL : z0;
        p = [V(x0, y0, z), V(x0 + CELL, y0, z), V(x0 + CELL, y1, z), V(x0, y1, z)];
        n = V(0, 0, -dz); u0 = x0 / T; u1 = (x0 + CELL) / T;
      }
      quad('w:' + key, p, n, [[u0, y0 / T], [u1, y0 / T], [u1, y1 / T], [u0, y1 / T]]);
    };
    const stepBoxes = [];
    for (let z = 0; z < this.H; z++) for (let x = 0; x < this.W; x++) {
      const c = this.grid[z][x]; if (!c) continue;
      const room = c.room; const x0 = x * CELL, z0 = z * CELL;
      const ceil = room.ceil === null ? c.floor + 14 : c.ceil;
      const wallKey = room.wall;
      // sol
      if (c.kind === 'stairs') {
        const st = room.stairs, N = 4;
        for (let k = 0; k < N; k++) {
          const s0 = (st.axis === 'x' ? x0 : z0) + k * CELL / N, s1 = s0 + CELL / N;
          const top = Math.max(this.stairsH(c, s0), this.stairsH(c, s1));
          const bottom = Math.min(st.from, st.to) - 0.2; const h = top - bottom;
          const g = new THREE.BoxGeometry(st.axis === 'x' ? CELL / N : CELL, h, st.axis === 'x' ? CELL : CELL / N);
          g.translate(st.axis === 'x' ? (s0 + s1) / 2 : x0 + CELL / 2, bottom + h / 2, st.axis === 'x' ? z0 + CELL / 2 : (s0 + s1) / 2);
          stepBoxes.push(g);
        }
      } else {
        const y = c.floor + 0.0;
        quad('f:' + room.floorTex, [V(x0, y, z0), V(x0 + CELL, y, z0), V(x0 + CELL, y, z0 + CELL), V(x0, y, z0 + CELL)], V(0, 1, 0),
          [[x0 / T, z0 / T], [(x0 + CELL) / T, z0 / T], [(x0 + CELL) / T, (z0 + CELL) / T], [x0 / T, (z0 + CELL) / T]]);
      }
      // plafond
      if (room.ceil !== null) {
        const y = c.ceil;
        quad('c:' + room.ceil, [V(x0, y, z0), V(x0 + CELL, y, z0), V(x0 + CELL, y, z0 + CELL), V(x0, y, z0 + CELL)], V(0, -1, 0),
          [[x0 / T, z0 / T], [(x0 + CELL) / T, z0 / T], [(x0 + CELL) / T, (z0 + CELL) / T], [x0 / T, (z0 + CELL) / T]]);
      }
      // murs
      const fl = c.floor - (c.kind === 'stairs' ? 0.2 : 0);
      for (const d of DIRS) {
        const n = this.cell(x + d[0], z + d[1]);
        if (!n) { wallQuad(wallKey, x, z, d, fl, ceil); continue; }
        const nCeil = n.room.ceil === null ? n.floor + 14 : n.ceil;
        if (nCeil < ceil - 0.01) wallQuad(wallKey, x, z, d, Math.max(nCeil, fl), ceil);
      }
    }
    // création des maillages
    const matCache = {};
    const matFor = (key) => {
      if (matCache[key]) return matCache[key];
      const [kind, name] = key.split(':');
      const t = tex(name);
      const rough = name === 'marble' ? 0.35 : name === 'parquet' ? 0.6 : 0.92;
      const color = kind === 'c' ? 0x6a6560 : 0xffffff;
      return (matCache[key] = new THREE.MeshStandardMaterial({ map: t, roughness: rough, color }));
    };
    for (const [key, b] of Object.entries(buckets)) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(b.nor, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2));
      const m = new THREE.Mesh(g, matFor(key));
      m.receiveShadow = true; m.castShadow = key.startsWith('w:');
      this.root.add(m);
    }
    if (stepBoxes.length) {
      const g = mergeGeometries(stepBoxes);
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex('wood'), roughness: 0.8, color: 0x9a8a7a }));
      m.receiveShadow = true; m.castShadow = true; this.root.add(m);
    }
  }

  // ------------------------------------------------------------------
  //  Portes
  // ------------------------------------------------------------------
  buildDoors() {
    const m = mats();
    for (const row of this.grid) for (const c of row) {
      if (!c || c.kind !== 'door') continue;
      const def = DOORS[c.ch];
      const wx = (c.x + 0.5) * CELL, wz = (c.z + 0.5) * CELL;
      const g = new THREE.Group(); g.position.set(wx, c.floor, wz);
      if (c.axis === 'z') g.rotation.y = -Math.PI / 2;
      this.root.add(g);
      // montants et linteau
      const post = (x) => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.7, 0.3), m.woodDark); p.position.set(x, 1.35, 0); p.castShadow = true; g.add(p); };
      if (!def.grate) { post(-0.925); post(0.925); }
      const pivot = new THREE.Group(); g.add(pivot);
      let panel;
      const mat = def.burned ? m.charred : def.front ? m.woodDark : m.wood;
      if (def.grate) {
        panel = new THREE.Group();
        for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.7, 5), m.iron); b.position.set(-0.9 + i * 0.225, 1.35, 0); b.castShadow = true; panel.add(b); }
        for (const y of [0.3, 1.4, 2.5]) { const b = new THREE.Mesh(new THREE.BoxGeometry(2, 0.05, 0.05), m.iron); b.position.y = y; panel.add(b); }
        pivot.add(panel);
      } else {
        pivot.position.x = -0.85;
        panel = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.55, 0.08), mat);
        panel.position.set(0.85, 1.275, 0); panel.castShadow = true; panel.receiveShadow = true;
        pivot.add(panel);
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 5), m.brass); knob.position.set(0.7, -0.1, 0.06); panel.add(knob);
        const knob2 = knob.clone(); knob2.position.z = -0.06; panel.add(knob2);
        if (def.front) { // grande porte : cire noire
          const wax = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshStandardMaterial({ color: 0x050302, roughness: 0.3 }));
          wax.scale.z = 0.4; wax.position.set(0.75, 0, 0.06); panel.add(wax);
          this.frontWax = wax;
        }
        if (def.secret) panel.material = m.woodDark;
      }
      const door = {
        ch: c.ch, def, cell: c, wx, wz, axis: c.axis, group: g, pivot, panel,
        open: !!def.open, angle: 0, target: 0, locked: !!def.lock, unlockedOneWay: false,
      };
      if (door.open) { door.target = door.angle = def.grate ? 2.5 : 1.75; this.applyDoor(door); }
      panel.traverse(o => { o.userData.door = door; });
      c.door = door; this.doors[c.ch] = door;
    }
  }
  applyDoor(d) {
    if (d.def.grate) d.pivot.position.y = d.angle;
    else d.pivot.rotation.y = d.angle;
  }
  // Ouvre une porte en s'écartant de la position (x,z) donnée
  openDoor(d, fromX, fromZ) {
    d.open = true;
    if (d.def.grate) { d.target = 2.5; return; }
    // axe local du battant : x ; le groupe est tourné pour les portes 'z'
    const local = d.axis === 'x' ? (fromZ - d.wz) : -(fromX - d.wx);
    d.target = local > 0 ? 1.75 : -1.75;
  }
  closeDoor(d) { d.open = false; d.target = 0; }
  doorSlab(d) {
    const t = 0.18, h = CELL / 2;
    return d.axis === 'x' ? { x0: d.wx - h, x1: d.wx + h, z0: d.wz - t, z1: d.wz + t } : { x0: d.wx - t, x1: d.wx + t, z0: d.wz - h, z1: d.wz + h };
  }

  // ------------------------------------------------------------------
  //  Mobilier
  // ------------------------------------------------------------------
  placeGroup(g, x, z, r, yOff = 0) {
    const wx = x * CELL, wz = z * CELL;
    g.position.set(wx, this.floorAt(wx, wz) + yOff, wz);
    g.rotation.y = (r || 0) * Math.PI / 2;
    g.traverse(o => { if (o.isMesh && o.castShadow === undefined) o.castShadow = true; });
    this.root.add(g);
  }
  addBox(x, z, size, r) {
    if (!size) return;
    let [w, d] = size; if ((r || 0) % 2) [w, d] = [d, w];
    const wx = x * CELL, wz = z * CELL;
    const b = { x0: wx - w / 2, x1: wx + w / 2, z0: wz - d / 2, z1: wz + d / 2 };
    for (let cz = Math.floor(b.z0 / CELL); cz <= Math.floor(b.z1 / CELL); cz++)
      for (let cx = Math.floor(b.x0 / CELL); cx <= Math.floor(b.x1 / CELL); cx++) {
        const k = cz * 1000 + cx; if (!this.propHash.has(k)) this.propHash.set(k, []);
        this.propHash.get(k).push(b);
      }
    return b;
  }
  buildProps() {
    for (const p of PROPS) {
      const c = this.cellAt(p.x * CELL, p.z * CELL);
      const ctx = { ceil: c ? (c.ceil - c.floor) : 4 };
      const b = BUILDERS[p.t](p, ctx);
      this.placeGroup(b.group, p.x, p.z, p.r, p.y || 0);
      this.addBox(p.x, p.z, b.size, p.r);
      b.group.traverse(o => { if (o.isSprite && o.userData.flame) this.flames.push(o); });
      if (p.id) { this.propById[p.id] = { def: p, group: b.group, parts: b.parts || {} }; b.group.traverse(o => { o.userData.prop = p.id; }); }
      else this.mergeStatic(b.group);
    }
    for (const h of HIDES) {
      const b = buildHide(h.kind);
      this.placeGroup(b.group, h.x, h.z, h.rot);
      this.addBox(h.x, h.z, b.size, h.rot);
      const eye = b.eye.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), h.rot * Math.PI / 2).add(b.group.position);
      const yaw = h.rot * Math.PI / 2; // orientation de la façade
      const front = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
      const hide = { def: h, group: b.group, parts: b.parts, eye, front, yaw: Math.atan2(-front.x, -front.z), exit: b.group.position.clone().addScaledVector(front, h.kind === 'wardrobe' ? 0.95 : 0.85) };
      b.group.traverse(o => { o.userData.hide = hide; });
      this.hides.push(hide);
    }
    for (const s of SAVEPOINTS) {
      const b = buildSavepoint(s.kind);
      this.placeGroup(b.group, s.x, s.z, s.rot);
      this.addBox(s.x, s.z, b.size, s.rot);
      const yaw = s.rot * Math.PI / 2, front = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
      const lightPos = b.group.position.clone().addScaledVector(front, b.lightZ); lightPos.y += b.lightY;
      const sp = { def: s, group: b.group, flames: b.flames, lit: false, respawn: b.group.position.clone().addScaledVector(front, 1.4) };
      // la caméra regarde vers -z quand yaw = 0 → réapparition dos au foyer
      sp.respawnYaw = Math.atan2(-front.x, -front.z);
      sp.light = this.addLight(lightPos, s.kind === 'fireplace' ? 0xff7a30 : 0xffb060, s.kind === 'fireplace' ? 8 : 4, s.kind === 'fireplace' ? 12 : 9, 1, b.flames);
      sp.light.active = false; b.flames.forEach(f => (f.visible = false));
      b.group.traverse(o => { o.userData.save = sp; });
      this.savepoints.push(sp);
    }
  }
  setSaveLit(sp, lit) {
    sp.lit = lit; sp.light.active = lit; sp.flames.forEach(f => (f.visible = lit));
  }

  // ------------------------------------------------------------------
  //  Lumières : sources logiques + réserve de PointLight
  // ------------------------------------------------------------------
  addLight(pos, color, int, range, flicker = 1, flames = []) {
    const l = { pos, color: new THREE.Color(color), int, range, flicker, flames, active: true, phase: Math.random() * 100, dim: 1 };
    this.lights.push(l); return l;
  }
  buildLightSources() {
    for (const L of LIGHTS) {
      const wx = L.x * CELL, wz = L.z * CELL; const y = this.floorAt(wx, wz) + L.y;
      const pos = new THREE.Vector3(wx, y, wz);
      let flames = [];
      if (L.kind !== 'none' && L.kind !== 'moon') {
        const b = buildLightMesh(L.kind);
        b.group.position.copy(pos); b.group.rotation.y = (L.r || 0) * Math.PI / 2; this.root.add(b.group);
        b.group.traverse(o => { if (o.isSprite) flames.push(o); });
        this.mergeStatic(b.group);
        this.flames.push(...flames);
        if (L.kind === 'sconce') pos.add(new THREE.Vector3(Math.sin((L.r || 0) * Math.PI / 2), 0, Math.cos((L.r || 0) * Math.PI / 2)).multiplyScalar(0.25));
      }
      const moon = L.kind === 'moon';
      const color = L.color || (moon ? 0x7088c0 : L.kind === 'ember' ? 0xff4a18 : 0xffa255);
      const int = L.int || (moon ? 4 : L.kind === 'ember' ? 2.5 : L.kind === 'lamp' ? 5 : 3);
      this.addLight(pos, color, int, L.range || (moon ? 9 : 7), moon ? 0.1 : 1, flames);
    }
    // cierges des leviers de la crypte
    for (let i = 0; i < 4; i++) {
      const p = this.propById['lever' + i]; if (!p) continue;
      const f = p.parts.flame; const pos = new THREE.Vector3(); f.getWorldPosition(pos);
      p.light = this.addLight(pos, 0xffaa50, 2.5, 6, 1, [f]);
    }
  }
  buildPool() {
    this.pool = [];
    for (let i = 0; i < POOL_SIZE; i++) {
      const l = new THREE.PointLight(0xffaa55, 0, 8, 2);
      this.scene.add(l); this.pool.push(l);
    }
  }
  // Affecte les lumières les plus proches du joueur aux PointLight de la réserve
  updateLights(t, px, py, pz, ghostPos, ghostActive, reduceFx) {
    for (const f of this.flames) {
      if (!f.visible) continue;
      const s = f.userData.base * (0.85 + 0.15 * Math.sin(t * 13 + f.id) + 0.08 * Math.sin(t * 31 + f.id * 3));
      f.scale.set(s, s * 1.5, 1);
    }
    const cand = [];
    for (const l of this.lights) {
      if (!l.active) continue;
      const dx = l.pos.x - px, dy = (l.pos.y - py) * 2, dz = l.pos.z - pz;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < 30 * 30) cand.push([d2 - l.int * 4, l]);
    }
    cand.sort((a, b) => a[0] - b[0]);
    for (let i = 0; i < this.pool.length; i++) {
      const pl = this.pool[i], c = cand[i];
      if (!c) { pl.intensity = 0; continue; }
      const l = c[1];
      // vacillement ; plus fort quand la Veilleuse est proche
      let near = 0;
      if (ghostActive && ghostPos) { const gd = ghostPos.distanceTo(l.pos); near = THREE.MathUtils.clamp(1 - gd / 12, 0, 1); }
      const fl = l.flicker * (reduceFx ? 0.3 : 1);
      let k = 1 + fl * (0.08 * Math.sin(t * 9 + l.phase) + 0.05 * Math.sin(t * 23 + l.phase * 2));
      if (near > 0) {
        const n = Math.sin(t * 37 + l.phase) * Math.sin(t * 11.3 + l.phase * 0.7);
        k *= 1 - near * (reduceFx ? 0.35 : 0.75) * (0.5 + 0.5 * (n > 0.2 ? 1 : n));
      }
      pl.position.copy(l.pos); pl.color.copy(l.color); pl.distance = l.range; pl.intensity = l.int * k * l.dim;
      for (const f of l.flames) f.material.opacity = THREE.MathUtils.clamp(k, 0.15, 1);
    }
  }

  // ------------------------------------------------------------------
  //  Objets ramassables
  // ------------------------------------------------------------------
  buildItems() {
    const m = mats();
    for (const it of ITEMS) {
      const g = new THREE.Group();
      if (it.kind === 'key') {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.01, 5, 10), m.brass); ring.rotation.x = Math.PI / 2; g.add(ring);
        const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 0.12), m.brass); shaft.position.z = 0.09; g.add(shaft);
        const bit = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.03, 0.02), m.brass); bit.position.set(0, -0.015, 0.14); g.add(bit);
        g.position.y = 0.012;
      } else if (it.kind === 'oil') {
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.14, 8), new THREE.MeshStandardMaterial({ color: 0xc08020, emissive: 0x3a2000, roughness: 0.2, metalness: 0.2, transparent: true, opacity: 0.85 }));
        b.position.y = 0.07; g.add(b);
        const n = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.06, 6), m.woodDark); n.position.y = 0.17; g.add(n);
      } else if (it.kind === 'note') {
        const b = new THREE.Mesh(new THREE.OctahedronGeometry(0.06), new THREE.MeshStandardMaterial({ color: 0xd0a040, emissive: 0x6a4a10, metalness: 0.8, roughness: 0.3 }));
        b.position.y = 0.08; g.add(b); g.userData.spin = b;
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffd080, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.6 }));
        s.scale.set(0.35, 0.35, 1); s.position.y = 0.08; g.add(s);
      } else {
        const p = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.28), new THREE.MeshStandardMaterial({ color: 0xd8ccaa, emissive: 0x1c1810, roughness: 1, side: THREE.DoubleSide }));
        p.rotation.x = -Math.PI / 2; p.rotation.z = 0.3; p.position.y = 0.006; g.add(p);
      }
      g.position.set(it.x * CELL, it.y, it.z * CELL);
      // zone de sélection plus large que l'objet
      const hit = new THREE.Mesh(new THREE.SphereGeometry(0.2, 6, 4), new THREE.MeshBasicMaterial({ visible: false }));
      hit.position.y = 0.06; g.add(hit);
      const item = { def: it, group: g, taken: false, hidden: !!it.inside };
      g.visible = !it.inside;
      g.traverse(o => { o.userData.item = item; });
      this.root.add(g); this.items[it.id] = item;
    }
  }

  // ------------------------------------------------------------------
  //  Poussière en suspension autour du joueur
  // ------------------------------------------------------------------
  buildDust() {
    const N = 500, pos = new Float32Array(N * 3);
    for (let i = 0; i < N * 3; i++) pos[i] = (Math.random() - 0.5) * 16;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.dust = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.025, color: 0xbba890, transparent: true, opacity: 0.55, depthWrite: false, map: glowTex(), blending: THREE.AdditiveBlending }));
    this.dust.frustumCulled = false;
    this.scene.add(this.dust);
  }
  updateDust(dt, center, t) {
    const a = this.dust.geometry.attributes.position, p = a.array;
    for (let i = 0; i < p.length; i += 3) {
      p[i] += Math.sin(t * 0.3 + i) * 0.05 * dt; p[i + 1] -= 0.03 * dt; p[i + 2] += Math.cos(t * 0.27 + i) * 0.05 * dt;
      for (let k = 0; k < 3; k++) {
        const c = k === 0 ? center.x : k === 1 ? center.y : center.z;
        const r = k === 1 ? 3 : 8;
        if (p[i + k] < c - r) p[i + k] += 2 * r; else if (p[i + k] > c + r) p[i + k] -= 2 * r;
      }
    }
    a.needsUpdate = true;
  }

  // ------------------------------------------------------------------
  //  Collisions (cercle contre boîtes alignées)
  // ------------------------------------------------------------------
  collide(pos, r) {
    const push = (b) => {
      const qx = Math.max(b.x0, Math.min(pos.x, b.x1)), qz = Math.max(b.z0, Math.min(pos.z, b.z1));
      let dx = pos.x - qx, dz = pos.z - qz; const d2 = dx * dx + dz * dz;
      if (d2 >= r * r) return;
      if (d2 > 1e-8) { const d = Math.sqrt(d2); pos.x += dx / d * (r - d); pos.z += dz / d * (r - d); }
      else { // centre dans la boîte : sortie par le côté le plus proche
        const opts = [[pos.x - b.x0 + r, -1, 0], [b.x1 - pos.x + r, 1, 0], [pos.z - b.z0 + r, 0, -1], [b.z1 - pos.z + r, 0, 1]];
        opts.sort((a, c) => a[0] - c[0]); pos.x += opts[0][1] * opts[0][0]; pos.z += opts[0][2] * opts[0][0];
      }
    };
    for (let it = 0; it < 3; it++) {
      const cx0 = Math.floor((pos.x - r) / CELL), cx1 = Math.floor((pos.x + r) / CELL);
      const cz0 = Math.floor((pos.z - r) / CELL), cz1 = Math.floor((pos.z + r) / CELL);
      for (let cz = cz0; cz <= cz1; cz++) for (let cx = cx0; cx <= cx1; cx++) {
        const c = this.cell(cx, cz);
        if (!c) push({ x0: cx * CELL, x1: cx * CELL + CELL, z0: cz * CELL, z1: cz * CELL + CELL });
        else if (c.kind === 'door' && !c.door.open) push(this.doorSlab(c.door));
        const list = this.propHash.get(cz * 1000 + cx);
        if (list) for (const b of list) push(b);
      }
    }
  }

  // Ligne de vue (murs et portes fermées, sauf grilles)
  los(ax, az, bx, bz, wallsOnly = false) {
    const dx = bx - ax, dz = bz - az, d = Math.hypot(dx, dz);
    const n = Math.ceil(d / 0.3);
    for (let i = 1; i < n; i++) {
      const c = this.cellAt(ax + dx * i / n, az + dz * i / n);
      if (!c) return false;
      if (!wallsOnly && c.kind === 'door' && !c.door.open && !c.door.def.grate) return false;
    }
    return true;
  }
  // Case franchissable pour la Veilleuse (elle ignore les meubles)
  walkable(cx, cz, allowOutside = false) {
    const c = this.cell(cx, cz); if (!c) return false;
    if (!allowOutside && c.room && c.room.outside) return false;
    if (c.kind === 'door' && c.door.def.front && !allowOutside) return false;
    return true;
  }
}
