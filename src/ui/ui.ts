import './style.css';
import { T } from './text';
import { type Settings, TOUCH_DEFAULT, save } from './settings';
import type { Controls } from '../input/input';
import type { DrillResult } from '../sim/range';
import { WEAPONS } from '../data/weapons';
import type { WeaponDef } from '../data/weapons';
import type { Player } from '../sim/player';
import { MOVE } from '../data/movement';
import { DRILL_COUNT } from '../sim/range';

const el = <K extends keyof HTMLElementTagNameMap>(t: K, c = '', h = '') => { const e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; };
export class Ui {
  hud = el('div', 'hud'); private ammo = el('div', 'ammo', '<b></b><i></i><span></span>'); private x = el('div', 'x', '<i></i><i></i><i></i><i></i>'); private hm = el('div', 'hm', '<i></i><i></i><i></i><i></i>'); private cap = el('div', 'cap'); private drill = el('div', 'drill'); private count = el('div', 'count'); private scope = el('div', 'scope', '<u></u>'); private menu = el('div', 'menu'); private cert: HTMLElement | null = null; private tune: HTMLElement | null = null; private rot = el('div', 'rot'); private pause = el('button', 'pausebtn', 'II');
  private hmT = 0; private capT = 0; private last = ''; private started = false; onPlay = () => {}; onChange = () => {}; onPauseBtn = () => {};
  constructor(private root: HTMLElement, public set: Settings, private ctl: Controls) {
    root.classList.toggle('istouch', ctl.touch); this.hud.append(this.scope, this.x, this.hm, this.ammo, this.drill, this.count, this.cap); if (!ctl.touch) ctl.root.hidden = true; this.pause.ariaLabel = 'Pause'; this.pause.hidden = !ctl.touch; this.pause.onclick = () => this.onPauseBtn(); root.append(this.hud, ctl.root, this.pause, this.menu, this.rot); this.drill.hidden = this.count.hidden = true; this.showMenu(); this.playing(false);
  }
  get t() { return T[this.set.lang]; }
  playing(on: boolean) { this.menu.hidden = on; this.hud.style.opacity = on ? '1' : '0'; this.ctl.root.style.visibility = on ? 'visible' : 'hidden'; this.pause.style.visibility = on ? 'visible' : 'hidden'; if (on) { this.started = true; } else { this.cert?.remove(); this.cert = null; this.showMenu(); } }
  showMenu() {
    const t = this.t, d = el('div'); document.documentElement.lang = this.set.lang; this.rot.textContent = t.rotate;
    d.append(el('h1', '', 'DAUERDIENST'), el('p', '', t.place), el('p', '', t.how), el('p', '', `${t.best}: ${this.set.best || t.none}`)); const r = el('div', 'row'), go = el('button', 'go', this.started ? t.resume : t.play), s = el('button', '', t.settings); go.onclick = () => this.onPlay(); s.onclick = () => this.showSettings(); r.append(go, s); d.append(r);
    if (!this.ctl.touch) d.append(el('div', 'keys', [[t.kmove, 'W A S D'], [t.kfire, t.mouseL], [t.kads, t.mouseR], [t.kreload, 'R'], [t.ksprint, 'Shift'], [t.kcrouch, 'C'], [t.kjump, t.space], [t.kswap, t.wheel]].map(([a, b]) => `<b>${a}</b><span>${b}</span>`).join(''))); this.menu.replaceChildren(d);
  }
  private slider(g: HTMLElement, name: string, min: number, max: number, step: number, get: () => number, put: (v: number) => void) { const l = el('label', '', `<span>${name}</span>`), i = el('input'), o = el('output'); i.type = 'range'; i.min = String(min); i.max = String(max); i.step = String(step); i.value = String(get()); const f = () => { o.textContent = String(+(+i.value).toFixed(3)); }; f(); i.oninput = () => { put(+i.value); f(); this.onChange(); }; l.append(i, o); g.append(l); }
  showSettings() {
    const t = this.t, s = this.set, d = el('div'), g = el('div', 'set'), touch = this.ctl.touch; d.append(el('h2', '', t.settings)); const sl = (n: string, k: 'sens' | 'adsSens' | 'touchSens' | 'fov' | 'volume' | 'shake' | 'assist', a: number, b: number, c: number) => this.slider(g, n, a, b, c, () => s[k], (v) => { s[k] = v; save(s); });
    if (touch) sl(t.touchSens, 'touchSens', 0.2, 3, 0.05); else sl(t.sens, 'sens', 0.1, 4, 0.05); sl(t.adsSens, 'adsSens', 0.2, 2, 0.05); if (touch) sl(t.assist, 'assist', 0, 1, 0.1); sl(t.fov, 'fov', 70, 115, 1); sl(t.volume, 'volume', 0, 1, 0.05); sl(t.shake, 'shake', 0, 1, 0.1);
    const ck = (n: string, k: 'invertY' | 'toggleAds' | 'autoFire') => { const l = el('label', '', `<span>${n}</span>`), i = el('input'); i.type = 'checkbox'; i.checked = s[k]; i.onchange = () => { s[k] = i.checked; save(s); this.onChange(); }; l.append(i); g.append(l); }; ck(t.invertY, 'invertY'); if (touch) ck(t.autoFire, 'autoFire'); else ck(t.toggleAds, 'toggleAds');
    const sel = (n: string, o: [string, string][], v: string, f: (v: string) => void) => { const l = el('label', '', `<span>${n}</span>`), q = el('select'); for (const [a, b] of o) q.add(new Option(b, a, false, a === v)); q.onchange = () => { f(q.value); save(s); this.onChange(); }; l.append(q); g.append(l); };
    sel(t.quality, Object.entries(t.q), s.quality, (v) => { s.quality = v as Settings['quality']; }); sel(t.lang, [['de', 'Deutsch'], ['en', 'English']], s.lang, (v) => { s.lang = v as 'de' | 'en'; this.showSettings(); });
    const r = el('div', 'row'), b = el('button', '', t.back); b.onclick = () => this.showMenu(); r.append(b); if (touch) { const e = el('button', '', t.layout); e.onclick = () => this.startEdit(); r.append(e); } d.append(g, r); this.menu.replaceChildren(d);
  }
  private startEdit() {
    const t = this.t, c = this.ctl; this.menu.hidden = true; c.editing = true; c.root.style.visibility = 'visible'; const b = el('div', 'edit', `<span>${t.size}</span>`), i = el('input'), r = el('button', '', t.reset), ok = el('button', '', t.done); i.type = 'range'; i.min = '0.7'; i.max = '2'; i.step = '0.05'; const sync = () => { i.value = String(this.set.touch[c.selected].s); }; sync(); c.onSelect = sync;
    i.oninput = () => { this.set.touch[c.selected].s = +i.value; c.layout(); }; r.onclick = () => { Object.assign(this.set.touch, structuredClone(TOUCH_DEFAULT)); c.layout(); sync(); }; ok.onclick = () => { c.editing = false; save(this.set); b.remove(); this.menu.hidden = false; c.root.style.visibility = 'hidden'; document.querySelectorAll('.tb.sel').forEach((e) => e.classList.remove('sel')); }; b.append(i, r, ok); this.root.append(b);
  }
  hit(zone: string, kill: boolean) { this.hm.className = `hm${zone === 'head' ? ' head' : ''}${kill ? ' kill' : ''}`; this.hmT = kill ? 0.34 : 0.17; }
  say(s: string, sec = 3.5) { this.cap.textContent = s; this.capT = sec; }
  frame(p: Player, dt: number, fovV: number, mode: string, tLeft: number, kills: number) {
    const w = p.def, g = p.gun, k = `${g.mag}/${g.reserve}/${w.id}/${p.state}`; if (k !== this.last) { this.last = k; this.ammo.children[0]!.textContent = String(g.mag); this.ammo.children[1]!.textContent = w.reload.kind ? '∞' : ''; this.ammo.children[2]!.textContent = p.state.startsWith('reload') ? this.t.reloadHint : `${w.name}, ${w.klasse[this.set.lang]}`; this.ammo.classList.toggle('low', g.mag <= w.mag * 0.25); }
    const px = (Math.tan((p.spreadNow() * Math.PI) / 180) / Math.tan((fovV * Math.PI) / 360)) * (innerHeight / 2) + 2, i = this.x.children as HTMLCollectionOf<HTMLElement>; i[0]!.style.left = px + 'px'; i[1]!.style.left = -px - 9 + 'px'; i[2]!.style.top = px + 'px'; i[3]!.style.top = -px - 9 + 'px'; this.x.style.opacity = String(Math.max(0, 1 - p.ads * 1.7) * (p.sprinting ? 0.25 : 1));
    this.hud.style.boxShadow = p.hp < 99 ? `inset 0 0 ${26}vmin rgba(150,20,10,${((100 - p.hp) / 100) * 0.85})` : ''; this.hmT -= dt; const f = Math.max(0, this.hmT / (this.hm.classList.contains('kill') ? 0.34 : 0.17)); this.hm.style.opacity = String(Math.min(1, f * 2)); this.hm.style.transform = `scale(${1 + f * f * 0.45})`; this.capT -= dt; this.cap.style.opacity = this.capT > 0 ? '1' : '0'; this.scope.style.opacity = w.mode === 'bolt' && p.ads > 0.86 ? '1' : '0';
    this.count.hidden = mode !== 'countdown'; if (mode === 'countdown') this.count.textContent = `${this.t.ready}: ${Math.max(1, Math.ceil((2.4 - tLeft) / 0.8))}`; this.drill.hidden = mode !== 'drill'; if (mode === 'drill') this.drill.innerHTML = `<span>${this.t.targets} <b>${kills}/${DRILL_COUNT}</b></span><span>${this.t.time} <b>${tLeft.toFixed(1)}</b></span>`;
  }
  certificate(r: DrillResult, best: boolean) { const t = this.t, c = el('div', 'cert'); const nf = (n: number, d: number) => n.toLocaleString(this.set.lang, { minimumFractionDigits: d, maximumFractionDigits: d }); c.innerHTML = `<h2>${t.cert}</h2><dl><dt>${t.time}</dt><dd>${nf(r.time, 1)} s</dd><dt>${t.acc}</dt><dd>${nf(Math.min(100, (r.hits / Math.max(1, r.shots)) * 100), 0)} %</dd><dt>${t.heads}</dt><dd>${r.heads}</dd><dt>${t.score}</dt><dd>${r.score}</dd></dl>${best ? `<b>${t.newBest}</b>` : ''}<div class="stamp">${t.grade[r.grade]}</div><p>${t.note[r.grade]}</p>`; this.cert?.remove(); this.hud.append((this.cert = c)); setTimeout(() => { c.remove(); if (this.cert === c) this.cert = null; }, 8000); }
  /** F2: Spielgefuehl live nachschaerfen. "Kopieren" liefert die Werte als JSON. */
  toggleTune(w: WeaponDef, view: { kick: number; sway: number; bob: number }) {
    if (this.tune) { this.tune.remove(); this.tune = null; return false; } const b = el('div', 'tune', `<h2>${w.name}</h2>`), g = el('div', 'set'); type Num = Record<string, number>; const o = (n: string, x: object, k: string, a: number, z: number, s: number) => this.slider(g, n, a, z, s, () => (x as Num)[k]!, (v) => { (x as Num)[k] = v; });
    o('Schaden nah', w.damage, 'near', 1, 150, 1); o('Schaden fern', w.damage, 'far', 1, 150, 1); o('Kadenz', w, 'rpm', 40, 1200, 10); o('Anschlag s', w, 'adsTime', 0.05, 0.6, 0.01); o('Streuung Hüfte', w.spread, 'hip', 0, 9, 0.1); o('Streuung je Schuss', w.spread, 'perShot', 0, 1.5, 0.01); o('Rückstoß zurück', w.recoil, 'recover', 2, 30, 0.5); o('Rückstoß Anteil', w.recoil, 'returnFrac', 0, 1, 0.05); o('Stoß hinten', w.kick, 'back', 0, 0.3, 0.005); o('Stoß hoch', w.kick, 'up', 0, 20, 0.1); o('Feder', w.kick, 'stiff', 60, 700, 5); o('Dämpfung', w.kick, 'damp', 5, 50, 1); o('Bildstoß gesamt', view, 'kick', 0, 2, 0.05); o('Trägheit', view, 'sway', 0, 2, 0.05); o('Gehwippen', view, 'bob', 0, 2, 0.05); o('Gehen m/s', MOVE, 'walk', 3, 7, 0.1); o('Sprint m/s', MOVE, 'sprint', 4, 10, 0.1); o('Sprungkraft', MOVE, 'jump', 3, 9, 0.1);
    const c = el('button', '', 'Kopieren'); c.onclick = () => void navigator.clipboard?.writeText(JSON.stringify({ WEAPONS, MOVE, view }, null, 1)); b.append(g, c); this.root.append((this.tune = b)); return true;
  }
}
