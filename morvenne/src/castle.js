// =====================================================================
//  Plan du château de Morvenne — dessiné à la main (1 caractère = 2 m)
// ---------------------------------------------------------------------
//  #        mur plein
//  minuscule  sol d'une pièce (voir ROOMS)
//  chiffre    escalier (voir ROOMS : rampe entre deux hauteurs)
//  MAJUSCULE  porte (voir DOORS)
//  L'étage (nord) et la crypte (sud-ouest) ne se superposent pas au
//  rez-de-chaussée : chaque case a sa propre hauteur de sol.
// =====================================================================

export const CELL = 2;

export const MAP = [
  '############################################',
  '############################################',
  '##ccccccc###########################nnnnnnn#',
  '##ccccccc###########################nnnnnnn#',
  '##ccccccc#ggggggggggggggggggggg#eee#nnnnnnn#',
  '##cccccccEgggggggggggggggggggggFeee#nnnnnnn#',
  '##ccccccc#ggggggggggggggggggggg#eeeGnnnnnnn#',
  '##ccccccc#########111###########eee#nnnnnnn#',
  '##ccccccc#########111###########eee#nnnnnnn#',
  '##ccccccc#########111###########eee#nnnnnnn#',
  '##################111###########eee#########',
  '##################111###########eee#########',
  '##################111###########eee#########',
  '#############bbbbbbbbbbbbb#######2##########',
  '#############bbbbbbbbbbbbb#######2##########',
  '#############bbbbbbbbbbbbb#######2##########',
  '#############bbbbbbbbbbbbb#######2##########',
  '#############bbbbbbbbbbbbb#######2##########',
  '#############bbbbbbbbbbbbb#######H##########',
  '#############L#####C#########kkkkkkk########',
  '####ssssssssss#hhhhhhhhh#####kkkkkkk########',
  '####ssssssssss#hhhhhhhhh#####kkkkkkk########',
  '####ssssssssss#hhhhhhhhh#####kkkkkkk########',
  '####ssssssssss#hhhhhhhhh#####kkkkkkk########',
  '####ssssssssssAhhhhhhhhh######D#############',
  '####ssssssssss#hhhhhhhhh#mmmmmmmm###########',
  '####ssssssssss#hhhhhhhhh#mmmmmmmm###########',
  '####ssssssssss#hhhhhhhhhBmmmmmmmm###########',
  '####ssssssssss#hhhhhhhhh#mmmmmmmm###########',
  '######I########hhhhhhhhh#mmmmmmmm###########',
  '######3########hhhhhhhhh####################',
  '######3########hhhhhhhhhKppppppppp##########',
  '######3############M#####ppppppppp##########',
  '######3##########xxxxx###ppppppppp##########',
  '######3##########xxxxx###ppppppppp##########',
  '##rrrrrrrrrrr############ppppppppp##########',
  '##rrrrrrrrrrr#oooo#######ppppppppp##########',
  '##rrrrrrrrrrr#oooo#######ppppppppp##########',
  '##rrrrrrrrrrrJoooo4444444ppppppppp##########',
  '##rrrrrrrrrrr#oooo#######ppppppppp##########',
  '##rrrrrrrrrrr#oooo##########################',
  '############################################',
];

// Pièces : hauteur du sol, hauteur sous plafond, matériaux, zone (1..4)
// wall/floor/ceil = clés de textures (voir textures.js)
export const ROOMS = {
  h: { name: 'Grand hall', floor: 0, h: 8, wall: 'stone', floorTex: 'marble', ceil: 'plaster', zone: 1 },
  s: { name: 'Grand salon', floor: 0, h: 4.6, wall: 'wallpaperRed', floorTex: 'parquet', ceil: 'plaster', zone: 1 },
  m: { name: 'Salle à manger', floor: 0, h: 4.4, wall: 'panel', floorTex: 'parquet', ceil: 'plaster', zone: 1 },
  k: { name: 'Cuisine', floor: 0, h: 3.4, wall: 'stone', floorTex: 'tiles', ceil: 'beams', zone: 1 },
  b: { name: 'Bibliothèque', floor: 0, h: 6.5, wall: 'panel', floorTex: 'parquet', ceil: 'beams', zone: 2 },
  g: { name: 'Galerie des portraits', floor: 4, h: 4.2, wall: 'wallpaperGreen', floorTex: 'carpet', ceil: 'plaster', zone: 2 },
  c: { name: 'Chambre de la Comtesse', floor: 4, h: 3.8, wall: 'wallpaperRose', floorTex: 'parquet', ceil: 'plaster', zone: 2 },
  e: { name: 'Aile est', floor: 4, h: 3.3, wall: 'charred', floorTex: 'charredFloor', ceil: 'charred', zone: 3 },
  n: { name: 'Nursery', floor: 4, h: 3.5, wall: 'charred', floorTex: 'charredFloor', ceil: 'charred', zone: 3 },
  r: { name: 'Crypte', floor: -4, h: 3.4, wall: 'crypt', floorTex: 'flag', ceil: 'crypt', zone: 4 },
  o: { name: 'Ossuaire', floor: -4, h: 3.0, wall: 'crypt', floorTex: 'flag', ceil: 'crypt', zone: 4 },
  p: { name: 'Chapelle', floor: 0, h: 9, wall: 'stone', floorTex: 'flag', ceil: 'stone', zone: 4 },
  x: { name: 'Dehors', floor: 0, h: 30, wall: 'stone', floorTex: 'flag', ceil: null, zone: 0, outside: true },
  // Escaliers : rampe le long d'un axe. from/to = hauteur aux deux extrémités
  // (début = petit indice sur l'axe).
  '1': { name: 'Grand escalier', stairs: { axis: 'z', from: 4, to: 0 }, h: 3.6, wall: 'panel', floorTex: 'wood', ceil: 'plaster', zone: 2 },
  '2': { name: 'Escalier de service', stairs: { axis: 'z', from: 4, to: 0 }, h: 3.2, wall: 'charred', floorTex: 'wood', ceil: 'charred', zone: 3 },
  '3': { name: 'Escalier de la crypte', stairs: { axis: 'z', from: 0, to: -4 }, h: 3.2, wall: 'crypt', floorTex: 'flag', ceil: 'crypt', zone: 4 },
  '4': { name: 'Passage de la chapelle', stairs: { axis: 'x', from: -4, to: 0 }, h: 3.2, wall: 'crypt', floorTex: 'flag', ceil: 'crypt', zone: 4 },
};

// Portes. lock = objet requis ; oneWay = côté depuis lequel on peut l'ouvrir
// ('n','s','e','w' : la porte ne s'ouvre que si le joueur est de ce côté) ;
// sealed = ne s'ouvre que par un drapeau du scénario.
export const DOORS = {
  A: { name: 'Porte du salon', open: true },
  B: { name: 'Porte de la salle à manger', open: true },
  C: { name: 'Porte de la bibliothèque', lock: 'cle_biblio' },
  D: { name: 'Porte de la cuisine' },
  E: { name: 'Porte de la chambre' },
  F: { name: "Porte de l'aile est", lock: 'cle_nursery', heavy: true },
  G: { name: 'Porte de la nursery', burned: true },
  H: { name: "Porte de l'escalier de service", oneWay: 'n' },
  I: { name: 'Porte de la crypte', lock: 'cle_crypte', heavy: true },
  J: { name: 'Grille de l\'ossuaire', grate: true, sealed: 'grille_ouverte' },
  K: { name: 'Porte de la chapelle', oneWay: 'e', heavy: true },
  L: { name: 'Porte dérobée', oneWay: 'n', secret: true },
  M: { name: 'Grande porte', sealed: 'porte_descellee', heavy: true, front: true },
};

// Points de départ / repères (coordonnées en cases, décimales autorisées)
export const START = { x: 19.5, z: 29.5, yaw: 0 }; // yaw 0 = regarde vers le nord (-z)

// Points de sauvegarde (cheminées / candélabres) : id, position, type
export const SAVEPOINTS = [
  { id: 'sv_hall', x: 15.22, z: 25.6, rot: 1, kind: 'fireplace', label: 'Cheminée du hall' },
  { id: 'sv_biblio', x: 25.6, z: 16.5, rot: 3, kind: 'candelabra', label: 'Candélabre de la bibliothèque' },
  { id: 'sv_galerie', x: 10.3, z: 4.3, rot: 0, kind: 'candelabra', label: 'Candélabre de la galerie' },
  { id: 'sv_cuisine', x: 35.62, z: 21, rot: 3, kind: 'fireplace', label: 'Âtre de la cuisine' },
  { id: 'sv_crypte', x: 2.3, z: 36.5, rot: 1, kind: 'candelabra', label: 'Cierge de la crypte' },
  { id: 'sv_chapelle', x: 26, z: 31.3, rot: 0, kind: 'candelabra', label: 'Cierges de la chapelle' },
];

// Objets ramassables : clés, fioles, notes, documents
// kind : key | oil | note | doc | read (inscription, non comptée)
// inside : id d'un meuble (tiroir/coffre) qu'il faut ouvrir d'abord
export const ITEMS = [
  // --- Zone 1 : hall et salons
  { id: 'doc1', kind: 'doc', doc: 1, x: 22.0, z: 20.3, y: 0.82, inside: 'console_hall' },
  { id: 'oil_salon', kind: 'oil', x: 4.4, z: 27.5, y: 0.77 },
  { id: 'doc2', kind: 'doc', doc: 2, x: 28.5, z: 27.5, y: 0.86 },
  { id: 'cle_biblio', kind: 'key', key: 'cle_biblio', x: 32.78, z: 26.0, y: 0.93, inside: 'buffet_sam' },
  { id: 'oil_sam', kind: 'oil', x: 25.4, z: 29.6, y: 0.77 },
  { id: 'oil_cuisine', kind: 'oil', x: 32.3, z: 21.3, y: 0.9 },
  // --- Zone 2 : bibliothèque et étage
  { id: 'read_partition', kind: 'read', read: 'partition', x: 17.2, z: 14.3, y: 1.12 },
  { id: 'doc3', kind: 'doc', doc: 3, x: 13.25, z: 17.6, y: 0.81 },
  { id: 'oil_biblio', kind: 'oil', x: 25.5, z: 13.6, y: 0.77 },
  { id: 'doc4', kind: 'doc', doc: 4, x: 27.5, z: 6.78, y: 4.47 },
  { id: 'oil_galerie', kind: 'oil', x: 29.6, z: 4.15, y: 4.82 },
  { id: 'note1', kind: 'note', note: 0, x: 19.5, z: 4.1, y: 5.35, inside: 'niche_galerie' },
  { id: 'doc5', kind: 'doc', doc: 5, x: 4.3, z: 2.25, y: 4.62 },
  { id: 'oil_chambre', kind: 'oil', x: 8.75, z: 9.0, y: 4.86 },
  { id: 'note2', kind: 'note', note: 1, x: 2.25, z: 8.3, y: 4.3, inside: 'coffre' },
  { id: 'cle_nursery', kind: 'key', key: 'cle_nursery', x: 2.25, z: 8.55, y: 4.3, inside: 'coffre' },
  // --- Zone 3 : nursery brûlée
  { id: 'doc7', kind: 'doc', doc: 7, x: 34.72, z: 10.4, y: 4.81 },
  { id: 'oil_aile', kind: 'oil', x: 32.5, z: 4.5, y: 4.1 },
  { id: 'doc6', kind: 'doc', doc: 6, x: 42.4, z: 2.5, y: 4.03 },
  { id: 'note3', kind: 'note', note: 2, x: 39.5, z: 2.3, y: 4.5, inside: 'coffre_jouets' },
  { id: 'cle_crypte', kind: 'key', key: 'cle_crypte', x: 42.75, z: 7.5, y: 5.24 },
  // --- Zone 4 : crypte et chapelle
  { id: 'doc8', kind: 'doc', doc: 8, x: 12.45, z: 36.0, y: -2.9 },
  { id: 'oil_crypte', kind: 'oil', x: 2.6, z: 40.4, y: -3.9 },
  { id: 'oil_crypte2', kind: 'oil', x: 10.5, z: 35.4, y: -3.95 },
  { id: 'note4', kind: 'note', note: 3, x: 15.9, z: 40.7, y: -3.02 },
  { id: 'oil_ossuaire', kind: 'oil', x: 14.4, z: 36.4, y: -3.95 },
];

// Cachettes : armoires (wardrobe) et malles (chest)
// rot = quart de tour (0 : façade vers -z... le joueur regarde dans la direction rot)
export const HIDES = [
  { id: 'hide_salon', kind: 'wardrobe', x: 4.2, z: 21.0, rot: 1 },
  { id: 'hide_hall', kind: 'chest', x: 23.8, z: 30.4, rot: 3 },
  { id: 'hide_sam', kind: 'wardrobe', x: 32.8, z: 28.6, rot: 3 },
  { id: 'hide_biblio', kind: 'wardrobe', x: 13.2, z: 13.7, rot: 1 },
  { id: 'hide_galerie', kind: 'wardrobe', x: 26.5, z: 4.2, rot: 0 },
  { id: 'hide_galerie2', kind: 'chest', x: 12.5, z: 6.82, rot: 2 },
  { id: 'hide_chambre', kind: 'wardrobe', x: 8.8, z: 2.6, rot: 3 },
  { id: 'hide_aile', kind: 'wardrobe', x: 32.2, z: 8.0, rot: 1 },
  { id: 'hide_nursery', kind: 'chest', x: 37.0, z: 9.82, rot: 2 },
  { id: 'hide_cuisine', kind: 'wardrobe', x: 29.4, z: 23.8, rot: 2 },
  { id: 'hide_crypte', kind: 'chest', x: 7.5, z: 40.82, rot: 2 },
  { id: 'hide_crypte2', kind: 'wardrobe', x: 12.8, z: 40.3, rot: 3 },
  { id: 'hide_chapelle', kind: 'wardrobe', x: 33.8, z: 39.2, rot: 3 },
];

// Points de passage préférés de la Veilleuse (centres de pièces + couloirs)
export const PATROL = {
  1: [[19.5, 24], [19.5, 29], [8.5, 24], [5, 21.5], [28.5, 27], [32, 21], [17, 21.5]],
  2: [[19.5, 15.5], [14.5, 17], [24, 14], [15, 5], [25, 5], [29.5, 5.5], [5, 5]],
  3: [[33.5, 6], [33.5, 11], [39, 5.5], [40, 8]],
  4: [[7, 37.5], [3, 39.5], [11, 36], [15.5, 38], [29, 35], [29, 32]],
};

// Mobilier et décor. x,z en cases ; y relatif au sol de la pièce ;
// r = quart de tour (0 : façade vers le sud/+z, 1 : est, 2 : nord, 3 : ouest).
// id = meuble interactif (tiroir, coffre, énigme…)
export const PROPS = [
  // ---------- Grand hall
  { t: 'pillar', x: 16.5, z: 22.5 }, { t: 'pillar', x: 22.5, z: 22.5 },
  { t: 'pillar', x: 16.5, z: 28.5 }, { t: 'pillar', x: 22.5, z: 28.5 },
  { t: 'console', id: 'console_hall', x: 22.0, z: 20.25, r: 0 },
  { t: 'portraitBig', id: 'portrait_comtesse', x: 23.97, z: 24.3, r: 3, y: 3.4 },
  { t: 'carpet', x: 19.5, z: 26, w: 3, d: 22 },
  { t: 'bench', x: 15.2, z: 29.5, r: 1 },
  { t: 'statue', x: 17.6, z: 31.5, r: 2 }, { t: 'statue', x: 21.4, z: 31.5, r: 2 },
  { t: 'chandelier', x: 19.5, z: 25, y: 5.6, lit: true },
  { t: 'window', x: 16.3, z: 31.98, r: 2, y: 2.6 }, { t: 'window', x: 22.7, z: 31.98, r: 2, y: 2.6 },
  { t: 'portrait', x: 15.03, z: 21.6, r: 1, y: 2.6, p: 3 },
  // ---------- Grand salon
  { t: 'piano', x: 6.6, z: 26.2, r: 1 },
  { t: 'sofa', x: 10.5, z: 22.6, r: 0 }, { t: 'armchair', x: 8.8, z: 24.4, r: 1 }, { t: 'armchair', x: 12.2, z: 24.4, r: 3 },
  { t: 'lowtable', x: 10.5, z: 24.2 },
  { t: 'sidetable', x: 4.4, z: 27.5 },
  { t: 'window', x: 4.02, z: 23.5, r: 1, y: 2.4 },
  { t: 'portrait', x: 13.97, z: 21.6, r: 3, y: 2.4, p: 0 }, { t: 'portrait', x: 9, z: 28.97, r: 2, y: 2.4, p: 1 },
  { t: 'fireplaceDeco', x: 9, z: 20.2, r: 0 },
  { t: 'clock', x: 13.8, z: 27.9, r: 3 },
  { t: 'chandelier', x: 9.5, z: 24.5, y: 3.7 },
  { t: 'carpet', x: 10, z: 24.5, w: 7, d: 5 },
  // ---------- Salle à manger
  { t: 'longtable', x: 28.5, z: 27.5 },
  { t: 'chair', x: 27.2, z: 26.75, r: 0 }, { t: 'chair', x: 28.5, z: 26.75, r: 0 }, { t: 'chair', x: 29.8, z: 26.75, r: 0 },
  { t: 'chair', x: 27.2, z: 28.25, r: 2 }, { t: 'chair', x: 28.5, z: 28.25, r: 2 }, { t: 'chair', x: 29.8, z: 28.25, r: 2 },
  { t: 'chair', x: 26.4, z: 27.5, r: 1 }, { t: 'chair', x: 30.6, z: 27.5, r: 3 },
  { t: 'buffet', id: 'buffet_sam', x: 32.86, z: 26, r: 3 },
  { t: 'sidetable', x: 25.4, z: 29.6 },
  { t: 'portrait', x: 28.5, z: 25.03, r: 0, y: 2.5, p: 2 },
  { t: 'chandelier', x: 28.5, z: 27.5, y: 3.5 },
  // ---------- Cuisine
  { t: 'worktable', x: 32, z: 21.4 },
  { t: 'stove', x: 29.3, z: 20, r: 1 },
  { t: 'barrel', x: 35.5, z: 23.5 }, { t: 'barrel', x: 34.8, z: 23.55 }, { t: 'barrel', x: 35.5, z: 19.5 },
  { t: 'potshelf', x: 31.5, z: 19.14, r: 0 },
  // ---------- Bibliothèque
  { t: 'shelf', x: 15.5, z: 13.13, r: 0 }, { t: 'shelf', x: 16.5, z: 13.13, r: 0 }, { t: 'shelf', x: 17.5, z: 13.13, r: 0 },
  { t: 'shelf', x: 21.5, z: 13.13, r: 0 }, { t: 'shelf', x: 22.5, z: 13.13, r: 0 }, { t: 'shelf', x: 23.5, z: 13.13, r: 0 },
  { t: 'shelf', x: 13.13, z: 15.3, r: 1 }, { t: 'shelf', x: 13.13, z: 16.3, r: 1 },
  { t: 'shelf', x: 25.87, z: 14.6, r: 3 }, { t: 'shelf', x: 25.87, z: 18.3, r: 3 },
  { t: 'shelf2', x: 16, z: 16.4 }, { t: 'shelf2', x: 23, z: 16.4 },
  { t: 'desk', x: 13.2, z: 17.6, r: 1 },
  { t: 'readtable', x: 19.5, z: 16.9 },
  { t: 'chair', x: 18.7, z: 16.2, r: 0 }, { t: 'chair', x: 20.3, z: 17.6, r: 2 },
  { t: 'lectern', x: 17.2, z: 14.3, r: 0 },
  { t: 'sidetable', x: 25.5, z: 13.6 },
  { t: 'chandelier', x: 19.5, z: 16, y: 5.2 },
  // ---------- Galerie des portraits (étage)
  { t: 'slot', id: 'slot0', x: 15.5, z: 4.03, r: 0, y: 1.9 }, { t: 'slot', id: 'slot1', x: 17.5, z: 4.03, r: 0, y: 1.9 },
  { t: 'slot', id: 'slot2', x: 21.5, z: 4.03, r: 0, y: 1.9 }, { t: 'slot', id: 'slot3', x: 23.5, z: 4.03, r: 0, y: 1.9 },
  { t: 'niche', id: 'niche_galerie', x: 19.5, z: 4.0, r: 0, y: 1.35 },
  { t: 'bust', x: 17.3, z: 6.7 }, { t: 'bust', x: 21.7, z: 6.7 },
  { t: 'portraitEyes', id: 'portrait_yeux', x: 25.5, z: 6.97, r: 2, y: 2.0 },
  { t: 'portrait', x: 14, z: 6.97, r: 2, y: 2.0, p: 1 },
  { t: 'bench', x: 27.5, z: 6.8, r: 2 },
  { t: 'console', x: 29.6, z: 4.25, r: 0 },
  { t: 'carpet', x: 20.5, z: 5.5, w: 40, d: 3 },
  // ---------- Chambre de la Comtesse
  { t: 'bed', x: 5.5, z: 2.6, r: 0 },
  { t: 'nightstand', x: 4.3, z: 2.25, r: 0 },
  { t: 'safe', id: 'coffre', x: 2.2, z: 8.4, r: 1 },
  { t: 'dresser', x: 8.78, z: 9.0, r: 3 },
  { t: 'vanity', x: 5.2, z: 9.78, r: 2 },
  { t: 'rockingchair', x: 3.6, z: 6, r: 1 },
  { t: 'window', x: 2.02, z: 5, r: 1, y: 2.0 },
  { t: 'carpet', x: 5.5, z: 6, w: 7, d: 5 },
  // ---------- Aile est (brûlée)
  { t: 'debris', x: 34.3, z: 6.6, r: 1 }, { t: 'debris', x: 32.6, z: 11.2, r: 0 },
  { t: 'desk', id: 'bureau_brule', x: 34.8, z: 10.4, r: 3, burned: true },
  { t: 'window', x: 34.98, z: 8.8, r: 3, y: 1.8, broken: true },
  // ---------- Nursery
  { t: 'crib', x: 39.5, z: 5.8 },
  { t: 'fallenChandelier', x: 40.7, z: 7.0 },
  { t: 'toychest', id: 'coffre_jouets', x: 39.5, z: 2.25, r: 0 },
  { t: 'rockinghorse', id: 'cheval', x: 41.6, z: 3.5, r: 3 },
  { t: 'mantel', x: 42.78, z: 7.5, r: 3 },
  { t: 'drawing', x: 36.02, z: 3.2, r: 1, y: 1.4, p: 0 }, { t: 'drawing', x: 36.02, z: 8.2, r: 1, y: 1.2, p: 2 },
  { t: 'drawing', x: 38.5, z: 9.98, r: 2, y: 1.3, p: 1 },
  // ---------- Crypte
  { t: 'tomb', x: 3.5, z: 38.4, name: 'GASPARD' }, { t: 'tomb', x: 5.7, z: 38.4, name: 'EDMOND' },
  { t: 'tomb', x: 7.9, z: 38.4, name: 'ISAURE' }, { t: 'tomb', x: 10.1, z: 38.4, name: 'LUCIEN', small: true },
  { t: 'lever', id: 'lever0', x: 3.5, z: 37.05 }, { t: 'lever', id: 'lever1', x: 5.7, z: 37.05 },
  { t: 'lever', id: 'lever2', x: 7.9, z: 37.05 }, { t: 'lever', id: 'lever3', x: 10.1, z: 37.05 },
  { t: 'lectern', x: 12.5, z: 36.0, r: 3 },
  { t: 'pillar', x: 4.5, z: 40.3, h: 3.4, thin: true }, { t: 'pillar', x: 10.0, z: 40.3, h: 3.4, thin: true },
  // ---------- Ossuaire
  { t: 'smallAltar', x: 15.9, z: 40.75, r: 2 },
  { t: 'skulls', x: 14.08, z: 37.5, r: 1 }, { t: 'skulls', x: 17.92, z: 36.8, r: 3 }, { t: 'skulls', x: 17.92, z: 40.0, r: 3 },
  // ---------- Chapelle
  { t: 'altar', id: 'autel', x: 33.3, z: 35.5, r: 3 },
  { t: 'pew', x: 27.5, z: 33.2, r: 1 }, { t: 'pew', x: 29.5, z: 33.2, r: 1 }, { t: 'pew', x: 31.3, z: 33.2, r: 1 },
  { t: 'pew', x: 27.5, z: 37.8, r: 1 }, { t: 'pew', x: 29.5, z: 37.8, r: 1 }, { t: 'pew', x: 31.3, z: 37.8, r: 1 },
  { t: 'stained', x: 27.5, z: 39.97, r: 2, y: 4.2 }, { t: 'stained', x: 31, z: 39.97, r: 2, y: 4.2 },
  { t: 'stained', x: 28.5, z: 31.03, r: 0, y: 4.2 }, { t: 'stained', x: 32, z: 31.03, r: 0, y: 4.2 },
  { t: 'cross', x: 33.97, z: 35.5, r: 3, y: 3.6 },
  { t: 'carpet', x: 29.5, z: 35.5, w: 16, d: 2.2 },
  // ---------- Dehors
  { t: 'gate', x: 19.5, z: 34.95 },
];

// Sources de lumière fixes (bougies, lune…). y relatif au sol.
// kind : candle | sconce | moon | ember | lamp (le maillage est créé avec)
export const LIGHTS = [
  { x: 19.5, z: 25, y: 5.3, kind: 'none', color: 0xffa050, int: 9, range: 16 },
  { x: 15.05, z: 22.5, y: 2.3, kind: 'sconce', r: 1 }, { x: 23.95, z: 29.5, y: 2.3, kind: 'sconce', r: 3 },
  { x: 6.3, z: 26.9, y: 1.32, kind: 'candle' },
  { x: 4.4, z: 23.5, y: 2.4, kind: 'moon' },
  { x: 28.5, z: 27.5, y: 0.84, kind: 'candelabraSmall' },
  { x: 32.0, z: 21.4, y: 2.6, kind: 'lamp' },
  { x: 13.25, z: 17.2, y: 0.82, kind: 'candle' }, { x: 19.5, z: 16.9, y: 0.82, kind: 'candle' },
  { x: 13, z: 4.05, y: 2.5, kind: 'sconce', r: 0 }, { x: 16, z: 6.95, y: 2.5, kind: 'sconce', r: 2 },
  { x: 27.5, z: 4.05, y: 2.5, kind: 'sconce', r: 0 },
  { x: 4.3, z: 2.2, y: 0.62, kind: 'candle' }, { x: 5.6, z: 9.75, y: 0.8, kind: 'candle' },
  { x: 34.6, z: 8.8, y: 1.8, kind: 'moon' },
  { x: 39.5, z: 5.5, y: 3.2, kind: 'moon', int: 2.5 },
  { x: 40.7, z: 7.0, y: 0.25, kind: 'ember' },
  { x: 15.9, z: 40.75, y: 0.98, kind: 'candle' },
  { x: 33.25, z: 35.1, y: 1.1, kind: 'candle' }, { x: 33.25, z: 35.9, y: 1.1, kind: 'candle' },
  { x: 29.5, z: 39.4, y: 4.5, kind: 'moon', color: 0x8a6ab0, int: 3 },
  { x: 19.5, z: 34, y: 6, kind: 'moon', int: 12, range: 20 },
];
