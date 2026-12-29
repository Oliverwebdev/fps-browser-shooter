import { type Box, Rng, TICK, rayBox, v3, type V3 } from '../sim/core';
import { type Hittable, type Input, Player, type SimEvent, emptyInput } from '../sim/player';
import type { WeaponId, Zone } from '../data/weapons';
import { INPUT_BYTES, STATE_BYTES, quantize, readInput, readState, writeInput, writeState } from './protocol';
/** Netzkern ohne Transport: send/receive bekommt die Umgebung. So laeuft er ueber WebSocket, WebTransport oder im Test mit kuenstlicher Leitung. */
export const REDUNDANT = 8, INTERP = 6, SNAP_EVERY = 2, /** 400 ms: deckt etwa 250 ms Laufzeit samt Schwankung. Mehr waere unfair fuer den, der schon in Deckung ist. */ REWIND_MAX = Math.round(TICK * 0.4);
/** Kopf: Takt, Quittung, Anzahl, eigene Waffe, Magazin, Vorrat. */
const HEAD = 13;
type Send = (d: ArrayBuffer) => void;
interface Slot { p: Player; ack: number; inputs: Map<number, { i: Input; view: number }>; last: Input; send: Send; hist: { at: V3; h: number }[]; kills: number; hits: number; starve: number; credit: number }

export class NetServer {
  tick = 0; slots: Slot[] = []; comp = true;
  constructor(private world: Box[], private loadout: WeaponId[]) {}
  join(send: Send, at: V3) { const p = new Player(this.loadout, new Rng(this.slots.length + 1)); p.pos = { ...at }; p.prev = { ...at }; this.slots.push({ p, ack: -1, inputs: new Map(), last: emptyInput(), send, hist: [], kills: 0, hits: 0, starve: 0, credit: 0 }); return this.slots.length - 1; }
  /** Paket: hoechste Nummer, Anzahl, dann die letzten Eingaben. Doppelte und alte werden verworfen, Vorlaufen ist begrenzt. */
  receive(id: number, d: ArrayBuffer) { const s = this.slots[id]!, v = new DataView(d); if (d.byteLength < 5) return; const top = v.getUint32(0), n = v.getUint8(4); if (n > REDUNDANT || d.byteLength !== 5 + n * INPUT_BYTES) return;
    // Nach einem Ausfall fehlt ein Stueck unwiederbringlich: ueberspringen. Uebersprungene Schritte bringen nie Weg, also lohnt sich das nicht als Schummelei.
    if (top - n + 1 > s.ack + 1 && s.ack >= 0 && !this.reachable(s, top - n + 1)) { for (const k of s.inputs.keys()) if (k <= top - n) s.inputs.delete(k); s.ack = top - n; } for (let k = 0; k < n; k++) { const q = top - k; if (q > s.ack && !s.inputs.has(q)) s.inputs.set(q, readInput(v, 5 + k * INPUT_BYTES)); } }
  /** Koennte die Luecke noch durch verspaetete Pakete gefuellt werden? */
  private reachable(s: Slot, from: number) { return from - s.ack < TICK * 0.4; }
  step() {
    this.tick++; for (const s of this.slots) { s.hist.push({ at: { ...s.p.pos }, h: s.p.height }); if (s.hist.length > REWIND_MAX + 2) s.hist.shift(); }
    this.slots.forEach((s, id) => {
      // Zeitguthaben: ein Schritt je Servertakt, hoechstens 15 angespart. Aufholen nach Aussetzern geht, dauerhaft schneller laufen nicht.
      s.credit = Math.min(15, s.credit + 1); let run = s.inputs.size > 3 ? 2 : 1;
      while (run-- > 0 && s.credit >= 1) {
        let q = s.inputs.get(s.ack + 1); if (!q) { if (!s.inputs.size && s.starve++ < 12) break; if (s.inputs.size && s.starve++ < 5) break; if (!s.inputs.size) break; q = { i: { ...s.last, swap: -1, fire: false, jump: false, reload: false }, view: 65535 }; /* Erraten wird nur Bewegung, nie eine Handlung */ }
        s.starve = 0; s.credit--; s.ack++; s.inputs.delete(s.ack); s.last = q.i; const age = ((this.tick & 65535) - q.view + 65536) % 65536;
        // Zukunft (grosser Umlauf) und unplausibles Alter bekommen keinen Rueckblick, sonst liesse er sich faelschen
        const back = this.comp && q.view !== 65535 && age <= TICK ? Math.min(REWIND_MAX, age) : 0; const ev: SimEvent[] = []; s.p.step(q.i, this.world, this.targets(id, back), ev);
        for (const e of ev) if (e.type === 'hit') { s.hits++; if (e.kill) s.kills++; }
      }
    });
    if (this.tick % SNAP_EVERY === 0) this.slots.forEach((s) => { const b = new ArrayBuffer(HEAD + this.slots.length * STATE_BYTES), v = new DataView(b); v.setUint32(0, this.tick); v.setInt32(4, s.ack); v.setUint8(8, this.slots.length); v.setUint8(9, s.p.cur); v.setUint8(10, s.p.gun.mag); v.setUint16(11, s.p.gun.reserve); this.slots.forEach((o, k) => writeState(v, HEAD + k * STATE_BYTES, { id: k, x: o.p.pos.x, y: o.p.pos.y, z: o.p.pos.z, vx: o.p.vel.x, vy: o.p.vel.y, vz: o.p.vel.z, yaw: o.p.yaw, flags: +o.p.grounded | (+o.p.crouching << 1), hp: Math.ceil(o.p.hp) })); s.send(b); });
  }
  private targets(self: number, back: number): Hittable[] { return this.slots.flatMap((s, id) => { if (id === self) return []; const { at, h } = s.hist[Math.max(0, s.hist.length - 1 - back)] ?? { at: s.p.pos, h: s.p.height }; return [{ id, alive: s.p.hp > 0, ray: (o: V3, d: V3, m: number) => bodyRay(at, h, o, d, m), damage: (a: number) => { s.p.hurt(a); if (s.p.hp <= 0) { s.p.hp = 100; return true; } return false; } }]; }); }
}
export function bodyRay(at: V3, h: number, o: V3, d: V3, m: number): { t: number; zone: Zone } | null { let r: { t: number; zone: Zone } | null = null; for (const [w, a, b, z] of [[0.13, h - 0.28, h, 'head'], [0.24, h * 0.47, h - 0.28, 'torso'], [0.18, 0, h * 0.47, 'limb']] as const) { const t = rayBox(o, d, v3(at.x - w, at.y + a, at.z - w), v3(at.x + w, at.y + b, at.z + w), r?.t ?? m); if (t >= 0) r = { t, zone: z }; } return r; }

export class NetClient {
  p: Player; seq = -1; private pend: { seq: number; i: Input; pos: V3; cur: number; mag: number }[] = []; private snaps: { tick: number; s: Map<number, V3> }[] = []; id = -1; fixes = 0; worst = 0; bytesUp = 0; bytesDown = 0; private clock = -1; private packet: { i: Input; view: number }[] = [];
  constructor(private world: Box[], loadout: WeaponId[], at: V3, private send: Send) { this.p = new Player(loadout, new Rng(9)); this.p.pos = { ...at }; this.p.prev = { ...at }; }
  /** Welchen Serverstand dieser Spieler gerade sieht. Der Server dreht die Ziele genau dorthin zurueck. */
  get viewTick() { const n = this.snaps.at(-1)?.tick ?? 0; return Math.min(Math.floor(this.clock - this.delay), n); }
  /** Puffer fuer fremde Bewegungen: waechst bei unruhiger Leitung sofort, schrumpft langsam. */
  delay = INTERP;
  step(raw: Input) { const i = quantize(raw); this.seq++; if (this.clock >= 0) this.clock++; this.p.step(i, this.world, [], []); this.pend.push({ seq: this.seq, i, pos: { ...this.p.pos }, cur: this.p.cur, mag: this.p.gun.mag }); this.packet.unshift({ i, view: this.clock >= 0 ? this.viewTick : 65535 }); this.packet.length = Math.min(this.packet.length, REDUNDANT); if (this.pend.length > 180) this.pend.shift(); const b = new ArrayBuffer(5 + this.packet.length * INPUT_BYTES), v = new DataView(b); v.setUint32(0, this.seq); v.setUint8(4, this.packet.length); this.packet.forEach((q, k) => writeInput(v, 5 + k * INPUT_BYTES, q.i, q.view)); this.bytesUp += b.byteLength; this.send(b); }
  receive(d: ArrayBuffer) {
    this.bytesDown += d.byteLength; const v = new DataView(d), tick = v.getUint32(0), ack = v.getInt32(4), n = v.getUint8(8), m = new Map<number, V3>(); if (this.snaps.length && tick <= this.snaps[this.snaps.length - 1]!.tick) return;
    if (this.clock >= 0) { const late = this.clock - tick; this.delay = Math.min(18, Math.max(INTERP, late + 3, this.delay - 0.01)); }
    this.clock = this.clock < 0 ? tick : this.clock + Math.max(-1, Math.min(1, (tick - this.clock) * 0.1));
    for (let k = 0; k < n; k++) { const s = readState(v, HEAD + k * STATE_BYTES); if (s.id !== this.id) { m.set(s.id, v3(s.x, s.y, s.z)); continue; } while (this.pend.length && this.pend[0]!.seq < ack) this.pend.shift(); const q = this.pend[0]; if (q?.seq !== ack) continue; const cur = v.getUint8(9), mag = v.getUint8(10); if (q.cur !== cur || q.mag !== mag) { const g = this.p.guns[cur]!, seit = q.cur === cur ? this.p.guns[cur]!.mag - q.mag : 0; g.mag = Math.max(0, Math.min(this.p.cur === cur ? this.p.def.mag : 255, mag + seit)); g.reserve = v.getUint16(11); const diff = mag - q.mag; for (const r of this.pend) if (r.cur === cur) r.mag += diff; if (q.cur !== cur && this.p.cur !== cur && this.p.next < 0) { this.p.cur = cur; for (const r of this.pend) r.cur = cur; } this.fixes++; } const e = Math.hypot(q.pos.x - s.x, q.pos.y - s.y, q.pos.z - s.z); this.worst = Math.max(this.worst, e); if (e > 0.02) { this.fixes++; const p = this.p; p.pos = v3(s.x, s.y, s.z); p.vel = v3(s.vx, s.vy, s.vz); p.grounded = !!(s.flags & 1); q.pos = { ...p.pos }; for (const r of this.pend.slice(1)) { p.step(r.i, this.world, [], []); r.pos = { ...p.pos }; } } }
    this.snaps.push({ tick, s: m }); if (this.snaps.length > 40) this.snaps.shift();
  }
  /** Andere Spieler, 100 ms in der Vergangenheit, zwischen zwei Schnappschuessen gemittelt. */
  other(id: number): V3 | null { const t = this.viewTick; for (let k = this.snaps.length - 1; k > 0; k--) { const a = this.snaps[k - 1]!, b = this.snaps[k]!; if (a.tick <= t && b.tick >= t) { const p = a.s.get(id), q = b.s.get(id); if (!p || !q) return null; const f = (t - a.tick) / (b.tick - a.tick); return v3(p.x + (q.x - p.x) * f, p.y + (q.y - p.y) * f, p.z + (q.z - p.z) * f); } } return this.snaps.at(-1)?.s.get(id) ?? null; }
}
