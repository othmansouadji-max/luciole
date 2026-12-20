// Événements scénarisés : apparitions, portes qui claquent, jumpscares, fins
import * as THREE from 'three';
import { CELL } from './castle.js';
import { buildGhostModel } from './ghost.js';
import { LULLABY, MSG, ENDINGS } from './story.js';

const C = (v) => v * CELL;

export class Events {
  constructor(game) {
    this.game = game; this.world = game.world;
    this.timers = []; this.creakT = 20;
    // silhouette noire (galerie) et esprit de Lucien
    this.shadow = buildGhostModel(true); this.shadow.group.visible = false; game.scene.add(this.shadow.group);
    this.child = buildGhostModel(false); this.child.group.scale.setScalar(0.55); this.child.group.visible = false;
    this.child.mats.forEach(m => { if (m.isMeshStandardMaterial) { m.emissive = new THREE.Color(0xffd8a0); m.emissiveIntensity = 0.8; } });
    if (this.child.candle) this.child.candle.visible = false;
    game.scene.add(this.child.group);
  }
  get S() { return this.game.S; }
  done(id) { return this.S.events.includes(id); }
  mark(id) { if (!this.done(id)) this.S.events.push(id); }
  after(sec, fn) { this.timers.push({ t: sec, fn }); }

  update(dt) {
    const g = this.game, S = this.S, p = g.player.pos;
    for (const tm of this.timers.slice()) { tm.t -= dt; if (tm.t <= 0) { this.timers.splice(this.timers.indexOf(tm), 1); tm.fn(); } }
    const room = this.world.roomAt(p.x, p.z);
    if (room === 'b') S.flags.zone2 = true;
    if (room === 'e' || room === 'n') S.flags.zone3 = true;
    if (room === '3' || room === 'r') S.flags.zone4 = true;

    // porte du salon qui claque, après la clé de la bibliothèque
    if (!this.done('slam') && S.keys.includes('cle_biblio') && room === 'h') {
      this.mark('slam');
      const d = this.world.doors.A;
      if (d.open) { this.world.closeDoor(d); d.angle = 0; this.world.applyDoor(d); }
      g.audio.slam(new THREE.Vector3(d.wx, 1.2, d.wz), 0.9); g.player.shake = 0.7; g.boost(0.5);
    }
    // première apparition dans la bibliothèque
    if (!this.done('reveal') && room === 'b') { this.mark('reveal'); this.reveal(); }
    // ombre au bout de la galerie
    if (!this.done('shadow') && room === 'g') { this.mark('shadow'); S.flags.seenGalerie = true; this.showShadow(); }
    if (this.shadowOn) this.updateShadow(dt);
    // casseroles qui tombent dans la cuisine (attire la Veilleuse)
    if (!this.done('pots') && room === 'k' && g.ghost.active) {
      this.mark('pots');
      const pos = new THREE.Vector3(C(31.5), 1.2, C(19.3));
      this.after(0.6, () => { g.audio.clank(pos); g.audio.slam(pos, 0.3); g.ghost.hear(pos.x, pos.z, 30); g.ui.subtitle('(des casseroles tombent)', 2); });
    }
    // sortie par la grande porte → fin sombre
    if (S.flags.fleeing && room === 'x' && g.mode === 'play') { g.endGame('dark'); }

    // yeux des portraits qui suivent le joueur
    for (const id of ['portrait_comtesse', 'portrait_yeux']) {
      const P = this.world.propById[id]; if (!P) continue;
      const local = P.group.worldToLocal(g.camera.position.clone());
      const big = id === 'portrait_comtesse';
      P.parts.eyes.forEach((e, i) => {
        const bx = (i ? 1 : -1) * (big ? 0.105 : 0.052), by = big ? 0.48 : 0.24, amp = big ? 0.014 : 0.008;
        const n = local.clone().normalize();
        e.position.x = bx + THREE.MathUtils.clamp(n.x, -1, 1) * amp; e.position.y = by + THREE.MathUtils.clamp(n.y, -1, 1) * amp;
      });
    }

    // craquements lointains
    this.creakT -= dt;
    if (this.creakT <= 0) {
      this.creakT = 18 + Math.random() * 25;
      const a = Math.random() * Math.PI * 2, pos = new THREE.Vector3(p.x + Math.cos(a) * 9, p.y + 2, p.z + Math.sin(a) * 9);
      if (Math.random() < 0.7) g.audio.creak(pos, 0.07, 1.2); else g.audio.slam(pos, 0.12);
    }
  }

  // ---------- Bibliothèque : première apparition ----------
  reveal() {
    const g = this.game;
    g.flicker = 3.5; g.boost(0.35);
    const pos = new THREE.Vector3(C(19.5), 1, C(13.6));
    g.audio.whisper(pos, 1); g.ui.subtitle('Lucien… ? C\'est toi ?', 3);
    this.after(2.2, () => {
      const gh = g.ghost;
      gh.script = true; gh.setVisible(true); gh.place(C(19.5), C(13.4)); gh.yaw = 0;
      g.audio.stinger(0.55); g.flash = 0.25; g.player.shake = 0.4; g.boost(0.9);
      let t = 0;
      g.cine = (dt) => {
        t += dt; gh.pos.x -= dt * 1.6; gh.yaw = -Math.PI / 2;
        gh.pos.y = this.world.floorAt(gh.pos.x, gh.pos.z);
        const a = THREE.MathUtils.clamp(1 - (t - 1.8) / 0.6, 0, 1); gh.model.mats.forEach(m => { m.opacity = Math.min(m.opacity, a); });
        if (t > 2.4) { g.cine = null; gh.setVisible(false); gh.script = false; gh.model.mats.forEach(m => (m.opacity = 1)); this.afterReveal(); }
      };
    });
  }
  afterReveal() {
    const g = this.game; const S = this.S;
    S.flags.ghostRevealed = true;
    g.ghost.model.mats[0].opacity = 0.9; g.ghost.model.mats[3].opacity = 0.35;
    g.ui.toast('Quelque chose erre dans le château. Éteignez la lanterne [F], accroupissez-vous [Ctrl] et cachez-vous dans les armoires [E].', 7);
    this.after(14, () => { if (!g.ghost.active && !S.flags.ending) g.ghost.activate(C(8.5), C(24), 'patrol'); });
  }

  // ---------- Galerie : silhouette ----------
  showShadow() {
    const s = this.shadow.group; s.visible = true;
    const x = C(30.3), z = C(5.5); s.position.set(x, 4, z); s.rotation.y = -Math.PI / 2;
    this.shadowOn = true; this.shadowT = 0; this.game.boost(0.3);
  }
  updateShadow(dt) {
    const g = this.game; this.shadowT += dt;
    const s = this.shadow.group, cam = g.camera;
    const to = s.position.clone().setY(s.position.y + 1.5).sub(cam.position);
    const d = to.length(); const dir = new THREE.Vector3(); cam.getWorldDirection(dir);
    const look = dir.dot(to.normalize()) > 0.93;
    if (look) this.lookT = (this.lookT || 0) + dt;
    if (d < 16 || this.lookT > 1.1 || this.shadowT > 9) {
      this.shadowOn = false; s.visible = false;
      if (look) { g.audio.whisper(s.position, 0.6); g.boost(0.4); }
    }
  }

  onDoorOpened(d) {
    const g = this.game;
    if (d.ch === 'F' && !this.done('tinkle')) {
      this.mark('tinkle');
      this.after(1.5, () => g.audio.musicBox(LULLABY[0], 1.2, new THREE.Vector3(C(39.5), 5, C(5.8)), -0.4, 0.35));
    }
  }
  onKey(k) {}

  // ---------- Nursery : jumpscare ----------
  onNote(i) {
    const g = this.game;
    if (i === 2 && !this.done('nursery')) {
      this.mark('nursery');
      const horse = this.world.propById.cheval;
      let t = 0;
      g.audio.musicBox(LULLABY[2], 1.0, new THREE.Vector3(C(39.5), 5, C(5.8)), -0.6, 0.25);
      g.boost(0.6); g.flicker = 3;
      g.ui.subtitle('… Lucien ?', 2);
      g.cine = (dt) => {
        t += dt;
        if (horse) horse.parts.body.rotation.x = Math.sin(t * 4) * 0.25 * Math.max(0, 1 - t / 6);
        if (t > 2.4 && !this.faceShown) {
          this.faceShown = true;
          const gh = g.ghost; gh.script = true; gh.setVisible(true);
          const dir = new THREE.Vector3(); g.camera.getWorldDirection(dir); dir.y = 0; dir.normalize();
          gh.pos.set(g.camera.position.x + dir.x * 0.9, g.camera.position.y - 2.0, g.camera.position.z + dir.z * 0.9);
          gh.yaw = Math.atan2(-dir.x, -dir.z);
          if (!g.settings.reduceFx) { g.flash = 0.5; }
          g.audio.stinger(1); g.player.shake = 1.2; g.boost(1);
        }
        if (t > 3.1 && this.faceShown) {
          g.cine = null; this.faceShown = false;
          if (horse) horse.parts.body.rotation.x = 0;
          const gh = g.ghost; gh.script = false;
          gh.activate(C(29), C(5.5), 'patrol'); gh.goInvestigate(g.player.pos.x, g.player.pos.z);
          this.S.flags.zone3 = true;
        }
      };
    }
  }

  // ---------- Crypte : la grille s'ouvre, cri ----------
  grilleOpened() {
    const g = this.game, d = this.world.doors.J;
    g.ui.toast(MSG.leverDone, 4); g.audio.door(d, 'grate'); this.world.openDoor(d, 0, 0);
    if (this.done('scream')) return; this.mark('scream');
    g.boost(0.6); g.flicker = 2;
    this.after(1.8, () => {
      const pos = new THREE.Vector3(C(6.5), -2.5, C(34.5));
      g.audio.scream(pos); g.audio.stinger(0.7); g.player.shake = 0.8; g.boost(1);
      g.ui.subtitle('VOLEUR ! RENDS-LE-MOI !', 3);
      const gh = g.ghost; gh.activate(C(6.5), C(34.6), 'chase'); gh.lastSeen.copy(g.player.pos); gh.detect = 1.2;
      g.onChaseStart();
    });
  }

  // ---------- Chapelle : boîte à musique et choix final ----------
  altar() {
    const g = this.game, S = this.S;
    if (S.notes.length < 4) return g.ui.toast(MSG.boxNeedNotes(S.notes.length));
    if (!S.flags.boxAssembled) {
      S.flags.boxAssembled = true; S.flags.porte_descellee = true;
      this.applyBox(); g.audio.chime(); g.ui.toast(MSG.boxAssembled, 5);
      if (this.world.frontWax) this.world.frontWax.visible = false;
      g.saveGame();
      // la Veilleuse arrive et attend à l'entrée de la chapelle
      const gh = g.ghost; gh.script = true; gh.setVisible(true); gh.active = true; gh.state = 'idle';
      gh.place(C(21), C(38.5)); g.onChaseEnd();
      let t = 0;
      g.cine = (dt) => {
        t += dt; gh.pos.x = Math.min(C(25.6), gh.pos.x + dt * 1.2); gh.pos.y = this.world.floorAt(gh.pos.x, gh.pos.z); gh.yaw = Math.PI / 2;
        if (t > 4.5) { g.cine = null; g.ui.subtitle('… Lucien ?', 3); this.after(1.5, () => this.choice()); }
      };
      g.audio.lament(new THREE.Vector3(C(23), 0, C(38.5)), 0.08);
      return;
    }
    if (!S.flags.fleeing) this.choice();
  }
  applyBox() {
    const A = this.world.propById.autel; if (!A) return;
    A.parts.pieces.forEach((pc, i) => (pc.visible = this.S.flags.boxAssembled || this.S.notes.includes(i)));
  }
  choice() {
    const g = this.game;
    g.ui.choice('La Veilleuse attend sur le seuil, immobile. La boîte à musique est complète.', [
      'Remonter la boîte et jouer la berceuse',
      'Emporter la boîte et fuir par la grande porte',
      'Pas encore…',
    ]).then(i => {
      if (i === 0) this.playLullaby();
      else if (i === 1) this.flee();
    });
  }
  playLullaby() {
    const g = this.game, S = this.S; S.flags.ending = true;
    const gh = g.ghost; gh.script = true; gh.setVisible(true); gh.active = true;
    if (gh.pos.distanceTo(new THREE.Vector3(C(25.6), 0, C(38.5))) > 6) gh.place(C(25.6), C(38.5)); // elle revient au seuil
    const all = LULLABY.flat();
    const dur = g.audio.musicBox(all, 1.25, null, 0, 0.25) || 14;
    const lc = this.child.group; lc.visible = true;
    lc.position.set(C(31.8), 0, C(35.5)); lc.rotation.y = -Math.PI / 2;
    this.child.mats.forEach(m => (m.opacity = 0));
    let t = 0;
    g.cine = (dt) => {
      t += dt;
      const a = THREE.MathUtils.clamp((t - 2) / 2, 0, 1) * THREE.MathUtils.clamp(1 - (t - dur + 1) / 3, 0, 1);
      this.child.mats.forEach((m, i) => (m.opacity = a * (i === 3 ? 0.3 : 0.9)));
      lc.position.y = 0.1 + Math.sin(t * 2) * 0.04;
      if (t > 4) { // elle s'approche de son fils
        const tx = C(30.6), dx = tx - gh.pos.x; gh.pos.x += Math.sign(dx) * Math.min(Math.abs(dx), dt * 0.9);
        gh.pos.z += (C(35.5) - gh.pos.z) * Math.min(1, dt * 0.8); gh.pos.y = 0; gh.yaw = Math.PI / 2;
      }
      const ga = THREE.MathUtils.clamp(1 - (t - dur + 1) / 3, 0, 1);
      gh.model.mats.forEach((m, i) => (m.opacity = ga * [0.9, 1, 0.95, 0.35, 1][i]));
      g.whiteout = THREE.MathUtils.clamp((t - dur) / 2.5, 0, 1);
      if (t > dur + 2.8) { g.cine = null; g.endGame(S.docs.length >= 8 ? 'secret' : 'good'); }
    };
  }
  flee() {
    const g = this.game, S = this.S;
    S.flags.fleeing = true; S.flags.porte_descellee = true;
    const A = this.world.propById.autel; if (A) A.parts.musicBox.visible = false;
    g.ui.toast('Vous emportez la boîte. Derrière vous, un sanglot devient un cri.', 5);
    g.audio.scream(g.ghost.pos);
    const gh = g.ghost; gh.script = false; gh.follow = true; gh.allowOutside = true; gh.active = true;
    gh.state = 'chase'; gh.detect = 1.2; gh.lastSeen.copy(g.player.pos); g.onChaseStart();
  }
}

export { ENDINGS };
