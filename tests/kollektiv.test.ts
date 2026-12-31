import {it,expect} from 'vitest';
import {Kollektiv,type Mensch,type Bild,type Sicht} from '../src/sim/kollektiv';
const m=(id:number):Mensch=>({id,wege:[{ziel:11,via:13,meter:5},{ziel:11,via:14,meter:12},{ziel:12,via:17,meter:8}]});
const leer:Bild={menschen:[m(1)],sicht:[],leitungen:[]};
const meldung=(besuch:number,zeuge=1):Sicht=>({zeuge,besuch,spieler:3,art:'weg',kanal:'sicht',ort:11,ausgang:12,meter:8});
function start(seed=7,b=leer){
  const p=new Kollektiv(seed);
  const bild=(n:number)=>({...b,sicht:b.menschen.map(q=>meldung(n,q.id))});
  p.tick(bild(1));
  for(let i=1;i<90;i++)p.tick(b);
  return {p,r:p.tick(bild(2))};
}
it('Ein Beobachter allein braucht zwei Besuche, warnt mindestens 60 Ticks, ein Umweg kann wegfallen',()=>{
  const {p,r}=start(),a=r.auftraege[0]!;
  expect(r.zeichen.at(-1)?.art).toBe('muster');expect(a.warten).toBeGreaterThanOrEqual(60);
  for(let i=1;i<60;i++)expect(p.tick(leer).auftraege[0]!.tempo).toBe(0);
  expect(p.tick({...leer,menschen:[{id:1,wege:[]}]}).zeichen[0]?.art).toBe('auflösen');
  expect(p.lesen(1)[0]?.werte).toEqual([]);
});
it('Gleiche Saat reproduziert Aufträge. Andere Saaten bilden viele Kombinationen aus der Geometrie',()=>{
  const seen=new Set<string>();
  for(let i=1;i<=128;i++){
    const run=()=>{const {p,r}=start(i);let a=r.auftraege[0]!,ruf=false;
      for(let j=0;j<151;j++){a=p.tick(leer).auftraege[0]!;ruf||=a.laerm}
      return [a.via,a.tempo,a.haltung,ruf,r.auftraege[0]!.warten]};
    const k=run();expect(run()).toEqual(k);seen.add(JSON.stringify(k));
  }
  expect(seen.size).toBeGreaterThan(30);
});
it('Direkter Ruf bildet ein Team, Abschuss des Vorarbeiters in der Warnung löst es auf',()=>{
  const b={...leer,menschen:[m(1),m(2),m(3)],leitungen:[{von:1,an:2,rohr:0}]};
  const {p,r}=start(7,b);
  expect(r.auftraege.map(a=>a.gruppe)).toEqual([1,1,0]);
  const t=p.tick({...leer,menschen:[m(2)]});
  expect(t.auftraege[0]?.gruppe).toBe(0);
  expect(p.lesen(1)).toEqual([]);
});
it('Zwei erfolglose Versuche streichen die Spur bis zum nächsten echten Besuch',()=>{
  const {p}=start();
  for(let i=0;i<3200;i++)p.tick(leer);
  expect(p.lesen(1)[0]?.werte).toEqual([-1,-1]);
  p.tick({...leer,sicht:[meldung(3)]});
  expect(p.tick(leer).auftraege[0]?.gruppe).toBeGreaterThan(0);
});
it('Kein Lob für den falschen Spieler. Der wartende Empfänger erbt den Erfolg und setzt ihn ein',()=>{
  const {p,r}=start(7),a=r.auftraege[0]!;
  const b={...leer,menschen:[{...m(1),bei:a.ziel!},{...m(2),wartet:true}]};
  for(let i=0;i<155;i++)p.tick({...b,kontakte:[{id:1,spieler:4}]});
  expect(p.lesen(1)[0]?.werte).toEqual([]);
  expect(p.tick({...b,kontakte:[{id:1,spieler:3}]}).zeichen.at(-1)?.art).toBe('gelernt');
  const pipe={...b,leitungen:[{von:1,an:2,rohr:7}]};
  for(let i=0;i<110;i++)expect(p.tick(pipe).auftraege[1]!.gruppe).toBe(0);
  expect(p.lesen(2)[0]!.werte[0]).toBeGreaterThan(0);
  const neu={...leer,menschen:[m(2)]};
  for(let i=0;i<4;i++)p.tick(neu);
  const auf=p.tick(neu).auftraege[0]!;
  expect(auf.gruppe).toBeGreaterThan(0);expect(auf.via).toBe(a.via);
  expect(p.lesen(1)).toEqual([]);
});
it('Gegenprobe an zwei Gängen, dasselbe erste Manöver mit und ohne Erfahrung',()=>{
  const mensch={id:1,wege:[{ziel:11,via:13,meter:5},{ziel:11,via:14,meter:6}]};
  const b={...leer,menschen:[mensch]};
  let gelernt=0,kontrolle=0;
  for(let seed=1;seed<=100;seed++)for(const gut of [13,14]){
    const links=start(seed,b),rechts=start(seed,b),a=links.r.auftraege[0]!;
    expect(a.via).toBe(rechts.r.auftraege[0]!.via);
    for(let i=1;i<a.warten+840;i++){links.p.tick(b);rechts.p.tick(b)}
    // Künstlicher Prüfstand: nur ein Gang führt bei Ende der Frist zu Kontakt.
    // Kontrolle verliert im selben Tick den Weg und erhält keine Wertung.
    links.p.tick(a.via===gut?{...b,menschen:[{...mensch,bei:11}],kontakte:[{id:1,spieler:3}]}:b);
    rechts.p.tick({...b,menschen:[{id:1,wege:[]}]});
    for(let i=0;i<182;i++){links.p.tick(b);rechts.p.tick(b)}
    const l=links.p.tick(b).auftraege[0]!,r=rechts.p.tick(b).auftraege[0]!;
    expect(l.gruppe).toBe(2);expect(r.gruppe).toBe(2);
    if(l.via===gut)gelernt++;
    if(r.via===gut)kontrolle++;
  }
  console.log({gelernt,kontrolle});
  expect(kontrolle).toBe(100);expect(gelernt).toBeGreaterThan(150);
},15000);
it('Gepufferte Ausgabe entfernt fremde Aufträge nach Tod und Platzwechsel',()=>{
  const {p,r}=start(),puffer=r.auftraege;
  const neu=p.tick({...leer,menschen:[m(17)]},puffer);
  expect(neu.auftraege).toBe(puffer);
  expect(puffer).toEqual(new Kollektiv(1).tick({...leer,menschen:[m(17)]}).auftraege);
});
it('Neue Bewohner wissen ohne lebende Übergabe auch nach Erfolg nichts',()=>{
  const {p,r}=start();
  const b={...leer,menschen:[{...m(1),bei:r.auftraege[0]!.ziel!}]};
  for(let i=0;i<155;i++)p.tick(b);
  p.tick({...b,kontakte:[{id:1,spieler:3}]});
  expect(p.lesen(1)[0]!.werte[0]).toBeGreaterThan(0);
  for(let i=0;i<500;i++)p.tick({...leer,menschen:[m(2)]});
  expect(p.lesen(2)).toEqual([]);expect(p.lesen(1)).toEqual([]);
});
it('Neun aktive und zehn wartende Körper ergeben höchstens drei Sonderaufträge',()=>{
  const b={...leer,menschen:Array.from({length:19},(_,i)=>({...m(i+1),wartet:i>=9}))};
  const {p}=start(1,b);
  for(let i=0;i<120;i++)p.tick(b);
  expect(p.tick(b).auftraege.filter(q=>q.gruppe)).toHaveLength(3);
});
