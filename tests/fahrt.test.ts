import {Stadt} from '../src/sim/stadt';
import {Player,emptyInput} from '../src/sim/player';
import {FundBuch,STELLEN} from '../src/sim/funde';
import {expect,it} from 'vitest';
import {anfang,zielE07,orte,pendel,portale,fundumfang,schritt,sichtbar,texte,wagen,type Bild,type Fahrt,type Griff} from '../src/data/stadt/fahrt';
import {raetsel,type Fundstand} from '../src/data/stadt/funde';
import {FAHLSTEG,FEST,KAUF,ORT} from '../src/data/stadt/fahlsteg';
import {TICK,Rng,rayWorld,v3} from '../src/sim/core';

const p={id:'L',marken:3000,imWagen:false};
const leer:Bild={strom:true,personen:[p],blockiert:[false,false]};
const voll:Bild={...leer,personen:[{...p,imWagen:true},{id:'K',marken:0,imWagen:true}]};
function druck(s:Fahrt,griff:Griff,b=leer,up=false){
  return schritt(s,{...b,aktion:{id:p.id,griff,waffe:{instanz:'Wende#2',up}}});
}
function zeit(s:Fahrt,n:number,b=leer){
  for(let i=0;i<n;i++)s=schritt(s,b).zustand;
  return s;
}
const karte=druck(anfang(),'fahrkarte',{...leer,strom:false}).zustand;
const los=druck(karte,'entwerter').zustand;
const ost=zeit(los,540);
const buch=(...ids:string[]):Fundstand=>({gefunden:new Set(ids),strom:true,abgeschlosseneSchicht:9,ereignisse:new Set()});

it('erste Leerfahrt dauert 9 s, unwiederholbar und gratis, ohne Tagebuch',()=>{
  expect(TICK).toBe(60);
  expect(druck(anfang(),'entwerter').meldungen).toEqual(['fehlt']);
  expect(druck(karte,'entwerter',{...leer,strom:false}).zustand).toEqual(karte);
  expect(druck(karte,'entwerter',voll).zustand).toEqual(karte);
  expect(druck(karte,'entwerter').abbuchung).toBeUndefined();
  expect(wagen(zeit(los,270))).toMatchObject({x:63.5,offen:false});
  const kurz=zeit(los,538);
  expect(druck(kurz,'sitz12').meldungen).toEqual(['warten']);
  const ende=schritt(zeit(kurz,1),{...leer,strom:false});
  expect(ende).toMatchObject({meldungen:['ende'],ankunft:'zugO',zustand:ost});
  expect(druck(ost,'entwerter').meldungen).toEqual(['erledigt']);
  expect(wagen(ost)).toMatchObject({x:108,offen:true});
  expect(pendel.fenster).toBe(487);
  const an=Array.from({length:109},(_,i)=>wagen(zeit(ost,i)));
  expect(an.filter(q=>q.alleAn)).toHaveLength(108);
  expect(an.flatMap((q,i)=>q.dunkel114&&!an[i-1]?.dunkel114?[i]:[])).toEqual([18,54,90]);
});
it('Fernruf 9 + 6 + 9 Sekunden, nur Rufer bezahlt bei Abfahrt, kein Doppelruf',()=>{
  const holen=druck(ost,'zugW');
  expect(holen.abbuchung).toBeUndefined();
  expect(druck(holen.zustand,'zugO').meldungen).toEqual(['besetzt']);
  const halt=zeit(holen.zustand,540);
  expect(halt).toMatchObject({rest:360,phase:'einstieg',von:'zugW'});
  const ab=schritt(zeit(halt,359),voll);
  expect(ab).toMatchObject({abbuchung:{id:'L',marken:100},abfahrt:{von:'zugW',nach:'zugO'}});
  const ende=schritt(zeit(ab.zustand,539,voll),voll);
  expect(ende.ankunft).toBe('zugO');
  expect(ende.abbuchung).toBeUndefined();
  expect(wagen(ende.zustand).alleAn).toBe(false);
});
it('Blockade verlängert um 2 s, Abbruch ohne Rufer, Strom oder Guthaben kostet nichts',()=>{
  const vor=zeit(druck(ost,'zugO').zustand,359);
  for(const blockiert of [[true,false],[false,true]] as const){
    const f=schritt(vor,{...voll,blockiert});
    expect(f.abbuchung).toBeUndefined();
    expect(f.zustand.rest).toBe(120);
    expect(wagen(f.zustand).offen).toBe(true);
    expect(zeit(f.zustand,120,voll).phase).toBe('fahrt');
    expect(druck(ost,'zugW',{...leer,blockiert}).meldungen).toEqual(['tuer']);
  }
  for(const b of [leer,{...voll,strom:false},{...voll,personen:voll.personen.slice(1)},
    {...voll,personen:[{...p,imWagen:true,marken:99}]}]){
    const f=schritt(vor,b);
    expect(f.abbuchung).toBeUndefined();expect(f.zustand.phase).toBe('ruht');
  }
});
it('Ausbau gilt ab Entwertung genau für die gehaltene Instanz',()=>{
  expect(druck(karte,'ausbau').ausbau).toBeUndefined();
  expect(druck(los,'ausbau')).toMatchObject({ausbau:'Wende#2',abbuchung:{id:'L',marken:3000}});
  expect(druck(ost,'ausbau',leer,true).abbuchung).toBeUndefined();
  expect(druck(ost,'ausbau',{...leer,personen:[{...p,marken:2999}]}).abbuchung).toBeUndefined();
  expect(druck(ost,'ausbau',{...leer,strom:false}).ausbau).toBeUndefined();
});
it('E11 auch vor der Fahrt, G01 braucht Beobachtung und Entnahme in beliebiger Reihenfolge',()=>{
  expect(sichtbar('E07',los,buch())).toBe(false);
  expect(sichtbar('E07',ost,buch())).toBe(true);
  expect(sichtbar('E11',anfang(),buch())).toBe(true);
  expect(sichtbar('E11',ost,{...buch(),strom:false})).toBe(false);
  expect(sichtbar('G01',ost,buch('E11'))).toBe(false);
  const k=druck(ost,'sitz12').zustand;
  expect(sichtbar('G01',k,buch())).toBe(false);
  expect(sichtbar('E11',k,buch())).toBe(true);
  expect(sichtbar('G01',k,buch('E11'))).toBe(true);
  expect(sichtbar('G01',k,buch('E11','G01'))).toBe(false);
  expect(druck(k,'sitz12').meldungen).toEqual(['erledigt']);
  expect(raetsel.G01.folge).toEqual([0,1,3]);
  expect(ost.ereignisse.has('knopfMitgenommen')).toBe(false);
});
it('Marta kann zuerst erscheinen, ohne Fahrt oder Tötung, Spind bleibt offen',()=>{
  expect(sichtbar('F13',anfang(),buch())).toBe(false);
  const f=schritt(anfang(),{...leer,uhr01:true});
  expect(sichtbar('F13',f.zustand,buch())).toBe(true);
  expect(sichtbar('F14',f.zustand,buch())).toBe(false);
  expect(sichtbar('F14',f.zustand,buch('F13'))).toBe(true);
  expect(schritt(f.zustand,{...leer,uhr01:true}).meldungen).toEqual([]);
});
it('Bedienorte sind begehbar, beide Sprachen vollständig, vier Bahnsteigzugänge',()=>{
  const feld=FAHLSTEG.feld!();
  for(const [id,{p:[x,n,e]}] of Object.entries(orte))expect(feld.solid[feld.idx(x,-n,e*4)],id).toBe(0);
  for(const t of Object.values(texte))expect(t.de.length*t.en.length).toBeGreaterThan(0);
  for(const [x] of pendel.linie)for(const d of pendel.tueren){
    expect(feld.solid[feld.idx(x+d,-103.75,-4)]).toBe(0);
    const tür=portale.find(p=>p.glas[0]===x+d-1)!;
    expect(tür.glas[2]-tür.glas[0]).toBe(2);
    expect(tür.glas[3]).toBe(tür.tritt[1]);
    expect(tür.tritt[3]).toBe(pendel.linie[0][1]-pendel.wagen[1]/2);
  }
});
it('Journal zählt auch indirekte Voraussetzungen, unabhängig von der Reihenfolge',()=>{
  const alt=fundumfang(false,false), bahn=fundumfang(true,false);
  expect(alt.size).toBe(83);
  expect([...bahn].filter(id=>!alt.has(id)).sort()).toEqual(['E07','G01','G10']);
  expect([...fundumfang(false,true)].filter(id=>!alt.has(id)).sort()).toEqual(['F13','F14','G02']);
  expect(fundumfang(true,true).size).toBe(89);
});
it('Ankunft und Entnahme im selben Tick verlieren weder Licht noch Knopf',()=>{
  const q=druck(zeit(los,539),'sitz12');
  expect(q.meldungen).toEqual(['ende','knopf']);
  expect(sichtbar('G01',q.zustand,buch('E11'))).toBe(true);
});
it('Mit Ziel am Gitter lassen sich alle sechs Folgefunde und E11 im offenen Feld buchen',()=>{
  const f=FAHLSTEG.feld!(), b=new FundBuch();
  f.update(64,-21,0);
  const s=schritt(druck(ost,'sitz12').zustand,{...leer,uhr01:true}).zustand;
  b.ereignisse=new Set(s.ereignisse);
  const ids=["E11","G01","G10","F13","F14","G02","E07"];
  // Nur im Test das künftige Ziel einsetzen, nachher zurückstellen.
  const anker=STELLEN.find(q=>q.f.id==='E07')!.p, alt=anker.y;
  try {
  anker.y=zielE07;
  for(const id of ids){
    const q=STELLEN.find(q=>q.f.id===id)!;
    const y=q.f.etage*4;
    for(let i=0;i<24*10&&!b.gefunden.has(id);i++){
      const r=1+Math.floor(i/24)*.25, a=i*Math.PI/12;
      const e=v3(q.p.x+Math.sin(a)*r,y+1.64,q.p.z+Math.cos(a)*r);
      const k=f.idx(e.x,e.z,y);
      if(f.solid[k]||f.dist[k]===65535||Math.abs((f.boden(e.x,e.z,y)??Infinity)-y)>.05)continue;
      const dir=(p:typeof e)=>{
        const x=p.x-e.x,h=p.y-e.y,z=p.z-e.z,l=Math.hypot(x,h,z)||1;
        return {d:v3(x/l,h/l,z/l),l};
      };
      const frei=(p:typeof e)=>!rayWorld(FEST,e,dir(p).d,Math.max(.1,dir(p).l-.45));
      const d=dir(q.p).d, stand=b.stand(true,9);
      if(b.blick(e,d,stand,frei)?.id!==id)continue;
      b.schritt(e,d,true,stand,frei);
      if(id==='G01')for(const w of raetsel.G01.folge){
        b.waehle(w);b.schritt(e,d,false,stand,frei);
      }
      expect(b.blick(e,d,stand,frei)?.id).not.toBe(id);
    }
    expect(b.gefunden.has(id),id).toBe(true);
  }
  expect(b.reihe).toEqual(ids);
  } finally {anker.y=alt}
});

it('E07 Gegenprobe am selben Sitz, nur die Zielhöhe ändert sich',()=>{
  const q=STELLEN.find(q=>q.f.id==='E07')!,auge=v3(105.4,1.64,-99);
  const trifft=(y:number)=>{
    const l=Math.hypot(q.p.x-auge.x,y-auge.y);
    return !!rayWorld(FEST,auge,v3((q.p.x-auge.x)/l,(y-auge.y)/l,0),l-.45);
  };
  expect(trifft(.52)).toBe(true);
  expect(trifft(zielE07)).toBe(false);
});
it('AB:0 mit dem Abstand, Guthaben und Blick aus stadttest.mjs',()=>{
  const p=new Player(['amts58'],new Rng(3)), s=new Stadt(p,new Rng(5),ORT);
  const k=KAUF.find(q=>q.id==='tor:AB:0')!;
  s.pauseT=1e9;s.marks=k.price+100;
  p.pos=v3(k.x+1.1,0,k.z);p.prev={...p.pos};
  const i=emptyInput();i.yaw=Math.PI/2;s.step(i,[]);
  expect(s.near?.id).toBe(k.id);
  i.use=true;s.step(i,[]);i.use=false;
  for(let n=0;n<60;n++)s.step(i,[]);
  expect(s.marks).toBe(100);
  expect(s.torT.get('tor:AB')).toBeGreaterThanOrEqual(.8);
});
