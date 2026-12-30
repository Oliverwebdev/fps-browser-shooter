import * as THREE from 'three';
import { bloodAtlas } from './surfaces';
/** Der Boden merkt sich alles: Blut, Lachen, Sohlen. Eine Karte von oben, in die gemalt wird und die nie von selbst verblasst.
 *  Rot = Menge, Gruen = Naesse. Die Naesse sinkt mit der Zeit, die Menge bleibt. */
export const BLOOD = { map: { value: null as THREE.Texture | null }, rect: { value: new THREE.Vector4(-7.5, -14.8, 35, 17.6) } };
/** Sekunden bis braun. */ const DRY = 75; interface Q { x: number; z: number; s: number; r: number; k: number; a: number; w: number }
export class BloodMap {
  private rt: THREE.WebGLRenderTarget; private sc = new THREE.Scene(); private cam = new THREE.OrthographicCamera(0, 1, 1, 0, -1, 1); private m: THREE.InstancedMesh; private q: Q[] = []; private at: THREE.InstancedBufferAttribute; private o = new THREE.Object3D(); private grid = new Float32Array(1); private gw = 1; private gh = 1; private feet = new Map<string, number>(); on = true; private wipe = true; private dry = 0; private dq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(0.,4./255.,0.,0.);}', depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.ReverseSubtractEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor })); private ds = new THREE.Scene();
  constructor(private R: THREE.WebGLRenderer, w: number, h: number) {
    this.rt = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 8 }); BLOOD.map.value = this.rt.texture; const g = new THREE.PlaneGeometry(1, 1); this.at = new THREE.InstancedBufferAttribute(new Float32Array(64 * 4), 4); g.setAttribute('ik', this.at);
    const mat = new THREE.ShaderMaterial({ uniforms: { t: { value: bloodAtlas() } }, transparent: true, depthTest: false, depthWrite: false, vertexShader: 'attribute vec4 ik; varying vec2 vU; varying vec4 vK; void main(){vU=uv;vK=ik;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
      fragmentShader: `uniform sampler2D t; varying vec2 vU; varying vec4 vK; void main(){ float a; if(vK.x<3.5){ float k=floor(vK.x+.5); a=texture2D(t,vec2(mod(k,2.)*.5+vU.x*.5,(k<2.?.5:0.)+vU.y*.5)).a; } else { /* Sohle mit Profil und Absatz */ vec2 p=(vU-.5)*2.; float b=smoothstep(1.,.86,length((p-vec2(0.,.30))/vec2(.40+.06*p.y,.66))); float h=smoothstep(1.,.82,length((p-vec2(0.,-.70))/vec2(.33,.26))); a=max(b,h)*(.55+.45*step(.35,fract(p.y*6.5)))*(.6+.4*fract(sin(dot(floor(vU*17.),vec2(12.9,78.2)))*43758.5)); } gl_FragColor=vec4(1.,1.,0.,a*vK.y); }` });
    this.m = new THREE.InstancedMesh(g, mat, 64); this.m.frustumCulled = false; this.sc.add(this.m); this.dq.frustumCulled = false; this.ds.add(this.dq);
  }
  /** Neuer Dienst oder neue Karte. */
  reset(x0: number, z0: number, w: number, h: number) { BLOOD.rect.value.set(x0, z0, w, h); this.cam.left = x0; this.cam.right = x0 + w; this.cam.bottom = z0; this.cam.top = z0 + h; this.cam.updateProjectionMatrix(); this.gw = Math.ceil(w * 4); this.gh = Math.ceil(h * 4); this.grid = new Float32Array(this.gw * this.gh); this.feet.clear(); this.q = []; this.wipe = true; }
  private cell(x: number, z: number) { const r = BLOOD.rect.value, i = Math.floor((x - r.x) * 4), j = Math.floor((z - r.y) * 4); return i < 0 || j < 0 || i >= this.gw || j >= this.gh ? -1 : j * this.gw + i; }
  /** Wie viel Blut liegt hier (0 bis 1)? */
  amount(x: number, z: number) { const c = this.cell(x, z); return c < 0 ? 0 : this.grid[c]!; }
  add(x: number, z: number, s: number, k: number, a = 1, rot = Math.random() * 6.28, aspect = 1) { if (!this.on) return; if (this.q.length > 500) this.q.shift(); this.q.push({ x, z, s, r: rot, k, a, w: aspect }); if (k < 4) { const n = Math.ceil(s * 2); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const dx = i / 4, dz = j / 4, d = Math.hypot(dx, dz) / (s * 0.36); if (d > 1) continue; const c = this.cell(x + dx, z + dz); if (c >= 0) this.grid[c] = Math.min(1, this.grid[c]! + (1 - d * 0.6) * a * (k === 3 ? 0.9 : 0.35)); } } }
  /** Schritt: Sohle nimmt Blut auf und traegt es ein Stueck weiter. */
  step(id: string, x: number, z: number, yaw: number, side: number) { if (!this.on) return; const here = this.amount(x, z); let f = this.feet.get(id) ?? 0; if (here > 0.25) f = Math.min(1, f + here * 0.8); if (f > 0.06) { if (here < 0.7) this.add(x, z, 0.31, 4, f * 0.85, yaw, 0.46 * (side > 0 ? 1 : -1)); f *= 0.8; this.feet.set(id, f); } }
  flush(dt: number) {
    this.dry += dt; const due = this.dry > (DRY * 4) / 255; if (!this.q.length && !this.wipe && !due) return; const R = this.R, t = R.getRenderTarget(), ac = R.autoClear, tm = R.toneMapping; R.setRenderTarget(this.rt); R.autoClear = false; R.toneMapping = THREE.NoToneMapping; if (this.wipe) { const c = R.getClearColor(new THREE.Color()), a = R.getClearAlpha(); R.setClearColor(0, 0); R.clear(); R.setClearColor(c, a); this.wipe = false; }
    if (due) { this.dry = 0; R.render(this.ds, this.cam); }
    const n = Math.min(64, this.q.length); if (n) { for (let i = 0; i < n; i++) { const q = this.q[i]!, o = this.o; o.position.set(q.x, q.z, 0); /* oben im Bild ist +z */ o.rotation.set(0, 0, q.k === 4 ? Math.PI - q.r * -1 : q.r); o.scale.set(q.s * q.w, q.s, 1); o.updateMatrix(); this.m.setMatrixAt(i, o.matrix); this.at.setXYZW(i, q.k, q.a, 0, 0); } this.q.splice(0, n); this.m.count = n; (this.m.material as THREE.ShaderMaterial).side = THREE.DoubleSide; this.m.instanceMatrix.needsUpdate = this.at.needsUpdate = true; R.render(this.sc, this.cam); }
    R.setRenderTarget(t); R.autoClear = ac; R.toneMapping = tm;
  }
}
