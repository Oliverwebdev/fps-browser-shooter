/** Klangsynthese im Hintergrund. Rechnet, waehrend das Menue schon steht, und haelt das Spiel nie an. */
import type { WeaponId } from '../data/weapons';
import { Rng } from '../sim/core';
const SR = 48000;
interface Shot { crack: number; body: number; bodyF: number; bodyT: number; noiseLP: number; noiseT: number; mech: number; tail: number; len: number; drive: number; hp: number }
const SHOTS: Record<WeaponId, Shot> = {
  amts58: { crack: 0.9, body: 0.8, bodyF: 210, bodyT: 0.05, noiseLP: 5200, noiseT: 0.055, mech: 0.35, tail: 0.5, len: 0.34, drive: 2.2, hp: 90 },
  kurz9: { crack: 0.7, body: 0.65, bodyF: 260, bodyT: 0.032, noiseLP: 6200, noiseT: 0.038, mech: 0.6, tail: 0.32, len: 0.24, drive: 2, hp: 140 },
  regel76: { crack: 1, body: 1, bodyF: 150, bodyT: 0.07, noiseLP: 4300, noiseT: 0.075, mech: 0.4, tail: 0.6, len: 0.42, drive: 2.8, hp: 60 },
  kahl12: { crack: 0.6, body: 1.4, bodyF: 92, bodyT: 0.13, noiseLP: 2500, noiseT: 0.16, mech: 0.1, tail: 0.95, len: 0.62, drive: 3.4, hp: 35 },
  fern8: { crack: 1.4, body: 1.25, bodyF: 105, bodyT: 0.12, noiseLP: 3400, noiseT: 0.13, mech: 0.1, tail: 1.2, len: 0.75, drive: 3.6, hp: 40 },
};

const send = (name: string, data: Float32Array[]) => (self as unknown as Worker).postMessage({ name, data }, data.map((d) => d.buffer as ArrayBuffer));
function make(len: number, f: (t: number, r: Rng) => number, seed: number) { const d = new Float32Array(Math.ceil(len * SR)), r = new Rng(seed + 1); for (let i = 0; i < d.length; i++) d[i] = f(i / SR, r) * Math.min(1, (d.length - i) / 200); return d; }
function shot(s: Shot, seed: number) {
    const sr = SR; let l1 = 0, l2 = 0, hp = 0, prev = 0, ph = 0;
    return make(s.len, (t, r) => {
      const n = r.next() * 2 - 1, cut = 300 + s.noiseLP * Math.exp(-t / (s.noiseT * 0.9)), a = 1 - Math.exp((-6.283 * cut) / sr); l1 += (n - l1) * a; l2 += (l1 - l2) * a;
      ph += (6.283 * (s.bodyF * (0.38 + 1.5 * Math.exp(-t / 0.014)))) / sr;
      let x = n * s.crack * Math.exp(-t / 0.0022) + l2 * 2.4 * Math.exp(-t / s.noiseT) + Math.sin(ph) * s.body * Math.exp(-t / s.bodyT) + l2 * s.tail * 0.5 * Math.exp(-t / (s.len * 0.28));
      const mt = t - 0.028; if (mt > 0) x += (Math.sin(6.283 * 1850 * mt) + Math.sin(6.283 * 2930 * mt)) * 0.12 * s.mech * Math.exp(-mt / 0.011);
      const y = Math.tanh(x * s.drive) * 0.8, k = Math.exp((-6.283 * s.hp) / sr); hp = k * (hp + y - prev); prev = y; return hp;
    }, seed);
  }

function hall(len: number) { const out = [new Float32Array(len * SR), new Float32Array(len * SR)], r = new Rng(5); for (let ch = 0; ch < 2; ch++) { const d = out[ch]!; let l = 0; for (let i = 0; i < d.length; i++) { const t = i / SR, a = 0.75 * Math.exp(-t * 1.9) + 0.06; l += ((r.next() * 2 - 1) - l) * a; d[i] = l * Math.exp(-t / 0.42) * (t < 0.008 ? 0 : 1); } for (const [t, g] of [[0.013, 0.7], [0.021, 0.55], [0.034, 0.5], [0.058, 0.35], [0.11, 0.3]] as const) d[Math.floor((t + ch * 0.0017) * SR)]! += g; } return out; }

for (const id of ['regel76', 'kurz9', 'kahl12', 'fern8', 'amts58'] as WeaponId[]) send('shot_' + id, [1, 2, 3, 4].map((s) => shot(SHOTS[id], s * 31)));
    const m = (n: string, l: number, f: (t: number, r: Rng) => number, v = 1) => { send(n, Array.from({ length: v }, (_, i) => make(l, f, i * 17 + n.length * 7))); };
    const click = (t: number, f: number, d: number) => (t < 0 ? 0 : (Math.sin(6.283 * f * t) * 0.5 + Math.sin(6.283 * f * 2.76 * t) * 0.3 + Math.sin(6.283 * f * 5.4 * t) * 0.2) * Math.exp(-t / d));
    const nz = (r: Rng, t: number, d: number) => (t < 0 ? 0 : (r.next() * 2 - 1) * Math.exp(-t / d));
    m('magOut', 0.22, (t, r) => click(t, 900, 0.01) * 0.5 + nz(r, t, 0.012) * 0.5 + nz(r, t - 0.03, 0.05) * 0.18, 2);
    m('magIn', 0.22, (t, r) => nz(r, t, 0.02) * 0.25 + click(t - 0.045, 520, 0.018) * 0.8 + nz(r, t - 0.045, 0.012) * 0.7, 2);
    m('bolt', 0.26, (t, r) => click(t, 1300, 0.012) * 0.45 + nz(r, t, 0.03) * 0.35 + click(t - 0.09, 760, 0.018) * 0.8 + nz(r, t - 0.09, 0.016) * 0.8, 2);
    m('pump', 0.4, (t, r) => nz(r, t, 0.05) * 0.4 + click(t - 0.03, 430, 0.02) * 0.6 + nz(r, t - 0.17, 0.05) * 0.45 + click(t - 0.2, 620, 0.022) * 0.9 + nz(r, t - 0.2, 0.012) * 0.7, 2);
    m('shellIn', 0.2, (t, r) => nz(r, t, 0.03) * 0.22 + click(t - 0.04, 680, 0.014) * 0.6 + nz(r, t - 0.045, 0.01) * 0.5, 3);
    m('dry', 0.08, (t, r) => click(t, 1700, 0.006) * 0.6 + nz(r, t, 0.004) * 0.6);
    m('raise', 0.2, (t, r) => nz(r, t, 0.06) * 0.14 + click(t - 0.08, 1100, 0.008) * 0.25, 2);
    m('step', 0.16, (t, r) => nz(r, t, 0.012) * 0.3 + Math.sin(6.283 * (90 - t * 160) * t) * Math.exp(-t / 0.03) * 0.7, 4);
    m('ping', 1.1, (t, r) => (Math.sin(6.283 * 1240 * t) * Math.exp(-t / 0.22) + Math.sin(6.283 * 2115 * t) * 0.6 * Math.exp(-t / 0.13) + Math.sin(6.283 * 3390 * t) * 0.4 * Math.exp(-t / 0.07)) * 0.3 + nz(r, t, 0.005) * 0.6, 3);
    m('hit', 0.06, (t) => Math.sin(6.283 * 1900 * t) * Math.exp(-t / 0.011) * 0.6 + Math.sin(6.283 * 3100 * t) * Math.exp(-t / 0.006) * 0.4);
    m('head', 0.16, (t) => Math.sin(6.283 * 2650 * t) * Math.exp(-t / 0.03) * 0.5 + Math.sin(6.283 * 3980 * t) * Math.exp(-t / 0.022) * 0.4 + Math.sin(6.283 * 5300 * t) * Math.exp(-t / 0.012) * 0.2);
    m('kill', 0.24, (t, r) => Math.sin(6.283 * 640 * t) * Math.exp(-t / 0.035) * 0.6 + Math.sin(6.283 * 960 * Math.max(0, t - 0.055)) * (t > 0.055 ? Math.exp(-(t - 0.055) / 0.05) : 0) * 0.7 + nz(r, t, 0.006) * 0.3);
    m('impact', 0.14, (t, r) => nz(r, t, 0.012) * 0.6 + nz(r, t - 0.02, 0.04) * 0.15, 4);
    m('case', 0.4, (t) => [0, 0.09, 0.15, 0.19].reduce((a, o, i) => a + click(t - o, 4100 + i * 330, 0.012) * (0.4 - i * 0.08), 0), 4);
    m('land', 0.25, (t, r) => Math.sin(6.283 * (75 - t * 90) * t) * Math.exp(-t / 0.06) + nz(r, t, 0.03) * 0.25);
    m('gong', 2.2, (t) => [[392, 0], [523.25, 0.38], [659.25, 0.76]].reduce((a, [f, o]) => { const q = t - o!; return q < 0 ? a : a + (Math.sin(6.283 * f! * q) + 0.35 * Math.sin(6.283 * f! * 2.01 * q)) * Math.exp(-q / 0.5) * 0.22 * Math.min(1, q * 90); }, 0));
    m('stamp', 0.4, (t, r) => Math.sin(6.283 * (110 - t * 180) * t) * Math.exp(-t / 0.05) + nz(r, t, 0.02) * 0.6 + click(t - 0.12, 300, 0.02) * 0.25);
    m('beep', 0.14, (t) => Math.sin(6.283 * 880 * t) * Math.min(1, t * 200) * (t < 0.12 ? 0.4 : 0));

send('hall', hall(1.7));
let lp = 0; send('hum', [make(6, (t, r) => { lp += (r.next() * 2 - 1 - lp) * 0.02; return lp * 1.1 * (0.8 + 0.2 * Math.sin((6.283 * t) / 6)) + Math.sin(6.283 * 50 * t) * 0.012 + Math.sin(6.283 * 100 * t) * 0.008; }, 3)]);
