// Connexion WebSocket avec reconnexion automatique
const SESSION_KEY = 'citelibre-session';

export class Net {
  constructor() {
    this.ws = null;
    this.handlers = {};
    this.session = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
    this.wantConnected = false;
    this.retries = 0;
    this.onStatus = () => {};
    this.pendingFirst = null;
  }
  on(t, fn) {
    (this.handlers[t] ||= []).push(fn);
    return () => { this.handlers[t] = this.handlers[t].filter(f => f !== fn); };
  }
  get url() { return `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`; }

  saveSession(code, token) { this.session = { code, token }; sessionStorage.setItem(SESSION_KEY, JSON.stringify(this.session)); }
  clearSession() { this.session = null; sessionStorage.removeItem(SESSION_KEY); }

  // ouvre la connexion puis envoie le premier message (create / join / resume)
  connect(first) {
    this.pendingFirst = first;
    this.wantConnected = true;
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(this.url);
      this.ws = ws;
      let opened = false;
      ws.onopen = () => { opened = true; this.retries = 0; ws.send(JSON.stringify(first)); this.onStatus('open'); resolve(); };
      ws.onmessage = e => {
        let m; try { m = JSON.parse(e.data); } catch { return; }
        if (m.t === 'joined') this.saveSession(m.code, m.token);
        for (const h of this.handlers[m.t] || []) h(m);
      };
      ws.onclose = () => {
        if (this.ws !== ws) return;
        this.ws = null;
        if (!opened) { if (this.retries === 0 && first.t !== 'resume') { reject(new Error('Serveur injoignable')); return; } }
        if (this.wantConnected && this.session) this.scheduleReconnect();
        else if (!opened) reject(new Error('Serveur injoignable'));
      };
      ws.onerror = () => {};
    });
  }

  scheduleReconnect() {
    this.retries++;
    if (this.retries > 25) { this.onStatus('failed'); return; }
    this.onStatus('reconnecting', this.retries);
    const delay = Math.min(5000, 400 * this.retries);
    setTimeout(() => {
      if (!this.wantConnected || !this.session) return;
      this.connect({ t: 'resume', code: this.session.code, token: this.session.token }).catch(() => {});
    }, delay);
  }

  send(m) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(m)); }
  get open() { return this.ws && this.ws.readyState === 1; }

  leave() {
    this.send({ t: 'leave' });
    this.wantConnected = false;
    this.clearSession();
    if (this.ws) { const w = this.ws; this.ws = null; setTimeout(() => w.close(), 50); }
  }
}
