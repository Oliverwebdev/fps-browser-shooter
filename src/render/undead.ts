import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Horde } from '../sim/horde';
/** Die ganze Horde in einem Zeichenaufruf. Gang, Schlag, Zucken und Sturz rechnet die Grafikkarte je Eckpunkt aus sechs Zahlen pro Figur. */
export class HordeView {
  mesh: THREE.InstancedMesh; private a: THREE.InstancedBufferAttribute; private b: THREE.InstancedBufferAttribute; private o = new THREE.Object3D();
  constructor(private max = 256) {
    const P: THREE.BufferGeometry[] = [], C = new THREE.Color(); const add = (g: THREE.BufferGeometry, bone: number, col: number, cloth: number) => { const n = g.index ? g.toNonIndexed() : g; n.deleteAttribute('uv'); const c = n.attributes.position!.count, B = new Float32Array(c).fill(bone), K = new Float32Array(c * 3), L = new Float32Array(c).fill(cloth); C.set(col); for (let i = 0; i < c; i++) K.set([C.r, C.g, C.b], i * 3); n.setAttribute('bone', new THREE.BufferAttribute(B, 1)); n.setAttribute('color', new THREE.BufferAttribute(K, 3)); n.setAttribute('cloth', new THREE.BufferAttribute(L, 1)); P.push(n); };
    const lim = (r0: number, r1: number, y0: number, y1: number, x: number, bone: number, col: number, cl: number, sz = 1) => { const g = new THREE.CylinderGeometry(r1, r0, y1 - y0, 7, 1); g.scale(1, 1, sz); g.translate(x, (y0 + y1) / 2, 0); add(g, bone, col, cl); }; const bx = (w: number, h: number, d: number, x: number, y: number, z: number, bone: number, col: number, cl = 0) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); add(g, bone, col, cl); };
    const skin = 0x8f9a82, cl = 0xffffff, dark = 0x1f1d1a; lim(0.15, 0.17, 0.82, 1.0, 0, 0, dark, 0, 0.72); lim(0.155, 0.2, 0.98, 1.3, 0, 1, cl, 1, 0.62); lim(0.2, 0.1, 1.3, 1.43, 0, 1, cl, 1, 0.62); bx(0.11, 0.25, 0.02, 0, 1.22, -0.118, 1, 0xd8d2bc); bx(0.035, 0.24, 0.02, 0, 1.2, -0.13, 1, 0x6b211a); bx(0.07, 0.045, 0.02, 0.1, 1.27, -0.125, 1, 0xe9e1c9);
    lim(0.05, 0.05, 1.4, 1.5, 0, 2, skin, 0); { const h = new THREE.SphereGeometry(0.108, 9, 7); h.scale(0.86, 1.18, 1); h.translate(0, 1.58, -0.01); add(h, 2, skin, 0); const r = new THREE.SphereGeometry(0.112, 8, 5, 0, 6.3, 0, 1.25); r.scale(0.88, 1.1, 1.02); r.translate(0, 1.6, 0.012); add(r, 2, 0x2a251f, 0); } bx(0.03, 0.02, 0.012, 0.038, 1.59, -0.105, 2, 0xfff0b0, -1); bx(0.03, 0.02, 0.012, -0.038, 1.59, -0.105, 2, 0xfff0b0, -1); bx(0.075, 0.035, 0.02, 0, 1.508, -0.098, 2, 0x2a0f0c);
    for (const s of [-1, 1]) { const q = s > 0 ? 0 : 1; lim(0.045, 0.058, 1.1, 1.4, s * 0.235, 3 + q, cl, 1); lim(0.036, 0.045, 0.86, 1.12, s * 0.235, 5 + q, cl, 1); bx(0.06, 0.13, 0.035, s * 0.235, 0.79, 0, 5 + q, skin); lim(0.066, 0.086, 0.45, 0.86, s * 0.095, 7 + q, dark, 0.5); lim(0.048, 0.064, 0.08, 0.47, s * 0.095, 9 + q, dark, 0.5); bx(0.085, 0.08, 0.24, s * 0.095, 0.04, -0.05, 9 + q, 0x14110f); }
    // Hausmeister: hochgeklappter Schweissschirm, Werkzeuggurt, Schluesselbund. Bei allen anderen auf null geschrumpft (cloth -2).
    { const g = new THREE.CylinderGeometry(0.13, 0.12, 0.2, 10, 1, true, -1.15, 2.3); g.rotateX(-1.15); g.translate(0, 1.74, -0.09); add(g, 2, 0x8a8f88, -2); } bx(0.27, 0.05, 0.02, 0, 1.69, -0.12, 2, 0x23282a, -2); bx(0.36, 0.07, 0.25, 0, 0.98, 0, 0, 0x6b4a22, -2); bx(0.05, 0.16, 0.03, 0.17, 0.88, -0.08, 0, 0xc9a23a, -2); bx(0.04, 0.3, 0.04, 0.235, 0.7, -0.12, 5, 0x5b605c, -2); bx(0.08, 0.07, 0.15, 0.235, 0.56, -0.12, 5, 0x3a3e3c, -2);
    const geo = mergeGeometries(P); geo.computeVertexNormals(); this.a = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); this.b = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); this.a.setUsage(THREE.DynamicDrawUsage); this.b.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('ia', this.a); geo.setAttribute('ib', this.b);
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, envMapIntensity: 0.5 });
    mat.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute float bone; attribute float cloth; attribute vec4 ia; attribute vec4 ib; varying float vGlow; varying float vCloth; varying vec3 vCl;
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);} mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
void piv(inout vec3 p,inout vec3 n,vec3 o,mat3 m){p=m*(p-o)+o;n=m*n;}
void pose(inout vec3 p,inout vec3 n){ float ph=ia.x,mv=ia.y,fl=ia.z,dd=ia.w,at=ib.x,ln=ib.y,sd=ib.z; int b=int(bone+.5); float s=sin(ph),c=cos(ph); float limp=1.-sd*.45;
 if(b==5||b==6){float k=b==5?1.:-1.;piv(p,n,vec3(k*.235,1.11,0.),rx(.5+.25*sin(ph*.5+sd*9.)+at*.3));}
 if(b==3||b==4||b==5||b==6){float k=(b==3||b==5)?1.:-1.;float reach=(k>0.?sd:1.-sd)*.95+.55;piv(p,n,vec3(k*.235,1.38,0.),rx(reach+k*s*.35*mv+at*(1.1+k*.3))*rz(k*(.1+fl*.5)));}
 if(b==9||b==10){float k=b==9?1.:-1.;float q=k*s;piv(p,n,vec3(k*.095,.46,0.),rx(-max(0.,-(k*c))*.95*mv-.08));}
 if(b>=7){float k=(b==7||b==9)?1.:-1.;piv(p,n,vec3(k*.095,.86,0.),rx(k*s*.52*mv*(k>0.?1.:limp)));}
 if(b==2){piv(p,n,vec3(0.,1.45,0.),rx(-ln*.75-fl*.7)*rz((sd-.5)*.7+.09*sin(ph*.7)));}
 if(b>=1&&b<=6){piv(p,n,vec3(0.,.95,0.),rx(-ln+fl*.6)*rz(s*.07*mv+(sd-.5)*.16));}
 p.y+=abs(c)*.035*mv-.02*mv; if(dd>0.){float f=min(1.,dd*2.1);f=f*f;float side=sd>.5?1.:-1.;piv(p,n,vec3(0.,.05,0.),rx(side*f*1.5));p.y+=.1*f-max(0.,dd-2.6)*.35;}}`)
        .replace('#include <beginnormal_vertex>', 'vec3 zp=position; if(cloth<-1.5&&ib.w<2.5)zp=vec3(0.,1.,0.); vec3 objectNormal=normal; pose(zp,objectNormal);').replace('#include <begin_vertex>', 'vec3 transformed=zp; vGlow=(cloth<-.5&&cloth>-1.5)?1.:0.; vCloth=max(cloth,0.); vCl=ib.w<.5?vec3(.16,.19,.21):ib.w<1.5?vec3(.24,.2,.13):ib.w<2.5?vec3(.1,.22,.21):vec3(.62,.25,.05);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow; varying float vCloth; varying vec3 vCl;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=mix(vec3(1.),vCl,step(.75,vCloth));').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vGlow*vec3(1.5,1.1,.45);');
    };
    this.mesh = new THREE.InstancedMesh(geo, mat, max); this.mesh.frustumCulled = false; this.mesh.count = 0;
  }
  update(h: Horde, alpha: number) { let n = 0; for (const u of h.list) { if (n >= this.max || u.role === 'pruefkoerper' || (!u.alive && u.dead > 4)) continue; this.o.position.set(u.pos.x + u.vx * alpha / 60, u.pos.y, u.pos.z + u.vz * alpha / 60); this.o.rotation.y = u.yaw; this.o.updateMatrix(); this.mesh.setMatrixAt(n, this.o.matrix); this.a.setXYZW(n, u.phase, Math.min(1, Math.hypot(u.vx, u.vz) / 1.2), u.flinch, u.dead); this.b.setXYZW(n, u.hold && u.role === 'hausmeister' ? Math.max(0, Math.sin(performance.now() / 1000 * 6.283)) : u.atkT < 0 ? 0 : Math.sin(Math.min(1, u.atkT / 0.8) * 3.14), u.lean, u.seed, u.role === 'hausmeister' ? 3 : u.kind); n++; } this.mesh.count = n; this.mesh.instanceMatrix.needsUpdate = this.a.needsUpdate = this.b.needsUpdate = true; }
}
