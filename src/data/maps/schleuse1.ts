import { type Box, box, v3 } from '../../sim/core';
import type { Lamp } from '../../render/world';
/** Schleuse 1 nach docs/karten/schleuse1.md (GPT). Dort ist y Nord und z oben, hier gilt: x = Ost, -z = Nord, y = oben. */
const air: [number, number, number, number, number][] = [[0, 0, 6, 12, 4], [6, 4, 8, 4, 3], [14, 0, 6, 12, 4], [6, 0, 8, 2, 2.5], [6, 10, 8, 2, 2.5], [-4, 4, 4, 2, 2.5], [-4, 6, 2, 3, 2.5], [20, 6, 4, 2, 2.5], [22, 3, 2, 3, 2.5], [-4, 9, 2, 2, 2.5], [-10, 9, 6, 2, 2.5], [22, 1, 2, 2, 2.5], [24, 1, 6, 2, 2.5]];
export const at = (x: number, y: number) => ({ x, z: -y });
/** Grundriss-Ecke (x, y) und Groesse (Breite, Tiefe, Hoehe) in einen Spielquader. */
export const plan = (x: number, y: number, w: number, d: number, h: number, mat: Box['mat'] = 'concrete', tint = 0xa39f90, y0 = 0): Box => box(x + w / 2, y0, -(y + d / 2), w, h, d, mat, tint);
function carve(): Box[] {
  const xs = [...new Set([-11, 31, ...air.flatMap((a) => [a[0], a[0] + a[2]])])].sort((a, b) => a - b), ys = [...new Set([-1, 13, ...air.flatMap((a) => [a[1], a[1] + a[3]])])].sort((a, b) => a - b), out: Box[] = [];
  for (let j = 0; j < ys.length - 1; j++) { let run: { x: number; h: number } | null = null; for (let i = 0; i <= xs.length - 1; i++) { const x = xs[i]!, end = i === xs.length - 1, cx = end ? 0 : (x + xs[i + 1]!) / 2, cy = (ys[j]! + ys[j + 1]!) / 2, a = end ? undefined : air.find((q) => cx > q[0] && cx < q[0] + q[2] && cy > q[1] && cy < q[1] + q[3]), h = end ? -1 : a ? a[4] : 0; if (run && run.h !== h) { const d = ys[j + 1]! - ys[j]!, w = x - run.x; if (run.h === 0) out.push(plan(run.x, ys[j]!, w, d, 4.4)); else out.push(plan(run.x, ys[j]!, w, d, 4.8 - run.h, 'concrete', 0x9b988a, run.h)); run = null; } if (!run && !end) run = { x, h }; } }
  out.push(plan(-11, -1, 42, 14, 0.5, 'floor', 0x8f8c80, -0.5)); return out;
}
const G = 0x3f6664;
export const STATIC: Box[] = [...carve(), plan(2, 4, 2, 2, 2.4, 'metal', G), plan(16, 6, 2, 2, 2.4, 'metal', G)];
export const GATE_A = plan(6, 4, 0.25, 4, 3, 'metal'), GATE_B = plan(13.75, 4, 0.25, 4, 3, 'metal'), DOOR_S = plan(6, 0, 0.2, 2, 2.5, 'metal'), DOOR_N = plan(6, 10, 0.2, 2, 2.5, 'metal'), GRILLE = plan(10, 10, 0.2, 2, 2.5, 'metal');
/** Nur fuer Spieler gesperrt. */
export const SILLS: Box[] = [plan(0, 4, 0.1, 2, 2.5), plan(19.9, 6, 0.1, 2, 2.5)];
export const SPAWNS = [{ ...at(-3, 8), side: 'W' as const }, { ...at(23, 4), side: 'O' as const }, /* tief verdeckt: von keinem begehbaren Punkt aus sichtbar oder naeher als 9 m */ { ...at(-9, 10), side: 'W' as const }, { ...at(29, 2), side: 'O' as const }];
export const START = { ...at(1.25, 1.3), yaw: 0.06 };
export const REPAIR = [at(9, 11), at(11, 11)];
export const BOUNDS = [-11, -13, 31, 1] as const;
export type ShopId = 'ammo' | 'mp' | 'doorS' | 'power' | 'doorN' | 'shotgun' | 'permit' | 'upgrade' | 'card' | 'desk' | 'gitter';
export interface Shop { reach?: number; id: ShopId; x: number; z: number; price: number; label: { de: string; en: string } }
export const SHOPS: Shop[] = [
  { id: 'ammo', ...at(0.6, 9), price: 250, label: { de: 'Munition für die aktive Waffe', en: 'Ammo for current weapon' } },
  { id: 'mp', ...at(2.2, 11.5), price: 900, label: { de: 'Kurz 9', en: 'Kurz 9' } },
  { id: 'doorS', ...at(5.5, 1), price: 750, label: { de: 'Südgang öffnen', en: 'Open south passage' } },
  { id: 'power', ...at(19.5, 10), price: 0, label: { de: 'Strom einschalten', en: 'Turn on power' } },
  { id: 'doorN', ...at(5.5, 11), price: 500, label: { de: 'Nordgang öffnen', en: 'Open north passage' } },
  { id: 'shotgun', ...at(19.5, 2), price: 1200, label: { de: 'Kahlschlag 12', en: 'Kahlschlag 12' } },
  { id: 'permit', ...at(10, 7.6), price: 1500, label: { de: 'Sondergenehmigung: Nachladen im Laufschritt', en: 'Special permit: reload while sprinting' } },
  { id: 'upgrade', ...at(10, 4.4), price: 3000, label: { de: 'Aktive Waffe nachrüsten', en: 'Upgrade current weapon' } },
  { id: 'gitter', ...at(10.1, 11), reach: 2, price: 0, label: { de: 'Gitter schließen', en: 'Close the grille' } },
  { id: 'card', ...at(0.6, 11), price: 0, label: { de: 'Stempelkarte ziehen', en: 'Take time card' } },
  { id: 'desk', ...at(19.5, 9), price: 0, label: { de: 'Karte und Prüfplakette abgeben', en: 'Hand in card and test badge' } },
];
/** Notlicht brennt immer, die Deckenlampen erst mit Strom. */
export const LAMPS_ON: Lamp[] = [[3, 2.5, 3.8], [3, 9.5, 3.8], [17, 2.5, 3.8], [17, 9.5, 3.8], [10, 6, 2.85]].map(([x, y, h]) => ({ x: x!, y: h!, z: -y!, i: 0.85 }));
export const LAMPS_DIM: Lamp[] = [[1, 6.6, 2.6, 0.5], [5.4, 9.2, 2.7, 0.34], [4.8, 1, 2.7, 0.42], [10, 1, 2.3, 0.26], [10, 11, 2.3, 0.26], [17, 4, 2.7, 0.3], [18.8, 9.8, 2.7, 0.36], [10, 6, 2.6, 0.2]].map(([x, y, h, i]) => ({ x: x!, y: h!, z: -y!, i: i! }));
export const spawnV = (s: { x: number; z: number }) => v3(s.x, 0, s.z);
