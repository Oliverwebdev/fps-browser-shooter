import {it,expect} from 'vitest';
import {BIOS} from '../src/data/biographies';
import {ORT} from '../src/data/stadt/fahlsteg';
import {anfang,schritt,fundumfang} from '../src/data/stadt/fahrt';
import {marta,teile114} from '../src/data/stadt/marta';
import {STELLEN,FundBuch} from '../src/sim/funde';
import {Stadt} from '../src/sim/stadt';
import {Player,emptyInput} from '../src/sim/player';
import {Rng,v3,rayWorld} from '../src/sim/core';
it('Marta und Haken sind eindeutig. Ausstattung bleibt aus dem Laufweg',()=>{
  expect(BIOS[marta.person.bio]!.name).toBe(marta.person.name);
  expect(marta.person.wand).toEqual([-68,54]);
  for(const [name,x,n,e,g,y,w,h,t,d,versatz] of teile114){
    const [dx,dn,dh]=versatz??[0,0,0];
    expect(d).toBeTruthy();
    if(e===1){expect(x-w/2).toBeGreaterThan(150);expect(n+t/2).toBeLessThan(24);continue}
    if(g===90)expect(x+dx+t/2,name).toBeLessThan(-67.7);
    else {expect(n+dn-t/2,name).toBeGreaterThan(62.9);expect(x+dx+w/2,name).toBeLessThan(-62)}
    if(!['Gitter','Kette 114 einziehen'].includes(name))expect(y+h+dh,name).toBeLessThan(3.5);
  }
});
it('Öffnung ohne Bahnfahrt, Sicht und echte Fundaufnahme nach Freikauf aller Wege',()=>{
 const s=new Stadt(new Player(['amts58'],new Rng(8)),new Rng(7),ORT);
 for(const t of ORT.tore)s.torT.set(t.id,9);
 (s as unknown as {dirty:boolean}).dirty=true;s.step(emptyInput(),[]);
 const f=s.field;f.update(64,-21,0);
 const b=new FundBuch();
 const lesen=(id:string,x:number,n:number,y:number)=>{
   expect(f.dist[f.idx(x,-n,y)],id).toBeLessThan(65535);
   const p=STELLEN.find(q=>q.f.id===id)!.p,o=v3(x,y+1.62,-n);
   const dx=p.x-o.x,dy=p.y-o.y,dz=p.z-o.z,l=Math.hypot(dx,dy,dz),d=v3(dx/l,dy/l,dz/l);
   expect(rayWorld(s.solids,o,d,l-.45),id).toBeNull();
   return b.schritt(o,d,true,b.stand(false,0),q=>{const a=q.x-o.x,h=q.y-o.y,c=q.z-o.z,r=Math.hypot(a,h,c);return !rayWorld(s.solids,o,v3(a/r,h/r,c/r),r-.45)})?.f.id;
 };
 expect([...marta.umfang].filter(id=>!fundumfang(true,false).has(id)).sort()).toEqual(['F13','F14','G02']);
 expect(lesen('F13',-66.5,57,-4)).toBeUndefined();
 const z=schritt(anfang(),{strom:false,personen:[],blockiert:[false,false],uhr01:true}).zustand;
 for(const e of z.ereignisse)b.ereignisse.add(e);
 expect(lesen('F14',-64,61.5,-4)).toBeUndefined();
 expect(lesen('G02',152,25,4)).toBeUndefined();
 expect(lesen('F13',-66.5,57,-4)).toBe('F13');
 expect(lesen('G02',152,25,4)).toBe('G02');
 expect(lesen('F14',-64,61.5,-4)).toBe('F14');
});
