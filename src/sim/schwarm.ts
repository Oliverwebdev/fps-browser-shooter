/**
 * Ein Schwarm pro Partie, 60 Hz. Pro Tick alle Ereignisse gemeinsam übergeben.
 * Leere Ticks dürfen entfallen (tickgenaue Relaisanzeige braucht leere Aufrufe).
 * Keine Spielobjekte, keine Uhrzeit, kein Verbrauch des Spawn-Zufalls.
 * Zeuge = eindeutige ID dieser Inkarnation, bei Pooling neu vergeben.
 */
type Ort = { spieler: number; knoten: string };
type Zeuge = Ort & { zeuge: number };
export type Taktik = 'vorbesetzung' | 'gegenlauf' | 'abloesung' | 'hoerposten';
export type Gewohnheit = 'weg' | 'aufenthalt' | 'nachladen';
export type Option = {
  taktik: Taktik; knoten: string; ausgang?: string;
  // Nur begehbare Alternativen melden. Ziel ist der feste Kartenpunkt für diesen Plan.
  ziel: string;
};
export type Ereignis =
  // Pro Zeuge und Tick nur bei freier Sicht senden. Ausgang nur beim Durchqueren.
  // Aufenthalt nur innerhalb der beobachteten Standzone, nicht an jeder Gabelung.
  | (Zeuge & { art: 'sicht'; meter: number; winkelGrad: number; ausgang?: string; standzone?: boolean })
  // Beobachtetes Entfernen von einer Gabelung/Standzone, keine Positionsabfrage.
  | (Ort & { art: 'abstand'; meter: number })
  // Tatsächlich hörbarer Nachladeklick, kürzester freier Schallweg.
  | (Zeuge & { art: 'nachladen'; schallweg: number })
  | { art: 'tod'; zeuge: number }
  | { art: 'welle'; nr: number; budget: number; boss?: boolean; optionen: readonly Option[] }
  // Einmalig alle zugeteilten, gelandeten gewöhnlichen Läufer bei offenem Weg melden.
  | { art: 'start'; laeufer: readonly number[] }
  | { art: 'sperre' } // Weg geschlossen, ohne Wertung abbrechen
  | { art: 'kontakt'; zeuge: number; spieler: number; meter: number; freieSicht: boolean }
  | { art: 'ausstieg'; zeuge: number }; // z.B. Treffer oder Nahkampf

export type Akte = Readonly<Ort & {
  art: Gewohnheit; ausgang?: string; anzahl: number; gesamt: number;
  zuletzt: number; welle: number; kraefte: number;
}>;
export type Plan = Readonly<{
  akte: Akte; taktik: Taktik; ziel: string; dauerTicks: number;
  // Wartezeit bei Vorbesetzung/Hörposten, Dauer des Lärms bei Ablösung.
  signalTicks: number; erfolge: number; versuche: number;
}>;
export type Entscheidung = Readonly<{ akte: Akte; plan: Plan }>;
export type Meldung = Readonly<Ort & { art: Gewohnheit; ausgang?: string; tick: number }>;
type Probe = { daten: Meldung; zeugen: Set<number> };
type Reihe = { welle: number; daten: Meldung[] };
type Bilanz = { folge: boolean[]; bis: number };
type Einsatz = { plan: Plan; aktiv?: Set<number>; ende: number };
const HZ = 60;
const regeln = {
  vorbesetzung: ['weg', 2, 6], gegenlauf: ['weg', 3, 0],
  abloesung: ['aufenthalt', 3, 2], hoerposten: ['nachladen', 1, 6],
} as const;
const key = (...teile: (string | number | undefined)[]) => JSON.stringify(teile);
const ort = (o: Ort) => key(o.spieler, o.knoten);
const vergleich = (a: string, b: string) => a < b ? -1 : a > b ? 1 : 0;
const planKey = (p: Plan) => key(p.taktik, p.akte.knoten, p.akte.ausgang, p.ziel);
function los(seed: number, s: string) {
  let n = 2166136261 ^ seed;
  for (let i = 0; i < s.length; i++) n = Math.imul(n ^ s.charCodeAt(i), 16777619);
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  return (n ^ (n >>> 15)) >>> 0;
}

/** Rein lesender Vergleich. Zuerst Beobachtungshäufigkeit, dann Aktualität.
 * Innerhalb derselben Gewohnheit zählt die geglättete Quote der letzten vier Einsätze. */
export function vergleiche(a: Plan, b: Plan, seed: number): number {
  const ka = key(a.akte.spieler, a.akte.art, a.akte.knoten, a.akte.ausgang);
  const kb = key(b.akte.spieler, b.akte.art, b.akte.knoten, b.akte.ausgang);
  return b.akte.anzahl - a.akte.anzahl || b.akte.zuletzt - a.akte.zuletzt ||
    vergleich(ka, kb) ||
    (b.erfolge + 1) * (a.versuche + 2) - (a.erfolge + 1) * (b.versuche + 2) ||
    a.versuche - b.versuche || los(seed, planKey(a)) - los(seed, planKey(b)) ||
    vergleich(planKey(a), planKey(b));
}

export class Schwarm {
  private zeit = -1;
  private welle = 0;
  private tote = new Set<number>();
  private blick = new Map<string, { seit: number; stand: number }>();
  private sperren = new Map<string, { tick: number; entfernt: boolean }>();
  private offen: Probe[] = [];
  private reihen = new Map<string, Reihe>();
  private bilanzen = new Map<string, Bilanz>();
  private einsatz: Einsatz | null = null;
  private neu: Meldung[] = [];

  constructor(private readonly seed: number) {}
  /** Genau einmal pro übermittelter Beobachtung, einschließlich des Fälligkeitsticks. */
  get relais(): readonly Meldung[] { return this.neu; }
  /** Nur laufende Zuteilungen. Der Aufrufer steuert Animation und Wege. */
  get aktiv(): readonly number[] { return [...(this.einsatz?.aktiv ?? [])]; }

  /** Rückgabe nur bei Wellenwechsel. Null heißt kein neuer Auftrag. */
  step(tick: number, events: readonly Ereignis[]): Entscheidung | null {
    if (!Number.isSafeInteger(tick) || tick <= this.zeit) throw Error('Ein Paket pro Tick in aufsteigender Folge');
    const wellen = events.filter(e => e.art === 'welle');
    const w = wellen[0];
    if (wellen.length > 1 || (w && (w.nr !== this.welle + 1 || !Number.isSafeInteger(w.budget) || w.budget < 0)))
      throw Error('Wellen ab 1 lückenlos und mit gültigem Budget melden');
    if (!this.welle && !w) throw Error('Erstes Paket braucht Welle 1');
    this.neu = [];
    // Ein Tod exakt bei +60 kommt nach dem Relais. Noch offene Meldungen
    // überstehen den Wellenwechsel, verändern aber keinen festgelegten Plan.
    while (this.offen.length && this.offen[0]!.daten.tick <= tick) {
      const { daten, zeugen } = this.offen.shift()!;
      if (!zeugen.size) continue;
      const k = key(ort(daten), daten.art);
      const r = this.reihen.get(k) ?? { welle: 0, daten: [] };
      r.welle = this.welle;
      r.daten.push(daten);
      if (r.daten.length > 6) r.daten.shift();
      this.reihen.set(k, r);
      this.neu.push(daten);
    }
    const tot = new Set(events.filter(e => e.art === 'tod').map(e => e.zeuge));
    for (const id of tot) this.tote.add(id);
    if (tot.size) for (const p of this.offen) for (const id of tot) p.zeugen.delete(id);
    if (this.einsatz?.aktiv && this.einsatz.ende <= tick) this.werte(false);
    if (events.some(e => e.art === 'sperre')) this.einsatz = null;
    if (this.einsatz) {
      const start = events.find(e => e.art === 'start');
      const auftrag = this.einsatz;
      if (start && !auftrag.aktiv && !w) {
        const ids = new Set(start.laeufer);
        if (ids.size === auftrag.plan.akte.kraefte && ![...ids].some(id => this.tote.has(id))) {
          auftrag.aktiv = ids;
          auftrag.ende = tick + auftrag.plan.dauerTicks;
        }
      }
      const team = auftrag.aktiv;
      if (team) {
        for (const id of tot) team.delete(id);
        // Nahkontakt im selben Tick wie der Ausstieg zählt vor dem Loslösen.
        if (events.some(e => e.art === 'kontakt' && e.freieSicht && e.meter >= 0 && e.meter <= 1.5 &&
            e.spieler === auftrag.plan.akte.spieler && team.has(e.zeuge))) this.werte(true);
        else {
          for (const e of events) if (e.art === 'ausstieg') team.delete(e.zeuge);
          if (!team.size || w) this.werte(false);
        }
      }
    }
    let entscheidung: Entscheidung | null = null;
    if (w) {
      this.welle = w.nr;
      this.einsatz = null;
      for (const [k, r] of this.reihen) if (w.nr - r.welle > 3) {
        this.reihen.delete(k);
        this.sperren.delete(k);
      }
      if (w.nr >= 3 && !(w.boss ?? w.nr % 8 === 0)) {
        const plan = this.waehle(w.optionen, Math.min(3, Math.floor(w.budget / 3)));
        if (plan) {
          this.einsatz = { plan, ende: 0 };
          entscheidung = Object.freeze({ akte: plan.akte, plan });
        }
      }
    }
    this.beobachte(tick, events);
    this.zeit = tick;
    return entscheidung;
  }

  private beobachte(tick: number, events: readonly Ereignis[]) {
    const jetzt: typeof this.blick = new Map();
    const proben = new Map<string, Probe>();
    for (const e of events) if (e.art === 'abstand' && e.meter >= 4) {
      for (const art of ['weg', 'aufenthalt']) {
        const s = this.sperren.get(key(ort(e), art));
        if (s) s.entfernt = true;
      }
    }
    const merke = (e: Zeuge, art: Gewohnheit, ausgang?: string) => {
      const k = key(ort(e), art);
      const s = this.sperren.get(k);
      if (art !== 'nachladen' && s && (!s.entfernt || tick - s.tick < 5 * HZ)) return;
      const daten = Object.freeze({ spieler: e.spieler, knoten: e.knoten, art, ausgang, tick: tick + HZ });
      const p = proben.get(k) ?? { daten, zeugen: new Set<number>() };
      if (p.daten.ausgang !== ausgang) throw Error('Widersprüchliche Ausgänge im selben Tick');
      p.zeugen.add(e.zeuge);
      proben.set(k, p);
    };
    for (const e of events) {
      if ((e.art !== 'sicht' && e.art !== 'nachladen') || this.tote.has(e.zeuge)) continue;
      if (e.art === 'nachladen') {
        if (e.schallweg >= 0 && e.schallweg <= 7) merke(e, 'nachladen');
        continue;
      }
      if (!(e.meter >= 0 && e.meter <= 12 && Math.abs(e.winkelGrad) <= 70)) continue;
      const k = key(ort(e), e.zeuge);
      const prev = tick === this.zeit + 1 ? this.blick.get(k) : undefined;
      const seit = prev?.seit ?? tick;
      const stand = e.standzone ? (prev?.stand ?? 0) + 1 : 0;
      jetzt.set(k, { seit, stand });
      if (e.ausgang && tick - seit + 1 >= 24) merke(e, 'weg', e.ausgang);
      if (stand >= 5 * HZ) merke(e, 'aufenthalt');
    }
    this.blick = jetzt;
    for (const k of [...proben.keys()].sort()) {
      const p = proben.get(k)!;
      if (p.daten.art !== 'nachladen') this.sperren.set(k, { tick, entfernt: false });
      this.offen.push(p);
    }
  }

  private werte(ok: boolean) {
    const a = this.einsatz!;
    const k = planKey(a.plan);
    const b = this.bilanzen.get(k) ?? { folge: [], bis: 0 };
    b.folge.push(ok);
    if (b.folge.length > 4) b.folge.shift();
    if (!ok && b.folge.at(-2) === false) b.bis = a.plan.akte.welle + 2;
    this.bilanzen.set(k, b);
    this.einsatz = null;
  }

  private waehle(optionen: readonly Option[], limit: number): Plan | null {
    const liste: Plan[] = [];
    for (const r of this.reihen.values()) {
      const letzte = r.daten.at(-1)!;
      for (const o of optionen) {
        const [art, kraefte, sek] = regeln[o.taktik];
        if (kraefte > limit || art !== letzte.art || o.knoten !== letzte.knoten) continue;
        if (art === 'weg' ? !o.ausgang : o.ausgang !== undefined) continue;
        const passend = r.daten.filter(d => d.ausgang === o.ausgang);
        if (r.daten.length < 3 || passend.length * 3 < r.daten.length * 2) continue;
        const akte: Akte = Object.freeze({ art, spieler: letzte.spieler, knoten: o.knoten,
          ausgang: o.ausgang, anzahl: passend.length, gesamt: r.daten.length,
          zuletzt: passend.at(-1)!.tick, welle: this.welle, kraefte });
        const basis = { akte, taktik: o.taktik, ziel: o.ziel, dauerTicks: 12 * HZ, signalTicks: sek * HZ };
        const b = this.bilanzen.get(planKey({ ...basis, erfolge: 0, versuche: 0 }));
        if (b && b.bis >= this.welle) continue;
        const folge = b?.folge ?? [];
        liste.push(Object.freeze({ ...basis, erfolge: folge.filter(Boolean).length, versuche: folge.length }));
      }
    }
    return liste.sort((a, b) => vergleiche(a, b, this.seed ^ this.welle))[0] ?? null;
  }
}
