// Sons 100 % générés avec la Web Audio API
export class Audio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.listener = { x: 0, y: 0, z: 0 };
  }

  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.55;
    const comp = this.ctx.createDynamicsCompressor();
    this.master.connect(comp); comp.connect(this.ctx.destination);
    // bruit blanc réutilisable
    const len = this.ctx.sampleRate * 2;
    this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.startAmbience();
  }

  get ok() { return !!this.ctx; }

  setListener(x, y, z) { this.listener.x = x; this.listener.y = y; this.listener.z = z; }
  distGain(pos, ref = 12, max = 220) {
    if (!pos) return 1;
    const d = Math.hypot(pos.x - this.listener.x, pos.y - this.listener.y, pos.z - this.listener.z);
    if (d > max) return 0;
    return Math.min(1, ref / Math.max(ref, d)) * (1 - d / max);
  }

  noiseSrc() { const s = this.ctx.createBufferSource(); s.buffer = this.noise; s.loop = true; return s; }

  // ambiance urbaine : grondement grave filtré + oiseaux occasionnels
  startAmbience() {
    const c = this.ctx;
    const src = this.noiseSrc();
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 220;
    const g = c.createGain(); g.gain.value = 0.05;
    src.connect(lp); lp.connect(g); g.connect(this.master); src.start();
    const wind = this.noiseSrc();
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 600; bp.Q.value = 0.6;
    const wg = c.createGain(); wg.gain.value = 0.012;
    const lfo = c.createOscillator(); lfo.frequency.value = 0.07;
    const lg = c.createGain(); lg.gain.value = 0.01;
    lfo.connect(lg); lg.connect(wg.gain); lfo.start();
    wind.connect(bp); bp.connect(wg); wg.connect(this.master); wind.start();
    const bird = () => {
      if (!this.ctx) return;
      const t = c.currentTime;
      for (let k = 0; k < 3; k++) {
        const o = c.createOscillator(), og = c.createGain();
        const f = 2400 + Math.random() * 1500;
        o.frequency.setValueAtTime(f, t + k * 0.14);
        o.frequency.exponentialRampToValueAtTime(f * 1.4, t + k * 0.14 + 0.08);
        og.gain.setValueAtTime(0, t + k * 0.14);
        og.gain.linearRampToValueAtTime(0.025, t + k * 0.14 + 0.02);
        og.gain.linearRampToValueAtTime(0, t + k * 0.14 + 0.1);
        o.connect(og); og.connect(this.master); o.start(t + k * 0.14); o.stop(t + k * 0.14 + 0.12);
      }
      setTimeout(bird, 4000 + Math.random() * 9000);
    };
    setTimeout(bird, 3000);
  }

  // coup de feu : bruit filtré + basse percussive
  shot(weaponIdx, pos = null) {
    if (!this.ctx) return;
    const vol = this.distGain(pos, 15, 300);
    if (vol < 0.01) return;
    const c = this.ctx, t = c.currentTime;
    const P = [
      null,
      { f: 1800, dur: 0.18, g: 0.5, low: 140 },
      { f: 2400, dur: 0.1, g: 0.35, low: 180 },
      { f: 1500, dur: 0.16, g: 0.5, low: 110 },
      { f: 900, dur: 0.35, g: 0.7, low: 70 },
      { f: 1200, dur: 0.5, g: 0.8, low: 60 },
      { f: 500, dur: 0.6, g: 0.6, low: 50 },
    ][weaponIdx] || { f: 1500, dur: 0.15, g: 0.4, low: 120 };
    if (weaponIdx === 0) return this.punch(pos, false);
    if (weaponIdx === 7) return this.laser(pos);
    const n = this.noiseSrc();
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(P.f * 3, t); f.frequency.exponentialRampToValueAtTime(P.f * 0.3, t + P.dur);
    const g = c.createGain(); g.gain.setValueAtTime(P.g * vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + P.dur);
    n.connect(f); f.connect(g); g.connect(this.master);
    n.start(t, Math.random()); n.stop(t + P.dur + 0.05);
    const o = c.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(P.low * 2, t); o.frequency.exponentialRampToValueAtTime(P.low * 0.5, t + P.dur);
    const og = c.createGain(); og.gain.setValueAtTime(P.g * 0.8 * vol, t); og.gain.exponentialRampToValueAtTime(0.001, t + P.dur);
    o.connect(og); og.connect(this.master); o.start(t); o.stop(t + P.dur + 0.05);
  }

  // coup de poing : souffle + impact sourd (plus fort avec la super force)
  punch(pos, hit, superP = false) {
    if (!this.ctx) return;
    const vol = this.distGain(pos, 10, 80);
    if (vol < 0.01) return;
    const c = this.ctx, t = c.currentTime;
    const n = this.noiseSrc();
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(300, t + 0.15);
    const g = c.createGain(); g.gain.setValueAtTime(0.25 * vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    n.connect(f); f.connect(g); g.connect(this.master); n.start(t, Math.random()); n.stop(t + 0.2);
    if (hit) {
      const o = c.createOscillator(); o.frequency.setValueAtTime(superP ? 120 : 180, t); o.frequency.exponentialRampToValueAtTime(40, t + (superP ? 0.5 : 0.15));
      const og = c.createGain(); og.gain.setValueAtTime((superP ? 1 : 0.5) * vol, t); og.gain.exponentialRampToValueAtTime(0.001, t + (superP ? 0.6 : 0.18));
      o.connect(og); og.connect(this.master); o.start(t); o.stop(t + 0.7);
    }
  }
  laser(pos) {
    if (!this.ctx) return;
    const vol = this.distGain(pos, 12, 150) * 0.12;
    if (vol < 0.005) return;
    const c = this.ctx, t = c.currentTime;
    const o = c.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(1400 + Math.random() * 200, t); o.frequency.exponentialRampToValueAtTime(700, t + 0.08);
    const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.1);
  }
  whoosh(vol = 0.2) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime;
    const n = this.noiseSrc();
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.5; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(1500, t + 0.4);
    const g = c.createGain(); g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.15); g.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
    n.connect(f); f.connect(g); g.connect(this.master); n.start(t, Math.random()); n.stop(t + 0.65);
  }
  // vent continu pendant le vol
  wind() {
    if (!this.ctx) return null;
    const c = this.ctx;
    const n = this.noiseSrc();
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 400;
    const g = c.createGain(); g.gain.value = 0;
    n.connect(f); f.connect(g); g.connect(this.master); n.start();
    return {
      set(vol, speed) { g.gain.setTargetAtTime(vol, c.currentTime, 0.1); f.frequency.setTargetAtTime(300 + speed * 25, c.currentTime, 0.1); },
      stop() { try { g.gain.setTargetAtTime(0, c.currentTime, 0.05); n.stop(c.currentTime + 0.3); } catch {} },
    };
  }

  explosion(pos) {
    if (!this.ctx) return;
    const vol = this.distGain(pos, 25, 500);
    if (vol < 0.01) return;
    const c = this.ctx, t = c.currentTime;
    const n = this.noiseSrc();
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(2000, t); f.frequency.exponentialRampToValueAtTime(60, t + 1.6);
    const g = c.createGain(); g.gain.setValueAtTime(1.2 * vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 1.8);
    n.connect(f); f.connect(g); g.connect(this.master); n.start(t); n.stop(t + 2);
    const o = c.createOscillator(); o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(25, t + 1);
    const og = c.createGain(); og.gain.setValueAtTime(1 * vol, t); og.gain.exponentialRampToValueAtTime(0.001, t + 1.1);
    o.connect(og); og.connect(this.master); o.start(t); o.stop(t + 1.2);
  }

  blip(freq = 880, dur = 0.08, type = 'square', vol = 0.12) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime;
    const o = c.createOscillator(); o.type = type; o.frequency.value = freq;
    const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.02);
  }
  pickup() { this.blip(660, 0.08, 'triangle', 0.2); setTimeout(() => this.blip(990, 0.12, 'triangle', 0.2), 70); }
  hit(kill) { this.blip(kill ? 520 : 1400, kill ? 0.2 : 0.05, kill ? 'sawtooth' : 'square', kill ? 0.15 : 0.08); }
  hurt() { this.blip(140, 0.15, 'sawtooth', 0.15); }
  click() { this.blip(300, 0.04, 'square', 0.08); }
  reload() { this.blip(500, 0.05, 'square', 0.08); setTimeout(() => this.blip(700, 0.05, 'square', 0.08), 180); }
  cash() { [880, 1100, 1320, 1760].forEach((f, i) => setTimeout(() => this.blip(f, 0.12, 'triangle', 0.18), i * 90)); }
  crash(strength = 1) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime;
    const n = this.noiseSrc();
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 400; f.Q.value = 0.8;
    const g = c.createGain(); g.gain.setValueAtTime(Math.min(1, 0.3 * strength), t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    n.connect(f); f.connect(g); g.connect(this.master); n.start(t, Math.random()); n.stop(t + 0.4);
  }

  // son continu de moteur (une instance par voiture audible)
  engine() {
    if (!this.ctx) return null;
    const c = this.ctx;
    const o1 = c.createOscillator(); o1.type = 'sawtooth';
    const o2 = c.createOscillator(); o2.type = 'square';
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500; f.Q.value = 3;
    const g = c.createGain(); g.gain.value = 0;
    const g2 = c.createGain(); g2.gain.value = 0.4;
    o1.connect(f); o2.connect(g2); g2.connect(f); f.connect(g); g.connect(this.master);
    o1.start(); o2.start();
    return {
      set(rpm, vol, kind = 0) {
        const t = c.currentTime;
        const base = kind === 1 ? 30 : kind === 2 ? 55 : 40; // grave pour les muscle cars, aigu pour les motos
        o1.frequency.setTargetAtTime(base + rpm * 110, t, 0.05);
        o2.frequency.setTargetAtTime((base + rpm * 110) * 0.5, t, 0.05);
        f.frequency.setTargetAtTime(300 + rpm * 1400, t, 0.05);
        g.gain.setTargetAtTime(vol, t, 0.08);
      },
      stop() { try { g.gain.setTargetAtTime(0, c.currentTime, 0.05); o1.stop(c.currentTime + 0.3); o2.stop(c.currentTime + 0.3); } catch {} },
    };
  }

  // crissement de pneus
  screech() {
    if (!this.ctx) return null;
    const c = this.ctx;
    const n = this.noiseSrc();
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = 9;
    const f2 = c.createBiquadFilter(); f2.type = 'peaking'; f2.frequency.value = 2600; f2.gain.value = 12;
    const g = c.createGain(); g.gain.value = 0;
    n.connect(f); f.connect(f2); f2.connect(g); g.connect(this.master); n.start();
    return {
      set(vol) { g.gain.setTargetAtTime(vol, c.currentTime, 0.05); },
      stop() { try { g.gain.setTargetAtTime(0, c.currentTime, 0.05); n.stop(c.currentTime + 0.3); } catch {} },
    };
  }

  // sirène (police ou véhicule de patrouille joueur)
  siren() {
    if (!this.ctx) return null;
    const c = this.ctx;
    const o = c.createOscillator(); o.type = 'square';
    const lfo = c.createOscillator(); lfo.frequency.value = 0.55; lfo.type = 'triangle';
    const lg = c.createGain(); lg.gain.value = 380;
    o.frequency.value = 980;
    lfo.connect(lg); lg.connect(o.frequency);
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2200;
    const g = c.createGain(); g.gain.value = 0;
    o.connect(f); f.connect(g); g.connect(this.master);
    o.start(); lfo.start();
    return {
      set(vol) { g.gain.setTargetAtTime(vol, c.currentTime, 0.1); },
      stop() { try { g.gain.setTargetAtTime(0, c.currentTime, 0.05); o.stop(c.currentTime + 0.3); lfo.stop(c.currentTime + 0.3); } catch {} },
    };
  }

  horn() {
    if (!this.ctx) return null;
    const c = this.ctx;
    const g = c.createGain(); g.gain.value = 0;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1800;
    const os = [415, 523].map(fr => { const o = c.createOscillator(); o.type = 'square'; o.frequency.value = fr; o.connect(f); o.start(); return o; });
    f.connect(g); g.connect(this.master);
    return {
      set(vol) { g.gain.setTargetAtTime(vol, c.currentTime, 0.02); },
      stop() { try { g.gain.value = 0; os.forEach(o => o.stop()); } catch {} },
    };
  }

  // alarme de braquage (sonnerie)
  alarm(pos) {
    if (!this.ctx) return;
    const vol = this.distGain(pos, 20, 200) * 0.25;
    if (vol < 0.01) return;
    const c = this.ctx, t = c.currentTime;
    for (let k = 0; k < 6; k++) {
      const o = c.createOscillator(); o.type = 'square'; o.frequency.value = k % 2 ? 1300 : 1600;
      const g = c.createGain(); g.gain.setValueAtTime(vol, t + k * 0.08); g.gain.setValueAtTime(0, t + k * 0.08 + 0.07);
      o.connect(g); g.connect(this.master); o.start(t + k * 0.08); o.stop(t + k * 0.08 + 0.08);
    }
  }
}
