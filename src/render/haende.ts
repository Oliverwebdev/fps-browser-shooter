import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { Surf } from './surfaces';
/** Bewegliche Haende im Lederhandschuh. Gelenke wie im WebXR-Handmodell: -Z zeigt zur Fingerspitze, +Y zum Handruecken. */
const NAMEN = ['wrist', ...['thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip'], ...['index', 'middle', 'ring', 'pinky'].flatMap((f) => ['metacarpal', 'phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip'].map((g) => `${f}-finger-${g}`))];
const KETTE = [[0, 1, 2, 3, 4], [0, 5, 6, 7, 8, 9], [0, 10, 11, 12, 13, 14], [0, 15, 16, 17, 18, 19], [0, 20, 21, 22, 23, 24]];
/** Beugung in Grad: je Finger Grund-, Mittel-, Endgelenk. Daumen: Sattelgelenk quer, Grund, End. */
export interface Griff { d: [number, number, number, number]; z: [number, number, number]; m: [number, number, number]; r: [number, number, number]; k: [number, number, number] }
export const GRIFFE: Record<'pistole' | 'stuetz' | 'schaft' | 'offen' | 'magazin' | 'faust', Griff> = {
  pistole: { d: [8, 10, 18, 12], z: [22, 48, 22], m: [62, 84, 42], r: [64, 86, 42], k: [62, 84, 40] },
  stuetz: { d: [4, 12, 14, 10], z: [54, 66, 34], m: [56, 68, 34], r: [56, 70, 34], k: [54, 68, 34] },
  schaft: { d: [-10, 26, 20, 14], z: [44, 58, 30], m: [46, 60, 32], r: [46, 62, 32], k: [44, 60, 32] },
  offen: { d: [-14, 4, 8, 6], z: [12, 16, 8], m: [16, 20, 10], r: [20, 24, 12], k: [24, 28, 14] },
  magazin: { d: [18, 22, 26, 18], z: [36, 44, 24], m: [44, 54, 28], r: [50, 62, 32], k: [54, 66, 34] },
  faust: { d: [22, 28, 34, 26], z: [74, 92, 50], m: [76, 94, 50], r: [78, 94, 50], k: [76, 92, 48] },
};
export const mische = (a: Griff, b: Griff, t: number): Griff => { const q = <T extends number[]>(x: T, y: T) => x.map((v, i) => v + (y[i]! - v) * t) as T; return { d: q(a.d, b.d), z: q(a.z, b.z), m: q(a.m, b.m), r: q(a.r, b.r), k: q(a.k, b.k) }; };
export class Hand {
  group = new THREE.Group(); private bones: THREE.Bone[] = []; private ruhe: THREE.Quaternion[] = []; private s: number;
  constructor(src: THREE.SkinnedMesh, welt: THREE.Matrix4[], ordnung: number[], links: boolean, leder: THREE.Material, stoff: THREE.Material) {
    this.s = links ? -1 : 1; this.bones = welt.map((_, i) => { const b = new THREE.Bone(); b.name = String(i); return b; }); const W0 = welt[0]!.clone().invert(), rel = welt.map((m) => W0.clone().multiply(m)); /* Handgelenk ist der Ursprung */
    for (const k of KETTE) for (let i = 1; i < k.length; i++) { const p = k[i - 1]!, c = k[i]!; this.bones[p]!.add(this.bones[c]!); rel[p]!.clone().invert().multiply(rel[c]!).decompose(this.bones[c]!.position, this.bones[c]!.quaternion, this.bones[c]!.scale); this.bones[c]!.scale.setScalar(1); } this.ruhe = this.bones.map((b) => b.quaternion.clone());
    const g = src.geometry.clone(); g.applyMatrix4(W0); const m = new THREE.SkinnedMesh(g, leder); m.frustumCulled = false; m.add(this.bones[0]!); this.bones[0]!.updateMatrixWorld(true); /* Links und rechts zaehlen die Gelenke im Modell verschieden */ m.bind(new THREE.Skeleton(ordnung.map((i) => this.bones[i]!), ordnung.map((i) => rel[i]!.clone().invert())), new THREE.Matrix4()); this.group.add(m);
    /* Stulpe und Aermel mit Falten */ const ring = (prof: [number, number, number][], mat: THREE.Material, falten: number) => { const S = 40, v: number[] = [], uv: number[] = [], ix: number[] = []; prof.forEach(([z, rx, ry], j) => { for (let i = 0; i <= S; i++) { const a = (i / S) * Math.PI * 2, f = 1 + falten * (Math.sin(z * 210 + Math.sin(a * 2 + z * 30) * 2.4) * 0.6 + Math.sin(a * 5 + z * 90) * 0.4); v.push(Math.cos(a) * rx * f, Math.sin(a) * ry * f, z); uv.push((i / S) * 2.4, z * 9); if (j && i < S) { const q = j * (S + 1) + i, p = q - S - 1; ix.push(p, q, p + 1, p + 1, q, q + 1); } } }); const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); h.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); h.setIndex(ix); h.computeVertexNormals(); const o = new THREE.Mesh(h, mat); o.frustumCulled = false; this.group.add(o); };
    ring([[-0.004, 0.0275, 0.021], [0.004, 0.031, 0.0235], [0.016, 0.0325, 0.0255], [0.03, 0.0335, 0.027], [0.034, 0.031, 0.025]], leder, 0.012); const P: [number, number, number][] = [[0.022, 0.033, 0.0275]]; for (let i = 0; i <= 26; i++) { const z = 0.024 + i * 0.013; P.push([z, 0.0385 + i * 0.0007, 0.0335 + i * 0.0008]); } ring(P, stoff, 0.035);
  }
  griff(g: Griff) { const R = Math.PI / 180, q = new THREE.Quaternion(), e = new THREE.Euler(), set = (b: number, x: number, y = 0, z = 0) => { this.bones[b]!.quaternion.copy(this.ruhe[b]!).multiply(q.setFromEuler(e.set(-x * R, y * R * this.s, z * R * this.s))); }; set(1, g.d[1], g.d[0]); set(2, g.d[2]); set(3, g.d[3]); [g.z, g.m, g.r, g.k].forEach((f, i) => { const b = 6 + i * 5; set(b, f[0], (1.5 - i) * -1.5 * (1 - f[0] / 90)); set(b + 1, f[1]); set(b + 2, f[2]); }); }
}
export async function ladeHaende(surf: Record<string, Surf>): Promise<{ links: () => Hand; rechts: () => Hand } | null> {
  try { const L = new GLTFLoader(), [l, r] = await Promise.all([L.loadAsync('./modell/hand_l.glb'), L.loadAsync('./modell/hand_r.glb')]); const auf = (o: THREE.Object3D) => { o.updateMatrixWorld(true); let m: THREE.SkinnedMesh | null = null; o.traverse((q) => { if (q instanceof THREE.SkinnedMesh) m = q; }); const s = m! as THREE.SkinnedMesh; return { s, w: NAMEN.map((n) => s.skeleton.bones.find((b) => b.name.replace(/_/g, '-') === n)!.matrixWorld.clone()), o: s.skeleton.bones.map((b) => NAMEN.indexOf(b.name.replace(/_/g, '-'))) }; };
    const T = (s: Surf | undefined, k: number) => { const c = (t?: THREE.Texture | null) => { if (!t) return null; const q = t.clone(); q.repeat.set(k, k); q.needsUpdate = true; return q; }; return { map: c(s?.map), normalMap: c(s?.normal), roughnessMap: c(s?.orm) }; }, leder = new THREE.MeshStandardMaterial({ color: 0x4a3324, roughness: 0.85, metalness: 0, ...T(surf.leder, 3.2) }), stoff = new THREE.MeshStandardMaterial({ color: 0x3f4a44, roughness: 1, metalness: 0, ...T(surf.wolle, 2) }); leder.normalScale.set(1.1, 1.1); stoff.normalScale.set(1.4, 1.4); stoff.side = THREE.DoubleSide;
    const A = auf(l.scene), B = auf(r.scene); return { links: () => new Hand(A.s, A.w, A.o, true, leder, stoff), rechts: () => new Hand(B.s, B.w, B.o, false, leder, stoff) }; } catch (e) { console.warn('Handmodelle fehlen', e); return null; }
}
