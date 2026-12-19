// Mode Zombies : IA de corps-à-corps et vagues de difficulté croissante
import * as THREE from 'three';
import { MODES, WEAPONS } from './config.js';
import { Fighter } from './fighter.js';
import { sound } from './audio.js';

const _d = new THREE.Vector3(), _w = new THREE.Vector3();
const Z = MODES.zombie;

export class ZombieBrain {
  constructor(game, f, stats) {
    this.game = game; this.f = f; this.s = stats;
    this.path = null; this.pi = 0; this.repathT = Math.random(); this.target = null;
    this.attackCd = 0; this.thinkT = Math.random() * 0.3; this.direct = false;
    this.checkT = 0; this.checkPos = new THREE.Vector3(); this.groanT = 2 + Math.random() * 6;
  }
  reset() {}
  hear() {}
  think() {
    const g = this.game, f = this.f;
    let best = null, bd = Infinity;
    for (const o of g.fighters) {
      if (!o.alive || o.zombie) continue;
      const d = o.pos.distanceTo(f.pos);
      if (d < bd) { bd = d; best = o; }
    }
    this.target = best;
    this.direct = false;
    if (!best) return;
    // ligne directe si proche, visible et à peu près au même niveau
    if (bd < 14 && Math.abs(best.pos.y - f.pos.y) < 1.2) {
      const e = f.eye(), t = best.chest();
      _d.copy(t).sub(e); const len = _d.length(); _d.divideScalar(len);
      this.direct = !g.world.raycast([e.x, e.y, e.z], [_d.x, _d.y, _d.z], len);
    }
  }
  update(dt) {
    const g = this.game, f = this.f;
    this.attackCd -= dt; this.thinkT -= dt; this.repathT -= dt; this.groanT -= dt;
    if (this.thinkT <= 0) { this.thinkT = 0.25 + Math.random() * 0.15; this.think(); }
    const t = this.target;
    const wish = _w.set(0, 0, 0);
    let jump = false;
    if (t && t.alive) {
      if (this.direct) {
        wish.set(t.pos.x - f.pos.x, 0, t.pos.z - f.pos.z);
        this.path = null;
      } else {
        if (!this.path || this.repathT <= 0) {
          this.repathT = 0.9 + Math.random() * 0.5;
          this.path = g.nav.path(f.pos.x, f.pos.y + 0.3, f.pos.z, t.pos.x, t.pos.y + 0.3, t.pos.z, 6000);
          this.pi = this.path && this.path.length > 1 ? 1 : 0;
        }
        if (this.path && this.pi < this.path.length) {
          const wp = this.path[this.pi];
          const dx = wp.x - f.pos.x, dz = wp.z - f.pos.z, dist = Math.hypot(dx, dz);
          if (dist < 0.6 && Math.abs(wp.y - f.pos.y) < 1.3) this.pi++;
          else { wish.set(dx, 0, dz); if (wp.y - f.pos.y > 0.5 && f.blocked && f.grounded) jump = true; }
        } else wish.set(t.pos.x - f.pos.x, 0, t.pos.z - f.pos.z);
      }
      // attaque
      const hd = Math.hypot(t.pos.x - f.pos.x, t.pos.z - f.pos.z);
      if (hd < 1.25 * f.scale + 0.3 && Math.abs(t.pos.y - f.pos.y) < 1.6 && this.attackCd <= 0) {
        this.attackCd = this.s.boss ? 1.3 : 0.9;
        f.model.kick = 1;
        t.takeDamage(this.s.damage, f, { weapon: 'zombie', from: f.pos.clone() });
        if (this.s.boss) { _d.set(t.pos.x - f.pos.x, 0, t.pos.z - f.pos.z).normalize(); t.vel.x += _d.x * 9; t.vel.z += _d.z * 9; t.vel.y += 5; if (t.remote) g.emit({ e: 'kb', v: [_d.x * 9, 5, _d.z * 9] }, t); }
      }
      if (hd < 0.9) wish.set(0, 0, 0);
    }
    // séparation entre zombies
    for (const o of g.fighters) {
      if (o === f || !o.alive || !o.zombie) continue;
      const dx = f.pos.x - o.pos.x, dz = f.pos.z - o.pos.z, d2 = dx * dx + dz * dz;
      if (d2 < 0.8 && d2 > 1e-4) { const d = Math.sqrt(d2); wish.x += dx / d * 0.7; wish.z += dz / d * 0.7; }
    }
    if (wish.lengthSq() > 1e-4) {
      wish.normalize();
      f.yaw += angleDiff(Math.atan2(-wish.x, -wish.z), f.yaw) * Math.min(1, dt * 8);
    }
    // blocage : sauter puis recalculer
    this.checkT += dt;
    if (this.checkT > 1) {
      if (wish.lengthSq() > 0.1 && this.checkPos.distanceTo(f.pos) < 0.4) { jump = f.grounded; this.path = null; this.direct = false; }
      this.checkPos.copy(f.pos); this.checkT = 0;
    }
    f.pitch = 0;
    f.physics(dt, wish, this.s.speed, jump);
    if (this.groanT <= 0) { this.groanT = 4 + Math.random() * 8; sound.groan(f.pos, this.s.boss); }
  }
}
function angleDiff(a, b) { let d = a - b; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; }

// Gestion des vagues (hôte ou solo)
export class Waves {
  constructor(game) {
    this.game = game; this.wave = 0; this.state = 'break'; this.t = Z.firstBreak;
    this.toSpawn = 0; this.spawnT = 0; this.remaining = 0; this.bossPending = false;
  }
  humans() { return this.game.fighters.filter(f => !f.zombie); }
  zombiesAlive() { return this.game.fighters.filter(f => f.zombie && f.alive).length; }
  update(dt) {
    const g = this.game;
    if (this.state === 'break') {
      this.t -= dt;
      if (this.t <= 0) this.startWave();
    } else {
      this.spawnT -= dt;
      const alive = this.zombiesAlive();
      if ((this.toSpawn > 0 || this.bossPending) && alive < Z.maxAlive && this.spawnT <= 0) {
        this.spawnT = Math.max(0.15, 0.6 - this.wave * 0.03);
        if (this.bossPending) { this.bossPending = false; this.spawnZombie(true); }
        else { this.toSpawn--; this.spawnZombie(false); }
      }
      this.remaining = this.toSpawn + (this.bossPending ? 1 : 0) + alive;
      if (this.remaining === 0) {
        this.state = 'break'; this.t = Z.breakTime;
        g.announce(`Vague ${this.wave} terminée !`, 2.5);
      }
    }
  }
  startWave() {
    const g = this.game;
    this.wave++; this.state = 'wave'; this.spawnT = 1;
    const hs = this.humans();
    this.toSpawn = Math.round((Z.base + this.wave * Z.perWave) * (0.7 + 0.3 * hs.length));
    this.bossPending = this.wave % Z.bossEvery === 0;
    this.remaining = this.toSpawn + (this.bossPending ? 1 : 0);
    // retour des joueurs tombés, soins et munitions
    for (const f of hs) {
      if (!f.alive) g.spawn(f);
      else { f.heal(50); f.addShield(25); }
      g.giveAmmo(f, 1);
      const w = Z.unlocks[this.wave];
      if (w) g.giveWeapon(f, w, `Arme débloquée : ${WEAPONS[w].name} (touche ${WEAPONS[w].slot})`);
    }
    g.announce(this.bossPending ? `Vague ${this.wave} — un MASTODONTE arrive !` : `Vague ${this.wave}`, 2.5);
    sound.zone();
  }
  spawnZombie(boss) {
    const g = this.game, w = this.wave;
    let stats;
    if (boss) stats = { ...Z.boss(w), boss: true };
    else {
      const runner = w >= Z.runnerFrom && Math.random() < Z.runnerChance;
      stats = { health: Z.health(w) * (runner ? 0.7 : 1), speed: Z.speed(w) * (runner ? 1.35 : 0.85 + Math.random() * 0.3), damage: Z.damage(w) };
    }
    const f = new Fighter(g, { name: boss ? 'Mastodonte' : 'Zombie', color: boss ? 0x5b2a2a : [0x5f6f4a, 0x4a5a6a, 0x6a5040, 0x55604f][(Math.random() * 4) | 0], isBot: true, zombie: true, scale: boss ? 1.3 : 1, team: 'z' });
    f.id = g.nextId++;
    f.brain = new ZombieBrain(g, f, stats);
    g.fighters.push(f); g.bots.push(f);
    // apparition loin des joueurs
    const p = g.findSpawn([], f, 28);
    f.spawnAt(p, 0);
    f.protectUntil = 0;
    f.health = stats.health; f.maxHp = stats.health;
    f.model.nameTag.visible = boss;
    g.onFighterAdded(f);
  }
}
