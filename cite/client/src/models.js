// Modèles low-poly générés en code : personnages, véhicules, armes
import * as THREE from 'three';
import { VEHICLES } from '../../shared/vehicles.js';
import { WEAPONS } from '../../shared/weapons.js';

const matCache = new Map();
export function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!matCache.has(key)) matCache.set(key, new THREE.MeshLambertMaterial({ color, ...opts }));
  return matCache.get(key);
}
const box = (w, h, d, m, x = 0, y = 0, z = 0) => {
  const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  g.position.set(x, y, z); g.castShadow = true; g.receiveShadow = true;
  return g;
};

// ---------- armes ----------
export function createWeapon(idx) {
  const g = new THREE.Group();
  const dark = mat('#2b2b2b'), w = WEAPONS[idx], c = mat(w.color);
  switch (w.id) {
    case 'pistol': g.add(box(0.07, 0.1, 0.24, dark, 0, 0.02, 0.08), box(0.06, 0.14, 0.07, c, 0, -0.07, 0)); break;
    case 'smg': g.add(box(0.08, 0.12, 0.42, dark, 0, 0.02, 0.14), box(0.06, 0.2, 0.06, c, 0, -0.12, 0.08), box(0.06, 0.1, 0.06, c, 0, -0.06, -0.02)); break;
    case 'rifle': g.add(box(0.08, 0.12, 0.8, c, 0, 0.02, 0.26), box(0.05, 0.05, 0.3, dark, 0, 0.04, 0.78), box(0.06, 0.22, 0.08, dark, 0, -0.12, 0.2), box(0.07, 0.14, 0.2, c, 0, -0.02, -0.18)); break;
    case 'shotgun': g.add(box(0.09, 0.1, 0.9, c, 0, 0.02, 0.3), box(0.06, 0.06, 0.5, dark, 0, 0.1, 0.55), box(0.08, 0.16, 0.22, c, 0, -0.06, -0.16)); break;
    case 'sniper': g.add(box(0.08, 0.11, 1.1, c, 0, 0.02, 0.36), box(0.04, 0.04, 0.4, dark, 0, 0.03, 1.05), box(0.07, 0.07, 0.3, dark, 0, 0.13, 0.3), box(0.08, 0.16, 0.25, c, 0, -0.04, -0.2)); break;
    case 'fists': case 'laser': break;
    case 'rocket': {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.2, 8), c);
      tube.rotation.x = Math.PI / 2; tube.position.set(0, 0.06, 0.3); tube.castShadow = true;
      g.add(tube, box(0.06, 0.18, 0.08, dark, 0, -0.1, 0.1));
      break;
    }
  }
  g.userData.muzzle = new THREE.Vector3(0, 0.04, { pistol: 0.22, smg: 0.38, rifle: 0.95, shotgun: 0.8, sniper: 1.25, rocket: 0.9 }[w.id]);
  return g;
}

// ---------- personnage ----------
export function createCharacter(color) {
  const root = new THREE.Group(); root.rotation.order = "YXZ";
  const shirt = mat(color), skin = mat('#f1c27d'), pants = mat('#2f3640'), shoe = mat('#1e1e1e'), hair = mat('#3b2a1a');
  const hips = new THREE.Group(); hips.position.y = 0.92; root.add(hips);
  const torso = box(0.56, 0.62, 0.3, shirt, 0, 0.33, 0); hips.add(torso);
  const head = new THREE.Group(); head.position.y = 0.82; hips.add(head);
  head.add(box(0.32, 0.34, 0.32, skin, 0, 0.12, 0), box(0.34, 0.1, 0.34, hair, 0, 0.32, -0.01), box(0.34, 0.2, 0.08, hair, 0, 0.2, -0.14));
  head.add(box(0.05, 0.05, 0.02, mat('#111'), -0.07, 0.15, 0.165), box(0.05, 0.05, 0.02, mat('#111'), 0.07, 0.15, 0.165));
  const mkLimb = (x, y, len, w, m, m2) => {
    const p = new THREE.Group(); p.position.set(x, y, 0);
    p.add(box(w, len * 0.55, w, m, 0, -len * 0.27, 0));
    p.add(box(w * 0.95, len * 0.5, w * 0.95, m2, 0, -len * 0.75, 0));
    return p;
  };
  const armL = mkLimb(-0.36, 0.6, 0.66, 0.15, shirt, skin), armR = mkLimb(0.36, 0.6, 0.66, 0.15, shirt, skin);
  const legL = mkLimb(-0.14, 0, 0.92, 0.2, pants, pants), legR = mkLimb(0.14, 0, 0.92, 0.2, pants, pants);
  legL.add(box(0.21, 0.1, 0.3, shoe, 0, -0.88, 0.05)); legR.add(box(0.21, 0.1, 0.3, shoe, 0, -0.88, 0.05));
  hips.add(armL, armR, legL, legR);
  const hand = new THREE.Group(); hand.position.set(0, -0.62, 0.05); armR.add(hand);

  const weapons = WEAPONS.map((_, i) => { const w = createWeapon(i); w.visible = false; hand.add(w); return w; });
  // tenue de Superman (cape + emblème), cachée par défaut
  const capePivot = new THREE.Group(); capePivot.position.set(0, 0.62, -0.17); hips.add(capePivot);
  const cape = box(0.62, 1.15, 0.04, mat('#d62828'), 0, -0.56, 0); capePivot.add(cape);
  const emblem = new THREE.Group(); emblem.position.set(0, 0.42, 0.16); hips.add(emblem);
  const e1 = box(0.22, 0.18, 0.02, mat('#ffd60a'), 0, 0, 0); e1.rotation.z = Math.PI / 4; emblem.add(e1);
  emblem.add(box(0.1, 0.1, 0.03, mat('#d62828'), 0, 0, 0.005));
  capePivot.visible = emblem.visible = false;
  let cur = -1;
  const ch = {
    root, hips, torso, head, armL, armR, legL, legR, hand, weapons, phase: 0, punchT: 0, punchArm: 1, superOn: false,
    setSuper(on) { ch.superOn = !!on; capePivot.visible = emblem.visible = !!on; },
    punch() { ch.punchT = 0.22; ch.punchArm = -ch.punchArm; },
    eyesWorld(out) { head.updateMatrixWorld(true); return head.localToWorld(out.set(0, 0.15, 0.2)); },
    setWeapon(i) { if (i === cur) return; if (cur >= 0) weapons[cur].visible = false; cur = i; if (i >= 0 && weapons[i]) weapons[i].visible = true; },
    muzzleWorld(out) {
      if (cur < 0) return out.copy(root.position).setY(root.position.y + 1.4);
      return weapons[cur].localToWorld(out.copy(weapons[cur].userData.muzzle));
    },
    // anim : 0 repos, 1 marche, 2 course, 3 saut, 4 KO ; aim : visée ; pitch : inclinaison de visée
    animate(anim, dt, speed, aim, pitch) {
      root.rotation.x = 0; root.rotation.z = 0; hips.position.y = 0.92; head.rotation.x = 0;
      capePivot.rotation.x = 0.15 + Math.sin(performance.now() / 120) * 0.06 + (anim === 2 ? 0.5 : 0);
      if (anim === 5 || anim === 6) { // vol : 5 en avant (pose de Superman), 6 sur place
        ch.phase += dt * 3;
        if (anim === 5) {
          root.rotation.x = Math.PI / 2 * 0.85; hips.position.y = 0.95;
          armR.rotation.set(-Math.PI, 0, -0.1); armL.rotation.set(-0.2, 0, 0.15);
          legL.rotation.x = 0.05; legR.rotation.x = -0.05; head.rotation.x = -1.1;
          capePivot.rotation.x = 1.25 + Math.sin(performance.now() / 70) * 0.12;
        } else {
          hips.position.y = 0.95 + Math.sin(ch.phase) * 0.06;
          armR.rotation.set(-0.25, 0, -0.25); armL.rotation.set(-0.25, 0, 0.25);
          legL.rotation.x = 0.15; legR.rotation.x = -0.1;
          capePivot.rotation.x = 0.35 + Math.sin(performance.now() / 150) * 0.1;
        }
        return;
      }
      if (anim === 4) { // à terre
        root.rotation.x = -Math.PI / 2 * 0.96; hips.position.y = 0.25;
        armL.rotation.set(-2.8, 0, 0.3); armR.rotation.set(-2.8, 0, -0.3); legL.rotation.set(0, 0, 0); legR.rotation.set(0, 0, 0);
        return;
      }
      const moving = anim === 1 || anim === 2;
      ch.phase += dt * (moving ? (anim === 2 ? 11 : 7.5) : 0);
      const sw = moving ? Math.sin(ch.phase) * (anim === 2 ? 0.9 : 0.55) : 0;
      if (anim === 3) { legL.rotation.x = -0.6; legR.rotation.x = 0.3; }
      else { legL.rotation.x = sw; legR.rotation.x = -sw; }
      hips.position.y = 0.92 + (moving ? Math.abs(Math.cos(ch.phase)) * 0.06 : 0);
      if (aim) {
        const p = Math.max(-1.2, Math.min(1.2, pitch || 0));
        armR.rotation.set(-Math.PI / 2 - p, 0, 0);
        armL.rotation.set(-Math.PI / 2 - p + 0.1, 0, 0.55);
        head.rotation.x = -p * 0.5;
      } else {
        if (cur >= 0) armR.rotation.set(-0.5 - sw * 0.15, 0, 0.05); else armR.rotation.set(-sw * 0.8, 0, 0);
        armL.rotation.set(sw * 0.8, 0, 0); head.rotation.x = 0;
      }
      if (anim === 3) { armL.rotation.z = 0.6; }
      // coup de poing : un bras tendu, l'autre en garde
      if (ch.punchT > 0) {
        ch.punchT -= dt;
        const k = Math.sin(Math.min(1, 1 - ch.punchT / 0.22) * Math.PI);
        const hit = ch.punchArm > 0 ? armR : armL, guard = ch.punchArm > 0 ? armL : armR;
        hit.rotation.set(-0.6 - k * 1.05, 0, ch.punchArm > 0 ? -0.15 * k : 0.15 * k);
        guard.rotation.set(-1.4, 0, ch.punchArm > 0 ? 0.6 : -0.6);
      } else if (cur === 0 && aim) { // garde de boxe
        armR.rotation.set(-1.4, 0, -0.6); armL.rotation.set(-1.4, 0, 0.6);
      }
    },
    setSitting() {
      legL.rotation.x = -1.4; legR.rotation.x = -1.4; hips.position.y = 0.55;
      armL.rotation.set(-1.1, 0, 0.2); armR.rotation.set(-1.1, 0, -0.2);
    },
  };
  root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return ch;
}

// ---------- véhicules ----------
const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.28, 10);
wheelGeo.rotateZ(Math.PI / 2);
const bikeWheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.14, 12);
bikeWheelGeo.rotateZ(Math.PI / 2);

export function createCar(typeIdx, color) {
  const v = VEHICLES[typeIdx];
  const g = new THREE.Group();
  const body = new THREE.Group(); g.add(body);
  const paint = new THREE.MeshLambertMaterial({ color });
  const glass = mat('#1b2838'), dark = mat('#1a1a1a'), chrome = mat('#c0c6cc'), tyre = mat('#151515');
  const L = v.len, W = v.wid, H = v.hei;
  const wheels = [];
  const lights = { front: [], rear: [] };
  const addWheel = (x, z, geo = wheelGeo) => {
    const w = new THREE.Mesh(geo, tyre); w.position.set(x, 0.38, z); w.castShadow = true;
    const hub = box(0.3, 0.2, 0.2, chrome); hub.castShadow = false; w.add(hub);
    g.add(w); wheels.push(w); return w;
  };
  const headlights = (z, y, spread) => {
    const hm = mat('#fffbe0', { emissive: '#fff6c0', emissiveIntensity: 0.8 });
    const rm = mat('#ff2a2a', { emissive: '#aa0000', emissiveIntensity: 0.6 });
    for (const s of [-1, 1]) {
      const f = box(0.3, 0.14, 0.05, hm, s * spread, y, z); body.add(f); lights.front.push(f);
      const r = box(0.3, 0.12, 0.05, rm, s * spread, y, -z); body.add(r); lights.rear.push(r);
    }
  };

  if (v.bike) {
    body.add(box(0.3, 0.35, 1.3, paint, 0, 0.7, 0.05), box(0.34, 0.15, 0.6, dark, 0, 0.92, -0.3), box(0.22, 0.4, 0.3, paint, 0, 0.98, 0.55));
    body.add(box(0.7, 0.05, 0.05, chrome, 0, 1.15, 0.65), box(0.08, 0.6, 0.08, chrome, 0, 0.75, 0.78));
    addWheel(0, 0.8, bikeWheelGeo); addWheel(0, -0.75, bikeWheelGeo);
    const hm = mat('#fffbe0', { emissive: '#fff6c0', emissiveIntensity: 0.8 });
    const f = box(0.16, 0.12, 0.05, hm, 0, 0.95, 0.72); body.add(f); lights.front.push(f);
  } else {
    const style = v.id;
    const wy = 0.38;
    const bodyH = style === 'van' ? H - 0.5 : style === 'suv' ? H * 0.5 : H * 0.48;
    const bodyY = wy + bodyH / 2 + 0.05;
    body.add(box(W, bodyH, L, paint, 0, bodyY, 0));
    // cabine
    let cabL = L * 0.5, cabZ = -L * 0.06, cabH = H - bodyH - 0.1, cabW = W * 0.9;
    if (style === 'sport' || style === 'super') { cabL = L * 0.38; cabZ = -L * 0.08; }
    if (style === 'muscle') { cabL = L * 0.36; cabZ = -L * 0.12; }
    if (style === 'suv') { cabL = L * 0.7; cabZ = -L * 0.1; }
    if (style === 'compact') { cabL = L * 0.6; cabZ = -L * 0.08; }
    if (style === 'van') {
      body.add(box(W * 0.96, 0.7, 0.08, glass, 0, bodyY + 0.3, L / 2 + 0.01));
      body.add(box(W + 0.02, 0.5, L * 0.18, glass, 0, bodyY + 0.3, L * 0.33));
    } else {
      const cabin = box(cabW, cabH, cabL, paint, 0, bodyY + bodyH / 2 + cabH / 2, cabZ);
      body.add(cabin);
      body.add(box(cabW * 0.96, cabH * 0.75, 0.06, glass, 0, bodyY + bodyH / 2 + cabH / 2, cabZ + cabL / 2 + 0.01));
      body.add(box(cabW * 0.96, cabH * 0.7, 0.06, glass, 0, bodyY + bodyH / 2 + cabH / 2, cabZ - cabL / 2 - 0.01));
      body.add(box(cabW + 0.02, cabH * 0.65, cabL * 0.8, glass, 0, bodyY + bodyH / 2 + cabH / 2 + 0.02, cabZ));
    }
    body.add(box(W + 0.04, 0.18, 0.12, dark, 0, wy + 0.15, L / 2));
    body.add(box(W + 0.04, 0.18, 0.12, dark, 0, wy + 0.15, -L / 2));
    if (style === 'super') body.add(box(W * 0.9, 0.06, 0.4, dark, 0, bodyY + bodyH / 2 + 0.3, -L / 2 + 0.25), box(0.08, 0.3, 0.1, dark, -W * 0.35, bodyY + bodyH / 2 + 0.15, -L / 2 + 0.25), box(0.08, 0.3, 0.1, dark, W * 0.35, bodyY + bodyH / 2 + 0.15, -L / 2 + 0.25));
    if (style === 'muscle') body.add(box(0.6, 0.18, 0.9, dark, 0, bodyY + bodyH / 2 + 0.08, L * 0.22), box(0.3, bodyH + 0.01, L + 0.01, mat('#ffffff'), 0, bodyY, 0));
    if (style === 'suv') body.add(box(W * 0.8, 0.08, cabL * 0.8, dark, 0, bodyY + bodyH / 2 + cabH + 0.08, cabZ));
    if (style === 'police') {
      body.add(box(W + 0.02, bodyH * 0.6, L * 0.4, mat('#f5f5f5'), 0, bodyY + 0.05, -L * 0.04));
      const red = new THREE.MeshLambertMaterial({ color: '#ff1a1a', emissive: '#ff0000', emissiveIntensity: 0 });
      const blue = new THREE.MeshLambertMaterial({ color: '#1a4dff', emissive: '#0040ff', emissiveIntensity: 0 });
      const ry = bodyY + bodyH / 2 + cabH + 0.08;
      body.add(box(W * 0.7, 0.1, 0.3, dark, 0, ry - 0.02, cabZ));
      const lr = box(W * 0.3, 0.14, 0.26, red, -W * 0.18, ry + 0.08, cabZ), lb = box(W * 0.3, 0.14, 0.26, blue, W * 0.18, ry + 0.08, cabZ);
      body.add(lr, lb);
      g.userData.siren = { red, blue };
    }
    headlights(L / 2 + 0.01, bodyY + 0.05, W * 0.33);
    const wx = W / 2 - 0.12, wz = L / 2 - (style === 'van' ? 0.85 : 0.8);
    addWheel(-wx, wz); addWheel(wx, wz); addWheel(-wx, -wz); addWheel(wx, -wz);
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
  g.userData.wheels = wheels;
  g.userData.body = body;
  g.userData.paint = paint;
  g.userData.lights = lights;
  g.userData.type = typeIdx;
  return g;
}

// animation commune : rotation des roues, braquage, sirène
export function animateCar(car, dt, speed, steer, sirenOn, t) {
  const ws = car.userData.wheels;
  const rot = speed * dt / 0.38;
  ws.forEach((w, i) => {
    w.rotation.x += rot;
    if (i < (car.userData.type === 7 ? 1 : 2)) w.rotation.y = steer * 0.5;
  });
  const s = car.userData.siren;
  if (s) {
    const on = sirenOn ? (Math.floor(t * 6) % 2) : -1;
    s.red.emissiveIntensity = on === 0 ? 2.5 : 0;
    s.blue.emissiveIntensity = on === 1 ? 2.5 : 0;
  }
}

export function setCarColor(car, color) { car.userData.paint.color.set(color); }

// carcasse calcinée
export function burnCar(car) {
  const burnt = mat('#2a2522');
  car.traverse(o => { if (o.isMesh) o.material = burnt; });
}
