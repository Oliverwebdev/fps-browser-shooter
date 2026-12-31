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
type Versuch={nr:number; gen:Gen; wert:number; besuch:number};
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
  for(const v of src){
    if(dst.length>=max&&v.nr<=dst[dst.length-1]!.nr)break;
    let da=false;
    for(const w of dst)if(w.nr===v.nr){da=true;break}
    if(!da)return true;
  }
  return false;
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
  private dran:Leitung[]=[];
  private belegt=new Map<number,number>();
  private zuletzt=new Map<number,Sicht>();
  protected melden:Zeichen[]=[];
  lesen(id:number){
    return Array.from(this.akten.get(id)?.values()??[],z=>({
      spieler:z.spieler,art:z.art,ort:z.ort,ausgang:z.ausgang,
      besuche:z.proben.length,zuletzt:frisch(z),werte:z.versuche.map(v=>v.wert)
    }));
  }
  protected luft(b:Bild){
    this.t++;this.melden=[];
    for(const m of b.menschen)this.koerper.set(m.id,m);
    if(this.koerper.size!==b.menschen.length)
      for(const id of this.koerper.keys())if(!b.menschen.some(m=>m.id===id))this.koerper.delete(id);
    for(const id of this.akten.keys())if(!this.koerper.has(id)){this.akten.delete(id);this.zuletzt.delete(id);this.belegt.delete(id)}
    for(const m of b.menschen)if(!this.akten.has(m.id))this.akten.set(m.id,new Map());
    for(const [id,a] of this.akten)if(id%30===this.t%30)for(const [k,z] of a){
      const p=z.proben.filter(v=>this.t-v.t<ALTER);
      if(!p.length)a.delete(k);else if(p.length!==z.proben.length)a.set(k,{...z,proben:p});
    }
    for(const s of b.sicht){
      const a=this.akten.get(s.zeuge);
      if(!a||!nachweis(s))continue;
      const alt=this.zuletzt.get(s.zeuge);
      if(alt&&alt.besuch===s.besuch&&alt.ort===s.ort&&alt.art===s.art&&
          alt.ausgang===s.ausgang&&alt.spieler===s.spieler)continue;
      this.zuletzt.set(s.zeuge,{...s});
      const k=schluessel(s),z=a.get(k);
      if(z&&(s.besuch<=z.proben[0]!.nr||this.t-frisch(z)<90))continue;
      ablegen(a,k,{spieler:s.spieler,art:s.art,ort:s.ort,ausgang:s.ausgang??s.ort,
        proben:[{nr:s.besuch,t:this.t},...(z?.proben??[])].slice(0,4),versuche:z?.versuche??[]});
    }
    const belegt=this.belegt;
    for(let i=this.rufe.length-1;i>=0;i--){
      const r=this.rufe[i]!,{l,z,k}=r,a=this.akten.get(l.an);
      const ok=a&&this.akten.get(l.von)?.has(k)&&b.leitungen.some(q=>gleich(l,q));
      if(a)belegt.set(l.an,this.t);
      if(this.koerper.has(l.von))belegt.set(l.von,this.t);
      if(ok&&this.t<r.ende)continue;
      this.rufe.splice(i,1);
      const p=z.proben.filter(v=>this.t-v.t<ALTER),an=ok&&p.length>0;
      if(an&&a){
        const alt=a.get(k);
        ablegen(a,k,{...z,proben:ergaenzen(p,alt?.proben??[],4),versuche:ergaenzen(z.versuche,alt?.versuche??[],8)});
      }
      this.melden.push({...l,ort:z.ort,gruppe:0,art:an?'antwort':'abbruch'});
    }
    // Gleichmäßig versetzte Rufzeiten, keine gemeinsame Lastspitze.
    this.dran.length=0;
    for(const l of b.leitungen)if(l.von%15===this.t%15)this.dran.push(l);
    this.dran.sort((a,b)=>a.von-b.von||a.an-b.an||a.rohr-b.rohr);
    for(const l of this.dran){
      const a=this.akten.get(l.von),ziel=this.akten.get(l.an);
      if(!a||!ziel||a===ziel||belegt.get(l.von)===this.t||belegt.get(l.an)===this.t)continue;
      let w:Ruf|undefined;
      for(const [k,z] of a)if(neu(z,ziel.get(k))&&(!w||frisch(z)>frisch(w.z)))
        w={k,z,l:{...l},ende:this.t+(l.rohr===0?45:90)};
      if(!w)continue;
      this.rufe.push(w);belegt.set(l.von,this.t);belegt.set(l.an,this.t);
      this.melden.push({...l,ort:w.z.ort,gruppe:0,art:'klopfen'});
    }
  }
}

type Dienst={
  id:number; gruppe:number; k:string; z:Zettel; g:Gen; chef:number;
  via:number; ziel:number; start:number; ende:number; 
};
function gleiches(a:Gen,b:Gen){
  return a.vor===b.vor&&a.variante===b.variante&&a.tempo===b.tempo&&
    a.ducken===b.ducken&&a.still===b.still&&a.ruf===b.ruf;
}
function routen(m:Mensch,ziel:number){
  return m.wege.filter(w=>w.ziel===ziel&&w.meter>=0&&w.meter<=14)
    .sort((a,b)=>a.meter-b.meter||a.via-b.via);
}
function leer(m:Mensch):Auftrag{
  return {id:m.id,gruppe:0,spieler:null,ziel:null,via:null,tempo:m.wartet?0:1,
    haltung:'aufrecht',warten:0,laerm:false};
}
export class Kollektiv extends Rueckluft {
  private lauf=new Map<number,Dienst>();
  private pause=new Map<number,number>();
  private nummer=0;
  private folge=0;
  private reihe=0;
  constructor(private saat:number){super()}
  private wahl(n:number){
    this.saat=(Math.imul(this.saat,1664525)+1013904223)>>>0;
    return Math.floor(this.saat/4294967296*n);
  }
  private zeichen(art:Zeichen['art'],d:Dienst){
    this.melden.push({art,von:d.id,an:d.chef,rohr:0,ort:d.z.ort,gruppe:d.gruppe});
  }
  /** Nur die eigene Rolle wird bewertet. Wer stirbt, kann weder Erfolg
   * noch Misserfolg berichten. Eine verschlossene Tür ist kein Fehlschlag. */
  private ende(d:Dienst,wert:number){
    this.lauf.delete(d.id);
    const a=this.akten.get(d.id),z=a?.get(d.k);
    if(!a||!z)return;
    this.pause.set(d.id,this.t+180);
    if(!wert){this.zeichen('auflösen',d);return}
    const v:Versuch={nr:++this.folge,gen:d.g,wert,besuch:d.z.proben[0]!.nr};
    a.set(d.k,{...z,versuche:[v,...z.versuche].slice(0,8)});
    this.zeichen(wert>0?'gelernt':'gestrichen',d);
  }
  private bereit(id:number){
    return !this.lauf.has(id)&&!this.koerper.get(id)?.wartet&&(this.pause.get(id)??0)<=this.t;
  }
  private entwurf(m:Mensch,k:string,z:Zettel,chef:number,gruppe:number,partner?:Dienst):Dienst|undefined{
    if(z.versuche.filter(v=>v.wert<0&&v.besuch===z.proben[0]!.nr).length>=2)return;
    const direkt=routen(m,z.ort),vorne=z.ort===z.ausgang?direkt:routen(m,z.ausgang);
    if(!direkt.length&&!vorne.length)return;
    // Das jüngste Ergebnis je Bauplan gilt. Ein gescheiterter Bauplan
    // bleibt gesperrt, solange sein Durchschlag im Gedächtnis liegt.
    const archiv:Versuch[]=[];
    for(const v of z.versuche)if(!archiv.some(q=>gleiches(q.gen,v.gen)))archiv.push(v);
    const eltern=archiv.filter(v=>v.wert>0).sort((a,b)=>b.wert-a.wert);
    const mutieren=this.wahl(4)===0;
    for(let i=0;i<10;i++){
      const vorn=!!vorne.length&&z.ort!==z.ausgang&&(!direkt.length||
        (partner?!partner.g.vor:this.wahl(3)!==0));
      const pool=vorn?vorne:direkt;
      const g:Gen={vor:vorn,variante:pool[this.wahl(pool.length)]!.via,tempo:[.76,.88,1][this.wahl(3)]!,
        ducken:this.wahl(2)===1,still:this.wahl(4)*30,ruf:partner?!partner.g.ruf:this.wahl(3)===0};
      const alt=eltern[0]?.gen;
      if(alt&&i<5){
        const neu=eltern[1]?.gen??g;
        const kind={...alt};
        if(i>0||mutieren){
          const q=i===0?neu:g;
          switch(this.wahl(6)){
            case 0:kind.vor=q.vor;break;case 1:kind.variante=q.variante;break;
            case 2:kind.tempo=q.tempo;break;case 3:kind.ducken=q.ducken;break;
            case 4:kind.still=q.still;break;case 5:kind.ruf=q.ruf;break;
          }
        }
        Object.assign(g,kind);
      }
      const wege=g.vor?vorne:direkt;
      if(!wege.length)continue;
      // Der geerbte Abzweig behält seine ID, selbst wenn kürzere Wege hinzukommen.
      const w=wege.find(q=>q.via===g.variante);
      if(!w)continue;
      const letzter=z.versuche.find(v=>v.gen.vor===g.vor&&v.gen.variante===g.variante);
      if(i<6&&letzter&&letzter.wert<0)continue;
      if(partner&&(g.ruf&&partner.g.ruf||partner.via===w.via&&partner.ziel===w.ziel&&i<7))continue;
      if(archiv.some(q=>q.wert<0&&gleiches(q.gen,g)))continue;
      return {id:m.id,k,z,g,chef,gruppe,ziel:w.ziel,via:w.via,start:this.t+60,
        ende:this.t+60+g.still+840};
    }
    return undefined;
  }
  private planen(b:Bild){
    // Einen Kandidaten je drei Ticks, jeder bekommt eine Chance.
    // Reserven hinter Glas erhöhen die Zahl der Aufträge nicht.
    let aktiv=0;
    for(const m of this.koerper.values())if(!m.wartet)aktiv++;
    const limit=Math.max(3,Math.floor(aktiv/3));
    if(this.lauf.size>=limit)return;
    const leute=[...this.koerper.values()].sort((a,b)=>a.id-b.id);
    if(!leute.length)return;
    const m=leute[this.reihe++%leute.length]!;
    if(!this.bereit(m.id))return;
    const a=this.akten.get(m.id)!;
    const liste=[...a].filter(([,z])=>z.proben.length>=2&&this.t-frisch(z)<=2700)
      .sort(([,x],[,y])=>y.proben.length-x.proben.length||frisch(y)-frisch(x));
    for(const [k,z] of liste){
      const d=this.entwurf(m,k,z,m.id,this.nummer+1);
      if(!d)continue;
      this.nummer++;this.lauf.set(m.id,d);this.zeichen('muster',d);
      // Ein hörbarer Vorarbeiter, höchstens zwei Nachbarn mit eigenem Beleg.
      let n=1;
      for(const q of leute){
        if(!this.bereit(q.id))continue;
        const kopie=this.akten.get(q.id)?.get(k);
        if(!kopie||this.t-frisch(kopie)>2700||kopie.proben.length<2||!kopie.proben.some(p=>z.proben.some(r=>p.nr===r.nr)))continue;
        if(!b.leitungen.some(l=>l.von===m.id&&l.an===q.id&&l.rohr===0))continue;
        const helfer=this.entwurf(q,k,kopie,m.id,d.gruppe,d);
        if(!helfer)continue;
        this.lauf.set(q.id,helfer);this.zeichen('muster',helfer);
        if(++n===3||this.lauf.size>=limit)break;
      }
      return;
    }
  }
  /** Optionales Ausgabefeld gehört dem Aufrufer und wird beim nächsten Aufruf überschrieben. */
  tick(b:Bild,auftraege:Auftrag[]=[]):{auftraege:Auftrag[];zeichen:Zeichen[]}{
    this.luft(b);
    for(const id of this.pause.keys())if(!this.koerper.has(id))this.pause.delete(id);
    for(const d of this.lauf.values()){
      const m=this.koerper.get(d.id);
      if(!m){this.lauf.delete(d.id);continue}
      const abbruch=m.wartet||!this.akten.get(d.id)?.has(d.k)||
        (this.t<=d.start&&d.id!==d.chef&&(!this.lauf.has(d.chef)||!this.koerper.has(d.chef)||
          !b.leitungen.some(l=>l.von===d.chef&&l.an===d.id&&l.rohr===0)))||
        (m.bei!==d.ziel&&m.bei!==d.via&&!m.wege.some(w=>w.ziel===d.ziel&&(w.via===d.via||d.via===d.ziel)));
      if(abbruch){this.ende(d,0);continue}
      if(this.t<d.start)continue;
      if(m.bei===d.via||m.bei===d.ziel)d.via=d.ziel;
      if(this.t===d.start&&d.g.ruf)this.zeichen('pfiff',d);
      if(this.t>=d.start+d.g.still&&m.bei===d.ziel&&
        b.kontakte?.some(h=>h.id===m.id&&h.spieler===d.z.spieler)){
        this.ende(d,1+Math.floor((d.ende-this.t)/120));continue;
      }
      if(this.t>=d.ende)this.ende(d,-1);
    }
    if(this.t%3===1)this.planen(b);
    auftraege.length=b.menschen.length;
    for(let i=0;i<b.menschen.length;i++){
      const m=b.menschen[i]!,d=this.lauf.get(m.id),a=auftraege[i]??=leer(m);
      a.id=m.id;
      if(!d){
        a.gruppe=0;a.spieler=a.ziel=a.via=null;a.tempo=m.wartet?0:1;
        a.haltung='aufrecht';a.warten=0;a.laerm=false;
        continue;
      }
      a.gruppe=d.gruppe;a.ziel=d.ziel;a.via=d.via;a.spieler=d.z.spieler;
      a.warten=Math.max(0,d.start+d.g.still-this.t);
      a.tempo=a.warten||m.bei===d.ziel?0:d.g.tempo;
      a.haltung=a.warten?'lauschen':d.g.ducken?'geduckt':'aufrecht';
      a.laerm=d.g.ruf&&this.t>=d.start&&this.t<d.start+30;
    }
    return {auftraege,zeichen:this.melden};
  }
}
