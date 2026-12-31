import { type Box, type RayHit, type V3, rayBox, v3 } from './core';
/** Raster ueber feste Koerper. Eine Stadt hat Tausende davon, ein Schritt oder Schuss beruehrt nur eine Handvoll. */
export class Raster {
  private z = new Map<number, Box[]>(); private marke = new Map<Box, number>(); private n = 0;
  constructor(boxes: readonly Box[] = [], readonly zelle = 4) { for (const b of boxes) this.add(b); }
  private k(i: number, j: number) { return (i + 4096) * 8192 + j + 4096; }
  private je(b: Box, f: (k: number) => void) { const c = this.zelle; for (let i = Math.floor(b.min.x / c); i <= Math.floor((b.max.x - 1e-9) / c); i++) for (let j = Math.floor(b.min.z / c); j <= Math.floor((b.max.z - 1e-9) / c); j++) f(this.k(i, j)); }
  add(b: Box) { this.je(b, (k) => { const l = this.z.get(k); if (l) l.push(b); else this.z.set(k, [b]); }); }
  remove(b: Box) { this.je(b, (k) => { const l = this.z.get(k); if (!l) return; const i = l.indexOf(b); if (i >= 0) l.splice(i, 1); if (!l.length) this.z.delete(k); }); this.marke.delete(b); }
  /** Alle Koerper, die ein Quadrat um den Punkt beruehren koennten. Jeder hoechstens einmal, Reihenfolge fest. */
  near(x: number, z: number, r: number): Box[] { const c = this.zelle, out: Box[] = [], m = ++this.n; for (let i = Math.floor((x - r) / c); i <= Math.floor((x + r) / c); i++) for (let j = Math.floor((z - r) / c); j <= Math.floor((z + r) / c); j++) { const l = this.z.get(this.k(i, j)); if (l) for (const b of l) if (this.marke.get(b) !== m) { this.marke.set(b, m); if (b.max.x >= x - r && b.min.x <= x + r && b.max.z >= z - r && b.min.z <= z + r) out.push(b); } } return out; }
  /** Strahl Zelle fuer Zelle. Bricht ab, sobald ein Treffer vor der naechsten Zelle liegt. */
  ray(o: V3, d: V3, maxT: number, extra: readonly Box[] = []): RayHit | null {
    const c = this.zelle, n = v3(); let best = maxT, hit: RayHit | null = null; const m = ++this.n, test = (b: Box) => { if (b.luft) return; const t = rayBox(o, d, b.min, b.max, best, n); if (t >= 0 && t < best) { best = t; hit = { t, n: { ...n }, mat: b.mat }; } }; for (const b of extra) test(b);
    let i = Math.floor(o.x / c), j = Math.floor(o.z / c), t = 0; const si = d.x > 0 ? 1 : -1, sj = d.z > 0 ? 1 : -1, di = Math.abs(d.x) < 1e-9 ? Infinity : c / Math.abs(d.x), dj = Math.abs(d.z) < 1e-9 ? Infinity : c / Math.abs(d.z); let ti = di === Infinity ? Infinity : ((si > 0 ? (i + 1) * c : i * c) - o.x) / d.x, tj = dj === Infinity ? Infinity : ((sj > 0 ? (j + 1) * c : j * c) - o.z) / d.z;
    while (t <= best) { const l = this.z.get(this.k(i, j)); if (l) for (const b of l) if (this.marke.get(b) !== m) { this.marke.set(b, m); test(b); } if (ti < tj) { t = ti; ti += di; i += si; } else { t = tj; tj += dj; j += sj; } if (t === Infinity) break; }
    return hit;
  }
}
