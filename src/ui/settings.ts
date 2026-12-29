export interface TouchBtn { x: number; y: number; s: number }
export type TouchId = 'fire' | 'ads' | 'reload' | 'jump' | 'crouch' | 'swap';
export interface Settings { lang: 'de' | 'en'; sens: number; adsSens: number; touchSens: number; fov: number; volume: number; invertY: boolean; toggleAds: boolean; autoFire: boolean; assist: number; shake: number; quality: 'auto' | 'low' | 'mid' | 'high'; best: number; touch: Record<TouchId, TouchBtn> }
/** Tastenlage in Prozent von rechts/unten, bezogen auf die kurze Bildseite. */
export const TOUCH_DEFAULT: Record<TouchId, TouchBtn> = { fire: { x: 27, y: 36, s: 1.35 }, ads: { x: 12, y: 58, s: 1.1 }, reload: { x: 47, y: 14, s: 0.95 }, jump: { x: 8.6, y: 31, s: 1 }, crouch: { x: 24, y: 12, s: 0.95 }, swap: { x: 34, y: 62, s: 0.95 } };
const D: Settings = { lang: (globalThis.navigator?.language ?? 'de').startsWith('de') ? 'de' : 'en', sens: 1, adsSens: 0.8, touchSens: 1, fov: 80, volume: 0.8, invertY: false, toggleAds: false, autoFire: false, assist: 0.6, shake: 1, quality: 'auto', best: 0, touch: structuredClone(TOUCH_DEFAULT) };
export function load(): Settings { try { const s = JSON.parse(localStorage.getItem('dd.settings') ?? '{}'); return { ...structuredClone(D), ...s, touch: { ...structuredClone(TOUCH_DEFAULT), ...(s.touch ?? {}) } }; } catch { return structuredClone(D); } }
export function save(s: Settings) { try { localStorage.setItem('dd.settings', JSON.stringify(s)); } catch { /* privater Modus: Einstellungen gelten nur fuer diese Sitzung */ } }
