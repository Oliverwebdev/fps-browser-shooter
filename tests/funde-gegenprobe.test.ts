import {it,expect} from 'vitest';
import {FundBuch,STELLEN} from '../src/sim/funde';
import {rayWorld,v3,type V3} from '../src/sim/core';
import {FEST,FAHLSTEG} from '../src/data/stadt/fahlsteg';

function sicht(id:string,auge:V3){
  const q=STELLEN.find(q=>q.f.id===id)!.p;
  const x=q.x-auge.x,y=q.y-auge.y,z=q.z-auge.z,l=Math.hypot(x,y,z);
  const d=v3(x/l,y/l,z/l);
  return {d,frei:()=>!rayWorld(FEST,auge,d,l-.45)};
}
const vorn=v3(101.2,1.64,-45),hinten=v3(99.5,1.64,-46.75);
function weg(){
  return Array.from({length:71},(_,i)=>v3(Math.max(99.5,101.2-Math.max(0,i-35)*.05),1.64,-45-Math.min(i,35)*.05));
}
function c05(ziel:V3){
  const b=new FundBuch(), stand=b.stand(true,9);
  b.gefunden.add('B09');
  const a=sicht('C05',vorn),z=sicht('C05',ziel);
  const frage=b.schritt(vorn,a.d,true,stand,a.frei);
  if(ziel===hinten) for(const auge of weg()){
    b.schritt(auge,sicht('C05',auge).d,false,stand,()=>sicht('C05',auge).frei());
  }
  b.waehle(0);
  return [frage?.art,b.schritt(ziel,z.d,false,stand,z.frei)?.art,b.reihe];
}
it('C05 am Gipsmodell, freie und verdeckte Seite, beide begehbar',()=>{
  const f=FAHLSTEG.feld!();
  for(const p of weg()) expect(f.solid[f.idx(p.x,p.z,0)]).toBe(0);
  expect(sicht('C05',vorn).frei()).toBe(true);
  expect(sicht('C05',hinten).frei()).toBe(false);
  expect(c05(vorn)).toEqual(['frage','fund',['C05']]);
  expect(c05(v3(106,1.64,-45))).toEqual(['frage',undefined,[]]);
});
it.fails('C05 bei Sichtverlust abbrechen, keine Buchung',()=>{
  expect(c05(hinten)).toEqual(['frage',undefined,[]]);
});
it('A11 Kontrollorte auf zwei Seiten der Kinowand',()=>{
  const b=new FundBuch();
  for(const n of [25.5,31.5]){
    expect(sicht('A11',v3(81,1.64,-n)).frei()).toBe(n>28);
    expect(b.toene(v3(81,0,-n),b.stand(false,9)).some(q=>q.f.id==='A11')).toBe(false);
    expect(b.toene(v3(81,0,-n),b.stand(true,9)).some(q=>q.f.id==='A11')).toBe(true);
  }
});
