import { describe, expect, it } from 'vitest';
import { Rng } from '../src/sim/core';
import { Player, emptyInput } from '../src/sim/player';
import { Stadt } from '../src/sim/stadt';
import { START, ORT } from '../src/data/stadt/fahlsteg';
import { kennung } from '../src/sim/gedaechtnis';
const neu = () => { const p = new Player(['amts58'], new Rng(3)); p.pos = { x: START.x, y: 0, z: -START.n }; p.prev = { ...p.pos }; return p; };
/** Ein Spieler, der immer dieselbe Runde laeuft und nicht schiesst. */
function lauf(saat: number, sek: number, punkte: [number, number][], modus: 'lernen' | 'jagd' = 'lernen') {
  const p = neu(), s = new Stadt(p, new Rng(saat), ORT); s.modus = modus; const felder = punkte.map(([x, n]) => { const f = s.field.neben(); f.von(f.idx(x, -n, 0)); return f; }); let k = 0, ms = 0, max = 0; const arten = new Map<string, number>(), i = emptyInput(), d = { x: 0, z: 0 };
  for (let t = 0; t < sek * 60; t++) { const f = felder[k]!; if (f.dist[f.idx(p.pos.x, p.pos.z, p.pos.y)]! < 4) k = (k + 1) % felder.length; f.dir(p.pos.x, p.pos.z, d, p.pos.y); i.yaw = Math.atan2(-d.x, -d.z); i.mz = 1; p.hp = 100; const a = performance.now(); for (const e of s.step(i, [])) if (e.type === 'ruf') arten.set(e.grund!, (arten.get(e.grund!) ?? 0) + 1); const b = performance.now() - a; ms += b; max = Math.max(max, b); }
  return { s, arten, ms: ms / (sek * 60), max };
}
describe('Lernender Schwarm in Fahlsteg', () => {
  it('wer immer dieselbe Runde laeuft, wird gesehen, gemeldet und gestellt', () => {
    const p = neu(); void new Stadt(p, new Rng(1), ORT); const x = p.pos.x, n = -p.pos.z, r = lauf(7, 150, [[x + 9, n], [x, n + 7], [x - 9, n], [x, n - 5]]); console.log(JSON.stringify({ z: r.s.wissen!.zahl, a: [...r.arten], ms: r.ms, max: r.max, leben: r.s.horde.living, w: r.s.wave }));
    const z = r.s.wissen!.zahl; expect(z.sicht).toBeGreaterThan(5); expect(z.rufe).toBeGreaterThan(0); expect(z.antworten).toBeGreaterThan(0); expect(z.einsaetze).toBeGreaterThan(0);
    for (const u of r.s.horde.list) if (u.alive && !u.led) expect(r.s.field.solid[r.s.field.idx(u.pos.x, u.pos.z, u.pos.y)]).toBe(0);
  }, 60000);
  it.runIf(process.env.VERGLEICH)('Vergleich lernen gegen jagd', () => { const p = neu(), x = p.pos.x, n = -p.pos.z, W: Record<string, [number, number][]> = { klein: [[x + 9, n], [x, n + 7], [x - 9, n], [x, n - 5]], gang: [[x + 14, n], [x - 14, n]] }; for (const [w, q] of Object.entries(W)) for (const m of ['jagd', 'lernen'] as const) { const h: number[] = []; let ein = 0, gel = 0; for (let k = 0; k < 40; k++) { const r = lauf(100 + k, 120, q, m); h.push(r.s.horde.hits); ein += r.s.wissen!.zahl.einsaetze; gel += r.s.wissen!.zahl.gelernt; } h.sort((a, b) => a - b); console.log(w, m, 'Treffer Mittel', (h.reduce((a, b) => a + b, 0) / h.length).toFixed(1), 'Median', h[20], 'Einsaetze', ein / 40, 'gelernt', gel / 40); } }, 600000);
  it('jeder Koerper hat eine eigene Nummer, auch nach Wiederverwendung', () => { const p = neu(), s = new Stadt(p, new Rng(3), ORT), a = s.horde.spawn(0, 0, 1), k = kennung(a); a.alive = false; a.dead = 10; expect(kennung(s.horde.spawn(0, 0, 1))).not.toBe(k); });
  it('Bewohner am Fenster ueberleben die Schichtgrenze und zaehlen nicht als Reste', () => {
    const p = neu(), s = new Stadt(p, new Rng(11), ORT), i = emptyInput(); let da = 0, blieb = 0; for (let t = 0; t < 60 * 150 && s.wave < 2; t++) { p.hp = 100; s.step(i, []); const w = s.horde.list.filter((u) => u.alive && u.wartet).length; da = Math.max(da, w); for (const u of s.horde.list) if (u.alive && !u.led && !u.wartet && t % 90 === 0) { u.alive = false; u.dead = 0; } if (s.pauseT > 0 && s.wave === 1) blieb = Math.max(blieb, w); } expect(da).toBeGreaterThan(0); expect(blieb).toBeGreaterThan(0); expect(s.wave).toBe(2);
  }, 60000);
});
