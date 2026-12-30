import { type Box, DT, Rng } from './core';
import { type Input, type SimEvent, emptyInput } from './player';
import { FlowField, type Undead } from './horde';
import { type MapEvent, Schleuse, aimAt, visible } from './schleuse';
import { BOUNDS, GUN_SHOP, PERK_SHOP, LANES, SHOPS, STATIC, type ShopId } from '../data/maps/schleuse1';
/** Was der Probespieler mit der Stechuhr anfaengt: gegenzeichnen oder nicht. */
export interface BotPlan { sign: boolean }
/** Probespieler fuer Simulationen. Zielt mit Streuung und Reaktionszeit, sieht nur, was sichtbar ist, und plant Wege, die nicht durch die Horde fuehren. */
export class SchleuseBot {
  private pts: { x: number; z: number; f: FlowField }[]; private shopF = new Map<ShopId, FlowField>(); private solidsRef: Box[] | null = null; private goal = 0; private think = 0; private i = emptyInput(); private lev: FlowField[]; private signing = 0; private k = 0; private err = { x: 0, y: 0, t: 0 }; private target: Undead | null = null; private react = 0; private base: Uint8Array;
  /** Was der Spieler wissen kann: gesehen in den letzten 2 s oder naeher als 7 m gehoert. */
  private seen = new Map<Undead, number>();
  buy: ShopId[] = ['doorS', 'power', 'mp', 'doorN', 'shotgun', 'permit', 'upgrade'];
  constructor(private s: Schleuse, private rng: Rng, public skill = 0.6, public plan: BotPlan = { sign: true }) { const mk = () => new FlowField(STATIC, BOUNDS[0], BOUNDS[1], BOUNDS[2], BOUNDS[3], 0.25, 0.46); this.base = mk().solid.slice(); this.pts = [[1.2, 1.2], [4.8, 1.2], [1, 6.8], [1, 10.8], [4.8, 10.8], [15.2, 1.2], [18.8, 1.2], [18.8, 5], [15.2, 10.8], [18.8, 10.8], [10, 1], [10, 11], [10, 6]].map(([x, y]) => ({ x: x!, z: -y!, f: mk() })); for (const q of SHOPS) this.shopF.set(q.id, mk()); this.lev = LANES.map(mk); }
  private fields() { const s = this.s; if (s.solids === this.solidsRef) return; this.solidsRef = s.solids; const dyn = s.solids.slice(STATIC.length), set = (f: FlowField, x: number, z: number) => { f.rebuild(this.base, dyn, 0.46); let a = x, b = z; for (let q = 0; q < 60 && f.solid[f.idx(a, b)]; q++) { const g = 0.2 + q * 0.022; a = x + Math.cos(q * 2.4) * g; b = z + Math.sin(q * 2.4) * g; } f.update(a, b); }; for (const p of this.pts) set(p.f, p.x, p.z); for (const q of SHOPS) set(this.shopF.get(q.id)!, q.x, q.z); s.lanes.forEach((l, k) => { const q = l.lever; set(this.lev[k]!, q.x + (l.def.dir < 0 ? 0.35 : -0.35), q.z); }); }
  /** Kleinster Abstand zur Horde auf den ersten Metern des Weges, die Horde dabei weitergedacht. */
  private clear(f: FlowField, live: Undead[]) { const p = this.s.player.pos; if (f.dist[f.idx(p.x, p.z)] === 65535) return -9; let x = p.x, z = p.z, m = 9; const d = { x: 0, z: 0 }; for (let k = 1; k <= 14; k++) { f.dir(x, z, d); x += d.x * 0.6; z += d.z * 0.6; const t = k * 0.11; for (const u of live) { const r = Math.hypot(u.pos.x + u.vx * t - x, u.pos.z + u.vz * t - z) - (k < 3 ? 0 : 0.2); if (r < m) m = r; } } return m; }
  step(ev: SimEvent[]): MapEvent[] {
    const s = this.s, p = s.player, i = this.i; this.k++; for (const u of s.horde.list) if (u.alive && ((this.k + u.id) % 6 === 0 ? visible(s.shotWorld, p, u) : false)) this.seen.set(u, this.k); const live = s.horde.list.filter((u) => u.alive && !(u.led && u.pos.y > 1.7 && !visible(s.shotWorld, p, u)) && (Math.hypot(u.pos.x - p.pos.x, u.pos.z - p.pos.z) < 7 || this.k - (this.seen.get(u) ?? -999) < 120)); this.fields(); i.fire = i.use = i.melee = i.sprint = i.reload = false; i.swap = -1; i.mx = i.mz = 0; if (s.forceSwap >= 0) { i.swap = s.forceSwap; s.forceSwap = -1; }
    const D = (u: Undead) => Math.hypot(u.pos.x - p.pos.x, u.pos.z - p.pos.z), near = live.reduce((m, u) => Math.min(m, D(u)), 99);
    const low = p.gun.mag + p.gun.reserve < p.def.mag * 1.2, refillAt = p.gun.id === 'amts58' ? 'ammo' : (Object.keys(GUN_SHOP) as ShopId[]).find((q) => GUN_SHOP[q] === p.gun.id)!, refill = SHOPS.find((q) => q.id === refillAt)!, shop = low && s.available(refill) && s.marks >= s.price(refill) ? refill : this.buy.map((id) => SHOPS.find((q) => q.id === id)!).find((q) => s.available(q) && !(GUN_SHOP[q.id] && s.owns(q) && !low) && !(PERK_SHOP[q.id] && s.dienst.plaetze.includes(PERK_SHOP[q.id]!)) && s.marks >= q.price + (q.price > 700 ? 250 : 0));
    let f: FlowField | null = null; if (shop && this.clear(this.shopF.get(shop.id)!, live) > 1.3) f = this.shopF.get(shop.id)!;
    if (--this.think <= 0) { this.think = 14; let best = -1e9; this.pts.forEach((q, n) => { const c = this.clear(q.f, live); if (c < -8) return; const end = live.reduce((m, u) => Math.min(m, Math.hypot(u.pos.x - q.x, u.pos.z - q.z)), 9), sc = Math.min(c, 2.6) * 3 + end * 0.7 + (n === this.goal ? 1.2 : 0); if (sc > best) { best = sc; this.goal = n; } }); }
    // Gegenzeichnen: wenn gerade niemand nah ist und der Weg frei bleibt
    let sig = -1; if (this.plan.sign && !shop) s.lanes.forEach((l, k) => { if (sig < 0 && s.canSign(l) && near > (this.signing ? 2 : 3.4) && this.clear(this.lev[k]!, live) > 1.2 && Math.hypot(l.lever.x - p.pos.x, l.lever.z - p.pos.z) < 7) sig = k; }); if (sig >= 0) f = this.lev[sig]!; const atL = sig >= 0 && Math.hypot(s.lanes[sig]!.lever.x - p.pos.x, s.lanes[sig]!.lever.z - p.pos.z) < 1.3; this.signing = atL ? 1 : 0;
    f ??= this.pts[this.goal]!.f;
    const see = live.filter((u) => visible(s.shotWorld, p, u)).sort((a, b) => D(a) - D(b)), t = see[0] ?? null; if (t !== this.target) { this.target = t; this.react = 0.32 - this.skill * 0.2; } this.react -= DT; this.err.t -= DT; if (this.err.t <= 0) { this.err.t = 0.25; const e = (1 - this.skill) * 0.11; this.err.x = this.rng.range(-e, e); this.err.y = this.rng.range(-e, e); }
    const flee = near < 2.1 + s.speed * 0.25; if (t && !(flee && D(t) > 3.4 && near < 1.4)) { const head = this.skill > 0.5 && D(t) < 9; aimAt(p, t.pos.x - Math.sin(t.yaw) * 0.12, t.pos.y + (t.lying > 0.5 ? 0.24 : head ? 1.52 : 1.15), t.pos.z - Math.cos(t.yaw) * 0.12, i); i.yaw += this.err.x; i.pitch += this.err.y; const w = p.def; if (this.react <= 0) i.fire = w.mode === 'auto' ? p.burst < (D(t) < 5 ? 9 : 4) || this.k % 16 < 6 : this.k % (w.mode === 'pump' ? 52 : 11) < 2; if (D(t) < 1.5 && (p.gun.mag === 0 || p.state.startsWith('reload'))) i.melee = this.k % 42 < 2; }
    if (near < 1.5 && s.speed < 3.8) i.fire = false; if (!t && p.gun.mag < p.def.mag * 0.5 && near > 4) i.reload = true;
    const d = { x: 0, z: 0 }; f.dir(p.pos.x, p.pos.z, d); const go = f !== this.pts[this.goal]!.f || flee || near < 5; if (go && (d.x || d.z)) { if ((flee || !t) && !i.fire) { i.yaw = Math.atan2(-d.x, -d.z); i.mz = 1; i.sprint = true; } else { const c = Math.cos(i.yaw), q = Math.sin(i.yaw); i.mx = d.x * c - d.z * q; i.mz = -d.x * q - d.z * c; } }
    if (shop && Math.hypot(shop.x - p.pos.x, shop.z - p.pos.z) < 1.5 && !t) i.yaw = shop.face ?? Math.atan2(-(shop.x - p.pos.x), -(shop.z - p.pos.z));
    if (atL) { i.fire = i.melee = i.reload = false; i.use = true; i.sprint = false; i.mx = i.mz = 0; }
    if (s.near && (s.near === shop || (s.near === refill && low))) i.use = this.k % 6 < 2; if (p.gun.mag + p.gun.reserve === 0 && p.guns.length > 1 && this.k % 50 === 0) i.swap = 1 - p.cur;
    return s.step(i as Input, ev);
  }
}
