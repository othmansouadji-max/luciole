// IA des bots : perception, décisions, navigation, visée
import * as THREE from 'three';
import { WEAPONS, PLAYER } from './config.js';

const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _d = new THREE.Vector3(), _w = new THREE.Vector3();
const PREF_RANGE = { pistol: 14, smg: 9, ar: 20, shotgun: 4, sniper: 40, rocket: 16 };

export class BotBrain {
  constructor(game, fighter, diff) {
    this.game = game; this.f = fighter; this.d = diff;
    this.state = 'patrol';
    this.path = null; this.pi = 0; this.goal = null; this.goalKind = null; this.goalRef = null;
    this.target = null; this.seenT = -99; this.reactEnd = 0; this.lastKnown = null; this.lastKnownT = -99;
    this.thinkT = Math.random() * 0.3; this.repathT = 0;
    this.strafeDir = 1; this.strafeT = 0; this.stuckT = 0; this.checkPos = new THREE.Vector3(); this.checkT = 0;
    this.aimErr = new THREE.Vector3(); this.aimErrT = 0; this.trackT = 0;
    this.burstLeft = 0; this.pauseT = 0; this.fleeStart = -99; this.switchCd = 0; this.jumpCd = 0; this.crouchT = 0;
    this.visible = new Map();
  }

  reset() {
    this.path = null; this.target = null; this.lastKnown = null; this.state = 'patrol'; this.goal = null;
    this.reactEnd = 0; this.burstLeft = 0; this.stuckT = 0;
  }

  hear(src) {
    if (!this.f.alive || src === this.f) return;
    if (src.team !== undefined && !this.game.enemies(this.f, src)) return;
    const dist = src.pos.distanceTo(this.f.pos);
    if (dist < 40 * (this.d.viewDist / 70)) {
      if (!this.target || !this.target.alive || this.game.time - this.seenT > 1.5) {
        this.lastKnown = src.pos.clone(); this.lastKnownT = this.game.time; this.lastKnownWho = src;
      }
    }
  }

  canSee(o) {
    const f = this.f;
    const eye = f.eye(_a);
    const tgt = o.chest(_b);
    _d.copy(tgt).sub(eye);
    const dist = _d.length();
    const near = dist < 6;
    if (dist > this.d.viewDist && !(o === f.lastAttacker && this.game.time - f.lastHurtT < 2)) return false;
    if (!near && !(o === f.lastAttacker && this.game.time - f.lastHurtT < 1.5)) {
      const fw = f.forward(_w); fw.y = 0; fw.normalize();
      const hd = _d.clone().setY(0).normalize();
      if (fw.dot(hd) < Math.cos(this.d.fov * Math.PI / 360)) return false;
    }
    _d.divideScalar(dist);
    const hit = this.game.world.raycast([eye.x, eye.y, eye.z], [_d.x, _d.y, _d.z], dist);
    if (hit) {
      // essayer la tête
      const h = o.eye(_b); _d.copy(h).sub(eye); const dd = _d.length(); _d.divideScalar(dd);
      if (this.game.world.raycast([eye.x, eye.y, eye.z], [_d.x, _d.y, _d.z], dd)) return false;
    }
    return true;
  }

  think() {
    const g = this.game, f = this.f, t = g.time;
    // perception
    let best = null, bestScore = Infinity;
    for (const o of g.fighters) {
      if (o === f || !o.alive || !g.enemies(f, o)) continue;
      if (o.pos.distanceToSquared(f.pos) > 120 * 120) continue;
      if (!this.canSee(o)) continue;
      let s = o.pos.distanceTo(f.pos);
      if (o === f.lastAttacker && t - f.lastHurtT < 3) s *= 0.4;
      if (o === this.target) s *= 0.7;
      if (o.protectedNow) s += 30;
      if (s < bestScore) { bestScore = s; best = o; }
    }
    if (best) {
      if (best !== this.target || t - this.seenT > 1.2) {
        this.reactEnd = t + this.d.reaction * (0.7 + Math.random() * 0.6);
        this.trackT = 0;
      }
      this.target = best; this.seenT = t;
      this.lastKnown = best.pos.clone(); this.lastKnownT = t; this.lastKnownWho = best;
    } else if (this.target && (!this.target.alive || t - this.seenT > 0.6)) {
      this.target = null;
    }
    // touché sans voir l'attaquant : se retourner
    if (!best && f.lastAttacker && f.lastAttacker.alive && t - f.lastHurtT < 0.5) {
      this.lastKnown = f.lastAttacker.pos.clone(); this.lastKnownT = t; this.lastKnownWho = f.lastAttacker;
    }

    // choix d'arme
    if (this.switchCd <= 0 && f.reloadT <= 0) {
      const dist = this.target ? this.target.pos.distanceTo(f.pos) : 20;
      const k = f.bestWeaponFor(dist);
      if (k !== f.current) { f.switchTo(k); this.switchCd = 1.2; }
    }
    // rechargement opportuniste
    if (!this.target && f.slot.ammo < f.weapon.mag * 0.5) f.startReload();

    // décision d'état
    const hp = f.health + f.shield;
    const zoneOut = g.zone && g.zone.isOutside(f.pos, 4);
    let state;
    const tdist = this.target ? this.target.pos.distanceTo(f.pos) : Infinity;
    if (f.health > 70) this.fleeStart = -99;
    const lootP = this.target && Object.keys(f.weapons).length <= 1 && tdist > 18 ? this.wantsWeapon() : null;
    if (this.target && hp < 35 && tdist > 10 && f.health < 40 && (this.state === 'flee' ? t - this.fleeStart < 7 : this.fleeStart < 0)) state = 'flee';
    else if (lootP && lootP.pos.distanceTo(f.pos) < 25) state = 'loot';
    else if (this.target) state = 'combat';
    else if (zoneOut) state = 'zone';
    else if (f.health < 60 && this.findPickup(['medkit'], 55)) state = 'heal';
    else if (f.shield < 40 && this.findPickup(['shield'], 35)) state = 'heal';
    else if (Object.keys(f.weapons).length <= 1 && this.wantsWeapon()) state = 'loot';
    else if (this.lastKnown && t - this.lastKnownT < 7) state = 'chase';
    else if (this.wantsWeapon()) state = 'loot';
    else state = 'patrol';
    if (state === 'flee' && this.state !== 'flee') this.fleeStart = t;
    if (state !== this.state) { this.state = state; this.path = null; this.goal = null; }

    switch (state) {
      case 'flee': {
        const p = this.findPickup(['medkit', 'shield'], 60);
        if (p) this.setGoal(p.pos, 'pickup', p);
        else if (!this.goal || this.goalKind !== 'cover') this.setGoal(this.findCover(this.target.pos), 'cover');
        break;
      }
      case 'zone': if (!this.goal || this.goalKind !== 'zone') this.setGoal(g.zone.randomInside(0.6), 'zone'); break;
      case 'heal': { const p = this.findPickup(f.health < 60 ? ['medkit'] : ['shield'], 60); if (p && this.goalRef !== p) this.setGoal(p.pos, 'pickup', p); break; }
      case 'chase': {
        const p = this.wantsWeapon();
        if (p && p.pos.distanceTo(f.pos) < 12) { if (this.goalRef !== p) this.setGoal(p.pos, 'pickup', p); }
        else if (!this.goal || this.goal.distanceTo(this.lastKnown) > 3) this.setGoal(this.lastKnown, 'chase');
        break;
      }
      case 'loot': { const p = this.wantsWeapon(); if (p && this.goalRef !== p) this.setGoal(p.pos, 'pickup', p); break; }
      case 'patrol':
        if (!this.goal || this.goal.distanceTo(f.pos) < 2) {
          const r = this.findPickup(['ammo'], 40);
          if (r && Math.random() < 0.3) this.setGoal(r.pos, 'pickup', r);
          else this.setGoal(this.randomPoint(), 'patrol');
        }
        break;
      case 'combat': {
        const tgt = this.target;
        const dist = tgt.pos.distanceTo(f.pos);
        const pref = PREF_RANGE[f.current] || 15;
        if (dist > pref + 6 && (!this.goal || this.goal.distanceTo(tgt.pos) > 4)) this.setGoal(tgt.pos, 'chase');
        else if (dist <= pref + 6) { this.path = null; this.goal = null; }
        break;
      }
    }
    // pickups abandonnés
    if (this.goalKind === 'pickup' && this.goalRef && !this.goalRef.active) { this.goal = null; this.path = null; }
  }

  wantsWeapon() {
    const f = this.f;
    const owned = Object.keys(f.weapons).length;
    const lowAmmo = Object.entries(f.weapons).every(([k, s]) => k === 'pistol' || (s.ammo + s.reserve) < WEAPONS[k].mag);
    if (owned >= 4 && !lowAmmo) return null;
    let best = null, bd = owned <= 1 ? 70 : 35;
    for (const p of this.game.pickups) {
      if (!p.active || !WEAPONS[p.type]) continue;
      if (f.weapons[p.type] && !lowAmmo) continue;
      if (this.game.zone && this.game.zone.isOutside(p.pos, 2)) continue;
      const d = p.pos.distanceTo(f.pos);
      if (d < bd) { bd = d; best = p; }
    }
    return best;
  }
  findPickup(types, maxD) {
    let best = null, bd = maxD;
    for (const p of this.game.pickups) {
      if (!p.active || !types.includes(p.type)) continue;
      if (this.game.zone && this.game.zone.isOutside(p.pos, 2)) continue;
      const d = p.pos.distanceTo(this.f.pos);
      if (d < bd) { bd = d; best = p; }
    }
    return best;
  }
  randomPoint() {
    const nav = this.game.nav, f = this.f;
    for (let i = 0; i < 12; i++) {
      const p = nav.pos(nav.randomGood());
      if (this.game.zone && this.game.zone.isOutside(p, 3)) continue;
      const d = Math.hypot(p.x - f.pos.x, p.z - f.pos.z);
      if (d > 12 && d < 50) return new THREE.Vector3(p.x, p.y, p.z);
    }
    if (this.game.zone) return this.game.zone.randomInside(0.6);
    const p = nav.pos(nav.randomGood());
    return new THREE.Vector3(p.x, p.y, p.z);
  }
  findCover(threat) {
    const nav = this.game.nav, f = this.f, w = this.game.world;
    let best = null, bd = Infinity;
    for (let i = 0; i < 30; i++) {
      const ang = Math.random() * Math.PI * 2, r = 4 + Math.random() * 14;
      const x = f.pos.x + Math.cos(ang) * r, z = f.pos.z + Math.sin(ang) * r;
      const n = nav.nearest(x, f.pos.y + 0.5, z);
      if (n < 0 || !nav.reach[n]) continue;
      const p = nav.pos(n);
      const o = [p.x, p.y + 1.2, p.z];
      const d = [threat.x - p.x, threat.y + 1.4 - o[1], threat.z - p.z];
      const len = Math.hypot(d[0], d[1], d[2]);
      if (!w.raycast(o, [d[0] / len, d[1] / len, d[2] / len], len)) continue; // visible : pas une couverture
      const score = r + Math.max(0, 8 - len) * 3;
      if (score < bd) { bd = score; best = new THREE.Vector3(p.x, p.y, p.z); }
    }
    return best || this.randomPoint();
  }

  setGoal(p, kind, ref = null) {
    if (!p) return;
    this.goal = p.clone(); this.goalKind = kind; this.goalRef = ref;
    this.path = this.game.nav.path(this.f.pos.x, this.f.pos.y + 0.3, this.f.pos.z, p.x, p.y + 0.3, p.z);
    this.pi = this.path && this.path.length > 1 ? 1 : 0;
    this.repathT = 1.5 + Math.random();
    if (!this.path) { this.goal = null; }
  }

  update(dt) {
    const f = this.f, g = this.game, t = g.time;
    if (!f.alive) return;
    this.switchCd -= dt; this.jumpCd -= dt;
    this.thinkT -= dt;
    if (this.thinkT <= 0) { this.thinkT = 0.18 + Math.random() * 0.12; this.think(); }

    // ---- déplacement ----
    const wish = _w.set(0, 0, 0);
    let speed = PLAYER.walk * this.d.speedMult * f.weapon.moveMult;
    let jump = false, crouch = false;
    if (this.path && this.pi < this.path.length) {
      const wp = this.path[this.pi];
      const dx = wp.x - f.pos.x, dz = wp.z - f.pos.z, dist = Math.hypot(dx, dz);
      if (dist < 0.6 && Math.abs(wp.y - f.pos.y) < 1.3) {
        this.pi++;
      } else {
        wish.set(dx / dist, 0, dz / dist);
        if (wp.y - f.pos.y > 0.5 && dist < 1.6 && f.grounded && f.blocked) jump = true;
      }
      if (this.pi >= this.path.length) { this.path = null; if (this.goalKind !== 'pickup') this.goal = null; }
      if (this.state !== 'combat') speed = PLAYER.walk * 1.25 * this.d.speedMult;
    }
    this.repathT -= dt;
    if (this.goal && this.repathT <= 0) this.setGoal(this.goal, this.goalKind, this.goalRef);

    const tgt = this.target;
    if (this.state === 'combat' && tgt) {
      const dist = tgt.pos.distanceTo(f.pos);
      const pref = PREF_RANGE[f.current] || 15;
      _d.copy(tgt.pos).sub(f.pos).setY(0).normalize();
      const side = _a.set(-_d.z, 0, _d.x);
      this.strafeT -= dt;
      if (this.strafeT <= 0) { this.strafeDir = Math.random() < 0.5 ? -1 : 1; this.strafeT = 0.5 + Math.random() * 1.1; }
      const sm = this.d.strafe;
      if (!this.path) {
        if (dist < pref - 3) wish.addScaledVector(_d, -0.8);
        else if (dist > pref + 3) wish.addScaledVector(_d, 0.8);
      }
      wish.addScaledVector(side, this.strafeDir * sm);
      if (wish.lengthSq() > 0) wish.normalize();
      speed = PLAYER.walk * this.d.speedMult * f.weapon.moveMult * (0.75 + 0.25 * sm);
      if (this.d.strafe >= 1 && Math.random() < dt * 0.5 && this.jumpCd <= 0) { jump = true; this.jumpCd = 2; }
      // accroupi pour sniper
      if (f.current === 'sniper' && dist > 30) { crouch = true; wish.multiplyScalar(0.3); }
      // obstacle latéral : inverser
      if (f.blocked) { this.strafeDir *= -1; this.strafeT = 0.6; }
      // ne pas tomber/sortir de zone
      if (g.zone && g.zone.isOutside(f.pos, 2)) { _b.copy(g.zone.center).sub(f.pos).setY(0).normalize(); wish.add(_b).normalize(); }
    }
    // évitement des autres combattants
    for (const o of g.fighters) {
      if (o === f || !o.alive) continue;
      const dx = f.pos.x - o.pos.x, dz = f.pos.z - o.pos.z, d2 = dx * dx + dz * dz;
      if (d2 < 1.2 && d2 > 0.0001 && Math.abs(o.pos.y - f.pos.y) < 1.5) { const d = Math.sqrt(d2); wish.x += dx / d * 0.6; wish.z += dz / d * 0.6; }
    }
    if (wish.lengthSq() > 1) wish.normalize();

    // détection de blocage
    this.checkT += dt;
    if (this.checkT > 0.8) {
      const moved = this.checkPos.distanceTo(f.pos);
      if (wish.lengthSq() > 0.1 && moved < 0.5) {
        this.stuckT += this.checkT;
        if (f.grounded) jump = true;
        if (this.stuckT > 2.2) {
          this.stuckT = 0;
          if (this.goal) { this.goal = null; this.path = null; }
          this.strafeDir *= -1;
          // petit déplacement aléatoire
          const n = g.nav.nearest(f.pos.x, f.pos.y + 0.3, f.pos.z);
          if (n >= 0 && g.nav.adj[n].length) { const p = g.nav.pos(g.nav.adj[n][(Math.random() * g.nav.adj[n].length) | 0]); this.path = [p]; this.pi = 0; }
        }
      } else this.stuckT = 0;
      this.checkPos.copy(f.pos); this.checkT = 0;
    }
    f.setCrouch(crouch);
    if (crouch) speed = PLAYER.crouch;
    f.physics(dt, wish, speed, jump);

    // ---- visée ----
    let yawT = f.yaw, pitchT = 0;
    if (tgt && tgt.alive) {
      this.trackT += dt;
      this.aimErrT -= dt;
      const dist = tgt.pos.distanceTo(f.pos);
      if (this.aimErrT <= 0) {
        this.aimErrT = 0.25 + Math.random() * 0.3;
        // l'erreur se réduit à mesure que le bot suit sa cible
        const settle = 1.6 - Math.min(1, this.trackT / 2.5) * 0.9;
        const tgtSpeed = Math.hypot(tgt.vel.x, tgt.vel.z);
        const e = this.d.aimError * settle * (1 + tgtSpeed * 0.06) * (tgt.crouching ? 1.15 : 1);
        this.aimErr.set((Math.random() - 0.5) * 2, (Math.random() - 0.5) * 1.4, (Math.random() - 0.5) * 2).multiplyScalar(e * dist);
      }
      const aim = tgt.chest(_b);
      if (this.d.aimError < 0.03 && f.current === 'sniper') aim.y = tgt.pos.y + tgt.height - 0.2;
      if (f.current === 'rocket') { aim.y = tgt.pos.y + 0.2; aim.addScaledVector(tgt.vel, dist / WEAPONS.rocket.projectile.speed * 0.8); }
      else aim.addScaledVector(tgt.vel, 0.05);
      aim.add(this.aimErr);
      const eye = f.eye(_a);
      _d.copy(aim).sub(eye);
      yawT = Math.atan2(-_d.x, -_d.z);
      pitchT = Math.atan2(_d.y, Math.hypot(_d.x, _d.z));
    } else if (this.lastKnown && this.game.time - this.lastKnownT < 3 && !this.path) {
      _d.copy(this.lastKnown).sub(f.pos);
      yawT = Math.atan2(-_d.x, -_d.z);
    } else if (wish.lengthSq() > 0.01) {
      yawT = Math.atan2(-wish.x, -wish.z);
    }
    const turn = this.d.trackSpeed * dt * (tgt ? 1 : 0.6);
    f.yaw += clampAngle(angleDiff(yawT, f.yaw), turn);
    f.pitch += Math.max(-turn, Math.min(turn, pitchT - f.pitch));

    // ---- tir ----
    f.ads = false;
    if (tgt && tgt.alive && t >= this.reactEnd && f.switchT <= 0) {
      const err = Math.abs(angleDiff(yawT, f.yaw)) + Math.abs(pitchT - f.pitch);
      const dist = tgt.pos.distanceTo(f.pos);
      const w = f.weapon;
      if (w.scope && dist > 15) f.ads = true;
      const okRocket = f.current !== 'rocket' || dist > 6;
      this.pauseT -= dt;
      if (err < 0.12 && okRocket && this.pauseT <= 0 && t - this.seenT < 0.4 && !tgt.protectedNow) {
        if (f.slot.ammo <= 0) f.startReload();
        else if (f.fire(f.eye(_a), f.forward(_d))) {
          if (w.auto) {
            if (--this.burstLeft <= 0) { this.burstLeft = 3 + ((Math.random() * 6) | 0); this.pauseT = this.d.burstPause * (0.5 + Math.random()); }
          } else this.pauseT = this.d.burstPause * Math.random() * 0.8;
        }
      }
    }
    // ramassage automatique
    for (const p of g.pickups) {
      if (p.active && p.pos.distanceToSquared(f.pos) < 2.5) g.collect(f, p, false);
    }
  }
}

function angleDiff(a, b) { let d = a - b; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; }
function clampAngle(d, m) { return Math.max(-m, Math.min(m, d)); }
