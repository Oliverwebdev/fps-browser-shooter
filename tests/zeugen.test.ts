import { expect, it } from 'vitest';
import { Rng, v3 } from '../src/sim/core';
import { Player } from '../src/sim/player';
import { FlowField, Horde } from '../src/sim/horde';
import { Gedaechtnis } from '../src/sim/gedaechtnis';

function meldungen(vorher: boolean, nachher: boolean) {
  const feld = new FlowField([], 0, 0, 20, 20);
  const u = new Horde(feld, new Rng(1)).spawn(5, 9, 1);
  const p = new Player(['amts58'], new Rng(2));
  const g = new Gedaechtnis(3);
  const welt: Parameters<typeof g.schritt>[1] = [];
  for (const [x, sieht] of [[4, vorher], [6, nachher]] as const) {
    p.pos = v3(x, 0, 3);
    feld.update(x, 3);
    u.yaw = sieht ? 0 : Math.PI;
    for (let i = 0; i < 36; i++) g.schritt(feld, welt, p, [u], false, [], () => false);
  }
  return g.zahl.sicht;
}

it('nur wer beide Seiten des Ortswechsels sieht, kennt den Weg', () => {
  expect(meldungen(true, true)).toBe(1);
  expect(meldungen(true, false)).toBe(0);
  expect(meldungen(false, true)).toBe(0);
});
