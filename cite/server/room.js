// Salon : état partagé dont le serveur est maître (braquages, argent, police, dégâts, ramassages).
import { MAX_PLAYERS, NET_RATE, PLAYER_HP, MAX_ARMOR, RESPAWN_DELAY, RECONNECT_GRACE, INTERACT_DIST, PICKUP_DIST, MAX_WANTED, clamp, r2 } from '../shared/constants.js';
import { WEAPONS, WI, HEADSHOT_MULT, POLICE_CAR_HP, SUPER_PUNCH_MULT, SUPER_DMG_TAKEN } from '../shared/weapons.js';
import { VEHICLES } from '../shared/vehicles.js';
import { buildMap, lineClear, collideCircle, nearestRoadIndex, WORLD } from '../shared/map.js';
import { UPGRADES, UPGRADE_MAX, upgradeCost, emptyLevels, sanitizeLevels, maxHp, maxArmor, spawnArmor, dmgMult, evadeMult, regenRate } from '../shared/upgrades.js';
import { City, TRAFFIC_HP } from './city.js';

const MAP = buildMap();
const DT = 1 / NET_RATE;
const now = () => Date.now();
const newToken = () => Array.from({ length: 24 }, () => ((Math.random() * 16) | 0).toString(16)).join('');

export class Room {
  constructor(code, onEmpty) {
    this.code = code;
    this.onEmpty = onEmpty;
    this.players = new Map();
    this.nextId = 1;
    this.state = 'lobby';
    this.police = [];
    this.nextPoliceId = 1;
    this.policeSpawnCd = 0;
    this.pickups = MAP.pickups.map(p => ({ ...p, active: true, respawnAt: 0 }));
    this.heists = MAP.heists.map(h => ({ ...h, active: false, progress: 0, readyAt: 0, participants: new Set(), emptyT: 0 }));
    this.tickN = 0;
    this.city = new City(MAP);
    this.timer = setInterval(() => this.tick(), 1000 / NET_RATE);
  }

  get connectedCount() { let n = 0; for (const p of this.players.values()) if (p.connected) n++; return n; }

  // ---------- gestion des joueurs ----------
  makePlayer(id, ws, name, color) {
    const spawn = MAP.spawns[(id - 1) % MAP.spawns.length];
    return {
      id, ws, name, color, token: newToken(),
      connected: !!ws, discAt: ws ? 0 : now(), host: false,
      pos: [spawn[0], 0.2, spawn[1]], st: null, car: null, mode: 0,
      hp: PLAYER_HP, armor: 0, alive: true, respawnAt: 0,
      money: 0, pending: 0, kills: 0, deaths: 0, wanted: 0, unseenT: 0, heat: 0, earned: 0, up: emptyLevels(), lastHurt: 0,
      lastFire: {}, lastRocket: 0, lastMsg: 0, msgCount: 0,
    };
  }

  addPlayer(ws, name, color, profile) {
    if (this.players.size >= MAX_PLAYERS) return null;
    const p = this.makePlayer(this.nextId++, ws, name, color);
    // progression sauvegardée sur l'appareil du joueur (partie entre amis : on lui fait confiance)
    if (profile && typeof profile === 'object') {
      p.money = clamp(Math.floor(+profile.money || 0), 0, 1e7);
      p.up = sanitizeLevels(profile.up);
      p.hp = maxHp(p.up); p.armor = spawnArmor(p.up);
    }
    p.host = this.players.size === 0;
    this.players.set(p.id, p);
    this.sendJoined(p);
    this.note(`${p.name} a rejoint le salon`, p.id);
    this.broadcastLobby();
    if (this.state === 'game') this.send(p, { t: 'start', spawn: p.pos });
    return p;
  }

  // reconstruction du salon par un nouvel hôte (mode pair-à-pair, après départ de l'ancien hôte)
  restore(rows, state, selfId) {
    this.state = state === 'game' ? 'game' : 'lobby';
    let max = 0;
    for (const r of rows) {
      const [id, name, color, money, pending, kills, deaths, wanted, hp, armor, alive, , , earned, up] = r;
      const p = this.makePlayer(id, null, name, color);
      Object.assign(p, { money, pending, kills, deaths, wanted, armor, earned: earned | 0, up: sanitizeLevels(up), migrated: true, host: id === selfId });
      p.hp = hp > 0 ? hp : maxHp(p.up);
      if (!alive) { p.alive = false; p.hp = 0; p.wanted = 0; p.respawnAt = now() + 2000; }
      this.players.set(id, p);
      max = Math.max(max, id);
    }
    this.nextId = max + 1;
  }

  resume(ws, token, id = 0) {
    for (const p of this.players.values()) {
      if (p.token === token || (p.migrated && p.id === id)) {
        if (p.migrated && token) { p.token = token; p.migrated = false; }
        if (p.ws && p.ws !== ws) { try { p.ws.close(4000, 'remplacé'); } catch {} }
        p.ws = ws; p.connected = true; p.discAt = 0;
        if (![...this.players.values()].some(q => q.host && q.connected)) this.setHost(p);
        this.sendJoined(p, true);
        this.note(`${p.name} est de retour`, p.id);
        this.broadcastLobby();
        if (this.state === 'game') this.send(p, { t: 'start', spawn: p.pos, resume: true });
        return p;
      }
    }
    return null;
  }

  sendJoined(p, resumed = false) {
    this.send(p, {
      t: 'joined', code: this.code, id: p.id, token: p.token, state: this.state, resumed,
      pickups: this.pickups.map(k => [k.id, k.active ? 1 : 0]),
      stats: this.statsPayload(),
    });
  }

  disconnect(p) {
    if (!this.players.has(p.id)) return;
    p.connected = false; p.ws = null; p.discAt = now();
    this.note(`${p.name} s'est déconnecté (reconnexion possible)`);
    if (p.host) this.migrateHost(p);
    this.broadcastLobby();
    if (this.connectedCount === 0) this.emptySince = now();
  }

  leave(p) {
    if (!this.players.has(p.id)) return;
    this.players.delete(p.id);
    this.note(`${p.name} a quitté le salon`);
    this.broadcast({ t: 'gone', id: p.id });
    if (p.host) this.migrateHost(p);
    for (const u of this.police) if (u.target === p.id) u.target = 0;
    this.broadcastLobby();
    if (this.players.size === 0) this.destroy();
  }

  migrateHost(old) {
    old.host = false;
    const next = [...this.players.values()].find(q => q.connected && q !== old);
    if (next) this.setHost(next);
    else old.host = this.players.has(old.id); // personne d'autre : garde le rôle en attendant
  }
  setHost(p) {
    for (const q of this.players.values()) q.host = false;
    p.host = true;
    this.note(`${p.name} est maintenant chef du salon`);
  }

  destroy() {
    clearInterval(this.timer);
    this.onEmpty(this.code);
  }

  // ---------- envoi ----------
  send(p, msg) {
    if (p.ws && p.ws.readyState === 1) p.ws.send(JSON.stringify(msg));
  }
  broadcast(msg, exceptId = 0) {
    const s = JSON.stringify(msg);
    for (const p of this.players.values()) if (p.id !== exceptId && p.ws && p.ws.readyState === 1) p.ws.send(s);
  }
  note(m, exceptId = 0) { this.broadcast({ t: 'n', m }, exceptId); }
  broadcastLobby() {
    this.broadcast({
      t: 'lobby', state: this.state,
      players: [...this.players.values()].map(p => ({ id: p.id, name: p.name, color: p.color, host: p.host, on: p.connected })),
    });
  }
  statsPayload() {
    return [...this.players.values()].map(p => [p.id, p.name, p.color, p.money, p.pending, p.kills, p.deaths, p.wanted, Math.round(p.hp), Math.round(p.armor), p.alive ? 1 : 0, p.host ? 1 : 0, p.connected ? 1 : 0, p.earned, p.up, maxHp(p.up), maxArmor(p.up)]);
  }

  // ---------- messages ----------
  onMessage(p, m) {
    switch (m.t) {
      case 'start':
        if (p.host && this.state === 'lobby') {
          this.state = 'game';
          for (const q of this.players.values()) this.send(q, { t: 'start', spawn: q.pos });
          this.broadcastLobby();
        }
        break;
      case 'leave': this.leave(p); break;
      case 'u': this.onState(p, m); break;
      case 'c': {
        const txt = String(m.m || '').replace(/[<>]/g, '').slice(0, 140).trim();
        if (!txt) return;
        const t = now();
        if (t - p.lastMsg < 400) return;
        p.lastMsg = t;
        this.broadcast({ t: 'c', id: p.id, n: p.name, col: p.color, m: txt });
        break;
      }
      case 'f': this.onFire(p, m); break;
      case 'ex': this.onExplosion(p, m); break;
      case 'ram': this.onRam(p, m); break;
      case 'pick': this.onPick(p, m); break;
      case 'heist': this.onHeist(p, m); break;
      case 'buy': this.onBuy(p, m.u | 0); break;
      case 'super': p.super = !!m.on; break;
      case 'jack': this.onJack(p, m.id | 0); break;
      case 'rampd': this.onRamPed(p, m.id | 0, +m.s || 0); break;
      case 'vd': { // dégâts de véhicule transmis au propriétaire (tirs sur une voiture)
        const o = this.players.get(m.o);
        if (o && o.car) this.send(o, { t: 'vd', a: clamp(+m.a || 0, 0, 400), by: p.id });
        break;
      }
    }
  }

  // position connue du joueur (voiture s'il conduit)
  posOf(p) { return p.pos; }

  onState(p, m) {
    if (!Array.isArray(m.p) || m.p.length < 8) return;
    const v = m.p.map(Number);
    if (v.some(x => !Number.isFinite(x))) return;
    v[0] = clamp(v[0], -WORLD, WORLD); v[2] = clamp(v[2], -WORLD, WORLD); v[1] = clamp(v[1], -5, 200);
    p.st = v.map(r2);
    if (p.alive) p.pos = [v[0], v[1], v[2]];
    p.mode = v[7] | 0;
    if (Array.isArray(m.c) && m.c.length >= 9) {
      const c = m.c.map(Number);
      if (c.every(Number.isFinite) && c[0] >= 0 && c[0] < VEHICLES.length) { c[2] = clamp(c[2], -WORLD, WORLD); c[4] = clamp(c[4], -WORLD, WORLD); p.car = c.map(r2); }
    } else p.car = null;
    if (Number.isFinite(+m.pass)) p.pass = +m.pass; else p.pass = 0;
  }

  targetPos(id) {
    if (typeof id !== 'string') return null;
    const k = id[0], n = +id.slice(1);
    if (k === 'p') { const q = this.players.get(n); return q && q.alive ? q.pos : null; }
    if (k === 'c') { const u = this.police.find(u => u.id === n); return u ? [u.x, 1, u.z] : null; }
    if (k === 'v') { const q = this.players.get(n); return q && q.car ? [q.car[2], q.car[3], q.car[4]] : null; }
    if (k === 't') { const c = this.city.traffic.find(c => c.id === n); return c ? [c.x, 1, c.z] : null; }
    if (k === 'n') { const q = this.city.peds.find(q => q.id === n); return q && q.state !== 2 ? [q.x, 1, q.z] : null; }
    return null;
  }

  onFire(p, m) {
    if (!p.alive || this.state !== 'game') return;
    const w = WEAPONS[m.w | 0];
    if (!w || (w.secret && !p.super)) return;
    const t = now();
    const last = p.lastFire[w.id] || 0;
    if (t - last < w.rate * 1000 * 0.7) return; // cadence anormale : tir ignoré
    p.lastFire[w.id] = t;
    if (w.projectile) p.lastRocket = t;
    // diffusion visuelle (traçante + son)
    this.broadcast({ t: 'f', id: p.id, w: m.w | 0, o: m.o, e: m.e, r: w.projectile ? 1 : 0, s: p.super ? 1 : 0 }, p.id);
    if (!w.melee || p.super) this.city.scare(p.pos[0], p.pos[2], w.melee ? 15 : 35);
    if (!Array.isArray(m.h)) return;
    let pelletsLeft = w.pellets;
    for (const h of m.h.slice(0, 8)) {
      if (!Array.isArray(h)) continue;
      const [tid, cntRaw, hs] = h;
      const cnt = clamp(cntRaw | 0, 1, pelletsLeft);
      pelletsLeft -= cnt;
      const tp = this.targetPos(tid);
      if (!tp) continue;
      const d = Math.hypot(tp[0] - p.pos[0], tp[2] - p.pos[2]);
      if (d > (w.melee ? 7 : w.range * 1.15 + 12)) continue; // hors de portée : refusé
      let dmg = w.dmg * cnt * (hs ? HEADSHOT_MULT : 1) * dmgMult(p.up) * (w.melee && p.super ? SUPER_PUNCH_MULT : 1);
      // recul des coups de poing (énorme avec la super force)
      const kb = w.melee ? (p.super ? 28 : 3) : 0;
      const kdx = tp[0] - p.pos[0], kdz = tp[2] - p.pos[2], kl = Math.hypot(kdx, kdz) || 1;
      const kv = [r2(kdx / kl * kb), r2(kb * (p.super ? 0.45 : 0.2)), r2(kdz / kl * kb)];
      if (tid[0] === 'p') {
        const q = this.players.get(+tid.slice(1));
        if (q && q !== p) { this.damage(q, dmg, p, m.w | 0); if (kb && q.alive) this.send(q, { t: 'kb', v: kv }); }
      } else if (tid[0] === 'c') {
        this.damagePolice(+tid.slice(1), dmg, p);
      } else if (tid[0] === 't') {
        this.damageTraffic(+tid.slice(1), dmg, p);
      } else if (tid[0] === 'n') {
        this.knockPed(+tid.slice(1), p);
      } else if (tid[0] === 'v') {
        const q = this.players.get(+tid.slice(1));
        if (q) this.send(q, { t: 'vd', a: dmg, by: p.id, push: kb ? kv : undefined });
      }
      if (pelletsLeft <= 0) break;
    }
  }

  onExplosion(p, m) {
    if (!Array.isArray(m.p) || m.p.length < 3) return;
    const pos = m.p.map(Number);
    if (pos.some(x => !Number.isFinite(x))) return;
    const kind = m.k === 'c' ? 'c' : 'r';
    if (kind === 'r') {
      if (now() - p.lastRocket > 8000) return;
      if (Math.hypot(pos[0] - p.pos[0], pos[2] - p.pos[2]) > 340) return;
    } else {
      if (!p.car || Math.hypot(pos[0] - p.car[2], pos[2] - p.car[4]) > 25) return;
    }
    const radius = kind === 'r' ? 8 : 7, base = kind === 'r' ? 140 : 90;
    this.broadcast({ t: 'ex', p: pos.map(r2), k: kind, by: p.id });
    this.splash(pos, radius, base * (kind === 'r' ? dmgMult(p.up) : 1), kind === 'r' ? p : null, WI.rocket);
  }

  splash(pos, radius, base, attacker, weapon) {
    for (const q of this.players.values()) {
      if (!q.alive) continue;
      const d = Math.hypot(q.pos[0] - pos[0], q.pos[1] - pos[1], q.pos[2] - pos[2]);
      if (d < radius) this.damage(q, base * (1 - d / radius) * (q.mode === 1 ? 0.6 : 1), attacker, weapon);
    }
    for (const u of [...this.police]) {
      const d = Math.hypot(u.x - pos[0], u.z - pos[2]);
      if (d < radius) this.damagePolice(u.id, base * 1.4 * (1 - d / radius), attacker);
    }
    for (const c of [...this.city.traffic]) {
      const d = Math.hypot(c.x - pos[0], c.z - pos[2]);
      if (d < radius) this.damageTraffic(c.id, base * 1.5 * (1 - d / radius), attacker);
    }
    for (const q of this.city.peds) if (q.state !== 2 && Math.hypot(q.x - pos[0], q.z - pos[2]) < radius) this.knockPed(q.id, attacker);
    this.city.scare(pos[0], pos[2], 50);
  }

  onRam(p, m) {
    const q = this.players.get(m.id | 0);
    if (!q || q === p || !q.alive || !p.car) return;
    const s = clamp(+m.s || 0, 0, 80);
    if (s < 7) return;
    if (Math.hypot(q.pos[0] - p.car[2], q.pos[2] - p.car[4]) > 9) return;
    this.damage(q, Math.min(140, s * 2.6 * dmgMult(p.up)), p, -1);
  }

  onPick(p, m) {
    const k = this.pickups.find(x => x.id === (m.id | 0));
    if (!k || !k.active || !p.alive) return;
    if (Math.hypot(k.x - p.pos[0], k.z - p.pos[2]) > PICKUP_DIST + 2) return;
    if (k.kind === 'health') { if (p.hp >= maxHp(p.up)) return; p.hp = Math.min(maxHp(p.up), p.hp + 50); }
    else if (k.kind === 'armor') { if (p.armor >= maxArmor(p.up)) return; p.armor = Math.min(maxArmor(p.up), p.armor + 50); }
    else { this.earn(p, 500); }
    k.active = false; k.respawnAt = now() + 30000;
    this.broadcast({ t: 'pk', id: k.id, a: 0, by: p.id, kind: k.kind });
    this.sendStats();
  }

  onHeist(p, m) {
    const h = this.heists.find(x => x.id === (m.id | 0));
    if (!h || !p.alive || this.state !== 'game') return;
    if (Math.hypot(h.x - p.pos[0], h.z - p.pos[2]) > INTERACT_DIST + 1.5) { this.send(p, { t: 'n', m: 'Trop loin pour lancer le braquage' }); return; }
    if (h.active) return;
    if (now() < h.readyAt) { this.send(p, { t: 'n', m: `${h.name} : revenez dans ${Math.ceil((h.readyAt - now()) / 1000)} s` }); return; }
    h.active = true; h.progress = 0; h.emptyT = 0; h.participants = new Set([p.id]);
    this.raiseWanted(p, Math.max(1, h.wanted - 1));
    this.broadcast({ t: 'h', id: h.id, s: 'start', by: p.name });
  }

  // ---------- santé / dégâts ----------
  damage(q, amount, attacker, weapon) {
    if (!q.alive || amount <= 0) return;
    if (q.super) amount *= SUPER_DMG_TAKEN;
    let a = amount;
    if (q.armor > 0) { const ab = Math.min(q.armor, a * 0.7); q.armor -= ab; a -= ab; }
    q.hp -= a; q.lastHurt = now();
    const from = attacker && attacker.pos ? [r2(attacker.pos[0]), r2(attacker.pos[2])] : attacker && attacker.from ? attacker.from : null;
    this.send(q, { t: 'dmg', a: Math.round(amount), by: attacker ? attacker.id : 0, from });
    if (attacker && attacker !== q) this.send(attacker, { t: 'hit', k: q.hp <= 0 ? 1 : 0, a: Math.round(amount) });
    if (q.hp <= 0) this.kill(q, attacker, weapon);
  }

  kill(q, attacker, weapon) {
    q.hp = 0; q.alive = false; q.deaths++;
    q.respawnAt = now() + RESPAWN_DELAY * 1000;
    if (attacker && attacker !== q && attacker.kills !== undefined) attacker.kills++;
    if (q.pending > 0) {
      const kept = Math.floor(q.pending / 2);
      this.send(q, { t: 'n', m: `Vous avez perdu la moitié du butin (${q.pending - kept} $)` });
      this.earn(q, kept); q.pending = 0;
    }
    q.wanted = 0;
    this.broadcast({ t: 'k', a: attacker ? (attacker.name || 'Police') : null, ac: attacker ? attacker.color : null, v: q.name, vc: q.color, vid: q.id, w: weapon });
    this.sendStats();
  }

  respawn(q) {
    const s = MAP.spawns[(Math.random() * MAP.spawns.length) | 0];
    q.hp = maxHp(q.up); q.armor = spawnArmor(q.up); q.alive = true;
    q.pos = [s[0] + (Math.random() - 0.5) * 3, 0.2, s[1]];
    this.send(q, { t: 'rs', p: q.pos });
    this.sendStats();
  }

  raiseWanted(p, level) {
    const old = p.wanted;
    p.wanted = clamp(Math.max(p.wanted, level), 0, MAX_WANTED);
    p.unseenT = 0;
    if (p.wanted !== old) this.sendStats();
  }

  // ---------- police ----------
  damagePolice(id, dmg, attacker) {
    const u = this.police.find(x => x.id === id);
    if (!u) return;
    u.hp -= dmg;
    if (attacker) { this.raiseWanted(attacker, 2); this.send(attacker, { t: 'hit', k: u.hp <= 0 ? 1 : 0 }); }
    if (u.hp <= 0) {
      this.police.splice(this.police.indexOf(u), 1);
      this.broadcast({ t: 'ex', p: [r2(u.x), 0.8, r2(u.z)], k: 'c', by: 0 });
      if (attacker) this.raiseWanted(attacker, Math.min(MAX_WANTED, attacker.wanted + 1));
      this.policeSpawnCd = 3;
    }
  }

  spawnPolice(target) {
    const { roads } = MAP;
    const tp = target.pos;
    for (let tries = 0; tries < 30; tries++) {
      const i = (Math.random() * roads.length) | 0, j = (Math.random() * roads.length) | 0;
      const x = roads[i], z = roads[j];
      const d = Math.hypot(x - tp[0], z - tp[2]);
      if (d < 90 || d > 220) continue;
      this.police.push({ id: this.nextPoliceId++, x, z, yaw: Math.atan2(tp[0] - x, tp[2] - z), speed: 0, hp: POLICE_CAR_HP, target: target.id, wi: i, wj: j, wx: x, wz: z, shootCd: 2, lastI: -1, lastJ: -1 });
      return;
    }
  }

  updatePolice(dt) {
    const players = [...this.players.values()].filter(p => p.connected || p.wanted > 0);
    // effectif voulu : 1 voiture par étoile, 10 maximum
    let want = 0;
    for (const p of players) if (p.alive && p.wanted > 0) want += p.wanted;
    want = Math.min(want, 10);
    this.policeSpawnCd -= dt;
    // affectation des cibles
    const wantedPl = players.filter(p => p.alive && p.wanted > 0);
    for (const u of this.police) {
      const t = this.players.get(u.target);
      if (!t || !t.alive || t.wanted === 0) {
        u.target = 0;
        const cand = wantedPl.filter(p => this.police.filter(v => v.target === p.id).length < p.wanted);
        if (cand.length) { cand.sort((a, b) => Math.hypot(a.pos[0] - u.x, a.pos[2] - u.z) - Math.hypot(b.pos[0] - u.x, b.pos[2] - u.z)); u.target = cand[0].id; }
      }
    }
    // retrait des unités inutiles
    for (let k = this.police.length - 1; k >= 0; k--) {
      const u = this.police[k];
      if (!u.target) { u.idle = (u.idle || 0) + dt; if (u.idle > 4) this.police.splice(k, 1); }
      else u.idle = 0;
    }
    if (this.police.length < want && this.policeSpawnCd <= 0) {
      const cand = wantedPl.filter(p => this.police.filter(v => v.target === p.id).length < p.wanted);
      if (cand.length) { this.spawnPolice(cand[(Math.random() * cand.length) | 0]); this.policeSpawnCd = 2.5; }
    }

    const { roads } = MAP;
    for (const u of this.police) {
      const t = this.players.get(u.target);
      let tx, tz, desired = 0;
      if (t) {
        const tp = t.pos;
        const d = Math.hypot(tp[0] - u.x, tp[2] - u.z);
        const los = lineClear(MAP, u.x, u.z, tp[0], tp[2]);
        if (los && d < 60) {
          tx = tp[0]; tz = tp[2];
          desired = d < 10 ? 0 : Math.min(30, d * 0.9);
          u.wi = -1;
        } else {
          if (u.wi < 0) { u.wi = nearestRoadIndex(MAP, u.x); u.wj = nearestRoadIndex(MAP, u.z); u.wx = roads[u.wi]; u.wz = roads[u.wj]; }
          if (Math.hypot(u.wx - u.x, u.wz - u.z) < 7) {
            // carrefour atteint : choisir le carrefour voisin qui rapproche le plus de la cible
            const opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [u.wi + a, u.wj + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < roads.length && b < roads.length);
            let best = null, bd = Infinity;
            for (const [a, b] of opts) {
              let dd = Math.hypot(roads[a] - tp[0], roads[b] - tp[2]);
              if (a === u.lastI && b === u.lastJ) dd += 40;
              if (dd < bd) { bd = dd; best = [a, b]; }
            }
            u.lastI = u.wi; u.lastJ = u.wj;
            u.wi = best[0]; u.wj = best[1]; u.wx = roads[u.wi]; u.wz = roads[u.wj];
          }
          tx = u.wx; tz = u.wz; desired = 32;
        }
        // tir
        u.shootCd -= dt;
        if (los && d < 38 && t.alive && u.shootCd <= 0) {
          u.shootCd = 1.1 + Math.random() * 0.6;
          const inCar = t.mode === 1 && t.car;
          const hit = Math.random() < (inCar ? 0.35 : 0.42);
          this.broadcast({ t: 'f', id: -u.id, w: WI.pistol, o: [r2(u.x), 1.4, r2(u.z)], e: [r2(tp[0] + (hit ? 0 : (Math.random() - 0.5) * 4)), r2(tp[1] + 1.2), r2(tp[2] + (hit ? 0 : (Math.random() - 0.5) * 4))] });
          if (hit) {
            if (inCar) this.send(t, { t: 'vd', a: 22, by: 0 });
            else this.damage(t, 7, { name: 'Police', color: '#2c5aa0', id: 0, from: [r2(u.x), r2(u.z)] }, WI.pistol);
          }
        }
        // être vu par la police remet le compteur d'évasion à zéro
        if ((los && d < 85) || d < 30) t.seenByPolice = true;
      } else { tx = u.x + Math.sin(u.yaw) * 10; tz = u.z + Math.cos(u.yaw) * 10; desired = 10; }

      const ty = Math.atan2(tx - u.x, tz - u.z);
      let dy = ty - u.yaw;
      while (dy > Math.PI) dy -= Math.PI * 2;
      while (dy < -Math.PI) dy += Math.PI * 2;
      u.yaw += clamp(dy, -2.4 * dt, 2.4 * dt);
      if (Math.abs(dy) > 1.2) desired = Math.min(desired, 9);
      u.speed += clamp(desired - u.speed, -30 * dt, 16 * dt);
      u.x += Math.sin(u.yaw) * u.speed * dt;
      u.z += Math.cos(u.yaw) * u.speed * dt;
      const pp = { x: u.x, z: u.z };
      if (collideCircle(MAP, pp, 1.6)) { u.speed *= 0.6; }
      u.x = pp.x; u.z = pp.z;
    }
    // séparation entre voitures de police
    for (let a = 0; a < this.police.length; a++) for (let b = a + 1; b < this.police.length; b++) {
      const A = this.police[a], B = this.police[b];
      const dx = B.x - A.x, dz = B.z - A.z, d = Math.hypot(dx, dz);
      if (d < 4 && d > 0.01) { const k = (4 - d) / 2 / d; A.x -= dx * k; A.z -= dz * k; B.x += dx * k; B.z += dz * k; }
    }
  }

  updateWanted(dt) {
    for (const p of this.players.values()) {
      if (p.wanted <= 0) { p.seenByPolice = false; continue; }
      if (p.seenByPolice) p.unseenT = 0;
      else p.unseenT += dt;
      p.seenByPolice = false;
      const need = (10 + p.wanted * 3) * evadeMult(p.up);
      if (p.unseenT >= need) {
        p.wanted = 0; p.unseenT = 0;
        if (p.pending > 0) {
          this.send(p, { t: 'n', m: `Police semée ! Butin encaissé : ${p.pending} $`, big: 1 });
          this.earn(p, p.pending); p.pending = 0;
        } else this.send(p, { t: 'n', m: 'Police semée !', big: 1 });
        this.sendStats();
      }
    }
  }

  updateHeists(dt) {
    for (const h of this.heists) {
      if (!h.active) continue;
      let inside = 0;
      for (const p of this.players.values()) {
        if (!p.alive) continue;
        if (Math.hypot(h.x - p.pos[0], h.z - p.pos[2]) < 12) { inside++; h.participants.add(p.id); }
      }
      if (inside) { h.progress += dt * (1 + 0.25 * (inside - 1)); h.emptyT = 0; }
      else h.emptyT += dt;
      if (h.emptyT > 15) {
        h.active = false; h.readyAt = now() + 20000;
        this.broadcast({ t: 'h', id: h.id, s: 'fail' });
        continue;
      }
      if (h.progress >= h.duration) {
        h.active = false; h.readyAt = now() + h.cooldown * 1000;
        const crew = [...h.participants].map(id => this.players.get(id)).filter(Boolean);
        const share = Math.floor(h.reward / Math.max(1, crew.length));
        for (const p of crew) { p.pending += share; this.raiseWanted(p, h.wanted); }
        this.broadcast({ t: 'h', id: h.id, s: 'done', crew: crew.map(p => p.name), share });
        this.sendStats();
      }
    }
  }

  sendStats() { this.broadcast({ t: 'st', s: this.statsPayload() }); }

  earn(p, n) { p.money += n; p.earned += n; }

  onBuy(p, u) {
    if (!UPGRADES[u]) return;
    const lvl = p.up[u];
    if (lvl >= UPGRADE_MAX) return;
    const cost = upgradeCost(lvl);
    if (p.money < cost) { this.send(p, { t: 'n', m: `Pas assez d'argent (${cost} $ nécessaires)` }); return; }
    p.money -= cost; p.up[u]++;
    if (UPGRADES[u].id === 'health' && p.alive) p.hp = Math.min(maxHp(p.up), p.hp + 20);
    if (UPGRADES[u].id === 'armor' && p.alive) p.armor = Math.min(maxArmor(p.up), p.armor + 20);
    this.send(p, { t: 'bought', u, l: p.up[u] });
    this.sendStats();
  }

  // ---------- circulation et piétons ----------
  damageTraffic(id, dmg, attacker) {
    const c = this.city.traffic.find(x => x.id === id);
    if (!c) return;
    c.hp -= dmg;
    c.cruise = 18; // le conducteur s'enfuit
    if (attacker) this.send(attacker, { t: 'hit', k: c.hp <= 0 ? 1 : 0, a: Math.round(dmg) });
    if (c.hp <= 0) {
      this.city.removeTraffic(id);
      this.broadcast({ t: 'ex', p: [r2(c.x), 0.8, r2(c.z)], k: 'c', by: 0 });
      this.splash([c.x, 0.8, c.z], 6, 70, null, WI.rocket);
    }
  }
  knockPed(id, attacker) {
    const q = this.city.knockPed(id);
    if (!q) return;
    if (attacker && attacker.id) { this.send(attacker, { t: 'hit', k: 1, a: 0 }); this.raiseWanted(attacker, 1); }
  }
  onRamPed(p, id, s) {
    const q = this.city.peds.find(x => x.id === id);
    if (!q || !p.car || s < 6) return;
    if (Math.hypot(q.x - p.car[2], q.z - p.car[4]) > 8) return;
    this.knockPed(id, p);
  }
  onJack(p, id) {
    const c = this.city.traffic.find(x => x.id === id);
    if (!c || !p.alive) return;
    if (Math.hypot(c.x - p.pos[0], c.z - p.pos[2]) > 6) return;
    this.city.removeTraffic(id);
    this.send(p, { t: 'jacked', v: c.type, c: c.color, x: r2(c.x), z: r2(c.z), yaw: r2(c.yaw), hp: c.hp / TRAFFIC_HP });
    this.city.scare(c.x, c.z, 20);
  }

  tick() {
    this.tickN++;
    const t = now();
    // suppression des joueurs déconnectés depuis trop longtemps
    for (const p of [...this.players.values()]) if (!p.connected && t - p.discAt > RECONNECT_GRACE) this.leave(p);
    if (!this.players.size) return;
    if (this.state !== 'game') return;

    for (const p of this.players.values()) if (!p.alive && t >= p.respawnAt) this.respawn(p);
    for (const k of this.pickups) if (!k.active && t >= k.respawnAt) { k.active = true; this.broadcast({ t: 'pk', id: k.id, a: 1 }); }
    this.updateHeists(DT);
    this.updatePolice(DT);
    this.updateWanted(DT);
    // régénération (amélioration Santé)
    for (const p of this.players.values()) {
      const rr = regenRate(p.up);
      if (rr && p.alive && t - p.lastHurt > 6000 && p.hp < maxHp(p.up)) p.hp = Math.min(maxHp(p.up), p.hp + rr * DT);
    }
    // circulation : obstacles = joueurs, voitures des joueurs, police, piétons
    const live = [...this.players.values()].filter(p => p.connected);
    const obst = [];
    for (const p of live) { obst.push({ x: p.pos[0], z: p.pos[2] }); if (p.car) obst.push({ x: p.car[2], z: p.car[4] }); }
    for (const u of this.police) obst.push(u);
    this.city.update(DT, live.map(p => p.pos), obst);

    // snapshot : états des joueurs (relayés) + police
    const P = [];
    for (const p of this.players.values()) {
      if (!p.st || !p.connected) continue;
      P.push([p.id, p.st, p.car, p.alive ? 1 : 0, p.pass || 0]);
    }
    const C = this.police.map(u => [u.id, r2(u.x), r2(u.z), r2(u.yaw), r2(u.speed), u.target]);
    const H = this.heists.filter(h => h.active).map(h => [h.id, r2(h.progress / h.duration)]);
    const city = this.city.snapshot();
    this.broadcast({ t: 's', T: t, P, C, H, R: city.R, N: city.N });
    if (this.tickN % 20 === 0) this.sendStats();
  }
}
