import { describe, expect, it } from 'vitest';
import { box } from '../src/sim/core';
import { FlowField, Undead } from '../src/sim/horde';
import { Beobachter, type Knoten, sieht, zeuge } from '../src/sim/beobachtung';
import { Schwarm, type Ereignis } from '../src/sim/schwarm';
const boden = [box(0, -0.5, 0, 40, 0.5, 40, 'floor')], K: Knoten[] = [{ id: 'G', feld: [-1, -1, 1, 1], ausgaenge: [{ id: 'nord', feld: [-1, 1, 1, 3] }, { id: 'ost', feld: [1, -1, 3, 1] }], standzone: [-0.5, -0.5, 0.5, 0.5] }];
const feld = (w = boden) => { const f = new FlowField(w, -15, -15, 15, 15, 0.25); f.update(0, 0); return f; };
const toter = (x: number, n: number, yaw = Math.PI) => { const u = new Undead(5); u.alive = true; u.pos.x = x; u.pos.z = -n; u.yaw = yaw; return u; };
const L = (x: number, n: number, klick = false) => ({ x, y: 0, z: -n, eye: 1.62, klick });
describe('Was ein Toter wissen kann', () => {
  it('sieht nur im Kegel von 140 Grad, bis 12 m, nicht durch Waende', () => {
    const p = { x: 0, y: 0, z: 0 }; expect(sieht(toter(0, 8), p, 1.62, boden)?.meter).toBeCloseTo(8); expect(sieht(toter(0, 8, 0), p, 1.62, boden)).toBeNull(); expect(sieht(toter(0, 12.1), p, 1.62, boden)).toBeNull(); expect(sieht(toter(0, 8, Math.PI + 1.25), p, 1.62, boden)).toBeNull();
    expect(sieht(toter(0, 8), p, 1.62, [...boden, box(0, 0, -4, 6, 3, 0.2)])).toBeNull();
  });
  it('Ausgang zaehlt genau beim Verlassen, fuer die alte Gabelung', () => { const b = new Beobachter(K), u = [toter(0, 8)], f = feld(); const a = (e: Ereignis[]) => e.filter((q) => q.art === 'sicht').map((q) => ('ausgang' in q ? q.ausgang : '')); expect(a(b.step(L(0, 0), u, boden, f))).toEqual(['']); expect(a(b.step(L(0, 1.2), u, boden, f))).toEqual(['nord']); expect(a(b.step(L(0, 1.4), u, boden, f))).toEqual([]); });
  it('Nachladen hoert man nur ueber freien Weg bis 7 m, auch ohne Sicht', () => { const b = new Beobachter(K), n = (u: Undead, w = boden) => b.step(L(0, 0, true), [u], w, feld(w)).filter((e) => e.art === 'nachladen').length; expect(n(toter(0, 6, 0))).toBe(1); expect(n(toter(0, 8, 0))).toBe(0); expect(n(toter(0, 4, 0), [...boden, box(0, 0, -2, 30, 3, 0.4)])).toBe(0); });
  it('Wartende hinter der Ausgabe und der Pruefkoerper sind keine Zeugen', () => { const b = new Beobachter(K), u = toter(0, 5), v = toter(0, 5); u.led = true; v.role = 'pruefkoerper'; expect(b.step(L(0, 0, true), [u, v], boden, feld()).every((e) => e.art === 'abstand')).toBe(true); });
  it('dreimal derselbe Weg landet als Gewohnheit im Schwarm', () => {
    const b = new Beobachter(K), s = new Schwarm(3), u = toter(0, 9), f = feld(); let t = 0, n = 0; const go = (x: number, y: number, k: number, extra: Ereignis[] = []) => { let r = null; for (let i = 0; i < k; i++) { r = s.step(t++, [...(i ? [] : extra), ...b.step(L(x, y), [u], boden, f)]) ?? r; n += s.relais.length; } return r; }, opt = [{ taktik: 'vorbesetzung' as const, knoten: 'G', ausgang: 'nord', ziel: 'Z' }];
    go(-8, -8, 2, [{ art: 'welle', nr: 1, budget: 6, optionen: opt }]); for (let r = 0; r < 3; r++) { go(0, 0, 40); go(0, 1.5, 3); go(-8, -8, 320); } expect(n).toBe(3); go(-8, -8, 2, [{ art: 'welle', nr: 2, budget: 9, optionen: opt }]); const e = go(-8, -8, 2, [{ art: 'welle', nr: 3, budget: 9, optionen: opt }]); expect(e?.plan.taktik).toBe('vorbesetzung'); expect(e?.akte).toMatchObject({ knoten: 'G', ausgang: 'nord', anzahl: 3 }); expect(zeuge(u)).toBeGreaterThan(0);
  });
});
