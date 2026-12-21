// Clavier / souris. Déplacements par touche physique (ZQSD et WASD fonctionnent).
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.codes = new Set();
    this.pressed = new Set();   // touches appuyées depuis la dernière frame (e.key en minuscule ou e.code)
    this.mouse = { dx: 0, dy: 0, left: false, right: false, leftPressed: false, wheel: 0 };
    this.locked = false;
    this.typing = false;
    this.onKey = () => {};
    addEventListener('keydown', e => {
      if (this.typing) return;
      if (e.code === 'Tab') e.preventDefault();
      if (!e.repeat) { this.pressed.add(e.code); this.pressed.add((e.key || '').toLowerCase()); }
      this.codes.add(e.code);
      this.onKey(e);
    });
    addEventListener('keyup', e => { this.codes.delete(e.code); });
    addEventListener('blur', () => { this.codes.clear(); this.mouse.left = this.mouse.right = false; });
    addEventListener('mousemove', e => { if (this.locked) { this.mouse.dx += e.movementX; this.mouse.dy += e.movementY; } });
    addEventListener('mousedown', e => {
      if (!this.locked) return;
      if (e.button === 0) { this.mouse.left = true; this.mouse.leftPressed = true; }
      if (e.button === 2) this.mouse.right = true;
    });
    addEventListener('mouseup', e => { if (e.button === 0) this.mouse.left = false; if (e.button === 2) this.mouse.right = false; });
    addEventListener('wheel', e => { if (this.locked) this.mouse.wheel += Math.sign(e.deltaY); }, { passive: true });
    addEventListener('contextmenu', e => e.preventDefault());
    document.addEventListener('pointerlockchange', () => { this.locked = document.pointerLockElement === canvas; if (!this.locked) { this.mouse.left = this.mouse.right = false; } });
  }
  lock() { if (!this.locked) { const r = this.canvas.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } }
  unlock() { if (document.pointerLockElement) document.exitPointerLock(); }
  down(...codes) { return codes.some(c => this.codes.has(c)); }
  hit(...keys) { return keys.some(k => this.pressed.has(k)); }
  get fwd() { return (this.down('KeyW', 'ArrowUp') ? 1 : 0) - (this.down('KeyS', 'ArrowDown') ? 1 : 0); }
  get side() { return (this.down('KeyD', 'ArrowRight') ? 1 : 0) - (this.down('KeyA', 'ArrowLeft') ? 1 : 0); }
  endFrame() { this.pressed.clear(); this.mouse.dx = this.mouse.dy = 0; this.mouse.leftPressed = false; this.mouse.wheel = 0; }
}
