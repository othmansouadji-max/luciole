// Interface en jeu : barres, argent, étoiles, minicarte, chat, roue des armes, menu véhicules, classement
import { WEAPONS, WI } from '../../shared/weapons.js';
import { VEHICLES, CAR_COLORS } from '../../shared/vehicles.js';
import { HALF, WORLD } from '../../shared/map.js';
import { UPGRADES, UPGRADE_MAX, upgradeCost } from '../../shared/upgrades.js';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const money = n => n.toLocaleString('fr-FR') + ' $';

export class HUD {
  constructor() {
    this.el = $('hud');
    this.notesEl = $('notes');
    this.mm = $('minimap').getContext('2d');
    this.wheelSel = 0;
    this.vSel = 0; this.vColor = 0;
    this.bigT = 0;
    this.hitT = 0;
    this.buildWheel();
  }
  show(on) { this.el.classList.toggle('hidden', !on); }

  setHealth(hp, armor, maxHp = 100, maxAr = 100) {
    $('hpBar').style.width = Math.max(0, hp / maxHp * 100) + '%';
    $('hpBar').style.background = hp < maxHp * 0.3 ? '#ff3b3b' : '#4cd964';
    $('arBar').style.width = Math.max(0, armor / maxAr * 100) + '%';
    $('bars').style.width = (200 * Math.max(1, maxHp / 100)) + 'px';
  }
  // indicateur de direction des dégâts (angle relatif à la caméra, 0 = devant)
  damageDir(rel) {
    const d = $('dmgDir');
    d.style.transform = `rotate(${rel}rad)`;
    d.style.transition = 'none'; d.style.opacity = 1;
    requestAnimationFrame(() => { d.style.transition = 'opacity 1s'; d.style.opacity = 0; });
  }
  // chiffre de dégâts flottant à une position écran
  damageNumber(x, y, a, crit) {
    const d = document.createElement('div');
    d.textContent = a; if (crit) d.className = 'crit';
    d.style.left = x + 'px'; d.style.top = y + 'px';
    $('dmgNums').appendChild(d);
    requestAnimationFrame(() => { d.style.transform = `translate(-50%, -${90 + Math.random() * 30}%) translateY(-40px)`; d.style.opacity = 0; });
    setTimeout(() => d.remove(), 800);
  }
  aimTarget(x, y, lock) {
    const t = $('aimTarget');
    if (x == null) { t.style.display = 'none'; return; }
    t.style.display = 'block'; t.style.left = x + 'px'; t.style.top = y + 'px';
    t.classList.toggle('lock', !!lock);
  }

  // ---------- améliorations ----------
  showUpgrades(on, levels, money, onBuy, onClose) {
    const m = $('upmenu');
    m.classList.toggle('hidden', !on);
    if (!on) return;
    m.innerHTML = `<h2>Améliorations du personnage</h2><div class="sub">Argent : <b style="color:#7dd87d">${money.toLocaleString('fr-FR')} $</b> — gagné en braquant, encaissé une fois la police semée. Progression sauvegardée sur cet appareil.</div>
      <div class="grid">${UPGRADES.map((u, i) => {
        const l = levels[i] | 0, cost = upgradeCost(l);
        const btn = l >= UPGRADE_MAX ? '<button disabled>Max</button>' : `<button data-u="${i}" ${money < cost ? 'disabled' : ''}>${cost.toLocaleString('fr-FR')} $</button>`;
        return `<div class="up"><div class="ic">${u.icon}</div><div class="tx"><b>${u.name}</b> <span style="opacity:.6">niv. ${l}/${UPGRADE_MAX}</span><small>${u.desc}</small><div class="pips">${Array.from({ length: UPGRADE_MAX }, (_, k) => `<i class="${k < l ? 'on' : ''}"></i>`).join('')}</div></div>${btn}</div>`;
      }).join('')}</div>
      <div class="row"><button id="upClose" class="alt">Fermer (U / Échap)</button></div>`;
    m.querySelectorAll('button[data-u]').forEach(b => b.onclick = () => onBuy(+b.dataset.u));
    $('upClose').onclick = onClose;
  }
  setMoney(m, pending) {
    $('money').textContent = money(m);
    $('pending').textContent = pending > 0 ? `Butin : ${money(pending)} — semez la police !` : '';
  }
  setWanted(n, flashing) {
    let h = '';
    for (let i = 0; i < 5; i++) h += `<span class="${i < n ? 'on' : 'off'}">★</span>`;
    $('stars').innerHTML = h;
    $('stars').classList.toggle('flash', !!flashing && n > 0);
  }
  setWeapon(idx, ammo, reloading) {
    const w = WEAPONS[idx];
    $('wName').textContent = `${idx + 1}. ${w.name}`;
    $('wAmmo').textContent = reloading ? 'Recharge…' : w.mag ? `${ammo} / ∞` : '∞';
  }
  setVehicle(car) {
    $('speedo').classList.toggle('hidden', !car);
    if (!car) return;
    $('speedVal').textContent = Math.round(Math.abs(car.speed) * 3.6);
    $('carHp').style.width = Math.max(0, car.hp / car.def.hp * 100) + '%';
    $('carName').textContent = `${car.def.name} (${car.def.cls})${car.def.siren ? ' — G : sirène' : ''}`;
  }
  setPrompt(html) {
    const p = $('prompt');
    if (!html) { p.style.display = 'none'; return; }
    p.innerHTML = html; p.style.display = 'block';
  }
  setCrosshair(visible, scope) {
    $('crosshair').style.display = visible && !scope ? 'block' : 'none';
    $('scope').classList.toggle('on', !!scope);
  }
  hitmarker(kill) {
    const h = $('hitmarker');
    h.classList.toggle('kill', !!kill);
    h.classList.add('show');
    clearTimeout(this.hitTO); this.hitTO = setTimeout(() => h.classList.remove('show'), 120);
  }
  damageFlash(a) {
    const v = $('vignette');
    v.style.transition = 'none'; v.style.opacity = Math.min(1, 0.3 + a / 40);
    requestAnimationFrame(() => { v.style.transition = 'opacity .6s'; v.style.opacity = 0; });
  }
  setLowHealth(hp) { if (hp < 25 && hp > 0) $('vignette').style.opacity = 0.35; }

  note(m, big = false) {
    if (big) {
      const b = $('bigNote'); b.textContent = m; b.style.opacity = 1;
      clearTimeout(this.bigTO); this.bigTO = setTimeout(() => { b.style.opacity = 0; }, 3500);
      return;
    }
    const d = document.createElement('div'); d.textContent = m;
    this.notesEl.appendChild(d);
    while (this.notesEl.children.length > 5) this.notesEl.firstChild.remove();
    setTimeout(() => d.remove(), 6000);
  }
  kill(a, ac, v, vc, w) {
    const d = document.createElement('div');
    const wn = w === -1 ? 'écrasé' : w === WI.rocket && !a ? 'explosion' : (WEAPONS[w] ? WEAPONS[w].name : '');
    d.innerHTML = a && a !== v ? `<span style="color:${ac}">${esc(a)}</span> ➜ <span style="color:${vc}">${esc(v)}</span> <small>(${esc(wn)})</small>` : `<span style="color:${vc}">${esc(v)}</span> est K.O.`;
    $('killfeed').appendChild(d);
    while ($('killfeed').children.length > 4) $('killfeed').firstChild.remove();
    setTimeout(() => d.remove(), 6000);
  }
  chat(name, color, m) {
    const d = document.createElement('div');
    d.innerHTML = name ? `<b style="color:${color}">${esc(name)} :</b> ${esc(m)}` : `<i>${esc(m)}</i>`;
    const log = $('chatLog'); log.appendChild(d);
    while (log.children.length > 8) log.firstChild.remove();
    setTimeout(() => d.classList.add('old'), 9000);
  }
  openChat(on) {
    $('chat').classList.toggle('open', on);
    const i = $('chatInput'); i.classList.toggle('hidden', !on);
    if (on) { i.value = ''; setTimeout(() => i.focus(), 0); } else i.blur();
  }
  setHeist(name, k) {
    $('heistBar').classList.toggle('hidden', k == null);
    if (k == null) return;
    $('heistName').textContent = `Braquage en cours : ${name} — restez dans la zone !`;
    $('heistFill').style.width = Math.min(100, k * 100) + '%';
  }
  showDeath(on, msg = '') { $('death').classList.toggle('hidden', !on); $('deathMsg').textContent = msg; }
  clickToPlay(on) { $('clickToPlay').classList.toggle('hidden', !on); }
  setRoom(code) { $('roomTag').textContent = `Salon ${code} — Tab : classement · T : chat · M : véhicules`; }

  // ---------- roue des armes ----------
  buildWheel(superOn = false) {
    const w = $('wheel');
    this.wheelList = WEAPONS.map((wp, i) => i).filter(i => !WEAPONS[i].secret || superOn);
    const L = this.wheelList;
    let h = '<div class="center">Roue des armes<br><small>relâcher pour choisir</small></div>';
    L.forEach((i, n) => {
      const wp = WEAPONS[i], a = n / L.length * Math.PI * 2 - Math.PI / 2;
      h += `<div class="slot" data-i="${i}" style="left:${220 + Math.cos(a) * 150}px;top:${220 + Math.sin(a) * 150}px">${wp.name}<small>[${i + 1}]</small></div>`;
    });
    w.innerHTML = h;
  }
  showWheel(on, cur, superOn = false) {
    $('wheel').classList.toggle('hidden', !on);
    if (on) { this.buildWheel(superOn); this.wheelSel = cur; this.wheelVec = { x: 0, y: 0 }; this.markWheel(); }
  }
  wheelMouse(dx, dy) {
    const v = this.wheelVec; v.x += dx; v.y += dy;
    const l = Math.hypot(v.x, v.y);
    if (l > 120) { v.x *= 120 / l; v.y *= 120 / l; }
    if (l > 25) {
      let a = Math.atan2(v.y, v.x) + Math.PI / 2;
      if (a < 0) a += Math.PI * 2;
      const L = this.wheelList;
      this.wheelSel = L[Math.round(a / (Math.PI * 2) * L.length) % L.length];
      this.markWheel();
    }
  }
  markWheel() { document.querySelectorAll('#wheel .slot').forEach(s => s.classList.toggle('sel', +s.dataset.i === this.wheelSel)); }

  // ---------- menu véhicules ----------
  showVehicleMenu(on, onSpawn, onClose) {
    const m = $('vmenu');
    m.classList.toggle('hidden', !on);
    if (!on) return;
    const render = () => {
      m.innerHTML = `<h2>Véhicules — tout est débloqué</h2><div class="grid">${VEHICLES.map((v, i) =>
        `<div class="veh ${i === this.vSel ? 'sel' : ''}" data-i="${i}"><b>${v.name}</b><span>${v.cls}</span><i>${Math.round(v.maxSpeed * 3.6)} km/h · ${v.hp} PV</i></div>`).join('')}</div>
        <div class="label">Couleur</div><div class="colors">${CAR_COLORS.map((c, i) => `<div data-c="${i}" class="${i === this.vColor ? 'sel' : ''}" style="background:${c}"></div>`).join('')}</div>
        <div class="row"><button id="vSpawn" class="big">Faire apparaître (Entrée)</button><button id="vClose" class="alt">Fermer (M / Échap)</button></div>`;
      m.querySelectorAll('.veh').forEach(e => e.onclick = () => { this.vSel = +e.dataset.i; render(); });
      m.querySelectorAll('.colors div').forEach(e => e.onclick = () => { this.vColor = +e.dataset.c; render(); });
      $('vSpawn').onclick = () => onSpawn(this.vSel, this.vColor);
      $('vClose').onclick = onClose;
    };
    render();
  }

  // ---------- classement ----------
  showScores(on, stats, myId) {
    const s = $('scoreboard');
    s.classList.toggle('hidden', !on);
    if (!on) return;
    const rows = [...stats].sort((a, b) => (b[13] || 0) - (a[13] || 0) || b[3] - a[3]);
    const lv = r => (r[14] || []).reduce((x, y) => x + y, 0);
    s.innerHTML = `<h2>Classement</h2><table><tr><th>#</th><th>Joueur</th><th>Gagné (salon)</th><th>Argent</th><th>Butin</th><th>Niv.</th><th>K.O.</th><th>Morts</th><th>★</th></tr>${rows.map((r, i) =>
      `<tr${r[0] === myId ? ' style="font-weight:800"' : ''}><td>${i + 1}</td><td><span style="color:${r[2]}">●</span> ${esc(r[1])}${r[11] ? ' 👑' : ''}${r[12] ? '' : ' <small>(déconnecté)</small>'}</td><td>${money(r[13] || 0)}</td><td>${money(r[3])}</td><td>${money(r[4])}</td><td>${lv(r)}</td><td>${r[5]}</td><td>${r[6]}</td><td>${r[7]}</td></tr>`).join('')}</table>`;
  }
  topRight(stats) {
    const rows = [...stats].sort((a, b) => (b[13] || 0) - (a[13] || 0));
    $('topright').innerHTML = rows.map(r => `<div><span style="color:${r[2]}">●</span> ${esc(r[1])} — ${money(r[13] || 0)} gagnés${r[7] ? ' ' + '★'.repeat(r[7]) : ''}</div>`).join('');
  }

  // ---------- minicarte (orientée selon la caméra) ----------
  minimap(map, me, yaw, others, police, heists, pickups) {
    const g = this.mm, S = 200, R = 150;
    const sc = S / 2 / R, sy = Math.sin(yaw), cy = Math.cos(yaw);
    const P = (x, z) => { const dx = x - me.x, dz = z - me.z; return [S / 2 + (-dx * cy + dz * sy) * sc, S / 2 - (dx * sy + dz * cy) * sc]; };
    const rect = (x0, z0, x1, z1, c) => {
      g.fillStyle = c; g.beginPath();
      const pts = [P(x0, z0), P(x1, z0), P(x1, z1), P(x0, z1)];
      g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < 4; i++) g.lineTo(pts[i][0], pts[i][1]);
      g.closePath(); g.fill();
    };
    const near = (x0, z0, x1, z1) => x1 > me.x - R * 1.5 && x0 < me.x + R * 1.5 && z1 > me.z - R * 1.5 && z0 < me.z + R * 1.5;
    g.save();
    g.clearRect(0, 0, S, S);
    g.beginPath(); g.arc(S / 2, S / 2, S / 2, 0, Math.PI * 2); g.clip();
    g.fillStyle = '#7fae6a'; g.fillRect(0, 0, S, S);
    rect(-HALF, -HALF, HALF, HALF, '#4a4e55');
    for (const b of map.blocks) if (near(b.x0, b.z0, b.x1, b.z1)) rect(b.x0, b.z0, b.x1, b.z1, b.type === 'park' ? '#6fae55' : '#b9bcc2');
    for (const o of map.obstacles) if (o.kind !== 'tree' && near(o.x0, o.z0, o.x1, o.z1)) rect(o.x0, o.z0, o.x1, o.z1, '#868b95');
    const dot = (x, z, r, c, label, clampIt = true) => {
      let dx = x - me.x, dz = z - me.z; const d = Math.hypot(dx, dz);
      if (d > R * 0.9) { if (!clampIt) return; dx *= R * 0.9 / d; dz *= R * 0.9 / d; }
      const [px, py] = P(me.x + dx, me.z + dz);
      g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fillStyle = c; g.fill();
      g.strokeStyle = '#000'; g.lineWidth = 1.5; g.stroke();
      if (label) { g.fillStyle = '#000'; g.font = 'bold 10px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, px, py + 0.5); }
    };
    for (const k of pickups) if (k.active) dot(k.x, k.z, 3, k.kind === 'health' ? '#ff5a5a' : k.kind === 'armor' ? '#4aa3ff' : '#4cd964', '', false);
    if (map.garage) dot(map.garage.x, map.garage.z, 7, '#ff9f1c', 'G');
    for (const h of heists) dot(h.x, h.z, 7, h.active ? '#ff3b3b' : h.ready ? '#ffd166' : '#777', '$');
    const blink = Math.floor(performance.now() / 250) % 2;
    for (const p of police) dot(p.x, p.z, 4.5, blink ? '#ff3b3b' : '#3b6bff', '', false);
    for (const o of others) dot(o.x, o.z, 5, o.color);
    if (this.mmExtra) for (const c of this.mmExtra) dot(c.x, c.z, 2.2, '#dddddd', '', false);
    g.restore();
    g.save(); g.translate(S / 2, S / 2); g.rotate(this.arrowRot || 0);
    g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(0, -8); g.lineTo(6, 6); g.lineTo(0, 3); g.lineTo(-6, 6); g.closePath(); g.fill(); g.stroke();
    g.restore();
  }
}
