// Point d'entrée : menus, options, lancement de la partie
import { loadSettings, saveSettings, DIFFICULTY, DEFAULT_BINDS } from './config.js';
import { Input } from './input.js';
import { AudioSys } from './audio.js';
import { UI } from './ui.js';
import { Game } from './game.js';
import { PROLOGUE } from './story.js';
import { hasSave, readSave } from './save.js';
import { Net, MAX_PLAYERS } from './net.js';
import { Coop } from './coop.js';

const $ = (id) => document.getElementById(id);
const settings = loadSettings();
const canvas = $('game');
const input = new Input(canvas, settings.binds);
const audio = new AudioSys();
const ui = new UI(input, settings);
let game;
try { game = new Game(canvas, settings, ui, input, audio); }
catch (e) { $('loading').textContent = 'WebGL est indisponible sur ce navigateur.'; throw e; }
$('loading').remove();
window.__game = game; // pratique pour le débogage dans la console

// ---------- Menu principal ----------
function refreshMenu() {
  $('bContinue').disabled = !hasSave();
  document.querySelectorAll('#diffRow button').forEach(b => b.classList.toggle('sel', b.dataset.d === settings.difficulty));
  const d = DIFFICULTY[settings.difficulty];
  $('diffHint').textContent = { facile: 'La Comtesse est lente, l\'huile abonde.', normal: 'L\'expérience prévue.', cauchemar: 'Elle est rapide, l\'huile est rare.' }[settings.difficulty] || d.label;
}
document.querySelectorAll('#diffRow button').forEach(b => (b.onclick = () => { settings.difficulty = b.dataset.d; saveSettings(settings); refreshMenu(); }));
ui.show('menu'); refreshMenu();

const play = () => { ui.show('hud'); document.getElementById('hud').classList.add('on'); input.active = true; input.lock(); };
$('bNew').onclick = () => {
  audio.init(); ui.hide('menu');
  ui.prologue(PROLOGUE).then(() => { game.startNew(settings.difficulty); play(); });
};
$('bContinue').onclick = () => {
  const data = readSave(); if (!data) return;
  audio.init(); ui.hide('menu'); game.startFromSave(data); play();
};

// ---------- Multijoueur : salon ----------
let net = null;
const mpStatus = (t) => ($('mpStatus').textContent = t || '');
const NAME_KEY = 'morvenne_name';
function mpReset() {
  if (net) net.close(); net = null;
  $('mpSetup').style.display = ''; $('mpLobby').style.display = 'none'; mpStatus('');
  $('mpHost').disabled = $('mpJoin').disabled = false;
}
function mpName() {
  const n = $('mpName').value.trim() || 'Restaurateur';
  try { localStorage.setItem(NAME_KEY, n); } catch { /* rien */ }
  return n;
}
function showLobby() {
  $('mpSetup').style.display = 'none'; $('mpLobby').style.display = '';
  $('mpCodeShow').textContent = net.code;
  $('mpStart').style.display = net.isHost ? '' : 'none';
  refreshLobby();
}
function refreshLobby() {
  if (!net) return;
  const list = $('mpList'); list.innerHTML = '';
  const roster = [...net.players.entries()].sort((a, b) => a[1].slot - b[1].slot);
  for (const [id, p] of roster) {
    const d = document.createElement('div');
    d.textContent = `${p.name}${p.slot === 0 ? ' (hôte)' : ''}${id === net.id ? ' — vous' : ''}`;
    list.append(d);
  }
  const left = MAX_PLAYERS - net.count;
  if (!net.started) mpStatus(net.isHost ? (net.count < 2 ? 'En attente de joueurs… (vous pouvez aussi lancer seul)' : `${net.count}/${MAX_PLAYERS} joueurs${left ? '' : ' — salon complet'}`) : 'En attente du lancement par l\'hôte…');
}
// Démarrage commun (hôte et invités) ; snap = état d'une partie déjà en cours
function beginCoop(diff, snap) {
  ui.hide('mp'); ui.hide('menu');
  net.onRoster = null;
  new Coop(game, net);
  game.startCoop(diff);
  if (snap) game.coop.onSync(snap, null);
  ui.prologue(PROLOGUE).then(() => { if (game.mode === 'wait') game.mode = 'play'; play(); });
}
$('bMulti').onclick = () => {
  audio.init(); ui.hide('menu'); ui.show('mp'); mpReset();
  try { $('mpName').value = localStorage.getItem(NAME_KEY) || ''; } catch { /* rien */ }
};
$('mpBack').onclick = () => { mpReset(); ui.hide('mp'); ui.show('menu'); };
$('mpHost').onclick = async () => {
  $('mpHost').disabled = $('mpJoin').disabled = true; mpStatus('Création du salon…');
  net = new Net(mpName());
  try { await net.host(); } catch (e) { mpStatus('Impossible de créer le salon : ' + (e.type || e.message) + '. Vérifiez votre connexion.'); $('mpHost').disabled = $('mpJoin').disabled = false; net = null; return; }
  net.onRoster = refreshLobby;
  showLobby();
};
$('mpJoin').onclick = async () => {
  const code = $('mpCode').value.trim().toUpperCase();
  if (code.length !== 5) return mpStatus('Le code fait 5 caractères.');
  $('mpHost').disabled = $('mpJoin').disabled = true; mpStatus('Connexion au salon ' + code + '…');
  net = new Net(mpName());
  net.onRoster = refreshLobby;
  net.onClose = () => { mpReset(); mpStatus('L\'hôte a fermé le salon.'); };
  net.onMessage = (m) => { if (m.t === 'start') beginCoop(m.diff, null); };
  try {
    const w = await net.join(code);
    if (w.started && w.snap) return beginCoop(w.snap.diff, w.snap.sync);
    showLobby();
  } catch (e) { net = null; mpStatus(e.message); $('mpHost').disabled = $('mpJoin').disabled = false; }
};
$('mpCode').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('mpJoin').click(); });
$('mpCopy').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(net.code).then(() => mpStatus('Code copié.'), () => {}); };
$('mpStart').onclick = () => {
  if (!net || !net.isHost) return;
  net.started = true; net.broadcast({ t: 'start', diff: settings.difficulty });
  beginCoop(settings.difficulty, null);
};

// ---------- Options ----------
let optBack = 'menu';
function openOptions(from) {
  optBack = from; ui.hide(from); ui.show('options');
  $('oBright').value = settings.brightness; $('oSens').value = settings.sensitivity; $('oVol').value = settings.volume;
  $('oReduce').checked = settings.reduceFx; $('oSubs').checked = settings.subtitles; $('oInvert').checked = settings.invertY;
  ui.buildBinds(() => saveSettings(settings));
}
const onOpt = () => {
  settings.brightness = +$('oBright').value; settings.sensitivity = +$('oSens').value; settings.volume = +$('oVol').value;
  settings.reduceFx = $('oReduce').checked; settings.subtitles = $('oSubs').checked; settings.invertY = $('oInvert').checked;
  saveSettings(settings); game.applySettings();
};
for (const id of ['oBright', 'oSens', 'oVol', 'oReduce', 'oSubs', 'oInvert']) $(id).oninput = $(id).onchange = onOpt;
$('bResetKeys').onclick = () => { Object.assign(settings.binds, DEFAULT_BINDS); saveSettings(settings); ui.buildBinds(() => saveSettings(settings)); };
$('bOptBack').onclick = () => { ui.hide('options'); ui.show(optBack); };
$('bOptions').onclick = () => openOptions('menu');
$('bPauseOpt').onclick = () => openOptions('pause');

// ---------- Commandes ----------
let ctrlBack = 'menu';
const openControls = (from) => { ctrlBack = from; $('controlsList').innerHTML = ui.controlsText(); ui.hide(from); ui.show('controls'); };
$('bControls').onclick = () => openControls('menu');
$('bPauseCtrl').onclick = () => openControls('pause');
$('bCtrlBack').onclick = () => { ui.hide('controls'); ui.show(ctrlBack); };

// ---------- Pause / fin ----------
$('bResume').onclick = () => { ui.hide('pause'); audio.init(); input.lock(); };
$('bQuit').onclick = () => { input.active = false; location.reload(); };
$('bEndMenu').onclick = () => { input.active = false; location.reload(); };
canvas.addEventListener('click', () => { if ((game.mode === 'play' || game.mode === 'caught') && !input.locked) { ui.hide('pause'); input.lock(); } });

// Avertit avant de fermer l'onglet en pleine partie (ex. Ctrl+W)
addEventListener('beforeunload', (e) => { if (input.active && game.mode === 'play') { e.preventDefault(); e.returnValue = ''; } });
