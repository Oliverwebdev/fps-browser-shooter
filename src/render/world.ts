import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { type Box, Rng, rayBox, v3 } from '../sim/core';
import { signTex } from './textures';
import type { Surf } from './surfaces';
import { BLOOD } from './bloodmap';
import { type Face, LM } from './lightmap';
import type { Range } from '../sim/range';

export interface Lamp { x: number; y: number; z: number; i: number; /** Leuchtroehre statt Birne. */ tube?: boolean; c?: number[] }
const LAMP_COL = [1.0, 0.93, 0.76] as const;

/** Licht wird beim Laden in die Eckpunkte gebacken: direkte Lampen mit Schatten, Umgebungsverdeckung, ein grober Bodenabprall.
 *  Kostet einmal Rechenzeit und danach nichts. Deshalb schafft das auch ein Handy. */
export class Baker {
  private dirs: [number, number, number][] = []; private cells = new Map<number, Box[]>(); private last: Box | null = null;
  /** Nur Quader in Reichweite der kurzen Verdeckungsstrahlen (1,6 m), je Kubikmeter einmal gesucht. */
  private close(x: number, y: number, z: number) { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), id = (i + 512) * 1048576 + (j + 512) * 1024 + k + 512; let l = this.cells.get(id); if (!l) this.cells.set(id, (l = this.boxes.filter((b) => b.max.x > i - 1.7 && b.min.x < i + 2.7 && b.max.y > j - 1.7 && b.min.y < j + 2.7 && b.max.z > k - 1.7 && b.min.z < k + 2.7))); return l; }
  constructor(private boxes: Box[], private lamps: Lamp[], private amb = 0.52) { const r = new Rng(77); for (let i = 0; i < 14; i++) { const a = i * 2.39996, z = 1 - (i + 0.5) / 14, q = Math.sqrt(1 - z * z); this.dirs.push([Math.cos(a) * q, z, Math.sin(a) * q]); } r.next(); }
  at(x: number, y: number, z: number, nx: number, ny: number, nz: number): [number, number, number] {
    const o = v3(x + nx * 0.03, y + ny * 0.03, z + nz * 0.03), near = this.boxes; let L = 0;
    for (const l of this.lamps) {
      const dx = l.x - o.x, dy = l.y - o.y, dz = l.z - o.z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > 340) continue;
      const d = Math.sqrt(d2), cos = (dx * nx + dy * ny + dz * nz) / d; if (cos <= 0) continue;
      const dir = v3(dx / d, dy / d, dz / d); let vis = 1;
      if (this.last && rayBox(o, dir, this.last.min, this.last.max, d - 0.05) >= 0) vis = 0; else for (const b of near) if (rayBox(o, dir, b.min, b.max, d - 0.05) >= 0) { vis = 0; this.last = b; break; }
      if (vis) L += (l.i * cos * 15) / (d2 + 1.6) * (0.35 + 0.65 * Math.max(0, dy / d));
    }
    // Verdeckung auf der Halbkugel um die Normale
    let ao = 0; const nb = this.close(o.x, o.y, o.z), tx = Math.abs(ny) > 0.9 ? 1 : 0, ty = tx ? 0 : 1;
    let ux = ty * nz, uy = -tx * nz, uz = tx * ny - ty * nx; if (tx) { ux = 0 * nz - 0 * ny; uy = 0 * nx - 1 * nz; uz = 1 * ny - 0 * nx; } const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
    const vx = ny * uz - nz * uy, vy = nz * ux - nx * uz, vz = nx * uy - ny * ux;
    for (const [a, c, b] of this.dirs) { const dir = v3(ux * a + nx * c + vx * b, uy * a + ny * c + vy * b, uz * a + nz * c + vz * b); let t = 1.6; for (const bx of nb) { const h = rayBox(o, dir, bx.min, bx.max, t); if (h >= 0) t = h; } ao += t / 1.6; }
    ao /= this.dirs.length; const e = L * (0.55 + 0.45 * ao) + ao * ao * this.amb;
    return [e * LAMP_COL[0], e * LAMP_COL[1], e * LAMP_COL[2] + ao * 0.05];
  }
}
/** 0 = nur Notlicht, 1 = Strom an. Gilt fuer alle gebackenen Flaechen. */
export const POWER = { value: 1 };
/** Anteil des gleichmaessigen Raumlichts auf gebackenen Flaechen. Klein = Lichtinseln und Schatten. */
export const AMBIENT = { value: 1 };
/** 0 = kein Blut (Einstellung). */
export const GORE = { value: 1 };
/** Nachbearbeitung aus. */
export const LOW = { value: false };
export function bakedMaterial(p: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, envMapIntensity: 0.55, ...p });
  m.onBeforeCompile = (s) => {
    s.uniforms.uPower = POWER; s.uniforms.uAmb = AMBIENT; s.uniforms.uBl = BLOOD.map; s.uniforms.uBr = BLOOD.rect; s.uniforms.uBn = BLOOD.now; s.uniforms.uGore = GORE; s.uniforms.uLa = LM.a; s.uniforms.uLb = LM.b; s.uniforms.uLo = LM.on; s.uniforms.uPw = POWER;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n#ifdef LMAP\nattribute vec2 lm; varying vec2 vLm;\n#endif\nattribute vec3 bake; attribute vec3 bake2; uniform float uPower; varying vec3 vBake; varying vec3 vWP; varying vec3 vWN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBake = bake + bake2 * uPower;\n#ifdef LMAP\nvLm=lm;\n#endif\n vWP=(modelMatrix*vec4(position,1.)).xyz; vWN=mat3(modelMatrix)*normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n\n#ifdef LMAP\nvarying vec2 vLm;\n#endif\nuniform sampler2D uLa,uLb; uniform float uLo,uPw; vec3 gBake; varying vec3 vBake; varying vec3 vWP; varying vec3 vWN; uniform float uAmb,uBn,uGore; uniform sampler2D uBl; uniform vec4 uBr; float gBlood=0.; float gWet=0.; float roughnessPaint=0.; float wh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));} float wn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(wh(i),wh(i+vec3(1,0,0)),f.x),mix(wh(i+vec3(0,1,0)),wh(i+vec3(1,1,0)),f.x),f.y),mix(mix(wh(i+vec3(0,0,1)),wh(i+vec3(1,0,1)),f.x),mix(wh(i+vec3(0,1,1)),wh(i+vec3(1,1,1)),f.x),f.y),f.z);}').replace('#include <color_fragment>', '#include <color_fragment>\n#ifdef GRIME\n{ float a=wn(vWP*.55)*.6+wn(vWP*1.7)*.28+wn(vWP*5.)*.12; float up=abs(vWN.y); float foot=(1.-up)*smoothstep(.55,.0,vWP.y+a*.35-.12); float drip=(1.-up)*smoothstep(.62,.86,wn(vec3(vWP.x*3.2,vWP.y*.22,vWP.z*3.2)))*smoothstep(.2,2.6,vWP.y);\n#ifdef PAINT\n { float e=wn(vWP*vec3(9.,9.,9.))*.5+wn(vWP*26.)*.3+wn(vWP*2.2)*.5; float halls=step(-.02,vWP.x)*step(vWP.x,20.02); float pt=(1.-up)*halls*smoothstep(1.36,1.345,vWP.y)*smoothstep(.98,.93,e); vec3 pc=vec3(.115,.205,.18); diffuseColor.rgb=mix(diffuseColor.rgb,pc*(.75+.7*diffuseColor.g),pt*.92); roughnessPaint=pt; }\n#endif\n diffuseColor.rgb*=mix(.74,1.16,a); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.36,.34,.28),clamp(foot*.85+drip*.5,0.,1.)); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.86,.74),smoothstep(.55,.8,wn(vWP*.9+7.))*(1.-up)*.6);\n if(vWN.y>.9&&vWP.y<.05&&uGore>0.){ vec2 bu=(vWP.xz-uBr.xy)/uBr.zw; vec2 bl=texture2D(uBl,bu).rg; float thick=smoothstep(.12,.85,bl.r+(a-.5)*.16); float old=clamp((uBn-bl.g/max(bl.r,.05))*600./75.,0.,1.); vec3 bc=mix(vec3(.075,.003,.002),vec3(.036,.011,.007),old); diffuseColor.rgb=mix(diffuseColor.rgb*mix(vec3(1.),vec3(.72,.42,.36),smoothstep(.05,.3,bl.r)),bc*(.7+a*.6),thick*.95); gBlood=thick; gWet=thick*(1.-old*.8); }\n }\n#endif').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.42,roughnessPaint*.8); roughnessFactor=mix(mix(roughnessFactor,.62,gBlood),.07,gWet);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor*=1.-gBlood;').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(mix(normal,normalize(vNormal),gWet*.8));').replace('#include <lights_fragment_begin>', '#include <lights_fragment_begin>\ngBake=vBake;\n#ifdef LMAP\nif(uLo>0.){ vec3 l=texture2D(uLa,vLm).rgb*.72+texture2D(uLb,vLm).rgb*uPw*.38; gBake=mix(vBake,l,uLo); }\n#endif\nirradiance = irradiance * uAmb * (1.-uLo*.75) + gBake * 2.4;')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectSpecular *= min(1.0, dot(gBake, vec3(0.4)));');
  };
  return m;
}
const grimed = (m: THREE.MeshStandardMaterial, paint = false, lmap = false) => { m.defines = { ...m.defines, GRIME: '', ...(paint ? { PAINT: '' } : {}), ...(lmap ? { LMAP: '' } : {}) }; return m; };
/** Gibt festen Einbauten dasselbe Licht wie den Waenden, statt sie gleichmaessig auszuleuchten. */
export function bakeObjects(root: THREE.Object3D, b1: Baker, b2: Baker | null, surf: Record<string, Surf>, coarse = false) {
  const cache = new Map<THREE.Material, THREE.MeshStandardMaterial>(), v = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3(); root.updateMatrixWorld(true);
  root.traverse((o) => { if (!(o instanceof THREE.Mesh) || Array.isArray(o.material) || !(o.material instanceof THREE.MeshStandardMaterial) || o.material.transparent || o.userData.nobake || (o as THREE.InstancedMesh).isInstancedMesh) return; const g = (o.geometry as THREE.BufferGeometry) = o.geometry.clone(), P = g.attributes.position!, N = g.attributes.normal!, c = P.count, K = new Float32Array(c * 3), K2 = new Float32Array(c * 3); nm.getNormalMatrix(o.matrixWorld); const memo = new Map<string, [number, number, number][]>(); g.computeBoundingSphere(); const tiny = g.boundingSphere!.radius < (coarse ? 1.2 : 0.35), mid = g.boundingSphere!.center.clone().applyMatrix4(o.matrixWorld);
    for (let i = 0; i < c; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); if (tiny) { n.set(Math.round(n.x), Math.round(n.y), Math.round(n.z)); if (n.lengthSq() < 0.1) n.y = 1; n.normalize(); v.copy(mid); } const k = `${v.x.toFixed(1)},${v.y.toFixed(1)},${v.z.toFixed(1)},${n.x.toFixed(1)},${n.y.toFixed(1)},${n.z.toFixed(1)}`; let r = memo.get(k); if (!r) memo.set(k, (r = [b1.at(v.x + n.x * 0.12, v.y + n.y * 0.12, v.z + n.z * 0.12, n.x, n.y, n.z), b2 ? b2.at(v.x + n.x * 0.12, v.y + n.y * 0.12, v.z + n.z * 0.12, n.x, n.y, n.z) : [0, 0, 0]])); K.set(r[0]!, i * 3); K2.set(r[1]!, i * 3); }
    g.setAttribute('bake', new THREE.BufferAttribute(K, 3)); g.setAttribute('bake2', new THREE.BufferAttribute(K2, 3)); const m = o.material; let q = cache.get(m); if (!q) { const s = m.metalness > 0.15 ? surf.metal! : null; q = bakedMaterial({ vertexColors: false, color: m.color, map: m.map ?? (s ? s.map : null), normalMap: s ? s.normal : null, roughnessMap: s ? s.orm : null, metalnessMap: s ? s.orm : null, roughness: s ? 1 : m.roughness, metalness: s ? 1 : m.metalness, emissive: m.emissive, emissiveMap: m.emissiveMap, emissiveIntensity: m.emissiveIntensity, side: m.side }); if (s) q.color.multiplyScalar(1.5); cache.set(m, q); } o.material = q; });
}
/** Zerlegt Quader in ein Raster, backt Licht und fasst nach Material zusammen: ein Zeichenaufruf je Material. Verdeckte Felder fallen ganz weg, an jeder Kante liegt eine Rasterlinie. */
export function buildWorld(all: Box[], lamps: Lamp[], cell: number, surf: Record<string, Surf>, o: { lamps2?: Lamp[]; ambient?: number; paint?: boolean; hull?: readonly [number, number, number, number, number, number]; atlas?: { size: number; texel: number } } = {}): { faces: Face[]; solid: Box[]; baker2: Baker | null; group: THREE.Group; baker: Baker; surf: Record<string, Surf> } {
  const boxes = all.filter((b) => b.mat !== 'glass'), baker = new Baker(boxes, lamps, o.ambient), baker2 = o.lamps2 ? new Baker(boxes, o.lamps2, 0.2) : null, group = new THREE.Group(), by = new Map<string, THREE.BufferGeometry[]>(), col = new THREE.Color(), H = o.hull ?? [-8.4, 0, -1e3, 8.4, 4.9, 1e3];
  const A3 = (b: Box) => ({ b, mn: [b.min.x, b.min.y, b.min.z], mx: [b.max.x, b.max.y, b.max.z] }), L = boxes.map(A3), hidden = (p: number[], self: Box) => p[0]! < H[0] || p[1]! < H[1] || p[2]! < H[2] || p[0]! > H[3] || p[1]! > H[4] || p[2]! > H[5] || L.some((q) => q.b !== self && p[0]! > q.mn[0]! && p[0]! < q.mx[0]! && p[1]! > q.mn[1]! && p[1]! < q.mx[1]! && p[2]! > q.mn[2]! && p[2]! < q.mx[2]!);
  /* Lichtbild: jede sichtbare Quaderseite bekommt ein Feld im Atlas, Zeile fuer Zeile gepackt */ const faces: Face[] = [], at = o.atlas; let ax0 = 1, ay0 = 1, row = 0; const place = (w: number, h: number) => { const S = at!.size; if (ax0 + w + 2 > S) { ax0 = 1; ay0 += row + 2; row = 0; } if (ay0 + h + 1 > S) return null; const r = { x: ax0, y: ay0 }; ax0 += w + 2; row = Math.max(row, h); return r; };
  for (const { b, mn, mx } of L) {
    const s = surf[b.mat] ?? surf.concrete!, P: number[] = [], N: number[] = [], U: number[] = [], C: number[] = [], K: number[] = [], K2: number[] = [], M: number[] = [], I: number[] = []; col.set(b.tint ?? 0xffffff);
    for (let ax = 0; ax < 3; ax++) for (const sg of [-1, 1]) {
      const u = (ax + 1) % 3, v = (ax + 2) % 3, f = (sg > 0 ? mx : mn)[ax]!, n = [0, 0, 0]; n[ax] = sg;
      const touch = L.filter((q) => q.b !== b && q.mn[ax]! < f + 0.02 && q.mx[ax]! > f - 0.02 && q.mn[u]! < mx[u]! && q.mx[u]! > mn[u]! && q.mn[v]! < mx[v]! && q.mx[v]! > mn[v]!);
      const lines = (a: number) => { const c = [mn[a]!, mx[a]!]; for (const q of touch) for (const e of [q.mn[a]!, q.mx[a]!]) if (e > mn[a]! + 0.01 && e < mx[a]! - 0.01) c.push(e); c.sort((x, y) => x - y); const r = [c[0]!]; for (const e of c) { const p = r[r.length - 1]!, d = e - p; if (d < 0.005) continue; const k = Math.ceil(d / cell); for (let i = 1; i <= k; i++) r.push(p + (d * i) / k); } return r; }, gu = lines(u), gv = lines(v), nu = gu.length - 1, nv = gv.length - 1, vis: boolean[] = [], id = new Map<number, number>();
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const p = [0, 0, 0]; p[ax] = f + sg * 0.01; p[u] = (gu[i]! + gu[i + 1]!) / 2; p[v] = (gv[j]! + gv[j + 1]!) / 2; vis.push(!hidden(p, b)); }
      let fc: Face | null = null; if (at && vis.includes(true)) { /* nur der sichtbare Ausschnitt braucht Platz */ let i0 = nu, i1 = 0, j0 = nv, j1 = 0; vis.forEach((q, k) => { if (!q) return; const i = Math.floor(k / nv), j = k % nv; i0 = Math.min(i0, i); i1 = Math.max(i1, i + 1); j0 = Math.min(j0, j); j1 = Math.max(j1, j + 1); }); const u0 = gu[i0]!, u1 = gu[i1]!, v0 = gv[j0]!, v1 = gv[j1]!, w = Math.max(2, Math.min(at.size - 4, Math.ceil((u1 - u0) / at.texel) + 1)), h = Math.max(2, Math.min(at.size - 4, Math.ceil((v1 - v0) / at.texel) + 1)), r = place(w, h); if (r) faces.push((fc = { b: boxes.indexOf(b), ax, sg, x: r.x, y: r.y, w, h, r: [u0, v0, u1, v1] })); else console.warn('Lichtatlas voll'); }
      const vert = (i: number, j: number) => { const k = i * (nv + 1) + j; let r = id.get(k); if (r !== undefined) return r; r = P.length / 3; id.set(k, r); const p = [0, 0, 0]; p[ax] = f; p[u] = gu[i]!; p[v] = gv[j]!; let du = 0, dv = 0; for (const [a, c] of [[-1, -1], [-1, 0], [0, -1], [0, 0]] as const) { const x = i + a, y = j + c; if (x < 0 || y < 0 || x >= nu || y >= nv || !vis[x * nv + y]) continue; du += a ? -1 : 1; dv += c ? -1 : 1; }
        const q = [...p]; q[u]! += Math.sign(du) * 0.03; q[v]! += Math.sign(dv) * 0.03; P.push(p[0]!, p[1]!, p[2]!); N.push(n[0]!, n[1]!, n[2]!); K.push(...baker.at(q[0]!, q[1]!, q[2]!, n[0]!, n[1]!, n[2]!)); if (baker2) K2.push(...baker2.at(q[0]!, q[1]!, q[2]!, n[0]!, n[1]!, n[2]!)); else K2.push(0, 0, 0); C.push(col.r, col.g, col.b); if (fc) M.push((fc.x + 0.5 + ((p[u]! - fc.r[0]) / (fc.r[2] - fc.r[0])) * (fc.w - 1)) / at!.size, (fc.y + 0.5 + ((p[v]! - fc.r[1]) / (fc.r[3] - fc.r[1])) * (fc.h - 1)) / at!.size); else M.push(0, 0); U.push((ax === 0 ? p[2]! : p[0]!) / s.scale, (ax === 1 ? p[2]! : p[1]!) / s.scale); return r; };
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { if (!vis[i * nv + j]) continue; const a = vert(i, j), d = vert(i + 1, j), a1 = vert(i, j + 1), d1 = vert(i + 1, j + 1); if (sg > 0) I.push(a, d, a1, d, d1, a1); else I.push(a, a1, d, d, a1, d1); }
    }
    if (!P.length) continue;
    const g = new THREE.BufferGeometry(); const f = (k: string, a: number[], n: number) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); f('position', P, 3); f('normal', N, 3); f('uv', U, 2); f('color', C, 3); f('bake', K, 3); f('bake2', K2, 3); if (at) f('lm', M, 2); g.setIndex(I);
    (by.get(b.mat) ?? by.set(b.mat, []).get(b.mat)!).push(g);
  }
  for (const [mat, gs] of by) { const s = surf[mat] ?? surf.concrete!; const m = new THREE.Mesh(mergeGeometries(gs), grimed(bakedMaterial({ map: s.map, normalMap: s.normal, normalScale: new THREE.Vector2(s.bump, s.bump), roughnessMap: s.orm, metalnessMap: s.orm, roughness: 1, metalness: 1 }), !!o.paint && mat === 'concrete', !!at)); m.matrixAutoUpdate = false; group.add(m); }
  return { group, baker, baker2, surf, faces, solid: boxes };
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
