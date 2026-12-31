import { type Fund, type Fundstand, type Ereignis, auffindbar, ausloeser, funde, raetsel } from '../data/stadt/funde';
import { hoeheVon } from '../data/stadt/fahlsteg';
import { type V3, v3 } from './core';
export type RaetselId = keyof typeof raetsel; const istRaetsel = (id: string): id is RaetselId => id in raetsel;
/** GPT: hoechstens 3,5 m vom Auge, freie Sicht, der kleinste Winkel gewinnt. */ export const WEITE = 3.5, WINKEL = Math.cos(0.24);
export interface Stelle { f: Fund; p: V3 }
/** Gemessene Auflage, wo Plan und Modell auseinandergehen (GPTs Pruefung). */ const LAGE: Record<string, number> = { E07: 0.52, G13: 1.77 };
export const STELLEN: readonly Stelle[] = funde.map((f) => ({ f, p: v3(f.x, hoeheVon(f.etage) + (LAGE[f.id] ?? f.hoehe), -f.n) }));
/** Was heute ueberhaupt erreichbar ist. Funde, deren Handlung noch fehlt (Zugfahrt, Spind), zaehlen nicht mit. */
export const ERREICHBAR: ReadonlySet<string> = (() => { const s = new Set<string>(); for (let neu = true; neu; ) { neu = false; for (const f of funde) { if (s.has(f.id) || ausloeser[f.id]) continue; const b = f.bedingung; if (typeof b === 'object' && 'nachFund' in b && !s.has(b.nachFund)) continue; s.add(f.id); neu = true; } } return s; })();
export type FundMeldung = { art: 'fund'; f: Fund; marken: number } | { art: 'frage'; f: Fund } | { art: 'schritt'; f: Fund } | { art: 'falsch'; f: Fund; hinweis: boolean };
/** Tagebuch der Partie: was gesehen wurde, welches Raetsel gerade offen ist. */
export class FundBuch {
  gefunden = new Set<string>(); reihe: string[] = []; ereignisse = new Set<Ereignis>(); offen: { f: Fund; id: RaetselId; eingabe: number[] } | null = null; ziel: Fund | null = null; private fehl = new Map<string, number>(); private wahl = -1;
  stand(strom: boolean, schicht: number): Fundstand { return { strom, abgeschlosseneSchicht: schicht, gefunden: this.gefunden, ereignisse: this.ereignisse }; }
  /** Fund, den der Spieler gerade ansieht. */
  blick(auge: V3, d: V3, s: Fundstand, frei: (p: V3) => boolean): Fund | null { let best = WINKEL, r: Stelle | null = null; for (const q of STELLEN) { const x = q.p.x - auge.x, y = q.p.y - auge.y, z = q.p.z - auge.z, l = Math.hypot(x, y, z); if (l > WEITE || l < 0.05) continue; const c = (x * d.x + y * d.y + z * d.z) / l; if (c <= best || !auffindbar(q.f, s) || !frei(q.p)) continue; best = c; r = q; } return r?.f ?? null; }
  /** Klaenge, die von selbst auf sich aufmerksam machen. */
  toene(p: V3, s: Fundstand, weit = 11) { return STELLEN.filter((q) => (q.f.art === 'Klang' || q.f.art === 'Tonband') && Math.abs(q.p.y - 1.2 - p.y) < 2.5 && Math.hypot(q.p.x - p.x, q.p.z - p.z) < weit && auffindbar(q.f, s)); }
  waehle(i: number) { if (this.offen) this.wahl = i; }
  schritt(auge: V3, d: V3, druck: boolean, s: Fundstand, frei: (p: V3) => boolean): FundMeldung | null {
    const o = this.offen; if (o) { const q = STELLEN.find((e) => e.f === o.f)!.p, l = Math.hypot(q.x - auge.x, q.y - auge.y, q.z - auge.z), c = ((q.x - auge.x) * d.x + (q.y - auge.y) * d.y + (q.z - auge.z) * d.z) / (l || 1); if (l > WEITE + 0.5 || c < 0.7 || !frei(q)) { this.offen = this.ziel = null; this.wahl = -1; return null; } this.ziel = o.f; const R = raetsel[o.id], w = this.wahl; this.wahl = -1; if (w < 0 || w >= R.optionen.length) { if (druck) this.offen = null; return null; } const folge = R.folge as readonly number[]; if (folge[o.eingabe.length] !== w) { o.eingabe = []; const n = (this.fehl.get(o.id) ?? 0) + 1; this.fehl.set(o.id, n); return { art: 'falsch', f: o.f, hinweis: n >= 3 }; } o.eingabe.push(w); if (o.eingabe.length < folge.length) return { art: 'schritt', f: o.f }; this.offen = null; return this.nimm(o.f); }
    const f = (this.ziel = this.blick(auge, d, s, frei)); if (!f || !druck) return null; if (istRaetsel(f.id)) { this.offen = { f, id: f.id, eingabe: [] }; return { art: 'frage', f }; } return this.nimm(f);
  }
  private nimm(f: Fund): FundMeldung { this.gefunden.add(f.id); this.reihe.push(f.id); this.ziel = null; return { art: 'fund', f, marken: f.belohnung.marken }; }
}
