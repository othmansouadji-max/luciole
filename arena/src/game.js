// Logique de partie : combattants, tirs, roquettes, ramassages, modes, zone
import * as THREE from 'three';
import { WEAPONS, DIFFICULTY, MODES, PICKUPS, PLAYER, BOT_NAMES, BOT_COLORS, MAP_HALF } from './config.js';
import { Waves } from './zombie.js';
import { Fighter } from './fighter.js';
import { BotBrain } from './bot.js';
import { PlayerController } from './player.js';
import { makePickupMesh } from './models.js';
import { sound } from './audio.js';

const _v = new THREE.Vector3(), _n = new THREE.Vector3();

class Zone {
  constructor(game, cfg) {
    this.game = game; this.cfg = cfg;
    this.center = new THREE.Vector3(0, 0, 0);
    this.radius = cfg.startRadius;
    this.from = { c: this.center.clone(), r: this.radius };
    this.next = null; this.phase = 0; this.stage = 'wait'; this.t = cfg.phases[0].wait;
    this.pickNext();
    const geo = new THREE.CylinderGeometry(1, 1, 80, 64, 1, true);
    this.mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x4aa8ff, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }));
    this.mesh.position.y = 20;
    game.scene.add(this.mesh);
    this.dmgT = 0;
  }
  pickNext() {
    const ph = this.cfg.phases[this.phase];
    if (!ph) { this.next = null; return; }
    const maxOff = Math.max(0, this.radius - ph.radius) * 0.8;
    const a = Math.random() * Math.PI * 2, r = Math.random() * maxOff;
    const c = this.center.clone().add(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
    c.x = Math.max(-40, Math.min(40, c.x)); c.z = Math.max(-40, Math.min(40, c.z));
    this.next = { c, r: ph.radius };
  }
  get dps() { const p = this.cfg.phases[Math.min(this.phase, this.cfg.phases.length - 1)]; return p.dps; }
  update(dt) {
    const ph = this.cfg.phases[this.phase];
    if (ph) {
      this.t -= dt;
      if (this.stage === 'wait' && this.t <= 0) {
        this.stage = 'shrink'; this.t = ph.shrink; this.from = { c: this.center.clone(), r: this.radius };
        this.game.hud.notify('La zone se resserre !'); sound.zone();
        this.game.emit({ e: 'n', m: 'La zone se resserre !', z: 1 });
      } else if (this.stage === 'shrink') {
        const k = 1 - Math.max(0, this.t) / ph.shrink;
        this.center.lerpVectors(this.from.c, this.next.c, k);
        this.radius = this.from.r + (this.next.r - this.from.r) * k;
        if (this.t <= 0) {
          this.phase++; this.stage = 'wait';
          const np = this.cfg.phases[this.phase];
          if (np) { this.t = np.wait; this.pickNext(); } else this.t = 0;
        }
      }
    }
    this.mesh.position.x = this.center.x; this.mesh.position.z = this.center.z;
    const r = Math.max(0.05, this.radius);
    this.mesh.scale.set(r, 1, r);
    // dégâts hors zone
    this.dmgT -= dt;
    if (this.dmgT <= 0) {
      this.dmgT = 0.5;
      for (const f of this.game.fighters) if (f.alive && this.isOutside(f.pos, 0)) f.takeDamage(this.dps * 0.5, null, { zone: true, weapon: 'zone' });
    }
  }
  isOutside(p, margin = 0) { return Math.hypot(p.x - this.center.x, p.z - this.center.z) > this.radius - margin; }
  randomInside(f = 0.6) {
    const tgt = this.next && this.stage === 'wait' ? this.next : { c: this.center, r: this.radius };
    const nav = this.game.nav;
    for (let i = 0; i < 20; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.random() * tgt.r * f;
      const n = nav.nearest(tgt.c.x + Math.cos(a) * r, 0.3, tgt.c.z + Math.sin(a) * r);
      if (n >= 0 && nav.reach[n]) { const p = nav.pos(n); return new THREE.Vector3(p.x, p.y, p.z); }
    }
    return tgt.c.clone();
  }
  dispose() { this.game.scene.remove(this.mesh); }
}

class Pickup {
  constructor(game, x, y, z, type, respawn = true) {
    this.game = game; this.type = type; this.pos = new THREE.Vector3(x, y, z);
    this.mesh = makePickupMesh(type);
    this.mesh.position.set(x, y + 0.65, z);
    game.scene.add(this.mesh);
    this.active = true; this.timer = 0; this.respawn = respawn;
    this.life = respawn ? Infinity : PICKUPS.droppedLife;
    this.phase = Math.random() * 6;
  }
  update(dt, t) {
    if (!this.active) {
      this.timer -= dt;
      if (this.timer <= 0) { this.active = true; this.mesh.visible = true; }
      return;
    }
    this.life -= dt;
    if (this.life <= 0) { this.remove(); return; }
    this.mesh.userData.spin.rotation.y += dt * 1.6;
    this.mesh.userData.spin.position.y = Math.sin(t * 2 + this.phase) * 0.12;
  }
  take() {
    if (!this.respawn) { this.remove(); return; }
    this.active = false; this.mesh.visible = false;
    this.timer = WEAPONS[this.type] ? PICKUPS.weaponRespawn : PICKUPS[this.type].respawn;
  }
  remove() { this.active = false; this.dead = true; this.game.scene.remove(this.mesh); }
}

export { Zone, Pickup };
export class Game {
  constructor({ scene, camera, world, nav, fx, hud, input, mapData }) {
    Object.assign(this, { scene, camera, world, nav, fx, hud, input, mapData });
    this.fighters = []; this.bots = []; this.pickups = []; this.rockets = [];
    this.time = 0; this.running = false; this.over = false;
    this.respawnQueue = [];
    this.role = 'solo';
    this.rocketGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.5, 6); this.rocketGeo.rotateX(Math.PI / 2);
    this.rocketMat = new THREE.MeshLambertMaterial({ color: 0x9a9a6a, emissive: 0x332200 });
    this.plasmaGeo = new THREE.SphereGeometry(0.22, 8, 6);
    this.plasmaMat = new THREE.MeshBasicMaterial({ color: 0x7affef });
  }

  // remotes : joueurs en ligne [{ peerId, name }] (hôte uniquement)
  start(opts, playerName = 'Toi', remotes = []) {
    this.cleanup();
    this.opts = opts;
    this.mode = opts.mode;
    this.time = 0; this.over = false; this.running = true;
    this.diff = DIFFICULTY[opts.difficulty];
    const humanTeam = this.mode === 'team' || this.mode === 'zombie' ? 'h' : null;
    this.humanTeam = humanTeam;
    // joueur
    const pl = new Fighter(this, { name: playerName, color: 0xffffff, isBot: false, team: humanTeam });
    pl.model.mats[0].color.set(0xf5f5f5);
    this.player = pl; this.fighters.push(pl);
    this.ctrl = new PlayerController(this, pl, this.input, this.camera);
    this.ctrl.sens = opts.sens; this.ctrl.invertY = opts.invertY; this.ctrl.baseFov = opts.fov;
    // joueurs en ligne
    const cols = BOT_COLORS.slice();
    for (const r of remotes) this.addRemote(r.peerId, r.name, cols.shift());
    // bots
    let nBots = opts.bots;
    if (this.mode === 'duel') nBots = Math.max(0, 2 - this.fighters.length);
    if (this.mode === 'zombie') nBots = 0;
    if (this.mode === 'team') nBots = Math.max(1, nBots);
    const names = shuffle(BOT_NAMES.filter(n => !this.fighters.some(f => f.name === n))); shuffle(cols);
    for (let i = 0; i < nBots; i++) {
      const b = new Fighter(this, { name: names[i % names.length], color: cols[i % cols.length], isBot: true, team: this.mode === 'team' ? 'b' : null });
      b.brain = new BotBrain(this, b, this.diff);
      this.fighters.push(b); this.bots.push(b);
    }
    this.fighters.forEach((f, i) => { f.id = i; });
    this.nextId = this.fighters.length;
    // ramassables
    const cheat = ['minigun', 'plasma', 'railgun']; let ci = 0;
    for (const [x, y, z, type] of this.mapData.pickups) this.addPickup(x, y, z, this.mode === 'zombie' && WEAPONS[type] ? cheat[ci++ % 3] : type, true);
    this.waves = this.mode === 'zombie' ? new Waves(this) : null;
    // zone
    if (this.mode === 'br') this.zone = new Zone(this, MODES.br);
    // apparitions
    const placed = [];
    for (const f of this.fighters) { this.spawn(f, placed); placed.push(f.pos.clone()); }
    this.endTime = this.timed() ? opts.duration : Infinity;
    this.winTeam = null;
    this.killfeed = [];
    this.hud.reset(this);
  }

  timed() { return this.mode === 'dm' || this.mode === 'team' || this.mode === 'duel'; }
  respawns() { return this.timed(); }
  enemies(a, b) { return a !== b && (a.team == null || a.team !== b.team); }
  teamKills(t) { return this.fighters.reduce((n, f) => n + (f.team === t ? f.kills : 0), 0); }
  announce(text, dur = 2) { this.hud.notify(text, dur); this.emit({ e: 'n', m: text }); }
  giveWeapon(f, w, msg) {
    const had = !!f.weapons[w];
    f.giveWeapon(w);
    if (f === this.player) { if (!had) f.switchTo(w); sound.pickup(); this.hud.notify(msg, 2.5); }
    else if (f.remote) this.emit({ e: 'pk', t: w, m: msg }, f);
  }
  giveAmmo(f, frac) {
    f.addAmmo(frac);
    if (f.remote) this.emit({ e: 'pk', t: 'ammo', m: 'Munitions rechargées', f: frac }, f);
  }
  onFighterAdded() {} // réseau
  removeFighter(f) {
    f.alive = false;
    this.scene.remove(f.model.root);
    this.fighters = this.fighters.filter(o => o !== f);
    this.bots = this.bots.filter(o => o !== f);
    this.respawnQueue = this.respawnQueue.filter(q => q.f !== f);
    if (this.spectate === f) this.spectate = null;
    this.onFighterRemoved(f);
  }
  onFighterRemoved() {}

  addRemote(peerId, name, color) {
    const f = new Fighter(this, { name, color: color ?? 0xff66cc, isBot: false, team: this.humanTeam ?? null });
    f.remote = peerId;
    this.fighters.push(f);
    return f;
  }
  addPickup(x, y, z, type, respawn) {
    const p = new Pickup(this, x, y, z, type, respawn);
    p.id = this.pickupId = (this.pickupId || 0) + 1;
    this.pickups.push(p);
    this.pickupsDirty = true;
    return p;
  }
  emit() {} // réseau : surchargé par NetGame
  byId(id) { return this.fighters.find(f => f.id === id); }

  cleanup() {
    for (const f of this.fighters) this.scene.remove(f.model.root);
    for (const p of this.pickups) this.scene.remove(p.mesh);
    for (const r of this.rockets) this.scene.remove(r.mesh);
    if (this.zone) this.zone.dispose();
    this.zone = null;
    this.fighters = []; this.bots = []; this.pickups = []; this.rockets = []; this.respawnQueue = []; this.corpses = []; this.waves = null;
    this.fx.clear();
  }

  findSpawn(extra = [], who = null, minDist = 0) {
    const nav = this.nav;
    let best = null, bestScore = -Infinity;
    const foes = this.fighters.filter(f => f.alive && (!who || this.enemies(who, f)));
    const others = foes.map(f => f.pos).concat(extra);
    for (let i = 0; i < 40; i++) {
      const n = nav.spawns[(Math.random() * nav.spawns.length) | 0];
      const p = new THREE.Vector3(nav.x[n], nav.y[n], nav.z[n]);
      if (this.zone && this.zone.isOutside(p, 5)) continue;
      let minD = 999;
      for (const o of others) minD = Math.min(minD, o.distanceTo(p));
      // pénalité si visible par quelqu'un
      let score = Math.min(minD, 60) - (minD < minDist ? 100 : 0);
      for (const f of foes) {
        const e = f.eye(_v); const d = _n.set(p.x - e.x, p.y + 1.4 - e.y, p.z - e.z); const len = d.length();
        if (len < 40 && !this.world.raycast([e.x, e.y, e.z], [d.x / len, d.y / len, d.z / len], len)) score -= 15;
      }
      if (score > bestScore) { bestScore = score; best = p; }
    }
    return best || new THREE.Vector3(0, 0, 0);
  }
  spawn(f, extra = []) {
    const p = this.findSpawn(extra, f);
    f.spawnAt(p, Math.atan2(p.x, p.z) + (Math.random() - 0.5));
    if (f.brain) f.brain.reset();
    if (f.remote) this.emit({ e: 'sp', p: [p.x, p.y, p.z], y: f.yaw }, f);
  }

  // ---------------- tir ----------------
  trace(o, d, maxT, ignore) {
    const wh = this.world.raycast([o.x, o.y, o.z], [d.x, d.y, d.z], maxT);
    let t = wh ? wh.t : maxT, who = null, head = false;
    for (const f of this.fighters) {
      if (f === ignore || !f.alive || (ignore && !this.enemies(ignore, f))) continue;
      const h = f.rayHit(o, d, t);
      if (h && h.t < t) { t = h.t; who = f; head = h.head; }
    }
    if (!wh && !who) return null;
    return { t, fighter: who, head, wall: who ? null : wh };
  }

  hitscan(shooter, origin, dir, w, muzzle, showTracer, first) {
    let hits, end, wall = null;
    if (w.pierce) {
      // perforant : tous les ennemis jusqu'au premier mur
      const wh = this.world.raycast([origin.x, origin.y, origin.z], [dir.x, dir.y, dir.z], w.range);
      const maxT = wh ? wh.t : w.range;
      hits = [];
      for (const f of this.fighters) {
        if (f === shooter || !f.alive || !this.enemies(shooter, f)) continue;
        const h = f.rayHit(origin, dir, maxT);
        if (h) hits.push({ t: h.t, fighter: f, head: h.head });
      }
      end = origin.clone().addScaledVector(dir, maxT);
      if (wh) wall = { t: maxT, wall: wh };
    } else {
      const hit = this.trace(origin, dir, w.range, shooter);
      end = origin.clone().addScaledVector(dir, hit ? hit.t : w.range);
      hits = hit && hit.fighter ? [hit] : [];
      if (hit && !hit.fighter) wall = hit;
    }
    if (showTracer) this.fx.tracer(muzzle, end, tracerColor(w), tracerLife(w));
    if (showTracer || hits.length || wall) {
      const ev = { e: 's', s: shooter.id, m: r3(muzzle), x: r3(end), h: hits.length && !w.pierce ? 2 : wall ? 1 : 0, tr: showTracer ? 1 : 0, w: shooter.current, f: first ? 1 : 0 };
      if (wall) ev.n = wall.wall && wall.wall !== 'ground' ? wall.wall.axis * 2 + (wall.wall.sign > 0 ? 1 : 0) : 3;
      if (w.pierce) ev.b = hits.map(h => r3(origin.clone().addScaledVector(dir, h.t)));
      this.emit(ev);
    }
    for (const hit of hits) {
      const [f0, f1, mn] = w.falloff;
      const k = hit.t <= f0 ? 1 : hit.t >= f1 ? mn : 1 - (1 - mn) * (hit.t - f0) / (f1 - f0);
      const dmg = w.damage * k * (hit.head ? w.headMult : 1);
      const victim = hit.fighter;
      const before = victim.alive;
      const at = origin.clone().addScaledVector(dir, hit.t);
      const dealt = victim.takeDamage(dmg, shooter, { head: hit.head, weapon: shooter.current, from: shooter.pos.clone() });
      if (dealt > 0) {
        this.fx.burst(at, victim.zombie ? 0x5a8a2a : 0xc0262b, hit.head ? 10 : 5, 3, 0.4);
        if (shooter === this.player) { this.hud.hitmarker(hit.head, before && !victim.alive); sound.hit(hit.head); }
        else if (shooter.remote) this.emit({ e: 'hm', h: hit.head ? 1 : 0, k: before && !victim.alive ? 1 : 0 }, shooter);
      } else if (victim.protectedNow) this.fx.burst(at, 0x88ccff, 4, 2, 0.3);
    }
    if (wall) {
      // impact mur / sol
      const n = _n.set(0, 1, 0);
      if (wall.wall && wall.wall !== 'ground') { n.set(0, 0, 0); n.setComponent(wall.wall.axis, wall.wall.sign); }
      this.fx.burst(end, 0xd9c9a0, 4, 3, 0.35);
      this.fx.decal(end, n.clone());
      if (Math.random() < 0.3) sound.impact(end);
    }
  }

  spawnRocket(shooter, muzzle, dir, eye) {
    const wk = WEAPONS[shooter.current].projectile ? shooter.current : 'rocket';
    const m = new THREE.Mesh(wk === 'plasma' ? this.plasmaGeo : this.rocketGeo, wk === 'plasma' ? this.plasmaMat : this.rocketMat);
    m.position.copy(muzzle);
    m.lookAt(muzzle.clone().add(dir));
    this.scene.add(m);
    this.emit({ e: 's', s: shooter.id, m: r3(muzzle), x: r3(muzzle), h: 0, tr: 0, w: wk, f: 1 });
    // si la bouche est dans un mur, faire partir depuis l'œil
    const start = this.world.free(muzzle.x - 0.05, muzzle.y - 0.05, muzzle.z - 0.05, muzzle.x + 0.05, muzzle.y + 0.05, muzzle.z + 0.05) ? muzzle : eye;
    m.position.copy(start);
    this.rockets.push({ mesh: m, pos: start.clone(), dir: dir.clone(), owner: shooter, life: 6, trailT: 0, w: wk });
  }
  updateRockets(dt) {
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      const spd = WEAPONS[r.w].projectile.speed;
      r.life -= dt;
      const step = spd * dt;
      const hit = this.trace(r.pos, r.dir, step, r.owner);
      if (hit || r.life <= 0 || Math.abs(r.pos.x) > MAP_HALF + 5 || Math.abs(r.pos.z) > MAP_HALF + 5) {
        const p = hit ? r.pos.clone().addScaledVector(r.dir, Math.max(0, hit.t - 0.15)) : r.pos.clone();
        this.explode(p, r.owner, hit && hit.fighter, r.w);
        this.scene.remove(r.mesh); this.rockets.splice(i, 1);
        continue;
      }
      r.pos.addScaledVector(r.dir, step);
      r.mesh.position.copy(r.pos);
      r.trailT -= dt;
      if (r.trailT <= 0) { r.trailT = 0.02; this.fx.burst(r.pos, r.w === 'plasma' ? 0x30ffe0 : 0xbbbbbb, 1, 0.5, 0.5, -1); }
    }
  }
  explode(p, owner, direct, wk = 'rocket') {
    const W = WEAPONS[wk], P = W.projectile, R = P.radius;
    this.fx.explosion(p, R, wk === 'plasma' ? 0x30ffe0 : null);
    sound.explosion(p);
    this.emit({ e: 'x', p: r3(p), w: wk });
    if (this.player.alive) {
      const d = this.player.pos.distanceTo(p);
      if (d < 30) this.ctrl.shake = Math.min(1, this.ctrl.shake + (1 - d / 30) * 0.9);
    }
    for (const f of this.fighters) {
      if (!f.alive || (f !== owner && owner && !this.enemies(owner, f))) continue;
      const c = f.chest(_v);
      const d = c.distanceTo(p);
      if (d > R) continue;
      // ligne de vue depuis l'explosion
      const dir = _n.copy(c).sub(p); const len = dir.length() || 0.001; dir.divideScalar(len);
      if (f !== direct && len > 0.5 && this.world.raycast([p.x, p.y, p.z], [dir.x, dir.y, dir.z], len)) continue;
      const k = f === direct ? 1 : Math.max(0.15, 1 - d / R);
      let dmg = W.damage * k;
      if (f === owner) { dmg *= P.selfDamageMult; if (!dmg) continue; }
      // recul
      const kb = P.knockback * (1 - d / R * 0.6);
      const ky = Math.max(3, dir.y * kb + kb * 0.4);
      f.vel.x += dir.x * kb; f.vel.z += dir.z * kb; f.vel.y += ky;
      f.grounded = false;
      if (f.remote) this.emit({ e: 'kb', v: [dir.x * kb, ky, dir.z * kb] }, f);
      const before = f.alive;
      const dealt = f.takeDamage(dmg, owner, { weapon: wk, from: p.clone(), explosion: true });
      if (owner === this.player && f !== owner && dealt > 0) { this.hud.hitmarker(false, before && !f.alive); sound.hit(false); }
      else if (owner && owner.remote && f !== owner && dealt > 0) this.emit({ e: 'hm', h: 0, k: before && !f.alive ? 1 : 0 }, owner);
    }
    this.alertNoise({ pos: p, isRocket: true });
  }

  alertNoise(src) {
    for (const b of this.bots) if (b.brain && src !== b) b.brain.hear(src.owner || src);
  }

  // ---------------- ramassage ----------------
  nearestWeaponPickup(pos, maxD) {
    let best = null, bd = maxD;
    for (const p of this.pickups) {
      if (!p.active || !WEAPONS[p.type]) continue;
      const d = Math.hypot(p.pos.x - pos.x, p.pos.z - pos.z) + Math.abs(p.pos.y - pos.y);
      if (d < bd) { bd = d; best = p; }
    }
    return best;
  }
  collect(f, p, manual) {
    if (!p.active || !f.alive) return false;
    let ok = false, msg = '';
    if (WEAPONS[p.type]) {
      if (!manual && f === this.player) return false;
      const had = !!f.weapons[p.type];
      if (f.isBot && had && f.weapons[p.type].reserve >= WEAPONS[p.type].reserve) return false;
      f.giveWeapon(p.type); ok = true;
      msg = had ? `Munitions : ${WEAPONS[p.type].name}` : `${WEAPONS[p.type].name} ramassé`;
      if (!had && f === this.player) f.switchTo(p.type);
    } else if (p.type === 'medkit') {
      if (f.health >= PLAYER.maxHealth) return false;
      ok = f.heal(PICKUPS.medkit.heal); msg = `+${PICKUPS.medkit.heal} santé`;
    } else if (p.type === 'shield') {
      if (f.shield >= PLAYER.maxShield) return false;
      ok = f.addShield(PICKUPS.shield.amount); msg = `+${PICKUPS.shield.amount} bouclier`;
    } else if (p.type === 'ammo') {
      ok = f.addAmmo(PICKUPS.ammo.fraction) || !!f.remote; msg = 'Munitions';
    }
    if (!ok) return false;
    p.take();
    this.pickupsDirty = true;
    if (f.remote) this.emit({ e: 'pk', t: p.type, m: msg }, f);
    if (f === this.player) {
      if (p.type === 'medkit' || p.type === 'shield') sound.heal(); else sound.pickup();
      this.hud.notify(msg, 1.2);
    }
    return true;
  }

  // ---------------- événements ----------------
  onDamage(victim, attacker, amount, info) {
    if (victim === this.player) {
      this.hud.damage(info.from || (attacker && attacker !== victim ? attacker.pos : null), amount);
      if (!info.zone || Math.random() < 0.3) sound.hurt();
      this.ctrl.shake = Math.min(0.6, this.ctrl.shake + 0.1);
    }
    if (victim.brain && attacker && attacker !== victim) victim.brain.hear(attacker);
  }
  onKill(victim, attacker, info) {
    victim.deaths++;
    const self = !attacker || attacker === victim;
    if (!self) attacker.kills++;
    else if (this.respawns() && !info.zone) victim.kills = Math.max(0, victim.kills - 1);
    victim.killedBy = self ? null : attacker;
    const quiet = victim.zombie && victim.name === 'Zombie'; // pas de fil d'éliminations pour chaque zombie
    if (!quiet) {
      this.hud.killfeed(self ? null : attacker, victim, info.zone ? 'zone' : info.weapon, info.head);
      this.emit({ e: 'k', a: self ? -1 : attacker.id, v: victim.id, w: info.zone ? 'zone' : info.weapon, h: info.head ? 1 : 0 });
    } else this.emit({ e: 'k', a: self ? -1 : attacker.id, v: victim.id, w: info.weapon, h: info.head ? 1 : 0, q: 1 });
    if (attacker === this.player && !self) { sound.kill(); if (!quiet) this.hud.notify(`Tu as éliminé ${victim.name}`, 1.6); }
    // objets lâchés
    if (victim.zombie) {
      if (Math.random() < (victim.name === 'Zombie' ? 0.1 : 1)) this.addPickup(victim.pos.x, victim.pos.y, victim.pos.z, ['medkit', 'ammo', 'shield'][(Math.random() * 3) | 0], false);
      this.corpses = this.corpses || [];
      this.corpses.push({ f: victim, t: this.time + 2.5 });
    } else {
      if (victim.current !== 'pistol' && !WEAPONS[victim.current].cheat) this.addPickup(victim.pos.x, victim.pos.y, victim.pos.z, victim.current, false);
      if (Math.random() < 0.5) this.addPickup(victim.pos.x + 0.8, victim.pos.y, victim.pos.z, Math.random() < 0.5 ? 'medkit' : 'ammo', false);
    }
    if (victim === this.player) this.hud.notify(self ? 'Tu t\'es éliminé' : `Éliminé par ${attacker.name}`, 2.5);
    if (victim.remote) this.emit({ e: 'die', at: this.respawns() ? this.time + PLAYER.respawnDelay : null }, victim);
    if (this.respawns()) {
      this.respawnQueue.push({ f: victim, t: this.time + PLAYER.respawnDelay });
      if (this.mode === 'team') {
        if (!self && this.teamKills(attacker.team) >= this.opts.killTarget) this.finishTeam(attacker.team);
      } else if (!self && attacker.kills >= this.opts.killTarget) this.finish(attacker);
    } else if (this.mode === 'zombie') {
      if (!victim.zombie) {
        const alive = this.fighters.filter(f => !f.zombie && f.alive);
        if (!alive.length) this.finish(null);
        else if (victim === this.player) this.spectate = alive[0];
      }
    } else {
      victim.placement = this.fighters.filter(f => f.alive).length + 1;
      const alive = this.fighters.filter(f => f.alive);
      if (alive.length <= 1) this.finish(alive[0] || attacker);
      else if (victim === this.player) this.spectate = alive[(Math.random() * alive.length) | 0];
    }
  }
  killerOf(f) { return f.killedBy; }

  finishTeam(team) {
    this.winTeam = team;
    const best = this.fighters.filter(f => f.team === team).sort((a, b) => b.kills - a.kills)[0];
    this.finish(best || null);
  }
  finish(winner) {
    if (this.over) return;
    this.over = true;
    this.winner = winner;
    if (winner && this.mode === 'br') winner.placement = 1;
    this.emit({ e: 'over', w: winner ? winner.id : -1, t: this.winTeam, wv: this.waves ? this.waves.wave : 0 });
    setTimeout(() => this.onEnd && this.onEnd(), 2200);
  }

  // ---------------- boucle ----------------
  update(dt) {
    if (!this.running) return;
    this.time += dt;
    if (!this.over) this.ctrl.update(dt);
    for (const b of this.bots) if (b.alive && !this.over) b.brain.update(dt);
    for (const f of this.fighters) {
      if (!f.alive && f !== this.player && this.mode === 'br' && this.time - (f.deathTime || 0) > 5) f.model.root.visible = false;
      f.update(dt);
      if (f.alive && f.pos.y < -10) f.takeDamage(999, null, { zone: true });
    }
    for (const f of this.fighters) if (!f.alive && !f.deathTime) f.deathTime = this.time;
    for (const f of this.fighters) if (f.alive) f.deathTime = 0;
    this.updateRockets(dt);
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i]; p.update(dt, this.time);
      if (p.dead) this.pickups.splice(i, 1);
    }
    if (this.zone && !this.over) this.zone.update(dt);
    if (this.hostTick) this.hostTick(dt);
    // réapparitions
    for (let i = this.respawnQueue.length - 1; i >= 0; i--) {
      const r = this.respawnQueue[i];
      if (this.time >= r.t && !this.over) { this.spawn(r.f); this.respawnQueue.splice(i, 1); }
    }
    // fin au temps
    if (this.timed() && !this.over && this.time >= this.endTime) {
      if (this.mode === 'team') { const h = this.teamKills('h'), b = this.teamKills('b'); this.finishTeam(h >= b ? 'h' : 'b'); }
      else this.finish(this.fighters.slice().sort((a, b) => b.kills - a.kills || a.deaths - b.deaths)[0]);
    }
    if (this.waves && !this.over) this.waves.update(dt);
    // corps de zombies retirés
    if (this.corpses && this.corpses.length) {
      for (const c of this.corpses.filter(c => this.time >= c.t)) this.removeFighter(c.f);
      this.corpses = this.corpses.filter(c => this.time < c.t);
    }
    // spectateur
    let spec = null;
    if (!this.player.alive && (this.mode === 'br' || this.mode === 'zombie')) {
      if (!this.spectate || !this.spectate.alive) {
        const alive = this.fighters.filter(f => f.alive && (this.mode !== 'zombie' || !f.zombie));
        this.spectate = alive[0] || null;
      }
      if (this.time - this.player.deathTime > 3) spec = this.spectate;
    }
    this.ctrl.updateCamera(dt, spec);
    sound.listener.x = this.camera.position.x; sound.listener.y = this.camera.position.y; sound.listener.z = this.camera.position.z;
    sound.listener.yaw = this.player.yaw;
    this.fx.update(dt);
    this.hud.update(this, dt, spec);
  }

  respawnIn() {
    const r = this.respawnQueue.find(q => q.f === this.player);
    return r ? Math.max(0, r.t - this.time) : null;
  }
}

export const tracerColor = (w) => w.tracer ?? (w.scope ? 0xffffff : 0xfff3b0);
export const tracerLife = (w) => w.tracerLife ?? (w.scope ? 0.25 : 0.06);
export const r3 = (v) => [Math.round(v.x * 100) / 100, Math.round(v.y * 100) / 100, Math.round(v.z * 100) / 100];
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
