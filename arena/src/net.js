// Réseau pair-à-pair (WebRTC via PeerJS). L'hôte fait tourner la partie,
// les invités envoient leurs déplacements et leurs tirs.
import { Peer } from 'peerjs';

const PREFIX = 'arene-lowpoly-v1-';
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const randomCode = () => Array.from({ length: 5 }, () => ALPHABET[(Math.random() * ALPHABET.length) | 0]).join('');

// ?peer=localhost:9000 permet d'utiliser son propre serveur de mise en relation (PeerServer)
function peerOptions() {
  const q = new URLSearchParams(location.search).get('peer');
  if (!q) return { debug: 0 };
  const [host, port] = q.split(':');
  return { host, port: Number(port) || 9000, path: '/', secure: location.protocol === 'https:' && host !== 'localhost', debug: 0 };
}

export class Net {
  constructor() {
    this.peer = null; this.role = null; this.code = null;
    this.conns = new Map(); // hôte : peerId -> connexion
    this.host = null;       // invité : connexion vers l'hôte
    this.onMessage = () => {}; this.onJoin = () => {}; this.onLeave = () => {}; this.onClose = () => {}; this.onError = () => {};
  }
  get active() { return !!this.peer; }

  createRoom(tries = 0) {
    return new Promise((resolve, reject) => {
      const code = randomCode();
      const peer = new Peer(PREFIX + code, peerOptions());
      let opened = false;
      peer.on('open', () => {
        opened = true; this.peer = peer; this.role = 'host'; this.code = code;
        resolve(code);
      });
      peer.on('connection', conn => this.accept(conn));
      peer.on('error', err => {
        if (!opened) {
          peer.destroy();
          if (err.type === 'unavailable-id' && tries < 4) this.createRoom(tries + 1).then(resolve, reject);
          else reject(err);
        } else this.onError(err);
      });
      peer.on('disconnected', () => { if (opened && !peer.destroyed) peer.reconnect(); });
    });
  }
  accept(conn) {
    conn.on('open', () => { this.conns.set(conn.peer, conn); });
    conn.on('data', d => {
      if (d && d.t === 'hello') { this.conns.set(conn.peer, conn); this.onJoin(conn.peer, d); return; }
      this.onMessage(conn.peer, d);
    });
    const gone = () => { if (this.conns.delete(conn.peer)) this.onLeave(conn.peer); };
    conn.on('close', gone); conn.on('error', gone);
  }

  joinRoom(code, name) {
    code = code.trim().toUpperCase();
    return new Promise((resolve, reject) => {
      const peer = new Peer(peerOptions());
      let done = false;
      const fail = (e) => { if (!done) { done = true; peer.destroy(); reject(e); } };
      const timer = setTimeout(() => fail({ type: 'timeout' }), 15000);
      peer.on('open', () => {
        const conn = peer.connect(PREFIX + code, { reliable: true, serialization: 'json' });
        conn.on('open', () => {
          done = true; clearTimeout(timer);
          this.peer = peer; this.role = 'client'; this.code = code; this.host = conn;
          conn.send({ t: 'hello', name });
          resolve(code);
        });
        conn.on('data', d => this.onMessage('host', d));
        conn.on('close', () => { if (done && this.host === conn) { this.host = null; this.onClose(); } });
        conn.on('error', e => fail(e));
      });
      peer.on('error', e => { if (!done) { clearTimeout(timer); fail(e); } else this.onError(e); });
    });
  }

  send(msg) { if (this.host && this.host.open) this.host.send(msg); }
  sendTo(id, msg) { const c = this.conns.get(id); if (c && c.open) c.send(msg); }
  broadcast(msg) { for (const c of this.conns.values()) if (c.open) c.send(msg); }
  kick(id) { const c = this.conns.get(id); if (c) { this.conns.delete(id); c.close(); } }

  close() {
    for (const c of this.conns.values()) try { c.close(); } catch (e) { /* ignore */ }
    this.conns.clear();
    if (this.host) try { this.host.close(); } catch (e) { /* ignore */ }
    this.host = null;
    if (this.peer) try { this.peer.destroy(); } catch (e) { /* ignore */ }
    this.peer = null; this.role = null; this.code = null;
  }
}

export function netErrorText(e) {
  const t = e && e.type;
  if (t === 'peer-unavailable') return 'Salon introuvable : vérifie le code.';
  if (t === 'timeout') return 'Pas de réponse du salon (code faux, hôte parti ou réseau qui bloque la connexion directe).';
  if (t === 'network' || t === 'server-error' || t === 'socket-error' || t === 'socket-closed') return 'Impossible de joindre le serveur de mise en relation. Vérifie ta connexion Internet.';
  if (t === 'browser-incompatible') return 'Ton navigateur ne gère pas WebRTC.';
  return 'Erreur réseau' + (t ? ` (${t})` : '') + '.';
}
