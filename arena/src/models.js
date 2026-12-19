// Modèles low-poly en primitives
import * as THREE from 'three';
import { WEAPONS } from './config.js';

const lam = (c, extra = {}) => new THREE.MeshLambertMaterial({ color: c, flatShading: true, ...extra });
const box = (w, h, d, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); me.castShadow = true; return me; };

const gunCache = {};
export function makeGun(key) {
  const w = WEAPONS[key];
  const g = new THREE.Group();
  const dark = lam(0x222428), body = lam(w.color), wood = lam(0x7a5230);
  const L = w.length;
  const add = (m, x, y, z) => { m.position.set(x, y, z); g.add(m); return m; };
  switch (key) {
    case 'pistol':
      add(box(0.07, 0.09, 0.26, body), 0, 0, -0.08);
      add(box(0.06, 0.14, 0.07, dark), 0, -0.1, 0.02);
      break;
    case 'smg':
      add(box(0.08, 0.11, 0.42, body), 0, 0, -0.15);
      add(box(0.05, 0.05, 0.14, dark), 0, 0.01, -0.42);
      add(box(0.05, 0.2, 0.06, dark), 0, -0.14, -0.12);
      add(box(0.06, 0.12, 0.06, dark), 0, -0.1, 0.03);
      break;
    case 'ar':
      add(box(0.08, 0.12, 0.55, body), 0, 0, -0.2);
      add(box(0.04, 0.04, 0.28, dark), 0, 0.01, -0.6);
      add(box(0.06, 0.18, 0.08, dark), 0, -0.14, -0.22);
      add(box(0.07, 0.12, 0.22, wood), 0, -0.03, 0.15);
      add(box(0.04, 0.05, 0.12, dark), 0, 0.09, -0.2);
      break;
    case 'shotgun':
      add(box(0.08, 0.1, 0.4, dark), 0, 0.02, -0.25);
      add(box(0.07, 0.06, 0.3, wood), 0, -0.05, -0.3);
      add(box(0.07, 0.13, 0.28, wood), 0, -0.04, 0.12);
      break;
    case 'sniper':
      add(box(0.07, 0.1, 0.7, body), 0, 0, -0.25);
      add(box(0.035, 0.035, 0.4, dark), 0, 0.01, -0.8);
      const sc = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.3, 8), dark);
      sc.rotation.x = Math.PI / 2; add(sc, 0, 0.1, -0.2);
      add(box(0.07, 0.14, 0.26, wood), 0, -0.03, 0.2);
      break;
    case 'rocket':
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.05, 8), body);
      tube.rotation.x = Math.PI / 2; tube.castShadow = true; add(tube, 0, 0.05, -0.3);
      add(box(0.06, 0.16, 0.08, dark), 0, -0.1, -0.15);
      add(box(0.05, 0.08, 0.1, dark), 0.1, 0.12, -0.3);
      break;
    case 'minigun': {
      const glow = lam(w.color, { emissive: w.color, emissiveIntensity: 0.6 });
      add(box(0.16, 0.16, 0.4, dark), 0, 0, -0.1);
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * Math.PI * 2;
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.6, 5), i % 2 ? glow : dark);
        b.rotation.x = Math.PI / 2; add(b, Math.cos(a) * 0.06, Math.sin(a) * 0.06, -0.55);
      }
      add(box(0.06, 0.16, 0.08, dark), 0, -0.14, 0.02);
      add(box(0.18, 0.03, 0.3, glow), 0, 0.1, -0.1);
      break;
    }
    case 'plasma': {
      const glow = lam(0x30ffe0, { emissive: 0x30ffe0, emissiveIntensity: 0.8 });
      add(box(0.12, 0.14, 0.55, body), 0, 0, -0.2);
      const c = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), glow); add(c, 0, 0.03, -0.15);
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.35, 8), dark); t.rotation.x = Math.PI / 2; add(t, 0, 0.02, -0.62);
      add(box(0.13, 0.03, 0.4, glow), 0, 0.09, -0.25);
      add(box(0.06, 0.16, 0.08, dark), 0, -0.14, -0.05);
      break;
    }
    case 'railgun': {
      const glow = lam(0x6fb6ff, { emissive: 0x4d7cff, emissiveIntensity: 0.9 });
      add(box(0.09, 0.12, 0.5, dark), 0, 0, -0.1);
      add(box(0.025, 0.03, 0.75, glow), 0.05, 0.05, -0.65);
      add(box(0.025, 0.03, 0.75, glow), -0.05, 0.05, -0.65);
      add(box(0.025, 0.03, 0.75, body), 0.05, -0.04, -0.65);
      add(box(0.025, 0.03, 0.75, body), -0.05, -0.04, -0.65);
      add(box(0.07, 0.14, 0.24, body), 0, -0.03, 0.22);
      break;
    }
  }
  const muzzle = new THREE.Object3D();
  muzzle.position.set(0, key === 'rocket' ? 0.05 : 0.01, -L - 0.05);
  g.add(muzzle);
  g.userData.muzzle = muzzle;
  return g;
}

export class CharacterModel {
  constructor(color, name, opts = {}) {
    this.root = new THREE.Group();
    this.mats = [];
    this.zombie = !!opts.zombie;
    const m = (c) => { const x = lam(c, { transparent: true, opacity: 1 }); this.mats.push(x); return x; };
    const col = new THREE.Color(color);
    const shirt = m(color), pants = m(col.clone().multiplyScalar(0.45).getHex()), skin = m(this.zombie ? 0x7fae5a : 0xe8c39e), dark = m(0x1d1f24);

    this.hips = new THREE.Group(); this.hips.position.y = 0.85; this.root.add(this.hips);
    this.legL = new THREE.Group(); this.legL.position.set(-0.14, 0, 0); this.hips.add(this.legL);
    this.legR = new THREE.Group(); this.legR.position.set(0.14, 0, 0); this.hips.add(this.legR);
    for (const leg of [this.legL, this.legR]) {
      const l = box(0.2, 0.85, 0.22, pants); l.position.y = -0.425; leg.add(l);
      const s = box(0.22, 0.12, 0.3, dark); s.position.set(0, -0.8, -0.04); leg.add(s);
    }
    this.torso = new THREE.Group(); this.hips.add(this.torso);
    const chest = box(0.52, 0.62, 0.3, shirt); chest.position.y = 0.33; this.torso.add(chest);
    const belt = box(0.54, 0.08, 0.32, dark); belt.position.y = 0.04; this.torso.add(belt);
    this.head = new THREE.Group(); this.head.position.y = 0.72; this.torso.add(this.head);
    const hd = box(0.34, 0.34, 0.34, skin); hd.position.y = 0.12; this.head.add(hd);
    if (this.zombie) {
      const eyeM = new THREE.MeshBasicMaterial({ color: 0xff2a1a });
      for (const x of [-0.08, 0.08]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, 0.03), eyeM); e.position.set(x, 0.17, -0.175); this.head.add(e); }
      const jaw = box(0.2, 0.05, 0.04, dark); jaw.position.set(0, 0.04, -0.17); this.head.add(jaw);
    } else {
      const visor = box(0.3, 0.08, 0.05, dark); visor.position.set(0, 0.16, -0.17); this.head.add(visor);
      const hat = box(0.38, 0.1, 0.4, shirt); hat.position.set(0, 0.32, 0.01); this.head.add(hat);
    }

    // bras + arme (pivot épaule, s'incline avec la visée)
    this.arms = new THREE.Group(); this.arms.position.set(0, 0.55, 0); this.torso.add(this.arms);
    if (this.zombie) {
      for (const x of [-0.2, 0.2]) {
        const a = box(0.13, 0.13, 0.55, shirt); a.position.set(x, -0.02, -0.28); this.arms.add(a);
        const h = box(0.12, 0.12, 0.14, skin); h.position.set(x, -0.02, -0.6); this.arms.add(h);
      }
    } else {
      const aR = box(0.14, 0.14, 0.5, shirt); aR.position.set(0.2, -0.05, -0.2); this.arms.add(aR);
      const aL = box(0.14, 0.14, 0.5, shirt); aL.position.set(-0.12, -0.05, -0.3); aL.rotation.y = -0.4; this.arms.add(aL);
      const hR = box(0.12, 0.12, 0.12, skin); hR.position.set(0.16, -0.08, -0.48); this.arms.add(hR);
    }
    this.gunHolder = new THREE.Group(); this.gunHolder.position.set(0.12, 0.0, -0.45); this.arms.add(this.gunHolder);
    this.gun = null; this.gunKey = null;

    this.walkT = 0; this.deathT = 0; this.kick = 0;
    this.root.traverse(o => { if (o.isMesh) o.castShadow = true; });
    this.nameTag = makeNameTag(name, color);
    this.nameTag.position.y = 2.25;
    this.root.add(this.nameTag);
    if (opts.scale) this.root.scale.setScalar(opts.scale);
  }
  setGun(key) {
    if (this.zombie || this.gunKey === key) return;
    if (this.gun) this.gunHolder.remove(this.gun);
    this.gun = makeGun(key); this.gunKey = key;
    this.gunHolder.add(this.gun);
  }
  muzzleWorld(out) { return this.gun ? this.gun.userData.muzzle.getWorldPosition(out) : this.root.getWorldPosition(out); }
  setOpacity(o) { for (const m of this.mats) m.opacity = o; }

  update(dt, f) {
    const r = this.root;
    r.position.copy(f.pos);
    r.rotation.y = f.yaw;
    if (!f.alive) {
      this.deathT = Math.min(1, this.deathT + dt * 3);
      r.rotation.x = 0; this.hips.rotation.x = -this.deathT * Math.PI / 2;
      this.hips.position.y = 0.85 - this.deathT * 0.6;
      this.nameTag.visible = false;
      return;
    }
    this.deathT = 0; this.hips.rotation.x = 0;
    const speed = Math.hypot(f.vel.x, f.vel.z);
    const crouch = f.crouching ? 1 : 0;
    this.walkT += dt * Math.min(speed, 9) * 1.6;
    const sw = f.grounded ? Math.sin(this.walkT) * Math.min(1, speed / 5) * 0.7 : 0.35;
    this.legL.rotation.x = sw - crouch * 0.9; this.legR.rotation.x = -sw - crouch * 0.4;
    this.hips.position.y = 0.85 - crouch * 0.42 + (f.grounded ? Math.abs(Math.cos(this.walkT)) * 0.04 * Math.min(1, speed / 5) : 0);
    this.torso.rotation.x = crouch * 0.25;
    this.kick = Math.max(0, this.kick - dt * 8);
    this.arms.rotation.x = this.zombie ? 0.1 + Math.sin(this.walkT * 0.5) * 0.08 + this.kick * 0.9 : f.pitch - crouch * 0.25 + this.kick * 0.25;
    if (this.zombie) this.torso.rotation.x = 0.18 + this.kick * 0.2;
    this.head.rotation.x = f.pitch * 0.5;
    if (f.reloadT > 0) this.arms.rotation.x -= 0.5 * Math.sin(Math.min(1, f.reloadT / 0.3) * Math.PI / 2);
  }
}

function makeNameTag(name, color) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const g = c.getContext('2d');
  g.font = 'bold 34px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 6; g.strokeStyle = 'rgba(0,0,0,.7)'; g.strokeText(name, 128, 32);
  g.fillStyle = '#' + new THREE.Color(color).getHexString(); g.fillText(name, 128, 32);
  const t = new THREE.CanvasTexture(c);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: true, transparent: true }));
  s.scale.set(1.6, 0.4, 1);
  return s;
}

export function makePickupMesh(type) {
  const g = new THREE.Group();
  if (WEAPONS[type]) {
    const gun = makeGun(type); gun.scale.setScalar(1.7); gun.rotation.y = Math.PI / 2; g.add(gun);
  } else if (type === 'medkit') {
    g.add(box(0.6, 0.4, 0.45, lam(0xf2f2f2)));
    const c1 = box(0.36, 0.1, 0.47, lam(0xe03b3b)); c1.position.y = 0.0; c1.scale.set(1, 1.05, 1); g.add(c1);
    const c2 = box(0.12, 0.42, 0.47, lam(0xe03b3b)); g.add(c2);
  } else if (type === 'shield') {
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.6, 8), lam(0x3fa9ff, { emissive: 0x0a3a6a }));
    g.add(cyl);
    const cap = box(0.3, 0.08, 0.3, lam(0xdddddd)); cap.position.y = 0.34; g.add(cap);
  } else if (type === 'ammo') {
    g.add(box(0.55, 0.35, 0.35, lam(0x556b2f)));
    const s = box(0.57, 0.1, 0.37, lam(0xe6c440)); g.add(s);
  }
  const ringCol = WEAPONS[type] ? 0xffffff : ({ medkit: 0xff5050, shield: 0x40b0ff, ammo: 0xffd040 })[type];
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.7, 20), new THREE.MeshBasicMaterial({ color: ringCol, transparent: true, opacity: 0.5, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = -0.55;
  const holder = new THREE.Group(); holder.add(g); holder.add(ring);
  holder.userData.spin = g;
  return holder;
}
