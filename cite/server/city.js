// Vie de la ville, simulée par le serveur : circulation sur les voies et piétons sur les trottoirs
import { MAP_N, ROAD } from '../shared/map.js';
import { clamp, r2 } from '../shared/constants.js';

const LANE = 4;
const TRAFFIC_TYPES = [0, 0, 1, 3, 4, 4, 5, 2];
const TRAFFIC_COUNT = 18, PED_COUNT = 26;
export const TRAFFIC_HP = 120;

const laneFixed = (axis, coord, dir) => (axis === 'v' ? coord - LANE * dir : coord + LANE * dir);
const yawOf = (axis, dir) => (axis === 'v' ? (dir > 0 ? 0 : Math.PI) : (dir > 0 ? Math.PI / 2 : -Math.PI / 2));

export class City {
  constructor(map) {
    this.map = map;
    this.R = map.roads;
    this.traffic = []; this.peds = [];
    this.nextT = 1; this.nextP = 1;
    this.relocT = 0;
    this.blocks = map.blocks.filter(b => b.type !== 'park');
  }

  // ---------------- circulation ----------------
  plan(c) {
    const R = this.R;
    let k = -1;
    if (c.dir > 0) { for (let i = 0; i < R.length; i++) if (R[i] - c.s > LANE + 0.5) { k = i; break; } }
    else { for (let i = R.length - 1; i >= 0; i--) if (c.s - R[i] > LANE + 0.5) { k = i; break; } }
    if (k < 0) { c.dir = -c.dir; c.s = clamp(c.s, R[0] + 1, R[R.length - 1] - 1); return this.plan(c); }
    const opts = [];
    if (k + c.dir >= 0 && k + c.dir <= MAP_N) opts.push(0, 0, 0);
    for (const e of [-1, 1]) if (c.ri + e >= 0 && c.ri + e <= MAP_N) opts.push(e);
    const turn = opts[(Math.random() * opts.length) | 0];
    const other = c.axis === 'v' ? 'h' : 'v';
    c.next = turn
      ? { k, turn, at: laneFixed(other, R[k], turn) }
      : { k, turn: 0, at: R[k] + c.dir * (ROAD / 2 + 1) };
  }

  spawnTraffic(near) {
    const R = this.R;
    for (let tries = 0; tries < 20; tries++) {
      const axis = Math.random() < 0.5 ? 'v' : 'h';
      const ri = (Math.random() * R.length) | 0, dir = Math.random() < 0.5 ? 1 : -1;
      const s = R[0] + Math.random() * (R[R.length - 1] - R[0]);
      const c = { id: this.nextT++, type: TRAFFIC_TYPES[(Math.random() * TRAFFIC_TYPES.length) | 0], color: (Math.random() * 12) | 0, axis, ri, dir, s, speed: 8, cruise: 10 + Math.random() * 5, hp: TRAFFIC_HP, yaw: yawOf(axis, dir) };
      this.pos(c);
      if (near) {
        const d = Math.hypot(c.x - near[0], c.z - near[2]);
        if (d < 70 || d > 200) continue;
      }
      if (this.traffic.some(o => Math.hypot(o.x - c.x, o.z - c.z) < 12)) continue;
      this.plan(c);
      this.traffic.push(c);
      return c;
    }
    return null;
  }

  pos(c) {
    const f = laneFixed(c.axis, this.R[c.ri], c.dir);
    if (c.axis === 'v') { c.x = f; c.z = c.s; } else { c.z = f; c.x = c.s; }
  }

  updateTraffic(dt, obstacles) {
    for (const c of this.traffic) {
      // obstacle devant : on freine
      const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw);
      let block = false;
      for (const o of obstacles) {
        if (o === c) continue;
        const dx = o.x - c.x, dz = o.z - c.z;
        const ahead = dx * fx + dz * fz, lat = Math.abs(-dx * fz + dz * fx);
        if (ahead > 0 && ahead < 10 && lat < 2.6) { block = true; break; }
      }
      let desired = c.cruise;
      if (c.next.turn && Math.abs(c.next.at - c.s) < 14) desired = 6;
      if (block) desired = 0;
      c.speed += clamp(desired - c.speed, -14 * dt, 5 * dt);
      c.s += c.dir * c.speed * dt;
      if ((c.s - c.next.at) * c.dir >= 0) {
        if (c.next.turn) {
          const fixed = laneFixed(c.axis, this.R[c.ri], c.dir);
          c.axis = c.axis === 'v' ? 'h' : 'v';
          c.ri = c.next.k; c.dir = c.next.turn; c.s = fixed;
        }
        this.plan(c);
      }
      this.pos(c);
      // rotation adoucie dans les virages
      const ty = yawOf(c.axis, c.dir);
      let d = ty - c.yaw; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
      c.yaw += clamp(d, -5 * dt, 5 * dt);
    }
  }

  // ---------------- piétons ----------------
  pedRect(b) { return { x0: b.x0 + 1.8, z0: b.z0 + 1.8, x1: b.x1 - 1.8, z1: b.z1 - 1.8 }; }
  pedPoint(p) {
    const r = this.pedRect(p.b), w = r.x1 - r.x0, h = r.z1 - r.z0, P = 2 * (w + h);
    let t = ((p.t % P) + P) % P;
    if (t < w) return [r.x0 + t, r.z0, Math.PI / 2];
    t -= w; if (t < h) return [r.x1, r.z0 + t, 0];
    t -= h; if (t < w) return [r.x1 - t, r.z1, -Math.PI / 2];
    t -= w; return [r.x0, r.z1 - t, Math.PI];
  }
  spawnPed(near, existing) {
    for (let tries = 0; tries < 20; tries++) {
      const b = this.blocks[(Math.random() * this.blocks.length) | 0];
      const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
      if (near) { const d = Math.hypot(cx - near[0], cz - near[2]); if (d < 40 || d > 170) continue; }
      const p = existing || { id: this.nextP++ };
      Object.assign(p, { b, t: Math.random() * 240, dir: Math.random() < 0.5 ? 1 : -1, speed: 1.2 + Math.random() * 0.5, state: 0, stateT: 0, look: (Math.random() * 1000) | 0 });
      const [x, z, yaw] = this.pedPoint(p); p.x = x; p.z = z; p.yaw = p.dir > 0 ? yaw : yaw + Math.PI;
      if (!existing) this.peds.push(p);
      return p;
    }
    return null;
  }
  updatePeds(dt, playersPos) {
    for (const p of this.peds) {
      if (p.state === 2) { p.stateT -= dt; if (p.stateT <= 0) this.spawnPed(playersPos[(Math.random() * playersPos.length) | 0], p); continue; }
      if (p.state === 1) { p.stateT -= dt; if (p.stateT <= 0) p.state = 0; }
      p.t += p.dir * (p.state === 1 ? 5 : p.speed) * dt;
      const [x, z, yaw] = this.pedPoint(p);
      p.x = x; p.z = z; p.yaw = p.dir > 0 ? yaw : yaw + Math.PI;
    }
  }
  scare(x, z, radius) {
    for (const p of this.peds) if (p.state !== 2 && Math.hypot(p.x - x, p.z - z) < radius) {
      if (p.state === 0 && Math.random() < 0.5) p.dir = -p.dir;
      p.state = 1; p.stateT = 6 + Math.random() * 4;
    }
  }
  knockPed(id) {
    const p = this.peds.find(q => q.id === id);
    if (!p || p.state === 2) return null;
    p.state = 2; p.stateT = 10;
    this.scare(p.x, p.z, 25);
    return p;
  }

  // ---------------- global ----------------
  update(dt, playersPos, obstacles) {
    if (!playersPos.length) return;
    while (this.traffic.length < TRAFFIC_COUNT) if (!this.spawnTraffic(playersPos[(Math.random() * playersPos.length) | 0])) break;
    while (this.peds.length < PED_COUNT) if (!this.spawnPed(playersPos[(Math.random() * playersPos.length) | 0])) break;
    this.updateTraffic(dt, obstacles.concat(this.traffic));
    this.updatePeds(dt, playersPos);
    // déplacer ce qui est trop loin de tous les joueurs pour garder une ville animée autour d'eux
    this.relocT -= dt;
    if (this.relocT <= 0) {
      this.relocT = 1;
      const far = o => playersPos.every(pp => Math.hypot(pp[0] - o.x, pp[2] - o.z) > 240);
      const c = this.traffic.find(far);
      if (c) { this.traffic.splice(this.traffic.indexOf(c), 1); this.spawnTraffic(playersPos[(Math.random() * playersPos.length) | 0]); }
      const p = this.peds.find(q => q.state !== 2 && far(q));
      if (p) this.spawnPed(playersPos[(Math.random() * playersPos.length) | 0], p);
    }
  }

  removeTraffic(id) {
    const i = this.traffic.findIndex(c => c.id === id);
    if (i < 0) return null;
    return this.traffic.splice(i, 1)[0];
  }

  snapshot() {
    return {
      R: this.traffic.map(c => [c.id, c.type, c.color, r2(c.x), r2(c.z), r2(c.yaw), r2(c.speed)]),
      N: this.peds.map(p => [p.id, r2(p.x), r2(p.z), r2(p.yaw), p.state, p.look]),
    };
  }
}
