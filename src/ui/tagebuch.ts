import { ortEn } from '../render/sprache';
import { type Faden, type Fund, funde, raetsel } from '../data/stadt/funde';
import { ERREICHBAR, type FundBuch } from '../sim/funde';
import './tagebuch.css';
type L = 'de' | 'en'; const el = (k: string, c = '', t = '') => { const e = document.createElement(k); if (c) e.className = c; if (t) e.textContent = t; return e; };
const FADEN: Record<Faden, Record<L, string>> = { Marta: { de: 'Marta und Emil', en: 'Marta and Emil' }, Lene: { de: 'Lene Auer', en: 'Lene Auer' }, Amt: { de: 'Das Amt', en: 'The office' }, Luft: { de: 'Die Luft', en: 'The air' }, Nachbarn: { de: 'Nachbarn', en: 'Neighbours' }, Bruch: { de: 'Der Bruch', en: 'The quarry' }, Bahn: { de: 'Die Bahn', en: 'The railway' } };
const ART: Record<Fund['art'], Record<L, string>> = { Akte: { de: 'Akte', en: 'File' }, Tonband: { de: 'Tonband', en: 'Tape' }, Gegenstand: { de: 'Gegenstand', en: 'Object' }, Szene: { de: 'Beobachtung', en: 'Observation' }, Klang: { de: 'Geräusch', en: 'Sound' }, Raetsel: { de: 'Rätsel', en: 'Puzzle' }, Umwelt: { de: 'Spur', en: 'Trace' } };
/** Karte beim Fund, Auswahl beim Raetsel, Tagebuch auf J. Oeffnet sich nie von allein. */
export class Tagebuch {
  readonly karte = el('div', 'fundkarte'); readonly frage = el('div', 'fundfrage'); readonly buch = el('div', 'tagebuch'); private t = 0; private stand = ''; private alt: FundBuch | null = null;
  constructor(hud: HTMLElement, root: HTMLElement, private wahl: (i: number) => void) { this.karte.hidden = this.frage.hidden = this.buch.hidden = true; hud.append(this.karte); root.append(this.frage, this.buch); }
  zeige(f: Fund, l: L, marken: number) { this.karte.replaceChildren(el('i', '', `${ART[f.art][l]} · ${FADEN[f.faden][l]}`), el('b', '', f.titel[l]), el('p', '', f.text[l])); if (marken) this.karte.append(el('em', '', `+${marken} ${l === 'de' ? 'Marken' : 'coupons'}`)); this.karte.hidden = false; this.t = Math.min(12, 3.5 + f.text[l].length * 0.05); }
  frame(dt: number, b: FundBuch | null, l: L, touch: boolean) {
    if (b && b !== this.alt) { this.alt = b; this.t = 0; } this.t -= dt; this.karte.style.opacity = String(Math.max(0, Math.min(1, this.t * 1.5))); if (this.t <= 0) this.karte.hidden = true;
    const o = b?.offen ?? null, k = o ? `${o.id}${o.eingabe.length}${l}` : ''; if (k === this.stand) return; this.stand = k; this.frage.hidden = !o; if (!o) return; this.t = 0; this.karte.hidden = true; const R = raetsel[o.id]; this.frage.replaceChildren(el('b', '', R.frage[l])); const r = el('div'); R.optionen.forEach((q, i) => { const c = el('button', '', q[l === 'de' ? 0 : 1]); if (!touch) c.prepend(el('kbd', '', String(i + 1))); c.addEventListener('pointerdown', (e) => { e.stopPropagation(); this.wahl(i); }); r.append(c); }); this.frage.append(r); if (R.folge.length > 1) this.frage.append(el('small', '', '● '.repeat(o.eingabe.length) + '○ '.repeat(R.folge.length - o.eingabe.length)));
  }
  get auf() { return !this.buch.hidden; } zu() { this.buch.hidden = true; }
  oeffne(b: FundBuch, l: L, fertig: () => void) {
    const kopf = el('header'); kopf.append(el('h2', '', l === 'de' ? 'Tagebuch' : 'Journal'), el('span', '', `${b.reihe.length} / ${ERREICHBAR.size}`)); const x = el('button', '', l === 'de' ? 'Schließen' : 'Close'); x.onclick = () => { this.zu(); fertig(); }; kopf.append(x); const w = el('div', 'seiten');
    for (const k of Object.keys(FADEN) as Faden[]) { const g = b.reihe.map((id) => funde.find((f) => f.id === id)!).filter((f) => f.faden === k); if (!g.length) continue; const s = el('section'); s.append(el('h3', '', FADEN[k][l])); for (const f of g) { const a = el('article'); a.append(el('b', '', f.titel[l]), el('i', '', `${ART[f.art][l]} · ${l === 'en' ? ortEn(f.ort) : f.ort}`), el('p', '', f.text[l])); const h = f.belohnung.hinweis && !b.gefunden.has(f.belohnung.hinweis) && ERREICHBAR.has(f.belohnung.hinweis) ? funde.find((q) => q.id === f.belohnung.hinweis) : null; if (h) a.append(el('em', '', (l === 'de' ? 'Nachsehen: ' : 'Look into: ') + h.ort)); s.append(a); } w.append(s); }
    if (!b.reihe.length) w.append(el('p', 'leer', l === 'de' ? 'Noch nichts gefunden. Sieh dir an, was die Leute liegen gelassen haben.' : 'Nothing yet. Look at what people left behind.')); this.buch.replaceChildren(kopf, w); this.buch.hidden = false;
  }
}
