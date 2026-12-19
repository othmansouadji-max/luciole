// Interface en jeu (DOM + minimap canvas)
import { WEAPONS, WEAPON_ORDER, PLAYER, MAP_HALF } from './config.js';
import { keyLabel } from './input.js';

const $ = (id) => document.getElementById(id);
const WEAPON_ICON = { pistol: 'Pistolet', smg: 'SMG', ar: 'Fusil', shotgun: 'Pompe', sniper: 'Sniper', rocket: 'Roquette', zone: 'Zone', rocketSelf: 'Roquette', minigun: 'Minigun', plasma: 'Plasma', railgun: 'Railgun', zombie: 'Morsure' };
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const hex = (c) => '#' + c.toString(16).padStart(6, '0');

export class HUD {
  constructor(world, input) {
    this.world = world; this.input = input;
    this.el = $('hud');
    this.ch = { t: document.querySelector('#crosshair .t'), b: document.querySelector('#crosshair .b'), l: document.querySelector('#crosshair .l'), r: document.querySelector('#crosshair .r') };
    this.notifyT = 0; this.hitT = 0; this.vignette = 0; this.dirs = [];
    this.mm = $('minimap').getContext('2d');
    this.buildMinimapBg();
    this.fpsAcc = 0; this.fpsN = 0; this.showFps = false;
    const slots = $('slots');
    slots.innerHTML = WEAPON_ORDER.map((k, i) => `<div class="slot" data-k="${k}"><b>${i + 1}</b>${WEAPON_ICON[k]}</div>`).join('');
    this.slotEls = [...slots.children];
  }
  buildMinimapBg() {
    const c = document.createElement('canvas'); c.width = 190; c.height = 190;
    const g = c.getContext('2d');
    g.fillStyle = 'rgba(70,110,60,.55)'; g.fillRect(0, 0, 190, 190);
    const s = 190 / (MAP_HALF * 2);
    for (const b of this.world.boxes) {
      if (b.noBullet) continue;
      const h = b.max[1];
      g.fillStyle = h > 3 ? 'rgba(230,225,210,.9)' : h > 1.5 ? 'rgba(190,180,160,.8)' : 'rgba(150,140,120,.7)';
      g.fillRect((b.min[0] + MAP_HALF) * s, (b.min[2] + MAP_HALF) * s, Math.max(1, (b.max[0] - b.min[0]) * s), Math.max(1, (b.max[2] - b.min[2]) * s));
    }
    this.mmBg = c;
  }
  reset(game) {
    $('killfeed').innerHTML = ''; $('notify').textContent = ''; $('bigmsg').textContent = '';
    this.vignette = 0; this.dirs = []; $('dmgdirs').innerHTML = '';
    this.spotted = new Map();
  }
  show(v) { this.el.classList.toggle('hidden', !v); }

  notify(text, dur = 2) { $('notify').textContent = text; $('notify').style.opacity = 1; this.notifyT = dur; }
  hitmarker(head, kill) {
    const h = $('hitmarker');
    h.style.color = kill ? '#ff3b3b' : head ? '#ffd34d' : '#fff';
    h.style.opacity = 1; h.style.transform = kill ? 'scale(1.4)' : 'scale(1)';
    this.hitT = kill ? 0.35 : 0.15;
  }
  damage(fromPos, amount) {
    this.vignette = Math.min(1, this.vignette + amount / 60);
    if (fromPos) {
      const el = document.createElement('div'); el.className = 'dmgdir';
      $('dmgdirs').appendChild(el);
      this.dirs.push({ el, pos: fromPos.clone ? fromPos.clone() : fromPos, t: 1.2 });
    }
  }
  killfeed(killer, victim, weapon, head) {
    const d = document.createElement('div');
    const v = `<span style="color:${hex(victim.color)}">${esc(victim.name)}</span>`;
    if (killer) d.innerHTML = `<span style="color:${hex(killer.color)}">${esc(killer.name)}</span> [${WEAPON_ICON[weapon] || weapon}${head ? ' · tête' : ''}] ${v}`;
    else d.innerHTML = `${v} ${weapon === 'zone' ? 'a succombé à la zone' : 's\'est éliminé'}`;
    const kf = $('killfeed'); kf.prepend(d);
    while (kf.children.length > 6) kf.lastChild.remove();
  }

  update(game, dt, spec) {
    const p = game.player, f = spec || p;
    // FPS
    this.fpsAcc += dt; this.fpsN++;
    if (this.fpsAcc > 0.5) { $('fps').textContent = this.showFps ? Math.round(this.fpsN / this.fpsAcc) + ' FPS' : ''; this.fpsAcc = 0; this.fpsN = 0; }
    // barres
    $('hpfill').style.width = (f.health / PLAYER.maxHealth * 100) + '%';
    $('shfill').style.width = (f.shield / PLAYER.maxShield * 100) + '%';
    $('hptext').textContent = `${Math.ceil(f.health)} SANTÉ`;
    $('shtext').textContent = `${Math.ceil(f.shield)} BOUCLIER`;
    // arme
    const w = f.weapon, s = f.slot;
    $('wname').textContent = (spec ? spec.name + ' — ' : '') + w.name;
    $('ammo').innerHTML = `${s.ammo}<small> / ${s.reserve === Infinity ? '∞' : s.reserve}</small>`;
    $('ammo').style.color = s.ammo === 0 ? '#ff5b5b' : s.ammo <= w.mag * 0.25 ? '#ffd34d' : '#fff';
    $('reloadbar').firstChild.style.width = f.reloadT > 0 ? ((1 - f.reloadT / w.reload) * 100) + '%' : '0';
    for (const el of this.slotEls) {
      const k = el.dataset.k;
      el.style.display = WEAPONS[k].cheat && game.mode !== 'zombie' && !f.weapons[k] ? 'none' : '';
      el.classList.toggle('owned', !!f.weapons[k]);
      el.classList.toggle('active', f.current === k);
    }
    // viseur dynamique
    const scoped = game.ctrl.scoped;
    $('scope').classList.toggle('hidden', !scoped);
    const cam = game.camera;
    const spread = f.currentSpread();
    const px = Math.tan(spread) / Math.tan(cam.fov * Math.PI / 360) * (innerHeight / 2);
    const gap = Math.max(3, Math.min(120, px));
    const showCh = !scoped && p.alive && !spec;
    document.getElementById('crosshair').style.display = showCh ? '' : 'none';
    if (showCh) {
      this.ch.t.style.top = (-gap - 9) + 'px'; this.ch.b.style.top = gap + 'px';
      this.ch.l.style.left = (-gap - 9) + 'px'; this.ch.r.style.left = gap + 'px';
    }
    // hitmarker
    if (this.hitT > 0) { this.hitT -= dt; if (this.hitT <= 0) $('hitmarker').style.opacity = 0; }
    // vignette
    this.vignette = Math.max(0, this.vignette - dt * 0.8);
    const low = p.alive && p.health < 30 ? 0.35 + 0.15 * Math.sin(game.time * 6) : 0;
    $('vignette').style.opacity = Math.max(this.vignette, low);
    $('zonefx').style.opacity = game.zone && p.alive && game.zone.isOutside(p.pos) ? 0.8 : 0;
    // directions des dégâts
    for (let i = this.dirs.length - 1; i >= 0; i--) {
      const d = this.dirs[i]; d.t -= dt;
      if (d.t <= 0) { d.el.remove(); this.dirs.splice(i, 1); continue; }
      const ang = Math.atan2(d.pos.x - p.pos.x, d.pos.z - p.pos.z);
      const rel = -(ang - (p.yaw + Math.PI));
      d.el.style.transform = `rotate(${rel}rad)`;
      d.el.style.opacity = Math.min(1, d.t);
    }
    // notification
    if (this.notifyT > 0) { this.notifyT -= dt; if (this.notifyT <= 0) $('notify').style.opacity = 0; }
    // info haut
    const left = fmt(Math.max(0, game.endTime - game.time));
    if (game.mode === 'dm' || game.mode === 'duel') {
      const lead = game.fighters.slice().sort((a, b) => b.kills - a.kills)[0];
      $('topbig').textContent = left;
      if (game.mode === 'duel') {
        const foe = game.fighters.find(x => x !== p);
        $('topsmall').textContent = `Toi ${p.kills} — ${foe ? esc(foe.name) + ' ' + foe.kills : '?'}  ·  Premier à ${game.opts.killTarget}`;
      } else $('topsmall').textContent = `Tes éliminations : ${p.kills} / ${game.opts.killTarget}  ·  En tête : ${lead.name} (${lead.kills})`;
    } else if (game.mode === 'team') {
      $('topbig').textContent = `Ton équipe ${game.teamKills('h')} — ${game.teamKills('b')} Bots`;
      $('topsmall').textContent = `${left}  ·  Premier à ${game.opts.killTarget} éliminations  ·  Toi : ${p.kills}`;
    } else if (game.mode === 'zombie') {
      const W = game.waves;
      $('topbig').textContent = W.wave ? `Vague ${W.wave}` : 'Préparez-vous';
      $('topsmall').textContent = (W.state === 'wave' ? `Zombies restants : ${W.remaining}` : `Prochaine vague dans ${Math.ceil(Math.max(0, W.t))} s`) + `  ·  Tes éliminations : ${p.kills}`;
    } else {
      const alive = game.fighters.filter(x => x.alive).length;
      const z = game.zone;
      let zt = '';
      if (z.cfg.phases[z.phase]) zt = z.stage === 'wait' ? `Zone se resserre dans ${fmt(z.t)}` : `Zone en mouvement ${fmt(z.t)}`;
      else zt = 'Zone finale';
      $('topbig').textContent = `${alive} en vie`;
      $('topsmall').textContent = `${zt}  ·  Éliminations : ${p.kills}`;
    }
    // message central
    let big = '';
    if (game.over) big = endTitle(game);
    else if (!p.alive) {
      const r = game.respawnIn();
      if (game.respawns()) big = r !== null ? `Réapparition dans ${Math.ceil(r)}` : '';
      else if (game.mode === 'zombie') big = 'Tu es tombé — retour à la prochaine vague' + (spec ? `<br><span style="font-size:16px;font-weight:600">Tu observes ${esc(spec.name)}</span>` : '');
      else big = (p.placement ? `Éliminé — ${p.placement}e place` : 'En attente de la prochaine manche') + (spec ? `<br><span style="font-size:16px;font-weight:600">Tu observes ${esc(spec.name)} · Échap pour quitter</span>` : '');
    } else if (p.protectedNow) big = '<span style="font-size:18px">Protection d\'apparition</span>';
    if (this._big !== big) { $('bigmsg').innerHTML = big; this._big = big; }
    // invite de ramassage
    const pk = game.ctrl.nearPickup;
    const pr = $('prompt');
    if (pk && p.alive) {
      pr.classList.remove('hidden');
      const label = keyLabel(this.input.binds.use[0]);
      pr.innerHTML = `<kbd>${label}</kbd> ${p.weapons[pk.type] ? 'Munitions' : 'Ramasser'} : ${WEAPONS[pk.type].name}`;
    } else pr.classList.add('hidden');
    // tableau des scores
    const sb = $('scoreboard');
    const showSb = this.input.held('scoreboard') || game.over;
    sb.classList.toggle('hidden', !showSb);
    if (showSb) { this.sbT = (this.sbT || 0) - dt; if (this.sbT <= 0) { this.sbT = 0.25; sb.innerHTML = this.scoreTable(game); } }
    this.drawMinimap(game, f);
  }

  scoreTable(game) {
    if (game.mode === 'team') {
      return ['h', 'b'].map(t => `<h3 style="margin:6px 0">${t === 'h' ? 'Ton équipe' : 'Bots'} — ${game.teamKills(t)}</h3>` + this.table(game, game.fighters.filter(f => f.team === t))).join('');
    }
    if (game.mode === 'zombie') return `<h3 style="margin:6px 0">Vague ${game.waves.wave}</h3>` + this.table(game, game.fighters.filter(f => !f.zombie));
    return this.table(game, game.fighters);
  }
  table(game, list) {
    const rows = list.slice().sort((a, b) => game.mode === 'br'
      ? (b.alive - a.alive) || (a.placement || 0) - (b.placement || 0) || b.kills - a.kills
      : b.kills - a.kills || a.deaths - b.deaths);
    const head = game.mode === 'br' ? '<th>#</th><th>Joueur</th><th>Élim.</th><th>Dégâts</th><th>État</th>' : '<th>#</th><th>Joueur</th><th>Élim.</th><th>Morts</th><th>Dégâts</th>';
    return `<table><tr>${head}</tr>` + rows.map((f, i) => {
      const cls = (f === game.player ? 'me ' : '') + (!f.alive && game.mode === 'br' ? 'dead' : '');
      const name = `<span class="dot" style="background:${hex(f.color)}"></span>${esc(f.name)}`;
      const last = game.mode === 'br' ? `<td>${f.alive ? 'En vie' : (f.placement || '-') + 'e'}</td>` : '';
      const mid = game.mode === 'br' ? '' : `<td>${f.deaths}</td>`;
      return `<tr class="${cls}"><td>${i + 1}</td><td>${name}</td><td>${f.kills}</td>${mid}<td>${Math.round(f.damageDealt)}</td>${last}</tr>`;
    }).join('') + '</table>';
  }

  drawMinimap(game, f) {
    const g = this.mm, S = 190, s = S / (MAP_HALF * 2);
    const X = (x) => (x + MAP_HALF) * s, Z = (z) => (z + MAP_HALF) * s;
    g.clearRect(0, 0, S, S);
    g.drawImage(this.mmBg, 0, 0);
    if (game.zone) {
      const z = game.zone;
      g.strokeStyle = 'rgba(80,170,255,.95)'; g.lineWidth = 2;
      g.beginPath(); g.arc(X(z.center.x), Z(z.center.z), Math.max(0, z.radius * s), 0, Math.PI * 2); g.stroke();
      if (z.next && z.stage === 'wait') {
        g.strokeStyle = 'rgba(255,255,255,.8)'; g.setLineDash([4, 3]); g.lineWidth = 1.2;
        g.beginPath(); g.arc(X(z.next.c.x), Z(z.next.c.z), z.next.r * s, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
      }
    }
    for (const p of game.pickups) {
      if (!p.active) continue;
      g.fillStyle = WEAPONS[p.type] ? '#fff' : p.type === 'medkit' ? '#ff5b5b' : p.type === 'shield' ? '#5bb5ff' : '#ffd34d';
      g.fillRect(X(p.pos.x) - 1.5, Z(p.pos.z) - 1.5, 3, 3);
    }
    // ennemis repérés (visibles récemment ou qui tirent)
    for (const o of game.fighters) {
      if (o === f || !o.alive) continue;
      const mate = !game.enemies(f, o);
      if (!mate && !o.zombie) {
        const recent = game.time - o.lastShotT < 1.2 && o.pos.distanceTo(f.pos) < 50;
        if (!recent && !this.visibleTo(game, f, o)) continue;
      }
      g.fillStyle = o.zombie ? '#ff3030' : hex(o.color); g.strokeStyle = mate ? '#5bff7a' : '#000'; g.lineWidth = mate ? 2 : 1;
      g.beginPath(); g.arc(X(o.pos.x), Z(o.pos.z), o.zombie ? (o.scale > 1 ? 4.5 : 2.5) : 3.5, 0, Math.PI * 2); g.fill(); g.stroke();
    }
    // joueur
    g.save(); g.translate(X(f.pos.x), Z(f.pos.z)); g.rotate(-f.yaw);
    g.fillStyle = '#ffd34d'; g.strokeStyle = '#000';
    g.beginPath(); g.moveTo(0, -7); g.lineTo(5, 5); g.lineTo(0, 2); g.lineTo(-5, 5); g.closePath(); g.fill(); g.stroke();
    g.restore();
  }
  visibleTo(game, f, o) {
    // mise en cache 0,25 s
    const key = o;
    const c = this.spotted.get(key);
    if (c && game.time - c.t < 0.25) return c.v;
    let v = false;
    const d = o.pos.distanceTo(f.pos);
    if (d < 70) {
      const fw = { x: -Math.sin(f.yaw), z: -Math.cos(f.yaw) };
      const dx = (o.pos.x - f.pos.x) / d, dz = (o.pos.z - f.pos.z) / d;
      if (fw.x * dx + fw.z * dz > 0.3 || d < 10) {
        const e = f.eye(), t = o.chest();
        const dir = t.clone().sub(e); const len = dir.length(); dir.divideScalar(len);
        v = !game.world.raycast([e.x, e.y, e.z], [dir.x, dir.y, dir.z], len);
      }
    }
    this.spotted.set(key, { t: game.time, v });
    return v;
  }
}
export function endTitle(game) {
  const p = game.player;
  if (game.mode === 'zombie') return `Partie terminée — vague ${game.waves.wave}`;
  if (game.mode === 'team') return game.winTeam === 'h' ? 'VICTOIRE DE TON ÉQUIPE !' : 'Les bots gagnent';
  return game.winner === p ? 'VICTOIRE !' : `${game.winner ? game.winner.name : '?'} remporte la partie`;
}
function fmt(s) { s = Math.ceil(s); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
