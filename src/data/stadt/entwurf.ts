import { type Box, box } from '../../sim/core';
import type { Karte, Shop, ShopId } from '../maps/schleuse1';
/** ROHENTWURF von Claude, 30.12.2026, solange GPTs Kontingent aufgebraucht ist. Name, Bezirke, Preise und Geschichte entscheidet GPT in docs/stadt.md. Karte: x Ost, n Nord, y Hoehe. Raster 0,5 m. */
export type R4 = readonly [x0: number, n0: number, x1: number, n1: number];
export type Bezirk = 'bahnhof' | 'siedlung' | 'markt' | 'kur' | 'zeche';
export const BEZIRK: Record<Bezirk, { de: string; en: string }> = { bahnhof: { de: 'Bahnhofsviertel', en: 'Station quarter' }, siedlung: { de: 'Bergarbeitersiedlung', en: 'Miners\u2019 quarter' }, markt: { de: 'Marktplatz', en: 'Market square' }, kur: { de: 'Kurviertel', en: 'Spa quarter' }, zeche: { de: 'Zechenplatz', en: 'Colliery yard' } };
export interface Luft { r: R4; /** Unterkante und Hoehe. Draussen ist der Himmel offen. */ y: number; h: number; innen?: string; bezirk?: Bezirk; boden?: 'pflaster' | 'schnee' | 'asphalt' | 'dielen' | 'fliesen' }
export const HIMMEL = 40, GRENZEN = [-1, -151, 151, 1] as const;
const aus = (bezirk: Bezirk, boden: Luft['boden'], ...r: R4): Luft => ({ r, y: 0, h: HIMMEL, bezirk, boden }), raum = (innen: string, bezirk: Bezirk, h: number, boden: Luft['boden'], ...r: R4): Luft => ({ r, y: 0, h, innen, bezirk, boden }), tuer = (innen: string, ...r: R4): Luft => ({ r, y: 0, h: 2.5, innen, boden: 'dielen' }), fenster = (innen: string, ...r: R4): Luft => ({ r, y: 1.1, h: 1.4, innen });
export const LUFT: Luft[] = [
  // Bahnhof: hier kommt man an
  aus('bahnhof', 'asphalt', 48, 0, 102, 5.5), raum('halle', 'bahnhof', 7, 'fliesen', 56, 6, 94, 19.5), aus('bahnhof', 'pflaster', 48, 20, 102, 44),
  ...[60, 73.5, 87].map((x) => tuer('halle', x, 19.5, x + 3, 20)), ...[62, 85].map((x) => tuer('halle', x, 5.5, x + 3, 6)), ...[66, 69, 79, 82].map((x) => fenster('halle', x, 19.5, x + 1.5, 20)),
  // Strassen in die Bezirke
  aus('markt', 'pflaster', 70, 44, 80, 60), aus('markt', 'pflaster', 46, 60, 104, 100), aus('siedlung', 'asphalt', 36, 26, 48, 34), aus('kur', 'asphalt', 102, 26, 114, 34),
  // Siedlung: Strasse, drei Stichgassen, Hinterhofweg
  aus('siedlung', 'asphalt', 26, 14, 36, 104), aus('siedlung', 'schnee', 4, 36, 26, 41), aus('siedlung', 'schnee', 4, 62, 26, 67), aus('siedlung', 'schnee', 4, 88, 26, 93), aus('siedlung', 'schnee', 4, 41, 9, 88), aus('siedlung', 'pflaster', 36, 73, 46, 79),
  // Kurviertel
  aus('kur', 'asphalt', 114, 12, 124, 108), aus('kur', 'schnee', 125, 74, 147, 98), aus('kur', 'schnee', 124, 80, 125, 86), aus('kur', 'pflaster', 104, 84, 114, 90),
  // Zechenplatz unter dem Foerderturm
  aus('zeche', 'schnee', 26, 114, 124, 146), aus('zeche', 'asphalt', 70, 100, 80, 114), aus('zeche', 'asphalt', 26, 104, 36, 114), aus('zeche', 'asphalt', 114, 108, 124, 114),
  // Betretbare Haeuser. Jedes ist zugleich eine Abkuerzung
  raum('gasthaus', 'markt', 3.4, 'dielen', 36.5, 82, 45.5, 98), tuer('gasthaus', 45.5, 88, 46, 90.5), tuer('gasthaus', 36, 92, 36.5, 94.5), fenster('gasthaus', 45.5, 84, 46, 86), fenster('gasthaus', 45.5, 93, 46, 95),
  raum('kaufhaus', 'markt', 5, 'dielen', 47, 100.5, 68, 113.5), tuer('kaufhaus', 56, 100, 59, 100.5), tuer('kaufhaus', 50, 113.5, 53, 114), ...[48, 51.5, 62, 65].map((x) => fenster('kaufhaus', x, 100, x + 2, 100.5)),
  raum('apotheke', 'kur', 3.6, 'fliesen', 104.5, 62, 113.5, 76), tuer('apotheke', 104, 67, 104.5, 69.5), tuer('apotheke', 113.5, 72, 114, 74.5), fenster('apotheke', 104, 63, 104.5, 65), fenster('apotheke', 113.5, 64, 114, 66),
  raum('haus114', 'siedlung', 3, 'dielen', 9.5, 68, 25.5, 87), tuer('haus114', 25.5, 76, 26, 78), tuer('haus114', 9, 71, 9.5, 73), fenster('haus114', 25.5, 80, 26, 82), fenster('haus114', 25.5, 71, 26, 73),
  raum('bad', 'kur', 7.5, 'fliesen', 124.5, 38, 147, 73.5), tuer('bad', 124, 44, 124.5, 47), tuer('bad', 124, 62, 124.5, 65), tuer('bad', 134, 73.5, 137, 74), ...[49, 52, 55, 58].map((n) => fenster('bad', 124, n, 124.5, n + 1.5)),
];
/** Einbauten: Form fuer Kollision und Licht, art bestimmt das Aussehen. */
export interface Ding { r: R4; h: number; y?: number; art: string; /** Farbe statt der ueblichen. */ f?: number }
const D = (art: string, h: number, ...r: R4): Ding => ({ art, h, r });
export const DINGE: Ding[] = [
  // Bahnhofshalle: Schalter, Baenke, Saeulen, Uhr
  D('schalter', 1.2, 70, 8, 80, 9.5), ...[62, 71, 79, 88].flatMap((x) => [D('saeule', 7, x - 0.4, 12.6, x + 0.4, 13.4)]), D('bank', 0.9, 64, 15.5, 68, 16.5), D('bank', 0.9, 82, 15.5, 86, 16.5), D('koffer', 1, 57, 7, 59, 9), D('koffer', 1.4, 91, 16, 93.5, 18.5),
  D('waggon', 3.4, 50, 0, 72, 2.6), D('waggon', 3.4, 78, 0, 100, 2.6),
  // Vorplatz: liegengebliebene Strassenbahn, Denkmal, Sandsaecke
  D('tram', 3.2, 54, 33, 66, 35.5), D('denkmal', 1.4, 73, 30, 77, 34), D('wagen', 1.6, 88, 24, 92.5, 26), D('wagen', 1.6, 95, 37, 97, 41.5), D('saecke', 1.1, 83, 39, 87, 40),
  // Markt: Brunnen, Staende, Rathaus-Treppe
  D('brunnen', 1.1, 72, 77, 79, 84), ...[[52, 66], [59, 66], [89, 66], [96, 66], [52, 91], [92, 91]].map(([x, n]) => D('stand', 2.6, x!, n!, x! + 4, n! + 2.5)), D('wagen', 1.6, 64, 94, 68.5, 96), D('litfass', 3.4, 83, 71, 84.5, 72.5),
  // Siedlung: Holzstapel, Aschentonnen, Schuppen
  D('schuppen', 2.6, 12, 36, 17, 38), D('schuppen', 2.6, 14, 64.5, 19, 67), D('holz', 1.3, 27, 44, 28.5, 49), D('holz', 1.3, 34, 60, 35.5, 64), D('wagen', 1.6, 30, 21, 32, 25.5), D('wagen', 1.6, 27.5, 97, 29.5, 101), D('holz', 1.2, 4, 74, 5.5, 79),
  // Kurviertel: Krankenwagen, Badebecken, Kurpark
  D('wagen', 2.2, 116, 50, 118.5, 55.5), D('becken', 0.5, 130, 45, 141, 66), D('saeule', 7.5, 127.6, 51, 128.4, 51.8), D('saeule', 7.5, 127.6, 59, 128.4, 59.8), D('saeule', 7.5, 142.6, 51, 143.4, 51.8), D('saeule', 7.5, 142.6, 59, 143.4, 59.8), D('pavillon', 3.6, 133, 83, 139, 89), D('hecke', 1.4, 127, 78, 131, 79), D('hecke', 1.4, 141, 92, 146, 93), D('wagen', 1.6, 120.5, 22, 122.5, 26.5),
  // Zechenplatz: Loren, Kohlehalde, Lampenstube
  D('loren', 1.5, 40, 124, 52, 125.6), D('loren', 1.5, 92, 134, 104, 135.6), D('halde', 3, 100, 118, 112, 126), D('halde', 2.4, 34, 136, 44, 143), D('trafo', 2.8, 28, 119, 32, 124), D('schuppen', 3, 60, 130, 67, 136), D('kran', 6, 84, 120, 86, 122),
  // Inneneinrichtung
  D('theke', 1.15, 37.5, 84, 38.7, 91), D('tisch', 0.8, 41.5, 84.5, 43, 86), D('tisch', 0.8, 41, 94.5, 42.5, 96), D('regal', 2.2, 50, 104.5, 55, 105.5), D('regal', 2.2, 50, 108.5, 55, 109.5), D('regal', 2.2, 60, 104.5, 65, 105.5), D('regal', 2.2, 60, 108.5, 65, 109.5), D('theke', 1.15, 107, 64, 108, 71), D('regal', 2.2, 110.5, 62, 111.5, 67), D('trennwand', 3, 9.5, 77.5, 15, 78), D('trennwand', 3, 17.5, 77.5, 18, 87), D('trennwand', 3, 17.5, 68, 18, 74), D('bett', 0.6, 11, 83.5, 13, 86), D('tisch', 0.8, 21, 70, 23, 71.5), D('herd', 1, 23, 84.5, 25, 86.5),
];
export interface Tor { id: string; r: R4; h: number; preis: number; de: string; en: string; art: 'barrikade' | 'haustuer' | 'gitter'; bezirke: readonly [Bezirk, Bezirk] }
const T = (id: string, preis: number, art: Tor['art'], de: string, en: string, a: Bezirk, b: Bezirk, h: number, ...r: R4): Tor => ({ id, preis, art, de, en, r, h, bezirke: [a, b] });
export const TORE: Tor[] = [
  T('grube', 750, 'barrikade', 'Zum Marktplatz', 'To the market square', 'bahnhof', 'markt', 3, 70, 51, 80, 52), T('west', 750, 'barrikade', 'In die Bergarbeitersiedlung', 'Into the miners\u2019 quarter', 'bahnhof', 'siedlung', 3, 41.5, 26, 42.5, 34), T('ost', 1000, 'barrikade', 'Ins Kurviertel', 'Into the spa quarter', 'bahnhof', 'kur', 3, 107.5, 26, 108.5, 34),
  T('gasse', 1000, 'gitter', 'Gasse zum Markt', 'Alley to the market', 'siedlung', 'markt', 3, 40.5, 73, 41, 79), T('kurgasse', 1000, 'gitter', 'Kurgasse zum Markt', 'Spa lane to the market', 'kur', 'markt', 3, 109, 84, 109.5, 90),
  T('zechentor', 1500, 'gitter', 'Zechentor', 'Colliery gate', 'markt', 'zeche', 4, 70, 106.5, 80, 107), T('kohlenweg', 1250, 'gitter', 'Kohlenweg', 'Coal road', 'siedlung', 'zeche', 3.5, 26, 108.5, 36, 109), T('werkstrasse', 1250, 'gitter', 'Werkstraße', 'Works road', 'kur', 'zeche', 3.5, 114, 110.5, 124, 111),
  T('gasthaus', 750, 'haustuer', 'Gasthaus, Hintereingang', 'Tavern, back door', 'siedlung', 'markt', 2.5, 36, 92, 36.5, 94.5), T('kaufhaus', 1000, 'haustuer', 'Kaufhaus, Lieferanteneingang', 'Department store, delivery door', 'markt', 'zeche', 2.5, 50, 113.5, 53, 114), T('apotheke', 750, 'haustuer', 'Apotheke, Seitentür', 'Pharmacy, side door', 'markt', 'kur', 2.5, 113.5, 72, 114, 74.5),
  T('bad', 750, 'haustuer', 'Volksbad', 'Public baths', 'kur', 'kur', 2.5, 124, 44, 124.5, 47), T('badhof', 500, 'haustuer', 'Volksbad, Tür zum Kurpark', 'Public baths, park door', 'kur', 'kur', 2.5, 134, 73.5, 137, 74), T('bad2', 500, 'haustuer', 'Volksbad, Nordeingang', 'Public baths, north entrance', 'kur', 'kur', 2.5, 124, 62, 124.5, 65), T('haus114', 500, 'haustuer', 'Haus 114', 'House 114', 'siedlung', 'siedlung', 2.5, 25.5, 76, 26, 78),
];
const E = Math.PI / 2, K = (id: ShopId, x: number, n: number, price: number, face: number, de: string, en: string): Shop => ({ id, x, z: -n, price, face, label: { de, en } });
/** Blickrichtung zur Wand: Nord 0, Ost -E, Sued PI, West E. Der Punkt liegt 0,45 m vor der Wand. */
export const KAUF: Shop[] = [
  ...TORE.map((t): Shop => ({ id: `tor:${t.id}`, x: (t.r[0] + t.r[2]) / 2, z: -(t.r[1] + t.r[3]) / 2, price: t.preis, label: { de: t.de, en: t.en } })),
  K('ammo', 56.45, 16, 250, E, 'Reserve auffüllen · P 58', 'Refill reserve · P 58'), K('wende', 93.55, 11, 1350, -E, 'Wende 16 nehmen', 'Take Wende 16'), K('mp', 53, 43.55, 900, 0, 'M 62 K nehmen', 'Take M 62 K'),
  K('shotgun', 26.45, 54, 1200, E, 'R 12 nehmen', 'Take R 12'), K('regel', 60, 99.55, 1500, 0, 'G 76 nehmen', 'Take G 76'), K('pruef', 123.55, 32, 1450, -E, 'Prüfzug 3 nehmen', 'Take Prüfzug 3'), K('fern', 100, 114.45, 1750, Math.PI, 'Z 68 nehmen', 'Take Z 68'),
  K('nach', 41, 97.55, 1100, 0, 'Nachschlag', 'Second helping'), K('atem', 146.55, 55, 1700, -E, 'Atemzulage', 'Breath bonus'), K('wieder', 103.55, 80, 1900, -E, 'Wiedervorlage', 'Resubmission'), K('vor', 48, 145.55, 1400, 0, 'Vorarbeiter', 'Foreman'), K('permit', 113.05, 69, 1500, -E, 'Sondergenehmigung', 'Special permit'),
  K('power', 32.45, 121.5, 0, E, 'Umspannwerk einschalten', 'Switch on the substation'), K('upgrade', 75, 145.55, 3000, 0, 'Aktive Waffe nachrüsten', 'Upgrade current weapon'),
];
export interface Lampe { x: number; n: number; y: number; i: number; c: readonly [number, number, number]; innen?: string; art: 'mast' | 'wand' | 'haenge' | 'feuer' | 'schaufenster' | 'kein'; /** Brennt erst mit Strom. */ strom?: boolean; /** Helligkeit ohne und mit Netz, statt strom. */ not?: number; netz?: number }
const warm = [1, 0.66, 0.34] as const, kalt = [0.66, 0.86, 1] as const, rot = [1, 0.22, 0.12] as const, gelb = [1, 0.78, 0.45] as const, gruen = [0.62, 1, 0.8] as const;
const L = (art: Lampe['art'], x: number, n: number, y: number, i: number, c: Lampe['c'], innen?: string, strom?: boolean): Lampe => ({ art, x, n, y, i, c, ...(innen ? { innen } : {}), ...(strom ? { strom } : {}) });
export const LAMPEN: Lampe[] = [
  ...[62, 71, 79, 88].map((x) => L('haenge', x, 10.5, 5, 9, gelb, 'halle')), L('haenge', 75, 17, 5, 9, gelb, 'halle'), ...[52, 75, 98].map((x) => L('mast', x, 4.6, 4.2, 10, warm)),
  ...[[50, 22], [68, 24], [82, 28], [100, 22], [50, 42], [68, 42], [83, 42.5], [100, 42]].map(([x, n]) => L('mast', x!, n!, 4.6, 14, warm)), L('feuer', 80, 36, 0.9, 7, rot), L('mast', 71, 56, 4.6, 12, warm),
  ...[[48, 62], [68, 63], [84, 63], [102, 62], [48, 82], [70, 88], [82, 74], [102, 78], [48, 98], [82, 97], [102, 98]].map(([x, n]) => L('mast', x!, n!, 4.6, 14, gelb)), L('feuer', 90, 82, 0.9, 7, rot), L('feuer', 60, 74, 0.9, 7, rot),
  ...[18, 32, 46, 60, 74, 88, 101].map((n, i) => L('mast', i % 2 ? 35 : 27, n, 4.4, i === 3 ? 4 : 11, warm)), ...[38.5, 64.5, 90.5].map((n) => L('wand', 9, n, 3, 6, warm)), L('wand', 4.4, 58, 3, 5, warm), L('mast', 41, 27, 4.4, 9, warm), L('wand', 38, 78.6, 3, 6, warm),
  ...[16, 36, 48, 60, 78, 92, 105].map((n, i) => L('mast', i % 2 ? 115 : 123, n, 4.6, 13, kalt)), ...[[128, 76], [145, 86], [130, 96]].map(([x, n]) => L('mast', x!, n!, 3.8, 9, kalt)), L('mast', 108, 27, 4.4, 9, kalt), L('wand', 108, 89.6, 3, 7, kalt),
  ...[[36, 116], [58, 117], [79, 116], [100, 128], [120, 118], [28, 132], [54, 142], [76, 134], [96, 144], [122, 142]].map(([x, n]) => L('mast', x!, n!, 6, 18, kalt, undefined, true)), L('feuer', 72, 122, 0.9, 8, rot), L('feuer', 46, 131, 0.9, 7, rot), L('wand', 30, 118.6, 3, 6, rot), L('mast', 71, 103, 4.6, 11, warm), L('mast', 27, 106, 4.4, 9, warm),
  L('haenge', 41, 86, 2.7, 5, gelb, 'gasthaus'), L('haenge', 41, 94, 2.7, 5, gelb, 'gasthaus'), ...[[52, 103], [63, 103], [52, 111], [63, 111]].map(([x, n]) => L('haenge', x!, n!, 4, 5, gelb, 'kaufhaus', n === 111)), L('haenge', 108.5, 66, 2.9, 5, gruen, 'apotheke'), L('haenge', 110, 73, 2.9, 5, gruen, 'apotheke'), L('haenge', 13.5, 73, 2.4, 3, warm, 'haus114'), L('haenge', 21.5, 82, 2.4, 4, warm, 'haus114'), ...[[129, 44], [142, 44], [135, 56], [129, 68], [142, 68]].map(([x, n], i) => L('haenge', x!, n!, 5.5, 9, gruen, 'bad', i !== 2)),
];
/** Wo die Toten herkommen. */
export interface Einstieg { x: number; n: number; bezirk: Bezirk; art: 'gully' | 'grab' | 'tuer' }
const Q = (bezirk: Bezirk, art: Einstieg['art'], ...l: [number, number][]): Einstieg[] => l.map(([x, n]) => ({ x, n, bezirk, art }));
export const EINSTIEGE: Einstieg[] = [
  ...Q('bahnhof', 'gully', [51, 28], [70, 40], [92, 32], [99, 30], [62, 28], [84, 22]), ...Q('bahnhof', 'tuer', [49, 4.6], [101, 4.6], [75, 4.4]), ...Q('markt', 'gully', [50, 72], [63, 82], [85, 88], [98, 72], [74, 63], [100, 90], [58, 98], [75, 58]), ...Q('siedlung', 'gully', [31, 17], [31, 40], [31, 58], [31, 86], [31, 100]), ...Q('siedlung', 'grab', [6, 39], [6.5, 52], [6.5, 84], [15, 91], [22, 64]),
  ...Q('kur', 'gully', [119, 15], [119, 42], [119, 70], [119, 95], [119, 104]), ...Q('kur', 'grab', [128, 90], [143, 78], [136, 95]), ...Q('kur', 'tuer', [144, 41], [144, 71]), ...Q('zeche', 'grab', [30, 128], [55, 121], [72, 140], [90, 128], [116, 132], [108, 142], [62, 142], [84, 116]),
];
export const START = { x: 75, n: 11.2, yaw: 0 };
const auf = (r: R4, h: number, y = 0, mat: Box['mat'] = 'concrete'): Box => box((r[0] + r[2]) / 2, y, -(r[1] + r[3]) / 2, r[2] - r[0], h, r[3] - r[1], mat);
/** Zellen zwischen allen Kanten. Was keine Luft ist, ist Haus. */
export interface Zelle { x0: number; x1: number; n0: number; n1: number; l: Luft | null }
export function zellen() { const xs = [...new Set([-1, 151, ...LUFT.flatMap((l) => [l.r[0], l.r[2]])])].sort((a, b) => a - b), ns = [...new Set([-1, 151, ...LUFT.flatMap((l) => [l.r[1], l.r[3]])])].sort((a, b) => a - b), Z: Zelle[][] = []; for (let i = 0; i < xs.length - 1; i++) { Z.push([]); for (let j = 0; j < ns.length - 1; j++) { const x = (xs[i]! + xs[i + 1]!) / 2, n = (ns[j]! + ns[j + 1]!) / 2; Z[i]!.push({ x0: xs[i]!, x1: xs[i + 1]!, n0: ns[j]!, n1: ns[j + 1]!, l: LUFT.find((l) => x > l.r[0] && x < l.r[2] && n > l.r[1] && n < l.r[3]) ?? null }); } } return { xs, ns, Z }; }
function koerper(): Box[] {
  const { Z } = zellen(), out: Box[] = [box(75, -0.5, -75, 154, 0.5, 154, 'floor')], hoch = 14, key = (z: Zelle) => (z.l ? (z.l.h >= HIMMEL ? 'o' : `${z.l.y}/${z.l.h}`) : 'x'); for (let j = 0; j < Z[0]!.length; j++) { let i = 0; while (i < Z.length) { const z = Z[i]![j]!, k = key(z); let e = i; while (e + 1 < Z.length && key(Z[e + 1]![j]!) === k) e++; if (k !== 'o') { const r: R4 = [z.x0, z.n0, Z[e]![j]!.x1, z.n1]; if (!z.l) out.push(auf(r, hoch)); else { if (z.l.y > 0) out.push(auf(r, z.l.y)); out.push(auf(r, hoch - z.l.y - z.l.h, z.l.y + z.l.h)); } } i = e + 1; } }
  for (const d of DINGE) if (d.art !== 'becken') out.push(auf(d.r, d.h, d.y ?? 0, /wagen|tram|waggon|loren|trafo|kran/.test(d.art) ? 'metal' : /bank|koffer|stand|schuppen|holz|theke|tisch|regal|trennwand|bett|schalter/.test(d.art) ? 'wood' : 'concrete')); else { const [a, b, c, e] = d.r; for (const q of [[a, b, c, b + 0.5], [a, e - 0.5, c, e], [a, b, a + 0.5, e], [c - 0.5, b, c, e]] as R4[]) out.push(auf(q, 0.5, 0, 'tile')); out.push(auf([a + 0.5, b + 0.5, c - 0.5, e - 0.5], 0.42, 0, 'tile')); } return out;
}
export const TOR_BOX = new Map(TORE.map((t) => [`tor:${t.id}`, auf(t.r, t.h, 0, t.art === 'haustuer' ? 'wood' : 'metal')]));
export const STADT: Karte = { fest: koerper(), grenzen: GRENZEN, zelle: 0.5, ausgaben: [], laeden: [], kauf: KAUF, tore: [] };
