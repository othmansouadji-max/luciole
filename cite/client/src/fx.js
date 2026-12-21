// Effets visuels : traçantes, éclairs de bouche, explosions, fumée, impacts
import * as THREE from 'three';

export class FX {
  constructor(scene) {
    this.scene = scene;
    this.items = [];
    this.tracerMat = new THREE.LineBasicMaterial({ color: '#ffe9a8', transparent: true, opacity: 0.9 });
    this.flashMat = new THREE.MeshBasicMaterial({ color: '#ffd166', transparent: true, opacity: 0.95, depthWrite: false });
    this.flashGeo = new THREE.IcosahedronGeometry(0.16, 0);
    this.puffGeo = new THREE.IcosahedronGeometry(1, 0);
    this.sparkGeo = new THREE.BoxGeometry(0.08, 0.08, 0.08);
  }

  add(obj, life, update) { this.scene.add(obj); this.items.push({ obj, life, t: 0, update }); }

  tracer(from, to, color) {
    const g = new THREE.BufferGeometry().setFromPoints([from.clone(), to.clone()]);
    const m = color ? new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.9 }) : this.tracerMat.clone();
    const l = new THREE.Line(g, m);
    this.add(l, 0.07, (it, k) => { l.material.opacity = 0.9 * (1 - k); });
    const f = new THREE.Mesh(this.flashGeo, this.flashMat);
    f.position.copy(from); f.scale.setScalar(1.4);
    this.add(f, 0.05, (it, k) => f.scale.setScalar(1.4 * (1 - k) + 0.2));
  }

  // rayon laser (yeux de Superman) : deux faisceaux rouges lumineux
  beam(from, to) {
    if (!this.beamGeo) {
      this.beamGeo = new THREE.CylinderGeometry(0.035, 0.035, 1, 6, 1, true); this.beamGeo.rotateX(Math.PI / 2); this.beamGeo.translate(0, 0, 0.5);
      this.beamMat = new THREE.MeshBasicMaterial({ color: '#ff2a1a', transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending });
    }
    const dir = to.clone().sub(from), len = dir.length();
    if (len < 0.01) return;
    const side = new THREE.Vector3(-dir.z, 0, dir.x).normalize().multiplyScalar(0.06);
    for (const s of [-1, 1]) {
      const m = new THREE.Mesh(this.beamGeo, this.beamMat);
      m.position.copy(from).addScaledVector(side, s);
      m.lookAt(to.clone().addScaledVector(side, s * 0.2));
      m.scale.set(1, 1, len);
      this.add(m, 0.08, (it, k) => m.scale.set(1 - k * 0.7, 1 - k * 0.7, len));
    }
  }

  impact(p, color = '#d8d8d8') {
    const m = new THREE.MeshBasicMaterial({ color });
    for (let i = 0; i < 4; i++) {
      const s = new THREE.Mesh(this.sparkGeo, m);
      s.position.copy(p);
      const v = new THREE.Vector3((Math.random() - 0.5) * 4, Math.random() * 4, (Math.random() - 0.5) * 4);
      this.add(s, 0.35, (it, k, dt) => { s.position.addScaledVector(v, dt); v.y -= 15 * dt; });
    }
  }

  explosion(p, big = 1) {
    const fire = new THREE.Mesh(this.puffGeo, new THREE.MeshBasicMaterial({ color: '#ff9f1c', transparent: true, opacity: 1, depthWrite: false }));
    fire.position.copy(p);
    this.add(fire, 0.6, (it, k) => { fire.scale.setScalar((1 + k * 6) * big); fire.material.opacity = 1 - k; fire.material.color.setHSL(0.1 - k * 0.1, 1, 0.55 - k * 0.3); });
    const light = new THREE.PointLight('#ffaa55', 60 * big, 40 * big, 1.5);
    light.position.copy(p).y += 2;
    this.add(light, 0.5, (it, k) => { light.intensity = 60 * big * (1 - k); });
    for (let i = 0; i < 10; i++) {
      const s = new THREE.Mesh(this.puffGeo, new THREE.MeshLambertMaterial({ color: '#555', transparent: true, opacity: 0.8, flatShading: true }));
      s.position.copy(p);
      const v = new THREE.Vector3((Math.random() - 0.5) * 8, 3 + Math.random() * 6, (Math.random() - 0.5) * 8).multiplyScalar(big);
      const sc = 0.6 + Math.random() * 0.8;
      this.add(s, 1.6 + Math.random(), (it, k, dt) => { s.position.addScaledVector(v, dt); v.multiplyScalar(1 - dt * 2); s.scale.setScalar(sc * (1 + k * 3) * big); s.material.opacity = 0.8 * (1 - k); });
    }
    for (let i = 0; i < 14; i++) {
      const s = new THREE.Mesh(this.sparkGeo, new THREE.MeshBasicMaterial({ color: '#ffcc66' }));
      s.position.copy(p);
      const v = new THREE.Vector3((Math.random() - 0.5) * 22, Math.random() * 16, (Math.random() - 0.5) * 22);
      this.add(s, 0.8, (it, k, dt) => { s.position.addScaledVector(v, dt); v.y -= 20 * dt; });
    }
  }

  smoke(p, dark = false) {
    const s = new THREE.Mesh(this.puffGeo, new THREE.MeshLambertMaterial({ color: dark ? '#222' : '#999', transparent: true, opacity: 0.6, flatShading: true }));
    s.position.copy(p); s.scale.setScalar(0.3);
    const v = new THREE.Vector3((Math.random() - 0.5), 2 + Math.random() * 1.5, (Math.random() - 0.5));
    this.add(s, 1.5, (it, k, dt) => { s.position.addScaledVector(v, dt); s.scale.setScalar(0.3 + k * 1.4); s.material.opacity = 0.6 * (1 - k); });
  }

  flame(p) {
    const s = new THREE.Mesh(this.puffGeo, new THREE.MeshBasicMaterial({ color: '#ff7b00', transparent: true, opacity: 0.9, depthWrite: false }));
    s.position.copy(p); s.scale.setScalar(0.4);
    this.add(s, 0.5, (it, k, dt) => { s.position.y += dt * 3; s.scale.setScalar(0.5 * (1 - k) + 0.1); s.material.opacity = 0.9 * (1 - k); });
  }

  update(dt) {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      it.t += dt;
      const k = Math.min(1, it.t / it.life);
      if (it.update) it.update(it, k, dt);
      if (it.t >= it.life) {
        this.scene.remove(it.obj);
        if (it.obj.geometry && it.obj.geometry !== this.flashGeo && it.obj.geometry !== this.puffGeo && it.obj.geometry !== this.sparkGeo && it.obj.geometry !== this.beamGeo) it.obj.geometry.dispose();
        if (it.obj.material && it.obj.material !== this.flashMat && it.obj.material !== this.tracerMat && it.obj.material !== this.beamMat) it.obj.material.dispose();
        this.items.splice(i, 1);
      }
    }
  }
}
