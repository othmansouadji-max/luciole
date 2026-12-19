// Effets : traçantes, particules, explosions, impacts, flashs
import * as THREE from 'three';

export class FX {
  constructor(scene) {
    this.scene = scene;
    this.tracers = [];
    this.parts = [];
    this.booms = [];
    this.decals = [];
    this.flashes = [];
    this.partGeo = new THREE.BoxGeometry(0.08, 0.08, 0.08);
    this.partMats = {};
    this.decalGeo = new THREE.PlaneGeometry(0.14, 0.14);
    this.decalMat = new THREE.MeshBasicMaterial({ color: 0x1a1a1a, transparent: true, opacity: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    this.boomGeo = new THREE.IcosahedronGeometry(1, 1);
    this.flashGeo = new THREE.OctahedronGeometry(0.16, 0);
    this.flashMat = new THREE.MeshBasicMaterial({ color: 0xffe08a });
  }
  partMat(c) {
    if (!this.partMats[c]) this.partMats[c] = new THREE.MeshBasicMaterial({ color: c });
    return this.partMats[c];
  }
  tracer(a, b, color = 0xfff3b0, life = 0.07) {
    const g = new THREE.BufferGeometry().setFromPoints([a.clone(), b.clone()]);
    const m = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.9 });
    const l = new THREE.Line(g, m);
    this.scene.add(l);
    this.tracers.push({ obj: l, t: life, life });
  }
  burst(p, color, n = 8, speed = 4, life = 0.5, grav = 12) {
    for (let i = 0; i < n; i++) {
      let mesh;
      if (this.parts.length > 260) { const old = this.parts.shift(); this.scene.remove(old.mesh); }
      mesh = new THREE.Mesh(this.partGeo, this.partMat(color));
      mesh.position.copy(p);
      this.scene.add(mesh);
      const v = new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.8, Math.random() - 0.5).normalize().multiplyScalar(speed * (0.4 + Math.random()));
      this.parts.push({ mesh, v, t: life * (0.6 + Math.random() * 0.6), grav });
    }
  }
  decal(p, normal) {
    const d = new THREE.Mesh(this.decalGeo, this.decalMat);
    d.position.copy(p).addScaledVector(normal, 0.01);
    d.lookAt(p.clone().add(normal));
    this.scene.add(d);
    this.decals.push(d);
    if (this.decals.length > 80) this.scene.remove(this.decals.shift());
  }
  muzzle(p) {
    const m = new THREE.Mesh(this.flashGeo, this.flashMat);
    m.position.copy(p); m.rotation.set(Math.random() * 3, Math.random() * 3, 0);
    this.scene.add(m);
    this.flashes.push({ mesh: m, t: 0.05 });
  }
  explosion(p, radius, tint = null) {
    const m = new THREE.Mesh(this.boomGeo, new THREE.MeshBasicMaterial({ color: tint ?? 0xffa030, transparent: true, opacity: 0.9 }));
    m.userData.tint = tint;
    m.position.copy(p); this.scene.add(m);
    this.booms.push({ mesh: m, t: 0, r: radius });
    const light = new THREE.PointLight(0xffa040, 40, radius * 4);
    light.position.copy(p); this.scene.add(light);
    this.booms.push({ light, t: 0, r: radius });
    this.burst(p, 0xff8c1a, 18, 10, 0.8, 8);
    this.burst(p, 0x3a3a3a, 14, 6, 1.2, 4);
  }
  update(dt) {
    for (let i = this.tracers.length - 1; i >= 0; i--) {
      const t = this.tracers[i]; t.t -= dt;
      t.obj.material.opacity = Math.max(0, t.t / t.life);
      if (t.t <= 0) { this.scene.remove(t.obj); t.obj.geometry.dispose(); t.obj.material.dispose(); this.tracers.splice(i, 1); }
    }
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const p = this.parts[i]; p.t -= dt;
      p.v.y -= p.grav * dt;
      p.mesh.position.addScaledVector(p.v, dt);
      if (p.mesh.position.y < 0.04) { p.mesh.position.y = 0.04; p.v.multiplyScalar(0.5); p.v.y = Math.abs(p.v.y) * 0.3; }
      if (p.t <= 0) { this.scene.remove(p.mesh); this.parts.splice(i, 1); }
    }
    for (let i = this.flashes.length - 1; i >= 0; i--) {
      const f = this.flashes[i]; f.t -= dt;
      if (f.t <= 0) { this.scene.remove(f.mesh); this.flashes.splice(i, 1); }
    }
    for (let i = this.booms.length - 1; i >= 0; i--) {
      const b = this.booms[i]; b.t += dt;
      const k = b.t / 0.45;
      if (b.mesh) {
        b.mesh.scale.setScalar(b.r * (0.3 + 0.7 * Math.min(1, k * 1.6)));
        b.mesh.material.opacity = Math.max(0, 0.9 * (1 - k));
        if (b.mesh.userData.tint == null) b.mesh.material.color.setHSL(0.08 - k * 0.06, 1, 0.55 - k * 0.3);
      } else b.light.intensity = Math.max(0, 40 * (1 - k));
      if (k >= 1) {
        if (b.mesh) { this.scene.remove(b.mesh); b.mesh.material.dispose(); } else this.scene.remove(b.light);
        this.booms.splice(i, 1);
      }
    }
  }
  clear() {
    for (const t of this.tracers) this.scene.remove(t.obj);
    for (const p of this.parts) this.scene.remove(p.mesh);
    for (const d of this.decals) this.scene.remove(d);
    for (const f of this.flashes) this.scene.remove(f.mesh);
    for (const b of this.booms) this.scene.remove(b.mesh || b.light);
    this.tracers = []; this.parts = []; this.decals = []; this.flashes = []; this.booms = [];
  }
}
