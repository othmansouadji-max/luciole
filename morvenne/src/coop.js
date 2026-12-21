// Coopération : avatars des autres joueurs, synchronisation de l'état partagé,
// Veilleuse pilotée par l'hôte (les invités en reçoivent une « marionnette »).
import * as THREE from 'three';
import { flame } from './props.js';
import { NOTES, KEYS, MSG } from './story.js';

const COLORS = [0xffa860, 0x8cc4ff, 0xa8e890, 0xe8a8e8];
const GHOST_CMDS = ['hear', 'activate', 'goInvestigate', 'goInspect', 'hunt', 'startFollow', 'toChapel', 'deactivate'];
const ARRAYS = ['keys', 'notes', 'docs', 'taken', 'opened', 'lit', 'events'];

// Étiquette du pseudo au-dessus d'un avatar
function nameSprite(text, color) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 48;
  const x = c.getContext('2d');
  x.font = 'bold 26px serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = 'rgba(0,0,0,0.75)'; x.fillText(text, 129, 26);
  x.fillStyle = '#' + new THREE.Color(color).getHexString(); x.fillText(text, 128, 24);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false }));
  s.scale.set(1.1, 0.2, 1); return s;
}

// Silhouette simple d'un autre restaurateur, lanterne à la main
function buildAvatar(name, slot) {
  const color = COLORS[slot % COLORS.length];
  const g = new THREE.Group();
  const coat = new THREE.MeshStandardMaterial({ color: 0x2a2420, roughness: 0.95 });
  const skin = new THREE.MeshStandardMaterial({ color: 0xc8a890, roughness: 0.8 });
  const scarf = new THREE.MeshStandardMaterial({ color, roughness: 0.9 });
  const body = new THREE.Group(); g.add(body);
  const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; body.add(o); return o; };
  add(new THREE.CylinderGeometry(0.2, 0.3, 1.0, 10), coat, 0, 0.95, 0);
  add(new THREE.CylinderGeometry(0.08, 0.09, 0.5, 6), coat, -0.1, 0.25, 0);
  add(new THREE.CylinderGeometry(0.08, 0.09, 0.5, 6), coat, 0.1, 0.25, 0);
  add(new THREE.CylinderGeometry(0.17, 0.19, 0.12, 10), scarf, 0, 1.47, 0);
  add(new THREE.SphereGeometry(0.13, 12, 10), skin, 0, 1.66, 0);
  add(new THREE.CylinderGeometry(0.12, 0.17, 0.1, 10), coat, 0, 1.8, 0); // chapeau
  add(new THREE.CylinderGeometry(0.06, 0.08, 0.6, 6), coat, 0.27, 1.12, 0.1).rotation.x = -0.35;
  const lantern = new THREE.Group(); lantern.position.set(0.3, 0.85, 0.28); body.add(lantern);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.1), new THREE.MeshBasicMaterial({ color: 0x3a2a18, wireframe: true }));
  lantern.add(frame);
  const f = flame(0xffb050, 0.12); lantern.add(f);
  const label = nameSprite(name, color); label.position.y = 2.15; g.add(label);
  return { group: g, body, lantern, flame: f, label };
}

export class Coop {
  constructor(game, net) {
    this.game = game; this.net = net; this.world = game.world;
    this.isHost = net.isHost;
    const me = net.players.get(net.id); this.slot = me ? me.slot : 0;
    this.remotes = new Map(); // id → joueur distant
    this.t = 0; this.pT = 0; this.gT = 0; this.syncT = 0; this.timers = [];
    this.lastSig = ''; this.known = { doors: {}, portraits: '', levers: '' };
    this.ver = { doors: {}, pv: 0, pw: -1, lv: 0, lw: -1 };
    game.coop = this;
    net.onMessage = (m, from) => this.onMessage(m, from);
    const prevRoster = net.onRoster;
    net.onRoster = () => { this.syncRoster(); prevRoster && prevRoster(); };
    net.onClose = () => this.hostLost();
    if (this.isHost) net.snapshot = () => ({ diff: game.S.difficulty, sync: this.sig() });
    else this.makePuppet();
    this.syncRoster(); this.remember();
    // battement de cœur indépendant de l'affichage (onglet en arrière-plan) ;
    // un joueur muet pendant 15 s est considéré comme parti
    this.heard = new Map(); this.hostHeard = performance.now();
    this.hb = setInterval(() => {
      this.send({ t: 'hb' });
      const now = performance.now();
      if (this.isHost) { for (const id of this.net.conns.keys()) if (now - (this.heard.get(id) || now) > 15000) this.net.drop(id); }
      else if (now - this.hostHeard > 15000) { clearInterval(this.hb); this.hostLost(); }
    }, 1000);
  }
  send(m) { this.net.send(m); }

  // ---------- Invité : la Veilleuse devient une marionnette ----------
  makePuppet() {
    const gh = this.game.ghost;
    gh.remote = true;
    gh.net = { pos: gh.pos.clone(), yaw: 0, s: 'idle', v: false, a: false, f: false, i: -1, w: 0 };
    for (const fn of GHOST_CMDS) {
      gh[fn] = (...a) => {
        if (fn === 'goInspect') a = [gh.hideIndex(a[0])];
        if (fn === 'deactivate') gh.setVisible(false);
        this.send({ t: 'gcmd', fn, a });
      };
    }
  }

  // ---------- Joueurs distants ----------
  syncRoster() {
    const ids = new Set();
    for (const [id, p] of this.net.players) {
      if (id === this.net.id) continue;
      ids.add(id);
      if (!this.remotes.has(id)) this.addRemote(id, p.name, p.slot);
    }
    for (const id of [...this.remotes.keys()]) if (!ids.has(id)) this.removeRemote(id);
  }
  addRemote(id, name, slot) {
    const av = buildAvatar(name, slot);
    av.group.visible = false; this.game.scene.add(av.group);
    const light = this.world.addLight(new THREE.Vector3(), 0xffa860, 7, 10, 1, [av.flame]); light.active = false;
    this.remotes.set(id, {
      id, name, slot, av, light, pos: new THREE.Vector3(), tpos: new THREE.Vector3(), yaw: 0, tyaw: 0,
      hidden: null, hiddenSeen: false, holdingBreath: false, lanternLit: false, crouching: false,
      away: true, ready: false, moving: 0, sprinting: false, stepT: 0,
    });
  }
  removeRemote(id) {
    const r = this.remotes.get(id); if (!r) return;
    this.game.scene.remove(r.av.group);
    const i = this.world.lights.indexOf(r.light); if (i >= 0) this.world.lights.splice(i, 1);
    this.remotes.delete(id);
    if (this.game.ghost.tgt === r) this.game.ghost.tgt = null;
    if (this.game.mode === 'play') this.game.ui.toast(`${r.name} a quitté la partie.`, 3);
  }
  hideTaken(h) { for (const r of this.remotes.values()) if (r.hidden === h) return true; return false; }

  onPlayer(m) {
    const r = this.remotes.get(m.id); if (!r) return;
    r.tpos.set(m.x, m.y, m.z); r.tyaw = m.r;
    if (!r.ready) { r.pos.copy(r.tpos); r.yaw = m.r; r.ready = true; }
    const h = m.h >= 0 ? this.world.hides[m.h] : null;
    if (h && !r.hidden && this.isHost) { // vu en train de se cacher ?
      const g = this.game.ghost;
      r.hiddenSeen = g.active && g.state === 'chase' && g.tgt === r && g.lost < 0.6 && g.pos.distanceTo(h.group.position) < 14;
    }
    if (!h) r.hiddenSeen = false;
    r.hidden = h; r.crouching = !!m.c; r.lanternLit = !!m.l; r.holdingBreath = !!m.b;
    r.moving = m.m; r.sprinting = !!m.s; r.away = !!m.a;
  }

  // ---------- Réception ----------
  onMessage(m, from) {
    const g = this.game;
    if (this.isHost) this.heard.set(from, performance.now()); else this.hostHeard = performance.now();
    switch (m.t) {
      case 'p':
        if (this.isHost) this.net.broadcast(m, from);
        if (m.id !== this.net.id) this.onPlayer(m);
        break;
      case 'sync': this.onSync(m.s, from); break;
      case 'g': { // état de la Veilleuse (hôte → invités)
        const n = g.ghost.net; if (!n) break;
        n.pos.set(m.p[0], m.p[1], m.p[2]); n.yaw = m.y; n.s = m.s; n.v = !!m.v; n.a = !!m.a; n.f = !!m.f; n.i = m.i; n.w = m.w;
        break;
      }
      case 'gcmd': { // commande d'un invité pour la Veilleuse
        if (!this.isHost || !GHOST_CMDS.includes(m.fn)) break;
        const gh = g.ghost;
        if (m.fn === 'goInspect') { const h = this.world.hides[m.a[0]]; if (h) gh.goInspect(h); }
        else gh[m.fn](...m.a);
        break;
      }
      case 'say': g.ghost.sayLine(m.k, m.l); break;
      case 'caught': g.onCaught(m.h >= 0 ? this.world.hides[m.h] : null); break;
      case 'final':
        if (this.isHost) this.net.broadcast(m, from);
        if (!g.events.lullabyOn && g.mode !== 'end') g.events.playLullaby();
        break;
      case 'end':
        if (this.isHost) this.net.broadcast(m, from);
        if (g.mode !== 'end' && !g.events.lullabyOn) g.endGame(m.kind, true);
        break;
      case 'left': this.removeRemote(from); break;
    }
  }

  // ---------- Hôte : la Veilleuse attrape un joueur distant ----------
  catchRemote(r, h) {
    const g = this.game, gh = g.ghost;
    this.net.sendTo(r.id, { t: 'caught', h: gh.hideIndex(h) });
    if (h) g.openHideAnim(h);
    r.hidden = null; r.away = true; // le temps qu'il réapparaisse
    gh.script = true; gh.state = 'idle';
    this.after(2.6, () => { gh.script = false; g.ghostFar(12); });
  }
  onSay(kind, line) { if (this.isHost) this.net.broadcast({ t: 'say', k: kind, l: line }); }
  after(sec, fn) { this.timers.push({ t: sec, fn }); }

  // ---------- État partagé ----------
  // Signature canonique (tableaux triés) : deux joueurs au même état ont la même chaîne
  sig() {
    const S = this.game.S, o = {};
    for (const k of ARRAYS) o[k] = [...S[k]].sort();
    o.flags = Object.keys(S.flags).filter(k => S.flags[k]).sort().reduce((a, k) => ((a[k] = S.flags[k]), a), {});
    o.portraits = S.portraits; o.levers = S.levers;
    o.pv = this.ver.pv; o.pw = this.ver.pw; o.lv = this.ver.lv; o.lw = this.ver.lw;
    o.doors = {};
    for (const ch of Object.keys(this.world.doors).sort()) {
      const d = this.world.doors[ch], v = this.ver.doors[ch] || { v: 0, w: -1 };
      o.doors[ch] = [d.open ? 1 : 0, d.locked ? 1 : 0, d.unlockedOneWay ? 1 : 0, d.target, v.v, v.w];
    }
    return JSON.stringify(o);
  }
  doorKey(d) { return `${d.open ? 1 : 0}${d.locked ? 1 : 0}${d.unlockedOneWay ? 1 : 0}${d.target}`; }
  // Mémorise l'état courant comme « connu » (pas un changement local)
  remember() {
    for (const [ch, d] of Object.entries(this.world.doors)) this.known.doors[ch] = this.doorKey(d);
    this.known.portraits = this.game.S.portraits.join(); this.known.levers = this.game.S.levers.join();
  }
  // Détecte les changements faits localement et les date (version, auteur)
  detectLocal() {
    for (const [ch, d] of Object.entries(this.world.doors)) {
      const k = this.doorKey(d);
      if (k !== this.known.doors[ch]) {
        const v = this.ver.doors[ch] || { v: 0, w: -1 };
        this.ver.doors[ch] = { v: v.v + 1, w: this.slot }; this.known.doors[ch] = k;
      }
    }
    const S = this.game.S;
    if (S.portraits.join() !== this.known.portraits) { this.ver.pv++; this.ver.pw = this.slot; this.known.portraits = S.portraits.join(); }
    if (S.levers.join() !== this.known.levers) { this.ver.lv++; this.ver.lw = this.slot; this.known.levers = S.levers.join(); }
  }

  onSync(str, from) {
    this.detectLocal();
    this.merge(JSON.parse(str));
    const mine = this.sig();
    if (this.isHost) {
      if (mine !== this.lastSig) { this.lastSig = mine; this.net.broadcast({ t: 'sync', s: mine }); }
      else if (mine !== str) this.net.sendTo(from, { t: 'sync', s: mine });
    } else this.lastSig = str; // si l'on a davantage, le prochain tick le renverra
  }

  // Fusion : unions pour les découvertes, (version, auteur) pour portes et énigmes
  merge(d) {
    const g = this.game, S = g.S, w = this.world, ui = g.ui;
    const before = {}; for (const k of ARRAYS) before[k] = new Set(S[k]);
    const flags0 = { ...S.flags };
    for (const k of ARRAYS) for (const v of d[k]) if (!before[k].has(v)) S[k].push(v);
    for (const [k, v] of Object.entries(d.flags)) if (v && !S.flags[k]) S.flags[k] = v;
    const newer = (v, wr, lv, lw) => v > lv || (v === lv && wr > lw);
    let portraits = false, levers = false;
    if (newer(d.pv, d.pw, this.ver.pv, this.ver.pw)) { S.portraits = [...d.portraits]; this.ver.pv = d.pv; this.ver.pw = d.pw; portraits = true; }
    if (newer(d.lv, d.lw, this.ver.lv, this.ver.lw)) {
      const old = [...S.levers]; S.levers = [...d.levers]; this.ver.lv = d.lv; this.ver.lw = d.lw;
      levers = old.map((v, i) => v !== S.levers[i] ? i : -1).filter(i => i >= 0);
    }
    for (const [ch, rd] of Object.entries(d.doors)) {
      const door = w.doors[ch]; if (!door) continue;
      const lv = this.ver.doors[ch] || { v: 0, w: -1 };
      if (!newer(rd[4], rd[5], lv.v, lv.w)) continue;
      this.ver.doors[ch] = { v: rd[4], w: rd[5] };
      const was = door.open;
      door.open = !!rd[0]; door.locked = !!rd[1]; door.unlockedOneWay = !!rd[2]; door.target = rd[3];
      if (was !== door.open && g.mode !== 'menu') g.audio.door(door, door.def.grate ? 'grate' : 'creak', true);
    }
    // ---- conséquences visibles
    for (const id of S.taken) if (!before.taken.has(id)) { const it = w.items[id]; if (it) { it.taken = true; it.group.visible = false; } }
    for (const id of S.opened) if (!before.opened.has(id)) g.interact.openContainer(id);
    for (const sp of w.savepoints) if (S.lit.includes(sp.def.id) && !sp.lit) w.setSaveLit(sp, true);
    if (portraits) g.interact.applyPortraits();
    if (levers) for (const i of levers) g.interact.applyLevers(false, i);
    const live = g.mode === 'play' || g.mode === 'caught';
    for (const n of S.notes) if (!before.notes.has(n)) {
      g.events.applyBox();
      if (live) { g.audio.chime(); ui.toast(`Un compagnon a trouvé : ${NOTES[n].name} (${S.notes.length}/4)`, 4); }
    }
    if (live) {
      for (const k of S.keys) if (!before.keys.has(k)) ui.toast(`Un compagnon a trouvé : ${KEYS[k]}`, 4);
      const nd = S.docs.filter(x => !before.docs.has(x)).length;
      if (nd) ui.toast(`Un compagnon a trouvé un document (${S.docs.length}/8) — consultable dans le journal.`, 4);
    }
    if (S.flags.boxAssembled && !flags0.boxAssembled) { g.events.applyBox(); if (live) ui.toast(MSG.boxAssembled, 5); }
    if (S.flags.porte_descellee && w.frontWax) w.frontWax.visible = false;
    if (S.flags.fleeing && !flags0.fleeing) {
      const A = w.propById.autel; if (A) A.parts.musicBox.visible = false;
      if (live) ui.toast('Un compagnon a emporté la boîte à musique. Fuyez par la grande porte !', 6);
    }
    this.remember();
  }

  hostLost() {
    if (this.lost) return; this.lost = true; clearInterval(this.hb);
    const g = this.game;
    g.ui.toast('La connexion avec l\'hôte est perdue. Retour au menu…', 4);
    setTimeout(() => { g.input.active = false; location.reload(); }, 3500);
  }

  // ---------- Boucle ----------
  update(dt) {
    const g = this.game; this.t += dt;
    for (const tm of this.timers.slice()) { tm.t -= dt; if (tm.t <= 0) { this.timers.splice(this.timers.indexOf(tm), 1); tm.fn(); } }
    const inGame = g.mode === 'play' || g.mode === 'caught' || g.mode === 'wait';
    // état du joueur local (≈ 12 fois par seconde)
    this.pT -= dt;
    if (inGame && this.pT <= 0) {
      this.pT = 1 / 12;
      const p = g.player, r = (v) => Math.round(v * 100) / 100;
      this.send({
        t: 'p', id: this.net.id, x: r(p.pos.x), y: r(p.pos.y), z: r(p.pos.z), r: r(p.yaw),
        c: p.crouching ? 1 : 0, l: p.lanternLit ? 1 : 0, h: p.hidden ? this.world.hides.indexOf(p.hidden) : -1,
        b: p.holdingBreath ? 1 : 0, m: r(p.moving || 0), s: p.sprinting ? 1 : 0, a: p.away || g.mode !== 'play' ? 1 : 0,
      });
    }
    // hôte : la Veilleuse (≈ 10 fois par seconde)
    if (this.isHost) {
      this.gT -= dt;
      if (this.gT <= 0) {
        this.gT = 0.1; const gh = g.ghost, r = (v) => Math.round(v * 100) / 100;
        this.net.broadcast({ t: 'g', p: [r(gh.pos.x), r(gh.pos.y), r(gh.pos.z)], y: r(gh.yaw), s: gh.state, v: gh.visible ? 1 : 0, a: gh.active ? 1 : 0, f: gh.follow ? 1 : 0, i: gh.hideIndex(gh.inspect), w: r(gh.wait || 0) });
      }
    }
    // état partagé
    this.syncT -= dt;
    if (this.syncT <= 0) {
      this.syncT = 0.15; this.detectLocal();
      const s = this.sig();
      if (s !== this.lastSig) { this.lastSig = s; this.send({ t: 'sync', s }); }
    }
    // avatars
    const k = Math.min(1, dt * 12);
    for (const r of this.remotes.values()) {
      const av = r.av; const show = r.ready && !r.hidden && inGame;
      av.group.visible = show;
      if (r.pos.distanceTo(r.tpos) > 5) r.pos.copy(r.tpos); else r.pos.lerp(r.tpos, k);
      let dy = r.tyaw - r.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); r.yaw += dy * k;
      av.group.position.copy(r.pos); av.group.rotation.y = r.yaw + Math.PI; // le joueur regarde vers -z
      av.body.scale.y += ((r.crouching ? 0.68 : 1) - av.body.scale.y) * k;
      av.body.rotation.z = Math.sin(this.t * 7) * 0.03 * Math.min(1, r.moving / 2);
      av.flame.visible = r.lanternLit;
      av.flame.getWorldPosition(r.light.pos);
      r.light.active = show && r.lanternLit;
      // pas des autres joueurs
      if (show && r.moving > 0.4 && g.mode === 'play') {
        r.stepT += dt * r.moving * (r.sprinting ? 0.62 : 0.72);
        if (r.stepT > 1) {
          r.stepT = 0;
          if (r.pos.distanceTo(g.player.pos) < 20) {
            const room = this.world.roomAt(r.pos.x, r.pos.z);
            const surf = 'hkrop34x'.includes(room) ? 'stone' : room === 'g' ? 'carpet' : 'wood';
            g.audio.step(surf, r.sprinting ? 0.9 : r.crouching ? 0.2 : 0.5, r.pos.clone().setY(r.pos.y + 0.1), true);
          }
        }
      }
    }
  }
}
