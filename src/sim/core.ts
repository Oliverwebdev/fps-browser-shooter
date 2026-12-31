/** Reine Simulation: kein DOM, kein three.js, kein Math.random. Laeuft im Browser, im Test und spaeter auf dem Server. */
export const TICK = 60;
export const DT = 1 / TICK;
export interface V3 { x: number; y: number; z: number }
export const v3 = (x = 0, y = 0, z = 0): V3 => ({ x, y, z });
export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const approach = (v: number, t: number, d: number) => (v < t ? Math.min(v + d, t) : Math.max(v - d, t));
export const DEG = Math.PI / 180;

export class Rng {
  s: number;
  constructor(seed: number) { this.s = seed >>> 0 || 1; }
  next(): number {
    this.s = (this.s + 0x6d2b79f5) >>> 0;
    let t = this.s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  range(a: number, b: number) { return a + (b - a) * this.next(); }
}

export type Mat = 'glass' | 'concrete' | 'floor' | 'metal' | 'wood' | 'tile' | 'paint';
export interface Box { min: V3; max: V3; mat: Mat; tint?: number; noCollide?: boolean; /** Nur fuer Koerper dicht: Fensterhoehlen, Haustueren der Toten. Schuss und Blick gehen durch. */ luft?: boolean }
export const box = (cx: number, y0: number, cz: number, sx: number, sy: number, sz: number, mat: Mat = 'concrete', tint?: number): Box =>
  ({ min: v3(cx - sx / 2, y0, cz - sz / 2), max: v3(cx + sx / 2, y0 + sy, cz + sz / 2), mat, tint });

export interface RayHit { t: number; n: V3; mat: Mat }
/** Strahl gegen Quader. Liefert Eintrittsabstand oder -1. */
export function rayBox(o: V3, d: V3, min: V3, max: V3, maxT: number, n?: V3): number {
  let t0 = 0, t1 = maxT, ax = -1, sg = 0;
  for (let i = 0; i < 3; i++) {
    const oi = i === 0 ? o.x : i === 1 ? o.y : o.z, di = i === 0 ? d.x : i === 1 ? d.y : d.z;
    const lo = i === 0 ? min.x : i === 1 ? min.y : min.z, hi = i === 0 ? max.x : i === 1 ? max.y : max.z;
    if (Math.abs(di) < 1e-9) { if (oi < lo || oi > hi) return -1; continue; }
    let a = (lo - oi) / di, b = (hi - oi) / di, s = -1;
    if (a > b) { const q = a; a = b; b = q; s = 1; }
    if (a > t0) { t0 = a; ax = i; sg = s; }
    if (b < t1) t1 = b;
    if (t0 > t1) return -1;
  }
  if (ax < 0) return -1;
  if (n) { n.x = ax === 0 ? sg : 0; n.y = ax === 1 ? sg : 0; n.z = ax === 2 ? sg : 0; }
  return t0;
}
/** Grosse Welten hinterlegen hier ihr Raster. Alle Strahlen und Umkreisfragen laufen dann nur ueber die beruehrten Zellen. */
export const BESCHLEUNIGT = new WeakMap<object, { ray(o: V3, d: V3, maxT: number): RayHit | null; near(x: number, z: number, r: number): Box[] }>();
export const nahe = (boxes: Box[], x: number, z: number, r: number): Box[] => BESCHLEUNIGT.get(boxes)?.near(x, z, r) ?? boxes;
export function rayWorld(boxes: Box[], o: V3, d: V3, maxT: number): RayHit | null {
  const g = BESCHLEUNIGT.get(boxes); if (g) return g.ray(o, d, maxT);
  let best = maxT, hit: RayHit | null = null;
  const n = v3();
  for (const b of boxes) {
    if (b.luft) continue; const t = rayBox(o, d, b.min, b.max, best, n);
    if (t >= 0 && t < best) { best = t; hit = { t, n: { ...n }, mat: b.mat }; }
  }
  return hit;
}
export function dirFrom(yaw: number, pitch: number): V3 {
  const c = Math.cos(pitch);
  return v3(-Math.sin(yaw) * c, Math.sin(pitch), -Math.cos(yaw) * c);
}
