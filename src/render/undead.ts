import * as THREE from 'three';
import Gen from './bodygen.worker?worker&inline';
import type { Horde, Undead } from '../sim/horde';
import { GORE } from './world';
const NOISE = `float hh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float nn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float ff(vec3 p){return nn(p)*.5+nn(p*2.1)*.27+nn(p*4.3)*.15+nn(p*8.7)*.08;}`;
const POSE = `mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);} mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
void piv(inout vec3 p,inout vec3 n,vec3 o,mat3 m){p=m*(p-o)+o;n=m*n;}
void pose(int b,inout vec3 p,inout vec3 n){ float ph=ia.x,mv=ia.y,fl=ia.z,dd=ia.w,at=ib.x,ln=ib.y,sd=ib.z; float s=sin(ph),c=cos(ph); float limp=1.-sd*.45;
 if(b==5||b==6){float k=b==5?1.:-1.;piv(p,n,vec3(k*.236,1.11,0.),rx(.5+.25*sin(ph*.5+sd*9.)+at*.3));}
 if(b>=3&&b<=6){float k=(b==3||b==5)?1.:-1.;float reach=(k>0.?sd:1.-sd)*.95+.55;piv(p,n,vec3(k*.215,1.36,0.),rx(reach+k*s*.35*mv+at*(1.1+k*.3))*rz(k*(.1+fl*.5)));}
 if(b==9||b==10){float k=b==9?1.:-1.;piv(p,n,vec3(k*.093,.47,0.),rx(-max(0.,-(k*c))*.95*mv-.08));}
 if(b>=7){float k=(b==7||b==9)?1.:-1.;piv(p,n,vec3(k*.085,.87,0.),rx(k*s*.52*mv*(k>0.?1.:limp)));}
 if(b==2){piv(p,n,vec3(0.,1.44,0.),rx(-ln*.75-fl*.7)*rz((sd-.5)*.7+.09*sin(ph*.7)));}
 if(b>=1&&b<=6){piv(p,n,vec3(0.,.95,0.),rx(-ln+fl*.6)*rz(s*.07*mv+(sd-.5)*.16));}
 p.y+=abs(c)*.035*mv-.02*mv; if(dd>0.){float f=min(1.,dd*2.1);f=f*f;float side=sd>.5?1.:-1.;piv(p,n,vec3(0.,.05,0.),rx(side*f*1.5));p.y+=.1*f-max(0.,dd-7.)*.3;}}`;
/** Die ganze Horde in einem Zeichenaufruf. Koerperform kommt aus dem Hintergrund (bodygen), Bewegung, Kleidung, Haut und Wunden rechnet die Grafikkarte. */
export class HordeView {
  mesh = new THREE.Group(); private im: THREE.InstancedMesh | null = null; private sh: THREE.InstancedMesh; private a: THREE.InstancedBufferAttribute; private b: THREE.InstancedBufferAttribute; private c: THREE.InstancedBufferAttribute; private o = new THREE.Object3D(); mat: THREE.MeshStandardMaterial; ready = false; tris = 0; private fin!: () => void; done = new Promise<void>((r) => { this.fin = r; });
  constructor(private max: number, cell: number, onReady: () => void = () => {}) {
    const ia = (n: number) => { const q = new THREE.InstancedBufferAttribute(new Float32Array(max * n), n); q.setUsage(THREE.DynamicDrawUsage); return q; }; this.a = ia(4); this.b = ia(4); this.c = ia(4);
    this.mat = new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, envMapIntensity: 0.45 });
    this.mat.onBeforeCompile = (s) => {
      s.uniforms.uGore = GORE; s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute float b0,b1,bw,mt; attribute vec4 ia,ib,ic; varying vec3 vO; varying float vM; flat varying vec4 vI; varying vec3 vL;\n${POSE}`)
        .replace('#include <beginnormal_vertex>', `vec3 zp=position; vec3 objectNormal=normal; float fl_=ic.x; int B0=int(b0+.5),B1=int(b1+.5);
 if(mt>9.5&&ib.w<2.5) zp=vec3(0.,1.,0.);
 if(mod(fl_,2.)>.5&&(bw>.55&&B1==2||mt>9.5&&B0==2)){ zp=mix(vec3(0.,1.452,.012),zp,.10); }
 if(mod(floor(fl_*.5),2.)>.5&&(B0==5||B1==5&&bw>.35)) zp=mix(vec3(.236,1.12,.008),zp,.12); if(mod(floor(fl_*.25),2.)>.5&&(B0==6||B1==6&&bw>.35)) zp=mix(vec3(-.236,1.12,.008),zp,.12);
 vec3 p2=zp,n2=objectNormal; pose(B0,zp,objectNormal); if(bw>.001){pose(B1,p2,n2); zp=mix(zp,p2,bw); objectNormal=normalize(mix(objectNormal,n2,bw));}`)
        .replace('#include <begin_vertex>', 'vec3 transformed=zp; vO=position; vM=mt; vI=vec4(ib.z,ib.w,ic.y,ic.x); vL=vec3(ic.z);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vO; varying float vM; flat varying vec4 vI; varying vec3 vL; float gRough; vec3 gEm; float gBump; uniform float uGore;\n${NOISE}`)
        .replace('#include <color_fragment>', `
 float m=floor(vM+.5); if(m==9.&&fract(vI.x*7.3)>.38) m=1.; if(m==6.&&fract(vI.x*5.1)>.6) m=5.; vec3 q=vO+vI.x*13.7; float big=ff(q*7.),mid=ff(q*31.),fi=nn(q*190.); vec3 col; gEm=vec3(0.); gRough=.9; gBump=0.;
 vec3 jacket=vI.y<.5?vec3(.085,.10,.115):vI.y<1.5?vec3(.15,.115,.065):vI.y<2.5?vec3(.045,.125,.12):vec3(.42,.145,.025);
 if(m==0.){ float v=smoothstep(.52,.56,ff(q*vec3(18.,11.,18.)))*(1.-smoothstep(.56,.61,ff(q*vec3(18.,11.,18.)))); col=mix(vec3(.30,.31,.235),vec3(.40,.345,.27),big); col=mix(col,vec3(.17,.16,.17),v*.65); col=mix(col,vec3(.20,.115,.105),smoothstep(.52,.72,ff(q*13.+4.))*.75); float sock=smoothstep(.05,.012,length((vec3(abs(vO.x),vO.y,vO.z)-vec3(.034,1.592,-.085))*vec3(1.,1.2,1.))); col*=1.-sock*.86; col*=.72+mid*.5; gRough=.52+mid*.3; gBump=mid*.7+fi*.3; }
 else if(m==1.||m==2.){ vec3 bc=m==1.?jacket:jacket*vec3(.42,.42,.46)+.006; float weave=sin(vO.x*1500.)*sin(vO.y*1500.)*.5+.5; col=bc*(.55+big*.7)*(.86+weave*.2); col=mix(col,vec3(.16,.13,.09),smoothstep(.5,.75,ff(q*4.+9.))*.45); if(m==2.) col=mix(col,vec3(.13,.105,.07),smoothstep(.55,.05,vO.y)*.5); gRough=.94; gBump=weave*.35+mid*.65; }
 else if(m==3.){ col=vec3(.028,.024,.02)*(.7+big); gRough=.42+mid*.35; gBump=mid; } else if(m==4.){ float st=nn(vec3(q.x*420.,q.y*40.,q.z*420.)); col=mix(vec3(.035,.028,.022),vec3(.12,.10,.085),st*.8); if(vI.x>.7) col=col*1.9+.03; gRough=.62; gBump=st; }
 else if(m==5.){ col=vec3(.46,.43,.35)*(.62+big*.55); gRough=.9; gBump=mid*.6; } else if(m==6.){ col=(vI.y<.5?vec3(.20,.035,.028):vI.y<1.5?vec3(.05,.07,.13):vec3(.17,.13,.05))*(.7+big*.6); gRough=.6; gBump=sin((vO.x+vO.y)*700.)*.3+.5; }
 else if(m==7.){ float t=smoothstep(.35,.65,sin(vO.x*520.)*.5+.5)*step(1.527,vO.y); col=mix(vec3(.055,.008,.008),vec3(.42,.37,.24),t*.8); gRough=.3; } else if(m==8.){ float ir=length(vec2(abs(vO.x)-.034,vO.y-1.591)); col=mix(vec3(.55,.52,.40),vec3(.02),smoothstep(.0052,.0036,ir)); gEm=vec3(1.0,.62,.16)*smoothstep(.0125,.004,ir)*1.9; gRough=.12; }
 else if(m==9.){ col=mix(vec3(.16,.012,.01),vec3(.30,.05,.035),mid); gRough=.24; gBump=mid; } else { col=vO.y>1.6?vec3(.24,.25,.24):m==11.?vec3(.5,.36,.12):vec3(.12,.075,.035); gRough=.5; col*=.6+big*.8; }
 // Blut: alt am Mund und an den Haenden, frisch nach Treffern
 float dry=smoothstep(.09,.0,length((vO-vec3(.0,1.505,-.09))*vec3(1.,.75,1.))-.03*mid)+smoothstep(.88,.79,vO.y)*step(.17,abs(vO.x))*smoothstep(.42,.6,big+vI.x*.12)+smoothstep(.16,.0,length((vO-vec3(-.09+.18*fract(vI.x*3.7),1.22+.2*fract(vI.x*9.1),-.11))*vec3(1.,.62,1.)))*smoothstep(.45,.62,ff(q*19.))*step(.3,fract(vI.x*11.3));
 float w=vI.z*.62; float wet=smoothstep(1.02-w*.62,1.10-w*.62,ff(q*vec3(9.,5.,9.)+2.)+.22*smoothstep(.75,1.25,vO.y)*w); float cut=0.; if(mod(vI.w,2.)>.5) cut=max(cut,smoothstep(1.36,1.46,vO.y)); if(vI.w>1.5) cut=max(cut,smoothstep(.12,.0,abs(vO.y-1.12))*step(.17,abs(vO.x)));
 if(m!=8.){ col=mix(col,vec3(.075,.012,.009),clamp(dry,0.,1.)*.85*uGore); col=mix(col,vec3(.17,.006,.005)*(.6+mid*.8),clamp(max(wet,cut),0.,1.)*.93); gRough=mix(gRough,.17,clamp(max(wet,cut),0.,1.)); }
 diffuseColor.rgb=col;`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gRough;').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition); float hx=dFdx(gBump),hy=dFdy(gBump); vec3 r1=cross(dy,normal),r2=cross(normal,dx); float dt=dot(dx,r1); vec3 g=sign(dt)*(hx*r1+hy*r2)*.0042; float fd=1./(1.+dot(vViewPosition,vViewPosition)*.05); normal=normalize(abs(dt)*normal-g*fd); }')
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=gEm;').replace('#include <lights_fragment_begin>', '#include <lights_fragment_begin>\nirradiance*=.35+vL*1.5; { float rim=pow(1.-max(0.,dot(normal,geometryViewDir)),3.); irradiance+=vec3(.55,.62,.6)*rim*(.25+vL*.9); }');
    };
    const w = new Gen(); w.onmessage = (e: MessageEvent<Record<string, Float32Array> & { idx: Uint32Array }>) => { w.terminate(); this.build(e.data, onReady); }; w.postMessage({ cell });
    // Weicher Schatten unter jeder Figur
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d')!, gr = g.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,.82)'); gr.addColorStop(0.45, 'rgba(0,0,0,.42)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const pg = new THREE.PlaneGeometry(1.05, 1.05); pg.rotateX(-Math.PI / 2); this.sh = new THREE.InstancedMesh(pg, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }), max); this.sh.frustumCulled = false; this.sh.count = 0; this.mesh.add(this.sh);
  }
  private build(d: Record<string, Float32Array> & { idx: Uint32Array }, done: () => void) {
    // Ausruestung des Hausmeisters: Stoff 10 Leder, 11 Messing, sonst unsichtbar
    const X: { g: THREE.BufferGeometry; b: number; m: number }[] = [], add = (g: THREE.BufferGeometry, b: number, m: number) => X.push({ g: g.index ? g.toNonIndexed() : g, b, m }), bx = (w: number, h: number, l: number, x: number, y: number, z: number, b: number, m = 10) => { const g = new THREE.BoxGeometry(w, h, l, 2, 2, 2); g.translate(x, y, z); add(g, b, m); };
    { const g = new THREE.CylinderGeometry(0.125, 0.115, 0.2, 18, 3, true, -1.2, 2.4); g.rotateX(-1.15); g.translate(0, 1.76, -0.08); add(g, 2, 10); const t = new THREE.TorusGeometry(0.108, 0.01, 6, 24); t.rotateX(Math.PI / 2 - 0.2); t.translate(0, 1.645, 0.0); add(t, 2, 10); } { const t = new THREE.TorusGeometry(0.158, 0.02, 8, 28); t.rotateX(Math.PI / 2); t.scale(1, 1.5, 0.76); t.translate(0, 0.965, 0); add(t, 0, 10); } for (let q = 0; q < 5; q++) bx(0.02, 0.15 - q * 0.012, 0.01, 0.15 + q * 0.016, 0.86, -0.1 + q * 0.03, 0, 11); bx(0.032, 0.032, 0.46, 0.232, 0.775, -0.2, 5); bx(0.075, 0.17, 0.075, 0.232, 0.775, -0.42, 5, 12); bx(0.16, 0.24, 0.09, -0.17, 0.83, 0.1, 0);
    const n0 = d.pos!.length / 3, extra = X.reduce((a, x) => a + x.g.attributes.position!.count, 0), N = n0 + extra, cat = (k: string, s: number) => { const r = new Float32Array(N * s); r.set(d[k]!); return r; }, pos = cat('pos', 3), nor = cat('nor', 3), mt = cat('mat', 1), b0 = cat('b0', 1), b1 = cat('b1', 1), bw = cat('w', 1), idx = new Uint32Array(d.idx.length + extra); idx.set(d.idx); let o = n0, ii = d.idx.length; for (const x of X) { const c = x.g.attributes.position!.count; pos.set(x.g.attributes.position!.array, o * 3); nor.set(x.g.attributes.normal!.array, o * 3); for (let i = 0; i < c; i++) { mt[o + i] = x.m; b0[o + i] = b1[o + i] = x.b; idx[ii++] = o + i; } o += c; }
    const g = new THREE.BufferGeometry(), A = (k: string, a: Float32Array, s: number) => g.setAttribute(k, new THREE.BufferAttribute(a, s)); A('position', pos, 3); A('normal', nor, 3); A('mt', mt, 1); A('b0', b0, 1); A('b1', b1, 1); A('bw', bw, 1); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.setAttribute('ia', this.a); g.setAttribute('ib', this.b); g.setAttribute('ic', this.c); this.tris = idx.length / 3; this.im = new THREE.InstancedMesh(g, this.mat, this.max); this.im.frustumCulled = false; this.im.count = 0; this.mesh.add(this.im); this.ready = true; done(); this.fin();
  }
  warm(on: boolean) { if (this.im) this.im.count = on ? 1 : 0; this.sh.count = on ? 1 : 0; }
  update(h: Horde, alpha: number, light: (u: Undead) => number = () => 0.6) {
    if (!this.im) return; let n = 0; for (const u of h.list) { if (n >= this.max || u.role === 'pruefkoerper' || (!u.alive && u.dead > 9)) continue; this.o.position.set(u.pos.x + (u.vx * alpha) / 60, u.pos.y, u.pos.z + (u.vz * alpha) / 60); this.o.rotation.y = u.yaw; this.o.updateMatrix(); this.im.setMatrixAt(n, this.o.matrix); this.o.position.y = (u.pos.y > 1.79 ? 1.8 : 0) + 0.012; this.o.rotation.y = 0; if (!u.alive) this.o.scale.setScalar(Math.max(0.01, 1 + Math.min(0.7, u.dead) - Math.max(0, u.dead - 7))); this.o.updateMatrix(); this.sh.setMatrixAt(n, this.o.matrix); this.o.scale.setScalar(1);
      this.a.setXYZW(n, u.phase, Math.min(1, Math.hypot(u.vx, u.vz) / 1.2), u.flinch, u.dead); this.b.setXYZW(n, u.hold && u.role === 'hausmeister' ? Math.max(0, Math.sin((performance.now() / 1000) * 6.283)) : u.act >= 0 ? Math.max(0, Math.sin(Math.min(1, u.act) * 3.14)) * 0.4 : u.atkT < 0 ? 0 : Math.sin(Math.min(1, u.atkT / 0.8) * 3.14), u.lean + (u.hold && u.role === 'hausmeister' ? 0.22 : 0), u.seed, u.role === 'hausmeister' ? 3 : u.kind); this.c.setXYZW(n, GORE.value ? u.gib : 0, GORE.value * Math.min(1, 1 - u.hp / u.maxHp), light(u), 0); n++; }
    this.im.count = this.sh.count = n; for (const x of [this.im.instanceMatrix, this.sh.instanceMatrix, this.a, this.b, this.c]) x.needsUpdate = true;
  }
}
