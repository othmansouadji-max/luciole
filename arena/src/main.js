// Point d'entrée : rendu, menus, réglages, boucle principale
import * as THREE from 'three';
import { World } from './physics.js';
import { buildMap } from './map.js';
import { NavGraph } from './nav.js';
import { FX } from './fx.js';
import { HUD } from './hud.js';
import { Input, keyLabel } from './input.js';
import { NetGame } from './netgame.js';
import { Net, netErrorText } from './net.js';
import { sound } from './audio.js';
import { DEFAULT_BINDS, BIND_LABELS, MODES } from './config.js';

const $ = (id) => document.getElementById(id);
const canvas = $('game');

// ---------- réglages persistants ----------
const DEFAULTS = { mode: 'dm', difficulty: 'normal', bots: 7, killTarget: MODES.dm.killTarget, duration: MODES.dm.duration / 60,
  name: 'Joueur' + Math.floor(Math.random() * 900 + 100), sens: 1, fov: 75, volume: 60, invertY: false, shadows: true, showFps: false, binds: null };
let S = { ...DEFAULTS };
try { Object.assign(S, JSON.parse(localStorage.getItem('arene-settings') || '{}')); } catch (e) { /* ignore */ }
const save = () => { try { localStorage.setItem('arene-settings', JSON.stringify(S)); } catch (e) { /* ignore */ } };

// ---------- rendu ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = S.shadows;
renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9fd3f0);
scene.fog = new THREE.Fog(0x9fd3f0, 90, 230);
const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.08, 500);
camera.position.set(0, 30, 60); camera.lookAt(0, 0, 0);
scene.add(new THREE.HemisphereLight(0xdff2ff, 0x5a6b3a, 1.4));
const sun = new THREE.DirectionalLight(0xfff1d6, 2.2);
sun.position.set(40, 70, 25); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
const sc = sun.shadow.camera; sc.left = -70; sc.right = 70; sc.top = 70; sc.bottom = -70; sc.near = 10; sc.far = 200;
sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.04;
scene.add(sun);
// nuages low-poly
{
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true });
  for (let i = 0; i < 14; i++) {
    const g = new THREE.Group();
    for (let j = 0; j < 4; j++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(3 + Math.random() * 3, 0), m); s.position.set(j * 4 - 6, Math.random() * 2, Math.random() * 3); g.add(s); }
    const a = Math.random() * Math.PI * 2, r = 60 + Math.random() * 90;
    g.position.set(Math.cos(a) * r, 45 + Math.random() * 20, Math.sin(a) * r);
    scene.add(g);
  }
}
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });

const world = new World();
const mapData = buildMap(scene, world);
const t0 = performance.now();
const nav = new NavGraph(world);
console.log(`Navigation : ${nav.count} nœuds (${nav.good.length} atteignables) en ${Math.round(performance.now() - t0)} ms`);
const input = new Input(canvas);
if (S.binds) input.binds = { ...JSON.parse(JSON.stringify(DEFAULT_BINDS)), ...S.binds };
const fx = new FX(scene);
const hud = new HUD(world, input);
const game = new NetGame({ scene, camera, world, nav, fx, hud, input, mapData });
window.__game = game; // débogage
sound.setVolume(S.volume / 100);
$('loading').remove();

const MODE_DESC = {
  dm: 'Chacun pour soi contre tout le monde. Premier au nombre d\'éliminations.',
  br: 'Une seule vie, une zone qui rétrécit. Le dernier debout gagne.',
  team: 'Les joueurs humains font équipe contre une armée de bots. Pas de tir allié.',
  duel: 'Toi contre ton pote (en salon), ou contre un bot (en solo). Pas d\'autres bots.',
  zombie: 'Ensemble contre des vagues de zombies de plus en plus dures. Armes cheatées : Minigun, Plasma, Railgun.',
};
// ---------- écrans ----------
let screen = 'menu';
function showScreen(name) {
  screen = name;
  for (const id of ['menu', 'settings', 'pause', 'end', 'lobby']) $(id).classList.toggle('hidden', id !== name);
  hud.show(name === 'game' || name === 'pause' ? true : false);
  if (name === 'game') { $('hud').style.filter = ''; } else if (name === 'pause') $('hud').style.filter = 'blur(2px)';
  refreshMenu();
}
let settingsReturn = 'menu';

function refreshMenu() {
  document.querySelectorAll('[data-opt]').forEach(row => {
    const key = row.dataset.opt;
    row.querySelectorAll('.opt').forEach(b => b.classList.toggle('sel', String(S[key]) === b.dataset.v));
  });
  $('bots').value = S.bots; $('botsv').textContent = S.bots;
  $('lbots').value = S.bots; $('lbotsv').textContent = S.bots;
  if (document.activeElement !== $('pname')) $('pname').value = S.name;
  $('kill').value = S.killTarget; $('killv').textContent = S.killTarget;
  $('dur').value = S.duration; $('durv').textContent = S.duration;
  $('sens').value = S.sens; $('sensv').textContent = Number(S.sens).toFixed(1);
  $('fov').value = S.fov; $('fovv').textContent = S.fov;
  $('vol').value = S.volume; $('volv').textContent = S.volume;
  const timed = S.mode === 'dm' || S.mode === 'team' || S.mode === 'duel';
  document.querySelectorAll('.dmonly').forEach(e => e.style.display = timed ? '' : 'none');
  document.querySelectorAll('.botsrow').forEach(e => e.style.display = S.mode === 'duel' || S.mode === 'zombie' ? 'none' : '');
  document.querySelectorAll('.diffrow').forEach(e => e.style.display = S.mode === 'zombie' ? 'none' : '');
  document.querySelectorAll('.modedesc').forEach(e => { e.textContent = MODE_DESC[S.mode] || ''; });
  $('lkill').value = S.killTarget; $('lkillv').textContent = S.killTarget;
  document.querySelectorAll('.key[data-k]').forEach(e => { e.textContent = input.binds[e.dataset.k].map(keyLabel).join('/'); });
  renderBinds();
}
document.querySelectorAll('[data-opt]').forEach(row => {
  row.addEventListener('click', e => {
    const b = e.target.closest('.opt'); if (!b) return;
    let v = b.dataset.v; if (v === 'true') v = true; else if (v === 'false') v = false;
    S[row.dataset.opt] = v; save(); sound.init(); sound.ui();
    applySettings(); refreshMenu(); lobbyChanged();
  });
});
const slider = (id, key, num = Number) => $(id).addEventListener('input', e => { S[key] = num(e.target.value); save(); applySettings(); refreshMenu(); });
slider('bots', 'bots'); slider('lkill', 'killTarget'); $('lkill').addEventListener('input', () => lobbyChanged()); slider('lbots', 'bots'); $('lbots').addEventListener('input', () => lobbyChanged()); slider('kill', 'killTarget'); slider('dur', 'duration'); slider('sens', 'sens'); slider('fov', 'fov'); slider('vol', 'volume');

function applySettings() {
  sound.setVolume(S.volume / 100);
  hud.showFps = S.showFps;
  if (renderer.shadowMap.enabled !== S.shadows) {
    renderer.shadowMap.enabled = S.shadows;
    scene.traverse(o => { if (o.material) o.material.needsUpdate = true; });
  }
  if (game.ctrl) { game.ctrl.sens = 0.0022 * S.sens; game.ctrl.invertY = S.invertY; game.ctrl.baseFov = S.fov; }
}

function renderBinds() {
  const box = $('binds');
  box.innerHTML = '';
  for (const k of Object.keys(BIND_LABELS)) {
    const row = document.createElement('div'); row.className = 'bind';
    row.innerHTML = `<span>${BIND_LABELS[k]}</span>`;
    const b = document.createElement('button');
    b.textContent = input.binds[k].map(keyLabel).join(' / ');
    b.onclick = () => {
      b.textContent = '…'; b.classList.add('wait');
      input.capture = (code) => {
        if (code !== 'Escape') {
          // retirer la touche des autres actions
          for (const o of Object.keys(input.binds)) input.binds[o] = input.binds[o].filter(c => c !== code);
          input.binds[k] = [code];
          S.binds = input.binds; save();
        }
        refreshMenu();
      };
    };
    row.appendChild(b); box.appendChild(row);
  }
}
$('presetAzerty').onclick = $('presetQwerty').onclick = () => {
  // les codes physiques sont identiques : ZQSD sur AZERTY = WASD sur QWERTY
  input.binds = JSON.parse(JSON.stringify(DEFAULT_BINDS)); S.binds = null; save(); refreshMenu();
};

const gameOpts = () => ({ mode: S.mode, difficulty: S.difficulty, bots: S.bots, killTarget: S.killTarget, duration: S.duration * 60,
  sens: 0.0022 * S.sens, invertY: S.invertY, fov: S.fov });
function startGame() {
  sound.init();
  game.soloStart(gameOpts(), 'Toi');
  applySettings();
  showScreen('game');
  input.lock();
}
function showPause(title = 'PAUSE', sub = 'Clique sur Reprendre pour revenir en jeu.', btn = 'REPRENDRE') {
  $('pausetitle').textContent = title; $('pausesub').textContent = sub; $('resume').textContent = btn;
  showScreen('pause');
}
game.onEnd = () => {
  input.unlock();
  const p = game.player, win = game.winner === p;
  const M = game.mode;
  if (M === 'zombie') {
    $('endtitle').textContent = 'SUBMERGÉS !';
    $('endsub').textContent = `Vous avez tenu jusqu'à la vague ${game.waves.wave} · Tes éliminations : ${p.kills}`;
  } else if (M === 'team') {
    const won = game.winTeam === 'h';
    $('endtitle').textContent = won ? 'VICTOIRE !' : 'DÉFAITE';
    $('endsub').textContent = `Ton équipe ${game.teamKills('h')} — ${game.teamKills('b')} Bots · Toi : ${p.kills} élim. / ${p.deaths} morts`;
  } else {
    $('endtitle').textContent = win ? 'VICTOIRE !' : 'DÉFAITE';
    $('endsub').textContent = M === 'br'
      ? (win ? `Dernier survivant avec ${p.kills} éliminations !` : `Tu finis ${p.placement || '?'}e · ${p.kills} éliminations · Vainqueur : ${game.winner ? game.winner.name : '?'}`)
      : `${game.winner ? game.winner.name : '?'} gagne avec ${game.winner ? game.winner.kills : 0} éliminations · Toi : ${p.kills} élim. / ${p.deaths} morts`;
  }
  $('endtable').innerHTML = hud.scoreTable(game);
  const client = net.role === 'client', host = net.role === 'host';
  $('again').classList.toggle('hidden', client);
  $('endwait').textContent = client ? 'En attente que l\'hôte relance une partie…' : host ? 'Rejouer relance la partie pour tout le salon.' : '';
  $('tomenu').textContent = client ? 'Quitter le salon' : host ? 'Retour au salon' : 'Menu';
  showScreen('end');
};
$('play').onclick = startGame;
$('again').onclick = () => { if (net.role === 'host') hostLaunch(); else startGame(); };
$('tomenu').onclick = () => {
  if (net.role === 'client') return leaveOnline();
  game.running = false; game.cleanup();
  if (net.role === 'host') { net.broadcast({ t: 'tolobby' }); showScreen('lobby'); broadcastLobby(); }
  else showScreen('menu');
};
$('opensettings').onclick = () => { settingsReturn = 'menu'; showScreen('settings'); };
$('pausesettings').onclick = () => { settingsReturn = 'pause'; showScreen('settings'); };
$('closesettings').onclick = () => { input.capture = null; if (settingsReturn === 'pause') showPause(); else showScreen(settingsReturn); };
$('resume').onclick = () => { sound.init(); input.lock(); };
$('quit').onclick = () => { if (net.active) leaveOnline(); else { game.running = false; game.cleanup(); showScreen('menu'); } };
canvas.addEventListener('click', () => { if (screen === 'game' && !input.locked) input.lock(); });

input.onLockChange = (locked) => {
  if (locked && (screen === 'pause')) showScreen('game');
  else if (!locked && screen === 'game' && !game.over) showPause(undefined, net.active ? 'La partie continue en ligne pendant la pause !' : undefined);
};

// ---------- en ligne ----------
const net = new Net();
let lobby = [];          // hôte : [{ peerId, name }]
let lobbyInfo = null;    // invité : état du salon reçu de l'hôte
const cleanName = (n) => String(n || '').replace(/[<>]/g, '').trim().slice(0, 14) || 'Joueur';
const netErr = (t) => { $('neterr').textContent = t || ''; };
$('pname').addEventListener('input', e => { S.name = cleanName(e.target.value); save(); });

function setBusy(b) { $('mkroom').disabled = b; $('joinroom').disabled = b; }
$('mkroom').onclick = async () => {
  sound.init(); netErr(''); setBusy(true);
  $('mkroom').textContent = 'Création…';
  try {
    const code = await net.createRoom();
    lobby = [];
    $('roomcode').textContent = code;
    showScreen('lobby');
    renderLobby();
  } catch (e) { netErr(netErrorText(e)); net.close(); }
  $('mkroom').textContent = 'Créer un salon'; setBusy(false);
};
$('joinroom').onclick = async () => {
  sound.init(); netErr('');
  const code = $('joincode').value.trim().toUpperCase();
  if (code.length < 4) return netErr('Entre le code du salon (5 caractères).');
  setBusy(true); $('joinroom').textContent = 'Connexion…';
  try {
    await net.joinRoom(code, S.name);
    lobbyInfo = null;
    $('roomcode').textContent = code;
    showScreen('lobby');
    renderLobby();
  } catch (e) { netErr(netErrorText(e)); net.close(); }
  $('joinroom').textContent = 'Rejoindre'; setBusy(false);
};
$('joincode').addEventListener('keydown', e => { if (e.key === 'Enter') $('joinroom').click(); });
$('copycode').onclick = () => { try { navigator.clipboard.writeText(net.code || '').catch(() => {}); } catch (e) { /* ignore */ } $('copycode').textContent = 'Copié'; setTimeout(() => { $('copycode').textContent = 'Copier'; }, 1200); };
$('lobbyleave').onclick = () => leaveOnline();
$('lobbystart').onclick = () => hostLaunch();

function hostLaunch() {
  sound.init();
  game.hostStart(net, gameOpts(), cleanName(S.name), lobby);
  applySettings();
  showScreen('game');
  input.lock();
}
function leaveOnline(msg) {
  net.close();
  input.unlock();
  game.running = false; game.cleanup(); game.role = 'solo'; game.net = null;
  lobby = []; lobbyInfo = null;
  showScreen('menu');
  netErr(msg || '');
}
const MODE_LABEL = { dm: 'Mêlée générale', br: 'Dernier survivant', team: 'Équipe contre bots', duel: '1 contre 1', zombie: 'Zombies' }, DIFF_LABEL = { easy: 'facile', normal: 'normal', hard: 'difficile' };
function broadcastLobby() {
  if (net.role !== 'host') return;
  net.broadcast({ t: 'lobby', host: cleanName(S.name), players: lobby.map(p => p.name), mode: S.mode, difficulty: S.difficulty, bots: S.bots, running: game.running, desc: MODE_DESC[S.mode] });
}
function lobbyChanged() { if (net.role === 'host' && screen === 'lobby') { broadcastLobby(); renderLobby(); } }
function renderLobby() {
  const host = net.role === 'host';
  $('hostopts').classList.toggle('hidden', !host);
  $('lobbystart').classList.toggle('hidden', !host);
  let names;
  if (host) {
    names = [cleanName(S.name) + ' (hôte, toi)', ...lobby.map(p => p.name)];
    $('lobbysummary').textContent = '';
    $('lobbyhelp').textContent = lobby.length ? 'Tout le monde est là ? Lance la partie. D\'autres amis peuvent encore rejoindre en cours de partie.' : 'Donne le code à tes amis : ils le tapent dans « Rejoindre » sur ce même site.';
  } else {
    const L = lobbyInfo;
    names = L ? [L.host + ' (hôte)', ...L.players.map(n => n === cleanName(S.name) ? n + ' (toi)' : n)] : ['Connexion…'];
    $('lobbysummary').textContent = L ? `${MODE_LABEL[L.mode]}` + (L.mode === 'duel' || L.mode === 'zombie' ? '' : ` · ${L.bots} bot(s) ${DIFF_LABEL[L.difficulty]}`) + (L.desc ? ` — ${L.desc}` : '') : '';
    $('lobbyhelp').textContent = L && L.running ? 'Une partie est en cours, tu vas la rejoindre…' : 'En attente du lancement par l\'hôte…';
  }
  $('lobbyplayers').innerHTML = '';
  for (const n of names) { const d = document.createElement('div'); d.textContent = n; $('lobbyplayers').appendChild(d); }
}

net.onJoin = (peerId, d) => {
  const name = cleanName(d.name);
  lobby.push({ peerId, name });
  if (game.running && game.role === 'host') game.lateJoin(peerId, name);
  broadcastLobby();
  if (screen === 'lobby') renderLobby();
};
net.onLeave = (peerId) => {
  lobby = lobby.filter(p => p.peerId !== peerId);
  if (game.running && game.role === 'host') game.removeRemote(peerId);
  broadcastLobby();
  if (screen === 'lobby') renderLobby();
};
net.onClose = () => leaveOnline('L\'hôte a quitté : le salon est fermé.');
net.onMessage = (from, m) => {
  if (!m || typeof m !== 'object') return;
  if (net.role === 'host') { game.hostMessage(from, m); return; }
  if (m.t === 'lobby') { lobbyInfo = m; if (screen === 'lobby') renderLobby(); }
  else if (m.t === 'start') {
    game.clientStart(net, m, { sens: 0.0022 * S.sens, invertY: S.invertY, fov: S.fov });
    applySettings();
    showPause('C\'EST PARTI !', 'Clique pour entrer dans la partie.', 'JOUER');
  } else if (m.t === 'tolobby') {
    input.unlock(); game.running = false; game.cleanup(); showScreen('lobby'); renderLobby();
  } else if (game.running && game.role === 'client') game.clientMessage(m);
};
addEventListener('beforeunload', () => net.close());

// ---------- boucle ----------
let last = performance.now();
let menuT = 0;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const online = game.role !== 'solo' && (screen === 'pause' || screen === 'settings' || screen === 'end');
  if ((screen === 'game' || online) && game.running) {
    // sous-pas pour la stabilité de la physique
    const n = dt > 0.025 ? 2 : 1;
    for (let i = 0; i < n; i++) { game.update(dt / n); if (i === 0 && n > 1) { input.dx = input.dy = 0; input.wheel = 0; input.pressed.clear(); input.mousePressed = [false, false, false]; } }
  } else if (!game.running) {
    menuT += dt;
    camera.position.set(Math.cos(menuT * 0.05) * 70, 32, Math.sin(menuT * 0.05) * 70);
    camera.lookAt(0, 0, 0);
    if (camera.fov !== 60) { camera.fov = 60; camera.updateProjectionMatrix(); }
  }
  input.endFrame();
  renderer.render(scene, camera);
}
// Onglet de l'hôte en arrière-plan : requestAnimationFrame s'arrête, donc une horloge
// dans un Worker (peu bridée par le navigateur) continue de faire tourner la partie.
let lastBg = performance.now();
try {
  const w = new Worker(URL.createObjectURL(new Blob(['setInterval(() => postMessage(0), 50)'], { type: 'text/javascript' })));
  w.onmessage = () => {
    const now = performance.now();
    const dt = Math.min(0.25, (now - lastBg) / 1000);
    lastBg = now;
    if (!document.hidden || game.role !== 'host' || !game.running) return;
    const n = Math.ceil(dt / 0.05);
    for (let i = 0; i < n; i++) game.update(dt / n);
    last = now;
  };
} catch (e) { /* pas de Worker : tant pis */ }

showScreen('menu');
applySettings();
requestAnimationFrame(frame);
