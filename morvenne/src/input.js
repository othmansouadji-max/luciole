// Clavier / souris (codes physiques, touches réaffectables, verrouillage du pointeur)
export class Input {
  constructor(el, binds) {
    this.el = el; this.binds = binds;
    this.down = new Set(); this.pressed = new Set(); this.released = new Set();
    this.dx = 0; this.dy = 0; this.locked = false; this.fallback = false;
    this.capture = null; this.mouseDown = false; this.clicked = false;
    this.layout = null;
    if (navigator.keyboard && navigator.keyboard.getLayoutMap) navigator.keyboard.getLayoutMap().then(m => (this.layout = m)).catch(() => {});
    addEventListener('keydown', e => {
      if (this.capture) { e.preventDefault(); const c = this.capture; this.capture = null; c(e.code); return; }
      if (this.fallback && e.code === 'Escape') { this.unlock(); return; }
      if (this.active) {
        // empêche les raccourcis du navigateur pendant le jeu (Tab, Ctrl+S, Ctrl+D…)
        if (e.code === 'Tab' || e.code === 'Space' || e.ctrlKey || e.code.startsWith('Arrow')) e.preventDefault();
      }
      if (!this.down.has(e.code)) this.pressed.add(e.code);
      this.down.add(e.code);
    });
    addEventListener('keyup', e => { this.down.delete(e.code); this.released.add(e.code); });
    addEventListener('blur', () => { this.down.clear(); });
    addEventListener('mousemove', e => {
      if (!this.locked) return;
      this.dx += e.movementX || 0; this.dy += e.movementY || 0;
    });
    el.addEventListener('mousedown', () => { if (this.locked) { this.mouseDown = true; this.clicked = true; } });
    addEventListener('mouseup', () => { this.mouseDown = false; });
    document.addEventListener('pointerlockerror', () => this.startFallback());
    document.addEventListener('pointerlockchange', () => {
      if (this.fallback) return;
      this.locked = document.pointerLockElement === this.el;
      if (!this.locked) this.down.clear();
      this.onLockChange && this.onLockChange(this.locked);
    });
  }
  // Nom affiché d'une touche selon la disposition réelle du clavier (AZERTY…)
  label(code) {
    if (this.layout && this.layout.get(code)) {
      const k = this.layout.get(code); if (k.trim()) return k.toUpperCase();
    }
    return null;
  }
  lock() {
    const fail = () => this.startFallback();
    try {
      const p = this.el.requestPointerLock && this.el.requestPointerLock();
      if (p && p.catch) p.catch(fail); else if (!this.el.requestPointerLock) fail();
    } catch { fail(); }
  }
  // Mode de secours si le verrouillage du pointeur est refusé (cadre intégré…)
  startFallback() {
    if (this.locked) return;
    this.fallback = true; this.locked = true;
    this.onLockChange && this.onLockChange(true);
  }
  unlock() {
    if (this.fallback) { this.fallback = false; this.locked = false; this.down.clear(); this.onLockChange && this.onLockChange(false); }
    if (document.pointerLockElement) document.exitPointerLock();
  }
  is(action) { return this.down.has(this.binds[action]) || (action === 'crouch' && this.down.has('KeyC')); }
  hit(action) { return this.pressed.has(this.binds[action]) || (action === 'crouch' && this.pressed.has('KeyC')); }
  endFrame() { this.pressed.clear(); this.released.clear(); this.dx = 0; this.dy = 0; this.clicked = false; }
}
