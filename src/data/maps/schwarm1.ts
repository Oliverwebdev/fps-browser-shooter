import type { Option } from '../../sim/schwarm';
/** Knoten, Ausgaenge und Wege des Schwarms in Schleuse 1. Festgelegt von GPT, docs/schwarm-anschluss.md. Karte: x Ost, n Nord. */
export type P2 = readonly [x: number, n: number];
/** Gerichtete Linie. achse n: Linie quer bei n = wert, spur = Bereich in x. achse x: umgekehrt. */
export interface Schnitt { id: string; achse: 'x' | 'n'; wert: number; sinn: 1 | -1; spur: P2; name: { de: string; en: string } }
export interface Knoten { id: string; name: { de: string; en: string }; k: P2; /** Vorfeld: hier zaehlen Sicht und Klicks. */ feld: readonly [number, number, number, number]; schnitte: readonly Schnitt[]; lampe: number; d: 1 | -1; L: number; R: number }
const S = (id: string, achse: 'x' | 'n', wert: number, sinn: 1 | -1, spur: P2, de: string, en: string): Schnitt => ({ id, achse, wert, sinn, spur, name: { de, en } });
export const KNOTEN: readonly Knoten[] = [
  { id: 'WS', name: { de: 'Spind Süd', en: 'Lockers south' }, k: [2.7, 3.2], feld: [0, 0, 6, 6], lampe: 1, d: 1, L: 1, R: 4.7, schnitte: [S('L', 'n', 4.2, 1, [0, 2.7], 'Patronenfach', 'Ammo rack'), S('R', 'n', 4.2, 1, [2.7, 6], 'Tor A', 'Gate A'), S('S', 'x', 6, 1, [0, 2], 'Pumpengang', 'Pump passage')] },
  { id: 'WN', name: { de: 'Spind Nord', en: 'Lockers north' }, k: [2.7, 8.8], feld: [0, 6, 6, 12.001], lampe: 2, d: -1, L: 1, R: 4.7, schnitte: [S('L', 'n', 7.8, -1, [0, 2.7], 'Patronenfach', 'Ammo rack'), S('R', 'n', 7.8, -1, [2.7, 6], 'Tor A', 'Gate A'), S('N', 'x', 6, 1, [10, 12], 'Leitwarte', 'Control room')] },
  { id: 'OS', name: { de: 'Stuhl', en: 'Chair' }, k: [17.2, 3.2], feld: [14, 0, 20, 6], lampe: 3, d: 1, L: 15, R: 19.2, schnitte: [S('L', 'n', 5.2, 1, [14, 17.2], 'Tor B', 'Gate B'), S('R', 'n', 5.2, 1, [17.2, 20], 'Außenwand', 'Outer wall'), S('S', 'x', 14, -1, [0, 2], 'Pumpengang', 'Pump passage')] },
  { id: 'ON', name: { de: 'Filme', en: 'X-rays' }, k: [17.2, 8.8], feld: [14, 6, 20, 12.001], lampe: 4, d: -1, L: 15, R: 19.2, schnitte: [S('L', 'n', 6.8, -1, [14, 17.2], 'Tor B', 'Gate B'), S('R', 'n', 6.8, -1, [17.2, 20], 'Außenwand', 'Outer wall'), S('N', 'x', 14, -1, [10, 12], 'Leitwarte', 'Control room')] },
];
/** Einzeln freigeschaltet. Abloesung und Hoerposten folgen, wenn die ersten beiden gemessen sind (GPT). */
export const AN = new Set<Option['taktik']>(['vorbesetzung', 'gegenlauf']);
const opt = (k: string, taktik: Option['taktik'], ausgang?: string): Option => ({ taktik, knoten: k, ...(ausgang ? { ausgang } : {}), ziel: `${k}/${taktik}/${ausgang ?? '-'}` });
/** Was beim Wellenwechsel ueberhaupt bestellt werden darf. */
export function optionen(south: boolean, power: boolean, north: boolean): Option[] {
  const out: Option[] = [], alle = south && power && north; for (const k of KNOTEN) { if (k.lampe > 2 && !south) continue; for (const a of ['L', 'R']) { out.push(opt(k.id, 'vorbesetzung', a), opt(k.id, 'gegenlauf', a)); } out.push(opt(k.id, 'abloesung'), opt(k.id, 'hoerposten')); if (alle) out.push(opt(k.id, 'vorbesetzung', k.d > 0 ? 'S' : 'N')); }
  return out.filter((o) => AN.has(o.taktik));
}
/** Pflichtpunkte je Rolle. jaeger = bleibt in normaler Jagd. */
export interface Rolle { punkte: P2[]; jaeger?: boolean; /** Ab diesem Punkt darf eingestiegen werden, wer schon auf der Gegenspur ist. */ spur?: { x: number; n0: number; n1: number } }
export function rollen(o: Option): Rolle[] {
  const k = KNOTEN.find((q) => q.id === o.knoten)!, [x, n] = k.k, d = k.d; if (o.ausgang === 'S' || o.ausgang === 'N') { const ost = x < 7; const p: P2[] = o.ausgang === 'S' ? (ost ? [[8.7, -0.75], [8.7, 1]] : [[11.3, -0.75], [11.3, 1]]) : ost ? [[9.8, 11], [9, 11]] : [[10.2, 11], [11, 11]]; return p.map((q) => ({ punkte: [q] })); }
  const a = o.ausgang === 'L' ? k.L : k.R, b = o.ausgang === 'L' ? k.R : k.L, fern: P2 = [a, 6 + 1.1 * d], nah: P2 = [a, 6 + 0.3 * d], f = 12 - n; if (o.taktik === 'vorbesetzung') return [{ punkte: [fern] }, { punkte: [nah] }];
  /* Gegenlauf: ueber die andere Spur zum Gegenknoten, dann auf der gelernten Spur entgegen. Wer zuerst ankommt, geht weiter vor */ const spur = { x: b, n0: Math.min(n, f), n1: Math.max(n, f) }, s = Math.sign(a - b) * 0.45, w = (q: number, z: P2): P2[] => [[b, n], [b, f], [x + q, f], [a, f], z]; return [{ punkte: w(s, nah), spur }, { punkte: w(-s, fern), spur }, { punkte: [], jaeger: true }];
}
