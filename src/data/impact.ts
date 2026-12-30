import type { WeaponId, Zone } from './weapons';
/** Trefferwirkung nach docs/vision-2.md Abschnitt 4 (GPT). Je Wert nah / mittel / fern. */
export interface ImpactProfile { near: number; mid: number; /** Zusatzstoss in m/s. */ push: [number, number, number]; /** Taumeln in ms. */ stagger: [number, number, number]; /** Umwerfen in Prozent. */ fall: [number, number, number]; /** Abtrennen in Prozent. */ sever: [number, number, number]; shot?: boolean }
export const IMPACT: Record<WeaponId, ImpactProfile> = {
  amts58: { near: 5, mid: 12, push: [0.24, 0.15, 0.08], stagger: [80, 55, 30], fall: [0, 0, 0], sever: [3, 1, 0] },
  kurz9: { near: 4, mid: 9, push: [0.17, 0.11, 0.06], stagger: [55, 40, 20], fall: [0, 0, 0], sever: [2, 1, 0] },
  regel76: { near: 8, mid: 28, push: [0.62, 0.43, 0.25], stagger: [140, 100, 70], fall: [6, 3, 1], sever: [16, 9, 4] },
  kahl12: { near: 3, mid: 6, push: [2.8, 1.6, 0.42], stagger: [540, 310, 90], fall: [100, 45, 3], sever: [80, 38, 5], shot: true },
  wende16: { near: 5, mid: 11, push: [0.21, 0.13, 0.07], stagger: [70, 48, 25], fall: [0, 0, 0], sever: [2, 1, 0] },
  pruef3: { near: 8, mid: 25, push: [0.51, 0.39, 0.2], stagger: [120, 90, 55], fall: [4, 2, 1], sever: [12, 7, 3] },
  fern8: { near: 10, mid: 40, push: [1.35, 1.2, 0.92], stagger: [270, 240, 180], fall: [48, 40, 25], sever: [72, 65, 46] },
};
export interface Pellet { zone: Zone; dmg: number; t: number; p?: { x: number; y: number; z: number } }
/** Koerperteile: 0 Kopf, 1 Arm links, 2 Arm rechts, 3 Bein links, 4 Bein rechts, 5 Fuss links, 6 Fuss rechts. Grundsubstanz nach GPT (docs/arsenal.md). Ab 200 Leben waechst sie mit, weil spaete Wellen zaeher sein sollen (Oliver). */
export const PART_HP = [110, 80, 80, 80, 80, 50, 50] as const;
export const partHp = (k: number, maxHp: number) => PART_HP[k]! * Math.max(1, maxHp / 200);
/** Was der Verlust bedeutet: Tempo, Schlagweite, Vorlauf, Schadensanteil am normalen Schlag (34). */
export function body(gib: number) { const L = gib & 32, R = gib & 64, fl = gib & (8 | 32), fr = gib & (16 | 64), arms = (gib & 2 ? 1 : 0) + (gib & 4 ? 1 : 0), crawl = !!(L || R || (fl && fr)); const speed = L && R ? (arms === 2 ? 0.25 : 0.35) : crawl ? 0.55 : fl || fr ? 0.72 : 1; return crawl ? { crawl, speed, reach: 0.85, wind: 0.5, hurt: 24 / 34 } : arms === 2 ? { crawl, speed, reach: 0.82, wind: 0.58, hurt: 1 } : arms ? { crawl, speed, reach: 1.05, wind: 0.52, hurt: 1 } : { crawl, speed, reach: 1.35, wind: 0.4, hurt: 1 }; }
/** Abgerissen: Kopf 1, Unterarm links 2, rechts 4, Fuss links 8, rechts 16, Unterschenkel links 32, rechts 64. */
export const GIB = { head: 1, armL: 2, armR: 4, footL: 8, footR: 16, legL: 32, legR: 64 } as const;
/** Alles, was ein Schuss an einem Ziel angerichtet hat. Wird erst gesammelt, dann einmal angewandt. */
export interface HitGroup { weapon: WeaponId; shotId: number; pellets: Pellet[]; dir: { x: number; y: number; z: number }; p: { x: number; y: number; z: number } }
export interface ImpactResult { push: number; stagger: number; down: boolean; /** Tod durch Verlust des Kopfes. */ kill?: boolean }
/** Wuerfel aus Partie, Schuss und Ziel. Getrennt von Streuung und Spawnfolge, deshalb reproduzierbar. */
export function dice(salt: number, shot: number, target: number, n: number) { let h = (salt * 374761393 + shot * 668265263 + target * 2246822519 + n * 3266489917) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; h = Math.imul(h, 2246822519); h ^= h >>> 13; return (h >>> 0) / 4294967296; }
/** Werte eines Schusses auf ein Ziel, ohne Wuerfel. */
export function profile(g: HitGroup) {
  const P = IMPACT[g.weapon], n = g.pellets.length, dist = Math.min(...g.pellets.map((q) => q.t)), k = dist <= P.near ? 0 : dist <= P.mid ? 1 : 2, torso = g.pellets.filter((q) => q.zone === 'torso').length, head = g.pellets.filter((q) => q.zone === 'head').length; let f = 1; if (P.shot) f = Math.min(1, n / 6) * (dist >= 15 ? 0.25 : 1);
  let fall = P.fall[k] * f; if (P.shot) { if (n < 3 || torso < 1) fall = 0; else if (torso < 6) fall = Math.min(50, fall); } else if (!torso) fall = 0;
  return { dist, n, torso, head, push: P.push[k] * f, stagger: (P.stagger[k] * f) / 1000, fall: fall / 100, sever: (P.sever[k] * f) / 100, /** Volle Garbe auf den Rumpf aus naechster Naehe. */ sure: !!P.shot && torso >= 6 && dist <= 3, shot: !!P.shot };
}
