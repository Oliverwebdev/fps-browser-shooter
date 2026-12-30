import type { Box } from './core';
import { rayWorld, v3 } from './core';
import type { Knoten, Schnitt } from '../data/maps/schwarm1';
import { type FlowField, type Undead, wegLaenge } from './horde';
import type { Ereignis } from './schwarm';
/** Uebersetzt das laufende Spiel in das, was lebende Zeugen wirklich sehen und hoeren. Regeln: GPT, docs/schwarm-anschluss.md. Hier steht kein Wissen, das ein Toter nicht haben kann. */
/** Eindeutig je Leben, Figuren werden wiederverwendet. */
export const zeuge = (u: Undead) => u.id * 65536 + u.gen;
type P3 = { x: number; y: number; z: number };
/** Augen des Toten: stehend, taumelnd, kriechend. */
const augen = (u: Undead) => v3(u.pos.x, u.pos.y + (u.lying > 0.5 ? 0.3 : 1.55 * u.size), u.pos.z);
/** Freie Linie zu Kopf oder Rumpf des Spielers. */
export function frei(u: Undead, p: P3, eye: number, wand: Box[]): boolean { const o = augen(u), dx = p.x - o.x, dz = p.z - o.z; for (const h of [eye, eye * 0.6]) { const y = p.y + h - o.y, l = Math.hypot(dx, y, dz) || 1e-3, w = rayWorld(wand, o, v3(dx / l, y / l, dz / l), l); if (!w || w.t >= l - 0.02) return true; } return false; }
export function sieht(u: Undead, p: P3, eye: number, wand: Box[]): { meter: number; winkelGrad: number } | null {
  const dx = p.x - u.pos.x, dz = p.z - u.pos.z, meter = Math.hypot(dx, dz); if (meter > 12) return null; let a = Math.atan2(-dx, -dz) - u.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); const winkelGrad = (a * 180) / Math.PI; return Math.abs(winkelGrad) <= 70 && frei(u, p, eye, wand) ? { meter, winkelGrad } : null;
}
export interface Lage extends P3 { eye: number; /** Erstes mechanisches Ladegeraeusch eines Vorgangs. */ klick: boolean; /** Vom Tor geschoben: kein eigener Weg. */ geschoben?: boolean }
const wach = (u: Undead) => u.alive && !u.led && u.role !== 'pruefkoerper';
export class Beobachter {
  private vor: { x: number; n: number } | null = null; private scharf = new Set<string>();
  constructor(private knoten: readonly Knoten[], private spieler = 1) {}
  reset() { this.vor = null; this.scharf.clear(); }
  at(x: number, n: number) { return this.knoten.find((q) => x >= q.feld[0] && x <= q.feld[2] && n >= q.feld[1] && n < q.feld[3]) ?? null; }
  /** Einmal je Simulationsschritt. feld ist das Wegfeld zum Spieler: seine Laenge ist der freie Schallweg. */
  step(p: Lage, tote: readonly Undead[], wand: Box[], feld: FlowField): Ereignis[] {
    const out: Ereignis[] = [], sp = this.spieler, x = p.x, n = -p.z, v = this.vor ?? { x, n }, ruck = Math.hypot(x - v.x, n - v.n) > 0.35 || !!p.geschoben; this.vor = { x, n }; let raus: { k: Knoten; s: Schnitt } | null = null;
    for (const k of this.knoten) for (const s of k.schnitte) { const id = k.id + s.id, jetzt = ((s.achse === 'n' ? n : x) - s.wert) * s.sinn, war = ((s.achse === 'n' ? v.n : v.x) - s.wert) * s.sinn; if (war < 0 && jetzt >= 0 && this.scharf.has(id)) { const t = war / (war - jetzt), q = s.achse === 'n' ? v.x + (x - v.x) * t : v.n + (n - v.n) * t; if (q >= s.spur[0] && q < s.spur[1]) { if (!ruck) raus = { k, s }; this.scharf.delete(id); } } else if (jetzt <= -0.3) this.scharf.add(id); }
    const k = raus?.k ?? this.at(x, n), seher: { u: Undead; meter: number; winkelGrad: number }[] = []; for (const u of tote) { if (!wach(u)) continue; const s = sieht(u, p, p.eye, wand); if (s) seher.push({ u, ...s }); }
    if (seher.length) for (const q of this.knoten) { const meter = Math.hypot(x - q.k[0], n - q.k[1]); if (meter >= 4) out.push({ art: 'abstand', spieler: sp, knoten: q.id, meter }); }
    if (k) { const standzone = Math.abs(x - k.k[0]) <= 0.85 && Math.abs(n - k.k[1]) <= 0.55; for (const { u, meter, winkelGrad } of seher) out.push({ art: 'sicht', spieler: sp, knoten: k.id, zeuge: zeuge(u), meter, winkelGrad, ...(raus ? { ausgang: raus.s.id } : {}), standzone });
      if (p.klick) for (const u of tote) { if (!wach(u)) continue; const luft = Math.hypot(u.pos.x - x, u.pos.z - p.z); if (luft > 7) continue; const d = frei(u, p, p.eye, wand) ? luft : wegLaenge(feld, u.pos.x, u.pos.z, 8); if (d <= 7) out.push({ art: 'nachladen', spieler: sp, knoten: k.id, zeuge: zeuge(u), schallweg: d }); } }
    return out;
  }
}
