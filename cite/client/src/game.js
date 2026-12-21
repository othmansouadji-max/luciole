// Boucle de jeu : joueur local, véhicule local, tirs, réseau, caméra, HUD
import * as THREE from 'three';
import { buildMap, collideCircle, groundY, CURB, HALF } from '../../shared/map.js';
import { WEAPONS, WI, SUPER_PUNCH_MULT } from '../../shared/weapons.js';
import { VEHICLES, CAR_COLORS } from '../../shared/vehicles.js';
import { NET_RATE, INTERP_DELAY, PICKUP_DIST, INTERACT_DIST, CAR_OCCUPIED, CAR_HORN, CAR_SIREN, CAR_DEAD, clamp, r2 } from '../../shared/constants.js';
import { buildWorld, createHeistMarker, createPickup, applyTimeOfDay } from './world.js';
import { createCharacter, createCar, createWeapon, mat } from './models.js';
import { UPGRADES, emptyLevels, sanitizeLevels, maxHp, speedMult, spreadMult, aimAssist, driveMult, carHpMult, reloadMult } from '../../shared/upgrades.js';
import { Car } from './vehicle.js';
import { Remote, PoliceCar, TrafficCar, Ped, rayCar, seatRider } from './remote.js';
import { FX } from './fx.js';
import { HUD } from './hud.js';
import { Input } from './input.js';

const POLICE_DEF = VEHICLES[6];
const DAY_CYCLE = 16 * 60 * 1000;   // durée d'une journée (ms)
const QUALITY = {
  high: { ratio: 1.5, shadows: true, soft: true, pedDist: 140, aa: true },
  medium: { ratio: 1, shadows: true, soft: false, pedDist: 100, aa: true },
  low: { ratio: 0.75, shadows: false, soft: false, pedDist: 70, aa: false },
};
const HEADLIGHT_MATS = () => [mat('#fffbe0', { emissive: '#fff6c0', emissiveIntensity: 0.8 })];
const UP = new THREE.Vector3(0, 1, 0);

function carCircles(pos, yaw, def) {
  const f = def.len / 2 - def.wid / 2, sx = Math.sin(yaw), cz = Math.cos(yaw), r = def.bike ? 0.55 : def.wid / 2 + 0.1;
  if (def.bike) return [{ x: pos.x + sx * 0.5, z: pos.z + cz * 0.5, r }, { x: pos.x - sx * 0.5, z: pos.z - cz * 0.5, r }];
  return [{ x: pos.x + sx * f, z: pos.z + cz * f, r }, { x: pos.x - sx * f, z: pos.z - cz * f, r }];
}

export class Game {
  constructor(net, audio, me, quality = 'high') {
    this.quality = QUALITY[quality] ? quality : 'high';
    const Q = this.Q = QUALITY[this.quality];
    this.net = net; this.audio = audio;
    this.myId = me.id; this.myName = me.name; this.myColor = me.color; this.code = me.code;
    this.map = buildMap();

    // rendu
    this.renderer = new THREE.WebGLRenderer({ antialias: Q.aa, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, Q.ratio));
    this.renderer.setSize(innerWidth, innerHeight);
    this.renderer.shadowMap.enabled = Q.shadows;
    this.renderer.shadowMap.type = Q.soft ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    document.getElementById('app').appendChild(this.renderer.domElement);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.1, 1500);
    this.world = buildWorld(this.scene, this.map, this.quality);
    this.fx = new FX(this.scene);
    this.hud = new HUD();
    this.input = new Input(this.renderer.domElement);
    this.input.onKey = e => this.onKey(e);
    addEventListener('keyup', e => this.onKeyUp(e));
    addEventListener('resize', () => this.resize());
    this.renderer.domElement.addEventListener('click', () => { if (!this.menuOpen()) { this.input.lock(); this.audio.init(); } });
    document.addEventListener('pointerlockchange', () => this.hud.clickToPlay(!this.input.locked && !this.menuOpen()));

    // boîtes de collision des bâtiments pour les tirs
    this.boxes = this.map.obstacles.map(o => new THREE.Box3(new THREE.Vector3(o.x0, 0, o.z0), new THREE.Vector3(o.x1, o.h + CURB, o.z1)));

    // joueur local
    this.ch = createCharacter(this.myColor);
    this.scene.add(this.ch.root);
    const sp = this.map.spawns[(this.myId - 1) % this.map.spawns.length];
    this.pos = new THREE.Vector3(sp[0], CURB, sp[1]);
    this.vy = 0; this.onGround = true;
    this.yaw = Math.PI; this.camYaw = Math.PI; this.camPitch = -0.15;
    this.alive = true; this.hp = 100; this.armor = 0;
    this.money = 0; this.pending = 0; this.wanted = 0;
    this.weapon = WI.pistol;
    this.superOn = false; this.flying = false; this.flyVel = new THREE.Vector3(); this.kbVel = new THREE.Vector3();
    this.ammo = WEAPONS.map(w => w.mag);
    this.reloadT = 0; this.fireCd = 0;
    this.aiming = false;
    this.anim = 0;
    this.car = null; this.driving = false; this.passengerOf = 0;
    this.camDist = 4; this.camShake = 0; this.lastCamInput = 0;
    this.carCamYaw = 0;
    this.camDir = new THREE.Vector3(0, 0, -1);

    this.remotes = new Map();
    this.traffic = new Map();
    this.peds = new Map();
    this.up = emptyLevels(); this.maxHp = 100; this.maxArmor = 100;
    this.upOpen = false;
    this.skids = []; this.skidT = 0;
    this.lastHitPoint = null;
    this.assistTarget = null;
    this.night = 0;
    this.police = new Map();
    this.info = new Map();    // id -> { name, color }
    this.stats = [];
    this.rockets = [];
    this.sendT = 0; this.offset = null;
    this.pickTimes = {}; this.ramTimes = {};
    this.alarmT = 0;
    this.chatOpen = false; this.vmenuOpen = false; this.wheelOpen = false; this.scoresOpen = false;

    // objets à ramasser
    this.pickups = this.map.pickups.map(p => {
      const m = createPickup(p.kind); m.position.set(p.x, CURB + 0.8, p.z); this.scene.add(m);
      return { ...p, active: true, mesh: m };
    });
    // braquages
    this.heists = this.map.heists.map(h => {
      const m = createHeistMarker(h); this.scene.add(m);
      return { ...h, active: false, progress: 0, ready: true, readyAt: 0, mesh: m };
    });
    // voitures exposées au garage
    this.display = (this.map.garage ? this.map.garage.slots : []).map(s => {
      const m = createCar(s.v, CAR_COLORS[(s.v * 3 + 1) % CAR_COLORS.length]);
      m.position.set(s.x, CURB, s.z); m.rotation.y = s.yaw;
      this.scene.add(m);
      return { ...s, model: m, color: (s.v * 3 + 1) % CAR_COLORS.length, def: VEHICLES[s.v] };
    });

    this.engine = null; this.hornS = null; this.sirenS = null; this.policeSiren = null;
    this.setupNet();
    this.hud.show(true);
    this.hud.setRoom(this.code);
    this.hud.setWanted(0);
    this.hud.clickToPlay(true);
    this.last = performance.now();
    this.running = true;
    this.raf = requestAnimationFrame(t => this.frame(t));
  }

  resize() {
    this.camera.aspect = innerWidth / innerHeight; this.camera.updateProjectionMatrix();
    this.renderer.setSize(innerWidth, innerHeight);
  }

  menuOpen() { return this.chatOpen || this.vmenuOpen || this.upOpen; }

  // ---------------- réseau ----------------
  setupNet() {
    const net = this.net;
    this.unsubs = [];
    const n = { on: (t, fn) => this.unsubs.push(net.on(t, fn)) };
    n.on('s', m => this.onSnap(m));
    n.on('st', m => this.onStats(m.s));
    n.on('n', m => this.hud.note(m.m, !!m.big));
    n.on('c', m => { this.hud.chat(m.n, m.col, m.m); this.audio.blip(1200, 0.04, 'sine', 0.06); });
    n.on('f', m => this.onRemoteFire(m));
    n.on('ex', m => {
      if (m.by === this.myId) return; // déjà affichée localement
      this.explosionAt(new THREE.Vector3(m.p[0], m.p[1], m.p[2]), m.k);
    });
    n.on('dmg', m => {
      this.hud.damageFlash(m.a); this.audio.hurt();
      if (m.from) {
        const ang = Math.atan2(m.from[0] - this.pos.x, m.from[1] - this.pos.z);
        this.hud.damageDir(-(ang - this.camYaw));
      }
      if (m.by > 0) { const r = this.remotes.get(m.by); if (r) this.lastAttacker = r.name; }
    });
    n.on('hit', m => {
      this.hud.hitmarker(m.k); this.audio.hit(m.k);
      if (m.a && this.lastHitPoint) {
        const v = this.lastHitPoint.p.clone().project(this.camera);
        if (v.z < 1) this.hud.damageNumber((v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight, m.a, this.lastHitPoint.hs);
      }
    });
    n.on('bought', m => {
      this.audio.cash();
      this.hud.note(`${UPGRADES[m.u].icon} ${UPGRADES[m.u].name} niveau ${m.l} !`);
    });
    n.on('jacked', m => {
      this.spawnVehicle(m.v, m.c, { x: m.x, z: m.z, yaw: m.yaw });
      if (this.car) this.car.hp = Math.round(this.car.def.hp * Math.max(0.2, m.hp));
      this.hud.note('Véhicule volé !');
    });
    n.on('k', m => {
      this.hud.kill(m.a, m.ac, m.v, m.vc, m.w);
      if (m.vid === this.myId) this.die(m.a && m.a !== m.v ? `Mis K.O. par ${m.a}` : 'Vous êtes K.O.');
    });
    n.on('rs', m => this.respawn(m.p));
    n.on('vd', m => {
      if (!this.car) return;
      this.car.damage(m.a); if (this.driving) this.hud.damageFlash(m.a / 6);
      if (Array.isArray(m.push)) { this.car.vel.x += m.push[0]; this.car.vel.y += m.push[2]; }
    });
    n.on('kb', m => {
      if (!Array.isArray(m.v) || this.driving || this.passengerOf) return;
      this.kbVel.set(m.v[0], 0, m.v[2]);
      if (m.v[1] > 0 && !this.flying) { this.vy = Math.max(this.vy, m.v[1]); this.onGround = false; }
      this.camShake = Math.max(this.camShake, Math.min(0.8, Math.hypot(m.v[0], m.v[2]) / 30));
    });
    n.on('pk', m => {
      const k = this.pickups.find(x => x.id === m.id); if (!k) return;
      k.active = !!m.a; k.mesh.visible = k.active;
      if (!m.a && m.by === this.myId) { this.audio.pickup(); if (m.kind === 'cash') this.audio.cash(); this.hud.note({ health: '+50 santé', armor: '+50 gilet pare-balles', cash: '+500 $' }[m.kind]); }
    });
    n.on('h', m => {
      const h = this.heists.find(x => x.id === m.id); if (!h) return;
      if (m.s === 'start') { h.active = true; h.progress = 0; this.hud.note(`${m.by} lance le braquage : ${h.name} !`, true); this.audio.alarm(new THREE.Vector3(h.x, 0, h.z)); }
      if (m.s === 'fail') { h.active = false; h.ready = false; h.readyAt = performance.now() + 20000; this.hud.note(`Braquage raté : ${h.name}`, true); }
      if (m.s === 'done') {
        h.active = false; h.ready = false; h.readyAt = performance.now() + h.cooldown * 1000;
        const mine = m.crew.includes(this.myName);
        this.hud.note(mine ? `Braquage réussi ! +${m.share.toLocaleString('fr-FR')} $ de butin — semez la police !` : `${m.crew.join(', ')} ont braqué ${h.name}`, true);
        if (mine) this.audio.cash();
      }
    });
    n.on('gone', m => { const r = this.remotes.get(m.id); if (r) { r.dispose(); this.remotes.delete(m.id); } });
    n.on('lobby', m => { for (const p of m.players) this.info.set(p.id, { name: p.name, color: p.color }); });
  }

  onSnap(m) {
    const now = performance.now();
    const o = m.T - now;
    this.offset = this.offset == null ? o : this.offset + (o - this.offset) * 0.05;
    const seen = new Set();
    for (const [id, st, car, alive, pass] of m.P) {
      if (id === this.myId) continue;
      seen.add(id);
      let r = this.remotes.get(id);
      if (!r) {
        const inf = this.info.get(id) || { name: 'Joueur ' + id, color: '#ccc' };
        r = new Remote(this.scene, id, inf.name, inf.color, this.audio);
        this.remotes.set(id, r);
      }
      r.push(m.T, st, car, alive, pass);
    }
    for (const [id, r] of this.remotes) if (!seen.has(id) && now - r.lastSeen > 2500) { r.dispose(); this.remotes.delete(id); }
    const pseen = new Set();
    // circulation et piétons
    const tseen = new Set();
    for (const [id, type, color, x, z, yaw, speed] of m.R || []) {
      tseen.add(id);
      let c = this.traffic.get(id);
      if (!c) { c = new TrafficCar(this.scene, id, type, color); this.traffic.set(id, c); }
      c.push(m.T, x, z, yaw, speed);
    }
    for (const [id, c] of this.traffic) if (!tseen.has(id)) { c.dispose(); this.traffic.delete(id); }
    const nseen = new Set();
    for (const [id, x, z, yaw, state, look] of m.N || []) {
      nseen.add(id);
      let q = this.peds.get(id);
      if (!q) { q = new Ped(this.scene, id, look); this.peds.set(id, q); }
      q.push(m.T, x, z, yaw, state);
    }
    for (const [id, q] of this.peds) if (!nseen.has(id)) { q.dispose(); this.peds.delete(id); }
    for (const [id, x, z, yaw, speed] of m.C) {
      pseen.add(id);
      let p = this.police.get(id);
      if (!p) { p = new PoliceCar(this.scene, id); this.police.set(id, p); }
      p.push(m.T, x, z, yaw, speed);
    }
    for (const [id, p] of this.police) if (!pseen.has(id)) { p.dispose(); this.police.delete(id); }
    for (const h of this.heists) h.active = false;
    for (const [id, k] of m.H) { const h = this.heists.find(x => x.id === id); if (h) { h.active = true; h.progress = k; } }
  }

  onStats(s) {
    this.stats = s;
    for (const r of s) {
      this.info.set(r[0], { name: r[1], color: r[2] });
      const rem = this.remotes.get(r[0]); if (rem) rem.setInfo(r[1], r[2]);
      if (r[0] === this.myId) {
        const oldMoney = this.money;
        this.money = r[3]; this.pending = r[4]; this.wanted = r[7]; this.hp = r[8]; this.armor = r[9];
        if (r[14]) this.up = sanitizeLevels(r[14]);
        this.maxHp = r[15] || 100; this.maxArmor = r[16] || 100;
        try { localStorage.setItem('cl-profile', JSON.stringify({ money: this.money + this.pending, up: this.up })); } catch {}
        if (this.upOpen) this.openUpgrades();
        if (!r[10] && this.alive) this.die('Vous êtes K.O.');
        if (this.money > oldMoney + 600) this.audio.cash();
      }
    }
    this.hud.setMoney(this.money, this.pending);
    this.hud.setHealth(this.hp, this.armor, this.maxHp, this.maxArmor);
    this.hud.topRight(s);
    if (this.scoresOpen) this.hud.showScores(true, this.stats, this.myId);
  }

  onRemoteFire(m) {
    const o = new THREE.Vector3(m.o[0], m.o[1], m.o[2]), e = new THREE.Vector3(m.e[0], m.e[1], m.e[2]);
    const w = WEAPONS[m.w];
    if (w && w.melee) {
      const r = this.remotes.get(m.id); if (r) r.ch.punch();
      this.audio.punch(o, false, !!m.s);
      return;
    }
    if (w && w.beam) { this.fx.beam(o, e); this.fx.impact(e, '#ff3020'); this.audio.laser(o); return; }
    if (m.r) this.spawnRocket(o, e.clone().sub(o).normalize(), false, e.distanceTo(o));
    else { this.fx.tracer(o, e, m.id < 0 ? '#9fc3ff' : null); this.fx.impact(e); }
    this.audio.shot(m.w, o);
  }

  // ---------------- clavier ----------------
  onKey(e) {
    const k = (e.key || '').toLowerCase();
    if (this.upOpen) {
      if (e.code === 'Escape' || k === 'u') this.closeUpgrades();
      return;
    }
    if (this.vmenuOpen) {
      if (e.code === 'Escape' || k === 'm') this.closeVehicleMenu();
      if (e.code === 'Enter') this.spawnVehicle(this.hud.vSel, this.hud.vColor);
      return;
    }
    if (e.code === 'KeyT' && !this.chatOpen) {
      e.preventDefault();
      this.chatOpen = true; this.input.typing = true; this.hud.openChat(true);
      const inp = document.getElementById('chatInput');
      inp.onkeydown = ev => {
        ev.stopPropagation();
        if (ev.key === 'Enter') { const t = inp.value.trim(); if (t.startsWith('/')) this.command(t); else if (t) this.net.send({ t: 'c', m: t }); this.closeChat(); }
        if (ev.key === 'Escape') this.closeChat();
      };
      return;
    }
    if (k === 'm') { this.openVehicleMenu(); return; }
    if (k === 'u') { this.openUpgrades(); return; }
    if (e.code === 'Tab') { this.scoresOpen = true; this.hud.showScores(true, this.stats, this.myId); }
    if (e.code === 'KeyQ' && !this.wheelOpen) { this.wheelOpen = true; this.hud.showWheel(true, this.weapon, this.superOn); }
  }
  onKeyUp(e) {
    if (e.code === 'Tab') { this.scoresOpen = false; this.hud.showScores(false); }
    if (e.code === 'KeyQ' && this.wheelOpen) { this.wheelOpen = false; this.hud.showWheel(false); this.selectWeapon(this.hud.wheelSel); }
  }
  closeChat() {
    this.chatOpen = false; this.input.typing = false; this.hud.openChat(false);
    setTimeout(() => this.input.lock(), 0);
  }
  openVehicleMenu() {
    this.vmenuOpen = true; this.input.unlock();
    this.hud.showVehicleMenu(true, (v, c) => this.spawnVehicle(v, c), () => this.closeVehicleMenu());
  }
  openUpgrades() {
    this.upOpen = true; this.input.unlock();
    this.hud.showUpgrades(true, this.up, this.money, u => this.net.send({ t: 'buy', u }), () => this.closeUpgrades());
  }
  closeUpgrades() { this.upOpen = false; this.hud.showUpgrades(false); this.input.lock(); }
  closeVehicleMenu() { this.vmenuOpen = false; this.hud.showVehicleMenu(false); this.input.lock(); }

  // commandes secrètes du chat
  command(t) {
    const c = t.slice(1).toLowerCase().split(/\s+/)[0];
    if (c === 'superman' || c === 'super') this.setSuper(!this.superOn);
    else this.hud.note('Commande inconnue');
  }
  setSuper(on) {
    this.superOn = on;
    this.ch.setSuper(on);
    this.net.send({ t: 'super', on });
    if (on) { this.audio.whoosh(0.5); this.hud.note('🦸 Mode Superman — V : voler · 8 : yeux laser · poings surpuissants', true); }
    else {
      this.flying = false;
      if (WEAPONS[this.weapon].secret) this.selectWeapon(WI.fists);
      this.hud.note('Mode Superman désactivé');
    }
  }

  selectWeapon(i) {
    if (i === this.weapon || !WEAPONS[i] || (WEAPONS[i].secret && !this.superOn)) return;
    this.weapon = i; this.reloadT = 0; this.fireCd = 0.25;
    this.audio.click();
  }

  // ---------------- véhicules ----------------
  spawnVehicle(type, colorIdx, at = null) {
    if (this.vmenuOpen) this.closeVehicleMenu();
    if (!this.alive) return;
    if (this.passengerOf) this.exitPassenger();
    let x, z, yaw;
    if (at) { x = at.x; z = at.z; yaw = at.yaw; }
    else if (this.driving && this.car) { x = this.car.pos.x; z = this.car.pos.z; yaw = this.car.yaw; }
    else {
      const d = 2.5 + VEHICLES[type].len / 2;
      yaw = this.camYaw;
      x = this.pos.x + Math.sin(yaw) * d; z = this.pos.z + Math.cos(yaw) * d;
      yaw += Math.PI / 2;
    }
    const p = { x, z };
    collideCircle(this.map, p, VEHICLES[type].wid / 2 + 0.3);
    collideCircle(this.map, p, VEHICLES[type].wid / 2 + 0.3);
    const wasDriving = this.driving;
    if (this.car) this.removeCar();
    this.car = new Car(this.scene, type, CAR_COLORS[colorIdx], p.x, p.z, yaw, { speed: driveMult(this.up), hp: carHpMult(this.up) });
    this.car.colorIdx = colorIdx;
    this.car.onDestroyed = () => this.onCarDestroyed();
    this.hud.note(`${VEHICLES[type].name} prête !`);
    if (wasDriving || at) this.enterCar();
  }
  removeCar() {
    if (this.driving) this.exitCar(true);
    this.car.dispose(); this.car = null;
  }
  enterCar() {
    if (!this.car || this.car.dead) return;
    this.driving = true; this.car.occupied = true;
    this.carCamYaw = this.car.yaw;
    this.camYaw = this.car.yaw;
    this.audio.init();
  }
  exitCar(silent) {
    this.justExited = true;
    if (!this.car) { this.driving = false; return; }
    this.driving = false; this.car.occupied = false; this.car.horn = false;
    // descendre à gauche du véhicule
    const side = this.car.def.wid / 2 + 0.8;
    const p = { x: this.car.pos.x + Math.cos(this.car.yaw) * side, z: this.car.pos.z - Math.sin(this.car.yaw) * side };
    collideCircle(this.map, p, 0.45);
    this.pos.set(p.x, groundY(this.map, p.x, p.z), p.z);
    this.yaw = this.car.yaw; this.camYaw = this.car.yaw;
    if (this.engine) { this.engine.stop(); this.engine = null; }
    if (this.hornS) { this.hornS.stop(); this.hornS = null; }
  }
  onCarDestroyed() {
    const c = this.car;
    const p = c.pos.clone().setY(c.pos.y + 0.8);
    this.net.send({ t: 'ex', p: [r2(p.x), r2(p.y), r2(p.z)], k: 'c' });
    this.explosionAt(p, 'c', true);
    if (this.driving) this.exitCar();
    c.siren = false;
    setTimeout(() => { if (this.car === c) { c.dispose(); this.car = null; } }, 10000);
  }
  enterPassenger(r) {
    this.passengerOf = r.id;
    this.hud.note(`Passager de ${r.name} — F pour descendre, tir libre`);
  }
  exitPassenger() {
    this.justExited = true;
    const r = this.remotes.get(this.passengerOf);
    this.passengerOf = 0;
    if (r && r.car) {
      const side = r.car.def.wid / 2 + 0.8;
      const p = { x: r.car.pos.x - Math.cos(r.car.yaw) * side, z: r.car.pos.z + Math.sin(r.car.yaw) * side };
      collideCircle(this.map, p, 0.45);
      this.pos.set(p.x, groundY(this.map, p.x, p.z), p.z);
    }
  }

  // ---------------- vie / mort ----------------
  die(msg) {
    if (!this.alive) return;
    this.alive = false; this.flying = false;
    if (this.driving) this.exitCar();
    if (this.passengerOf) this.exitPassenger();
    this.hud.showDeath(true, msg + ' — réapparition à l\'hôpital…');
    this.aiming = false;
  }
  respawn(p) {
    this.alive = true; this.hp = this.maxHp;
    this.pos.set(p[0], p[1], p[2]); this.vy = 0;
    this.ammo = WEAPONS.map(w => w.mag); this.reloadT = 0; this.kbVel.set(0, 0, 0);
    this.hud.showDeath(false);
    this.hud.setHealth(this.maxHp, 0, this.maxHp, this.maxArmor);
  }

  // ---------------- tirs ----------------
  raycast(ray, maxD, minD = 0) {
    let best = null;
    const consider = (d, p, target, extra = {}) => { if (d >= minD && d <= maxD && (!best || d < best.d)) best = { d, p, target, ...extra }; };
    const hp = new THREE.Vector3();
    for (const b of this.boxes) if (ray.intersectBox(b, hp)) consider(hp.distanceTo(ray.origin), hp.clone(), null, { solid: true });
    if (ray.direction.y < -1e-4) { const t = -ray.origin.y / ray.direction.y; consider(t, ray.origin.clone().addScaledVector(ray.direction, t), null, { solid: true }); }
    const box = new THREE.Box3();
    for (const r of this.remotes.values()) {
      if (r.alive && r.mode === 0) {
        box.min.set(r.pos.x - 0.38, r.pos.y, r.pos.z - 0.38); box.max.set(r.pos.x + 0.38, r.pos.y + 1.5, r.pos.z + 0.38);
        if (ray.intersectBox(box, hp)) consider(hp.distanceTo(ray.origin), hp.clone(), 'p' + r.id);
        box.min.set(r.pos.x - 0.2, r.pos.y + 1.5, r.pos.z - 0.2); box.max.set(r.pos.x + 0.2, r.pos.y + 1.9, r.pos.z + 0.2);
        if (ray.intersectBox(box, hp)) consider(hp.distanceTo(ray.origin), hp.clone(), 'p' + r.id, { hs: 1 });
      }
      if (r.car && !(r.car.flags & CAR_DEAD)) { const h = rayCar(ray, r.car.model, r.car.def, maxD); if (h) consider(h.d, h.p, 'v' + r.id); }
    }
    for (const p of this.police.values()) { const h = rayCar(ray, p.model, POLICE_DEF, maxD); if (h) consider(h.d, h.p, 'c' + p.id); }
    for (const c of this.traffic.values()) { const h = rayCar(ray, c.model, c.def, maxD); if (h) consider(h.d, h.p, 't' + c.id); }
    for (const q of this.peds.values()) {
      if (q.state === 2 || !q.ch.root.visible) continue;
      box.min.set(q.pos.x - 0.35, q.pos.y, q.pos.z - 0.35); box.max.set(q.pos.x + 0.35, q.pos.y + 1.85, q.pos.z + 0.35);
      if (ray.intersectBox(box, hp)) consider(hp.distanceTo(ray.origin), hp.clone(), 'n' + q.id);
    }
    if (this.car && !this.driving && !this.car.dead) { const h = rayCar(ray, this.car.model, this.car.def, maxD); if (h) consider(h.d, h.p, 'own'); }
    return best;
  }

  muzzlePos() {
    const out = new THREE.Vector3();
    if (this.driving || this.passengerOf) {
      const c = this.driving ? this.car : this.remotes.get(this.passengerOf)?.car;
      if (c) return out.copy(c.pos).add(new THREE.Vector3(0, 1.5, 0)).addScaledVector(this.camDir, 1.6);
    }
    this.ch.root.updateMatrixWorld(true);
    return this.ch.muzzleWorld(out);
  }

  fire() {
    const w = WEAPONS[this.weapon];
    if (this.reloadT > 0 || this.fireCd > 0) return;
    if (w.secret && !this.superOn) return;
    if (w.melee) { if (!this.driving && !this.passengerOf) this.punch(w); return; }
    if (w.mag && this.ammo[this.weapon] <= 0) { this.startReload(); return; }
    if (w.mag) this.ammo[this.weapon]--;
    this.fireCd = w.rate;
    let muzzle = this.muzzlePos();
    if (w.beam && !this.driving && !this.passengerOf) { this.ch.root.updateMatrixWorld(true); muzzle = this.ch.eyesWorld(new THREE.Vector3()); }
    const camPos = this.camera.position.clone();
    const minD = this.driving || this.passengerOf ? this.camDist * 0.7 : Math.max(0, this.camDist - 0.6);
    const hits = new Map();
    let firstEnd = null;
    const spreadMul = (this.aiming ? 0.5 : 1.2) * spreadMult(this.up);
    this.lastHitPoint = null;
    for (let i = 0; i < w.pellets; i++) {
      const dir = this.camDir.clone();
      if (w.spread) {
        const right = new THREE.Vector3().crossVectors(dir, UP).normalize(), up = new THREE.Vector3().crossVectors(right, dir);
        const a = Math.random() * Math.PI * 2, s = Math.sqrt(Math.random()) * w.spread * spreadMul;
        dir.addScaledVector(right, Math.cos(a) * s).addScaledVector(up, Math.sin(a) * s).normalize();
      }
      const ray = new THREE.Ray(camPos, dir);
      const h = this.raycast(ray, w.range + this.camDist, minD);
      const end = h ? h.p : camPos.clone().addScaledVector(dir, w.range);
      if (!firstEnd) firstEnd = end;
      if (w.projectile) break;
      if (w.beam) this.fx.beam(muzzle, end);
      else if (i < 4) this.fx.tracer(muzzle, end);
      if (h) {
        this.fx.impact(h.p, w.beam ? '#ff3020' : h.target && h.target[0] === 'p' ? '#ff4d4d' : '#d8d8d8');
        if (h.target && h.target !== 'own' && !this.lastHitPoint) this.lastHitPoint = { p: h.p.clone(), hs: !!h.hs };
        if (h.target === 'own') this.car.damage(w.dmg);
        else if (h.target) {
          const cur = hits.get(h.target) || [h.target, 0, 0];
          cur[1]++; if (h.hs) cur[2] = 1;
          hits.set(h.target, cur);
        }
      }
    }
    const msg = { t: 'f', w: this.weapon, o: [r2(muzzle.x), r2(muzzle.y), r2(muzzle.z)], e: [r2(firstEnd.x), r2(firstEnd.y), r2(firstEnd.z)] };
    if (hits.size) msg.h = [...hits.values()];
    this.net.send(msg);
    if (w.projectile) this.spawnRocket(muzzle, firstEnd.clone().sub(muzzle).normalize(), true, w.range);
    this.audio.shot(this.weapon);
    if (!w.beam) {
      this.camPitch += w.id === 'sniper' ? 0.04 : w.id === 'shotgun' ? 0.05 : w.id === 'rocket' ? 0.06 : 0.012;
      this.camYaw += (Math.random() - 0.5) * 0.01;
    }
    if (w.mag && this.ammo[this.weapon] <= 0) this.startReload();
  }

  // coup de poing : vise la cible la plus proche devant le personnage
  punch(w) {
    this.fireCd = w.rate * (this.superOn ? 0.8 : 1);
    this.yaw = this.camYaw;
    this.ch.punch();
    const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
    const range = w.range + (this.superOn ? 0.8 : 0);
    let best = null;
    const test = (id, x, y, z, r = 0) => {
      const dx = x - this.pos.x, dz = z - this.pos.z, d = Math.hypot(dx, dz);
      const reach = d - r;
      if (reach > range || Math.abs(y - this.pos.y) > 2.5) return;
      if (d > 0.3 && (dx * fx + dz * fz) / d < 0.45 && reach > 0.6) return; // pas devant
      if (!best || reach < best.reach) best = { id, reach, p: new THREE.Vector3(x, y + 1.2, z) };
    };
    for (const r of this.remotes.values()) {
      if (r.alive && r.mode === 0) test('p' + r.id, r.pos.x, r.pos.y, r.pos.z, 0.35);
      if (r.car && !(r.car.flags & CAR_DEAD)) test('v' + r.id, r.car.pos.x, r.car.pos.y, r.car.pos.z, r.car.def.wid / 2 + 0.2);
    }
    for (const q of this.peds.values()) if (q.state !== 2 && q.ch.root.visible) test('n' + q.id, q.pos.x, q.pos.y, q.pos.z, 0.35);
    for (const c of this.traffic.values()) test('t' + c.id, c.pos.x, 0, c.pos.z, c.def.wid / 2 + 0.2);
    for (const c of this.police.values()) test('c' + c.id, c.pos.x, 0, c.pos.z, POLICE_DEF.wid / 2 + 0.2);
    if (this.car && !this.car.dead) test('own', this.car.pos.x, this.car.pos.y, this.car.pos.z, this.car.def.wid / 2 + 0.2);
    const o = this.pos.clone().setY(this.pos.y + 1.3);
    const e = best ? best.p : o.clone().add(new THREE.Vector3(fx * range, 0, fz * range));
    const msg = { t: 'f', w: this.weapon, o: [r2(o.x), r2(o.y), r2(o.z)], e: [r2(e.x), r2(e.y), r2(e.z)] };
    this.lastHitPoint = null;
    if (best) {
      if (best.id === 'own') {
        this.car.damage(w.dmg * (this.superOn ? SUPER_PUNCH_MULT : 1));
        if (this.superOn) { this.car.vel.x += fx * 25; this.car.vel.y += fz * 25; }
      } else { msg.h = [[best.id, 1, 0]]; this.lastHitPoint = { p: best.p.clone(), hs: false }; }
      this.fx.impact(best.p, this.superOn ? '#ffd60a' : '#f1c27d');
      if (this.superOn) { this.camShake = Math.max(this.camShake, 0.35); this.fx.smoke(best.p); }
    }
    this.net.send(msg);
    this.audio.punch(null, !!best, this.superOn);
  }

  startReload() {
    const w = WEAPONS[this.weapon];
    if (!w.mag) return;
    if (this.reloadT > 0 || this.ammo[this.weapon] >= w.mag) return;
    this.reloadT = w.reload * reloadMult(this.up); this.reloadW = this.weapon;
    this.audio.reload();
  }

  spawnRocket(from, dir, mine, range) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.7, 6), new THREE.MeshLambertMaterial({ color: '#556b2f' }));
    body.rotation.x = Math.PI / 2; g.add(body);
    g.position.copy(from);
    g.lookAt(from.clone().add(dir));
    this.scene.add(g);
    this.rockets.push({ g, pos: from.clone(), dir: dir.clone(), mine, dist: 0, range, smokeT: 0 });
  }

  updateRockets(dt) {
    const sp = WEAPONS[WI.rocket].speed;
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      const step = sp * dt;
      const ray = new THREE.Ray(r.pos.clone(), r.dir);
      let boom = null;
      if (r.mine) {
        const h = this.raycast(ray, step + 0.5, 0.3);
        if (h) boom = h.p;
      } else {
        if (r.dist + step >= r.range) boom = r.pos.clone().addScaledVector(r.dir, r.range - r.dist);
      }
      r.pos.addScaledVector(r.dir, step); r.dist += step;
      r.g.position.copy(r.pos);
      r.smokeT -= dt;
      if (r.smokeT <= 0) { r.smokeT = 0.03; this.fx.smoke(r.pos); }
      if (!boom && r.dist > r.range) boom = r.pos.clone();
      if (boom) {
        this.scene.remove(r.g); this.rockets.splice(i, 1);
        if (r.mine) {
          this.net.send({ t: 'ex', p: [r2(boom.x), r2(boom.y), r2(boom.z)], k: 'r' });
          this.explosionAt(boom, 'r');
        }
      }
    }
  }

  explosionAt(p, kind, own = false) {
    this.fx.explosion(p, kind === 'r' ? 1 : 1.3);
    this.audio.explosion(p);
    const radius = kind === 'r' ? 8 : 7;
    const myP = this.driving && this.car ? this.car.pos : this.pos;
    const d = myP.distanceTo(p);
    this.camShake = Math.max(this.camShake, clamp(1.2 - d / 40, 0, 1));
    if (this.car && !own) {
      const dc = this.car.pos.distanceTo(p);
      if (dc < radius * 1.3) {
        this.car.damage((kind === 'r' ? 900 : 500) * (1 - dc / (radius * 1.3)));
        const push = new THREE.Vector2(this.car.pos.x - p.x, this.car.pos.z - p.z).normalize().multiplyScalar(10 * (1 - dc / (radius * 1.3)));
        this.car.vel.add(push);
      }
    }
  }

  // ---------------- boucle ----------------
  frame(t) {
    if (!this.running) return;
    this.raf = requestAnimationFrame(tt => this.frame(tt));
    const dt = Math.min(0.05, (t - this.last) / 1000);
    this.last = t;
    this.update(dt, t / 1000);
    this.renderer.render(this.scene, this.camera);
  }

  update(dt, time) {
    const inp = this.input;
    const active = inp.locked && !this.menuOpen();
    // regard
    if (this.wheelOpen) this.hud.wheelMouse(inp.mouse.dx, inp.mouse.dy);
    else if (active) {
      const sens = 0.0022 * (this.aiming ? 1 / Math.max(1, WEAPONS[this.weapon].zoom * 0.7) : 1);
      this.camYaw -= inp.mouse.dx * sens;
      this.camPitch = clamp(this.camPitch - inp.mouse.dy * sens, -1.2, 1.1);
      if (inp.mouse.dx || inp.mouse.dy) this.lastCamInput = time;
    }
    if (active && !this.wheelOpen) {
      for (let i = 0; i < WEAPONS.length; i++) if (inp.hit('Digit' + (i + 1), 'Numpad' + (i + 1))) this.selectWeapon(i);
      if (inp.mouse.wheel) {
        const L = WEAPONS.map((_, i) => i).filter(i => !WEAPONS[i].secret || this.superOn);
        const n = L.indexOf(this.weapon);
        this.selectWeapon(L[((n < 0 ? 0 : n) + inp.mouse.wheel + L.length) % L.length]);
      }
      if (this.superOn && inp.hit('v') && !this.driving && !this.passengerOf && this.alive) {
        this.flying = !this.flying;
        if (this.flying) { this.flyVel.set(0, 6, 0); this.audio.whoosh(0.6); }
      }
      if (inp.hit('r')) this.startReload();
    }

    // rechargement
    this.fireCd = Math.max(0, this.fireCd - dt);
    if (this.reloadT > 0) {
      if (this.reloadW !== this.weapon) this.reloadT = 0;
      else { this.reloadT -= dt; if (this.reloadT <= 0) { this.reloadT = 0; this.ammo[this.weapon] = WEAPONS[this.weapon].mag; } }
    }

    let prompt = null;
    const interact = active && (inp.hit('e') || inp.hit('f'));
    const fOnly = active && inp.hit('f');

    // passager : suit la voiture d'un autre joueur
    let passengerCar = null;
    if (this.passengerOf) {
      const r = this.remotes.get(this.passengerOf);
      if (!r || !r.car || r.mode !== 1 || !r.alive || !this.alive) this.exitPassenger();
      else passengerCar = r.car;
    }

    this.justExited = false;
    if (this.alive) {
      if (this.driving && this.car) this.updateDriving(dt, active, time);
      else if (passengerCar) {
        const c = passengerCar;
        this.pos.set(c.pos.x - Math.cos(c.yaw) * 0.45, c.pos.y + 0.3, c.pos.z + Math.sin(c.yaw) * 0.45);
        if (interact) this.exitPassenger();
      } else if (this.flying) this.updateFlying(dt, active);
      else this.updateOnFoot(dt, active);

      // interactions à pied (pas la frame où l'on vient de descendre : sinon on remonte aussitôt)
      if (!this.driving && !this.passengerOf && !this.justExited && !this.flying) {
        const near = this.findInteraction();
        if (near) {
          prompt = near.prompt;
          if (interact && (!near.fOnly || fOnly)) near.act();
        }
      }
      // tir
      const w = WEAPONS[this.weapon];
      this.aiming = active && inp.mouse.right && !this.wheelOpen;
      this.updateAimAssist(dt, active && !this.wheelOpen && (this.aiming || (aimAssist(this.up) >= 5 && inp.mouse.left)));
      const wantFire = active && !this.wheelOpen && (w.auto ? inp.mouse.left : inp.mouse.leftPressed);
      if (wantFire) this.fire();
      // ramassage
      if (!this.driving) for (const k of this.pickups) {
        if (k.active && Math.hypot(k.x - this.pos.x, k.z - this.pos.z) < PICKUP_DIST && (this.pickTimes[k.id] || 0) < time - 1) {
          this.pickTimes[k.id] = time; this.net.send({ t: 'pick', id: k.id });
        }
      }
    } else this.aiming = false;

    // voiture locale (même vide, elle continue à rouler / s'arrêter)
    if (this.car && !this.driving) this.car.update(dt, { throttle: 0, brake: 0, steer: 0, handbrake: 1 }, this.map, this.carObstacles());
    if (this.car && this.car.hp < this.car.def.hp * 0.35) {
      this.car.smokeT -= dt;
      if (this.car.smokeT <= 0) {
        this.car.smokeT = this.car.dead ? 0.1 : 0.15;
        const sp = this.car.pos.clone().add(new THREE.Vector3(Math.sin(this.car.yaw) * this.car.def.len * 0.35, 1, Math.cos(this.car.yaw) * this.car.def.len * 0.35));
        this.fx.smoke(sp, this.car.dead || this.car.hp < this.car.def.hp * 0.15);
        if (this.car.hp < this.car.def.hp * 0.15 && !this.car.dead) { this.fx.flame(sp); this.car.damage(dt * 25); }
      }
    }

    // personnage local
    const inCar = (this.driving && this.car) || this.passengerOf;
    const onBike = this.driving && this.car && this.car.def.bike;
    this.ch.root.visible = !inCar || onBike;
    this.ch.setWeapon(inCar ? -1 : this.weapon);
    if (onBike) seatRider(this.ch, this.car.model);
    else if (!inCar) {
      this.ch.root.position.copy(this.pos);
      this.ch.root.rotation.y = this.yaw;
      this.ch.animate(this.alive ? this.anim : 4, dt, 0, this.aiming || (this.fireCd > 0 && this.alive), this.camPitch);
    }

    // autres joueurs & police
    const rt = performance.now() + (this.offset || 0) - INTERP_DELAY;
    for (const r of this.remotes.values()) r.update(rt, dt, time);
    for (const p of this.police.values()) p.update(rt, dt, time);
    for (const c of this.traffic.values()) c.update(rt, dt, time);
    for (const q of this.peds.values()) q.update(rt, dt, this.camera.position, this.Q.pedDist);
    this.updateSkids(dt);
    this.updateRockets(dt);
    this.fx.update(dt);

    // éléments animés
    for (const k of this.pickups) if (k.active) { k.mesh.rotation.y += dt * 2; k.mesh.position.y = CURB + 0.9 + Math.sin(time * 3 + k.id) * 0.15; }
    for (const h of this.heists) {
      if (!h.ready && performance.now() > h.readyAt) h.ready = true;
      const u = h.mesh.userData;
      const col = h.active ? '#ff3b3b' : h.ready ? '#ffd166' : '#666666';
      u.ring.material.color.set(col); u.beam.material.color.set(col); u.icon.material.opacity = h.ready || h.active ? 1 : 0.3;
      u.beam.visible = h.ready || h.active;
      u.icon.rotation.y = time * 1.5;
      u.beam.scale.set(h.active ? 4 : 1, 1, h.active ? 4 : 1);
      u.ring.scale.setScalar(h.active ? 4 : 1);
    }
    for (const d of this.display) {
      let occupied = this.car && Math.hypot(this.car.pos.x - d.x, this.car.pos.z - d.z) < 3;
      for (const r of this.remotes.values()) if (r.car && Math.hypot(r.car.pos.x - d.x, r.car.pos.z - d.z) < 3) occupied = true;
      d.model.visible = !occupied;
    }

    this.updateCamera(dt, time);
    this.updateAudio(dt);
    this.updateHud(prompt, time);

    // envoi réseau à 20 Hz
    this.sendT -= dt;
    if (this.sendT <= 0) { this.sendT = 1 / NET_RATE; this.sendState(); }
    inp.endFrame();
  }

  updateOnFoot(dt, active) {
    const inp = this.input;
    const f = active ? inp.fwd : 0, s = active ? inp.side : 0;
    const sprint = active && inp.down('ShiftLeft', 'ShiftRight') && !this.aiming;
    const speed = (this.aiming ? 3.2 : sprint ? 8.2 : 4.8) * speedMult(this.up) * (this.superOn && !this.aiming ? 2.2 : 1);
    const fx = Math.sin(this.camYaw), fz = Math.cos(this.camYaw);
    const rx = -Math.cos(this.camYaw), rz = Math.sin(this.camYaw);
    let mx = fx * f + rx * s, mz = fz * f + rz * s;
    const ml = Math.hypot(mx, mz);
    if (ml > 0) { mx /= ml; mz /= ml; }
    this.pos.x += mx * speed * dt; this.pos.z += mz * speed * dt;
    // recul (coup reçu)
    if (this.kbVel.lengthSq() > 0.01) {
      this.pos.addScaledVector(this.kbVel, dt);
      this.kbVel.multiplyScalar(Math.exp(-(this.onGround ? 5 : 1.5) * dt));
    }
    // orientation
    const shooting = this.aiming || this.fireCd > 0;
    if (shooting) this.yaw = this.camYaw;
    else if (ml > 0) {
      const ty = Math.atan2(mx, mz);
      let d = ty - this.yaw; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
      this.yaw += d * Math.min(1, dt * 12);
    }
    // saut / gravité
    const gy = this.surfaceY(this.pos.x, this.pos.z, this.pos.y);
    if (active && inp.hit('Space') && this.onGround) { this.vy = this.superOn ? 18 : 6.5 * Math.sqrt(speedMult(this.up)); this.onGround = false; }
    this.vy -= 20 * dt;
    this.pos.y += this.vy * dt;
    if (this.pos.y <= gy) { this.pos.y = gy; this.vy = 0; this.onGround = true; }
    else if (this.pos.y - gy > 0.05 && this.vy !== 0) this.onGround = false;
    // collisions
    const p = { x: this.pos.x, z: this.pos.z };
    collideCircle(this.map, p, 0.42, this.pos.y);
    for (const c of this.carObstacles(true)) {
      const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), min = c.r + 0.42;
      if (d < min && d > 0.001) { p.x += dx / d * (min - d); p.z += dz / d * (min - d); }
    }
    this.pos.x = p.x; this.pos.z = p.z;
    this.anim = !this.onGround ? 3 : ml > 0 ? (sprint || this.superOn ? 2 : 1) : 0;
  }

  // hauteur du sol sous (x, z) : rue, trottoir ou toit d'un bâtiment déjà sous les pieds
  surfaceY(x, z, y) {
    let g = groundY(this.map, x, z);
    for (const o of this.map.obstacles) {
      if (x > o.x0 && x < o.x1 && z > o.z0 && z < o.z1) { const top = o.h + CURB; if (top <= y + 0.6 && top > g) g = top; }
    }
    return g;
  }

  // vol (mode Superman) : déplacement relatif à la caméra, Espace monter, C descendre, Maj turbo
  updateFlying(dt, active) {
    const inp = this.input;
    const f = active ? inp.fwd : 0, s = active ? inp.side : 0;
    const v = active ? (inp.down('Space') ? 1 : 0) - (inp.down('KeyC') ? 1 : 0) : 0;
    const boost = active && inp.down('ShiftLeft', 'ShiftRight');
    const right = new THREE.Vector3(-Math.cos(this.camYaw), 0, Math.sin(this.camYaw));
    const target = new THREE.Vector3().addScaledVector(this.camDir, f).addScaledVector(right, s);
    target.y += v;
    if (target.lengthSq() > 1) target.normalize();
    target.multiplyScalar(boost ? 65 : 22);
    this.flyVel.lerp(target, Math.min(1, dt * (boost ? 2 : 3.5)));
    this.flyVel.addScaledVector(this.kbVel, 1); this.kbVel.set(0, 0, 0);
    this.pos.addScaledVector(this.flyVel, dt);
    // collisions (bâtiments plus hauts que soi), sol et plafond
    const p = { x: this.pos.x, z: this.pos.z };
    collideCircle(this.map, p, 0.5, this.pos.y);
    this.pos.x = clamp(p.x, -HALF - 90, HALF + 90); this.pos.z = clamp(p.z, -HALF - 90, HALF + 90);
    const gy = this.surfaceY(this.pos.x, this.pos.z, this.pos.y);
    if (this.pos.y < gy) {
      this.pos.y = gy;
      if (this.flyVel.y < -3 && v < 0) { this.flying = false; this.onGround = true; this.vy = 0; this.anim = 0; return; } // atterrissage
      this.flyVel.y = Math.max(0, this.flyVel.y);
    }
    if (this.pos.y > 180) { this.pos.y = 180; this.flyVel.y = Math.min(0, this.flyVel.y); }
    this.vy = 0; this.onGround = false;
    const hs = Math.hypot(this.flyVel.x, this.flyVel.z);
    if (this.aiming || this.fireCd > 0) this.yaw = this.camYaw;
    else if (hs > 2) {
      const ty = Math.atan2(this.flyVel.x, this.flyVel.z);
      let d = ty - this.yaw; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
      this.yaw += d * Math.min(1, dt * 8);
    }
    this.anim = hs > 6 && !this.aiming ? 5 : 6;
    this.flySpeed = this.flyVel.length();
  }

  updateDriving(dt, active, time) {
    const inp = this.input, car = this.car;
    const ctrl = active ? {
      throttle: inp.down('KeyW', 'ArrowUp') ? 1 : 0,
      brake: inp.down('KeyS', 'ArrowDown') ? 1 : 0,
      steer: (inp.down('KeyA', 'ArrowLeft') ? 1 : 0) - (inp.down('KeyD', 'ArrowRight') ? 1 : 0),
      handbrake: inp.down('Space') ? 1 : 0,
    } : { throttle: 0, brake: 0, steer: 0, handbrake: 0 };
    car.horn = active && inp.down('KeyH');
    if (active && inp.hit('g') && car.def.siren) car.siren = !car.siren;
    car.update(dt, ctrl, this.map, this.carObstacles(), (impact, other) => {
      if (impact > 5) this.audio.crash(impact / 10);
      if (impact > 8) this.camShake = Math.max(this.camShake, Math.min(0.6, impact / 40));
      if (other && other.pid && Math.abs(car.speed) > 7 && (this.ramTimes[other.pid] || 0) < time - 1) {
        this.ramTimes[other.pid] = time;
        this.net.send({ t: 'ram', id: other.pid, s: r2(Math.max(Math.abs(car.speed), impact)) });
      }
    });
    // percuter un piéton
    if (Math.abs(car.speed) > 6) for (const q of this.peds.values()) {
      if (q.state === 2) continue;
      for (const c of car.circles()) if (Math.hypot(c.x - q.pos.x, c.z - q.pos.z) < c.r + 0.5 && (this.ramTimes['n' + q.id] || 0) < time - 1) {
        this.ramTimes['n' + q.id] = time;
        this.net.send({ t: 'rampd', id: q.id, s: r2(Math.abs(car.speed)) });
      }
    }
    if (Math.abs(car.speed) > 7) for (const r of this.remotes.values()) {
      if (!r.alive || r.mode !== 0) continue;
      for (const c of car.circles()) if (Math.hypot(c.x - r.pos.x, c.z - r.pos.z) < c.r + 0.5 && (this.ramTimes[r.id] || 0) < time - 1) {
        this.ramTimes[r.id] = time;
        this.net.send({ t: 'ram', id: r.id, s: r2(Math.abs(car.speed)) });
      }
    }
    this.pos.copy(car.pos);
    this.yaw = car.yaw;
    if (active && (inp.hit('e') || inp.hit('f'))) this.exitCar();
  }

  // cercles de collision : voitures des autres, police, voitures exposées, (piétons)
  carObstacles(forPlayer = false) {
    const out = [];
    for (const r of this.remotes.values()) {
      if (r.car) for (const c of carCircles(r.car.pos, r.car.yaw, r.car.def)) out.push({ ...c, pid: r.id });
      if (!forPlayer && r.alive && r.mode === 0) out.push({ x: r.pos.x, z: r.pos.z, r: 0.4, soft: true });
    }
    for (const p of this.police.values()) for (const c of carCircles(p.pos, p.yaw, POLICE_DEF)) out.push(c);
    for (const t of this.traffic.values()) for (const c of carCircles(t.pos, t.yaw, t.def)) out.push(c);
    for (const d of this.display) if (d.model.visible) for (const c of carCircles(d.model.position, d.yaw, d.def)) out.push(c);
    if (forPlayer && this.car) for (const c of this.car.circles()) out.push(c);
    return out;
  }

  findInteraction() {
    const P = this.pos;
    const K = '<kbd>E</kbd>';
    if (this.car && !this.car.dead && this.car.pos.distanceTo(P) < Math.max(3.2, this.car.def.len / 2 + 1.2)) {
      return { prompt: `${K} Monter dans ${this.car.def.name}`, act: () => this.enterCar() };
    }
    for (const r of this.remotes.values()) {
      if (r.car && r.mode === 1 && !(r.car.flags & CAR_DEAD) && r.car.pos.distanceTo(P) < r.car.def.len / 2 + 1.5) {
        return { prompt: `<kbd>F</kbd> Monter en passager avec ${r.name}`, fOnly: true, act: () => this.enterPassenger(r) };
      }
    }
    for (const t of this.traffic.values()) {
      if (t.pos.distanceTo(P) < t.def.len / 2 + 1.6) {
        return { prompt: `${K} Voler ${t.def.name} (${t.def.cls})`, act: () => this.net.send({ t: 'jack', id: t.id }) };
      }
    }
    for (const d of this.display) {
      if (d.model.visible && Math.hypot(d.x - P.x, d.z - P.z) < d.def.len / 2 + 1.4) {
        return { prompt: `${K} Prendre ${d.def.name} (${d.def.cls})`, act: () => this.spawnVehicle(d.v, d.color, { x: d.x, z: d.z, yaw: d.yaw }) };
      }
    }
    for (const h of this.heists) {
      if (Math.hypot(h.x - P.x, h.z - P.z) < INTERACT_DIST) {
        if (h.active) return { prompt: `Braquage en cours — restez dans la zone`, act: () => {} };
        if (!h.ready) return { prompt: `${h.name} : fermé pour l'instant (${Math.ceil((h.readyAt - performance.now()) / 1000)} s)`, act: () => {} };
        return { prompt: `${K} Braquer ${h.name} — ${h.reward.toLocaleString('fr-FR')} $ · ${'★'.repeat(h.wanted)}`, act: () => this.net.send({ t: 'heist', id: h.id }) };
      }
    }
    return null;
  }

  updateCamera(dt, time) {
    const cam = this.camera;
    const w = WEAPONS[this.weapon];
    const inVeh = (this.driving && this.car) || this.passengerOf;
    const scoped = this.aiming && w.scope && this.alive;
    let pivot, dist, shoulder = 0;
    if (inVeh) {
      const c = this.driving ? this.car : this.remotes.get(this.passengerOf)?.car;
      if (!c) return;
      // la caméra revient derrière le véhicule quand on roule sans toucher la souris
      if (time - this.lastCamInput > 1.2 && Math.abs(c.speed) > 3) {
        const back = c.speed < -3 ? c.yaw + Math.PI : c.yaw;
        let d = back - this.camYaw; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
        this.camYaw += d * Math.min(1, dt * 2.5);
        this.camPitch += (-0.18 - this.camPitch) * Math.min(1, dt * 2);
      }
      pivot = c.pos.clone().add(new THREE.Vector3(0, c.def.hei + 0.6, 0));
      dist = c.def.len + 3.2;
      if (this.aiming) { dist *= 0.7; shoulder = 0.8; }
    } else {
      pivot = this.pos.clone().add(new THREE.Vector3(0, this.alive ? 1.62 : 0.6, 0));
      dist = this.aiming ? 2.5 : 3.9;
      shoulder = this.aiming ? 1.0 : 0.55;
      if (scoped) { dist = 0; shoulder = 0; }
    }
    this.camDist += (dist - this.camDist) * Math.min(1, dt * 10);
    const dir = new THREE.Vector3(Math.sin(this.camYaw) * Math.cos(this.camPitch), Math.sin(this.camPitch), Math.cos(this.camYaw) * Math.cos(this.camPitch));
    this.camDir = dir;
    const right = new THREE.Vector3(-Math.cos(this.camYaw), 0, Math.sin(this.camYaw));
    const base = pivot.clone().addScaledVector(right, shoulder);
    // collision caméra / bâtiments
    let d = this.camDist;
    if (d > 0.1) {
      const back = dir.clone().negate();
      const ray = new THREE.Ray(base, back);
      const hp = new THREE.Vector3();
      for (const b of this.boxes) if (ray.intersectBox(b, hp)) { const hd = hp.distanceTo(base); if (hd < d) d = Math.max(0.2, hd - 0.3); }
    }
    cam.position.copy(base).addScaledVector(dir, -d);
    if (cam.position.y < 0.3) cam.position.y = 0.3;
    if (this.camShake > 0) {
      cam.position.x += (Math.random() - 0.5) * this.camShake * 0.6;
      cam.position.y += (Math.random() - 0.5) * this.camShake * 0.6;
      this.camShake = Math.max(0, this.camShake - dt * 2);
    }
    cam.lookAt(cam.position.clone().add(dir));
    let fov = 70;
    if (this.aiming) fov = 70 / w.zoom;
    if (inVeh && this.driving) fov += Math.min(14, Math.abs(this.car.speed) * 0.22);
    if (Math.abs(cam.fov - fov) > 0.1) { cam.fov += (fov - cam.fov) * Math.min(1, dt * 12); cam.updateProjectionMatrix(); }
    this.ch.root.visible = this.ch.root.visible && !scoped;
    // ombre portée suivant le joueur
    // cycle jour / nuit, synchronisé sur l'heure du serveur
    const serverNow = performance.now() + (this.offset != null ? this.offset : Date.now() - performance.now());
    this.night = applyTimeOfDay(this.world, this.scene, (serverNow / DAY_CYCLE + 0.35) % 1, pivot);
    for (const m of HEADLIGHT_MATS()) m.emissiveIntensity = 0.8 + this.night * 2.5;
    this.updateHeadlight();
    this.audio.setListener(cam.position.x, cam.position.y, cam.position.z);
  }

  updateAudio(dt) {
    if (!this.audio.ok) return;
    if (this.flying && this.alive) { if (!this.windS) this.windS = this.audio.wind(); this.windS && this.windS.set(Math.min(0.35, 0.05 + (this.flySpeed || 0) / 200), this.flySpeed || 0); }
    else if (this.windS) { this.windS.stop(); this.windS = null; }
    const car = this.car;
    if (this.driving && car && !car.dead) {
      if (!this.engine) this.engine = this.audio.engine();
      this.engine && this.engine.set(car.rpm, 0.22, car.type === 3 ? 1 : car.def.bike ? 2 : 0);
    } else if (this.engine) { this.engine.stop(); this.engine = null; }
    if (car && car.horn) { if (!this.hornS) this.hornS = this.audio.horn(); this.hornS && this.hornS.set(0.28); }
    else if (this.hornS) { this.hornS.stop(); this.hornS = null; }
    if (car && car.siren && !car.dead) { if (!this.sirenS) this.sirenS = this.audio.siren(); this.sirenS && this.sirenS.set(0.18); }
    else if (this.sirenS) { this.sirenS.stop(); this.sirenS = null; }
    // sirènes de police : volume selon la voiture la plus proche
    let best = 0;
    for (const p of this.police.values()) best = Math.max(best, this.audio.distGain(p.pos, 15, 260));
    if (best > 0.01) { if (!this.policeSiren) this.policeSiren = this.audio.siren(); this.policeSiren && this.policeSiren.set(best * 0.22); }
    else if (this.policeSiren) { this.policeSiren.stop(); this.policeSiren = null; }
    // alarme des braquages en cours
    this.alarmT -= dt;
    if (this.alarmT <= 0) {
      this.alarmT = 0.7;
      for (const h of this.heists) if (h.active) this.audio.alarm(new THREE.Vector3(h.x, 2, h.z));
    }
  }

  updateHud(prompt, time) {
    const hud = this.hud;
    const w = WEAPONS[this.weapon];
    hud.setPrompt(this.alive && !this.menuOpen() ? prompt : null);
    hud.setWeapon(this.weapon, this.ammo[this.weapon], this.reloadT > 0);
    hud.setVehicle(this.driving ? this.car : null);
    hud.setCrosshair(this.alive && (!this.driving || this.aiming || true), this.aiming && w.scope);
    let near = false;
    for (const p of this.police.values()) if (p.pos.distanceTo(this.pos) < 85) near = true;
    hud.setWanted(this.wanted, this.wanted > 0 && !near);
    // barre de braquage
    let hb = null;
    for (const h of this.heists) if (h.active && Math.hypot(h.x - this.pos.x, h.z - this.pos.z) < 40) hb = h;
    hud.setHeist(hb ? hb.name : null, hb ? hb.progress : null);
    // minicarte (10 fois par seconde)
    if (((time * 10) | 0) !== this.mmT) {
      this.mmT = (time * 10) | 0;
      const others = [];
      for (const r of this.remotes.values()) { const p = r.mode === 1 && r.car ? r.car.pos : r.pos; others.push({ x: p.x, z: p.z, color: r.color }); }
      const facing = this.driving && this.car ? this.car.yaw : this.yaw;
      hud.arrowRot = -(facing - this.camYaw);
      hud.mmExtra = [...this.traffic.values()].map(c => c.pos);
      hud.minimap(this.map, this.pos, this.camYaw, others, [...this.police.values()].map(p => p.pos), this.heists, this.pickups);
    }
  }

  // visée assistée (amélioration Précision) : attire la caméra vers la cible la plus proche du réticule
  updateAimAssist(dt, on) {
    const lvl = aimAssist(this.up);
    if (!on || lvl < 2 || !this.alive) { this.assistTarget = null; this.hud.aimTarget(null); return; }
    const cone = [0, 0, 0.06, 0.09, 0.12, 0.17][lvl];
    const range = WEAPONS[this.weapon].range;
    const cam = this.camera.position;
    let best = null, bestA = cone;
    const cands = [];
    for (const r of this.remotes.values()) if (r.alive && r.mode === 0) cands.push(r.pos.clone().setY(r.pos.y + 1.25));
    for (const p of this.police.values()) cands.push(p.pos.clone().setY(1.1));
    for (const q of this.peds.values()) if (q.state !== 2 && q.ch.root.visible) cands.push(q.pos.clone().setY(q.pos.y + 1.2));
    const dir = new THREE.Vector3();
    for (const c of cands) {
      dir.copy(c).sub(cam);
      const d = dir.length();
      if (d > range || d < 1) continue;
      dir.divideScalar(d);
      const a = dir.angleTo(this.camDir);
      if (a < bestA) {
        const h = this.raycast(new THREE.Ray(cam.clone(), dir.clone()), d + 1, Math.max(0, this.camDist - 0.6));
        if (h && h.solid && h.d < d - 1) continue; // un mur bloque
        bestA = a; best = c;
      }
    }
    this.assistTarget = best;
    if (!best) { this.hud.aimTarget(null); return; }
    dir.copy(best).sub(cam).normalize();
    const ty = Math.atan2(dir.x, dir.z), tp = Math.asin(clamp(dir.y, -1, 1));
    const k = lvl >= 5 ? 1 : Math.min(1, dt * (2 + lvl * 1.5));
    let dy = ty - this.camYaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
    this.camYaw += dy * k; this.camPitch += (tp - this.camPitch) * k;
    const v = best.clone().project(this.camera);
    this.hud.aimTarget((v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight, lvl >= 5);
  }

  // traces de pneus, fumée et crissement quand la voiture dérape
  updateSkids(dt) {
    const car = this.car;
    const sliding = car && this.driving && !car.dead && car.slip > 2.6 && Math.abs(car.speed) > 5 && !car.def.bike;
    if (this.audio.ok) {
      if (sliding) { if (!this.screech) this.screech = this.audio.screech(); this.screech && this.screech.set(Math.min(0.25, (car.slip - 2) * 0.05)); }
      else if (this.screech) { this.screech.stop(); this.screech = null; }
    }
    this.skidT -= dt;
    if (sliding && this.skidT <= 0) {
      this.skidT = 0.03;
      if (!this.skidGeo) { this.skidGeo = new THREE.PlaneGeometry(0.3, 0.9); this.skidGeo.rotateX(-Math.PI / 2); this.skidMat = new THREE.MeshBasicMaterial({ color: '#111', transparent: true, opacity: 0.45, depthWrite: false }); }
      const sx = Math.cos(car.yaw), sz = -Math.sin(car.yaw), bx = -Math.sin(car.yaw) * car.def.len * 0.32, bz = -Math.cos(car.yaw) * car.def.len * 0.32;
      for (const side of [-1, 1]) {
        let m = this.skids.length >= 240 ? this.skids.shift() : new THREE.Mesh(this.skidGeo, this.skidMat);
        m.position.set(car.pos.x + bx + sx * side * (car.def.wid / 2 - 0.25), car.pos.y + 0.02, car.pos.z + bz + sz * side * (car.def.wid / 2 - 0.25));
        m.rotation.y = car.yaw;
        if (!m.parent) this.scene.add(m);
        this.skids.push(m);
        if (Math.random() < 0.3) this.fx.smoke(m.position.clone().setY(m.position.y + 0.3));
      }
    }
  }

  // phares du véhicule local la nuit
  updateHeadlight() {
    const on = this.driving && this.car && !this.car.dead && this.night > 0.35;
    if (on && !this.headlight) {
      this.headlight = new THREE.SpotLight('#fff3d0', 0, 70, 0.55, 0.5, 1.2);
      this.headTarget = new THREE.Object3D();
      this.scene.add(this.headlight, this.headTarget);
      this.headlight.target = this.headTarget;
    }
    if (!this.headlight) return;
    this.headlight.visible = !!on;
    if (!on) return;
    const c = this.car, fx = Math.sin(c.yaw), fz = Math.cos(c.yaw);
    this.headlight.intensity = 60 * this.night;
    this.headlight.position.set(c.pos.x + fx * c.def.len * 0.5, c.pos.y + 1, c.pos.z + fz * c.def.len * 0.5);
    this.headTarget.position.set(c.pos.x + fx * 20, 0, c.pos.z + fz * 20);
  }

  sendState() {
    const p = this.pos;
    const mode = this.driving && this.car ? 1 : this.passengerOf ? 2 : 0;
    const anim = (this.anim & 7) | (this.aiming || this.fireCd > 0 ? 8 : 0) | (this.superOn ? 16 : 0);
    const m = { t: 'u', p: [r2(p.x), r2(p.y), r2(p.z), r2(this.yaw), r2(this.camPitch), anim, this.weapon, mode] };
    const c = this.car;
    if (c) {
      const flags = (c.occupied ? CAR_OCCUPIED : 0) | (c.horn ? CAR_HORN : 0) | (c.siren ? CAR_SIREN : 0) | (c.dead ? CAR_DEAD : 0);
      m.c = [c.type, c.colorIdx | 0, r2(c.pos.x), r2(c.pos.y), r2(c.pos.z), r2(c.yaw), r2(c.speed), Math.round(c.hp), flags];
    }
    if (this.passengerOf) m.pass = this.passengerOf;
    this.net.send(m);
  }

  dispose() {
    this.running = false;
    this.unsubs.forEach(u => u());
    cancelAnimationFrame(this.raf);
    this.input.unlock();
    for (const r of this.remotes.values()) r.dispose();
    if (this.screech) this.screech.stop();
    [this.engine, this.hornS, this.sirenS, this.policeSiren, this.windS].forEach(s => s && s.stop());
    this.renderer.dispose();
    this.renderer.domElement.remove();
    this.hud.show(false);
  }
}
