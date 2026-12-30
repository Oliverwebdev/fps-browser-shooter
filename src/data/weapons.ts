/** Alle Waffen sind reine Daten. Neue Waffe = neuer Eintrag + Modell in render/gunModels.ts + Klang in audio/gunSounds.ts */
export type WeaponId = 'amts58' | 'kurz9' | 'regel76' | 'kahl12' | 'fern8' | 'wende16' | 'pruef3';
export type FireMode = 'semi' | 'auto' | 'pump' | 'bolt';
export type Zone = 'head' | 'torso' | 'limb';

export interface WeaponDef {
  id: WeaponId;
  /** Modell und Hersteller sind Wortschoepfungen (GPT, vision-2 Abschnitt 5). */ name: string; maker: string; line: { de: string; en: string };
  klasse: { de: string; en: string };
  /** Warum nimmt man sie, und was ist die echte Schwaeche? Pflichtfeld. */
  grund: { de: string; en: string };
  mode: FireMode;
  rpm: number;
  pellets: number;
  damage: { near: number; far: number; nearM: number; farM: number };
  zone: Record<Zone, number>;
  mag: number;
  reserve: number;
  /** Sekunden. Beim Magazin zaehlt die Munition ab `insert`, danach darf abgebrochen werden. */
  reload: { kind: 'mag' | 'shell'; time: number; emptyTime: number; insert: number; start?: number; end?: number };
  adsTime: number;
  adsFov: number;
  raise: number;
  drop: number;
  sprintOut: number;
  moveMul: number;
  adsMoveMul: number;
  /** Streuung in Grad (Radius). */
  spread: { hip: number; move: number; ads: number; perShot: number; max: number; recover: number };
  /** Blickrueckstoss in Grad: fester, lernbarer Verlauf. Danach wiederholt sich `loopFrom`. */
  recoil: { pattern: [number, number][]; loopFrom: number; jitter: number; recover: number; returnFrac: number; adsMul: number };
  /** Nur Darstellung: Stoss der Waffe im Bild. */
  kick: { back: number; up: number; roll: number; stiff: number; damp: number; shake: number };
}

export const WEAPONS: Record<WeaponId, WeaponDef> = {
  amts58: {
    id: 'amts58', name: 'P 58', maker: 'Veldrath Feinmechanik', line: { de: 'Dienstpistole · Einzelfeuer · 12 Patronen', en: 'Service pistol · Semi-automatic · 12 rounds' }, klasse: { de: 'Pistole', en: 'Pistol' },
    grund: { de: 'Schnellster Wechsel im Spiel. Verliert ab 15 Metern jeden Zweikampf.', en: 'Fastest swap in the game. Loses every duel past 15 metres.' },
    mode: 'semi', rpm: 430, pellets: 1,
    damage: { near: 34, far: 21, nearM: 12, farM: 28 }, zone: { head: 1.6, torso: 1, limb: 0.85 },
    mag: 12, reserve: 72, reload: { kind: 'mag', time: 1.35, emptyTime: 1.7, insert: 0.85 },
    adsTime: 0.14, adsFov: 0.86, raise: 0.19, drop: 0.14, sprintOut: 0.12, moveMul: 1, adsMoveMul: 0.75,
    spread: { hip: 1.7, move: 0.9, ads: 0.12, perShot: 0.55, max: 3.6, recover: 9 },
    recoil: { pattern: [[1.35, 0.12], [1.4, -0.22], [1.45, 0.2]], loopFrom: 0, jitter: 0.16, recover: 15, returnFrac: 0.85, adsMul: 0.85 },
    kick: { back: 0.055, up: 7.5, roll: 2.2, stiff: 310, damp: 21, shake: 0.35 },
  },
  kurz9: {
    id: 'kurz9', name: 'M 62 K', maker: 'Veldrath Feinmechanik', line: { de: 'Maschinenpistole · Dauerfeuer · 32 Patronen', en: 'Submachine gun · Automatic · 32 rounds' }, klasse: { de: 'Maschinenpistole', en: 'SMG' },
    grund: { de: 'Frisst aus der Bewegung alles unter 10 Metern. Darüber nur noch Lärm.', en: 'Devours anything under 10 metres on the move. Beyond that, just noise.' },
    mode: 'auto', rpm: 920, pellets: 1,
    damage: { near: 25, far: 13, nearM: 9, farM: 22 }, zone: { head: 1.35, torso: 1, limb: 0.9 },
    mag: 32, reserve: 160, reload: { kind: 'mag', time: 1.75, emptyTime: 2.15, insert: 1.1 },
    adsTime: 0.17, adsFov: 0.86, raise: 0.38, drop: 0.24, sprintOut: 0.14, moveMul: 0.98, adsMoveMul: 0.72,
    spread: { hip: 1.9, move: 0.5, ads: 0.22, perShot: 0.16, max: 3.4, recover: 10 },
    recoil: { pattern: [[0.42, 0.05], [0.46, 0.18], [0.44, 0.26], [0.4, 0.2], [0.36, -0.06], [0.34, -0.28], [0.32, -0.32], [0.3, -0.12], [0.3, 0.16], [0.3, 0.3], [0.3, 0.12], [0.3, -0.2]], loopFrom: 5, jitter: 0.1, recover: 15, returnFrac: 0.55, adsMul: 0.9 },
    kick: { back: 0.028, up: 1.9, roll: 1.4, stiff: 420, damp: 24, shake: 0.2 },
  },
  regel76: {
    id: 'regel76', name: 'G 76', maker: 'Kesselgrat-Werke', line: { de: 'Sturmgewehr · Dauerfeuer · 30 Patronen', en: 'Assault rifle · Automatic · 30 rounds' }, klasse: { de: 'Sturmgewehr', en: 'Assault rifle' },
    grund: { de: 'Verlässlich auf jede Distanz. Nirgends die beste Wahl.', en: 'Reliable at every range. Never the best choice at any.' },
    mode: 'auto', rpm: 640, pellets: 1,
    damage: { near: 33, far: 24, nearM: 28, farM: 50 }, zone: { head: 1.5, torso: 1, limb: 0.9 },
    mag: 30, reserve: 120, reload: { kind: 'mag', time: 2.05, emptyTime: 2.6, insert: 1.3 },
    adsTime: 0.22, adsFov: 0.74, raise: 0.52, drop: 0.3, sprintOut: 0.2, moveMul: 0.94, adsMoveMul: 0.52,
    spread: { hip: 2.8, move: 1.1, ads: 0.05, perShot: 0.2, max: 5, recover: 8 },
    recoil: { pattern: [[0.62, 0.0], [0.6, 0.1], [0.56, 0.2], [0.52, 0.24], [0.44, 0.1], [0.38, -0.14], [0.36, -0.3], [0.34, -0.34], [0.34, -0.16], [0.34, 0.1], [0.34, 0.28], [0.34, 0.3], [0.34, 0.08], [0.34, -0.2]], loopFrom: 6, jitter: 0.07, recover: 14, returnFrac: 0.6, adsMul: 0.88 },
    kick: { back: 0.04, up: 2.3, roll: 1.1, stiff: 360, damp: 22, shake: 0.3 },
  },
  kahl12: {
    id: 'kahl12', name: 'R 12', maker: 'Brannweid Apparatebau', line: { de: 'Vorderschaftrepetierer · 6 Patronen · einzeln laden', en: 'Pump action · 6 shells · loads one by one' }, klasse: { de: 'Schrotflinte', en: 'Shotgun' },
    grund: { de: 'Ein Schuss, eine Tür, ein Problem weniger. Wer verfehlt, wartet.', en: 'One shot, one doorway, one problem less. Miss and you wait.' },
    mode: 'pump', rpm: 72, pellets: 9,
    damage: { near: 16, far: 4, nearM: 6, farM: 15 }, zone: { head: 1.25, torso: 1, limb: 0.9 },
    mag: 6, reserve: 36, reload: { kind: 'shell', time: 0.46, emptyTime: 0.46, insert: 0.26, start: 0.32, end: 0.34 },
    adsTime: 0.23, adsFov: 0.88, raise: 0.46, drop: 0.28, sprintOut: 0.15, moveMul: 0.95, adsMoveMul: 0.68,
    spread: { hip: 3.3, move: 0.35, ads: 2.5, perShot: 0, max: 4, recover: 8 },
    recoil: { pattern: [[3.6, 0.35], [3.6, -0.35]], loopFrom: 0, jitter: 0.3, recover: 12, returnFrac: 0.9, adsMul: 0.9 },
    kick: { back: 0.12, up: 9, roll: 3.2, stiff: 190, damp: 16, shake: 0.9 },
  },
  fern8: {
    id: 'fern8', name: 'Z 68', maker: 'Kesselgrat-Werke', line: { de: 'Präzisionsgewehr · Repetierer · 5 Patronen', en: 'Precision rifle · Bolt action · 5 rounds' }, klasse: { de: 'Scharfschützengewehr', en: 'Sniper rifle' },
    grund: { de: 'Ein Treffer in Kopf oder Rumpf genügt. Ohne Zielfernrohr nutzlos.', en: 'One hit to head or torso is enough. Useless without the scope.' },
    mode: 'bolt', rpm: 50, pellets: 1,
    damage: { near: 95, far: 88, nearM: 40, farM: 80 }, zone: { head: 2, torso: 1.15, limb: 0.9 },
    mag: 5, reserve: 25, reload: { kind: 'mag', time: 2.5, emptyTime: 3.1, insert: 1.65 },
    adsTime: 0.36, adsFov: 0.25, raise: 0.72, drop: 0.36, sprintOut: 0.26, moveMul: 0.9, adsMoveMul: 0.42,
    spread: { hip: 6.5, move: 2, ads: 0, perShot: 0, max: 8, recover: 6 },
    recoil: { pattern: [[3.1, 0.3], [3.1, -0.25]], loopFrom: 0, jitter: 0.15, recover: 11.5, returnFrac: 0.95, adsMul: 0.8 },
    kick: { back: 0.13, up: 6, roll: 2.4, stiff: 170, damp: 15, shake: 0.8 },
  },
  /* Werte: GPT, docs/arsenal.md. Kadenz und Magazine fuehrt sim/arsenal.ts */
  wende16: {
    id: 'wende16', name: 'Wende 16', maker: 'Veldrath Feinmechanik', line: { de: 'Wendepistole · zwei Magazine zu je 8 · getrennt laden', en: 'Twin magazine pistol · two of 8 · loaded separately' }, klasse: { de: 'Wendepistole', en: 'Twin magazine pistol' },
    grund: { de: 'Zwei Magazine, ein Dreh. Wer beide leer schießt, lädt zweimal.', en: 'Two magazines, one twist. Empty both and you reload twice.' },
    mode: 'semi', rpm: 510, pellets: 1,
    damage: { near: 33, far: 22, nearM: 10, farM: 22 }, zone: { head: 1.7, torso: 1, limb: 0.85 },
    mag: 8, reserve: 64, reload: { kind: 'mag', time: 1.55, emptyTime: 1.85, insert: 1.22 },
    adsTime: 0.15, adsFov: 0.86, raise: 0.22, drop: 0.14, sprintOut: 0.12, moveMul: 1, adsMoveMul: 0.75,
    spread: { hip: 1.5, move: 0.7, ads: 0.14, perShot: 0.5, max: 3.6, recover: 9 },
    recoil: { pattern: [[1.24, 0.11], [1.29, -0.2], [1.33, 0.18]], loopFrom: 0, jitter: 0.16, recover: 15, returnFrac: 0.85, adsMul: 0.85 },
    kick: { back: 0.05, up: 6.8, roll: 2.8, stiff: 320, damp: 21, shake: 0.32 },
  },
  pruef3: {
    id: 'pruef3', name: 'Prüfzug 3', maker: 'Kesselgrat-Werke', line: { de: 'Salvengewehr · drei Schuss je Druck · 24 Patronen', en: 'Burst rifle · three rounds per pull · 24 rounds' }, klasse: { de: 'Salvengewehr', en: 'Burst rifle' },
    grund: { de: 'Drei präzise Schüsse, dann erzwungene Pause. Die Pause gehört den anderen.', en: 'Three tight rounds, then a forced pause. The pause belongs to them.' },
    mode: 'semi', rpm: 900, pellets: 1,
    damage: { near: 38, far: 26, nearM: 13, farM: 35 }, zone: { head: 1.55, torso: 1, limb: 0.85 },
    mag: 24, reserve: 120, reload: { kind: 'mag', time: 1.9, emptyTime: 2.4, insert: 1.42 },
    adsTime: 0.21, adsFov: 0.7, raise: 0.38, drop: 0.3, sprintOut: 0.2, moveMul: 0.94, adsMoveMul: 0.52,
    spread: { hip: 2, move: 0.8, ads: 0.09, perShot: 0.2, max: 5, recover: 8 },
    recoil: { pattern: [[0.46, 0.0], [0.44, 0.08], [0.42, -0.1]], loopFrom: 0, jitter: 0.07, recover: 14, returnFrac: 0.8, adsMul: 0.88 },
    kick: { back: 0.036, up: 2.1, roll: 0.9, stiff: 380, damp: 23, shake: 0.28 },
  },
};
/** Waffen, deren Abzug und Magazine sim/arsenal.ts fuehrt. */
export const SPECIAL: Partial<Record<WeaponId, 'wende16' | 'pruef3'>> = { wende16: 'wende16', pruef3: 'pruef3' };
export const WEAPON_ORDER: WeaponId[] = ['regel76', 'kurz9', 'kahl12', 'fern8', 'amts58', 'wende16', 'pruef3'];

export function damageAt(w: WeaponDef, dist: number): number {
  const d = w.damage;
  if (dist <= d.nearM) return d.near;
  if (dist >= d.farM) return d.far;
  return d.near + ((d.far - d.near) * (dist - d.nearM)) / (d.farM - d.nearM);
}
/** Theoretische Zeit bis zum Abschuss (alle Schuesse treffen, 100 Leben). */
export function ttk(w: WeaponDef, dist: number, zone: Zone = 'torso', pelletHitFrac = 1): number {
  const perShot = damageAt(w, dist) * w.zone[zone] * Math.max(1, Math.round(w.pellets * pelletHitFrac));
  return (Math.ceil(100 / perShot - 1e-9) - 1) * (60 / w.rpm);
}
