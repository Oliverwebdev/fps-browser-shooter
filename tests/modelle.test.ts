import { expect, it } from 'vitest';
import type * as THREE from 'three';
import { requisit } from '../src/render/requisiten';
import { neu } from '../src/data/stadt/raeume/neu';
it('alle 71 Einzelstuecke sind gebaut, halten GPTs Masse ein und bleiben sparsam', () => {
  const schlecht: string[] = []; let summe = 0; for (const [name, m] of neu) { const a = [9, 9, 9], b = [-9, -9, -9]; let d = 0; const da = requisit(name, (_st: string, g: THREE.BufferGeometry) => { const P = g.attributes.position!; d += (g.index ? g.index.count : P.count) / 3; for (let i = 0; i < P.count; i++) for (let c = 0; c < 3; c++) { const v = P.getComponent(i, c); if (!Number.isFinite(v)) throw Error(name + ' NaN'); a[c] = Math.min(a[c]!, v); b[c] = Math.max(b[c]!, v); } }, 0.37); if (!da) { schlecht.push(name + ' fehlt'); continue; } summe += d; const w = [b[0]! - a[0]!, b[1]!, b[2]! - a[2]!], soll = [m[0], m[2], m[1]]; w.forEach((v, c) => { if (v > soll[c]! * 1.16 + 0.1 || v < soll[c]! * 0.5 - 0.02) schlecht.push(`${name} ${'xyz'[c]} ${v.toFixed(2)} statt ${soll[c]}`); }); if (a[1]! < -0.13) schlecht.push(`${name} unter dem Boden ${a[1]!.toFixed(2)}`); if (d > 26000) schlecht.push(`${name} ${d} Dreiecke`); }
  console.log(Math.round(summe / neu.length), 'Dreiecke im Mittel'); expect(schlecht).toEqual([]);
});
