import {expect,it} from 'vitest';
import {Kollektiv,type Auftrag,type Bild,type Sicht} from '../src/sim/kollektiv';
// Zeitmessung separat ohne parallele Test-Worker ausführen.
it.skipIf(!process.env.KOLLEKTIV_BENCH)('40 Körper, 120 Leitungen, 40 Meldungen pro Tick',()=>{
  const p=new Kollektiv(114),puffer:Auftrag[]=[];
  const wege=Array.from({length:16},(_,i)=>({ziel:i%8,via:16+i,meter:3+i%9}));
  const menschen=Array.from({length:40},(_,id)=>({id,wege,bei:id%8}));
  const leitungen=menschen.flatMap(({id})=>[1,2,7].map(d=>({von:id,an:(id+d)%40,rohr:d===7?4:0})));
  const sicht:Sicht[]=menschen.map(({id})=>({zeuge:id,spieler:1,art:'weg',kanal:'sicht',
    ort:0,ausgang:1,meter:5,besuch:0}));
  const b:Bild={menschen,leitungen,sicht,kontakte:menschen.map(({id})=>({id,spieler:1}))};
  const werte:number[]=[];let aktiv=0,lernen=0,antworten=0;
  for(let i=0;i<24000;i++){
    for(const s of sicht){
      s.besuch=Math.floor(i/100);s.ort=(Math.floor(s.zeuge/8)+Math.floor(i/300))%8;
      s.ausgang=(s.ort+1)%8;
    }
    const start=performance.now(),r=p.tick(b,puffer),dt=performance.now()-start;
    if(i>=4000)werte.push(dt);
    for(const a of r.auftraege)if(a.gruppe)aktiv++;
    for(const z of r.zeichen){if(z.art==='gelernt')lernen++;if(z.art==='antwort')antworten++}
  }
  werte.sort((a,b)=>a-b);
  const q=(p:number)=>werte[Math.floor(werte.length*p)]!;
  console.log({mittel:werte.reduce((a,b)=>a+b)/werte.length,p50:q(.5),p95:q(.95),p99:q(.99),
    max:werte.at(-1),ueber:werte.filter(x=>x>.3).length,aktiv,lernen,antworten});
  expect(Math.min(aktiv,lernen,antworten)).toBeGreaterThan(0);
  expect(q(.99)).toBeLessThan(.3);
},30000);
