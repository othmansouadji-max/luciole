// Multijoueur coopératif (1 à 4 joueurs) en pair-à-pair WebRTC via PeerJS.
// L'hôte crée un salon (code de 5 caractères) ; les invités s'y connectent.
// Topologie en étoile : chaque invité ne parle qu'à l'hôte, qui relaie.
// L'hôte fait autorité : IA de la Veilleuse, fusion de l'état partagé.
import { Peer } from 'peerjs';

export const MAX_PLAYERS = 4;
const PREFIX = 'morvenne-coop-';
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

// Serveur de mise en relation : PeerJS public par défaut ;
// ?peerhost=hote:port permet d'utiliser son propre serveur (tests en local).
function peerOptions() {
  const q = new URLSearchParams(location.search).get('peerhost');
  if (!q) return { debug: 0 };
  const [host, port] = q.split(':');
  return { host, port: +(port || 9000), path: '/', secure: false, debug: 0 };
}

export function randomCode() {
  let s = ''; for (let i = 0; i < 5; i++) s += ALPHA[Math.floor(Math.random() * ALPHA.length)];
  return s;
}

export class Net {
  constructor(name) {
    this.name = (name || 'Joueur').slice(0, 16);
    this.isHost = false; this.peer = null; this.conns = new Map(); // id → connexion (hôte)
    this.hostConn = null; this.id = null; this.code = null;
    this.players = new Map(); // id → { name, slot }
    this.onMessage = null; this.onRoster = null; this.onClose = null;
    this.started = false; this.snapshot = null; // fourni par le jeu pour les arrivées en cours de partie
  }

  // ---------- Hôte ----------
  host(tries = 0) {
    return new Promise((resolve, reject) => {
      const code = randomCode();
      const peer = new Peer(PREFIX + code, peerOptions());
      peer.on('open', (id) => {
        this.peer = peer; this.isHost = true; this.id = id; this.code = code;
        this.players.set(id, { name: this.name, slot: 0 });
        peer.on('connection', (c) => this.accept(c));
        resolve(code);
      });
      peer.on('error', (e) => {
        if (e.type === 'unavailable-id' && tries < 4) { peer.destroy(); this.host(tries + 1).then(resolve, reject); }
        else if (!this.peer) reject(e);
        else this.onError && this.onError(e);
      });
      peer.on('disconnected', () => { try { peer.reconnect(); } catch { /* rien */ } });
    });
  }
  accept(c) {
    c.on('open', () => {
      if (this.players.size >= MAX_PLAYERS) { c.send({ t: 'full' }); setTimeout(() => c.close(), 300); return; }
      const used = new Set([...this.players.values()].map(p => p.slot));
      let slot = 1; while (used.has(slot)) slot++;
      const name = String(c.metadata && c.metadata.name || 'Joueur').slice(0, 16);
      this.conns.set(c.peer, c); this.players.set(c.peer, { name, slot });
      c.send({ t: 'welcome', id: c.peer, slot, started: this.started, snap: this.started && this.snapshot ? this.snapshot() : null, roster: this.roster() });
      this.broadcast({ t: 'roster', roster: this.roster() });
      this.onRoster && this.onRoster();
    });
    c.on('data', (m) => this.onMessage && this.onMessage(m, c.peer));
    const gone = () => this.drop(c.peer);
    c.on('close', gone); c.on('error', gone);
  }
  // Retire un invité (départ, ou silence prolongé)
  drop(id) {
    const c = this.conns.get(id); if (!c) return;
    this.conns.delete(id); this.players.delete(id);
    try { c.close(); } catch { /* rien */ }
    this.broadcast({ t: 'roster', roster: this.roster() });
    this.onMessage && this.onMessage({ t: 'left' }, id);
    this.onRoster && this.onRoster();
  }
  roster() { return [...this.players.entries()].map(([id, p]) => ({ id, name: p.name, slot: p.slot })); }

  // ---------- Invité ----------
  join(code) {
    return new Promise((resolve, reject) => {
      code = code.trim().toUpperCase();
      const peer = new Peer(peerOptions());
      let done = false;
      const fail = (msg) => { if (done) return; done = true; peer.destroy(); reject(new Error(msg)); };
      setTimeout(() => fail('Salon introuvable ou injoignable.'), 12000);
      peer.on('error', (e) => fail(e.type === 'peer-unavailable' ? 'Aucun salon avec ce code.' : 'Connexion impossible (' + e.type + ').'));
      peer.on('open', (id) => {
        this.peer = peer; this.id = id; this.code = code;
        const c = peer.connect(PREFIX + code, { reliable: true, metadata: { name: this.name } });
        c.on('data', (m) => {
          if (m.t === 'full') return fail('Le salon est complet (4 joueurs maximum).');
          if (m.t === 'welcome' && !done) {
            done = true; this.hostConn = c; this.applyRoster(m.roster);
            resolve(m); return;
          }
          if (m.t === 'roster') { this.applyRoster(m.roster); this.onRoster && this.onRoster(); }
          this.onMessage && this.onMessage(m, c.peer);
        });
        c.on('close', () => { if (done) this.onClose && this.onClose(); else fail('Connexion refusée.'); });
      });
    });
  }
  applyRoster(r) { this.players.clear(); for (const p of r) this.players.set(p.id, { name: p.name, slot: p.slot }); }

  // ---------- Envoi ----------
  // Invité → hôte ; hôte → tout le monde
  send(m) {
    if (this.isHost) this.broadcast(m);
    else if (this.hostConn && this.hostConn.open) this.hostConn.send(m);
  }
  broadcast(m, except) {
    for (const [id, c] of this.conns) if (id !== except && c.open) c.send(m);
  }
  sendTo(id, m) { const c = this.conns.get(id); if (c && c.open) c.send(m); }
  get count() { return this.players.size; }
  close() { try { this.peer && this.peer.destroy(); } catch { /* rien */ } }
}
