// ============================================================
//  CONFIGURATION — toutes les valeurs d'équilibrage sont ici
// ============================================================

// spread = demi-angle de dispersion en radians
// rpm = cadence (coups/minute) ; auto = tir automatique en maintenant le clic
// falloff : [début, fin, multiplicateur minimal] des dégâts selon la distance
export const WEAPONS = {
  pistol: {
    slot: 1, name: 'Pistolet', damage: 24, headMult: 1.8, rpm: 330, auto: false,
    mag: 12, reserve: Infinity, startReserve: Infinity, reload: 1.1,
    spread: 0.006, spreadMove: 0.025, spreadPerShot: 0.014, spreadMax: 0.06, spreadRecover: 0.15,
    recoil: 0.014, recoilGrow: 0, pellets: 1, range: 120, falloff: [30, 80, 0.6],
    zoom: 1.35, adsSpread: 0.5, moveMult: 1.0, color: 0x30343a, length: 0.32, sound: 'pistol',
  },
  smg: {
    slot: 2, name: 'SMG', damage: 13, headMult: 1.5, rpm: 900, auto: true,
    mag: 32, reserve: 160, startReserve: 96, reload: 1.6,
    spread: 0.022, spreadMove: 0.03, spreadPerShot: 0.006, spreadMax: 0.08, spreadRecover: 0.2,
    recoil: 0.007, recoilGrow: 0.0004, pellets: 1, range: 90, falloff: [15, 45, 0.5],
    zoom: 1.3, adsSpread: 0.6, moveMult: 1.05, color: 0x2a5e8c, length: 0.5, sound: 'smg',
  },
  ar: {
    slot: 3, name: 'Fusil d\'assaut', damage: 23, headMult: 1.8, rpm: 620, auto: true,
    mag: 30, reserve: 150, startReserve: 90, reload: 2.0,
    spread: 0.008, spreadMove: 0.03, spreadPerShot: 0.007, spreadMax: 0.07, spreadRecover: 0.16,
    recoil: 0.009, recoilGrow: 0.0012, pellets: 1, range: 150, falloff: [45, 110, 0.65],
    zoom: 1.6, adsSpread: 0.45, moveMult: 0.95, color: 0x5b4a2e, length: 0.75, sound: 'ar',
  },
  shotgun: {
    slot: 4, name: 'Fusil à pompe', damage: 13, headMult: 1.5, rpm: 70, auto: false,
    mag: 6, reserve: 30, startReserve: 18, reload: 2.4,
    spread: 0.075, spreadMove: 0.02, spreadPerShot: 0.0, spreadMax: 0.1, spreadRecover: 0.2,
    recoil: 0.05, recoilGrow: 0, pellets: 10, range: 45, falloff: [6, 22, 0.15],
    zoom: 1.2, adsSpread: 0.8, moveMult: 0.92, color: 0x6b3b1f, length: 0.7, sound: 'shotgun',
  },
  sniper: {
    slot: 5, name: 'Sniper', damage: 95, headMult: 2.0, rpm: 42, auto: false,
    mag: 5, reserve: 25, startReserve: 10, reload: 2.7,
    spread: 0.06, spreadMove: 0.06, spreadPerShot: 0.0, spreadMax: 0.12, spreadRecover: 0.2,
    recoil: 0.06, recoilGrow: 0, pellets: 1, range: 400, falloff: [400, 401, 1],
    zoom: 5.0, adsSpread: 0.004, scope: true, moveMult: 0.88, color: 0x1f3a24, length: 1.0, sound: 'sniper',
  },
  rocket: {
    slot: 6, name: 'Lance-roquettes', damage: 115, headMult: 1, rpm: 55, auto: false,
    mag: 1, reserve: 8, startReserve: 4, reload: 2.3,
    spread: 0.004, spreadMove: 0.01, spreadPerShot: 0, spreadMax: 0.02, spreadRecover: 0.2,
    recoil: 0.06, recoilGrow: 0, pellets: 1, range: 200, falloff: [999, 1000, 1],
    projectile: { speed: 38, radius: 5.5, knockback: 16, selfDamageMult: 0.5, color: 0x9a9a6a },
    zoom: 1.3, adsSpread: 0.7, moveMult: 0.85, color: 0x4f5a1c, length: 1.05, sound: 'rocket',
  },
  // ---- Armes « cheatées » (mode Zombies) ----
  minigun: {
    slot: 7, name: 'Minigun laser', damage: 38, headMult: 1.5, rpm: 1500, auto: true, cheat: true,
    mag: 300, reserve: 1500, startReserve: 900, reload: 2.2,
    spread: 0.01, spreadMove: 0.008, spreadPerShot: 0.0004, spreadMax: 0.03, spreadRecover: 0.3,
    recoil: 0.0015, recoilGrow: 0, pellets: 1, range: 160, falloff: [999, 1000, 1],
    zoom: 1.3, adsSpread: 0.6, moveMult: 0.95, color: 0xff2bd6, tracer: 0xff4ff0, length: 0.95, sound: 'minigun',
  },
  plasma: {
    slot: 8, name: 'Canon plasma', damage: 160, headMult: 1, rpm: 320, auto: true, cheat: true,
    mag: 40, reserve: 400, startReserve: 240, reload: 1.6,
    spread: 0.006, spreadMove: 0.008, spreadPerShot: 0.002, spreadMax: 0.03, spreadRecover: 0.3,
    recoil: 0.01, recoilGrow: 0, pellets: 1, range: 200, falloff: [999, 1000, 1],
    projectile: { speed: 75, radius: 4.5, knockback: 9, selfDamageMult: 0, color: 0x30ffe0 },
    zoom: 1.3, adsSpread: 0.6, moveMult: 0.95, color: 0x20c8b0, length: 0.85, sound: 'plasma',
  },
  railgun: {
    slot: 9, name: 'Railgun', damage: 450, headMult: 2, rpm: 100, auto: false, cheat: true, pierce: true,
    mag: 12, reserve: 120, startReserve: 72, reload: 1.4,
    spread: 0.002, spreadMove: 0.004, spreadPerShot: 0, spreadMax: 0.01, spreadRecover: 0.3,
    recoil: 0.03, recoilGrow: 0, pellets: 1, range: 300, falloff: [999, 1000, 1],
    zoom: 2.5, adsSpread: 0.5, moveMult: 1.0, color: 0x4d7cff, tracer: 0x6fb6ff, tracerLife: 0.4, length: 1.1, sound: 'railgun',
  },
};
export const WEAPON_ORDER = ['pistol', 'smg', 'ar', 'shotgun', 'sniper', 'rocket', 'minigun', 'plasma', 'railgun'];
export const NORMAL_WEAPONS = WEAPON_ORDER.slice(0, 6);

// Difficulté des bots
export const DIFFICULTY = {
  easy:   { label: 'Facile',    aimError: 0.10,  reaction: 0.95, speedMult: 0.8,  fov: 75,  viewDist: 45, burstPause: 0.7, strafe: 0.4, trackSpeed: 3.5 },
  normal: { label: 'Normal',    aimError: 0.05,  reaction: 0.5,  speedMult: 0.93, fov: 110, viewDist: 70, burstPause: 0.35, strafe: 0.75, trackSpeed: 7 },
  hard:   { label: 'Difficile', aimError: 0.022, reaction: 0.22, speedMult: 1.05, fov: 150, viewDist: 100, burstPause: 0.15, strafe: 1.0, trackSpeed: 14 },
};

export const PLAYER = {
  maxHealth: 100, maxShield: 100,
  walk: 5.6, sprint: 8.4, crouch: 2.8, aimWalk: 3.6,
  accel: 55, airAccel: 12, friction: 10,
  gravity: 24, jump: 8.8, stepHeight: 0.46,
  radius: 0.35, height: 1.8, crouchHeight: 1.2,
  spawnProtection: 2.0, respawnDelay: 3.0,
};

export const PICKUPS = {
  medkit: { heal: 50, respawn: 18, color: 0xe84343 },
  shield: { amount: 50, respawn: 22, color: 0x3fa9ff },
  ammo:   { fraction: 0.5, respawn: 15, color: 0xe6c440 },
  weaponRespawn: 20,
  droppedLife: 30,
};

export const MODES = {
  dm: { label: 'Mêlée générale', killTarget: 20, duration: 300 },
  team: { label: 'Équipe contre bots' },
  duel: { label: '1 contre 1' },
  zombie: {
    label: 'Zombies',
    firstBreak: 6, breakTime: 10,
    // effectif d'une vague : (base + vague × parVague) × (0,7 + 0,3 × joueurs)
    base: 5, perWave: 3, maxAlive: 22,
    health: (w) => 45 + w * 20, speed: (w) => Math.min(8, 3.4 + w * 0.32), damage: (w) => 10 + w * 2.5,
    runnerFrom: 4, runnerChance: 0.22, bossEvery: 5,
    boss: (w) => ({ health: 700 + w * 160, speed: 3.6 + w * 0.05, damage: 35 + w * 3 }),
    unlocks: { 1: 'minigun', 3: 'plasma', 5: 'railgun' },
  },
  br: {
    label: 'Dernier survivant',
    // Phases de la zone : attente, durée de rétrécissement, rayon final, dégâts/s hors zone
    phases: [
      { wait: 35, shrink: 25, radius: 55, dps: 2 },
      { wait: 25, shrink: 20, radius: 35, dps: 4 },
      { wait: 20, shrink: 18, radius: 18, dps: 7 },
      { wait: 15, shrink: 15, radius: 7, dps: 12 },
      { wait: 12, shrink: 15, radius: 0, dps: 20 },
    ],
    startRadius: 90,
  },
};

export const BOT_NAMES = [
  'Pixel', 'Brindille', 'Cobalt', 'Zéphyr', 'Moustique', 'Caramel', 'Tornade', 'Biscotte', 'Nova', 'Grizzli',
  'Ricochet', 'Papaye', 'Fennec', 'Écho', 'Chipotle', 'Vortex', 'Lapin', 'Mistral', 'Boulon', 'Turbo',
  'Cactus', 'Orage', 'Pistache', 'Saphir', 'Gecko', 'Hibou', 'Radar', 'Silex', 'Wasabi', 'Yéti',
];
export const BOT_COLORS = [
  0xe74c3c, 0x3498db, 0x2ecc71, 0xf1c40f, 0x9b59b6, 0xe67e22, 0x1abc9c, 0xff6fb5,
  0x95a5a6, 0x8e44ad, 0xd35400, 0x16a085, 0xc0392b, 0x2980b9, 0x7f8c8d, 0xf39c12,
];

export const DEFAULT_BINDS = {
  forward: ['KeyW'], back: ['KeyS'], left: ['KeyA'], right: ['KeyD'],
  jump: ['Space'], sprint: ['ShiftLeft'], crouch: ['ControlLeft', 'KeyC'],
  reload: ['KeyR'], use: ['KeyE'], scoreboard: ['Tab'],
  w1: ['Digit1'], w2: ['Digit2'], w3: ['Digit3'], w4: ['Digit4'], w5: ['Digit5'], w6: ['Digit6'], w7: ['Digit7'], w8: ['Digit8'], w9: ['Digit9'],
};
export const BIND_LABELS = {
  forward: 'Avancer', back: 'Reculer', left: 'Gauche', right: 'Droite', jump: 'Sauter', sprint: 'Sprint',
  crouch: 'S\'accroupir', reload: 'Recharger', use: 'Ramasser', scoreboard: 'Scores',
  w1: 'Pistolet', w2: 'SMG', w3: 'Fusil d\'assaut', w4: 'Fusil à pompe', w5: 'Sniper', w6: 'Lance-roquettes', w7: 'Minigun laser', w8: 'Canon plasma', w9: 'Railgun',
};

export const MAP_HALF = 60;
