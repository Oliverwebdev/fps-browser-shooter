import { describe, expect, it } from 'vitest';
import { box } from '../src/sim/core';
import { FlowField, Undead } from '../src/sim/horde';
import { Beobachter, sieht, zeuge } from '../src/sim/beobachtung';
import type { Knoten } from '../src/data/maps/schwarm1';
import { Schwarm, type Ereignis } from '../src/sim/schwarm';
const boden = [box(0, -0.5, 0, 40, 0.5, 40, 'floor')], N = { de: '', en: '' }, K: Knoten[] = [{ id: 'G', name: N, k: [0, 0], feld: [-3, -3, 3, 3], lampe: 1, d: 1, L: -1, R: 1, schnitte: [{ id: 'nord', achse: 'n', wert: 1, sinn: 1, spur: [-2, 2], name: N }] }];
const feld = (w = boden) => { const f = new FlowField(w, -15, -15, 15, 15, 0.25); f.update(0, 0); return f; };
const toter = (x: number, n: number, yaw = Math.PI) => { const u = new Undead(5); u.alive = true; u.pos.x = x; u.pos.z = -n; u.yaw = yaw; return u; };
const L = (x: number, n: number, klick = false) => ({ x, y: 0, z: -n, eye: 1.62, klick });
describe('Was ein Toter wissen kann', () => {
  it('sieht nur im Kegel von 140 Grad, bis 12 m, nicht durch Waende', () => {
    const p = { x: 0, y: 0, z: 0 }; expect(sieht(toter(0, 8), p, 1.62, boden)?.meter).toBeCloseTo(8); expect(sieht(toter(0, 8, 0), p, 1.62, boden)).toBeNull(); expect(sieht(toter(0, 12.1), p, 1.62, boden)).toBeNull(); expect(sieht(toter(0, 8, Math.PI + 1.25), p, 1.62, boden)).toBeNull();
    expect(sieht(toter(0, 8), p, 1.62, [...boden, box(0, 0, -4, 6, 3, 0.2)])).toBeNull();
  });
  it('Ausgang zaehlt genau beim Ueberschreiten in Laufrichtung, erst nach 0,3 m Abstand wieder, nie durch Tor oder Sprung', () => {
    const f = feld(), u = [toter(0, 8)], weg = (l: [number, number, boolean?][]) => { const b = new Beobachter(K); return l.map(([x, n, g]) => b.step({ ...L(x, n), geschoben: !!g }, u, boden, f).filter((q) => q.art === 'sicht' && q.ausgang).length); };
    expect(weg([[0, 0.6], [0, 0.9], [0, 1.1], [0, 1.2]])).toEqual([0, 0, 1, 0]); expect(weg([[0, 0.6], [0, 0.9], [0, 1.1], [0, 0.9], [0, 1.1]])).toEqual([0, 0, 1, 0, 0]); expect(weg([[0, 0.6], [0, 0.9], [0, 1.1], [0, 0.8], [0, 0.65], [0, 0.9], [0, 1.1]])).toEqual([0, 0, 1, 0, 0, 0, 1]); expect(weg([[0, 1.3], [0, 0.9], [0, 0.6]])).toEqual([0, 0, 0]); expect(weg([[0, 0.6], [0, 0.9], [0, 1.1, true]])).toEqual([0, 0, 0]); expect(weg([[0, 0.5], [0, 1.6]])).toEqual([0, 0]);
  });
  it('Nachladen hoert man nur ueber freien Weg bis 7 m, auch ohne Sicht', () => { const b = new Beobachter(K), n = (u: Undead, w = boden) => b.step(L(0, 0, true), [u], w, feld(w)).filter((e) => e.art === 'nachladen').length; expect(n(toter(0, 6, 0))).toBe(1); expect(n(toter(0, 8, 0))).toBe(0); expect(n(toter(0, 4, 0), [...boden, box(0, 0, -2, 30, 3, 0.4)])).toBe(0); });
  it('Wartende hinter der Ausgabe und der Pruefkoerper sind keine Zeugen', () => { const b = new Beobachter(K), u = toter(0, 5), v = toter(0, 5); u.led = true; v.role = 'pruefkoerper'; expect(b.step(L(0, 0, true), [u, v], boden, feld()).every((e) => e.art === 'abstand')).toBe(true); });
  it('dreimal derselbe Weg landet als Gewohnheit im Schwarm', () => {
    const b = new Beobachter(K), s = new Schwarm(3), u = toter(0, 9), f = feld(); let t = 0, n = 0, extra: Ereignis[] = []; const opt = [{ taktik: 'vorbesetzung' as const, knoten: 'G', ausgang: 'nord', ziel: 'Z' }], welle = (nr: number): Ereignis => ({ art: 'welle', nr, budget: 9, optionen: opt }), at = (x: number, y: number) => { const r = s.step(t++, [...extra, ...b.step(L(x, y), [u], boden, f)]); extra = []; n += s.relais.length; return r; };
    extra = [welle(1)]; at(-8, -8); for (let r = 0; r < 3; r++) { for (let i = 0; i < 40; i++) at(0, 0.4); at(0, 0.7); at(0, 1.02); for (let i = 0; i < 320; i++) at(-7, 0); } expect(n).toBe(3); extra = [welle(2)]; at(-7, 0); extra = [welle(3)]; const e = at(-7, 0); expect(e?.plan.taktik).toBe('vorbesetzung'); expect(e?.akte).toMatchObject({ knoten: 'G', ausgang: 'nord', anzahl: 3 }); expect(zeuge(u)).toBeGreaterThan(0);
  });
});
