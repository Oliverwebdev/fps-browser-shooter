import {expect,it} from 'vitest';
import {Rueckluft,type Sicht,type Bild} from '../src/sim/kollektiv';
class Probe extends Rueckluft{
  tick(b:Bild){this.luft(b);return this.melden.map(m=>m.art)}
}
const m=(id:number)=>({id,wege:[]});
const s:Sicht={spieler:1,zeuge:1,kanal:'sicht',art:'weg',ort:12,ausgang:9,meter:8,besuch:1};
const b={menschen:[m(1),m(2),m(3)],sicht:[],leitungen:[{von:1,an:2,rohr:7},{von:2,an:3,rohr:0}]};
it('Tod oder Rohrbruch im letzten Tick verhindert die Zustellung',()=>{
  for(const ende of [{...b,menschen:[m(2),m(3)]},{...b,leitungen:[]}]){
    const p=new Probe();
    expect(p.tick({...b,sicht:[s]})).toEqual(['klopfen']);
    for(let i=1;i<90;i++)p.tick(b);
    expect(p.tick(ende)).toEqual(['abbruch']);
    expect(p.lesen(2)).toEqual([]);
  }
});
it('Weitergabe hat Laufzeit, ein Besuch bleibt ein Besuch, die letzte Kopie stirbt',()=>{
  const p=new Probe();
  p.tick({...b,sicht:[s,{...s,zeuge:2,ort:13}]});
  for(let i=1;i<90;i++)p.tick(b);
  expect(p.tick(b)).toEqual(['antwort']);expect(p.lesen(3)).toEqual([]);
  const weiter={...b,menschen:[m(2),m(3)]};
  for(let i=0;i<200;i++)p.tick(weiter);
  expect(p.lesen(1)).toEqual([]);expect(p.lesen(3)).toHaveLength(2);
  for(const z of p.lesen(3))expect(z.besuche).toBe(1);
  p.tick({...b,menschen:[]});p.tick(b);expect(p.lesen(3)).toEqual([]);
});
it('Kein erratener Ausgang aus Geräusch, kein toter Zeuge, kein Besuch pro Frame',()=>{
  const p=new Probe();
  p.tick({...b,sicht:[{...s,kanal:'ohr'},{...s,zeuge:4},{...s,meter:25}]});
  expect(p.lesen(1)).toEqual([]);expect(p.lesen(4)).toEqual([]);
  for(let i=0;i<400;i++)p.tick({...b,sicht:[s]});
  expect(p.lesen(1)[0]?.besuche).toBe(1);
  for(let i=0;i<7300;i++)p.tick(b);
  expect(p.lesen(2)).toEqual([]);
});
