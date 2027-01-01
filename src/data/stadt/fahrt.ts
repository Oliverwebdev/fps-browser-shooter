import { stadt as S, type Punkt, type Seite } from './plan';
import { auffindbar, ausloeser, funde, type Ereignis, type Fundstand } from './funde';

// Ein Schritt pro Simulationstick, keine Wandzeit. Eine Instanz pro Partie.
// Aufrufer liefert geprüfte Eingabeflanken (≤1,5 m, gleiche Ebene, freie
// Sicht, Blick zum Griff), aktuelle Kontostände und beide Türsensoren.
// Marken und Ausbau im selben Tick genau einmal im Spiel anwenden.
const B=S.bahn;
export const takt=60, fahrTicks=B.fahrzeit*takt, einstiegTicks=B.wartezeit*takt;
type Halt='zugW'|'zugO';
export type Griff='fahrkarte'|'entwerter'|Halt|'ausbau'|'sitz12';
type Ort={p:Punkt,blick:Seite,preis:number,strom:boolean};
function ort(id:Griff):Ort{
  const [,p,blick,preis,strom]=S.stellen.find(s=>s[0]===id)!;
  return {p,blick,preis,strom};
}
// x19 ist die Mitte der Nordtür. Bedienfeld westlich daneben setzen.
// Sitz 12 auf E11 legen, den alten Wandpunkt nicht zusätzlich anbieten.
// Die beiden Haltegriffe stehen am Bahnsteig, die Türen jeweils 3 m daneben.
export const orte={
  fahrkarte:ort('fahrkarte'), entwerter:{...ort('entwerter'),p:[16.5,110.5,0]},
  zugW:ort('zugW'),zugO:ort('zugO'),ausbau:ort('ausbau'),sitz12:{...ort('sitz12'),p:[82,121,0]},
} as const satisfies Record<Griff,Ort>;
// Fuß auf y=.52. Für den Sichtstrahl die Mitte des Lautsprechergitters
// anvisieren. Der Fuß liegt vollständig im groben Solid der Ostbänke.
export const zielE07=.52+.21+.05;
export const pendel={
  ...B, tueren:[-3,3], schwelle:105, tritt:.5, tuerBreite:B.einstieg,
  uhr01:S.schleuse.ausgaben[0], // Westwand, erste Ausgabe, Etage -1
  // F13 und F14 benutzen die Anker aus funde.ts, kein zweiter Schalter.
  fenster:(S.mauer.fenster[1]-4)*S.mauer.fenster[0]+11,
  blinkTicks:36, wiederholen:3, erneutOffen:2*takt
} as const;
// Dynamischer Abschnitt der Glaswand. Die Öffnungen ab Fußboden -4 m
// ausschneiden. Durchgehend geschlossene Rückwand nördlich des Schachts.
// Nur am tatsächlich offenen Halt beide Glasflügel durch Tritte ersetzen.
export const portale=B.linie.flatMap(([x],i)=>pendel.tueren.map(dx=>{
  const a=x+dx-B.einstieg/2, b=a+B.einstieg, n=pendel.schwelle;
  return {halt:B.halte[i]!, glas:[a,n-S.wand,b,n] as const,
    tritt:[a,n,b,n+pendel.tritt] as const, lichteHoehe:2.5,
    sensor:[a-.3,n-S.wand-.3,b,n+pendel.tritt+.3] as const};
}));
const wort=(de:string,en:string)=>({de,en});
export const texte={
  fahrkarte:wort('Fahrkarte nehmen','Take ticket'),
  entwerter:wort('Fahrkarte entwerten','Punch ticket'),
  zugW:wort('Zum Ostschalter · 100 bei Abfahrt','Eastbound · 100 on departure'),
  zugO:wort('Zum Westschalter · 100 bei Abfahrt','Westbound · 100 on departure'),
  ausbau:wort('Aktive Waffe nachrüsten · 3000','Upgrade held weapon · 3000'),
  sitz12:wort('Knopf unter Sitz 12 mitnehmen','Take button from under seat 12'),
  karte:wort('Einzelfahrt. Der Westschalter ist noch besetzt.','Single fare. The west ticket office is still staffed.'),
  fehlt:wort('Fahrkarte im Fundbüro holen.','Collect a ticket at Lost Property.'),
  strom:wort('Kein Netz. Kraftwerk an der Kohlenstiege.','No power. Try the power station on Kohlenstiege.'),
  stempel:wort('Erst am Westschalter entwerten.','Punch your ticket at the west ticket office first.'),
  start:wort('Alle Plätze frei. Alle Plätze belegt.','Every seat is free. Every seat is taken.'),
  ende:wort('612 angekommen. Sitz 12 im Speisewagen bitte prüfen.','612 arrived. Please check seat 12 in the dining car.'),
  warten:wort('Die erste Fahrt läuft noch.','The first run is still in progress.'),
  fern:wort('Leerwagen unterwegs.','Empty car approaching.'),
  einstieg:wort('Einsteigen. Abfahrt in sechs Sekunden.','Board now. Departure in six seconds.'),
  tuer:wort('Bitte beide Türen freihalten.','Stand clear of both doors.'),
  weg:wort('Fahrt gestrichen. Keine Abbuchung.','Trip cancelled. No charge.'),
  geld:wort('Zu wenig Marken.','Not enough coupons.'),
  west:wort('Westschalter','West ticket office'), ost:wort('Ostschalter','East ticket office'),
  fertig:wort('Nachgerüstet. Vorrat aufgefüllt.','Upgraded. Ammunition replenished.'),
  knopf:wort('Drei weiße Stiche. In der Flickerei steht die passende Maschine.','Three white stitches. Find the matching machine in the mending shop.'),
  marta:wort('Ausgabe 01. Haken 114 fährt hoch.','Hatch 01. Hook 114 rising.'),
  spind:wort('Spind 114 ist offen.','Locker 114 is open.'),
  besetzt:wort('Wagen im Dienst.','Car in service.'),
  erledigt:wort('Bereits erledigt.','Already done.')
} as const;
type Phase='ruht'|'ersteFahrt'|'holen'|'einstieg'|'fahrt';
export interface Fahrt {
  readonly karte:'fehlt'|'dabei'|'entwertet';
  readonly phase:Phase;
  readonly von:Halt; // bei Fahrt jeweils Abfahrtsort
  readonly rest:number;
  readonly ruf:string|null;
  readonly seitAnkunft:number|null; // nur erste Ankunft, null vor Abschluss
  readonly ereignisse:ReadonlySet<Ereignis>;
}
export const anfang=():Fahrt=>({karte:'fehlt',phase:'ruht',von:'zugW',rest:0,ruf:null,seitAnkunft:null,ereignisse:new Set()});
export interface Bild {
  strom:boolean;
  // Nur lebende Spieler. Feinde dürfen mitfahren, lösen nie den Kauf aus.
  personen:readonly {id:string,marken:number,imWagen:boolean}[];
  blockiert:readonly [boolean,boolean];
  aktion?:{griff:Griff,id:string,waffe?:{instanz:string,up:boolean}};
  // Weltmeldung der echten ersten Öffnung in F, unabhängig vom Spieler.
  uhr01?:boolean;
}
export interface Folge {
  zustand:Fahrt;
  meldungen:(keyof typeof texte)[];
  abbuchung?:{id:string,marken:number};
  ausbau?:string; // Instanz, beide Magazine und Reserve wie Schleuse.upgrade
  abfahrt?:{von:Halt,nach:Halt}; // nur besetzte Fahrt, alle Körper mitnehmen
  ankunft?:Halt;
}
const gegen=(h:Halt):Halt=>h==='zugW'?'zugO':'zugW';
export function wagen(s:Fahrt){
  const ruhe=s.phase==='ruht'||s.phase==='einstieg';
  const i=s.von==='zugW'?0:1;
  const x=B.linie[i][0]+(B.linie[1-i]![0]-B.linie[i][0])*(ruhe?0:1-s.rest/fahrTicks);
  const a=s.seitAnkunft;
  return {x,n:B.linie[i][1],offen:ruhe&&a!==null, ziel:gegen(s.von),
    // Während der 1,8 s die normale Fassadensteuerung überblenden.
    alleAn:a!==null&&a<pendel.blinkTicks*pendel.wiederholen,
    dunkel114:a!==null&&a<pendel.blinkTicks*pendel.wiederholen&&a%pendel.blinkTicks>=18};
}
// Die automatische Leerfahrt startet mit geschlossenen Türen. Nach der
// Freigabe fährt auch der Fernruf nur bei freien Türen und leerem Wagen.
// Laufende Fahrten rollen bei Netzausfall aus. Kein Kauf ohne Netz.
export function schritt(s:Fahrt,b:Bild):Folge{
  const f:Folge={zustand:s,meldungen:[]};
  const set=(p:Partial<Fahrt>)=>{f.zustand={...f.zustand,...p}};
  const sag=(m:keyof typeof texte)=>{f.meldungen.push(m);return f};
  const merke=(e:Ereignis)=>set({ereignisse:new Set(f.zustand.ereignisse).add(e)});
  if(s.seitAnkunft!==null&&s.seitAnkunft<pendel.blinkTicks*pendel.wiederholen)set({seitAnkunft:s.seitAnkunft+1});
  if(b.uhr01&&!s.ereignisse.has('uhr01Geoeffnet')){
    merke('uhr01Geoeffnet');merke('spind114Offen');sag('marta');sag('spind');
  }
  const zu=b.blockiert.some(Boolean);
  if(s.rest>1)set({rest:s.rest-1});
  if(s.rest===1){
    if(s.phase==='einstieg'){
      const p=b.personen.find(p=>p.id===s.ruf&&p.imWagen);
      if(!p||!b.strom||!(p.marken>=B.rufpreis)){
        set({phase:'ruht',rest:0,ruf:null});sag('weg');
      }else if(zu){set({rest:pendel.erneutOffen});sag('tuer')}
      else{
        f.abbuchung={id:p.id,marken:B.rufpreis};
        f.abfahrt={von:s.von,nach:gegen(s.von)};
        set({phase:'fahrt',rest:fahrTicks,ruf:null});
      }
    }else{
      const von=gegen(s.von);
      f.ankunft=von;
      set({von,phase:'ruht',rest:0,ruf:null});
      if(s.phase==='ersteFahrt'){
        merke('ersteFahrt');set({seitAnkunft:0});sag('ende');
      }else if(s.phase==='holen'){
        set({phase:'einstieg',rest:einstiegTicks,ruf:s.ruf});sag('einstieg');
      }else sag(von==='zugW'?'west':'ost');
    }
    // Ein unabhängiger Griff darf bei Ankunft nicht verschluckt werden.
    if(f.abbuchung||!b.aktion)return f;
  }
  const a=b.aktion;
  if(!a)return f;
  const p=b.personen.find(p=>p.id===a.id);
  if(!p)return f;
  const g=a.griff;
  if(orte[g].strom&&!b.strom)return sag('strom');
  if(g==='fahrkarte'){
    if(s.karte!=='fehlt')return sag('erledigt');
    set({karte:'dabei'});return sag('karte');
  }
  if(g==='entwerter'){
    if(s.karte==='fehlt')return sag('fehlt');
    if(s.karte==='entwertet')return sag('erledigt');
    if(zu||b.personen.some(p=>p.imWagen))return sag('tuer');
    set({karte:'entwertet',phase:'ersteFahrt',rest:fahrTicks});return sag('start');
  }
  if(s.karte!=='entwertet')return sag('stempel');
  if(g==='ausbau'){
    if(!a.waffe||a.waffe.up)return sag('erledigt');
    if(!(p.marken>=orte.ausbau.preis))return sag('geld');
    f.abbuchung={id:p.id,marken:orte.ausbau.preis};f.ausbau=a.waffe.instanz;
    return sag('fertig');
  }
  if(f.zustand.seitAnkunft===null)return sag('warten');
  if(g==='sitz12'){
    if(s.ereignisse.has('knopfMitgenommen'))return sag('erledigt');
    merke('knopfMitgenommen');return sag('knopf');
  }
  if(s.phase!=='ruht'||f.ankunft)return sag('besetzt');
  if(!(p.marken>=B.rufpreis))return sag('geld');
  if(g!==s.von){
    if(zu||b.personen.some(p=>p.imWagen))return sag('tuer');
    set({phase:'holen',rest:fahrTicks,ruf:p.id});return sag('fern');
  }
  set({phase:'einstieg',rest:einstiegTicks,ruf:p.id});return sag('einstieg');
}

// Einmal je Simulationsschritt mit dem FundBuch abgleichen. E11 bleibt bei
// Strom lesbar, auch nach Entnahme (Fadenabdruck). G01 nutzt das bestehende
// Rätsel. F14 braucht weiterhin die Beobachtung F13, keinen Abschuss.
export function fundstand(s:Fahrt,b:Fundstand):Fundstand{
  return {...b,ereignisse:new Set([...b.ereignisse,...s.ereignisse])};
}
export function sichtbar(id:'E07'|'E11'|'G01'|'F13'|'F14',s:Fahrt,b:Fundstand){
  return auffindbar(funde.find(f=>f.id===id)!,fundstand(s,b));
}

// Nenner im Tagebuch nach eingebauten Mechaniken, nicht nach Fortschritt.
// Die Hülle der Schleuse allein rechtfertigt noch kein F13.
export function fundumfang(bahn:boolean,schleuse:boolean):ReadonlySet<string>{
  const ids=new Set<string>();
  for(let neu=true;neu;){
    neu=false;
    for(const f of funde){
      if(ids.has(f.id))continue;
      const e=ausloeser[f.id];
      if(e&&!(e==='ersteFahrt'||e==='knopfMitgenommen'?bahn:schleuse))continue;
      const b=f.bedingung;
      if(typeof b==='object'&&'nachFund' in b&&!ids.has(b.nachFund))continue;
      ids.add(f.id);neu=true;
    }
  }
  return ids;
}
