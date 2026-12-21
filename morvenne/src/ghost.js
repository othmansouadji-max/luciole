// La Veilleuse : modèle et intelligence (machine à états)
//  patrol → investigate (bruit) → chase (à vue) → search (dernière position) → patrol
import * as THREE from 'three';
import { CELL, PATROL } from './castle.js';
import { findPath } from './nav.js';
import { flame } from './props.js';
import { WHISPERS } from './story.js';

// ---------- Modèle ----------
export function buildGhostModel(dark = false) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: dark ? 0x050505 : 0xc8ccd4, emissive: dark ? 0x000000 : 0x1a2433, roughness: 1,
    transparent: true, opacity: dark ? 0.85 : 0.9, side: THREE.DoubleSide, depthWrite: true,
  });
  // robe en cloche, ourlet déchiré
  const pts = [];
  for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new THREE.Vector2(0.12 + Math.pow(1 - t, 1.6) * 0.5, t * 1.45)); }
  const dressG = new THREE.LatheGeometry(pts, 14);
  const pos = dressG.attributes.position;
  for (let i = 0; i < pos.count; i++) if (pos.getY(i) < 0.05) pos.setY(i, pos.getY(i) - Math.random() * 0.25);
  dressG.computeVertexNormals();
  const dress = new THREE.Mesh(dressG, mat); dress.position.y = 0.05; g.add(dress);
  // buste et tête
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.45, 8), mat); torso.position.y = 1.65; g.add(torso);
  const headMat = new THREE.MeshStandardMaterial({ color: dark ? 0x030303 : 0xdcd8d0, emissive: dark ? 0 : 0x202020, roughness: 0.9, transparent: true, opacity: 1 });
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), headMat); head.position.y = 2.0; head.scale.set(0.9, 1.15, 0.95); g.add(head);
  // orbites noires
  const eyeM = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true });
  for (const sx of [-0.045, 0.045]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), eyeM); e.position.set(sx, 2.03, 0.105); e.scale.z = 0.5; g.add(e); }
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), eyeM); mouth.position.set(0, 1.92, 0.115); mouth.scale.set(1, 1.8, 0.5); g.add(mouth);
  // chevelure et voile
  const hairM = new THREE.MeshStandardMaterial({ color: 0x0a0806, roughness: 1, side: THREE.DoubleSide, transparent: true, opacity: 0.95 });
  const hair = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.24, 0.9, 10, 1, true, Math.PI * 0.15, Math.PI * 1.7), hairM);
  hair.position.y = 1.7; hair.rotation.y = Math.PI; g.add(hair);
  const veil = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.3, 12, 1, true), new THREE.MeshStandardMaterial({ color: dark ? 0 : 0x9aa0aa, transparent: true, opacity: dark ? 0.6 : 0.35, side: THREE.DoubleSide, depthWrite: false }));
  veil.position.set(0, 1.55, -0.05); g.add(veil);
  // bras : l'un tient une bougie
  const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.75, 6), mat); armL.position.set(-0.2, 1.42, 0.1); armL.rotation.z = 0.2; armL.rotation.x = -0.25; g.add(armL);
  const armR = new THREE.Group(); armR.position.set(0.18, 1.78, 0.02); g.add(armR);
  const ar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.7, 6), mat); ar.position.y = -0.33; armR.add(ar);
  armR.rotation.x = -1.1;
  const candleHolder = new THREE.Group(); candleHolder.position.set(0, -0.7, 0); armR.add(candleHolder);
  let candle = null;
  if (!dark) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.14, 6), new THREE.MeshStandardMaterial({ color: 0xd8d8d0, emissive: 0x333333 }));
    c.rotation.x = 1.1; candleHolder.add(c);
    candle = flame(0xa0c8ff, 0.2); candle.position.set(0, 0.06, 0.08); candleHolder.add(candle);
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = !dark; } });
  return { group: g, mats: [mat, headMat, hairM, veil.material, eyeM], candle, head, armR };
}

function setOpacity(model, a) {
  const base = [0.9, 1, 0.95, 0.35, 1];
  model.mats.forEach((m, i) => { m.opacity = base[i] * a; });
  if (model.candle) model.candle.material.opacity = a;
}

// ---------- IA ----------
export class Ghost {
  constructor(game) {
    this.game = game; this.world = game.world;
    this.model = buildGhostModel(false);
    game.scene.add(this.model.group);
    this.pos = new THREE.Vector3(8 * CELL, 0, 24 * CELL);
    this.yaw = 0; this.state = 'idle'; this.active = false; this.visible = false;
    this.path = null; this.pi = 0; this.wait = 0; this.repath = 0;
    this.detect = 0; this.lastSeen = new THREE.Vector3(); this.lost = 0; this.searchT = 0;
    this.whisperT = 4; this.sinceNear = 0; this.cooldown = 0; this.doorWait = 0;
    this.sawHide = null; this.hideSuspicion = 0; this.inspect = null; this.bob = 0;
    this.light = this.world.addLight(new THREE.Vector3(), 0x90b8ff, 3.2, 8, 1.2, this.model.candle ? [this.model.candle] : []);
    this.light.active = false;
    this.setVisible(false);
    this.allowOutside = false; this.follow = false;
    this.tgt = null;   // joueur visé (local ou distant, en coopération)
    this.remote = false; this.net = null; // invité : marionnette pilotée par l'hôte
  }
  // Joueurs présents (le joueur local + les joueurs distants en coopération)
  targets() { return this.game.targets(); }
  hideIndex(h) { return h ? this.world.hides.indexOf(h) : -1; }
  setVisible(v) { this.visible = v; this.model.group.visible = v; this.light.active = v && !!this.model.candle; }
  place(x, z) { this.pos.set(x, this.world.floorAt(x, z), z); this.path = null; }

  // Active l'IA à une position
  activate(x, z, state = 'patrol') {
    this.active = true; this.place(x, z); this.setVisible(true); setOpacity(this.model, 1);
    this.state = state; this.detect = 0; this.wait = 1; this.path = null;
  }
  deactivate() { this.active = false; this.state = 'idle'; this.setVisible(false); }
  // Traque immédiate à partir d'un point (cri de la crypte)
  hunt(x, z, seenX, seenZ) {
    this.activate(x, z, 'chase'); this.lastSeen.set(seenX, this.world.floorAt(seenX, seenZ), seenZ); this.detect = 1.2;
    this.tgt = this.nearest(seenX, seenZ); this.lost = 0; this.repath = 0;
  }
  // Fuite finale : elle poursuit sans relâche, jusque dehors
  startFollow(seenX, seenZ) {
    this.script = false; this.follow = true; this.allowOutside = true; this.active = true; this.setVisible(true);
    this.state = 'chase'; this.detect = 1.2; this.lastSeen.set(seenX, this.world.floorAt(seenX, seenZ), seenZ);
    this.tgt = this.nearest(seenX, seenZ); this.lost = 0;
  }
  // Boîte assemblée : elle vient attendre sur le seuil de la chapelle
  toChapel() {
    this.script = 'chapel'; this.setVisible(true); setOpacity(this.model, 1); this.active = true; this.state = 'idle';
    this.place(21 * CELL, 38.5 * CELL); this.chapelT = 0;
  }
  nearest(x, z) {
    let best = null, bd = 1e9;
    for (const t of this.targets()) { const d = Math.hypot(t.pos.x - x, t.pos.z - z); if (d < bd) { bd = d; best = t; } }
    return best;
  }

  get diff() { return this.game.diff; }
  speed() {
    const d = this.diff, notes = this.game.S.notes.length;
    if (this.follow) return 2.25;
    if (this.state === 'chase') return d.ghostChase + notes * d.perNote;
    if (this.state === 'investigate') return (d.ghostPatrol + notes * 0.05) * 1.35;
    return d.ghostPatrol + notes * 0.05;
  }

  // Bruit entendu (sprint, porte, objet tombé…)
  hear(x, z, radius) {
    if (!this.active || this.cooldown > 0 || this.state === 'chase' || this.state === 'inspect' || this.follow) return;
    const los = this.world.los(this.pos.x, this.pos.z, x, z);
    const d = Math.hypot(x - this.pos.x, z - this.pos.z) * (los ? 1 : 1.5);
    if (d > radius * this.diff.hearing) return;
    this.goInvestigate(x, z);
  }
  goInvestigate(x, z) {
    const first = this.state !== 'investigate';
    this.state = 'investigate'; this.target = new THREE.Vector3(x, 0, z); this.setPath(x, z); this.wait = 0;
    if (first) this.say('investigate');
  }
  setPath(x, z) {
    this.path = findPath(this.world, this.pos.x, this.pos.z, x, z, this.allowOutside);
    this.pi = this.path && this.path.length > 1 ? 1 : 0; // le premier point est la case de départ
  }
  // Choix d'une destination de patrouille (avec « directeur » qui la rapproche du joueur)
  pickPatrol() {
    const ts = this.targets();
    const p = (ts.length ? ts[Math.floor(Math.random() * ts.length)] : this.game.player).pos; const S = this.game.S;
    const zones = [1]; if (S.flags.zone2) zones.push(2); if (S.flags.zone3) zones.push(3); if (S.flags.zone4) zones.push(4);
    let pts = [];
    const pz = this.world.zoneAt(p.x, p.z);
    const approach = this.sinceNear > 45;
    for (const z of zones) for (const w of PATROL[z]) {
      const wx = w[0] * CELL, wz = w[1] * CELL; const d = Math.hypot(wx - p.x, wz - p.z);
      let weight = z === pz ? 3 : 1;
      if (approach) weight = d > 8 ? 30 / (d + 4) : 0.1;
      if (Math.hypot(wx - this.pos.x, wz - this.pos.z) < 4) weight *= 0.1;
      pts.push([weight, wx, wz]);
    }
    const tot = pts.reduce((a, b) => a + b[0], 0); let r = Math.random() * tot;
    for (const q of pts) { r -= q[0]; if (r <= 0) return [q[1], q[2]]; }
    return [pts[0][1], pts[0][2]];
  }

  // Perception visuelle du joueur
  canSee(pl) {
    if (!pl || pl.hidden) return 0;
    const dx = pl.pos.x - this.pos.x, dz = pl.pos.z - this.pos.z, dy = Math.abs(pl.pos.y - this.pos.y);
    const d = Math.hypot(dx, dz);
    if (dy > 2.5) return 0;
    const lantern = pl.lanternLit;
    const chase = this.state === 'chase';
    let range = lantern ? (chase ? 26 : 17) : (chase ? 10 : 6.5);
    if (pl.crouching) range *= lantern ? 0.75 : 0.55;
    range *= this.diff.sight;
    if (d > range) return 0;
    const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
    const cos = (dx * fx + dz * fz) / (d || 1);
    if (!chase && d > 2.2 && cos < Math.cos(1.15)) return 0;
    if (!this.world.los(this.pos.x, this.pos.z, pl.pos.x, pl.pos.z)) return 0;
    return 1 - d / range;
  }

  say(kind) {
    const list = WHISPERS[kind]; if (!list) return;
    const line = list[Math.floor(Math.random() * list.length)];
    this.whisperT = 6 + Math.random() * 8;
    this.sayLine(kind, line);
    if (this.game.coop) this.game.coop.onSay(kind, line);
  }
  // Joue un murmure (aussi appelé chez les invités quand l'hôte le diffuse)
  sayLine(kind, line) {
    this.game.audio.whisper(this.pos, kind === 'chase' ? 1.4 : 1);
    const d = this.pos.distanceTo(this.game.player.pos);
    if (d < 16) this.game.ui.subtitle(line, kind === 'chase' ? 2.5 : 3.5);
  }

  update(dt) {
    const t = this.game.time;
    // animation (flottement, balancement)
    this.bob += dt;
    const g = this.model.group;
    g.position.set(this.pos.x, this.pos.y + 0.08 + Math.sin(this.bob * 1.6) * 0.05, this.pos.z);
    g.rotation.y = this.yaw;
    g.rotation.z = Math.sin(this.bob * 0.9) * 0.03;
    if (this.model.candle) {
      const v = new THREE.Vector3(); this.model.candle.getWorldPosition(v); this.light.pos.copy(v);
      const s = 0.2 * (0.85 + Math.sin(t * 17) * 0.15); this.model.candle.scale.set(s, s * 1.5, 1);
    }
    if (this.remote) { this.updateRemote(dt); return; }
    if (this.script === 'chapel') { // marche lente jusqu'au seuil de la chapelle
      this.chapelT += dt; this.pos.x = Math.min(25.6 * CELL, this.pos.x + dt * 1.2);
      this.pos.y = this.world.floorAt(this.pos.x, this.pos.z); this.yaw = Math.PI / 2;
      return;
    }
    if (!this.active || this.script) return;
    if (this.cooldown > 0) this.cooldown -= dt;

    // ----- choix de la cible parmi les joueurs
    const ts = this.targets();
    if (!ts.length) { // personne à portée (tous en pause ou attrapés)
      if (this.state === 'chase' || this.state === 'inspect') { this.startSearch(this.lastSeen, 8); this.game.onChaseEnd(); }
      return;
    }
    let best = null, bestSee = 0;
    if (this.cooldown <= 0) for (const t of ts) { const v = this.canSee(t); if (v > bestSee) { bestSee = v; best = t; } }
    const keep = this.tgt && ts.includes(this.tgt);
    if (this.state === 'chase' && keep && (this.follow || this.canSee(this.tgt) > 0 || !best)) { /* on garde sa proie */ }
    else if (best) this.tgt = best;
    else if (!keep) this.tgt = this.nearest(this.pos.x, this.pos.z);
    const pl = this.tgt;
    const see = this.cooldown > 0 ? 0 : this.canSee(pl);
    const distP = this.pos.distanceTo(pl.pos);
    let minD = 1e9; for (const t of ts) minD = Math.min(minD, this.pos.distanceTo(t.pos));
    if (minD < 12) this.sinceNear = 0; else this.sinceNear += dt;

    // ----- perception
    if (see > 0) {
      const rate = (pl.lanternLit ? 1.5 : 0.8) * (0.4 + see * 1.6);
      this.detect = Math.min(1.2, this.detect + dt * rate * (this.state === 'investigate' || this.state === 'search' ? 1.8 : 1));
      if (distP < 2.4) this.detect = 1.2;
      this.lastSeen.copy(pl.pos);
    } else this.detect = Math.max(0, this.detect - dt * 0.25);

    if (this.state !== 'chase' && this.state !== 'inspect' && this.detect >= 1) {
      this.state = 'chase'; this.lost = 0; this.repath = 0; this.say('chase');
      this.game.onChaseStart();
    } else if ((this.state === 'patrol') && this.detect > 0.45 && see > 0) {
      this.goInvestigate(pl.pos.x, pl.pos.z); // quelque chose a bougé…
    }

    // ----- états
    switch (this.state) {
      case 'patrol':
        if (!this.path || this.pi >= this.path.length) {
          if (this.wait > 0) { this.wait -= dt; this.lookAround(dt); break; }
          const [x, z] = this.pickPatrol(); this.setPath(x, z);
          if (!this.path) this.wait = 1;
        }
        this.walk(dt, () => { this.wait = 2 + Math.random() * 4; if (Math.random() < 0.5) this.say('patrol'); });
        break;
      case 'investigate':
        if (!this.path || this.pi >= this.path.length) {
          this.wait += dt; this.lookAround(dt);
          if (this.wait > 3) this.startSearch(this.target, 7);
          break;
        }
        this.walk(dt, () => { this.wait = 0; });
        break;
      case 'chase': {
        const knows = see > 0 || this.follow; // en fuite finale, elle sait toujours où vous êtes
        if (knows) { this.lost = 0; this.lastSeen.copy(pl.pos); } else this.lost += dt;
        // le joueur s'est caché sous ses yeux
        if (pl.hidden && pl.hiddenSeen) { this.goInspect(pl.hidden); break; }
        this.repath -= dt;
        const target = knows ? pl.pos : this.lastSeen;
        const direct = knows && distP < 5 && Math.abs(pl.pos.y - this.pos.y) < 0.8;
        if (direct) { this.path = [[target.x, target.z]]; this.pi = 0; }
        else if (this.repath <= 0) { this.setPath(target.x, target.z); this.repath = 0.5; }
        this.walk(dt);
        for (const t of ts) if (!t.hidden && this.pos.distanceTo(t.pos) < 1.05) { this.catch(t); return; }
        if (this.lost > 2.8) { this.startSearch(this.lastSeen, 14); this.game.onChaseEnd(); }
        break;
      }
      case 'search':
        this.searchT -= dt;
        if (this.searchT <= 0) { this.state = 'patrol'; this.path = null; this.wait = 1; break; }
        if (!this.path || this.pi >= this.path.length) {
          if (this.wait > 0) { this.wait -= dt; this.lookAround(dt); break; }
          const p = this.randomNear(this.searchCenter, 6);
          if (p) this.setPath(p[0], p[1]);
          this.wait = 1.2 + Math.random() * 1.5;
          if (Math.random() < 0.35) this.say('search');
        }
        this.walk(dt);
        break;
      case 'inspect': {
        const h = this.inspect;
        if (!this.path || this.pi >= this.path.length) {
          this.faceTo(h.group.position.x, h.group.position.z, dt);
          this.wait -= dt;
          if (this.wait <= 0) {
            const found = ts.find(t => t.hidden === h);
            if (found) { this.catch(found, h); return; }
            this.game.openHideAnim(h, true);
            this.startSearch(this.pos, 8);
          }
        } else this.walk(dt);
        break;
      }
    }

    // ----- soupçons quand un joueur est caché à proximité (souffle)
    let hp = null, hd = 1e9;
    for (const t of ts) if (t.hidden) { const d = this.pos.distanceTo(t.hidden.group.position); if (d < hd) { hd = d; hp = t; } }
    if (hp && this.state !== 'inspect') {
      const d = hd;
      if (d < 5 && this.state !== 'patrol' || d < 3) {
        if (!hp.holdingBreath) this.hideSuspicion += dt * (1 - d / 5.5) * (0.45 + this.game.fear * 0.5);
        else this.hideSuspicion = Math.max(0, this.hideSuspicion - dt * 0.15);
        if (this.hideSuspicion >= 1) this.goInspect(hp.hidden);
      } else this.hideSuspicion = Math.max(0, this.hideSuspicion - dt * 0.2);
    } else this.hideSuspicion = Math.max(0, this.hideSuspicion - dt * 0.3);

    this.whisperT -= dt;
    if (this.whisperT <= 0 && minD < 22) this.say(this.state === 'chase' ? 'chase' : this.state === 'search' ? 'search' : this.state === 'investigate' ? 'investigate' : 'patrol');
  }

  // Un joueur est attrapé (local ou distant)
  catch(t, h) {
    if (t === this.game.player) this.game.onCaught(h);
    else if (this.game.coop) this.game.coop.catchRemote(t, h);
  }
  // Invité : suit l'état diffusé par l'hôte, en douceur
  updateRemote(dt) {
    const n = this.net; if (!n || this.script) return;
    if (n.v !== this.visible) this.setVisible(n.v);
    if (n.a && !this.active) setOpacity(this.model, 1);
    this.active = n.a; this.state = n.s; this.follow = n.f;
    this.inspect = n.i >= 0 ? this.world.hides[n.i] : null; this.wait = n.w;
    const k = Math.min(1, dt * 10);
    if (this.pos.distanceTo(n.pos) > 4) this.pos.copy(n.pos);
    else this.pos.lerp(n.pos, k);
    let d = n.yaw - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); this.yaw += d * k;
  }
  goInspect(h) {
    this.state = 'inspect'; this.inspect = h; this.hideSuspicion = 0;
    const e = h.exit; this.setPath(e.x, e.z); this.wait = 1.1;
    this.say('search');
  }
  startSearch(center, dur) {
    this.state = 'search'; this.searchCenter = center.clone(); this.searchT = dur; this.path = null; this.wait = 0.5;
  }
  randomNear(c, r) {
    for (let i = 0; i < 12; i++) {
      const x = c.x + (Math.random() - 0.5) * 2 * r, z = c.z + (Math.random() - 0.5) * 2 * r;
      const cell = this.world.cellAt(x, z);
      if (cell && this.world.walkable(cell.x, cell.z) && Math.abs(this.world.floorAt(x, z) - c.y) < 1.5) return [x, z];
    }
    return null;
  }
  lookAround(dt) { this.yaw += Math.sin(this.game.time * 0.8) * dt * 0.8; }
  faceTo(x, z, dt) {
    const want = Math.atan2(x - this.pos.x, z - this.pos.z);
    let d = want - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
    this.yaw += d * Math.min(1, dt * 5);
  }
  // Déplacement le long du chemin ; ouvre les portes au passage
  walk(dt, onArrive) {
    if (!this.path || this.pi >= this.path.length) return;
    if (this.doorWait > 0) { this.doorWait -= dt; return; }
    const [tx, tz] = this.path[this.pi];
    const dx = tx - this.pos.x, dz = tz - this.pos.z, d = Math.hypot(dx, dz);
    const sp = this.speed();
    if (d < 0.25) { this.pi++; if (this.pi >= this.path.length && onArrive) onArrive(); return; }
    const step = Math.min(d, sp * dt);
    const nx = this.pos.x + dx / d * step, nz = this.pos.z + dz / d * step;
    // porte fermée devant ?
    const c = this.world.cellAt(nx + dx / d * 0.6, nz + dz / d * 0.6);
    if (c && c.kind === 'door' && !c.door.open) {
      const door = c.door;
      if (!door.locked && !door.def.sealed && !door.def.grate && !(door.def.oneWay && !door.unlockedOneWay)) {
        this.world.openDoor(door, this.pos.x, this.pos.z);
        this.game.audio.door(door, this.state === 'chase' ? 'slam' : 'creak', true);
        this.doorWait = this.state === 'chase' ? 0.2 : 0.8; return;
      }
      // portes verrouillées : elle passe au travers, en spectre
    }
    this.pos.x = nx; this.pos.z = nz;
    const fy = this.world.floorAt(nx, nz); this.pos.y += (fy - this.pos.y) * Math.min(1, dt * 8);
    this.faceTo(this.pos.x + dx, this.pos.z + dz, dt);
  }
}
