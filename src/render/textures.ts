import * as THREE from 'three';
import { Rng } from '../sim/core';
/** Kachelbares Wertrauschen, mehrere Oktaven. */
function noise(size: number, seed: number, cells: number, oct: number): Float32Array {
  const out = new Float32Array(size * size), r = new Rng(seed); let amp = 1, sum = 0;
  for (let o = 0; o < oct; o++) {
    const c = cells << o, g = new Float32Array(c * c); for (let i = 0; i < g.length; i++) g[i] = r.next();
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const fx = (x / size) * c, fy = (y / size) * c, x0 = fx | 0, y0 = fy | 0, x1 = (x0 + 1) % c, y1 = (y0 + 1) % c;
      let u = fx - x0, v = fy - y0; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
      const a = g[y0 * c + x0]! * (1 - u) + g[y0 * c + x1]! * u, b = g[y1 * c + x0]! * (1 - u) + g[y1 * c + x1]! * u;
      out[y * size + x]! += (a * (1 - v) + b * v) * amp;
    }
    sum += amp; amp *= 0.55;
  }
  for (let i = 0; i < out.length; i++) out[i]! /= sum;
  return out;
}
function toTex(size: number, f: (i: number, x: number, y: number) => [number, number, number], srgb: boolean) {
  const d = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const i = y * size + x, c = f(i, x, y); d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255; }
  const t = new THREE.DataTexture(d, size, size); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
}
export interface Surf { map: THREE.Texture; normal: THREE.Texture; rough: number; metal: number; scale: number }
export function surfaces(): Record<string, Surf> {
  const S = 256, big = noise(S, 11, 4, 5), fine = noise(S, 23, 32, 3), blot = noise(S, 5, 3, 2), r = new Rng(9);
  const mk = (h: Float32Array, col: (i: number, x: number, y: number) => number, str: number, rough: number, metal: number, scale: number): Surf => ({
    map: toTex(S, (i, x, y) => { const v = Math.max(0, Math.min(255, col(i, x, y))); return [v, v, v]; }, true),
    normal: toTex(S, (_, x, y) => { const g = (a: number, b: number) => h[((b + S) % S) * S + ((a + S) % S)]!; const dx = (g(x - 1, y) - g(x + 1, y)) * str, dy = (g(x, y - 1) - g(x, y + 1)) * str, l = 1 / Math.hypot(dx, dy, 1); return [(dx * l * 0.5 + 0.5) * 255, (dy * l * 0.5 + 0.5) * 255, (l * 0.5 + 0.5) * 255]; }, false),
    rough, metal, scale,
  });
  // Sichtbeton mit Schalungsbrettern, Ankerloechern und Wasserlaeufern
  const conc = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x, seam = y % 32 < 1 ? -0.5 : 0, hx = (x % 128) - 64, hy = (y % 128) - 48, hole = hx * hx + hy * hy < 14 ? -0.9 : 0;
    conc[i] = big[i]! * 0.7 + fine[i]! * 0.5 + seam + hole + (((y / 32) | 0) % 2) * 0.05;
  }
  const floor = new Float32Array(S * S); for (let i = 0; i < floor.length; i++) floor[i] = big[i]! * 0.5 + fine[i]! * 0.7;
  const wood = new Float32Array(S * S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) wood[y * S + x] = fine[((y >> 4) % S) * S + x]! * 0.8 + (x % 64 < 2 ? -0.6 : 0);
  const met = new Float32Array(S * S); for (let i = 0; i < met.length; i++) met[i] = fine[i]! * 0.25 + (r.next() < 0.002 ? -0.5 : 0);
  return {
    concrete: mk(conc, (i) => 178 + (conc[i]! - 0.6) * 80 - Math.max(0, blot[i]! - 0.62) * 120, 2.6, 0.92, 0, 3.2),
    floor: mk(floor, (i) => 150 + (floor[i]! - 0.6) * 110 - Math.max(0, blot[i]! - 0.58) * 130, 1.6, 0.62, 0, 4),
    wood: mk(wood, (i) => 165 + (wood[i]! - 0.4) * 80, 2.2, 0.85, 0, 1.6),
    metal: mk(met, (i) => 190 + (met[i]! - 0.12) * 90 - Math.max(0, big[i]! - 0.62) * 300, 1.2, 0.5, 0.35, 1.5),
  };
}
export function glowTex(kind: 'flash' | 'dot' | 'hole' | 'smoke'): THREE.Texture {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!; g.translate(64, 64);
  const rad = (r: number, st: [number, string][]) => { const q = g.createRadialGradient(0, 0, 0, 0, 0, r); for (const [o, s] of st) q.addColorStop(o, s); g.fillStyle = q; };
  if (kind === 'flash') {
    const R = new Rng(4);
    for (let i = 0; i < 9; i++) { g.save(); g.rotate((i / 9) * 6.283 + R.next() * 0.4); const l = 34 + R.next() * 28; rad(l, [[0, 'rgba(255,240,200,.9)'], [0.4, 'rgba(255,170,70,.55)'], [1, 'rgba(255,90,10,0)']]); g.beginPath(); g.moveTo(-7, 0); g.quadraticCurveTo(-3, l * 0.6, 0, l); g.quadraticCurveTo(3, l * 0.6, 7, 0); g.fill(); g.restore(); }
    rad(26, [[0, 'rgba(255,255,240,1)'], [0.5, 'rgba(255,210,130,.8)'], [1, 'rgba(255,120,30,0)']]); g.fillRect(-64, -64, 128, 128);
  } else if (kind === 'dot') { rad(60, [[0, 'rgba(255,255,255,1)'], [0.3, 'rgba(255,255,255,.7)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(-64, -64, 128, 128); }
  else if (kind === 'hole') { rad(60, [[0, 'rgba(8,8,8,1)'], [0.22, 'rgba(14,14,13,.95)'], [0.34, 'rgba(120,118,108,.55)'], [0.6, 'rgba(60,58,52,.3)'], [1, 'rgba(40,40,36,0)']]); g.fillRect(-64, -64, 128, 128); }
  else { const R = new Rng(8); for (let i = 0; i < 26; i++) { g.save(); g.translate((R.next() - 0.5) * 56, (R.next() - 0.5) * 56); rad(26, [[0, 'rgba(255,255,255,.16)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(-30, -30, 60, 60); g.restore(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
/** Schilder und Beschriftung: Dienstschild-Optik, leicht abgenutzt. */
export function signTex(lines: { t: string; s: number; b?: boolean }[], w: number, h: number, bg: string, fg: string, border = true): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!; g.fillStyle = bg; g.fillRect(0, 0, w, h);
  if (border) { g.strokeStyle = fg; g.lineWidth = Math.max(3, h * 0.025); g.strokeRect(h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12); }
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const tot = lines.reduce((a, l) => a + l.s * 1.15, 0); let y = h / 2 - tot / 2;
  for (const l of lines) { g.font = `${l.b ? 700 : 500} ${l.s}px "DIN Condensed","Bahnschrift","Arial Narrow",Arial,sans-serif`; g.fillText(l.t, w / 2, y + l.s * 0.58, w * 0.88); y += l.s * 1.15; }
  const R = new Rng(w + h + lines.length); g.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 240; i++) { g.fillStyle = `rgba(${R.next() < 0.5 ? '30,28,22' : '210,205,190'},${R.next() * 0.14})`; g.fillRect(R.next() * w, R.next() * h, R.next() * 14, R.next() * 3); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
