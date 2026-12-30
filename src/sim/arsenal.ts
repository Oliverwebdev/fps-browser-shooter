/**
 * Isolierter Regelsatz für 60 Hz. Pro Spieler eine Akte. Ein Aufruf pro
 * Simulationstick, danach treffer() für den ausgegebenen Auftrag, auch bei
 * Fehlschuss. Erst alle Schäden anwenden, Tote beim nächsten Tick melden.
 * Ziel-IDs bezeichnen ein Leben (inklusive Generation). Alle Zeiten in Ticks.
 * Beim Anschluss entscheidet nur dieses Modul über Kadenz und Magazine
 * der Sonderwaffen. Vor dem Schuss blockiert nur echte Unverfügbarkeit,
 * nicht die laufende interne Salve oder Wende-Aktion. Faktor multipliziert
 * den Streuradius, huefteGrad ersetzt ihn nur außerhalb des Anschlags.
 * Keine Spielobjekte im Zustand, gleiche Eingabe erlaubt Replay und Rollback.
 */
export const magazin = {
  wende16: 8,
  pruef3: 24,
  ufer2: 2,
  kammer5: 5,
  grat1: 1,
  rad80: 80,
  locher6: 6,
  schere: 0,
  durch: 6,
} as const;
export type Modell = keyof typeof magazin;
export type Ziel = { id: number; meter: number; boss?: boolean; schlaegt?: boolean };
export type Strahl = Ziel | { wand: true; meter: number }; // auch Glas
export type Bogen = Ziel & { grad: number; sichtbar: boolean };
export type Schaden = { id: number; wert: number };
export type Ergebnis = { direkt: Schaden[]; kopie: Schaden[]; abbruch: number[] };
export type Auftrag =
  | { art: 'feuer'; modell: Exclude<Modell, 'schere' | 'durch'>; faktor: number; huefteGrad?: number }
  | { art: 'schneiden' | 'stempel' }
  | { art: 'extern' }; // regulärer Schuss einer Bestandswaffe
export interface Arsenal {
  tick: number;
  welle: number;
  aktiv: Modell | null;
  gedrueckt: boolean;
  // Die zweite Wende-Seite liegt in hinten. Beim Drehen die Werte tauschen.
  munition: Record<Modell, number>;
  hinten: number;
  seite: 0 | 1;
  reserve: number;
  aktion: null | { art: 'drehen' | 'schere'; bis: number } | { art: 'laden'; bis: number; einsetzen: number };
  frei: Partial<Record<Modell, number>>;
  salve: number;
  stand: number;
  letzterMG: number;
  letzterLauf: number;
  sperren: ReadonlyMap<number, number>;
  marke: null | { id: number; bis: number };
  paar: null | { a: number; b: number; bis: number };
  auftrag: Auftrag | null;
}
export function arsenalStart(): Arsenal {
  return {
    tick: -1,
    welle: 1,
    aktiv: null,
    gedrueckt: false,
    munition: { ...magazin },
    hinten: 8,
    seite: 0,
    reserve: 64,
    aktion: null,
    frei: {},
    salve: 0,
    stand: 0,
    letzterMG: -100,
    letzterLauf: -100,
    sperren: new Map(),
    marke: null,
    paar: null,
    auftrag: null,
  };
}
export interface Eingabe {
  tick: number;
  aktiv: Modell | null; // null für Bestandswaffe oder leere Hand
  feuer?: boolean; // gehalten, alle weiteren Tasten sind Flanken
  drehen?: boolean;
  laden?: boolean; // Wende verwaltet den ganzen Ladevorgang, sonst extern
  sprint?: boolean;
  bewegt?: boolean;
  blockiert?: boolean; // Ziehen, Betäubung, Tod, externer Ladevorgang
  welle?: number;
  tot?: readonly number[];
  extern?: boolean; // einmal je direktem Kugelschuss, niemals für Kopien
}
export type Schritt = { zustand: Arsenal; schuss: Auftrag | null; anschlagLoesen: boolean };

/** Aktive Seite auffüllen, z.B. durch Dienst-Ereignis. Normales Nachladen
 * außer Wende erledigt der Aufrufer zum Einsetzzeitpunkt. */
export function auffuellen(s: Arsenal, w: Modell, anzahl: number, seite?: 0 | 1): Arsenal {
  if (w === 'durch' || w === 'schere' || !Number.isSafeInteger(anzahl) || anzahl <= 0) return s;
  if (w === 'wende16' && seite !== undefined && seite !== s.seite)
    return { ...s, hinten: Math.min(8, s.hinten + anzahl) };
  return { ...s, munition: { ...s.munition, [w]: Math.min(magazin[w], s.munition[w] + anzahl) } };
}
const takt: Record<Modell, number> = {
  wende16: 3600 / 510,
  pruef3: 4,
  ufer2: 11,
  kammer5: 44,
  grat1: 60,
  rad80: 3600 / 660,
  locher6: 15,
  schere: 75,
  durch: 24,
};
export function arsenalTick(alt: Arsenal, e: Eingabe): Schritt {
  const t = e.tick,
    w = e.aktiv;
  if (t !== alt.tick + 1 || !Number.isSafeInteger(t)) throw Error('Fortlaufende Ticks ab 0 erforderlich');
  if (alt.auftrag) throw Error('Trefferliste fehlt');
  const s: Arsenal = { ...alt, tick: t, aktiv: w, gedrueckt: !!e.feuer };
  const ende = (schuss: Auftrag | null = null): Schritt => {
    s.auftrag = schuss;
    return { zustand: s, schuss, anschlagLoesen: w === 'ufer2' && !!e.laden };
  };
  if (e.welle !== undefined && e.welle !== s.welle) {
    if (!Number.isSafeInteger(e.welle) || e.welle < s.welle) throw Error('Ungültige Welle');
    s.welle = e.welle;
    s.munition = { ...s.munition, durch: 6 };
  }
  const tot = new Set(e.tot);
  if (s.marke && (t >= s.marke.bis || tot.has(s.marke.id))) s.marke = null;
  if (s.paar && (t >= s.paar.bis || tot.has(s.paar.a) || tot.has(s.paar.b))) s.paar = null;
  if (s.sperren.size) s.sperren = new Map([...s.sperren].filter(([id, bis]) => bis > t && !tot.has(id)));
  const wechsel = w !== alt.aktiv;
  if (wechsel || e.sprint || e.blockiert || (e.laden && w !== 'wende16')) {
    if (s.salve > 0) s.frei = { ...s.frei, pruef3: (s.frei.pruef3 ?? t) - 4 + 20 };
    s.salve = 0;
    s.aktion = null;
    s.stand = 0;
    s.letzterLauf = -100;
  }
  if (e.sprint || e.blockiert) return ende();
  if (!w) return ende(e.extern ? { art: 'extern' } : null);
  if (e.laden && w !== 'wende16') return ende();
  if (e.bewegt || t - s.letzterMG >= 18) s.stand = 0;
  const a = s.aktion;
  if (a) {
    if (a.art === 'laden' && a.einsetzen === t) {
      const n = Math.min(8 - s.munition.wende16, s.reserve);
      s.reserve -= n;
      s.munition = { ...s.munition, wende16: s.munition.wende16 + n };
    }
    if (t < a.bis) return ende();
    s.aktion = null;
    if (a.art === 'schere') return ende({ art: 'schneiden' });
    if (a.art === 'drehen') {
      const neu = s.hinten;
      s.hinten = s.munition.wende16;
      s.munition = { ...s.munition, wende16: neu };
      s.seite = s.seite === 0 ? 1 : 0;
    }
  }
  if (w === 'wende16') {
    if (e.drehen) {
      s.aktion = { art: 'drehen', bis: t + 17 };
      return ende();
    }
    if (e.laden && s.reserve > 0 && s.munition.wende16 < 8) {
      s.aktion = { art: 'laden', einsetzen: t + 74, bis: t + (s.munition.wende16 ? 93 : 111) };
      return ende();
    }
  }
  const frei = s.frei[w] ?? t;
  const druck = e.feuer && (!alt.gedrueckt || w === 'rad80');
  if (frei > t + 1e-8 || (!druck && !s.salve)) return ende();
  if (w === 'schere') {
    s.aktion = { art: 'schere', bis: t + 57 };
    s.frei = { ...s.frei, schere: t + takt.schere };
    return ende();
  }
  if (!s.munition[w] || (w === 'durch' && s.paar)) {
    s.salve = 0;
    return ende();
  }
  s.munition = { ...s.munition, [w]: s.munition[w] - 1 };
  // Restbruchteile beim Dauerfeuer erhalten, keine Gutschrift nach einer Pause.
  s.frei = { ...s.frei, [w]: (frei > t - 1 ? frei : t) + takt[w] };
  if (w === 'durch') return ende({ art: 'stempel' });
  if (w === 'pruef3') {
    s.salve = s.salve ? s.salve - 1 : Math.min(2, s.munition.pruef3);
    if (!s.salve) s.frei.pruef3 = t + 20;
  }
  const schuss: Auftrag = { art: 'feuer', modell: w, faktor: 1 };
  if (w === 'ufer2') {
    if (t - s.letzterLauf <= 15) schuss.huefteGrad = 6;
    s.letzterLauf = t;
  }
  if (w === 'rad80') {
    if (s.stand >= 8) schuss.faktor = 0.5;
    if (!e.bewegt) s.stand = Math.min(8, s.stand + 1);
    s.letzterMG = t;
  }
  return ende(schuss);
}

function sortiere(a: { meter: number }, b: { meter: number }) {
  return a.meter - b.meter;
}
function gueltig(z: { meter: number }) {
  return Number.isFinite(z.meter) && z.meter >= 0;
}
export function bogen<T extends Bogen>(liste: readonly T[], weite: number, halbwinkel: number, ohneBoss = false) {
  const ids = new Set<number>();
  const auswahl: T[] = [];
  for (const z of liste
    .filter(
      (z) =>
        gueltig(z) && z.sichtbar && z.meter <= weite && Math.abs(z.grad) <= halbwinkel && !(ohneBoss && z.boss),
    )
    .sort((a, b) => sortiere(a, b) || a.id - b.id)) {
    if (ids.has(z.id)) continue;
    ids.add(z.id);
    auswahl.push(z);
    if (auswahl.length === 3) break;
  }
  return auswahl;
}
/** Eine Flugbahn. Schaden nach Entfernung und Zone vor Durchschussfaktor.
 * Bei gleicher Entfernung gewinnt Deckung, dann Boss, dann kleinere ID. */
export type Spur = Strahl & { schaden?: number };
export function durchschuss(liste: readonly Spur[], max: 1 | 2 | 4): Schaden[] {
  const aus: Schaden[] = [];
  const wand = Math.min(Infinity, ...liste.filter((z) => gueltig(z) && 'wand' in z).map((z) => z.meter));
  const ziele = liste.filter(
    (z): z is Ziel & { schaden?: number } => gueltig(z) && !('wand' in z) && z.meter < wand,
  );
  ziele.sort(
    (a, b) =>
      sortiere(a, b) || Number(!!b.boss) - Number(!!a.boss) || a.id - b.id || (b.schaden ?? 0) - (a.schaden ?? 0),
  );
  for (const z of ziele) {
    if (aus.some((k) => k.id === z.id)) continue;
    aus.push({ id: z.id, wert: (z.schaden ?? 0) * 0.75 ** aus.length });
    if (z.boss || aus.length === max) break;
  }
  return aus;
}
export interface Liste {
  // Jede Flugbahn enthält die möglichen Schnittpunkte einschließlich Deckung.
  strahlen?: readonly (readonly Spur[])[];
  nah?: readonly Bogen[];
  // Für bereits ausgewertete Bestandswaffen: nur die direkten Schäden pro Schuss.
  direkt?: readonly Schaden[];
}
export function treffer(alt: Arsenal, l: Liste): { zustand: Arsenal; effekt: Ergebnis } {
  const a = alt.auftrag;
  if (!a) throw Error('Kein offener Schuss');
  const s: Arsenal = { ...alt, auftrag: null };
  const effekt: Ergebnis = { direkt: [], kopie: [], abbruch: [] };
  const aus = { zustand: s, effekt };
  const strahlen = l.strahlen ?? [];
  if (a.art === 'schneiden') {
    effekt.direkt = bogen(l.nah ?? [], 1.6, 50).map((z) => ({ id: z.id, wert: 85 }));
    return aus;
  }
  if (a.art === 'stempel') {
    const spur = strahlen[0] ?? [];
    const z = durchschuss(spur, 1)[0];
    if (!z || !spur.some((k) => !('wand' in k) && k.id === z.id && gueltig(k) && k.meter <= 18 && !k.boss))
      return aus;
    if (!s.marke) s.marke = { id: z.id, bis: s.tick + 300 };
    else if (s.marke.id !== z.id) {
      s.paar = { a: s.marke.id, b: z.id, bis: s.tick + 480 };
      s.marke = null;
    }
    return aus;
  }
  const summe = new Map<number, number>();
  const add = ({ id, wert }: Schaden) => {
    if (wert > 0 && Number.isFinite(wert)) summe.set(id, (summe.get(id) ?? 0) + wert);
  };
  if (a.art === 'extern') (l.direkt ?? []).forEach(add);
  else if (a.art === 'feuer') {
    const max = a.modell === 'grat1' ? 4 : a.modell === 'kammer5' ? 2 : 1;
    for (const spur of strahlen.slice(0, a.modell === 'ufer2' ? 12 : 1)) durchschuss(spur, max).forEach(add);
    if (a.modell === 'locher6')
      for (const id of summe.keys()) {
        if (
          !s.sperren.has(id) &&
          strahlen[0]?.some((z) => !('wand' in z) && z.id === id && z.schlaegt && !z.boss)
        ) {
          effekt.abbruch.push(id);
          s.sperren = new Map(s.sperren).set(id, s.tick + 360);
        }
      }
  }
  effekt.direkt = Array.from(summe, ([id, wert]) => ({ id, wert })).sort((x, y) => x.id - y.id);
  // Erst nach Auswertung beider Partner entfernen. Kopien sind reine HP-Deltas.
  if (s.paar) {
    const { a, b } = s.paar;
    const delta = (summe.get(a) ?? 0) - (summe.get(b) ?? 0);
    if (delta) effekt.kopie.push({ id: delta > 0 ? b : a, wert: Math.abs(delta) });
  }
  return aus;
}
