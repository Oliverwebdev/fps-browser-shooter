import type { Sound } from './audio';
type L = 'de' | 'en';
/** Durchsagen. Funktionsansagen wiederholen sich, trockene hoechstens alle 180 s und nie zweimal im selben Lauf. */
export const LINES = {
  welle: { de: (n: number) => `Schicht ${n} beginnt.`, en: (n: number) => `Shift ${n} begins.` },
  strom: { de: 'Die Schleusenautomatik ist wieder in Betrieb. Es öffnet stets nur ein Tor.', en: 'The airlock is operational again. Only one gate opens at a time.' },
  boss: { de: 'Der Prüfkörper wird bewegt. Bitte halten Sie die Markierung frei.', en: 'The test body is being moved. Please keep the marked area clear.' },
  ausgabe: { de: (n: number) => `Ausgabe ${n} ist geöffnet. Dienstende nur mit Gegenzeichnung.`, en: (n: number) => `Counter ${n} is open. End of duty requires a countersignature.` },
  ruf: { de: (n: number) => `Die Schicht wird an Uhr ${n} erwartet.`, en: (n: number) => `The shift is expected at clock ${n}.` },
  geheim: { de: 'Johann Holzer. Dienstende zweiundzwanzig Uhr. Vielen Dank.', en: 'Johann Holzer. End of duty, twenty-two hundred. Thank you.' },
  trocken: [
    ['Der Antrag auf Ablösung wurde an Ihren Nachfolger weitergeleitet.', 'Your request for relief has been forwarded to your successor.'],
    ['Die heutige Mittagspause entfällt aufgrund anhaltender Personalausfälle.', 'Today’s lunch break is cancelled due to ongoing staff shortages.'],
    ['Bitte versterben Sie nur in den gekennzeichneten Bereichen.', 'Please pass away in the marked areas only.'],
    ['Krankmeldungen werden ab sofort nur noch persönlich entgegengenommen.', 'Sick notes will from now on be accepted in person only.'],
    ['Die Anwesenheitsliste weist keine Fehlenden aus.', 'The attendance list shows no absentees.'],
    ['Die Betriebsleitung dankt für dreizehntausend unfallfreie Tage. Die Zählung wurde angepasst.', 'Management thanks you for thirteen thousand accident-free days. The count has been adjusted.'],
  ] as [string, string][],
};
export class Voice {
  private lastDry = -120; private used = new Set<number>(); private v: SpeechSynthesisVoice | null = null; private lang: L = 'de'; private timer = 0; private until = 0; private prio = 0;
  constructor(private snd: Sound, private say: (t: string, sec?: number) => void, private vol: () => number) {}
  reset() { clearTimeout(this.timer); this.until = 0; globalThis.speechSynthesis?.cancel(); this.used.clear(); this.lastDry = -120; }
  /** Ein Kanal: Wichtigeres unterbricht, Gleichrangiges und Unwichtigeres entfaellt, solange noch gesprochen wird. */
  speak(t: string, lang: L, gong = true, prio = 1) {
    const now = performance.now(); if (now < this.until && prio <= this.prio) return; clearTimeout(this.timer); this.until = now + 1100 + t.length * 72; this.prio = prio;
    this.say(t, 2.5 + t.length * 0.055); if (gong) this.snd.play('gong', { gain: 0.32, wet: 0.7 }); const S = globalThis.speechSynthesis; if (!S || this.vol() <= 0) return;
    try { if (!this.v || this.lang !== lang) { this.lang = lang; const all = S.getVoices().filter((v) => v.lang.toLowerCase().startsWith(lang)); this.v = all.find((v) => /katja|hedda|anna|petra|zira|samantha|sonia/i.test(v.name)) ?? all[0] ?? null; } if (!this.v) return; S.cancel(); const u = new SpeechSynthesisUtterance(t); u.voice = this.v; u.lang = this.v.lang; u.rate = 0.92; u.pitch = 1.04; u.volume = this.vol() * 0.75; this.timer = window.setTimeout(() => S.speak(u), gong ? 1100 : 0); } catch { /* ohne Stimme bleibt der Untertitel */ }
  }
  dry(time: number, lang: L) { if (time - this.lastDry < 180 || this.used.size >= LINES.trocken.length) return; let k = Math.floor(Math.random() * LINES.trocken.length); while (this.used.has(k)) k = (k + 1) % LINES.trocken.length; this.used.add(k); this.lastDry = time; this.speak(LINES.trocken[k]![lang === 'de' ? 0 : 1], lang, true, 0); }
}
