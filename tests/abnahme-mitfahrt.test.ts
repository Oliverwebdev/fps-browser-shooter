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
it('Bereits eingestiegener Verfolger trifft auch bei geschlossenen Türen',()=>{
  const s=ost();griff(s,'zugO');s.player.pos=v3(108,-4,-107);
  ticks(s,s.bahn!.z.rest-1);
  const u=s.horde.spawn(106.9,-107,1,0);u.pos.y=-4;
  ticks(s,1);expect(s.bahn!.z.phase).toBe('fahrt');expect(s.player.hp).toBe(100);
  ticks(s,180);expect(s.bahn!.z.phase).toBe('fahrt');
  expect(s.player.hp).toBeLessThan(100);expect(s.bahn!.drin(u.pos)).toBe(true);
});
