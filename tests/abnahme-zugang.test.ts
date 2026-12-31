import {it,expect} from 'vitest';
import {KAUF,ORT} from '../src/data/stadt/fahlsteg';
import {Stadt} from '../src/sim/stadt';
import {Player,emptyInput} from '../src/sim/player';
import {Rng,v3} from '../src/sim/core';

function ticks(s:Stadt,n:number){
  for(let i=0;i<n;i++)s.step(emptyInput(),[]);
}
function griff(s:Stadt,id:string){
  const g=KAUF.find(g=>g.id===id)!;
  s.player.pos=v3(g.x,g.y??0,g.z);
  ticks(s,1);
  s.step({...emptyInput(),use:true,yaw:g.face??0},[]);
}
function ost(){
  const s=new Stadt(new Player(['amts58'],new Rng(8)),new Rng(7),ORT);
  s.pauseT=1e8;s.power=true;s.marks=100;
  griff(s,'fahrkarte');griff(s,'entwerter');ticks(s,580);
  expect(s.bahn!.offen).toBe(true);
  return s;
}
import {rayWorld} from '../src/sim/core';
import {KAMMERN} from '../src/data/stadt/kammern';
import {RICHTUNG} from '../src/sim/austritt';
function offen(s:Stadt){
  for(const t of ORT.tore)s.torT.set(t.id,9);
  for(const b of 'ABCDEFG')s.frei.add(b);
  (s as unknown as {dirty:boolean}).dirty=true;ticks(s,3);
}
it.each(['O','W'])('Im stehenden Wagen %s erreicht die erste Welle den Fahrgast',seite=>{
  const s=ost();
  if(seite==='W'){griff(s,'zugO');s.player.pos=v3(108,-4,-107);ticks(s,940)}
  offen(s);expect(s.bahn!.offen).toBe(true);
  s.player.pos=v3(seite==='W'?19:108,-4,-107);s.pauseT=.01;
  for(let i=0;i<3600&&s.player.hp===100;i++)ticks(s,1);
  expect(s.player.hp).toBeLessThan(100);
});
it('Alle belegten Zimmer haben einen Weg zum Postplatz',()=>{
  const s=ost();offen(s);const f=s.field;f.update(64,-21,0);
  expect(KAMMERN.length).toBeGreaterThanOrEqual(48);
  for(const e of KAMMERN){
    expect(e.szene,e.id).toBeTruthy();
    expect(f.dist[f.idx(e.x,-e.n,0)],e.id).toBeLessThan(65535);
  }
});
// Die folgenden Tests beschreiben Sollverhalten. Nach Reparatur .fails entfernen.
it.fails('Auch im öffentlichen Quergang läuft die Schicht an',()=>{
  const s=ost();offen(s);s.player.pos=v3(64,-4,-98);s.pauseT=.01;ticks(s,3600);
  expect(s.horde.list.length).toBeGreaterThan(0);
});
it.fails('Zwei Ticks nach Ankunft hält die optisch geschlossene Tür den Schuss auf',()=>{
  const s=ost();griff(s,'zugO');s.player.pos=v3(108,-4,-107);ticks(s,s.bahn!.z.rest+541);
  const b=s.bahn!;
  const hit=rayWorld(s.solids,v3(16,-2.8,-103),v3(0,0,-1),4);
  expect({x:b.x,spalt:b.tuer<.06,glas:hit?.mat}).toEqual({x:19,spalt:true,glas:'glass'});
});
it.fails('Sichtprobe bei offenem Fenster A7, alle Einstiege im Pool',()=>{
  const s=ost();offen(s);
  const e=ORT.einstiege.find(k=>k.id==='A7')!,[x,n]=RICHTUNG[e.seite!];
  s.player.pos=v3(e.x+x*12,0,-e.n-n*12);s.player.yaw=Math.atan2(x,-n);
  s.offenE.add(e);ticks(s,12);
  const probe=s as unknown as {nachschub():boolean};
  for(let i=0;i<100;i++){
    if(!probe.nachschub())break;
    const a=s.steiger.at(-1)!;
    if(a.e===e){
      const o=s.player.eyePos(),p=a.u.pos,dx=p.x-o.x,dy=p.y+1.2-o.y,dz=p.z-o.z,l=Math.hypot(dx,dy,dz);
      expect(rayWorld(s.solids,o,v3(dx/l,dy/l,dz/l),l)).toBeTruthy();
      break;
    }
    ticks(s,330);
  }
});
it.fails('Sieben Kammern je Bezirk',()=>{expect([...'ABCDEFG'].map(b=>KAMMERN.filter(e=>e.bezirk===b).length)).toEqual([7,7,7,7,7,7,7])});
