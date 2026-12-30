import { describe, expect, it } from 'vitest';
import { Schwarm, vergleiche, type Ereignis, type Option, type Plan } from '../src/sim/schwarm';

const nord: Option = { taktik: 'vorbesetzung', knoten: 'BC', ausgang: 'C', ziel: 'Mangel' };
const sued: Option = { taktik: 'vorbesetzung', knoten: 'BC', ausgang: 'B', ziel: 'Theke' };
const gegen: Option = { ...nord, taktik: 'gegenlauf', ziel: 'AB' };
const ab: Option = { taktik: 'abloesung', knoten: 'BC', ziel: 'Gelaender' };
const horch: Option = { taktik: 'hoerposten', knoten: 'BC', ziel: 'Wagen' };
const alle = [nord, sued, gegen, ab, horch];
const w = (nr: number, optionen: Option[] = alle, budget = 12): Ereignis =>
  ({ art: 'welle', nr, budget, optionen });
const sicht = (zeuge = 7, spieler = 1): Extract<Ereignis, {art: 'sicht'}> =>
  ({ art: 'sicht', knoten: 'BC', spieler, zeuge, meter: 12, winkelGrad: -70 });
const klick = (zeuge = 7, spieler = 1, schallweg = 7): Ereignis =>
  ({ art: 'nachladen', zeuge, spieler, knoten: 'BC', schallweg });
const weg = (meter = 4): Ereignis => ({ art: 'abstand', spieler: 1, knoten: 'BC', meter });
const tod = (zeuge: number): Ereignis => ({ art: 'tod', zeuge });
const start = (laeufer = [11]): Ereignis => ({ art: 'start', laeufer });
const kontakt = (zeuge = 11, spieler = 1, meter = 1.5, freieSicht = true): Ereignis =>
  ({ art: 'kontakt', zeuge, spieler, meter, freieSicht });
function neu(seed = 41) {
  const s = new Schwarm(seed);
  expect(s.step(0, [w(1)])).toBeNull();
  return s;
}
function gang(s: Schwarm, ende: number, ausgang = 'C', zeugen = [7], dauer = 24) {
  for (let t = ende - dauer + 1; t <= ende; t++)
    s.step(t, zeugen.map(z => ({ ...sicht(z), ausgang: t === ende ? ausgang : undefined })));
}
function route(wege: string[], seed = 41) {
  const s = neu(seed);
  wege.forEach((a, i) => {
    const t = 30 + i * 320;
    if (i) s.step(t - 25, [weg()]);
    gang(s, t, a);
  });
  return s;
}
function laden() {
  const s = neu();
  for (const t of [10, 180, 350]) s.step(t, [klick(), klick(8)]);
  expect(s.step(450, [w(2)])).toBeNull();
  return s;
}

describe('Das Relais', () => {
  it('24 lückenlose Sichtticks am Rand des Kegels, keine Addition über Zeugen', () => {
    for (const problem of ['kurz', 'wechsel', 'pause', 'weit', 'winkel', 'ok']) {
      const s = neu();
      for (let i = 1; i <= 24; i++) {
        if (problem === 'kurz' && i === 1 || problem === 'pause' && i === 5) continue;
        const e = sicht(problem === 'wechsel' && i <= 10 ? 2 : 1);
        if (i === 8 && problem === 'weit') e.meter = 12.01;
        if (i === 8 && problem === 'winkel') e.winkelGrad = 71;
        if (i === 24) e.ausgang = 'C';
        s.step(i, [e]);
      }
      s.step(84, []);
      expect(s.relais, problem).toHaveLength(problem === 'ok' ? 1 : 0);
    }
  });
  it('entfällt nur beim Tod des letzten Zeugen vor dem Kontakt', () => {
    for (const letzter of [89, 90]) {
      const s = neu();
      gang(s, 30, 'C', [11, 12, 12]);
      s.step(31, [tod(11)]);
      s.step(letzter, [tod(12)]);
      if (letzter === 89) s.step(90, []);
      expect(s.relais).toHaveLength(letzter === 89 ? 0 : 1);
      s.step(91, []);
      expect(s.relais).toHaveLength(0);
    }
  });
  it('eine tote ID kann weder melden noch einen Auftrag übernehmen', () => {
    const s = laden();
    s.step(451, [tod(11)]);
    s.step(452, [klick(11)]);
    gang(s, 480, 'C', [11]);
    expect(s.step(540, [w(3)])?.akte.anzahl).toBe(3);
    expect(s.relais).toHaveLength(0);
    s.step(541, [start()]);
    expect(s.aktiv).toEqual([]);
  });
  it('Sperre benötigt 4 m UND 5 s', () => {
    for (const [dist, dt, n] of [[4, 299, 0], [3.99, 300, 0], [4, 300, 1]] as const) {
      const s = neu();
      gang(s, 30);
      s.step(100, [weg(dist)]);
      gang(s, 30 + dt);
      s.step(90 + dt, []);
      expect(s.relais).toHaveLength(n);
    }
  });
  it('ein Besuch liefert auch nach 12 s nur eine Meldung, drei Besuche geben Ablösung', () => {
    const s = neu();
    let n = 0;
    for (let t = 1; t <= 1600; t++) {
      const verlassen = t === 721 || t === 1121;
      s.step(t, verlassen ? [weg()] : [{ ...sicht(), standzone: true }]);
      n += s.relais.length;
      if (t === 359) expect(n).toBe(0);
      if (t === 720) expect(n).toBe(1);
    }
    expect(n).toBe(3);
    s.step(1700, [w(2)]);
    expect(s.step(1800, [w(3)])?.plan).toMatchObject({ taktik: 'abloesung', signalTicks: 120 });
  });
  it('getrennte Akten, nur hörbare Klicks, derselbe Klick zählt einmal', () => {
    const s = neu();
    for (const t of [1, 150]) s.step(t, [klick(), klick(8), klick(7, 2)]);
    s.step(300, [klick(8, 1, 7.01), klick(7, 2), tod(7)]);
    s.step(400, [w(2)]);
    expect(s.step(500, [w(3)])).toBeNull();
    s.step(600, [klick(9, 2)]);
    const d = s.step(660, [w(4)]);
    expect(d?.akte).toMatchObject({ spieler: 2, anzahl: 3, gesamt: 3, zuletzt: 660 });
    expect(d?.plan.akte).toBe(d?.akte);
    expect(Object.isFrozen(d?.akte)).toBe(true);
  });
});

describe('Gewohnheit und Auswahl', () => {
  it('keine Vorhersage bei Gleichstand oder nur zwei Meldungen', () => {
    for (const wege of ['CC', 'CCBB', 'CCCBB']) {
      const s = route([...wege]);
      s.step(2200, [w(2)]);
      expect(s.step(2300, [w(3)])).toBeNull();
    }
  });
  it('bewusste Scheinwege ändern die nächste Akte, niemals den laufenden Plan', () => {
    const s = route(['C', 'C', 'B']);
    s.step(800, [w(2)]);
    const alt = s.step(900, [w(3, [sued, nord])])!;
    for (let i = 0; i < 4; i++) {
      s.step(950 + i * 320, [weg()]);
      gang(s, 1000 + i * 320, 'B');
    }
    expect(alt.akte).toMatchObject({ anzahl: 2, gesamt: 3, ausgang: 'C' });
    const neu = s.step(2100, [w(4)])!;
    expect(neu.akte).toMatchObject({ anzahl: 5, gesamt: 6, ausgang: 'B' });
    expect(neu.plan.ziel).toBe('Theke');
  });
  it('höchstens ein Drittel des Budgets, keine unzulässigen Routen', () => {
    for (const [budget, opts, soll] of [[5, [nord], null], [6, [gegen, nord], 'vorbesetzung'],
      [9, [gegen], 'gegenlauf'], [24, [sued], null]] as [number, Option[], string | null][]) {
      const s = route([...'CCC']);
      s.step(800, [w(2)]);
      expect(s.step(900, [w(3, opts, budget)])?.plan.taktik ?? null).toBe(soll);
    }
  });
  it('frühestens Welle 3, keine Bosswelle, nach drei ganzen ruhigen Wellen vergessen', () => {
    const s = laden();
    expect(s.step(500, [w(3)])).not.toBeNull();
    expect(s.step(600, [w(4)])).not.toBeNull();
    expect(s.step(700, [w(5)])).toBeNull();
    for (const t of [800, 900, 1000]) s.step(t, [klick()]);
    s.step(1100, [w(6)]);
    expect(s.step(1200, [w(7)])).not.toBeNull();
    expect(s.step(1300, [w(8)])).toBeNull();
  });
  it('jüngste gleich häufige Meldung gewinnt, abgelehnte Zeugen ändern nichts', () => {
    const s = laden();
    for (const t of [501, 601, 701]) s.step(t, [klick(8, 2), klick(7, 1, 8)]);
    expect(s.step(800, [w(3)])?.akte.spieler).toBe(2);
  });
  it('100 Seeds liefern unabhängig von Optionsreihenfolge dieselben Pläne', () => {
    const winners = new Set<string>();
    for (let seed = 0; seed < 100; seed++) {
      const run = (opts: Option[]) => {
        const s = route(['C', 'C', 'C'], seed);
        s.step(800, [w(2)]);
        return s.step(900, [w(3, opts)])!;
      };
      const a = run([nord, gegen]);
      expect(run([gegen, nord])).toEqual(a);
      winners.add(a.plan.taktik);
    }
    expect(winners.size).toBe(2);
  });
});

describe('Planvergleich und Rückmeldung', () => {
  it('Quote, dann weniger Versuche, bei gleichem Plan exakt null', () => {
    const a = laden().step(500, [w(3)])!.plan;
    const variant = (erfolge: number, versuche: number): Plan => ({ ...a, erfolge, versuche });
    expect(vergleiche(a, a, 1)).toBe(0);
    expect(vergleiche(a, variant(1, 2), 1)).toBeLessThan(0);
    expect(vergleiche(a, variant(1, 1), 1)).toBeGreaterThan(0);
  });
  it('nur zugeteilte Körper und Sichtkontakt zum richtigen Spieler zählen', () => {
    const s = laden();
    s.step(500, [w(3)]);
    s.step(501, [start([1, 2])]);
    expect(s.aktiv).toEqual([]);
    s.step(502, [start()]);
    const misses = [kontakt(12), kontakt(11, 2), kontakt(11, 1, 1.51), kontakt(11, 1, 1, false)];
    misses.forEach((e, i) => s.step(503 + i, [e]));
    expect(s.aktiv).toEqual([11]);
    s.step(507, [kontakt()]);
    expect(s.step(600, [w(4)])?.plan).toMatchObject({ versuche: 1, erfolge: 1 });
  });
  it('blockierte und nie gestartete Pläne bleiben neutral', () => {
    const s = laden();
    s.step(500, [w(3)]);
    s.step(510, [start()]);
    s.step(520, [{ art: 'sperre' }]);
    expect(s.step(600, [w(4)])?.plan.versuche).toBe(0);
    for (const t of [610, 710, 810]) s.step(t, [klick()]);
    expect(s.step(900, [w(5)])?.plan.versuche).toBe(0);
  });
  it('12 s Grenze, Tod und zwei Wellen Pause', () => {
    const s = laden();
    s.step(500, [w(3)]);
    s.step(501, [start()]);
    s.step(1221, [kontakt()]);
    expect(s.step(1300, [w(4)])?.plan).toMatchObject({ versuche: 1, erfolge: 0 });
    s.step(1301, [start()]);
    s.step(1302, [tod(11)]);
    for (const t of [1400, 1500, 1600]) s.step(t, [klick()]);
    expect(s.step(1700, [w(5)])).toBeNull();
    expect(s.step(1800, [w(6)])).toBeNull();
    expect(s.step(1900, [w(7)])?.plan.versuche).toBe(2);
  });
  it('vier jüngste Ergebnisse, bei Fehlschlag gewinnt der alternative Laufweg', () => {
    const s = route(['C', 'C', 'C']);
    s.step(800, [w(2)]);
    s.step(900, [w(3, [nord])]);
    s.step(901, [start([10, 11])]);
    s.step(910, [tod(10), { art: 'ausstieg', zeuge: 11 }]);
    expect(s.step(1000, [w(4)])?.plan.taktik).toBe('gegenlauf');
    const t = laden();
    for (let i = 0; i < 5; i++) {
      const tick = 500 + i * 200;
      t.step(tick, [w(i + 3)]);
      t.step(tick + 1, [start([20 + i])]);
      t.step(tick + 2, [i ? kontakt(20 + i) : tod(20), klick()]);
    }
    t.step(1500, [w(8)]);
    expect(t.step(1600, [w(9)])?.plan).toMatchObject({ versuche: 4, erfolge: 4 });
  });
});
