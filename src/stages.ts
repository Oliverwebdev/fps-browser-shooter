import { Gedaerm } from './render/gedaerm';
import { stadtlicht } from './render/stadtstoff';
import { BahnView } from './render/bahnview';
import { ROHBAU, Stadt } from './sim/stadt';
import { ORT, START as FAHL_START } from './data/stadt/fahlsteg';
import { FahlstegView } from './render/fahlstegview';
import { StadtView } from './render/stadtview';
import { START as STADT_START } from './data/stadt/entwurf';
import * as THREE from 'three';
import { DT, Rng, v3, type Box } from './sim/core';
import { Player, type Input, type SimEvent } from './sim/player';
import { Range } from './sim/range';
import { FlowField, Horde } from './sim/horde';
import { Schleuse, type MapEvent } from './sim/schleuse';
import { WEAPON_ORDER } from './data/weapons';
import { OFFICE_LAMP, RANGE_BOXES, RANGE_LIGHTS, RANGE_SPAWN } from './data/range';
import { LAMPS_DIM, LAMPS_ON, PROPS, START, STATIC } from './data/maps/schleuse1';
import { type Baker, GORE, LOW, POWER, TargetView, pickLights, CAST, bakeObjects, buildWorld, rangeDressing } from './render/world';
import type { Surf } from './render/surfaces';
import { KAUE_SHADE } from './render/kaue';
import { OST_SHADE } from './render/durchleuchtung';
import { HordeView } from './render/undead';
import { Lightmap } from './render/lightmap';
import { Office } from './render/office';
import { SchleuseView } from './render/schleuseView';
import { weaponBoard } from './render/weaponBoard';
/** Was die Zielhilfe und das automatische Feuern sehen duerfen. */
export interface AimTarget { x: number; z: number; lo: number; hi: number; ray(o: { x: number; y: number; z: number }, d: { x: number; y: number; z: number }, m: number): unknown }
export interface Stage { id: 'range' | 'schleuse' | 'stadt' | 'fahlsteg'; group: THREE.Group; player: Player; yaw: number; flesh: boolean; boxes(): Box[]; step(i: Input, ev: SimEvent[]): MapEvent[] | 'start' | 'go' | 'done' | null; update(dt: number, time: number, alpha: number): void; aim(): AimTarget[]; light(x: number, z: number, y?: number): number; hv: HordeView | null; ready: Promise<unknown>; warm(on: boolean): void }

export class RangeStage implements Stage {
  id = 'range' as const; group = new THREE.Group(); player = new Player(WEAPON_ORDER, new Rng(42)); yaw = RANGE_SPAWN.yaw; range = new Range(new Rng((Date.now() & 0xffff) | 1)); flesh = false; horde: Horde | null = null; hv: HordeView | null = null; private tv: TargetView; private office: Office; private baker: Baker; private t = 0; private N: number;
  ready: Promise<unknown> = Promise.resolve();
  constructor(small: boolean, surf: Record<string, Surf>, onStamp: () => void, private best: () => number, private lang: () => 'de' | 'en') {
    const w = buildWorld(RANGE_BOXES, [...RANGE_LIGHTS, OFFICE_LAMP], small ? 1.6 : 0.9, surf); this.baker = w.baker; this.tv = new TargetView(this.range); this.office = new Office(onStamp); this.group.add(w.group, rangeDressing(RANGE_LIGHTS), this.tv.group, this.office.group); this.player.pos = v3(RANGE_SPAWN.x, 0, RANGE_SPAWN.z); this.player.prev = { ...this.player.pos };
    for (const [id, x, z] of [['amts58', 1, 0.6], ['kurz9', 1, 2.5], ['regel76', 1, 4.4], ['kahl12', -1, 1.2], ['fern8', -1, 3.1], ['wende16', -1, 5], ['pruef3', 1, 6.3]] as const) { const b = weaponBoard(id, 0.5).group; b.position.set(x * 7.98, 1.95, z); b.rotation.y = (-x * Math.PI) / 2; this.group.add(b); } this.N = location.hash === '#horde' ? 200 : 0; if (this.N) { this.flesh = true; this.horde = new Horde(new FlowField(RANGE_BOXES, -8, -58, 8, 6), new Rng(5)); this.hv = new HordeView(this.N + 60, small ? 0.03 : 0.022, () => RANGE_BOXES, 24); this.ready = this.hv.done; this.group.add(this.hv.mesh); this.tv.group.visible = false; const r = new Rng(3); while (this.horde.list.length < this.N) { const x = r.range(-7, 7), z = r.range(-57, -12); if (!this.horde.field.solid[this.horde.field.idx(x, z)]) this.horde.spawn(x, z, 1.5); } }
  }
  boxes() { return RANGE_BOXES; }
  step(i: Input, ev: SimEvent[]) { const p = this.player, h = this.horde; p.step(i, RANGE_BOXES, h ? h.list : this.range.targets, ev); for (const e of ev) if (e.type === 'reloadDone' || (e.type === 'shot' && e.last)) p.gun.reserve = p.def.reserve; if (!h) return this.range.step(ev); h.step(p); this.t += DT; if (h.living < this.N) h.spawn(h.list.length % 2 ? -5 : 5, -56, 1.5 + Math.min(2, this.t / 60)); if (p.hp <= 0) { p.pos = v3(0, 0, 3.2); p.hp = 100; for (const u of h.list) if (u.alive && u.pos.z > -14) u.damage(999, 'torso'); } return null; }
  update(dt: number, time: number, a: number) { POWER.value = 1; pickLights([], [], 0, 0, 0); CAST.n.value = 0; this.tv.update(time); this.office.update(dt, this.range, this.best(), this.lang()); if (this.hv && this.horde) this.hv.update(this.horde, a, dt, time, (_x, _y, _z, c) => c.fill(0.55)); }
  aim() { return this.horde ? this.horde.list.filter((u) => u.alive).map((u) => ({ x: u.pos.x, z: u.pos.z, lo: 0.95, hi: 1.6, ray: u.ray.bind(u) })) : this.range.targets.filter((t) => t.alive).map((t) => ({ x: t.pos.x, z: t.pos.z, lo: t.def.start ? 1.2 : 0.95, hi: t.def.start ? 1.75 : 1.68, ray: t.def.start ? () => null : t.ray.bind(t) })); }
  light(x: number, z: number) { return this.baker.at(x, 1.2, z, 0, 1, 0)[0]; }
  warm(on: boolean) { this.hv?.warm(on); }
}
export class SchleuseStage implements Stage {
  id = 'schleuse' as const; group = new THREE.Group(); sim!: Schleuse; player!: Player; yaw = START.yaw; pitch = START.pitch; flesh = true; hv: HordeView; private view!: SchleuseView; private b1: Baker; private b2: Baker; private pow = 0; ready: Promise<unknown>; private lc = new Map<number, [number, number]>(); ms = [0, 0]; lm: Lightmap | null = null;
  constructor(small: boolean, surf: Record<string, Surf>, R: THREE.WebGLRenderer | null = null, atlas = 0) { const t0 = performance.now(), w = buildWorld(STATIC, LAMPS_DIM, small ? 0.8 : 0.4, surf, { lamps2: LAMPS_ON, ambient: 0.1, paint: true, skip: [PROPS.spinde, PROPS.kabine], shade: [...KAUE_SHADE, ...OST_SHADE], skin: (m, ax, sg, p) => (p[0]! > -0.03 && p[0]! < 6.03 && p[2]! < 0.03 && p[2]! > -12.03 ? (m === 'concrete' && ax !== 1 ? 'putz' : m === 'floor' && ax === 1 && sg > 0 ? 'terrazzo' : m) : p[0]! > 13.97 && p[0]! < 20.03 && p[2]! < 0.03 && p[2]! > -12.03 ? (m === 'concrete' && ax !== 1 ? 'glasur' : m === 'floor' && ax === 1 && sg > 0 ? 'linol' : m) : m), hull: [-7.45, -0.02, -14.75, 27.45, 5.42, 2.75], atlas: R && atlas ? { size: atlas, texel: atlas >= 1024 ? 0.08 : atlas >= 512 ? 0.17 : 0.35 } : undefined }), t1 = performance.now(); this.b1 = w.baker; this.b2 = w.baker2!; this.hv = new HordeView(72, small ? 0.022 : 0.0145, () => this.sim.shotWorld, small ? 14 : 34); this.ready = this.hv.done; this.group.add(w.group, this.hv.mesh); this.restart(); bakeObjects(this.view.group, this.b1, this.b2, surf, small); if (R && atlas) this.lm = new Lightmap(R, atlas, w.solid, w.faces, LAMPS_DIM, LAMPS_ON); this.ms = [t1 - t0, performance.now() - t1]; }
  restart() { const p = new Player(['amts58'], new Rng((Date.now() & 0xffff) | 1)); p.pos = v3(START.x, 0, START.z); p.prev = { ...p.pos }; this.player = p; this.sim = new Schleuse(p, new Rng((Date.now() >> 3) | 1)); this.hv.clear(); if (this.view) this.view.reset(this.sim); else { this.view = new SchleuseView(this.sim); this.group.add(this.view.group); } this.pow = 0; }
  get akten() { return this.view.akten; }
  boxes() { return this.sim.shotWorld; }
  step(i: Input, ev: SimEvent[]) { if (this.sim.forceSwap >= 0) { i.swap = this.sim.forceSwap; this.sim.forceSwap = -1; } return this.sim.step(i, ev); }
  update(dt: number, time: number, a: number) { const w = this.sim.power ? 1 : 0; this.pow += (w - this.pow) * Math.min(1, dt * (this.pow < 0.3 && w ? 1.2 : 5)); const fl = this.pow > 0.03 && this.pow < 0.93 ? (Math.sin(time * 47) > 0.1 ? 1 : 0.25) : 1; POWER.value = this.pow * fl; { const p = this.player.pos; pickLights(LAMPS_DIM, LAMPS_ON, p.x - Math.sin(this.player.yaw) * 1.6, 1.8, p.z - Math.cos(this.player.yaw) * 1.6); } this.view.glow = LOW.value ? 0.22 : 1; this.view.update(dt, time); this.hv.eye = this.player.pos; this.hv.update(this.sim.horde, a, dt, time, (x, y, z, c) => this.cube(x, y, z, c)); }
  /** Licht aus sechs Richtungen je halbem Meter, beim ersten Betreten gerechnet. */
  private cc = new Map<number, Float32Array>(); private cube(x: number, y: number, z: number, out: Float32Array) { const i = Math.round(x * 2), j = Math.round(z * 2), h = y > 1 ? 1 : 0, k = (i + 100) * 1000 + (j + 100) * 2 + h; let c = this.cc.get(k); if (!c) { c = new Float32Array(12); [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach(([a, b, d], n) => { c![n] = this.b1.at(i / 2, h * 1.8 + 1.15, j / 2, a!, b!, d!)[0]; c![n + 6] = this.b2.at(i / 2, h * 1.8 + 1.15, j / 2, a!, b!, d!)[0]; }); this.cc.set(k, c); } for (let n = 0; n < 6; n++) out[n] = c[n]! + c[n + 6]! * POWER.value; }
  aim() { return this.sim.horde.list.filter((u) => u.alive).map((u) => ({ x: u.pos.x, z: u.pos.z, lo: u.pos.y + (u.lying > 0.5 ? 0.12 : 0.95), hi: u.pos.y + (u.lying > 0.5 ? 0.4 : 1.55), ray: u.ray.bind(u) })); }
  /** Raumlicht an einer Stelle, einmal je halbem Meter gerechnet und gemerkt. */
  light(x: number, z: number, y = 0) { const i = Math.round(x * 2), j = Math.round(z * 2), h = y > 1 ? 1 : 0, k = (i + 100) * 1000 + (j + 100) * 2 + h; let c = this.lc.get(k); if (!c) { const g = (b: Baker) => { let m = 0; for (const [a, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) m += b.at(i / 2, h * 1.8 + 1.2, j / 2, a, 0, d)[0] / 4; return (m + b.at(i / 2, h * 1.8 + 1.2, j / 2, 0, 1, 0)[0]) / 2; }; this.lc.set(k, (c = [g(this.b1), g(this.b2)])); } return c[0] * 1.3 + c[1] * this.pow; }
  warm(on: boolean) { this.hv.warm(on); this.view.warm(on); }
}

/** Die Stadt. 'stadt' ist Claudes Rohbau, 'fahlsteg' entsteht nach GPTs Plan. */
export class StadtStage implements Stage {
  id: 'stadt' | 'fahlsteg'; group = new THREE.Group(); sim!: Stadt; player!: Player; yaw = 0; pitch = 0.02; flesh = true; hv: HordeView; lm = null; akten = null; ready: Promise<unknown>; private view!: StadtView; darm: Gedaerm | null = null;
  constructor(small: boolean, private surf: Record<string, Surf>, private R: THREE.WebGLRenderer | null = null, private fahl = false) { this.id = fahl ? 'fahlsteg' : 'stadt'; this.hv = new HordeView(72, small ? 0.022 : 0.0145, () => this.sim.shotWorld, small ? 14 : 34); this.ready = this.hv.done; this.group.add(this.hv.mesh); this.restart(); }
  restart() { const p = new Player(['amts58'], new Rng((Date.now() & 0xffff) | 1)); p.pos = this.fahl ? v3(FAHL_START.x, 0, -FAHL_START.n) : v3(STADT_START.x, 0, -STADT_START.n); p.prev = { ...p.pos }; p.machete = this.fahl; this.player = p; this.sim = new Stadt(p, new Rng((Date.now() >> 3) | 1), this.fahl ? ORT : ROHBAU); this.hv.clear(); if (this.view) this.view.reset(this.sim); else { this.view = new (this.fahl ? FahlstegView : StadtView)(this.sim, this.surf, this.R); this.group.add(this.view.group); this.darm = new Gedaerm((m) => stadtlicht(m), (x, y, z) => this.view.raum(x, y, z)); this.group.add(this.darm.group); this.hv.onDarm = (b, p, n) => { if (GORE.value > 0.5) this.darm!.auf(b, p, n); }; } this.darm!.reset(); }
  boxes() { return this.sim.shotWorld; }
  step(i: Input, ev: SimEvent[]) { if (this.sim.forceSwap >= 0) { i.swap = this.sim.forceSwap; this.sim.forceSwap = -1; } return this.sim.step(i, ev); }
  update(dt: number, time: number, a: number) { const p = this.player; CAST.n.value = 0; BahnView.a = a; this.view.update(dt, time, p.pos, p.yaw, this.R); this.darm!.update(dt, this.sim.shotWorld); this.hv.eye = p.pos; this.hv.update(this.sim.horde, a, dt, time, (x, y, z, c) => { const h = this.fahl ? y : y > 1 ? 1.5 : 0.7; c[0] = this.view.hell(x, h, z, 1, 0, 0); c[1] = this.view.hell(x, h, z, -1, 0, 0); c[2] = this.view.hell(x, h, z, 0, 1, 0); c[3] = this.view.hell(x, h, z, 0, -1, 0) * 0.6; c[4] = this.view.hell(x, h, z, 0, 0, 1); c[5] = this.view.hell(x, h, z, 0, 0, -1); }); }
  aim() { return this.sim.horde.list.filter((u) => u.alive).map((u) => ({ x: u.pos.x, z: u.pos.z, lo: u.pos.y + (u.lying > 0.5 ? 0.12 : 0.95), hi: u.pos.y + (u.lying > 0.5 ? 0.4 : 1.55), ray: u.ray.bind(u) })); }
  schlag(x: number, z: number) { this.view.schlag(x, z); }
  drin(x: number, y: number, z: number) { return this.view.raum(x, y, z); }
  light(x: number, z: number, y = 0) { return this.view.hell(x, y + 1.3, z, 0, 0.6, 0.6) * 1.4; }
  warm(on: boolean) { this.hv.warm(on); this.view.warm(on); }
}
export type Spiel = SchleuseStage | StadtStage; export const istSpiel = (s: Stage): s is Spiel => s.id !== 'range';
