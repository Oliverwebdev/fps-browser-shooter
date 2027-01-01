import { marta } from './marta';
import { KAMMERN } from './kammern';
import { kammer } from '../../sim/austritt';
import { type Box, type Mat, box, rayWorld, v3 } from '../../sim/core';
import { EbenenFeld, type Treppe } from '../../sim/ebenen';
import type { Ort } from '../../sim/stadt';
import type { Karte, Shop, ShopId } from '../maps/schleuse1';
import { type Etage, type Rect, type Seite, stadt as S } from './plan';
import { aufbauten, massen } from './massen';
import { orte, portale, texte } from './fahrt';
import { ENTFALLEN, PLAENE, RAEUME, innenKoerper } from './raeume';
/** Aus GPTs Baudaten (plan.ts, massen.ts) werden hier Koerper, Tore und Kaufstellen. Diese Datei erfindet keine Orte. */
const HOCH = 4, W = S.wand, QU = (r: Rect, y: number, h: number, mat: Mat = 'concrete'): Box => box((r[0] + r[2]) / 2, y, -(r[1] + r[3]) / 2, r[2] - r[0], h, r[3] - r[1], mat);
export const hoeheVon = (e: number) => e * HOCH;
/** Rechteck minus Loecher, als Rechtecke. */
export function ohne(r: Rect, loch: readonly Rect[]): Rect[] { let l: Rect[] = [r]; for (const q of loch) l = l.flatMap(([a, b, c, d]): Rect[] => { const [x, n, X, N] = q; if (x >= c || X <= a || n >= d || N <= b) return [[a, b, c, d]]; const o: Rect[] = []; if (n > b) o.push([a, b, c, n]); if (N < d) o.push([a, N, c, d]); const u = Math.max(b, n), v = Math.min(d, N); if (x > a) o.push([a, u, x, v]); if (X < c) o.push([X, u, c, v]); return o; }); return l; }
export const TREPPEN: Treppe[] = S.treppen.map(([, r, u, hin]) => ({ r, unten: u + 1, hin }));
const loecher = (oben: number): Rect[] => S.treppen.filter((t) => t[2] + 1 === oben).map((t) => t[1]);
export const SCHLEUSE_FELS = S.tiefbau[0]![1] as Rect;
/** Wand entlang einer Hausseite mit Tueren und Fenstern. art fuer das Bild. */
export interface Teil { b: Box; art: 'wand' | 'glas' | 'decke' | 'boden' | 'stufe' | 'gelaender' | 'masse' | 'aufbau' | 'grenze' | 'rand' | 'ding' | 'trenn' | 'moebel'; name: string; ebene: number }
export const TEILE: Teil[] = []; const dazu = (art: Teil['art'], name: string, ebene: number, b: Box) => TEILE.push({ b, art, name, ebene });
export interface Oeffnung { m: number; tuer: boolean }
function wand(name: string, e: Etage, q: Rect, seite: Seite, o: Oeffnung[], ganz: 'wand' | 'glas' = 'wand') {
  const quer = seite === 'S' || seite === 'N', [a, b, c, d] = q, y = hoeheVon(e), von = quer ? a : b, bis = quer ? c : d, R = (s: number, t: number): Rect => (seite === 'S' ? [s, b, t, b + W] : seite === 'N' ? [s, d - W, t, d] : seite === 'W' ? [a, s, a + W, t] : [c - W, s, c, t]); let s = von;
  if (ganz === 'glas') { dazu('wand', name, e, QU(R(von, bis), y, 0.8)); dazu('glas', name, e, QU(R(von, bis), y + 0.8, 2.2, 'glass')); dazu('wand', name, e, QU(R(von, bis), y + 3, 1)); return; }
  for (const { m, tuer } of [...o].sort((x, z) => x.m - z.m)) { if (m - 1 > s) dazu('wand', name, e, QU(R(s, m - 1), y, HOCH)); if (tuer) dazu('wand', name, e, QU(R(m - 1, m + 1), y + 2.5, HOCH - 2.5)); else { dazu('wand', name, e, QU(R(m - 1, m + 1), y, 1)); dazu('glas', name, e, QU(R(m - 1, m + 1), y + 1, 1.5, 'glass')); dazu('wand', name, e, QU(R(m - 1, m + 1), y + 2.5, HOCH - 2.5)); } s = m + 1; } if (s < bis) dazu('wand', name, e, QU(R(s, bis), y, HOCH));
}
const SEITEN: Seite[] = ['S', 'N', 'W', 'O'];
export const SCHACHT = S.bahn.schacht as Rect; /** Glaswand am Gleis mit vier Oeffnungen. Die Tueren darin gehoeren dem Zug (sim/bahn.ts). */ export const GLASTUEREN = portale.map((p) => p.glas[0]).sort((a, b) => a - b);
function bahnwand([a, , c, d]: Rect) { const n = 'Bahnunterführung', y = -4, W0 = d - W; let s = a; for (const t of [...GLASTUEREN, c]) { if (t > s) { dazu('wand', n, -1, QU([s, W0, t, d], y, 0.8)); dazu('glas', n, -1, QU([s, W0, t, d], y + 0.8, 1.7, 'glass')); } s = t + S.bahn.einstieg; } dazu('wand', n, -1, QU([a, W0, c, d], y + 2.5, 1.5)); dazu('boden', 'Gleis', -1, QU(SCHACHT, y - 0.5, 0.5, 'floor')); const [x0, n0, x1, n1] = SCHACHT; dazu('wand', 'Gleis', -1, QU([x0, n1, x1, n1 + W], y, 4)); dazu('wand', 'Gleis', -1, QU([x0 - W, n0, x0, n1], y, 4)); dazu('wand', 'Gleis', -1, QU([x1, n0, x1 + W, n1], y, 4)); }
export const HAEUSER = S.haeuser.map(([name, r, etagen, stoff, tueren, fenster]) => ({ name, r: r as Rect, etagen: etagen as readonly Etage[], stoff, tueren, fenster, oben: Math.max(...etagen) }));
const MARTA_NISCHE = marta.nischen.ausgabe as unknown as Rect;
(function bauen() {
  const [ax, an, bx, bn] = S.abschnitt; for (const q of ohne(S.abschnitt, loecher(0))) dazu('boden', 'Strasse', 0, QU(q, -0.5, 0.5, 'floor'));
  for (const h of HAEUSER) { for (const e of h.etagen) for (const s of SEITEN) wand(h.name, e, h.r, s, [...h.tueren.filter((t) => t[0] === e && t[1] === s).map((t) => ({ m: t[2], tuer: true })), ...h.fenster.filter((t) => t[0] === e && t[1] === s).map((t) => ({ m: t[2], tuer: false }))]); const innen: Rect = [h.r[0] + W, h.r[1] + W, h.r[2] - W, h.r[3] - W]; for (const e of h.etagen) if (e >= 0) for (const q of h.etagen.includes((e + 1) as Etage) ? ohne(innen, loecher(e + 1)) : [innen]) dazu('decke', h.name, e, QU(q, hoeheVon(e) + 3.5, 0.5)); if (h.etagen.includes(-1)) dazu('boden', h.name, -1, QU(h.r, -4.5, 0.5, 'floor')); }
  for (const [name, r, e, ...zu] of S.stege) { if (e > 0) dazu('decke', name, 0, QU(r, hoeheVon(e) - 0.5, 0.5)); else dazu('boden', name, e, QU(r, hoeheVon(e) - 0.5, 0.5, 'floor')); for (const s of (zu as string[]).includes('alle') ? SEITEN : (zu as Seite[])) if (name === 'Bahnunterführung' && s === 'N') bahnwand(r as Rect); else wand(name, e, r, s, [], e > 0 || s === 'N' ? 'glas' : 'wand'); if (e > 0) dazu('decke', name, e, QU(r, hoeheVon(e) + 3.5, 0.3)); }
  for (const [name, r, u, hin] of S.treppen) { const N = S.stufe.anzahl, L = S.stufe.lauf, y = hoeheVon(u); for (let k = 0; k < N; k++) { const a = hin === 'N' ? r[1] + k * L : r[3] - (k + 1) * L; dazu('stufe', name, u, QU([r[0], a, r[2], a + L], y, (k + 1) * S.stufe.anstieg)); } const t = 0.06, g = y + HOCH; for (const q of [[r[0], r[1], r[0] + t, r[3]], [r[2] - t, r[1], r[2], r[3]], hin === 'N' ? [r[0], r[1], r[2], r[1] + t] : [r[0], r[3] - t, r[2], r[3]]] as Rect[]) dazu('gelaender', name, u + 1, QU(q, g, 1, 'metal')); }
  /* Schleuse 1 unter dem Schieferbruch: gewachsener Fels, in den GPTs Luftraeume geschnitten sind */ for (const q of ohne(SCHLEUSE_FELS, [...S.schleuse.luft, MARTA_NISCHE])) dazu('masse', 'Schleuse 1', -1, QU(q, -4.5, 4)); /* Hinter Ausgabe 01 sitzt Marta: Schuesse duerfen hinein, der Spieler nicht */ { const [x0, n0, x1, n1] = MARTA_NISCHE; dazu('masse', 'Schleuse 1', -1, QU(MARTA_NISCHE, -4 + 2.42, 1.08)); dazu('masse', 'Schleuse 1', -1, { ...QU([x1 - 0.3, n0, x1, n1], -4, 2.42), luft: true }); void x0; } for (const q of [SCHLEUSE_FELS]) dazu('boden', 'Schleuse 1', -1, QU(q, -4.5, 0.5, 'floor'));
  for (const [name, r, g] of massen) { /* Totenzimmer: Luft im Haus. Bruestung und Sturz bleiben, die Oeffnung ist nur fuer Koerper dicht. */ const K = KAMMERN.filter((k) => k.masse === name); if (!K.length) { dazu('masse', name, 0, QU(r, 0, g * HOCH)); continue; } const Q = K.map((k) => kammer(k)); for (const q of ohne(r, Q.flatMap((k) => [k.raum, k.loch]))) dazu('masse', name, 0, QU(q, 0, 2.8)); dazu('masse', name, 0, QU(r, 2.8, g * HOCH - 2.8)); for (const k of Q) { if (k.unten) dazu('masse', name, 0, QU(k.loch, 0, k.unten)); dazu('masse', name, 0, QU(k.loch, k.oben, 2.8 - k.oben)); dazu('masse', name, 0, { ...QU(k.loch, k.unten, k.oben - k.unten), luft: true }); dazu('boden', name, 0, QU(k.raum, -0.02, 0.02, 'floor')); } }
  for (const [id, ax2, c, von, bis, mitten] of S.grenzen) { const R = (s: number, t: number): Rect => (ax2 === 'x' ? [c, s, c + W, t] : [s, c, t, c + W]), B = S.grenzbau; let s = von; for (const m of mitten) { if (m - B.breite / 2 > s) dazu('grenze', id, 0, QU(R(s, m - B.breite / 2), 0, B.hoehe)); dazu('grenze', id, 0, QU(R(m - B.breite / 2, m + B.breite / 2), B.licht, B.hoehe - B.licht)); s = m + B.breite / 2; } if (s < bis) dazu('grenze', id, 0, QU(R(s, bis), 0, B.hoehe)); }
  for (const q of [[ax, an, ax + W, bn], [bx - W, an, bx, bn], [ax, an, bx, an + W], [ax, bn - W, bx, bn]] as Rect[]) dazu('rand', 'Rand', 0, QU(q, 0, 12));
  for (const q of innenKoerper()) dazu(q.art, q.name, q.ebene, q.b);
  for (const [name, r, e, h] of S.koerper) if (!ENTFALLEN.has(name)) dazu('ding', name, e, QU(r, hoeheVon(e), h, /wagen|Wagen|bus|Loren|Lok|lok|pflug|kran|Kran|turm|Turbine|Verteiler|tender/.test(name) ? 'metal' : /Asche|berg|stapel|Koffer|Betten|säcke/.test(name) ? 'wood' : 'concrete'));
})();
/** Kein Geschoss fliegt durch Panzerglas in die Oberwelt: die sichtbaren Aufbauten sind massiv. */
export function aufbau(liste: readonly (readonly [string, number, string])[]) { for (const [name, g] of liste) { const h = HAEUSER.find((q) => q.name === name)!, y = hoeheVon(h.oben + 1); if (g * HOCH > y) dazu('aufbau', name, h.oben + 1, QU(h.r, y, g * HOCH - y)); } }
export interface Tor { id: string; bezirke: readonly [string, string]; preis: number; strom: boolean; boxen: Box[]; de: string; en: string; achse: 'x' | 'n'; bauart: string }
const NAME: Record<string, string> = Object.fromEntries(S.bezirke.map((b) => [b[0], b[1]]));
export const TORE: Tor[] = S.grenzen.map(([id, achse, c, , , mitten, preis, strom, bauart]) => ({ id: `tor:${id}`, bezirke: [id[0]!, id[1]!], preis, strom, achse, bauart, de: `${NAME[id[0]!]} – ${NAME[id[1]!]}`, en: `${NAME[id[0]!]} – ${NAME[id[1]!]}`, boxen: mitten.map((m) => { const a = m - 1.5, b = m + 1.5; return QU(achse === 'x' ? [c + 0.1, a, c + 0.4, b] : [a, c + 0.1, b, c + 0.4], 0, 3, 'metal'); }) }));
export const BLICK: Record<Seite, number> = { N: 0, O: -Math.PI / 2, S: Math.PI, W: Math.PI / 2 };
/** Was schon Regeln hat. Der Rest aus plan.ts (Fallen, Kiste, Zug, Geschichte, neue Waffen) folgt und wird bis dahin nicht angeboten. */
const LADEN: Record<string, [ShopId, string, string]> = { amts58: ['ammo', 'Reserve auffüllen · P 58', 'Refill reserve · P 58'], kurz9: ['mp', 'M 62 K nehmen', 'Take M 62 K'], wende16: ['wende', 'Wende 16 nehmen', 'Take Wende 16'], regel76: ['regel', 'G 76 nehmen', 'Take G 76'], kahl12: ['shotgun', 'R 12 nehmen', 'Take R 12'], pruef3: ['pruef', 'Prüfzug 3 nehmen', 'Take Prüfzug 3'], fern8: ['fern', 'Z 68 nehmen', 'Take Z 68'], sprint: ['permit', 'Sondergenehmigung: Nachladen im Laufschritt', 'Special permit: reload while sprinting'], netz: ['power', 'Sicherung einsetzen, Netz einschalten', 'Fit the fuse, switch on the grid'], sicherung: ['sicherung', 'Hauptsicherung mitnehmen', 'Take the main fuse'], atemzulage: ['atem', 'Atemzulage: 12 m sprinten, dann stößt der Hieb drei weg', 'Breath bonus: sprint 12 m, then the butt strike shoves three'], wiedervorlage: ['wieder', 'Wiedervorlage: drei Kopfschüsse, der nächste Wechsel lädt eine Patrone', 'Resubmission: three headshot kills, next swap loads one round'], nachschlag: ['nach', 'Nachschlag: letzte Patrone tötet den Letzten, Magazin füllt sich gratis', 'Second helping: last round kills the last one, magazine refills free'], ausbau: ['upgrade', 'Aktive Waffe nachrüsten', 'Upgrade current weapon'], fahrkarte: ['fahrkarte', texte.fahrkarte.de, texte.fahrkarte.en], entwerter: ['entwerter', texte.entwerter.de, texte.entwerter.en], zugW: ['zugW', texte.zugW.de, texte.zugW.en], zugO: ['zugO', texte.zugO.de, texte.zugO.en], sitz12: ['sitz12', texte.sitz12.de, texte.sitz12.en] };
/** Der Fahrpreis wird erst bei der Abfahrt faellig, der Griff selbst kostet nichts. */ const FREI = new Set(['zugW', 'zugO']);
aufbau(aufbauten);
/** Randsteine und Stufen halten keine Kugel auf Kopfhoehe auf, alles steht in einer Liste. */
const MARTA_KAUF: Shop = { id: 'uhr01', x: marta.griff.x + 0.75, z: -marta.griff.n, y: marta.boden, price: 0, strom: false, face: BLICK.W, wand: 0.8, label: { de: marta.griff.de, en: marta.griff.en } };
export const FEST: Box[] = TEILE.map((t) => t.b);
export const KAUF: Shop[] = [
  ...TORE.flatMap((t) => t.boxen.map((b, i): Shop => ({ id: `${t.id}:${i}` as ShopId, x: (b.min.x + b.max.x) / 2, z: (b.min.z + b.max.z) / 2, price: t.preis, label: { de: `${t.de} freigeben`, en: `Open ${t.en}` } }))),
  ...S.stellen.flatMap(([id, p0, seite, preis0, strom]): Shop[] => { const l = LADEN[id]; if (!l) return []; const [x, n, e] = id === 'entwerter' || id === 'sitz12' ? orte[id].p : p0, preis = FREI.has(id) ? 0 : preis0; const face = BLICK[seite], y = hoeheVon(e), hit = rayWorld(FEST, v3(x, y + 1.2, -n), v3(-Math.sin(face), 0, -Math.cos(face)), 2); return [{ id: l[0], x, z: -n, y, price: preis, strom, face, wand: hit ? hit.t : 0.9, label: { de: l[1], en: l[2] } }]; }),
  MARTA_KAUF,
];
export const START = { x: S.start[0][0], n: S.start[0][1] };
/** Niemand kommt mehr aus dem Boden: Jeder Weg beginnt in einem Raum, in dem jemand gestorben ist. */ export const EINSTIEGE = KAMMERN.map((k) => Object.assign(k, { n: k.n + (Number.isInteger(k.n * 2) ? 0.01 : 0), y: 0 }));
export const bezirkAt = (x: number, n: number) => S.bezirke.find(([, , [a, b, c, d]]) => x >= a && x < c && n >= b && n < d)?.[0] ?? null;
const inR = (x: number, n: number, r: Rect, m = 0) => x > r[0] + m && x < r[2] - m && n > r[1] + m && n < r[3] - m;
const bodenDa = (e: number, x: number, n: number) => (e === 1 ? inR(x, n, S.abschnitt) : HAEUSER.some((h) => h.etagen.includes((e - 1) as Etage) && inR(x, n, h.r)) || S.stege.some(([, r, q]) => q === e - 1 && inR(x, n, r)) || (e === 0 && inR(x, n, SCHACHT)) || (e === 0 && S.schleuse.luft.some((r) => inR(x, n, r))));
/** Stufen und Gelaender kennt das Wegfeld als Treppe, nicht als Hindernis. */
const HINDERNIS = TEILE.filter((t) => t.art !== 'stufe' && t.art !== 'gelaender').map((t) => t.b);
const [gx, gn, gX, gN] = S.abschnitt;
let vorlage: EbenenFeld | null = null;
export const FAHLSTEG: Karte = { fest: FEST, grenzen: [gx, -gN, gX, -gn], zelle: 0.5, ausgaben: [], laeden: [], kauf: KAUF, tore: [], feld: () => (vorlage ??= new EbenenFeld(HINDERNIS, gx, -gN, gX, -gn, 0.5, { h: S.ebenen.map((e) => e.h), boden: bodenDa, treppen: TREPPEN })).kopie() };
export const ORT: Ort = { karte: FAHLSTEG, tore: TORE, einstiege: EINSTIEGE, start: 'A', bezirkAt, herkunft: { A: 1, B: 2, C: 3, D: 4, E: 1, F: 2, G: 3 }, sicherung: true, funde: true, bahn: true, lernt: true, rohre: RAEUME.flatMap((q) => q.dinge.filter((d) => d[0] === 'heizung').map((d) => ({ id: 1 + PLAENE.findIndex((p) => p.haus === q.haus), x: d[1], y: q.e * 4, z: -d[2] }))) };
