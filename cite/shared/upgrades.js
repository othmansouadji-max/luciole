// Améliorations du personnage achetées avec l'argent gagné (validées par le serveur)
export const UPGRADES = [
  { id: 'speed',     name: 'Vitesse',    icon: '🏃', desc: '+8 % de vitesse à pied et de saut par niveau' },
  { id: 'strength',  name: 'Force',      icon: '💪', desc: '+10 % de dégâts par niveau (armes, explosions, véhicule)' },
  { id: 'precision', name: 'Précision',  icon: '🎯', desc: 'Dispersion −15 %/niv. Niv. 2+ : visée assistée. Niv. 5 : verrouillage auto' },
  { id: 'health',    name: 'Santé',      icon: '❤️', desc: '+20 PV max par niveau et régénération hors combat' },
  { id: 'armor',     name: 'Blindage',   icon: '🛡️', desc: '+20 de gilet à chaque réapparition et +20 de gilet max par niveau' },
  { id: 'driving',   name: 'Conduite',   icon: '🏎️', desc: '+6 % de vitesse et d\'accélération, +10 % de résistance des véhicules' },
  { id: 'reload',    name: 'Maniement',  icon: '🔫', desc: 'Rechargement 12 % plus rapide par niveau' },
  { id: 'stealth',   name: 'Discrétion', icon: '🕶️', desc: 'La police est semée 12 % plus vite par niveau' },
];
export const UP = Object.fromEntries(UPGRADES.map((u, i) => [u.id, i]));
export const UPGRADE_MAX = 5;
const COSTS = [1000, 2500, 5000, 10000, 20000];
export const upgradeCost = lvl => (lvl < UPGRADE_MAX ? COSTS[lvl] : Infinity);
export const emptyLevels = () => UPGRADES.map(() => 0);

const L = (lv, k) => (lv && lv[UP[k]]) | 0;
export const maxHp = lv => 100 + 20 * L(lv, 'health');
export const maxArmor = lv => 100 + 20 * L(lv, 'armor');
export const spawnArmor = lv => 20 * L(lv, 'armor');
export const dmgMult = lv => 1 + 0.1 * L(lv, 'strength');
export const speedMult = lv => 1 + 0.08 * L(lv, 'speed');
export const spreadMult = lv => 1 - 0.15 * L(lv, 'precision');
export const aimAssist = lv => L(lv, 'precision');           // 0-1 : rien, 2-4 : aimant, 5 : verrouillage
export const driveMult = lv => 1 + 0.06 * L(lv, 'driving');
export const carHpMult = lv => 1 + 0.1 * L(lv, 'driving');
export const reloadMult = lv => 1 - 0.12 * L(lv, 'reload');
export const evadeMult = lv => 1 - 0.12 * L(lv, 'stealth');
export const regenRate = lv => 1.5 * L(lv, 'health');         // PV / s après 6 s sans dégâts

export function sanitizeLevels(a) {
  return UPGRADES.map((_, i) => Math.max(0, Math.min(UPGRADE_MAX, (Array.isArray(a) ? a[i] : 0) | 0)));
}
