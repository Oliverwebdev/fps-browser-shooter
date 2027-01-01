import type { WeaponId } from '../weapons';
import type { Platz } from '../../sim/dienst';
import { type Box, box, v3 } from '../../sim/core';
import type { Lamp } from '../../render/world';
import type { FlowField } from '../../sim/horde';
/** Schleuse 1 v2 "Die Stechuhr" nach docs/karten/schleuse1-v2.md (GPT). Dort ist y Nord und z oben, hier gilt: x = Ost, -z = Nord, y = oben. */
export const at = (x: number, y: number) => ({ x, z: -y });
export const plan = (x: number, y: number, w: number, d: number, h: number, mat: Box['mat'] = 'concrete', tint = 0xffffff, y0 = 0): Box => box(x + w / 2, y0, -(y + d / 2), w, h, d, mat, tint);
/** Personalausgaben: M = Mitte der Vorderkante, d in Blickrichtung hinein, t entlang der Wand. */
export interface LaneDef { nr: 1 | 2 | 3 | 4; side: 'W' | 'O'; mx: number; my: number; dir: -1 | 1; tdir: -1 | 1 }
export const LANES: LaneDef[] = [{ nr: 1, side: 'W', mx: 0, my: 3, dir: -1, tdir: -1 }, { nr: 2, side: 'W', mx: 0, my: 9, dir: -1, tdir: 1 }, { nr: 3, side: 'O', mx: 20, my: 3, dir: 1, tdir: -1 }, { nr: 4, side: 'O', mx: 20, my: 9, dir: 1, tdir: 1 }];
export const LEDGE = 1.8;
export const lane = (l: LaneDef, d: number, t: number) => at(l.mx + l.dir * d, l.my + l.tdir * t);
/** Luft: x, y, Breite, Tiefe, Hoehe, Boden. */
const air: number[][] = [[0, 0, 6, 12, 5.4, 0], [6, 4, 8, 4, 3, 0], [14, 0, 6, 12, 5.4, 0], [6, 0, 8, 2, 2.5, 0], [8, -1.5, 4, 1.5, 3.5, 0], [6, 10, 8, 2, 3, 0], [8, 12, 4, 1.5, 3, 0], [7, 8, 2, 2, 1.3, 1], [11, 8, 2, 2, 1.3, 1],
  ...LANES.flatMap((l) => ([[0, -1.2, 7.4, 2.4], [5, 1.2, 2.4, 4.5]] as const).map(([d, t, sd, st]) => { const xa = l.mx + l.dir * d, xb = l.mx + l.dir * (d + sd), ya = l.my + l.tdir * t, yb = l.my + l.tdir * (t + st); return [Math.min(xa, xb), Math.min(ya, yb), sd, st, 3.4, LEDGE]; }))];
function carve(): Box[] {
  const r = (n: number) => +n.toFixed(3), X0 = -9, X1 = 29, Y0 = -4, Y1 = 16, xs = [...new Set([X0, X1, ...air.flatMap((a) => [r(a[0]!), r(a[0]! + a[2]!)])])].sort((a, b) => a - b), ys = [...new Set([Y0, Y1, ...air.flatMap((a) => [r(a[1]!), r(a[1]! + a[3]!)])])].sort((a, b) => a - b), out: Box[] = [];
  const sig = (cx: number, cy: number) => { let s: [number, number][] = [[0, 6]]; for (const a of air) if (cx > a[0]! && cx < a[0]! + a[2]! && cy > a[1]! && cy < a[1]! + a[3]!) { const lo = a[5]!, hi = lo + a[4]!; s = s.flatMap(([p, q]) => (hi <= p || lo >= q ? [[p, q]] : ([[p, lo], [hi, q]] as [number, number][]).filter(([u, v]) => v - u > 1e-6))) as [number, number][]; } return s; };
  for (let j = 0; j < ys.length - 1; j++) { let run: { x: number; k: string; s: [number, number][] } | null = null; for (let i = 0; i < xs.length; i++) { const x = xs[i]!, end = i === xs.length - 1, s = end ? [] : sig((x + xs[i + 1]!) / 2, (ys[j]! + ys[j + 1]!) / 2), k = end ? '-' : JSON.stringify(s); if (run && run.k !== k) { for (const [a, b] of run.s) out.push(plan(run.x, ys[j]!, x - run.x, ys[j + 1]! - ys[j]!, b - a, 'concrete', a > 0.1 ? 0xe4dfd0 : 0xffffff, a)); run = null; } if (!run && !end) run = { x, k, s }; } }
  out.push(plan(X0, Y0, X1 - X0, Y1 - Y0, 0.5, 'floor', 0xffffff, -0.5)); return out;
}
/** Panzerglas: haelt Kugeln und Koerper auf, wird eigens gezeichnet. */
export const GLASS: Box[] = [7, 11].flatMap((x) => [plan(x, 8, 2, 0.06, 1.3, 'glass', 0xffffff, 1), plan(x, 9.94, 2, 0.06, 1.3, 'glass', 0xffffff, 1)]);
export const PROPS = { spinde: plan(2, 4.2, 1.4, 3.6, 2.25, 'metal', 0x5f8f8b), kabine: plan(16, 5.2, 2.4, 1.6, 2.4, 'metal', 0xc9cdbd), pumpe: plan(9.5, 0.3, 1, 1.7, 2.5, 'metal', 0x2f8f89), pult: plan(9.5, 11.6, 1, 0.55, 1.25, 'metal', 0x7f8b83) };
export const STATIC: Box[] = [...carve(), ...Object.values(PROPS), ...GLASS];
export const GATE_A = plan(6, 4, 0.25, 4, 3, 'metal'), GATE_B = plan(13.75, 4, 0.25, 4, 3, 'metal'), DOOR_S = plan(6, 0, 0.2, 2, 2.5, 'metal'), DOOR_N = plan(6, 10, 0.2, 2, 3, 'metal');
export const SHUTTERS: Box[] = LANES.map((l) => plan(l.dir < 0 ? -0.12 : 20, l.my - 1.2, 0.12, 2.4, 3.4, 'glass', 0xffffff, LEDGE));
export const START = { ...at(4.8, 1.2), yaw: 1.07, pitch: 0.21 };
/** Bodenfeld nur ueber die begehbaren Raeume. */
export const BOUNDS = [-1, -14.5, 21, 2.5] as const;
export type ShopId = `tor:${string}` | 'fahrkarte' | 'entwerter' | 'zugW' | 'zugO' | 'sitz12' | 'uhr01' | 'sicherung' | 'regel' | 'fern' | 'ammo' | 'mp' | 'doorS' | 'power' | 'doorN' | 'shotgun' | 'wende' | 'pruef' | 'atem' | 'vor' | 'wieder' | 'nach' | 'permit' | 'upgrade' | 'card' | 'desk';
export interface Shop { id: ShopId; x: number; z: number; price: number; label: { de: string; en: string }; face?: number; /** Bodenhoehe des Standorts. */ y?: number; /** Abstand vom Standort zur Wandflaeche. */ wand?: number; /** Nur mit Netz. */ strom?: boolean }
/** Waffenplaetze und Automaten. */
export const GUN_SHOP: Partial<Record<ShopId, WeaponId>> = { mp: 'kurz9', shotgun: 'kahl12', wende: 'wende16', pruef: 'pruef3', regel: 'regel76', fern: 'fern8' };
export const PERK_SHOP: Partial<Record<ShopId, Platz>> = { atem: 'atemzulage', vor: 'vorarbeiter', wieder: 'wiedervorlage', nach: 'nachschlag' };
export const PERK_NAME: Record<Platz, { de: string; en: string }> = { atemzulage: { de: 'Atemzulage', en: 'Breath bonus' }, vorarbeiter: { de: 'Vorarbeiter', en: 'Foreman' }, wiedervorlage: { de: 'Wiedervorlage', en: 'Resubmission' }, nachschlag: { de: 'Nachschlag', en: 'Second helping' }, anschluss: { de: 'Anschluss', en: 'Connection' }, badaufsicht: { de: 'Badaufsicht', en: 'Pool watch' }, schluesselgewalt: { de: 'Schlüsselgewalt', en: 'Key authority' }, wetterdienst: { de: 'Wetterdienst', en: 'Weather service' } };
export const SHOPS: Shop[] = [
  { id: 'ammo', ...at(0.5, 6), price: 250, label: { de: 'Reserve auffüllen · P 58', en: 'Refill reserve · P 58' } }, { id: 'mp', ...at(2.5, 11.6), price: 900, label: { de: 'M 62 K nehmen', en: 'Take M 62 K' } },
  { id: 'doorS', ...at(5.5, 1), price: 750, label: { de: 'Pumpengang öffnen', en: 'Open pump passage' } }, { id: 'doorN', ...at(5.5, 11), price: 500, label: { de: 'Leitwarte öffnen', en: 'Open control room' } },
  { id: 'power', ...at(19.5, 11.4), price: 0, label: { de: 'Strom einschalten', en: 'Turn on power' } }, { id: 'shotgun', ...at(17, 0.4), price: 1200, label: { de: 'R 12 nehmen', en: 'Take R 12' } },
  { id: 'wende', ...at(5.55, 3.1), price: 1350, face: -Math.PI / 2, label: { de: 'Wende 16 nehmen', en: 'Take Wende 16' } }, { id: 'pruef', ...at(14.45, 9), price: 1450, face: Math.PI / 2, label: { de: 'Prüfzug 3 nehmen', en: 'Take Prüfzug 3' } },
  /* Dienstverguenstigungen. Auswahl und die ersten drei Orte: GPT. Nachschlag in der Druckschleuse: Vorschlag Claude */
  { id: 'atem', ...at(10, -1.05), price: 1700, face: Math.PI, label: { de: 'Atemzulage: 12 m sprinten, dann stößt der Hieb drei weg', en: 'Breath bonus: sprint 12 m, then the butt strike shoves three' } }, { id: 'vor', ...at(10, 13.0), price: 1400, face: 0, label: { de: 'Vorarbeiter: Gegenzeichnen schließt auch die nächste Uhr', en: 'Foreman: countersigning also shuts the next clock' } },
  { id: 'wieder', ...at(14.45, 3), price: 1900, face: Math.PI / 2, label: { de: 'Wiedervorlage: drei Kopfschüsse, der nächste Wechsel lädt eine Patrone', en: 'Resubmission: three headshot kills, next swap loads one round' } }, { id: 'nach', ...at(12.75, 4.35), price: 1100, face: Math.PI, label: { de: 'Nachschlag: letzte Patrone tötet den Letzten, Magazin füllt sich gratis', en: 'Second helping: last round kills the last one, magazine refills free' } },
  { id: 'permit', ...at(10, 7.7), price: 1500, face: 0, label: { de: 'Sondergenehmigung: Nachladen im Laufschritt', en: 'Special permit: reload while sprinting' } }, { id: 'upgrade', ...at(10, 4.3), price: 3000, face: Math.PI, label: { de: 'Aktive Waffe nachrüsten', en: 'Upgrade current weapon' } },
  { id: 'card', ...at(0.6, 11.5), price: 0, label: { de: 'Stempelkarte ziehen', en: 'Take time card' } }, { id: 'desk', ...at(19.5, 6), price: 0, label: { de: 'Karte und Prüfplakette abgeben', en: 'Hand in card and test badge' } },
];
const L = (a: number[][]): Lamp[] => a.map(([x, y, h, i]) => ({ x: x!, y: h!, z: -y!, i: i! }));
const tube = (l: Lamp[]) => l.map((q) => ({ ...q, tube: true })), tint = (l: Lamp[], c: number[]) => l.map((q) => ({ ...q, c }));
/** Deckenlampen brennen erst mit Strom. Notlicht und die Ausgaben leuchten immer. */
export const LAMPS_ON = [...tint(tube(L([[3, 3.3, 4.35, 0.68], [3, 9.5, 4.35, 0.62]])), [1, 0.89, 0.73]), ...tint(tube(L([[17, 7.45, 3.4, 0.68], [17, 2, 4.5, 0.55]])), [0.78, 1, 0.95]), ...tube(L([[8.2, 6, 2.85, 0.34], [11.8, 6, 2.85, 0.34], [7.4, 11, 2.85, 0.26], [12.6, 11, 2.85, 0.26]]))];
export const LAMPS_DIM = [...tint(L([[15, 3.4, 2.8, 0.34]]), [0.56, 0.84, 1]), ...tint(L([[19, 10.8, 2.6, 0.29]]), [1, 0.62, 0.32]), ...tint(L([[4.6, 2.4, 2.8, 0.38]]), [1, 0.56, 0.27]), ...tint(L([[1.1, 8.1, 2.8, 0.31], [5.75, 6.1, 2.7, 0.34], [1.62, 0.5, 3.86, 0.2]]), [1, 0.68, 0.39]), ...L([[7.2, 1, 2.3, 0.2], [10, -1, 2.9, 0.34], [12.8, 1, 2.3, 0.2], [10, 12.9, 2.6, 0.34], [10, 6, 2.7, 0.2]]),
  /* Jeder Arbeitsraum hat seine eigene Lichtfarbe */ ...LANES.flatMap((l) => tint(L([[l.mx + l.dir * 1.6, l.my, 4.8, 0.48], [l.mx + l.dir * 4.6, l.my, 4.5, 0.82], [l.mx + l.dir * 6.2, l.my + l.tdir * 1.5, 4.9, 0.4]]), [[1, 0.72, 0.42], [0.62, 0.9, 1], [0.7, 1, 0.78], [1, 0.86, 0.5]][l.nr - 1]!))];
export const spawnV = (s: { x: number; z: number }) => v3(s.x, 0, s.z);

/** Alles, was eine Karte der Spiellogik liefert. */
export interface Karte { fest: Box[]; grenzen: readonly [number, number, number, number]; zelle: number; ausgaben: readonly LaneDef[]; laeden: Box[]; kauf: Shop[]; tore: Box[]; /** Eigenes Wegfeld, etwa mit mehreren Ebenen. */ feld?: () => FlowField }
export const SCHLEUSE: Karte = { fest: STATIC, grenzen: BOUNDS, zelle: 0.25, ausgaben: LANES, laeden: SHUTTERS, kauf: SHOPS, tore: [GATE_A, GATE_B] };
