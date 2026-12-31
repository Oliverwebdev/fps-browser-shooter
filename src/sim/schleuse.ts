import type { FundMeldung } from './funde';
import { type Box, DT, type Rng, nahe, rayWorld, v3 } from './core';
import { type Gun, type Input, type SimEvent, Player, newGun } from './player';
import { type Befehl, type Ereignis, type Magazin, type Platz, PLAETZE, dienstStart, dienstTick } from './dienst';
import { Beobachter, zeuge } from './beobachtung';
import { Einsatz, type EinsatzMeldung, Wegnetz } from './einsatz';
import { Schwarm, type Ereignis as Beobachtung, type Entscheidung, type Option, type Plan } from './schwarm';
import { KNOTEN, optionen } from '../data/maps/schwarm1';
import { schwung } from './klinge';
import { FlowField, Horde, type Undead } from './horde';
import { bioOrder } from '../data/biographies';
import { WEAPONS, type WeaponId } from '../data/weapons';
import { DOOR_N, DOOR_S, GATE_A, GATE_B, LEDGE, SCHLEUSE, type Karte, GUN_SHOP, PERK_NAME, PERK_SHOP, type LaneDef, type Shop, type ShopId, lane } from '../data/maps/schleuse1';

export const CYCLE = 32, SIGN_TIME = 1.2, SIGN_PAY = 30;
/** Ein Tor. Phase laeuft ab Strom, Tor B um 16 s versetzt. */
export class Gate { open = 0; solid = true; closing = false; phase: 'zu' | 'oeffnet' | 'offen' | 'schliesst' = 'zu'; warn = false; constructor(public box: Box, public offset: number) {} get cx() { return (this.box.min.x + this.box.max.x) / 2; } }
/** Personalausgabe: Die Toten stempeln sich ein, der Spieler zeichnet gegen. */
export class Lane {
  /** Laufende Nummer der Ausgabe. */ born = 0;
  state: 'zu' | 'pruefung' | 'oeffnet' | 'offen' | 'schliesst' = 'zu'; t = 0; holes = 0; queue: Undead[] = []; way = new Map<Undead, number>(); nextJump = 0; landedOpen = 0; landedWave = 0; closedWave = false; forced = false; boss = false; open = 0; /** Nach einer Gegenzeichnung dauert die naechste Pruefung doppelt so lang (GPT). */ slow = false;
  field!: FlowField; constructor(public def: LaneDef, public box: Box) {}
  /** Sekunden je Stempelschlag. */ get beat() { return this.slow ? 2 : 1; }
  get lever() { return lane(this.def, -0.35, 0); } get land() { return lane(this.def, -1.2, 0); } get solid() { return this.state !== 'offen'; }
}
export type MapEvent = { type: 'relais' | 'torAuf' | 'torZu' | 'kauf' | 'arm' | 'strom' | 'welle' | 'pause' | 'bossDa' | 'bossSirene' | 'bossAufprall' | 'plakette' | 'geheim' | 'karte' | 'stempel' | 'ende' | 'loch' | 'klingel' | 'ausgabeAuf' | 'ausgabeZu' | 'ratsche' | 'gegengezeichnet' | 'gong' | 'landung' | 'atem' | 'patrone' | 'nachgeladen' | 'gestossen' | 'automat' | 'meldung' | 'akte' | 'bezirk' | 'steigt' | 'schlag' | 'bruch' | 'fund' | 'bahn' | 'abfahrt' | 'ankunft' | 'ruf' | EinsatzMeldung['type']; fund?: FundMeldung; grund?: string; x?: number; z?: number; n?: number; shop?: Shop };
export interface Prompt { key: string; de: string; en: string; price?: number; progress?: number; /** Es fehlt etwas anderes als Marken. Dann kein Preis und kein Kauf. */ blocked?: boolean }
/** Oeffnungszeit der Kauftueren (GPT). Erst danach geben Koerper, Sicht und Wege gemeinsam frei. */ export const DOOR_TIME = 0.8;
/** Dauer von der Kante bis zum Boden: 0,24 s Schritt, 0,61 s Fall aus 1,8 m. */ const JUMP = 0.85, SLOT = [1.0, 2.4, 3.8], D0 = 6.2, T0 = 4.5;

export class Schleuse {
  marks = 500; wave = 0; toSpawn = 0; spawnT = 0; pauseT = 4; time = 0; kills = 0; heads = 0; over = false; signed = 0;
  south = false; north = false; power = false; clock = 0; held = false; gates: Gate[] = []; lanes: Lane[]; jumps: { u: Undead; l: Lane; t: number; ax: number; az: number; bx: number; bz: number }[] = [];
  /** Sekunden seit dem Kauf, -1 = nicht gekauft. */ doorT = { S: -1, N: -1 };
  /** Lernender Schwarm (GPT). lernen: normales Spiel. zufall und jagd nur fuer Vergleichsmessungen. */ modus: 'lernen' | 'zufall' | 'jagd' = 'lernen'; schwarm: Schwarm; einsatz: Einsatz | null = null; /** Zuletzt gedruckte Akte, bleibt bis zur naechsten Schicht haengen. */ akte: { plan: Plan; stand: 'bestellt' | 'unterwegs' | 'verworfen' } | null = null; private blick = new Beobachter(KNOTEN); private netz!: Wegnetz; private takt = -1; private gemeldet = new Set<number>(); private klickOffen = false; private wellePaket: Extract<Beobachtung, { art: 'welle' }> | null = null;
  private schuld = 0; private tuerStand = ''; protected salt = 1; /** Verguenstigungen des Spielers, Regeln in dienst.ts (GPT). */ dienst = dienstStart(); private todo: Ereignis[] = []; /** Alle Plaetze belegt: zweiter Druck bestaetigt den Tausch. */ private ask: { id: ShopId; t: number } | null = null;
  janitorWave = -1; sign: { l: Lane; t: number } | null = null;
  boss: { u: Undead; s: 'gang' | 'folgt' | 'zielt' | 'stoss' | 'offen'; t: number; cd: number; dx: number; dz: number; hit: boolean; max: number; belly: boolean } | null = null;
  secret = { card: false, in: false, stamped: false, badge: null as { x: number; z: number } | null, carry: false, done: 0 }; permits = 0; near: Shop | null = null; prompt: Prompt | null = null; private useHeld = false; forceSwap = -1;
  field: FlowField; horde: Horde; protected base: Uint8Array; solids: Box[] = []; walls: Box[] = []; protected shots: Box[] = []; protected dirty = true;
  constructor(public player: Player, protected rng: Rng, readonly karte: Karte = SCHLEUSE) {
    this.salt = (rng.s % 1000003) + 1; this.schwarm = new Schwarm(this.salt); /* aus der Partie abgeleitet, vor der ersten Ziehung */
    const K = karte, B = K.grenzen; this.gates = K.tore.map((b, i) => new Gate(b, i * 16)); const mk = K.feld ?? (() => new FlowField(K.fest, B[0], B[1], B[2], B[3], K.zelle)); this.field = mk(); this.base = this.field.solid.slice(); this.horde = new Horde(this.field, rng); this.horde.blow = 34; this.horde.salt = this.salt; this.horde.free = (x, z) => !nahe(this.walls, x, z, 1).some((b) => b.max.y > player.pos.y + 0.3 && b.min.y < player.pos.y + 1.7 && x > b.min.x - 0.37 && x < b.max.x + 0.37 && z > b.min.z - 0.37 && z < b.max.z + 0.37); this.horde.fallback = mk(); this.lanes = K.ausgaben.map((d, i) => { const l = new Lane(d, K.laeden[i]!); l.field = mk(); return l; }); this.netz = new Wegnetz(() => { const f = mk(); f.rebuild(this.base, [GATE_A, GATE_B, ...(this.south ? [] : [DOOR_S]), ...(this.north ? [] : [DOOR_N])]); return f; }, (k) => KNOTEN.find((q) => q.id === k)!.d); this.refresh();
  }
  protected refresh() {
    this.dirty = false; const T = `${this.south}${this.north}`; if (T !== this.tuerStand) { this.tuerStand = T; this.netz?.leeren(); } const d: Box[] = []; for (const g of this.gates) if (g.solid) d.push(g.box); if (!this.south) d.push(DOOR_S); if (!this.north) d.push(DOOR_N);
    this.solids = [...this.karte.fest, ...d]; this.walls = this.solids; this.shots = [...this.solids, ...this.lanes.filter((l) => l.solid).map((l) => l.box)]; const df = [...d, ...this.gates.filter((g) => g.closing).map((g) => g.box)]; this.field.rebuild(this.base, df); this.horde.fallback!.rebuild(this.base, d.filter((b) => b !== GATE_A && b !== GATE_B));
    for (const l of this.lanes) { l.field.rebuild(this.base, df); const p = l.land; l.field.update(p.x, p.z); }
  }
  get shotWorld() { return this.shots; }
  get runnerHp() { const w = this.wave; return w < 12 ? 70 + 26 * w : 382 * 1.09 ** (w - 12); }
  /** Langsam bleibt langsam (GPT, vision-2). Mit Streuung hoechstens 2 m/s. */ get speed() { return Math.min(1.85, 1.25 + 0.08 * Math.max(0, this.wave - 1)); }
  protected at(type: MapEvent['type'], p: { x: number; z: number }, n?: number): MapEvent { return { type, x: p.x, z: p.z, n }; }

  step(inp: Input, ev: SimEvent[]): MapEvent[] {
    const out: MapEvent[] = [], p = this.player, h = this.horde; if (this.over) return out; this.time += DT; const n0 = ev.length; let shot = false;
    p.onHieb = () => this.hieb(); p.schnitt = (w) => { schwung(p, h.list, this.shots, w, ev); }; const px = p.pos.x, pz = p.pos.z; p.step(inp, this.shots, h.list, ev, this.walls, this.shots); const ex = p.pos.x - px, ez = p.pos.z - pz, lauf = p.sprinting ? Math.hypot(ex, ez) : 0; let salve: Extract<Ereignis, { art: 'schuss' }> | null = null;
    const wert = (von: number) => { for (let i = von; i < ev.length; i++) { const e = ev[i]!; if (e.type === 'shot') { shot = true; salve = { art: 'schuss', magazin: this.mag(p.gun), letzterLaeufer: false, treffer: [] }; this.todo.push(salve); } if (e.type === 'swap') this.todo.push({ art: 'wechsel', gezogen: this.mag(p.gun) }); if (e.type !== 'hit') continue; const u = h.list.find((q) => q.id === e.target); if (!u) continue; if (salve && e.weapon) { (salve.treffer as { id: number; kopf: boolean; tot: boolean; boss: boolean }[]).push({ id: u.id, kopf: e.zone === 'head', tot: e.kill, boss: u.role === 'pruefkoerper' }); if (e.kill && this.toSpawn === 0 && h.living === 0) salve.letzterLaeufer = true; } if (u.paid < 40) { u.paid += 10; this.marks += 10; } if (e.kill) { this.kills++; this.marks += 60; if (e.zone === 'head') { this.marks += 30; this.heads++; } if (this.boss?.u === u) { this.dropBadge(u, out); this.boss = null; } } } }; wert(n0);
    this.gateStep(out); this.doorStep(); this.interact(inp, shot, out); this.waves(out); this.laneStep(out); this.bossStep(out); if (this.dirty) this.refresh(); /* Sperren gelten im selben Schritt */ { /* Hieb und Stoss wirken vor den Schlaegen der Toten, wie ohne Verguenstigung. Zurueckgeworfener Weg wird als Schuld abgezogen, Schieben durch ein Tor zaehlt nie */ const meter = h.carried ? 0 : Math.max(0, lauf - this.schuld); this.schuld = Math.max(0, this.schuld - lauf); const n = ev.length; if (this.dienstStep(meter, out)) { p.strike(this.shots, h.list, ev); wert(n); } }
    const hx = p.pos.x, hz = p.pos.z; h.step(p); this.schuld = lauf > 1e-6 ? this.schuld + Math.max(0, -((p.pos.x - hx) * ex + (p.pos.z - hz) * ez) / lauf) : 0; this.schwarmStep(ev, n0, out); this.secretStep(out);
    if (p.hp <= 0) { this.over = true; out.push({ type: 'ende' }); } return out;
  }

  // --- Dienstverguenstigungen ---
  private mag(g: Gun): Magazin { return { id: g.uid ?? 0, stand: g.mag, max: WEAPONS[g.id].mag, reserve: g.reserve, seite: g.back !== undefined ? this.player.ars.seite : 0 }; }
  /** Alle Kammern, die Wende mit beiden Seiten. */
  private mags(): Magazin[] { return this.player.guns.flatMap((g) => { const a = this.mag(g); return g.back === undefined ? [a] : [a, { ...a, seite: a.seite ? 0 : 1, stand: g.back } as Magazin]; }); }
  /** Kolbenhieb: Mit Atemzulage entscheidet erst die Akte, dann folgt Stoss oder Schaden, nie beides. */
  private hieb() { if (!this.dienst.plaetze.includes('atemzulage')) return false; const p = this.player, f = this.field, ziele = this.horde.list.filter((u) => u.alive && !u.led).map((u) => { const dx = u.pos.x - p.pos.x, dz = u.pos.z - p.pos.z, d = Math.hypot(dx, dz) || 1e-3, dy = u.pos.y - p.pos.y, l = Math.hypot(d, dy), o = v3(p.pos.x, p.pos.y + 1.2, p.pos.z), n = v3(dx / d, 0, dz / d), w = Math.abs(dy) > 1.6 || rayWorld(this.solids, o, v3(dx / l, dy / l, dz / l), l); let platz = 0; while (platz < 1.5 && !f.solid[f.idx(u.pos.x + n.x * (platz + 0.15), u.pos.z + n.z * (platz + 0.15), u.pos.y)]) platz += 0.15; let a = Math.atan2(-dx, -dz) - p.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); return { id: u.id, meter: d, grad: (a * 180) / Math.PI, sichtbar: !w, boss: u.role === 'pruefkoerper', platz: Math.min(1.5, platz) }; }); this.todo.push({ art: 'hieb', ziele }); return true; }
  /** Meldet, ob ein aufgeschobener Hieb doch normal treffen soll. */
  private dienstStep(sprintMeter: number, out: MapEvent[]): boolean {
    const p = this.player, l = this.todo; this.todo = []; l.sort((a, b) => Number(b.art === 'welle') - Number(a.art === 'welle')); const r = dienstTick(this.dienst, { tick: this.dienst.tick + 1, still: Math.hypot(p.vel.x, p.vel.z) < 0.1, anschlag: p.ads > 0.9, sprintMeter, ereignisse: l }); const war = this.dienst; this.dienst = r.zustand; if (r.zustand.geladenBis > war.geladenBis && r.zustand.geladenBis > 0) out.push({ type: 'atem' }); if (r.zustand.patrone && !war.patrone) out.push({ type: 'patrone' }); for (const b of r.befehle) this.befehl(b, out); return l.some((q) => q.art === 'hieb') && !r.ersetztHieb;
  }
  private befehl(b: Befehl, out: MapEvent[]) { const p = this.player; switch (b.art) {
    case 'abbuchen': this.marks -= b.marken; break;
    case 'laden': { const g = p.guns.find((q) => q.uid === b.id); if (!g) break; const hinten = g.back !== undefined && b.seite !== p.ars.seite, n = Math.min(b.patronen, WEAPONS[g.id].mag - (hinten ? g.back! : g.mag), b.ausReserve ? g.reserve : 99); if (hinten) g.back! += n; else g.mag += n; if (b.ausReserve) g.reserve -= n; if (n) out.push({ type: 'nachgeladen', n }); break; }
    case 'gegenzeichnen': { const q = this.lanes.find((o) => o.def.nr === b.id); if (q && this.canSign(q)) this.shut(q, false, out); break; }
    case 'stoss': { const u = this.horde.list.find((q) => q.id === b.id); if (!u || !u.alive) break; const dx = u.pos.x - p.pos.x, dz = u.pos.z - p.pos.z, d = Math.hypot(dx, dz) || 1, v = b.meter / 0.0867; u.kx = (dx / d) * v; u.kz = (dz / d) * v; u.kt = 0.16; u.stag = Math.max(u.stag, 0.7); u.stagCd = 0.35; u.atkT = -1; u.atk = Math.max(u.atk, 0.6); out.push({ type: 'gestossen', x: u.pos.x, z: u.pos.z, n: u.id }); break; }
  } }
  /** Uhr schliessen. Lohn nur fuer den eigenen Hebel. */
  private shut(l: Lane, pay: boolean, out: MapEvent[]) { l.state = 'schliesst'; l.t = 0; l.closedWave = true; l.slow = true; if (pay) { this.marks += SIGN_PAY; this.signed++; } out.push(this.at('gegengezeichnet', l.lever, pay ? SIGN_PAY : 0)); }

  // --- Der Schwarm ---
  protected schwarmStep(ev: SimEvent[], n0: number, out: MapEvent[]) {
    const p = this.player, h = this.horde; let klick = false; for (let i = n0; i < ev.length; i++) { const t = ev[i]!.type; if (t === 'reloadStart') this.klickOffen = true; if ((t === 'magOut' || t === 'shellIn') && this.klickOffen) { klick = true; this.klickOffen = false; } }
    const w = this.wellePaket; this.wellePaket = null; if (!w && this.takt < 0) return; if (w && this.takt < 0) /* Partie beginnt nicht bei Schicht 1 (Proben): Luecke ohne Beobachtungen fuellen */ for (let nr = 1; nr < w.nr; nr++) this.schwarm.step(++this.takt, [{ art: 'welle', nr, budget: 0, optionen: [] }]); this.takt++; const pos = { x: p.pos.x, y: p.pos.y, z: p.pos.z, eye: p.eye }, m: EinsatzMeldung[] = [], e: Beobachtung[] = [];
    for (const u of h.list) if (!u.alive && !this.gemeldet.has(zeuge(u))) { this.gemeldet.add(zeuge(u)); e.push({ art: 'tod', zeuge: zeuge(u) }); }
    if (w) { e.push(w); this.einsatz?.abbruch('neue Schicht', []); this.einsatz = null; this.akte = null; } e.push(...this.blick.step({ ...pos, klick, geschoben: h.carried }, h.list, this.shots, this.field));
    if (this.einsatz) e.push(...this.einsatz.step(h.list, { ...pos, spieler: 1 }, this.shots, this.schwarm.aktiv, m)); const r = this.schwarm.step(this.takt, e); for (const q of this.schwarm.relais) { const l = this.lanes[KNOTEN.find((k) => k.id === q.knoten)!.lampe - 1]!; out.push(this.at('meldung', l.lever, l.def.nr)); }
    if (r) this.bestelle(r, w!.optionen, out); for (const q of m) { if (this.akte) this.akte.stand = q.type === 'einsatz' ? 'unterwegs' : q.type === 'verworfen' ? 'verworfen' : this.akte.stand; const l = this.akte ? KNOTEN.find((k) => k.id === this.akte!.plan.akte.knoten)!.lampe : 1; out.push({ ...q, n: l }); }
  }
  private bestelle(r: Entscheidung, o: readonly Option[], out: MapEvent[]) { let option = o.find((q) => q.ziel === r.plan.ziel)!; if (this.modus === 'zufall') { /* gleiche Kraefte, zufaellig zulaessiger Ort */ const c = o.filter((q) => q.taktik === option.taktik); option = c[Math.abs(Math.imul(this.salt, this.wave * 2654435761)) % c.length]!; } this.einsatz = new Einsatz(r.plan, option, this.netz); this.akte = { plan: r.plan, stand: 'bestellt' }; const l = this.lanes[KNOTEN.find((k) => k.id === r.plan.akte.knoten)!.lampe - 1]!; out.push(this.at('akte', l.lever, l.def.nr)); }

  // --- Tore ---
  private inGate(g: Gate, x: number, z: number, r: number) { return Math.abs(x - g.cx) < 0.125 + r && z > -8 - r && z < -4 + r; }
  protected gateStep(out: MapEvent[]) {
    this.horde.carried = false; if (!this.power) return; const prev = this.clock; this.held = false;
    this.gates.forEach((g) => { const t = (((this.clock - g.offset) % CYCLE) + CYCLE) % CYCLE, phase = t < 1 ? 'oeffnet' : t < 12 ? 'offen' : t < 13 ? 'schliesst' : 'zu'; if (this.clock < g.offset) { g.phase = 'zu'; return; }
      if (phase === 'schliesst' && !g.solid) { let clear = true; if (!g.closing) { g.closing = true; this.dirty = true; }
        const push = (o: { x: number; z: number }, vel: number, r: number, solidAt: (x: number) => boolean) => { if (!this.inGate(g, o.x, o.z, r)) return vel; clear = false; const s = Math.sign(o.x - g.cx) || 1, nx = o.x + s * 3 * DT - vel * DT; if (!solidAt(nx)) o.x = nx; return s * Math.max(0, vel * s); };
        const pl = this.player; if (this.inGate(g, pl.pos.x, pl.pos.z, 0.37)) this.horde.carried = true; pl.vel.x = push(pl.pos, pl.vel.x, 0.37, () => false); for (const u of this.horde.list) if (u.alive && !u.led) u.vx = push(u.pos, u.vx, 0.32 * u.size + 0.24, (x) => !!this.base[this.field.idx(x, u.pos.z)]);
        if (clear) { g.solid = true; g.closing = false; this.dirty = true; out.push({ type: 'torZu', x: g.cx, z: -6 }); } else this.held = true; }
      if (phase === 'offen' && g.solid) { g.solid = false; this.dirty = true; } if (phase === 'oeffnet' && g.phase === 'zu') { out.push({ type: 'torAuf', x: g.cx, z: -6 }); }
      const warn = t >= 9 && t < 12; if (warn && !g.warn) out.push({ type: 'relais', x: g.cx, z: -6 }); g.warn = warn; g.phase = phase; g.open = phase === 'oeffnet' ? t : phase === 'offen' || (phase === 'schliesst' && !g.solid) ? 1 : phase === 'schliesst' ? 1 - (t - 12) : 0; });
    if (!this.held) this.clock = prev + DT;
  }

  protected doorStep() { const D = this.doorT; for (const k of ['S', 'N'] as const) if (D[k] >= 0 && D[k] < DOOR_TIME) { D[k] += DT; if (D[k] >= DOOR_TIME) { if (k === 'S') this.south = true; else this.north = true; this.dirty = true; } } }
  /** Kauftuer zu dieser Stelle, sonst null. */ protected tuerBox(s: Shop): Box | null { return s.id === 'doorS' ? DOOR_S : s.id === 'doorN' ? DOOR_N : null; }
  /** Naechster Punkt der sichtbaren Tuerflaeche, von beiden Seiten. */
  protected face(b: Box) { const p = this.player.pos; return { x: p.x < b.min.x ? b.min.x : Math.min(b.max.x, p.x), z: Math.max(b.min.z + 0.25, Math.min(b.max.z - 0.25, p.z)) }; }

  // --- Benutzen: Gegenzeichnen, Kaufen ---
  available(s: Shop): boolean { const S = this.secret; switch (s.id) { default: return true; case 'doorS': return !this.south && this.doorT.S < 0; case 'doorN': return !this.north && this.doorT.N < 0; case 'power': return this.south && !this.power; case 'permit': return !this.player.runReload; case 'upgrade': return !this.player.gun.up; case 'ammo': return this.has('amts58'); case 'mp': case 'shotgun': case 'wende': case 'pruef': case 'atem': case 'vor': case 'wieder': case 'nach': return true; case 'card': return !S.card; case 'desk': return S.stamped && S.carry && !S.done; } }
  /** Waffenplatz: verkauft die Waffe, danach Munition fuer genau diese Waffe. Volle Taschen bekommen nichts. */
  protected refill(id: WeaponId) { const g = this.player.guns.find((q) => q.id === id); return !g || g.reserve < WEAPONS[id].reserve; }
  price(s: Shop) { const id = GUN_SHOP[s.id], g = id && this.player.guns.find((q) => q.id === id); return g ? (g.up ? 900 : Math.round(s.price / 2 / 50) * 50) : s.price; }
  owns(s: Shop) { const id = GUN_SHOP[s.id]; return !!id && this.has(id); }
  protected has(id: WeaponId) { return this.player.guns.some((g) => g.id === id); }
  canSign(l: Lane) { return l.state === 'offen' && l.landedOpen > 0 && l.landedWave > 0 && !l.closedWave && !l.boss && this.pauseT <= 0; }
  private interact(inp: Input, shot: boolean, out: MapEvent[]) {
    const p = this.player, use = !!inp.use, press = use && !this.useHeld; this.useHeld = use; this.near = null; this.prompt = null; const D = (q: { x: number; z: number }) => Math.hypot(q.x - p.pos.x, q.z - p.pos.z);
    const l = this.lanes.find((q) => D(q.lever) < 1.5 && this.canSign(q));
    if (this.sign && (this.sign.l !== l || !use || shot || p.sinceHurt < DT * 1.5)) this.sign = null;
    if (l) { this.ask = null; if (press && !this.sign) this.sign = { l, t: 0 }; if (this.sign) { const k = Math.floor(this.sign.t / 0.15); this.sign.t += DT; if (Math.floor(this.sign.t / 0.15) > k) out.push(this.at('ratsche', l.lever)); if (this.sign.t >= SIGN_TIME) { this.sign = null; const pay = !l.forced; this.shut(l, pay, out); if (pay) this.todo.push({ art: 'gegenzeichnung', id: l.def.nr, bezirk: 'A', uhren: this.lanes.map((q) => ({ id: q.def.nr, bezirk: 'A', wartend: q.queue.length, erlaubt: this.canSign(q), meter: Math.hypot(q.lever.x - l.lever.x, q.lever.z - l.lever.z) })) }); return; } } this.prompt = { key: 'sign' + l.def.nr, de: 'Gegenzeichnen (halten)', en: 'Countersign (hold)', progress: this.sign ? this.sign.t / SIGN_TIME : 0 }; return; }
    let best = 1.5; for (const s of this.karte.kauf) { if (Math.abs(p.pos.y - (s.y ?? 0)) > 1.5) continue; const door = this.tuerBox(s); if (door) { const f = this.face(door), d = D(f); if (d < best && this.available(s) && (-Math.sin(p.yaw) * (f.x - p.pos.x) - Math.cos(p.yaw) * (f.z - p.pos.z)) / (d || 1) > 0.819) { best = d; this.near = s; } continue; } const d = D(s); if (d >= best || !this.available(s)) continue; if (s.face !== undefined && Math.cos(p.yaw - s.face) < (s.id === 'permit' || s.id === 'upgrade' ? 0.906 : 0.766)) continue; /* nichts anbieten, was hinter einem liegt */ if (d > 0.5 && (-Math.sin(p.yaw) * (s.x - p.pos.x) - Math.cos(p.yaw) * (s.z - p.pos.z)) / d < 0.2) continue; best = d; this.near = s; }
    const s = this.near as Shop | null; if (this.ask && (this.ask.id !== s?.id || this.time - this.ask.t > 3)) this.ask = null; if (!s) { this.schauen(press, out); return; } const cost = this.price(s), own = this.owns(s), wid: WeaponId | null = GUN_SHOP[s.id] ?? null, nm = wid && WEAPONS[wid].name;
    { const perk = PERK_SHOP[s.id]; if (perk) { this.automat(s, perk, press, out); return; } }
    { const g = this.gesperrt(s); if (g) { this.prompt = { key: s.id + 'zu', ...g, blocked: true }; return; } }
    if (s.id === 'doorN' && !this.power) { this.prompt = { key: 'nostrom', de: 'Leitwarte: Riegel ohne Strom', en: 'Control room: bolt has no power', blocked: true }; return; }
    if ((own && wid && !this.refill(wid)) || (s.id === 'ammo' && !this.refill('amts58'))) { this.prompt = { key: s.id + 'voll', de: 'Reserve voll', en: 'Reserve full', blocked: true }; return; }
    this.prompt = own ? { key: s.id + 'm', de: `Reserve auffüllen · ${nm}`, en: `Refill reserve · ${nm}`, price: cost } : wid && p.guns.length > 1 ? { key: s.id + 't' + p.gun.id, de: `${nm} nehmen, ${p.def.name} abgeben`, en: `Take ${nm}, hand in ${p.def.name}`, price: cost } : { key: s.id, ...s.label, price: cost }; if (!press) return; if (this.marks < cost) { out.push({ type: 'arm', shop: s }); return; } this.marks -= cost; if (own) { const id: WeaponId = wid!, g = p.guns.find((q) => q.id === id)!; g.reserve = g.id === p.gun.id ? p.def.reserve : WEAPONS[id].reserve; out.push({ type: 'kauf', shop: s }); return; }
    const give = (id: WeaponId) => { const g = newGun(id, ++p.uid); if (p.guns.length < 2) { p.guns.push(g); p.next = -1; this.forceSwap = p.guns.length - 1; } else { p.guns[p.cur] = g; p.state = 'raise'; p.stateT = 0; p.stateLen = WEAPONS[id].raise; } };
    switch (s.id) { case 'doorS': this.doorT.S = 0; break; case 'doorN': this.doorT.N = 0; break; case 'power': this.power = true; this.clock = 0; out.push({ type: 'strom' }); break; case 'permit': p.runReload = true; this.permits++; break; case 'upgrade': p.gun.up = true; p.gun.mag = p.def.mag; if (p.gun.back !== undefined) p.gun.back = p.def.mag; p.gun.reserve = p.def.reserve; break; case 'ammo': p.guns.find((g) => g.id === 'amts58')!.reserve = WEAPONS.amts58.reserve; break; case 'card': this.secret.card = true; out.push({ type: 'karte' }); break; default: /* Jede Waffe aus GUN_SHOP geht denselben Weg */ if (wid) give(wid); else this.sonstKauf(s, out); break; case 'desk': this.secret.done = this.time; out.push({ type: 'geheim' }); break; }
    out.push({ type: 'kauf', shop: s });
  }

  /** Verguenstigung kaufen. Vier Plaetze, der fuenfte Kauf ersetzt nach Rueckfrage den aeltesten. */
  private automat(s: Shop, perk: Platz, press: boolean, out: MapEvent[]) {
    const D = this.dienst, full = D.plaetze.length >= PLAETZE, old = D.plaetze[0]; if (!this.power) { this.prompt = { key: 'autostrom', de: `${PERK_NAME[perk].de}: Automat ohne Strom`, en: `${PERK_NAME[perk].en}: no power`, blocked: true }; return; } if (D.plaetze.includes(perk)) { this.prompt = { key: s.id + 'hat', de: `${PERK_NAME[perk].de} ist genehmigt`, en: `${PERK_NAME[perk].en} is granted`, blocked: true }; return; }
    this.prompt = full && old ? this.ask ? { key: s.id + 'ja', de: `Nochmal drücken: ${PERK_NAME[old].de} abgeben`, en: `Press again: give up ${PERK_NAME[old].en}`, price: s.price } : { key: s.id + 'voll', de: `${s.label.de} (ersetzt ${PERK_NAME[old].de})`, en: `${s.label.en} (replaces ${PERK_NAME[old].en})`, price: s.price } : { key: s.id, ...s.label, price: s.price };
    if (!press) return; if (this.marks < s.price) { out.push({ type: 'arm', shop: s }); return; } if (full && !this.ask) { this.ask = { id: s.id, t: this.time }; return; } this.ask = null; this.todo.push({ art: 'kauf', name: perk, marken: this.marks, strom: this.power, ...(full && old ? { ersetze: old, bestaetigt: true } : {}) }); out.push({ type: 'automat', shop: s });
  }

  /** Nichts zu kaufen: Zeit, sich umzusehen. */ protected schauen(_press: boolean, _out: MapEvent[]) {}
  /** Warum eine Stelle gerade nicht bedienbar ist. */ protected gesperrt(_s: Shop): { de: string; en: string } | null { return null; }
  /** Kaufstellen, die nur andere Karten haben. */ protected sonstKauf(_s: Shop, _out: MapEvent[]) {}

  // --- Wellen ---
  /** Tote je Schicht, hoechstens gleichzeitig, Sekunden bis zum naechsten. */ protected menge() { return Math.min(60, Math.round(4 + this.wave * 2.2)); } protected zugleich() { return Math.min(24, 5 + this.wave * 1.6); } protected abstand() { return Math.max(0.45, 2.1 - this.wave * 0.12) * this.rng.range(0.7, 1.3); }
  protected waves(out: MapEvent[]) {
    const h = this.horde; if (this.pauseT > 0) { this.pauseT -= DT; if (this.pauseT > 0) return; this.wave++; this.todo.push({ art: 'welle', nr: this.wave, magazine: this.mags() }); this.wellePaket = { art: 'welle', nr: this.wave, budget: this.menge(), boss: this.wave % 8 === 0, optionen: this.modus === 'jagd' ? [] : optionen(this.south, this.power, this.north) }; for (const l of this.lanes) { l.closedWave = false; l.landedWave = 0; } this.toSpawn = this.menge(); this.spawnT = 0.3; const b = this.bossSchicht; out.push({ type: 'welle', n: this.wave, x: b ? 1 : undefined }); if (b) { this.toSpawn -= 5; this.spawnBoss(out); } }
    if (this.toSpawn > 0) { this.spawnT -= DT; if (this.spawnT <= 0 && h.living < this.zugleich()) { if (this.nachschub()) { this.toSpawn--; this.spawnT = this.abstand(); } else this.spawnT = 0.3; } }
    else if (h.living === 0) { this.pauseT = 8; this.sign = null; out.push({ type: 'pause', n: this.wave }); }
  }
  /** Einen Untoten ins Spiel bringen. */ protected nachschub(): boolean { const l = this.pickLane(); if (!l) return false; const u = this.enter(l, this.speed, this.runnerHp); u.speed = Math.min(2, u.speed); if (this.wave >= 3 && this.janitorWave < this.wave && this.rng.next() < 0.35) { this.janitorWave = this.wave; u.role = 'hausmeister'; } return true; }
  /** Jede achte Schicht. */ protected get bossSchicht() { return this.wave % 8 === 0; }
  pickLane(): Lane | null { const c = this.lanes.filter((l) => (l.def.side === 'W' || this.south) && !l.boss && l.queue.length < 3); if (!c.length) return null; if (this.wave === 1 && this.toSpawn === Math.round(6.2)) return this.lanes[0]!; const m = Math.min(...c.map((l) => l.queue.length)), b = c.filter((l) => l.queue.length === m); return b[Math.floor(this.rng.next() * b.length)]!; }
  /** Neuer Untoter hinter dem Knick, auf Hoehe der Ausgabe. */
  enter(l: Lane, speed: number, hp: number) { const s = lane(l.def, D0, T0), u = this.horde.spawn(s.x, s.z, speed, hp); u.pos.y = LEDGE; u.led = true; u.origin = l.def.nr; u.bio = bioOrder(this.salt, l.def.nr, l.born++); l.queue.push(u); l.way.set(u, 0); return u; }

  // --- Personalausgaben ---
  protected laneStep(out: MapEvent[]) {
    for (const l of this.lanes) {
      l.t += DT; l.nextJump -= DT; l.queue = l.queue.filter((u) => u.alive); for (const u of l.way.keys()) if (!l.queue.includes(u)) l.way.delete(u);
      l.queue.forEach((u, i) => { u.act = -1; const goal = T0 + D0 - SLOT[i]!, w = l.way.get(u)!, n = Math.min(goal, w + 2 * DT); l.way.set(u, n); const a = lane(l.def, n < T0 ? D0 : D0 - (n - T0), n < T0 ? T0 - n : 0), dx = a.x - u.pos.x, dz = a.z - u.pos.z, d = Math.hypot(dx, dz); u.pos.x = a.x; u.pos.z = a.z; u.vx = dx / DT; u.vz = dz / DT; u.phase += d * 3.3; u.flinch = Math.max(0, u.flinch - DT * 3.4); const want = d > 1e-4 ? Math.atan2(-dx, -dz) : l.def.dir < 0 ? -Math.PI / 2 : Math.PI / 2; let y = want - u.yaw; y = Math.atan2(Math.sin(y), Math.cos(y)); u.yaw += y * Math.min(1, DT * 8); if (d < 1e-4) u.vx = u.vz = 0; });
      const front = l.queue[0], ready = !!front && l.way.get(front)! >= T0 + D0 - SLOT[0]! - 1e-6;
      switch (l.state) {
        case 'zu': if (ready) { l.state = 'pruefung'; l.t = 0; l.holes = 0; } break;
        case 'pruefung': { if (l.boss) { front!.act = l.t; if (l.t >= 1) { l.state = 'oeffnet'; l.t = 0; l.forced = true; out.push(this.at('klingel', l.lever, l.def.nr), this.at('ausgabeAuf', l.lever)); } break; } if (front) front.act = (l.t / l.beat) % 1; const n = Math.min(3, Math.floor(l.t / l.beat + 1e-6)); if (n > l.holes) { l.holes = n; out.push(this.at('loch', l.lever, n)); if (n === 3) { l.state = 'oeffnet'; l.t = 0; l.forced = false; out.push(this.at('klingel', l.lever, l.def.nr), this.at('ausgabeAuf', l.lever)); } } break; }
        case 'oeffnet': l.open = Math.min(1, l.t / 0.6); if (l.t >= 0.6) { l.state = 'offen'; l.landedOpen = 0; l.slow = false; l.nextJump = 0; this.dirty = true; } break;
        case 'offen': l.open = 1; if (ready && l.nextJump <= 0) { l.queue.shift(); l.way.delete(front!); front!.act = -1; const b = this.landing(l); this.jumps.push({ u: front!, l, t: 0, ax: front!.pos.x, az: front!.pos.z, bx: b.x, bz: b.z }); l.nextJump = 1.1; } break;
        case 'schliesst': l.open = Math.max(0, 1 - l.t / 0.5); if (l.t >= 0.5) { l.state = 'zu'; l.holes = 0; l.open = 0; out.push(this.at('ausgabeZu', l.lever)); } if (l.t <= DT * 1.5) this.dirty = true; break;
      }
    }
    for (const j of this.jumps) { const u = j.u; j.t += DT; /* Erst ein Schritt ueber die Kante, dann freier Fall */ const f = Math.min(1, j.t / JUMP), g = f * f * (3 - 2 * f) * 0.55 + f * 0.45, fall = Math.max(0, j.t - 0.24); if (u.alive || f < 1) { u.air = f; u.pos.x = j.ax + (j.bx - j.ax) * g; u.pos.z = j.az + (j.bz - j.az) * g; u.pos.y = Math.max(0, LEDGE - 4.9 * fall * fall); } if (f >= 1) { u.pos.y = 0; u.air = 0; u.land = 1; u.led = false; u.atk = 0.45; u.vx = (j.bx - j.ax) * 0.4; u.vz = 0; if (!u.alive) continue; /* Wer im Sprung stirbt, ist nicht angekommen */ j.l.landedOpen++; j.l.landedWave++; out.push(this.at('landung', { x: j.bx, z: j.bz })); if (this.boss?.u === u) { this.boss.s = 'folgt'; this.boss.cd = 4; j.l.boss = false; } const p = this.player.pos, dx = p.x - u.pos.x, dz = p.z - u.pos.z, d = Math.hypot(dx, dz); if (d < 0.8) { const s = -j.l.def.dir; if (!this.field.solid[this.field.idx(p.x + s * 0.5, p.z)]) this.player.vel.x += s * 3; } } }
    this.jumps = this.jumps.filter((j) => j.t < JUMP);
  }
  private landing(l: Lane) { for (const t of [0, 0.7, -0.7]) { const q = lane(l.def, -1.2, t); if (Math.hypot(q.x - this.player.pos.x, q.z - this.player.pos.z) > 0.8 && !this.horde.list.some((u) => u.alive && !u.led && Math.hypot(u.pos.x - q.x, u.pos.z - q.z) < 0.55)) return q; } return l.land; }

  // --- Der Pruefkoerper ---
  protected spawnBoss(out: MapEvent[]) { const c = this.lanes.filter((l) => (l.def.side === 'W' || this.south) && !l.queue.length), l = c[Math.floor(this.rng.next() * c.length)] ?? this.lanes[0]!; for (const q of l.queue) { q.alive = false; q.dead = 99; } l.queue = []; l.way.clear(); if (l.state !== 'zu') { l.state = 'zu'; l.open = 0; l.holes = 0; this.dirty = true; } l.boss = true; const u = this.enter(l, 1.9, this.runnerHp * 8); u.role = 'pruefkoerper'; u.size = 1.7; u.lean = 0.1; this.boss = { u, s: 'gang', t: 0, cd: 4, dx: 0, dz: 0, hit: false, max: u.hp, belly: false }; out.push({ type: 'bossDa' }); }
  private dropBadge(u: Undead, out: MapEvent[]) { const S = this.secret; if (!S.stamped) u.weakHit = false; if (u.weakHit && S.stamped && !S.badge && !S.carry && !S.done) { S.badge = { x: u.pos.x, z: u.pos.z }; out.push({ type: 'plakette', x: u.pos.x, z: u.pos.z }); } }
  protected bossStep(out: MapEvent[]) {
    const b = this.boss; if (!b) return; const u = b.u, p = this.player; if (!u.alive) { this.boss = null; for (const l of this.lanes) l.boss = false; return; } if (b.s === 'gang') return; b.t += DT; b.cd -= DT; const dx = p.pos.x - u.pos.x, dz = p.pos.z - u.pos.z, d = Math.hypot(dx, dz);
    if (b.s === 'folgt') { if (b.cd <= 0 && d > 2.5 && d < 11) { const o = v3(u.pos.x, 1.3, u.pos.z); if (!rayWorld(this.solids, o, v3(dx / d, 0, dz / d), d)) { b.s = 'zielt'; b.t = 0; b.dx = dx / d; b.dz = dz / d; u.hold = true; u.yaw = Math.atan2(-dx, -dz); u.vx = u.vz = 0; out.push({ type: 'bossSirene', x: u.pos.x, z: u.pos.z }); } } }
    else if (b.s === 'zielt') { if (b.t >= 1.5) { b.s = 'stoss'; b.t = 0; b.hit = false; } }
    else if (b.s === 'stoss') { const nx = u.pos.x + b.dx * 6 * DT, nz = u.pos.z + b.dz * 6 * DT, w = !!this.field.solid[this.field.idx(nx + b.dx * 0.35, nz + b.dz * 0.35)]; if (!w) { u.pos.x = nx; u.pos.z = nz; u.phase += DT * 14; } if (!b.hit && Math.hypot(p.pos.x - u.pos.x, p.pos.z - u.pos.z) < 1.05) { b.hit = true; p.hurt(40, u.pos); } if (w) { b.s = 'offen'; b.t = 0; b.belly = true; u.weak = true; u.weakHit = false; out.push({ type: 'bossAufprall', x: u.pos.x, z: u.pos.z }); } else if (b.t >= 1) { b.s = 'folgt'; b.cd = 7; u.hold = false; } }
    else { this.dropBadge(u, out); if (b.t >= 4) { b.s = 'folgt'; b.cd = 7; u.hold = false; u.weak = false; b.belly = false; } }
  }
  // --- Geheimnis: Abloesung ---
  protected secretStep(out: MapEvent[]) {
    const S = this.secret, p = this.player.pos, was = this.player.prev; if (S.badge && Math.hypot(S.badge.x - p.x, S.badge.z - p.z) < 1) { S.badge = null; S.carry = true; out.push({ type: 'stempel', n: 3 }); } if (!S.card || S.stamped) return;
    if (p.z < -8 || p.z > -4) { S.in = false; return; } if (was.x < 6.4 && p.x >= 6.4) { S.in = true; out.push({ type: 'stempel', n: 1 }); } if (was.x >= 6.4 && p.x < 6.4) S.in = false; if (S.in && was.x <= 13.9 && p.x > 13.9) { S.stamped = true; out.push({ type: 'stempel', n: 2 }); }
  }
}
/** Hilfen fuer Probespieler. */
export function aimAt(p: Player, x: number, y: number, z: number, i: Input) { const e = p.eyePos(), dx = x - e.x, dz = z - e.z; i.yaw = Math.atan2(-dx, -dz) - p.recY * 0.0175 * 0.7; i.pitch = Math.atan2(y - e.y, Math.hypot(dx, dz)) - p.recP * 0.0175 * 0.8; }
export function visible(world: Box[], p: Player, u: Undead) { const e = p.eyePos(), dx = u.pos.x - e.x, dz = u.pos.z - e.z, dy = u.pos.y + 1.2 - e.y, l = Math.hypot(dx, dy, dz) || 1; const h = rayWorld(world, e, v3(dx / l, dy / l, dz / l), l); return !h || h.t > l - 0.35; }
