import { describe, expect, it } from 'vitest';
import { DEG, Rng, DT, box, rayBox, v3 } from '../src/sim/core';
import { Player, emptyInput, type Input, type SimEvent } from '../src/sim/player';
import { Range } from '../src/sim/range';
import { RANGE_BOXES } from '../src/data/range';
import { WEAPONS, WEAPON_ORDER, ttk, type WeaponId } from '../src/data/weapons';

const floor = [box(0, -1, 0, 100, 1, 100, 'floor')];
function run(p: Player, sec: number, f: (i: Input, t: number) => void, world = floor, targets: any[] = []) {
  const ev: SimEvent[] = []; const i = emptyInput();
  for (let t = 0; t < sec; t += DT) { i.swap = -1; f(i, t); p.step(i, world, targets, ev); }
  return ev;
}
const mk = (id: WeaponId) => new Player([id, 'amts58'], new Rng(1));

describe('Kern', () => {
  it('Strahl trifft Quader von aussen und nennt die Seite', () => {
    const n = v3(); expect(rayBox(v3(0, 0, 5), v3(0, 0, -1), v3(-1, -1, -1), v3(1, 1, 1), 99, n)).toBeCloseTo(4); expect(n.z).toBe(1);
  });
  it('gleiche Eingaben, gleicher Zustand', () => {
    const go = () => { const p = mk('regel76'); run(p, 6, (i, t) => { i.mx = Math.sin(t * 3); i.mz = 1; i.fire = t % 1 < 0.6; i.ads = t % 2 < 1; i.yaw = t * 0.3; }); return JSON.stringify([p.pos, p.gun, p.recP, p.shots]); };
    expect(go()).toBe(go());
  });
});
describe('Bewegung', () => {
  it('erreicht Lauf- und Sprinttempo in unter 0,15 s und bleibt nicht rutschen', () => {
    const p = mk('amts58'); run(p, 0.15, (i) => { i.mz = 1; }); expect(-p.vel.z).toBeCloseTo(4.5, 1);
    run(p, 0.12, () => {}); const i = emptyInput(); p.step(i, floor, [], []); 
    const q = mk('amts58'); run(q, 0.5, (j) => { j.mz = 1; }); run(q, 0.12, (j) => { j.mz = 0; }); expect(Math.hypot(q.vel.x, q.vel.z)).toBeLessThan(0.1);
  });
  it('geht 60 s wild durch die Halle, ohne sie zu verlassen oder zu stecken', () => {
    const r = new Rng(7), p = mk('kurz9'); p.pos = v3(0, 0, 2); let a = 0, c = 0, dist = 0;
    run(p, 60, (i, t) => { if (t > c) { c += 0.4; a = r.range(-3.2, 3.2); i.crouch = r.next() < 0.2; i.sprint = r.next() < 0.6; } i.yaw = a; i.mz = 1; i.jump = r.next() < 0.1; dist += Math.hypot(p.pos.x - p.prev.x, p.pos.z - p.prev.z);
      expect(Math.abs(p.pos.x)).toBeLessThan(8); expect(p.pos.y).toBeGreaterThan(-0.01); expect(p.pos.z).toBeLessThan(6.01); expect(p.pos.z).toBeGreaterThan(-58); }, RANGE_BOXES);
    expect(dist).toBeGreaterThan(80);
  });
  it('Sprung kommt ueber 1 m, aber nicht ueber 1,3 m', () => { const p = mk('amts58'); let m = 0; run(p, 1, (i) => { i.jump = true; m = Math.max(m, p.pos.y); }); expect(m).toBeGreaterThan(0.95); expect(m).toBeLessThan(1.3); });
});
/** Pruefzug 3 gibt je Druck drei Schuss ab, danach 20 Schritte Sperre: 28 Schritte je Salve. */
const N = (id: string) => (id === 'pruef3' ? 3 : 1), RPM = (id: WeaponId) => (id === 'pruef3' ? 3600 / (28 / 3) : WEAPONS[id].rpm);
describe('Waffen', () => {
  for (const id of WEAPON_ORDER) {
    const w = WEAPONS[id];
    it(`${w.name}: Kadenz, Magazin, Nachladen`, () => {
      const p = mk(id); run(p, 1, () => {});
      const ev = run(p, 60 / RPM(id) * (w.mag + 1) + 1, (i, t) => { i.fire = w.mode === 'auto' ? true : Math.round(t / DT) % 2 === 0; }).filter((e) => e.type === 'shot');
      expect(ev.length).toBeGreaterThanOrEqual(w.mag);
      const q = mk(id); run(q, 1, () => {}); let n = 0; const s = run(q, 3, (i) => { i.fire = w.mode === 'auto' ? true : n++ % 2 === 0; }).filter((e) => e.type === 'shot').length;
      const soll = Math.min(id === 'wende16' ? 2 * w.mag : w.mag, Math.floor(3 / (60 / RPM(id))) + 1); expect(Math.abs(s - soll)).toBeLessThanOrEqual(N(id));
      const z = mk(id); z.gun.mag = 1; run(z, 6, (i, t) => { i.reload = t > 0.9 && t < 0.95; }); expect(z.gun.mag).toBe(w.mag); expect(z.gun.reserve).toBe(w.reserve - w.mag + 1);
    });
    it(`${w.name}: erster gezielter Schuss trifft auf 25 m die Mitte`, () => { const p = mk(id); run(p, 1.5, (i) => { i.ads = true; }); expect(p.ads).toBe(1); if (w.pellets === 1) expect(Math.tan(p.spreadNow() * Math.PI / 180) * 25).toBeLessThanOrEqual(0.02); });
  }
  for (const id of WEAPON_ORDER) it(`${WEAPONS[id].name}: Einzelschuss samt Kamera, nach 450 ms hoechstens 0,1 Grad Gesamtversatz`, () => { const p = mk(id); run(p, 1.5, (i) => { i.ads = true; }); run(p, DT, (i) => { i.ads = true; i.fire = true; }); let y = 0, q = 0; for (let k = 0; k < 27 + (N(id) - 1) * 4; k++) { run(p, DT * 0.5, (i) => { i.ads = true; }); const m = p.takePermanent(); y += m.yaw / DEG; q += m.pitch / DEG; } expect(p.shots).toBe(N(id)); expect(Math.hypot(p.recP + q, p.recY + y)).toBeLessThan(0.1); });
  for (const id of WEAPON_ORDER) it(`${WEAPONS[id].name}: nach 450 ms Pause hoechstens 0,1 Grad Restversatz`, () => { const w = WEAPONS[id], p = mk(id); run(p, 1, () => {}); let n = 0; const T = Math.min(1.2, w.mag * 60 / w.rpm); run(p, T, (i) => { i.ads = true; i.fire = w.mode === 'auto' ? true : n++ % 2 === 0; }); for (let k = 0; k < 200 && p.sinceShot < 0.45; k++) run(p, DT * 0.5, (i) => { i.ads = true; }); expect(Math.hypot(p.recP, p.recY)).toBeLessThan(0.1); });
  for (const id of WEAPON_ORDER) if (WEAPONS[id].pellets === 1) it(`${WEAPONS[id].name}: 30 echte erste Schuesse auf 25 m innerhalb von 2 cm`, () => { const wall = [...floor, box(0, 0, -25.5, 60, 9, 1)]; let m = 0; for (let k = 0; k < 30; k++) { const p = new Player([id], new Rng(k + 1)); run(p, 1.5, (i) => { i.ads = true; }, wall); const e = run(p, 0.05, (i) => { i.ads = true; i.fire = true; }, wall).find((q) => q.type === 'impact'); expect(e).toBeTruthy(); if (e?.type === 'impact') m = Math.max(m, Math.hypot(e.p.x, e.p.y - p.eyePos().y)); } expect(m).toBeLessThanOrEqual(0.02); });
  for (const id of WEAPON_ORDER) it(`${WEAPONS[id].name}: kurzer Klick aus dem Sprint loest genau einen Druck aus`, () => { const p = mk(id); run(p, 1.2, (i) => { i.mz = 1; i.sprint = true; }); const ev = run(p, 0.6, (i, t) => { i.mz = 1; i.sprint = true; i.fire = t < 0.03; }); expect(ev.filter((e) => e.type === 'shot').length).toBe(N(id)); });
  it('kurzer Klick beim Ziehen loest spaeter keinen Schuss aus, gehaltener Abzug schon', () => { for (const [held, n] of [[0.03, 0], [9, 1]] as const) { const p = mk('fern8'); const ev = run(p, 1.2, (i, t) => { i.fire = t > 0.02 && t < 0.02 + held; }); expect(ev.filter((e) => e.type === 'shot').length).toBe(n); } });
  it('Diagonal ist nicht schneller', () => { const p = mk('amts58'); run(p, 1, (i) => { i.mx = 1; i.mz = 1; }); expect(Math.hypot(p.vel.x, p.vel.z)).toBeLessThan(4.545); });
  it('Klick bis 0,14 s vor Bereitschaft geht nicht verloren', () => { const p = mk('amts58'); const ev = run(p, 0.5, (i, t) => { i.fire = t > 0.14 && t < 0.16; }); expect(ev.some((e) => e.type === 'shot')).toBe(true); });
  it('Nachladen vor dem Einsetzen abgebrochen: keine Gratismunition', () => { const p = mk('regel76'); p.gun.mag = 5; run(p, 1.2, (i, t) => { i.reload = t > 0.6 && t < 0.65; }); run(p, 1.5, (i, t) => { i.swap = t < 0.05 ? 1 : -1; }); expect(p.guns[0]!.mag).toBe(5); });
  it('jede Waffe ist in mindestens einer Lage die beste (TTK) oder die wendigste', () => {
    const best = (d: number, f = 1) => WEAPON_ORDER.reduce((a, b) => (ttk(WEAPONS[a], d, 'torso', f) <= ttk(WEAPONS[b], d, 'torso', f) ? a : b));
    expect(best(3)).toMatch(/kahl12|fern8/); expect(best(60)).toBe('fern8');
    const auto: WeaponId[] = ['regel76', 'kurz9']; const b = (d: number) => auto.reduce((x, y) => (ttk(WEAPONS[x], d) < ttk(WEAPONS[y], d) ? x : y));
    expect(b(6)).toBe('kurz9'); expect(b(25)).toBe('regel76');
    expect(Math.min(...WEAPON_ORDER.map((i) => WEAPONS[i].raise))).toBe(WEAPONS.amts58.raise);
  });
});
describe('Eignungspruefung', () => {
  it('laesst sich von einem zielenden Bot vollstaendig abschliessen', () => {
    const p = mk('regel76'); p.pos = v3(0, 0, 0.5); const r = new Range(new Rng(3)); const i = emptyInput(); let done = false, started = false;
    for (let k = 0; k < 60 * 90 && !done; k++) {
      const ev: SimEvent[] = []; const t = r.targets.find((q) => q.alive && (r.mode === 'free' ? q.def.start : !q.def.start));
      i.fire = false; i.ads = true; i.reload = false; p.gun.reserve = 99;
      if (t) { const e = p.eyePos(), dx = t.pos.x - e.x, dy = 1.25 - e.y + (t.def.start ? 0.2 : 0), dz = t.pos.z - e.z; i.yaw = Math.atan2(-dx, -dz); i.pitch = Math.atan2(dy, Math.hypot(dx, dz)) - p.recP * DEG * 0.85; i.yaw -= p.recY * DEG * 0.6; i.fire = p.ads > 0.95 && p.burst < 5; }
      p.step(i, RANGE_BOXES, r.targets, ev); const s = r.step(ev); if (s === 'start') started = true; if (s === 'done') done = true;
    }
    expect(started && done).toBe(true); expect(r.result!.kills).toBe(20); expect(r.result!.time).toBeLessThan(60);
  });
});
