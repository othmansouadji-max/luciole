// Tous les sons sont synthétisés avec la Web Audio API (aucun fichier).
import * as THREE from 'three';

export class AudioSys {
  constructor() { this.ctx = null; this.vol = 0.8; this.reduce = false; }

  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = this.ctx = new AC();
    this.master = c.createGain(); this.master.gain.value = this.vol;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    this.master.connect(comp); comp.connect(c.destination);
    // réverbération (réponse impulsionnelle générée)
    this.verb = c.createConvolver(); this.verb.buffer = this.impulse(3.2, 2.2);
    this.verbGain = c.createGain(); this.verbGain.gain.value = 0.5;
    this.verb.connect(this.verbGain); this.verbGain.connect(this.master);
    this.sfx = c.createGain(); this.sfx.connect(this.master); this.sfx.connect(this.verb);
    this.music = c.createGain(); this.music.gain.value = 0.9; this.music.connect(this.master);
    const ms = c.createGain(); ms.gain.value = 0.35; this.music.connect(ms); ms.connect(this.verb);
    this.noiseBuf = this.makeNoise(2);
    this.buildAmbience();
    this.nextBeat = 0; this.nextBreath = 0; this.breathPhase = 0;
  }
  setVolume(v) { this.vol = v; if (this.master) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.1); }
  get t() { return this.ctx.currentTime; }

  makeNoise(sec) {
    const b = this.ctx.createBuffer(1, this.ctx.sampleRate * sec, this.ctx.sampleRate);
    const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  impulse(sec, decay) {
    const c = this.ctx, len = c.sampleRate * sec, b = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); }
    return b;
  }
  noise(loop = false) { const s = this.ctx.createBufferSource(); s.buffer = this.noiseBuf; s.loop = loop; if (!loop) s.loopStart = Math.random(); return s; }
  osc(type, f) { const o = this.ctx.createOscillator(); o.type = type; o.frequency.value = f; return o; }
  gain(v = 0) { const g = this.ctx.createGain(); g.gain.value = v; return g; }
  filt(type, f, q = 1) { const b = this.ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; }
  panner(pos) {
    const p = this.ctx.createPanner(); p.panningModel = 'HRTF'; p.distanceModel = 'inverse';
    p.refDistance = 1.5; p.rolloffFactor = 1.3; p.maxDistance = 40;
    this.setPos(p, pos); return p;
  }
  setPos(p, pos) {
    if (p.positionX) { p.positionX.value = pos.x; p.positionY.value = pos.y; p.positionZ.value = pos.z; }
    else p.setPosition(pos.x, pos.y, pos.z);
  }
  // Enveloppe simple attaque / déclin
  env(g, t, a, peak, dec) {
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec);
  }
  out(node, pos) { if (pos) { const p = this.panner(pos); node.connect(p); p.connect(this.sfx); } else node.connect(this.sfx); }

  // ------------------------------------------------------------------
  //  Ambiance et musique adaptative
  // ------------------------------------------------------------------
  buildAmbience() {
    const c = this.ctx;
    // drone calme
    this.drone = this.gain(0); this.drone.connect(this.music);
    const lp = this.filt('lowpass', 220, 1); lp.connect(this.drone);
    for (const [type, f, v] of [['sawtooth', 55, 0.07], ['sine', 82.4, 0.09], ['triangle', 110.3, 0.035], ['sine', 41.2, 0.08]]) {
      const o = this.osc(type, f), g = this.gain(v); o.connect(g); g.connect(lp); o.start();
      const l = this.osc('sine', 0.05 + Math.random() * 0.1), lg = this.gain(f * 0.006); l.connect(lg); lg.connect(o.frequency); l.start();
    }
    // vent dans les couloirs
    const n = this.noise(true), bp = this.filt('bandpass', 450, 0.8), wg = this.gain(0.05);
    n.connect(bp); bp.connect(wg); wg.connect(this.drone); n.start();
    const wl = this.osc('sine', 0.06), wlg = this.gain(260); wl.connect(wlg); wlg.connect(bp.frequency); wl.start();
    const al = this.osc('sine', 0.11), alg = this.gain(0.035); al.connect(alg); alg.connect(wg.gain); al.start();
    this.drone.gain.setTargetAtTime(1, c.currentTime, 2);
    // couche de tension (dissonance)
    this.tension = this.gain(0); this.tension.connect(this.music);
    const trem = this.osc('sine', 4.5), tg = this.gain(0.4); trem.connect(tg); trem.start();
    const tsum = this.gain(0.6); tg.connect(tsum.gain); tsum.connect(this.tension);
    for (const f of [116.5, 155.6, 164.8, 233.1]) { const o = this.osc('sine', f), g = this.gain(0.05); o.connect(g); g.connect(tsum); o.start(); }
    // couche de poursuite : accord strident
    this.chaseG = this.gain(0); this.chaseG.connect(this.music);
    const cbp = this.filt('bandpass', 1400, 0.7); cbp.connect(this.chaseG);
    for (const f of [220, 233.1, 311.1, 659.3, 698.5]) { const o = this.osc('sawtooth', f), g = this.gain(0.03); o.connect(g); g.connect(cbp); o.start(); const l = this.osc('sine', 6 + Math.random() * 3), lg = this.gain(f * 0.01); l.connect(lg); lg.connect(o.frequency); l.start(); }
    const pulse = this.osc('square', 55), pg = this.gain(0), plp = this.filt('lowpass', 160);
    pulse.connect(plp); plp.connect(pg); pg.connect(this.chaseG); pulse.start();
    const pl = this.osc('square', 4), plg = this.gain(0.15); pl.connect(plg); plg.connect(pg.gain); pl.start();
    // présence de la Veilleuse : murmure grave spatialisé
    this.ghostPan = this.panner(new THREE.Vector3(0, -100, 0));
    this.ghostG = this.gain(0); this.ghostG.connect(this.ghostPan); this.ghostPan.connect(this.sfx);
    const gn = this.noise(true), gbp = this.filt('bandpass', 320, 3); gn.connect(gbp); gbp.connect(this.ghostG); gn.start();
    const gl = this.osc('sine', 0.4), glg = this.gain(120); gl.connect(glg); glg.connect(gbp.frequency); gl.start();
  }

  // Appelé à chaque image
  update(dt, s) {
    if (!this.ctx) return;
    const t = this.t;
    // auditeur = caméra
    const L = this.ctx.listener, p = s.camPos, f = s.camDir;
    if (L.positionX) {
      L.positionX.value = p.x; L.positionY.value = p.y; L.positionZ.value = p.z;
      L.forwardX.value = f.x; L.forwardY.value = f.y; L.forwardZ.value = f.z; L.upX.value = 0; L.upY.value = 1; L.upZ.value = 0;
    } else { L.setPosition(p.x, p.y, p.z); L.setOrientation(f.x, f.y, f.z, 0, 1, 0); }
    this.drone.gain.setTargetAtTime(s.paused ? 0.3 : 1 - s.chase * 0.5, t, 0.5);
    this.tension.gain.setTargetAtTime(s.paused ? 0 : s.tension * 0.22, t, 0.6);
    this.chaseG.gain.setTargetAtTime(s.paused ? 0 : s.chase * 0.5, t, s.chase > 0.5 ? 0.15 : 1.2);
    if (s.ghostPos) this.setPos(this.ghostPan, s.ghostPos);
    this.ghostG.gain.setTargetAtTime(s.ghostActive && !s.paused ? 0.22 : 0, t, 0.4);
    if (s.paused) return;
    // battements de cœur
    if (s.fear > 0.12 && t >= this.nextBeat) {
      const bpm = 58 + s.fear * 85; this.nextBeat = t + 60 / bpm;
      this.thump(t, 0.25 + s.fear * 0.55); this.thump(t + 0.2, (0.25 + s.fear * 0.55) * 0.6);
    }
    // respiration
    const breathy = Math.max(s.fear, s.exertion, s.hidden ? 0.35 : 0);
    if (!s.holding && breathy > 0.25 && t >= this.nextBreath) {
      const period = 3.2 - breathy * 1.9; this.breathPhase ^= 1;
      this.breath(t, this.breathPhase ? 'in' : 'out', 0.025 + breathy * 0.09, period / 2);
      this.nextBreath = t + period / 2;
    }
    if (s.holding) this.nextBreath = t + 0.4;
  }
  thump(t, v) {
    const o = this.osc('sine', 62), g = this.gain(0);
    o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.14);
    this.env(g, t, 0.012, v, 0.16); o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.25);
  }
  breath(t, phase, v, dur) {
    const n = this.noise(), bp = this.filt('bandpass', phase === 'in' ? 1500 : 800, 0.7), g = this.gain(0);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + dur * 0.35); g.gain.linearRampToValueAtTime(0.0001, t + dur * 0.9);
    n.connect(bp); bp.connect(g); g.connect(this.master); n.start(t); n.stop(t + dur);
  }
  gasp() {
    if (!this.ctx) return; const t = this.t;
    const n = this.noise(), bp = this.filt('bandpass', 1300, 1), g = this.gain(0);
    this.env(g, t, 0.03, 0.35, 0.5); n.connect(bp); bp.connect(g); g.connect(this.master); n.start(t); n.stop(t + 0.6);
  }

  // ------------------------------------------------------------------
  //  Effets ponctuels
  // ------------------------------------------------------------------
  step(surface, loud, pos, spatial = false) {
    if (!this.ctx) return; const t = this.t;
    const n = this.noise(), f = this.filt('lowpass', surface === 'stone' ? 1400 : surface === 'carpet' ? 500 : 900, 1), g = this.gain(0);
    this.env(g, t, 0.005, (spatial ? 0.35 : 0.12) * loud, 0.09); n.connect(f); f.connect(g);
    if (spatial) this.out(g, pos); else g.connect(this.sfx); // pas d'un autre joueur : spatialisés
    n.start(t); n.stop(t + 0.15);
    if (surface === 'wood' && Math.random() < 0.15 * loud) this.creak(pos, 0.04 * loud, 0.4);
  }
  creak(pos, v = 0.12, dur = 0.8) {
    if (!this.ctx) return; const t = this.t;
    const o = this.osc('sawtooth', 110), bp = this.filt('bandpass', 900, 9), g = this.gain(0);
    const curve = new Float32Array(16); for (let i = 0; i < 16; i++) curve[i] = 90 + Math.random() * 90;
    o.frequency.setValueCurveAtTime(curve, t, dur);
    this.env(g, t, 0.05, v, dur); o.connect(bp); bp.connect(g); this.out(g, pos); o.start(t); o.stop(t + dur + 0.1);
  }
  slam(pos, v = 0.7) {
    if (!this.ctx) return; const t = this.t;
    const n = this.noise(), lp = this.filt('lowpass', 500), g = this.gain(0);
    this.env(g, t, 0.003, v, 0.5); n.connect(lp); lp.connect(g); this.out(g, pos); n.start(t); n.stop(t + 0.6);
    const o = this.osc('sine', 70), og = this.gain(0); o.frequency.exponentialRampToValueAtTime(35, t + 0.3);
    this.env(og, t, 0.003, v * 0.9, 0.4); o.connect(og); this.out(og, pos); o.start(t); o.stop(t + 0.5);
  }
  door(door, kind, ghost = false) {
    const pos = new THREE.Vector3(door.wx, door.cell.floor + 1.2, door.wz);
    if (kind === 'slam') this.slam(pos, ghost ? 0.6 : 0.7);
    else if (kind === 'grate') this.chains(pos);
    else this.creak(pos, door.def.heavy ? 0.16 : 0.1, door.def.heavy ? 1.2 : 0.7);
  }
  rattle(pos) {
    if (!this.ctx) return;
    for (let i = 0; i < 3; i++) {
      const t = this.t + i * 0.09, n = this.noise(), bp = this.filt('bandpass', 2500, 3), g = this.gain(0);
      this.env(g, t, 0.002, 0.15, 0.06); n.connect(bp); bp.connect(g); this.out(g, pos); n.start(t); n.stop(t + 0.1);
    }
  }
  click() {
    if (!this.ctx) return; const t = this.t;
    const o = this.osc('square', 1800), g = this.gain(0); this.env(g, t, 0.001, 0.08, 0.03);
    o.connect(g); g.connect(this.sfx); o.start(t); o.stop(t + 0.05);
  }
  lantern(on) {
    if (!this.ctx) return; this.click();
    if (on) { const t = this.t, n = this.noise(), bp = this.filt('bandpass', 600, 1), g = this.gain(0); bp.frequency.exponentialRampToValueAtTime(2500, t + 0.3); this.env(g, t, 0.05, 0.12, 0.35); n.connect(bp); bp.connect(g); g.connect(this.sfx); n.start(t); n.stop(t + 0.5); }
  }
  ignite() {
    if (!this.ctx) return; const t = this.t, n = this.noise(), bp = this.filt('bandpass', 300, 0.8), g = this.gain(0);
    bp.frequency.exponentialRampToValueAtTime(1800, t + 0.6); this.env(g, t, 0.1, 0.25, 0.8);
    n.connect(bp); bp.connect(g); g.connect(this.sfx); n.start(t); n.stop(t + 1);
  }
  chime() {
    if (!this.ctx) return;
    [880, 1318.5, 1760].forEach((f, i) => { const t = this.t + i * 0.08, o = this.osc('sine', f), g = this.gain(0); this.env(g, t, 0.005, 0.08, 1.2); o.connect(g); g.connect(this.sfx); o.start(t); o.stop(t + 1.3); });
  }
  paper() {
    if (!this.ctx) return; const t = this.t, n = this.noise(), bp = this.filt('bandpass', 3500, 0.8), g = this.gain(0);
    this.env(g, t, 0.04, 0.1, 0.25); n.connect(bp); bp.connect(g); g.connect(this.sfx); n.start(t); n.stop(t + 0.35);
  }
  oil() {
    if (!this.ctx) return;
    for (let i = 0; i < 3; i++) { const t = this.t + i * 0.13, o = this.osc('sine', 260 - i * 40), g = this.gain(0); o.frequency.exponentialRampToValueAtTime(120, t + 0.1); this.env(g, t, 0.01, 0.12, 0.12); o.connect(g); g.connect(this.sfx); o.start(t); o.stop(t + 0.2); }
  }
  drawer(pos) {
    if (!this.ctx) return; const t = this.t, n = this.noise(), lp = this.filt('lowpass', 700), g = this.gain(0);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.14, t + 0.05); g.gain.linearRampToValueAtTime(0.0001, t + 0.45);
    n.connect(lp); lp.connect(g); this.out(g, pos); n.start(t); n.stop(t + 0.5);
  }
  clank(pos) {
    if (!this.ctx) return; const t = this.t;
    for (const f of [180, 413, 655]) { const o = this.osc('square', f), g = this.gain(0); this.env(g, t, 0.002, 0.05, 0.5); o.connect(g); this.out(g, pos); o.start(t); o.stop(t + 0.6); }
    this.slam(pos, 0.25);
  }
  chains(pos) {
    if (!this.ctx) return;
    for (let i = 0; i < 14; i++) { const t = this.t + i * 0.12 + Math.random() * 0.05, n = this.noise(), bp = this.filt('bandpass', 1800 + Math.random() * 1500, 4), g = this.gain(0); this.env(g, t, 0.002, 0.18, 0.12); n.connect(bp); bp.connect(g); this.out(g, pos); n.start(t); n.stop(t + 0.2); }
    const t = this.t, n = this.noise(), lp = this.filt('lowpass', 200), g = this.gain(0);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.4, t + 0.3); g.gain.linearRampToValueAtTime(0.0001, t + 2);
    n.connect(lp); lp.connect(g); this.out(g, pos); n.start(t); n.stop(t + 2.1);
  }
  // Murmure : bruit filtré par des formants changeants (syllabes)
  whisper(pos, intensity = 1) {
    if (!this.ctx) return;
    let t = this.t + 0.05; const syl = 5 + Math.floor(Math.random() * 6);
    for (let i = 0; i < syl; i++) {
      const d = 0.1 + Math.random() * 0.18;
      const n = this.noise(), f1 = this.filt('bandpass', 350 + Math.random() * 600, 6), f2 = this.filt('bandpass', 1100 + Math.random() * 1600, 8), g = this.gain(0);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.5 * intensity, t + d * 0.3); g.gain.linearRampToValueAtTime(0.0001, t + d);
      n.connect(f1); n.connect(f2); f1.connect(g); f2.connect(g); this.out(g, pos); n.start(t); n.stop(t + d + 0.05);
      t += d + (Math.random() < 0.25 ? 0.18 : 0.03);
    }
    if (Math.random() < 0.4) this.lament(pos, 0.05 * intensity);
  }
  // Lamentation : voix tremblante qui glisse
  lament(pos, v = 0.06) {
    if (!this.ctx) return; const t = this.t;
    const o = this.osc('triangle', 520), lp = this.filt('lowpass', 1300), g = this.gain(0);
    o.frequency.setValueAtTime(480 + Math.random() * 120, t); o.frequency.linearRampToValueAtTime(330 + Math.random() * 60, t + 2.6);
    const vib = this.osc('sine', 5.5), vg = this.gain(9); vib.connect(vg); vg.connect(o.frequency); vib.start(t); vib.stop(t + 3);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.6); g.gain.linearRampToValueAtTime(0.0001, t + 2.8);
    o.connect(lp); lp.connect(g); this.out(g, pos); o.start(t); o.stop(t + 3);
  }
  scream(pos) {
    if (!this.ctx) return; const t = this.t, v = this.reduce ? 0.3 : 0.6;
    for (const det of [0, 7, -5]) {
      const o = this.osc('sawtooth', 900), bp = this.filt('bandpass', 1500, 2), g = this.gain(0);
      o.detune.value = det * 10; o.frequency.setValueAtTime(700, t); o.frequency.linearRampToValueAtTime(1100, t + 0.3); o.frequency.exponentialRampToValueAtTime(300, t + 1.8);
      this.env(g, t, 0.05, v / 3, 1.8); o.connect(bp); bp.connect(g); this.out(g, pos); o.start(t); o.stop(t + 2);
    }
  }
  // Coup de tonnerre musical (jumpscare)
  stinger(strength = 1) {
    if (!this.ctx) return; const t = this.t, v = (this.reduce ? 0.35 : 0.8) * strength;
    const n = this.noise(), hp = this.filt('highpass', 1500), g = this.gain(0);
    this.env(g, t, 0.005, v * 0.5, 0.9); n.connect(hp); hp.connect(g); g.connect(this.master); n.start(t); n.stop(t + 1);
    for (const f of [110, 116.5, 155.6, 466, 493.9, 1318]) {
      const o = this.osc('sawtooth', f), og = this.gain(0); o.frequency.exponentialRampToValueAtTime(f * 0.7, t + 1.5);
      this.env(og, t, 0.01, v * 0.07, 1.6); o.connect(og); og.connect(this.master); og.connect(this.verb); o.start(t); o.stop(t + 1.8);
    }
    const b = this.osc('sine', 50), bg = this.gain(0); b.frequency.exponentialRampToValueAtTime(28, t + 1); this.env(bg, t, 0.005, v, 1.2); b.connect(bg); bg.connect(this.master); b.start(t); b.stop(t + 1.3);
  }
  // Boîte à musique : notes = [[demi-tons, temps], …]
  musicBox(notes, tempo = 1.6, pos = null, detune = 0, vol = 0.2) {
    if (!this.ctx) return 0;
    let t = this.t + 0.1; const beat = 1 / tempo;
    for (const [semi, dur] of notes) {
      const f = 880 * Math.pow(2, (semi + detune) / 12);
      for (const [mul, v] of [[1, 1], [2.76, 0.25], [5.4, 0.08]]) {
        const o = this.osc('sine', f * mul), g = this.gain(0); this.env(g, t, 0.003, vol * v, 1.4 / mul + 0.3);
        o.connect(g); if (pos) this.out(g, pos); else { g.connect(this.music); } o.start(t); o.stop(t + 2);
      }
      t += dur * beat;
    }
    return t - this.t;
  }
  catchHit() { this.stinger(1.1); }
}
