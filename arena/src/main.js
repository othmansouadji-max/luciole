// Point d'entrée : rendu, menus, réglages, boucle principale
import * as THREE from 'three';
import { World } from './physics.js';
import { buildMap } from './map.js';
import { NavGraph } from './nav.js';
import { FX } from './fx.js';
import { HUD } from './hud.js';
import { Input, keyLabel } from './input.js';
import { Game } from './game.js';
import { sound } from './audio.js';
import { DEFAULT_BINDS, BIND_LABELS, MODES } from './config.js';

const $ = (id) => document.getElementById(id);
const canvas = $('game');

// ---------- réglages persistants ----------
const DEFAULTS = { mode: 'dm', difficulty: 'normal', bots: 7, killTarget: MODES.dm.killTarget, duration: MODES.dm.duration / 60,
  sens: 1, fov: 75, volume: 60, invertY: false, shadows: true, showFps: false, binds: null };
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
const game = new Game({ scene, camera, world, nav, fx, hud, input, mapData });
window.__game = game; // débogage
sound.setVolume(S.volume / 100);
$('loading').remove();

// ---------- écrans ----------
let screen = 'menu';
function showScreen(name) {
  screen = name;
  for (const id of ['menu', 'settings', 'pause', 'end']) $(id).classList.toggle('hidden', id !== name);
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
  $('kill').value = S.killTarget; $('killv').textContent = S.killTarget;
  $('dur').value = S.duration; $('durv').textContent = S.duration;
  $('sens').value = S.sens; $('sensv').textContent = Number(S.sens).toFixed(1);
  $('fov').value = S.fov; $('fovv').textContent = S.fov;
  $('vol').value = S.volume; $('volv').textContent = S.volume;
  document.querySelectorAll('.dmonly').forEach(e => e.style.display = S.mode === 'dm' ? '' : 'none');
  document.querySelectorAll('.key[data-k]').forEach(e => { e.textContent = input.binds[e.dataset.k].map(keyLabel).join('/'); });
  renderBinds();
}
document.querySelectorAll('[data-opt]').forEach(row => {
  row.addEventListener('click', e => {
    const b = e.target.closest('.opt'); if (!b) return;
    let v = b.dataset.v; if (v === 'true') v = true; else if (v === 'false') v = false;
    S[row.dataset.opt] = v; save(); sound.init(); sound.ui();
    applySettings(); refreshMenu();
  });
});
const slider = (id, key, num = Number) => $(id).addEventListener('input', e => { S[key] = num(e.target.value); save(); applySettings(); refreshMenu(); });
slider('bots', 'bots'); slider('kill', 'killTarget'); slider('dur', 'duration'); slider('sens', 'sens'); slider('fov', 'fov'); slider('vol', 'volume');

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

function startGame() {
  sound.init();
  game.start({ mode: S.mode, difficulty: S.difficulty, bots: S.bots, killTarget: S.killTarget, duration: S.duration * 60,
    sens: 0.0022 * S.sens, invertY: S.invertY, fov: S.fov });
  applySettings();
  showScreen('game');
  input.lock();
}
game.onEnd = () => {
  input.unlock();
  const p = game.player, win = game.winner === p;
  $('endtitle').textContent = win ? 'VICTOIRE !' : 'DÉFAITE';
  $('endsub').textContent = game.mode === 'dm'
    ? `${game.winner ? game.winner.name : '?'} gagne avec ${game.winner ? game.winner.kills : 0} éliminations · Toi : ${p.kills} élim. / ${p.deaths} morts`
    : win ? `Dernier survivant avec ${p.kills} éliminations !` : `Tu finis ${p.placement || '?'}e · ${p.kills} éliminations · Vainqueur : ${game.winner ? game.winner.name : '?'}`;
  $('endtable').innerHTML = hud.scoreTable(game);
  showScreen('end');
};
$('play').onclick = startGame;
$('again').onclick = startGame;
$('tomenu').onclick = () => { game.running = false; game.cleanup(); showScreen('menu'); };
$('opensettings').onclick = () => { settingsReturn = 'menu'; showScreen('settings'); };
$('pausesettings').onclick = () => { settingsReturn = 'pause'; showScreen('settings'); };
$('closesettings').onclick = () => { input.capture = null; showScreen(settingsReturn); };
$('resume').onclick = () => { input.lock(); };
$('quit').onclick = () => { game.running = false; game.cleanup(); showScreen('menu'); };
canvas.addEventListener('click', () => { if (screen === 'game' && !input.locked) input.lock(); });

input.onLockChange = (locked) => {
  if (locked && (screen === 'pause')) showScreen('game');
  else if (!locked && screen === 'game' && !game.over) showScreen('pause');
};

// ---------- boucle ----------
let last = performance.now();
let menuT = 0;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (screen === 'game' && game.running) {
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
showScreen('menu');
applySettings();
requestAnimationFrame(frame);
