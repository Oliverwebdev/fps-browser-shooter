/** Ein Zustand pro Person. Chronologisch bestätigte Ereignisse, keine Weltabfragen.
 * Ladebefehle vor dem nächsten Ereignis auf die Waffeninstanz anwenden.
 * Gegenzeichnung nur nach regulärem Erfolg melden. Der zweite Hebel
 * verbraucht sein Limit ohne neue Gegenzeichnung. Stöße ersetzen die
 * normale Schadenswirkung, auch ein leerer geladener Hieb verbraucht sie.
 * Kopien aus dem Durchschlag niemals als direkte Treffer melden. */
import { bogen, type Bogen } from './arsenal';

export const preise = {
  nachschlag: 1100,
  vorarbeiter: 1400,
  anschluss: 1250,
  badaufsicht: 1500,
  schluesselgewalt: 1600,
  atemzulage: 1700,
  wiedervorlage: 1900,
  wetterdienst: 1350,
  sprint: 1500,
} as const;
/** Besprochen am 31.12.: vier Plaetze, die Sprintgenehmigung zaehlt extra. */
export const PLAETZE = 4;
export type Recht = keyof typeof preise;
export type Platz = Exclude<Recht, 'sprint'>;
// ID der konkreten Waffe, bei Neukauf neu vergeben. Für Schere und Stempel null.
export type Magazin = { id: number; seite?: 0 | 1; stand: number; max: number; reserve: number };
export type Uhr = { id: number; meter: number; bezirk: string; wartend: number; erlaubt: boolean };
export type Tor = {
  id: number;
  gekauft: boolean;
  frei: boolean;
  umweg: boolean;
  pflicht: boolean;
  takt: boolean;
  teamAbstand: number;
};
export type Ereignis =
  | { art: 'kauf'; name: Recht; marken: number; strom: boolean; ersetze?: Platz; bestaetigt?: boolean }
  | { art: 'abgeben'; name: Platz }
  | { art: 'welle'; nr: number; magazine: readonly Magazin[] }
  | { art: 'wiederbelebt' }
  | { art: 'gegenzeichnung'; id: number; bezirk: string; uhren: readonly Uhr[] }
  | { art: 'schwelle'; wagen: number; seite: 0 | 1; hinein: boolean; holster: Magazin | null }
  | { art: 'tuer'; tor: Tor } // Benutzen direkt nach Durchqueren
  | { art: 'wegverlust'; id: number }
  | { art: 'hieb'; ziele: readonly (Bogen & { platz: number })[] }
  | { art: 'wechsel'; gezogen: Magazin | null }
  | { art: 'tod'; id: number }
  | {
      art: 'schuss';
      magazin: Magazin | null;
      letzterLaeufer: boolean; // Magazinstand NACH Schuss, letzterLaeufer nur bei direktem Abschuss des letzten Läufers der Welle
      treffer: readonly { id: number; kopf: boolean; tot: boolean; boss?: boolean; kopie?: boolean }[];
    };
export type Befehl =
  | { art: 'abbuchen'; marken: number; name: Recht }
  | { art: 'laden'; id: number; seite: 0 | 1; patronen: number; ausReserve: boolean }
  | { art: 'gegenzeichnen'; id: number; lohn: 0 }
  | { art: 'sperren'; id: number; bis: number }
  | { art: 'oeffnen'; id: number; neutral: boolean }
  | { art: 'stoss'; id: number; meter: number };
export type Dienst = {
  tick: number;
  welle: number;
  plaetze: readonly Platz[];
  sprint: boolean;
  bonus: { id: number; seite: 0 | 1 } | null;
  vorarbeiter: boolean;
  fahrten: readonly number[];
  einstieg: { wagen: number; seite: 0 | 1; tick: number } | null;
  gezielt: number;
  marken: readonly { id: number; bis: number }[];
  benutzt: boolean;
  zu: { id: number; bis: number } | null;
  lauf: number;
  geladenBis: number;
  koepfe: readonly number[];
  patrone: boolean;
  still: number;
  wetterAb: number;
  anzeige: readonly { id: number; zahl: number; bis: number }[];
};
export function dienstStart(): Dienst {
  return {
    tick: -1,
    welle: 1,
    plaetze: [],
    sprint: false,
    bonus: null,
    vorarbeiter: false,
    fahrten: [],
    einstieg: null,
    gezielt: 0,
    marken: [],
    benutzt: false,
    zu: null,
    lauf: 0,
    geladenBis: 0,
    koepfe: [],
    patrone: false,
    still: 0,
    wetterAb: 0,
    anzeige: [],
  };
}
export interface DienstTick {
  tick: number;
  still?: boolean;
  anschlag?: boolean;
  sprintMeter?: number; // tatsächlich zurückgelegte Sprintstrecke dieses Ticks
  uhren?: readonly Uhr[];
  ereignisse?: readonly Ereignis[]; // Wellenbeginn zuerst, je Schuss genau ein Eintrag
}

function nah(uhren: readonly Uhr[]) {
  return uhren
    .filter((u) => Number.isFinite(u.meter) && u.meter >= 0)
    .sort((a, b) => a.meter - b.meter || a.id - b.id);
}
export function dienstTick(
  alt: Dienst,
  e: DienstTick,
): { zustand: Dienst; befehle: Befehl[]; ersetztHieb: boolean } {
  const t = e.tick;
  if (!Number.isSafeInteger(t) || t !== alt.tick + 1) throw Error('Fortlaufende Ticks ab 0 erforderlich');
  const s: Dienst = { ...alt, tick: t },
    befehle: Befehl[] = [];
  const hat = (p: Platz) => s.plaetze.includes(p);
  const auf = (neutral: boolean) => {
    if (s.zu) befehle.push({ art: 'oeffnen', id: s.zu.id, neutral });
    s.zu = null;
  };
  const laden = (m: Magazin, limit: number, ausReserve = false) => {
    const patronen = Math.min(m.max - m.stand, limit, ausReserve ? m.reserve : Infinity);
    if (patronen > 0) befehle.push({ art: 'laden', id: m.id, seite: m.seite ?? 0, patronen, ausReserve });
  };
  const vergessen = (p: Platz) => {
    switch (p) {
      case 'nachschlag':
        s.bonus = null;
        break;
      case 'anschluss':
        s.einstieg = null;
        break;
      case 'badaufsicht':
        s.marken = [];
        s.gezielt = 0;
        break;
      case 'schluesselgewalt':
        auf(false);
        break;
      case 'atemzulage':
        s.lauf = 0;
        s.geladenBis = 0;
        break;
      case 'wiedervorlage':
        s.koepfe = [];
        s.patrone = false;
        break;
      case 'wetterdienst':
        s.still = 0;
        s.anzeige = [];
        break;
    }
  };
  if (s.zu && t >= s.zu.bis) auf(false);
  if (s.einstieg && t - s.einstieg.tick > 360) s.einstieg = null;
  s.marken = s.marken.filter((m) => m.bis > t);
  s.anzeige = s.anzeige.filter((m) => m.bis > t);
  s.koepfe = s.koepfe.filter((k) => t - k <= 360);
  const still = e.still && !(Number(e.sprintMeter) > 0);
  s.gezielt = hat('badaufsicht') && still && e.anschlag ? Math.min(60, s.gezielt + 1) : 0;
  s.still = hat('wetterdienst') && still ? Math.min(120, s.still + 1) : 0;
  if (s.still >= 120 && t >= s.wetterAb) {
    const l = nah(e.uhren ?? [])
      .filter((u) => u.wartend > 0)
      .slice(0, 2);
    if (l.length) {
      s.anzeige = l.map((u) => ({ id: u.id, zahl: u.wartend, bis: t + 240 }));
      s.wetterAb = t + 240 + 720;
    }
  }
  if (hat('atemzulage') && t >= s.geladenBis) {
    const d = e.sprintMeter ?? 0;
    s.lauf = d > 0 && Number.isFinite(d) ? s.lauf + d : 0;
    if (s.lauf >= 12 - 1e-8) {
      s.lauf = 0;
      s.geladenBis = t + 180;
    }
  }
  let gekauft = false,
    ersetztHieb = false;
  for (const a of e.ereignisse ?? []) {
    switch (a.art) {
      case 'kauf': {
        // Maximal eine Transaktion je Tick. Wellenlimits und Abklingzeiten
        // hängen am Spieler und überleben den Tausch.
        const preis = preise[a.name];
        if (gekauft || !a.strom || !Number.isSafeInteger(a.marken) || a.marken < preis) break;
        if (a.name === 'sprint') {
          if (s.sprint) break;
          s.sprint = true;
        } else {
          if (hat(a.name)) break;
          if (s.plaetze.length === PLAETZE) {
            if (!a.bestaetigt || !a.ersetze || !hat(a.ersetze)) break;
            vergessen(a.ersetze);
            // Reihenfolge = Kaufreihenfolge, vorn steht die aelteste
            s.plaetze = [...s.plaetze.filter((p) => p !== a.ersetze), a.name];
          } else s.plaetze = [...s.plaetze, a.name];
        }
        gekauft = true;
        befehle.push({ art: 'abbuchen', marken: preis, name: a.name });
        break;
      }
      case 'abgeben':
        if (hat(a.name)) {
          vergessen(a.name);
          s.plaetze = s.plaetze.filter((p) => p !== a.name);
        }
        break;
      case 'welle': {
        if (!Number.isSafeInteger(a.nr) || a.nr <= s.welle) break;
        const bonus = s.bonus;
        if (bonus && a.nr === s.welle + 1) {
          const m = a.magazine.find((m) => m.id === bonus.id && (m.seite ?? 0) === bonus.seite);
          if (m) laden(m, m.max);
        }
        s.bonus = null;
        s.vorarbeiter = false;
        s.fahrten = [];
        s.benutzt = false;
        s.welle = a.nr;
        break;
      }
      case 'wiederbelebt':
        s.lauf = s.geladenBis = s.still = s.gezielt = 0;
        s.einstieg = null;
        break;
      case 'gegenzeichnung': {
        if (!hat('vorarbeiter') || s.vorarbeiter) break;
        s.vorarbeiter = true;
        const u = nah(a.uhren).find((u) => u.id !== a.id && u.bezirk === a.bezirk && u.erlaubt && u.meter <= 18);
        if (u) befehle.push({ art: 'gegenzeichnen', id: u.id, lohn: 0 });
        break;
      }
      case 'schwelle': {
        if (!hat('anschluss') || s.fahrten.includes(a.wagen)) break;
        if (a.hinein) {
          s.einstieg = { wagen: a.wagen, seite: a.seite, tick: t };
          break;
        }
        const start = s.einstieg;
        s.einstieg = null;
        if (start && start.wagen === a.wagen && start.seite !== a.seite && a.holster) {
          laden(a.holster, a.holster.max, true);
          s.fahrten = [...s.fahrten, a.wagen];
        }
        break;
      }
      case 'tuer': {
        const q = a.tor;
        if (
          !hat('schluesselgewalt') ||
          s.benutzt ||
          s.zu ||
          !q.gekauft ||
          !q.frei ||
          !q.umweg ||
          q.pflicht ||
          q.takt ||
          !(q.teamAbstand >= 3)
        )
          break;
        s.zu = { id: q.id, bis: t + 240 };
        s.benutzt = true;
        befehle.push({ art: 'sperren', ...s.zu });
        break;
      }
      case 'wegverlust':
        if (s.zu?.id === a.id) auf(true);
        break;
      case 'hieb':
        if (t < s.geladenBis) {
          ersetztHieb = true;
          s.geladenBis = 0;
          for (const z of bogen(a.ziele, 2, 40, true)) {
            const platz = z.platz;
            if (platz > 0) befehle.push({ art: 'stoss', id: z.id, meter: Math.min(1.5, platz) });
          }
        }
        break;
      case 'wechsel':
        if (s.patrone) {
          if (a.gezogen) laden(a.gezogen, 1);
          s.patrone = false;
        }
        break;
      case 'tod':
        s.marken = s.marken.filter((m) => m.id !== a.id);
        break;
      case 'schuss': {
        s.lauf = 0;
        const direkt = a.treffer.filter((z) => !z.kopie);
        if (
          hat('nachschlag') &&
          a.magazin?.stand === 0 &&
          a.letzterLaeufer &&
          direkt.some((z) => z.tot && !z.boss) &&
          !s.bonus
        )
          s.bonus = { id: a.magazin.id, seite: a.magazin.seite ?? 0 };
        const gesehen = new Set<number>();
        for (const z of direkt) {
          if (gesehen.has(z.id)) continue;
          gesehen.add(z.id);
          if (z.tot || s.gezielt === 60) {
            s.marken = s.marken.filter((m) => m.id !== z.id);
            if (!z.tot) s.marken = [...s.marken, { id: z.id, bis: t + 300 }].slice(-3);
          }
          if (z.tot && z.kopf && hat('wiedervorlage') && !s.patrone) {
            s.koepfe = [...s.koepfe, t];
            if (s.koepfe.length === 3) {
              s.patrone = true;
              s.koepfe = [];
            }
          }
        }
        break;
      }
    }
  }
  return { zustand: s, befehle, ersetztHieb };
}
