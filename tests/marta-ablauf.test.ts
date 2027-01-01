import { expect, it } from 'vitest';
import { Rng, rayWorld, v3 } from '../src/sim/core';
import { Player, emptyInput } from '../src/sim/player';
import { Stadt } from '../src/sim/stadt';
import { ORT } from '../src/data/stadt/fahlsteg';
it('Marta sitzt hinter dem Gitter, kommt nach dem Zug heraus und nur einmal', () => {
  const p = new Player(['amts58'], new Rng(3)), s = new Stadt(p, new Rng(5), ORT), i = emptyInput(), log: string[] = []; s.pauseT = 1e9; p.pos = { x: -66.9, y: -4, z: -55.36 }; p.prev = { ...p.pos }; i.yaw = Math.PI / 2; i.pitch = -0.2;
  const lauf = (n: number, druck = false) => { for (let t = 0; t < n; t++) { p.hp = 100; i.use = druck && t === 0; for (const e of s.step(i, [])) if (e.type === 'bahn') log.push(e.grund!); } };
  lauf(30); const m = s.marta!; expect(m.bio).toBe(0); expect(m.alive && m.wartet && m.led).toBe(true); const schuss = () => rayWorld(s.shotWorld, v3(-66, -2.9, -54), v3(-1, 0, 0), 3.5); expect(schuss()).not.toBeNull(); expect(s.prompt?.key).toBe('uhr01');
  lauf(3, true); expect(log).toEqual(['marta', 'spind']); expect(s.buch!.ereignisse.has('spind114Offen')).toBe(true); p.pos = { x: -66.9, y: -4, z: -54 }; lauf(260); expect(schuss()).toBeNull(); /* Wer vor der Schwelle steht, haelt sie auf */ expect(m.wartet).toBe(true);
  p.pos = { x: -64, y: -4, z: -60 }; p.prev = { ...p.pos }; lauf(260); expect(m.wartet).toBe(false); expect(m.led).toBe(false); expect(m.pos.x).toBeGreaterThan(-68);
  m.alive = false; m.dead = 0; lauf(1200); expect(log.filter((q) => q === 'marta').length).toBe(1); expect(s.horde.list.some((u) => u.alive && u.led && u.pos.y < -3 && u.pos.x < -68)).toBe(false);
  /* Der Spieler kommt nicht in die Kammer */ p.pos = { x: -67.2, y: -4, z: -54 }; p.prev = { ...p.pos }; i.mz = 1; lauf(120); expect(p.pos.x).toBeGreaterThan(-68);
});
