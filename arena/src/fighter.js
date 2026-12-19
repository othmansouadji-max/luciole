// Combattant (joueur ou bot) : état, inventaire, tir, dégâts
import * as THREE from 'three';
import { WEAPONS, WEAPON_ORDER, PLAYER } from './config.js';
import { CharacterModel } from './models.js';
import { moveCharacter } from './physics.js';
import { sound } from './audio.js';

const _v = new THREE.Vector3(), _m = new THREE.Vector3();

export class Fighter {
  constructor(game, { name, color, isBot, zombie = false, scale = 1, team = null }) {
    this.zombie = zombie; this.scale = scale; this.team = team;
    this.game = game; this.name = name; this.color = color; this.isBot = isBot;
    this.pos = new THREE.Vector3(); this.vel = new THREE.Vector3();
    this.yaw = 0; this.pitch = 0;
    this.height = PLAYER.height * scale; this.crouching = false; this.grounded = false;
    this.kills = 0; this.deaths = 0; this.damageDealt = 0;
    this.model = new CharacterModel(color, name, { zombie, scale: scale !== 1 ? scale : 0 });
    game.scene.add(this.model.root);
    this.alive = false;
    this.reset();
  }
  reset() {
    this.health = PLAYER.maxHealth; this.shield = 0;
    this.weapons = { pistol: { ammo: WEAPONS.pistol.mag, reserve: Infinity } };
    this.current = 'pistol';
    this.reloadT = 0; this.cooldown = 0; this.spreadExtra = 0; this.burst = 0; this.switchT = 0;
    this.vel.set(0, 0, 0); this.crouching = false; this.height = PLAYER.height * this.scale;
    this.ads = false; this.lastShotT = -10; this.lastHurtT = -10; this.lastAttacker = null;
    this.model.setGun('pistol');
  }
  get weapon() { return WEAPONS[this.current]; }
  get slot() { return this.weapons[this.current]; }
  eye(out = new THREE.Vector3()) { return out.set(this.pos.x, this.pos.y + this.height - 0.15, this.pos.z); }
  chest(out = new THREE.Vector3()) { return out.set(this.pos.x, this.pos.y + this.height * 0.6, this.pos.z); }
  forward(out = new THREE.Vector3()) {
    const cp = Math.cos(this.pitch);
    return out.set(-Math.sin(this.yaw) * cp, Math.sin(this.pitch), -Math.cos(this.yaw) * cp);
  }
  get protectedNow() { return this.game.time < this.protectUntil; }

  spawnAt(p, yaw) {
    this.reset();
    this.pos.copy(p); this.yaw = yaw; this.pitch = 0;
    this.alive = true;
    this.protectUntil = this.game.time + PLAYER.spawnProtection;
    this.model.root.visible = true;
    this.model.nameTag.visible = this !== this.game.player;
    this.model.deathT = 0;
  }

  setCrouch(want) {
    if (want === this.crouching) return;
    if (!want) {
      const r = PLAYER.radius;
      if (!this.game.world.free(this.pos.x - r, this.pos.y + 0.05, this.pos.z - r, this.pos.x + r, this.pos.y + PLAYER.height, this.pos.z + r)) return;
    }
    this.crouching = want;
    this.height = want ? PLAYER.crouchHeight : PLAYER.height;
  }

  // wish : vecteur horizontal normalisé (ou nul), speed : vitesse cible
  physics(dt, wish, speed, jump) {
    const v = this.vel;
    const accel = this.grounded ? PLAYER.accel : PLAYER.airAccel;
    const tx = wish.x * speed, tz = wish.z * speed;
    if (this.grounded || wish.lengthSq() > 0) {
      const dx = tx - v.x, dz = tz - v.z;
      const len = Math.hypot(dx, dz), max = accel * dt;
      if (len <= max) { v.x = tx; v.z = tz; } else { v.x += dx / len * max; v.z += dz / len * max; }
    }
    if (jump && this.grounded) { v.y = PLAYER.jump; this.grounded = false; }
    v.y -= PLAYER.gravity * dt;
    if (v.y < -40) v.y = -40;
    this.blocked = false;
    moveCharacter(this.game.world, this, dt);
  }

  update(dt) {
    this.cooldown = Math.max(0, this.cooldown - dt);
    this.switchT = Math.max(0, this.switchT - dt);
    const w = this.weapon;
    this.spreadExtra = Math.max(0, this.spreadExtra - w.spreadRecover * dt);
    if (this.game.time - this.lastShotT > 0.35) this.burst = 0;
    if (this.autoReload && this.cooldown <= 0 && this.alive) { this.autoReload = false; this.startReload(); }
    if (this.reloadT > 0) {
      this.reloadT -= dt;
      if (this.reloadT <= 0) this.finishReload();
    }
    this.model.update(dt, this);
    if (this.alive) {
      const prot = this.protectedNow;
      this.model.setOpacity(prot ? 0.45 + 0.25 * Math.sin(this.game.time * 20) : 1);
    }
  }

  canReload() {
    const s = this.slot, w = this.weapon;
    return this.reloadT <= 0 && s.ammo < w.mag && s.reserve > 0;
  }
  startReload() {
    if (!this.canReload()) return false;
    this.reloadT = this.weapon.reload;
    sound.reload(this.pos);
    return true;
  }
  finishReload() {
    const s = this.slot, w = this.weapon;
    const need = w.mag - s.ammo;
    const take = Math.min(need, s.reserve);
    s.ammo += take;
    if (s.reserve !== Infinity) s.reserve -= take;
    this.reloadT = 0;
  }
  switchTo(key) {
    if (!this.weapons[key] || key === this.current) return false;
    this.current = key; this.reloadT = 0; this.switchT = 0.3; this.spreadExtra = 0;
    this.model.setGun(key);
    return true;
  }
  cycle(dir) {
    const owned = WEAPON_ORDER.filter(k => this.weapons[k]);
    const i = owned.indexOf(this.current);
    this.switchTo(owned[(i + dir + owned.length) % owned.length]);
  }
  bestWeaponFor(dist) {
    // utilisé par les bots
    const owned = WEAPON_ORDER.filter(k => this.weapons[k] && (this.weapons[k].ammo > 0 || this.weapons[k].reserve > 0));
    let best = 'pistol', score = -1;
    for (const k of owned) {
      const s = weaponScore(k, dist);
      if (s > score) { score = s; best = k; }
    }
    return best;
  }

  giveWeapon(key) {
    const w = WEAPONS[key];
    if (this.weapons[key]) {
      const s = this.weapons[key];
      if (s.reserve !== Infinity) s.reserve = Math.min(w.reserve, s.reserve + w.mag * 2);
      return 'ammo';
    }
    this.weapons[key] = { ammo: w.mag, reserve: w.startReserve };
    return 'new';
  }
  addAmmo(fraction) {
    let any = false;
    for (const k in this.weapons) {
      const w = WEAPONS[k], s = this.weapons[k];
      if (s.reserve === Infinity) continue;
      if (s.reserve < w.reserve) { s.reserve = Math.min(w.reserve, s.reserve + Math.ceil(w.reserve * fraction)); any = true; }
    }
    return any;
  }

  currentSpread() {
    const w = this.weapon;
    const speed = Math.hypot(this.vel.x, this.vel.z);
    let s = w.spread + w.spreadMove * Math.min(1.5, speed / PLAYER.walk) + this.spreadExtra;
    if (!this.grounded) s += 0.04;
    if (this.crouching) s *= 0.75;
    if (this.ads) s *= w.adsSpread;
    if (w.pellets > 1) s = Math.max(s, w.spread * (this.ads ? 0.85 : 1));
    return s;
  }

  // Tire dans la direction dir depuis origin. Renvoie true si un coup est parti.
  fire(origin, dir) {
    if (!this.alive || this.cooldown > 0 || this.switchT > 0) return false;
    const w = this.weapon, s = this.slot;
    if (this.reloadT > 0) return false;
    if (s.ammo <= 0) {
      if (!this.startReload()) { if (!this.isBot) sound.empty(); this.cooldown = 0.25; }
      return false;
    }
    s.ammo--;
    this.cooldown = 60 / w.rpm;
    this.lastShotT = this.game.time;
    const spread = this.currentSpread();
    const muzzle = this.model.muzzleWorld(_m);
    this.game.fx.muzzle(muzzle);
    sound.shot(w.sound, this.pos);
    this.model.kick = 1;
    const dirs = [];
    if (w.projectile) {
      const d = jitter(dir, spread); dirs.push(d);
      this.game.spawnRocket(this, muzzle.clone(), d, origin.clone());
    } else {
      for (let i = 0; i < w.pellets; i++) {
        const d = jitter(dir, spread); dirs.push(d);
        this.game.hitscan(this, origin, d, w, muzzle, i === 0 || i % 3 === 0, i === 0);
      }
    }
    if (this.game.role === 'client' && this === this.game.player) this.game.sendShot(origin, dirs);
    this.spreadExtra = Math.min(w.spreadMax, this.spreadExtra + w.spreadPerShot);
    this.burst++;
    this.game.alertNoise(this);
    if (s.ammo <= 0 && s.reserve > 0) this.autoReload = true;
    return true;
  }

  heal(n) { const b = this.health; this.health = Math.min(PLAYER.maxHealth, this.health + n); return this.health > b; }
  addShield(n) { const b = this.shield; this.shield = Math.min(PLAYER.maxShield, this.shield + n); return this.shield > b; }

  takeDamage(amount, attacker, info = {}) {
    if (!this.alive) return 0;
    if (this.protectedNow && !info.zone) return 0;
    let dmg = amount;
    if (this.shield > 0 && !info.zone) {
      const a = Math.min(this.shield, dmg);
      this.shield -= a; dmg -= a;
    }
    this.health -= dmg;
    this.lastHurtT = this.game.time;
    if (attacker && attacker !== this) { this.lastAttacker = attacker; attacker.damageDealt += amount; }
    this.game.onDamage(this, attacker, amount, info);
    if (this.health <= 0) {
      this.health = 0;
      this.alive = false;
      this.reloadT = 0;
      this.game.onKill(this, attacker, info);
    }
    return amount;
  }

  // test d'un rayon contre les hitbox (corps AABB + tête)
  rayHit(o, d, maxT) {
    if (!this.alive) return null;
    const p = this.pos, h = this.height;
    const sc = this.scale, hr = 0.2 * sc, hy = p.y + h - 0.2 * sc;
    const head = rayAabb(o, d, p.x - hr, hy - hr, p.z - hr, p.x + hr, hy + hr, p.z + hr, maxT);
    const r = 0.34 * sc;
    const body = rayAabb(o, d, p.x - r, p.y, p.z - r, p.x + r, hy - hr, p.z + r, maxT);
    if (head !== null && (body === null || head <= body)) return { t: head, head: true };
    if (body !== null) return { t: body, head: false };
    return null;
  }
}

export function rayAabb(o, d, x0, y0, z0, x1, y1, z1, maxT) {
  let tmin = 0, tmax = maxT;
  const mn = [x0, y0, z0], mx = [x1, y1, z1], oo = [o.x, o.y, o.z], dd = [d.x, d.y, d.z];
  for (let i = 0; i < 3; i++) {
    if (Math.abs(dd[i]) < 1e-9) { if (oo[i] < mn[i] || oo[i] > mx[i]) return null; continue; }
    let t1 = (mn[i] - oo[i]) / dd[i], t2 = (mx[i] - oo[i]) / dd[i];
    if (t1 > t2) { const t = t1; t1 = t2; t2 = t; }
    tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
    if (tmin > tmax) return null;
  }
  return tmin;
}

export function jitter(dir, spread) {
  if (spread <= 0) return dir.clone();
  // cône uniforme
  const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * spread;
  const up = Math.abs(dir.y) > 0.99 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
  const u = new THREE.Vector3().crossVectors(dir, up).normalize();
  const v = new THREE.Vector3().crossVectors(u, dir).normalize();
  return dir.clone().addScaledVector(u, Math.cos(a) * r).addScaledVector(v, Math.sin(a) * r).normalize();
}

export function weaponScore(k, dist) {
  switch (k) {
    case 'pistol': return 1 + (dist < 40 ? 0.5 : 0);
    case 'smg': return dist < 18 ? 5 : dist < 35 ? 3 : 1.2;
    case 'ar': return dist < 60 ? 4.2 : 3;
    case 'shotgun': return dist < 8 ? 7 : dist < 14 ? 3.5 : 0.3;
    case 'sniper': return dist > 35 ? 6 : dist > 20 ? 2.5 : 0.8;
    case 'rocket': return dist > 8 && dist < 45 ? 5.5 : 0.5;
  }
  return 0;
}
