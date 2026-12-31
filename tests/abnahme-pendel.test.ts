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
it('Westfahrt mit den letzten 100 Marken, ruhiger Anlauf, kein zweiter Abzug',()=>{
  const s=ost(),b=s.bahn!;
  griff(s,'zugO');s.player.pos=v3(108,-4,-107);
  expect(s.marks).toBe(100);
  ticks(s,b.z.rest);
  expect(s.marks).toBe(0);
  expect(b.z.phase).toBe('fahrt');
  ticks(s,1);expect(Math.abs(b.x-108)).toBeLessThan(.002);
  /* 36 Ticks schließen die Türen, dann rollt er: Mitte bei 288 */ ticks(s,287);expect(b.x).toBeCloseTo(63.5,4);
  ticks(s,252);expect(b.x).toBe(19);expect(s.marks).toBe(0);
});
it('Bei 99 Marken keine Abfahrt, auch bei Verlust erst nach dem Ruf',()=>{
  const s=ost();s.marks=99;griff(s,'zugO');
  expect(s.bahn!.z.phase).toBe('ruht');
  s.marks=100;griff(s,'zugO');s.marks=99;
  s.player.pos=v3(108,-4,-107);ticks(s,365);
  expect(s.bahn!.z.phase).toBe('ruht');expect(s.marks).toBe(99);
});
