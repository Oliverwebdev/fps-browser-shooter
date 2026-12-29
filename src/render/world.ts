import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { type Box, Rng, rayBox, v3 } from '../sim/core';
import { type Surf, signTex, surfaces } from './textures';
import type { Range } from '../sim/range';

export interface Lamp { x: number; y: number; z: number; i: number }
const LAMP_COL = [1.0, 0.93, 0.76] as const;

/** Licht wird beim Laden in die Eckpunkte gebacken: direkte Lampen mit Schatten, Umgebungsverdeckung, ein grober Bodenabprall.
 *  Kostet einmal Rechenzeit und danach nichts. Deshalb schafft das auch ein Handy. */
export class Baker {
  private dirs: [number, number, number][] = [];
  constructor(private boxes: Box[], private lamps: Lamp[], private amb = 0.52) { const r = new Rng(77); for (let i = 0; i < 14; i++) { const a = i * 2.39996, z = 1 - (i + 0.5) / 14, q = Math.sqrt(1 - z * z); this.dirs.push([Math.cos(a) * q, z, Math.sin(a) * q]); } r.next(); }
  at(x: number, y: number, z: number, nx: number, ny: number, nz: number): [number, number, number] {
    const o = v3(x + nx * 0.03, y + ny * 0.03, z + nz * 0.03), near = this.boxes; let L = 0;
    for (const l of this.lamps) {
      const dx = l.x - o.x, dy = l.y - o.y, dz = l.z - o.z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > 340) continue;
      const d = Math.sqrt(d2), cos = (dx * nx + dy * ny + dz * nz) / d; if (cos <= 0) continue;
      const dir = v3(dx / d, dy / d, dz / d); let vis = 1;
      for (const b of near) if (rayBox(o, dir, b.min, b.max, d - 0.05) >= 0) { vis = 0; break; }
      if (vis) L += (l.i * cos * 15) / (d2 + 1.6) * (0.35 + 0.65 * Math.max(0, dy / d));
    }
    // Verdeckung auf der Halbkugel um die Normale
    let ao = 0; const tx = Math.abs(ny) > 0.9 ? 1 : 0, ty = tx ? 0 : 1;
    let ux = ty * nz, uy = -tx * nz, uz = tx * ny - ty * nx; if (tx) { ux = 0 * nz - 0 * ny; uy = 0 * nx - 1 * nz; uz = 1 * ny - 0 * nx; } const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
    const vx = ny * uz - nz * uy, vy = nz * ux - nx * uz, vz = nx * uy - ny * ux;
    for (const [a, c, b] of this.dirs) { const dir = v3(ux * a + nx * c + vx * b, uy * a + ny * c + vy * b, uz * a + nz * c + vz * b); let t = 1.6; for (const bx of near) { const h = rayBox(o, dir, bx.min, bx.max, t); if (h >= 0) t = h; } ao += t / 1.6; }
    ao /= this.dirs.length; const e = L * (0.55 + 0.45 * ao) + ao * ao * this.amb;
    return [e * LAMP_COL[0], e * LAMP_COL[1], e * LAMP_COL[2] + ao * 0.05];
  }
}
/** 0 = nur Notlicht, 1 = Strom an. Gilt fuer alle gebackenen Flaechen. */
export const POWER = { value: 1 };
/** Anteil des gleichmaessigen Raumlichts auf gebackenen Flaechen. Klein = Lichtinseln und Schatten. */
export const AMBIENT = { value: 1 };
export function bakedMaterial(p: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ ...p, vertexColors: true, envMapIntensity: 0.32 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uPower = POWER; s.uniforms.uAmb = AMBIENT;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 bake; attribute vec3 bake2; uniform float uPower; varying vec3 vBake;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBake = bake + bake2 * uPower;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vBake; uniform float uAmb;').replace('#include <lights_fragment_begin>', '#include <lights_fragment_begin>\nirradiance = irradiance * uAmb + vBake * 2.4;')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectSpecular *= min(1.0, dot(vBake, vec3(0.4)));');
  };
  return m;
}
/** Zerlegt Quader in ein Raster, backt Licht und fasst nach Material zusammen: ein Zeichenaufruf je Material. */
export function buildWorld(boxes: Box[], lamps: Lamp[], cell: number, o: { lamps2?: Lamp[]; ambient?: number; outside?: (x: number, y: number, z: number) => boolean } = {}): { baker2: Baker | null; group: THREE.Group; baker: Baker; surf: Record<string, Surf> } {
  const surf = surfaces(), baker = new Baker(boxes, lamps, o.ambient), baker2 = o.lamps2 ? new Baker(boxes, o.lamps2, 0.2) : null, group = new THREE.Group(), by = new Map<string, THREE.BufferGeometry[]>(), col = new THREE.Color();
  const inside = (x: number, y: number, z: number, self: Box) => boxes.some((b) => b !== self && x > b.min.x && x < b.max.x && y > b.min.y && y < b.max.y && z > b.min.z && z < b.max.z);
  for (const b of boxes) {
    const s = surf[b.mat] ?? surf.concrete!, P: number[] = [], N: number[] = [], U: number[] = [], C: number[] = [], K: number[] = [], K2: number[] = [], I: number[] = []; col.set(b.tint ?? 0xffffff);
    const mn = [b.min.x, b.min.y, b.min.z], mx = [b.max.x, b.max.y, b.max.z];
    for (let ax = 0; ax < 3; ax++) for (const sg of [-1, 1]) {
      const u = (ax + 1) % 3, v = (ax + 2) % 3, lu = mx[u]! - mn[u]!, lv = mx[v]! - mn[v]!, nu = Math.max(1, Math.ceil(lu / cell)), nv = Math.max(1, Math.ceil(lv / cell));
      const n = [0, 0, 0]; n[ax] = sg; const c = [0, 0, 0]; c[ax] = (sg > 0 ? mx : mn)[ax]!; c[u] = mn[u]! + lu / 2; c[v] = mn[v]! + lv / 2;
      if (o.outside ? o.outside(c[0]! + n[0]! * 0.05, c[1]! + n[1]! * 0.05, c[2]! + n[2]! * 0.05) : c[1]! + n[1]! * 0.05 < 0 || Math.abs(c[0]! + n[0]! * 0.05) > 8.4 || c[1]! + n[1]! * 0.05 > 4.9) continue; // Aussenseiten sieht niemand
      const base = P.length / 3;
      for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
        const p = [0, 0, 0]; p[ax] = c[ax]!; p[u] = mn[u]! + (lu * i) / nu; p[v] = mn[v]! + (lv * j) / nv;
        // Zum Backen minimal zur Mitte ruecken, sonst werden Kanten schwarz
        const q = [...p]; q[u]! += (c[u]! - p[u]!) * 0.02 + Math.sign(c[u]! - p[u]!) * 0.02; q[v]! += (c[v]! - p[v]!) * 0.02 + Math.sign(c[v]! - p[v]!) * 0.02;
        const hid = inside(q[0]! + n[0]! * 0.02, q[1]! + n[1]! * 0.02, q[2]! + n[2]! * 0.02, b), l = hid ? ([0.02, 0.02, 0.02] as const) : baker.at(q[0]!, q[1]!, q[2]!, n[0]!, n[1]!, n[2]!);
        P.push(p[0]!, p[1]!, p[2]!); N.push(n[0]!, n[1]!, n[2]!); K.push(...l); if (baker2 && !hid) K2.push(...baker2.at(q[0]!, q[1]!, q[2]!, n[0]!, n[1]!, n[2]!)); else K2.push(0, 0, 0); C.push(col.r, col.g, col.b);
        const hu = ax === 0 ? p[2]! : p[0]!, hv = ax === 1 ? p[2]! : p[1]!; U.push(hu / s.scale, hv / s.scale);
      }
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = base + i * (nv + 1) + j, d = a + nv + 1; if (sg > 0) I.push(a, d, a + 1, d, d + 1, a + 1); else I.push(a, a + 1, d, d, a + 1, d + 1); }
    }
    if (!P.length) continue;
    const g = new THREE.BufferGeometry(); const f = (k: string, a: number[], n: number) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); f('position', P, 3); f('normal', N, 3); f('uv', U, 2); f('color', C, 3); f('bake', K, 3); f('bake2', K2, 3); g.setIndex(I);
    (by.get(b.mat) ?? by.set(b.mat, []).get(b.mat)!).push(g);
  }
  for (const [mat, gs] of by) { const s = surf[mat] ?? surf.concrete!; const m = new THREE.Mesh(mergeGeometries(gs), bakedMaterial({ map: s.map, normalMap: s.normal, roughness: s.rough, metalness: s.metal })); m.matrixAutoUpdate = false; group.add(m); }
  return { group, baker, baker2, surf };
}
const plane = (g: THREE.Group, tex: THREE.Texture, w: number, h: number, x: number, y: number, z: number, ry = 0, lit = 0.8) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(lit, lit, lit * 0.94) })); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };

export function rangeDressing(lamps: Lamp[]): THREE.Group {
  const g = new THREE.Group();
  const on = new THREE.MeshBasicMaterial({ color: new THREE.Color(5.5, 5.1, 4.1) }), dim = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.2, 0.8) }), cas = new THREE.MeshStandardMaterial({ color: 0x55594f, roughness: 0.6, metalness: 0.4 });
  for (const l of lamps) {
    const a = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.09, 1.9), cas); a.position.set(l.x, l.y + 0.12, l.z); g.add(a);
    for (const o of [-0.1, 0.1]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.7, 6), l.i > 0.5 ? on : dim); t.rotation.x = Math.PI / 2; t.position.set(l.x + o, l.y + 0.05, l.z); g.add(t); }
    for (const o of [-0.7, 0.7]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.45, 4), cas); r.position.set(l.x, l.y + 0.38, l.z + o); g.add(r); }
  }
  const paper = '#cfc8ae', ink = '#23261f', red = '#8c2f22';
  plane(g, signTex([{ t: 'SCHIESSSTAND B', s: 104, b: true }, { t: 'Ebene −4, nur dienstliche Schüsse', s: 38 }], 1024, 200, '#d8d1b6', ink), 2.6, 0.5, 0, 3.15, -0.74);
  plane(g, signTex([{ t: 'GEHÖRSCHUTZ', s: 90, b: true }, { t: 'IST PFLICHT', s: 60 }], 512, 256, '#31506b', '#e8e4d2'), 1.1, 0.55, -7.99, 2.1, 1.6, Math.PI / 2);
  plane(g, signTex([{ t: 'Ausgebildet wird,', s: 52 }, { t: 'wer sich bewegt.', s: 52 }, { t: 'Ausbildungsleitung, 14. Mai', s: 30 }], 512, 360, paper, ink), 0.72, 0.5, 7.99, 1.9, 1.2, -Math.PI / 2);
  // Feuerlinie und Entfernungsmarken
  for (const m of [10, 20, 30, 40, 50]) { const t = signTex([{ t: String(m), s: 190, b: true }], 256, 256, 'rgb(205,199,176)', red, false); plane(g, t, 0.8, 0.8, -7.99, 2.35, -m, Math.PI / 2, 0.62); plane(g, t, 0.8, 0.8, 7.99, 2.35, -m, -Math.PI / 2, 0.62); }
  const line = new THREE.Mesh(new THREE.PlaneGeometry(16, 0.12), new THREE.MeshStandardMaterial({ color: 0xb8892b, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 })); line.rotation.x = -Math.PI / 2; line.position.set(0, 0.006, -0.35); g.add(line);
  return g;
}
/** Klappscheiben aus Stahl: Umriss eines Angestellten, mit Stempelfeld als Rumpf. */
export class TargetView {
  group = new THREE.Group(); private items: { hinge: THREE.Group; plate: THREE.Mesh; mat: THREE.MeshStandardMaterial }[] = [];
  constructor(private range: Range) {
    const s = new THREE.Shape(); s.moveTo(-0.17, 0.1); s.lineTo(-0.19, 0.82); s.lineTo(-0.25, 0.9); s.lineTo(-0.25, 1.36); s.quadraticCurveTo(-0.24, 1.46, -0.1, 1.48); s.lineTo(-0.07, 1.52); s.quadraticCurveTo(-0.14, 1.58, -0.13, 1.66); s.quadraticCurveTo(-0.12, 1.79, 0, 1.79); s.quadraticCurveTo(0.12, 1.79, 0.13, 1.66); s.quadraticCurveTo(0.14, 1.58, 0.07, 1.52); s.lineTo(0.1, 1.48); s.quadraticCurveTo(0.24, 1.46, 0.25, 1.36); s.lineTo(0.25, 0.9); s.lineTo(0.19, 0.82); s.lineTo(0.17, 0.1);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.024, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1 }); geo.translate(0, 0, -0.012);
    const face = signTex([{ t: 'PK-7', s: 70, b: true }], 256, 256, '#d3cbb0', '#23261f'), foot = new THREE.BoxGeometry(0.6, 0.1, 0.35), fm = new THREE.MeshStandardMaterial({ color: 0x33362f, roughness: 0.6, metalness: 0.5 });
    const bell = signTex([{ t: 'EIGNUNGSPRÜFUNG', s: 56, b: true }, { t: 'zum Beginn', s: 40 }, { t: 'hier anschießen', s: 40 }], 512, 512, '#8c2f22', '#eee6cc');
    for (const t of range.targets) {
      const hinge = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: 0xc8a24a, roughness: 0.55, metalness: 0.25, emissive: 0xffb347, emissiveIntensity: 0 });
      let plate: THREE.Mesh;
      if (t.def.start) { plate = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.68, 0.05), [fm, fm, fm, fm, new THREE.MeshStandardMaterial({ map: bell, roughness: 0.6, emissive: 0xffffff, emissiveMap: bell, emissiveIntensity: 0.22 }), fm]); plate.position.y = 1.49; const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.15, 0.05), fm); post.position.y = 0.57; hinge.add(post); }
      else { plate = new THREE.Mesh(geo, mat); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.24), new THREE.MeshStandardMaterial({ map: face, roughness: 0.7 })); f.position.set(0, 1.16, 0.0195); plate.add(f); }
      hinge.add(plate); const base = new THREE.Mesh(foot, fm); base.position.y = 0.05; const root = new THREE.Group(); root.add(base, hinge); this.group.add(root); this.items.push({ hinge, plate, mat }); root.userData.t = t;
      if (t.def.rail) { const rail = new THREE.Mesh(new THREE.BoxGeometry(t.def.rail + 0.7, 0.03, 0.12), fm); rail.position.set(t.def.x, 0.015, t.def.z); this.group.add(rail); }
    }
  }
  update(time: number) {
    this.range.targets.forEach((t, i) => { const it = this.items[i]!; it.hinge.parent!.position.set(t.pos.x, 0, t.pos.z); it.hinge.rotation.x = -(1 - t.up) * 1.5 + Math.sin(time * 62) * t.wobble * t.wobble * 0.05; it.mat.emissiveIntensity = t.wobble > 0.82 ? 0.7 : 0; });
  }
}
