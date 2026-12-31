import { Machete } from './machete';
import * as THREE from 'three';
import { type GunModel, buildGun, buildHand } from './gunModels';
import { WEAPONS, type WeaponId } from '../data/weapons';
import type { Player } from '../sim/player';
import { clamp } from '../sim/core';
import { GRIFFE, type Griff, type Hand, mische } from './haende';
/** Wo die Hand sitzt: Ort des Handgelenks und Drehung. Rechts am Griff, links am Schaft oder um die Schusshand. */
export const SITZ = { rechts: { p: [0.031, -0.035, 0.098], r: [-0.12, 0.13, -1.52] }, stuetz: { p: [-0.052, -0.062, 0.085], r: [0.1, -0.42, 1.36] }, schaft: { p: [-0.05, -0.075, 0.075], r: [0.42, -0.42, 2.5] } };

class Spring { v = 0; p = 0; constructor(public k: number, public c: number) {} step(dt: number, target = 0) { const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n; for (let i = 0; i < n; i++) { this.v += (-(this.p - target) * this.k - this.v * this.c) * h; this.p += this.v * h; } return this.p; } }
const ss = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const pulse = (a: number, b: number, c: number, d: number, x: number) => ss(a, b, x) * (1 - ss(c, d, x));

/** Waffe in der Hand. Alles hier ist reine Darstellung und haengt nur von der Simulation ab, nie umgekehrt. */
export class ViewModel {
  scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(54, 1, 0.01, 5); private rig = new THREE.Group(); private guns = new Map<WeaponId, GunModel>(); private L = buildHand(true, false); private R = buildHand(false, true); private L2 = buildHand(true, true); private fill = new THREE.DirectionalLight(0xe9e6da, 0.9);
  private back = new Spring(300, 20); private up = new Spring(300, 20); private roll = new Spring(260, 18); private sx = new Spring(120, 15); private sy = new Spring(120, 15); private land = new Spring(170, 15); private sprint = 0; private walk = 0; private move = 0; private side = 1; private t = 0; cyc = 9; private flash: THREE.Mesh; private flashT = 0; private key: THREE.DirectionalLight; private hemi: THREE.HemisphereLight; private fl: THREE.PointLight; last = false; shake = 0; private bright = 1; private jab = 9; private vx = new Spring(90, 13); private vz = new Spring(90, 13); private sp = new THREE.Vector3(); private sr = new THREE.Vector3(); private crouch = 0; private held = ''; private fresh = 9;
  /** Echte Haende, sobald geladen. */ h: { r: Hand; l: Hand; l2: Hand } | null = null; private faellt: { o: THREE.Object3D; v: THREE.Vector3; w: THREE.Vector3; t: number } | null = null; private warF = 0;
  haende(q: { links: () => Hand; rechts: () => Hand } | null) { if (!q) return; this.h = { r: q.rechts(), l: q.links(), l2: q.links() }; const setz = (o: THREE.Group, h: Hand, s: { p: number[]; r: number[] }, g: Griff) => { o.clear(); o.add(h.group); h.group.position.set(s.p[0]!, s.p[1]!, s.p[2]!); h.group.rotation.set(s.r[0]!, s.r[1]!, s.r[2]!, 'YXZ'); h.griff(g); }; setz(this.R, this.h.r, SITZ.rechts, GRIFFE.pistole); setz(this.L, this.h.l, SITZ.schaft, GRIFFE.schaft); setz(this.L2, this.h.l2, SITZ.stuetz, GRIFFE.stuetz); }
  tune = { kick: 1, sway: 1, bob: 1 };
  constructor(flash: THREE.Texture, env: THREE.Texture) {
    this.scene.environment = env; this.scene.environmentIntensity = 1.1; this.scene.add(this.rig, this.klinge.group); this.key = new THREE.DirectionalLight(0xfff0d2, 2.1); this.key.position.set(-0.5, 1.4, 0.5); this.hemi = new THREE.HemisphereLight(0xdfe4d8, 0x39352c, 1.0); this.fill.position.set(0.1, 0.35, 1); this.scene.add(this.key, this.hemi, this.fill);
    this.flash = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: flash, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: new THREE.Color(2.6, 2.2, 1.7) })); this.flash.visible = false; this.fl = new THREE.PointLight(0xffb060, 0, 1.5); this.rig.add(this.flash, this.fl);
  }
  gun(id: WeaponId) { let g = this.guns.get(id); if (!g) { g = buildGun(id); g.root.visible = false; this.guns.set(id, g); this.rig.add(g.root); } return g; }
  preload(ids: WeaponId[]) { for (const i of ids) this.gun(i); this.rig.add(this.L, this.R, this.L2); }
  /** Zum Vorwaermen alles sichtbar schalten. Rueckgabe stellt den Zustand wieder her. */
  showAll() { const l: [THREE.Object3D, boolean, boolean][] = []; this.scene.traverse((o) => { l.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; }); return () => { for (const [o, v, f] of l) { o.visible = v; o.frustumCulled = f; } }; }
  shot(id: WeaponId, ads: number) { const k = WEAPONS[id].kick, m = this.tune.kick * (1 - ads * 0.5); for (const s of [this.back, this.up]) { s.k = k.stiff; s.c = k.damp; } this.back.v += k.back * 34 * m; this.up.v += k.up * 0.0175 * 30 * m * (1 - ads * 0.45); this.side = -this.side; this.roll.v += this.side * k.roll * 0.0175 * 26 * m; this.flashT = 0.045; this.cyc = 0; this.shake = Math.min(1.4, this.shake + k.shake); this.flash.rotation.z = Math.random() * 6.28; const s = id === 'kahl12' || id === 'fern8' ? 0.34 : id === 'regel76' || id === 'pruef3' ? 0.25 : 0.19; this.flash.scale.setScalar(s * (0.85 + Math.random() * 0.35)); }
  /** Leeres Magazin aus der Waffe fallen lassen. */
  private wirf(m: THREE.Object3D) { this.faellt?.o.removeFromParent(); const o = m.clone(); o.visible = true; m.updateWorldMatrix(true, false); m.matrixWorld.decompose(o.position, o.quaternion, o.scale); this.scene.add(o); this.faellt = { o, v: new THREE.Vector3(-0.08, -0.35, 0.05), w: new THREE.Vector3(2.4, 0, 1.6), t: 0 }; }
  /** Machete in der anderen Hand */ klinge = new Machete(); private senk = 0;
  /** Kolbenstoss */
  melee() { this.jab = 0; }
  landed(v: number) { this.land.v -= Math.min(1.4, v * 0.14); }
  muzzleWorld(world: THREE.PerspectiveCamera, out: THREE.Vector3) { out.copy(this.flash.position); this.rig.localToWorld(out); const s = Math.tan((world.fov * Math.PI) / 360) / Math.tan((this.cam.fov * Math.PI) / 360); out.x *= s; out.y *= s; return out.multiplyScalar(2.2).applyMatrix4(world.matrixWorld); }
  update(p: Player, dt: number, dx: number, dy: number, light: number) {
    this.t += dt; const w = p.def, g = this.gun(p.gun.id); for (const [id, o] of this.guns) o.root.visible = id === p.gun.id;
    const a = ss(0, 1, p.ads), sp = Math.hypot(p.vel.x, p.vel.z); this.sprint += ((p.sprinting ? 1 : 0) - this.sprint) * Math.min(1, dt * 11); this.move += ((p.grounded ? Math.min(1, sp / 4.5) : 0) - this.move) * Math.min(1, dt * 9); this.walk += dt * (p.sprinting ? 9.6 : 7.2) * Math.min(1.2, sp / 4.5); this.cyc += dt;
    const sw = this.tune.sway * (1 - a * 0.75); this.sx.v += clamp(-dx * 9, -1.2, 1.2) * sw; this.sy.v += clamp(dy * 7, -1, 1) * sw; const sx = this.sx.step(dt), sy = this.sy.step(dt), ld = this.land.step(dt), kb = this.back.step(dt), ku = this.up.step(dt), kr = this.roll.step(dt);
    const pos = new THREE.Vector3().copy(g.hip).lerp(new THREE.Vector3(0, -g.sightY, g.adsZ), a), rot = new THREE.Euler(0.012 * (1 - a), 0.035 * (1 - a), 0, 'YXZ');
    const b = this.move * this.tune.bob * (1 - a * 0.86); pos.x += Math.sin(this.walk) * 0.0085 * b; pos.y -= Math.abs(Math.cos(this.walk)) * 0.009 * b; rot.z += Math.sin(this.walk) * 0.014 * b; pos.y += Math.sin(this.t * 1.5) * 0.0013 * (1 - a * 0.7); pos.x += Math.sin(this.t * 0.9) * 0.001 * (1 - a * 0.7);
    const s = this.sprint * (1 - a); pos.x += s * -0.015; pos.y -= s * 0.045; rot.y += s * 0.62; rot.x -= s * 0.3; rot.z += s * 0.18; pos.x += s * Math.sin(this.walk) * 0.022; pos.y += s * Math.abs(Math.sin(this.walk)) * 0.017;
    pos.x += sx * 0.055; pos.y += sy * 0.045 + ld * 0.05; rot.y += sx * 0.28; rot.x += sy * 0.22 - ld * 0.12; rot.z += sx * 0.32;
    if (!p.grounded) pos.y += clamp(-p.vel.y * 0.004, -0.02, 0.02) * (1 - a);
    this.jab += dt; if (this.jab < 0.6) { const w1 = ss(0, 0.07, this.jab) * (1 - ss(0.07, 0.12, this.jab)), h = ss(0.07, 0.14, this.jab) * (1 - ss(0.2, 0.55, this.jab)); pos.z += w1 * 0.05 - h * 0.2; pos.x -= h * 0.1; pos.y += h * 0.05; rot.y += h * 1.0 - w1 * 0.2; rot.z += h * 0.5; rot.x -= h * 0.25; }
    // Koerpergewicht: Die Waffe haengt der Bewegung nach, kippt beim Seitwaertslaufen, sackt beim Ducken
    { const c = Math.cos(p.yaw), q = Math.sin(p.yaw), side = p.vel.x * c - p.vel.z * q, fwd = -p.vel.x * q - p.vel.z * c, k = (1 - a * 0.8) * this.tune.sway, lx = this.vx.step(dt, clamp(side / 5, -1.3, 1.3)), lz = this.vz.step(dt, clamp(fwd / 5, -1.3, 1.5)); pos.x -= lx * 0.011 * k; pos.z += lz * 0.012 * k; rot.z -= lx * 0.055 * k; rot.y += lx * 0.02 * k; rot.x -= (lz - clamp(fwd / 5, -1.3, 1.5)) * 0.05 * k; this.crouch += ((p.eye < 1.3 ? 1 : 0) - this.crouch) * Math.min(1, dt * 8); pos.y -= this.crouch * 0.008 * k; rot.z += this.crouch * 0.07 * k; const n = this.t; rot.x += (Math.sin(n * 1.13) * 0.5 + Math.sin(n * 2.37 + 1) * 0.3) * 0.0045 * k; rot.y += (Math.sin(n * 0.83 + 2) * 0.6 + Math.sin(n * 1.91) * 0.3) * 0.005 * k; }
    // Anschlag im Bogen statt auf gerader Linie
    { const m = Math.sin(a * Math.PI) * (p.state === 'ready' ? 1 : 0.4); pos.y -= m * 0.012; rot.z -= m * 0.09; rot.y += m * 0.03; pos.z += m * 0.01; }
    // Neue Waffe: kurz ansehen, dann in den Anschlag
    if (this.held !== p.gun.id) { if (this.held) this.fresh = 0; this.held = p.gun.id; } this.fresh += dt; if (this.fresh < 1.1) { const m = pulse(0.22, 0.5, 0.7, 1.1, this.fresh) * (1 - a); rot.y += m * 0.38; rot.z += m * 0.24; pos.x -= m * 0.03; pos.y += m * 0.015; }
    { const z = this.klinge.group.visible ? 1 : 0; this.senk += (z - this.senk) * (1 - Math.exp(-dt * 16)); pos.y -= this.senk * 0.2; pos.x -= this.senk * 0.05; rot.x -= this.senk * 0.5; rot.z += this.senk * 0.3; }
    // Wechseln
    let q = 0; if (p.state === 'drop') q = ss(0, 1, p.stateT / p.stateLen); if (p.state === 'raise') q = 1 - ss(0, 1, p.stateT / p.stateLen); pos.y -= q * 0.24; rot.x -= q * 0.75; rot.z += q * 0.35;
    const mag = new THREE.Vector3(); let magVis = true, bolt = 0, pump = 0, magKipp = 0; const pist0 = p.gun.id === 'amts58' || p.gun.id === 'wende16'; let fing: Griff = pist0 ? GRIFFE.stuetz : GRIFFE.schaft, zeige = GRIFFE.pistole; if (p.state !== 'reload') this.warF = 0; const hand = g.left.clone(); let handOff = 0; if (g.shell) g.shell.visible = false;
    const f = p.stateT / p.stateLen;
    if (p.state === 'reload' && w.reload.kind === 'mag') {
      const ins = w.reload.insert / p.stateLen, pose = pulse(0, 0.16, 0.86, 1, f); rot.z -= pose * 0.5; rot.x += pose * 0.3; rot.y += pose * 0.3; pos.y += pose * 0.085; pos.x -= pose * 0.03; pos.z -= pose * 0.05;
      /* Leer: das alte Magazin faellt frei, die Hand holt derweil ein neues. Sonst nimmt die Hand das alte mit hinunter. */ const leer = p.reloadEmpty && !g.twin, raus = ins * (leer ? 0.16 : 0.30), tief = ins * (leer ? 0.36 : 0.60), rein = ss(ins * 0.62, ins * 0.93, f), sitz = ss(ins * 0.93, ins, f);
      const out = ss(raus, tief, f), d = f < ins * 0.61 ? out : 1 - rein * 0.86 - sitz * 0.14; magVis = !(f > tief - 0.01 && f < ins * 0.61) && !(leer && f > raus && f < ins * 0.61); mag.set(-0.055 * d, -0.15 * d, 0.012 * d); mag.y -= pulse(tief - 0.03, tief, ins * 0.6, ins * 0.7, f) * 0.1; magKipp = (f < ins * 0.61 ? out * 0.25 : (1 - rein) * 0.5 + (1 - sitz) * 0.06); if (g.mag && leer && this.warF <= raus && f > raus) this.wirf(g.mag); this.warF = f;
      const greif = leer ? pulse(ins * 0.04, tief, ins + 0.05, ins + 0.17, f) : pulse(0.02, raus * 0.9, ins + 0.05, ins + 0.17, f); hand.lerp(g.magHand, greif); hand.add(mag.clone().multiplyScalar(greif > 0.5 || f < ins ? greif : 0));
      { const auf = pulse(0.0, 0.05, raus * 0.75, raus, f) + pulse(ins + 0.02, ins + 0.06, ins + 0.10, ins + 0.18, f), halt = leer ? pulse(ins * 0.40, ins * 0.52, ins - 0.01, ins + 0.04, f) : pulse(raus * 0.75, raus, ins - 0.01, ins + 0.04, f), klatsch = pulse(ins - 0.03, ins, ins + 0.02, ins + 0.07, f); fing = mische(mische(mische(fing, GRIFFE.offen, Math.min(1, auf)), GRIFFE.magazin, halt), GRIFFE.offen, klatsch * 0.7); }
      /* Das Gewicht der Waffe arbeitet gegen die Hand */ { const zug = pulse(raus - 0.02, raus, raus + 0.03, raus + 0.12, f), druck = pulse(ins * 0.9, ins, ins + 0.02, ins + 0.12, f); rot.x += druck * 0.09 - zug * 0.05; rot.z += zug * 0.08 - druck * 0.05; pos.y += druck * 0.012 - zug * 0.014; }
      const slap = pulse(ins - 0.02, ins, ins + 0.01, ins + 0.09, f); pos.y += slap * 0.012; rot.x += slap * 0.05;
      if (p.reloadEmpty) { const bs = pulse(0.74, 0.8, 0.84, 0.87, f); bolt = f < 0.84 ? 1 : 0; if (p.gun.id !== 'amts58' && p.gun.id !== 'wende16') bolt = bs; rot.z += bs * 0.3; pos.z += bs * 0.016; if (pist0) { const da = pulse(0.70, 0.78, 0.84, 0.92, f); zeige = { ...GRIFFE.pistole, d: [8, 10 - da * 14, 18 + da * 26, 12 + da * 30] }; } else { const zu = pulse(0.66, 0.74, 0.86, 0.95, f); hand.lerp(new THREE.Vector3(-0.02, 0.05, -0.1 + bolt * g.boltTravel), zu); fing = mische(fing, GRIFFE.magazin, zu); } }
    } else if (w.reload.kind === 'shell' && (p.state === 'reloadStart' || p.state === 'reload' || p.state === 'reloadEnd')) {
      const pose = p.state === 'reloadStart' ? ss(0, 1, f) : p.state === 'reloadEnd' ? 1 - ss(0.35, 1, f) : 1; rot.z -= pose * 0.75; rot.x += pose * 0.3; rot.y += pose * 0.3; pos.y += pose * 0.08; pos.x -= pose * 0.045; pos.z -= pose * 0.05;
      if (p.state === 'reload') { const ins = w.reload.insert / p.stateLen, h = ss(0, ins, f), low = new THREE.Vector3(-0.07, -0.125, -0.02); hand.copy(low).lerp(g.magHand, h).lerp(low, ss(ins + 0.05, 1, f)); fing = mische(GRIFFE.magazin, GRIFFE.offen, pulse(ins - 0.02, ins + 0.04, ins + 0.12, ins + 0.3, f)); if (g.shell && f < ins + 0.03) { g.shell.visible = true; g.shell.position.copy(hand).add(new THREE.Vector3(0.012, 0.028, 0)); } const sl = pulse(ins - 0.08, ins, ins + 0.05, ins + 0.3, f); pos.y += sl * 0.008; rot.x += sl * 0.03; }
      else hand.lerp(g.magHand.clone().add(new THREE.Vector3(-0.03, -0.12, 0)), pose);
      if (p.state === 'reloadEnd' && p.reloadEmpty) pump = pulse(0.25, 0.45, 0.55, 0.75, f);
    }
    // Verschluss nach dem Schuss
    if (w.mode === 'pump') { const c = pulse(0.2, 0.32, 0.38, 0.52, this.cyc); pump = Math.max(pump, c); rot.x += c * 0.05; pos.z += c * 0.014; rot.z += c * 0.06; }
    else if (w.mode === 'bolt') { const c = pulse(0.22, 0.42, 0.56, 0.82, this.cyc) * (p.gun.mag > 0 || p.state !== 'reload' ? 1 : 0); bolt = Math.max(bolt, c); const h = pulse(0.16, 0.24, 0.8, 0.92, this.cyc); if (g.bolt) g.bolt.rotation.z = h * 0.95; rot.z += h * 0.16; pos.y -= h * 0.012; handOff = h; }
    else if (this.cyc < 0.09) bolt = Math.max(bolt, 1 - this.cyc / 0.09); if ((p.gun.id === 'amts58' || (p.gun.id === 'wende16' && p.flipT < 0)) && p.gun.mag === 0 && p.state !== 'reload') bolt = 1;
    if (g.bolt) g.bolt.position.z = bolt * g.boltTravel; if (g.pump) { g.pump.position.z = pump * 0.085; if (p.state !== 'reload') hand.z += pump * 0.085; } if (g.mag) { g.mag.position.copy(mag); g.mag.rotation.set(-magKipp, 0, magKipp * 0.4); g.mag.visible = magVis; }
    if (this.faellt) { const q = this.faellt; q.t += dt; q.v.y -= 7.5 * dt; q.o.position.addScaledVector(q.v, dt); q.o.rotation.x += q.w.x * dt; q.o.rotation.z += q.w.z * dt; if (q.t > 0.8) { q.o.removeFromParent(); this.faellt = null; } }
    if (this.h) { const ab = Math.max(0, 1 - this.cyc / 0.11), spr = this.sprint * (1 - a); if (ab > 0 || spr > 0.02) zeige = { ...zeige, z: [zeige.z[0] + ab * 4 - spr * 16, zeige.z[1] + ab * 16 - spr * 34, zeige.z[2] + ab * 10 - spr * 14] }; this.h.r.griff(zeige); (pist0 ? this.h.l2 : this.h.l).griff(fing); }
    /* Alles ausser dem Rueckstoss laeuft weich nach */ { const f = 1 - Math.exp(-dt * (a > 0.98 ? 70 : 34)); if (this.sp.lengthSq() === 0) { this.sp.copy(pos); this.sr.set(rot.x, rot.y, rot.z); } this.sp.lerp(pos, f); this.sr.lerp(new THREE.Vector3(rot.x, rot.y, rot.z), f); pos.copy(this.sp); rot.set(this.sr.x, this.sr.y, this.sr.z, 'YXZ'); }
    { const k = p.gun.id === 'wende16' && p.flipT >= 0 ? pulse(0, 0.25, 0.65, 1, p.flipT) : 0; rot.z -= k * 0.34; rot.x += k * 0.12; pos.y += k * 0.022; }
    pos.z += kb * 1; rot.x += ku; rot.z += kr; this.rig.position.copy(pos); this.rig.rotation.copy(rot);
    if (g.twin) { /* Der Kopf dreht im Uhrzeigersinn und zurueck. Aktives Magazin steht senkrecht, das andere liegt links */ const side = p.ars.seite, k = p.flipT, to = side ? 0 : 1, ang = (k >= 0 ? side + (to - side) * ss(0.12, 0.86, k) : side) * (Math.PI / 2), T = g.twin; T.head.rotation.z = ang; const c = Math.cos(-ang), q = Math.sin(-ang); T.mags.forEach((m, i) => { const on = i === side; if (on) m.position.set(mag.x * c - mag.y * q, mag.x * q + mag.y * c, mag.z); else m.position.set(0, 0, 0); m.visible = !on || magVis; T.fill[i]!.scale.y = Math.max(0.001, (on ? p.gun.mag : (p.gun.back ?? 0)) / w.mag); }); if (k >= 0) { const h = pulse(0, 0.2, 0.7, 1, k); hand.lerp(g.magHand, h * 0.8); } }
    const pist = p.gun.id === 'amts58' || p.gun.id === 'wende16'; this.L.visible = !pist; this.L2.visible = pist; (pist ? this.L2 : this.L).position.copy(hand); if (pist && !this.h) this.L2.rotation.set(0.1, -0.35, 0.12); const gr = p.gun.id === 'kahl12' ? [0.045, 0.0] : p.gun.id === 'fern8' ? [0.06, 0.0] : pist ? [0.012, 0.012] : [0.03, 0.0]; this.R.position.set(0, gr[1]!, gr[0]!); if (handOff > 0) { this.R.position.x += handOff * 0.045; this.R.position.y += handOff * 0.075; this.R.position.z += handOff * 0.0 + bolt * 0.07; }
    this.flashT -= dt; const on = this.flashT > 0; this.flash.visible = on; this.flash.position.copy(g.muzzle).add(new THREE.Vector3(0, 0, -0.03)); this.fl.position.copy(this.flash.position); this.fl.intensity = on ? 1.6 : 0;
    this.bright += (clamp(light, 0.25, 1.25) - this.bright) * Math.min(1, dt * 6); this.key.intensity = 2.1 * this.bright; this.fill.intensity = 0.9 * this.bright; this.hemi.intensity = 1.0 * this.bright; this.scene.environmentIntensity = 1.1 * this.bright; this.shake *= Math.exp(-dt * 11);
    this.rig.visible = !(g.scope && p.ads > 0.86); this.rig.updateMatrixWorld();
  }
  ejectWorld(p: Player, world: THREE.PerspectiveCamera, out: THREE.Vector3) { out.copy(this.gun(p.gun.id).eject); this.rig.localToWorld(out); return out.applyMatrix4(world.matrixWorld); }
}
