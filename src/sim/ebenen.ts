import type { Box } from './core';
import { FlowField } from './horde';
export interface Treppe { /** west, sued, ost, nord */ r: readonly [number, number, number, number]; /** untere Etage */ unten: number; /** bergauf */ hin: 'N' | 'S' }
export interface Etagen { /** Bodenhoehen von unten nach oben */ h: readonly number[]; /** Ist dort auf dieser Etage Boden? */ boden: (e: number, x: number, n: number) => boolean; treppen: readonly Treppe[] }
/** Wegfeld ueber mehrere Etagen. Verbunden wird nur an den Enden der Treppen, wie in GPTs Wegprobe. Eine Treppe gehoert ganz zu ihrer unteren Etage. */
export class EbenenFeld extends FlowField {
  private E: Etagen; private n1: number; private treppe: Int8Array; private link: Int32Array; private quelle: Box[];
  constructor(boxes: Box[], x0: number, z0: number, x1: number, z1: number, cell: number, E: Etagen, r = 0.3) {
    super([], x0, z0, x1, z1, cell, r); this.E = E; this.quelle = boxes; const n = (this.n1 = this.w * this.h), N = n * E.h.length; this.solid = new Uint8Array(N); this.soft = new Uint8Array(N); this.dist = new Uint16Array(N).fill(65535); this.queue = new Int32Array(N); this.treppe = new Int8Array(n).fill(-1); this.link = new Int32Array(N).fill(-1);
    for (let e = 0; e < E.h.length; e++) for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w; i++) if (!E.boden(e, x0 + (i + 0.5) * cell, -(z0 + (j + 0.5) * cell))) this.solid[e * n + j * this.w + i] = 1;
    for (const b of this.quelle) this.sperren(b, r); E.treppen.forEach((t, k) => this.treppeEin(t, k));
  }
  /** Gleicher Grundriss, eigener Zustand. Der Aufbau kostet, das Kopieren nicht. */
  kopie(): EbenenFeld { const k = Object.create(EbenenFeld.prototype) as EbenenFeld; Object.assign(k, this); k.solid = this.solid.slice(); k.soft = this.soft.slice(); k.dist = new Uint16Array(this.dist.length).fill(65535); k.queue = new Int32Array(this.queue.length); k.last = -1; return k; }
  private at(e: number, x: number, n: number) { return e * this.n1 + Math.floor((-n - this.z0) / this.cell) * this.w + Math.floor((x - this.x0) / this.cell); }
  /** Koerper auf jeder Etage eintragen, deren Laufraum er beruehrt. */
  private sperren(b: Box, r: number) { if (b.noCollide) return; const c = this.cell; this.E.h.forEach((h, e) => { if (b.min.y >= h + 1.6 || b.max.y <= h + 0.45) return; const i0 = Math.max(0, Math.ceil((b.min.x - r - this.x0) / c - 0.5)), i1 = Math.min(this.w - 1, Math.floor((b.max.x + r - this.x0) / c - 0.5)), j0 = Math.max(0, Math.ceil((b.min.z - r - this.z0) / c - 0.5)), j1 = Math.min(this.h - 1, Math.floor((b.max.z + r - this.z0) / c - 0.5)); for (let j = j0; j <= j1; j++) this.solid.fill(1, e * this.n1 + j * this.w + i0, e * this.n1 + j * this.w + i1 + 1); }); }
  private treppeEin(t: Treppe, k: number) {
    const c = this.cell, [w, s, o, n] = t.r, u = t.unten, hin = t.hin === 'N' ? 1 : -1, oben = hin > 0 ? n : s, tal = hin > 0 ? s : n; for (let x = w + c / 2; x < o; x += c) { const rand = x < w + c || x > o - c; for (let y = s + c / 2; y < n; y += c) { this.treppe[this.at(0, x, y)] = k; this.solid[this.at(u, x, y)] = rand ? 1 : 0; this.solid[this.at(u + 1, x, y)] = 1; }
      /* Hinter der obersten Stufe ist unten Wand, ueber der untersten oben Gelaender */ this.solid[this.at(u, x, oben + (hin * c) / 2)] = 1; this.solid[this.at(u + 1, x, tal - (hin * c) / 2)] = 1; if (!rand) { const a = this.at(u, x, oben - (hin * c) / 2), b = this.at(u + 1, x, oben + (hin * c) / 2); this.link[a] = b; this.link[b] = a; } }
  }
  /** Etage zu einem Ort. Auf der Treppe zaehlt bis zur letzten Stufe die untere. */
  etage(x: number, z: number, y: number): number { const h = this.E.h, k = this.treppe[super.idx(x, z)]!; if (k >= 0) { const u = this.E.treppen[k]!.unten; if (y > h[u]! - 1 && y < h[u + 1]! + 0.9) return u; } let e = 0; while (e < h.length - 1 && y >= h[e + 1]! - 0.6) e++; return e; }
  override idx(x: number, z: number, y = 0) { return this.etage(x, z, y) * this.n1 + super.idx(x, z); }
  override boden(x: number, z: number, y: number) { const e = this.etage(x, z, y), k = this.treppe[super.idx(x, z)]!, h = this.E.h[e]!; if (k < 0) return h; const t = this.E.treppen[k]!; if (t.unten !== e) return h; const weit = t.hin === 'N' ? -z - t.r[1] : t.r[3] + z, L = t.r[3] - t.r[1]; return h + Math.max(0, Math.min(1, weit / L + 0.03)) * (this.E.h[e + 1]! - h); }
  override rebuild(base: Uint8Array, dyn: Box[], r = 0.3) { this.solid.set(base); this.soft.fill(0); for (const b of dyn) this.sperren(b, r); this.last = -1; }
  override update(x: number, z: number, y = 0) {
    const s = this.idx(x, z, y); if (s === this.last) return; this.last = s; const { dist, queue, solid, link, w, h, n1 } = this; dist.fill(65535); let a = 0, b = 0; dist[s] = 0; queue[b++] = s;
    while (a < b) { const c = queue[a++]!, d = dist[c]! + 1, q = c % n1, i = q % w, j = (q / w) | 0; if (i > 0 && !solid[c - 1] && dist[c - 1]! > d) { dist[c - 1] = d; queue[b++] = c - 1; } if (i < w - 1 && !solid[c + 1] && dist[c + 1]! > d) { dist[c + 1] = d; queue[b++] = c + 1; } if (j > 0 && !solid[c - w] && dist[c - w]! > d) { dist[c - w] = d; queue[b++] = c - w; } if (j < h - 1 && !solid[c + w] && dist[c + w]! > d) { dist[c + w] = d; queue[b++] = c + w; } const l = link[c]!; if (l >= 0 && !solid[l] && dist[l]! > d) { dist[l] = d; queue[b++] = l; } }
  }
  override dir(x: number, z: number, out: { x: number; z: number }, y = 0) {
    const e = this.etage(x, z, y) * this.n1, q = super.idx(x, z), c = e + q, i = q % this.w, j = (q / this.w) | 0, { solid, dist, w } = this; let best = dist[c]!, bx = 0, bz = 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const a = i + di, b = j + dj; if ((!di && !dj) || a < 0 || b < 0 || a >= w || b >= this.h) continue; if (di && dj && (solid[e + j * w + a] || solid[e + b * w + i])) continue; const v = dist[e + b * w + a]!; if (v < best) { best = v; bx = di; bz = dj; } }
    const l = this.link[c]!; if (l >= 0 && dist[l]! < best) { const p = l % this.n1; bx = (p % w) - i; bz = ((p / w) | 0) - j; } const m = Math.hypot(bx, bz) || 1; out.x = bx / m; out.z = bz / m;
  }
}
