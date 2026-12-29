import { type Box, DT, type Rng, type V3, clamp, rayBox, v3 } from './core';
import type { Hittable, Player } from './player';
import type { Zone } from '../data/weapons';

/** Laufwege: ein gemeinsames Wegefeld fuer alle statt einer Wegsuche je Untotem. Kosten haengen nur von der Karte ab, nicht von der Hordengroesse. */
export class FlowField {
  /** Gesperrt fuer Koerper, aber im Wegeplan offen: Wer hier durch muesste, stellt sich an. */
  soft: Uint8Array;
  w: number; h: number; solid: Uint8Array; dist: Uint16Array; private queue: Int32Array; private last = -1;
  constructor(boxes: Box[], public x0: number, public z0: number, x1: number, z1: number, public cell = 0.5, r = 0.3) {
    this.w = Math.ceil((x1 - x0) / cell); this.h = Math.ceil((z1 - z0) / cell); const n = this.w * this.h; this.solid = new Uint8Array(n); this.soft = new Uint8Array(n); this.dist = new Uint16Array(n).fill(65535); this.queue = new Int32Array(n);
    for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w; i++) { const x = x0 + (i + 0.5) * cell, z = z0 + (j + 0.5) * cell; if (boxes.some((b) => !b.noCollide && b.min.y < 1.6 && b.max.y > 0.3 && x > b.min.x - r && x < b.max.x + r && z > b.min.z - r && z < b.max.z + r)) this.solid[j * this.w + i] = 1; }
  }
  idx(x: number, z: number) { return clamp(Math.floor((z - this.z0) / this.cell), 0, this.h - 1) * this.w + clamp(Math.floor((x - this.x0) / this.cell), 0, this.w - 1); }
  /** Nach dem Bewegen von Toren: gesperrte Zellen neu bestimmen. */
  rebuild(base: Uint8Array, dyn: Box[], r = 0.3, soft?: Box) { this.solid.set(base); this.soft.fill(0); for (const b of dyn) { const c = this.cell, i0 = Math.max(0, Math.floor((b.min.x - r - this.x0) / c)), i1 = Math.min(this.w - 1, Math.floor((b.max.x + r - this.x0) / c)), j0 = Math.max(0, Math.floor((b.min.z - r - this.z0) / c)), j1 = Math.min(this.h - 1, Math.floor((b.max.z + r - this.z0) / c)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * this.w + i; if (b === soft && !this.solid[k]) this.soft[k] = 1; this.solid[k] = 1; } } this.last = -1; }
  update(x: number, z: number) {
    const s = this.idx(x, z); if (s === this.last) return; this.last = s; const { dist, queue, solid, soft, w, h } = this; dist.fill(65535); let a = 0, b = 0; dist[s] = 0; queue[b++] = s;
    while (a < b) { const c = queue[a++]!, d = dist[c]! + 1, i = c % w, j = (c / w) | 0; const t = (k: number) => { if ((!solid[k] || soft[k]) && dist[k]! > d) { dist[k] = d; queue[b++] = k; } }; if (i > 0) t(c - 1); if (i < w - 1) t(c + 1); if (j > 0) t(c - w); if (j < h - 1) t(c + w); }
  }
  dir(x: number, z: number, out: { x: number; z: number }) {
    const c = this.idx(x, z), i = c % this.w, j = (c / this.w) | 0; let best = this.dist[c]!, bx = 0, bz = 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const a = i + di, b = j + dj; if ((!di && !dj) || a < 0 || b < 0 || a >= this.w || b >= this.h) continue; if (di && dj && (this.solid[j * this.w + a] || this.solid[b * this.w + i])) continue; const v = this.dist[b * this.w + a]!; if (v < best) { best = v; bx = di; bz = dj; } }
    const l = Math.hypot(bx, bz) || 1; out.x = bx / l; out.z = bz / l;
  }
}
export class Undead implements Hittable {
  pos = v3(); vx = 0; vz = 0; yaw = 0; hp = 100; alive = true; phase = 0; speed = 1.5; flinch = 0; dead = 0; atk = 0; atkT = -1; kind = 0; seed = 0; lean = 0.28;
  /** Eigenes Ziel (Beruf). Wer arbeitet, greift nicht an. */
  goal: FlowField | null = null; goalT = 0; hold = false; /** Von der Karte gefuehrt (Warteschlange, Sprung): kein eigenes Laufen, kein Angriff. */ led = false; role: 'laeufer' | 'hausmeister' | 'pruefkoerper' = 'laeufer'; paid = 0; size = 1; /** Pruefkoerper: Messbalg am Heck, nur waehrend der Oeffnung treffbar. */ weak = false; weakHit = false;
  /** Zaehlt jedes Leben hoch, damit das Bild einen neuen Menschen erkennt. */ gen = 0; /** Nummer der Ausgabe, aus der er kam. Bestimmt Beruf und Kleidung im Bild. */ origin = 0; /** Sprung 0 bis 1, sonst 0. */ air = 0; /** Erholung nach der Landung, 1 bis 0. */ land = 0;
  maxHp = 100; /** Abgetrennt: 1 Kopf, 2 rechter Arm, 4 linker Arm. */ gib = 0; /** Handlung an einer Sperre, 0 bis 1, sonst -1. */ act = -1;
  constructor(public id: number) {}
  /** Kopf und Rumpf folgen derselben Vorbeugung wie das Bild (render/undead.ts). */
  ray(o: V3, d: V3, maxT: number) {
    if (this.role === 'pruefkoerper') { let b: { t: number; zone: Zone } | null = null; const P = this.pos, q = rayBox(o, d, v3(P.x - 0.56, 0, P.z - 0.56), v3(P.x + 0.56, 1.9, P.z + 0.56), maxT); if (q >= 0) b = { t: q, zone: 'torso' }; if (this.weak) { const bx = P.x + Math.sin(this.yaw) * 0.72, bz = P.z + Math.cos(this.yaw) * 0.72, w = rayBox(o, d, v3(bx - 0.3, 0.88, bz - 0.3), v3(bx + 0.3, 1.52, bz + 0.3), b ? b.t : maxT); if (w >= 0) b = { t: w, zone: 'head' }; } return b; }
    const cx = o.x - this.pos.x, cz = o.z - this.pos.z, dl = d.x * d.x + d.z * d.z; const t = dl > 1e-9 ? -(cx * d.x + cz * d.z) / dl : 0, ex = cx + d.x * t, ez = cz + d.z * t; if (ex * ex + ez * ez > 0.64 * this.size) return null;
    const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw), s = Math.sin(this.lean); let best: { t: number; zone: Zone } | null = null;
    const part = (h: number, r: number, y0: number, y1: number, zone: Zone) => { r *= this.size; const px = this.pos.x + fx * s * h, pz = this.pos.z + fz * s * h, q = rayBox(o, d, v3(px - r, this.pos.y + y0, pz - r), v3(px + r, this.pos.y + y1, pz + r), best?.t ?? maxT); if (q >= 0) best = { t: q, zone }; };
    part(0.72, 0.13, 1.42, 1.72, 'head'); part(0.32, 0.23, 0.85, 1.42, 'torso'); part(0, 0.2, 0, 0.85, 'limb'); return best;
  }
  damage(a: number, z: Zone) { if (!this.alive) return false; if (this.role === 'pruefkoerper' && z === 'head') { this.weakHit = true; a *= 2; } this.hp -= a; this.flinch = this.role === 'pruefkoerper' ? Math.min(0.15, this.flinch + 0.05) : z === 'head' ? 1 : Math.min(1, this.flinch + 0.55); if (this.hp > 0) return false; this.alive = false; this.dead = DT; if (this.role !== 'pruefkoerper') this.gib = z === 'head' ? 1 : this.seed < 0.3 ? 2 : this.seed > 0.72 ? 4 : 0; return true; }
}
export class Horde {
  /** Wegefeld ohne Tore: gilt, solange der Spieler hinter verschlossenem Stahl steht. */
  fallback: FlowField | null = null; blow = 24;
  /** Steht eine Sperre dazwischen? Dann weder Schlag noch direkter Weg. */
  blocked: (u: Undead) => boolean = () => false;
  list: Undead[] = []; private grid = new Map<number, Undead[]>(); private d = { x: 0, z: 0 }; hits = 0;
  constructor(public field: FlowField, private rng: Rng) {}
  spawn(x: number, z: number, speed: number, hp = 100) { const u = this.list.find((q) => !q.alive && q.dead > 9) ?? (this.list.push(new Undead(1000 + this.list.length)), this.list[this.list.length - 1]!); const r = this.rng; Object.assign(u, { gen: u.gen + 1, origin: 0, air: 0, land: 0, pos: v3(x, 0, z), vx: 0, vz: 0, goal: null, goalT: 0, hold: false, led: false, maxHp: hp, gib: 0, act: -1, role: 'laeufer', paid: 0, size: 1, weak: false, weakHit: false, hp, alive: true, dead: 0, flinch: 0, atkT: -1, atk: 0, speed: speed * r.range(0.85, 1.15), phase: r.next() * 6.28, seed: r.next(), kind: Math.floor(r.next() * 3), lean: r.range(0.16, 0.4) }); return u; }
  get living() { let n = 0; for (const u of this.list) if (u.alive) n++; return n; }
  step(p: Player) {
    const f = this.field, g = this.grid; f.update(p.pos.x, p.pos.z); this.fallback?.update(p.pos.x, p.pos.z); const near = 3.4 / f.cell; g.clear();
    for (const u of this.list) if (u.alive && !u.led) { const k = Math.floor(u.pos.x) * 4096 + Math.floor(u.pos.z); const l = g.get(k); if (l) l.push(u); else g.set(k, [u]); }
    for (const u of this.list) {
      if (!u.alive) { u.dead += DT; continue; }
      if (u.led || (u.role === 'pruefkoerper' && u.hold)) continue; // wird von der Karte gefuehrt
      const dx = p.pos.x - u.pos.x, dz = p.pos.z - u.pos.z, dist = Math.hypot(dx, dz); u.flinch = Math.max(0, u.flinch - DT * 3.4); u.atk -= DT; u.land = Math.max(0, u.land - DT / 0.55);
      if (u.goal && ((u.goalT -= DT) <= 0 || dist <= 2 || u.flinch > 0.3)) u.goal = null;
      const fd = f.dist[f.idx(u.pos.x, u.pos.z)]!, close = dist < 2.2 && fd < near && !u.goal && !this.blocked(u);
      if (u.goal) u.goal.dir(u.pos.x, u.pos.z, this.d); else if (fd === 65535 && this.fallback) this.fallback.dir(u.pos.x, u.pos.z, this.d); else if (close || fd < 4) { this.d.x = dx / (dist || 1); this.d.z = dz / (dist || 1); } else f.dir(u.pos.x, u.pos.z, this.d);
      let sx = 0, sz = 0; const cx = Math.floor(u.pos.x), cz = Math.floor(u.pos.z);
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const l = g.get((cx + i) * 4096 + cz + j); if (l) for (const o of l) { if (o === u) continue; const ox = u.pos.x - o.pos.x, oz = u.pos.z - o.pos.z, q = ox * ox + oz * oz; if (q < 0.42 && q > 1e-6) { const e = Math.sqrt(q), m = (0.65 - e) / e; sx += ox * m; sz += oz * m; } } }
      const go = u.hold ? 0 : u.atkT >= 0 ? 0.25 : dist < 0.85 ? 0 : 1, sp = u.speed * go * (1 - u.flinch * 0.75) * (1 - u.land * 0.85), a = Math.min(1, DT * 7); u.vx += (this.d.x * sp + sx * 5 - u.vx) * a; u.vz += (this.d.z * sp + sz * 5 - u.vz) * a;
      const nx = u.pos.x + u.vx * DT + clamp(sx * 0.16, -0.05, 0.05), nz = u.pos.z + u.vz * DT + clamp(sz * 0.16, -0.05, 0.05); const free = f.solid[f.idx(u.pos.x, u.pos.z)]; if (free || !f.solid[f.idx(nx, u.pos.z)]) u.pos.x = nx; else u.vx = 0; if (free || !f.solid[f.idx(u.pos.x, nz)]) u.pos.z = nz; else u.vz = 0;
      { const ex = u.pos.x - p.pos.x, ez = u.pos.z - p.pos.z, e = Math.hypot(ex, ez); if (e < 0.92 && e > 1e-4) { const qx = p.pos.x + (ex / e) * 0.92, qz = p.pos.z + (ez / e) * 0.92; if (!f.solid[f.idx(qx, qz)]) { u.pos.x = qx; u.pos.z = qz; } } }
      const want = dist < 2.5 ? Math.atan2(-dx, -dz) : Math.atan2(-u.vx, -u.vz); let dy = want - u.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); u.yaw += dy * Math.min(1, DT * 6); u.phase += Math.hypot(u.vx, u.vz) * DT * 3.3;
      // Schlag mit 0,4 s Ansage. Wer wegkommt, wird nicht getroffen.
      if (u.atkT >= 0) { u.atkT += DT; if (u.atkT >= 0.4 && u.atk <= 0) { if (dist < 1.35 && fd < near && !this.blocked(u) && Math.abs(p.pos.y - u.pos.y) < 1.2) { if (p.sinceHurt > 0.4) p.hurt(this.blow); this.hits++; } u.atk = 1.1; } if (u.atkT > 0.8) u.atkT = -1; } else if (dist < 1.05 && u.atk <= 0 && fd < near && !u.goal && !this.blocked(u)) u.atkT = 0;
    }
  }
}
