// Clavier / souris avec touches configurables (codes physiques)
import { DEFAULT_BINDS } from './config.js';

export class Input {
  constructor(el) {
    this.el = el;
    this.down = new Set(); this.pressed = new Set();
    this.mouse = [false, false, false]; this.mousePressed = [false, false, false];
    this.dx = 0; this.dy = 0; this.wheel = 0;
    this.binds = JSON.parse(JSON.stringify(DEFAULT_BINDS));
    this.locked = false;
    this.capture = null; // callback de réaffectation de touche
    addEventListener('keydown', e => {
      if (this.capture) { e.preventDefault(); const c = this.capture; this.capture = null; c(e.code); return; }
      if (this.fallback && e.code === 'Escape') { this.unlock(); return; }
      if (this.locked) {
        if (e.code === 'Tab' || e.code === 'Space' || e.ctrlKey || e.code.startsWith('Arrow')) e.preventDefault();
      }
      if (!this.down.has(e.code)) this.pressed.add(e.code);
      this.down.add(e.code);
    });
    addEventListener('keyup', e => { this.down.delete(e.code); });
    addEventListener('blur', () => { this.down.clear(); this.mouse = [false, false, false]; });
    el.addEventListener('mousedown', e => {
      if (!this.locked) return;
      this.mouse[e.button] = true; this.mousePressed[e.button] = true;
    });
    addEventListener('mouseup', e => { this.mouse[e.button] = false; });
    addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('mousemove', e => {
      if (!this.locked) return;
      this.dx += e.movementX; this.dy += e.movementY;
    });
    addEventListener('wheel', e => { if (this.locked) { this.wheel += Math.sign(e.deltaY); } }, { passive: true });
    document.addEventListener('pointerlockerror', () => this.startFallback());
    document.addEventListener('pointerlockchange', () => {
      if (this.fallback) return;
      this.locked = document.pointerLockElement === this.el;
      if (!this.locked) { this.mouse = [false, false, false]; this.down.clear(); }
      this.onLockChange && this.onLockChange(this.locked);
    });
  }
  // Verrouillage du pointeur ; si le navigateur (ou un cadre intégré) le refuse,
  // mode de secours : la souris pilote la caméra sans être capturée.
  lock() {
    const fail = () => this.startFallback();
    try {
      const p = this.el.requestPointerLock && this.el.requestPointerLock();
      if (p && p.catch) p.catch(fail);
      else if (!this.el.requestPointerLock) fail();
    } catch (e) { fail(); }
  }
  startFallback() {
    if (this.locked) return;
    this.fallback = true; this.locked = true;
    this.onLockChange && this.onLockChange(true);
  }
  unlock() {
    if (this.fallback) { this.fallback = false; this.locked = false; this.mouse = [false, false, false]; this.down.clear(); this.onLockChange && this.onLockChange(false); }
    if (document.pointerLockElement) document.exitPointerLock();
  }
  held(action) { const b = this.binds[action]; return b ? b.some(c => this.down.has(c)) : false; }
  hit(action) { const b = this.binds[action]; return b ? b.some(c => this.pressed.has(c)) : false; }
  endFrame() {
    this.pressed.clear(); this.mousePressed = [false, false, false];
    this.dx = 0; this.dy = 0; this.wheel = 0;
  }
}

// Libellé lisible d'un code de touche, adapté à la disposition du clavier si possible
let layoutMap = null;
if (navigator.keyboard && navigator.keyboard.getLayoutMap) {
  navigator.keyboard.getLayoutMap().then(m => { layoutMap = m; }).catch(() => {});
}
export function keyLabel(code) {
  if (layoutMap && layoutMap.get(code)) return layoutMap.get(code).toUpperCase();
  const names = { Space: 'Espace', ShiftLeft: 'Maj G', ShiftRight: 'Maj D', ControlLeft: 'Ctrl G', ControlRight: 'Ctrl D', Tab: 'Tab', AltLeft: 'Alt', Enter: 'Entrée', CapsLock: 'Verr. Maj' };
  if (names[code]) return names[code];
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  return code;
}
