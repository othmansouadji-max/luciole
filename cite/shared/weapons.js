// Statistiques des armes (validées côté serveur : cadence et portée)
// mag 0 = illimité. melee : coup au corps à corps. secret : réservé au mode Superman.
export const WEAPONS = [
  { id: 'fists',   name: 'Poings',          dmg: 16, rate: 0.42, mag: 0,  reload: 0,   range: 2.8, spread: 0,     pellets: 1, auto: true,  zoom: 1.15, color: '#f1c27d', melee: true },
  { id: 'pistol',  name: 'Pistolet',        dmg: 24, rate: 0.26, mag: 12, reload: 1.1, range: 130, spread: 0.010, pellets: 1, auto: false, zoom: 1.35, color: '#9aa4ad' },
  { id: 'smg',     name: 'Mitraillette',    dmg: 13, rate: 0.075, mag: 32, reload: 1.4, range: 90,  spread: 0.032, pellets: 1, auto: true,  zoom: 1.35, color: '#5d6d7e' },
  { id: 'rifle',   name: "Fusil d'assaut",  dmg: 19, rate: 0.11, mag: 30, reload: 1.7, range: 180, spread: 0.018, pellets: 1, auto: true,  zoom: 1.7,  color: '#6e5a3c' },
  { id: 'shotgun', name: 'Fusil à pompe',   dmg: 12, rate: 0.85, mag: 6,  reload: 2.0, range: 40,  spread: 0.075, pellets: 8, auto: false, zoom: 1.25, color: '#7b4a2a' },
  { id: 'sniper',  name: 'Sniper',          dmg: 95, rate: 1.3,  mag: 5,  reload: 2.2, range: 450, spread: 0.0,   pellets: 1, auto: false, zoom: 5,    color: '#2e4053', scope: true },
  { id: 'rocket',  name: 'Lance-roquettes', dmg: 140, rate: 1.5, mag: 1,  reload: 1.6, range: 320, spread: 0.0,   pellets: 1, auto: false, zoom: 1.5,  color: '#4a5d23', projectile: true, speed: 75, radius: 8 },
  { id: 'laser',   name: 'Yeux laser',      dmg: 9,  rate: 0.07, mag: 0,  reload: 0,   range: 200, spread: 0.0,   pellets: 1, auto: true,  zoom: 1.4,  color: '#ff2020', beam: true, secret: true },
];
export const WI = Object.fromEntries(WEAPONS.map((w, i) => [w.id, i]));

export const HEADSHOT_MULT = 1.6;
export const POLICE_CAR_HP = 140;
export const SUPER_PUNCH_MULT = 8;   // super force
export const SUPER_DMG_TAKEN = 0.2;  // Superman ne prend que 20 % des dégâts
