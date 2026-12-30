import { BIOS, type Bio } from '../data/biographies';
import type { Gait } from './skeleton';
/** Wer war das? Aus Zufallswert und Herkunft entsteht ein einzelner Mensch: Beruf, Kleidung, Alter, Statur, Haut, Haar. */
export const GEAR = { cap: 1, helmet: 2, glasses: 4, longHair: 8, skirt: 16, hat: 32, bun: 64, mask: 128, janitor: 256, beard: 512, bag: 1024, straps: 2048, capsule: 4096 } as const;
/** Oberteil: 0 Sakko mit Hemd, 1 Hemd mit Krawatte, 2 Latzhose, 3 Krankenhemd, 4 Kittel, 5 Unterhemd, 6 Mantel, 7 Pullover. */
export interface Person { skin: number[]; top: number[]; type: number; pants: number[]; mask: number; hair: number[]; hairType: number; girth: number; belly: number; fem: number; age: number; accent: number[]; size: number; /** Grundstimme 0 bis 7, sonst aus dem Zufallswert. */ voice?: number; /** 0 keine schwere, 1 Kiefer, 2 Hals, 3 Wange und Auge. */ wound: number; /** Biografie plus eins, 0 = keine. */ detail: number; gait?: Partial<Gait>; breath: number }
const SKIN = [[0.40, 0.36, 0.28], [0.36, 0.33, 0.27], [0.33, 0.27, 0.19], [0.25, 0.185, 0.125], [0.16, 0.115, 0.08], [0.115, 0.08, 0.06], [0.42, 0.39, 0.34]], HAIR = [[0.05, 0.035, 0.025], [0.09, 0.055, 0.03], [0.16, 0.10, 0.05], [0.24, 0.17, 0.08], [0.02, 0.018, 0.016], [0.17, 0.06, 0.025]], GREY = [0.27, 0.27, 0.26];
const CLOTH = [[0.075, 0.09, 0.10], [0.13, 0.10, 0.06], [0.05, 0.075, 0.125], [0.10, 0.04, 0.04], [0.06, 0.10, 0.07], [0.15, 0.14, 0.12], [0.035, 0.035, 0.04], [0.14, 0.115, 0.045]], SHIRT = [[0.42, 0.41, 0.36], [0.25, 0.32, 0.38], [0.40, 0.33, 0.24], [0.34, 0.36, 0.30], [0.30, 0.20, 0.19]], TIE = [[0.20, 0.03, 0.025], [0.04, 0.06, 0.13], [0.16, 0.12, 0.04], [0.04, 0.10, 0.08], [0.09, 0.03, 0.08]];
export function person(seed: number, origin: number, janitor: boolean, bio = -1): Person {
  if (bio >= 0) return fromBio(seed, BIOS[bio]!, bio, janitor);
  let n = 0; const r = () => { const x = Math.sin(seed * 7919.3 + ++n * 127.1) * 43758.5453; return x - Math.floor(x); }, pick = <T>(l: T[]) => l[Math.floor(r() * l.length) % l.length]!, G = GEAR;
  const fem = r() < 0.42 ? 1 : 0, age = r(), old = age > 0.62, skin = pick(SKIN).map((c) => c * (0.88 + r() * 0.24)), hair = (old ? GREY.map((c, i) => c * 0.8 + pick(HAIR)[i]! * 0.2) : pick(HAIR)).map((c) => c * (0.8 + r() * 0.4)); let hairType = fem ? 1 : old && r() < 0.5 ? 0 : r() < 0.12 ? 0 : 1, mask = 0, top = pick(CLOTH), type = 0, pants = pick(CLOTH).map((c) => c * 0.75), accent = pick(TIE); let girth = (r() + r() + r()) / 3 * 2 - 0.85 + (age > 0.4 ? 0.12 : 0), belly = Math.max(0, r() - 0.45) * (fem ? 0.9 : 1.6) * (0.5 + age);
  if (fem) { const k = r(); if (k < 0.45) mask |= G.longHair; else if (k < 0.75) mask |= G.bun; }
  const c = r(), glasses = () => { if (r() < 0.45) mask |= G.glasses; }; /* Kleidung nach Arbeitsraum */
  if (janitor) { type = 2; top = pants = [0.36, 0.125, 0.025]; mask |= G.janitor | G.straps; accent = [0.32, 0.31, 0.27]; }
  else if (origin === 1) { if (c < 0.4) { type = 6; mask |= G.skirt; if (r() < 0.55) mask |= G.hat; } else if (c < 0.7) { type = 0; if (r() < 0.4) mask |= G.hat; if (r() < 0.4) mask |= G.bag; } else if (fem) { type = 7; mask |= G.skirt; top = pick(CLOTH); } else type = 7; }
  else if (origin === 2) { if (c < 0.42) { type = 5; top = [0.38, 0.37, 0.32]; pants = r() < 0.5 ? [0.10, 0.12, 0.13] : [0.16, 0.13, 0.09]; } else if (c < 0.8) { type = 2; top = pants = pick([[0.06, 0.10, 0.17], [0.09, 0.13, 0.10], [0.20, 0.16, 0.08]]); accent = pick(SHIRT); mask |= G.straps; if (r() < 0.45) mask |= G.helmet; else if (r() < 0.5) mask |= G.cap; } else { type = 7; if (r() < 0.6) mask |= G.cap; } }
  else if (origin === 3) { if (c < 0.55) { type = 3; top = pick([[0.36, 0.42, 0.40], [0.40, 0.42, 0.36], [0.31, 0.38, 0.44]]); mask |= G.skirt; accent = [0.10, 0.18, 0.22]; if (r() < 0.3) girth -= 0.4; } else if (c < 0.85) { type = 4; top = [0.50, 0.50, 0.46]; mask |= G.skirt; glasses(); if (r() < 0.5) mask |= G.mask; } else type = 1; }
  else if (origin === 4) { if (c < 0.5) { type = 1; top = pick(SHIRT); } else if (c < 0.8) type = 0; else { type = 7; if (fem) mask |= G.skirt; } glasses(); }
  else { type = c < 0.4 ? 0 : c < 0.6 ? 1 : c < 0.8 ? 7 : 5; if (type === 1) top = pick(SHIRT); if (type === 5) top = [0.38, 0.37, 0.32]; glasses(); }
  if (!fem && !(mask & G.mask) && r() < 0.28) mask |= G.beard; if (mask & (G.helmet | G.hat | G.cap) && mask & G.bun) mask &= ~G.bun; belly = Math.min(1, belly); girth = Math.max(-0.75, Math.min(1, girth));
  const mute = (c: number[]) => { const l = (c[0]! + c[1]! + c[2]!) / 3; return c.map((v) => l + (v - l) * 0.66); };
  const wk = r(), wound = mask & G.mask ? 0 : wk < 0.22 ? 1 : wk < 0.4 ? 2 : wk < 0.62 ? 3 : 0;
  return { detail: 0, breath: 3, wound, skin, top: mute(top), type, pants: mute(pants), mask, hair, hairType, girth, belly, fem, age, accent, size: (fem ? 0.945 : 1) * (0.95 + r() * 0.1) };
}

/** Ein Mensch mit Geschichte. Gesicht und Gebrauchsspuren kommen aus dem Zufallswert, alles Persoenliche steht fest. */
function fromBio(seed: number, b: Bio, k: number, janitor: boolean): Person {
  let n = 0; const r = () => { const x = Math.sin(seed * 7919.3 + ++n * 127.1) * 43758.5453; return x - Math.floor(x); }, G = GEAR as Record<string, number>, old = b.age > 0.62; let mask = b.gear.reduce((a, g) => a | G[g]!, 0), type = b.type, top = b.top ?? [0.1, 0.1, 0.1], pants = b.pants ?? CLOTH[k % CLOTH.length]!.map((c) => c * 0.75), accent = b.accent ?? TIE[k % TIE.length]!;
  /* Dienstrolle ersetzt nur Oberbekleidung und Werkzeug */ if (janitor) { type = 2; top = pants = [0.36, 0.125, 0.025]; accent = [0.32, 0.31, 0.27]; mask = (mask & ~(G.hat! | G.cap! | G.helmet! | G.skirt! | G.bag! | G.capsule!)) | G.janitor! | G.straps!; }
  if (!b.fem && !old && r() < 0.3) mask |= G.beard!; const skin = SKIN[Math.floor(r() * SKIN.length)]!.map((c) => c * (0.88 + r() * 0.24)), hair = (old ? GREY : HAIR[(k * 5 + Math.floor(r() * 2)) % HAIR.length]!).map((c) => c * (0.8 + r() * 0.4)), wk = r(), wound = wk < 0.22 ? 1 : wk < 0.4 ? 2 : wk < 0.64 ? 3 : 0;
  return { skin, top, type, pants, mask, hair, hairType: b.id === '02B' || b.id === '04A' ? 0 : 1, girth: b.girth + (r() - 0.5) * 0.12, belly: b.belly, fem: b.fem, age: b.age, accent, size: (b.fem ? 0.945 : 1) * (0.965 + ((k * 7) % 12) * 0.006), voice: k, wound, detail: k + 1, gait: b.gait, breath: b.breath };
}
