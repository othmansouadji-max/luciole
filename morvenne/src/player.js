// Joueur : déplacement, caméra, lanterne, accroupissement, cachettes, souffle
import * as THREE from 'three';
import { PLAYER } from './config.js';
import { mats, flame } from './props.js';

export class Player {
  constructor(game) {
    this.game = game; this.world = game.world; this.camera = game.camera;
    this.pos = new THREE.Vector3(); this.vel = new THREE.Vector3();
    this.yaw = 0; this.pitch = 0; this.eye = PLAYER.eye;
    this.crouching = false; this.sprinting = false; this.stamina = PLAYER.stamina;
    this.lanternOn = true; this.oil = 1;
    this.hidden = null; this.hiddenSeen = false; this.breath = 1; this.holdingBreath = false; this.gaspLock = 0;
    this.stepT = 0; this.bobT = 0; this.shake = 0; this.moving = 0;
    this.buildLantern();
  }

  buildLantern() {
    const m = mats();
    const g = this.lanternMesh = new THREE.Group();
    const frameMat = new THREE.MeshBasicMaterial({ color: 0x5a3c20 }); // non éclairé : la flamme est juste à côté
    const add = (geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = false; g.add(o); return o; };
    add(new THREE.CylinderGeometry(0.06, 0.07, 0.02, 8), frameMat, 0, -0.09, 0);
    add(new THREE.CylinderGeometry(0.03, 0.06, 0.05, 8), frameMat, 0, 0.1, 0);
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.6; add(new THREE.BoxGeometry(0.008, 0.18, 0.008), frameMat, Math.cos(a) * 0.058, 0, Math.sin(a) * 0.058); }
    add(new THREE.CylinderGeometry(0.055, 0.055, 0.17, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0xffb060, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }), 0, 0, 0);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.006, 4, 10), frameMat); ring.position.y = 0.15; g.add(ring);
    this.lanternFlame = flame(0xffb050, 0.09); this.lanternFlame.position.y = -0.01; g.add(this.lanternFlame);
    this.lanternGlow = flame(0xff9040, 0.3); this.lanternGlow.material.opacity = 0.12; g.add(this.lanternGlow);
    g.position.set(0.3, -0.36, -0.55); g.scale.setScalar(0.85);
    this.camera.add(g);
    // lumière de la lanterne : ombres dynamiques
    const L = this.light = new THREE.PointLight(0xffa860, 20, 18, 1.3);
    L.castShadow = true; L.shadow.mapSize.set(512, 512); L.shadow.camera.near = 0.15; L.shadow.camera.far = 16; L.shadow.bias = -0.004; L.shadow.radius = 2;
    L.position.set(0.15, -0.1, -0.2);
    this.camera.add(L);
    // faible halo pour ne pas être totalement aveugle lanterne éteinte
    this.night = new THREE.PointLight(0x5a6a90, 0.5, 5, 2); this.night.position.set(0, 0.3, 0); this.camera.add(this.night);
  }

  get lanternLit() { return this.lanternOn && this.oil > 0 && !this.hidden; }

  spawn(x, z, yaw) {
    this.pos.set(x, this.world.floorAt(x, z), z); this.yaw = yaw; this.pitch = 0; this.vel.set(0, 0, 0);
    this.hidden = null; this.crouching = false; this.stamina = PLAYER.stamina; this.breath = 1;
  }

  // Bruit émis (la Veilleuse l'entend selon le rayon)
  noise(radius) { this.game.ghost.hear(this.pos.x, this.pos.z, radius); }

  update(dt, input, settings) {
    const sens = 0.0022 * settings.sensitivity;
    this.yaw -= input.dx * sens; this.pitch -= input.dy * sens * (settings.invertY ? -1 : 1);
    if (this.hidden) return this.updateHidden(dt, input);
    this.pitch = THREE.MathUtils.clamp(this.pitch, -1.45, 1.45);

    // déplacement
    let mx = 0, mz = 0;
    if (input.is('forward')) mz -= 1; if (input.is('back')) mz += 1;
    if (input.is('left')) mx -= 1; if (input.is('right')) mx += 1;
    const len = Math.hypot(mx, mz); if (len) { mx /= len; mz /= len; }
    if (input.hit('crouch')) this.crouching = !this.crouching;
    const wantSprint = input.is('sprint') && len > 0 && mz <= 0.1 && this.stamina > 0.2;
    if (wantSprint && this.crouching) this.crouching = false;
    this.sprinting = wantSprint;
    if (this.sprinting) this.stamina = Math.max(0, this.stamina - dt);
    else this.stamina = Math.min(PLAYER.stamina, this.stamina + dt * 0.55);
    const speed = this.sprinting ? PLAYER.sprint : this.crouching ? PLAYER.crouch : PLAYER.walk;
    const s = Math.sin(this.yaw), c = Math.cos(this.yaw);
    const wx = (mx * c + mz * s) * speed, wz = (-mx * s + mz * c) * speed;
    const k = Math.min(1, dt * 10);
    this.vel.x += (wx - this.vel.x) * k; this.vel.z += (wz - this.vel.z) * k;
    this.pos.x += this.vel.x * dt; this.pos.z += this.vel.z * dt;
    this.world.collide(this.pos, PLAYER.radius);
    const fy = this.world.floorAt(this.pos.x, this.pos.z);
    this.pos.y += (fy - this.pos.y) * Math.min(1, dt * 14);
    const sp = Math.hypot(this.vel.x, this.vel.z); this.moving = sp;

    // pas et bruit
    if (sp > 0.4) {
      this.stepT += dt * sp * (this.sprinting ? 0.62 : 0.72);
      this.bobT += dt * sp * 2.6;
      if (this.stepT > 1) {
        this.stepT = 0;
        const room = this.world.roomAt(this.pos.x, this.pos.z);
        const surf = 'hkrop34x'.includes(room) ? 'stone' : room === 'g' ? 'carpet' : 'wood';
        const loud = this.sprinting ? 1 : this.crouching ? 0.25 : 0.55;
        this.game.audio.step(surf, loud, this.pos);
        this.noise(this.sprinting ? 13 : this.crouching ? 0.8 : 3.5);
      }
    }
    this.eye += ((this.crouching ? PLAYER.crouchEye : PLAYER.eye) - this.eye) * Math.min(1, dt * 8);

    // lanterne
    if (input.hit('lantern')) {
      if (this.oil <= 0) this.game.ui.toast(this.game.msg.noOil);
      else { this.lanternOn = !this.lanternOn; this.game.audio.lantern(this.lanternOn); }
    }
    if (this.lanternLit) {
      this.oil = Math.max(0, this.oil - dt * this.game.diff.oilDrain);
      if (this.oil <= 0) { this.lanternOn = false; this.game.ui.toast(this.game.msg.noOil); }
    }
    this.breath = Math.min(1, this.breath + dt / 3);
    this.holdingBreath = false;
    this.updateCamera(dt, settings);
  }

  updateCamera(dt, settings) {
    const cam = this.camera;
    const bobAmt = settings.reduceFx ? 0.25 : 1;
    const bob = Math.sin(this.bobT) * 0.035 * Math.min(1, this.moving / 2.4) * bobAmt;
    cam.position.set(this.pos.x, this.pos.y + this.eye + bob, this.pos.z);
    // tremblement de caméra : peur forte + secousses ponctuelles
    const fear = this.game.fear;
    const sh = (Math.max(0, fear - 0.45) * 0.012 + this.shake * 0.05) * (settings.reduceFx ? 0.15 : 1);
    this.shake = Math.max(0, this.shake - dt * 1.5);
    const t = this.game.time;
    cam.rotation.set(this.pitch + Math.sin(t * 23) * sh, this.yaw + Math.sin(t * 19 + 1) * sh, Math.sin(t * 0.9) * 0.004 + Math.sin(this.bobT * 0.5) * 0.004 * bobAmt, 'YXZ');
    // lanterne : balancement, intensité selon l'huile
    const lit = this.lanternLit;
    this.lanternMesh.visible = !this.hidden;
    this.lanternMesh.position.set(0.3 + Math.sin(this.bobT * 0.5) * 0.01, -0.36 + Math.abs(Math.sin(this.bobT * 0.5)) * 0.012, -0.55);
    const low = this.oil < 0.15 ? this.oil / 0.15 : 1;
    const flick = 0.9 + 0.06 * Math.sin(t * 11) + 0.04 * Math.sin(t * 27) + (low < 1 ? (Math.random() - 0.5) * 0.4 * (1 - low) : 0);
    const gp = this.game.ghost.active ? this.game.ghost.pos.distanceTo(this.pos) : 99;
    const ghostDim = gp < 10 && !settings.reduceFx ? 1 - (1 - gp / 10) * 0.5 * (0.5 + 0.5 * Math.sin(t * 31) * Math.sin(t * 7)) : 1;
    this.light.intensity = lit ? 20 * (0.35 + 0.65 * low) * flick * ghostDim : 0;
    this.lanternFlame.visible = this.lanternGlow.visible = lit;
    this.lanternFlame.scale.set(0.09 * flick, 0.13 * flick, 1);
    this.night.intensity = lit ? 0.0 : 0.45;
  }

  // ---------- Cachettes ----------
  enterHide(h) {
    this.hidden = h; this.crouching = false; this.vel.set(0, 0, 0);
    this.hideYaw = h.yaw; this.yaw = h.yaw; this.pitch = -0.05; this.breath = Math.max(this.breath, 0.6);
    const g = this.game.ghost;
    // vue par la Veilleuse en entrant ?
    this.hiddenSeen = g.active && g.state === 'chase' && (g.remote || g.tgt === this) && g.lost < 0.6 && g.pos.distanceTo(h.group.position) < 14;
  }
  exitHide() {
    const h = this.hidden; if (!h) return;
    this.hidden = null; this.hiddenSeen = false;
    this.pos.set(h.exit.x, this.world.floorAt(h.exit.x, h.exit.z), h.exit.z);
    this.world.collide(this.pos, PLAYER.radius);
  }
  updateHidden(dt, input) {
    const h = this.hidden;
    let dy = this.yaw - this.hideYaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    this.yaw = this.hideYaw + THREE.MathUtils.clamp(dy, -0.55, 0.55);
    this.pitch = THREE.MathUtils.clamp(this.pitch, -0.35, 0.25);
    // retenir son souffle
    this.gaspLock = Math.max(0, this.gaspLock - dt);
    this.holdingBreath = input.is('breath') && this.gaspLock <= 0 && this.breath > 0;
    if (this.holdingBreath) {
      this.breath -= dt / this.game.diff.breath;
      if (this.breath <= 0) {
        this.breath = 0; this.holdingBreath = false; this.gaspLock = 2.5;
        this.game.audio.gasp(); this.game.onGasp();
      }
    } else this.breath = Math.min(1, this.breath + dt / 5);
    if (this.lanternOn) this.lanternOn = false;
    const cam = this.camera;
    cam.position.copy(h.eye);
    const t = this.game.time;
    cam.rotation.set(this.pitch + Math.sin(t * 1.3) * 0.004, this.yaw, 0, 'YXZ');
    this.lanternMesh.visible = false; this.light.intensity = 0; this.night.intensity = 0.9;
  }
}
