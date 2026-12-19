// Contrôle du joueur + caméra à la troisième personne
import * as THREE from 'three';
import { PLAYER, WEAPON_ORDER } from './config.js';
import { sound } from './audio.js';

const _f = new THREE.Vector3(), _r = new THREE.Vector3(), _w = new THREE.Vector3(), _e = new THREE.Vector3(), _c = new THREE.Vector3(), _t = new THREE.Vector3();

export class PlayerController {
  constructor(game, fighter, input, camera) {
    this.game = game; this.f = fighter; this.input = input; this.camera = camera;
    this.sens = 0.0022; this.invertY = false; this.baseFov = 75;
    this.camDist = 3.6; this.shake = 0; this.stepT = 0;
    this.camPos = new THREE.Vector3();
    this.scoped = false; this.sprinting = false;
    this.adsT = 0;
  }

  update(dt) {
    const f = this.f, inp = this.input, g = this.game;
    if (!f.alive) { f.vel.set(0, f.vel.y, 0); return; }

    // visée souris
    const sensMul = this.scoped ? 1 / f.weapon.zoom : this.adsT > 0.5 ? 0.7 : 1;
    f.yaw -= inp.dx * this.sens * sensMul;
    f.pitch -= inp.dy * this.sens * sensMul * (this.invertY ? -1 : 1);
    f.pitch = Math.max(-1.45, Math.min(1.45, f.pitch));

    // déplacements
    const fw = (inp.held('forward') ? 1 : 0) - (inp.held('back') ? 1 : 0);
    const st = (inp.held('right') ? 1 : 0) - (inp.held('left') ? 1 : 0);
    _f.set(-Math.sin(f.yaw), 0, -Math.cos(f.yaw));
    _r.set(Math.cos(f.yaw), 0, -Math.sin(f.yaw));
    _w.set(0, 0, 0).addScaledVector(_f, fw).addScaledVector(_r, st);
    if (_w.lengthSq() > 0) _w.normalize();

    f.setCrouch(inp.held('crouch'));
    f.ads = inp.mouse[2] && f.alive;
    const firing = inp.mouse[0];
    this.sprinting = inp.held('sprint') && fw > 0 && !f.ads && !f.crouching && !firing && f.reloadT <= 0;
    let speed = f.crouching ? PLAYER.crouch : this.sprinting ? PLAYER.sprint : f.ads ? PLAYER.aimWalk : PLAYER.walk;
    speed *= f.weapon.moveMult;
    f.physics(dt, _w, speed, inp.hit('jump') || (inp.held('jump') && f.grounded && this.jumpHeldOk));
    this.jumpHeldOk = false;

    // pas
    const hs = Math.hypot(f.vel.x, f.vel.z);
    if (f.grounded && hs > 1) {
      this.stepT -= dt * hs / (this.sprinting ? 2.6 : 2.2);
      if (this.stepT <= 0) { this.stepT = 1; if (!f.crouching) sound.step(null, 0.08); }
    }

    // changement d'arme
    for (let i = 0; i < WEAPON_ORDER.length; i++) if (inp.hit('w' + (i + 1))) f.switchTo(WEAPON_ORDER[i]);
    if (inp.wheel) f.cycle(inp.wheel > 0 ? 1 : -1);
    if (inp.hit('reload')) f.startReload();

    // tir
    const w = f.weapon;
    const want = w.auto ? inp.mouse[0] : inp.mousePressed[0];
    if (want || (w.auto && inp.mouse[0])) {
      const aim = this.aimPoint(w.range);
      const origin = f.eye(_e);
      const dir = _t.copy(aim).sub(origin).normalize();
      const burst = f.burst;
      if (f.fire(origin, dir)) {
        const rec = w.recoil + w.recoilGrow * burst;
        f.pitch = Math.min(1.45, f.pitch + rec * (f.crouching ? 0.7 : 1));
        f.yaw += (Math.random() - 0.5) * rec * 0.6;
        this.shake = Math.min(0.4, this.shake + rec * 2.5);
      }
    }

    // ramassage
    this.nearPickup = g.nearestWeaponPickup(f.pos, 2.3);
    if (inp.hit('use') && this.nearPickup) g.collect(f, this.nearPickup, true);
  }

  // Point visé : rayon caméra -> monde/personnages
  aimPoint(range) {
    const cam = this.camera;
    const dir = cam.getWorldDirection(_c);
    const eye = this.f.eye(_e);
    const tStart = Math.max(0, _t.copy(eye).sub(cam.position).dot(dir));
    const o = cam.position.clone().addScaledVector(dir, tStart);
    const hit = this.game.trace(o, dir, range, this.f);
    return o.addScaledVector(dir, hit ? hit.t : range);
  }

  updateCamera(dt, spectate) {
    const cam = this.camera;
    const f = spectate || this.f;
    const ads = !spectate && f.ads && f.alive;
    this.adsT += ((ads ? 1 : 0) - this.adsT) * Math.min(1, dt * 14);
    const w = f.weapon;
    this.scoped = !spectate && ads && w.scope && this.adsT > 0.7 && f.reloadT <= 0;
    const zoom = 1 + (w.zoom - 1) * (w.scope ? (this.scoped ? 1 : 0.1) : this.adsT);
    const fov = this.baseFov / zoom;
    if (Math.abs(cam.fov - fov) > 0.01) { cam.fov = fov; cam.updateProjectionMatrix(); }

    const eye = f.eye(_e);
    let yaw = f.yaw, pitch = f.pitch;
    if (!f.alive && !spectate) {
      // caméra de mort : recule et regarde le tueur
      const k = this.game.killerOf(f);
      cam.position.set(f.pos.x, f.pos.y + 4, f.pos.z + 0.01).add(_r.set(Math.sin(this.game.time * 0.3) * 4, 0, Math.cos(this.game.time * 0.3) * 4));
      cam.lookAt(k && k.alive ? k.eye(_t) : f.pos);
      this.f.model.root.visible = true;
      return;
    }
    _f.set(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
    _r.set(Math.cos(yaw), 0, -Math.sin(yaw));
    if (this.scoped) {
      cam.position.copy(eye).addScaledVector(_f, 0.3);
    } else {
      const dist = this.camDist * (1 - 0.45 * this.adsT);
      let side = 0.95 - 0.25 * this.adsT;
      const sh = this.game.world.raycast([eye.x, eye.y + 0.25, eye.z], [_r.x, 0, _r.z], side + 0.3, false);
      if (sh) side = Math.max(0, sh.t - 0.3);
      const pivot = _c.copy(eye).addScaledVector(_r, side).add(new THREE.Vector3(0, 0.35, 0));
      // collision caméra
      const back = _w.copy(_f).negate();
      const hit = this.game.world.raycast([pivot.x, pivot.y, pivot.z], [back.x, back.y, back.z], dist + 0.3, false);
      let d = dist;
      if (hit) d = Math.max(0.2, hit.t - 0.3);
      // collision latérale (épaule contre un mur)
      cam.position.copy(pivot).addScaledVector(back, d);
    }
    if (this.shake > 0) {
      cam.position.x += (Math.random() - 0.5) * this.shake * 0.25;
      cam.position.y += (Math.random() - 0.5) * this.shake * 0.25;
      this.shake = Math.max(0, this.shake - dt * 2.5);
    }
    cam.rotation.set(pitch, yaw, 0, 'YXZ');
    f.model.root.visible = !this.scoped;
  }
}
