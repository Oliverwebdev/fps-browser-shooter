import type { HitGroup, ImpactResult } from '../data/impact';
import { type Box, type Rng, type V3, type Mat, DT, DEG, approach, clamp, dirFrom, nahe, rayWorld, v3 } from './core';
import { MOVE } from '../data/movement';
import { arsenalStart, arsenalTick, treffer } from './arsenal';
import { SPECIAL, WEAPONS, type WeaponDef, type WeaponId, type Zone, damageAt } from '../data/weapons';

export interface Input {
  mx: number; mz: number; yaw: number; pitch: number;
  use?: boolean; melee?: boolean; /** Machete loslassen: Schnittwinkel im Bogenmass, genau einen Schritt lang. */ hieb?: number; /** Zielt gerade mit der Klinge. */ klinge?: boolean; /** Wende 16: zum anderen Magazin drehen. */ flip?: boolean; fire: boolean; ads: boolean; sprint: boolean; crouch: boolean; jump: boolean; reload: boolean; swap: number;
}
export const emptyInput = (): Input => ({ mx: 0, mz: 0, yaw: 0, pitch: 0, fire: false, ads: false, sprint: false, crouch: false, jump: false, reload: false, swap: -1 });

/** Angelegt ist der erste Schuss einer Kugelwaffe exakt. Schrot behaelt seinen Kegel. */
const w1 = (w: WeaponDef) => w.pellets === 1;

export type GunState = 'ready' | 'raise' | 'drop' | 'reload' | 'reloadStart' | 'reloadEnd';
export interface Gun { id: WeaponId; mag: number; reserve: number; up?: boolean; /** Zweites Magazin der Wende 16. */ back?: number; /** Laufende Nummer dieser Waffe. */ uid?: number }
/** Neue, volle Waffe. */
export const newGun = (id: WeaponId, uid: number): Gun => ({ id, mag: WEAPONS[id].mag, reserve: WEAPONS[id].reserve, uid, ...(id === 'wende16' ? { back: 8 } : {}) });

export type SimEvent =
  | { type: 'shot'; weapon: WeaponId; last: boolean; ads: number }
  | { type: 'impact'; p: V3; n: V3; mat: Mat }
  | { type: 'tracer'; to: V3 }
  | { type: 'hit'; target: number; zone: Zone; dmg: number; kill: boolean; p: V3; dist: number; n?: number; push?: number; down?: boolean; weapon?: WeaponId; /** Einschlaege jeder Kugel, nur fuers Bild. */ pts?: V3[] }
  | { type: 'dry' | 'land' | 'jump' | 'step' | 'cycle' | 'reloadDone' | 'reloadCancel' | 'shellIn' | 'magIn' | 'magOut' | 'boltBack' | 'melee' | 'flip'; v?: number }
  | { type: 'schwung'; w: number }
  | { type: 'schnitt'; target: number; /** Schnittebene in der Welt */ n: V3; d: number; kill: boolean; gib: number }
  | { type: 'reloadStart'; empty: boolean; time: number }
  | { type: 'swap'; weapon: WeaponId };

/** Alles, was Schaden nehmen kann. Zielscheiben jetzt, Zombies und Spieler spaeter. */
export interface Hittable {
  id: number; alive: boolean;
  ray(o: V3, d: V3, maxT: number): { t: number; zone: Zone } | null;
  damage(amount: number, zone: Zone): boolean;
  /** Stoss, Taumeln, Sturz. Fehlt bei Zielen ohne Koerper, etwa Scheiben und Spielern. */
  impact?(g: HitGroup, kill: boolean): ImpactResult;
}

export class Player {
  pos = v3(); vel = v3(); prev = v3();
  height = MOVE.height; eye = MOVE.eye; prevEye = MOVE.eye;
  grounded = true; sprinting = false; crouching = false;
  yaw = 0; pitch = 0;
  /** Rueckstoss auf den Blick in Grad, getrennt von der Maus. */
  recP = 0; recY = 0; private recGoalP = 0; private recGoalY = 0;
  guns: Gun[]; cur = 0; next = -1;
  state: GunState = 'raise'; stateT = 0; stateLen = 0.3; reloadEmpty = false; inserted = false;
  cool = 0; ads = 0; sprintOut = 0; bloom = 0; burst = 0; sinceShot = 9; cycled = true;
  private fireHeld = false; private jumpHeld = false; private jumpBuf = 0; private coyote = 0; private stepAcc = 0; private queued = 0; private armed = false;
  /** Waffen werden je Spieler gezaehlt, sonst waeren gleiche Partien nicht gleich. */ uid = 0;
  meleeT = 9; private meleeHeld = false; private reloadHeld = false; private flipHeld = false; private wish = false; /** Eine Flanke je Druck, auch ueber Waffenwechsel hinweg. */ private tapR = false; private tapT = false; private tapSprint = false;
  /** Regelakte der Sonderwaffen (GPT). */ ars = arsenalStart(); /** Drehung der Wende 16, 0 bis 1, sonst -1. */ flipT = -1;
  /** Traegt die Machete. */ machete = false; /** Laufender Schwung: Winkel, sonst null. */ private wucht: number | null = null; schnitt: ((w: number) => void) | null = null;
  /** Ersetzt den Kolbenhieb durch eine Dienstwirkung, wenn sie geladen ist. */ onHieb: (() => boolean) | null = null;
  /** Sondergenehmigung: Nachladen im Sprint. */
  runReload = false;
  shots = 0; hp = 100; sinceHurt = 9;
  /** Schaden nehmen. Erholung beginnt nach 4 s Ruhe. */
  /** Woher der letzte Schlag kam, fuer die Anzeige. */ hurtFrom: { x: number; z: number } | null = null;
  hurt(d: number, from: { x: number; z: number } | null = null) { this.hurtFrom = from && { x: from.x, z: from.z }; this.hp = Math.max(0, this.hp - d); this.sinceHurt = 0; }

  constructor(ids: WeaponId[], public rng: Rng) {
    this.guns = ids.map((id) => newGun(id, ++this.uid));
    this.stateLen = this.def.raise;
  }
  get gun() { return this.guns[this.cur]!; }
  get def(): WeaponDef { return WEAPONS[this.gun.id]; }
  eyePos(): V3 { return v3(this.pos.x, this.pos.y + this.eye, this.pos.z); }
  get aimYaw() { return this.yaw + this.recY * DEG; }
  get aimPitch() { return clamp(this.pitch + this.recP * DEG, -1.55, 1.55); }
  spreadNow(): number {
    const s = this.def.spread, sp = Math.hypot(this.vel.x, this.vel.z);
    const hip = s.hip * (this.crouching ? 0.75 : 1) + s.move * Math.min(1, sp / MOVE.walk) + (this.grounded ? 0 : 1.8);
    return Math.min(s.max + (this.grounded ? 0 : 1.8), hip * (1 - this.ads) + (this.sinceShot > 0.3 && w1(this.def) ? 0 : s.ads) * this.ads + this.bloom * (1 - this.ads * 0.85));
  }

  step(inp: Input, world: Box[], targets: Hittable[], ev: SimEvent[], moveWorld = world, meleeWorld = world) {
    this.prev = { ...this.pos }; this.prevEye = this.eye;
    this.yaw = inp.yaw; this.pitch = inp.pitch;
    this.sinceHurt += DT; if (this.sinceHurt > 4 && this.hp > 0) this.hp = Math.min(100, this.hp + 45 * DT);
    this.move(inp, nahe(moveWorld, this.pos.x, this.pos.z, 1.5), ev);
    this.melee(inp, meleeWorld, targets, ev);
    this.weapon(inp, world, targets, ev);
  }

  private move(inp: Input, world: Box[], ev: SimEvent[]) {
    const w = this.def;
    let len = Math.hypot(inp.mx, inp.mz);
    let mx = inp.mx, mz = inp.mz;
    if (len > 1) { mx /= len; mz /= len; len = 1; }
    const wantCrouch = inp.crouch;
    if (wantCrouch) this.crouching = true;
    else if (this.crouching && this.canStand(world)) this.crouching = false;
    this.sprinting = inp.sprint && mz > 0.5 && !this.crouching && !inp.ads && !inp.fire && this.queued <= 0 && !this.armed && this.sinceShot > 0.25 && (this.runReload || (this.state !== 'reload' && this.state !== 'reloadStart'));
    if (this.sprinting) this.sprintOut = w.sprintOut; else this.sprintOut = Math.max(0, this.sprintOut - DT);
    const base = this.crouching ? MOVE.crouch : this.sprinting ? MOVE.sprint : MOVE.walk;
    const speed = base * w.moveMul * (1 - this.ads * (1 - w.adsMoveMul)) * (mz < 0 ? 0.88 : 1);
    const s = Math.sin(this.yaw), c = Math.cos(this.yaw);
    const tx = (mx * c - mz * s) * speed, tz = (-mx * s - mz * c) * speed;
    const a = (this.grounded ? (len > 0 ? MOVE.accel : MOVE.decel) : MOVE.airAccel) * DT;
    const dx = tx - this.vel.x, dz = tz - this.vel.z, dl = Math.hypot(dx, dz);
    if (this.grounded || len > 0) { const k = dl > a ? a / dl : 1; this.vel.x += dx * k; this.vel.z += dz * k; }

    if (inp.jump && !this.jumpHeld) this.jumpBuf = MOVE.jumpBuffer; else this.jumpBuf -= DT;
    this.jumpHeld = inp.jump;
    this.coyote = this.grounded ? MOVE.coyote : this.coyote - DT;
    if (this.jumpBuf > 0 && this.coyote > 0 && !this.crouching) { this.vel.y = MOVE.jump; this.grounded = false; this.coyote = 0; this.jumpBuf = 0; ev.push({ type: 'jump' }); }
    this.vel.y -= MOVE.gravity * DT;

    this.height = this.crouching ? MOVE.crouchHeight : MOVE.height;
    this.eye += ((this.crouching ? MOVE.crouchEye : MOVE.eye) - this.eye) * Math.min(1, MOVE.crouchSpeed * DT);
    const wasGround = this.grounded, fall = this.vel.y;
    this.slide(world, 'x', this.vel.x * DT, wasGround); this.slide(world, 'z', this.vel.z * DT, wasGround);
    this.grounded = false; this.slide(world, 'y', this.vel.y * DT, false);
    if (!wasGround && this.grounded && fall < -3) ev.push({ type: 'land', v: -fall });
    if (this.grounded) {
      this.stepAcc += Math.hypot(this.vel.x, this.vel.z) * DT;
      if (this.stepAcc > (this.sprinting ? 2.5 : 1.95)) { this.stepAcc = 0; ev.push({ type: 'step', v: this.sprinting ? 1 : this.crouching ? 0.3 : 0.6 }); }
    }
  }
  private overlap(b: Box, h = this.height) {
    const r = MOVE.radius, p = this.pos;
    return p.x + r > b.min.x && p.x - r < b.max.x && p.z + r > b.min.z && p.z - r < b.max.z && p.y + h > b.min.y && p.y < b.max.y;
  }
  private canStand(world: Box[]) { return !world.some((b) => !b.noCollide && this.overlap(b, MOVE.height)); }
  private slide(world: Box[], ax: 'x' | 'y' | 'z', d: number, canStep: boolean) {
    this.pos[ax] += d;
    for (const b of world) {
      if (b.noCollide || !this.overlap(b)) continue;
      if (ax === 'y') {
        if (d <= 0) { this.pos.y = b.max.y; this.grounded = true; } else this.pos.y = b.min.y - this.height - 1e-4;
        this.vel.y = 0; continue;
      }
      const up = b.max.y - this.pos.y;
      if (canStep && up > 0 && up <= MOVE.step) {
        const y = this.pos.y; this.pos.y = b.max.y + 1e-4;
        if (!world.some((o) => !o.noCollide && this.overlap(o))) continue;
        this.pos.y = y;
      }
      this.pos[ax] = d > 0 ? b.min[ax] - MOVE.radius - 1e-4 : b.max[ax] + MOVE.radius + 1e-4;
      this.vel[ax] = 0;
    }
  }

  /** Kolbenstoss: 0,12 s Ausholen, 1,7 m Reichweite, 0,65 s bis zum naechsten. Rettet, ersetzt aber keine Munition. */
  private melee(inp: Input, world: Box[], targets: Hittable[], ev: SimEvent[]) {
    if (this.machete) { const was = this.meleeT; this.meleeT += DT; if (inp.hieb !== undefined && was > 0.5) { this.meleeT = 0; this.wucht = inp.hieb; ev.push({ type: 'schwung', w: inp.hieb }); if (this.state === 'reload' && !this.inserted) { this.state = 'ready'; ev.push({ type: 'reloadCancel' }); } } if (this.wucht !== null && this.meleeT >= 0.09) { const w = this.wucht; this.wucht = null; this.schnitt?.(w); } return; }
    const pressed = !!inp.melee && !this.meleeHeld; this.meleeHeld = !!inp.melee; const was = this.meleeT; this.meleeT += DT;
    if (pressed && was > 0.65) { this.meleeT = 0; ev.push({ type: 'melee' }); if (this.state === 'reload' && !this.inserted) { this.state = 'ready'; ev.push({ type: 'reloadCancel' }); } }
    if (was < 0.12 && this.meleeT >= 0.12 && !this.onHieb?.()) this.strike(world, targets, ev);
  }
  /** Die eigentliche Wirkung des Kolbenhiebs. */
  strike(world: Box[], targets: Hittable[], ev: SimEvent[]) { { const o = this.eyePos(); let best = 1.7, who: Hittable | null = null, zone: Zone = 'torso';
      for (const [a, b] of [[0, 0], [0, -0.25], [0.22, -0.1], [-0.22, -0.1], [0, -0.5]] as const) { const d = dirFrom(this.yaw + a, clamp(this.pitch + b, -1.5, 1.5)), wall = rayWorld(world, o, d, best); for (const t of targets) { if (!t.alive) continue; const h = t.ray(o, d, wall ? wall.t : best); if (h && h.t < best) { best = h.t; who = t; zone = h.zone; } } }
      if (who) { const kill = who.damage(80, zone), d = dirFrom(this.yaw, this.pitch); ev.push({ type: 'hit', target: who.id, zone: 'torso', dmg: 80, kill, p: v3(o.x + d.x * best, o.y + d.y * best, o.z + d.z * best), dist: best }); } }
  }

  private weapon(inp: Input, world: Box[], targets: Hittable[], ev: SimEvent[]) {
    let w = this.def; { const wish = inp.sprint && inp.mz > 0.5 && !this.crouching && !inp.ads; this.tapR = inp.reload && !this.reloadHeld; this.tapT = !!inp.flip && !this.flipHeld; this.tapSprint = wish && !this.wish; this.reloadHeld = inp.reload; this.flipHeld = !!inp.flip; this.wish = wish; }
    this.cool = Math.max(-DT, this.cool - DT); this.sinceShot += DT; this.stateT += DT;
    // Ein Klick wartet nur auf das Sprintende. Beim Ziehen und Laden verfaellt er nach 0,14 s, ausser der Abzug bleibt gehalten.
    if (this.sprintOut <= 0 || this.state !== 'ready') this.queued -= DT;
    if (!inp.fire) this.armed = false;
    const pressed = inp.fire && !this.fireHeld; this.fireHeld = inp.fire;
    if (pressed) { this.queued = 0.14; this.armed = true; } // Klick kurz vor Bereitschaft geht nicht verloren

    if (inp.swap >= 0 && inp.swap < this.guns.length && inp.swap !== (this.next >= 0 ? this.next : this.cur)) {
      if (this.state === 'reload' && !this.inserted) ev.push({ type: 'reloadCancel' });
      this.next = inp.swap;
      if (this.state !== 'drop') { this.state = 'drop'; this.stateT = 0; this.stateLen = w.drop; }
    }
    if (this.state === 'drop' && this.stateT >= this.stateLen) {
      this.cur = this.next; this.next = -1; w = this.def;
      this.state = 'raise'; this.stateT = 0; this.stateLen = w.raise; this.bloom = 0; this.burst = 0; this.cool = 0; this.cycled = true;
      ev.push({ type: 'swap', weapon: this.gun.id });
    }
    if (this.state === 'raise' && this.stateT >= this.stateLen) this.state = 'ready';

    // Nachladen
    const g = this.gun, wantReload = inp.reload || (g.mag === 0 && this.sinceShot > 0.28 && this.state === 'ready');
    if (w.id !== 'wende16' && wantReload && this.state === 'ready' && g.mag < w.mag && g.reserve > 0 && this.cool <= 0) {
      this.reloadEmpty = g.mag === 0; this.inserted = false; this.stateT = 0;
      if (w.reload.kind === 'shell') { this.state = 'reloadStart'; this.stateLen = w.reload.start!; }
      else { this.state = 'reload'; this.stateLen = this.reloadEmpty ? w.reload.emptyTime : w.reload.time; }
      ev.push({ type: 'reloadStart', empty: this.reloadEmpty, time: this.stateLen });
    }
    if (this.state === 'reloadStart' && this.stateT >= this.stateLen) { this.state = 'reload'; this.stateT = 0; this.stateLen = w.reload.time; this.inserted = false; }
    if (this.state === 'reload' && w.id !== 'wende16') {
      if (w.reload.kind === 'mag') { const at = (x: number) => this.stateT >= x && this.stateT - DT < x; if (at(w.reload.insert * 0.32)) ev.push({ type: 'magOut' }); if (this.reloadEmpty && at(w.reload.emptyTime * 0.76)) ev.push({ type: 'boltBack' }); }
      if (!this.inserted && this.stateT >= w.reload.insert) {
        this.inserted = true;
        const n = w.reload.kind === 'shell' ? 1 : Math.min(w.mag - g.mag, g.reserve);
        g.mag += n; g.reserve -= n; ev.push({ type: w.reload.kind === 'shell' ? 'shellIn' : 'magIn' });
      }
      if (this.stateT >= this.stateLen) {
        if (w.reload.kind === 'shell' && g.mag < w.mag && g.reserve > 0 && !(this.queued > 0 || inp.fire)) { this.stateT = 0; this.inserted = false; }
        else if (w.reload.kind === 'shell') { this.state = 'reloadEnd'; this.stateT = 0; this.stateLen = w.reload.end!; }
        else { this.state = 'ready'; ev.push({ type: 'reloadDone' }); }
      } else if (w.reload.kind === 'mag' && this.inserted && pressed && !this.reloadEmpty) {
        this.state = 'ready'; // Magazin sitzt: Feuern bricht den Rest ab
      }
    }
    if (this.state === 'reloadEnd' && this.stateT >= this.stateLen) { this.state = 'ready'; ev.push({ type: 'reloadDone' }); }

    // Zielen
    const canAds = inp.ads && (this.state === 'ready' || this.state === 'raise') && !(w.mode === 'bolt' && this.cool > 0.12 && this.sinceShot > 0.18);
    this.ads = approach(this.ads, canAds ? 1 : 0, DT / (canAds ? w.adsTime : w.adsTime * 0.75));

    // Feuern
    const sp = SPECIAL[w.id]; if (sp) this.special(sp, inp, pressed, w, g, world, targets, ev); else { this.flipT = -1; this.ars = arsenalTick(this.ars, { tick: this.ars.tick + 1, aktiv: null }).zustand; }
    const trigger = !sp && (w.mode === 'auto' ? inp.fire || this.queued > 0 : this.queued > 0 || this.armed);
    if (trigger && this.state === 'ready' && this.meleeT > 0.45 && this.sprintOut <= 0 && this.cool <= 1e-9) {
      if (g.mag > 0) this.shoot(w, g, world, targets, ev);
      else if (pressed) { ev.push({ type: 'dry' }); this.queued = 0; }
    }
    if (!this.cycled && this.sinceShot >= 0.2) { this.cycled = true; if (w.mode === 'pump' || w.mode === 'bolt') ev.push({ type: 'cycle' }); }

    // Rueckstoss: schnell hoch, dann gedaempft zurueck
    const k = Math.min(1, 38 * DT);
    this.recP += (this.recGoalP - this.recP) * k; this.recY += (this.recGoalY - this.recY) * k;
    if (this.sinceShot > Math.min(0.13, 60 / w.rpm + 0.03)) {
      this.burst = 0;
      const r = Math.exp(-w.recoil.recover * DT); this.recGoalP *= r; this.recGoalY *= r;
    }
    this.bloom = Math.max(0, this.bloom - w.spread.recover * DT * (this.sinceShot > 0.05 ? 1 : 0.2));
  }

  /** Abzug, Salve, Magazinwechsel und Drehen entscheidet allein die Regelakte. Hier stehen nur Tasten hinein und Schuesse heraus. */
  private special(id: 'wende16' | 'pruef3', inp: Input, pressed: boolean, w: WeaponDef, g: Gun, world: Box[], targets: Hittable[], ev: SimEvent[]) {
    let s = { ...this.ars, munition: { ...this.ars.munition, [id]: g.mag } }; if (id === 'wende16') { s.hinten = g.back ?? 0; s.reserve = g.reserve; } const loading = s.aktion?.art === 'laden', wende = id === 'wende16', key = this.tapR, t = s.tick + 1, empty = g.mag === 0;
    /* Der Wunsch zu sprinten beendet die Salve sofort, nicht erst der tatsaechliche Lauf */ const lauf = this.sprintOut > 0 || this.tapSprint, blockiert = !(this.state === 'ready' || (wende && this.state === 'reload')) || this.meleeT <= 0.45, idle = wende && !s.aktion && !blockiert;
    /* R laedt die aktive Seite. Ist sie voll oder leer und hinten sind Patronen, dreht R. So reicht auf dem Handy eine Taste */ const turn = idle && !lauf && (this.tapT || (key && !!g.back && (g.mag === w.mag || empty)) || (pressed && empty && !!g.back)), load = idle && !turn && (!lauf || this.runReload) && g.mag < w.mag && g.reserve > 0 && (key || (empty && !g.back && this.sinceShot > 0.28));
    if (turn) { this.queued = 0; this.armed = false; } /* Leerklick dreht, ohne danach zu schiessen */
    const sprint = lauf && !(this.runReload && (loading || load)), bereit = !s.aktion || t >= s.aktion.bis, feuer = !lauf && !blockiert && bereit && (this.queued > 0 || this.armed) && (s.frei[id] ?? 0) <= t + 1e-8; if (pressed && empty && !g.back && !loading && this.state === 'ready') ev.push({ type: 'dry' });
    const r = arsenalTick(s, { tick: t, aktiv: id, feuer, drehen: turn, laden: load, sprint, blockiert, bewegt: Math.hypot(this.vel.x, this.vel.z) > 0.4 }); s = r.zustand as typeof s;
    if (wende) { const a = s.aktion; g.back = s.hinten; g.reserve = s.reserve; if (turn) ev.push({ type: 'flip' }); this.flipT = a?.art === 'drehen' ? 1 - (a.bis - t) / 17 : -1; if (load && a) { this.state = 'reload'; this.stateT = 0; this.stateLen = (a.bis - t) / 60; this.reloadEmpty = empty; this.inserted = false; ev.push({ type: 'reloadStart', empty, time: this.stateLen }); } else if (this.state === 'reload') { if (this.stateT >= 0.4 && this.stateT - DT < 0.4) ev.push({ type: 'magOut' }); if (!this.inserted && a?.art === 'laden' && t >= a.einsetzen) { this.inserted = true; ev.push({ type: 'magIn' }); } if (a?.art !== 'laden') { const ok = this.inserted; this.state = 'ready'; ev.push({ type: ok ? 'reloadDone' : 'reloadCancel' }); } } }
    if (r.schuss) { g.mag = s.munition[id] + 1; this.shoot(w, g, world, targets, ev); this.cool = 0; s = treffer(s, { strahlen: [] }).zustand as typeof s; } else g.mag = s.munition[id];
    this.ars = s;
  }

  /** Den bleibenden Teil des Rueckstosses in den Mausblick uebernehmen (Client ruft das ab). */
  takePermanent(): { yaw: number; pitch: number } {
    const p = this.permP, y = this.permY; this.permP = this.permY = 0;
    return { yaw: y * DEG, pitch: p * DEG };
  }
  private permP = 0; private permY = 0;

  private shoot(w: WeaponDef, g: Gun, world: Box[], targets: Hittable[], ev: SimEvent[]) {
    const sp = this.spreadNow() * DEG; // vor dem Zuruecksetzen von sinceShot, sonst streut der erste Schuss
    g.mag--; this.shots++; this.cool += 60 / w.rpm; this.sinceShot = 0; this.queued = 0; this.armed = false; this.cycled = false;
    ev.push({ type: 'shot', weapon: w.id, last: g.mag === 0, ads: this.ads });
    const o = this.eyePos(), base = dirFrom(this.aimYaw, this.aimPitch);
    const right = v3(Math.cos(this.aimYaw), 0, -Math.sin(this.aimYaw));
    const up = v3(right.y * base.z - right.z * base.y, right.z * base.x - right.x * base.z, right.x * base.y - right.y * base.x);
    const agg = new Map<Hittable, { zone: Zone; p: V3; g: HitGroup; pts: V3[] }>(); // erst alle Bahnen gegen denselben Zustand, dann einmal anwenden
    for (let i = 0; i < w.pellets; i++) {
      // Schrot: feste Ringe mit leichter Drehung, damit ein guter Schuss nie am Zufall scheitert
      let a: number, r: number;
      if (w.pellets > 1) { a = i === 0 ? 0 : (i / (w.pellets - 1)) * Math.PI * 2 + this.shots * 0.7; r = i === 0 ? 0 : sp * (i % 2 ? 0.45 : 0.95) + this.rng.next() * sp * 0.08; }
      else { a = this.rng.next() * Math.PI * 2; r = sp * Math.sqrt(this.rng.next()); }
      const tx = Math.tan(r) * Math.cos(a), ty = Math.tan(r) * Math.sin(a);
      const d = v3(base.x + right.x * tx + up.x * ty, base.y + right.y * tx + up.y * ty, base.z + right.z * tx + up.z * ty);
      const l = Math.hypot(d.x, d.y, d.z); d.x /= l; d.y /= l; d.z /= l;
      const wh = rayWorld(world, o, d, 200);
      let best = wh ? wh.t : 200, who: Hittable | null = null, zone: Zone = 'torso';
      for (const t of targets) { if (!t.alive) continue; const h = t.ray(o, d, best); if (h) { best = h.t; who = t; zone = h.zone; } }
      const p = v3(o.x + d.x * best, o.y + d.y * best, o.z + d.z * best);
      if (i < 3) ev.push({ type: 'tracer', to: p });
      if (who) {
        const dmg = damageAt(w, best) * w.zone[zone] * (g.up ? 1.35 : 1); let e = agg.get(who); if (!e) agg.set(who, (e = { zone, p, pts: [], g: { weapon: w.id, shotId: this.shots, pellets: [], dir: base, p } })); e.g.pellets.push({ zone, dmg, t: best, p }); e.pts.push(p); if (zone === 'head') { e.zone = 'head'; e.p = p; }
      } else if (wh) ev.push({ type: 'impact', p, n: wh.n, mat: wh.mat });
    }
    for (const [who, h] of agg) { const dmg = h.g.pellets.reduce((a, q) => a + q.dmg, 0), weak = h.g.pellets.filter((q) => q.zone === 'head').reduce((a, q) => a + q.dmg, 0); /* Kopfanteil getrennt, damit der Messbalg des Pruefkoerpers richtig rechnet */ let kill = false; /* Kopf und Messbalg zuerst: Ein toedlicher Rumpfanteil derselben Garbe darf sie nicht verschlucken */ if (weak > 0) kill = who.damage(weak, 'head'); if (dmg - weak > 0 && !kill) kill = who.damage(dmg - weak, h.g.pellets.some((q) => q.zone === 'torso') ? 'torso' : 'limb'); const r = who.impact?.(h.g, kill); kill ||= !!r?.kill; ev.push({ type: 'hit', target: who.id, zone: h.zone, dmg, kill, p: h.p, dist: Math.min(...h.g.pellets.map((q) => q.t)), n: h.g.pellets.length, push: r?.push, down: r?.down, weapon: w.id, pts: h.pts }); }
    const rc = w.recoil, i = this.burst < rc.pattern.length ? this.burst : rc.loopFrom + ((this.burst - rc.loopFrom) % (rc.pattern.length - rc.loopFrom));
    const [rp, ry] = rc.pattern[i]!, m = (1 - this.ads * (1 - rc.adsMul)) * (this.crouching ? 0.9 : 1);
    const jp = 1 + (this.rng.next() - 0.5) * rc.jitter, jy = (this.rng.next() - 0.5) * rc.jitter * 2;
    const p = rp * jp * m, y = (ry + jy) * m;
    // Einzelschuesse kehren vollstaendig zurueck. Bleibender Anstieg entsteht erst im Dauerfeuer, dort will er gelernt werden.
    const keep = (1 - rc.returnFrac) * (w.mode === 'auto' ? Math.min(1, this.burst / 3) : 0);
    this.recGoalP += p * (1 - keep); this.recGoalY += y * (1 - keep); this.permP += p * keep; this.permY += y * keep;
    this.burst++; this.bloom = Math.min(w.spread.max, this.bloom + w.spread.perShot);
  }
}
