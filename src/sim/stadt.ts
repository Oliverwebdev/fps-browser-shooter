import { type Box, BESCHLEUNIGT, DT, type Rng, rayWorld, v3 } from './core';
import { Raster } from './raster';
import type { Player } from './player';
import type { Undead } from './horde';
import { type MapEvent, Schleuse, DOOR_TIME } from './schleuse';
import type { Shop } from '../data/maps/schleuse1';
import { EINSTIEGE, LUFT, STADT, TORE, TOR_BOX } from '../data/stadt/entwurf';
import { type Karte, PERK_SHOP } from '../data/maps/schleuse1';
export interface Einstieg { x: number; n: number; /** Bodenhoehe */ y?: number; bezirk: string; art: 'gully' | 'grab' | 'tuer' }
export interface StadtTor { /** `tor:...` */ id: string; bezirke: readonly string[]; boxen: Box[]; /** erst mit Netz kaeuflich */ strom?: boolean }
/** Alles, was eine Stadt ausser ihren Koerpern ausmacht. */
export interface Ort { karte: Karte; tore: readonly StadtTor[]; einstiege: readonly Einstieg[]; start: string; bezirkAt: (x: number, n: number) => string | null; /** Beruf der Toten je Bezirk */ herkunft: Record<string, number>; sicherung?: boolean }
export const ROHBAU: Ort = { karte: STADT, tore: TORE.map((t) => ({ id: `tor:${t.id}`, bezirke: t.bezirke, boxen: [TOR_BOX.get(`tor:${t.id}`)!] })), einstiege: EINSTIEGE, start: 'bahnhof', bezirkAt: (x, n) => LUFT.find((q) => q.bezirk && x > q.r[0] && x < q.r[2] && n > q.r[1] && n < q.r[3])?.bezirk ?? null, herkunft: { bahnhof: 1, siedlung: 1, markt: 4, kur: 3, zeche: 2 } };
/** Sekunden, die ein Toter braucht, um sich herauszuziehen. */ export const STEIGEN = 1.7;
/** Dieselben Regeln wie in der Schleuse, aber eine ganze Stadt: Bezirke werden freigekauft, Tote steigen in der Naehe aus dem Boden. */
export class Stadt extends Schleuse {
  /** Sekunden seit dem Kauf je Tor. */ torT = new Map<string, number>(); frei: Set<string>; steiger: { u: Undead; t: number; e: Einstieg }[] = []; ort: string; /** Hauptsicherung gefunden */ sicherung = false; /** Fahrkarte am Westschalter entwertet. Kommt mit dem Zug. */ entwertet = false; private declare raster: Raster; private weit = new Map<Undead, number>(); private ansage: Set<string>;
  private get T() { return (this.karte as Karte & { ort?: Ort }).ort ?? ROHBAU; }
  constructor(player: Player, rng: Rng, readonly welt: Ort = ROHBAU) { welt.karte = Object.assign(welt.karte, { ort: welt }); super(player, rng, welt.karte); this.ort = welt.start; this.frei = new Set([welt.start]); this.ansage = new Set([welt.start]); this.horde.fallback = null; }
  offen(id: string) { return (this.torT.get(id) ?? -1) >= DOOR_TIME; }
  protected override refresh() {
    this.dirty = false; this.torT ??= new Map(); const zu = this.T.tore.filter((t) => !this.offen(t.id)).flatMap((t) => t.boxen); if (!this.raster) { this.raster = new Raster(this.karte.fest); for (const b of zu) this.raster.add(b); } const B = [...this.karte.fest, ...zu]; const alt = this.solids.length ? this.solids.filter((b) => !B.includes(b)) : []; for (const b of alt) this.raster.remove(b); this.solids = this.walls = this.shots = B; BESCHLEUNIGT.set(B, this.raster); this.field.rebuild(this.base, zu);
  }
  protected override doorStep() { for (const [k, t] of this.torT) if (t < DOOR_TIME) { this.torT.set(k, t + DT); if (t + DT >= DOOR_TIME) { this.dirty = true; for (const b of this.T.tore.find((q) => q.id === k)!.bezirke) this.frei.add(b); } } }
  /** Kaufstelle `tor:AB:1` gehoert zum Tor `tor:AB`, zweite Oeffnung. */ private torVon(s: Shop) { const [a, b, i] = s.id.split(':'); return { id: `${a}:${b}`, i: Number(i ?? 0) }; }
  protected override tuerBox(s: Shop): Box | null { if (!s.id.startsWith('tor:')) return null; const q = this.torVon(s); return this.T.tore.find((t) => t.id === q.id)?.boxen[q.i] ?? null; }
  protected override gesperrt(s: Shop) { if (s.id.startsWith('tor:') && !this.power && this.T.tore.find((t) => t.id === this.torVon(s).id)?.strom) return { de: 'Kein Netz · Kohlenstiege', en: 'No power · Kohlenstiege' }; if (s.strom && !this.power && !PERK_SHOP[s.id]) return { de: 'Kein Netz · Kohlenstiege', en: 'No power · Kohlenstiege' }; if (s.id === 'upgrade' && this.T.sicherung && !this.entwertet) return { de: 'Erst Fahrkarte entwerten · Westschalter', en: 'Punch your ticket first · west counter' }; if (s.id === 'power' && this.T.sicherung && !this.sicherung) return { de: 'Hauptsicherung fehlt · Leitstand', en: 'Main fuse missing · control post' }; return null; }
  override available(s: Shop) { return s.id === 'sicherung' ? !this.sicherung : s.id.startsWith('tor:') ? !this.torT.has(this.torVon(s).id) : s.id === 'power' ? !this.power : super.available(s); }
  protected override sonstKauf(s: Shop) { if (s.id.startsWith('tor:')) this.torT.set(this.torVon(s).id, 0); if (s.id === 'sicherung') this.sicherung = true; }
  protected override get bossSchicht() { return false; }
  protected override schwarmStep() {} protected override laneStep(out: MapEvent[]) { this.steigen(out); }
  protected override secretStep(out: MapEvent[]) { const p = this.player.pos, l = this.T.bezirkAt(p.x, -p.z); if (l) this.ort = l; if (!this.ansage.has(this.ort)) { this.ansage.add(this.ort); out.push({ type: 'bezirk', grund: this.ort }); } this.verloren(); }
  /** Naechster passender Einstieg: freigekaufter Bezirk, 9 bis 42 m Laufweg, lieber nicht direkt im Blick. */
  private einstieg(): Einstieg | null {
    const p = this.player, f = this.field, l: { e: Einstieg; w: number }[] = []; for (const e of this.T.einstiege) { if (!this.frei.has(e.bezirk) || this.steiger.some((s) => s.e === e && s.t < STEIGEN + 0.6)) continue; const d = f.dist[f.idx(e.x, -e.n, e.y ?? 0)]!; if (d === 65535) continue; const m = d * f.cell * 0.85; if (m < 9 || m > 60) continue; const dx = e.x - p.pos.x, dz = -e.n - p.pos.z, r = Math.hypot(dx, dz) || 1; /* GPT: nie naeher als 9 m, bei freier Sicht nicht unter 14 m */ if (r < 9 && Math.abs((e.y ?? 0) - p.pos.y) < 2) continue; if (r < 14 && this.sieht(e.x, (e.y ?? 0) + 1.2, -e.n)) continue; const blick = (-Math.sin(p.yaw) * dx - Math.cos(p.yaw) * dz) / r; l.push({ e, w: 1 / (6 + Math.max(0, m - 14)) * (blick > 0.6 && r < 18 ? 0.35 : 1) }); }
    if (!l.length) return null; let q = this.rng.next() * l.reduce((a, b) => a + b.w, 0); for (const x of l) if ((q -= x.w) <= 0) return x.e; return l[l.length - 1]!.e;
  }
  private sieht(x: number, y: number, z: number) { const e = this.player.eyePos(), dx = x - e.x, dy = y - e.y, dz = z - e.z, l = Math.hypot(dx, dy, dz) || 1; return !rayWorld(this.solids, e, v3(dx / l, dy / l, dz / l), l); }
  protected override nachschub(): boolean { const e = this.einstieg(); if (!e) return false; const u = this.horde.spawn(e.x, -e.n, this.speed, this.runnerHp); u.speed = Math.min(2, u.speed); u.led = true; u.pos.y = (e.y ?? 0) - 1.75; u.bio = Math.floor(this.rng.next() * 12); u.origin = this.T.herkunft[e.bezirk] ?? 1; const p = this.player.pos; u.yaw = Math.atan2(-(p.x - e.x), -(p.z + e.n)); this.steiger.push({ u, t: 0, e }); return true; }
  private steigen(out: MapEvent[]) { for (const s of this.steiger) { const u = s.u, Y = s.e.y ?? 0; if (!u.led) { s.t += DT; continue; } /* laeuft schon, nur die Quelle ruht noch */ if (s.t === 0) out.push({ type: 'steigt', x: s.e.x, z: -s.e.n, grund: s.e.art }); s.t += DT; if (!u.alive) { u.pos.y = Math.max(u.pos.y, Y - 0.6); continue; } const k = Math.min(1, s.t / STEIGEN); /* zwei Zuege: erst die Arme, dann der Rest */ u.pos.y = Y - 1.75 * (1 - (k < 0.4 ? k * 0.9 : 0.36 + (k - 0.4) / 0.6 * 0.64)); u.act = (s.t * 1.1) % 1; u.phase += DT * 2; if (k >= 1) { u.pos.y = Y; u.led = false; u.act = -1; u.land = 0.6; u.atk = 0.5; } } this.steiger = this.steiger.filter((s) => s.t < STEIGEN + 0.7 && s.u.alive || s.t < STEIGEN); }
  /** Wer den Anschluss verliert, verschwindet ungesehen und kommt in der Naehe wieder. So bleibt eine grosse Karte dicht. */
  private verloren() { const f = this.field, p = this.player; for (const u of this.horde.list) { if (!u.alive || u.led) { this.weit.delete(u); continue; } const d = f.dist[f.idx(u.pos.x, u.pos.z, u.pos.y)]!, m = d === 65535 ? 999 : d * f.cell * 0.85; if (m < 48) { this.weit.delete(u); continue; } const t = (this.weit.get(u) ?? 0) + DT; this.weit.set(u, t); if (t < 4) continue; if (this.sieht(u.pos.x, u.pos.y + 1.2, u.pos.z)) continue; const e = this.einstieg(); if (!e) continue; /* derselbe Mensch mit denselben Wunden kommt anderswo heraus */ this.weit.delete(u); u.pos = v3(e.x, (e.y ?? 0) - 1.75, -e.n); u.vx = u.vz = u.kx = u.kz = u.kt = 0; u.atkT = -1; u.goal = null; u.led = true; u.yaw = Math.atan2(-(p.pos.x - e.x), -(p.pos.z + e.n)); this.steiger.push({ u, t: 0, e }); } }
}
