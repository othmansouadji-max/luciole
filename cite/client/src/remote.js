// Autres joueurs et voitures de police : interpolation entre snapshots du serveur
import * as THREE from 'three';
import { createCharacter, createCar, animateCar, burnCar, setCarColor } from './models.js';
import { CAR_COLORS, VEHICLES } from '../../shared/vehicles.js';
import { CAR_OCCUPIED, CAR_HORN, CAR_SIREN, CAR_DEAD, angleLerp, lerp } from '../../shared/constants.js';

function nameSprite(name, color) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const g = c.getContext('2d');
  g.font = 'bold 30px Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#000a'; const w = Math.min(250, g.measureText(name).width + 24);
  g.fillRect(128 - w / 2, 10, w, 44);
  g.fillStyle = color; g.fillRect(128 - w / 2, 50, w, 4);
  g.fillStyle = '#fff'; g.fillText(name, 128, 33);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  s.scale.set(2.4, 0.6, 1); s.renderOrder = 10;
  return s;
}

function sample(buf, rt) {
  if (!buf.length) return null;
  if (rt <= buf[0].T) return [buf[0], buf[0], 0];
  for (let i = buf.length - 1; i >= 0; i--) {
    if (buf[i].T <= rt) {
      const b = buf[i + 1];
      if (!b) return [buf[i], buf[i], 0];
      return [buf[i], b, (rt - buf[i].T) / Math.max(1, b.T - buf[i].T)];
    }
  }
  return [buf[0], buf[0], 0];
}

// pilote de moto : assis sur la selle, suit l'inclinaison de la moto
const SEAT = new THREE.Vector3(0, 0.32, -0.25);
export function seatRider(ch, model) {
  model.updateMatrixWorld(true);
  model.localToWorld(ch.root.position.copy(SEAT));
  ch.root.quaternion.copy(model.quaternion);
  ch.setSitting();
}

export class Remote {
  constructor(scene, id, name, color, audio) {
    this.scene = scene; this.id = id; this.name = name; this.color = color; this.audio = audio;
    this.ch = createCharacter(color);
    scene.add(this.ch.root);
    this.tag = nameSprite(name, color);
    scene.add(this.tag);
    this.buf = [];
    this.pos = new THREE.Vector3(); this.yaw = 0; this.pitch = 0; this.mode = 0; this.anim = 0; this.weapon = 0;
    this.alive = true; this.pass = 0;
    this.car = null;          // { model, type, color, pos, yaw, speed, hp, flags }
    this.engine = null; this.hornS = null; this.sirenS = null;
    this.lastSeen = performance.now();
  }

  setInfo(name, color) {
    if (name === this.name && color === this.color) return;
    this.name = name; this.color = color;
    this.scene.remove(this.tag); this.tag = nameSprite(name, color); this.scene.add(this.tag);
  }

  push(T, st, car, alive, pass) {
    this.buf.push({ T, st, car, alive, pass });
    if (this.buf.length > 30) this.buf.shift();
    this.lastSeen = performance.now();
  }

  update(rt, dt, t) {
    const s = sample(this.buf, rt);
    if (!s) return;
    const [a, b, k] = s;
    const A = a.st, B = b.st;
    this.pos.set(lerp(A[0], B[0], k), lerp(A[1], B[1], k), lerp(A[2], B[2], k));
    // pas d'interpolation sur une téléportation
    if (Math.hypot(A[0] - B[0], A[2] - B[2]) > 20) this.pos.set(B[0], B[1], B[2]);
    this.yaw = angleLerp(A[3], B[3], k);
    this.pitch = lerp(A[4], B[4], k);
    this.anim = B[5] & 7; this.aim = !!(B[5] & 8);
    const sup = !!(B[5] & 16); if (sup !== this.ch.superOn) this.ch.setSuper(sup);
    this.weapon = B[6] | 0; this.mode = B[7] | 0;
    this.alive = !!b.alive; this.pass = b.pass;

    // voiture
    const ca = a.car, cb = b.car;
    if (cb) {
      const type = cb[0] | 0, colIdx = cb[1] | 0;
      if (!this.car || this.car.type !== type) {
        this.disposeCar();
        const model = createCar(type, CAR_COLORS[colIdx] || '#ccc');
        this.scene.add(model);
        this.car = { model, type, color: colIdx, pos: new THREE.Vector3(), yaw: 0, speed: 0, hp: 1, flags: 0, steer: 0, burnt: false, def: VEHICLES[type] };
      }
      const c = this.car;
      if (c.color !== colIdx && !c.burnt) { setCarColor(c.model, CAR_COLORS[colIdx] || '#ccc'); c.color = colIdx; }
      const src = ca && (ca[0] | 0) === type ? ca : cb;
      const prevYaw = c.yaw;
      c.pos.set(lerp(src[2], cb[2], k), lerp(src[3], cb[3], k), lerp(src[4], cb[4], k));
      if (Math.hypot(src[2] - cb[2], src[4] - cb[4]) > 25) c.pos.set(cb[2], cb[3], cb[4]);
      c.yaw = angleLerp(src[5], cb[5], k);
      c.speed = lerp(src[6], cb[6], k);
      c.hp = cb[7]; c.flags = cb[8] | 0;
      let dy = c.yaw - prevYaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
      const steerT = Math.abs(c.speed) > 1 && dt > 0 ? Math.max(-0.6, Math.min(0.6, dy / dt * c.def.len * 0.62 / c.speed)) : 0;
      c.steer += (steerT - c.steer) * Math.min(1, dt * 6);
      c.model.position.copy(c.pos); c.model.rotation.y = c.yaw;
      if (c.def.bike) c.model.rotation.z = -c.steer * Math.min(1, Math.abs(c.speed) / 15) * 1.2;
      if ((c.flags & CAR_DEAD) && !c.burnt) { burnCar(c.model); c.burnt = true; }
      animateCar(c.model, dt, c.speed, c.steer, !!(c.flags & CAR_SIREN), t);
      this.updateCarAudio(c);
    } else this.disposeCar();

    // personnage
    const ch = this.ch;
    const inCar = this.mode !== 0;
    ch.root.visible = this.alive || true;
    ch.setWeapon(inCar ? -1 : this.weapon);
    if (inCar) {
      // conducteur : dans sa voiture ; passager : dans la voiture d'un autre (position transmise)
      const bike = this.mode === 1 && this.car && this.car.def.bike;
      ch.root.visible = !!bike;
      if (bike) {
        seatRider(ch, this.car.model);
      }
    } else {
      ch.root.visible = true;
      ch.root.position.copy(this.pos);
      ch.root.rotation.y = this.yaw;
      ch.animate(this.alive ? this.anim : 4, dt, 0, this.aim, this.pitch);
    }
    this.tag.visible = true;
    this.tag.position.copy(inCar && this.car && this.mode === 1 ? this.car.pos : this.pos).y += inCar ? 2.6 : 2.35;
  }

  updateCarAudio(c) {
    if (!this.audio.ok) return;
    const vol = this.audio.distGain(c.pos, 8, 140);
    const occ = c.flags & CAR_OCCUPIED;
    if (occ && vol > 0.01) {
      if (!this.engine) this.engine = this.audio.engine();
      const rpm = Math.min(1, Math.abs(c.speed) / c.def.maxSpeed) * 0.85 + 0.15;
      this.engine && this.engine.set(rpm, vol * 0.18, c.type === 3 ? 1 : c.def.bike ? 2 : 0);
    } else if (this.engine) { this.engine.stop(); this.engine = null; }
    if (c.flags & CAR_HORN && vol > 0.01) { if (!this.hornS) this.hornS = this.audio.horn(); this.hornS && this.hornS.set(vol * 0.3); }
    else if (this.hornS) { this.hornS.stop(); this.hornS = null; }
    if (c.flags & CAR_SIREN && vol > 0.01) { if (!this.sirenS) this.sirenS = this.audio.siren(); this.sirenS && this.sirenS.set(vol * 0.2); }
    else if (this.sirenS) { this.sirenS.stop(); this.sirenS = null; }
  }

  disposeCar() {
    if (this.car) { this.scene.remove(this.car.model); this.car = null; }
    if (this.engine) { this.engine.stop(); this.engine = null; }
    if (this.hornS) { this.hornS.stop(); this.hornS = null; }
    if (this.sirenS) { this.sirenS.stop(); this.sirenS = null; }
  }

  dispose() {
    this.disposeCar();
    this.scene.remove(this.ch.root); this.scene.remove(this.tag);
  }
}

export class PoliceCar {
  constructor(scene, id) {
    this.id = id; this.scene = scene;
    this.model = createCar(6, '#1b1b1b');
    scene.add(this.model);
    this.buf = []; this.pos = new THREE.Vector3(); this.yaw = 0; this.speed = 0;
    this.seen = 0;
  }
  push(T, x, z, yaw, speed) { this.buf.push({ T, x, z, yaw, speed }); if (this.buf.length > 30) this.buf.shift(); }
  update(rt, dt, t) {
    const s = sample(this.buf, rt);
    if (!s) return;
    const [a, b, k] = s;
    this.pos.set(lerp(a.x, b.x, k), 0, lerp(a.z, b.z, k));
    this.yaw = angleLerp(a.yaw, b.yaw, k);
    this.speed = lerp(a.speed, b.speed, k);
    this.model.position.copy(this.pos); this.model.rotation.y = this.yaw;
    animateCar(this.model, dt, this.speed, 0, true, t);
  }
  dispose() { this.scene.remove(this.model); }
}

// hitbox orientée d'un véhicule : test de rayon dans le repère local
const inv = new THREE.Matrix4(), lr = new THREE.Ray(), bx = new THREE.Box3(), hp = new THREE.Vector3();
export function rayCar(ray, model, def, maxD) {
  model.updateMatrixWorld();
  inv.copy(model.matrixWorld).invert();
  lr.copy(ray).applyMatrix4(inv);
  bx.min.set(-def.wid / 2, 0.15, -def.len / 2); bx.max.set(def.wid / 2, def.hei + 0.1, def.len / 2);
  if (!lr.intersectBox(bx, hp)) return null;
  hp.applyMatrix4(model.matrixWorld);
  const d = hp.distanceTo(ray.origin);
  return d <= maxD ? { d, p: hp.clone() } : null;
}

// voitures de la circulation (simulées par le serveur)
export class TrafficCar {
  constructor(scene, id, type, color) {
    this.id = id; this.scene = scene; this.type = type; this.def = VEHICLES[type];
    this.model = createCar(type, CAR_COLORS[color] || '#ccc');
    scene.add(this.model);
    this.buf = []; this.pos = new THREE.Vector3(); this.yaw = 0; this.speed = 0; this.steer = 0;
  }
  push(T, x, z, yaw, speed) { this.buf.push({ T, x, z, yaw, speed }); if (this.buf.length > 30) this.buf.shift(); }
  update(rt, dt, t) {
    const s = sample(this.buf, rt);
    if (!s) return;
    const [a, b, k] = s;
    const py = this.yaw;
    this.pos.set(lerp(a.x, b.x, k), 0, lerp(a.z, b.z, k));
    this.yaw = angleLerp(a.yaw, b.yaw, k);
    this.speed = lerp(a.speed, b.speed, k);
    let dy = this.yaw - py; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
    const st = Math.abs(this.speed) > 1 && dt > 0 ? Math.max(-0.6, Math.min(0.6, dy / dt * this.def.len * 0.62 / this.speed)) : 0;
    this.steer += (st - this.steer) * Math.min(1, dt * 6);
    this.model.position.copy(this.pos); this.model.rotation.y = this.yaw;
    animateCar(this.model, dt, this.speed, this.steer, false, t);
  }
  dispose() { this.scene.remove(this.model); }
}

// piétons (simulés par le serveur) : état 0 marche, 1 fuite, 2 à terre
const PED_SHIRTS = ['#c0392b', '#2980b9', '#27ae60', '#8e44ad', '#f39c12', '#16a085', '#7f8c8d', '#d35400', '#2c3e50', '#e84393'];
export class Ped {
  constructor(scene, id, look) {
    this.id = id; this.scene = scene;
    this.ch = createCharacter(PED_SHIRTS[look % PED_SHIRTS.length]);
    scene.add(this.ch.root);
    this.buf = []; this.pos = new THREE.Vector3(); this.yaw = 0; this.state = 0; this.downT = 0;
  }
  push(T, x, z, yaw, state) { this.buf.push({ T, x, z, yaw, state }); if (this.buf.length > 30) this.buf.shift(); }
  update(rt, dt, camPos, maxDist) {
    const s = sample(this.buf, rt);
    if (!s) return;
    const [a, b, k] = s;
    this.pos.set(lerp(a.x, b.x, k), 0.2, lerp(a.z, b.z, k));
    if (Math.hypot(a.x - b.x, a.z - b.z) > 10) this.pos.set(b.x, 0.2, b.z);
    this.yaw = angleLerp(a.yaw, b.yaw, k);
    this.state = b.state;
    const vis = this.pos.distanceTo(camPos) < maxDist;
    this.ch.root.visible = vis;
    if (!vis) return;
    this.ch.root.position.copy(this.pos);
    this.ch.root.rotation.y = this.yaw;
    this.ch.animate(this.state === 2 ? 4 : this.state === 1 ? 2 : 1, dt, 0, false, 0);
  }
  dispose() { this.scene.remove(this.ch.root); }
}
