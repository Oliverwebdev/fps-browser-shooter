import { type Input, emptyInput } from '../sim/player';
import { clamp } from '../sim/core';
import type { Settings, TouchId } from '../ui/settings';
export const isTouch = () => matchMedia('(pointer: coarse)').matches || new URLSearchParams(location.search).has('touch');
/** Maus, Tastatur und Touch schreiben in denselben Eingabezustand. */
export class Controls {
  yaw = 0; pitch = 0; active = false; touch = isTouch(); lookMul = 1; dx = 0; dy = 0; swapTo = -1; adsOn = false; lastFireAt = 0; onPause = () => {}; editing = false;
  private k = new Set<string>(); /** Kurze Tipper zwischen zwei Bildern: gelten genau einen Simulationsschritt. */ private tap = new Set<string>(); private mouse = 0; private stick = { id: -1, x: 0, y: 0, mx: 0, mz: 0 }; private look = new Map<number, { x: number; y: number; t: number }>(); private btn = new Map<number, TouchId>(); private crouchT = false; auto = false;
  root = document.createElement('div'); private els = {} as Record<TouchId, HTMLElement>; private base = document.createElement('div'); private knob = document.createElement('div');
  constructor(cv: HTMLElement, private set: Settings, private weapons: () => number, private cur: () => number) {
    addEventListener('keydown', (e) => { if (!this.active) return; if (['Space', 'Tab', 'ControlLeft', 'KeyC'].includes(e.code)) e.preventDefault(); if (e.repeat) return; this.k.add(e.code); this.tap.add(e.code); const n = /^Digit([1-9])$/.exec(e.code); if (n && +n[1]! <= weapons()) this.swapTo = +n[1]! - 1; if (e.code === 'KeyQ') this.next(1); });
    addEventListener('keyup', (e) => this.k.delete(e.code)); addEventListener('blur', () => { if (this.active) this.onPause(); this.release(); });
    cv.addEventListener('mousedown', (e) => { if (!this.active || this.touch) return; this.mouse |= 1 << e.button; if (e.button === 0) { this.lastFireAt = e.timeStamp; this.tap.add('fire'); } if (e.button === 2 && set.toggleAds) this.adsOn = !this.adsOn; });
    addEventListener('mouseup', (e) => { this.mouse &= ~(1 << e.button); }); addEventListener('contextmenu', (e) => e.preventDefault());
    addEventListener('wheel', (e) => { if (this.active && this.klinge) { this.winkel += Math.sign(e.deltaY) * 0.14; this.bewegt = true; } else if (this.active) this.next(Math.sign(e.deltaY)); }, { passive: true });
    addEventListener('mousemove', (e) => { if (!this.active || this.touch) return; if (document.pointerLockElement) { this.turn(e.movementX * 0.0022 * set.sens, e.movementY * 0.0022 * set.sens); return; } if (!this.free) return;
      // Ohne eingefangene Maus: normale Bewegung dreht den Blick, am Rand dreht er weiter
      const m = this.mouseAt; if (m) this.turn((e.clientX - m.x) * 0.0022 * set.sens, (e.clientY - m.y) * 0.0022 * set.sens); this.mouseAt = { x: e.clientX, y: e.clientY }; });
document.documentElement.addEventListener('mouseleave', () => { this.mouseAt = null; }); // draussen sofort still, drinnen zaehlt erst die naechste echte Bewegung
    addEventListener('keydown', (e) => { if (e.code === 'Escape' && this.active && this.free) this.onPause(); });
    document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement) { this.free = false; return; } if (!document.pointerLockElement && this.active && !this.touch) this.onPause(); });
    this.buildTouch();
  }
  /** Ersatz, wenn der Browser das Einfangen der Maus verweigert (etwa in einer eingebetteten Seite). */
free = false; private mouseAt: { x: number; y: number } | null = null; ads = 0;
  setFree(on: boolean) { this.free = on; this.mouseAt = null; }
  /** Am Bildrand weiterdrehen, quadratisch ansteigend. Werte von GPT: 270 und 110 Grad je Sekunde, im Anschlag 100 und 45. */
  edge(dt: number) { /* Drehen per Taste: Y und X auf deutscher, Z und X auf englischer Tastatur */ const kt = this.active ? (this.k.has('KeyX') ? 1 : 0) - (this.k.has('KeyZ') ? 1 : 0) : 0; if (kt) this.turn((kt * (150 - 90 * this.ads) * dt * Math.PI) / 180 / this.lookMul, 0); const m = this.mouseAt; if (!this.free || !this.active || !m || document.pointerLockElement) return; const f = (v: number, s: number, b: number) => (v < b ? -(1 - Math.max(0, v) / b) : v > s - b ? 1 - Math.max(0, s - v) / b : 0), x = f(m.x, innerWidth, clamp(innerWidth * 0.08, 32, 96)), y = f(m.y, innerHeight, clamp(innerHeight * 0.06, 24, 64)), k = (dt * Math.PI) / 180 / this.lookMul; if (x || y) this.turn(x * Math.abs(x) * (270 - 170 * this.ads) * k, y * Math.abs(y) * (110 - 65 * this.ads) * k); }
  private next(d: number) { this.swapTo = (this.cur() + d + this.weapons()) % this.weapons(); }
  turn(x: number, y: number) { if (this.klinge) { this.zielen(x, y); x *= 0.22; y *= 0.22; } x *= this.lookMul; y *= this.lookMul * (this.set.invertY ? -1 : 1); this.yaw -= x; this.pitch = clamp(this.pitch - y, -1.5, 1.5); this.dx += x; this.dy += y; }
  /** Machete: V halten zielt, die Mausbewegung legt den Schnitt, Loslassen oder Klick schlaegt zu. Kurz tippen: schneller Diagonalhieb. */ hatKlinge = false; klinge = false; winkel = 0.7; seit = 0; private zug = { x: 0, y: 0 }; private bewegt = false; private seite = 1; private hieb: number | undefined;
  private zielen(x: number, y: number) { const z = this.zug, l = Math.hypot(x, y); if (l < 1e-4) return; const k = Math.min(0.5, l * 14); z.x += (x / l - z.x) * k; z.y += (y / l - z.y) * k; if (Math.hypot(z.x, z.y) > 0.25) { this.winkel = Math.atan2(z.y, -z.x); this.bewegt = true; } }
  private schneide(v: boolean, tipp: boolean) { if (!this.hatKlinge) return; if (v && !this.klinge) { this.klinge = true; this.seit = performance.now(); this.bewegt = false; this.zug.x = this.zug.y = 0; } if ((!v && this.klinge) || (tipp && !v)) { const kurz = (tipp && !this.klinge) || (performance.now() - this.seit < 170 && !this.bewegt); if (kurz) { this.seite = -this.seite; this.winkel = this.seite > 0 ? 0.65 : Math.PI - 0.55; } this.hieb = this.winkel; this.klinge = false; } }
  release() { this.klinge = false; this.hieb = undefined; this.k.clear(); this.tap.clear(); this.mouseAt = null; this.mouse = 0; this.stick.id = -1; this.stick.mx = this.stick.mz = 0; this.look.clear(); this.btn.clear(); this.base.style.opacity = '0'; for (const e of Object.values(this.els)) e.classList.remove('on'); }
  read(): Input {
    const i = emptyInput(), k = this.k, tp = this.tap, has = (b: TouchId) => [...this.btn.values()].includes(b);
    i.mx = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0) + this.stick.mx; i.mz = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0) + this.stick.mz;
    i.yaw = this.yaw; i.pitch = this.pitch; i.fire = !!(this.mouse & 1) || has('fire') || tp.has('fire') || this.auto; i.ads = this.touch || this.set.toggleAds ? this.adsOn : !!(this.mouse & 4);
    i.sprint = k.has('ShiftLeft') || (this.stick.mz > 0.92 && Math.abs(this.stick.mx) < 0.45 && !this.adsOn); i.crouch = k.has('ControlLeft') || k.has('KeyC') || this.crouchT; i.jump = k.has('Space') || has('jump') || tp.has('Space') || tp.has('jump'); i.reload = k.has('KeyR') || has('reload') || tp.has('KeyR') || tp.has('reload'); i.use = k.has('KeyE') || k.has('KeyF') || has('use') || tp.has('KeyE') || tp.has('KeyF') || tp.has('use'); i.melee = k.has('KeyV') || has('melee') || tp.has('KeyV') || tp.has('melee'); this.schneide(k.has('KeyV') || has('melee'), tp.has('KeyV') || tp.has('melee')); if (this.klinge) { i.klinge = true; if (tp.has('fire')) { this.hieb = this.winkel; this.bewegt = true; } i.fire = i.ads = false; i.sprint = false; } if (this.hieb !== undefined) { i.hieb = this.hieb; this.hieb = undefined; } i.flip = k.has('KeyT') || has('flip') || tp.has('KeyT') || tp.has('flip'); i.swap = this.swapTo; this.swapTo = -1; tp.clear();
    if (i.sprint && !i.fire && this.crouchT) this.crouchT = false; return i;
  }
  private buildTouch() {
    const r = this.root; r.className = 'touch'; this.base.className = 'stick'; this.knob.className = 'knob'; this.base.append(this.knob); r.append(this.base);
    const ico: Record<TouchId, string> = { fire: '<circle cx="12" cy="12" r="4"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>', ads: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="1.4"/>', reload: '<path d="M19 12a7 7 0 1 1-2-5M17 2v5h-5"/>', jump: '<path d="M5 14l7-7 7 7M5 20l7-7 7 7"/>', crouch: '<path d="M5 6l7 7 7-7M4 19h16"/>', swap: '<path d="M4 8h14l-4-4M20 16H6l4 4"/>', use: '<path d="M7 12V6a1.6 1.6 0 0 1 3.200 0v5V4.500a1.600 1.600 0 0 1 3.200 0V11V6a1.600 1.600 0 0 1 3.200 0v8a6 6 0 0 1-6 6c-3 0-4.500-2-6.500-6"/>', melee: '<path d="M4 20l9-9M13 11l5-7 2 2-7 5zM9 11l4 4"/>', flip: '<path d="M8 3v8h4V3zM13 13v4h8v-4zM5 15a7 7 0 0 0 5 5M10 17v3H7"/>' };
    for (const id of Object.keys(ico) as TouchId[]) { const b = document.createElement('div'); b.className = 'tb ' + id; b.dataset.id = id; b.innerHTML = `<svg viewBox="0 0 24 24">${ico[id]}</svg>`; r.append(b); this.els[id] = b; }
    this.layout(); addEventListener('resize', () => this.layout());
    r.addEventListener('pointerdown', (e) => {
      if (!this.active || this.editing) return; e.preventDefault(); const id = (e.target as HTMLElement).closest<HTMLElement>('.tb')?.dataset.id as TouchId | undefined; try { r.setPointerCapture(e.pointerId); } catch { /* Testeingaben haben keinen echten Zeiger */ }
      if (id) { this.btn.set(e.pointerId, id); this.tap.add(id); this.els[id].classList.add('on'); if (id === 'fire') this.lastFireAt = e.timeStamp; if (id === 'ads') this.adsOn = !this.adsOn; if (id === 'crouch') this.crouchT = !this.crouchT; if (id === 'swap') this.next(1); this.look.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp }); return; }
      if (e.clientX < innerWidth * 0.45 && this.stick.id < 0) { this.stick = { id: e.pointerId, x: e.clientX, y: e.clientY, mx: 0, mz: 0 }; this.base.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; this.base.style.opacity = '1'; this.knob.style.transform = ''; } else this.look.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp });
    });
    r.addEventListener('pointermove', (e) => {
      if (e.pointerId === this.stick.id) { const R = 56, x = e.clientX - this.stick.x, y = e.clientY - this.stick.y, l = Math.hypot(x, y), m = Math.min(1, Math.max(0, l - 6) / (R - 6)), a = l || 1; this.stick.mx = (x / a) * m; this.stick.mz = (-y / a) * m; this.knob.style.transform = `translate(${(x / a) * Math.min(l, R)}px,${(y / a) * Math.min(l, R)}px)`; return; }
      const L = this.look.get(e.pointerId); if (!L) return; const x = e.clientX - L.x, y = e.clientY - L.y, dt = Math.max(4, e.timeStamp - L.t), sp = Math.hypot(x, y) / dt, acc = 0.85 + Math.min(1.1, sp * 0.55); L.x = e.clientX; L.y = e.clientY; L.t = e.timeStamp; this.turn(x * 0.0052 * this.set.touchSens * acc, y * 0.0042 * this.set.touchSens * acc);
    });
    const up = (e: PointerEvent) => { if (e.pointerId === this.stick.id) { this.stick.id = -1; this.stick.mx = this.stick.mz = 0; this.base.style.opacity = '0'; } this.look.delete(e.pointerId); const b = this.btn.get(e.pointerId); if (b) { this.btn.delete(e.pointerId); this.els[b].classList.remove('on'); } }; r.addEventListener('pointerup', up); r.addEventListener('pointercancel', up);
    // Tasten verschieben
    let drag: { id: TouchId; pid: number } | null = null; r.addEventListener('pointerdown', (e) => { if (!this.editing) return; const id = (e.target as HTMLElement).closest<HTMLElement>('.tb')?.dataset.id as TouchId | undefined; if (id) { drag = { id, pid: e.pointerId }; this.selected = id; for (const [k, v] of Object.entries(this.els)) v.classList.toggle('sel', k === id); this.onSelect(id); } });
    addEventListener('pointermove', (e) => { if (!drag || drag.pid !== e.pointerId) return; const s = Math.min(innerWidth, innerHeight) / 100, t = this.set.touch[drag.id]; t.x = clamp((innerWidth - e.clientX) / s, 6, innerWidth / s - 6); t.y = clamp((innerHeight - e.clientY) / s, 6, innerHeight / s - 6); this.layout(); }); addEventListener('pointerup', () => { drag = null; });
  }
  selected: TouchId = 'fire'; onSelect: (id: TouchId) => void = () => {};
  layout() { const s = Math.min(innerWidth, innerHeight) / 100; for (const [id, e] of Object.entries(this.els)) { const t = this.set.touch[id as TouchId], d = Math.max(48, 15 * s * t.s); e.style.width = e.style.height = d + 'px'; e.style.right = t.x * s - d / 2 + 'px'; e.style.bottom = t.y * s - d / 2 + 'px'; } }
  /** Tasten, die nur manchmal Sinn haben, erscheinen nur dann. */
  context(use: boolean, melee: boolean, flip = false) { if (this.editing) return; this.els.flip.style.visibility = flip ? '' : 'hidden'; this.els.use.style.visibility = use ? '' : 'hidden'; this.els.melee.style.visibility = melee ? '' : 'hidden'; }
  sync() { this.els.ads.classList.toggle('held', this.adsOn); this.els.crouch.classList.toggle('held', this.crouchT); }
}
