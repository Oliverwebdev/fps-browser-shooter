import { type Box, DT, type Rng, dirFrom, rayWorld, v3 } from './core';
import { type Input, type SimEvent, Player } from './player';
import { FlowField, Horde, type Undead } from './horde';
import { WEAPONS, type WeaponId } from '../data/weapons';
import { BOUNDS, DOOR_N, DOOR_S, GATE_A, GATE_B, GRILLE, REPAIR, SHOPS, SILLS, SPAWNS, STATIC, type Shop } from '../data/maps/schleuse1';

export const CYCLE = 32;
/** Ein Tor: 0 zu, 1 offen. Phase laeuft ab Strom, Tor B um 16 s versetzt. */
export class Gate { open = 0; solid = true; closing = false; phase: 'zu' | 'oeffnet' | 'offen' | 'schliesst' = 'zu'; warn = false; constructor(public box: Box, public offset: number) {} get cx() { return (this.box.min.x + this.box.max.x) / 2; } }
export type JobState = 'suchen' | 'anmarsch' | 'reparatur' | 'jagd';
export type MapEvent = { type: 'relais' | 'torAuf' | 'torZu' | 'hammer' | 'gitterBereit' | 'gitterZu' | 'gitterAuf' | 'kauf' | 'arm' | 'strom' | 'welle' | 'pause' | 'bossDa' | 'bossSirene' | 'bossAufprall' | 'plakette' | 'geheim' | 'karte' | 'stempel' | 'ende'; x?: number; z?: number; n?: number; shop?: Shop };

export class Schleuse {
  marks = 500; wave = 0; toSpawn = 0; spawnT = 0; pauseT = 4; time = 0; kills = 0; heads = 0; over = false;
  south = false; north = false; power = false; clock = 0; held = false; gates = [new Gate(GATE_A, 0), new Gate(GATE_B, 16)];
  grille = false; grilleT = 0; blows = 0; job: { u: Undead; s: JobState; t: number; waited: number; side: number } | null = null; jobDone = -1; janitorWaves = true;
  boss: { u: Undead; s: 'folgt' | 'zielt' | 'stoss' | 'offen'; t: number; cd: number; dx: number; dz: number; hit: boolean; max: number; belly: boolean } | null = null;
  secret = { card: false, in: false, stamped: false, badge: null as { x: number; z: number } | null, carry: false, done: 0 }; permits = 0; near: Shop | null = null; private useHeld = false;
  /** GPTs Fassung: Der Hausmeister repariert nur. Schliessen darf der Spieler, einmal je Welle, fuer 8 s. */
  grilleReady = false; private arming = 0;
  field: FlowField; horde: Horde; private base: Uint8Array; private jobFields: FlowField[]; solids: Box[] = []; walls: Box[] = []; private dirty = true;
  constructor(public player: Player, private rng: Rng) {
    const mk = () => new FlowField(STATIC, BOUNDS[0], BOUNDS[1], BOUNDS[2], BOUNDS[3], 0.25); this.field = mk(); this.base = this.field.solid.slice(); this.horde = new Horde(this.field, rng); this.horde.blow = 34; this.horde.fallback = mk(); this.jobFields = [mk(), mk()]; this.horde.blocked = (u) => { if (!this.grille) return false; const a = u.pos, b = player.pos; return (a.x - 10.1) * (b.x - 10.1) < 0 && a.z < -9.9 && b.z < -9.9; }; this.refresh();
  }
  /** Alle geschlossenen Sperren. */
  private refresh() {
    this.dirty = false; const d: Box[] = []; for (const g of this.gates) if (g.solid) d.push(g.box); if (!this.south) d.push(DOOR_S); if (!this.north) d.push(DOOR_N); if (this.grille) d.push(GRILLE);
    this.solids = [...STATIC, ...d]; this.walls = [...this.solids, ...SILLS]; const df = [...d, ...this.gates.filter((g) => g.closing).map((g) => g.box)]; this.field.rebuild(this.base, df, 0.3, GRILLE); /* Untote achten die Sperrung und warten davor */ const nog = d.filter((b) => b !== GATE_A && b !== GATE_B); this.horde.fallback!.rebuild(this.base, nog); REPAIR.forEach((r, i) => { this.jobFields[i]!.rebuild(this.base, d); this.jobFields[i]!.update(r.x, r.z); });
  }
  /** Geschosse gehen durch das Gitter, Koerper nicht. */
  get shotWorld() { return this.grille ? this.solids.filter((b) => b !== GRILLE) : this.solids; }
  get runnerHp() { const w = this.wave; return w < 12 ? 70 + 26 * w : 382 * 1.09 ** (w - 12); }
  get speed() { return Math.min(4.1, 1.2 + this.wave * 0.19); }

  step(inp: Input, ev: SimEvent[]): MapEvent[] {
    const out: MapEvent[] = [], p = this.player, h = this.horde; if (this.over) return out; this.time += DT; const n0 = ev.length;
    p.step(inp, this.shotWorld, h.list, ev, this.walls, this.solids);
    for (let i = n0; i < ev.length; i++) { const e = ev[i]!; if (e.type !== 'hit') continue; const u = h.list.find((q) => q.id === e.target); if (!u) continue; if (u.paid < 40) { u.paid += 10; this.marks += 10; } if (e.kill) { this.kills++; this.marks += 60; if (e.zone === 'head') { this.marks += 30; this.heads++; } this.onKill(u, out); } }
    this.gateStep(out); this.shop(inp, out); if (this.dirty) this.refresh();
    this.waves(out); this.janitor(out); this.grilleStep(out); this.bossStep(out); if (this.dirty) this.refresh(); /* Sperren gelten im selben Schritt, sonst schluepft jemand durch */ h.step(p); this.secretStep(out);
    if (p.hp <= 0) { this.over = true; out.push({ type: 'ende' }); } return out;
  }

  // --- Tore ---
  private inGate(g: Gate, x: number, z: number, r: number) { return Math.abs(x - g.cx) < 0.125 + r && z > -8 - r && z < -4 + r; }
  private gateStep(out: MapEvent[]) {
    if (!this.power) return; const prev = this.clock; this.held = false;
    for (const g of this.gates) { const t = (((this.clock - g.offset) % CYCLE) + CYCLE) % CYCLE;
      const phase = t < 1 ? 'oeffnet' : t < 12 ? 'offen' : t < 13 ? 'schliesst' : 'zu';
      if (this.clock < g.offset) { g.phase = 'zu'; continue; }
      if (phase === 'schliesst' && !g.solid) { // Erst raeumen, dann bewegt sich der Stahl. Niemand wird eingeklemmt.
        let clear = true; if (!g.closing) { g.closing = true; this.dirty = true; } // ab jetzt kommt niemand mehr hinein
        const push = (o: { x: number; z: number }, vel: number, r: number, solidAt: (x: number) => boolean) => { if (!this.inGate(g, o.x, o.z, r)) return vel; clear = false; const s = Math.sign(o.x - g.cx) || 1, nx = o.x + s * 3 * DT - vel * DT; if (!solidAt(nx)) o.x = nx; return s * Math.max(0, vel * s); };
        const pl = this.player; pl.vel.x = push(pl.pos, pl.vel.x, 0.37, () => false); for (const u of this.horde.list) if (u.alive) u.vx = push(u.pos, u.vx, 0.32 * u.size + 0.24, (x) => !!this.base[this.field.idx(x, u.pos.z)]);
        if (clear) { g.solid = true; g.closing = false; this.dirty = true; out.push({ type: 'torZu', x: g.cx, z: -6 }); } else this.held = true;
      }
      if (phase === 'offen' && g.solid) { g.solid = false; this.dirty = true; } if (phase === 'oeffnet' && g.phase === 'zu') out.push({ type: 'torAuf', x: g.cx, z: -6 });
      const warn = t >= 9 && t < 12; if (warn && !g.warn) out.push({ type: 'relais', x: g.cx, z: -6 }); g.warn = warn; g.phase = phase; g.open = phase === 'oeffnet' ? t : phase === 'offen' || (phase === 'schliesst' && !g.solid) ? 1 : phase === 'schliesst' ? 1 - (t - 12) : 0;
    }
    if (!this.held) this.clock = prev + DT;
  }
  /** Sekunden bis zur naechsten Oeffnung, fuer den Zeiger. */
  nextOpen(g: Gate) { if (!this.power) return CYCLE; if (this.clock < g.offset) return g.offset - this.clock; const t = (this.clock - g.offset) % CYCLE; return t < 13 ? 0 : CYCLE - t; }

  // --- Kaeufe ---
  available(s: Shop): boolean { const S = this.secret; switch (s.id) { case 'doorS': return !this.south; case 'doorN': return this.power && !this.north; case 'power': return this.south && !this.power; case 'permit': return !this.player.runReload; case 'upgrade': return !this.player.gun.up; case 'ammo': return this.player.gun.reserve < this.player.def.reserve; case 'mp': return !this.has('kurz9'); case 'shotgun': return !this.has('kahl12'); case 'gitter': return this.grilleReady && !this.grille && this.arming <= 0; case 'card': return !S.card; case 'desk': return S.stamped && S.carry && !S.done; } }
  private has(id: WeaponId) { return this.player.guns.some((g) => g.id === id); }
  private shop(inp: Input, out: MapEvent[]) {
    const p = this.player; this.near = null; let best = 9; for (const s of SHOPS) { const d = Math.hypot(s.x - p.pos.x, s.z - p.pos.z); if (d < best && d < (s.reach ?? 1.5) && this.available(s)) { best = d; this.near = s; } }
    const press = !!inp.use && !this.useHeld; this.useHeld = !!inp.use; const s = this.near; if (!press || !s) return; if (this.marks < s.price) { out.push({ type: 'arm', shop: s }); return; } this.marks -= s.price;
    const give = (id: WeaponId) => { const g = { id, mag: WEAPONS[id].mag, reserve: WEAPONS[id].reserve }; if (p.guns.length < 2) { p.guns.push(g); inp.swap = p.guns.length - 1; p.next = -1; this.forceSwap = p.guns.length - 1; } else { p.guns[p.cur] = g; p.state = 'raise'; p.stateT = 0; p.stateLen = WEAPONS[id].raise; } };
    if (s.id === 'gitter') { this.arming = 0.25; out.push({ type: 'relais', x: 10, z: -11 }); return; }
    switch (s.id) { case 'doorS': this.south = this.dirty = true; break; case 'doorN': this.north = this.dirty = true; break; case 'power': this.power = true; this.clock = 0; out.push({ type: 'strom' }); break; case 'permit': p.runReload = true; this.permits++; break; case 'upgrade': p.gun.up = true; p.gun.mag = p.def.mag; p.gun.reserve = p.def.reserve; break; case 'ammo': p.gun.reserve = p.def.reserve; break; case 'mp': give('kurz9'); break; case 'shotgun': give('kahl12'); break; case 'card': this.secret.card = true; out.push({ type: 'karte' }); break; case 'desk': this.secret.done = this.time; out.push({ type: 'geheim' }); break; }
    out.push({ type: 'kauf', shop: s });
  }
  /** Gekaufte Waffe sofort ziehen (der Client uebergibt das als Wechselwunsch). */
  forceSwap = -1;

  // --- Wellen ---
  private waves(out: MapEvent[]) {
    const h = this.horde; if (this.pauseT > 0) { this.pauseT -= DT; if (this.pauseT > 0) return; this.wave++; this.toSpawn = Math.min(60, Math.round(4 + this.wave * 2.2)); this.spawnT = 0.5; if (this.wave % 8) out.push({ type: 'welle', n: this.wave }); else { out.push({ type: 'welle', n: this.wave, x: 1 }); this.toSpawn -= 5; this.spawnBoss(out); } }
    if (this.toSpawn > 0) { this.spawnT -= DT; if (this.spawnT <= 0 && h.living < Math.min(24, 5 + this.wave * 1.6)) { const s = this.pickSpawn(); if (s) { const jan = this.janitorWaves && this.north && this.wave >= 3 && this.jobDone < this.wave && !this.job; const u = h.spawn(s.x, s.z, this.speed, this.runnerHp); if (jan) this.makeJanitor(u); this.toSpawn--; this.spawnT = Math.max(0.45, 2.1 - this.wave * 0.12) * this.rng.range(0.7, 1.3); } else this.spawnT = 0.3; } }
    else if (h.living === 0) { this.pauseT = 8; this.arming = 0; if (!this.grille) this.grilleReady = false; this.blows = 0; out.push({ type: 'pause', n: this.wave }); }
  }
  /** Endgueltiger Punkt samt Versatz. Abstand und Sicht werden am Ergebnis geprueft, nicht am Mittelpunkt. */
  pickSpawn() { const p = this.player, all = SPAWNS.map((s) => ({ ...s, x: s.x + this.rng.range(-0.4, 0.4), z: s.z + this.rng.range(-0.4, 0.4) })), c = all.filter((s) => { if (s.side === 'O' && !this.south) return false; const dx = p.pos.x - s.x, dz = p.pos.z - s.z, d = Math.hypot(dx, dz); if (d < 6) return false; const o = v3(s.x, 1.5, s.z), e = p.eyePos(), l = Math.hypot(e.x - o.x, e.y - o.y, e.z - o.z); return !!rayWorld(this.solids, o, v3((e.x - o.x) / l, (e.y - o.y) / l, (e.z - o.z) / l), l); }); const n = c.filter((s) => s.x > -5 && s.x < 25), q = n.length ? n : c; return q.length ? q[Math.floor(this.rng.next() * q.length)]! : null; }
  private onKill(u: Undead, out: MapEvent[]) { if (this.job?.u === u) { this.job = null; if (!this.grilleReady) this.blows = 0; } if (this.boss?.u === u) { this.dropBadge(u, out); this.boss = null; } }

  // --- Hausmeister ---
  makeJanitor(u: Undead) { u.role = 'hausmeister'; this.jobDone = this.wave; this.job = { u, s: 'suchen', t: 0, waited: 0, side: 0 }; }
  private janitor(out: MapEvent[]) {
    const j = this.job; if (!j) return; const u = j.u; if (!u.alive) { this.job = null; if (!this.grilleReady) this.blows = 0; return; } j.t += DT; const hunt = () => { j.s = 'jagd'; u.goal = null; u.hold = false; this.job = null; if (!this.grilleReady) this.blows = 0; };
    if (j.s === 'suchen') { if (this.grille || this.grilleReady || !this.north) return hunt(); const d = this.jobFields.map((f) => f.dist[f.idx(u.pos.x, u.pos.z)]!); j.side = d[0]! <= d[1]! ? 0 : 1; if (d[j.side] === 65535) return hunt(); u.goal = this.jobFields[j.side]!; j.s = 'anmarsch'; j.t = 0; }
    else if (j.s === 'anmarsch') { const r = REPAIR[j.side]!; if (Math.hypot(u.pos.x - r.x, u.pos.z - r.z) < 0.35) { j.s = 'reparatur'; j.t = 0; u.hold = true; this.blows = 0; } else if (j.t > 14) hunt(); }
    else if (j.s === 'reparatur') { u.yaw = j.side ? Math.PI / 2 : -Math.PI / 2; const n = Math.min(4, Math.floor(j.t)); if (n > this.blows) { this.blows = n; out.push({ type: 'hammer', x: 10, z: -11, n }); } if (n === 4) { this.grilleReady = true; out.push({ type: 'gitterBereit', x: 10, z: -11 }); hunt(); } }
  }
  private grilleStep(out: MapEvent[]) {
    if (this.arming > 0) { this.arming -= DT; if (this.arming <= 0) { const b = (x: number, z: number, r: number) => Math.abs(x - 10.1) < 0.1 + r && z < -10 + r, occ = b(this.player.pos.x, this.player.pos.z, 0.37) || this.horde.list.some((q) => q.alive && b(q.pos.x, q.pos.z, 0.56)); if (!occ) { this.grille = this.dirty = true; this.grilleReady = false; this.grilleT = 8; out.push({ type: 'gitterZu', x: 10, z: -11 }); } else out.push({ type: 'arm' }); } }
    if (this.grille) { this.grilleT -= DT; if (this.grilleT <= 0) { this.grille = false; this.blows = 0; this.dirty = true; out.push({ type: 'gitterAuf', x: 10, z: -11 }); } }
  }

  // --- Der Pruefkoerper ---
  /** Auch der toedliche Treffer in den Messbalg zaehlt. */
  private dropBadge(u: Undead, out: MapEvent[]) { const S = this.secret; if (!S.stamped) u.weakHit = false; /* Treffer vor dem zweiten Stempel zaehlen nicht nach */ if (u.weakHit && S.stamped && !S.badge && !S.carry && !S.done) { S.badge = { x: u.pos.x, z: u.pos.z }; out.push({ type: 'plakette', x: u.pos.x, z: u.pos.z }); } }
  private spawnBoss(out: MapEvent[]) { const p = this.player.pos, s = this.pickSpawn() ?? SPAWNS.reduce((a, b) => (Math.hypot(a.x - p.x, a.z - p.z) > Math.hypot(b.x - p.x, b.z - p.z) ? a : b)), u = this.horde.spawn(s.x, s.z, 1.9, this.runnerHp * 8); u.role = 'pruefkoerper'; u.size = 1.7; u.lean = 0.1; this.boss = { u, s: 'folgt', t: 0, cd: 4, dx: 0, dz: 0, hit: false, max: u.hp, belly: false }; out.push({ type: 'bossDa' }); }
  private bossStep(out: MapEvent[]) {
    const b = this.boss; if (!b) return; const u = b.u, p = this.player; if (!u.alive) { this.boss = null; return; } b.t += DT; b.cd -= DT; const dx = p.pos.x - u.pos.x, dz = p.pos.z - u.pos.z, d = Math.hypot(dx, dz);
    if (b.s === 'folgt') { if (b.cd <= 0 && d > 2.5 && d < 11) { const o = v3(u.pos.x, 1.3, u.pos.z); if (!rayWorld(this.solids, o, v3(dx / d, 0, dz / d), d)) { b.s = 'zielt'; b.t = 0; b.dx = dx / d; b.dz = dz / d; u.hold = true; u.yaw = Math.atan2(-dx, -dz); u.vx = u.vz = 0; out.push({ type: 'bossSirene', x: u.pos.x, z: u.pos.z }); } } }
    else if (b.s === 'zielt') { if (b.t >= 1.5) { b.s = 'stoss'; b.t = 0; b.hit = false; } }
    else if (b.s === 'stoss') { const nx = u.pos.x + b.dx * 6 * DT, nz = u.pos.z + b.dz * 6 * DT, w = !!this.field.solid[this.field.idx(nx + b.dx * 0.35, nz + b.dz * 0.35)]; if (!w) { u.pos.x = nx; u.pos.z = nz; u.phase += DT * 14; } if (!b.hit && Math.hypot(p.pos.x - u.pos.x, p.pos.z - u.pos.z) < 1.05) { b.hit = true; p.hurt(40); } if (w) { b.s = 'offen'; b.t = 0; b.belly = true; u.weak = true; u.weakHit = false; out.push({ type: 'bossAufprall', x: u.pos.x, z: u.pos.z }); } else if (b.t >= 1) { b.s = 'folgt'; b.cd = 7; u.hold = false; } }
    else if (b.s === 'offen') { this.dropBadge(u, out); if (b.t >= 4) { b.s = 'folgt'; b.cd = 7; u.hold = false; u.weak = false; b.belly = false; } }
  }

  // --- Geheimnis: Abloesung ---
  private secretStep(out: MapEvent[]) {
    const S = this.secret, p = this.player.pos, was = this.player.prev; if (S.badge && Math.hypot(S.badge.x - p.x, S.badge.z - p.z) < 1) { S.badge = null; S.carry = true; out.push({ type: 'stempel', n: 3 }); } if (!S.card || S.stamped) return;
    if (p.z < -8 || p.z > -4) { S.in = false; return; } if (was.x < 6.4 && p.x >= 6.4) { S.in = true; out.push({ type: 'stempel', n: 1 }); } if (was.x >= 6.4 && p.x < 6.4) S.in = false; if (S.in && was.x <= 13.9 && p.x > 13.9) { S.stamped = true; out.push({ type: 'stempel', n: 2 }); }
  }
}
/** Einfacher Probespieler fuer Simulationen: sucht den Punkt, der am weitesten von allen Untoten entfernt ist, und schiesst auf den naechsten sichtbaren. */
export function aimAt(p: Player, x: number, y: number, z: number, i: Input) { const e = p.eyePos(), dx = x - e.x, dz = z - e.z; i.yaw = Math.atan2(-dx, -dz) - p.recY * 0.0175 * 0.7; i.pitch = Math.atan2(y - e.y, Math.hypot(dx, dz)) - p.recP * 0.0175 * 0.8; }
export function visible(world: Box[], p: Player, u: Undead) { const e = p.eyePos(), dx = u.pos.x - e.x, dz = u.pos.z - e.z, dy = 1.2 - e.y, l = Math.hypot(dx, dy, dz) || 1; const h = rayWorld(world, e, v3(dx / l, dy / l, dz / l), l); return !h || h.t > l - 0.35; }
export { dirFrom };
