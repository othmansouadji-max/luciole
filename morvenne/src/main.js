// Point d'entrée : menus, options, lancement de la partie
import { loadSettings, saveSettings, DIFFICULTY, DEFAULT_BINDS } from './config.js';
import { Input } from './input.js';
import { AudioSys } from './audio.js';
import { UI } from './ui.js';
import { Game } from './game.js';
import { PROLOGUE } from './story.js';
import { hasSave, readSave } from './save.js';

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
