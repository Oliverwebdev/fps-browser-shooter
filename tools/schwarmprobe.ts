/** Misst den Schwarm nach GPTs Vorgabe: gepaarte Seeds, gleiche Besetzung und gleiches Tempo. Aufruf: npx vitest run -c tools/schwarm.config.ts */
import { it } from 'vitest';
import { appendFileSync } from 'node:fs';
import { DT, Rng } from '../src/sim/core';
import { type SimEvent, Player, emptyInput } from '../src/sim/player';
import { Schleuse } from '../src/sim/schleuse';
import { FRIST } from '../src/sim/einsatz';
import { frei } from '../src/sim/beobachtung';
/** Laeuft eine feste Runde um die Spinde, schiesst nicht, wird nicht muede. Schaden wird gezaehlt, nicht angerechnet. */
type P = [number, number]; const R = { L: 1, R: 4.7 };
function partie(seed: number, modus: 'lernen' | 'zufall' | 'jagd', wechsel: boolean) {
  const p = new Player(['amts58'], new Rng(seed)); p.pos = { x: 2.7, y: 0, z: -3.2 }; p.prev = { ...p.pos }; const s = new Schleuse(p, new Rng(seed * 7 + 1)); s.modus = modus; s.pauseT = 0.1; const i = emptyInput(); let akte = '', start = 0, verworfen = '', kontakt = 0, flanke = 0, jaeger = 0, schaden = 0, spur: 'L' | 'R' = 'L', wp = 0, wave = 0, tW = 0; const boden: number[] = [];
  const runde = (a: 'L' | 'R'): P[] => { const b = a === 'L' ? 'R' : 'L'; return [[2.7, 3.2], [R[a], 3.4], [R[a], 8.8], [2.7, 8.8], [R[b], 8.8], [R[b], 3.4]]; };
  for (let k = 0; k < 60 * 400 && !s.over; k++) {
    const ziel = runde(spur)[wp]!, dx = ziel[0] - p.pos.x, dz = -ziel[1] - p.pos.z, d = Math.hypot(dx, dz); if (d < 0.35) wp = (wp + 1) % 6; const near = s.horde.list.some((u) => u.alive && !u.led && Math.hypot(u.pos.x - p.pos.x, u.pos.z - p.pos.z) < 6); i.yaw = Math.atan2(-dx, -dz); i.mz = near || d > 0.5 ? 1 : 0; i.sprint = false; const hp = p.hp, ev: SimEvent[] = [];
    for (const e of s.step(i, ev)) { if (e.type === 'akte') akte = s.akte!.plan.ziel; if (e.type === 'einsatz') { start++; if (wechsel) { spur = spur === 'L' ? 'R' : 'L'; } } if (e.type === 'verworfen') verworfen = e.grund ?? ''; }
    schaden += Math.max(0, hp - p.hp); p.hp = 100; if (s.einsatz) { flanke = Math.max(flanke, s.einsatz.log.flanke); jaeger = Math.max(jaeger, s.einsatz.log.jaeger); } if (s.wave !== wave) { wave = s.wave; tW = 0; if (wave > 3) break; } tW += DT; if (tW > (wave < 3 ? 75 : 60)) for (const u of s.horde.list) if (u.alive) u.damage(1e9, 'torso'); if (tW > (wave < 3 ? 75 : 60)) s.toSpawn = 0; if (wave === 3) { const n = s.horde.list.filter((u) => u.alive && !u.led && u.land <= 0).length; for (let q = 1; q < 4; q++) if (n >= q) boden[q] ??= tW; } if (wave === 3 && tW > 65) break;
    if (s.horde.list.some((u) => u.auftrag && Math.hypot(u.pos.x - p.pos.x, u.pos.z - p.pos.z) <= 1.5 && frei(u, p.pos, p.eye, s.shotWorld))) kontakt = 1;
  }
  return { akte, start, verworfen, flanke: Math.max(flanke, kontakt), jaeger, schaden, boden };
}
const aus = (t: string) => appendFileSync('tmp/schwarm.txt', t + '\n');
it('Schwarmprobe', () => { const N = +(process.env.N ?? 20); FRIST.s = +(process.env.FRIST ?? 15); for (const [name, m, w] of [['gelernt, gleiche Route', 'lernen', false], ['gelernt, Route gewechselt', 'lernen', true], ['Zufall, gleiche Route', 'zufall', false]] as const) { const r = Array.from({ length: N }, (_, i) => partie(i + 1, m, w)); const c = (f: (q: (typeof r)[number]) => boolean) => r.filter(f).length, Z = (k: 'akte' | 'verworfen') => JSON.stringify(r.reduce<Record<string, number>>((a, q) => { a[q[k] || '-'] = (a[q[k] || '-'] ?? 0) + 1; return a; }, {})); aus(`Frist ${FRIST.s} s, Laeufer am Boden nach (Median 1/2/3): ${[1, 2, 3].map((q) => r.map((x) => x.boden[q] ?? 99).sort((a, b) => a - b)[N >> 1]!.toFixed(1)).join(' / ')} s\n${name}: Akte ${c((q) => !!q.akte)}/${N}, Start ${c((q) => q.start > 0)}/${N}, Kontakt Flanke ${c((q) => q.flanke > 0)}, Schaden ${(r.reduce((a, q) => a + q.schaden, 0) / N).toFixed(0)}\n  Akten ${Z('akte')}\n  verworfen ${Z('verworfen')}`); } }, 600000);
