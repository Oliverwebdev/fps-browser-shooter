import { it, expect } from 'vitest';
import {
  dienstStart,
  dienstTick,
  type DienstTick,
  type Ereignis,
  type Recht,
  type Platz,
  type Tor,
} from '../src/sim/dienst';
import { arsenalStart, arsenalTick, auffuellen } from '../src/sim/arsenal';

function spiel(...rechte: Platz[]) {
  let s = dienstStart();
  function tick(ereignisse: Ereignis[] = [], e: Partial<DienstTick> = {}) {
    const r = dienstTick(s, { tick: s.tick + 1, ereignisse, ...e });
    s = r.zustand;
    return r.befehle;
  }
  function warte(n: number, e: Partial<DienstTick> = {}) {
    for (let i = 0; i < n; i++) tick([], e);
  }
  for (const name of rechte) tick([kauf(name)]);
  return {
    tick,
    warte,
    get s() {
      return s;
    },
  };
}
const kauf = (name: Recht) => ({ art: 'kauf' as const, name, marken: 3000, strom: true });
const abgeben = (name: Platz) => ({ art: 'abgeben' as const, name });
const m = { id: 1, stand: 0, max: 8, reserve: 3 };
const kopf = (id: number) => ({ id, kopf: true, tot: true });
const schuss = (...ids: number[]) => ({
  art: 'schuss' as const,
  magazin: m,
  letzterLaeufer: false,
  treffer: ids.map(kopf),
});
const welle = { art: 'welle' as const, nr: 2, magazine: [m] };
const uhr = (id: number, meter: number, wartend = 3) => ({ id, meter, wartend, bezirk: 'A', erlaubt: true });

it('vier Plätze plus Sprint, Strom, Preis und Bestätigung vor Abbuchung', () => {
  const a = spiel('wiedervorlage', 'nachschlag', 'anschluss');
  expect(a.tick([{ ...kauf('vorarbeiter'), strom: false }])).toEqual([]);
  expect(a.tick([{ ...kauf('vorarbeiter'), marken: 1399 }])).toEqual([]);
  expect(a.tick([kauf('vorarbeiter'), kauf('sprint')])).toHaveLength(1);
  expect(a.tick([kauf('sprint')])).toEqual([{ art: 'abbuchen', marken: 1500, name: 'sprint' }]);
  expect(a.tick([kauf('sprint')])).toEqual([]);
  expect(a.tick([kauf('nachschlag')])).toEqual([]);
  expect(a.tick([{ ...kauf('atemzulage'), ersetze: 'wiedervorlage' }])).toEqual([]);
  expect(a.tick([{ ...kauf('atemzulage'), ersetze: 'anschluss', bestaetigt: true }])).toEqual([]);
  expect(a.tick([{ ...kauf('atemzulage'), ersetze: 'wiedervorlage', bestaetigt: true }])).toHaveLength(1);
  expect(a.s.plaetze).toEqual(['nachschlag', 'anschluss', 'vorarbeiter', 'atemzulage']);
  expect(a.s.sprint).toBe(true);
});
it('Nachschlag merkt sich die Wende-Seite über eine Drehung und füllt nur fehlende Plätze', () => {
  const a = spiel('nachschlag');
  a.tick([{ ...schuss(2), letzterLaeufer: true }]);
  let s = { ...arsenalStart(), hinten: 4 };
  s.munition.wende16 = 2;
  for (let tick = 0; tick <= 17; tick++) s = arsenalTick(s, { tick, aktiv: 'wende16', drehen: tick === 0 }).zustand;
  const befehle = a.tick([
    {
      ...welle,
      magazine: [
        { ...m, seite: 1, stand: 4 },
        { ...m, seite: 0, stand: 2 },
      ],
    },
  ]);
  expect(befehle).toEqual([{ art: 'laden', id: 1, seite: 0, patronen: 6, ausReserve: false }]);
  for (const b of befehle) if (b.art === 'laden') s = auffuellen(s, 'wende16', b.patronen, b.seite);
  expect([s.munition.wende16, s.hinten, s.reserve]).toEqual([4, 8, 64]);
  expect(a.tick([welle])).toEqual([]);
});
it('Nachschlag scheitert an Fehlschuss, Kopie, Boss, falschem Magazin oder Restbestand', () => {
  for (const e of [
    schuss(),
    { ...schuss(), treffer: [{ ...kopf(1), kopie: true }] },
    { ...schuss(), treffer: [{ ...kopf(1), boss: true }] },
    { ...schuss(1), magazin: null },
    { ...schuss(1), magazin: { ...m, stand: 1 } },
    { ...schuss(1), magazin: { ...m, id: 5 } },
  ]) {
    const a = spiel('nachschlag');
    a.tick([{ ...e, letzterLaeufer: true }]);
    expect(a.tick([welle])).toEqual([]);
  }
});
it('Vorarbeiter wählt nur eine zulässige Nachbaruhr, Rückkauf setzt das Limit nicht zurück', () => {
  const a = spiel('vorarbeiter');
  const e = {
    art: 'gegenzeichnung' as const,
    id: 1,
    bezirk: 'A',
    uhren: [uhr(1, 0), { ...uhr(8, 1), bezirk: 'B' }, { ...uhr(2, 2), erlaubt: false }, uhr(4, 18), uhr(3, 18)],
  };
  expect(a.tick([e])).toEqual([{ art: 'gegenzeichnen', id: 3, lohn: 0 }]);
  a.tick([abgeben('vorarbeiter')]);
  a.tick([kauf('vorarbeiter'), { art: 'wiederbelebt' }]);
  expect(a.tick([e])).toEqual([]);
  expect(a.tick([welle, e])).toHaveLength(1);
  const b = spiel('vorarbeiter');
  expect(b.tick([{ ...e, uhren: [uhr(3, 18.001)] }])).toEqual([]);
  expect(b.tick([e])).toEqual([]);
});
it('Anschluss braucht eine echte Durchquerung in maximal sechs Sekunden, je Wagen und Welle', () => {
  const rein = { art: 'schwelle' as const, wagen: 1, seite: 0 as const, hinein: true, holster: m };
  const raus = { ...rein, seite: 1 as const, hinein: false };
  const a = spiel('anschluss');
  expect(a.tick([rein, { ...raus, seite: 0 }])).toEqual([]);
  a.tick([rein]);
  a.warte(360);
  expect(a.tick([raus])).toEqual([]);
  a.tick([rein]);
  a.warte(359);
  expect(a.tick([raus])).toEqual([{ art: 'laden', id: 1, seite: 0, patronen: 3, ausReserve: true }]);
  expect(a.tick([rein, raus])).toEqual([]);
  expect(
    a.tick([
      { ...rein, wagen: 2 },
      { ...raus, wagen: 2 },
    ]),
  ).toHaveLength(1);
  expect(a.tick([welle, rein, raus])).toHaveLength(1);
});
it('Badaufsicht braucht 60 Ticks, hält drei Marken und verliert sie bei Tod und Ablauf', () => {
  const a = spiel('badaufsicht');
  const ruhe = { still: true, anschlag: true };
  const hit = (id: number) => ({ ...schuss(), treffer: [{ ...kopf(id), tot: false }] });
  a.warte(58, ruhe);
  a.tick([hit(1)], ruhe);
  expect(a.s.marken).toHaveLength(0);
  a.tick([hit(1), hit(2), hit(3), hit(4)], ruhe);
  expect(a.s.marken.map((k) => k.id)).toEqual([2, 3, 4]);
  a.tick([hit(5), { art: 'tod', id: 3 }]);
  expect(a.s.marken.map((k) => k.id)).toEqual([2, 4]);
  a.warte(298);
  expect(a.s.marken).toHaveLength(2);
  a.tick();
  expect(a.s.marken).toEqual([]);
});
const tor: Tor = { id: 3, frei: true, gekauft: true, teamAbstand: 3, pflicht: false, takt: false, umweg: true };
const tuer = { art: 'tuer' as const, tor };
it('Schlüsselgewalt prüft jede Sicherung, Wegverlust löst sofort neutral auf', () => {
  const a = spiel('schluesselgewalt');
  for (const q of [
    { frei: false },
    { gekauft: false },
    { pflicht: true },
    { takt: true },
    { teamAbstand: 2.99 },
    { umweg: false },
  ])
    expect(a.tick([{ ...tuer, tor: { ...tor, ...q } }])).toEqual([]);
  expect(a.tick([tuer])).toEqual([{ art: 'sperren', id: 3, bis: a.s.tick + 240 }]);
  expect(a.tick([{ art: 'wegverlust', id: 3 }])).toEqual([{ art: 'oeffnen', id: 3, neutral: true }]);
  expect(a.tick([{ art: 'wiederbelebt' }, tuer])).toEqual([]);
  expect(a.tick([welle, tuer])).toHaveLength(1);
  a.warte(239);
  expect(a.tick()).toEqual([{ art: 'oeffnen', id: 3, neutral: false }]);
});
it('Tausch einer laufenden Sperre öffnet die Tür, kein zweiter Einsatz durch Rückkauf', () => {
  const a = spiel('schluesselgewalt');
  a.tick([tuer]);
  expect(a.tick([abgeben('schluesselgewalt')])).toEqual([{ art: 'oeffnen', id: 3, neutral: false }]);
  a.tick([kauf('schluesselgewalt')]);
  expect(a.tick([tuer])).toEqual([]);
});
it('Atemzulage begrenzt Stoß an Wänden, ignoriert Boss und doppelte Ziele', () => {
  const a = spiel('atemzulage');
  const z = { id: 1, grad: 40, platz: 0.25, meter: 1, sichtbar: true };
  const h = {
    art: 'hieb' as const,
    ziele: [
      z,
      z,
      { ...z, id: 2, meter: 2, platz: 5 },
      { ...z, id: 3, boss: true },
      { ...z, id: 4, grad: -41 },
      { ...z, id: 5, sichtbar: false },
      { ...z, id: 6 },
      { ...z, id: 7, meter: 3 },
    ],
  };
  a.warte(119, { sprintMeter: 0.1 });
  a.tick([schuss()], { sprintMeter: 0.05 });
  expect(a.tick([h])).toEqual([]);
  a.warte(120, { sprintMeter: 0.1 });
  expect(a.tick([h])).toEqual([
    { art: 'stoss', id: 1, meter: 0.25 },
    { art: 'stoss', id: 6, meter: 0.25 },
    { art: 'stoss', id: 2, meter: 1.5 },
  ]);
  expect(a.tick([h])).toEqual([]);
  a.warte(120, { sprintMeter: 0.1 });
  a.tick([{ ...h, ziele: [] }]);
  expect(a.tick([h])).toEqual([]);
  a.warte(120, { sprintMeter: 0.1 });
  a.warte(179);
  expect(a.tick([h])).toEqual([]);
});
it('Wiedervorlage ignoriert Doppelzählung und Kopien, voller Wechsel verbraucht die Patrone', () => {
  const a = spiel('wiedervorlage');
  a.tick([schuss(1, 1, 2), { ...schuss(), treffer: [{ ...kopf(3), kopie: true }] }]);
  expect(a.s.patrone).toBe(false);
  a.warte(359);
  a.tick([schuss(4)]);
  expect(a.s.patrone).toBe(true);
  expect(a.tick([{ art: 'wechsel', gezogen: { ...m, stand: 8 } }])).toEqual([]);
  expect(a.s.patrone).toBe(false);
  a.tick([schuss(5, 6, 7)]);
  expect(a.tick([{ art: 'wechsel', gezogen: m }])).toEqual([
    { art: 'laden', id: 1, seite: 0, patronen: 1, ausReserve: false },
  ]);
  a.tick([schuss(8, 9)]);
  a.warte(360);
  a.tick([schuss(10)]);
  expect(a.s.patrone).toBe(false);
});
it('Wetterdienst zeigt die nächsten zwei belegten Uhren exakt 4 s, danach 12 s Pause', () => {
  const a = spiel('wetterdienst');
  const e = { still: true, uhren: [uhr(4, 0, 0), uhr(3, 3), uhr(1, 1), uhr(2, 2, 5)] };
  a.warte(119, e);
  expect(a.s.anzeige).toEqual([]);
  a.tick([], e);
  expect(a.s.anzeige.map((z) => [z.id, z.zahl])).toEqual([
    [1, 3],
    [2, 5],
  ]);
  a.warte(239, e);
  expect(a.s.anzeige).toHaveLength(2);
  a.tick([], e);
  expect(a.s.anzeige).toHaveLength(0);
  a.tick([abgeben('wetterdienst')]);
  a.tick([kauf('wetterdienst')]);
  a.warte(717, e);
  expect(a.s.anzeige).toHaveLength(0);
  a.tick([], e);
  expect(a.s.anzeige).toHaveLength(2);
});
it('Zustand und Sensorlisten bleiben beim Replay unverändert', () => {
  const a = spiel('vorarbeiter');
  const s = a.s,
    vor = structuredClone(s);
  const e: DienstTick = {
    tick: s.tick + 1,
    ereignisse: [{ art: 'gegenzeichnung', id: 1, bezirk: 'A', uhren: [uhr(3, 2), uhr(2, 2)] }],
  };
  const kopie = structuredClone(e);
  expect(dienstTick(s, e)).toEqual(dienstTick(s, e));
  expect(s).toEqual(vor);
  expect(e).toEqual(kopie);
});
it('Auch ein geladener Hieb ins Leere ersetzt genau einmal den normalen Schaden', () => {
  const a = spiel('atemzulage');
  a.warte(120, { sprintMeter: 0.1 });
  const ereignisse: Ereignis[] = [{ art: 'hieb', ziele: [] }];
  const r = dienstTick(a.s, { tick: a.s.tick + 1, ereignisse });
  expect(r.ersetztHieb).toBe(true);
  expect(dienstTick(r.zustand, { tick: r.zustand.tick + 1, ereignisse }).ersetztHieb).toBe(false);
});
