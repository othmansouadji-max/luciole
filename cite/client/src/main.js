// Menu principal, salon d'attente, lancement de la partie
import { Net, P2P } from './net.js';
import { Game } from './game.js';
import { Audio } from './audio.js';
import { PLAYER_COLORS } from '../../shared/constants.js';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const net = new Net();
const audio = new Audio();
let me = null;          // { id, name, color, code }
let game = null;
let lobbyPlayers = [];
let roomState = 'lobby';

// ---------- menu ----------
let color = localStorage.getItem('cl-color') || PLAYER_COLORS[(Math.random() * PLAYER_COLORS.length) | 0];
$('name').value = localStorage.getItem('cl-name') || '';
function renderColors() {
  $('colors').innerHTML = PLAYER_COLORS.map(c => `<div data-c="${c}" class="${c === color ? 'sel' : ''}" style="background:${c}"></div>`).join('');
  $('colors').querySelectorAll('div').forEach(d => d.onclick = () => { color = d.dataset.c; localStorage.setItem('cl-color', color); renderColors(); });
}
renderColors();
$('gfx').value = localStorage.getItem('cl-gfx') || 'high';
$('gfx').onchange = () => localStorage.setItem('cl-gfx', $('gfx').value);
const profile = () => { try { return JSON.parse(localStorage.getItem('cl-profile') || 'null'); } catch { return null; } };

const roomParam = new URLSearchParams(location.search).get('room');
if (roomParam) { $('code').value = roomParam.toUpperCase().slice(0, 5); $('btnJoin').textContent = `Rejoindre ${$('code').value}`; }

function show(id) { for (const s of ['menu', 'lobby', 'reconnect']) $(s).classList.toggle('hidden', s !== id); }
function menuError(m) { $('menuErr').textContent = m; }
function getName() {
  const n = $('name').value.trim();
  if (!n) { menuError('Choisis un pseudo'); $('name').focus(); return null; }
  localStorage.setItem('cl-name', n);
  return n;
}
function busy(on) { $('btnCreate').disabled = $('btnJoin').disabled = on; }

$('btnCreate').onclick = async () => {
  const name = getName(); if (!name) return;
  audio.init(); busy(true); menuError('');
  try { await net.connect({ t: 'create', name, color, profile: profile() }); }
  catch (e) { menuError(P2P ? 'Connexion impossible. Vérifie ta connexion internet et réessaie.' : 'Serveur injoignable. Le serveur est-il lancé (npm start) ?'); }
  busy(false);
};
$('btnJoin').onclick = async () => {
  const name = getName(); if (!name) return;
  const code = $('code').value.trim().toUpperCase();
  if (code.length !== 5) { menuError('Entre un code de salon à 5 lettres'); $('code').focus(); return; }
  audio.init(); busy(true); menuError('');
  try { await net.connect({ t: 'join', code, name, color, profile: profile() }); }
  catch (e) { if (!$('menuErr').textContent) menuError(P2P ? 'Connexion impossible. Vérifie le code et ta connexion internet.' : 'Serveur injoignable. Le serveur est-il lancé (npm start) ?'); }
  busy(false);
};
$('code').addEventListener('input', () => { $('code').value = $('code').value.toUpperCase().replace(/[^A-Z]/g, ''); });
$('code').addEventListener('keydown', e => { if (e.key === 'Enter') $('btnJoin').click(); });
$('name').addEventListener('keydown', e => { if (e.key === 'Enter') ($('code').value.length === 5 ? $('btnJoin') : $('btnCreate')).click(); });

// ---------- lobby ----------
const inviteLink = () => `${location.origin}${location.pathname}?room=${me.code}`;
const copy = async (txt, btn) => {
  try { await navigator.clipboard.writeText(txt); }
  catch { const t = document.createElement('textarea'); t.value = txt; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }
  const old = btn.textContent; btn.textContent = 'Copié !'; setTimeout(() => { btn.textContent = old; }, 1200);
};
$('btnCopy').onclick = () => copy(me.code, $('btnCopy'));
$('btnLink').onclick = () => copy(inviteLink(), $('btnLink'));
$('btnStart').onclick = () => net.send({ t: 'start' });
$('btnLeave').onclick = () => leave();

function renderLobby() {
  const amHost = lobbyPlayers.some(p => p.id === me.id && p.host);
  $('lobbyCode').textContent = me.code;
  $('lobbyList').innerHTML = lobbyPlayers.map(p => `<div><span class="dot" style="background:${p.color}"></span><b>${esc(p.name)}</b>${p.id === me.id ? ' (toi)' : ''}<span class="tag">${p.host ? '👑 chef du salon' : ''}${p.on ? '' : ' — déconnecté'}</span></div>`).join('')
    + Array.from({ length: Math.max(0, 4 - lobbyPlayers.length) }, () => '<div style="opacity:.35">En attente d\'un joueur…</div>').join('');
  $('btnStart').style.display = amHost ? '' : 'none';
  $('lobbyInfo').textContent = amHost ? 'Partage le code ou le lien, puis lance la partie quand tout le monde est là.' : 'En attente du lancement par le chef du salon…';
}

function leave() {
  net.leave();
  if (game) { game.dispose(); game = null; }
  me = null;
  history.replaceState(null, '', location.pathname);
  show('menu');
}

// ---------- messages réseau ----------
net.on('err', m => {
  if (m.code === 'resume') { net.clearSession(); net.wantConnected = false; if (game) { game.dispose(); game = null; } show('menu'); menuError(m.m); return; }
  menuError(m.m); show('menu');
  if (!game) { net.wantConnected = false; if (net.ws) net.ws.close(); }
});
net.on('joined', m => {
  const name = localStorage.getItem('cl-name') || 'Joueur';
  me = { id: m.id, name: me && me.id === m.id ? me.name : name, color: me && me.id === m.id ? me.color : color, code: m.code };
  roomState = m.state;
  history.replaceState(null, '', `${location.pathname}?room=${m.code}`);
  if (game) {
    // reconnexion en cours de partie : on garde la scène
    $('reconnect').classList.add('hidden');
    game.hud.note('Reconnecté !');
    if (m.stats) game.onStats(m.stats);
    if (m.pickups) for (const [id, a] of m.pickups) { const k = game.pickups.find(x => x.id === id); if (k) { k.active = !!a; k.mesh.visible = k.active; } }
    return;
  }
  const mine = (m.stats || []).find(r => r[0] === m.id);
  if (mine) { me.name = mine[1]; me.color = mine[2]; }
  if (m.state === 'lobby') { show('lobby'); renderLobby(); }
});
net.on('lobby', m => {
  lobbyPlayers = m.players;
  roomState = m.state;
  if (game) { for (const p of m.players) game.info.set(p.id, { name: p.name, color: p.color }); return; }
  if (me && m.state === 'lobby') { show('lobby'); renderLobby(); }
});
net.on('start', m => {
  if (game) return;
  for (const s of ['menu', 'lobby', 'reconnect']) $(s).classList.add('hidden');
  game = new Game(net, audio, me, localStorage.getItem('cl-gfx') || 'high');
  window.__game = game;
  for (const p of lobbyPlayers) game.info.set(p.id, { name: p.name, color: p.color });
  if (m.spawn) game.pos.set(m.spawn[0], m.spawn[1], m.spawn[2]);
  game.hud.note(m.resume ? 'Partie reprise' : 'Bienvenue à Cité Libre ! M : véhicules · U : améliorations · E : braquer les magasins ($ sur la carte)');
  game.hud.chat(null, null, `Salon ${me.code} — invite tes amis avec ce code`);
});

net.onStatus = (s, n, msg) => {
  if (s === 'reconnecting' && me) { $('reconnect').classList.remove('hidden'); $('reconnectMsg').textContent = `${msg || 'Reconnexion…'} (tentative ${n})`; }
  if (s === 'open') $('reconnect').classList.add('hidden');
  if (s === 'failed') { $('reconnectMsg').textContent = 'Impossible de se reconnecter.'; setTimeout(() => leave(), 2500); }
};

// reprise automatique après un rechargement de page
if (net.session && (!roomParam || roomParam.toUpperCase() === net.session.code)) {
  me = { id: 0, name: localStorage.getItem('cl-name') || 'Joueur', color, code: net.session.code };
  show('reconnect'); $('reconnectMsg').textContent = 'Reprise de la partie…';
  net.connect({ t: 'resume', code: net.session.code, token: net.session.token }).catch(() => { show('menu'); });
}
