// Constantes partagées client / serveur
export const MAX_PLAYERS = 4;
export const NET_RATE = 20;              // Hz : envoi de l'état du joueur et snapshots serveur
export const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
export const CODE_LEN = 5;
export const PLAYER_HP = 100;
export const MAX_ARMOR = 100;
export const RESPAWN_DELAY = 5;          // secondes
export const RECONNECT_GRACE = 60000;    // ms pendant lesquelles un joueur déconnecté garde sa place
export const INTERACT_DIST = 6;          // distance max pour démarrer un braquage
export const PICKUP_DIST = 2.5;
export const MAX_WANTED = 5;
export const INTERP_DELAY = 110;         // ms de retard d'interpolation des autres joueurs

export const PLAYER_COLORS = ['#e74c3c', '#3498db', '#2ecc71', '#f1c40f', '#9b59b6', '#e67e22', '#1abc9c', '#ecf0f1', '#ff6fb5', '#34495e'];

// Indices de l'état réseau d'un joueur (tableau compact)
// p: [x, y, z, yaw, pitch, anim, weapon, mode]   mode: 0 = à pied, 1 = conducteur, 2 = passager
// c: [typeIdx, color, x, y, z, yaw, speed, hp, flags]  flags: 1 occupé, 2 klaxon, 4 sirène, 8 détruite
export const CAR_OCCUPIED = 1, CAR_HORN = 2, CAR_SIREN = 4, CAR_DEAD = 8;

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export function angleLerp(a, b, t) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}
export const dist2 = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
export const r2 = v => Math.round(v * 100) / 100;
