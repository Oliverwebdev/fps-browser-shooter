import { type Box, BESCHLEUNIGT, DT, type Rng, rayWorld, v3 } from './core';
import { Raster } from './raster';
import type { Player } from './player';
import type { Undead } from './horde';
import { type MapEvent, Schleuse, DOOR_TIME } from './schleuse';
import type { Shop } from '../data/maps/schleuse1';
import { type Bezirk, EINSTIEGE, type Einstieg, LUFT, STADT, TORE, TOR_BOX } from '../data/stadt/entwurf';
/** Sekunden, die ein Toter braucht, um sich herauszuziehen. */ export const STEIGEN = 1.7;
/** Dieselben Regeln wie in der Schleuse, aber eine ganze Stadt: Bezirke werden freigekauft, Tote steigen in der Naehe aus dem Boden. */
export class Stadt extends Schleuse {
  /** Sekunden seit dem Kauf je Tor. */ torT = new Map<string, number>(); frei = new Set<Bezirk>(['bahnhof']); steiger: { u: Undead; t: number; e: Einstieg }[] = []; ort: Bezirk = 'bahnhof'; private declare raster: Raster; private weit = new Map<Undead, number>(); private ansage = new Set<Bezirk>(['bahnhof']);
  constructor(player: Player, rng: Rng) { super(player, rng, STADT); }
  offen(id: string) { return (this.torT.get(id) ?? -1) >= DOOR_TIME; }
  protected override refresh() {
    this.dirty = false; this.torT ??= new Map(); const zu = TORE.map((t) => `tor:${t.id}`).filter((k) => !this.offen(k)).map((k) => TOR_BOX.get(k)!); if (!this.raster) { this.raster = new Raster(this.karte.fest); for (const b of zu) this.raster.add(b); } const B = [...this.karte.fest, ...zu]; const alt = this.solids.length ? this.solids.filter((b) => !B.includes(b)) : []; for (const b of alt) this.raster.remove(b); this.solids = this.walls = this.shots = B; BESCHLEUNIGT.set(B, this.raster); this.field.rebuild(this.base, zu); this.horde.fallback!.rebuild(this.base, zu);
  }
  protected override doorStep() { for (const [k, t] of this.torT) if (t < DOOR_TIME) { this.torT.set(k, t + DT); if (t + DT >= DOOR_TIME) { this.dirty = true; for (const b of TORE.find((q) => `tor:${q.id}` === k)!.bezirke) this.frei.add(b); } } }
  protected override tuerBox(s: Shop): Box | null { return TOR_BOX.get(s.id) ?? null; }
  override available(s: Shop) { return s.id.startsWith('tor:') ? !this.torT.has(s.id) : s.id === 'power' ? !this.power : super.available(s); }
  protected override sonstKauf(s: Shop) { if (s.id.startsWith('tor:')) this.torT.set(s.id, 0); }
  protected override get bossSchicht() { return false; }
  protected override schwarmStep() {} protected override laneStep(out: MapEvent[]) { this.steigen(out); }
  protected override secretStep(out: MapEvent[]) { const p = this.player.pos, l = LUFT.find((q) => q.bezirk && p.x > q.r[0] && p.x < q.r[2] && -p.z > q.r[1] && -p.z < q.r[3]); if (l?.bezirk) this.ort = l.bezirk; if (!this.ansage.has(this.ort)) { this.ansage.add(this.ort); out.push({ type: 'bezirk', grund: this.ort }); } this.verloren(); }
  /** Naechster passender Einstieg: freigekaufter Bezirk, 9 bis 42 m Laufweg, lieber nicht direkt im Blick. */
  private einstieg(): Einstieg | null {
    const p = this.player, f = this.field, l: { e: Einstieg; w: number }[] = []; for (const e of EINSTIEGE) { if (!this.frei.has(e.bezirk) || this.steiger.some((s) => s.e === e && s.t < STEIGEN + 0.6)) continue; const d = f.dist[f.idx(e.x, -e.n)]!; if (d === 65535) continue; const m = d * f.cell * 0.85; if (m < 9 || m > 60) continue; const dx = e.x - p.pos.x, dz = -e.n - p.pos.z, r = Math.hypot(dx, dz) || 1, blick = (-Math.sin(p.yaw) * dx - Math.cos(p.yaw) * dz) / r; l.push({ e, w: 1 / (6 + Math.max(0, m - 14)) * (blick > 0.6 && r < 18 ? 0.35 : 1) }); }
    if (!l.length) return null; let q = this.rng.next() * l.reduce((a, b) => a + b.w, 0); for (const x of l) if ((q -= x.w) <= 0) return x.e; return l[l.length - 1]!.e;
  }
  protected override nachschub(): boolean { const e = this.einstieg(); if (!e) return false; const u = this.horde.spawn(e.x, -e.n, this.speed, this.runnerHp); u.speed = Math.min(2, u.speed); u.led = true; u.pos.y = -1.75; u.bio = Math.floor(this.rng.next() * 12); u.origin = { bahnhof: 1, siedlung: 1, markt: 4, kur: 3, zeche: 2 }[e.bezirk]; const p = this.player.pos; u.yaw = Math.atan2(-(p.x - e.x), -(p.z + e.n)); this.steiger.push({ u, t: 0, e }); return true; }
  private steigen(out: MapEvent[]) { for (const s of this.steiger) { const u = s.u; if (s.t === 0) out.push({ type: 'steigt', x: s.e.x, z: -s.e.n, grund: s.e.art }); s.t += DT; if (!u.alive) { u.pos.y = Math.max(u.pos.y, -0.6); continue; } const k = Math.min(1, s.t / STEIGEN); /* zwei Zuege: erst die Arme, dann der Rest */ u.pos.y = -1.75 * (1 - (k < 0.4 ? k * 0.9 : 0.36 + (k - 0.4) / 0.6 * 0.64)); u.act = (s.t * 1.1) % 1; u.phase += DT * 2; if (k >= 1) { u.pos.y = 0; u.led = false; u.act = -1; u.land = 0.6; u.atk = 0.5; } } this.steiger = this.steiger.filter((s) => s.t < STEIGEN + 0.7 && s.u.alive || s.t < STEIGEN); }
  /** Wer den Anschluss verliert, verschwindet ungesehen und kommt in der Naehe wieder. So bleibt eine grosse Karte dicht. */
  private verloren() { const f = this.field, p = this.player; for (const u of this.horde.list) { if (!u.alive || u.led) { this.weit.delete(u); continue; } const d = f.dist[f.idx(u.pos.x, u.pos.z)]!, m = d === 65535 ? 999 : d * f.cell * 0.85; if (m < 48) { this.weit.delete(u); continue; } const t = (this.weit.get(u) ?? 0) + DT; this.weit.set(u, t); if (t < 4) continue; const e = p.eyePos(), dx = u.pos.x - e.x, dz = u.pos.z - e.z, l = Math.hypot(dx, dz); if (l < 60 && !rayWorld(this.solids, e, v3(dx / l, 0, dz / l), l)) continue; u.alive = false; u.dead = 99; this.weit.delete(u); this.toSpawn++; } }
}
