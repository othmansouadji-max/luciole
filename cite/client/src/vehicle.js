// Physique arcade locale d'une voiture (simulée uniquement par son propriétaire)
import * as THREE from 'three';
import { VEHICLES } from '../../shared/vehicles.js';
import { collideCircle, groundY } from '../../shared/map.js';
import { createCar, animateCar, burnCar } from './models.js';

export class Car {
  // mult : bonus de l'amélioration Conduite { speed, hp }
  constructor(scene, typeIdx, color, x, z, yaw, mult = { speed: 1, hp: 1 }) {
    this.type = typeIdx;
    const base = VEHICLES[typeIdx];
    this.def = { ...base, maxSpeed: base.maxSpeed * mult.speed, accel: base.accel * mult.speed, hp: Math.round(base.hp * mult.hp) };
    this.color = color;
    this.model = createCar(typeIdx, color);
    scene.add(this.model);
    this.scene = scene;
    this.pos = new THREE.Vector3(x, 0, z);
    this.vel = new THREE.Vector2(0, 0); // monde (x, z)
    this.yaw = yaw;
    this.yawRate = 0;
    this.steer = 0;
    this.speed = 0;      // vitesse longitudinale
    this.hp = this.def.hp;
    this.dead = false; this.deadT = 0;
    this.horn = false; this.siren = false;
    this.occupied = false;
    this.rpm = 0;
    this.lean = 0;
    this.smokeT = 0;
    this.lastImpact = 0;
    this.slip = 0; this.roll = 0; this.pitch = 0; this.prevFwd = 0;
    this.sync();
  }

  get radius() { return this.def.wid / 2 + 0.1; }
  circles() {
    const f = this.def.len / 2 - this.def.wid / 2;
    const sx = Math.sin(this.yaw), cz = Math.cos(this.yaw);
    if (this.def.bike) return [{ x: this.pos.x + sx * 0.5, z: this.pos.z + cz * 0.5, r: 0.55 }, { x: this.pos.x - sx * 0.5, z: this.pos.z - cz * 0.5, r: 0.55 }];
    return [{ x: this.pos.x + sx * f, z: this.pos.z + cz * f, r: this.radius }, { x: this.pos.x - sx * f, z: this.pos.z - cz * f, r: this.radius }];
  }

  // ctrl : { throttle, brake, steer, handbrake }
  update(dt, ctrl, map, obstacles, onImpact) {
    const d = this.def;
    if (this.dead) { this.vel.multiplyScalar(Math.exp(-2 * dt)); ctrl = { throttle: 0, brake: 0, steer: 0, handbrake: 1 }; }
    const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
    const rx = Math.cos(this.yaw), rz = -Math.sin(this.yaw);
    let fwd = this.vel.x * fx + this.vel.y * fz;
    let lat = this.vel.x * rx + this.vel.y * rz;

    // moteur / freins
    const thr = ctrl.throttle, brk = ctrl.brake;
    if (thr > 0) {
      if (fwd < -0.5) fwd += d.brake * dt;
      else fwd += d.accel * thr * dt * Math.max(0.05, 1 - Math.pow(Math.max(0, fwd) / d.maxSpeed, 2));
    }
    if (brk > 0) {
      if (fwd > 0.5) fwd -= d.brake * dt;
      else fwd -= d.accel * 0.6 * dt * Math.max(0, 1 + fwd / (d.maxSpeed * 0.3));
    }
    if (!thr && !brk) fwd -= Math.sign(fwd) * Math.min(Math.abs(fwd), (2 + Math.abs(fwd) * 0.08) * dt);
    if (ctrl.handbrake) fwd -= Math.sign(fwd) * Math.min(Math.abs(fwd), 9 * dt);
    fwd = Math.max(-d.maxSpeed * 0.35, Math.min(d.maxSpeed * 1.05, fwd));

    // adhérence latérale (frein à main = dérapage)
    const grip = ctrl.handbrake ? d.grip * (d.bike ? 0.6 : 0.18) : d.grip;
    lat *= Math.exp(-grip * dt);

    // direction
    // moto : direction plus douce, empattement effectif plus long et vitesse de rotation limitée
    const speedF = 1 / (1 + Math.abs(fwd) / (d.bike ? 11 : 22));
    const target = ctrl.steer * d.steer * speedF;
    this.steer += (target - this.steer) * Math.min(1, dt * (d.bike ? 4.5 : 8));
    const wb = d.bike ? 2.6 : d.len * 0.62;
    let yr = fwd * Math.tan(this.steer) / wb;
    if (ctrl.handbrake && Math.abs(fwd) > 4 && !d.bike) yr *= 1.45;
    if (d.bike) yr = Math.max(-2.1, Math.min(2.1, yr));
    this.yawRate = yr;
    this.yaw += yr * dt;

    const nfx = Math.sin(this.yaw), nfz = Math.cos(this.yaw), nrx = Math.cos(this.yaw), nrz = -Math.sin(this.yaw);
    this.vel.set(nfx * fwd + nrx * lat, nfz * fwd + nrz * lat);
    this.pos.x += this.vel.x * dt;
    this.pos.z += this.vel.y * dt;
    this.speed = fwd;
    this.slip = Math.abs(lat) + (ctrl.handbrake && Math.abs(fwd) > 6 ? 3 : 0);
    // roulis et tangage visuels
    const acc = dt > 0 ? (fwd - this.prevFwd) / dt : 0;
    this.prevFwd = fwd;
    const tr = Math.max(-0.1, Math.min(0.1, -yr * fwd * 0.004)), tp = Math.max(-0.05, Math.min(0.05, -acc * 0.003));
    this.roll += (tr - this.roll) * Math.min(1, dt * 6);
    this.pitch += (tp - this.pitch) * Math.min(1, dt * 6);

    // collisions avec les bâtiments
    const cs = this.circles();
    let pushX = 0, pushZ = 0, nrm = null;
    for (const c of cs) {
      const p = { x: c.x, z: c.z };
      const hit = collideCircle(map, p, c.r);
      if (hit) { pushX += p.x - c.x; pushZ += p.z - c.z; nrm = hit; }
    }
    // collisions avec les autres véhicules / joueurs (cercles)
    for (const o of obstacles) {
      for (const c of cs) {
        const dx = c.x - o.x, dz = c.z - o.z, dd = Math.hypot(dx, dz), min = c.r + o.r;
        if (dd < min && dd > 0.001) {
          pushX += dx / dd * (min - dd); pushZ += dz / dd * (min - dd);
          nrm = { nx: dx / dd, nz: dz / dd, other: o };
        }
      }
    }
    if (nrm) {
      this.pos.x += pushX; this.pos.z += pushZ;
      const len = Math.hypot(pushX, pushZ) || 1;
      const nx = pushX / len, nz = pushZ / len;
      const vn = this.vel.x * nx + this.vel.y * nz;
      if (vn < 0) {
        const soft = nrm.other && nrm.other.soft;
        const k = soft ? 0.25 : 1.35;
        this.vel.x -= nx * vn * k; this.vel.y -= nz * vn * k;
        this.vel.multiplyScalar(soft ? 0.92 : 0.82);
        const impact = -vn;
        if (onImpact && impact > 3) onImpact(impact, nrm.other || null);
        if (!soft && impact > 7) this.damage((impact - 7) * 14);
      }
    }
    const gy = groundY(map, this.pos.x, this.pos.z);
    this.pos.y += (gy - this.pos.y) * Math.min(1, dt * 12);

    this.rpm = Math.min(1, Math.abs(fwd) / d.maxSpeed) * 0.85 + (thr ? 0.15 : 0);
    this.sync(dt);
  }

  damage(a) {
    if (this.dead) return;
    this.hp -= a;
    if (this.hp <= 0) { this.hp = 0; this.dead = true; burnCar(this.model); this.onDestroyed && this.onDestroyed(); }
  }

  sync(dt = 0) {
    this.model.position.copy(this.pos);
    this.model.rotation.y = this.yaw;
    if (this.def.bike) {
      // inclinaison réaliste : dépend de l'accélération latérale (vitesse × rotation)
      const lean = Math.max(-0.75, Math.min(0.75, -Math.atan(this.speed * this.yawRate / 9.81)));
      this.lean += (lean - this.lean) * Math.min(1, dt * 6);
      this.model.rotation.z = this.lean;
    } else if (this.model.userData.body) {
      this.model.userData.body.rotation.z = this.roll;
      this.model.userData.body.rotation.x = this.pitch;
    }
    animateCar(this.model, dt, this.speed, this.steer, this.siren, performance.now() / 1000);
  }

  dispose() { this.scene.remove(this.model); }
}
