// Construction de la ville en 3D à partir des données partagées de la carte
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { HALF, WORLD, ROAD, BLOCK, CURB, MAP_N, CELL } from '../../shared/map.js';
import { mat } from './models.js';

// façade : 4 × 4 fenêtres par motif ; la version « émissive » allume certaines fenêtres la nuit
function windowTextures() {
  const mk = lit => {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = lit ? '#000000' : '#ffffff'; g.fillRect(0, 0, 256, 256);
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const x = i * 64, y = j * 64;
      if (lit) {
        const on = rnd() < 0.45;
        g.fillStyle = on ? ['#ffd98a', '#ffe9b3', '#fff1c9', '#bfe3ff'][(rnd() * 4) | 0] : '#000';
        g.fillRect(x + 14, y + 12, 36, 34);
      } else {
        rnd();
        g.fillStyle = '#5b6b7d'; g.fillRect(x + 14, y + 12, 36, 34);
        g.fillStyle = '#8fa6bd'; g.fillRect(x + 14, y + 12, 36, 10);
        g.fillStyle = '#e5e5e5'; g.fillRect(x + 10, y + 48, 44, 4);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };
  return { map: mk(false), emissive: mk(true) };
}

export function signTexture(text, bg = '#1d3557', fg = '#ffffff', w = 512, h = 128) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.fillStyle = fg; g.font = `bold ${Math.floor(h * 0.55)}px Segoe UI, sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, w / 2, h / 2 + 4, w - 20);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const tmpColor = new THREE.Color();
function coloredBox(w, h, d, x, y, z, color, windows = false) {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(x, y, z);
  const uv = g.attributes.uv;
  // faces : +x, -x, +y, -y, +z, -z (4 sommets chacune)
  for (let f = 0; f < 6; f++) {
    let su = 0, sv = 0;
    if (windows) {
      if (f === 0 || f === 1) { su = Math.max(1, Math.round(d / 5)) / 4; sv = Math.max(1, Math.round(h / 4)) / 4; }
      else if (f === 4 || f === 5) { su = Math.max(1, Math.round(w / 5)) / 4; sv = Math.max(1, Math.round(h / 4)) / 4; }
    }
    for (let k = 0; k < 4; k++) {
      const i = f * 4 + k;
      if (su) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
      else uv.setXY(i, 0.02, 0.02);
    }
  }
  tmpColor.set(color);
  const n = g.attributes.position.count, col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { col[i * 3] = tmpColor.r; col[i * 3 + 1] = tmpColor.g; col[i * 3 + 2] = tmpColor.b; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

export function buildWorld(scene, map, quality = 'high') {
  const group = new THREE.Group();
  scene.add(group);

  // ciel, brouillard, lumières
  scene.background = new THREE.Color('#9fd3f0');
  scene.fog = new THREE.Fog('#bfe0f2', 180, 560);
  const hemi = new THREE.HemisphereLight('#dff2ff', '#7a8a6a', 1.25);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff3dd', 2.2);
  sun.position.set(80, 140, 50);
  sun.castShadow = quality !== 'low';
  const sm = quality === 'high' ? 2048 : 1024;
  sun.shadow.mapSize.set(sm, sm);
  const sc = sun.shadow.camera; sc.left = -90; sc.right = 90; sc.top = 90; sc.bottom = -90; sc.near = 10; sc.far = 400;
  sun.shadow.bias = -0.0005;
  scene.add(sun, sun.target);

  // sol : herbe + mer
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(WORLD * 2 + 60, WORLD * 2 + 60), mat('#86b86a'));
  grass.rotation.x = -Math.PI / 2; grass.position.y = -0.02; grass.receiveShadow = true; group.add(grass);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), mat('#3c8dbc'));
  sea.rotation.x = -Math.PI / 2; sea.position.y = -0.6; group.add(sea);
  // asphalte de la ville
  const asphalt = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2, HALF * 2), mat('#4a4e55'));
  asphalt.rotation.x = -Math.PI / 2; asphalt.position.y = 0; asphalt.receiveShadow = true; group.add(asphalt);

  // trottoirs, pelouses, parkings (géométrie fusionnée)
  const flats = [];
  for (const b of map.blocks) flats.push(coloredBox(BLOCK, CURB, BLOCK, (b.x0 + b.x1) / 2, CURB / 2, (b.z0 + b.z1) / 2, '#b9bcc2'));
  for (const p of map.props) {
    if (p.kind === 'grass') flats.push(coloredBox(p.x1 - p.x0, 0.06, p.z1 - p.z0, (p.x0 + p.x1) / 2, CURB + 0.03, (p.z0 + p.z1) / 2, '#6fae55'));
    if (p.kind === 'asphalt' || p.kind === 'parking') flats.push(coloredBox(p.x1 - p.x0, 0.05, p.z1 - p.z0, (p.x0 + p.x1) / 2, CURB + 0.025, (p.z0 + p.z1) / 2, '#5a5e66'));
    if (p.kind === 'plaza') flats.push(coloredBox(p.x1 - p.x0, 0.05, p.z1 - p.z0, (p.x0 + p.x1) / 2, CURB + 0.025, (p.z0 + p.z1) / 2, '#d8cfc0'));
  }
  // marquages au sol : tirets blancs au centre des routes
  for (const r of map.roads) {
    for (let k = -HALF + 4; k < HALF - 4; k += 8) {
      // éviter les carrefours
      const near = map.roads.some(q => Math.abs(q - k) < ROAD / 2 + 1);
      if (near) continue;
      flats.push(coloredBox(0.25, 0.02, 3.2, r, 0.01, k + 1.6, '#f0f0f0'));
      flats.push(coloredBox(3.2, 0.02, 0.25, k + 1.6, 0.01, r, '#f0f0f0'));
    }
    // passages piétons
    for (const q of map.roads) {
      for (const s of [-1, 1]) for (let m = -3; m <= 3; m++) {
        if (Math.abs(q + s * (ROAD / 2 + 2.2)) > HALF - 3) continue;
        flats.push(coloredBox(0.9, 0.02, 3, r + m * 1.8, 0.012, q + s * (ROAD / 2 + 2.2), '#e8e8e8'));
        flats.push(coloredBox(3, 0.02, 0.9, q + s * (ROAD / 2 + 2.2), 0.012, r + m * 1.8, '#e8e8e8'));
      }
    }
  }
  const flatMesh = new THREE.Mesh(mergeGeometries(flats), new THREE.MeshLambertMaterial({ vertexColors: true }));
  flatMesh.receiveShadow = true; group.add(flatMesh);

  // bâtiments (géométrie fusionnée, fenêtres par texture)
  const tex = windowTextures();
  const geos = [];
  const decor = [];
  for (const o of map.obstacles) {
    if (o.kind === 'tree') continue;
    const w = o.x1 - o.x0, d = o.z1 - o.z0, cx = (o.x0 + o.x1) / 2, cz = (o.z0 + o.z1) / 2;
    if (o.kind === 'fountain') {
      decor.push(coloredBox(w, o.h, d, cx, o.h / 2 + CURB, cz, o.color));
      decor.push(coloredBox(w - 1, 0.1, d - 1, cx, o.h + CURB + 0.02, cz, '#4fa3d1'));
      decor.push(coloredBox(0.6, 2.4, 0.6, cx, o.h + 1.2, cz, '#d0d6dc'));
      continue;
    }
    const win = !['garage', 'store', 'jewelry'].includes(o.kind);
    geos.push(coloredBox(w, o.h, d, cx, o.h / 2 + CURB, cz, o.color, win));
    // toit
    geos.push(coloredBox(w + 0.4, 0.5, d + 0.4, cx, o.h + CURB + 0.25, cz, '#6d6875'));
    if (o.kind === 'building' && w > 10 && d > 10) {
      const n = (Math.abs(Math.floor(cx * 7 + cz * 3)) % 3) + 1;
      for (let k = 0; k < n; k++) {
        const ax = cx + ((k * 37 + cz) % (w * 0.5)) - w * 0.25, az = cz + ((k * 53 + cx) % (d * 0.5)) - d * 0.25;
        geos.push(coloredBox(2.5, 1.4, 2, ax, o.h + CURB + 1.2, az, '#9aa0a6'));
      }
    }
  }
  const bMat = new THREE.MeshLambertMaterial({ vertexColors: true, map: tex.map, emissiveMap: tex.emissive, emissive: '#ffffff', emissiveIntensity: 0 });
  const bMesh = new THREE.Mesh(mergeGeometries(geos), bMat);
  bMesh.castShadow = true; bMesh.receiveShadow = true; group.add(bMesh);
  if (decor.length) {
    const dm = new THREE.Mesh(mergeGeometries(decor), new THREE.MeshLambertMaterial({ vertexColors: true }));
    dm.castShadow = true; dm.receiveShadow = true; group.add(dm);
  }

  // enseignes et détails des lieux spéciaux
  const signs = [];
  const addSign = (text, x, y, z, w, h, bg, fg, rotY = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: signTexture(text, bg, fg), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.rotation.y = rotY; group.add(m); signs.push(m);
  };
  for (const o of map.obstacles) {
    const cx = (o.x0 + o.x1) / 2, cz = (o.z0 + o.z1) / 2;
    if (o.kind === 'garage') {
      addSign('GARAGE — VÉHICULES', cx, o.h - 1.5, o.z1 + 0.05, 24, 3, '#ff9f1c', '#1b1b1b');
      const door = new THREE.Mesh(new THREE.PlaneGeometry(30, 5.5), mat('#3a3f47'));
      door.position.set(cx, CURB + 2.8, o.z1 + 0.04); group.add(door);
    }
    if (o.kind === 'hospital') {
      addSign('HÔPITAL', cx, o.h - 3, o.z1 + 0.05, 18, 4, '#ffffff', '#d62828');
      const red = mat('#d62828');
      const c1 = new THREE.Mesh(new THREE.BoxGeometry(6, 1.6, 0.3), red), c2 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 6, 0.3), red);
      c1.position.set(cx, o.h + 4, cz); c2.position.copy(c1.position); group.add(c1, c2);
    }
    if (o.kind === 'bank') addSign('BANQUE CENTRALE', cx, o.h - 4, o.z1 + 0.05, 28, 4.5, '#2b2d42', '#ffd166');
    if (o.kind === 'store' || o.kind === 'jewelry') {
      const h = map.heists.find(hh => Math.abs(hh.x - cx) < 1 && Math.abs(hh.z - o.z1) < 8);
      addSign(h ? h.name.toUpperCase() : 'MAGASIN', cx, o.h + CURB - 1.1, o.z1 + 1.6, (o.x1 - o.x0) * 0.8, 1.6, o.awning, '#ffffff');
      const aw = new THREE.Mesh(new THREE.BoxGeometry(o.x1 - o.x0, 0.2, 3), mat(o.awning));
      aw.position.set(cx, o.h + CURB - 2.1, o.z1 + 1.5); aw.rotation.x = 0.18; aw.castShadow = true; group.add(aw);
      const glass = new THREE.Mesh(new THREE.PlaneGeometry((o.x1 - o.x0) * 0.8, 2.6), mat('#5b8fb9'));
      glass.position.set(cx, CURB + 1.6, o.z1 + 0.03); group.add(glass);
    }
  }
  for (const p of map.props) if (p.kind === 'column') {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.8, 16, 8), mat('#efe9dc'));
    c.position.set(p.x, CURB + 8, p.z); c.castShadow = true; group.add(c);
  }

  // arbres (instanciés)
  const trunkGeo = new THREE.CylinderGeometry(0.25, 0.35, 2.4, 6); trunkGeo.translate(0, 1.2, 0);
  const roundGeo = new THREE.IcosahedronGeometry(1.8, 0); roundGeo.translate(0, 3.6, 0);
  const pineGeo = new THREE.ConeGeometry(1.8, 4.5, 7); pineGeo.translate(0, 4.2, 0);
  const rounds = map.trees.filter(t => t.kind === 'round'), pines = map.trees.filter(t => t.kind === 'pine');
  const trunks = new THREE.InstancedMesh(trunkGeo, mat('#6b4f2a'), map.trees.length);
  const roundM = new THREE.InstancedMesh(roundGeo, mat('#4f9a3c', { flatShading: true }), rounds.length);
  const pineM = new THREE.InstancedMesh(pineGeo, mat('#2f7a46', { flatShading: true }), pines.length);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), v = new THREE.Vector3();
  map.trees.forEach((t, i) => {
    const y = Math.abs(t.x) < HALF && Math.abs(t.z) < HALF ? CURB : 0;
    m4.compose(v.set(t.x, y, t.z), q.setFromEuler(new THREE.Euler(0, t.x * 13 % 6, 0)), s.setScalar(t.s)); trunks.setMatrixAt(i, m4);
  });
  rounds.forEach((t, i) => { m4.compose(v.set(t.x, Math.abs(t.x) < HALF ? CURB : 0, t.z), q.identity(), s.setScalar(t.s)); roundM.setMatrixAt(i, m4); });
  pines.forEach((t, i) => { m4.compose(v.set(t.x, Math.abs(t.x) < HALF ? CURB : 0, t.z), q.identity(), s.setScalar(t.s)); pineM.setMatrixAt(i, m4); });
  for (const im of [trunks, roundM, pineM]) { im.castShadow = true; im.receiveShadow = true; group.add(im); }

  // lampadaires (instanciés)
  const poleGeo = new THREE.CylinderGeometry(0.1, 0.14, 6, 6); poleGeo.translate(0, 3, 0);
  const headGeo = new THREE.BoxGeometry(0.5, 0.25, 1.4); headGeo.translate(0, 6, 0.5);
  const poles = new THREE.InstancedMesh(poleGeo, mat('#3d4650'), map.lamps.length);
  const lampMat = new THREE.MeshLambertMaterial({ color: '#f7f3d6', emissive: '#ffd27a', emissiveIntensity: 0.1 });
  const heads = new THREE.InstancedMesh(headGeo, lampMat, map.lamps.length);
  map.lamps.forEach(([x, z], i) => {
    // tête orientée vers la route la plus proche
    const lx = ((x - map.roads[0]) % CELL + CELL) % CELL, lz = ((z - map.roads[0]) % CELL + CELL) % CELL;
    const ang = Math.atan2(lx < CELL / 2 ? -1 : 1, lz < CELL / 2 ? -1 : 1);
    m4.compose(v.set(x, CURB, z), q.setFromEuler(new THREE.Euler(0, ang, 0)), s.setScalar(1));
    poles.setMatrixAt(i, m4); heads.setMatrixAt(i, m4);
  });
  poles.castShadow = true; group.add(poles, heads);

  // muret en limite du monde
  const wallM = mat('#8d8270');
  for (const [x, z, w, d] of [[0, WORLD + 1, WORLD * 2 + 4, 1], [0, -WORLD - 1, WORLD * 2 + 4, 1], [WORLD + 1, 0, 1, WORLD * 2 + 4], [-WORLD - 1, 0, 1, WORLD * 2 + 4]]) {
    const wm = new THREE.Mesh(new THREE.BoxGeometry(w, 1.6, d), wallM); wm.position.set(x, 0.8, z); group.add(wm);
  }

  // collines lointaines
  const hillM = mat('#6c9a5b', { flatShading: true });
  for (let k = 0; k < 14; k++) {
    const a = k / 14 * Math.PI * 2, r = 900 + (k % 3) * 120;
    const h = new THREE.Mesh(new THREE.ConeGeometry(160 + (k % 4) * 40, 120 + (k % 5) * 40, 6), hillM);
    h.position.set(Math.cos(a) * r, 30, Math.sin(a) * r); group.add(h);
  }

  // ciel en dégradé + étoiles
  const skyMat = new THREE.ShaderMaterial({
    uniforms: { top: { value: new THREE.Color('#4a90d9') }, bottom: { value: new THREE.Color('#bfe0f2') } },
    vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 bottom; varying float h; void main(){ gl_FragColor = vec4(mix(bottom, top, smoothstep(-0.05, 0.45, h)), 1.0); }',
    side: THREE.BackSide, depthWrite: false, fog: false,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1300, 24, 12), skyMat);
  sky.renderOrder = -1; scene.add(sky);
  const sp = [];
  for (let i = 0; i < 700; i++) {
    const a = Math.random() * Math.PI * 2, e = 0.08 + Math.random() * 1.4;
    sp.push(Math.cos(a) * Math.cos(e) * 1200, Math.sin(e) * 1200, Math.sin(a) * Math.cos(e) * 1200);
  }
  const starGeo = new THREE.BufferGeometry(); starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#ffffff', size: 2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  scene.add(stars);

  return { group, sun, hemi, bMesh, bMat, lampMat, sky, skyMat, stars };
}

// cycle jour / nuit : tod dans [0, 1[ (0,5 = midi)
const C = (a) => new THREE.Color(a);
const SKY = {
  dayTop: C('#5a9fdc'), dayBot: C('#bfe0f2'), duskTop: C('#3d5a80'), duskBot: C('#f4a261'), nightTop: C('#040814'), nightBot: C('#16213a'),
};
const tmpA = new THREE.Color(), tmpB = new THREE.Color();
export function applyTimeOfDay(world, scene, tod, center) {
  const ang = (tod - 0.25) * Math.PI * 2;
  const elev = Math.sin(ang) + 0.6;                               // nuits plus courtes que les jours
  const day = THREE.MathUtils.smoothstep(elev, -0.15, 0.45);      // 0 nuit, 1 jour
  const dusk = Math.max(0, 1 - Math.abs(elev - 0.1) / 0.35) * 0.9; // aube / crépuscule
  tmpA.copy(SKY.nightTop).lerp(SKY.dayTop, day).lerp(SKY.duskTop, dusk * 0.5);
  tmpB.copy(SKY.nightBot).lerp(SKY.dayBot, day).lerp(SKY.duskBot, dusk);
  world.skyMat.uniforms.top.value.copy(tmpA);
  world.skyMat.uniforms.bottom.value.copy(tmpB);
  scene.fog.color.copy(tmpB);
  world.hemi.intensity = 0.28 + 0.97 * day;
  const sun = world.sun;
  sun.intensity = 0.35 + 1.85 * day;
  sun.color.set(day > 0.05 ? '#fff3dd' : '#9fb4ff').lerp(C('#ffa45c'), dusk * 0.7);
  // le soleil (ou la lune la nuit) tourne autour de la ville
  const sx = Math.cos(ang), sy = Math.max(0.35, Math.abs(Math.sin(ang)));
  sun.position.set(center.x + sx * 120, 160 * sy, center.z + 60);
  sun.target.position.set(center.x, 0, center.z);
  const night = 1 - day;
  world.bMat.emissiveIntensity = night * 0.9;
  world.lampMat.emissiveIntensity = 0.1 + night * 1.6;
  world.stars.material.opacity = Math.max(0, night - 0.3) * 1.3;
  world.sky.position.copy(center);
  world.stars.position.copy(center);
  return night;
}

// zone de braquage (anneau lumineux) et objets à ramasser
export function createHeistMarker(h) {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3, 0.18, 6, 32), new THREE.MeshBasicMaterial({ color: '#ffd166' }));
  ring.rotation.x = Math.PI / 2; ring.position.y = 0.35; g.add(ring);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 6, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#ffd166', transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }));
  beam.position.y = 3.2; g.add(beam);
  const icon = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshBasicMaterial({ map: signTexture('$', '#00000000', '#ffd166', 128, 128), transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  icon.position.y = 4.5; g.add(icon);
  g.position.set(h.x, CURB, h.z);
  g.userData = { ring, beam, icon };
  return g;
}

export function createPickup(kind) {
  const g = new THREE.Group();
  if (kind === 'health') {
    const m = mat('#ff3b3b', { emissive: '#661010' });
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.25, 0.25), m), new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.8, 0.25), m));
  } else if (kind === 'armor') {
    const m = mat('#3d7dff', { emissive: '#10306a' });
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.8, 0.25), m); g.add(b);
  } else {
    const m = mat('#4cd964', { emissive: '#1d5a26' });
    for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.12, 0.4), m); b.position.y = k * 0.14 - 0.14; b.rotation.y = k * 0.3; g.add(b); }
  }
  g.children.forEach(c => { c.castShadow = true; });
  return g;
}
