import {it,expect} from 'vitest';
import {stadt as S,type Rect,type Seite} from '../src/data/stadt/plan';
import {HAEUSER,EINSTIEGE,TORE,TEILE} from '../src/data/stadt/fahlsteg';
import {familie,profile,rohr,prellbock as P} from '../src/data/stadt/architektur';
import {ENTFALLEN} from '../src/data/stadt/raeume';
import {einrichtung,grund} from '../src/data/stadt/einrichtung';
import {funde} from '../src/data/stadt/funde';

const innen=([a,b,c,d]:Rect,[w,s,o,n]:Rect)=>a>=w-1e-6&&b>=s-1e-6&&c<=o+1e-6&&d<=n+1e-6;
const trifft=([a,b,c,d]:Rect,[w,s,o,n]:Rect)=>a<o-1e-6&&c>w+1e-6&&b<n-1e-6&&d>s+1e-6;
function frei(r:Rect,e:number){
  for(const q of EINSTIEGE) if(q.y===4*e)
    expect(trifft(r,[q.x-.75,q.n-.75,q.x+.75,q.n+.75]),q.id).toBe(false);
  for(const [,t,u] of S.treppen) if(e===u||e===u+1) expect(trifft(r,t)).toBe(false);
  for(const {r:[w,s,o,n],tueren,name} of HAEUSER) for(const [h,seite,m] of tueren){
    if(h!==e)continue;
    const x=seite==='W'?w:seite==='O'?o:m, z=seite==='S'?s:seite==='N'?n:m;
    expect(trifft(r,[x-1.25,z-1.25,x+1.25,z+1.25]),name).toBe(false);
  }
  for(const t of TORE) for(const b of t.boxen) if(e===0)
    expect(trifft(r,[b.min.x,-b.max.z,b.max.x,-b.min.z]),t.id).toBe(false);
}
it('Fassaden lassen jede geplante Tür und Fensterachse über alle Ebenen frei',()=>{
  let anzahl=0;
  for(const h of HAEUSER) for(const s of ['N','O','S','W'] as Seite[]){
    const stil=familie[h.stoff as keyof typeof familie],p=profile[stil];
    const l=[...h.tueren,...h.fenster].filter(t=>t[1]===s).map(t=>[t[2]-1,t[2]+1] as const);
    const m=rohr(h.r,s,stil,l);
    expect(rohr(h.r,s,stil,[[-200,300]])).toBeNull();
    if(m===null)continue;
    anzahl++;
    const rand=p.fallrohr[0]/2+p.laibung[0];
    for(const [a,b] of l) expect(m+rand<a||m-rand>b).toBe(true);
    const [w,z,o,n]=h.r;
    const x=s==='W'?w:s==='O'?o:m, y=s==='S'?z:s==='N'?n:m;
    const d=p.fallrohr[0]+p.fallrohr[1];
    for(const e of h.etagen) if(e>=0) frei([x-d,y-d,x+d,y+d],e);
  }
  expect(anzahl).toBeGreaterThan(80);
});
it('Prellbock liegt im Rand der festen AD-Wand, beide Torachsen bleiben offen',()=>{
  const mauer=TEILE.find(t=>t.art==='grenze'&&t.name==='AD'&&t.b.min.x<64&&t.b.max.x>64)!.b;
  for(const [,r,y,h] of P.relief){
    expect(innen(r,[mauer.min.x,-mauer.max.z-.18,mauer.max.x,-mauer.max.z])).toBe(true);
    expect(y+h).toBeLessThan(mauer.max.y);
    frei(r,0);
  }
  for(const r of [...P.platten,...P.schienen]) frei(r,0);
  const tore=TORE.find(t=>t.id==='tor:AD')!.boxen;
  P.schrammen.forEach((punkte,i)=>{
    const b=tore[i]!, [x,n]=punkte.at(-1)!;
    expect(x).toBe((b.min.x+b.max.x)/2);
    expect(-b.max.z-n).toBeCloseTo(.15);
    for(let k=1;k<punkte.length;k++){
      const [u,v]=punkte[k-1]!,[a,c]=punkte[k]!;
      const r:Rect=[Math.min(u,a)-.051,v-.051,Math.max(u,a)+.051,c+.051];
      frei(r,0);
      for(const q of TEILE) if(q.b.min.y<1&&q.b.max.y>0&&q.art!=='grenze')
        expect(trifft(r,[q.b.min.x,-q.b.max.z,q.b.max.x,-q.b.min.z]),q.name).toBe(false);
    }
  });
});
it('Alle fünf Räume behalten ihre Solids, Drehmaße und Fundauflagen',()=>{
  expect(new Set(einrichtung.map(s=>s.ersetzt)).size).toBe(5);
  for(const s of einrichtung.filter(s=>!ENTFALLEN.has(s.ersetzt))){
    const [,r,e,h]=S.koerper.find(q=>q[0]===s.ersetzt)!;
    const haus=HAEUSER.find(q=>q.name===s.haus)!;
    expect(innen(r,haus.r)).toBe(true);
    frei(r,e);
    for(const [i,t] of s.teile.entries()){
      expect(t[3]).toBe(e);
      expect(innen(grund(t),r),t[0]).toBe(true);
      expect(t[4]+t[8]).toBeLessThanOrEqual(h+1e-6);
      for(const q of s.teile.slice(0,i)) if(q[4]<t[4]+t[8]-1e-6&&t[4]<q[4]+q[8]-1e-6)
        expect(trifft(grund(t),grund(q)),t[0]).toBe(false);
    }
    if(!s.auflage)continue;
    const f=funde.find(f=>f.id===s.auflage)!;
    expect(f.etage).toBe(e);
    expect(s.teile.some(t=>innen([f.x-.2,f.n-.2,f.x+.2,f.n+.2],grund(t))&&Math.abs(t[4]+t[8]-f.hoehe)<1e-6),f.id).toBe(true);
  }
});
