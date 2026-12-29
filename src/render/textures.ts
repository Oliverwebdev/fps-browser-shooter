import * as THREE from 'three';
import { Rng } from '../sim/core';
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
