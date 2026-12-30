import { describe, expect, it } from 'vitest';
import { DT, Rng } from '../src/sim/core';
import { type SimEvent, Player, emptyInput } from '../src/sim/player';
import { Schleuse, type MapEvent } from '../src/sim/schleuse';
import { SHOPS, type ShopId } from '../src/data/maps/schleuse1';
import type { WeaponId } from '../src/data/weapons';

const make = (ids: WeaponId[] = ['amts58']) => { const p = new Player(ids, new Rng(3)); p.pos = { x: 3, y: 0, z: -1.2 }; p.prev = { ...p.pos }; const s = new Schleuse(p, new Rng(5)); s.pauseT = 1e9; return { p, s }; };
const run = (s: Schleuse, i: ReturnType<typeof emptyInput>, n: number) => { const ev: SimEvent[] = [], out: MapEvent[] = []; for (let k = 0; k < n; k++) out.push(...s.step(i, ev)); return { ev, out }; };
const stand = (s: Schleuse, id: ShopId) => { const q = SHOPS.find((x) => x.id === id)!, p = s.player, c = id === 'atem' ? [0, -0.7] : id === 'vor' ? [0, 0.7] : id === 'nach' ? [0, -0.7] : id === 'wieder' || id === 'pruef' ? [0.7, 0] : [-0.7, 0]; p.pos = { x: q.x + c[0]!, y: 0, z: q.z + c[1]! }; p.vel = { x: 0, y: 0, z: 0 }; const i = emptyInput(); i.yaw = Math.atan2(c[0]!, c[1]!); return i; };
const buy = (s: Schleuse, id: ShopId) => { const i = stand(s, id); run(s, i, 2); i.use = true; const r = run(s, i, 2); i.use = false; run(s, i, 1); return r; };

describe('Wende 16 im Spiel', () => {
  it('leert acht, dreht in 17 Schritten, laedt nur die aktive Seite', () => {
    const { p, s } = make(['wende16']); s.power = false; const i = emptyInput(); run(s, i, 40); expect(p.state).toBe('ready');
    for (let k = 0; k < 8; k++) { i.fire = true; run(s, i, 1); i.fire = false; run(s, i, 9); }
    expect([p.gun.mag, p.gun.back]).toEqual([0, 8]); i.flip = true; run(s, i, 1); i.flip = false; run(s, i, 16); expect(p.gun.mag).toBe(0); run(s, i, 1); expect([p.gun.mag, p.gun.back]).toEqual([8, 0]);
    i.fire = true; run(s, i, 1); i.fire = false; run(s, i, 10); expect(p.gun.mag).toBe(7); i.reload = true; run(s, i, 2); i.reload = false; expect(p.state).toBe('reload'); run(s, i, 100); expect([p.gun.mag, p.gun.back, p.gun.reserve]).toEqual([8, 0, 63]); expect(p.state).toBe('ready');
  });
  it('R dreht, wenn die aktive Seite leer und die andere voll ist', () => { const { p, s } = make(['wende16']); const i = emptyInput(); run(s, i, 40); p.gun.mag = 0; i.reload = true; run(s, i, 1); i.reload = false; run(s, i, 18); expect(p.gun.mag).toBe(8); expect(p.gun.back).toBe(0); });
  it('Sprint bricht das Drehen ab, ohne Patronen zu verlieren', () => { const { p, s } = make(['wende16']); const i = emptyInput(); run(s, i, 40); p.gun.mag = 3; i.flip = true; run(s, i, 1); i.flip = false; run(s, i, 5); i.sprint = true; i.mz = 1; run(s, i, 40); expect([p.gun.mag, p.gun.back, p.gun.reserve]).toEqual([3, 8, 64]); });
  it('leer auf beiden Seiten laedt von selbst', () => { const { p, s } = make(['wende16']); const i = emptyInput(); run(s, i, 40); p.gun.mag = 0; p.gun.back = 0; run(s, i, 130); expect([p.gun.mag, p.gun.back, p.gun.reserve]).toEqual([8, 0, 56]); });
});
describe('Prüfzug 3 im Spiel', () => {
  it('drei Schuss im Abstand von 4 Schritten je Druck, gehalten keine zweite Salve', () => { const { p, s } = make(['pruef3']); const i = emptyInput(); run(s, i, 60); i.fire = true; const at: number[] = []; for (let k = 0; k < 60; k++) if (run(s, i, 1).ev.some((e) => e.type === 'shot')) at.push(k); expect(at).toEqual([0, 4, 8]); expect(p.gun.mag).toBe(21); });
  it('Sprint beendet die Salve', () => { const { p, s } = make(['pruef3']); const i = emptyInput(); run(s, i, 60); i.fire = true; run(s, i, 1); i.fire = false; i.mz = 1; i.sprint = true; run(s, i, 60); expect(p.gun.mag).toBeGreaterThanOrEqual(21); const m = p.gun.mag; run(s, i, 30); expect(p.gun.mag).toBe(m); });
});
describe('Automaten', () => {
  it('alle sechs neuen Kaeufe sind an ihrem Platz erreichbar', () => { for (const id of ['wende', 'pruef', 'atem', 'vor', 'wieder', 'nach'] as ShopId[]) { const { s } = make(); s.power = true; s.south = s.north = true; s.marks = 9000; const q = SHOPS.find((x) => x.id === id)!, r = buy(s, id); expect(r.out.some((e) => e.type === 'kauf' || e.type === 'automat'), id).toBe(true); expect(s.marks, id).toBe(9000 - q.price); } });
  it('ohne Strom kein Kauf', () => { const { s } = make(); s.marks = 9000; buy(s, 'wieder'); expect(s.marks).toBe(9000); expect(s.dienst.plaetze).toEqual([]); });
  it('fuenfter Kauf erst nach zweitem Druck, der aelteste weicht', () => { const { s } = make(); s.power = true; s.marks = 9000; buy(s, 'atem'); buy(s, 'vor'); buy(s, 'wieder'); s.dienst = { ...s.dienst, plaetze: [...s.dienst.plaetze, 'anschluss'] }; const m = s.marks; buy(s, 'nach'); expect(s.marks).toBe(m); buy(s, 'nach'); expect(s.marks).toBe(m - 1100); expect(s.dienst.plaetze).toEqual(['vorarbeiter', 'wiedervorlage', 'anschluss', 'nachschlag']); });
});
describe('Wirkung im Spiel', () => {
  it('Atemzulage: 12 m Sprint, der Hieb stoesst ohne Schaden bis 1,5 m weg', () => {
    const { p, s } = make(); s.dienst = { ...s.dienst, plaetze: ['atemzulage'], geladenBis: s.dienst.tick + 60 }; p.pos = { x: 1.2, y: 0, z: -1.2 }; const u = s.horde.spawn(2.4, -1.2, 0.001, 100); u.stag = 0; const i = emptyInput(); i.yaw = -Math.PI / 2; const x = u.pos.x; i.melee = true; run(s, i, 2); i.melee = false; const r = run(s, i, 28); expect(r.out.some((e) => e.type === 'gestossen')).toBe(true); expect(u.hp).toBe(100); expect(u.pos.x - x).toBeGreaterThan(0.8); expect(u.pos.x - x).toBeLessThan(1.75);
    run(s, i, 40); p.pos = { x: u.pos.x - 1.1, y: 0, z: u.pos.z }; i.melee = true; run(s, i, 2); i.melee = false; run(s, i, 20); expect(u.hp).toBeLessThan(100);
  });
  it('Atemzulage laedt sich durch echten Dauerlauf', () => { const { p, s } = make(); s.dienst = { ...s.dienst, plaetze: ['atemzulage'] }; p.pos = { x: 5, y: 0, z: -9 }; const i = emptyInput(); i.mz = 1; i.sprint = true; i.yaw = 0; let ok = false; for (let k = 0; k < 60 * 8 && !ok; k++) { i.yaw = k * 0.045; ok = run(s, i, 1).out.some((e) => e.type === 'atem'); } expect(ok).toBe(true); });
  it('Wiedervorlage: drei Kopfschuesse, der naechste Wechsel laedt genau eine Patrone gratis', () => { const { p, s } = make(['amts58', 'kurz9']); s.dienst = { ...s.dienst, plaetze: ['wiedervorlage'], patrone: true }; const i = emptyInput(); run(s, i, 30); p.guns[1]!.mag = 10; const res = p.guns[1]!.reserve; i.swap = 1; run(s, i, 1); i.swap = -1; run(s, i, 60); expect(p.guns[1]!.mag).toBe(11); expect(p.guns[1]!.reserve).toBe(res); });
  it('Nachschlag: letzte Patrone toetet den Letzten, naechste Schicht ist das Magazin voll', () => {
    const { p, s } = make(); s.dienst = { ...s.dienst, plaetze: ['nachschlag'] }; s.pauseT = 0; s.wave = 1; s.dienst = { ...s.dienst, welle: 1 }; s.toSpawn = 0; p.pos = { x: 1.2, y: 0, z: -1.2 }; const u = s.horde.spawn(3.4, -1.2, 0.001, 5); const i = emptyInput(); i.yaw = -Math.PI / 2; i.pitch = -0.1; i.ads = true; run(s, i, 40); p.gun.mag = 1; p.gun.reserve = 0; i.fire = true; run(s, i, 1); i.fire = false; expect(u.alive).toBe(false); expect(p.gun.mag).toBe(0); expect(s.dienst.bonus).not.toBeNull(); run(s, i, Math.round(8.3 / DT)); expect(s.wave).toBe(2); expect(p.gun.mag).toBe(12);
  });
  it('Vorarbeiter: der Hebel schliesst eine zweite offene Uhr ohne Zusatzlohn, einmal je Schicht', () => { const { p, s } = make(); s.dienst = { ...s.dienst, plaetze: ['vorarbeiter'] }; s.pauseT = 0; s.wave = 2; s.toSpawn = 0; s.horde.spawn(17, -10, 0.001, 1e6); for (const l of s.lanes.slice(0, 2)) { l.state = 'offen'; l.landedOpen = l.landedWave = 1; } const l = s.lanes[0]!; p.pos = { x: l.lever.x + 0.3, y: 0, z: l.lever.z }; const i = emptyInput(); i.use = true; const m = s.marks; run(s, i, 80); expect(s.lanes[0]!.closedWave).toBe(true); expect(s.lanes[1]!.closedWave).toBe(true); expect(s.marks).toBe(m + 30); expect(s.signed).toBe(1); });
});
