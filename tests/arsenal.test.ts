import { it, expect } from 'vitest';
import {
  arsenalStart,
  arsenalTick,
  treffer,
  durchschuss,
  auffuellen,
  type Eingabe,
  type Liste,
  type Modell,
  type Arsenal,
} from '../src/sim/arsenal';

function spiel(aktiv: Modell, init = arsenalStart()) {
  let s = init;
  function tick(t: number, keys: Partial<Eingabe> = {}, liste: Liste = {}) {
    while (s.tick < t - 1) {
      const step = arsenalTick(s, { tick: s.tick + 1, aktiv: s.aktiv });
      s = step.schuss ? treffer(step.zustand, {}).zustand : step.zustand;
    }
    const a = arsenalTick(s, { tick: t, aktiv, ...keys });
    const r = a.schuss ? treffer(a.zustand, liste) : null;
    s = r?.zustand ?? a.zustand;
    return { ...a, effekt: r?.effekt };
  }
  return {
    tick,
    get s() {
      return s;
    },
  };
}
const druck = { feuer: true };
const ziel = (id: number, meter = 1) => ({ id, meter, schaden: 100 });
const stempel = (id: number, meter = 1) => ({ strahlen: [[ziel(id, meter)]] });
it('Wende trennt beide Seiten, Drehung endet nach 17 Ticks', () => {
  const a = spiel('wende16');
  a.tick(0, druck);
  a.tick(1, { drehen: true });
  expect(a.tick(17, druck).schuss).toBeNull();
  a.tick(18);
  expect([a.s.seite, a.s.hinten, a.s.munition.wende16]).toEqual([1, 7, 8]);
  a.tick(19, druck);
  a.tick(28, druck);
  a.tick(29, { laden: true });
  a.tick(102);
  expect(a.s.munition.wende16).toBe(6);
  a.tick(103);
  expect([a.s.hinten, a.s.munition.wende16, a.s.reserve]).toEqual([7, 8, 62]);
  expect(a.tick(122, druck).schuss).toBeTruthy();
});
it('Wechsel vor und nach Einrasten verliert keine Munition, keine verspätete Drehung', () => {
  for (const t of [74, 76]) {
    const a = spiel('wende16');
    a.tick(0, druck);
    a.tick(1, { laden: true });
    a.tick(t, { aktiv: null });
    a.tick(200, { drehen: true });
    a.tick(206, { aktiv: null });
    a.tick(300);
    expect(a.s.seite).toBe(0);
    expect(a.s.reserve).toBe(t === 74 ? 64 : 63);
    expect(a.s.munition.wende16 + a.s.hinten + a.s.reserve).toBe(79);
  }
});
it('1000 Ticks aus Drehen, Abbruch, Schüssen und Laden erhalten den Bestand', () => {
  const a = spiel('wende16');
  let n = 80;
  for (let t = 0; t < 1000; t++) {
    const r = a.tick(t, {
      feuer: t % 9 === 0,
      drehen: t % 129 === 8,
      laden: t % 211 === 47,
      sprint: t % 307 === 2,
    });
    if (r.schuss) n--;
    expect(a.s.reserve + a.s.hinten + a.s.munition.wende16).toBe(n);
  }
});
it('Prüfzug schießt 0/4/8 und sperrt bis 28, Halten startet keine weitere Salve', () => {
  const a = spiel('pruef3'),
    zeiten = [];
  for (let t = 0; t <= 60; t++) if (a.tick(t, { feuer: t === 0 || t === 26 || t >= 28 }).schuss) zeiten.push(t);
  expect(zeiten).toEqual([0, 4, 8, 28, 32, 36]);
});
it('Teilmagazin, Sprint und Wechsel verhindern verwaiste Schüsse', () => {
  for (const abbruch of [{ sprint: true }, { aktiv: null }, { blockiert: true }, { laden: true }]) {
    const a = spiel('pruef3');
    a.tick(0, druck);
    a.tick(3, abbruch);
    a.tick(12);
    expect(a.s.munition.pruef3).toBe(23);
    expect(a.tick(19, druck).schuss).toBeNull();
  }
  const s = arsenalStart();
  s.munition.pruef3 = 2;
  const a = spiel('pruef3', s);
  a.tick(0, druck);
  a.tick(12);
  expect([a.s.salve, a.s.munition.pruef3]).toEqual([0, 0]);
});
it('Ufer braucht zwei Flanken, 6 Grad nur bei schnellem zweitem Abzug', () => {
  for (const t of [10, 11, 15, 16]) {
    const a = spiel('ufer2');
    a.tick(0, druck);
    expect(a.tick(1, druck).schuss).toBeNull();
    const r = a.tick(t, druck);
    if (t < 11) expect(r.schuss).toBeNull();
    else
      expect(r.schuss).toEqual({ art: 'feuer', modell: 'ufer2', faktor: 1, ...(t <= 15 ? { huefteGrad: 6 } : {}) });
    expect(a.tick(20, { laden: true }).anschlagLoesen).toBe(true);
  }
});
it('Zielreihenfolge ist räumlich, Doppelzonen, Wandgleichstand und Boss stoppen korrekt', () => {
  const spur = [ziel(3, 3), ziel(2, 2), ziel(1, 1), ziel(1, 1.3), ziel(4, 4), ziel(5, 5)];
  const r = durchschuss(spur, 4);
  expect(r.map((h) => h.wert)).toEqual([100, 75, 56.25, 42.1875]);
  expect(durchschuss([...spur].reverse(), 4)).toEqual(r);
  expect(durchschuss([...spur, { wand: true, meter: 3 }], 4)).toEqual(r.slice(0, 2));
  expect(durchschuss([...spur, { ...ziel(8, 1.4), boss: true }], 4)).toEqual([r[0], { id: 8, wert: 75 }]);
  for (const id of ['kammer5', 'grat1'] as const) {
    const a = spiel(id);
    expect(a.tick(0, druck, { strahlen: [spur] }).effekt?.direkt).toEqual(r.slice(0, id === 'kammer5' ? 2 : 4));
  }
});
it('Schwungrad halbiert ab Schuss neun, Bewegung und 18 Ticks Pause löschen den Bonus', () => {
  for (const pause of [false, true]) {
    const a = spiel('rad80');
    const factors = [];
    for (let i = 0; i < 45; i++) {
      const r = a.tick(i, druck);
      if (r.schuss?.art === 'feuer') factors.push(r.schuss.faktor);
    }
    expect(factors).toEqual([...Array(8).fill(1), 0.5]);
    expect(a.tick(pause ? 62 : 50, { feuer: true, bewegt: !pause }).schuss).toMatchObject({ faktor: 1 });
  }
});
it('Locher stoppt laufenden Schlag je Ziel, nach sechs Sekunden erneut', () => {
  const a = spiel('locher6');
  const hit = (t: number, id: number, schlaegt = true, boss = false) =>
    a.tick(t, druck, { strahlen: [[{ ...ziel(id), schlaegt, boss }]] }).effekt?.abbruch;
  expect(hit(0, 2, false)).toEqual([]);
  expect(hit(15, 2)).toEqual([2]);
  expect(hit(30, 3)).toEqual([3]);
  expect(hit(45, 4, true, true)).toEqual([]);
  expect(hit(374, 2)).toEqual([]);
  // Letzte Patrone in separater Probe genau auf der Sperrgrenze.
  const b = spiel('locher6');
  const l = { strahlen: [[{ ...ziel(2), schlaegt: true }]] };
  b.tick(0, druck, l);
  expect(b.tick(360, druck, l).effekt?.abbruch).toEqual([2]);
});
it('Schere prüft erst nach 57 Ticks das aktuelle Feld und trifft drei verschiedene Ziele', () => {
  const a = spiel('schere');
  expect(a.tick(0, druck).schuss).toBeNull();
  const z = (id: number, meter: number, grad = 0, sichtbar = true) => ({ id, meter, grad, sichtbar });
  const nah = [
    z(5, 0.1, 51),
    z(6, 0.2, 0, false),
    z(7, 1.61),
    z(4, 1.6),
    z(2, 1, -50),
    z(2, 1.1),
    z(1, 0.8),
    z(3, 1.6),
  ];
  expect(a.tick(57, {}, { nah }).effekt?.direkt).toEqual([1, 2, 3].map((id) => ({ id, wert: 85 })));
  a.tick(75, druck);
  a.tick(90, { aktiv: null });
  expect(a.tick(132, {}, { nah }).schuss).toBeNull();
});
it('Stempel haben Reichweite, Deckung, Bossausschluss und Wellenlimit', () => {
  const a = spiel('durch');
  a.tick(0, druck);
  a.tick(24, druck, stempel(1, 18.1));
  a.tick(48, druck, { strahlen: [[{ wand: true, meter: 1 }, ziel(1, 2)]] });
  a.tick(72, druck, { strahlen: [[{ ...ziel(1), boss: true }, ziel(2, 2)]] });
  expect(a.s.marke).toBeNull();
  a.tick(96, druck, stempel(1, 18));
  a.tick(120, druck, stempel(1));
  expect(a.s.marke).toEqual({ id: 1, bis: 396 });
  expect(a.tick(144, druck).schuss).toBeNull();
  a.tick(396, { welle: 2 });
  expect(a.s.marke).toBeNull();
  expect(a.s.munition.durch).toBe(6);
  expect(auffuellen(a.s, 'durch', 1)).toBe(a.s);
});
function paar() {
  const a = spiel('durch');
  a.tick(0, druck, stempel(1));
  a.tick(299, druck, stempel(2));
  return a;
}
it('Partnerwechsel, kein Überschreiben, Ende bei Tod oder nach 480 Ticks', () => {
  const a = paar();
  expect(a.tick(350, druck, stempel(3)).schuss).toBeNull();
  expect(a.s.munition.durch).toBe(4);
  a.tick(351, { aktiv: 'rad80' });
  expect(a.s.paar).toEqual({ a: 1, b: 2, bis: 779 });
  a.tick(779);
  expect(a.s.paar).toBeNull();
  const b = paar();
  b.tick(300, { tot: [1] });
  expect(b.s.paar).toBeNull();
});
it('Pro Garbe nur die Differenz, keine Kopien aus Schere und kein doppeltes Auswerten', () => {
  const a = paar();
  const l = { strahlen: [[ziel(1)], [ziel(2)], [ziel(2)]] };
  const out = a.tick(301, { aktiv: 'ufer2', feuer: true }, l);
  expect(out.effekt).toEqual({
    direkt: [
      { id: 1, wert: 100 },
      { id: 2, wert: 200 },
    ],
    kopie: [{ id: 1, wert: 100 }],
    abbruch: [],
  });
  expect(() => treffer(a.s, l)).toThrow();
  const s = a.s;
  const extern = a.tick(302, { aktiv: null, extern: true }, { direkt: [{ id: 1, wert: 30 }] });
  expect(extern.effekt?.kopie).toEqual([{ id: 2, wert: 30 }]);
  expect(s.tick).toBe(301);
  a.tick(303, { aktiv: 'schere', feuer: true });
  expect(
    a.tick(360, { aktiv: 'schere' }, { nah: [{ id: 1, meter: 1, grad: 0, sichtbar: true }] }).effekt?.kopie,
  ).toEqual([]);
});
it('Replay verändert weder Snapshot noch Eingabeliste', () => {
  const start: Arsenal = arsenalStart(),
    vorher = structuredClone(start);
  const a = arsenalTick(start, { tick: 0, aktiv: 'grat1', feuer: true });
  expect(() => arsenalTick(a.zustand, { tick: 1, aktiv: 'grat1' })).toThrow();
  expect(start).toEqual(vorher);
  const l = { strahlen: [[ziel(4, 3), ziel(2, 2)]] };
  expect(treffer(a.zustand, l)).toEqual(treffer(a.zustand, l));
  expect(l.strahlen[0]![0]!.id).toBe(4);
});
