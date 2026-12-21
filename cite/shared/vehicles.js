// Véhicules : tous débloqués. Vitesses en m/s.
export const VEHICLES = [
  { id: 'compact', name: 'Bulle',      cls: 'Citadine',    len: 3.7, wid: 1.8,  hei: 1.55, maxSpeed: 40, accel: 15, brake: 32, steer: 0.62, grip: 7.5, hp: 600 },
  { id: 'sport',   name: 'Comète',     cls: 'Sportive',    len: 4.4, wid: 1.95, hei: 1.25, maxSpeed: 60, accel: 23, brake: 38, steer: 0.55, grip: 8.5, hp: 700 },
  { id: 'super',   name: 'Éclair',     cls: 'Supercar',    len: 4.6, wid: 2.05, hei: 1.1,  maxSpeed: 74, accel: 29, brake: 42, steer: 0.5,  grip: 9.5, hp: 650 },
  { id: 'muscle',  name: 'Taureau',    cls: 'Muscle car',  len: 4.9, wid: 2.0,  hei: 1.35, maxSpeed: 62, accel: 25, brake: 34, steer: 0.55, grip: 5.2, hp: 850 },
  { id: 'suv',     name: 'Grizzly',    cls: 'SUV',         len: 4.8, wid: 2.2,  hei: 2.0,  maxSpeed: 47, accel: 16, brake: 30, steer: 0.55, grip: 7.0, hp: 1100 },
  { id: 'van',     name: 'Fourgon',    cls: 'Utilitaire',  len: 5.4, wid: 2.25, hei: 2.5,  maxSpeed: 40, accel: 12, brake: 28, steer: 0.5,  grip: 6.5, hp: 1300 },
  { id: 'police',  name: 'Patrouille', cls: 'Police',      len: 4.7, wid: 2.0,  hei: 1.45, maxSpeed: 57, accel: 21, brake: 38, steer: 0.55, grip: 8.0, hp: 900, siren: true },
  { id: 'moto',    name: 'Flèche',     cls: 'Moto',        len: 2.2, wid: 0.8,  hei: 1.2,  maxSpeed: 64, accel: 27, brake: 36, steer: 0.75, grip: 9.0, hp: 300, bike: true },
];

export const VEHICLE_INDEX = Object.fromEntries(VEHICLES.map((v, i) => [v.id, i]));

export const CAR_COLORS = [
  '#d62828', '#f77f00', '#fcbf49', '#2a9d8f', '#1d3557', '#457b9d',
  '#8338ec', '#ff006e', '#f1faee', '#222222', '#6a994e', '#b5838d',
];
