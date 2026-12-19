// Partie en ligne : l'hôte fait autorité (bots, dégâts, zone, ramassages),
// chaque invité simule son propre déplacement et envoie ses tirs.
import * as THREE from 'three';
import { Game, Zone, Pickup, r3, tracerColor, tracerLife } from './game.js';
import { Fighter } from './fighter.js';
import { PlayerController } from './player.js';
import { WEAPONS, WEAPON_ORDER, MODES, PLAYER, BOT_COLORS } from './config.js';
import { sound } from './audio.js';

const SNAP_RATE = 20, STATE_RATE = 30, INTERP = 0.1;
const _v = new THREE.Vector3();
const r2 = (x) => Math.round(x * 100) / 100;
const r4 = (x) => Math.round(x * 10000) / 10000;
const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const NORMALS = [[-1, 0, 0], [1, 0, 0], [0, -1, 0], [0, 1, 0], [0, 0, -1], [0, 0, 1]];

export class NetGame extends Game {
  // ======================= HÔTE =======================
  hostStart(net, opts, name, remotes) {
    this.net = net; this.role = 'host';
    this.evAll = []; this.evTo = new Map(); this.snapT = 0; this.snapN = 0;
    this.start(opts, name, remotes);
    for (const f of this.fighters) if (f.remote) this.net.sendTo(f.remote, this.startMsg(f));
  }
  soloStart(opts, name) { this.net = null; this.role = 'solo'; this.start(opts, name, []); }

  startMsg(f) {
    return {
      t: 'start', you: f.id, tm: this.time, end: this.endTime === Infinity ? -1 : this.endTime,
      opts: { mode: this.mode, killTarget: this.opts.killTarget, difficulty: this.opts.difficulty },
      roster: this.fighters.map(o => this.rosterEntry(o)),
      pk: this.pickupList(),
    };
  }
  rosterEntry(o) { return [o.id, o.name, o.color, o.isBot ? 1 : 0, o.remote ? 1 : 0, o.team, o.zombie ? 1 : 0, o.scale]; }
  onFighterAdded(f) { if (this.role === 'host') this.net.broadcast({ t: 'roster', add: [this.rosterEntry(f)] }); }
  onFighterRemoved(f) { if (this.role === 'host') this.net.broadcast({ t: 'roster', rm: [f.id] }); }
  pickupList() { return this.pickups.filter(p => !p.dead).map(p => [p.id, p.type, r2(p.pos.x), r2(p.pos.y), r2(p.pos.z), p.active ? 1 : 0]); }

  emit(ev, to) {
    if (this.role !== 'host') return;
    if (to) {
      if (!to.remote) return;
      if (!this.evTo.has(to.remote)) this.evTo.set(to.remote, []);
      this.evTo.get(to.remote).push(ev);
    } else this.evAll.push(ev);
  }

  onDamage(victim, attacker, amount, info) {
    super.onDamage(victim, attacker, amount, info);
    if (this.role === 'host' && victim.remote) {
      const from = info.from || (attacker && attacker !== victim ? attacker.pos : null);
      this.emit({ e: 'dm', f: from ? r3(from) : null, a: Math.round(amount), z: info.zone ? 1 : 0 }, victim);
    }
  }
  spawn(f, extra) {
    if (f.remote) f.spawnCount = (f.spawnCount || 0) + 1;
    super.spawn(f, extra);
  }

  hostTick(dt) {
    if (this.role !== 'host') return;
    // ramassage automatique des soins / boucliers / munitions pour les invités
    for (const f of this.fighters) {
      if (!f.remote || !f.alive) continue;
      for (const p of this.pickups) if (p.active && !WEAPONS[p.type] && p.pos.distanceToSquared(f.pos) < 2.5) this.collect(f, p, false);
    }
    this.snapT -= dt;
    if (this.snapT <= 0) {
      this.snapT = 1 / SNAP_RATE;
      this.snapN++;
      const snap = this.snapshot(this.pickupsDirty || this.snapN % 10 === 0);
      this.pickupsDirty = false;
      this.net.broadcast(snap);
    }
    this.flush();
  }
  flush() {
    if (!this.net) return;
    for (const id of this.net.conns.keys()) {
      const own = this.evTo.get(id) || [];
      const l = own.length ? this.evAll.concat(own) : this.evAll;
      if (l.length) this.net.sendTo(id, { t: 'ev', l });
    }
    this.evAll = []; this.evTo.clear();
  }
  snapshot(withPickups) {
    const s = {
      t: 's', tm: r2(this.time),
      f: this.fighters.map(f => [f.id, r2(f.pos.x), r2(f.pos.y), r2(f.pos.z), r4(f.yaw), r4(f.pitch), r2(f.vel.x), r2(f.vel.z),
        (f.alive ? 1 : 0) | (f.crouching ? 2 : 0) | (f.grounded ? 4 : 0) | (f.protectedNow ? 8 : 0) | (f.reloadT > 0 ? 16 : 0),
        WEAPON_ORDER.indexOf(f.current), Math.ceil(f.health), Math.ceil(f.shield), f.kills, f.deaths, Math.round(f.damageDealt), f.placement || 0]),
      r: this.rockets.map(r => [r2(r.pos.x), r2(r.pos.y), r2(r.pos.z), r4(r.dir.x), r4(r.dir.y), r4(r.dir.z), r.w === 'plasma' ? 1 : 0]),
    };
    if (this.waves) s.wv = [this.waves.wave, this.waves.state === 'wave' ? 1 : 0, r2(this.waves.t), this.waves.remaining];
    if (this.zone) {
      const z = this.zone;
      s.z = [r2(z.center.x), r2(z.center.z), r2(z.radius), z.next ? r2(z.next.c.x) : 0, z.next ? r2(z.next.c.z) : 0, z.next ? z.next.r : -1, z.stage === 'wait' ? 0 : 1, r2(z.t), z.phase];
    }
    if (withPickups) s.pk = this.pickupList();
    return s;
  }

  hostMessage(peerId, m) {
    const f = this.fighters.find(o => o.remote === peerId);
    if (!f || !this.running) return;
    if (m.t === 'st') {
      if (!f.alive || m.sc !== (f.spawnCount || 0)) return;
      f.pos.set(m.p[0], m.p[1], m.p[2]);
      f.vel.set(m.v[0], m.v[1], m.v[2]);
      f.yaw = m.y; f.pitch = m.pi; f.grounded = !!m.g;
      f.crouching = !!m.c; f.height = f.crouching ? PLAYER.crouchHeight : PLAYER.height;
      f.reloadT = m.r ? 0.5 : 0;
      if (WEAPONS[m.w] && f.current !== m.w) { f.current = m.w; f.weapons[m.w] = f.weapons[m.w] || { ammo: 1, reserve: 0 }; f.model.setGun(m.w); }
    } else if (m.t === 'shot') {
      if (!f.alive || this.over || !WEAPONS[m.w] || !Array.isArray(m.d)) return;
      const w = WEAPONS[m.w];
      if (f.current !== m.w) { f.current = m.w; f.weapons[m.w] = f.weapons[m.w] || { ammo: 1, reserve: 0 }; f.model.setGun(m.w); }
      f.model.root.updateMatrixWorld(true);
      const muzzle = f.model.muzzleWorld(new THREE.Vector3());
      const origin = V(m.o);
      // l'origine doit rester proche du joueur
      if (origin.distanceTo(f.pos) > 4) origin.copy(f.eye());
      f.lastShotT = this.time; f.model.kick = 1;
      this.fx.muzzle(muzzle);
      sound.shot(w.sound, f.pos);
      const dirs = m.d.slice(0, w.pellets).map(d => new THREE.Vector3(d[0], d[1], d[2]).normalize());
      if (!f.weapons[m.w] && w.cheat && this.mode !== 'zombie') return;
      if (w.projectile) this.spawnRocket(f, muzzle.clone(), dirs[0], origin.clone());
      else dirs.forEach((d, i) => this.hitscan(f, origin, d, w, muzzle, i === 0 || i % 3 === 0, i === 0));
      this.alertNoise(f);
    } else if (m.t === 'use') {
      const p = this.nearestWeaponPickup(f.pos, 2.6);
      if (p) this.collect(f, p, true);
    }
  }

  // Ajout / départ d'un joueur pendant une partie
  lateJoin(peerId, name) {
    const used = new Set(this.fighters.map(f => f.color));
    const color = BOT_COLORS.find(c => !used.has(c)) ?? 0xff66cc;
    const f = this.addRemote(peerId, name, color);
    f.id = this.nextId++;
    f.alive = false;
    this.net.broadcast({ t: 'roster', add: [this.rosterEntry(f)] });
    this.net.sendTo(peerId, this.startMsg(f));
    if ((this.respawns() || this.mode === 'zombie') && !this.over) this.spawn(f);
    else this.emit({ e: 'n', m: 'Partie en cours : tu rejoindras la prochaine manche.' }, f);
    this.hud.notify(`${name} a rejoint la partie`, 2);
  }
  removeRemote(peerId) {
    const f = this.fighters.find(o => o.remote === peerId);
    if (!f) return;
    this.removeFighter(f);
    this.hud.notify(`${f.name} a quitté la partie`, 2);
    if (this.mode === 'br' && !this.over) {
      const alive = this.fighters.filter(o => o.alive);
      if (alive.length <= 1) this.finish(alive[0] || null);
    }
    if (this.mode === 'zombie' && !this.over && !this.fighters.some(o => !o.zombie && o.alive)) this.finish(null);
  }

  // ======================= INVITÉ =======================
  clientStart(net, msg, local) {
    this.cleanup();
    this.net = net; this.role = 'client';
    this.opts = msg.opts; this.mode = msg.opts.mode;
    this.humanTeam = this.mode === 'team' || this.mode === 'zombie' ? 'h' : null;
    this.waves = this.mode === 'zombie' ? { wave: 0, state: 'break', t: 0, remaining: 0 } : null;
    this.winTeam = null;
    this.time = msg.tm; this.over = false; this.running = true;
    this.endTime = msg.end < 0 ? Infinity : msg.end;
    this.respawnAt = null; this.stateT = 0; this.spawnCount = 0;
    for (const e of msg.roster) this.clientAdd(e);
    this.player = this.byId(msg.you);
    this.ctrl = new PlayerController(this, this.player, this.input, this.camera);
    this.ctrl.sens = local.sens; this.ctrl.invertY = local.invertY; this.ctrl.baseFov = local.fov;
    this.syncPickups(msg.pk);
    if (this.mode === 'br') { this.zone = new Zone(this, MODES.br); this.zone.update = () => {}; }
    this.rocketMeshes = [];
    this.hud.reset(this);
  }
  clientAdd([id, name, color, isBot, remote, team, zombie, scale]) {
    if (this.byId(id)) return;
    const f = new Fighter(this, { name, color, isBot: !!isBot, team: team ?? null, zombie: !!zombie, scale: scale || 1 });
    f.id = id; f.remote = !!remote; f.alive = false; f.buf = [];
    f.model.root.visible = false;
    this.fighters.push(f);
  }
  syncPickups(list) {
    const seen = new Set();
    for (const [id, type, x, y, z, act] of list) {
      seen.add(id);
      let p = this.pickups.find(q => q.id === id);
      if (!p) { p = new Pickup(this, x, y, z, type, true); p.id = id; this.pickups.push(p); }
      p.active = !!act; p.mesh.visible = !!act;
    }
    for (const p of this.pickups) if (!seen.has(p.id)) p.remove();
    this.pickups = this.pickups.filter(p => !p.dead);
  }

  // tirs de l'invité : visuel local, dégâts calculés par l'hôte
  hitscan(shooter, origin, dir, w, muzzle, showTracer, first) {
    if (this.role !== 'client') return super.hitscan(shooter, origin, dir, w, muzzle, showTracer, first);
    const hit = this.trace(origin, dir, w.range, shooter);
    const end = origin.clone().addScaledVector(dir, hit ? hit.t : w.range);
    if (showTracer) this.fx.tracer(muzzle, end, tracerColor(w), tracerLife(w));
    if (!hit) return;
    if (hit.fighter) { if (!hit.fighter.protectedNow) this.fx.burst(end, 0xc0262b, hit.head ? 10 : 5, 3, 0.4); }
    else {
      const n = new THREE.Vector3(0, 1, 0);
      if (hit.wall && hit.wall !== 'ground') { n.set(0, 0, 0); n.setComponent(hit.wall.axis, hit.wall.sign); }
      this.fx.burst(end, 0xd9c9a0, 4, 3, 0.35); this.fx.decal(end, n);
    }
  }
  spawnRocket(shooter, muzzle, dir, eye) { if (this.role !== 'client') super.spawnRocket(shooter, muzzle, dir, eye); }
  alertNoise(src) { if (this.role !== 'client') super.alertNoise(src); }
  collect(f, p, manual) {
    if (this.role !== 'client') return super.collect(f, p, manual);
    if (manual) this.net.send({ t: 'use' });
    return false;
  }
  sendShot(origin, dirs) {
    this.net.send({ t: 'shot', o: r3(origin), d: dirs.map(d => [r4(d.x), r4(d.y), r4(d.z)]), w: this.player.current });
  }
  respawnIn() {
    if (this.role !== 'client') return super.respawnIn();
    return this.respawnAt != null ? Math.max(0, this.respawnAt - this.time) : null;
  }

  clientMessage(m) {
    if (m.t === 's') this.applySnapshot(m);
    else if (m.t === 'ev') for (const e of m.l) this.applyEvent(e);
    else if (m.t === 'roster') {
      if (m.add) for (const e of m.add) this.clientAdd(e);
      if (m.rm) for (const id of m.rm) { const f = this.byId(id); if (f && f !== this.player) { this.removeFighter(f); if (!f.zombie) this.hud.notify(`${f.name} a quitté la partie`, 2); } }
    }
  }

  applySnapshot(s) {
    const d = s.tm - this.time;
    if (Math.abs(d) > 0.4) this.time = s.tm; else this.time += d * 0.1;
    for (const e of s.f) {
      const f = this.byId(e[0]);
      if (!f) continue;
      f.health = e[10]; f.shield = e[11]; f.kills = e[12]; f.deaths = e[13]; f.damageDealt = e[14]; f.placement = e[15] || undefined;
      const flags = e[8];
      f.protectUntil = flags & 8 ? this.time + 0.25 : 0;
      if (f === this.player) continue;
      const alive = !!(flags & 1);
      if (alive && !f.alive) { f.buf = []; f.model.root.visible = true; f.model.deathT = 0; f.deathTime = 0; }
      if (!alive && f.alive) f.deathTime = this.time;
      f.alive = alive;
      f.crouching = !!(flags & 2); f.height = f.crouching ? PLAYER.crouchHeight : PLAYER.height;
      f.grounded = !!(flags & 4);
      f.reloadT = flags & 16 ? 0.3 : 0;
      const w = WEAPON_ORDER[e[9]] || 'pistol';
      if (f.current !== w) { f.weapons[w] = f.weapons[w] || { ammo: 1, reserve: 0 }; f.current = w; f.model.setGun(w); }
      f.buf.push({ t: s.tm, x: e[1], y: e[2], z: e[3], yaw: e[4], pitch: e[5], vx: e[6], vz: e[7] });
      if (f.buf.length > 12) f.buf.shift();
      if (f.buf.length === 1 || !alive) { f.pos.set(e[1], e[2], e[3]); f.yaw = e[4]; f.pitch = e[5]; }
    }
    // roquettes
    this.rocketSnap = { tm: s.tm, list: s.r };
    if (s.z && this.zone) {
      const z = this.zone, a = s.z;
      z.center.set(a[0], 0, a[1]); z.radius = a[2];
      z.next = a[5] >= 0 ? { c: new THREE.Vector3(a[3], 0, a[4]), r: a[5] } : null;
      z.stage = a[6] ? 'shrink' : 'wait'; z.t = a[7]; z.phase = a[8];
    }
    if (s.pk) this.syncPickups(s.pk);
    if (s.wv && this.waves) { this.waves.wave = s.wv[0]; this.waves.state = s.wv[1] ? 'wave' : 'break'; this.waves.t = s.wv[2]; this.waves.remaining = s.wv[3]; }
  }

  applyEvent(e) {
    const me = this.player;
    switch (e.e) {
      case 's': {
        if (e.s === me.id) break; // déjà dessiné localement
        const f = this.byId(e.s);
        const W = WEAPONS[e.w] || WEAPONS.pistol;
        if (e.f) { sound.shot(W.sound, f ? f.pos : V(e.m)); this.fx.muzzle(V(e.m)); if (f) { f.model.kick = 1; f.lastShotT = this.time; } }
        const end = V(e.x);
        if (e.tr) this.fx.tracer(V(e.m), end, tracerColor(W), tracerLife(W));
        if (e.b) for (const b of e.b) this.fx.burst(V(b), 0xc0262b, 6, 3, 0.4);
        if (e.h === 2) this.fx.burst(end, 0xc0262b, 5, 3, 0.4);
        else if (e.h === 1) { this.fx.burst(end, 0xd9c9a0, 4, 3, 0.35); const n = NORMALS[e.n ?? 3]; this.fx.decal(end, new THREE.Vector3(n[0], n[1], n[2])); }
        break;
      }
      case 'x': {
        const p = V(e.p);
        const W = WEAPONS[e.w] || WEAPONS.rocket;
        this.fx.explosion(p, W.projectile.radius, e.w === 'plasma' ? 0x30ffe0 : null); sound.explosion(p);
        const d = me.pos.distanceTo(p);
        if (d < 30) this.ctrl.shake = Math.min(1, this.ctrl.shake + (1 - d / 30) * 0.9);
        break;
      }
      case 'k': {
        const a = e.a >= 0 ? this.byId(e.a) : null, v = this.byId(e.v);
        if (!v) break;
        v.killedBy = a;
        if (e.q) { if (a === me) sound.kill(); break; }
        this.hud.killfeed(a, v, e.w, e.h);
        if (a === me && v !== me) { sound.kill(); this.hud.notify(`Tu as éliminé ${v.name}`, 1.6); }
        if (v === me) this.hud.notify(a ? `Éliminé par ${a.name}` : e.w === 'zone' ? 'La zone t\'a eu' : 'Tu t\'es éliminé', 2.5);
        break;
      }
      case 'hm': this.hud.hitmarker(!!e.h, !!e.k); sound.hit(!!e.h); break;
      case 'dm':
        this.hud.damage(e.f ? V(e.f) : null, e.a);
        if (!e.z || Math.random() < 0.3) sound.hurt();
        this.ctrl.shake = Math.min(0.6, this.ctrl.shake + 0.1);
        break;
      case 'n': this.hud.notify(e.m, 2.5); if (e.z) sound.zone(); break;
      case 'pk': {
        if (WEAPONS[e.t]) { const had = !!me.weapons[e.t]; me.giveWeapon(e.t); if (!had) me.switchTo(e.t); sound.pickup(); this.hud.notify(e.m, 2.5); break; }
        else if (e.t === 'ammo') { me.addAmmo(e.f || 0.5); sound.pickup(); }
        else sound.heal();
        this.hud.notify(e.m, 1.2);
        break;
      }
      case 'kb': me.vel.x += e.v[0]; me.vel.y += e.v[1]; me.vel.z += e.v[2]; me.grounded = false; break;
      case 'die': me.alive = false; me.health = 0; me.reloadT = 0; me.deathTime = this.time; this.respawnAt = e.at; break;
      case 'sp': {
        me.spawnAt(V(e.p), e.y);
        me.model.nameTag.visible = false;
        this.respawnAt = null; this.spawnCount++;
        break;
      }
      case 'over': this.winTeam = e.t || null; if (this.waves) this.waves.wave = e.wv; this.finish(e.w >= 0 ? this.byId(e.w) : null); break;
    }
  }

  update(dt) {
    if (this.role !== 'client') return super.update(dt);
    if (!this.running) return;
    this.time += dt;
    const me = this.player;
    if (!this.over && me.alive) this.ctrl.update(dt);
    // envoi de l'état local
    this.stateT -= dt;
    if (this.stateT <= 0 && me.alive) {
      this.stateT = 1 / STATE_RATE;
      this.net.send({ t: 'st', sc: this.spawnCount, p: [r2(me.pos.x), r2(me.pos.y), r2(me.pos.z)], v: [r2(me.vel.x), r2(me.vel.y), r2(me.vel.z)],
        y: r4(me.yaw), pi: r4(me.pitch), c: me.crouching ? 1 : 0, g: me.grounded ? 1 : 0, w: me.current, r: me.reloadT > 0 ? 1 : 0 });
    }
    // interpolation des autres combattants
    const rt = this.time - INTERP;
    for (const f of this.fighters) {
      if (f === me || !f.alive || !f.buf || f.buf.length < 2) continue;
      const b = f.buf;
      let i = b.length - 2;
      while (i > 0 && b[i].t > rt) i--;
      const a = b[i], c = b[i + 1];
      const k = c.t > a.t ? Math.max(0, Math.min(1.5, (rt - a.t) / (c.t - a.t))) : 1;
      f.pos.set(a.x + (c.x - a.x) * k, a.y + (c.y - a.y) * k, a.z + (c.z - a.z) * k);
      let dy = c.yaw - a.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
      f.yaw = a.yaw + dy * Math.min(1, k); f.pitch = a.pitch + (c.pitch - a.pitch) * Math.min(1, k);
      f.vel.set(c.vx, 0, c.vz);
    }
    for (const f of this.fighters) {
      if (f !== me && !f.alive && (this.mode === 'br') && f.deathTime && this.time - f.deathTime > 5) f.model.root.visible = false;
      f.update(dt);
    }
    // roquettes (extrapolées)
    const rs = this.rocketSnap ? this.rocketSnap.list : [];
    while (this.rocketMeshes.length > 0 && this.rocketMeshes.length !== rs.length) this.scene.remove(this.rocketMeshes.pop());
    if (this.rocketMeshes.length === 0) for (const r of rs) { const m = new THREE.Mesh(r[6] ? this.plasmaGeo : this.rocketGeo, r[6] ? this.plasmaMat : this.rocketMat); this.scene.add(m); this.rocketMeshes.push(m); }
    const age = this.rocketSnap ? Math.max(0, this.time - this.rocketSnap.tm) : 0;
    rs.forEach((r, i) => {
      const m = this.rocketMeshes[i], sp = WEAPONS[r[6] ? 'plasma' : 'rocket'].projectile.speed * Math.min(age, 0.2);
      m.position.set(r[0] + r[3] * sp, r[1] + r[4] * sp, r[2] + r[5] * sp);
      m.lookAt(_v.set(m.position.x + r[3], m.position.y + r[4], m.position.z + r[5]));
    });
    for (const p of this.pickups) if (p.active) { p.mesh.userData.spin.rotation.y += dt * 1.6; p.mesh.userData.spin.position.y = Math.sin(this.time * 2 + p.phase) * 0.12; }
    if (this.zone) {
      const z = this.zone, r = Math.max(0.05, z.radius);
      z.mesh.position.x = z.center.x; z.mesh.position.z = z.center.z; z.mesh.scale.set(r, 1, r);
    }
    let spec = null;
    if (!me.alive && (this.mode === 'br' || this.mode === 'zombie')) {
      if (!this.spectate || !this.spectate.alive) this.spectate = this.fighters.find(f => f.alive && f !== me && !f.zombie) || null;
      if (this.time - (me.deathTime || 0) > 3) spec = this.spectate;
    }
    this.ctrl.updateCamera(dt, spec);
    sound.listener.x = this.camera.position.x; sound.listener.y = this.camera.position.y; sound.listener.z = this.camera.position.z;
    sound.listener.yaw = me.yaw;
    this.fx.update(dt);
    this.hud.update(this, dt, spec);
  }

  cleanup() {
    if (this.rocketMeshes) { for (const m of this.rocketMeshes) this.scene.remove(m); this.rocketMeshes = []; }
    super.cleanup();
  }
}
