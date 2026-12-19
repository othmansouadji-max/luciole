// Sauvegarde dans le localStorage
const KEY = 'morvenne_save_v1';

export function hasSave() {
  try { return !!localStorage.getItem(KEY); } catch { return false; }
}
export function writeSave(data) {
  try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch { return false; }
}
export function readSave() {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
}
export function clearSave() {
  try { localStorage.removeItem(KEY); } catch { /* rien */ }
}

// État initial d'une partie
export function freshState(difficulty, puzzles) {
  return {
    v: 1, difficulty, time: 0, oil: 1, checkpoint: 'sv_hall',
    keys: [], notes: [], docs: [], taken: [], opened: [], lit: ['sv_hall'],
    doors: {}, portraits: [...puzzles.portraits.start], levers: [...puzzles.levers.start],
    flags: {}, events: [],
  };
}
