import { expect, it } from 'vitest';
import { Rng, dirFrom, v3 } from '../src/sim/core'; import { FlowField, Horde } from '../src/sim/horde'; import { Player } from '../src/sim/player'; import { RANGE_BOXES } from '../src/data/range';
const mk = (n: number) => { const f = new FlowField(RANGE_BOXES, -8, -58, 8, 6), h = new Horde(f, new Rng(2)), r = new Rng(3); while (h.list.length < n) { const x = r.range(-7, 7), z = r.range(-57, -12); if (!f.solid[f.idx(x, z)]) h.spawn(x, z, 2); } const p = new Player(['regel76'], new Rng(1)); p.pos = v3(0, 0, 3); return { f, h, p }; };
it('200 Untote finden durch die Engstelle, bleiben nicht stecken und stapeln sich nicht', () => {
  const { f, h, p } = mk(200); const t0 = performance.now(); for (let k = 0; k < 60 * 50; k++) { p.hp = 100; h.step(p); }
  const mean = (performance.now() - t0) / 3000; const far = h.list.filter((u) => f.dist[f.idx(u.pos.x, u.pos.z)]! > 45).length; expect(far).toBeLessThan(6); expect(h.list.every((u) => !f.solid[f.idx(u.pos.x, u.pos.z)])).toBe(true); expect(h.hits).toBeGreaterThan(10);
  let near = 0; for (const a of h.list) for (const b of h.list) if (a.id < b.id && Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z) < 0.25) near++; expect(near).toBeLessThan(20); expect(mean).toBeLessThan(3);
}, 12000);
it('Kopf ist einzeln treffbar und zaehlt als Kopf', () => { const { h } = mk(1), u = h.list[0]!; u.pos = v3(0, 0, -10); u.yaw = Math.PI; u.lean = 0.25; const fx = -Math.sin(u.yaw) * Math.sin(0.25) * 0.72, o = v3(0, 1.6, 0), dz = -10 - Math.cos(u.yaw) * Math.sin(0.25) * 0.72; const d = dirFrom(Math.atan2(-fx, -dz), Math.atan2(1.57 - 1.6, -dz)); const q = u.ray(o, d, 99) as { zone: string } | null; expect(q?.zone).toBe('head'); expect(u.ray(o, dirFrom(0.2, 0), 99)).toBeNull(); });
