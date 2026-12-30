import { mkdirSync, writeFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { Rng, v3 } from '../src/sim/core';
import { Player, emptyInput } from '../src/sim/player';
import { Schleuse } from '../src/sim/schleuse';

type Ziel = 'N' | 'S';
type Ruf = Ziel | 'still';

// Flucht aus D, volle Gesundheit, kein Schießen. Je 50 Ausgänge A/B.
// Pro Seed identische Startaufstellung für beide Ziele und alle drei Eingaben.
// Welle 6, vier bis acht Läufer plus je zwei Wartende an offenen Ausgaben.
function flucht(seed: number, ziel: Ziel, ruf: Ruf) {
  const ost = seed % 2 === 0;
  const x = (w: number) => ost ? 20 - w : w;
  const p = new Player(['amts58'], new Rng(seed));
  p.pos = v3(10, 0, -6);
  p.prev = { ...p.pos };
  const s = new Schleuse(p, new Rng(seed * 7 + 1));
  s.south = s.north = s.power = true;
  s.clock = ost ? 13.5 : 29.5;
  s.wave = 6;
  s.pauseT = s.toSpawn = 0;
  const rng = new Rng(seed * 7919);
  for (let j = 0; j < 4 + seed % 5; j++) {
    const y = j % 2 ? 8.5 : 3.5;
    s.horde.spawn(x(1.2 + Math.floor(j / 2) + rng.range(-0.2, 0.2)),
      -y + rng.range(-0.4, 0.4), s.speed, s.runnerHp);
  }
  for (const l of s.lanes.filter(l => l.def.side === (ost ? 'O' : 'W'))) {
    l.state = 'offen';
    l.open = 1;
    s.enter(l, s.speed, s.runnerHp);
    s.enter(l, s.speed, s.runnerHp);
  }
  // Einmalig Kollisionen des Startzustands aufbauen.
  Object.assign(s, { dirty: true });
  const gate = s.gates[ost ? 1 : 0]!;
  let gong = 0;
  for (let k = 0; gate.solid && k < 240; k++) {
    const i = emptyInput();
    i.use = k === 0 && ruf !== 'still';
    i.yaw = ruf === 'S' ? Math.PI : 0;
    for (const e of s.step(i, [])) if (e.type === 'gong') gong = e.n!;
  }
  expect(gate.solid).toBe(false);
  expect(gong).toBe(ruf === 'still' ? 0 : (ost ? 3 : 1) + Number(ruf === 'N'));
  const y = ziel === 'N' ? 11 : 1;
  const route = [[x(5), 6], [x(5), y], [x(7), y]];
  let j = 0;
  for (let tick = 1; tick <= 360 && !s.over; tick++) {
    const [tx, ty] = route[j]!;
    const dx = tx! - p.pos.x, dz = -ty! - p.pos.z;
    if (Math.hypot(dx, dz) < 0.2 && j < 2) j++;
    s.step({ ...emptyInput(), yaw: Math.atan2(-dx, -dz), mz: 1, sprint: true }, []);
    // Ganzer Spielerkörper hinter dem Eingang des richtigen Gangs.
    if (!s.over && x(p.pos.x) >= 6.35 && Math.abs(p.pos.z + y) <= 0.65)
      return { ok: 1, hp: p.hp, tick };
  }
  return { ok: 0, hp: p.hp, tick: 360 };
}

it('Sammelaufruf: 100 gepaarte Starts je Ziel, 6 s ab Torfreigabe', () => {
  for (const ziel of ['N', 'S'] as const) {
    const result = (['still', 'N', 'S'] as const).map(ruf => {
      const runs = Array.from({ length: 100 }, (_, k) => flucht(1000 + k, ziel, ruf));
      const wins = runs.reduce((a, r) => a + r.ok, 0);
      return { ziel, ruf, wins, hp: runs.reduce((a, r) => a + r.hp, 0) / 100,
        sekunden: runs.reduce((a, r) => a + r.tick, 0) / 6000 };
    });
    console.table(result);
    mkdirSync('tmp', { recursive: true });
    writeFileSync('tmp/ruf-' + ziel + '.json', JSON.stringify(result, null, 2));
    const [still, nord, sued] = result.map(r => r.wins);
    const [passend, anders] = ziel === 'N' ? [sued!, nord!] : [nord!, sued!];
    console.log({ ziel, punkte: passend - still!, bestanden: passend - still! >= 15 && passend > anders });
    if (process.env.RUF_ABNAHME) {
      expect.soft(passend - still!, ziel).toBeGreaterThanOrEqual(15);
      expect.soft(passend, ziel).toBeGreaterThan(anders);
    }
  }
}, 180000);
