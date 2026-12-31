/** Fahlsteg, 60 Hz. IDs gehören einem Körper, nie einem Poolplatz.
 * Keine Spielwelt, Systemzeit, Spielerposition oder globale Erfolgsakte. */
export type Spur='weg'|'pause'|'laden';
export interface Sicht {
  zeuge:number; spieler:number; art:Spur; ort:number;
  /** Tatsächlich beobachteter Ausgang. Nur bei Weg. */
  ausgang?:number;
  /** Gleicher Besuch hat bei allen Zeugen dieselbe laufende Nummer. */
  besuch:number; meter:number; kanal:'sicht'|'ohr';
}
export interface Weg {
  ziel:number; via:number; meter:number;
}
export interface Mensch {
  id:number;
  /** Lebender Bewohner hinter Glas, bleibt über die Schichtgrenze angreifbar. */
  wartet?:boolean;
  /** Begehbare Routen, ohne Information über den Spieler. */
  wege:readonly Weg[];
  /** Erreichte Wegmarke. */
  bei?:number;
}
export interface Leitung {
  von:number; an:number; rohr:number; // 0 = unmittelbarer Ruf
}
export type Haltung='aufrecht'|'geduckt'|'lauschen';
export interface Auftrag {
  id:number; gruppe:number; spieler:number|null; ziel:number|null;
  via:number|null; tempo:number; haltung:Haltung; warten:number; laerm:boolean;
}
export interface Zeichen {
  art:'klopfen'|'antwort'|'abbruch'|'muster'|'pfiff'|'auflösen'|'gelernt'|'gestrichen';
  von:number; an:number; rohr:number; ort:number; gruppe:number;
}
export interface Bild {
  menschen:readonly Mensch[]; // vollständiger Bestand, auch wartende Empfänger
  leitungen:readonly Leitung[]; // nur momentan hörbare, gerichtete Verbindungen
  sicht:readonly Sicht[];
  kontakte?:readonly {id:number; spieler:number}[];
}
type Gen={vor:boolean; variante:number; tempo:number; ducken:boolean; still:number; ruf:boolean};
type Versuch={nr:number; gene:readonly Gen[]; wert:number};
type Zettel={
  spieler:number; art:Spur; ort:number; ausgang:number;
  proben:readonly {nr:number;t:number}[]; versuche:readonly Versuch[]
};
type Akte=Map<string,Zettel>;
const frisch=(z:Zettel)=>z.proben[0]!.t;
const schluessel=(s:Sicht)=>[s.spieler,s.art,s.ort,s.ausgang??s.ort].join('/');
const MAX=6, ALTER=60*120;
function ablegen(a:Akte,k:string,z:Zettel){
  a.set(k,z);
  if(a.size<=MAX)return;
  let min=Infinity,alt='';
  for(const [key,q] of a)if(frisch(q)<min){min=frisch(q);alt=key}
  a.delete(alt);
}
function ergaenzen<T extends {nr:number}>(a:readonly T[],b:readonly T[],max:number){
  return [...a,...b.filter(v=>!a.some(w=>w.nr===v.nr))].sort((x,y)=>y.nr-x.nr).slice(0,max);
}
function fehlt<T extends {nr:number}>(src:readonly T[],dst:readonly T[],max:number){
  return src.some(v=>(dst.length<max||v.nr>dst.at(-1)!.nr)&&!dst.some(w=>w.nr===v.nr));
}
function neu(a:Zettel,b?:Zettel){
  return !b||fehlt(a.proben,b.proben,4)||fehlt(a.versuche,b.versuche,8);
}
type Ruf={l:Leitung; ende:number; k:string; z:Zettel};
const gleich=(a:Leitung,b:Leitung)=>a.von===b.von&&a.an===b.an&&a.rohr===b.rohr;
function nachweis(s:Sicht){
  return Number.isFinite(s.meter)&&s.meter>=0&&(
    s.kanal==='ohr'?s.art==='laden'&&s.meter<=8:s.meter<=24
  )&&(s.art==='weg'?s.ausgang!==undefined&&s.ausgang!==s.ort:s.ausgang===undefined);
}
/** Ein Ruf transportiert genau einen eingefrorenen Zettel. Tod oder
 * unterbrochene Leitung schlägt vor der Zustellung im gleichen Tick durch. */
export class Rueckluft {
  protected t=0;
  protected akten=new Map<number,Akte>();
  protected koerper=new Map<number,Mensch>();
  private rufe:Ruf[]=[];
  protected melden:Zeichen[]=[];
  lesen(id:number){
    return Array.from(this.akten.get(id)?.values()??[],z=>({
      spieler:z.spieler,art:z.art,ort:z.ort,ausgang:z.ausgang,
      besuche:z.proben.length,zuletzt:frisch(z),werte:z.versuche.map(v=>v.wert)
    }));
  }
  protected luft(b:Bild){
    this.t++;this.melden=[];this.koerper.clear();
    for(const m of b.menschen)this.koerper.set(m.id,m);
    for(const id of this.akten.keys())if(!this.koerper.has(id))this.akten.delete(id);
    for(const m of b.menschen)if(!this.akten.has(m.id))this.akten.set(m.id,new Map());
    if(this.t%30===0)for(const a of this.akten.values())for(const [k,z] of a){
      const p=z.proben.filter(v=>this.t-v.t<ALTER);
      if(!p.length)a.delete(k);else if(p.length!==z.proben.length)a.set(k,{...z,proben:p});
    }
    for(const s of b.sicht){
      const a=this.akten.get(s.zeuge);
      if(!a||!nachweis(s))continue;
      const k=schluessel(s),z=a.get(k);
      if(z&&(s.besuch<=z.proben[0]!.nr||this.t-frisch(z)<90))continue;
      ablegen(a,k,{spieler:s.spieler,art:s.art,ort:s.ort,ausgang:s.ausgang??s.ort,
        proben:[{nr:s.besuch,t:this.t},...(z?.proben??[])].slice(0,4),versuche:z?.versuche??[]});
    }
    const belegt=new Set<number>();
    for(let i=this.rufe.length-1;i>=0;i--){
      const r=this.rufe[i]!,{l,z,k}=r,a=this.akten.get(l.an);
      const ok=a&&this.akten.get(l.von)?.has(k)&&b.leitungen.some(q=>gleich(l,q));
      belegt.add(l.von);belegt.add(l.an);
      if(ok&&this.t<r.ende)continue;
      this.rufe.splice(i,1);
      const p=z.proben.filter(v=>this.t-v.t<ALTER),an=ok&&p.length>0;
      if(an&&a){
        const alt=a.get(k);
        ablegen(a,k,{...z,proben:ergaenzen(p,alt?.proben??[],4),versuche:ergaenzen(z.versuche,alt?.versuche??[],8)});
      }
      this.melden.push({...l,ort:z.ort,gruppe:0,art:an?'antwort':'abbruch'});
    }
    if(this.t%15!==1)return;
    for(const l of [...b.leitungen].sort((a,b)=>a.von-b.von||a.an-b.an||a.rohr-b.rohr)){
      const a=this.akten.get(l.von),ziel=this.akten.get(l.an);
      if(!a||!ziel||a===ziel||belegt.has(l.von)||belegt.has(l.an))continue;
      let w:Ruf|undefined;
      for(const [k,z] of a)if(neu(z,ziel.get(k))&&(!w||frisch(z)>frisch(w.z)))
        w={k,z,l:{...l},ende:this.t+(l.rohr===0?45:90)};
      if(!w)continue;
      this.rufe.push(w);belegt.add(l.von);belegt.add(l.an);
      this.melden.push({...l,ort:w.z.ort,gruppe:0,art:'klopfen'});
    }
  }
}
