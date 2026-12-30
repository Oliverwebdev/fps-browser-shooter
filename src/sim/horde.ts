import { BIOS } from '../data/biographies';
import { type Box, DT, type Rng, type V3, clamp, rayBox, v3 } from './core';
import { CRAWL_HIT, FOOT_H, KNEE_H, LEG_X, TAIL, crawlJoints } from './anatomie';
import type { Hittable, Player } from './player';
import type { Zone } from '../data/weapons';
import { GIB, type HitGroup, type ImpactResult, type Pellet, body, dice, partHp, profile } from '../data/impact';
/** Sturz, Boden, Aufstehen in Sekunden (GPT). */
export const FALL = 0.45, FLOOR = 0.55, RISE = 0.8, STEADY = 3;

/** Laufwege: ein gemeinsames Wegefeld fuer alle statt einer Wegsuche je Untotem. Kosten haengen nur von der Karte ab, nicht von der Hordengroesse. */
export class FlowField {
  /** Gesperrt fuer Koerper, aber im Wegeplan offen: Wer hier durch muesste, stellt sich an. */
  soft: Uint8Array;
  w: number; h: number; solid: Uint8Array; dist: Uint16Array; private queue: Int32Array; private last = -1;
  constructor(boxes: Box[], public x0: number, public z0: number, x1: number, z1: number, public cell = 0.5, r = 0.3) {
    this.w = Math.ceil((x1 - x0) / cell); this.h = Math.ceil((z1 - z0) / cell); const n = this.w * this.h; this.solid = new Uint8Array(n); this.soft = new Uint8Array(n); this.dist = new Uint16Array(n).fill(65535); this.queue = new Int32Array(n);
    for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w; i++) { const x = x0 + (i + 0.5) * cell, z = z0 + (j + 0.5) * cell; if (boxes.some((b) => !b.noCollide && b.min.y < 1.6 && b.max.y > 0.3 && x > b.min.x - r && x < b.max.x + r && z > b.min.z - r && z < b.max.z + r)) this.solid[j * this.w + i] = 1; }
  }
  idx(x: number, z: number) { return clamp(Math.floor((z - this.z0) / this.cell), 0, this.h - 1) * this.w + clamp(Math.floor((x - this.x0) / this.cell), 0, this.w - 1); }
  /** Nach dem Bewegen von Toren: gesperrte Zellen neu bestimmen. */
  rebuild(base: Uint8Array, dyn: Box[], r = 0.3, soft?: Box) { this.solid.set(base); this.soft.fill(0); for (const b of dyn) { const c = this.cell, i0 = Math.max(0, Math.floor((b.min.x - r - this.x0) / c)), i1 = Math.min(this.w - 1, Math.floor((b.max.x + r - this.x0) / c)), j0 = Math.max(0, Math.floor((b.min.z - r - this.z0) / c)), j1 = Math.min(this.h - 1, Math.floor((b.max.z + r - this.z0) / c)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * this.w + i; if (b === soft && !this.solid[k]) this.soft[k] = 1; this.solid[k] = 1; } } this.last = -1; }
  update(x: number, z: number) {
    const s = this.idx(x, z); if (s === this.last) return; this.last = s; const { dist, queue, solid, soft, w, h } = this; dist.fill(65535); let a = 0, b = 0; dist[s] = 0; queue[b++] = s;
    while (a < b) { const c = queue[a++]!, d = dist[c]! + 1, i = c % w, j = (c / w) | 0; const t = (k: number) => { if ((!solid[k] || soft[k]) && dist[k]! > d) { dist[k] = d; queue[b++] = k; } }; if (i > 0) t(c - 1); if (i < w - 1) t(c + 1); if (j > 0) t(c - w); if (j < h - 1) t(c + w); }
  }
  dir(x: number, z: number, out: { x: number; z: number }) {
    const c = this.idx(x, z), i = c % this.w, j = (c / this.w) | 0; let best = this.dist[c]!, bx = 0, bz = 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const a = i + di, b = j + dj; if ((!di && !dj) || a < 0 || b < 0 || a >= this.w || b >= this.h) continue; if (di && dj && (this.solid[j * this.w + a] || this.solid[b * this.w + i])) continue; const v = this.dist[b * this.w + a]!; if (v < best) { best = v; bx = di; bz = dj; } }
    const l = Math.hypot(bx, bz) || 1; out.x = bx / l; out.z = bz / l;
  }
}
/** Meter entlang des Feldes bis zum Ziel, mit Diagonalen, ohne Ecken zu schneiden. */
export function wegLaenge(f: FlowField, x: number, z: number, grenze = 60): number { if (f.dist[f.idx(x, z)] === 65535) return Infinity; const o = { x: 0, z: 0 }; let m = 0; while (m < grenze) { f.dir(x, z, o); if (!o.x && !o.z) return m; const s = f.cell * (o.x && o.z ? Math.SQRT2 : 1); x += o.x * s; z += o.z * s; m += s; } return m; }
export class Undead implements Hittable {
  pos = v3(); vx = 0; vz = 0; yaw = 0; hp = 100; alive = true; phase = 0; speed = 1.5; flinch = 0; dead = 0; atk = 0; atkT = -1; kind = 0; seed = 0; lean = 0.28;
  /** Eigenes Ziel (Beruf). Wer arbeitet, greift nicht an. */
  goal: FlowField | null = null; goalT = 0; hold = false; /** Vom Schwarm beauftragt: Ziel endet nur durch den Einsatz, nicht durch blosse Naehe. */ auftrag = false; /** Blickrichtung im Stand. */ look: number | null = null; /** Von der Karte gefuehrt (Warteschlange, Sprung): kein eigenes Laufen, kein Angriff. */ led = false; role: 'laeufer' | 'hausmeister' | 'pruefkoerper' = 'laeufer'; paid = 0; size = 1; /** Pruefkoerper: Messbalg am Heck, nur waehrend der Oeffnung treffbar. */ weak = false; weakHit = false;
  /** Zaehlt jedes Leben hoch, damit das Bild einen neuen Menschen erkennt. */ gen = 0; /** Nummer der Ausgabe, aus der er kam. Bestimmt Beruf und Kleidung im Bild. */ origin = 0; /** Sprung 0 bis 1, sonst 0. */ air = 0; /** Erholung nach der Landung, 1 bis 0. */ land = 0;
  /** Stoss in Schussrichtung, klingt in 0,16 s linear ab. */ kx = 0; kz = 0; kt = 0; /** Taumeln: Restzeit und Sperre bis zur Erneuerung. */ stag = 0; stagCd = 0; /** Zeit seit dem Umwerfen, -1 = steht. */ down = -1; steady = 0; fx = 0; fz = 0;
  /** Neigung des Koerpers beim Stuerzen und Aufstehen, 0 stehend bis 1 liegend. Bild und Trefferzonen lesen dieselbe Zahl. */
  get lying() { const t = this.down; if (t < 0) return this.crawl ? 1 : 0; if (t < FALL) { const k = t / FALL; return k * k * (1.35 - 0.35 * k); } if (t < FALL + FLOOR || this.crawl) return 1; const k = Math.min(1, (t - FALL - FLOOR) / RISE); return 1 - k * k * (3 - 2 * k); }
  /** Schaden je Koerperteil. */ part = [0, 0, 0, 0, 0, 0, 0]; /** Folgen der Verluste. */ able = body(0); /** Freier Platz vor und hinter dem Liegenden. Ohne ihn ragte der Koerper durch Tore. */ roomF = 9; roomB = 9; salt = 1; /** Kriecht erst, wenn er wieder selbst steht: In Ausgabe und Sprung bleibt die Haltung. */ get crawl() { return this.able.crawl && !this.led; } wasLed = false; private js = new Float32Array(45); /** Gelenke des Kriechenden in der Welt, dieselben wie im Bild. */ private joints() { crawlJoints(this.js, this.phase, this.atkT, this.gib, this.roomB); return this.js; }
  private at(j: Float32Array, h: (typeof CRAWL_HIT)[number]) { const m = h.m, a = h.a * 3, b = h.b * 3, x = j[a]! + (j[b]! - j[a]!) * m, y = j[a + 1]! + (j[b + 1]! - j[a + 1]!) * m + (h.y ?? 0), z = j[a + 2]! + (j[b + 2]! - j[a + 2]!) * m, c = Math.cos(this.yaw), s = Math.sin(this.yaw); return v3(this.pos.x + x * c + z * s, this.pos.y + y, this.pos.z - x * s + z * c); }
   /** Zerstoerung je Teil, 0 bis 1. */ get wear() { return this.part.map((v, k) => Math.min(1, v / partHp(k, this.maxHp))); } /** Zuletzt abgerissen, fuer Bild und Klang. */ lost = 0;
  /** Welches Teil traf die Kugel? Links ist die linke Hand des Toten. -1 = Rumpf. foot: unter Knoechelhoehe. */
  partOf(q: Pellet): { k: number; foot: boolean } { if (q.zone === 'head') return { k: 0, foot: false }; if (!q.p) return { k: -1, foot: false }; if (this.crawl && this.down < 0) { const j = this.joints(); let best = 9, o = CRAWL_HIT[1]!; for (const h of CRAWL_HIT) { if (h.lost & this.gib) continue; const c = this.at(j, h), e = Math.hypot(q.p.x - c.x, q.p.y - c.y, q.p.z - c.z) - h.r; if (e < best) { best = e; o = h; } } return { k: o.k, foot: o.foot }; } if (this.lying > 0.5) { const x = q.p.x - this.pos.x, z = q.p.z - this.pos.z, a = x * this.fx + z * this.fz, s = x * Math.cos(this.yaw) - z * Math.sin(this.yaw); return { k: a < 0.8 ? (s > 0 ? 3 : 4) : Math.abs(s) > 0.13 ? (s > 0 ? 1 : 2) : -1, foot: a < 0.2 }; } const x = q.p.x - this.pos.x, z = q.p.z - this.pos.z, s = x * Math.cos(this.yaw) - z * Math.sin(this.yaw), y = q.p.y - this.pos.y; if (q.zone === 'limb') return { k: s > 0 ? 3 : 4, foot: y < 0.2 }; return { k: Math.abs(s) > 0.135 * this.size ? (s > 0 ? 1 : 2) : -1, foot: false }; }
  /** Substanz abziehen und abreissen, was aufgebraucht ist. */
  private tear(g: HitGroup, shot: boolean, dist: number) {
    this.lost = 0; const G0 = this.gib, n = [0, 0, 0, 0, 0, 0, 0], own = [0, 0, 0, 0, 0, 0, 0]; for (const p of g.pellets) { const { k, foot } = this.partOf(p); if (k < 0) continue; const i = foot ? k + 2 : k; n[i]!++; own[i]! += p.dmg; }
    /* Nur das getroffene Teil geht ab. Substanz verbraucht, oder nahe Garbe geschlossen auf eine Stelle */ for (let k = 0; k < 7; k++) { if (!n[k]) continue; const tight = shot && dist <= 3 && n[k]! >= (k > 4 ? 3 : 4) && (k > 0 || n[0]! >= 6), instant = tight && this.maxHp < 200; /* Ab 200 Leben gilt die Substanz auch fuer die geschlossene Garbe, sie zaehlt dort 1,75-fach (GPT) */ this.part[k]! += own[k]! * (tight ? 1.75 : 1); if (this.part[k]! < partHp(k, this.maxHp) && !instant) continue; this.gib |= k === 0 ? GIB.head : k === 1 ? GIB.armL : k === 2 ? GIB.armR : k === 3 ? GIB.legL | GIB.footL : k === 4 ? GIB.legR | GIB.footR : k === 5 ? GIB.footL : GIB.footR; }
    this.lost = this.gib & ~G0; if (this.lost) { this.able = body(this.gib); if (this.lost & (GIB.armL | GIB.armR)) this.atkT = -1; }
  }
  impact(g: HitGroup, kill: boolean): ImpactResult {
    let out0 = false; const q = profile(g), id = this.id * 64 + this.gen, r = (n: number) => dice(this.salt, g.shotId, id, n), l = Math.hypot(g.dir.x, g.dir.z) || 1, dx = g.dir.x / l, dz = g.dir.z / l; if (this.role === 'pruefkoerper') return { push: 0, stagger: 0, down: false };
    const lay = this.crawl; this.tear(g, q.shot, q.dist); if (!kill && this.gib & GIB.head) { kill = true; this.hp = 0; this.alive = false; this.dead = DT; out0 = true; }
    if (kill) { this.fx = dx; this.fz = dz; return { push: q.push, stagger: 0, down: false, kill: out0 }; }
    if (this.led) return { push: 0, stagger: 0, down: false }; // Ausgabe und Sprung: nur sichtbare Reaktion
    let out = false; /* Bein weg: er faellt nach vorn und kommt nicht mehr hoch */ if (!lay && this.crawl) { this.drop(); out = true; }
    if (!this.crawl && this.down < 0 && this.steady <= 0 && (q.sure || r(2) < q.fall)) { this.down = 0; this.fx = dx; this.fz = dz; this.atkT = -1; this.goal = null; out = true; }
    const p = Math.min(2.8, q.push); if (p >= Math.hypot(this.kx, this.kz) * (this.kt / 0.16)) { this.kx = dx * p; this.kz = dz * p; this.kt = 0.16; } if (this.stagCd <= 0 && this.down < 0) { this.stag = q.stagger; this.stagCd = 0.35; } if (q.sure) this.atkT = -1; return { push: p, stagger: q.stagger, down: out };
  }
  /** Beine versagen: nach vorn hinschlagen. */ drop() { this.down = 0; this.fx = -Math.sin(this.yaw); this.fz = -Math.cos(this.yaw); this.atkT = -1; this.goal = null; }
  /** Nummer der Biografie, -1 = namenlos. */ bio = -1;
  /** Wie schnell man ihn mit dem Koerper wegdruecken kann, in m/s. Folgt aus dem Gewicht, etwa 55 bis 95 kg. */ get shove() { if (this.role === 'pruefkoerper') return 0; const b = BIOS[this.bio], kg = 72 + (b ? b.girth * 24 + b.belly * 10 - (b.fem ? 6 : 0) : 0); return (this.crawl ? 0.7 : 0.42) * (72 / kg); }
  maxHp = 100; /** Abgetrennt: 1 Kopf, 2 rechter Arm, 4 linker Arm. */ gib = 0; /** Handlung an einer Sperre, 0 bis 1, sonst -1. */ act = -1;
  constructor(public id: number) {}
  /** Kopf und Rumpf folgen derselben Vorbeugung wie das Bild (render/undead.ts). */
  ray(o: V3, d: V3, maxT: number) {
    if (this.role === 'pruefkoerper') { let b: { t: number; zone: Zone } | null = null; const P = this.pos, q = rayBox(o, d, v3(P.x - 0.56, 0, P.z - 0.56), v3(P.x + 0.56, 1.9, P.z + 0.56), maxT); if (q >= 0) b = { t: q, zone: 'torso' }; if (this.weak) { const bx = P.x + Math.sin(this.yaw) * 0.72, bz = P.z + Math.cos(this.yaw) * 0.72, w = rayBox(o, d, v3(bx - 0.3, 0.88, bz - 0.3), v3(bx + 0.3, 1.52, bz + 0.3), b ? b.t : maxT); if (w >= 0) b = { t: w, zone: 'head' }; } return b; }
    const cx = o.x - this.pos.x, cz = o.z - this.pos.z, dl = d.x * d.x + d.z * d.z; const t = dl > 1e-9 ? -(cx * d.x + cz * d.z) / dl : 0, ex = cx + d.x * t, ez = cz + d.z * t; if (ex * ex + ez * ez > (this.down >= 0 ? 4 : this.crawl ? 2.6 : 0.64 * this.size)) return null;
    const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw), s = Math.sin(this.lean); let best: { t: number; zone: Zone } | null = null;
    if (this.crawl && this.down < 0) { const j = this.joints(); for (const h of CRAWL_HIT) { if (h.lost & this.gib) continue; const c = this.at(j, h), r = h.r; /* Hinter dem freien Platz ist Wand */ const a = (c.x - this.pos.x) * fx + (c.z - this.pos.z) * fz; if (-a > this.roomB + 0.2 || a > this.roomF + 0.2) continue; const q = rayBox(o, d, v3(c.x - r, c.y - r, c.z - r), v3(c.x + r, c.y + r, c.z + r), best?.t ?? maxT); if (q >= 0) best = { t: q, zone: h.zone }; } return best; }
    /* Im Sturz folgen die Zonen dem Koerper: Drehung um die Fuesse in Fallrichtung */ const L = this.lying; if (L > 0.04) { const A = L * 1.5, sa = Math.sin(A), ca = Math.cos(A), sq = 1 - 0.18 * Math.sin(L * 3.14), at = (h: number, r: number, zone: Zone) => { const a = Math.max(-this.roomB, Math.min(this.roomF, sa * h * sq)), x = this.pos.x + this.fx * a, y = this.pos.y + Math.max(0.16, ca * h * sq), z = this.pos.z + this.fz * a, q = rayBox(o, d, v3(x - r, y - r, z - r), v3(x + r, y + r, z + r), best?.t ?? maxT); if (q >= 0) best = { t: q, zone }; }; at(1.57, 0.15, 'head'); at(1.25, 0.22, 'torso'); at(0.98, 0.22, 'torso'); at(0.6, 0.18, 'limb'); at(0.25, 0.16, 'limb'); return best; }
    const part = (h: number, r: number, y0: number, y1: number, zone: Zone) => { r *= this.size; const px = this.pos.x + fx * s * h, pz = this.pos.z + fz * s * h, q = rayBox(o, d, v3(px - r, this.pos.y + y0, pz - r), v3(px + r, this.pos.y + y1, pz + r), best?.t ?? maxT); if (q >= 0) best = { t: q, zone }; };
    if (!(this.gib & GIB.head)) part(0.72, 0.13, 1.42, 1.72, 'head'); part(0.32, 0.23, 0.85, 1.42, 'torso'); /* Jedes Bein einzeln. Was weg ist, faengt keine Kugel mehr */ const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw), G = this.gib, r = 0.12 * this.size; for (const [sd, foot, leg] of [[1, GIB.footL, GIB.legL], [-1, GIB.footR, GIB.legR]] as const) { const y0 = G & leg ? KNEE_H : G & foot ? FOOT_H : 0, px = this.pos.x + sd * LEG_X * cy, pz = this.pos.z - sd * LEG_X * sy, q = rayBox(o, d, v3(px - r, this.pos.y + y0, pz - r), v3(px + r, this.pos.y + 0.85, pz + r), best?.t ?? maxT); if (q >= 0) best = { t: q, zone: 'limb' }; } return best;
  }
  damage(a: number, z: Zone) { if (!this.alive) return false; if (this.role === 'pruefkoerper' && z === 'head') { this.weakHit = true; a *= 2; } this.hp -= a; this.flinch = this.role === 'pruefkoerper' ? Math.min(0.15, this.flinch + 0.05) : z === 'head' ? 1 : Math.min(1, this.flinch + 0.55); if (this.hp > 0) return false; this.alive = false; this.dead = DT; return true; }
}
export class Horde {
  /** Wegefeld ohne Tore: gilt, solange der Spieler hinter verschlossenem Stahl steht. */
  fallback: FlowField | null = null; blow = 24;
  /** Steht eine Sperre dazwischen? Dann weder Schlag noch direkter Weg. */
  blocked: (u: Undead) => boolean = () => false;
  /** Passt der Spieler dorthin? Die Karte prueft gegen ihre echten Waende. */ free: (x: number, z: number) => boolean = (x, z) => !this.field.solid[this.field.idx(x, z)];
  /** Ein schliessendes Tor schiebt den Spieler gerade. Dann duerfen Koerper ihn nicht festhalten. */ carried = false; salt = 1; list: Undead[] = []; private grid = new Map<number, Undead[]>(); private d = { x: 0, z: 0 }; hits = 0;
  constructor(public field: FlowField, private rng: Rng) {}
  spawn(x: number, z: number, speed: number, hp = 100) { const u = this.list.find((q) => !q.alive && q.dead > 9) ?? (this.list.push(new Undead(1000 + this.list.length)), this.list[this.list.length - 1]!); const r = this.rng; Object.assign(u, { gen: u.gen + 1, origin: 0, bio: -1, air: 0, land: 0, pos: v3(x, 0, z), vx: 0, vz: 0, kx: 0, kz: 0, kt: 0, stag: 0, stagCd: 0, down: -1, steady: 0, part: [0, 0, 0, 0, 0, 0, 0], able: body(0), roomF: 9, roomB: 9, salt: this.salt, lost: 0, goal: null, goalT: 0, hold: false, auftrag: false, look: null, led: false, wasLed: false, maxHp: hp, gib: 0, act: -1, role: 'laeufer', paid: 0, size: 1, weak: false, weakHit: false, hp, alive: true, dead: 0, flinch: 0, atkT: -1, atk: 0, speed: speed * r.range(0.85, 1.15), phase: r.next() * 6.28, seed: r.next(), kind: Math.floor(r.next() * 3), lean: r.range(0.16, 0.4) }); return u; }
  get living() { let n = 0; for (const u of this.list) if (u.alive) n++; return n; }
  /** Wie weit liegt der Weg vor und hinter ihm frei? Geschlossene Tore und Waende begrenzen Koerper und Trefferzonen. */
  private room(u: Undead) { const f = this.field, m = (s: number) => { for (let d = 0.2; d <= 1.7; d += 0.1) if (f.solid[f.idx(u.pos.x + u.fx * d * s, u.pos.z + u.fz * d * s)]) return Math.max(0, d - 0.1 + 0.12); return 9; }; u.roomF = m(1); u.roomB = m(-1); }
  step(p: Player) {
    const f = this.field, g = this.grid; f.update(p.pos.x, p.pos.z); this.fallback?.update(p.pos.x, p.pos.z); const near = 3.4 / f.cell; g.clear();
    for (const u of this.list) if (u.alive && !u.led) { const k = Math.floor(u.pos.x) * 4096 + Math.floor(u.pos.z); const l = g.get(k); if (l) l.push(u); else g.set(k, [u]); }
    for (const u of this.list) {
      if (!u.alive) { u.dead += DT; continue; }
      if (u.led) { u.wasLed = true; continue; } if (u.role === 'pruefkoerper' && u.hold) continue; /* wird von der Karte gefuehrt */ if (u.wasLed) { u.wasLed = false; if (u.crawl) u.drop(); }
      const dx = p.pos.x - u.pos.x, dz = p.pos.z - u.pos.z, dist = Math.hypot(dx, dz); u.flinch = Math.max(0, u.flinch - DT * 3.4); u.atk -= DT; u.land = Math.max(0, u.land - DT / 0.55); u.stag = Math.max(0, u.stag - DT); u.stagCd -= DT; u.steady -= DT; if (u.down >= 0 && (u.down += DT) >= FALL + FLOOR + (u.crawl ? 0 : RISE)) { u.down = -1; u.steady = STEADY; /* Vom Fall in die Kriechhaltung: Standpunkt unter die Brust, dort wo sie aufgeschlagen ist */ if (u.crawl) for (let k = 0; k < 13; k++) { const x = u.pos.x + u.fx * 0.1, z = u.pos.z + u.fz * 0.1; if (f.solid[f.idx(x, z)]) break; u.pos.x = x; u.pos.z = z; } }
      if (u.down >= 0 || u.crawl) this.room(u);
      /* Zu wenig Platz hinter ihm: Er zieht sich vor, statt die Beine durch das Tor zu stecken */ if (u.crawl && u.down < 0 && u.roomB < TAIL) { const x = u.pos.x + u.fx * 1.2 * DT, z = u.pos.z + u.fz * 1.2 * DT; if (!f.solid[f.idx(x, z)]) { u.pos.x = x; u.pos.z = z; } }
      if (u.goal && !u.auftrag && ((u.goalT -= DT) <= 0 || dist <= 2 || u.flinch > 0.3)) u.goal = null;
      const fd = f.dist[f.idx(u.pos.x, u.pos.z)]!, down = u.down >= 0, close = dist < 2.2 && fd < near && !u.goal && !this.blocked(u);
      if (u.goal) u.goal.dir(u.pos.x, u.pos.z, this.d); else if (fd === 65535 && this.fallback) this.fallback.dir(u.pos.x, u.pos.z, this.d); else if (close || fd < 4) { this.d.x = dx / (dist || 1); this.d.z = dz / (dist || 1); } else f.dir(u.pos.x, u.pos.z, this.d);
      let sx = 0, sz = 0; const cx = Math.floor(u.pos.x), cz = Math.floor(u.pos.z);
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const l = g.get((cx + i) * 4096 + cz + j); if (l) for (const o of l) { if (o === u) continue; const ox = u.pos.x - o.pos.x, oz = u.pos.z - o.pos.z, q = ox * ox + oz * oz; if (q < 0.42 && q > 1e-6) { const e = Math.sqrt(q), m = (0.65 - e) / e; sx += ox * m; sz += oz * m; } } }
      const go = u.hold || down ? 0 : u.atkT >= 0 ? 0.25 : dist < (u.able.reach > 1.2 ? 0.85 : u.able.reach - 0.2) ? 0 : 1, sp = u.speed * go * u.able.speed * (u.crawl ? 0.55 + 0.9 * Math.max(0, Math.sin(u.phase)) * 0.98 : 1) * (u.role === 'pruefkoerper' ? 1 - u.flinch * 0.75 : u.stag > 0 ? 0.35 : 1) * (1 - u.land * 0.85), a = Math.min(1, DT * 7); u.vx += (this.d.x * sp + sx * 5 - u.vx) * a; u.vz += (this.d.z * sp + sz * 5 - u.vz) * a;
      /* Zusatzstoss, haelt vor Waenden an */ let px = 0, pz = 0; if (u.kt > 0) { const k = u.kt / 0.16; px = u.kx * k * DT; pz = u.kz * k * DT; u.kt -= DT; } const nx = u.pos.x + px + u.vx * DT + clamp(sx * 0.16, -0.05, 0.05), nz = u.pos.z + pz + u.vz * DT + clamp(sz * 0.16, -0.05, 0.05); const free = f.solid[f.idx(u.pos.x, u.pos.z)]; if (free || !f.solid[f.idx(nx, u.pos.z)]) u.pos.x = nx; else u.vx = 0; if (free || !f.solid[f.idx(u.pos.x, nz)]) u.pos.z = nz; else u.vz = 0;
      /* Gewicht: Wer selbst hineinlaeuft, prallt ab. Der Tote gibt nur langsam nach, schwere und eingekeilte noch weniger. Drueckt er, weicht er selbst zurueck, ein stehender Spieler wird nie verschoben. */
      { const ex = u.pos.x - p.pos.x, ez = u.pos.z - p.pos.z, e = Math.hypot(ex, ez), gap = down ? 0.4 : Math.min(0.92, u.able.reach - 0.15); if (e < gap && e > 1e-4) { const X = ex / e, Z = ez / e, deep = gap - e, mx = p.pos.x - p.prev.x, mz = p.pos.z - p.prev.z, mine = this.carried || mx * mx + mz * mz > 0.09 ? 0 : clamp(mx * X + mz * Z, 0, deep); let wedge = false; for (const o of this.list) if (o !== u && o.alive && !o.led && (o.pos.x - u.pos.x) * X + (o.pos.z - u.pos.z) * Z > 0.2 && Math.hypot(o.pos.x - u.pos.x, o.pos.z - u.pos.z) < 0.75) { wedge = true; break; } const give = Math.min(mine, u.shove * (wedge ? 0.3 : 1) * DT), back = mine - give, qx = u.pos.x + X * (deep - back), qz = u.pos.z + Z * (deep - back); if (!f.solid[f.idx(qx, qz)]) { u.pos.x = qx; u.pos.z = qz; } if (back > 0) { const sx2 = p.pos.x - X * back, sz2 = p.pos.z - Z * back, t = Math.min(1, back / Math.max(1e-5, mx * X + mz * Z)), cx2 = p.pos.x - mx * t, cz2 = p.pos.z - mz * t; /* Seitlich abgleiten nur, wo wirklich Platz ist. Sonst auf der eigenen Spur zurueck, zuletzt an den Ausgangspunkt: der war frei */ if (this.free(sx2, sz2)) { p.pos.x = sx2; p.pos.z = sz2; } else if (this.free(cx2, cz2)) { p.pos.x = cx2; p.pos.z = cz2; } else { p.pos.x = p.prev.x; p.pos.z = p.prev.z; } const v = p.vel.x * X + p.vel.z * Z, k = Math.max(0, v - u.shove); p.vel.x -= X * k; p.vel.z -= Z * k; } } }
      const want = u.look !== null ? u.look : dist < 2.5 ? Math.atan2(-dx, -dz) : Math.atan2(-u.vx, -u.vz); let dy = want - u.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); if (!down) u.yaw += dy * Math.min(1, DT * 6); u.phase += u.crawl ? DT * 5.2 : Math.hypot(u.vx, u.vz) * DT * 3.3; if (u.crawl && u.down < 0) { u.fx = -Math.sin(u.yaw); u.fz = -Math.cos(u.yaw); }
      // Schlag mit 0,4 s Ansage. Wer wegkommt, wird nicht getroffen.
      if (u.atkT >= 0) { u.atkT += DT; if (u.atkT >= u.able.wind && u.atk <= 0) { if (dist < u.able.reach && fd < near && !this.blocked(u) && Math.abs(p.pos.y - u.pos.y) < 1.2) { if (p.sinceHurt > 0.4) p.hurt(this.blow * u.able.hurt, u.pos); this.hits++; } u.atk = 1.1; } if (u.atkT > u.able.wind + 0.4) u.atkT = -1; } else if (!down && u.stag <= 0 && dist < (u.able.reach > 1.2 ? 1.05 : u.able.reach - 0.1) && u.atk <= 0 && fd < near && !u.goal && !this.blocked(u)) u.atkT = 0;
    }
  }
}
