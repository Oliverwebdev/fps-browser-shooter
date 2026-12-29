import { DT, Rng, type V3, approach, rayBox, v3 } from './core';
import type { Hittable, SimEvent } from './player';
import type { Zone } from '../data/weapons';
import { RANGE_TARGETS, type TargetDef } from '../data/range';

const Z: { zone: Zone; x: number; y0: number; y1: number }[] = [
  { zone: 'head', x: 0.13, y0: 1.5, y1: 1.79 }, { zone: 'torso', x: 0.25, y0: 0.82, y1: 1.47 }, { zone: 'limb', x: 0.19, y0: 0.1, y1: 0.82 },
];
export class Target implements Hittable {
  pos: V3; hp = 100; up = 0; want = 0; wobble = 0; idle = 0; private t = 0;
  constructor(public id: number, public def: TargetDef) { this.pos = v3(def.x, 0, def.z); if (def.start) { this.want = this.up = 1; } }
  get alive() { return this.want === 1 && this.up > 0.75; }
  ray(o: V3, d: V3, maxT: number) {
    if (this.def.start) { const t = rayBox(o, d, v3(this.pos.x - 0.34, 1.15, this.pos.z - 0.04), v3(this.pos.x + 0.34, 1.83, this.pos.z + 0.04), maxT); return t < 0 ? null : { t, zone: 'torso' as Zone }; }
    let best: { t: number; zone: Zone } | null = null;
    for (const z of Z) {
      const t = rayBox(o, d, v3(this.pos.x - z.x, z.y0, this.pos.z - 0.03), v3(this.pos.x + z.x, z.y1, this.pos.z + 0.03), best?.t ?? maxT);
      if (t >= 0) best = { t, zone: z.zone };
    }
    return best;
  }
  damage(a: number) {
    this.wobble = 1; this.idle = 0;
    if (this.def.start) return false;
    this.hp -= a;
    if (this.hp <= 0) { this.want = 0; this.idle = 0; return true; }
    return false;
  }
  raise() { this.hp = 100; this.want = 1; this.idle = 0; }
  step() {
    this.idle += DT; this.wobble = Math.max(0, this.wobble - DT * 3.2);
    this.up = approach(this.up, this.want, DT * (this.want ? 5 : 7));
    if (this.want && this.idle > 2.5) this.hp = 100;
    if (this.def.rail && this.up > 0.5) { this.t += DT; const p = this.def.rail, s = this.def.speed!, q = (this.t * s) % (p * 2); this.pos.x = this.def.x - p / 2 + (q < p ? q : 2 * p - q); }
  }
}
export interface DrillResult { time: number; shots: number; hits: number; heads: number; kills: number; grade: 0 | 1 | 2 | 3; score: number }
export const DRILL_COUNT = 20;

/** Freies Schiessen und die Eignungspruefung: 20 Pruefkoerper, Zeit laeuft ab dem ersten. */
export class Range {
  targets = RANGE_TARGETS.map((d, i) => new Target(i, d));
  mode: 'free' | 'countdown' | 'drill' = 'free';
  t = 0; kills = 0; hits = 0; heads = 0; shots = 0; spawned = 0; result: DrillResult | null = null; resultT = 0;
  private last = -1; private gap = 0;
  constructor(public rng: Rng) { for (const t of this.targets) { t.raise(); t.up = 1; } }
  startDrill() { this.mode = 'countdown'; this.t = 0; this.kills = this.hits = this.heads = this.shots = this.spawned = 0; this.result = null; for (const t of this.targets) if (!t.def.start) t.want = 0; }
  step(ev: SimEvent[]): 'start' | 'go' | 'done' | null {
    let sig: 'start' | 'go' | 'done' | null = null;
    for (const e of ev) {
      if (e.type === 'shot' && this.mode === 'drill') this.shots++;
      if (e.type !== 'hit') continue;
      if (this.targets[e.target]!.def.start) { if (this.mode === 'free') { this.startDrill(); sig = 'start'; } continue; }
      if (this.mode === 'drill') { this.hits++; if (e.zone === 'head') this.heads++; if (e.kill) { this.kills++; this.gap = 0.18; } }
    }
    for (const t of this.targets) t.step();
    this.t += DT; this.resultT += DT;
    if (this.mode === 'free') { for (const t of this.targets) if (!t.def.start && !t.want && t.idle > 1.6) t.raise(); }
    else if (this.mode === 'countdown') { if (this.t >= 2.4) { this.mode = 'drill'; this.t = 0; this.gap = 0; sig = 'go'; } }
    else {
      this.gap -= DT;
      const up = this.targets.filter((t) => !t.def.start && t.want).length;
      const maxUp = this.spawned > 12 ? 3 : this.spawned > 5 ? 2 : 1;
      if (this.spawned < DRILL_COUNT && up < maxUp && this.gap <= 0) {
        const c = this.targets.filter((t) => !t.def.start && !t.want && t.up < 0.05 && t.id !== this.last && (this.spawned > 4 || t.def.z > -20));
        const t = c[Math.floor(this.rng.next() * c.length)];
        if (t) { t.raise(); this.last = t.id; this.spawned++; this.gap = 0.12; }
      }
      if (this.kills >= DRILL_COUNT) {
        const acc = this.shots ? Math.min(1, this.hits / this.shots) : 0;
        // Punkte: Zeit zaehlt am meisten, Treffer und Kopftreffer verbessern
        const score = Math.round(Math.max(0, 1000 - (this.t - 14) * 18) * (0.6 + 0.4 * acc) + (this.heads / Math.max(1, this.hits)) * 200);
        this.result = { time: this.t, shots: this.shots, hits: this.hits, heads: this.heads, kills: this.kills, score, grade: score > 900 ? 3 : score > 650 ? 2 : score > 350 ? 1 : 0 };
        this.mode = 'free'; this.resultT = 0; sig = 'done';
      }
    }
    return sig;
  }
}
