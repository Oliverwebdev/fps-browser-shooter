import Synth from './synth.worker?worker&inline';
import { synthAll } from './synth';
/** Alle Klaenge werden im Hintergrund berechnet. Kein Download, keine fremden Aufnahmen. */
export class Sound {
  ctx: AudioContext | null = null; private master!: GainNode; private wet!: GainNode; private conv: ConvolverNode | null = null; private buf: Record<string, AudioBuffer[]> = {}; private vol = 0.8; private pick = 0; private humOn = false;
  constructor(onReady: () => void) { let w: Worker | null = null, got = false, own = false, beat = 0; const take = (name: string, data: Float32Array[]) => { beat = performance.now(); const mk = (ch: Float32Array[]) => { const b = new AudioBuffer({ length: ch[0]!.length, numberOfChannels: ch.length, sampleRate: 48000 }); ch.forEach((d, i) => b.copyToChannel(d as Float32Array<ArrayBuffer>, i)); return b; }; this.buf[name] = name === 'hall' ? [mk(data)] : data.map((d) => mk([d])); this.link(); if (name === 'hum') { got = true; w?.terminate(); onReady(); } };
    /* Manche Umgebungen verbieten Hintergrundprozesse. Dann rechnet das Spiel den Klang selbst. */ const self_ = () => { if (own || got) return; own = true; w?.terminate(); setTimeout(() => synthAll(take), 50); };
    try { w = new Synth(); w.onmessage = (e: MessageEvent<{ name: string; data: Float32Array[] }>) => { if (!own) take(e.data.name, e.data.data); }; w.onerror = (e) => { e.preventDefault(); self_(); }; /* Stille mitten in der Lieferung zaehlt als Ausfall */ beat = performance.now(); const watch = setInterval(() => { if (got || own) clearInterval(watch); else if (performance.now() - beat > 20000) self_(); }, 2000); } catch { self_(); } }
  /** Muss aus einer Nutzergeste kommen. */
  start() {
    if (this.ctx) { void this.ctx.resume(); return; }
    const c = (this.ctx = new AudioContext({ latencyHint: 'interactive', sampleRate: 48000 })), comp = c.createDynamicsCompressor(); comp.threshold.value = -9; comp.ratio.value = 5; comp.attack.value = 0.002; comp.release.value = 0.12;
    this.master = c.createGain(); this.master.gain.value = this.vol; this.master.connect(comp); comp.connect(c.destination); this.wet = c.createGain(); this.wet.gain.value = 0.5; this.conv = c.createConvolver(); this.wet.connect(this.conv); this.conv.connect(this.master); this.link();
  }
  /** Hall und Raumton anschliessen, sobald Kontext und Daten da sind, egal in welcher Reihenfolge. */
  private link() { const c = this.ctx; if (!c || !this.conv) return; if (this.buf.hall && !this.conv.buffer) this.conv.buffer = this.buf.hall[0]!; if (this.buf.hum && !this.humOn) { this.humOn = true; const h = c.createBufferSource(); h.buffer = this.buf.hum[0]!; h.loop = true; const g = c.createGain(); g.gain.value = 0.5; h.connect(g); g.connect(this.master); h.start(); } }
  setVolume(v: number) { this.vol = v; if (this.ctx) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.02); }
  play(name: string, o: { gain?: number; rate?: number; pan?: number; wet?: number; delay?: number; lp?: number } = {}) {
    const c = this.ctx, b = this.buf[name]; if (!c || !b || c.state !== 'running') return;
    const s = c.createBufferSource(); s.buffer = b[this.pick++ % b.length]!; s.playbackRate.value = (o.rate ?? 1) * (0.975 + ((this.pick * 7) % 11) * 0.005);
    const g = c.createGain(); g.gain.value = o.gain ?? 1; let n: AudioNode = s; if (o.lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; n.connect(f); n = f; }
    if (o.pan) { const p = c.createStereoPanner(); p.pan.value = Math.max(-0.9, Math.min(0.9, o.pan)); n.connect(p); n = p; }
    n.connect(g); g.connect(this.master); if (o.wet) { const w = c.createGain(); w.gain.value = o.wet; g.connect(w); w.connect(this.wet); } s.start(c.currentTime + (o.delay ?? 0));
  }
}
