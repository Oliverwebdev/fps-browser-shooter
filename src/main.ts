import * as THREE from 'three';
import { DEG, DT, Rng, clamp, dirFrom, rayWorld, v3 } from './sim/core';
import { Player, type SimEvent } from './sim/player';
import { Range } from './sim/range';
import { WEAPONS, WEAPON_ORDER } from './data/weapons';
import { OFFICE_LAMP, RANGE_BOXES, RANGE_LIGHTS, RANGE_SPAWN } from './data/range';
import { Office } from './render/office';
import { TargetView, buildWorld, rangeDressing } from './render/world';
import { glowTex } from './render/textures';
import { ViewModel } from './render/view';
import { Fx } from './render/fx';
import { Sound } from './audio/audio';
import { Controls } from './input/input';
import { load, save } from './ui/settings';
import { Ui } from './ui/ui';
import { FlowField, Horde } from './sim/horde';
import { HordeView } from './render/undead';

const marks: Record<string, number> = {}; const mark = (n: string) => { marks[n] ??= Math.round(performance.now()); };
mark('script');
/** #frisch: macht jeden Shader einmalig. Nur so misst man einen echten Kaltstart, denn sonst hilft der Zwischenspeicher des Grafiktreibers. */
if (location.hash.startsWith('#frisch')) THREE.ShaderChunk.opaque_fragment += `\ngl_FragColor.r += ${(Math.random() * 1e-6).toFixed(12)};\n`;
const set = load(), cv = document.querySelector<HTMLCanvasElement>('#c')!, small = Math.min(screen.width, screen.height) < 500;
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); R.autoClear = false; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; R.info.autoReset = false;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0d1011); scene.fog = new THREE.FogExp2(0x1b1e1b, 0.0125); const cam = new THREE.PerspectiveCamera(60, 1, 0.05, 120);
// Umgebungslicht fuer Metall: dunkler Raum mit Leuchtbaendern
const envS = new THREE.Scene(); envS.add(new THREE.Mesh(new THREE.BoxGeometry(12, 5, 12), new THREE.MeshBasicMaterial({ color: 0x2b2d28, side: THREE.BackSide }))); for (const [x, z] of [[-2, -2], [2, -2], [-2, 3], [2, 3]] as const) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 3), new THREE.MeshBasicMaterial({ color: new THREE.Color(16, 14.5, 11.5) })); m.position.set(x, 2.3, z); envS.add(m); }
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(9, 3), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.95, 0.9, 0.78), side: THREE.DoubleSide })); m.position.set(0, 0.6, 5.6); envS.add(m); }
const pm = new THREE.PMREMGenerator(R), env = pm.fromScene(envS, 0.03).texture; scene.environment = env; scene.environmentIntensity = 0.4;
const world = buildWorld(RANGE_BOXES, [...RANGE_LIGHTS, OFFICE_LAMP], small ? 1.6 : 1.0); mark('baked'); scene.add(world.group, rangeDressing(RANGE_LIGHTS)); scene.add(new THREE.HemisphereLight(0xe8e2cc, 0x4a463a, 1.1));
const range = new Range(new Rng((Date.now() & 0xffff) | 1)), tv = new TargetView(range), office = new Office(() => snd.play('stamp', { gain: 0.1, pan: -0.7, wet: 0.5, lp: 1500 })); scene.add(tv.group, office.group);
const flash = glowTex('flash'), fx = new Fx(flash), view = new ViewModel(flash, env); scene.add(fx.group); view.preload(WEAPON_ORDER);
const player = new Player(WEAPON_ORDER, new Rng(42)); player.pos = v3(RANGE_SPAWN.x, 0, RANGE_SPAWN.z); player.prev = { ...player.pos };
const snd = new Sound(() => mark('sound')), ctl = new Controls(cv, set, WEAPON_ORDER.length, () => (player.next >= 0 ? player.next : player.cur)), ui = new Ui(document.querySelector('#ui')!, set, ctl);
fx.onCase = (x) => snd.play('case', { gain: 0.1, pan: clamp((x - player.pos.x) * 0.3, -0.6, 0.6), wet: 0.2 });

/** Belastungsversuch: Adresse mit #horde oeffnen. 200 Untote, einzeln treffbar, gefaehrlich. Kein Spielinhalt. */
const HN = location.hash === '#horde' ? 200 : 0, horde = HN ? new Horde(new FlowField(RANGE_BOXES, -8, -58, 8, 6), new Rng(5)) : null, hv = horde ? new HordeView(HN + 40) : null; let hordeT = 0;
if (horde && hv) { scene.add(hv.mesh); tv.group.visible = false; const r = new Rng(3); while (horde.list.length < HN) { const x = r.range(-7, 7), z = r.range(-57, -12); if (!horde.field.solid[horde.field.idx(x, z)]) horde.spawn(x, z, 1.5); } }
let playing = false, acc = 0, last = performance.now(), menuT = 0, ratio = 1, slow = 0, light = 1; const lat: number[] = [], frames: number[] = [], sim: number[] = [];
function resize() { const cap = set.quality === 'low' ? 1 : set.quality === 'mid' ? 1.5 : set.quality === 'high' ? 2 : small ? 1.5 : 2; R.setPixelRatio(Math.min(devicePixelRatio, cap) * ratio); R.setSize(innerWidth, innerHeight, false); cam.aspect = view.cam.aspect = innerWidth / innerHeight; view.cam.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
ui.onChange = () => { snd.setVolume(set.volume); if (set.quality !== 'auto') ratio = 1; resize(); };
function pause() { if (!playing) return; playing = false; ctl.active = false; ctl.release(); ui.playing(false); }
ctl.onPause = pause; ui.onPauseBtn = pause;
ui.onPlay = () => {
  mark('play'); snd.start(); mark('audio'); last = performance.now(); snd.setVolume(set.volume); playing = true; ctl.active = true; ui.playing(true); last = performance.now(); acc = 0;
  if (ctl.touch) { void document.documentElement.requestFullscreen?.().then(() => (screen.orientation as unknown as { lock?: (o: string) => Promise<void> }).lock?.('landscape')).catch(() => {}); }
  else { const q = (cv as unknown as { requestPointerLock(o?: object): Promise<void> | undefined }).requestPointerLock({ unadjustedMovement: true }); q?.catch?.(() => cv.requestPointerLock()); }
};
cv.addEventListener('click', () => { if (playing && !ctl.touch && !document.pointerLockElement && !tuning) void cv.requestPointerLock(); });
let tuning = false; addEventListener('keydown', (e) => { if (e.code === 'F2') { e.preventDefault(); tuning = ui.toggleTune(player.def, view.tune); if (tuning) { const a = ctl.onPause; ctl.onPause = () => {}; document.exitPointerLock(); setTimeout(() => { ctl.onPause = a; }, 200); } else if (playing) void cv.requestPointerLock(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

const tmp = new THREE.Vector3(), right = new THREE.Vector3();
function handle(ev: SimEvent[], stamp: number) {
  let tr = 0;
  for (const e of ev) switch (e.type) {
    case 'shot': { const w = WEAPONS[e.weapon]; view.shot(e.weapon, e.ads); view.muzzleWorld(cam, tmp); fx.muzzle(tmp, w.kick.shake + 0.5); snd.play('shot_' + e.weapon, { gain: 0.62, wet: w.pellets > 1 || w.mode === 'bolt' ? 0.75 : 0.42 }); if (player.gun.mag <= 3 && w.mode === 'auto') snd.play('dry', { gain: 0.2 + (3 - player.gun.mag) * 0.08, delay: 0.02 }); if (w.mode === 'semi' || w.mode === 'auto') { view.ejectWorld(player, cam, tmp); right.set(1, 0, 0).applyQuaternion(cam.quaternion); fx.eject(tmp, right, player.vel, false); } if (ctl.lastFireAt) { pendingLat = ctl.lastFireAt; ctl.lastFireAt = 0; } void stamp; firstShown = true; break; }
    case 'cycle': snd.play(player.def.mode === 'pump' ? 'pump' : 'bolt', { gain: 0.5, wet: 0.15 }); setTimeout(() => { view.ejectWorld(player, cam, tmp); right.set(1, 0, 0).applyQuaternion(cam.quaternion); fx.eject(tmp, right, player.vel, true); }, 110); break;
    case 'tracer': if (tr++ === 0 || player.def.pellets > 1) { view.muzzleWorld(cam, tmp); fx.tracer(tmp, e.to); } break;
    case 'impact': fx.impact(e.p, e.n, e.mat); { const d = Math.hypot(e.p.x - player.pos.x, e.p.z - player.pos.z); snd.play('impact', { gain: 0.35 / (1 + d * 0.09), delay: d / 343, wet: 0.3, lp: 7000 - d * 90 }); } break;
    case 'hit': { if (!horde) fx.impact(e.p, { x: 0, y: 0.2, z: 1 }, 'steel'); if (e.dmg > 0) ui.hit(e.zone, e.kill); snd.play(e.kill ? 'kill' : e.zone === 'head' ? 'head' : 'hit', { gain: e.kill ? 0.55 : 0.42 }); if (e.kill && e.zone === 'head') snd.play('head', { gain: 0.4 }); if (!horde) snd.play('ping', { gain: 0.5 / (1 + e.dist * 0.05), rate: e.zone === 'head' ? 1.5 : 1, delay: e.dist / 343, wet: 0.6 }); break; }
    case 'dry': snd.play('dry', { gain: 0.6 }); break;
    case 'magOut': snd.play('magOut', { gain: 0.5 }); break; case 'boltBack': snd.play('bolt', { gain: 0.55, wet: 0.12 }); break;
    case 'magIn': snd.play('magIn', { gain: 0.6 }); break; case 'shellIn': snd.play('shellIn', { gain: 0.55 }); break;
    case 'reloadDone': if (player.def.reload.kind === 'shell' && player.reloadEmpty) snd.play('pump', { gain: 0.45 }); player.gun.reserve = player.def.reserve; break;
    case 'swap': snd.play('raise', { gain: 0.7 }); break;
    case 'step': snd.play('step', { gain: 0.16 * (e.v ?? 0.6), wet: 0.12 }); break; case 'jump': snd.play('step', { gain: 0.14 }); break; case 'land': view.landed(e.v ?? 4); snd.play('land', { gain: 0.3, wet: 0.1 }); break;
  }
}
let pendingLat = 0, firstShown = false;
/** Zielhilfe nur fuer Touch: bremst am Ziel, zieht sanft mit. Nie durch Deckung, abschaltbar. */
function assist(dt: number) {
  ctl.lookMul = fovRatio() * (1 - player.ads + player.ads * set.adsSens); ctl.auto = false; if (!ctl.touch) return;
  const o = player.eyePos(); let best = 9, by = 0, bp = 0;
  for (const t of range.targets) { if (!t.alive) continue; const dx = t.pos.x - o.x, dz = t.pos.z - o.z, dh = Math.hypot(dx, dz); const lo = Math.atan2((t.def.start ? 1.2 : 0.95) - o.y, dh), hi = Math.atan2((t.def.start ? 1.75 : 1.68) - o.y, dh); let ey = Math.atan2(-dx, -dz) - ctl.yaw; ey = Math.atan2(Math.sin(ey), Math.cos(ey)); const ep = clamp(ctl.pitch, lo, hi) - ctl.pitch, a = Math.hypot(ey, ep) / DEG; if (a < best) { const d = dirFrom(ctl.yaw + ey, ctl.pitch + ep), h = rayWorld(RANGE_BOXES, o, d, dh); if (!h || h.t > dh - 0.3) { best = a; by = ey; bp = ep; } } }
  if (set.autoFire) { const d = dirFrom(player.aimYaw, player.aimPitch), w = rayWorld(RANGE_BOXES, o, d, 200), m = w ? w.t : 200; if (range.targets.some((t) => t.alive && !t.def.start && t.ray(o, d, m))) ctl.auto = player.def.mode === 'auto' || Math.floor(performance.now() / 45) % 2 === 0; }
  if (set.assist > 0 && best < 4.5) { const f = set.assist * (1 - best / 4.5); ctl.lookMul *= 1 - 0.55 * f; if (Math.abs(ctl.dx) > 1e-4 || Math.hypot(player.vel.x, player.vel.z) > 0.5) { ctl.yaw += clamp(by, -1, 1) * Math.min(1, dt * 5.5 * f); ctl.pitch += bp * Math.min(1, dt * 4 * f); } }
}
const vfov = (h: number) => (2 * Math.atan(Math.tan((h * DEG) / 2) / (16 / 9))) / DEG; const fovRatio = () => Math.tan((cam.fov * DEG) / 2) / Math.tan((vfov(set.fov) * DEG) / 2);

/** Lange Aufgaben des eigenen Programms. Eine Pause ohne Eintrag hier kommt vom Browser, nicht vom Spiel. */
let busy = 0; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (marks.play && e.startTime > marks.play - 5) { busy = Math.max(busy, e.duration); marks.longTaskAfterPlay = Math.round(busy); } }).observe({ entryTypes: ['longtask'] }); } catch { /* Safari kennt das nicht */ }
let hiddenN = 0; document.addEventListener('visibilitychange', () => { marks.visChanges = ++hiddenN; });
const manual = new URLSearchParams(location.search).has('manual');
function frame(now: number) {
  if (!manual) requestAnimationFrame(frame); const raw = (now - last) / 1000; last = now; const dt = clamp(raw, 0, 0.1);
  if (playing) {
    if (raw > 0) frames.push(raw * 1000); if (frames.length > 7200) frames.shift(); assist(dt); acc += dt; const t0 = performance.now(); let n = 0;
    while (acc >= DT) { acc -= DT; const ev: SimEvent[] = [], inp = ctl.read(); player.step(inp, RANGE_BOXES, horde ? horde.list : range.targets, ev); if (horde) { horde.step(player); hordeT += DT; if (horde.living < HN) horde.spawn(horde.list.length % 2 ? -5 : 5, -56, 1.5 + Math.min(2, hordeT / 60)); if (player.hp <= 0) { player.pos = v3(0, 0, 3.2); player.hp = 100; for (const u of horde.list) if (u.alive && u.pos.z > -14) u.damage(999, 'torso'); } } const s = horde ? null : range.step(ev), pr = player.takePermanent(); ctl.yaw += pr.yaw; ctl.pitch = clamp(ctl.pitch + pr.pitch, -1.5, 1.5); handle(ev, now); n++;
      if (s === 'start') { snd.play('gong', { gain: 0.5, wet: 0.5 }); } if (s === 'go') snd.play('beep', { gain: 0.7, wet: 0.3, rate: 1.5 });
      if (s === 'done') { const r = range.result!, b = r.score > set.best; if (b) { set.best = r.score; save(set); } ui.certificate(r, b); snd.play('stamp', { gain: 0.8, delay: 0.62 }); } }
    if (n && !marks.firstTick) { mark('firstTick'); marks.firstFrameMs = Math.round(raw * 1000); } if (n) sim.push((performance.now() - t0) / n); if (sim.length > 3600) sim.shift();
  } else { menuT += dt; }
  const a = playing ? acc / DT : 1, p = player, pp = p.prev, ex = pp.x + (p.pos.x - pp.x) * a, ey = pp.y + p.prevEye + (p.pos.y + p.eye - pp.y - p.prevEye) * a, ez = pp.z + (p.pos.z - pp.z) * a, sk = view.shake * set.shake * 0.0045;
  cam.position.set(ex, ey, ez); const e = cam.rotation; e.order = 'YXZ';
  if (playing || menuT === 0) e.set(clamp(ctl.pitch + p.recP * DEG, -1.55, 1.55) + (Math.random() - 0.5) * sk, ctl.yaw + p.recY * DEG + (Math.random() - 0.5) * sk, (Math.random() - 0.5) * sk * 1.6); else { e.set(-0.03, Math.sin(menuT * 0.12) * 0.09 + (playing ? 0 : 0.12), 0); }
  const base = vfov(set.fov), z = p.ads * p.ads * (3 - 2 * p.ads), f = (2 * Math.atan(Math.tan((base * DEG) / 2) * (1 + (p.def.adsFov - 1) * z))) / DEG; if (Math.abs(cam.fov - f) > 1e-3) { cam.fov = f; cam.updateProjectionMatrix(); } cam.updateMatrixWorld();
  if ((menuT * 10) % 1 < 0.2 || frames.length % 8 === 0) { const l = world.baker.at(ex, 1.2, ez, 0, 1, 0); light = 0.45 + l[0] * 0.55; }
  if (playing) view.update(p, dt, ctl.dx, ctl.dy, light); ctl.dx = ctl.dy = 0; ctl.sync(); fx.update(dt, cam); tv.update(now / 1000); office.update(dt, range, set.best, set.lang); if (horde && hv) hv.update(horde, a); ui.frame(p, dt, f, range.mode, range.t, range.kills);
  R.info.reset(); R.clear(); R.render(scene, cam); if (playing) { R.clearDepth(); R.render(view.scene, view.cam); }
  if (firstShown) mark('firstShot');
  if (pendingLat) { lat.push(performance.now() - pendingLat); pendingLat = 0; }
  // Automatische Aufloesung: lieber etwas weicher als ruckelig
  if (playing && set.quality === 'auto') { slow += raw > 0.021 ? 1 : -0.5; if (slow < 0) slow = 0; if (slow > 45 && ratio > 0.55) { ratio *= 0.85; slow = 0; resize(); } }
}
/** Shader aller Waffen und Effekte im Hintergrund uebersetzen und einmal klein zeichnen. Sonst stockt der erste Moment im Spiel. */
async function warm() {
  view.update(player, 0.001, 0, 0, 1); const back = view.showAll(); fx.warm(true);
  try { await Promise.all([R.compileAsync(scene, cam), R.compileAsync(view.scene, view.cam)]); /* Direkt auf die Leinwand, denn ein Zwischenziel braeuchte andere Shader. Der naechste Frame ueberzeichnet es sofort. */ if (location.hash !== '#frisch-ohne') { view.showAll(); R.render(scene, cam); R.render(view.scene, view.cam); } } finally { back(); fx.warm(false); mark('warm'); }
}
requestAnimationFrame((t) => { frame(t); document.querySelector('#boot')?.remove(); mark('ready'); void warm(); });
const q = (a: number[], x: number) => { const s = [...a].sort((m, n) => m - n); return s.length ? +s[Math.min(s.length - 1, Math.floor(s.length * x))]!.toFixed(2) : 0; };
const stats = () => ({ marks, latP50: q(lat, 0.5), latP95: q(lat, 0.95), latN: lat.length, frameP50: q(frames, 0.5), frameP99: q(frames, 0.99), frameN: frames.length, simP99: q(sim, 0.99), calls: R.info.render.calls, tris: R.info.render.triangles, ratio, px: `${cv.width}x${cv.height}`, gpu: (() => { const g = R.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)); })() });
/** F3: Leistungsanzeige. Oeffnen setzt die Messung zurueck. */
let perf: HTMLElement | null = null; addEventListener('keydown', (e) => { if (e.code !== 'F3') return; e.preventDefault(); if (perf) { perf.remove(); perf = null; return; } lat.length = frames.length = sim.length = 0; perf = document.createElement('pre'); perf.className = 'perf'; document.body.append(perf); });
setInterval(() => { if (perf) { const s = stats(); perf.textContent = `Bildzeit ms   Mitte ${s.frameP50}   p99 ${s.frameP99}   n ${s.frameN}\nKlick bis Bild ms   Mitte ${s.latP50}   p95 ${s.latP95}   n ${s.latN}\n${horde ? `Untote ${horde.living}   ` : ''}Simulation p99 ms ${s.simP99}   Aufrufe ${s.calls}   Dreiecke ${s.tris}   Skala ${s.ratio.toFixed(2)}   ${s.px}\nStart ms ${JSON.stringify(marks)}\n${s.gpu}`; } }, 500);
Object.assign(window, { __dd: { tick: (n = 1, ms = 1000 / 60) => { for (let i = 0; i < n; i++) frame(last + ms); }, player, range, ctl, set, view, marks, stats } });
