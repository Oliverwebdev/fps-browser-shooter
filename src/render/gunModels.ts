import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { WeaponId } from '../data/weapons';

type M = 'steel' | 'dark' | 'grip' | 'wood' | 'brass' | 'glow' | 'glass' | 'red';
const mats: Record<M, THREE.Material> = {
  steel: new THREE.MeshStandardMaterial({ color: 0x5b605c, roughness: 0.36, metalness: 0.9 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x24272a, roughness: 0.46, metalness: 0.75 }),
  grip: new THREE.MeshStandardMaterial({ color: 0x1c1d1b, roughness: 0.82, metalness: 0.05 }),
  wood: new THREE.MeshStandardMaterial({ color: 0x3f2210, roughness: 0.42, metalness: 0.02 }),
  brass: new THREE.MeshStandardMaterial({ color: 0xc08a35, roughness: 0.3, metalness: 0.95 }),
  glow: new THREE.MeshBasicMaterial({ color: new THREE.Color(0.75, 1.7, 0.7) }),
  glass: new THREE.MeshStandardMaterial({ color: 0x16302f, roughness: 0.08, metalness: 0.9 }),
  red: new THREE.MeshStandardMaterial({ color: 0x8c2f22, roughness: 0.6, metalness: 0.2 }),
};
export const gloveMat = new THREE.MeshStandardMaterial({ color: 0x4a4334, roughness: 0.92 });
export const sleeveMat = new THREE.MeshStandardMaterial({ color: 0x3d4a45, roughness: 0.97 });

class Part {
  private g = new Map<M, THREE.BufferGeometry[]>();
  private add(m: M, g: THREE.BufferGeometry) { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (k !== 'position' && k !== 'normal') n.deleteAttribute(k); (this.g.get(m) ?? this.g.set(m, []).get(m)!).push(n); return this; }
  /** Seitenprofil in (vorne, oben), Breite w, abgefaste Kanten. */
  prof(m: M, pts: [number, number][], w: number, bev = 0.0025, x = 0) {
    const s = new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b))), g = new THREE.ExtrudeGeometry(s, { depth: w - bev * 2, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 2 });
    g.translate(0, 0, -(w - bev * 2) / 2 + x); g.rotateY(Math.PI / 2); return this.add(m, g);
  }
  tube(m: M, f0: number, f1: number, y: number, r: number, r2 = r, x = 0, seg = 18) { const g = new THREE.CylinderGeometry(r2, r, f1 - f0, seg); g.rotateX(-Math.PI / 2); g.translate(x, y, -(f0 + f1) / 2); return this.add(m, g); }
  ring(m: M, f: number, y: number, r: number, t: number) { const g = new THREE.TorusGeometry(r, t, 8, 26); g.translate(0, y, -f); return this.add(m, g); }
  box(m: M, f: number, y: number, x: number, sf: number, sy: number, sx: number) { const g = new THREE.BoxGeometry(sx, sy, sf); g.translate(x, y, -f); return this.add(m, g); }
  build() { const o = new THREE.Group(); for (const [m, gs] of this.g) o.add(new THREE.Mesh(mergeGeometries(gs), mats[m])); return o; }
}
export interface GunModel {
  root: THREE.Group; body: THREE.Group; mag?: THREE.Group; bolt?: THREE.Group; pump?: THREE.Group; shell?: THREE.Group;
  muzzle: THREE.Vector3; eject: THREE.Vector3; sightY: number; adsZ: number; left: THREE.Vector3; magHand: THREE.Vector3; boltTravel: number; scope: boolean; hip: THREE.Vector3;
}
const slots = (p: Part, f0: number, n: number, d: number, y: number, x: number, h = 0.012) => { for (let i = 0; i < n; i++) for (const s of [-1, 1]) p.box('grip', f0 + i * d, y, s * x, d * 0.55, h, 0.002); };
const gripPts = (f: number, y: number, h: number): [number, number][] => [[f, y], [f + 0.045, y], [f + 0.03, y - h * 0.45], [f + 0.022, y - h], [f - 0.026, y - h], [f - 0.02, y - h * 0.5]];
const guard = (p: Part, f: number, y: number) => { p.prof('dark', [[f, y], [f + 0.062, y], [f + 0.062, y - 0.034], [f + 0.052, y - 0.042], [f, y - 0.042], [f, y - 0.036], [f + 0.05, y - 0.036], [f + 0.056, y - 0.03], [f + 0.056, y - 0.004], [f, y - 0.004]], 0.012, 0.001); p.prof('steel', [[f + 0.02, y], [f + 0.028, y], [f + 0.024, y - 0.024], [f + 0.018, y - 0.026]], 0.007, 0.001); };

export function buildGun(id: WeaponId): GunModel {
  const b = new Part(), root = new THREE.Group(); let mag: Part | undefined, bolt: Part | undefined, pump: Part | undefined, shell: Part | undefined;
  let o: Omit<GunModel, 'root' | 'body' | 'mag' | 'bolt' | 'pump' | 'shell'>;
  const V = (f: number, y: number, x = 0) => new THREE.Vector3(x, y, -f);
  if (id === 'regel76') {
    b.prof('dark', [[-0.06, 0.055], [0.2, 0.055], [0.2, 0.0], [0.14, -0.008], [0.05, -0.012], [-0.06, 0.004]], 0.044).prof('steel', [[-0.055, 0.058], [0.198, 0.058], [0.198, 0.078], [0.18, 0.083], [-0.04, 0.083], [-0.055, 0.074]], 0.038);
    b.prof('wood', [[0.2, 0.068], [0.41, 0.06], [0.415, 0.022], [0.3, 0.006], [0.2, 0.004]], 0.05, 0.007); slots(b, 0.235, 5, 0.032, 0.045, 0.0255);
    b.tube('dark', 0.4, 0.6, 0.045, 0.0095).tube('steel', 0.2, 0.47, 0.074, 0.0085).tube('dark', 0.59, 0.655, 0.045, 0.0145).prof('dark', [[0.5, 0.04], [0.525, 0.04], [0.52, 0.108], [0.507, 0.108]], 0.012, 0.0015); for (let i = 0; i < 3; i++) b.box('grip', 0.605 + i * 0.016, 0.045, 0, 0.007, 0.006, 0.031);
    b.box('dark', 0.512, 0.116, 0, 0.004, 0.02, 0.0032).box('glow', 0.5095, 0.1235, 0, 0.001, 0.0045, 0.0045).ring('dark', 0.512, 0.118, 0.014, 0.0018);
    b.prof('dark', [[-0.02, 0.083], [0.03, 0.083], [0.012, 0.11], [-0.004, 0.11]], 0.016, 0.0015).ring('dark', 0.0, 0.1235, 0.0125, 0.0026);
    b.prof('grip', gripPts(-0.045, -0.004, 0.1), 0.032, 0.006); guard(b, 0.0, -0.008);
    b.prof('wood', [[-0.06, 0.05], [-0.06, 0.008], [-0.16, -0.02], [-0.29, -0.062], [-0.3, 0.045], [-0.2, 0.05]], 0.038, 0.007).prof('grip', [[-0.3, 0.047], [-0.3, -0.064], [-0.315, -0.064], [-0.315, 0.047]], 0.04, 0.003).box('red', 0.06, 0.03, -0.0225, 0.012, 0.004, 0.002);
    mag = new Part().prof('steel', [[0.075, 0.0], [0.135, 0.0], [0.142, -0.07], [0.165, -0.14], [0.108, -0.16], [0.083, -0.08]], 0.026, 0.003).prof('dark', [[0.106, -0.158], [0.168, -0.137], [0.171, -0.146], [0.109, -0.168]], 0.03, 0.002);
    bolt = new Part().box('steel', 0.1, 0.066, 0.021, 0.07, 0.014, 0.004).tube('steel', 0.125, 0.139, 0.066, 0.006, 0.006, 0.03);
    o = { muzzle: V(0.67, 0.045), eject: V(0.1, 0.066, 0.03), sightY: 0.1235, adsZ: -0.125, left: V(0.3, 0.0), magHand: V(0.12, -0.12), boltTravel: 0.06, scope: false, hip: new THREE.Vector3(0.115, -0.165, -0.24) };
  } else if (id === 'kurz9') {
    b.prof('dark', [[-0.05, 0.05], [0.17, 0.05], [0.17, 0.012], [0.1, 0.0], [-0.05, 0.002]], 0.04).tube('dark', -0.06, 0.24, 0.052, 0.02).tube('grip', 0.24, 0.33, 0.052, 0.0175); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) b.box('steel', 0.255 + i * 0.02, 0.052, s * 0.017, 0.009, 0.012, 0.004);
    b.tube('steel', 0.32, 0.365, 0.052, 0.009).ring('dark', 0.325, 0.1005, 0.012, 0.0016).box('dark', 0.325, 0.078, 0, 0.008, 0.022, 0.007).box('dark', 0.325, 0.093, 0, 0.003, 0.014, 0.0026).box('glow', 0.323, 0.1005, 0, 0.001, 0.004, 0.004);
    b.prof('dark', [[0.12, 0.07], [0.15, 0.07], [0.142, 0.092], [0.128, 0.092]], 0.022, 0.0012).box('dark', 0.135, 0.097, 0.0085, 0.006, 0.014, 0.0045).box('dark', 0.135, 0.097, -0.0085, 0.006, 0.014, 0.0045);
    b.prof('grip', gripPts(-0.04, 0.002, 0.095), 0.03, 0.006); guard(b, 0.004, 0.0);
    b.tube('steel', -0.25, -0.05, 0.03, 0.005, 0.005, 0.014).tube('steel', -0.25, -0.05, 0.03, 0.005, 0.005, -0.014).prof('dark', [[-0.25, 0.042], [-0.25, -0.05], [-0.262, -0.05], [-0.262, 0.042]], 0.036, 0.003).prof('grip', [[0.13, 0.01], [0.165, 0.01], [0.158, -0.075], [0.137, -0.075]], 0.026, 0.006).box('red', 0.03, 0.03, -0.0205, 0.01, 0.004, 0.002);
    mag = new Part().prof('steel', [[0.072, 0.004], [0.104, 0.004], [0.116, -0.16], [0.084, -0.164]], 0.022, 0.002).prof('dark', [[0.082, -0.16], [0.118, -0.156], [0.119, -0.166], [0.081, -0.17]], 0.026, 0.002);
    bolt = new Part().tube('steel', 0.12, 0.134, 0.062, 0.006, 0.006, -0.026).box('steel', 0.09, 0.055, 0.0195, 0.05, 0.013, 0.004);
    o = { muzzle: V(0.375, 0.052), eject: V(0.09, 0.056, 0.026), sightY: 0.1005, adsZ: -0.2, left: V(0.148, -0.03), magHand: V(0.1, -0.12), boltTravel: 0.07, scope: false, hip: new THREE.Vector3(0.105, -0.15, -0.28) };
  } else if (id === 'kahl12') {
    b.prof('dark', [[-0.07, 0.058], [0.16, 0.062], [0.16, 0.004], [0.03, -0.006], [-0.07, 0.012]], 0.042, 0.004).tube('dark', 0.15, 0.62, 0.05, 0.0125).tube('steel', 0.15, 0.54, 0.02, 0.0115).box('dark', 0.53, 0.035, 0, 0.018, 0.05, 0.02).tube('brass', 0.6, 0.61, 0.0885, 0.003).box('dark', 0.605, 0.075, 0, 0.014, 0.024, 0.005).box('dark', 0.4, 0.0645, 0, 0.44, 0.004, 0.007).ring('dark', 0.14, 0.0915, 0.0115, 0.0017).box('dark', 0.14, 0.07, 0, 0.012, 0.02, 0.008);
    b.prof('wood', [[-0.07, 0.05], [-0.07, 0.014], [-0.1, -0.028], [-0.135, -0.05], [-0.16, -0.03], [-0.2, -0.045], [-0.34, -0.085], [-0.35, 0.005], [-0.18, 0.012], [-0.12, 0.022]], 0.04, 0.009).prof('red', [[-0.35, 0.007], [-0.35, -0.087], [-0.368, -0.087], [-0.368, 0.007]], 0.042, 0.004); guard(b, -0.03, 0.0);
    pump = new Part().prof('wood', [[0.24, 0.042], [0.4, 0.04], [0.405, 0.0], [0.38, -0.012], [0.255, -0.012], [0.235, 0.004]], 0.05, 0.009); slots(pump, 0.262, 7, 0.018, 0.012, 0.0255, 0.026);
    bolt = new Part().box('steel', 0.07, 0.042, 0.0205, 0.075, 0.018, 0.004); shell = new Part().tube('red', 0, 0.05, 0, 0.0095).tube('brass', -0.014, 0, 0, 0.0102);
    o = { muzzle: V(0.635, 0.05), eject: V(0.07, 0.045, 0.03), sightY: 0.0915, adsZ: -0.17, left: V(0.32, -0.012), magHand: V(0.08, -0.03), boltTravel: 0.06, scope: false, hip: new THREE.Vector3(0.125, -0.16, -0.24) };
  } else if (id === 'fern8') {
    b.prof('wood', [[-0.08, 0.046], [0.34, 0.044], [0.36, 0.024], [0.2, 0.002], [0.06, -0.008], [-0.02, -0.002], [-0.06, -0.05], [-0.1, -0.07], [-0.13, -0.04], [-0.2, -0.055], [-0.33, -0.09], [-0.34, 0.04], [-0.2, 0.05]], 0.042, 0.009).prof('grip', [[-0.34, 0.042], [-0.34, -0.092], [-0.358, -0.092], [-0.358, 0.042]], 0.044, 0.004);
    b.tube('dark', -0.07, 0.2, 0.058, 0.0165).tube('dark', 0.2, 0.74, 0.058, 0.0115, 0.0095).tube('steel', 0.73, 0.79, 0.058, 0.015); guard(b, -0.03, -0.004);
    b.tube('dark', -0.05, 0.16, 0.118, 0.0145).tube('dark', 0.16, 0.24, 0.118, 0.0145, 0.026).tube('dark', 0.24, 0.29, 0.118, 0.026).tube('dark', -0.12, -0.05, 0.118, 0.021, 0.0165).tube('glass', 0.288, 0.291, 0.118, 0.0235).tube('glass', -0.121, -0.119, 0.118, 0.018).tube('dark', 0.04, 0.066, 0.14, 0.009); for (const f of [0.0, 0.12]) b.box('steel', f, 0.09, 0, 0.018, 0.034, 0.016).ring('steel', f, 0.118, 0.016, 0.0035);
    mag = new Part().prof('steel', [[0.05, 0.0], [0.125, 0.0], [0.13, -0.05], [0.055, -0.055]], 0.028, 0.003);
    bolt = new Part().tube('steel', -0.075, 0.05, 0.058, 0.0125).tube('steel', -0.045, -0.032, 0.05, 0.005, 0.005, 0.028).box('steel', -0.038, 0.045, 0.034, 0.011, 0.011, 0.04).tube('steel', -0.05, -0.026, 0.036, 0.011, 0.011, 0.056);
    o = { muzzle: V(0.8, 0.058), eject: V(0.06, 0.07, 0.03), sightY: 0.118, adsZ: -0.2, left: V(0.26, -0.004), magHand: V(0.09, -0.05), boltTravel: 0.085, scope: true, hip: new THREE.Vector3(0.125, -0.175, -0.24) };
  } else {
    b.prof('dark', [[-0.03, 0.03], [0.125, 0.03], [0.125, 0.012], [0.06, 0.006], [-0.03, 0.006]], 0.026).prof('wood', gripPts(-0.032, 0.012, 0.098), 0.033, 0.006); guard(b, 0.008, 0.008); b.tube('steel', 0.11, 0.152, 0.043, 0.0065);
    bolt = new Part().prof('steel', [[-0.045, 0.031], [0.14, 0.031], [0.14, 0.054], [0.134, 0.06], [-0.04, 0.06], [-0.045, 0.054]], 0.027, 0.0025).box('dark', 0.13, 0.0655, 0, 0.007, 0.01, 0.0035).box('glow', 0.1262, 0.0685, 0, 0.0008, 0.0035, 0.0035).box('dark', -0.032, 0.0655, 0.0075, 0.008, 0.011, 0.006).box('dark', -0.032, 0.0655, -0.0075, 0.008, 0.011, 0.006); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) bolt.box('dark', -0.035 + i * 0.007, 0.046, s * 0.0137, 0.003, 0.018, 0.001);
    mag = new Part().prof('steel', [[-0.024, 0.0], [0.004, 0.0], [-0.004, -0.092], [-0.032, -0.092]], 0.021, 0.002).prof('dark', [[-0.036, -0.09], [0.002, -0.09], [0.002, -0.099], [-0.038, -0.099]], 0.029, 0.002);
    o = { muzzle: V(0.16, 0.043), eject: V(0.05, 0.06, 0.02), sightY: 0.0685, adsZ: -0.33, left: V(0.018, 0.0, -0.012), magHand: V(-0.02, -0.09), boltTravel: 0.035, scope: false, hip: new THREE.Vector3(0.1, -0.13, -0.36) };
  }
  const body = b.build(); root.add(body); const add = (p?: Part) => { if (!p) return undefined; const g = p.build(); root.add(g); return g; };
  const r: GunModel = { root, body, ...o, mag: add(mag), bolt: add(bolt), pump: add(pump), shell: add(shell) }; if (r.shell) r.shell.visible = false; return r;
}
/** Behandschuhte Hand: Handruecken, je zwei Fingerglieder mit Knoechel, Daumen, Stulpe. Aermel zeigt zum Koerper. */
export function buildHand(left: boolean, vertical: boolean): THREE.Group {
  const g = new THREE.Group(), s = left ? -1 : 1, P: THREE.BufferGeometry[] = [], v = (x: number, y: number, z: number) => new THREE.Vector3(s * x, y, z);
  const link = (a: THREE.Vector3, b: THREE.Vector3, r0: number, r1: number) => { const l = a.distanceTo(b), c = new THREE.CylinderGeometry(r1, r0, l, 9, 1), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); c.applyQuaternion(q); const m = a.clone().add(b).multiplyScalar(0.5); c.translate(m.x, m.y, m.z); P.push(c); for (const [p, r] of [[a, r0], [b, r1]] as const) { const k = new THREE.SphereGeometry(r * 1.04, 9, 6); k.translate(p.x, p.y, p.z); P.push(k); } };
  const palm = (pts: [number, number][], w: number, m: THREE.Matrix4) => { const q = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a * s, b))), { depth: w - 0.026, bevelEnabled: true, bevelSize: 0.004, bevelOffset: -0.004, bevelThickness: 0.013, bevelSegments: 5 }); q.translate(0, 0, -(w - 0.026) / 2); q.applyMatrix4(m); P.push(q); };
  if (vertical) { // Pistolengriff: Ballen hinten am Griff, Finger laufen vorn herum
    palm([[-0.014, -0.004], [-0.004, 0.006], [0.014, 0.006], [0.024, -0.006], [0.026, -0.05], [0.016, -0.074], [0.004, -0.08], [-0.01, -0.076]], 0.044, new THREE.Matrix4().makeRotationX(0.22).setPosition(0.004, 0.002, 0.03));
    for (let i = 0; i < 3; i++) { const y = -0.026 - i * 0.0195, z = 0.004 + i * 0.006; link(v(0.026, y, z + 0.012), v(0.024, y, z - 0.026), 0.0098, 0.0092); link(v(0.024, y, z - 0.026), v(-0.012, y - 0.001, z - 0.032), 0.0092, 0.0084); link(v(-0.012, y - 0.001, z - 0.032), v(-0.021, y, z - 0.012), 0.0084, 0.0074); }
    link(v(0.024, -0.004, 0.012), v(0.023, -0.003, -0.026), 0.0094, 0.0086); link(v(0.023, -0.003, -0.026), v(0.008, -0.006, -0.043), 0.0086, 0.0074); link(v(-0.012, -0.004, 0.03), v(-0.024, 0.001, 0.008), 0.0112, 0.0098); link(v(-0.024, 0.001, 0.008), v(-0.024, 0.002, -0.02), 0.0098, 0.0082);
  } else { // Vorderschaft von unten umgriffen
    palm([[-0.03, -0.03], [0.026, -0.03], [0.034, -0.012], [0.026, -0.008], [-0.028, -0.012]], 0.078, new THREE.Matrix4().setPosition(0, 0, -0.002));
    for (let i = 0; i < 4; i++) { const z = -0.031 + i * 0.0192, h = i === 3 ? 0.88 : 1; link(v(-0.02, -0.022, z), v(-0.036, -0.004, z - 0.003), 0.0096, 0.009); link(v(-0.036, -0.004, z - 0.003), v(-0.034, 0.017 * h, z - 0.005), 0.009, 0.0082); link(v(-0.034, 0.017 * h, z - 0.005), v(-0.027, 0.029 * h, z - 0.006), 0.0082, 0.0072); }
    link(v(0.026, -0.018, 0.022), v(0.036, 0.004, 0.0), 0.0114, 0.0098); link(v(0.036, 0.004, 0.0), v(0.031, 0.022, -0.022), 0.0098, 0.0082);
  }
  const glove = new THREE.Mesh(mergeGeometries(P.map((q) => { const n = q.index ? q.toNonIndexed() : q; n.deleteAttribute('uv'); return n; })), gloveMat); g.add(glove);
  const A = new THREE.Group(), m = (r0: number, r1: number, h: number, y: number, mt: THREE.Material) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, 18), mt); o.position.y = y; o.scale.z = 0.86; A.add(o); };
  m(0.028, 0.032, 0.05, -0.02, gloveMat); m(0.037, 0.0385, 0.012, -0.046, gloveMat); m(0.0385, 0.041, 0.034, -0.068, sleeveMat); m(0.0365, 0.056, 0.4, -0.27, sleeveMat); const btn = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 8, 6), mats.brass); btn.position.set(-s * 0.038, -0.068, 0); A.add(btn);
  A.position.set(s * 0.014, vertical ? -0.05 : -0.022, vertical ? 0.036 : 0.034); A.rotation.set(vertical ? -1.0 : -0.95, 0, left ? -0.62 : 0.3); g.add(A); return g;
}
