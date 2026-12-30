import Synth from './synth.worker?worker&inline';
import { synthAll } from './synth';
export type Room = 'nah' | 'gang' | 'halle';
export interface PlayOpt { gain?: number; rate?: number; pan?: number; wet?: number; delay?: number; lp?: number; /** Feste Variante statt der naechsten. */ pick?: number; /** Eigene Waffe: eigener Weg am Kompressor vorbei, drueckt die Umgebung kurz weg. */ own?: boolean }
/** Alle Klaenge werden im Hintergrund berechnet. Kein Download, keine fremden Aufnahmen. */
export class Sound {
  ctx: AudioContext | null = null; private master!: GainNode; private world!: GainNode; private rooms: Partial<Record<Room, { send: GainNode; conv: ConvolverNode }>> = {}; private room: Room = 'halle'; private buf: Record<string, AudioBuffer[]> = {}; private vol = 0.8; private n = 0; private humOn = false; /** Gleichzeitig klingende Stimmen. */ live = 0;
  constructor(onReady: () => void) { let w: Worker | null = null, got = false, own = false, beat = 0; const take = (name: string, data: Float32Array[], rate = 48000, stereo = false) => { beat = performance.now(); const mk = (ch: Float32Array[]) => { const b = new AudioBuffer({ length: ch[0]!.length, numberOfChannels: ch.length, sampleRate: rate }); ch.forEach((d, i) => b.copyToChannel(d as Float32Array<ArrayBuffer>, i)); return b; }; this.buf[name] = stereo ? [mk(data)] : data.map((d) => mk([d])); if (name.startsWith('ir_') || name === 'hum') this.link(); if (name === 'hum') { got = true; w?.terminate(); onReady(); } };
    /* Manche Umgebungen verbieten Hintergrundprozesse. Dann rechnet das Spiel den Klang selbst. */ const self_ = () => { if (own || got) return; own = true; w?.terminate(); setTimeout(() => synthAll(take), 50); };
    try { w = new Synth(); w.onmessage = (e: MessageEvent<{ name: string; data: Float32Array[]; rate?: number; stereo?: boolean }>) => { if (!own) take(e.data.name, e.data.data, e.data.rate, e.data.stereo); }; w.onerror = (e) => { e.preventDefault(); self_(); }; /* Stille mitten in der Lieferung zaehlt als Ausfall */ beat = performance.now(); const watch = setInterval(() => { if (got || own) clearInterval(watch); else if (performance.now() - beat > 20000) self_(); }, 2000); } catch { self_(); } }
  get names() { return Object.keys(this.buf); }
  /** Muss aus einer Nutzergeste kommen. */
  start() {
    if (this.ctx) { void this.ctx.resume(); return; }
    const c = (this.ctx = new AudioContext({ latencyHint: 'interactive', sampleRate: 48000 })), lim = c.createDynamicsCompressor(), glue = c.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 2; lim.ratio.value = 14; lim.attack.value = 0.001; lim.release.value = 0.07; glue.threshold.value = -16; glue.ratio.value = 2.6; glue.attack.value = 0.006; glue.release.value = 0.16;
    this.master = c.createGain(); this.master.gain.value = this.vol; this.master.connect(lim); lim.connect(c.destination); this.world = c.createGain(); this.world.connect(glue); glue.connect(this.master);
    for (const k of ['nah', 'gang', 'halle'] as Room[]) { const send = c.createGain(), conv = c.createConvolver(); send.gain.value = k === this.room ? 1 : 0; conv.normalize = true; send.connect(conv); conv.connect(this.master); this.rooms[k] = { send, conv }; } this.link();
  }
  /** Raeume und Raumton anschliessen, sobald Kontext und Daten da sind, egal in welcher Reihenfolge. */
  private link() { const c = this.ctx; if (!c || !this.world) return; for (const [k, r] of Object.entries(this.rooms)) { const b = this.buf['ir_' + k]; if (b && !r.conv.buffer) r.conv.buffer = b[0]!; } if (this.buf.hum && !this.humOn) { this.humOn = true; const h = c.createBufferSource(); h.buffer = this.buf.hum[0]!; h.loop = true; const g = c.createGain(); g.gain.value = 0.5; h.connect(g); g.connect(this.world); h.start(); } }
  setVolume(v: number) { this.vol = v; if (this.ctx) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.02); }
  /** Der Raum, in dem man steht, antwortet. Uebergang in etwa 0,2 s. */
  setRoom(r: Room) { if (r === this.room) return; this.room = r; const c = this.ctx; if (!c) return; for (const [k, q] of Object.entries(this.rooms)) q.send.gain.setTargetAtTime(k === r ? 1 : 0, c.currentTime, 0.07); }
  play(name: string, o: PlayOpt = {}) {
    const c = this.ctx, b = this.buf[name]; if (!c || !b || c.state !== 'running' || (this.live > 56 && !o.own)) return;
    const s = c.createBufferSource(), k = this.n++; s.buffer = b[(o.pick ?? k) % b.length]!; s.playbackRate.value = (o.rate ?? 1) * (o.pick === undefined ? 0.975 + ((k * 7) % 11) * 0.005 : 1);
    const g = c.createGain(), t = c.currentTime + (o.delay ?? 0); g.gain.value = o.gain ?? 1; let n: AudioNode = s; if (o.lp && o.lp < 15000) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; f.Q.value = 0.5; n.connect(f); n = f; }
    if (o.pan) { const p = c.createStereoPanner(); p.pan.value = Math.max(-0.9, Math.min(0.9, o.pan)); n.connect(p); n = p; }
    n.connect(g); g.connect(o.own ? this.master : this.world); if (o.wet) { const w = c.createGain(); w.gain.value = o.wet; g.connect(w); for (const q of Object.values(this.rooms)) w.connect(q.send); } if (o.own) { const q = this.world.gain; q.cancelScheduledValues(t); q.setTargetAtTime(0.5, t, 0.004); q.setTargetAtTime(1, t + 0.09, 0.12); }
    this.live++; s.onended = () => { this.live--; g.disconnect(); }; s.start(t);
  }
}
