import { type Box, DT } from './core';
import { type P2, type Rolle, rollen } from '../data/maps/schwarm1';
import { frei, zeuge } from './beobachtung';
import { FlowField, type Undead } from './horde';
import type { Ereignis, Option, Plan } from './schwarm';
/** Fuehrt einen bestellten Plan mit echten, bereits eingelaufenen Koerpern aus. Regeln: GPT, docs/schwarm-anschluss.md. Kennt den Spielerort nur fuer Sicherheitsabstand und Begegnung, nie fuer die Wegwahl. */
export type EinsatzMeldung = { type: 'zunge' | 'einsatz' | 'posten' | 'verworfen' | 'einsatzEnde'; x?: number; z?: number; grund?: string };
interface Kraft { u: Undead; id: number; rolle: Rolle; i: number; hp: number; warte: number; da: boolean }
const RADIUS = 0.3, WARTEN = 6, WARNUNG = 60; /** Sekunden bis zum Verwerfen ohne Team. GPT gab 15 vor, damit starteten nur 5 von 24 Probepartien, mit 25 waren es 13. Vorlaeufig, bis GPT entscheidet. Veraenderlich nur fuer Messungen. */ export const FRIST = { s: 25 };
export class Einsatz {
  stand: 'bestellt' | 'warnung' | 'laeuft' | 'aus' = 'bestellt'; team: Kraft[] = []; t = 0; /** Fuer die Auswertung. */ log = { jaeger: 0, flanke: 0, grund: '' }; private warnT = 0; private rollen: Rolle[]; private fertig = 0;
  constructor(readonly plan: Plan, readonly option: Option, private netz: Wegnetz) { this.rollen = rollen(option); }
  private strecke(u: Undead, r: Rolle, von = 0): { erst: number; ganz: number } { let ganz = this.netz.weg(r.punkte[von]!, u.pos.x, u.pos.z); const erst = ganz; for (let i = von + 1; i < r.punkte.length; i++) ganz += this.netz.weg(r.punkte[i]!, r.punkte[i - 1]![0], -r.punkte[i - 1]![1]); return { erst, ganz }; }
  /** Wer schon auf der Gegenspur ist, steigt dort ein, wo er steht. */
  private einstieg(u: Undead, r: Rolle) { const s = r.spur; return s && Math.abs(u.pos.x - s.x) < 0.8 && -u.pos.z > s.n0 && -u.pos.z < s.n1 ? 1 : 0; }
  /** Alle Pflichtstrecken in 10 s, Warteposten in 6 s, nie durch ein geschlossen gedachtes Tor. */ private schafft(u: Undead, r: Rolle, von: number) { const { erst, ganz } = this.strecke(u, r, von), v = Math.max(0.1, u.speed); return Number.isFinite(ganz) && ganz / v <= 10 && !(r.punkte.length === 1 && erst / v > WARTEN); }
  private tauglich(u: Undead) { return u.alive && u.role === 'laeufer' && !u.led && u.land <= 0 && u.lying === 0 && u.down < 0 && u.gib === 0 && !u.goal && !u.auftrag && u.atkT < 0 && u.stag <= 0; }
  /** Fruehestes vollstaendiges Team, kleinste Summe der Laufzeiten, Gleichstand nach Rolle und Nummer. */
  private waehle(l: readonly Undead[]): Kraft[] | null {
    const c = l.filter((u) => this.tauglich(u)).sort((a, b) => zeuge(a) - zeuge(b)); if (c.length < this.rollen.length) return null; const kosten = this.rollen.map((r) => c.map((u) => { if (r.jaeger) return 0; const i = this.einstieg(u, r); return this.schafft(u, r, i) ? this.strecke(u, r, i).erst / Math.max(0.1, u.speed) : Infinity; }));
    let best = Infinity, wahl: number[] | null = null; const probe = (i: number, sum: number, w: number[]) => { if (sum >= best) return; if (i === this.rollen.length) { best = sum; wahl = [...w]; return; } for (let j = 0; j < c.length; j++) if (!w.includes(j) && Number.isFinite(kosten[i]![j]!)) { w.push(j); probe(i + 1, sum + kosten[i]![j]!, w); w.pop(); } }; probe(0, 0, []);
    const W = wahl as number[] | null; return W && W.map((j, i) => { const u = c[j]!, r = this.rollen[i]!; return { u, id: zeuge(u), rolle: { ...r, punkte: [...r.punkte] }, i: r.jaeger ? 0 : this.einstieg(u, r), hp: u.hp, warte: 0, da: false }; });
  }
  private lass(k: Kraft) { k.u.auftrag = false; k.u.hold = false; k.u.look = null; k.u.goal = null; }
  private aus(grund: string, meldung: EinsatzMeldung['type'], out: EinsatzMeldung[]) { for (const k of this.team) if (zeuge(k.u) === k.id) this.lass(k); this.team = []; this.stand = 'aus'; this.log.grund = grund; out.push({ type: meldung, grund }); }
  abbruch(grund: string, out: EinsatzMeldung[]) { if (this.stand !== 'aus') this.aus(grund, 'verworfen', out); }
  /** Ereignisse fuer den Schwarm in diesem Schritt. aktiv: seine laufenden Zuteilungen vom letzten Schritt. */
  step(l: readonly Undead[], p: { x: number; y: number; z: number; eye: number; spieler: number }, wand: Box[], aktiv: readonly number[], out: EinsatzMeldung[]): Ereignis[] {
    const ev: Ereignis[] = [], D = (u: Undead) => Math.hypot(u.pos.x - p.x, u.pos.z - p.z); if (this.stand === 'aus') return ev; this.t += DT;
    if (this.stand === 'bestellt') { if (this.t > FRIST.s) { this.aus('kein Team', 'verworfen', out); return [{ art: 'sperre' }]; } const T = this.waehle(l); /* Sicherheitsabstand ist nur ein Veto, nie ein Grund fuer ein anderes Team */ if (T && T.every((k) => D(k.u) >= 3.5)) { this.team = T; this.stand = 'warnung'; this.warnT = 0; const e = T.find((k) => !k.rolle.jaeger)!; out.push({ type: 'zunge', x: e.u.pos.x, z: e.u.pos.z }); } return ev; }
    if (this.stand === 'warnung') { const weg = this.team.find((k) => zeuge(k.u) !== k.id || !k.u.alive || k.u.hp < k.hp || k.u.down >= 0 || D(k.u) < 2); if (weg) { this.aus('Warnung gestoert', 'verworfen', out); return [{ art: 'sperre' }]; } if (++this.warnT < WARNUNG) return ev; /* Eine Sekunde ist vergangen: Einstieg und Wege aus der jetzigen Position neu bestimmen (GPT) */ for (const k of this.team) if (!k.rolle.jaeger) { k.i = this.einstieg(k.u, k.rolle); if (!this.schafft(k.u, k.rolle, k.i)) { this.aus('Weg nach Warnung versperrt', 'verworfen', out); return [{ art: 'sperre' }]; } } this.stand = 'laeuft'; this.t = 0; for (const k of this.team) if (!k.rolle.jaeger) k.u.auftrag = true; ev.push({ art: 'start', laeufer: this.team.map((k) => k.id) }); out.push({ type: 'einsatz' }); return ev; }
    /* Der Schwarm fuehrt die Zuteilung. Was er loest, jagt wieder normal */ if (!aktiv.length) { this.aus('beendet', 'einsatzEnde', out); return ev; }
    for (const k of this.team) { if (!aktiv.includes(k.id) || zeuge(k.u) !== k.id) { if (zeuge(k.u) === k.id && k.u.auftrag) this.lass(k); continue; } const u = k.u; if (!u.alive) continue; const d = D(u), nah = d <= 1.5 && frei(u, p, p.eye, wand);
      if (nah) { if (k.rolle.jaeger) this.log.jaeger++; else { this.log.flanke++; ev.push({ art: 'kontakt', zeuge: k.id, spieler: p.spieler, meter: d, freieSicht: true }); } } if (nah || u.hp < k.hp || u.down >= 0) { ev.push({ art: 'ausstieg', zeuge: k.id }); this.lass(k); continue; } if (k.rolle.jaeger) continue;
      const ziel = k.rolle.punkte[k.i]; if (!ziel) continue; const e = Math.hypot(u.pos.x - ziel[0], u.pos.z + ziel[1]); if (k.da) { k.warte += DT; if (k.warte >= WARTEN) { ev.push({ art: 'ausstieg', zeuge: k.id }); this.lass(k); } continue; }
      if (e <= RADIUS) { /* Gegenlauf: die beiden letzten Plaetze nach Ankunft vergeben */ if (k.rolle.spur && k.i === k.rolle.punkte.length - 2) { const Z = this.rollen.filter((r) => r.spur).map((r) => r.punkte[r.punkte.length - 1]!); k.rolle.punkte[k.rolle.punkte.length - 1] = Z[Math.min(1, this.fertig++)]!; } if (k.i < k.rolle.punkte.length - 1) k.i++; else { k.da = true; u.hold = true; u.goal = null; const q = this.plan.akte.ausgang, kn = q === 'S' || q === 'N' ? (ziel[0] > 10 ? 1 : -1) : 0; u.look = kn ? (kn > 0 ? -Math.PI / 2 : Math.PI / 2) : this.netz.d(this.option.knoten) > 0 ? Math.PI : 0; out.push({ type: 'posten', x: u.pos.x, z: u.pos.z }); continue; } }
      const f = this.netz.feld(k.rolle.punkte[k.i]!); if (f.dist[f.idx(u.pos.x, u.pos.z)] === 65535) { this.aus('Weg versperrt', 'verworfen', out); return [{ art: 'sperre' }]; } u.goal = f; u.goalT = 1; }
    return ev;
  }
}
/** Eigene Wegfelder je Pflichtpunkt. Beide Tore gelten immer als zu: keine Taktik durch die Druckkammer. */
export class Wegnetz {
  private felder = new Map<string, FlowField>(); constructor(private neu: () => FlowField, readonly d: (knoten: string) => number) {} leeren() { this.felder.clear(); }
  feld(p: P2) { const k = p.join(); let f = this.felder.get(k); if (!f) { f = this.neu(); f.update(p[0], -p[1]); this.felder.set(k, f); } return f; }
  /** Meter bis zum Punkt. Treppenweg des Rasters auf die echte Strecke zurueckgerechnet. */
  weg(p: P2, x: number, z: number) { const f = this.feld(p), d = f.dist[f.idx(x, z)]!; if (d === 65535) return Infinity; const o = { x: 0, z: 0 }; let X = x, Z = z, m = 0; for (let i = 0; i < 200; i++) { const r = Math.hypot(X - p[0], Z + p[1]); if (r < 0.3) return m + r; f.dir(X, Z, o); if (!o.x && !o.z) return m + r; X += o.x * 0.25; Z += o.z * 0.25; m += 0.25; } return m; }
}
