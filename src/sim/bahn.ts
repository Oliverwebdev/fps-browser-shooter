import { type Bild, type Folge, type Griff, anfang, fahrTicks, pendel, portale, schritt } from '../data/stadt/fahrt';
import { type Box, type V3, box } from './core';
import type { Raster } from './raster';
/** Der Pendelzug zwischen West- und Ostschalter. Ablauf und Masse: GPT (fahrt.ts). Hier werden daraus Koerper, die wirklich fahren. */
export const WAGEN = { l: pendel.wagen[0], b: pendel.wagen[1], h: pendel.wagen[2], n: pendel.linie[0][1], y: -4 };
const S = WAGEN.n - WAGEN.b / 2, N = WAGEN.n + WAGEN.b / 2, H = WAGEN.l / 2, Y = WAGEN.y;
const Q = (a: number, s: number, b: number, n: number, y: number, h: number, mat: Box['mat']) => box((a + b) / 2, y, -(s + n) / 2, b - a, h, n - s, mat);
/** Ticks zum Oeffnen und Schliessen, Ueberlappung der Fluegel */ const ZU = 36, LIPPE = 0.02;
export class Bahn {
  z = anfang(); x: number = pendel.linie[0][0]; vor: number = this.x; /** 0 zu, 1 offen, fuer das Bild */ tuer = 0; offen = false; griff: Griff | null = null; seitErster = -1;
  /** Aufbau: unten Blech, oben Glas. Bank an der Nordwand. */
  private rumpf: Box[] = [Q(-H, N - 0.1, H, N, Y, 1, 'metal'), Q(-H, N - 0.1, H, N, Y + 1, 2, 'glass'), Q(-H, S, -H + 0.1, N, Y, 3, 'metal'), Q(H - 0.1, S, H, N, Y, 3, 'metal'), Q(-H, S, H, N, Y + 2.7, 0.3, 'metal'), Q(-3.6, N - 0.6, 3.6, N - 0.1, Y, 0.48, 'wood'), ...([[-H, -4], [-2, 2], [4, H]] as const).flatMap(([a, b]) => [Q(a, S, b, S + 0.1, Y, 1, 'metal'), Q(a, S, b, S + 0.1, Y + 1, 1.8, 'glass')]), Q(-H, S, H, S + 0.1, Y + 2.5, 0.3, 'metal')];
  /** Zwei Fluegel je Tuer, mit Gummilippe in der Mitte. Sie fahren im Koerper genau wie im Bild. */ private blatt = pendel.tueren.flatMap((d) => [{ b: Q(d - 1, S, d + LIPPE, S + 0.1, Y, 2.5, 'glass'), r: -1 }, { b: Q(d - LIPPE, S, d + 1, S + 0.1, Y, 2.5, 'glass'), r: 1 }]); private weg = 0;
  /** Glastueren am Bahnsteig, je Halt zwei. */ readonly glas = portale.flatMap((p) => { const m = (p.glas[0] + p.glas[2]) / 2; return [{ halt: p.halt, r: -1, weg: 0, b: Q(p.glas[0], p.glas[1], m + LIPPE, p.glas[3], Y, 2.5, 'glass') }, { halt: p.halt, r: 1, weg: 0, b: Q(m - LIPPE, p.glas[1], p.glas[2], p.glas[3], Y, 2.5, 'glass') }]; });
  constructor() { for (const b of [...this.rumpf, ...this.blatt.map((q) => q.b)]) { b.min.x += this.x; b.max.x += this.x; } }
  /** Was gerade im Weg steht. */ koerper(): Box[] { return [...this.rumpf, ...this.blatt.map((q) => q.b), ...this.glas.map((g) => g.b)]; }
  /** Wie weit die Fluegel zur Seite stehen, in Metern. Bild und Koerper lesen dieselbe Zahl. */ get spalt() { return this.tuer * this.tuer * (3 - 2 * this.tuer) * 0.94; }
  /** Fluegel an ihren Platz schieben. */ fluegel(r?: Raster) { const s = this.spalt, zieh = (b: Box, d: number) => { if (!d) return; r?.remove(b); b.min.x += d; b.max.x += d; r?.add(b); }; for (const q of this.blatt) zieh(q.b, q.r * (s - this.weg)); this.weg = s; for (const g of this.glas) { const z = g.halt === this.z.von ? s : 0; zieh(g.b, g.r * (z - g.weg)); g.weg = z; } }
  get faehrt() { return this.z.phase === 'fahrt' || this.z.phase === 'holen' || this.z.phase === 'ersteFahrt'; }
  drin(p: V3, m = 0) { return Math.abs(p.x - this.x) < H - m && -p.z > S + m && -p.z < N - m && p.y < -2.5; }
  blockiert(l: readonly { pos: V3 }[]): readonly [boolean, boolean] { const p = portale.filter((q) => q.halt === this.z.von).map((q) => l.some(({ pos }) => pos.y < -2.5 && pos.x > q.sensor[0] && pos.x < q.sensor[2] && -pos.z > q.sensor[1] && -pos.z < q.sensor[3])); return [p[0]!, p[1]!]; }
  /** Ein Tick. Liefert GPTs Folge und wie weit der Wagen gerollt ist. Er faehrt weich an und haelt weich. */
  schritt(b: Omit<Bild, 'aktion'>, waffe?: { instanz: string; up: boolean }): Folge & { dx: number; tuerWechsel: boolean } {
    const g = this.griff; this.griff = null; const f = schritt(this.z, { ...b, ...(g ? { aktion: { griff: g, id: 'ich', ...(waffe ? { waffe } : {}) } } : {}) }); this.z = f.zustand; this.vor = this.x;
    const i = this.z.von === 'zugW' ? 0 : 1, a = pendel.linie[i]![0], c = pendel.linie[1 - i]![0], /* Erst schliessen, dann rollen */ k = this.faehrt ? Math.max(0, (fahrTicks - this.z.rest - ZU) / (fahrTicks - ZU)) : 0; this.x = a + (c - a) * k * k * (3 - 2 * k); if (this.z.seitAnkunft !== null) this.seitErster++;
    const auf = !this.faehrt && this.z.seitAnkunft !== null, war = this.tuer, klemmt = this.faehrt && this.tuer > 0 && (b.blockiert[0] || b.blockiert[1]); if (klemmt && this.z.rest < fahrTicks) { /* Jemand steht in der Tuer: sie geht wieder auf und der Wagen wartet */ this.z = { ...this.z, rest: Math.min(fahrTicks, this.z.rest + 2) }; this.tuer = Math.min(1, this.tuer + 1 / ZU); } else this.tuer = Math.max(0, Math.min(1, this.tuer + (auf ? 1 : -1) / ZU)); this.offen = auf; const breit = (t: number) => t > 0.8, w = breit(war) !== breit(this.tuer); return { ...f, dx: this.x - this.vor, tuerWechsel: w };
  }
  /** Koerper mitnehmen: im Raster umhaengen, damit Schuss und Stoss den fahrenden Wagen treffen. */
  rollen(dx: number, r: Raster) { for (const b of [...this.rumpf, ...this.blatt.map((q) => q.b)]) { r.remove(b); b.min.x += dx; b.max.x += dx; r.add(b); } }
}
