import { setzeSprache } from './render/sprache';
import { FOTO } from './render/undead';
import { ladeZimmer } from './render/zimmer';
import { fenster } from './data/stadt/fenster';
import { Tagebuch } from './ui/tagebuch';
import { funde, raetsel } from './data/stadt/funde';
import { STELLEN, type RaetselId } from './sim/funde';
import { fotos, nachtEnv } from './render/foto';
import { SL } from './render/stadtstoff';
import { ladeHaende } from './render/haende';
import { SITZ } from './render/view';
import { silhouette } from './render/silhouette';
import { KNOTEN } from './data/maps/schwarm1';
import * as THREE from 'three';
import { DEG, DT, clamp, dirFrom, rayWorld } from './sim/core';
import type { SimEvent } from './sim/player';
import type { MapEvent } from './sim/schleuse';
import { WEAPONS } from './data/weapons';
import { RangeStage, SchleuseStage, StadtStage, istSpiel, type Stage } from './stages';
import { BEZIRK, type Bezirk } from './data/stadt/entwurf';
import { stadt as FAHL } from './data/stadt/plan';
import { LINES, Voice } from './audio/voice';
import { Ansagen } from './data/stadt/durchsagen';
import { texte as BAHNTEXT } from './data/stadt/fahrt';
import { T } from './ui/text';
import { CAST, AMBIENT, GORE, LOW } from './render/world';
import { gpuSurfaces } from './render/surfaces';
import { LM } from './render/lightmap';
import { Post } from './render/post';
import { BloodMap } from './render/bloodmap';
import { glowTex } from './render/textures';
import { ViewModel } from './render/view';
import { Fx } from './render/fx';
import { Lachen } from './render/lachen';
import { gait } from './render/skeleton';
import { Sound, type Room } from './audio/audio';
import { type Ear, Throats } from './audio/throats';
import { Controls } from './input/input';
import { load, save } from './ui/settings';
import { Ui } from './ui/ui';

const marks: Record<string, number> = {}; const mark = (n: string) => { marks[n] ??= Math.round(performance.now()); };
mark('script');
/** #frisch: macht jeden Shader einmalig. Nur so misst man einen echten Kaltstart, denn sonst hilft der Zwischenspeicher des Grafiktreibers. */
if (location.hash.startsWith('#frisch')) THREE.ShaderChunk.opaque_fragment += `\ngl_FragColor.r += ${(Math.random() * 1e-6).toFixed(12)};\n`;
const set = load(), cv = document.querySelector<HTMLCanvasElement>('#c')!, small = Math.min(screen.width, screen.height) < 500;
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: set.quality === 'low', powerPreference: 'high-performance' }); R.autoClear = false; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; R.info.autoReset = false;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0d1011); scene.fog = new THREE.FogExp2(0x1b1e1b, 0.0125); const cam = new THREE.PerspectiveCamera(60, 1, 0.05, 120);
// Umgebungslicht fuer Metall: dunkler Raum mit Leuchtbaendern
/** Stuerzt die Grafik waehrend der Lichtberechnung ab, laesst das Spiel sie beim naechsten Mal weg. */
const flag = (v?: string) => { try { if (v === undefined) return localStorage.getItem('dd.licht'); if (v) localStorage.setItem('dd.licht', v); else localStorage.removeItem('dd.licht'); } catch { /* ohne Speicher keine Merkhilfe */ } return null; }, nolight = flag() === 'absturz'; cv.addEventListener('webglcontextlost', () => { if (istSpiel(stage) && stage.lm && !stage.lm.done) flag('absturz'); });
/** Lichtberechnung nur mit echter Grafikkarte. ?licht=512 erzwingt sie fuer Pruefbilder. */
const gpuName = (() => { const g = R.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)); })(), atlas = +(new URLSearchParams(location.search).get('licht') ?? (small || set.quality === 'low' || nolight || /swiftshader|llvmpipe|basic render/i.test(gpuName) ? 0 : 1024));
const envS = new THREE.Scene(); envS.add(new THREE.Mesh(new THREE.BoxGeometry(12, 5, 12), new THREE.MeshBasicMaterial({ color: 0x2b2d28, side: THREE.BackSide }))); for (const [x, z] of [[-2, -2], [2, -2], [-2, 3], [2, 3]] as const) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 3), new THREE.MeshBasicMaterial({ color: new THREE.Color(16, 14.5, 11.5) })); m.position.set(x, 2.3, z); envS.add(m); }
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(9, 3), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.95, 0.9, 0.78), side: THREE.DoubleSide })); m.position.set(0, 0.6, 5.6); envS.add(m); }
mark('pmrem0'); const pm = new THREE.PMREMGenerator(R), env = pm.fromScene(envS, 0.03).texture; scene.environment = env; scene.environmentIntensity = 0.4;
const hemi = new THREE.HemisphereLight(0xe8e2cc, 0x4a463a, 1.1); scene.add(hemi);
const surf0 = gpuSurfaces(R, small ? 512 : R.capabilities.maxTextureSize >= 16384 && set.quality !== 'low' ? 2048 : 1024), post = new Post(R), blood = new BloodMap(R, small ? 1024 : 2048, small ? 512 : 1024); mark('surfaces'); const surfStadt = await fotos(R, surf0), surf = surf0, nacht = nachtEnv(R); if (surfStadt.wolle?.map) FOTO.stoff.value = surfStadt.wolle.map; if (surfStadt.leder?.map) FOTO.haut.value = surfStadt.leder.map; void ladeZimmer(fenster.map((f) => f.id), small || set.quality === 'low' ? 384 : set.quality === 'mid' ? 512 : 768).then(() => mark('zimmer')); let view_haende: ReturnType<typeof ladeHaende>; view_haende = ladeHaende(surfStadt); mark('fotos');
const flash = glowTex('flash'), fx = new Fx(flash), view = new ViewModel(flash, env); scene.add(fx.group); mark('fx'); view.preload(Object.keys(WEAPONS) as (keyof typeof WEAPONS)[]); view.haende(await view_haende); mark('waffen');
const POW: Record<string, number> = { amts58: 0.6, kurz9: 0.45, regel76: 1, kahl12: 1.8, fern8: 2, wende16: 0.6, pruef3: 0.9 }, SHOTVOL: Record<string, number> = { amts58: 0.62, kurz9: 0.5, regel76: 0.72, kahl12: 0.95, fern8: 0.95, wende16: 0.62, pruef3: 0.64 }, snd = new Sound(() => mark('sound')); let stage!: Stage; const stages: Partial<Record<Stage['id'], Stage>> = {};
const ctl = new Controls(cv, set, () => stage.player.guns.length, () => (stage.player.next >= 0 ? stage.player.next : stage.player.cur)), ui = new Ui(document.querySelector('#ui')!, set, ctl), voice = new Voice(snd, (t, s) => ui.say(t, s), () => set.volume);
ui.az.bild = silhouette;
function freshBlood() { fx.clearBlood(); lachen.reset(); lachen.group.visible = stage.id === 'fahlsteg'; fx.floor = (x, z, s, k, a) => blood.add(x, z, s, k, a ?? 1); if (stage.id === 'range') blood.reset(-8.5, -59, 17, 66); else if ((stage.id === 'stadt' || stage.id === 'fahlsteg')) blood.reset(...((stage.id === 'stadt' ? [-1, -151, 152, 152] : [-97, -129, 322, 130]) as [number, number, number, number])); else blood.reset(-7.5, -14.8, 35, 17.6); }
/** Untote hinterlassen Lachen und Sohlenabdruecke. */
const lachen = new Lachen(); scene.add(lachen.group);
function wire() { const h = stage.hv; if (!h) return; h.onSpurt = (p, d, k) => { fx.spurt(p, d, k); if (Math.random() < 0.25) blood.add(p.x + d.x * (0.3 + k * 0.7) + (Math.random() - 0.5) * 0.15, p.z + d.z * (0.3 + k * 0.7) + (Math.random() - 0.5) * 0.15, 0.1 + Math.random() * 0.16, Math.floor(Math.random() * 3), 0.9); }; h.onDrip = (p, fl, k) => { fx.drop(p); if (fl < 0.1) blood.add(p.x + (Math.random() - 0.5) * 0.06, p.z + (Math.random() - 0.5) * 0.06, 0.05 + k * 0.07 + Math.random() * 0.04, 3, 0.95); }; h.onPiece = (p, first, part) => { const at = ear(p.x, p.z, 1); snd.play(part === 0 && first ? 'umfallen' : 'flesh', { ...at, gain: at.gain! * (first ? 0.6 : 0.3), rate: part === 0 ? 1.25 : 0.85, wet: 0.2 }); if (first && p.y < 0.4) blood.add(p.x, p.z, 0.3 + Math.random() * 0.25, Math.floor(Math.random() * 3), 0.95); }; const stadt = stage.id === 'fahlsteg'; if (stadt) h.bodenBei = (_x, y) => (y < -2.4 ? -4 : y > 3.4 ? 4 : 0); h.onSoup = (x, z, y, r, id, s) => { if (stadt) { lachen.lache(id, x, y, z, r * 0.85, s, stage.light(x, z, y)); if (s > 0.05 && s < 0.95 && Math.random() < 0.35) { fx.dampf(x, y, z, r); if (Math.random() < 0.3) { const at = ear(x, z, 1); snd.play('hiss', { ...at, gain: at.gain! * 0.16, rate: 0.5 + Math.random() * 0.3, wet: 0.2 }); } } return; } if (y < 0.1) blood.add(x + (Math.random() - 0.5) * 0.08, z + (Math.random() - 0.5) * 0.08, r * 2.1, 3, 0.75); }; h.onStep = (x, z, yaw, left, id) => { const u = istSpiel(stage) ? stage.sim.horde.list.find((q) => q.id === id) : null; if (!stadt) blood.step(`${id}${left ? 'l' : 'r'}`, x, z, yaw, left ? 1 : -1); else if (u) lachen.schritt(`${id}${left ? 'l' : 'r'}`, x, u.pos.y, z, yaw, left, stage.light(x, z, u.pos.y), u.seed > 0.86, blood.amount(x, z) > 0.45 && Math.abs(u.pos.y) < 0.1 ? 0.5 : 0); if (u) { const g = { ...gait(u.seed), ...throats.of(u).who.gait }; throats.step(u, g.limp > 0.3 && left === (g.left ?? u.seed > 0.5), g); } } }
function show(id: Stage['id']) { setzeSprache(set.lang); stage?.group.removeFromParent(); stage = stages[id] ??= id === 'range' ? new RangeStage(small, surf, () => stage.id === 'range' && snd.play('stamp', { gain: 0.1, pan: -0.7, wet: 0.5, lp: 1500 }), () => set.best, () => set.lang) : id === 'stadt' || id === 'fahlsteg' ? new StadtStage(small, surfStadt, R, id === 'fahlsteg') : new SchleuseStage(small, surf, R, atlas); freshBlood(); wire(); fx.light2 = (x, z, y) => stage.light(x, z, y); scene.add(stage.group); ctl.yaw = stage.yaw; ctl.pitch = 'pitch' in stage ? (stage as { pitch: number }).pitch : 0; ui.stage = id; const stadt = id === 'stadt' || id === 'fahlsteg'; scene.environment = stadt ? nacht : env; view.scene.environment = stadt ? nacht : env; scene.environmentIntensity = stadt ? 0.75 : 0.4; post.dunst = stadt ? SL : null; post.dichte = stadt ? 0.0055 : 0; cam.near = stadt ? 0.08 : 0.05; cam.far = stadt ? 1300 : 120; cam.updateProjectionMatrix(); hemi.intensity = id === 'range' ? 1.1 : 0.42; AMBIENT.value = id === 'range' ? 1 : 0.28; hemi.color.set(stadt ? 0x7f98c4 : 0xe8e2cc); hemi.groundColor.set(stadt ? 0x20242c : 0x4a463a); scene.fog = new THREE.FogExp2(id === 'range' ? 0x1b1e1b : stadt ? 0x10161f : 0x0b0e0d, id === 'range' ? 0.0125 : stadt ? 0.0085 : 0.028); }
show(/range|horde|frisch/.test(location.hash) ? 'range' : /schleuse/.test(location.hash) ? 'schleuse' : /stadt/.test(location.hash) ? 'stadt' : 'fahlsteg'); mark('baked');
fx.onCase = (x) => snd.play('case', { gain: 0.1, pan: clamp((x - stage.player.pos.x) * 0.3, -0.6, 0.6), wet: 0.2 });

let playing = false, acc = 0, last = performance.now(), menuT = 0, ratio = 1, slow = 0, light = 1; const lat: number[] = [], frames: number[] = [], sim: number[] = [];
function resize() { const cap = set.quality === 'low' ? 1 : set.quality === 'mid' ? 1.5 : set.quality === 'high' ? 2 : small ? 1.5 : 2; R.setPixelRatio(Math.min(devicePixelRatio, cap) * ratio); R.setSize(innerWidth, innerHeight, false); cam.aspect = view.cam.aspect = innerWidth / innerHeight; view.cam.updateProjectionMatrix(); post.on = set.quality !== 'low'; LOW.value = !post.on; post.useAo = !small && set.quality !== 'mid' && ratio > 0.7; if (post.on) post.size(cv.width, cv.height); GORE.value = set.gore ? 1 : 0; fx.gore = set.gore; blood.on = set.gore; if (!set.gore) fx.clearBlood(); }
addEventListener('resize', resize); resize();
ui.onChange = () => { snd.setVolume(set.volume); if (set.quality !== 'auto') ratio = 1; resize(); };
let lockInfo = 'nicht versucht', denied = 0;
/** Maus einfangen: erst ohne Mausbeschleunigung, dann normal, sonst mit freier Maus weiterspielen. */
function grab() {
  if (denied >= 2) { ctl.setFree(true); document.body.classList.add('free'); return; }
  const free = (why: string) => { if (document.pointerLockElement) return; denied++; lockInfo = 'verweigert: ' + why; ui.nolock = true; ctl.setFree(true); document.body.classList.add('free'); if (denied === 1) ui.say(set.lang === 'de' ? 'Maus an den Bildrand bewegen, um weiterzudrehen. Esc: Pause.' : 'Move the mouse to the edge to keep turning. Esc: pause.', 6); };
  const C = cv as unknown as { requestPointerLock?(o?: object): Promise<void> | undefined }; const again = () => { try { const r = C.requestPointerLock!(); r?.catch?.((e: Error) => free(e.name + ' ' + e.message)); } catch (e) { free(String(e)); } };
  try { if (!C.requestPointerLock) return free('fehlt'); const q = C.requestPointerLock({ unadjustedMovement: true }); q?.catch?.((e: Error) => { if (e.name === 'NotSupportedError') again(); else free(e.name + ' ' + e.message); }); } catch (e) { free(String(e)); }
  setTimeout(() => { if (playing && !tuning && !document.pointerLockElement && !ctl.free) free('keine Antwort'); }, 700);
}
document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement) { denied = 0; lockInfo = 'eingefangen'; document.body.classList.remove('free'); } });
document.addEventListener('pointerlockerror', () => { if (lockInfo === 'nicht versucht') lockInfo = 'Fehler'; });
/** Vollbild haelt die Maus sicher im Spiel. Erst die Maus einfangen, dann Vollbild: So reicht ein Klick fuer beides. */
let fsUntil = 0; function full() { const d = document.documentElement; if (!set.fullscreen || document.fullscreenElement || !d.requestFullscreen || !document.fullscreenEnabled) return; fsUntil = performance.now() + 1500; d.requestFullscreen({ navigationUI: 'hide' }).then(() => { setTimeout(() => { fsUntil = 0; if (playing && !tuning && !document.pointerLockElement && !ctl.touch) { denied = Math.min(denied, 1); grab(); } }, 250); }).catch((e: Error) => { fsUntil = 0; lockInfo += ' | Vollbild: ' + e.name; if (playing && !document.pointerLockElement && !ctl.free) grab(); }); }
/** Ohne Mausfang (GPT): Verlaesst der Zeiger das Spiel, friert der Dienst ein. Weiter nur mit bewusstem Klick, der nie schiesst. */
let frozen = false; const ice = document.createElement('button'); ice.className = 'ice'; ice.hidden = true; document.body.append(ice);
function freeze() { if (!playing || frozen || tuning || ctl.touch || document.pointerLockElement) return; frozen = true; ctl.active = false; ctl.release(); ice.textContent = T[set.lang].resumeClick; ice.hidden = false; }
function thaw() { if (!frozen) return; frozen = false; ice.hidden = true; ctl.release(); if (playing) { ctl.active = true; last = performance.now(); acc = 0; } }
ice.addEventListener('mousedown', (e) => { e.preventDefault(); e.stopPropagation(); }); ice.addEventListener('click', (e) => { e.stopPropagation(); thaw(); }); document.documentElement.addEventListener('mouseleave', () => { if (ctl.free) freeze(); });
addEventListener('keydown', (e) => { if (frozen && e.code === 'Escape') { thaw(); pause(); } });
function pause() { if (!playing) return; frozen = false; ice.hidden = true; playing = false; ctl.active = false; ctl.setFree(false); document.body.classList.remove('free'); ctl.release(); if (document.pointerLockElement) document.exitPointerLock(); ui.playing(false); }
ctl.onPause = () => { if (performance.now() < fsUntil && !document.hidden) return; pause(); }; ui.onPauseBtn = pause;
/** Freigabe je Szene (GPT): true erst, wenn dort eine Figur nachweislich zu sehen ist. Text = Grund der Sperre. */
const free = new Map<Stage, true | string>();
ui.onRetry = () => { free.delete(stage); ui.hold(false); void warm(); };
ui.onPlay = (id) => {
  if (id !== stage.id) { show(id); void warm(); } if (free.get(stage) !== true) { ui.hold(typeof free.get(stage) === 'string'); return; } if (istSpiel(stage) && (stage.sim.over || (stage.sim.time > 0 && !resumable))) { stage.restart(); freshBlood(); toldOpen = 0; ansagen = new Ansagen(); ctl.yaw = stage.yaw; ctl.pitch = 'pitch' in stage ? (stage as { pitch: number }).pitch : 0; voice.reset(); throats.clear(); } resumable = true;
  denied = 0; mark('play'); snd.start(); mark('audio'); last = performance.now(); snd.setVolume(set.volume); playing = true; ctl.active = true; ui.playing(true); last = performance.now(); acc = 0;
  if (ctl.touch) { void document.documentElement.requestFullscreen?.().then(() => (screen.orientation as unknown as { lock?: (o: string) => Promise<void> }).lock?.('landscape')).catch(() => {}); }
  else { grab(); full(); }
};
cv.addEventListener('click', () => { if (playing && !ctl.touch && !document.pointerLockElement && !tuning) grab(); });
let tuning = false; addEventListener('keydown', (e) => { if (e.code === 'F2') { e.preventDefault(); tuning = ui.toggleTune(stage.player.def, view.tune); if (tuning) { const a = ctl.onPause; ctl.onPause = () => {}; document.exitPointerLock(); setTimeout(() => { ctl.onPause = a; }, 200); } else if (playing) grab(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

const tmp = new THREE.Vector3(), right = new THREE.Vector3();
function handle(ev: SimEvent[], stamp: number) {
  const player = stage.player;
  let tr = 0;
  for (const e of ev) switch (e.type) {
    case 'shot': { const w = WEAPONS[e.weapon]; view.shot(e.weapon, e.ads); view.muzzleWorld(cam, tmp); fx.muzzle(tmp, w.kick.shake + 0.5); { const rm = roomAt(); snd.play('shot_' + e.weapon, { gain: SHOTVOL[e.weapon], wet: 0.2, own: true }); snd.play('tail_' + e.weapon, { gain: SHOTVOL[e.weapon] * TAIL[rm], delay: 0.012, wet: 0.35 }); } if (player.gun.mag <= 3 && w.mode === 'auto') snd.play('dry', { gain: 0.2 + (3 - player.gun.mag) * 0.08, delay: 0.02 }); if (w.mode === 'semi' || w.mode === 'auto') { view.ejectWorld(player, cam, tmp); right.set(1, 0, 0).applyQuaternion(cam.quaternion); fx.eject(tmp, right, player.vel, false); } if (ctl.lastFireAt) { pendingLat = ctl.lastFireAt; ctl.lastFireAt = 0; } void stamp; firstShown = true; break; }
    case 'cycle': snd.play(player.def.mode === 'pump' ? 'pump' : 'repetier', { gain: 0.55, wet: 0.15 }); snd.play(player.def.mode === 'pump' ? 'huelse' : 'case', { gain: 0.16, delay: 0.62, wet: 0.25 }); setTimeout(() => { view.ejectWorld(player, cam, tmp); right.set(1, 0, 0).applyQuaternion(cam.quaternion); fx.eject(tmp, right, player.vel, true); }, 110); break;
    case 'tracer': if (tr++ === 0 || player.def.pellets > 1) { view.muzzleWorld(cam, tmp); fx.tracer(tmp, e.to); } break;
    case 'impact': fx.impact(e.p, e.n, e.mat); { const d = Math.hypot(e.p.x - player.pos.x, e.p.z - player.pos.z); snd.play('impact', { gain: 0.35 / (1 + d * 0.09), delay: d / 343, wet: 0.3, lp: 7000 - d * 90 }); } break;
    case 'schwung': view.klinge.schwung(e.w); snd.play('swing', { gain: 0.9, rate: 0.82 }); break;
    case 'schnitt': { const c = stage.hv?.slice(e.target, e.n, e.d, e.kill, e.gib); if (!c) break; view.klinge.blut = 1; view.shake = Math.max(view.shake, 0.35); const at = ear(c.x, c.z, 1), f = dirFrom(player.yaw, player.pitch), b = { x: f.y * e.n.z - f.z * e.n.y, y: f.z * e.n.x - f.x * e.n.z, z: f.x * e.n.y - f.y * e.n.x }; for (const s of [-1, 1, 1]) fx.blood(c, e.kill, { x: -b.x * s + f.x * 0.5, y: -b.y * s + 0.25, z: -b.z * s + f.z * 0.5 }, stage.boxes(), false, 1.3); snd.play('reissen', { ...at, gain: 0.8, rate: 1.15 }); snd.play('flesh', { ...at, gain: 0.8, rate: 0.8 }); if (e.kill) snd.play('schaedel', { ...at, gain: 0.45, rate: 0.75, delay: 0.03 }); break; }
    case 'melee': view.melee(); snd.play('swing', { gain: 0.7 }); break;
    case 'hit': { if (stage.flesh) { const d = dirFrom(player.aimYaw, player.aimPitch); { const wp = e.weapon, pw = wp ? POW[wp] : 0.4; fx.blood(e.p, e.kill, d, stage.boxes(), e.zone === 'head', pw, wp === 'regel76' || wp === 'pruef3' || wp === 'fern8' || (wp === 'kahl12' && e.kill && e.dist < 3)); if (wp && e.pts) { const u = istSpiel(stage) ? stage.sim.horde.list.find((q) => q.id === e.target) : null; stage.hv?.wound(e.target, wp, e.pts, d, e.dist, u?.gib ?? 0, u ? u.wear : []); for (const q of e.pts.slice(1, 5)) fx.blood(q, false, d, [], false, 0.2); } } stage.hv?.hit(e.target, d, e.zone === 'head', e.push || 0.3); } else fx.impact(e.p, { x: 0, y: 0.2, z: 1 }, 'steel'); if (e.dmg > 0) ui.hit(e.zone, e.kill); snd.play(e.kill ? 'kill' : e.zone === 'head' ? 'head' : 'hit', { gain: e.kill ? 0.3 : 0.2 }); if (stage.flesh) { const u = istSpiel(stage) ? stage.sim.horde.list.find((q) => q.id === e.target) : null, at = ear(e.p.x, e.p.z, 1), big = (e.push ?? 0) > 0.9, body = !!u && u.role !== 'pruefkoerper'; if (!body) snd.play('ping', { ...at, gain: at.gain! * 0.6, rate: 0.7, wet: 0.4 }); else { snd.play(big ? 'wucht' : 'flesh', { ...at, gain: at.gain! * (big ? 0.95 : 0.6), wet: 0.12 }); if (e.kill && e.zone === 'head') snd.play('schaedel', { ...at, gain: at.gain! * 0.75, wet: 0.15 }); if (u.lost) snd.play('reissen', { ...at, gain: at.gain! * 0.7, wet: 0.15 }); if (e.kill || e.down) snd.play('umfallen', { ...at, gain: at.gain! * 0.8, delay: 0.46, wet: 0.2 }); if (e.kill) throats.die(u); else throats.hurt(u); } } else snd.play('ping', { gain: 0.5 / (1 + e.dist * 0.05), rate: e.zone === 'head' ? 1.5 : 1, delay: e.dist / 343, wet: 0.6 }); break; }
    case 'dry': snd.play('dry', { gain: 0.6 }); break;
    case 'magOut': snd.play('magOut', { gain: 0.5, rate: HAND[player.def.id] }); break; case 'boltBack': snd.play('bolt', { gain: 0.55, wet: 0.12, rate: HAND[player.def.id] }); break;
    case 'magIn': snd.play('magIn', { gain: 0.6, rate: HAND[player.def.id] }); break; case 'shellIn': snd.play('shellIn', { gain: 0.55 }); break;
    case 'reloadDone': if (player.def.reload.kind === 'shell' && player.reloadEmpty) snd.play('pump', { gain: 0.45 }); break;
    case 'flip': snd.play('relay', { gain: 0.4, rate: 1.5 }); snd.play('magIn', { gain: 0.42, rate: 1.4, delay: 0.17 }); break;
    case 'swap': snd.play('raise', { gain: 0.7 }); break;
    case 'step': { const L = (pstep = !pstep), c = Math.cos(ctl.yaw), q = Math.sin(ctl.yaw), o = L ? -0.11 : 0.11; const X = player.pos.x + c * o, Z = player.pos.z - q * o; if (stage.id === 'fahlsteg') { if (lachen.schritt(L ? 'pl' : 'pr', X, player.pos.y, Z, ctl.yaw, L, stage.light(X, Z, player.pos.y), false, blood.amount(X, Z) > 0.45 && Math.abs(player.pos.y) < 0.1 ? 0.6 : 0)) snd.play('flesh', { gain: 0.24, rate: 0.62, wet: 0.12 }); } else blood.step(L ? 'pl' : 'pr', X, Z, ctl.yaw, L ? 1 : -1); if (stage.flesh && blood.amount(player.pos.x, player.pos.z) > 0.5) snd.play('flesh', { gain: 0.11, rate: 0.7, wet: 0.1 }); } snd.play('step', { gain: 0.16 * (e.v ?? 0.6), wet: 0.12 }); break; case 'jump': snd.play('step', { gain: 0.14 }); break; case 'land': view.landed(e.v ?? 4); snd.play('land', { gain: 0.3, wet: 0.1 }); break;
  }
}
let pstep = false, toldOpen = 0, resumable = false, pendingLat = 0, firstShown = false;
/** Richtung und Entfernung eines Geraeuschs relativ zum Blick. */
/** Richtung, Hoehen und Lautstaerke eines Ortes. Von hinten dumpfer, hinter Wand oder Tor deutlich leiser. */
const ear: Ear = (x, z, gain) => { const p = stage.player.pos, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz) || 0.01, c = Math.cos(ctl.yaw), s = Math.sin(ctl.yaw), side = (dx * c - dz * s) / d, back = (dx * s + dz * c) / d; const wall = d > 1.2 && !!rayWorld(stage.boxes(), { x: p.x, y: 1.5, z: p.z }, { x: dx / d, y: 0, z: dz / d }, d - 0.4); return { d, pan: side * Math.min(0.85, d * 0.5), lp: Math.max(500, (14000 - d * 620) * (back > 0 ? 1 - back * 0.45 : 1) * (wall ? 0.13 : 1)), gain: (gain / (1 + d * 0.13)) * (wall ? 0.5 : 1) }; };
function where(x: number, z: number) { const e = ear(x, z, 1); return { pan: e.pan, lp: e.lp }; }
const near = (x: number, z: number, g: number, k = 0.13) => { const p = stage.player.pos; return g / (1 + Math.hypot(x - p.x, z - p.z) * k); }, throats = new Throats(snd, ear), HAND: Record<string, number> = { amts58: 1.16, kurz9: 1.06, regel76: 0.92, kahl12: 1, fern8: 0.86, wende16: 1.24, pruef3: 0.97 };
const roomAt = (): Room => { if (!stage.flesh) return 'halle'; const { x, z } = stage.player.pos; return x < 6 || x > 14 ? 'halle' : z < -4 && z > -8 ? 'nah' : 'gang'; }, TAIL: Record<Room, number> = { nah: 0.32, gang: 0.6, halle: 0.75 };
function mapEvents(l: MapEvent[]) {
  if (!istSpiel(stage)) return; const s = stage.sim, L = set.lang;
  for (const e of l) { const x = e.x ?? 0, z = e.z ?? 0, w = where(x, z); switch (e.type) {
    case 'relais': snd.play('relay', { ...w, gain: near(x, z, 0.8, 0.07), wet: 0.5 }); break;
    case 'torAuf': snd.play('lock', { ...w, gain: near(x, z, 0.9, 0.07), wet: 0.6 }); snd.play('hiss', { ...w, gain: near(x, z, 0.6), wet: 0.4, delay: 0.08 }); snd.play('grind', { ...w, gain: near(x, z, 0.7), wet: 0.4, delay: 0.1 }); break;
    case 'torZu': snd.play('grind', { ...w, gain: near(x, z, 0.7), wet: 0.4 }); snd.play('lock', { ...w, gain: near(x, z, 1, 0.07), wet: 0.6, delay: 0.95 }); break;
    case 'loch': snd.play('stamp', { ...w, gain: near(x, z, 1.1, 0.05), wet: 0.4 }); snd.play('hammer', { ...w, gain: near(x, z, 0.4, 0.06), wet: 0.5, delay: 0.02 }); break;
    case 'klingel': for (const d of [0, 0.13, 0.26]) snd.play('ping', { ...w, gain: near(x, z, 0.8, 0.05), wet: 0.4, delay: d, rate: 1.6 }); if (e.n && toldOpen < 2 && !s.boss) { toldOpen++; voice.speak(LINES.ausgabe[L](e.n), L, false, 1); } break;
    case 'ausgabeAuf': snd.play('grind', { ...w, gain: near(x, z, 0.9, 0.07), wet: 0.4 }); break; case 'ausgabeZu': snd.play('lock', { ...w, gain: near(x, z, 1, 0.07), wet: 0.5 }); break;
    case 'ratsche': snd.play('relay', { ...w, gain: 0.3, wet: 0.15, rate: 1.7 }); break; case 'gegengezeichnet': snd.play('stamp', { gain: 0.9 }); snd.play('grind', { ...w, gain: 0.7, wet: 0.3, rate: 1.5 }); if (e.n) snd.play('coin', { gain: 0.5, delay: 0.12 }); break;
    case 'gong': for (const d of [0, 0.7]) snd.play('gong', { ...w, gain: near(x, z, 0.9, 0.04), wet: 0.6, delay: d, rate: 0.75 }); break;
    case 'landung': snd.play('land', { ...w, gain: near(x, z, 0.7), wet: 0.3 }); break;
    case 'kauf': if (e.shop?.id.startsWith('tor:')) ansagen.anlass('tor_offen', s.time); snd.play('stamp', { gain: 0.7 }); snd.play('coin', { gain: 0.35, delay: 0.05 }); if (e.shop?.id === 'doorS' || e.shop?.id === 'doorN') { if (e.shop.id === 'doorS') { snd.play('druckstange', { gain: 0.8, wet: 0.4, delay: 0.06 }); snd.play('angel', { gain: 0.5, wet: 0.45, delay: 0.12 }); snd.play('hiss', { gain: 0.3, wet: 0.3, delay: 0.5 }); } else { snd.play('summer', { gain: 0.6, wet: 0.3 }); snd.play('relay', { gain: 0.8, wet: 0.35, delay: 0.1 }); snd.play('angel', { gain: 0.3, rate: 1.4, wet: 0.4, delay: 0.16 }); snd.play('lock', { gain: 0.4, wet: 0.5, delay: 0.72 }); } } break;
    case 'automat': snd.play('coin', { gain: 0.6 }); snd.play('relay', { gain: 0.6, delay: 0.22 }); snd.play('stamp', { gain: 0.8, delay: 0.5 }); snd.play('hiss', { gain: 0.25, delay: 0.6 }); break;
    case 'atem': snd.play('hiss', { gain: 0.3, rate: 0.8 }); ui.say(L === 'de' ? 'Atemzulage bereit: Hieb stößt drei fort.' : 'Breath bonus ready: strike shoves three.', 2.4); break; case 'patrone': snd.play('shellIn', { gain: 0.5 }); break; case 'nachgeladen': snd.play('shellIn', { gain: 0.7 }); break;
    case 'gestossen': snd.play('wucht', { ...w, gain: near(x, z, 0.9), wet: 0.15 }); view.shake = Math.max(view.shake, 0.5); break;
    /* Der Schwarm: Relais, Drucker, Zunge, Tritte. Alles kommt vom echten Ort */
    case 'meldung': stage.akten?.meldung(e.n!); snd.play('relay', { ...w, gain: near(x, z, 0.75, 0.06), wet: 0.3, rate: 0.62 }); break;
    case 'akte': for (let q = 0; q < 9; q++) snd.play('relay', { ...w, gain: near(x, z, 0.32, 0.05), wet: 0.35, rate: 1.5 + (q % 3) * 0.12, delay: q * 0.12 }); snd.play('stamp', { ...w, gain: near(x, z, 0.6, 0.05), wet: 0.4, delay: 1.15 }); break;
    case 'zunge': { const a = s.akte?.plan.akte, k = a && KNOTEN.find((q) => q.id === a.knoten); if (!a || !k) break; stage.akten?.zunge(k.id + (a.ausgang ?? '')); const m = where(k.k[0], -k.k[1]), d = near(k.k[0], -k.k[1], 1, 0.06); snd.play('lock', { ...m, gain: d * 0.7, wet: 0.35, rate: 1.5 }); snd.play('hammer', { ...m, gain: d * 0.5, wet: 0.4, delay: 0.03 }); const c = k.schnitte.find((q) => q.id === a.ausgang); ui.order(`${k.name[L]} · ${c?.name[L] ?? ''}`, L === 'de' ? `${a.kraefte} bestellt` : `${a.kraefte} assigned`); break; }
    case 'posten': for (const q of [0, 0.34]) snd.play('land', { ...w, gain: near(x, z, 0.95), wet: 0.3, delay: q, rate: 0.72 }); break;
    case 'einsatz': case 'verworfen': case 'einsatzEnde': break;
    /* Der lernende Schwarm. Zweimal schlagen heisst: ich gebe weiter. Derselbe Schlag zurueck heisst: angekommen */
    case 'ruf': { if (e.grund === 'pfiff') snd.play('pfiff', { ...w, gain: near(x, z, 0.5, 0.05), wet: 0.4 }); else if (e.grund !== 'muster') { const rohr = !!e.n, auf = e.grund === 'antwort'; for (const q of [0, 0.24]) snd.play(rohr ? 'rohr' : 'brust', { ...w, gain: near(x, z, rohr ? 0.6 : 0.75, 0.09), wet: rohr ? 0.45 : 0.15, rate: auf ? 1.16 : 1, delay: q }); } break; }
    case 'steigt': snd.play(e.grund === 'fenster' ? 'umfallen' : 'grind', { ...w, gain: near(x, z, 0.35), wet: 0.5, rate: 0.7 }); break;
    case 'schlag': snd.play('hammer', { ...w, gain: near(x, z, 0.85, 0.07), wet: 0.35, rate: 0.7 + Math.random() * 0.2 }); if (stage instanceof StadtStage) stage.schlag(x, z); break;
    case 'bruch': snd.play('reissen', { ...w, gain: near(x, z, 1, 0.06), wet: 0.3 }); snd.play('druckstange', { ...w, gain: near(x, z, 0.9, 0.06), wet: 0.4, delay: 0.03 }); snd.play('case', { ...w, gain: near(x, z, 0.6), wet: 0.4, delay: 0.25, rate: 0.6 }); ansagen.anlass('erster_ausbruch', s.time); break; case 'bezirk': ui.order((BEZIRK[e.grund as Bezirk]?.[L] ?? FAHL.bezirke.find((b) => b[0] === e.grund)?.[1] ?? ''), L === 'de' ? 'Bezirk betreten' : 'District entered'); snd.play('gong', { gain: 0.35, rate: 0.6, wet: 0.7 }); break;
    case 'fund': { const m = e.fund!; if (m.art === 'fund') { tagebuch.zeige(m.f, L, m.marken); ansagen.anlass('fund', s.time, m.f.id); snd.play('stamp', { gain: 0.35, rate: 1.4 }); if (m.f.art === 'Tonband') snd.play('relay', { gain: 0.4, delay: 0.1 }); if (m.marken) snd.play('coin', { gain: 0.6, delay: 0.15 }); } else if (m.art === 'falsch') { snd.play('deny', { gain: 0.35 }); if (m.hinweis) { const q = funde.find((f) => f.id === raetsel[m.f.id as RaetselId].beleg)!; ui.say(L === 'de' ? `Im Tagebuch nachlesen: ${q.titel.de}` : `Check your journal: ${q.titel.en}`, 4); } } else snd.play('relay', { gain: 0.35, rate: 1.4 }); break; }
    case 'arm': snd.play('deny', { gain: 0.5 }); ui.say(e.shop ? (L === 'de' ? 'Nicht genügend Marken.' : 'Not enough coupons.') : L === 'de' ? 'Durchgang nicht frei.' : 'Passage not clear.', 1.4); break;
    case 'strom': snd.play('relay', { gain: 0.9, wet: 0.7 }); snd.play('lock', { gain: 0.6, wet: 0.7, delay: 0.3 }); if (stage.id === 'fahlsteg') ansagen.anlass('strom_an', s.time); else voice.speak(LINES.strom[L], L, true, 2); break;
    case 'welle': { const d = stage.id === 'fahlsteg' ? ansagen.schicht(e.n!, s.time) : null; if (!e.x) voice.speak(LINES.welle[L](e.n!) + (d ? ' ' + d[L] : ''), L, true, d ? 2 : 1); } ui.wave(e.n!); if (e.n! > set.bestWave) { set.bestWave = e.n!; save(set); } break; case 'pause': if (stage.id !== 'fahlsteg') voice.dry(s.time, L); break;
    case 'bahn': { const t = BAHNTEXT[e.grund as keyof typeof BAHNTEXT][L]; if (/^(fehlt|strom|stempel|geld|warten|besetzt|erledigt|tuer|weg)$/.test(e.grund!)) snd.play('deny', { gain: 0.35 }); if (e.grund === 'marta') { snd.play('lock', { gain: 0.5, wet: 0.4 }); snd.play('grind', { gain: 0.5, rate: 1.2, wet: 0.5, delay: 0.1 }); snd.play('grind', { gain: 0.3, rate: 1.9, wet: 0.5, delay: 1.1 }); } if (e.grund === 'karte') ansagen.anlass('fahrkarte', s.time); if (e.grund === 'start' || e.grund === 'einstieg' || e.grund === 'ende') voice.speak(t, L, true, 2); else ui.say(t, 3.5); break; }
    case 'abfahrt': ansagen.anlass('zug_faehrt', s.time); snd.play('hiss', { ...w, gain: near(x, z, 0.8, 0.05), wet: 0.5 }); snd.play('lock', { ...w, gain: near(x, z, 0.8, 0.05), wet: 0.5, delay: 0.25 }); snd.play('gong', { ...w, gain: near(x, z, 0.5, 0.03), rate: 1.3, wet: 0.6 }); break;
    case 'ankunft': ansagen.anlass('zug_an', s.time); snd.play('grind', { ...w, gain: near(x, z, 0.7, 0.05), rate: 1.4, wet: 0.5 }); snd.play('hiss', { ...w, gain: near(x, z, 0.8, 0.05), wet: 0.5, delay: 0.4 }); snd.play('ping', { ...w, gain: near(x, z, 0.6, 0.04), wet: 0.5, delay: 0.7, rate: 0.8 }); break;
    case 'bossDa': voice.speak(LINES.boss[L], L, true, 3); break; case 'bossSirene': snd.play('siren', { ...w, gain: 0.6, wet: 0.4 }); break; case 'bossAufprall': snd.play('lock', { ...w, gain: 1, wet: 0.7 }); snd.play('hiss', { ...w, gain: 0.8, wet: 0.4 }); view.shake = 1.2; break;
    case 'karte': case 'stempel': snd.play('stamp', { gain: 0.8 }); break; case 'plakette': snd.play('coin', { ...w, gain: 0.8, wet: 0.5 }); break;
    case 'geheim': voice.speak(LINES.geheim[L], L, true, 4); if (!set.bestSecret || s.secret.done < set.bestSecret) { set.bestSecret = Math.round(s.secret.done); save(set); } break;
    case 'ende': resumable = false; snd.play('umfallen', { gain: 0.8, wet: 0.5 }); snd.play('ferne', { gain: 0.8, wet: 0.5 }); ctl.release(); ui.endShift(s, () => { snd.play('stamp', { gain: 0.8 }); }); setTimeout(() => { if (istSpiel(stage) && stage.sim.over) { resumable = false; pause(); } }, 6500); break;
  } }
}
/** Ansehen und Tagebuch. Ziffern beantworten ein offenes Raetsel, bevor sie Waffen wechseln. */
const buch = () => (stage instanceof StadtStage ? stage.sim.buch : null), tagebuch = new Tagebuch(ui.hud, document.querySelector('#ui')!, (i) => buch()?.waehle(i));
addEventListener('keydown', (e) => { const b = buch(); if (!b) return; const n = /^Digit([1-9])$/.exec(e.code); if (n && playing && b.offen) { e.stopImmediatePropagation(); b.waehle(+n[1]! - 1); return; } if (tagebuch.auf && (e.code === 'KeyJ' || e.code === 'Escape')) { e.stopImmediatePropagation(); tagebuch.zu(); return; } if (e.code === 'KeyJ' && !e.repeat && stage instanceof StadtStage && stage.sim.time > 0) { pause(); tagebuch.oeffne(b, set.lang, () => {}); } }, true);
ui.onBuch = () => { const b = buch(); if (b) tagebuch.oeffne(b, set.lang, () => {}); };
/** Lautsprecher und Fahrgeraeusch. */ let ansagen = new Ansagen(), roll = 0; function betrieb(dt: number) { if (!(stage instanceof StadtStage) || stage.id !== 'fahlsteg') return; const s = stage.sim, p = stage.player; if (s.over) return; if (p.hp < 35 && p.hp > 0) ansagen.anlass('spieler_fast_tot', s.time); const d = ansagen.dran(s.time); if (d) voice.speak(d[set.lang], set.lang, true, 1);
  const B = s.bahn; if (!B?.faehrt || (roll -= dt) > 0) return; const v = Math.abs(B.x - B.vor) * 60; roll = v > 1 ? Math.max(0.16, 1.9 / v) : 0.3; const z = -107, drin = B.drin(p.pos), nah = drin ? 0.55 : near(B.x, z, 0.8, 0.05) * (p.pos.y < -2 ? 1 : 0.25); for (const q of [0, 0.07]) snd.play('land', { ...(drin ? {} : where(B.x, z)), gain: nah * 0.5, rate: 0.62, wet: 0.4, delay: q }); if (Math.random() < 0.3) snd.play('rohr', { gain: nah * 0.4, rate: 0.5 + v * 0.02, wet: 0.5 }); if (drin) view.shake = Math.max(view.shake, 0.05 + v * 0.004); }
let ruf = 0; /** Klingelnde, laufende Dinge verraten sich selbst. */ function rufen(dt: number) { const b = buch(); if (!b || !(stage instanceof StadtStage) || (ruf -= dt) > 0) return; ruf = 2.4 + Math.random() * 1.6; const pp = stage.player.pos, wand = (x: number, z: number) => { const dx = x - pp.x, dz = z - pp.z, d = Math.hypot(dx, dz) || 1; return d > 0.8 && !!rayWorld(stage.boxes(), { x: pp.x, y: pp.y + 1.5, z: pp.z }, { x: dx / d, y: 0, z: dz / d }, d - 0.6); }, l = b.toene(pp, stage.sim.fundstand()).filter((q) => !wand(q.p.x, q.p.z) || Math.hypot(q.p.x - pp.x, q.p.z - pp.z) < 6); if (!l.length) return; const q = l[Math.floor(Math.random() * l.length)]!, band = q.f.art === 'Tonband'; for (const d of band ? [0, 0.22, 0.44] : [0]) snd.play(band ? 'relay' : 'ping', { ...where(q.p.x, q.p.z), gain: near(q.p.x, q.p.z, band ? 0.3 : 0.4) * (wand(q.p.x, q.p.z) ? 0.5 : 1), rate: band ? 0.8 : 0.55 + (q.f.id.charCodeAt(2) % 4) * 0.12, wet: 0.5, delay: d }); }
let groanT = 1, hurtWas = 9;
function ambience(dt: number) { const h = istSpiel(stage) ? stage.sim.horde : stage instanceof RangeStage ? stage.horde : null; if (!h) return; const p = stage.player; if (p.sinceHurt < hurtWas) { snd.play('hurt', { gain: 0.8 }); view.shake = Math.max(view.shake, 0.9); } hurtWas = p.sinceHurt; snd.setRoom(roomAt()); throats.update(dt, h.list); rufen(dt); betrieb(dt); groanT -= dt; if (groanT > 0 || !stage.flesh) return; groanT = 5 + Math.random() * 11; const k = Math.random(), x = p.pos.x + (Math.random() - 0.5) * 22, z = p.pos.z + (Math.random() - 0.5) * 22; snd.play(k < 0.5 ? 'tropfen' : k < 0.85 ? 'rohr' : 'ferne', { ...where(x, z), gain: k < 0.5 ? 0.22 : 0.3, wet: 0.7 }); }
/** Zielhilfe nur fuer Touch: bremst am Ziel, zieht sanft mit. Nie durch Deckung, abschaltbar. */
function assist(dt: number) {
  const player = stage.player, W = stage.boxes(), T = ctl.touch ? stage.aim() : [];
  ctl.lookMul = fovRatio() * (1 - player.ads + player.ads * set.adsSens); ctl.auto = false; if (!ctl.touch) return;
  const o = player.eyePos(); let best = 9, by = 0, bp = 0;
  for (const t of T) { const dx = t.x - o.x, dz = t.z - o.z, dh = Math.hypot(dx, dz); const lo = Math.atan2(t.lo - o.y, dh), hi = Math.atan2(t.hi - o.y, dh); let ey = Math.atan2(-dx, -dz) - ctl.yaw; ey = Math.atan2(Math.sin(ey), Math.cos(ey)); const ep = clamp(ctl.pitch, lo, hi) - ctl.pitch, a = Math.hypot(ey, ep) / DEG; if (a < best) { const d = dirFrom(ctl.yaw + ey, ctl.pitch + ep), h = rayWorld(W, o, d, dh); if (!h || h.t > dh - 0.3) { best = a; by = ey; bp = ep; } } }
  if (set.autoFire) { const d = dirFrom(player.aimYaw, player.aimPitch), w = rayWorld(W, o, d, 200), m = w ? w.t : 200; if (T.some((t) => t.ray(o, d, m))) ctl.auto = player.def.mode === 'auto' || Math.floor(performance.now() / 45) % 2 === 0; }
  if (set.assist > 0 && best < 4.5) { const f = set.assist * (1 - best / 4.5); ctl.lookMul *= 1 - 0.55 * f; if (Math.abs(ctl.dx) > 1e-4 || Math.hypot(player.vel.x, player.vel.z) > 0.5) { ctl.yaw += clamp(by, -1, 1) * Math.min(1, dt * 5.5 * f); ctl.pitch += bp * Math.min(1, dt * 4 * f); } }
}
const vfov = (h: number) => (2 * Math.atan(Math.tan((h * DEG) / 2) / (16 / 9))) / DEG; const fovRatio = () => Math.tan((cam.fov * DEG) / 2) / Math.tan((vfov(set.fov) * DEG) / 2);

/** Lange Aufgaben des eigenen Programms. Eine Pause ohne Eintrag hier kommt vom Browser, nicht vom Spiel. */
let busy = 0; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (marks.play && e.startTime > marks.play - 5) { busy = Math.max(busy, e.duration); marks.longTaskAfterPlay = Math.round(busy); } }).observe({ entryTypes: ['longtask'] }); } catch { /* Safari kennt das nicht */ }
let hiddenN = 0; document.addEventListener('visibilitychange', () => { marks.visChanges = ++hiddenN; });
/** Zeitlupe beim Zielen mit der Klinge, begrenzt durch die Ruhe. */ let zeit = 1, ruhe = 1; const linie = document.createElement('div'); linie.className = 'klinge'; linie.hidden = true; linie.innerHTML = '<i></i><b></b>'; ui.hud.append(linie);
let gameT = 0; const manual = new URLSearchParams(location.search).has('manual');
function frame(now: number) {
  if (!manual) requestAnimationFrame(frame); const raw = (now - last) / 1000; last = now; ctl.hatKlinge = stage.player.machete; { const z = playing && ctl.klinge && now - ctl.seit > 170 && ruhe > 0; ruhe = clamp(ruhe + (z ? -raw / 3.2 : raw / 7), 0, 1); zeit += ((z ? 0.26 : 1) - zeit) * (1 - Math.exp(-Math.min(raw, 0.1) * 12)); linie.hidden = !(playing && ctl.klinge); if (!linie.hidden) { linie.style.setProperty('--w', `${(-ctl.winkel * 180) / Math.PI}deg`); linie.style.setProperty('--r', String(ruhe)); } } const dt = frozen ? 0 : clamp(raw, 0, 0.1) * zeit;
  const player = stage.player, range = stage instanceof RangeStage ? stage.range : null;
  if (playing) {
    if (raw > 0) frames.push(raw * 1000); if (frames.length > 7200) frames.shift(); ctl.ads = player.ads; ctl.edge(dt); assist(dt); acc += dt; const t0 = performance.now(); let n = 0;
    while (acc >= DT) { acc -= DT; const ev: SimEvent[] = [], inp = ctl.read(); const s = stage.step(inp, ev); if (Array.isArray(s)) mapEvents(s); const pr = player.takePermanent(); ctl.yaw += pr.yaw; ctl.pitch = clamp(ctl.pitch + pr.pitch, -1.5, 1.5); handle(ev, now); n++;
      if (s === 'start') { snd.play('gong', { gain: 0.5, wet: 0.5 }); } if (s === 'go') snd.play('beep', { gain: 0.7, wet: 0.3, rate: 1.5 });
      if (s === 'done') { const r = range!.result!, b = r.score > set.best; if (b) { set.best = r.score; save(set); } ui.certificate(r, b); snd.play('stamp', { gain: 0.8, delay: 0.62 }); } }
    if (n && !marks.firstTick) { mark('firstTick'); marks.firstFrameMs = Math.round(raw * 1000); } ambience(dt); if (n) sim.push((performance.now() - t0) / n); if (sim.length > 3600) sim.shift();
  } else { menuT += dt; }
  const a = playing ? acc / DT : 1, p = player, pp = p.prev, ex = pp.x + (p.pos.x - pp.x) * a, ey = pp.y + p.prevEye + (p.pos.y + p.eye - pp.y - p.prevEye) * a, ez = pp.z + (p.pos.z - pp.z) * a, sk = view.shake * set.shake * 0.0045;
  cam.position.set(ex, ey, ez); const e = cam.rotation; e.order = 'YXZ';
  if (playing || menuT === 0) e.set(clamp(ctl.pitch + p.recP * DEG, -1.55, 1.55) + (Math.random() - 0.5) * sk, ctl.yaw + p.recY * DEG + (Math.random() - 0.5) * sk, (Math.random() - 0.5) * sk * 1.6); else { e.set(-0.03, (stage.id === 'range' ? 0.12 : stage.yaw + 0.1) + Math.sin(menuT * 0.12) * 0.09, 0); }
  const base = vfov(set.fov), z = p.ads * p.ads * (3 - 2 * p.ads), f = (2 * Math.atan(Math.tan((base * DEG) / 2) * (1 + (p.def.adsFov - 1) * z))) / DEG; if (Math.abs(cam.fov - f) > 1e-3) { cam.fov = f; cam.updateProjectionMatrix(); } cam.updateMatrixWorld();
  if ((menuT * 10) % 1 < 0.2 || frames.length % 8 === 0) { light = 0.45 + stage.light(ex, ez) * 0.55; }
  setzeSprache(set.lang); if (playing) gameT += dt; if (playing) view.update(p, dt, ctl.dx, ctl.dy, light); ctl.dx = ctl.dy = 0; ctl.sync(); view.klinge.update(dt, ctl.klinge, ctl.winkel); fx.update(dt, cam); lachen.update(gameT); stage.update(playing ? dt : 0, now / 1000, a); ui.frame(p, dt, f, range?.mode ?? 'free', range?.t ?? 0, range?.kills ?? 0, istSpiel(stage) ? stage.sim : null); tagebuch.frame(playing ? dt : 0, playing ? buch() : null, set.lang, ctl.touch);
  R.info.reset(); blood.flush(playing ? dt : 0); if (istSpiel(stage) && stage.lm) { if (!stage.lm.done) { if (marks.warm || manual) stage.lm.step(playing ? 2 : 8); if (stage.lm.done) mark('licht'); } else LM.on.value = Math.min(1, LM.on.value + dt * 0.8); } else LM.on.value = 0; post.hurt = Math.max(0, 1 - player.sinceHurt * 1.6) * 0.8 + (player.hp < 35 ? 0.25 : 0); if (post.dunst) post.drin = 'drin' in stage ? (stage as { drin(x: number, y: number, z: number): number }).drin(ex, ey, ez) : 0; post.render(scene, cam, playing ? { scene: view.scene, cam: view.cam } : null, now / 1000, R.toneMappingExposure);
  if (firstShown) mark('firstShot');
  if (pendingLat) { lat.push(performance.now() - pendingLat); pendingLat = 0; }
  // Automatische Aufloesung: lieber etwas weicher als ruckelig
  if (playing && set.quality === 'auto') { slow += raw > 0.021 ? 1 : -0.5; if (slow < 0) slow = 0; if (slow > 45 && ratio > 0.55) { ratio *= 0.85; slow = 0; resize(); } }
}
/** Shader aller Waffen und Effekte im Hintergrund uebersetzen und einmal klein zeichnen. Sonst stockt der erste Moment im Spiel. */
async function warm() {
  const st = stage, uhr = setInterval(() => { const P = R.info.programs ?? []; ui.fortschritt(P.filter((p) => (p as unknown as { isReady(): boolean }).isReady()).length, P.length); }, 250); R.setRenderTarget(post.target); const vor = st.hv?.vorab(R, scene, cam); R.setRenderTarget(null); await st.ready; mark('bodies'); await vor?.catch(() => {}); mark('koerper'); if (stage !== st) { clearInterval(uhr); return; }
  /* Niemand tritt gegen Unsichtbare an: erst pruefen, dann freigeben */
  const hv = st.hv; let shown = true, bad = ''; if (hv) { R.debug.onShaderError = (g, p, v, f) => { bad = (g.getShaderInfoLog(v) || g.getShaderInfoLog(f) || g.getProgramInfoLog(p) || 'Shader').slice(0, 300); console.error('Shaderfehler', bad); }; let n = 0; try { n = hv.probe(R, scene); } catch (e) { bad = String(e); } if (n < 60) { hv.plain(bad || `nur ${n} Bildpunkte`); try { shown = hv.probe(R, scene) >= 60; } catch (e) { shown = false; bad = String(e); } } R.debug.onShaderError = null; mark('sicht'); }  if (stage !== st) { clearInterval(uhr); return; } if (!shown) ui.hold(true);
  view.update(stage.player, 0.001, 0, 0, 1); const back = view.showAll(); fx.warm(true); stage.warm(true);
  try { R.setRenderTarget(post.target); const c = [R.compileAsync(scene, cam), R.compileAsync(view.scene, view.cam)]; R.setRenderTarget(null); await Promise.race([Promise.all(c), new Promise((f) => setTimeout(f, 60000))]); /* Direkt auf die Leinwand, denn ein Zwischenziel braeuchte andere Shader. Der naechste Frame ueberzeichnet es sofort. */ if (location.hash !== '#frisch-ohne') { view.showAll(); fx.warm(true); stage.warm(true); post.render(scene, cam, { scene: view.scene, cam: view.cam }, 0, 1); } } finally { back(); fx.warm(false); stage.warm(false); mark('warm'); /* Erst jetzt freigeben: Wer frueher startet, steht im Standbild */ clearInterval(uhr); free.set(st, shown || bad || 'unsichtbar'); if (stage === st && shown) ui.ready(); }
}
requestAnimationFrame((t) => { frame(t); document.querySelector('#boot')?.remove(); mark('ready'); void warm(); });
const q = (a: number[], x: number) => { const s = [...a].sort((m, n) => m - n); return s.length ? +s[Math.min(s.length - 1, Math.floor(s.length * x))]!.toFixed(2) : 0; };
const stats = () => ({ marks, latP50: q(lat, 0.5), latP95: q(lat, 0.95), latN: lat.length, frameP50: q(frames, 0.5), frameP99: q(frames, 0.99), frameN: frames.length, simP99: q(sim, 0.99), calls: R.info.render.calls, tris: R.info.render.triangles, ratio, px: `${cv.width}x${cv.height}`, gpu: (() => { const g = R.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)); })() });
/** F3: Leistungsanzeige. Oeffnen setzt die Messung zurueck. */
let perf: HTMLElement | null = null; addEventListener('keydown', (e) => { if (e.code !== 'F3') return; e.preventDefault(); if (perf) { perf.remove(); perf = null; return; } lat.length = frames.length = sim.length = 0; perf = document.createElement('pre'); perf.className = 'perf'; document.body.append(perf); });
setInterval(() => { if (perf) { const s = stats(); perf.textContent = `Bildzeit ms   Mitte ${s.frameP50}   p99 ${s.frameP99}   n ${s.frameN}\nKlick bis Bild ms   Mitte ${s.latP50}   p95 ${s.latP95}   n ${s.latN}\n${istSpiel(stage) ? `Untote ${stage.sim.horde.living}   ` : stage instanceof RangeStage && stage.horde ? `Untote ${stage.horde.living}   ` : ''}Simulation p99 ms ${s.simP99}   Aufrufe ${s.calls}   Dreiecke ${s.tris}   Skala ${s.ratio.toFixed(2)}   ${s.px}\nStart ms ${JSON.stringify(marks)}\nFiguren: ${stage.hv ? `${stage.hv.origin}, sichtbar ${stage.hv.seen} Bildpunkte${stage.hv.simple ? ', ERSATZMODELL: ' + stage.hv.simple : ''}` : 'keine'}\nMaus: ${lockInfo}   Fokus ${document.hasFocus()}\n${s.gpu}`; } }, 500);
Object.assign(window, { __dd: { get lachen() { return lachen; }, sitz: SITZ, funde: STELLEN, cast: CAST, hitTest: (u: { pos: { x: number; y: number; z: number }; damage(a: number, z: 'head' | 'torso'): boolean; id: number }) => { const z = u.id % 2 ? 'head' : 'torso', p = { x: u.pos.x, y: z === 'head' ? 1.6 : 1.2, z: u.pos.z }; u.damage(999, z); handle([{ type: 'hit', target: u.id, zone: z, dmg: 60, kill: true, dist: 3, p } as SimEvent], 0); }, tick: (n = 1, ms = 1000 / 60) => { for (let i = 0; i < n; i++) frame(last + ms); }, get player() { return stage.player; }, get range() { return (stage as RangeStage).range; }, get sim() { return (stage as SchleuseStage).sim; }, get stage() { return stage; }, ctl, set, view, marks, stats } });
