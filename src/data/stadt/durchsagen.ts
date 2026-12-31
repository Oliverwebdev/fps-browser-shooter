/** Lautsprecher der Betriebsleitung. Texte und Regie: GPT, 31.12.2026. Eine ruhige Stimme, in Schicht 20 so freundlich wie in Schicht 1.
 *  Hoechstens 14 Woerter je Sprache, mindestens 45 s Abstand. Ereignisse gehen vor Ruhe, Funde erst nach dem Lesen. */
export type Anlass = 'schichtbeginn' | 'strom_an' | 'tor_offen' | 'erster_ausbruch' | 'fahrkarte' | 'zug_faehrt' | 'zug_an' | 'spieler_fast_tot' | 'fund' | 'ruhe';
export interface Durchsage { id: string; ausloeser: Anlass; de: string; en: string; abSchicht?: number; fund?: string }
const D = (id: string, ausloeser: Anlass, de: string, en: string, zu: { abSchicht?: number; fund?: string } = {}): Durchsage => ({ id, ausloeser, de, en, ...zu });
export const durchsagen: readonly Durchsage[] = [
  D('schicht_01', 'schichtbeginn', 'Guten Abend. Die Betriebsleitung wünscht Ihnen eine angenehme Schicht und eine sichere Heimkehr.', 'Good evening. Management wishes you a pleasant shift and a safe journey home.', { abSchicht: 1 }),
  D('schicht_03', 'schichtbeginn', 'Bitte lassen Sie das Abendessen stehen. Ihre Angehörigen werden nach Schichtende zurückkehren.', 'Please leave dinner on the table. Your relatives will return after their shift.', { abSchicht: 3 }),
  D('schicht_05', 'schichtbeginn', 'Nicht zugestellte Briefe sind kein Anlass zur Sorge. Ihre Familien wurden ausreichend informiert.', 'Undelivered letters are no cause for concern. Your families have been sufficiently informed.', { abSchicht: 5 }),
  D('schicht_07', 'schichtbeginn', 'Bitte entfernen Sie die roten Nähzeichen aus Ihren Fenstern. Hilfe wurde bereits veranlasst.', 'Please remove red stitching from your windows. Assistance has already been arranged.', { abSchicht: 7 }),
  D('schicht_10', 'schichtbeginn', 'Ungewöhnliche Gerüche der Rückluft bestätigen deren ordnungsgemäße Funktion. Bitte halten Sie Ihre Fenster geschlossen.', 'Unusual return-air odours confirm normal operation. Please keep your windows closed.', { abSchicht: 10 }),
  D('schicht_13', 'schichtbeginn', 'Das Ausbleiben einer Atmung entbindet unsere Mitarbeiter nicht von ihrer Anwesenheitspflicht.', 'Absence of breathing does not exempt our employees from attendance requirements.', { abSchicht: 13 }),
  D('schicht_16', 'schichtbeginn', 'Angehörige werden gebeten, zurückkehrendes Personal nicht anhand seines Gesichts zu beurteilen.', 'Relatives are kindly asked not to judge returning personnel by their faces.', { abSchicht: 16 }),
  D('schicht_20', 'schichtbeginn', 'Sämtliche Mitarbeiter sind anwesend. Persönliche Erinnerungen werden für den weiteren Betrieb nicht benötigt.', 'All employees are present. Personal memories are no longer required for continued operation.', { abSchicht: 20 }),
  D('netz_wiederhergestellt', 'strom_an', 'Die Versorgung wurde wiederhergestellt. Bitte beachten Sie, dass dies nicht für alle Bewohner gilt.', 'Service has been restored. Please note that this does not apply to all residents.'),
  D('tor_freigabe', 'tor_offen', 'Vielen Dank für die Freigabe. Der Personenverkehr darf in beiden Richtungen wieder aufgenommen werden.', 'Thank you for granting access. Personnel traffic may now resume in both directions.'),
  D('tor_verantwortung', 'tor_offen', 'Mit Öffnung dieses Tores übernehmen Sie die Verantwortung für das dahinter befindliche Personal.', 'By opening this gate, you accept responsibility for all personnel beyond it.'),
  D('fenster_beschaedigt', 'erster_ausbruch', 'Ein Mitarbeiter hat den vorgesehenen Ausgang verfehlt. Wir bitten, die Unannehmlichkeiten zu entschuldigen.', 'An employee has missed the designated exit. We apologise for the inconvenience.'),
  D('fahrkarte_gueltig', 'fahrkarte', 'Ihre Fahrkarte berechtigt zur Heimfahrt. Eine Ankunft zu Hause ist nicht Bestandteil der Leistung.', 'Your ticket permits travel home. Arrival at home is not included in this service.'),
  D('zug_abfahrt', 'zug_faehrt', 'Bitte halten Sie Sitz zwölf frei. Der zugehörige Fahrgast wird noch erwartet.', 'Please keep seat twelve vacant. Its assigned passenger is still expected.'),
  D('zug_ankunft', 'zug_an', 'Alle 612 Teilnehmer wurden erfasst. Abweichungen zwischen Anwesenheit und Belegung sind betriebsbedingt.', 'All 612 participants have been accounted for. Discrepancies between attendance and occupancy are operational.'),
  D('gesundheit_meldung', 'spieler_fast_tot', 'Ihr Zustand wurde zur Kenntnis genommen. Eine Unterbrechung Ihrer Schicht ist derzeit nicht vorgesehen.', 'Your condition has been noted. An interruption to your shift is not currently scheduled.'),
  D('gesundheit_ersatz', 'spieler_fast_tot', 'Sollten Sie ausfallen, wird Ihre bisherige Tätigkeit durch Sie selbst fortgesetzt.', 'Should you become incapacitated, your duties will continue to be performed by yourself.'),
  D('fund_rohrmodell', 'fund', 'Das Rohrmodell entspricht nicht der genehmigten Wirklichkeit. Bitte verlassen Sie sich auf unsere Angaben.', 'The displayed pipe model does not reflect approved reality. Please rely on our information.', { fund: 'C05' }),
  D('fund_emil', 'fund', 'Private Tonaufnahmen dürfen nicht zur Beurteilung betrieblicher Entscheidungen herangezogen werden.', 'Private recordings must not be used to evaluate management decisions.', { fund: 'G05' }),
  D('fund_marta', 'fund', 'Die Mitarbeiterin Senn gilt weiterhin als anwesend. Ihr persönlicher Verbleib ist unerheblich.', 'Employee Senn remains registered as present. Her personal whereabouts are irrelevant.', { fund: 'F14' }),
  D('ruhe_uhrmacher', 'ruhe', 'Stehengebliebene Uhren werden nach Beendigung der laufenden Schicht wieder in Betrieb genommen.', 'Stopped clocks will be returned to service upon completion of the current shift.'),
  D('ruhe_kanarienvogel', 'ruhe', 'Das Verstummen der Versuchstiere stellt keine Beeinträchtigung der Luftversorgung dar.', 'The silence of test animals does not indicate any impairment of the air supply.'),
  D('ruhe_kinderzimmer', 'ruhe', 'Die Abwesenheit Ihrer Kinder wurde ordnungsgemäß vermerkt. Weitere Nachfragen sind nicht erforderlich.', "Your children's absence has been duly recorded. Further enquiries are unnecessary."),
  D('ruhe_zuschauer', 'ruhe', 'Wir danken Ihnen für Ihre Geduld. Auch während der Stille werden Sie weiterhin erfasst.', 'Thank you for your patience. You remain accounted for even during periods of silence.'),
];
export const ABSTAND = 45, STILLE = 150, NACH_FUND = 7;
/** Was der Lautsprecher in dieser Partie noch zu sagen hat. Rechnet mit Spielzeit, spricht nicht selbst. */
export class Ansagen {
  private gesagt = new Set<string>(); private letzte = 0; private warte: { d: Durchsage; ab: number; bis: number }[] = [];
  /** Zusatz zum Schichtbeginn. Zaehlt als Durchsage. */ schicht(n: number, t: number): Durchsage | null { const d = durchsagen.find((q) => q.abSchicht === n && !this.gesagt.has(q.id)); this.letzte = t; if (!d) return null; this.gesagt.add(d.id); return d; }
  anlass(a: Exclude<Anlass, 'schichtbeginn' | 'ruhe'>, t: number, fund?: string) { const d = durchsagen.find((q) => q.ausloeser === a && !this.gesagt.has(q.id) && !this.warte.some((w) => w.d === q) && (a !== 'fund' || q.fund === fund)); if (d) this.warte.push({ d, ab: t + (a === 'fund' ? NACH_FUND : 1.5), bis: t + (a === 'spieler_fast_tot' ? 8 : 75) }); }
  /** Je Bild fragen: Was ist jetzt dran? Was zu lange warten musste, passt nicht mehr und kommt beim naechsten Anlass. */
  dran(t: number): Durchsage | null { this.warte = this.warte.filter((w) => w.bis > t); if (t - this.letzte < ABSTAND) return null; let d = this.warte.find((w) => w.ab <= t)?.d ?? null; if (!d && !this.warte.length && t - this.letzte > STILLE) d = durchsagen.find((q) => q.ausloeser === 'ruhe' && !this.gesagt.has(q.id)) ?? null; if (!d) return null; this.warte = this.warte.filter((w) => w.d !== d); this.gesagt.add(d.id); this.letzte = t; return d; }
}
