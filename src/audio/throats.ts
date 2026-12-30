import type { Undead } from '../sim/horde';
import { VOICES } from './synth';
import type { PlayOpt, Sound } from './audio';
import { type Person, person } from '../render/people';
/** Was der Hoerer von einer Stelle mitbekommt: Richtung, Daempfung durch Entfernung und Wand. */
export type Ear = (x: number, z: number, gain: number) => PlayOpt & { d: number };
interface Throat { gen: number; k: number; rate: number; who: Person; next: number; beat: number; atk: boolean; pain: number; pick: number; steps: number }
/** Eine Kehle je Mensch: Stimme, Tonhoehe und Atemtakt bleiben sein Leben lang gleich. Kiefer und Hals veraendern, was herauskommt. */
export class Throats {
  private all = new Map<number, Throat>(); private busy = 0;
  constructor(private snd: Sound, private ear: Ear) {}
  clear() { this.all.clear(); }
  of(u: Undead): Throat { let t = this.all.get(u.id); if (!t || t.gen !== u.gen) { const who = person(u.seed, u.origin, u.role === 'hausmeister', u.bio), h = (n: number) => { const x = Math.sin(u.seed * 733.1 + n * 91.7) * 43758.5; return x - Math.floor(x); }, own = VOICES.map((v, i) => ({ v, i })).filter((q) => q.v.fem === who.fem), k = who.voice ?? own[Math.floor(h(1) * own.length)]!.i; t = { gen: u.gen, k, rate: 0.97 + h(2) * 0.06, who, next: h(3) * 3, beat: 2.4 + h(4) * 3.4, atk: false, pain: 0, pick: Math.floor(h(5) * 3), steps: 0 }; this.all.set(u.id, t); } return t; }
  private say(u: Undead, t: Throat, what: string, gain: number, delay = 0) { if (u.gib & 1) return; const e = this.ear(u.pos.x, u.pos.z, gain); if (e.d > 24) return; /* Offener Hals: nur noch Luft. Zerstoerter Kiefer: dumpf, ohne Mitlaute */ const thr = t.who.wound === 2, jaw = t.who.wound === 1; this.snd.play(`v${t.k}_${thr ? 'atem' : what}`, { ...e, gain: e.gain! * (thr ? 1.5 : jaw ? 1.25 : 1), rate: t.rate * (thr ? (what === 'schlag' || what === 'schmerz' ? 1.7 : 1.05) : 1), lp: Math.min(e.lp ?? 12000, jaw ? 1150 : 12000), pick: t.pick++, delay, wet: 0.3 + Math.min(0.4, e.d * 0.03) }); }
  /** Jedes Bild: Atemtakt, Klage, Ansage vor dem Schlag. Nahe Menschen zuerst, hoechstens sieben Stimmen auf einmal. */
  update(dt: number, list: Undead[]) {
    this.busy = Math.max(0, this.busy - dt * 5.5); for (const u of list) { if (!u.alive || u.role === 'pruefkoerper') continue; const t = this.of(u); t.next -= dt; t.pain -= dt; const a = u.atkT >= 0; if (a && !t.atk) { const e = this.ear(u.pos.x, u.pos.z, 0.95); this.snd.play('aufsatz', { ...e, wet: 0.15 }); this.say(u, t, 'schlag', 0.8, 0.03); t.next = 1.5; } t.atk = a;
      if (t.next <= 0) { const d = this.ear(u.pos.x, u.pos.z, 1).d; t.next = t.beat * (0.75 + ((t.pick * 37) % 10) * 0.06); if (d > 22 || this.busy > 6 || u.down >= 0) continue; this.busy++; const q = (t.pick * 13 + u.id) % 10; this.say(u, t, d < 3.5 ? 'ruhe' : q < 5 ? 'ruhe' : 'klage', d < 3.5 ? 0.6 : 0.72); } }
  }
  hurt(u: Undead) { const t = this.of(u); if (t.pain > 0 || !u.alive) return; t.pain = 0.55; t.next = Math.max(t.next, 0.9); this.say(u, t, 'schmerz', 0.6, 0.03); }
  die(u: Undead) { this.say(u, this.of(u), 'tod', 0.75, 0.05); }
  /** Atem folgt den Schritten, jeder in seinem Verhaeltnis. */ step(u: Undead, bad: boolean, g: { stomp?: number; toe?: number }) { const t = this.of(u), e = this.ear(u.pos.x, u.pos.z, (bad ? 0.34 : 0.3) * (1 + (g.stomp ?? 0) * 0.5 - (g.toe ?? 0) * 0.35)); if (++t.steps % t.who.breath === 0 && e.d < 9 && u.atkT < 0 && t.pain <= 0) this.say(u, t, 'atem', 0.42); if (e.d < 13) this.snd.play(bad ? 'zdrag' : 'zstep', { ...e, wet: 0.16, rate: 0.9 + this.of(u).who.girth * -0.08 + u.seed * 0.15 }); }
}
