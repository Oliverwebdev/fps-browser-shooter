import { describe, expect, it } from 'vitest';
import { Undead } from '../src/sim/horde'; import { Player, type SimEvent } from '../src/sim/player'; import { schwung } from '../src/sim/klinge'; import { Rng, box, v3 } from '../src/sim/core';
const auf = (w: number, pitch = -0.25, x = 0, z = -1.1, welt = [] as ReturnType<typeof box>[]) => { const p = new Player(['amts58'], new Rng(1)); p.pos = v3(0, 0, 0); p.yaw = 0; p.pitch = pitch; const u = new Undead(1); u.pos = v3(x, 0, z); u.yaw = Math.PI; const ev: SimEvent[] = [], n = schwung(p, [u], welt, w, ev); return { u, ev, n }; };
describe('Machete', () => {
  it('waagrecht auf Halshoehe: Kopf ab', () => { const { u, ev } = auf(0, -0.03); expect(u.alive).toBe(false); expect(ev.find((e) => e.type === 'hit')).toMatchObject({ zone: 'head', kill: true }); });
  it('waagrecht durch den Bauch: Rumpf getrennt', () => { const { u, ev } = auf(0, -0.42); expect(u.alive).toBe(false); expect(ev.some((e) => e.type === 'schnitt' && e.kill)).toBe(true); });
  it('waagrecht durch die Beine: lebt, kriecht', () => { const { u } = auf(0, -0.86); expect(u.alive).toBe(true); expect(u.gib & 96).toBe(96); expect(u.able.crawl).toBe(true); });
  it('senkrecht neben dem Koerper vorbei trifft nichts', () => { expect(auf(Math.PI / 2, -0.2, 0.75).n).toBe(0); });
  it('durch eine Wand geht nichts, ausser Reichweite auch nicht', () => { expect(auf(0, -0.4, 0, -1.4, [box(0, 0, -0.7, 3, 3, 0.1)]).n).toBe(0); expect(auf(0, -0.2, 0, -3).n).toBe(0); });
  it('Spieler: Hieb wirkt nach 0,09 s genau einmal, dann Pause', () => { const p = new Player(['amts58'], new Rng(1)); p.machete = true; let n = 0; p.schnitt = () => { n++; }; const i = { mx: 0, mz: 0, yaw: 0, pitch: 0, fire: false, ads: false, sprint: false, crouch: false, jump: false, reload: false, swap: -1 }; for (let k = 0; k < 24; k++) p.step({ ...i, hieb: 0.5 }, [box(0, -1, 0, 9, 1, 9)], [], []); expect(n).toBe(1); });
});
