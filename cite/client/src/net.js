// Réseau du client. Deux modes :
//  - serveur : WebSocket vers le serveur Node (npm start)
//  - pair-à-pair (GitHub Pages) : WebRTC via PeerJS, le navigateur du chef fait tourner le salon
//    (même code que le serveur : server/hub.js + server/room.js). Si le chef part,
//    le joueur suivant reprend le salon et les autres s'y reconnectent automatiquement.
import { Peer } from 'peerjs';
import { createHub, newCode } from '../../server/hub.js';

const SESSION_KEY = 'citelibre-session';
const PREFIX = 'citelibre-v1-';
export const P2P = import.meta.env.MODE === 'pages' || new URLSearchParams(location.search).has('p2p');

// ?peerhost=hote:port : serveur PeerJS personnel (tests en local)
const PEER_HOST = new URLSearchParams(location.search).get('peerhost'); // lu une seule fois (l'URL change ensuite)
function peerOptions() {
  if (!PEER_HOST) return { debug: 0 };
  const [host, port] = PEER_HOST.split(':');
  return { host, port: +(port || 9000), path: '/', secure: location.protocol === 'https:', debug: 0 };
}

export class Net {
  constructor() {
    this.ws = null;
    this.handlers = {};
    this.session = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
    this.wantConnected = false;
    this.retries = 0;
    this.onStatus = () => {};
    // pair-à-pair
    this.peer = null; this.conn = null; this.hub = null; this.local = null; this.isHost = false;
    this.myId = 0; this.lobby = []; this.stats = []; this.roomState = 'lobby'; this.deadRunner = 0;
  }
  on(t, fn) {
    (this.handlers[t] ||= []).push(fn);
    return () => { this.handlers[t] = this.handlers[t].filter(f => f !== fn); };
  }
  get url() { return `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`; }

  saveSession(code, token, id) { this.session = { code, token, id }; sessionStorage.setItem(SESSION_KEY, JSON.stringify(this.session)); }
  clearSession() { this.session = null; sessionStorage.removeItem(SESSION_KEY); }

  dispatch(m) {
    if (!m || typeof m.t !== 'string') return;
    if (m.t === 'joined') { this.myId = m.id; this.roomState = m.state; this.saveSession(m.code, m.token, m.id); if (m.stats) this.stats = m.stats; }
    if (m.t === 'lobby') { this.lobby = m.players; this.roomState = m.state; }
    if (m.t === 'st') this.stats = m.s;
    if (m.t === 'hb') return;
    if (m.t === 'hostleft') { this.deadRunner = m.id; this.dropHost(); return; }
    for (const h of this.handlers[m.t] || []) h(m);
  }

  connect(first) {
    this.wantConnected = true;
    return P2P ? this.p2pConnect(first) : this.wsConnect(first);
  }

  // ---------------- mode serveur (WebSocket) ----------------
  wsConnect(first) {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(this.url);
      this.ws = ws;
      let opened = false;
      ws.onopen = () => { opened = true; this.retries = 0; ws.send(JSON.stringify(first)); this.onStatus('open'); resolve(); };
      ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; } this.dispatch(m); };
      ws.onclose = () => {
        if (this.ws !== ws) return;
        this.ws = null;
        if (!opened && this.retries === 0 && first.t !== 'resume') { reject(new Error('Serveur injoignable')); return; }
        if (this.wantConnected && this.session) this.scheduleReconnect();
        else if (!opened) reject(new Error('Serveur injoignable'));
      };
      ws.onerror = () => {};
    });
  }

  scheduleReconnect(maxRetries = 25, msg) {
    this.retries++;
    if (this.retries > maxRetries) { this.onStatus('failed'); return; }
    this.onStatus('reconnecting', this.retries, msg);
    const delay = P2P ? 1500 : Math.min(5000, 400 * this.retries);
    setTimeout(() => {
      if (!this.wantConnected || !this.session || this.isHost) return;
      this.connect({ t: 'resume', code: this.session.code, token: this.session.token, id: this.session.id }).catch(() => {});
    }, delay);
  }

  // ---------------- mode pair-à-pair ----------------
  openPeer(id) {
    return new Promise((resolve, reject) => {
      const peer = id ? new Peer(id, peerOptions()) : new Peer(peerOptions());
      let done = false;
      const to = setTimeout(() => { if (!done) { done = true; peer.destroy(); reject(new Error('timeout')); } }, 12000);
      peer.on('open', () => { if (done) return; done = true; clearTimeout(to); resolve(peer); });
      peer.on('error', err => { if (!done) { done = true; clearTimeout(to); peer.destroy(); reject(err); } });
    });
  }

  // le navigateur devient le « serveur » du salon
  async becomeHost(code) {
    const peer = await this.openPeer(PREFIX + code);
    this.peer = peer; this.isHost = true;
    this.hub = createHub({ allowCode: true });
    const loop = { readyState: 1, send: s => queueMicrotask(() => this.dispatch(JSON.parse(s))), close() {} };
    this.local = this.hub.connect(loop);
    peer.on('connection', conn => {
      const sock = { get readyState() { return conn.open ? 1 : 0; }, send: s => { try { conn.send(s); } catch {} }, close: () => conn.close() };
      const h = this.hub.connect(sock);
      conn.on('data', d => { let m; try { m = typeof d === 'string' ? JSON.parse(d) : d; } catch { return; } h.message(m); });
      conn.on('close', () => h.close());
      conn.on('error', () => h.close());
    });
    peer.on('disconnected', () => { if (!peer.destroyed && this.isHost) peer.reconnect(); });
    clearInterval(this.hbTimer);
    this.hbTimer = setInterval(() => { if (!this.isHost || !this.hub) return clearInterval(this.hbTimer); for (const r of this.hub.rooms.values()) r.broadcast({ t: 'hb' }); }, 2000);
    peer.on('error', () => {});
    this.retries = 0;
    this.onStatus('open');
  }

  async p2pConnect(first) {
    if (first.t === 'create') {
      for (let tries = 0; ; tries++) {
        const code = newCode();
        try { await this.becomeHost(code); this.local.message({ ...first, code }); return; }
        catch (e) { if (e.type !== 'unavailable-id' || tries > 4) throw new Error('Connexion pair-à-pair impossible'); }
      }
    }
    return this.p2pJoin(first);
  }

  p2pJoin(first) {
    const code = String(first.code || '').toUpperCase();
    return new Promise((resolve, reject) => {
      let done = false, cleanup = () => {};
      const fail = (e, unknown) => {
        if (done) return; done = true; cleanup();
        if (first.t === 'join') {
          this.wantConnected = false;
          if (unknown) this.dispatch({ t: 'err', code: 'unknown', m: `Code de salon inconnu : « ${code} »` });
          reject(e);
        } else { reject(e); if (this.wantConnected && this.session) this.scheduleReconnect(40, 'Reprise du salon…'); }
      };
      const go = peer => {
        const conn = peer.connect(PREFIX + code, { reliable: true });
        const onErr = err => { if (err && err.type === 'peer-unavailable') fail(err, true); };
        peer.on('error', onErr);
        cleanup = () => peer.off('error', onErr);
        const to = setTimeout(() => fail(new Error('timeout'), true), 12000);
        conn.on('open', () => {
          if (done) { conn.close(); return; }
          done = true; clearTimeout(to); peer.off('error', onErr);
          if (this.conn && this.conn !== conn) { const old = this.conn; this.conn = null; old.close(); }
          this.conn = conn; this.retries = 0; this.lastRecv = performance.now();
          clearInterval(this.watchdog);
          // plus aucun message de l'hôte depuis 8 s : on le considère parti
          this.watchdog = setInterval(() => { if (this.conn === conn && performance.now() - this.lastRecv > 8000) this.dropHost(); }, 2000);
          conn.send(JSON.stringify(first));
          this.onStatus('open');
          resolve();
        });
        conn.on('data', d => { if (this.conn !== conn) return; this.lastRecv = performance.now(); let m; try { m = typeof d === 'string' ? JSON.parse(d) : d; } catch { return; } this.dispatch(m); });
        conn.on('close', () => { if (this.conn === conn) { this.conn = null; this.onHostLost(); } });
      };
      if (this.peer && !this.peer.destroyed && !this.peer.disconnected && !this.isHost) go(this.peer);
      else this.openPeer().then(p => { this.peer = p; go(p); }, e => fail(e, false));
    });
  }

  dropHost() {
    const c = this.conn;
    if (!c) return;
    this.conn = null; clearInterval(this.watchdog);
    try { c.close(); } catch {}
    this.onHostLost();
  }

  // l'hôte a disparu : le joueur connecté au plus petit numéro reprend le salon
  onHostLost() {
    if (!this.wantConnected || !this.session) return;
    const dead = this.deadRunner || (this.lobby.find(p => p.host) || {}).id;
    const alive = this.lobby.filter(p => p.on && p.id !== dead).map(p => p.id).sort((a, b) => a - b);
    const code = this.session.code;
    if (alive[0] === this.myId) {
      this.onStatus('reconnecting', 1, 'Le chef est parti : vous reprenez le salon…');
      let n = 0;
      const tryHost = async () => {
        if (!this.wantConnected) return;
        try {
          if (this.peer) { this.peer.destroy(); this.peer = null; }
          await this.becomeHost(code);
          const rows = this.stats.filter(r => r[0] !== this.deadRunner);
          this.hub.restoreRoom(code, rows, this.roomState, this.myId);
          this.local.message({ t: 'resume', code, token: this.session.token, id: this.myId });
        } catch (e) {
          if (++n > 30) { this.onStatus('failed'); return; }
          setTimeout(tryHost, 2000); // l'identifiant de l'ancien hôte peut mettre quelques secondes à se libérer
        }
      };
      tryHost();
    } else {
      this.retries = 0;
      this.scheduleReconnect(40, 'Le chef est parti : migration du salon…');
    }
  }

  send(m) {
    if (P2P) {
      if (this.isHost) { if (this.local) this.local.message(m); }
      else if (this.conn && this.conn.open) this.conn.send(JSON.stringify(m));
      return;
    }
    if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(m));
  }
  get open() { return P2P ? (this.isHost || !!(this.conn && this.conn.open)) : !!(this.ws && this.ws.readyState === 1); }

  leave() {
    this.wantConnected = false;
    if (P2P) {
      if (this.isHost && this.hub) {
        // prévenir les autres pour qu'ils reprennent le salon sans nous
        for (const r of this.hub.rooms.values()) { r.broadcast({ t: 'hostleft', id: this.myId }); clearInterval(r.timer); }
      } else this.send({ t: 'leave' });
      const peer = this.peer, conn = this.conn;
      this.peer = null; this.conn = null; this.hub = null; this.local = null; this.isHost = false;
      setTimeout(() => { if (conn) conn.close(); if (peer) peer.destroy(); }, 300);
      this.clearSession();
      return;
    }
    this.send({ t: 'leave' });
    this.clearSession();
    if (this.ws) { const w = this.ws; this.ws = null; setTimeout(() => w.close(), 50); }
  }
}
