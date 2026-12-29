import { type Box, DT, Rng } from './core';
import { type Input, type SimEvent, emptyInput } from './player';
import { FlowField, type Undead } from './horde';
import { type MapEvent, Schleuse, aimAt, visible } from './schleuse';
import { BOUNDS, SHOPS, STATIC, type ShopId } from '../data/maps/schleuse1';
/** 'ungenutzt': schont ihn, drueckt aber nie. Trennt den Nutzen des Schalters vom Nutzen des Schonens. */
export type HausmeisterPolitik = 'toeten' | 'schonen' | 'ungenutzt' | 'egal';
/** Probespieler fuer Simulationen. Zielt mit Streuung und Reaktionszeit, sieht nur, was sichtbar ist, und plant Wege, die nicht durch die Horde fuehren. */
export class SchleuseBot {
  private pts: { x: number; z: number; f: FlowField }[]; private shopF = new Map<ShopId, FlowField>(); private solidsRef: Box[] | null = null; private goal = 0; private think = 0; private i = emptyInput(); private k = 0; private err = { x: 0, y: 0, t: 0 }; private target: Undead | null = null; private react = 0; private base: Uint8Array;
  /** Was der Spieler wissen kann: gesehen in den letzten 2 s oder naeher als 7 m gehoert. */
  private seen = new Map<Undead, number>();
  buy: ShopId[] = ['doorS', 'power', 'mp', 'doorN', 'shotgun', 'permit', 'upgrade'];
  constructor(private s: Schleuse, private rng: Rng, public skill = 0.6, public hm: HausmeisterPolitik = 'egal') { const mk = () => new FlowField(STATIC, BOUNDS[0], BOUNDS[1], BOUNDS[2], BOUNDS[3], 0.25, 0.46); this.base = mk().solid.slice(); this.pts = [[1.2, 1.2], [4.8, 1.2], [1, 6.8], [1, 10.8], [4.8, 10.8], [15.2, 1.2], [18.8, 1.2], [18.8, 5], [15.2, 10.8], [18.8, 10.8], [10, 1], [10, 11], [10, 6]].map(([x, y]) => ({ x: x!, z: -y!, f: mk() })); for (const q of SHOPS) this.shopF.set(q.id, mk()); }
  private fields() { const s = this.s; if (s.solids === this.solidsRef) return; this.solidsRef = s.solids; const dyn = s.solids.slice(STATIC.length), set = (f: FlowField, x: number, z: number) => { f.rebuild(this.base, dyn, 0.46); let a = x, b = z; for (let q = 0; q < 60 && f.solid[f.idx(a, b)]; q++) { const g = 0.2 + q * 0.022; a = x + Math.cos(q * 2.4) * g; b = z + Math.sin(q * 2.4) * g; } f.update(a, b); }; for (const p of this.pts) set(p.f, p.x, p.z); for (const q of SHOPS) set(this.shopF.get(q.id)!, q.x, q.z); }
  /** Kleinster Abstand zur Horde auf den ersten Metern des Weges, die Horde dabei weitergedacht. */
  private clear(f: FlowField, live: Undead[]) { const p = this.s.player.pos; if (f.dist[f.idx(p.x, p.z)] === 65535) return -9; let x = p.x, z = p.z, m = 9; const d = { x: 0, z: 0 }; for (let k = 1; k <= 14; k++) { f.dir(x, z, d); x += d.x * 0.6; z += d.z * 0.6; const t = k * 0.11; for (const u of live) { const r = Math.hypot(u.pos.x + u.vx * t - x, u.pos.z + u.vz * t - z) - (k < 3 ? 0 : 0.2); if (r < m) m = r; } } return m; }
  step(ev: SimEvent[]): MapEvent[] {
    const s = this.s, p = s.player, i = this.i; this.k++; for (const u of s.horde.list) if (u.alive && ((this.k + u.id) % 6 === 0 ? visible(s.shotWorld, p, u) : false)) this.seen.set(u, this.k); const live = s.horde.list.filter((u) => u.alive && (Math.hypot(u.pos.x - p.pos.x, u.pos.z - p.pos.z) < 7 || this.k - (this.seen.get(u) ?? -999) < 120)); this.fields(); i.fire = i.use = i.melee = i.sprint = i.reload = false; i.swap = -1; i.mx = i.mz = 0; if (s.forceSwap >= 0) { i.swap = s.forceSwap; s.forceSwap = -1; }
    const D = (u: Undead) => Math.hypot(u.pos.x - p.pos.x, u.pos.z - p.pos.z), near = live.reduce((m, u) => Math.min(m, D(u)), 99);
    const low = p.gun.mag + p.gun.reserve < p.def.mag * 1.2, shop = low && s.marks >= 250 ? SHOPS[0]! : this.buy.map((id) => SHOPS.find((q) => q.id === id)!).find((q) => s.available(q) && s.marks >= q.price + (q.price > 700 ? 250 : 0));
    let f: FlowField | null = null; if (shop && this.clear(this.shopF.get(shop.id)!, live) > 1.3) f = this.shopF.get(shop.id)!;
    if (--this.think <= 0) { this.think = 14; let best = -1e9; this.pts.forEach((q, n) => { const c = this.clear(q.f, live); if (c < -8) return; const end = live.reduce((m, u) => Math.min(m, Math.hypot(u.pos.x - q.x, u.pos.z - q.z)), 9), sc = Math.min(c, 2.6) * 3 + end * 0.7 + (n === this.goal ? 1.2 : 0); if (sc > best) { best = sc; this.goal = n; } }); }
    f ??= this.pts[this.goal]!.f;
    // Hausmeister: toeten, schonen, oder klug (schonen, wenn die Horde auf der anderen Seite des Gitters steht)
    const j = s.job; let avoid: Undead | null = null, prio: Undead | null = null; if (j) { const sideP = p.pos.x < 10.1, viaN = live.filter((u) => u !== j.u && u.pos.x < 10.1 !== sideP && u.pos.z < -8.5).length, chase = live.filter((u) => u !== j.u && u.pos.x < 10.1 === sideP && D(u) < 6).length, good = viaN > 0 && viaN >= chase; void good; if (this.hm === 'schonen' || this.hm === 'ungenutzt') avoid = j.u; else if (this.hm === 'toeten') prio = j.u; if (avoid && D(avoid) < 1.6) avoid = null; }
    const see = live.filter((u) => u !== avoid && visible(s.shotWorld, p, u)).sort((a, b) => D(a) - D(b)), t = prio && see.includes(prio) && near > 2 ? prio : see[0] ?? null; if (t !== this.target) { this.target = t; this.react = 0.32 - this.skill * 0.2; } this.react -= DT; this.err.t -= DT; if (this.err.t <= 0) { this.err.t = 0.25; const e = (1 - this.skill) * 0.11; this.err.x = this.rng.range(-e, e); this.err.y = this.rng.range(-e, e); }
    const flee = near < 2.1 + s.speed * 0.25; if (t && !(flee && D(t) > 3.4 && near < 1.4)) { const head = this.skill > 0.5 && D(t) < 9; aimAt(p, t.pos.x - Math.sin(t.yaw) * 0.12, head ? 1.52 : 1.15, t.pos.z - Math.cos(t.yaw) * 0.12, i); i.yaw += this.err.x; i.pitch += this.err.y; const w = p.def; if (this.react <= 0) i.fire = w.mode === 'auto' ? p.burst < (D(t) < 5 ? 9 : 4) || this.k % 16 < 6 : this.k % (w.mode === 'pump' ? 52 : 11) < 2; if (D(t) < 1.5 && (p.gun.mag === 0 || p.state.startsWith('reload'))) i.melee = this.k % 42 < 2; }
    if (near < 1.5 && s.speed < 3.8) i.fire = false; if (!t && p.gun.mag < p.def.mag * 0.5 && near > 4) i.reload = true;
    const d = { x: 0, z: 0 }; f.dir(p.pos.x, p.pos.z, d); const go = f !== this.pts[this.goal]!.f || flee || near < 5; if (go && (d.x || d.z)) { if ((flee || !t) && !i.fire) { i.yaw = Math.atan2(-d.x, -d.z); i.mz = 1; i.sprint = true; } else { const c = Math.cos(i.yaw), q = Math.sin(i.yaw); i.mx = d.x * c - d.z * q; i.mz = -d.x * q - d.z * c; } }
    if (s.near?.id === 'gitter' && this.hm !== 'ungenutzt') { const l = p.pos.x < 10.1, X = (u: Undead) => u.pos.z < -9.8 && Math.abs(u.pos.x - 10.1) < 6, other = live.filter((u) => X(u) && u.pos.x < 10.1 !== l).length, own = live.filter((u) => u.pos.x < 10.1 === l && D(u) < 4).length; if (other >= 2 && own === 0 && Math.abs(p.pos.x - 10.1) > 0.6) i.use = this.k % 6 < 2; }
    if (s.near && (s.near === shop || (s.near.id === 'ammo' && low))) i.use = this.k % 6 < 2; if (p.gun.mag + p.gun.reserve === 0 && p.guns.length > 1 && this.k % 50 === 0) i.swap = 1 - p.cur;
    return s.step(i as Input, ev);
  }
}
