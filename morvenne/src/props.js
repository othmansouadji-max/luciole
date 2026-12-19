// Mobilier low-poly construit à partir de primitives.
// Chaque fabrique renvoie { group, size:[largeur, profondeur] | null, parts }
// Le repère local a sa façade vers +z ; size sert aux collisions.
import * as THREE from 'three';
import { tex, portraitTex, drawingTex, stainedGlassTex, windowTex, labelTex, glowTex } from './textures.js';
import { PUZZLES } from './story.js';

let M = null;
// Matériaux partagés (créés à la première utilisation)
export function mats() {
  if (M) return M;
  const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...o });
  const woodT = tex('wood');
  M = {
    wood: std({ map: woodT, color: 0x8a6a50 }),
    woodDark: std({ map: woodT, color: 0x4a3a30 }),
    woodLight: std({ map: woodT, color: 0xb09070 }),
    charred: std({ map: tex('charred'), color: 0x777777 }),
    fabricRed: std({ color: 0x5a1418, roughness: 1 }),
    fabricGreen: std({ color: 0x1e3324, roughness: 1 }),
    linen: std({ color: 0x9a9284, roughness: 1 }),
    iron: std({ color: 0x24221f, metalness: 0.7, roughness: 0.5 }),
    brass: std({ color: 0x8a6a2a, metalness: 0.8, roughness: 0.35 }),
    stone: std({ map: tex('stone'), color: 0xa09a90 }),
    cryptStone: std({ map: tex('crypt'), color: 0xa0a0a0 }),
    marbleWhite: std({ color: 0x9a968e, roughness: 0.5 }),
    bone: std({ color: 0xa59c84, roughness: 0.9 }),
    wax: std({ color: 0xd8d0b8, roughness: 0.6, emissive: 0x332a1a }),
    black: std({ color: 0x050505, roughness: 1 }),
    paper: std({ color: 0xcfc3a0, roughness: 1 }),
    glass: std({ color: 0x0a0c10, roughness: 0.1, metalness: 0.6 }),
    gold: std({ color: 0xb08a3a, metalness: 0.9, roughness: 0.3, emissive: 0x2a1c05 }),
    book: [0x5a1a14, 0x1e3a2a, 0x2a2a4a, 0x5a4a20, 0x3a2418].map(c => std({ color: c })),
  };
  return M;
}

// Petit utilitaire : boîte positionnée
function box(g, w, h, d, mat, x = 0, y = 0, z = 0, cast = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true;
  g.add(m); return m;
}
function cyl(g, rt, rb, h, mat, x = 0, y = 0, z = 0, seg = 8) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  g.add(m); return m;
}

// Flamme : sprite additif (animé par le monde)
export function flame(color = 0xffaa44, size = 0.25) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  s.scale.set(size, size * 1.4, 1);
  s.userData.base = size; s.userData.flame = true;
  return s;
}

function candleOn(g, x, y, z, h = 0.18) {
  cyl(g, 0.025, 0.025, h, mats().wax, x, y + h / 2, z, 6);
  const f = flame(0xffb050, 0.12); f.position.set(x, y + h + 0.05, z); g.add(f);
  return f;
}

function table(g, w, d, h, mat, legInset = 0.08) {
  box(g, w, 0.06, d, mat, 0, h - 0.03, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.07, h - 0.06, 0.07, mat, sx * (w / 2 - legInset), (h - 0.06) / 2, sz * (d / 2 - legInset));
}

const portraitCache = {};
function genericPortrait(i) {
  const list = [['Comte Armand', '1702 – 1771', 20], ['Dame Héloïse', '1750 – 1809', 330, false, true], ['Abbé Morvan', '1790 – 1848', 260], ['Comtesse Isaure', '1858 – 1893', 350, false, true]];
  const p = list[i % list.length];
  return portraitCache[i] || (portraitCache[i] = portraitTex(p[0], p[1], p[2], p[3], p[4]));
}

export function portraitPuzzleTex(key) {
  const k = 'pz_' + key;
  if (!portraitCache[k]) {
    const inf = PUZZLES.portraits.info[key];
    portraitCache[k] = portraitTex(inf.name, inf.dates, inf.hue, inf.child, inf.woman);
  }
  return portraitCache[k];
}

function frame(g, w, h, map) {
  const m = mats();
  box(g, w + 0.16, h + 0.16, 0.06, m.gold, 0, 0, 0.0, false);
  const canvas = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map, roughness: 0.7 }));
  canvas.position.z = 0.035; g.add(canvas);
  return canvas;
}

// ---------------------------------------------------------------------
export const BUILDERS = {
  pillar(p, ctx) {
    const g = new THREE.Group(); const h = p.h || ctx.ceil;
    const w = p.thin ? 0.5 : 0.8;
    box(g, w, h, w, mats().stone, 0, h / 2, 0);
    box(g, w + 0.2, 0.3, w + 0.2, mats().stone, 0, 0.15, 0);
    box(g, w + 0.2, 0.3, w + 0.2, mats().stone, 0, h - 0.15, 0);
    return { group: g, size: [w + 0.1, w + 0.1] };
  },
  console(p) {
    const g = new THREE.Group(); const m = mats();
    table(g, 1.2, 0.45, 0.8, m.woodDark);
    const drawer = box(g, 0.5, 0.12, 0.4, m.wood, 0, 0.68, 0);
    box(drawer, 0.06, 0.03, 0.03, m.brass, 0, 0, 0.21, false);
    return { group: g, size: [1.2, 0.45], parts: { drawer } };
  },
  buffet(p) {
    const g = new THREE.Group(); const m = mats();
    box(g, 1.8, 0.9, 0.5, m.woodDark, 0, 0.45, 0);
    const drawer = box(g, 0.8, 0.16, 0.46, m.wood, 0, 0.72, 0.03);
    box(drawer, 0.1, 0.03, 0.03, m.brass, 0, 0, 0.24, false);
    candleOn(g, -0.6, 0.9, 0); candleOn(g, 0.6, 0.9, 0, 0.12);
    return { group: g, size: [1.8, 0.5], parts: { drawer } };
  },
  portraitBig(p) {
    const g = new THREE.Group();
    frame(g, 1.8, 2.4, portraitTex('Isaure de Morvenne', '1858 – 1893', 350, false, true));
    // yeux mobiles (sphères sombres devant la toile)
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x110806 });
    const eyes = [];
    for (const sx of [-0.105, 0.105]) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), eyeMat);
      e.position.set(sx, 0.48, 0.05); g.add(e); eyes.push(e);
    }
    return { group: g, size: null, parts: { eyes } };
  },
  portraitEyes(p) {
    const g = new THREE.Group();
    frame(g, 0.9, 1.2, genericPortrait(3));
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x110806 });
    const eyes = [];
    for (const sx of [-0.052, 0.052]) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), eyeMat);
      e.position.set(sx, 0.24, 0.045); g.add(e); eyes.push(e);
    }
    return { group: g, size: null, parts: { eyes } };
  },
  portrait(p) {
    const g = new THREE.Group(); frame(g, 0.9, 1.2, genericPortrait(p.p || 0));
    return { group: g, size: null };
  },
  slot(p) {
    const g = new THREE.Group(); const canvas = frame(g, 0.9, 1.2, portraitPuzzleTex('gaspard'));
    return { group: g, size: null, parts: { canvas } };
  },
  niche(p) {
    const g = new THREE.Group(); const m = mats();
    const back = box(g, 0.9, 0.8, 0.02, m.black, 0, 0, -0.02, false);
    const panel = box(g, 1.0, 0.9, 0.06, m.woodDark, 0, 0, 0.02, false);
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.14), new THREE.MeshStandardMaterial({ map: labelTex('QUE LA LIGNÉE SE LISE…', 512, 100, '#6a5528', '#1a1206') }));
    plaque.position.set(0, -0.62, 0.02); g.add(plaque);
    back.visible = true;
    return { group: g, size: null, parts: { panel } };
  },
  carpet(p) {
    const g = new THREE.Group();
    const t = tex('carpet').clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, p.w / 3), Math.max(1, p.d / 3));
    const m = new THREE.Mesh(new THREE.PlaneGeometry(p.w, p.d), new THREE.MeshStandardMaterial({ map: t, roughness: 1 }));
    m.rotation.x = -Math.PI / 2; m.position.y = 0.012; m.receiveShadow = true; g.add(m);
    return { group: g, size: null };
  },
  bench(p) {
    const g = new THREE.Group(); table(g, 1.4, 0.4, 0.45, mats().woodDark);
    return { group: g, size: [1.4, 0.4] };
  },
  statue(p) {
    const g = new THREE.Group(); const m = mats();
    box(g, 0.7, 0.9, 0.7, m.stone, 0, 0.45, 0);
    cyl(g, 0.12, 0.32, 1.3, m.marbleWhite, 0, 1.55, 0, 7);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), m.marbleWhite); head.position.set(0, 2.32, 0); g.add(head);
    box(g, 0.08, 0.6, 0.08, m.marbleWhite, 0.25, 1.8, 0.1).rotation.z = 0.4;
    return { group: g, size: [0.75, 0.75] };
  },
  chandelier(p) {
    const g = new THREE.Group(); const m = mats();
    cyl(g, 0.02, 0.02, 3, m.iron, 0, 1.6, 0, 4);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.03, 6, 16), m.iron); ring.rotation.x = Math.PI / 2; g.add(ring);
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2; cyl(g, 0.025, 0.025, 0.14, m.wax, Math.cos(a) * 0.6, 0.08, Math.sin(a) * 0.6, 5);
      if (p.lit) { const f = flame(0xffb050, 0.12); f.position.set(Math.cos(a) * 0.6, 0.2, Math.sin(a) * 0.6); g.add(f); }
    }
    return { group: g, size: null };
  },
  window(p) {
    const g = new THREE.Group(); const m = mats();
    const w = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.0), new THREE.MeshBasicMaterial({ map: windowTex(), color: p.broken ? 0x8090a0 : 0x5a6680 }));
    w.position.z = 0.02; g.add(w);
    box(g, 1.2, 0.1, 0.15, m.woodDark, 0, -1.05, 0.05, false);
    if (p.broken) box(g, 0.08, 2.2, 0.05, m.charred, 0.2, 0, 0.06, false).rotation.z = 0.5;
    return { group: g, size: null };
  },
  piano(p) {
    const g = new THREE.Group(); const m = mats();
    box(g, 1.5, 0.3, 1.9, m.black, 0, 0.85, 0);
    for (const [x, z] of [[-0.6, -0.8], [0.6, -0.8], [0, 0.8]]) cyl(g, 0.05, 0.05, 0.7, m.black, x, 0.35, z, 6);
    const lid = box(g, 1.45, 0.03, 1.85, m.black, 0, 1.4, -0.2); lid.rotation.x = 0.45;
    box(g, 1.3, 0.04, 0.25, m.linen, 0, 1.0, 0.98);
    return { group: g, size: [1.5, 2.1] };
  },
  sofa(p) {
    const g = new THREE.Group(); const m = mats();
    box(g, 2.0, 0.45, 0.85, m.fabricRed, 0, 0.25, 0);
    box(g, 2.0, 0.6, 0.2, m.fabricRed, 0, 0.75, -0.33);
    box(g, 0.2, 0.3, 0.85, m.fabricRed, -0.9, 0.6, 0); box(g, 0.2, 0.3, 0.85, m.fabricRed, 0.9, 0.6, 0);
    return { group: g, size: [2.0, 0.85] };
  },
  armchair(p) {
    const g = new THREE.Group(); const m = mats();
    box(g, 0.85, 0.45, 0.8, m.fabricGreen, 0, 0.25, 0);
    box(g, 0.85, 0.7, 0.18, m.fabricGreen, 0, 0.8, -0.32);
    return { group: g, size: [0.85, 0.8] };
  },
  lowtable(p) {
    const g = new THREE.Group(); table(g, 1.2, 0.7, 0.45, mats().woodDark);
    return { group: g, size: [1.2, 0.7] };
  },
  sidetable(p) {
    const g = new THREE.Group(); table(g, 0.6, 0.6, 0.75, mats().wood);
    return { group: g, size: [0.6, 0.6] };
  },
  fireplaceDeco(p) {
    const g = new THREE.Group(); const m = mats();
    box(g, 2.0, 1.3, 0.4, m.marbleWhite, 0, 0.65, 0);
    box(g, 1.2, 0.9, 0.42, m.black, 0, 0.45, 0.01, false);
    box(g, 2.3, 0.1, 0.55, m.marbleWhite, 0, 1.35, 0.05);
    return { group: g, size: [2.0, 0.45] };
  },
  clock(p) {
    const g = new THREE.Group(); const m = mats();
    box(g, 0.55, 2.1, 0.35, m.woodDark, 0, 1.05, 0);
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.18, 16), m.paper); face.position.set(0, 1.75, 0.18); g.add(face);
    box(g, 0.02, 0.4, 0.01, m.brass, 0, 0.9, 0.18, false);
    return { group: g, size: [0.55, 0.35] };
  },
  longtable(p) {
    const g = new THREE.Group(); const m = mats();
    table(g, 5.0, 1.3, 0.8, m.woodDark, 0.2);
    const cloth = box(g, 4.6, 0.01, 0.9, m.linen, 0, 0.81, 0, false);
    cloth.receiveShadow = true;
    for (const x of [-1.6, -0.5, 0.6, 1.7]) { cyl(g, 0.09, 0.07, 0.03, m.marbleWhite, x, 0.82, 0.35, 10); cyl(g, 0.09, 0.07, 0.03, m.marbleWhite, x, 0.82, -0.35, 10); }
    return { group: g, size: [5.0, 1.3] };
  },
  chair(p) {
    const g = new THREE.Group(); const m = mats();
    box(g, 0.45, 0.05, 0.45, m.wood, 0, 0.46, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.04, 0.46, 0.04, m.wood, sx * 0.19, 0.23, sz * 0.19);
    box(g, 0.45, 0.6, 0.05, m.wood, 0, 0.8, -0.2);
    return { group: g, size: [0.45, 0.45] };
  },
  worktable(p) {
    const g = new THREE.Group(); const m = mats();
    table(g, 2.4, 1.0, 0.85, m.woodLight);
    cyl(g, 0.15, 0.12, 0.15, m.iron, -0.6, 0.93, 0.1, 10);
    box(g, 0.4, 0.03, 0.3, m.wood, 0.5, 0.87, -0.1);
    return { group: g, size: [2.4, 1.0] };
  },
  stove(p) {
    const g = new THREE.Group(); const m = mats();
    box(g, 1.4, 0.9, 0.8, m.iron, 0, 0.45, 0);
    cyl(g, 0.12, 0.12, 2.2, m.iron, 0.4, 1.9, -0.2, 8);
    return { group: g, size: [1.4, 0.8] };
  },
  barrel(p) {
    const g = new THREE.Group(); const m = mats();
    cyl(g, 0.32, 0.28, 0.9, m.wood, 0, 0.45, 0, 10);
    for (const y of [0.15, 0.75]) cyl(g, 0.33, 0.33, 0.05, m.iron, 0, y, 0, 10);
    return { group: g, size: [0.6, 0.6] };
  },
  potshelf(p) {
    const g = new THREE.Group(); const m = mats();
    for (const y of [1.0, 1.6]) box(g, 1.8, 0.05, 0.3, m.wood, 0, y, 0);
    for (let i = 0; i < 4; i++) cyl(g, 0.12, 0.1, 0.18, m.iron, -0.6 + i * 0.4, 1.12, 0, 8);
    return { group: g, size: [1.8, 0.3] };
  },
  shelf(p) {
    const g = new THREE.Group(); const m = mats();
    const h = 3.2, w = 1.96, d = 0.45;
    box(g, w, h, 0.04, m.woodDark, 0, h / 2, -d / 2 + 0.02);
    box(g, 0.05, h, d, m.woodDark, -w / 2, h / 2, 0); box(g, 0.05, h, d, m.woodDark, w / 2, h / 2, 0);
    let seed = Math.floor(p.x * 7 + p.z * 13);
    for (let s = 0; s < 6; s++) {
      const y = 0.05 + s * 0.52;
      box(g, w, 0.04, d, m.woodDark, 0, y, 0, false);
      let x = -w / 2 + 0.06;
      while (x < w / 2 - 0.12) {
        seed = (seed * 9301 + 49297) % 233280; const r = seed / 233280;
        const bw = 0.05 + r * 0.06, bh = 0.3 + r * 0.14;
        if (r > 0.08) box(g, bw, bh, d * 0.8, m.book[Math.floor(r * 5)], x + bw / 2, y + bh / 2 + 0.02, 0.02, false);
        x += bw + 0.005;
      }
    }
    return { group: g, size: [w, d] };
  },
  shelf2(p) { // double face, isolée
    const g = new THREE.Group();
    const a = BUILDERS.shelf({ x: p.x, z: p.z }).group; a.position.z = 0.24; g.add(a);
    const b = BUILDERS.shelf({ x: p.x + 1, z: p.z }).group; b.position.z = -0.24; b.rotation.y = Math.PI; g.add(b);
    return { group: g, size: [2.0, 0.95] };
  },
  desk(p) {
    const g = new THREE.Group(); const m = mats();
    const mat = p.burned ? m.charred : m.woodDark;
    table(g, 1.4, 0.7, 0.78, mat);
    box(g, 0.4, 0.6, 0.66, mat, 0.45, 0.4, 0);
    return { group: g, size: [1.4, 0.7] };
  },
  readtable(p) {
    const g = new THREE.Group(); table(g, 2.4, 1.1, 0.8, mats().woodDark);
    box(g, 0.3, 0.06, 0.22, mats().book[0], 0.6, 0.83, 0.1);
    return { group: g, size: [2.4, 1.1] };
  },
  lectern(p) {
    const g = new THREE.Group(); const m = mats();
    cyl(g, 0.08, 0.15, 1.0, m.woodDark, 0, 0.5, 0, 6);
    const top = box(g, 0.6, 0.05, 0.45, m.woodDark, 0, 1.05, 0); top.rotation.x = 0.35;
    return { group: g, size: [0.6, 0.5] };
  },
  bust(p) {
    const g = new THREE.Group(); const m = mats();
    cyl(g, 0.2, 0.25, 1.1, m.marbleWhite, 0, 0.55, 0, 8);
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), m.marbleWhite); h.position.y = 1.45; g.add(h);
    box(g, 0.4, 0.25, 0.22, m.marbleWhite, 0, 1.22, 0);
    return { group: g, size: [0.5, 0.5] };
  },
  bed(p) {
    const g = new THREE.Group(); const m = mats();
    box(g, 1.8, 0.5, 2.1, m.woodDark, 0, 0.25, 0);
    box(g, 1.7, 0.15, 2.0, m.linen, 0, 0.55, 0.02);
    box(g, 1.6, 0.12, 0.4, m.linen, 0, 0.68, -0.75);
    box(g, 1.8, 1.2, 0.1, m.woodDark, 0, 0.9, -1.03);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(g, 0.05, 0.05, 2.4, m.woodDark, sx * 0.88, 1.2, sz * 1.02, 6);
    box(g, 1.9, 0.05, 2.2, m.fabricRed, 0, 2.4, 0);
    box(g, 0.03, 1.8, 2.0, m.fabricRed, -0.9, 1.5, 0, false);
    return { group: g, size: [1.9, 2.2] };
  },
  nightstand(p) {
    const g = new THREE.Group(); box(g, 0.5, 0.6, 0.45, mats().woodDark, 0, 0.3, 0);
    return { group: g, size: [0.5, 0.45] };
  },
  safe(p) {
    const g = new THREE.Group(); const m = mats();
    box(g, 0.7, 0.75, 0.65, m.iron, 0, 0.375, 0);
    box(g, 0.6, 0.5, 0.5, m.black, 0, 0.36, 0.08, false);
    const door = new THREE.Group(); door.position.set(-0.3, 0.375, 0.33); g.add(door);
    box(door, 0.6, 0.65, 0.04, m.iron, 0.3, 0, 0);
    cyl(door, 0.07, 0.07, 0.04, m.brass, 0.3, 0.05, 0.03, 12).rotation.x = Math.PI / 2;
    return { group: g, size: [0.7, 0.65], parts: { door } };
  },
  dresser(p) {
    const g = new THREE.Group(); const m = mats();
    box(g, 1.2, 0.85, 0.5, m.woodDark, 0, 0.425, 0);
    for (const y of [0.25, 0.55]) box(g, 1.1, 0.02, 0.02, m.brass, 0, y, 0.26, false);
    return { group: g, size: [1.2, 0.5] };
  },
  vanity(p) {
    const g = new THREE.Group(); const m = mats();
    table(g, 1.2, 0.5, 0.78, m.woodDark);
    const mirror = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.0), m.glass); mirror.position.set(0, 1.4, -0.2); g.add(mirror);
    box(g, 0.9, 1.1, 0.03, m.gold, 0, 1.4, -0.22, false);
    return { group: g, size: [1.2, 0.5] };
  },
  rockingchair(p) {
    const g = new THREE.Group(); const m = mats();
    box(g, 0.5, 0.05, 0.5, m.wood, 0, 0.45, 0);
    box(g, 0.5, 0.8, 0.05, m.wood, 0, 0.9, -0.25);
    for (const sx of [-0.22, 0.22]) { const r = box(g, 0.04, 0.04, 0.9, m.wood, sx, 0.05, 0); r.rotation.x = 0.05; box(g, 0.04, 0.42, 0.04, m.wood, sx, 0.24, 0.15); box(g, 0.04, 0.42, 0.04, m.wood, sx, 0.24, -0.2); }
    return { group: g, size: [0.55, 0.7] };
  },
  debris(p) {
    const g = new THREE.Group(); const m = mats();
    const b = box(g, 0.25, 0.25, 2.4, m.charred, 0, 0.3, 0); b.rotation.x = 0.2; b.rotation.y = 0.3;
    box(g, 0.6, 0.15, 0.5, m.charred, 0.3, 0.07, 0.6);
    return { group: g, size: [0.7, 1.8] };
  },
  crib(p) {
    const g = new THREE.Group(); const m = mats();
    box(g, 0.8, 0.05, 1.3, m.charred, 0, 0.45, 0);
    for (let i = 0; i < 7; i++) {
      const x = -0.38 + i * 0.127;
      if (i !== 3) box(g, 0.03, 0.5, 0.03, m.charred, x, 0.7, 0.63);
      if (i !== 5) box(g, 0.03, 0.5, 0.03, m.charred, x, 0.7, -0.63);
    }
    box(g, 0.8, 0.04, 0.04, m.charred, 0, 0.95, 0.63); box(g, 0.8, 0.04, 0.04, m.charred, 0, 0.95, -0.63);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.05, 0.95, 0.05, m.charred, sx * 0.4, 0.47, sz * 0.63);
    return { group: g, size: [0.85, 1.35] };
  },
  fallenChandelier(p) {
    const g = new THREE.Group(); const m = mats();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.04, 6, 16), m.iron); ring.rotation.x = Math.PI / 2 + 0.3; ring.position.y = 0.2; g.add(ring);
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; const c = cyl(g, 0.03, 0.03, 0.15, m.black, Math.cos(a) * 0.7, 0.2 + Math.sin(a) * 0.2, Math.sin(a) * 0.65, 5); c.rotation.z = 0.4; }
    return { group: g, size: [1.2, 1.2] };
  },
  toychest(p) {
    const g = new THREE.Group(); const m = mats();
    box(g, 0.9, 0.45, 0.5, m.charred, 0, 0.225, 0);
    const lid = new THREE.Group(); lid.position.set(0, 0.45, -0.25); g.add(lid);
    box(lid, 0.92, 0.06, 0.52, m.charred, 0, 0.03, 0.25);
    return { group: g, size: [0.9, 0.5], parts: { lid } };
  },
  rockinghorse(p) {
    const g = new THREE.Group(); const m = mats();
    const body = new THREE.Group(); g.add(body);
    box(body, 0.25, 0.25, 0.7, m.charred, 0, 0.55, 0);
    box(body, 0.18, 0.35, 0.2, m.charred, 0, 0.8, 0.35).rotation.x = -0.4;
    for (const sx of [-0.1, 0.1]) { box(body, 0.04, 0.4, 0.04, m.charred, sx, 0.3, 0.25); box(body, 0.04, 0.4, 0.04, m.charred, sx, 0.3, -0.25); }
    const rock = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.025, 4, 16, 1.2), m.charred); rock.rotation.y = Math.PI / 2; rock.rotation.z = -Math.PI / 2 - 0.6; rock.position.y = 0.62; body.add(rock);
    return { group: g, size: [0.4, 0.9], parts: { body } };
  },
  mantel(p) {
    const g = new THREE.Group(); const m = mats();
    box(g, 1.8, 1.2, 0.4, m.charred, 0, 0.6, 0);
    box(g, 1.0, 0.8, 0.42, m.black, 0, 0.4, 0.01, false);
    box(g, 2.0, 0.08, 0.5, m.charred, 0, 1.2, 0.05);
    return { group: g, size: [1.8, 0.45] };
  },
  drawing(p) {
    const g = new THREE.Group();
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.38), new THREE.MeshStandardMaterial({ map: drawingTex(p.p || 0), roughness: 1 }));
    m.rotation.z = (p.p || 0) * 0.05 - 0.04; g.add(m);
    return { group: g, size: null };
  },
  tomb(p) {
    const g = new THREE.Group(); const m = mats();
    const w = p.small ? 0.7 : 1.0, l = p.small ? 1.4 : 2.1;
    box(g, w, 0.8, l, m.cryptStone, 0, 0.4, 0);
    box(g, w + 0.1, 0.1, l + 0.1, m.stone, 0, 0.85, 0);
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.8, 0.18), new THREE.MeshStandardMaterial({ map: labelTex(p.name) }));
    lab.rotation.x = -Math.PI / 2; lab.position.set(0, 0.91, -l / 2 + 0.35); g.add(lab);
    return { group: g, size: [w + 0.1, l + 0.1] };
  },
  lever(p) {
    const g = new THREE.Group(); const m = mats();
    box(g, 0.25, 0.9, 0.2, m.cryptStone, 0, 0.45, 0);
    const handle = new THREE.Group(); handle.position.set(0, 0.9, 0); g.add(handle);
    cyl(handle, 0.025, 0.025, 0.5, m.brass, 0, 0.25, 0, 6);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), m.brass); knob.position.y = 0.5; handle.add(knob);
    // cierge du tombeau associé (sur le tombeau, côté tête)
    cyl(g, 0.04, 0.04, 0.3, m.wax, 0.3, 1.05, 0.55, 6);
    const f = flame(0xffb050, 0.18); f.position.set(0.3, 1.27, 0.55); g.add(f);
    return { group: g, size: [0.3, 0.25], parts: { handle, flame: f } };
  },
  smallAltar(p) {
    const g = new THREE.Group(); const m = mats();
    box(g, 1.0, 0.95, 0.5, m.cryptStone, 0, 0.475, 0);
    return { group: g, size: [1.0, 0.5] };
  },
  skulls(p) {
    const g = new THREE.Group(); const m = mats();
    for (let s = 0; s < 3; s++) {
      box(g, 1.6, 0.05, 0.3, m.cryptStone, 0, 0.6 + s * 0.6, 0, false);
      for (let i = 0; i < 6; i++) { const sk = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 5), m.bone); sk.position.set(-0.65 + i * 0.26, 0.72 + s * 0.6, 0.02); sk.scale.z = 1.2; g.add(sk); }
    }
    return { group: g, size: [1.6, 0.3] };
  },
  altar(p) {
    const g = new THREE.Group(); const m = mats();
    box(g, 2.2, 1.0, 0.9, m.marbleWhite, 0, 0.5, 0);
    box(g, 2.4, 0.08, 1.0, m.linen, 0, 1.04, 0);
    // boîte à musique (ouverte), pièces ajoutées une à une
    const mb = new THREE.Group(); mb.position.set(0, 1.08, 0.1); g.add(mb);
    box(mb, 0.4, 0.16, 0.28, m.woodLight, 0, 0.08, 0);
    const lid = box(mb, 0.4, 0.03, 0.28, m.woodLight, 0, 0.26, -0.14); lid.rotation.x = -1.2;
    const pieces = [
      cyl(mb, 0.04, 0.04, 0.22, m.brass, -0.05, 0.19, 0, 10),
      box(mb, 0.18, 0.02, 0.06, m.iron, -0.05, 0.19, 0.07),
      box(mb, 0.02, 0.12, 0.02, m.gold, 0.22, 0.1, 0),
      cyl(mb, 0.02, 0.035, 0.12, m.wax, 0.12, 0.24, 0, 6),
    ];
    pieces[0].rotation.z = Math.PI / 2;
    pieces.forEach(pc => (pc.visible = false));
    for (const x of [-0.9, 0.9]) { cyl(g, 0.05, 0.08, 0.5, m.brass, x, 1.3, -0.2, 6); }
    return { group: g, size: [2.2, 0.9], parts: { musicBox: mb, pieces } };
  },
  pew(p) {
    const g = new THREE.Group(); const m = mats();
    box(g, 3.0, 0.06, 0.45, m.woodDark, 0, 0.45, 0);
    box(g, 3.0, 0.6, 0.05, m.woodDark, 0, 0.8, -0.22);
    for (const x of [-1.45, 1.45]) box(g, 0.06, 0.95, 0.5, m.woodDark, x, 0.475, 0);
    return { group: g, size: [3.0, 0.5] };
  },
  stained(p) {
    const g = new THREE.Group();
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 3.2), new THREE.MeshBasicMaterial({ map: stainedGlassTex(), color: 0x8888aa }));
    g.add(s);
    return { group: g, size: null };
  },
  cross(p) {
    const g = new THREE.Group(); const m = mats();
    box(g, 0.12, 1.6, 0.08, m.gold, 0, 0, 0, false); box(g, 0.9, 0.12, 0.08, m.gold, 0, 0.3, 0, false);
    return { group: g, size: null };
  },
  gate(p) {
    const g = new THREE.Group(); const m = mats();
    for (let i = 0; i < 22; i++) cyl(g, 0.03, 0.03, 3.2, m.iron, -5 + i * 0.48, 1.6, 0, 4);
    box(g, 10.2, 0.06, 0.06, m.iron, 0, 2.9, 0); box(g, 10.2, 0.06, 0.06, m.iron, 0, 0.4, 0);
    return { group: g, size: [10.2, 0.2] };
  },
};

// ---------- Cachettes ----------
export function buildHide(kind) {
  const g = new THREE.Group(); const m = mats();
  if (kind === 'wardrobe') {
    box(g, 1.2, 2.2, 0.65, m.woodDark, 0, 1.1, 0);
    box(g, 1.3, 0.1, 0.72, m.woodDark, 0, 2.25, 0);
    const doors = [];
    for (const s of [-1, 1]) {
      const pivot = new THREE.Group(); pivot.position.set(s * 0.58, 1.1, 0.33); g.add(pivot);
      const d = box(pivot, 0.56, 2.0, 0.04, m.wood, -s * 0.28, 0, 0.0);
      box(d, 0.03, 0.12, 0.03, m.brass, -s * 0.22, 0, 0.03, false);
      doors.push(pivot);
    }
    return { group: g, size: [1.2, 0.65], parts: { doors }, eye: new THREE.Vector3(0, 1.55, 0.12) };
  }
  // malle
  box(g, 1.2, 0.55, 0.6, m.wood, 0, 0.275, 0);
  for (const x of [-0.45, 0.45]) box(g, 0.06, 0.57, 0.62, m.iron, x, 0.28, 0, false);
  const lid = new THREE.Group(); lid.position.set(0, 0.55, -0.3); g.add(lid);
  box(lid, 1.22, 0.08, 0.62, m.wood, 0, 0.04, 0.3);
  return { group: g, size: [1.2, 0.6], parts: { lid }, eye: new THREE.Vector3(0, 0.5, 0.15) };
}

// ---------- Points de sauvegarde ----------
export function buildSavepoint(kind) {
  const g = new THREE.Group(); const m = mats(); const flames = [];
  if (kind === 'fireplace') {
    box(g, 1.9, 1.4, 0.6, m.stone, 0, 0.7, 0);
    box(g, 1.1, 0.9, 0.62, m.black, 0, 0.45, 0.01, false);
    box(g, 2.2, 0.12, 0.75, m.stone, 0, 1.45, 0.05);
    const log = cyl(g, 0.08, 0.08, 0.8, m.charred, 0, 0.12, 0.1, 6); log.rotation.z = Math.PI / 2;
    for (const x of [-0.2, 0.05, 0.25]) { const f = flame(0xff7a2a, 0.45); f.position.set(x, 0.4, 0.15); g.add(f); flames.push(f); }
    return { group: g, size: [1.9, 0.6], flames, lightY: 0.6, lightZ: 0.5 };
  }
  cyl(g, 0.15, 0.25, 0.06, m.iron, 0, 0.03, 0, 8);
  cyl(g, 0.03, 0.04, 1.3, m.iron, 0, 0.68, 0, 6);
  const arm = box(g, 0.8, 0.03, 0.03, m.iron, 0, 1.3, 0); arm.castShadow = false;
  for (const x of [-0.38, 0, 0.38]) {
    cyl(g, 0.03, 0.03, 0.2, m.wax, x, 1.42, 0, 6);
    const f = flame(0xffb050, 0.16); f.position.set(x, 1.58, 0); g.add(f); flames.push(f);
  }
  return { group: g, size: [0.5, 0.5], flames, lightY: 1.6, lightZ: 0.15 };
}

// Petites sources de lumière décoratives (bougie, applique, lampe…)
export function buildLightMesh(kind) {
  const g = new THREE.Group(); const m = mats(); let f = null;
  if (kind === 'candle') { f = candleOn(g, 0, 0, 0); }
  else if (kind === 'candelabraSmall') {
    cyl(g, 0.02, 0.06, 0.35, m.brass, 0, 0.17, 0, 6);
    box(g, 0.4, 0.02, 0.02, m.brass, 0, 0.35, 0, false);
    for (const x of [-0.2, 0, 0.2]) { const ff = candleOn(g, x, 0.35, 0, 0.12); f = f || ff; }
  } else if (kind === 'sconce') {
    box(g, 0.12, 0.25, 0.05, m.brass, 0, -0.1, -0.02);
    box(g, 0.03, 0.03, 0.2, m.brass, 0, -0.05, 0.08, false);
    f = candleOn(g, 0, -0.03, 0.16, 0.12);
  } else if (kind === 'lamp') {
    cyl(g, 0.01, 0.01, 0.8, m.iron, 0, 0.5, 0, 4);
    cyl(g, 0.12, 0.08, 0.2, m.brass, 0, 0, 0, 8);
    f = flame(0xffaa55, 0.22); g.add(f);
  } else if (kind === 'ember') {
    f = flame(0xff4010, 0.6); f.scale.set(1.2, 0.3, 1); g.add(f);
  }
  return { group: g, flame: f };
}
