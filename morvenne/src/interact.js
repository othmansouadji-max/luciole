// Interactions : portes, objets, documents, cachettes, sauvegardes, énigmes
import * as THREE from 'three';
import { DOCS, READS, NOTES, KEYS, PUZZLES, MSG, LULLABY } from './story.js';
import { CELL } from './castle.js';
import { portraitPuzzleTex } from './props.js';

const INTERACTIVE_PROPS = new Set(['console_hall', 'buffet_sam', 'coffre', 'coffre_jouets', 'slot0', 'slot1', 'slot2', 'slot3', 'niche_galerie', 'lever0', 'lever1', 'lever2', 'lever3', 'autel']);

export class Interactions {
  constructor(game) {
    this.game = game; this.world = game.world;
    this.ray = new THREE.Raycaster(); this.ray.far = 2.7;
    this.targets = [];
    const w = this.world;
    for (const d of Object.values(w.doors)) this.targets.push(d.panel);
    for (const it of Object.values(w.items)) this.targets.push(it.group);
    for (const h of w.hides) this.targets.push(h.group);
    for (const s of w.savepoints) this.targets.push(s.group);
    for (const id of INTERACTIVE_PROPS) if (w.propById[id]) this.targets.push(w.propById[id].group);
    this.selected = -1; // portrait décroché
  }
  get S() { return this.game.S; }

  // Objet visé au centre de l'écran
  find(camera) {
    this.ray.setFromCamera(new THREE.Vector2(0, 0), camera);
    const hits = this.ray.intersectObjects(this.targets, true);
    for (const h of hits) {
      if (!h.object.visible) continue;
      let o = h.object, ud = null;
      while (o) { if (o.userData.door || o.userData.item || o.userData.hide || o.userData.save || o.userData.prop) { ud = o.userData; break; } o = o.parent; }
      if (!ud) continue;
      if (ud.item && (ud.item.taken || !ud.item.group.visible)) continue;
      if (ud.prop && !this.propUsable(ud.prop)) continue;
      // un mur entre la caméra et l'objet ?
      const p = camera.position;
      if (!this.world.los(p.x, p.z, h.point.x - (h.point.x - p.x) * 0.05, h.point.z - (h.point.z - p.z) * 0.05, true)) continue;
      return ud;
    }
    return null;
  }
  propUsable(id) {
    const S = this.S;
    if ((id === 'console_hall' || id === 'buffet_sam' || id === 'coffre_jouets') && S.opened.includes(id)) return false;
    if (id === 'coffre' && S.flags.safeOpen) return false;
    if (id.startsWith('slot') && S.flags.portraitsSolved) return false;
    if (id === 'niche_galerie' && S.flags.portraitsSolved) return false;
    if (id.startsWith('lever') && S.flags.grille_ouverte) return false;
    return true;
  }

  // Texte de l'invite
  label(t) {
    const S = this.S;
    if (t.door) {
      const d = t.door;
      if (d.def.grate) return 'Examiner la grille';
      return (d.open ? 'Fermer' : 'Ouvrir') + ' — ' + d.def.name.toLowerCase();
    }
    if (t.item) {
      const it = t.item.def;
      if (it.kind === 'key') return 'Ramasser : ' + KEYS[it.key];
      if (it.kind === 'oil') return 'Ramasser : fiole d\'huile';
      if (it.kind === 'note') return 'Ramasser : ' + NOTES[it.note].name;
      if (it.kind === 'doc') return 'Lire : ' + DOCS[it.doc].title;
      return 'Lire : ' + READS[it.read].title;
    }
    if (t.hide) return t.hide.def.kind === 'wardrobe' ? 'Se cacher dans l\'armoire' : 'Se cacher dans la malle';
    if (t.save) return t.save.lit ? 'Sauvegarder — ' + t.save.def.label : 'Allumer — ' + t.save.def.label;
    const id = t.prop;
    if (id === 'console_hall' || id === 'buffet_sam') return 'Ouvrir le tiroir';
    if (id === 'coffre') return 'Composer le code du coffre';
    if (id === 'coffre_jouets') return 'Ouvrir le coffre à jouets';
    if (id.startsWith('slot')) return this.selected < 0 ? 'Décrocher le portrait' : (this.selected === +id[4] ? 'Raccrocher le portrait' : 'Échanger les portraits');
    if (id === 'niche_galerie') return 'Examiner la plaque';
    if (id.startsWith('lever')) return 'Actionner le levier — ' + PUZZLES.levers.names[+id[5]];
    if (id === 'autel') return S.flags.boxAssembled ? 'La boîte à musique' : 'Examiner la boîte à musique';
    return '';
  }

  use(t) {
    if (t.door) return this.useDoor(t.door);
    if (t.item) return this.useItem(t.item);
    if (t.hide) return this.game.enterHide(t.hide);
    if (t.save) return this.useSave(t.save);
    if (t.prop) return this.useProp(t.prop);
  }

  // ---------- Portes ----------
  useDoor(d) {
    const g = this.game, S = this.S, p = g.player.pos, audio = g.audio;
    const pos = new THREE.Vector3(d.wx, d.cell.floor + 1.2, d.wz);
    if (d.def.sealed && !S.flags[d.def.sealed]) {
      audio.rattle(pos);
      if (d.def.grate) { S.flags.seenGrille = true; return g.read(READS.grille.title, READS.grille.text); }
      return g.ui.toast(d.def.front ? MSG.sealedFront : MSG.locked);
    }
    if (d.locked) {
      const k = d.def.lock;
      if (!S.keys.includes(k)) { audio.rattle(pos); return g.ui.toast(MSG.lockedKey(KEYS[k])); }
      d.locked = false; audio.click(); g.ui.toast(MSG.unlocked(KEYS[k]));
    }
    if (d.def.oneWay && !d.unlockedOneWay) {
      const side = { n: p.z < d.wz, s: p.z > d.wz, e: p.x > d.wx, w: p.x < d.wx }[d.def.oneWay];
      if (!side) { audio.rattle(pos); return g.ui.toast(d.ch === 'K' ? MSG.sealedChapel : MSG.oneWay); }
      d.unlockedOneWay = true; audio.click(); g.ui.toast(MSG.oneWayOpen);
    }
    if (d.open) {
      // pas de fermeture si le joueur est dans l'embrasure
      const s = this.world.doorSlab(d), r = 0.4;
      if (p.x > s.x0 - r && p.x < s.x1 + r && p.z > s.z0 - r && p.z < s.z1 + r) return;
      this.world.closeDoor(d); audio.door(d, 'creak');
    } else {
      this.world.openDoor(d, p.x, p.z); audio.door(d, d.def.grate ? 'grate' : 'creak');
      if (d.def.burned && !S.flags.burnedOpen) { S.flags.burnedOpen = true; g.ui.toast(MSG.burned); }
      g.events.onDoorOpened(d);
    }
    g.player.noise(d.def.heavy ? 9 : 6);
  }

  // ---------- Objets ----------
  take(item) {
    item.taken = true; item.group.visible = false;
    if (!this.S.taken.includes(item.def.id)) this.S.taken.push(item.def.id);
  }
  useItem(item) {
    const g = this.game, S = this.S, it = item.def;
    if (it.kind === 'key') {
      this.take(item); S.keys.push(it.key); g.audio.chime(); g.ui.toast(MSG.noteFound(KEYS[it.key]));
      g.events.onKey(it.key);
    } else if (it.kind === 'oil') {
      if (g.player.oil > 0.97) return g.ui.toast(MSG.oilFull);
      this.take(item); g.player.oil = Math.min(1, g.player.oil + g.diff.oilFlask); g.audio.oil(); g.ui.toast(MSG.oil);
    } else if (it.kind === 'note') {
      this.take(item); S.notes.push(it.note); S.flags.notesObjective = true;
      g.audio.musicBox(LULLABY[it.note], 1.5);
      g.ui.toast(MSG.noteFound(NOTES[it.note].name), 4);
      if (S.notes.length >= 4) setTimeout(() => g.ui.toast(MSG.allNotes, 5), 2500);
      g.events.onNote(it.note);
    } else if (it.kind === 'doc') {
      this.take(item); if (!S.docs.includes(it.doc)) S.docs.push(it.doc);
      g.audio.paper(); g.ui.toast(`Document trouvé (${S.docs.length}/8)`);
      const d = DOCS[it.doc]; g.read(d.title, d.text, d.drawing);
    } else if (it.kind === 'read') {
      g.audio.paper();
      if (it.read === 'partition') S.flags.notesObjective = true;
      g.read(READS[it.read].title, READS[it.read].text);
    }
  }

  // ---------- Sauvegarde ----------
  useSave(sp) {
    const g = this.game;
    const first = !sp.lit;
    if (first) { this.world.setSaveLit(sp, true); g.audio.ignite(); if (!this.S.lit.includes(sp.def.id)) this.S.lit.push(sp.def.id); }
    this.S.checkpoint = sp.def.id;
    g.saveGame();
    g.ui.toast(first ? MSG.saved : MSG.savedAgain);
  }

  // ---------- Meubles et énigmes ----------
  reveal(containerId) {
    for (const it of Object.values(this.world.items)) if (it.def.inside === containerId && !it.taken) it.group.visible = true;
  }
  openContainer(id, instant = false) {
    const p = this.world.propById[id]; if (!p) return;
    const S = this.S; if (!S.opened.includes(id)) S.opened.push(id);
    const g = this.game;
    if (p.parts.drawer) { const dr = p.parts.drawer, z0 = dr.position.z; g.anim(instant ? 0 : 0.4, k => (dr.position.z = z0 + 0.3 * k)); }
    if (p.parts.lid) g.anim(instant ? 0 : 0.6, k => (p.parts.lid.rotation.x = -1.6 * k));
    if (p.parts.door) g.anim(instant ? 0 : 0.8, k => (p.parts.door.rotation.y = -1.9 * k));
    if (p.parts.panel) g.anim(instant ? 0 : 1.5, k => (p.parts.panel.position.y = 0.95 * k));
    this.reveal(id);
  }
  useProp(id) {
    const g = this.game, S = this.S, P = this.world.propById[id];
    const pos = new THREE.Vector3(); P.group.getWorldPosition(pos);
    if (id === 'console_hall' || id === 'buffet_sam' || id === 'coffre_jouets') {
      g.audio.drawer(pos); this.openContainer(id); g.player.noise(3);
      if (id === 'coffre_jouets') g.audio.creak(pos, 0.1, 0.9);
      return;
    }
    if (id === 'coffre') {
      S.flags.seenSafe = true;
      return g.ui.safe(PUZZLES.safeCode.length).then(code => {
        if (code === null) return;
        if (code === PUZZLES.safeCode) {
          S.flags.safeOpen = true; g.audio.clank(pos); this.openContainer('coffre'); g.ui.toast(MSG.safeOpen);
        } else { g.audio.rattle(pos); g.ui.toast(MSG.safeWrong); }
      });
    }
    if (id.startsWith('slot')) return this.useSlot(+id[4]);
    if (id === 'niche_galerie') return g.read(READS.lignee.title, READS.lignee.text);
    if (id.startsWith('lever')) return this.useLever(+id[5]);
    if (id === 'autel') return g.events.altar();
  }

  // Galerie : décrocher / échanger des portraits
  useSlot(i) {
    const g = this.game, S = this.S;
    const P = (k) => this.world.propById['slot' + k];
    if (this.selected < 0) {
      this.selected = i; P(i).parts.canvas.material.emissive = new THREE.Color(0x553311);
      g.audio.drawer(P(i).group.position); g.ui.toast(MSG.portraitPick);
      return;
    }
    const a = this.selected; this.selected = -1;
    P(a).parts.canvas.material.emissive = new THREE.Color(0x000000);
    if (a !== i) { const t = S.portraits[a]; S.portraits[a] = S.portraits[i]; S.portraits[i] = t; }
    this.applyPortraits(); g.audio.drawer(P(i).group.position);
    if (S.portraits.join() === PUZZLES.portraits.order.join()) {
      S.flags.portraitsSolved = true;
      setTimeout(() => { g.audio.clank(P(1).group.position); this.openContainer('niche_galerie'); g.ui.toast(MSG.portraitDone, 4); g.player.noise(10); }, 600);
    }
  }
  applyPortraits() {
    this.S.portraits.forEach((key, i) => {
      const c = this.world.propById['slot' + i].parts.canvas;
      c.material.map = portraitPuzzleTex(key); c.material.needsUpdate = true;
    });
  }

  // Crypte : leviers et cierges
  useLever(i) {
    const g = this.game, S = this.S;
    S.levers[i] = !S.levers[i]; S.flags.seenGrille = true;
    const P = this.world.propById['lever' + i];
    g.audio.clank(P.group.position); g.player.noise(9);
    this.applyLevers(false, i);
    if (S.levers.every((v, k) => v === PUZZLES.levers.solution[k])) {
      S.flags.grille_ouverte = true;
      setTimeout(() => g.events.grilleOpened(), 500);
    }
  }
  applyLevers(instant = true, only = -1) {
    this.S.levers.forEach((on, i) => {
      if (only >= 0 && i !== only) return;
      const P = this.world.propById['lever' + i];
      const target = on ? -0.6 : 0.6, h = P.parts.handle, from = h.rotation.x;
      this.game.anim(instant ? 0 : 0.3, k => (h.rotation.x = from + (target - from) * k));
      P.parts.flame.visible = on; P.light.active = on;
    });
  }
}
