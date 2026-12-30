import type { Box } from './core';
import { rayWorld, v3 } from './core';
import type { FlowField, Undead } from './horde';
import type { Ereignis } from './schwarm';
/** Uebersetzt das laufende Spiel in das, was lebende Zeugen wirklich sehen und hoeren. Regeln: GPT, docs/vision-2.md und schwarm.ts. Hier steht kein Wissen, das ein Toter nicht haben kann. */
export type Rechteck = readonly [x0: number, n0: number, x1: number, n1: number]; // Karte: x Ost, n Nord
export interface Knoten { id: string; /** Hier steht man an der Gabelung. */ feld: Rechteck; /** Wer aus dem Feld in eines dieser Rechtecke tritt, hat den Ausgang gewaehlt. */ ausgaenge: readonly { id: string; feld: Rechteck }[]; /** Laengeres Verweilen zaehlt nur hier. */ standzone?: Rechteck }
export const drin = (r: Rechteck, x: number, z: number) => x >= r[0] && x <= r[2] && -z >= r[1] && -z <= r[3];
const mitte = (r: Rechteck) => ({ x: (r[0] + r[2]) / 2, z: -(r[1] + r[3]) / 2 });
/** Eindeutig je Leben, Figuren werden wiederverwendet. */
export const zeuge = (u: Undead) => u.id * 65536 + u.gen;
/** Freie Sicht vom Kopf des Toten zu Kopf oder Rumpf des Spielers. */
export function sieht(u: Undead, p: { x: number; y: number; z: number }, eye: number, wand: Box[]): { meter: number; winkelGrad: number } | null {
  const dx = p.x - u.pos.x, dz = p.z - u.pos.z, meter = Math.hypot(dx, dz); if (meter > 12) return null; let a = Math.atan2(-dx, -dz) - u.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); const winkelGrad = (a * 180) / Math.PI; if (Math.abs(winkelGrad) > 70) return null;
  const o = v3(u.pos.x, u.pos.y + (u.lying > 0.5 ? 0.3 : 1.55 * u.size), u.pos.z); for (const h of [eye, eye * 0.6]) { const y = p.y + h - o.y, l = Math.hypot(dx, y, dz) || 1e-3, w = rayWorld(wand, o, v3(dx / l, y / l, dz / l), l); if (!w || w.t >= l - 0.02) return { meter, winkelGrad }; } return null;
}
export interface Lage { x: number; y: number; z: number; eye: number; /** Ein hoerbarer Nachladeklick in diesem Schritt. */ klick: boolean }
export class Beobachter {
  private war: string | null = null;
  constructor(private knoten: readonly Knoten[], private spieler = 1) {}
  reset() { this.war = null; }
  /** Einmal je Simulationsschritt. feld ist das Wegfeld zum Spieler: seine Laenge ist der freie Schallweg. */
  step(p: Lage, tote: readonly Undead[], wand: Box[], feld: FlowField): Ereignis[] {
    const out: Ereignis[] = [], S = this.spieler, k = this.knoten.find((q) => drin(q.feld, p.x, p.z)), vor = this.war ? this.knoten.find((q) => q.id === this.war)! : null; this.war = k?.id ?? null;
    /* Verlassen: Der Schritt ueber die Schwelle gehoert noch zur alten Gabelung */ const raus = vor && vor !== k ? vor.ausgaenge.find((a) => drin(a.feld, p.x, p.z)) : undefined, hier = raus ? vor : k; if (vor && k && vor !== k && !raus) this.war = k.id;
    for (const q of this.knoten) { const m = mitte(q.feld); out.push({ art: 'abstand', spieler: S, knoten: q.id, meter: Math.hypot(p.x - m.x, p.z - m.z) }); }
    if (hier) for (const u of tote) { if (!u.alive || u.led || u.role === 'pruefkoerper') continue; const s = sieht(u, p, p.eye, wand); if (s) out.push({ art: 'sicht', spieler: S, knoten: hier.id, zeuge: zeuge(u), ...s, ...(raus ? { ausgang: raus.id } : {}), standzone: !!hier.standzone && drin(hier.standzone, p.x, p.z) }); }
    if (p.klick && k) for (const u of tote) { if (!u.alive || u.led || u.role === 'pruefkoerper') continue; const d = feld.dist[feld.idx(u.pos.x, u.pos.z)]!; if (d !== 65535 && d * feld.cell <= 7) out.push({ art: 'nachladen', spieler: S, knoten: k.id, zeuge: zeuge(u), schallweg: d * feld.cell }); }
    return out;
  }
}
