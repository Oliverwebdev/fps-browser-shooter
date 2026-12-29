import { type Box, box } from '../sim/core';
/** Schiessstand B. Laenge in -z. Feuerlinie bei z = 0. */
export const RANGE_SPAWN = { x: 0, z: 3.2, yaw: 0 };
const W = 0xa39f90, G = 0x3f6664, P = 0x1f7a78;
export const RANGE_BOXES: Box[] = [
  box(0, -0.5, -26, 16, 0.5, 64, 'floor', 0x8f8c80),
  box(0, 4.6, -26, 16, 0.4, 64, 'concrete', 0x9b988a),
  box(-8.25, 0, -26, 0.5, 4.6, 64, 'concrete', W), box(8.25, 0, -26, 0.5, 4.6, 64, 'concrete', W),
  box(0, 0, 6.25, 16, 4.6, 0.5, 'concrete', W), box(0, 0, -58.25, 16, 4.6, 0.5, 'wood', 0x5a4632),
  // Feuerlinie: Theke mit Durchgang in der Mitte
  box(-5, 0, -0.9, 5.4, 1.02, 0.5, 'metal', G), box(5, 0, -0.9, 5.4, 1.02, 0.5, 'metal', G),
  box(-2.4, 0, -0.9, 0.12, 2.72, 0.3, 'metal', G), box(2.4, 0, -0.9, 0.12, 2.72, 0.3, 'metal', G),
  box(0, 2.72, -0.9, 4.96, 0.14, 0.3, 'metal', G),
  // Leitband auf 1,4 m Hoehe, Petrol fuer den Schleusentrakt
  { ...box(-7.985, 1.36, -26, 0.03, 0.1, 64, 'paint', P), noCollide: true }, { ...box(7.985, 1.36, -26, 0.03, 0.1, 64, 'paint', P), noCollide: true },
  // Pruefungsbuero links
  box(-6.95, 0, -4.8, 2.1, 0.95, 3.6, 'metal', G), box(-5.95, 0.95, -6.55, 0.1, 1.75, 0.1, 'metal', G), box(-5.95, 0.95, -3.05, 0.1, 1.75, 0.1, 'metal', G), box(-6.95, 2.7, -4.8, 2.1, 0.16, 3.6, 'metal', G), box(-6.95, 0.95, -6.55, 2.1, 1.75, 0.08, 'wood', 0x6b5236),
  // Stuetzen
  ...[-8, -20, -32, -44].flatMap((z) => [box(-7.3, 0, z, 0.9, 4.6, 0.9, 'concrete', W), box(7.3, 0, z, 0.9, 4.6, 0.9, 'concrete', W), box(0, 4.15, z, 16, 0.45, 0.6, 'concrete', W)]),
  // Deckungen zum Bewegen, Ducken und Springen
  box(-4.2, 0, -11, 2.2, 1.1, 0.5, 'concrete', W), box(3.9, 0, -14.5, 1.3, 1.3, 1.3, 'wood', 0x7a5f3e), box(4.9, 0, -15.6, 0.9, 0.8, 0.9, 'wood', 0x6b5236),
  box(-5.6, 0, -24, 1.8, 0.42, 1.8, 'concrete', W), box(-5.6, 0, -25.6, 1.8, 0.84, 1.4, 'concrete', W),
  box(5.4, 0, -28, 0.5, 2.6, 3.4, 'concrete', W), box(0, 0, -38, 3.2, 0.95, 0.5, 'concrete', W),
  // Kabeltrassen
  box(-7.7, 3.3, -26, 0.35, 0.18, 63, 'metal', 0x4d534e), box(7.7, 3.3, -26, 0.35, 0.18, 63, 'metal', 0x4d534e),
  // Ausgabeschrank hinter der Feuerlinie
  box(-6.6, 0, 5.4, 2.4, 2.1, 0.9, 'metal', G), box(6.4, 0, 5.5, 2.6, 0.9, 0.8, 'wood', 0x6b5236),
];
export const RANGE_LIGHTS = [3, -4, -14, -26, -38, -50].flatMap((z) => [
  { x: -3.4, y: 4.02, z, i: z === -26 ? 0.35 : 1 }, { x: 3.4, y: 4.02, z, i: 1 },
]);
/** Schreibtischlampe im Buero, nur fuers Licht. */
export const OFFICE_LAMP = { x: -6.9, y: 2.45, z: -4.6, i: 0.55 };
export interface TargetDef { x: number; z: number; rail?: number; speed?: number; start?: boolean }
export const RANGE_TARGETS: TargetDef[] = [
  { x: 3.7, z: -5, start: true },
  { x: -2.6, z: -8 }, { x: 1.7, z: -9 }, { x: -1.2, z: -13 }, { x: 5.6, z: -12 }, { x: -5.9, z: -16 }, { x: 0.6, z: -18, rail: 4, speed: 2.4 },
  { x: 2.6, z: -22 }, { x: -3.2, z: -27 }, { x: 3.2, z: -33 }, { x: -5.4, z: -36 }, { x: 0.4, z: -42 }, { x: -3.4, z: -50 }, { x: 4.2, z: -54 },
];
