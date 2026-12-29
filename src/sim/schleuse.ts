import { type Box, DT, type Rng, rayWorld, v3 } from './core';
import { type Input, type SimEvent, Player } from './player';
import { FlowField, Horde, type Undead } from './horde';
import { WEAPONS, type WeaponId } from '../data/weapons';
import { BOUNDS, CALL, DOOR_N, DOOR_S, GATE_A, GATE_B, LANES, LEDGE, SHOPS, SHUTTERS, STATIC, type LaneDef, type Shop, lane } from '../data/maps/schleuse1';

export const CYCLE = 32, SIGN_TIME = 1.2, SIGN_PAY = 30;
/** Ein Tor. Phase laeuft ab Strom, Tor B um 16 s versetzt. */
export class Gate { open = 0; solid = true; closing = false; phase: 'zu' | 'oeffnet' | 'offen' | 'schliesst' = 'zu'; warn = false; constructor(public box: Box, public offset: number) {} get cx() { return (this.box.min.x + this.box.max.x) / 2; } }
/** Personalausgabe: Die Toten stempeln sich ein, der Spieler zeichnet gegen. */
export class Lane {
  state: 'zu' | 'pruefung' | 'oeffnet' | 'offen' | 'schliesst' = 'zu'; t = 0; holes = 0; queue: Undead[] = []; way = new Map<Undead, number>(); nextJump = 0; landedOpen = 0; landedWave = 0; closedWave = false; forced = false; holdT = 0; lockT = 0; boss = false; open = 0; /** Nach einer Gegenzeichnung dauert die naechste Pruefung doppelt so lang (GPT). */ slow = false;
  field!: FlowField; constructor(public def: LaneDef, public box: Box) {}
  /** Sekunden je Stempelschlag. */ get beat() { return this.slow ? 2 : 1; }
  get lever() { return lane(this.def, -0.35, 0); } get land() { return lane(this.def, -1.2, 0); } get solid() { return this.state !== 'offen'; }
}
export type MapEvent = { type: 'relais' | 'torAuf' | 'torZu' | 'kauf' | 'arm' | 'strom' | 'welle' | 'pause' | 'bossDa' | 'bossSirene' | 'bossAufprall' | 'plakette' | 'geheim' | 'karte' | 'stempel' | 'ende' | 'loch' | 'klingel' | 'ausgabeAuf' | 'ausgabeZu' | 'ratsche' | 'gegengezeichnet' | 'ruf' | 'gong' | 'landung'; x?: number; z?: number; n?: number; shop?: Shop };
export interface Prompt { key: string; de: string; en: string; price?: number; progress?: number }
/** Dauer von der Kante bis zum Boden: 0,24 s Schritt, 0,61 s Fall aus 1,8 m. */ const JUMP = 0.85, SLOT = [1.0, 2.4, 3.8], D0 = 6.2, T0 = 4.5;

export class Schleuse {
  marks = 500; wave = 0; toSpawn = 0; spawnT = 0; pauseT = 4; time = 0; kills = 0; heads = 0; over = false; signed = 0;
  south = false; north = false; power = false; clock = 0; held = false; gates = [new Gate(GATE_A, 0), new Gate(GATE_B, 16)]; lanes: Lane[]; jumps: { u: Undead; l: Lane; t: number; ax: number; az: number; bx: number; bz: number }[] = [];
  janitorWave = -1; sign: { l: Lane; t: number } | null = null; call: { dir: 'nord' | 'sued'; side: 'W' | 'O' } | null = null;
  boss: { u: Undead; s: 'gang' | 'folgt' | 'zielt' | 'stoss' | 'offen'; t: number; cd: number; dx: number; dz: number; hit: boolean; max: number; belly: boolean } | null = null;
  secret = { card: false, in: false, stamped: false, badge: null as { x: number; z: number } | null, carry: false, done: 0 }; permits = 0; near: Shop | null = null; prompt: Prompt | null = null; private useHeld = false; forceSwap = -1;
  field: FlowField; horde: Horde; private base: Uint8Array; solids: Box[] = []; walls: Box[] = []; private shots: Box[] = []; private dirty = true;
  constructor(public player: Player, private rng: Rng) {
    const mk = () => new FlowField(STATIC, BOUNDS[0], BOUNDS[1], BOUNDS[2], BOUNDS[3], 0.25); this.field = mk(); this.base = this.field.solid.slice(); this.horde = new Horde(this.field, rng); this.horde.blow = 34; this.horde.fallback = mk(); this.lanes = LANES.map((d, i) => { const l = new Lane(d, SHUTTERS[i]!); l.field = mk(); return l; }); this.refresh();
  }
  private refresh() {
    this.dirty = false; const d: Box[] = []; for (const g of this.gates) if (g.solid) d.push(g.box); if (!this.south) d.push(DOOR_S); if (!this.north) d.push(DOOR_N);
    this.solids = [...STATIC, ...d]; this.walls = this.solids; this.shots = [...this.solids, ...this.lanes.filter((l) => l.solid).map((l) => l.box)]; const df = [...d, ...this.gates.filter((g) => g.closing).map((g) => g.box)]; this.field.rebuild(this.base, df); this.horde.fallback!.rebuild(this.base, d.filter((b) => b !== GATE_A && b !== GATE_B));
    for (const l of this.lanes) { l.field.rebuild(this.base, df); const p = l.land; l.field.update(p.x, p.z); }
  }
  get shotWorld() { return this.shots; }
  get runnerHp() { const w = this.wave; return w < 12 ? 70 + 26 * w : 382 * 1.09 ** (w - 12); }
  get speed() { return Math.min(4.1, 1.2 + this.wave * 0.19); }
  private at(type: MapEvent['type'], p: { x: number; z: number }, n?: number): MapEvent { return { type, x: p.x, z: p.z, n }; }

  step(inp: Input, ev: SimEvent[]): MapEvent[] {
    const out: MapEvent[] = [], p = this.player, h = this.horde; if (this.over) return out; this.time += DT; const n0 = ev.length; let shot = false;
    p.step(inp, this.shots, h.list, ev, this.walls, this.shots);
    for (let i = n0; i < ev.length; i++) { const e = ev[i]!; if (e.type === 'shot') shot = true; if (e.type !== 'hit') continue; const u = h.list.find((q) => q.id === e.target); if (!u) continue; if (u.paid < 40) { u.paid += 10; this.marks += 10; } if (e.kill) { this.kills++; this.marks += 60; if (e.zone === 'head') { this.marks += 30; this.heads++; } if (this.boss?.u === u) { this.dropBadge(u, out); this.boss = null; } } }
    this.gateStep(out); this.interact(inp, shot, out); this.waves(out); this.laneStep(out); this.bossStep(out); if (this.dirty) this.refresh(); /* Sperren gelten im selben Schritt */ h.step(p); this.secretStep(out);
    if (p.hp <= 0) { this.over = true; out.push({ type: 'ende' }); } return out;
  }

  // --- Tore und Sammelaufruf ---
  private inGate(g: Gate, x: number, z: number, r: number) { return Math.abs(x - g.cx) < 0.125 + r && z > -8 - r && z < -4 + r; }
  /** Druckausgleich: Zielhalle und Restzeit, sonst null. */
  get level(): { side: 'W' | 'O'; t: number } | null { if (!this.power || this.held) return null; const c = this.clock % CYCLE; return this.clock > 13 && c >= 13 && c < 16 ? { side: 'O', t: 16 - c } : c >= 29 ? { side: 'W', t: 32 - c } : null; }
  private gateStep(out: MapEvent[]) {
    if (!this.power) return; const prev = this.clock; this.held = false;
    this.gates.forEach((g, gi) => { const t = (((this.clock - g.offset) % CYCLE) + CYCLE) % CYCLE, phase = t < 1 ? 'oeffnet' : t < 12 ? 'offen' : t < 13 ? 'schliesst' : 'zu'; if (this.clock < g.offset) { g.phase = 'zu'; return; }
      if (phase === 'schliesst' && !g.solid) { let clear = true; if (!g.closing) { g.closing = true; this.dirty = true; }
        const push = (o: { x: number; z: number }, vel: number, r: number, solidAt: (x: number) => boolean) => { if (!this.inGate(g, o.x, o.z, r)) return vel; clear = false; const s = Math.sign(o.x - g.cx) || 1, nx = o.x + s * 3 * DT - vel * DT; if (!solidAt(nx)) o.x = nx; return s * Math.max(0, vel * s); };
        const pl = this.player; pl.vel.x = push(pl.pos, pl.vel.x, 0.37, () => false); for (const u of this.horde.list) if (u.alive && !u.led) u.vx = push(u.pos, u.vx, 0.32 * u.size + 0.24, (x) => !!this.base[this.field.idx(x, u.pos.z)]);
        if (clear) { g.solid = true; g.closing = false; this.dirty = true; out.push({ type: 'torZu', x: g.cx, z: -6 }); } else this.held = true; }
      if (phase === 'offen' && g.solid) { g.solid = false; this.dirty = true; } if (phase === 'oeffnet' && g.phase === 'zu') { out.push({ type: 'torAuf', x: g.cx, z: -6 }); const side = gi ? 'O' : 'W'; if (this.call?.side === side) this.runCall(this.call.dir, side, out); this.call = null; }
      const warn = t >= 9 && t < 12; if (warn && !g.warn) out.push({ type: 'relais', x: g.cx, z: -6 }); g.warn = warn; g.phase = phase; g.open = phase === 'oeffnet' ? t : phase === 'offen' || (phase === 'schliesst' && !g.solid) ? 1 : phase === 'schliesst' ? 1 - (t - 12) : 0; });
    if (!this.held) this.clock = prev + DT;
  }
  private runCall(dir: 'nord' | 'sued', side: 'W' | 'O', out: MapEvent[]) {
    const both = this.lanes.filter((l) => l.def.side === side), hit = both.find((l) => (dir === 'nord') === (l.def.nr % 2 === 0))!; out.push(this.at('gong', hit.lever, hit.def.nr));
    for (const l of both) { if (l.boss) continue; /* Der Pruefkoerper ignoriert beide Befehle */ l.lockT = 6; if (this.sign?.l === l) this.sign = null; if (l !== hit) l.holdT = 6; } if (!hit.boss && hit.state !== 'offen') { hit.t = hit.state === 'schliesst' ? 0.6 * (1 - hit.t / 0.5) : hit.state === 'oeffnet' ? hit.t : 0; hit.state = 'oeffnet'; hit.forced = true; hit.holes = 3; this.dirty = true; }
    const L = hit.land, p = this.player.pos, c = this.horde.list.filter((u) => u.alive && !u.led && u.role !== 'pruefkoerper' && (side === 'W' ? u.pos.x < 6 : u.pos.x > 14) && Math.hypot(u.pos.x - p.x, u.pos.z - p.z) > 2).sort((a, b) => Math.hypot(a.pos.x - L.x, a.pos.z - L.z) - Math.hypot(b.pos.x - L.x, b.pos.z - L.z)).slice(0, 4); for (const u of c) { u.goal = hit.field; u.goalT = 5; }
  }

  // --- Benutzen: Gegenzeichnen, Aufruf, Kaufen ---
  available(s: Shop): boolean { const S = this.secret; switch (s.id) { case 'doorS': return !this.south; case 'doorN': return this.power && !this.north; case 'power': return this.south && !this.power; case 'permit': return !this.player.runReload; case 'upgrade': return !this.player.gun.up; case 'ammo': return this.player.gun.reserve < this.player.def.reserve; case 'mp': return this.refill('kurz9'); case 'shotgun': return this.refill('kahl12'); case 'card': return !S.card; case 'desk': return S.stamped && S.carry && !S.done; } }
  /** Waffenplatz: verkauft die Waffe, danach Munition fuer genau diese Waffe. Volle Taschen bekommen nichts. */
  private refill(id: WeaponId) { const g = this.player.guns.find((q) => q.id === id); return !g || g.reserve < WEAPONS[id].reserve; }
  price(s: Shop) { const id = s.id === 'mp' ? 'kurz9' : s.id === 'shotgun' ? 'kahl12' : null, g = id && this.player.guns.find((q) => q.id === id); return g ? (g.up ? 900 : Math.round(s.price / 2 / 50) * 50) : s.price; }
  owns(s: Shop) { return s.id === 'mp' ? this.has('kurz9') : s.id === 'shotgun' ? this.has('kahl12') : false; }
  private has(id: WeaponId) { return this.player.guns.some((g) => g.id === id); }
  canSign(l: Lane) { return l.state === 'offen' && l.landedOpen > 0 && l.landedWave > 0 && !l.closedWave && !l.boss && l.lockT <= 0 && this.pauseT <= 0; }
  private interact(inp: Input, shot: boolean, out: MapEvent[]) {
    const p = this.player, use = !!inp.use, press = use && !this.useHeld; this.useHeld = use; this.near = null; this.prompt = null; const D = (q: { x: number; z: number }) => Math.hypot(q.x - p.pos.x, q.z - p.pos.z);
    const l = this.lanes.find((q) => D(q.lever) < 1.5 && this.canSign(q));
    if (this.sign && (this.sign.l !== l || !use || shot || p.sinceHurt < DT * 1.5)) this.sign = null;
    if (l) { if (press && !this.sign) this.sign = { l, t: 0 }; if (this.sign) { const k = Math.floor(this.sign.t / 0.15); this.sign.t += DT; if (Math.floor(this.sign.t / 0.15) > k) out.push(this.at('ratsche', l.lever)); if (this.sign.t >= SIGN_TIME) { this.sign = null; l.state = 'schliesst'; l.t = 0; l.closedWave = true; l.slow = true; if (!l.forced) { this.marks += SIGN_PAY; this.signed++; } out.push(this.at('gegengezeichnet', l.lever, l.forced ? 0 : SIGN_PAY)); return; } } this.prompt = { key: 'sign' + l.def.nr, de: 'Gegenzeichnen (halten)', en: 'Countersign (hold)', progress: this.sign ? this.sign.t / SIGN_TIME : 0 }; return; }
    const lv = this.level; if (lv && !this.call) { const a = D(CALL.nord), b = D(CALL.sued); if (Math.min(a, b) < 1.2) { let dir: 'nord' | 'sued' = a < b ? 'nord' : 'sued'; if (Math.abs(a - b) < 0.05) dir = Math.cos(p.yaw) > 0 ? 'nord' : 'sued'; const nr = (lv.side === 'W' ? 1 : 3) + (dir === 'nord' ? 1 : 0); this.prompt = { key: 'call' + nr, de: `Schicht zu Uhr 0${nr} rufen`, en: `Call the shift to clock 0${nr}` }; if (press) { this.call = { dir, side: lv.side }; out.push({ type: 'ruf', x: CALL[dir].x, z: CALL[dir].z, n: nr }); } return; } }
    let best = 1.5; for (const s of SHOPS) { const d = D(s); if (d >= best || !this.available(s)) continue; if (s.face !== undefined && Math.cos(p.yaw - s.face) < 0.906) continue; /* nichts anbieten, was hinter einem liegt */ if (d > 0.5 && (-Math.sin(p.yaw) * (s.x - p.pos.x) - Math.cos(p.yaw) * (s.z - p.pos.z)) / d < 0.2) continue; best = d; this.near = s; }
    const s = this.near as Shop | null; if (!s) return; const cost = this.price(s), own = this.owns(s); this.prompt = own ? { key: s.id + 'm', de: `Munition ${s.label.de}`, en: `${s.label.en} ammo`, price: cost } : { key: s.id, ...s.label, price: cost }; if (!press) return; if (this.marks < cost) { out.push({ type: 'arm', shop: s }); return; } this.marks -= cost; if (own) { const id: WeaponId = s.id === 'mp' ? 'kurz9' : 'kahl12', g = p.guns.find((q) => q.id === id)!; g.reserve = g.id === p.gun.id ? p.def.reserve : WEAPONS[id].reserve; out.push({ type: 'kauf', shop: s }); return; }
    const give = (id: WeaponId) => { const g = { id, mag: WEAPONS[id].mag, reserve: WEAPONS[id].reserve }; if (p.guns.length < 2) { p.guns.push(g); p.next = -1; this.forceSwap = p.guns.length - 1; } else { p.guns[p.cur] = g; p.state = 'raise'; p.stateT = 0; p.stateLen = WEAPONS[id].raise; } };
    switch (s.id) { case 'doorS': this.south = this.dirty = true; break; case 'doorN': this.north = this.dirty = true; break; case 'power': this.power = true; this.clock = 0; out.push({ type: 'strom' }); break; case 'permit': p.runReload = true; this.permits++; break; case 'upgrade': p.gun.up = true; p.gun.mag = p.def.mag; p.gun.reserve = p.def.reserve; break; case 'ammo': p.gun.reserve = p.def.reserve; break; case 'mp': give('kurz9'); break; case 'shotgun': give('kahl12'); break; case 'card': this.secret.card = true; out.push({ type: 'karte' }); break; case 'desk': this.secret.done = this.time; out.push({ type: 'geheim' }); break; }
    out.push({ type: 'kauf', shop: s });
  }

  // --- Wellen ---
  private waves(out: MapEvent[]) {
    const h = this.horde; if (this.pauseT > 0) { this.pauseT -= DT; if (this.pauseT > 0) return; this.wave++; for (const l of this.lanes) { l.closedWave = false; l.landedWave = 0; } this.toSpawn = Math.min(60, Math.round(4 + this.wave * 2.2)); this.spawnT = 0.3; const b = this.wave % 8 === 0; out.push({ type: 'welle', n: this.wave, x: b ? 1 : undefined }); if (b) { this.toSpawn -= 5; this.spawnBoss(out); } }
    if (this.toSpawn > 0) { this.spawnT -= DT; if (this.spawnT <= 0 && h.living < Math.min(24, 5 + this.wave * 1.6)) { const l = this.pickLane(); if (l) { const u = this.enter(l, this.speed, this.runnerHp); if (this.wave >= 3 && this.janitorWave < this.wave && this.rng.next() < 0.35) { this.janitorWave = this.wave; u.role = 'hausmeister'; } this.toSpawn--; this.spawnT = Math.max(0.45, 2.1 - this.wave * 0.12) * this.rng.range(0.7, 1.3); } else this.spawnT = 0.3; } }
    else if (h.living === 0) { this.pauseT = 8; this.sign = null; out.push({ type: 'pause', n: this.wave }); }
  }
  pickLane(): Lane | null { const c = this.lanes.filter((l) => (l.def.side === 'W' || this.south) && !l.boss && l.queue.length < 3); if (!c.length) return null; if (this.wave === 1 && this.toSpawn === Math.round(6.2)) return this.lanes[0]!; const m = Math.min(...c.map((l) => l.queue.length)), b = c.filter((l) => l.queue.length === m); return b[Math.floor(this.rng.next() * b.length)]!; }
  /** Neuer Untoter hinter dem Knick, auf Hoehe der Ausgabe. */
  enter(l: Lane, speed: number, hp: number) { const s = lane(l.def, D0, T0), u = this.horde.spawn(s.x, s.z, speed, hp); u.pos.y = LEDGE; u.led = true; u.origin = l.def.nr; l.queue.push(u); l.way.set(u, 0); return u; }

  // --- Personalausgaben ---
  private laneStep(out: MapEvent[]) {
    for (const l of this.lanes) {
      l.t += DT; l.nextJump -= DT; l.lockT = Math.max(0, l.lockT - DT); const frozen = l.holdT > 0; l.holdT = Math.max(0, l.holdT - DT); l.queue = l.queue.filter((u) => u.alive); for (const u of l.way.keys()) if (!l.queue.includes(u)) l.way.delete(u);
      l.queue.forEach((u, i) => { u.act = -1; const goal = T0 + D0 - SLOT[i]!, w = l.way.get(u)!, n = frozen ? w : Math.min(goal, w + 2 * DT); l.way.set(u, n); const a = lane(l.def, n < T0 ? D0 : D0 - (n - T0), n < T0 ? T0 - n : 0), dx = a.x - u.pos.x, dz = a.z - u.pos.z, d = Math.hypot(dx, dz); u.pos.x = a.x; u.pos.z = a.z; u.vx = dx / DT; u.vz = dz / DT; u.phase += d * 3.3; u.flinch = Math.max(0, u.flinch - DT * 3.4); const want = d > 1e-4 ? Math.atan2(-dx, -dz) : l.def.dir < 0 ? -Math.PI / 2 : Math.PI / 2; let y = want - u.yaw; y = Math.atan2(Math.sin(y), Math.cos(y)); u.yaw += y * Math.min(1, DT * 8); if (d < 1e-4) u.vx = u.vz = 0; });
      const front = l.queue[0], ready = !!front && l.way.get(front)! >= T0 + D0 - SLOT[0]! - 1e-6;
      switch (l.state) {
        case 'zu': if (ready && !frozen) { l.state = 'pruefung'; l.t = 0; l.holes = 0; } break;
        case 'pruefung': { if (frozen) { l.t -= DT; break; } if (l.boss) { front!.act = l.t; if (l.t >= 1) { l.state = 'oeffnet'; l.t = 0; l.forced = true; out.push(this.at('klingel', l.lever, l.def.nr), this.at('ausgabeAuf', l.lever)); } break; } if (front) front.act = (l.t / l.beat) % 1; const n = Math.min(3, Math.floor(l.t / l.beat + 1e-6)); if (n > l.holes) { l.holes = n; out.push(this.at('loch', l.lever, n)); if (n === 3) { l.state = 'oeffnet'; l.t = 0; l.forced = false; out.push(this.at('klingel', l.lever, l.def.nr), this.at('ausgabeAuf', l.lever)); } } break; }
        case 'oeffnet': l.open = Math.min(1, l.t / 0.6); if (l.t >= 0.6) { l.state = 'offen'; l.landedOpen = 0; l.slow = false; l.nextJump = 0; this.dirty = true; } break;
        case 'offen': l.open = 1; if (ready && !frozen && l.nextJump <= 0) { l.queue.shift(); l.way.delete(front!); front!.act = -1; const b = this.landing(l); this.jumps.push({ u: front!, l, t: 0, ax: front!.pos.x, az: front!.pos.z, bx: b.x, bz: b.z }); l.nextJump = 1.1; } break;
        case 'schliesst': l.open = Math.max(0, 1 - l.t / 0.5); if (l.t >= 0.5) { l.state = 'zu'; l.holes = 0; l.open = 0; out.push(this.at('ausgabeZu', l.lever)); } if (l.t <= DT * 1.5) this.dirty = true; break;
      }
    }
    for (const j of this.jumps) { const u = j.u; j.t += DT; /* Erst ein Schritt ueber die Kante, dann freier Fall */ const f = Math.min(1, j.t / JUMP), g = f * f * (3 - 2 * f) * 0.55 + f * 0.45, fall = Math.max(0, j.t - 0.24); if (u.alive || f < 1) { u.air = f; u.pos.x = j.ax + (j.bx - j.ax) * g; u.pos.z = j.az + (j.bz - j.az) * g; u.pos.y = Math.max(0, LEDGE - 4.9 * fall * fall); } if (f >= 1) { u.pos.y = 0; u.air = 0; u.land = 1; u.led = false; u.atk = 0.45; u.vx = (j.bx - j.ax) * 0.4; u.vz = 0; if (!u.alive) continue; /* Wer im Sprung stirbt, ist nicht angekommen */ j.l.landedOpen++; j.l.landedWave++; out.push(this.at('landung', { x: j.bx, z: j.bz })); if (this.boss?.u === u) { this.boss.s = 'folgt'; this.boss.cd = 4; j.l.boss = false; } const p = this.player.pos, dx = p.x - u.pos.x, dz = p.z - u.pos.z, d = Math.hypot(dx, dz); if (d < 0.8) { const s = -j.l.def.dir; if (!this.field.solid[this.field.idx(p.x + s * 0.5, p.z)]) this.player.vel.x += s * 3; } } }
    this.jumps = this.jumps.filter((j) => j.t < JUMP);
  }
  private landing(l: Lane) { for (const t of [0, 0.7, -0.7]) { const q = lane(l.def, -1.2, t); if (Math.hypot(q.x - this.player.pos.x, q.z - this.player.pos.z) > 0.8 && !this.horde.list.some((u) => u.alive && !u.led && Math.hypot(u.pos.x - q.x, u.pos.z - q.z) < 0.55)) return q; } return l.land; }

  // --- Der Pruefkoerper ---
  private spawnBoss(out: MapEvent[]) { const c = this.lanes.filter((l) => (l.def.side === 'W' || this.south) && !l.queue.length), l = c[Math.floor(this.rng.next() * c.length)] ?? this.lanes[0]!; for (const q of l.queue) { q.alive = false; q.dead = 99; } l.queue = []; l.way.clear(); if (l.state !== 'zu') { l.state = 'zu'; l.open = 0; l.holes = 0; this.dirty = true; } l.boss = true; const u = this.enter(l, 1.9, this.runnerHp * 8); u.role = 'pruefkoerper'; u.size = 1.7; u.lean = 0.1; this.boss = { u, s: 'gang', t: 0, cd: 4, dx: 0, dz: 0, hit: false, max: u.hp, belly: false }; out.push({ type: 'bossDa' }); }
  private dropBadge(u: Undead, out: MapEvent[]) { const S = this.secret; if (!S.stamped) u.weakHit = false; if (u.weakHit && S.stamped && !S.badge && !S.carry && !S.done) { S.badge = { x: u.pos.x, z: u.pos.z }; out.push({ type: 'plakette', x: u.pos.x, z: u.pos.z }); } }
  private bossStep(out: MapEvent[]) {
    const b = this.boss; if (!b) return; const u = b.u, p = this.player; if (!u.alive) { this.boss = null; for (const l of this.lanes) l.boss = false; return; } if (b.s === 'gang') return; b.t += DT; b.cd -= DT; const dx = p.pos.x - u.pos.x, dz = p.pos.z - u.pos.z, d = Math.hypot(dx, dz);
    if (b.s === 'folgt') { if (b.cd <= 0 && d > 2.5 && d < 11) { const o = v3(u.pos.x, 1.3, u.pos.z); if (!rayWorld(this.solids, o, v3(dx / d, 0, dz / d), d)) { b.s = 'zielt'; b.t = 0; b.dx = dx / d; b.dz = dz / d; u.hold = true; u.yaw = Math.atan2(-dx, -dz); u.vx = u.vz = 0; out.push({ type: 'bossSirene', x: u.pos.x, z: u.pos.z }); } } }
    else if (b.s === 'zielt') { if (b.t >= 1.5) { b.s = 'stoss'; b.t = 0; b.hit = false; } }
    else if (b.s === 'stoss') { const nx = u.pos.x + b.dx * 6 * DT, nz = u.pos.z + b.dz * 6 * DT, w = !!this.field.solid[this.field.idx(nx + b.dx * 0.35, nz + b.dz * 0.35)]; if (!w) { u.pos.x = nx; u.pos.z = nz; u.phase += DT * 14; } if (!b.hit && Math.hypot(p.pos.x - u.pos.x, p.pos.z - u.pos.z) < 1.05) { b.hit = true; p.hurt(40); } if (w) { b.s = 'offen'; b.t = 0; b.belly = true; u.weak = true; u.weakHit = false; out.push({ type: 'bossAufprall', x: u.pos.x, z: u.pos.z }); } else if (b.t >= 1) { b.s = 'folgt'; b.cd = 7; u.hold = false; } }
    else { this.dropBadge(u, out); if (b.t >= 4) { b.s = 'folgt'; b.cd = 7; u.hold = false; u.weak = false; b.belly = false; } }
  }
  // --- Geheimnis: Abloesung ---
  private secretStep(out: MapEvent[]) {
    const S = this.secret, p = this.player.pos, was = this.player.prev; if (S.badge && Math.hypot(S.badge.x - p.x, S.badge.z - p.z) < 1) { S.badge = null; S.carry = true; out.push({ type: 'stempel', n: 3 }); } if (!S.card || S.stamped) return;
    if (p.z < -8 || p.z > -4) { S.in = false; return; } if (was.x < 6.4 && p.x >= 6.4) { S.in = true; out.push({ type: 'stempel', n: 1 }); } if (was.x >= 6.4 && p.x < 6.4) S.in = false; if (S.in && was.x <= 13.9 && p.x > 13.9) { S.stamped = true; out.push({ type: 'stempel', n: 2 }); }
  }
}
/** Hilfen fuer Probespieler. */
export function aimAt(p: Player, x: number, y: number, z: number, i: Input) { const e = p.eyePos(), dx = x - e.x, dz = z - e.z; i.yaw = Math.atan2(-dx, -dz) - p.recY * 0.0175 * 0.7; i.pitch = Math.atan2(y - e.y, Math.hypot(dx, dz)) - p.recP * 0.0175 * 0.8; }
export function visible(world: Box[], p: Player, u: Undead) { const e = p.eyePos(), dx = u.pos.x - e.x, dz = u.pos.z - e.z, dy = u.pos.y + 1.2 - e.y, l = Math.hypot(dx, dy, dz) || 1; const h = rayWorld(world, e, v3(dx / l, dy / l, dz / l), l); return !h || h.t > l - 0.35; }
