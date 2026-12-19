// Sons synthétisés avec la Web Audio API (aucun fichier)
export class Sound {
  constructor() { this.ctx = null; this.volume = 0.6; this.listener = { x: 0, y: 0, z: 0, yaw: 0 }; }
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.volume;
    const comp = this.ctx.createDynamicsCompressor();
    this.master.connect(comp); comp.connect(this.ctx.destination);
    const len = this.ctx.sampleRate * 1.5;
    this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }
  setVolume(v) { this.volume = v; if (this.master) this.master.gain.value = v; }

  // sortie spatialisée simple : atténuation + panoramique
  out(pos, base = 1) {
    const c = this.ctx;
    const g = c.createGain();
    let vol = base, pan = 0;
    if (pos) {
      const L = this.listener;
      const dx = pos.x - L.x, dz = pos.z - L.z, dy = pos.y - L.y;
      const dist = Math.hypot(dx, dy, dz);
      vol *= 1 / (1 + dist * 0.06);
      if (dist > 0.5) {
        // droite de l'auditeur
        const rx = Math.cos(L.yaw), rz = -Math.sin(L.yaw);
        pan = Math.max(-1, Math.min(1, (dx * rx + dz * rz) / dist)) * 0.8;
      }
    }
    if (vol < 0.01) return null;
    g.gain.value = vol;
    if (c.createStereoPanner) {
      const p = c.createStereoPanner(); p.pan.value = pan;
      g.connect(p); p.connect(this.master);
    } else g.connect(this.master);
    return g;
  }

  noiseBurst(dest, t, dur, f0, f1, q = 1, type = 'lowpass', gain = 1) {
    const c = this.ctx;
    const src = c.createBufferSource(); src.buffer = this.noise;
    const f = c.createBiquadFilter(); f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f); f.connect(g); g.connect(dest);
    src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
  }
  tone(dest, t, dur, f0, f1, type = 'sine', gain = 0.5) {
    const c = this.ctx;
    const o = c.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
  }

  shot(kind, pos) {
    if (!this.ctx) return;
    const o = this.out(pos, 1); if (!o) return;
    const t = this.ctx.currentTime;
    switch (kind) {
      case 'pistol': this.noiseBurst(o, t, 0.16, 4000, 300, 1, 'lowpass', 0.9); this.tone(o, t, 0.08, 420, 90, 'square', 0.25); break;
      case 'smg': this.noiseBurst(o, t, 0.09, 5000, 600, 1, 'lowpass', 0.6); this.tone(o, t, 0.05, 600, 150, 'square', 0.15); break;
      case 'ar': this.noiseBurst(o, t, 0.14, 3500, 250, 1, 'lowpass', 0.85); this.tone(o, t, 0.07, 300, 70, 'sawtooth', 0.2); break;
      case 'shotgun': this.noiseBurst(o, t, 0.35, 2500, 120, 0.7, 'lowpass', 1.2); this.tone(o, t, 0.15, 160, 40, 'sawtooth', 0.4);
        this.noiseBurst(o, t + 0.35, 0.06, 2000, 1500, 3, 'bandpass', 0.3); this.noiseBurst(o, t + 0.5, 0.06, 1500, 1200, 3, 'bandpass', 0.3); break;
      case 'sniper': this.noiseBurst(o, t, 0.6, 6000, 100, 0.8, 'lowpass', 1.3); this.tone(o, t, 0.2, 900, 50, 'sawtooth', 0.35); break;
      case 'minigun': this.noiseBurst(o, t, 0.06, 6000, 1500, 1, 'bandpass', 0.5); this.tone(o, t, 0.05, 1400, 600, 'square', 0.12); break;
      case 'plasma': this.tone(o, t, 0.18, 1800, 200, 'sawtooth', 0.25); this.tone(o, t, 0.12, 900, 2400, 'sine', 0.2); this.noiseBurst(o, t, 0.1, 3000, 800, 2, 'bandpass', 0.3); break;
      case 'railgun': this.tone(o, t, 0.5, 3000, 80, 'sawtooth', 0.35); this.noiseBurst(o, t, 0.45, 8000, 200, 0.6, 'lowpass', 1.0); this.tone(o, t, 0.3, 120, 40, 'sine', 0.6); break;
      case 'rocket': this.noiseBurst(o, t, 0.5, 1200, 200, 0.5, 'bandpass', 1.0); this.tone(o, t, 0.4, 220, 60, 'triangle', 0.3); break;
    }
  }
  explosion(pos) {
    if (!this.ctx) return;
    const o = this.out(pos, 1.6); if (!o) return;
    const t = this.ctx.currentTime;
    this.noiseBurst(o, t, 1.2, 1800, 40, 0.5, 'lowpass', 1.4);
    this.tone(o, t, 0.6, 90, 25, 'sine', 0.9);
  }
  reload(pos) {
    if (!this.ctx) return;
    const o = this.out(pos, 0.5); if (!o) return;
    const t = this.ctx.currentTime;
    this.noiseBurst(o, t, 0.05, 3000, 2000, 4, 'bandpass', 0.6);
    this.noiseBurst(o, t + 0.25, 0.06, 2500, 1800, 4, 'bandpass', 0.6);
  }
  empty() {
    if (!this.ctx) return;
    const o = this.out(null, 0.4); const t = this.ctx.currentTime;
    this.noiseBurst(o, t, 0.03, 4000, 3000, 6, 'bandpass', 0.7);
  }
  pickup() {
    if (!this.ctx) return;
    const o = this.out(null, 0.35); const t = this.ctx.currentTime;
    this.tone(o, t, 0.1, 660, 660, 'triangle', 0.5); this.tone(o, t + 0.08, 0.15, 990, 990, 'triangle', 0.5);
  }
  heal() {
    if (!this.ctx) return;
    const o = this.out(null, 0.35); const t = this.ctx.currentTime;
    for (let i = 0; i < 3; i++) this.tone(o, t + i * 0.07, 0.12, 520 + i * 180, 520 + i * 180, 'sine', 0.4);
  }
  hit(head) {
    if (!this.ctx) return;
    const o = this.out(null, 0.35); const t = this.ctx.currentTime;
    this.tone(o, t, 0.06, head ? 1800 : 1200, head ? 1600 : 1000, 'square', 0.25);
  }
  kill() {
    if (!this.ctx) return;
    const o = this.out(null, 0.4); const t = this.ctx.currentTime;
    this.tone(o, t, 0.1, 880, 880, 'square', 0.25); this.tone(o, t + 0.1, 0.2, 1320, 1320, 'square', 0.25);
  }
  hurt() {
    if (!this.ctx) return;
    const o = this.out(null, 0.5); const t = this.ctx.currentTime;
    this.noiseBurst(o, t, 0.12, 900, 300, 2, 'bandpass', 0.8); this.tone(o, t, 0.12, 180, 90, 'sine', 0.4);
  }
  impact(pos) {
    if (!this.ctx) return;
    const o = this.out(pos, 0.2); if (!o) return;
    this.noiseBurst(o, this.ctx.currentTime, 0.05, 3000, 1000, 2, 'bandpass', 0.6);
  }
  step(pos, vol = 0.12) {
    if (!this.ctx) return;
    const o = this.out(pos, vol); if (!o) return;
    this.noiseBurst(o, this.ctx.currentTime, 0.07, 600, 150, 1, 'lowpass', 0.8);
  }
  groan(pos, big) {
    if (!this.ctx) return;
    const o = this.out(pos, big ? 0.9 : 0.45); if (!o) return;
    const t = this.ctx.currentTime, f = (big ? 60 : 110) + Math.random() * 40;
    this.tone(o, t, 0.7, f, f * 0.7, 'sawtooth', 0.25);
    this.noiseBurst(o, t, 0.6, 500, 200, 3, 'bandpass', 0.35);
  }
  zone() {
    if (!this.ctx) return;
    const o = this.out(null, 0.3); const t = this.ctx.currentTime;
    this.tone(o, t, 0.25, 300, 300, 'sawtooth', 0.2); this.tone(o, t + 0.3, 0.25, 220, 220, 'sawtooth', 0.2);
  }
  ui() {
    if (!this.ctx) return;
    const o = this.out(null, 0.25); this.tone(o, this.ctx.currentTime, 0.05, 800, 800, 'triangle', 0.4);
  }
}
export const sound = new Sound();
