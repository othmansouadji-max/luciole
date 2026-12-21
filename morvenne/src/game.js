// Boucle principale : rendu, état de la partie, peur, sauvegarde, fins
import * as THREE from 'three';
import { World } from './world.js';
import { Player } from './player.js';
import { Ghost } from './ghost.js';
import { Interactions } from './interact.js';
import { Events } from './events.js';
import { Post } from './post.js';
import { DIFFICULTY } from './config.js';
import { CELL, START, PATROL } from './castle.js';
import { MSG, WHISPERS, ENDINGS, SECRET_LETTER, PUZZLES } from './story.js';
import { writeSave, clearSave, freshState } from './save.js';

export class Game {
  constructor(canvas, settings, ui, input, audio) {
    this.settings = settings; this.ui = ui; this.input = input; this.audio = audio; this.msg = MSG;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color(0x020203);
    this.scene.fog = new THREE.FogExp2(0x030405, 0.06);
    this.camera = new THREE.PerspectiveCamera(72, 1, 0.05, 80); this.scene.add(this.camera);
    this.hemi = new THREE.HemisphereLight(0x3a4458, 0x140e0a, 0.5); this.scene.add(this.hemi);
    this.post = new Post(r, this.scene, this.camera);
    this.world = new World(this.scene);
    this.S = freshState(settings.difficulty, PUZZLES);
    this.player = new Player(this);
    this.ghost = new Ghost(this);
    this.interact = new Interactions(this);
    this.events = new Events(this);
    this.mode = 'menu'; this.time = 0; this.fear = 0; this.fearBoost = 0; this.flicker = 0; this.flash = 0; this.whiteout = 0;
    this.anims = []; this.cine = null; this.target = null; this.caughtT = 0;
    this.coop = null; // partie en coopération (voir coop.js)
    this.resize(); addEventListener('resize', () => this.resize());
    input.onLockChange = (locked) => this.onLock(locked);
    this.applySettings();
    this.last = performance.now();
    this.renderer.setAnimationLoop(() => this.frame());
  }
  get diff() { return DIFFICULTY[this.S.difficulty] || DIFFICULTY.normal; }

  resize() {
    const w = innerWidth, h = innerHeight;
    this.renderer.setSize(w, h, false); this.post.setSize(w, h);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
  }
  applySettings() {
    const s = this.settings;
    this.renderer.toneMappingExposure = 1.15 * s.brightness;
    this.hemi.intensity = 0.45 * s.brightness;
    this.post.u.reduce.value = s.reduceFx ? 1 : 0;
    this.audio.setVolume(s.volume); this.audio.reduce = s.reduceFx;
  }

  // ------------------------------------------------------------------
  //  Démarrage
  // ------------------------------------------------------------------
  startNew(difficulty) {
    this.S = freshState(difficulty, PUZZLES);
    this.player.oil = this.diff.oilStart;
    this.applyState();
    this.player.spawn(START.x * CELL, START.z * CELL, START.yaw);
    this.mode = 'play';
    this.audio.slam(new THREE.Vector3(19.5 * CELL, 1.2, 32 * CELL), 0.8);
    setTimeout(() => this.ui.toast(MSG.sealedFront, 4), 1200);
    setTimeout(() => this.ui.toast(`[${this.ui.keyLabel('journal')}] journal · [${this.ui.keyLabel('lantern')}] lanterne · [${this.ui.keyLabel('interact')}] interagir`, 5), 4500);
    this.saveGame();
  }
  // Coopération : même départ pour tous, sans sauvegarde locale ; 'wait' pendant le prologue
  startCoop(difficulty) {
    this.startNew(difficulty);
    const k = this.coop.slot, ox = [0, 1, -1, 0][k] * 0.8, oz = [0, 0, 0, 1][k] * 0.8;
    this.player.spawn(START.x * CELL + ox, START.z * CELL + oz, START.yaw);
    this.mode = 'wait';
  }
  // Joueurs que la Veilleuse peut percevoir
  targets() {
    const out = [];
    if (this.mode === 'play' && !this.player.away) out.push(this.player);
    if (this.coop) for (const r of this.coop.remotes.values()) if (r.ready && !r.away) out.push(r);
    return out;
  }
  startFromSave(data) {
    this.S = Object.assign(freshState(data.difficulty, PUZZLES), data);
    this.player.oil = data.oil ?? 1;
    this.applyState();
    this.respawn();
    this.mode = 'play';
    if (this.S.flags.ghostRevealed) this.ghostFar(6);
  }
  // Réapplique l'état sauvegardé au monde
  applyState() {
    const S = this.S, w = this.world;
    for (const id of S.taken) { const it = w.items[id]; if (it) { it.taken = true; it.group.visible = false; } }
    for (const id of [...S.opened]) this.interact.openContainer(id, true);
    for (const [ch, st] of Object.entries(S.doors)) {
      const d = w.doors[ch]; if (!d) continue;
      d.locked = st.locked; d.unlockedOneWay = st.unlockedOneWay;
      if (st.open) w.openDoor(d, d.wx + 1, d.wz + 1); else w.closeDoor(d);
      d.angle = d.target; w.applyDoor(d);
    }
    for (const sp of w.savepoints) w.setSaveLit(sp, S.lit.includes(sp.def.id));
    this.interact.applyPortraits(); this.interact.applyLevers(true);
    this.events.applyBox();
    if (S.flags.porte_descellee && w.frontWax) w.frontWax.visible = false;
  }
  respawn() {
    const sp = this.world.savepoints.find(s => s.def.id === this.S.checkpoint) || this.world.savepoints[0];
    this.player.spawn(sp.respawn.x, sp.respawn.z, sp.respawnYaw);
  }
  // Place la Veilleuse loin du joueur, après un délai
  ghostFar(cool = 10) {
    if (this.coop && !this.coop.isHost) return; // c'est l'hôte qui la dirige
    const ps = [this.player.pos]; if (this.coop) for (const r of this.coop.remotes.values()) if (r.ready) ps.push(r.pos);
    let best = PATROL[1][0], bd = -1;
    const zones = [1, 2, 3, 4].filter(z => z === 1 || this.S.flags['zone' + z]);
    for (const z of zones) for (const q of PATROL[z]) {
      let d = 1e9; for (const p of ps) d = Math.min(d, Math.hypot(q[0] * CELL - p.x, q[1] * CELL - p.z));
      if (d > bd && d < 60) { bd = d; best = q; }
    }
    this.ghost.activate(best[0] * CELL, best[1] * CELL, 'patrol'); this.ghost.cooldown = cool;
  }
  saveGame() {
    const S = this.S; S.oil = this.player.oil;
    S.doors = {};
    for (const [ch, d] of Object.entries(this.world.doors)) S.doors[ch] = { open: d.open, locked: d.locked, unlockedOneWay: d.unlockedOneWay };
    if (!this.coop) writeSave(S); // la partie en ligne n'écrase pas la sauvegarde solo
  }

  // ------------------------------------------------------------------
  //  Événements de jeu
  // ------------------------------------------------------------------
  anim(dur, f) { if (dur <= 0) { f(1); return; } this.anims.push({ t: 0, dur, f }); }
  boost(v) { this.fearBoost = Math.max(this.fearBoost, v); }
  read(title, text, drawing) { return this.ui.read(title, text, drawing); }
  onChaseStart() { this.boost(0.8); }
  onChaseEnd() {}
  onGasp() {
    const h = this.player.hidden; const g = this.ghost;
    if (g.active && h && g.pos.distanceTo(h.group.position) < 7) g.goInspect(h);
    else if (h) g.hear(h.group.position.x, h.group.position.z, 9);
  }
  enterHide(h) {
    if (this.ghost.state === 'inspect' && this.ghost.inspect === h) return;
    if (this.coop && this.coop.hideTaken(h)) return this.ui.toast('Quelqu\'un s\'y cache déjà.', 2);
    this.openHideAnim(h);
    this.audio.creak(h.group.position, 0.06, 0.5); this.player.noise(2);
    setTimeout(() => { if (this.player.hidden === h) h.group.visible = false; }, 350);
    this.player.enterHide(h);
    if (this.player.hiddenSeen) this.ui.toast(MSG.ghostSaw);
  }
  exitHide() {
    const h = this.player.hidden; h.group.visible = true;
    this.openHideAnim(h); this.audio.creak(h.group.position, 0.06, 0.5); this.player.noise(2);
    this.player.exitHide();
  }
  openHideAnim(h) {
    if (h.parts.doors) h.parts.doors.forEach((d, i) => this.anim(0.7, k => (d.rotation.y = (i ? -1 : 1) * Math.sin(k * Math.PI) * 1.3)));
    if (h.parts.lid) this.anim(0.7, k => (h.parts.lid.rotation.x = -Math.sin(k * Math.PI) * 1.1));
  }
  onCaught(hide) {
    if (this.mode !== 'play') return;
    if (this.S.flags.fleeing) return this.endGame('dark');
    this.mode = 'caught'; this.caughtT = 0;
    if (hide) { hide.group.visible = true; this.openHideAnim(hide); this.player.exitHide(); }
    this.audio.catchHit(); this.player.shake = 1.5;
    if (!this.settings.reduceFx) this.flash = 0.35;
    const g = this.ghost; g.script = true;
    // visage tout près
    const dir = new THREE.Vector3(); this.camera.getWorldDirection(dir); dir.y = 0; dir.normalize();
    g.pos.set(this.camera.position.x + dir.x * 0.75, this.camera.position.y - 2.0, this.camera.position.z + dir.z * 0.75);
    g.yaw = Math.atan2(-dir.x, -dir.z);
    const line = WHISPERS.catch[Math.floor(Math.random() * WHISPERS.catch.length)];
    document.getElementById('caughtText').textContent = line;
  }
  updateCaught(dt) {
    this.caughtT += dt; const t = this.caughtT;
    const fade = document.getElementById('fade'), txt = document.getElementById('caughtText');
    fade.style.opacity = THREE.MathUtils.clamp((t - 0.35) / 0.5, 0, 1) * (t < 3.2 ? 1 : Math.max(0, 1 - (t - 3.2)));
    txt.style.opacity = t > 0.9 && t < 3.0 ? 1 : 0;
    if (t > 2.6 && !this.respawned) {
      this.respawned = true;
      this.player.oil = Math.max(0.1, this.player.oil - this.diff.catchPenalty);
      this.respawn(); this.player.lanternOn = true;
      this.ghost.script = false; this.ghostFar(12); this.fear = 0; this.fearBoost = 0;
      this.ui.toast(`${MSG.caught} Vous reprenez près du dernier feu. (−${Math.round(this.diff.catchPenalty * 100)} % d'huile)`, 4);
    }
    if (t > 4.2) { this.mode = 'play'; this.respawned = false; fade.style.opacity = 0; }
  }
  endGame(kind, fromNet = false) {
    if (this.mode === 'end') return;
    if (this.coop && !fromNet) this.coop.send({ t: 'end', kind });
    this.mode = 'end'; this.S.flags.ending = true; if (!this.coop) clearSave();
    const fade = document.getElementById('fade');
    fade.style.transition = 'opacity 2.5s'; fade.style.opacity = 1;
    if (kind === 'dark') { this.audio.stinger(0.6); this.ghost.deactivate(); }
    setTimeout(() => {
      this.input.unlock();
      const E = ENDINGS[kind];
      document.getElementById('endTitle').textContent = E.title;
      document.getElementById('endText').textContent = kind === 'secret' ? ENDINGS.good.text + '\n\n' + E.text : E.text;
      const letter = document.getElementById('letter');
      if (kind === 'secret') { letter.style.display = 'block'; letter.innerHTML = ''; const h = document.createElement('h3'); h.textContent = SECRET_LETTER.title; letter.append(h, document.createTextNode(SECRET_LETTER.text)); }
      else letter.style.display = 'none';
      const m = Math.floor(this.S.time / 60), s = Math.floor(this.S.time % 60);
      document.getElementById('endStats').innerHTML = `Temps : ${m} min ${String(s).padStart(2, '0')} s · Documents trouvés : ${this.S.docs.length}/8<br>Fin obtenue : ${E.title} · Difficulté : ${this.diff.label}`;
      this.ui.hideAll(); document.getElementById('hud').classList.remove('on');
      this.ui.show('end'); fade.style.transition = 'opacity 0.2s'; fade.style.opacity = 0;
      document.getElementById('white').style.opacity = 0;
    }, kind === 'dark' ? 2600 : 1500);
  }

  onLock(locked) {
    if (this.mode === 'play' || this.mode === 'caught') {
      if (!locked && !this.ui.modal) { this.paused = true; this.ui.show('pause'); }
      if (locked) { this.paused = false; this.ui.hide('pause'); this.ui.hide('resume'); }
    }
  }

  // ------------------------------------------------------------------
  //  Boucle
  // ------------------------------------------------------------------
  frame() {
    const now = performance.now(); const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now;
    const playing = (this.mode === 'play' || this.mode === 'caught') && !this.paused && !this.ui.modal;
    this.player.away = !playing;
    if (playing) this.update(dt);
    else if (this.coop && (this.mode === 'play' || this.mode === 'caught' || this.mode === 'wait')) this.updateAway(dt);
    if (this.coop) this.coop.update(dt);
    // animations d'objets
    for (const a of this.anims.slice()) { a.t += dt; const k = Math.min(1, a.t / a.dur); a.f(k); if (k >= 1) this.anims.splice(this.anims.indexOf(a), 1); }
    // portes
    for (const d of Object.values(this.world.doors)) if (d.angle !== d.target) {
      const sp = d.def.grate ? 1.2 : 3.5; const diff = d.target - d.angle;
      d.angle += Math.sign(diff) * Math.min(Math.abs(diff), dt * sp); this.world.applyDoor(d);
    }
    // post-traitement et son
    const u = this.post.u;
    u.fear.value = this.fear; u.cold.value = this.fear * 0.9; u.flash.value = this.flash; u.hidden.value = this.player.hidden ? 1 : 0;
    this.flash = Math.max(0, this.flash - dt * 2);
    document.getElementById('white').style.opacity = this.whiteout;
    const camDir = new THREE.Vector3(); this.camera.getWorldDirection(camDir);
    const g = this.ghost;
    this.audio.update(dt, {
      camPos: this.camera.position, camDir, paused: !playing && this.mode !== 'end' ? true : this.mode === 'end',
      fear: this.fear, tension: Math.max(this.fear, g.active && (g.state === 'search' || g.state === 'investigate') ? 0.45 : 0),
      chase: g.active && g.state === 'chase' ? 1 : 0, exertion: this.player.sprinting ? 0.7 : (this.player.stamina < 2 ? 0.4 : 0),
      holding: this.player.holdingBreath, hidden: !!this.player.hidden, ghostPos: g.pos.clone().setY(g.pos.y + 1.6), ghostActive: g.active && g.visible,
    });
    this.post.render(dt);
    this.input.endFrame();
  }

  update(dt) {
    const S = this.S, pl = this.player, input = this.input;
    if (this.mode === 'caught') { this.updateCaught(dt); this.ghost.update(dt); this.common(dt); return; }
    S.time += dt; this.time += dt;
    if (input.hit('journal') && !this.cine) { this.ui.journal(S, () => this.flagsView()); return; }
    pl.update(dt, input, this.settings);
    // interaction
    if (pl.hidden) {
      this.ui.prompt(null);
      if (input.hit('interact') && !(this.ghost.state === 'inspect' && this.ghost.inspect === pl.hidden && this.ghost.wait < 0.5)) this.exitHide();
    } else if (!this.cine) {
      this.target = this.interact.find(this.camera);
      this.ui.prompt(this.target ? this.interact.label(this.target) : null);
      if (this.target && input.hit('interact')) this.interact.use(this.target);
    } else this.ui.prompt(null);
    this.ghost.update(dt);
    this.events.update(dt);
    if (this.cine) this.cine(dt);
    this.common(dt);
  }

  // Coopération : le monde continue pendant la pause, la lecture ou le prologue
  // (le joueur absent est ignoré par la Veilleuse)
  updateAway(dt) {
    this.time += dt;
    if (this.mode === 'caught') this.updateCaught(dt);
    this.ghost.update(dt);
    if (this.cine && this.events.lullabyOn) this.cine(dt); // berceuse finale lancée par un autre joueur
    this.common(dt);
  }

  // Peur, lumières, brouillard, HUD
  common(dt) {
    const pl = this.player, g = this.ghost;
    let f = 0;
    if (g.active && g.visible) {
      const d = g.pos.distanceTo(pl.pos);
      f = Math.pow(THREE.MathUtils.clamp(1 - d / 18, 0, 1), 1.3);
      if (d < 18 && this.world.los(g.pos.x, g.pos.z, pl.pos.x, pl.pos.z)) f = Math.min(1, f * 1.3 + 0.1);
      if (g.state === 'chase') f = Math.max(f, 0.75);
      if (g.state === 'search' || g.state === 'investigate') f = Math.max(f, 0.3 * THREE.MathUtils.clamp(1 - d / 30, 0, 1));
    }
    this.fearBoost = Math.max(0, this.fearBoost - dt * 0.25);
    f = Math.max(f, this.fearBoost);
    this.fear += (f - this.fear) * Math.min(1, dt * (f > this.fear ? 3 : 0.8));
    // lumières vacillantes
    this.flicker = Math.max(0, this.flicker - dt);
    const t = this.time;
    for (const l of this.world.lights) l.dim = this.flicker > 0 ? (Math.sin(t * 47 + l.phase) * Math.sin(t * 13 + l.phase) > 0.1 ? (this.settings.reduceFx ? 0.6 : 0.08) : 1) : 1;
    this.world.updateLights(t, pl.pos.x, pl.pos.y + 1.5, pl.pos.z, g.pos, g.active, this.settings.reduceFx);
    this.world.updateDust(dt, this.camera.position, t);
    // brouillard plus dense et froid quand elle approche
    const fog = this.scene.fog; fog.density = 0.055 + this.fear * 0.045;
    fog.color.setRGB(0.012, 0.014 + this.fear * 0.012, 0.02 + this.fear * 0.04);
    for (const it of Object.values(this.world.items)) if (it.group.userData.spin && it.group.visible) it.group.userData.spin.rotation.y += dt * 1.5;
    this.ui.hud({ oil: pl.oil, lanternLit: pl.lanternLit, stamina: pl.stamina / 6, crouch: pl.crouching, hidden: pl.hidden ? pl.hidden.def.kind : null, breath: pl.breath, holding: pl.holdingBreath, gasp: pl.gaspLock > 0 });
  }

  flagsView() {
    const S = this.S; const f = { ...S.flags, notes: S.notes.length };
    for (const k of S.keys) f['hasKey_' + k] = true;
    return f;
  }
}
