import {it,expect} from 'vitest'
import {Rng} from '../src/sim/core'
import {Player} from '../src/sim/player'
import {Schleuse} from '../src/sim/schleuse'
import {Beobachter,frei,zeuge} from '../src/sim/beobachtung'
import {Einsatz} from '../src/sim/einsatz'
import {KNOTEN,optionen} from '../src/data/maps/schwarm1'
import type {Plan,Taktik} from '../src/sim/schwarm'

const befund=process.env.BEFUNDE==='1'?it:it.fails
function aufbau(taktik:Taktik='vorbesetzung',ausgang='L'){
 const s=new Schleuse(new Player(['amts58'],new Rng(1)),new Rng(3))
 const o=optionen(false,false,false).find(a=>a.knoten==='WS'&&a.ausgang===ausgang&&a.taktik===taktik)!
 const akte={art:'weg' as const,spieler:1,knoten:'WS',ausgang,anzahl:3,gesamt:3,zuletzt:200,welle:3,kraefte:taktik==='gegenlauf'?3:2}
 const plan:Plan={akte,taktik,ziel:o.ziel,dauerTicks:720,signalTicks:taktik==='gegenlauf'?0:360,erfolge:0,versuche:0}
 const e=new Einsatz(plan,o,s['netz'])
 const spawn=(x:number,n:number)=>{const u=s.horde.spawn(x,-n,1.8);u.speed=1.8;return u}
 const p={x:1,y:0,z:-1,eye:1.55,spieler:1}
 const step=(ids:number[]=[])=>e.step(s.horde.list,p,s.shotWorld,ids,[])
 const start=()=>{step();expect(e.stand).toBe('warnung');for(let i=0;i<60;i++)step();expect(e.stand).toBe('laeuft');return e.team.map(k=>k.id)}
 return {s,e,spawn,p,start,step}
}
it('kürzestes Team, erst bei 1.50 m Kontakt, dann Freigabe',()=>{
 const {spawn,p,start,step}=aufbau()
 const a=spawn(1,7.1),b=spawn(1,6.3)
 spawn(4.7,9)
 const ids=start()
 expect(ids).toEqual([zeuge(a),zeuge(b)])
 p.z=-4.79
 expect(step(ids)).toEqual([])
 expect(b.hold).toBe(true)
 p.z=-4.8
 expect(step(ids).map(q=>q.art)).toEqual(['kontakt','ausstieg'])
 expect([b.hold,b.auftrag,b.goal,b.look]).toEqual([false,false,null,null])
})
it('Sicherheitsveto darf keine Ersatzperson beschaffen',()=>{
 const {e,spawn,p,step}=aufbau()
 spawn(1,7.1);spawn(1,6.3);spawn(4.7,9)
 p.z=-3.3
 step()
 expect(e.stand).toBe('bestellt')
})
it('Gegenlauf steigt auf Gegenspur ein, Jäger zählt separat',()=>{
 const {e,p,spawn,start,step}=aufbau('gegenlauf')
 spawn(4.7,5);spawn(4.7,7);spawn(1,10)
 const ids=start()
 expect(e.team.map(k=>k.i)).toEqual([1,1,0])
 p.z=-9
 expect(step(ids).map(q=>q.art)).toEqual(['ausstieg'])
 expect([e.log.jaeger,e.log.flanke]).toEqual([1,0])
})
it('Schaden in der Warnung verwirft ohne Wertung',()=>{
 const {e,spawn,step}=aufbau()
 const a=spawn(1,7.1);spawn(1,6.3)
 step();a.hp--
 expect(step()).toEqual([{art:'sperre'}])
 expect(e.stand).toBe('aus')
})
it('Nicht erreichbarer Restweg löst alle Bindungen',()=>{
 const {e,spawn,start,step}=aufbau()
 const a=spawn(1,7.1),b=spawn(1,6.3)
 const ids=start()
 a.pos.x=8
 expect(step(ids)).toEqual([{art:'sperre'}])
 expect([e.stand,b.auftrag,b.hold,b.goal]).toEqual(['aus',false,false,null])
})
befund('Warnzeit zählt beim Einstieg auf der Gegenspur mit',()=>{
 const {e,spawn,step}=aufbau('gegenlauf')
 const a=spawn(4.7,3);spawn(4.7,6);spawn(1,10)
 step();expect(e.stand).toBe('warnung')
 for(let j=0;j<60;j++){a.pos.z-=.025;step()}
 expect(e.stand).toBe('laeuft')
 const k=e.team.find(k=>k.u===a)!
 expect(k.rolle.punkte[k.i]).toEqual([4.7,8.8])
})
befund('Prüfung vor Start nach Durchqueren des offenen Tors in der Warnsekunde',()=>{
 const {e,s,spawn,step,p}=aufbau('vorbesetzung','R')
 s.power=s.south=true;p.x=11;p.z=-6
 s.gates[0]!.solid=false;s['refresh']()
 const a=spawn(5.4,6);spawn(4.7,7.1)
 step();expect(e.stand).toBe('warnung')
 for(let j=0;j<60;j++){a.pos.x+=.025;step()}
 expect(e.stand).toBe('aus')
})
befund('Direkter freier Schallweg von 5.66 m ist hörbar',()=>{
 const {s,spawn}=aufbau()
 const u=spawn(4.7,4.8),p={x:.7,y:0,z:-.8,eye:1.55,klick:true}
 s.field.update(p.x,p.z)
 expect(frei(u,p,p.eye,s.shotWorld)).toBe(true)
 const ev=new Beobachter(KNOTEN).step(p,[u],s.shotWorld,s.field)
 expect(ev.some(e=>e.art==='nachladen')).toBe(true)
})
