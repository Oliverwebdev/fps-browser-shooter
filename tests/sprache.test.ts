import { describe, expect, it, afterEach, vi } from 'vitest';
import { load } from '../src/ui/settings';
import { T } from '../src/ui/text';
import { WELT_EN, ortEn, setzeSprache, wort } from '../src/render/sprache';
import { HAEUSER, KAUF, TORE } from '../src/data/stadt/fahlsteg';
import { funde } from '../src/data/stadt/funde';
import { durchsagen } from '../src/data/stadt/durchsagen';
const schluessel = (o: object, v = ''): string[] => Object.entries(o).flatMap(([k, q]) => (q && typeof q === 'object' ? schluessel(q, `${v}${k}.`) : [v + k]));
describe('Deutsch und Englisch', () => {
  it('Oberflaeche hat in beiden Sprachen dieselben Texte', () => { expect(schluessel(T.en).sort()).toEqual(schluessel(T.de).sort()); for (const l of [T.de, T.en]) for (const q of schluessel(l)) expect(q.split('.').reduce((o: unknown, k) => (o as Record<string, unknown>)[k], l)).toBeTruthy(); });
  it('jedes Haus und jeder Fundort hat ein englisches Schild', () => { for (const n of new Set([...HAEUSER.map((h) => h.name), ...funde.map((f) => f.ort)])) expect(WELT_EN[n.toUpperCase()], n).toBeTruthy(); expect(ortEn('Saal der Quellen')).toBe('Hall of Springs'); });
  it('Kaufstellen, Tore, Funde und Durchsagen sind vollstaendig', () => { for (const k of KAUF) { expect(k.label.de).toBeTruthy(); expect(k.label.en).toBeTruthy(); } for (const t of TORE) expect(t.en).toBeTruthy(); for (const f of funde) { expect(f.titel.en).toBeTruthy(); expect(f.text.en).toBeTruthy(); } expect(JSON.stringify(durchsagen).match(/"de":/g)?.length).toBe(JSON.stringify(durchsagen).match(/"en":/g)?.length); });
});


describe('Pages links and signs', () => {
  afterEach(() => {
    setzeSprache('de');
    vi.unstubAllGlobals();
  });
  it.each(['en', 'de'] as const)('opens in %s even with another saved preference', (lang) => {
    const saved = lang === 'de' ? 'en' : 'de';
    vi.stubGlobal('localStorage', { getItem: () => JSON.stringify({ lang: saved }) });
    vi.stubGlobal('location', { search: '?lang=' + lang });
    expect(load().lang).toBe(lang);
    vi.stubGlobal('location', { search: '?lang=invalid' });
    expect(load().lang).toBe(saved);
  });
  it('uses the names from the journal in both directions', () => {
    setzeSprache('en');
    expect(wort('Korbhaus')).toBe('Cage House');
    expect(wort('WESTSCHALTER')).toBe('WEST TICKET OFFICE');
    setzeSprache('de');
    expect(wort('Korbhaus')).toBe('Korbhaus');
  });
});
