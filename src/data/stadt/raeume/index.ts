import { type Box, type Mat, box } from '../../../sim/core';
import { type Rect, stadt as S } from '../plan';
import { type Hausplan, KOERPER, type Raum, TUER_BREITE, TUER_HOEHE, type Trennwand, WAND_DICKE } from './format';
import { hotel } from './hotel';
import { neu, massiv } from './neu';
import { postamt } from './postamt';
import { lichtspielhaus } from './lichtspielhaus';
import { tabakladen } from './tabakladen';
import { volksbad } from './volksbad';
import { westschalter } from './westschalter';
import { ostschalter } from './ostschalter';
import { wiegehaeuschen } from './wiegehaeuschen';
import { kokslager } from './kokslager';
import { spulenhalle } from './spulenhalle';
import { kraftwerk } from './kraftwerk';
import { leitstand } from './leitstand';
import { aschehaus } from './aschehaus';
import { trinkhalle } from './trinkhalle';
import { waeschehaus } from './waeschehaus';
import { saalderquellen } from './saalderquellen';
import { atemkur } from './atemkur';
import { salzlager } from './salzlager';
import { fischauktion } from './fischauktion';
import { marktamt } from './marktamt';
import { fundbuero } from './fundbuero';
import { paketbahnhof } from './paketbahnhof';
import { wagenwaesche } from './wagenwaesche';
import { speisewagen } from './speisewagen';
import { pfoertnerloge } from './pfoertnerloge';
import { korbhaus } from './korbhaus';
import { lampenstube } from './lampenstube';
import { steinsaege } from './steinsaege';
import { brecher } from './brecher';
import { seilhaus } from './seilhaus';
import { flickerei } from './flickerei';
import { garnhandlung } from './garnhandlung';
import { sennskueche } from './sennskueche';
import { faerberei } from './faerberei';
import { naehschule } from './naehschule';
import { konfektion } from './konfektion';
import { spedition } from './spedition';
export * from './format';
for (const [modell, masse] of neu) if (massiv.has(modell)) KOERPER[modell] = masse;
/** Haeuser mit echtem Innenleben. Wer hier fehlt, ist noch die alte Huelle. */
export const PLAENE: readonly Hausplan[] = [hotel, postamt, lichtspielhaus, tabakladen, volksbad, westschalter, ostschalter, wiegehaeuschen, kokslager, spulenhalle, kraftwerk, leitstand, aschehaus, trinkhalle, waeschehaus, saalderquellen, atemkur, salzlager, fischauktion, marktamt, fundbuero, paketbahnhof, wagenwaesche, speisewagen, pfoertnerloge, korbhaus, lampenstube, steinsaege, brecher, seilhaus, flickerei, garnhandlung, sennskueche, faerberei, naehschule, konfektion, spedition];
export const ENTFALLEN: ReadonlySet<string> = new Set(PLAENE.flatMap((p) => p.ersetzt));
export interface RaumOrt extends Raum { haus: string; nr: number; /** Raum, dessen Licht gilt */ lichtNr: number }
export const RAEUME: readonly RaumOrt[] = PLAENE.flatMap((p) => p.raeume.map((r) => ({ p, r }))).map(({ p, r }, nr, alle) => ({ ...r, haus: p.haus, nr, lichtNr: r.licht ? alle.findIndex((q) => q.p === p && (q.r.id === r.licht || q.r.licht === r.licht)) : nr }));
export const AUSGEBAUT: ReadonlySet<string> = new Set(RAEUME.map((r) => r.haus + r.e));
const HAUS = new Map<string, Rect>(S.haeuser.map((h) => [h[0], h[1] as Rect]));
/** Raum an einem Ort. In der Aussenwand zaehlt der Raum dahinter. */
const JE = new Map<string, RaumOrt[]>(); for (const r of RAEUME) { const k = r.haus + r.e, l = JE.get(k); if (l) l.push(r); else JE.set(k, [r]); }
export function raumAn(haus: string, e: number, x: number, n: number): RaumOrt | null { const l = JE.get(haus + e); if (!l) return null; const [a, b, c, d] = HAUS.get(haus)!; const X = Math.max(a + 0.501, Math.min(c - 0.501, x)), N = Math.max(b + 0.501, Math.min(d - 0.501, n)); return l.find(({ r }) => X >= r[0] && X <= r[2] && N >= r[1] && N <= r[3]) ?? null; }
/** Wandstuecke zwischen den Tueren und der Sturz darueber: [von, bis, unten, oben]. */
export function stuecke(w: Trennwand): [number, number, number, number][] { const o: [number, number, number, number][] = []; let s = w.von; for (const t of [...w.tueren].sort((a, b) => a.m - b.m)) { const a = t.m - TUER_BREITE / 2, b = t.m + TUER_BREITE / 2; if (a > s) o.push([s, a, 0, 3.5]); o.push([a, b, TUER_HOEHE, 3.5]); s = b; } if (s < w.bis) o.push([s, w.bis, 0, 3.5]); return o; }
export interface Innen { b: Box; art: 'trenn' | 'moebel'; name: string; ebene: number }
export function innenKoerper(): Innen[] {
  const o: Innen[] = [], q = (r: Rect, y: number, h: number, mat: Mat) => box((r[0] + r[2]) / 2, y, -(r[1] + r[3]) / 2, r[2] - r[0], h, r[3] - r[1], mat), D = WAND_DICKE / 2;
  for (const p of PLAENE) { for (const w of p.waende) for (const [a, b, u, h] of stuecke(w)) o.push({ art: 'trenn', name: p.haus, ebene: w.e, b: q(w.achse === 'x' ? [w.c - D, a, w.c + D, b] : [a, w.c - D, b, w.c + D], w.e * 4 + u, h - u, 'wood') });
    for (const r of p.raeume) for (const [m, x, n, y, g, , s = 1] of r.dinge) { const k = KOERPER[m.split(':')[0]!]; if (!k || y > 0.3) continue; const f = (g * Math.PI) / 180, c = Math.abs(Math.cos(f)), z = Math.abs(Math.sin(f)), w = (k[0] * c + k[1] * z) * s, t = (k[0] * z + k[1] * c) * s, v = (k[3] ?? 0) * s, X = x + Math.sin(f) * v, N = n - Math.cos(f) * v; o.push({ art: 'moebel', name: `${p.haus}/${r.id}/${m}`, ebene: r.e, b: q([X - w / 2, N - t / 2, X + w / 2, N + t / 2], r.e * 4 + y, k[2] * s, 'wood') }); } }
  return o;
}
