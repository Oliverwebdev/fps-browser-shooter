import { expect, it } from 'vitest';
import { DT, Rng } from '../src/sim/core';
import { type SimEvent, Player, emptyInput } from '../src/sim/player';
import { Schleuse, type MapEvent } from '../src/sim/schleuse';
import { SHOPS, type ShopId } from '../src/data/maps/schleuse1';
import type { WeaponId } from '../src/data/weapons';

// Abnahme auf 1deb4aa. BEFUNDE=1 zeigt die offenen Fälle rot.
// Nach jeder Korrektur den betreffenden Aufruf durch it(...) ersetzen.
const befund = process.env.BEFUNDE === '1' ? it : it.fails

const make = (ids: WeaponId[] = ['amts58']) => { const p = new Player(ids, new Rng(3)); p.pos = { x: 3, y: 0, z: -1.2 }; p.prev = { ...p.pos }; const s = new Schleuse(p, new Rng(5)); s.pauseT = 1e9; return { p, s }; };
const run = (s: Schleuse, i: ReturnType<typeof emptyInput>, n: number) => { const ev: SimEvent[] = [], out: MapEvent[] = []; for (let k = 0; k < n; k++) out.push(...s.step(i, ev)); return { ev, out }; };
const stand = (s: Schleuse, id: ShopId) => { const q = SHOPS.find((x) => x.id === id)!, p = s.player, c = id === 'atem' ? [0, -0.7] : id === 'vor' ? [0, 0.7] : id === 'nach' ? [0, 0.7] : id === 'wieder' || id === 'pruef' ? [0.7, 0] : [-0.7, 0]; p.pos = { x: q.x + c[0]!, y: 0, z: q.z + c[1]! }; p.vel = { x: 0, y: 0, z: 0 }; const i = emptyInput(); i.yaw = Math.atan2(c[0]!, c[1]!); return i; };
const buy = (s: Schleuse, id: ShopId) => { const i = stand(s, id); run(s, i, 2); i.use = true; const r = run(s, i, 2); i.use = false; run(s, i, 1); return r; };

befund('Prüfzug – Sprintwunsch nach dem ersten Schuss stoppt beide Folgeschüsse', () => {
  const {p,s}=make(['pruef3']), i=emptyInput()
  run(s,i,60)
  run(s,{...i,fire:true},1)
  const r=run(s,{...i,sprint:true,mz:1},60)
  expect([p.gun.mag,r.ev.filter(e=>e.type==='shot').length]).toEqual([23,0])
})

befund('Wende – mit Genehmigung auch mitten im Sprint nachladen',()=>{
  const {p,s}=make(['wende16']), i=emptyInput()
  run(s,i,45)
  p.gun.mag=3
  p.runReload=true
  i.sprint=true
  i.mz=1
  run(s,i,5)
  expect(p.sprinting).toBe(true)
  run(s,{...i,reload:true},1)
  expect(p.state).toBe('reload')
})

befund('Nachschlag – die leergeschossene Seite bleibt auch nach T Empfänger',()=>{
  const {p,s}=make(['wende16']), i=emptyInput()
  s.dienst={...s.dienst,plaetze:['nachschlag'],welle:1}
  s.pauseT=0
  s.wave=1
  s.toSpawn=0
  p.pos={x:1.2,y:0,z:-1.2}
  const u=s.horde.spawn(3.4,-1.2,0.001,5)
  i.yaw=-Math.PI/2
  i.pitch=-0.1
  i.ads=true
  run(s,i,40)
  p.gun.mag=1
  p.gun.reserve=0
  run(s,{...i,fire:true},1)
  expect(u.alive).toBe(false)
  expect(s.dienst.bonus).not.toBeNull()
  run(s,{...i,flip:true},1)
  run(s,i,20)
  expect([p.gun.mag,p.gun.back]).toEqual([8,0])
  run(s,i,Math.round(8/DT))
  expect(s.wave).toBe(2)
  expect([p.gun.mag,p.gun.back]).toEqual([8,8])
})

function voll(){
  const {s}=make()
  s.power=true
  s.marks=30000
  for(const id of ['atem','vor','wieder'] as const) buy(s,id)
  expect(s.dienst.plaetze).toHaveLength(3)
  return s
}

befund('Beim fünften Kauf geht die älteste Genehmigung, die vierte bleibt',()=>{
  const s=voll()
  buy(s,'nach')
  buy(s,'nach')
  expect(s.dienst.plaetze).toContain('nachschlag')
  buy(s,'atem')
  buy(s,'atem')
  expect([...s.dienst.plaetze].sort()).toEqual(['atemzulage','nachschlag','wiedervorlage'])
})

befund('Verlassen des Automaten verwirft die offene Bestätigung',()=>{
  const s=voll()
  buy(s,'nach')
  const vorher=s.marks
  s.player.pos={x:10,y:0,z:-6}
  run(s,emptyInput(),10)
  expect(s.prompt).toBeNull()
  buy(s,'nach')
  expect(s.marks).toBe(vorher)
})

befund('Atemzulage – im Tick des zwölften Meters gibt es nur Stoß',()=>{
  const {p,s}=make()
  s.dienst={...s.dienst,plaetze:['atemzulage'],lauf:11.999}
  const u=s.horde.spawn(3,-2.4,0.001,200)
  p.meleeT=.11
  const r=run(s,{...emptyInput(),sprint:true,mz:1},1)
  expect(r.out.some(e=>e.type==='gestossen')).toBe(true)
  expect(u.hp).toBe(200)
})

befund('Rückprall am Prüfkörper – nur tatsächliche Sprintmeter zählen',()=>{
  const {p,s}=make()
  s.dienst={...s.dienst,plaetze:['atemzulage']}
  const u=s.horde.spawn(3,-2.4,0,2000)
  u.role='pruefkoerper'
  u.atk=999
  let weg=0
  for(let k=0;k<120;k++){
    const z=p.pos.z
    run(s,{...emptyInput(),sprint:true,mz:1},1)
    weg+=Math.abs(p.pos.z-z)
  }
  expect(weg).toBeLessThan(.5)
  expect(u.pos.z).toBeCloseTo(-2.4)
  expect(s.dienst.lauf).toBeLessThanOrEqual(weg+1e-6)
})

befund('Wende – nach dem Einsetzen gedrückt halten feuert genau einmal',()=>{
  const {p,s}=make(['wende16']), i=emptyInput()
  run(s,i,45)
  p.gun.mag=3
  run(s,{...i,reload:true},1)
  run(s,i,80)
  expect(p.gun.mag).toBe(8)
  expect(p.state).toBe('reload')
  const r=run(s,{...i,fire:true},40)
  expect(r.ev.filter(e=>e.type==='shot')).toHaveLength(1)
})

befund('Am Prüfkörper auf der Stelle laufen darf keine Ladung erzeugen',()=>{
  const {p,s}=make()
  s.dienst={...s.dienst,plaetze:['atemzulage']}
  const u=s.horde.spawn(3,-2.4,0,2000)
  u.role='pruefkoerper'
  u.atk=999
  const r=run(s,{...emptyInput(),sprint:true,mz:1},660)
  expect(p.pos.z).toBeCloseTo(-1.48)
  expect(r.out.filter(e=>e.type==='atem')).toHaveLength(0)
})

for(const key of ['fire','flip','reload'] as const){
  const pruefe = key==='flip' ? befund : it
  pruefe(key+' dreht bei leerer Seite genau einmal, auch wenn gehalten',()=>{
    const {p,s}=make(['wende16']), i=emptyInput()
    run(s,i,45)
    p.gun.mag=0
    p.gun.back=5
    const r=run(s,{...i,[key]:true},40)
    expect(r.ev.filter(e=>e.type==='flip')).toHaveLength(1)
    expect([p.gun.mag,p.gun.back,p.gun.reserve]).toEqual([5,0,64])
  })
}

it('Nachladen vor dem Sprint bleibt mit Genehmigung möglich',()=>{
  const {p,s}=make(['wende16']), i=emptyInput()
  run(s,i,45)
  p.gun.mag=3
  p.runReload=true
  run(s,{...i,reload:true},1)
  run(s,{...i,sprint:true,mz:1},100)
  expect([p.gun.mag,p.gun.reserve]).toEqual([8,59])
})
