import {it,expect} from 'vitest';
import {einrichtung2,sitzspur,type Teil2} from '../src/data/stadt/einrichtung2';
import {stadt as S,type Rect} from '../src/data/stadt/plan';
import {funde} from '../src/data/stadt/funde';
import {FAHLSTEG} from '../src/data/stadt/fahlsteg';

function grund([,x,n,,,grad,w,d]:Teil2):Rect{
  const [a,b]=grad%180?[d/2,w/2]:[w/2,d/2];
  return [x-a,n-b,x+a,n+b];
}
const trifft=([a,b,c,d]:Rect,[w,s,o,n]:Rect)=>a<o-1e-6&&c>w+1e-6&&b<n-1e-6&&d>s+1e-6;
const inR=([x,z,X,Z]:Rect,[a,b,c,d]:Rect)=>x>=a-1e-6&&z>=b-1e-6&&X<=c+1e-6&&Z<=d+1e-6;
it('Sechs Häuser, jede Etage, jeder alte Körper genau einmal',()=>{
  const namen=new Set(einrichtung2.map(q=>q.haus));
  expect(namen.size).toBe(6);
  expect(new Set(einrichtung2.map(q=>q.ersetzt)).size).toBe(einrichtung2.length);
  for(const name of namen){
    const [,haus,ebenen]=S.haeuser.find(q=>q[0]===name)!;
    for(const e of ebenen){
      const ids=S.koerper.filter(([,r,y])=>e===y&&inR(r,haus)).map(q=>q[0]);
      expect(ids.length).toBeGreaterThan(0);
      expect(einrichtung2.filter(q=>q.haus===name&&q.teile[0][3]===e).map(q=>q.ersetzt).sort()).toEqual(ids.sort());
    }
  }
});
it('Gedrehte Möbel bleiben im Solid, berühren weder andere Teile noch Aufgänge und Einstiege',()=>{
  const namen=new Set<string>();
  for(const s of einrichtung2){
    const [,r,e,h]=S.koerper.find(q=>q[0]===s.ersetzt)!;
    for(const [i,t] of s.teile.entries()){
      const id=t[0].split(/[ ,]/)[0]!;
      expect(namen.has(id),id).toBe(false);namen.add(id);
      expect(t[3]).toBe(e);
      expect(t[4]>=0&&t[4]+t[8]<=h+1e-6&&inR(grund(t),r),id).toBe(true);
      for(const q of s.teile.slice(0,i))if(q[4]<t[4]+t[8]-1e-6&&t[4]<q[4]+q[8]-1e-6)
        expect(trifft(grund(q),grund(t)),id).toBe(false);
      for(const [,a,y] of S.treppen)if(e===y||e===y+1)expect(trifft(a,grund(t)),id).toBe(false);
      for(const [,[x,n,y]] of S.quellen)if(y===e)expect(trifft([x-.75,n-.75,x+.75,n+.75],grund(t)),id).toBe(false);
    }
    if(!s.auflage)continue;
    const f=funde.find(f=>f.id===s.auflage)!;
    expect(f.etage).toBe(e);
    const p:Rect=[f.x,f.n,f.x,f.n];
    expect(Math.max(...s.teile.filter(t=>inR(p,grund(t))).map(t=>t[4]+t[8])),f.id).toBeCloseTo(f.hoehe,4);
  }
});
it('E11 bleibt frei und begehbar, Sitzspur nur Bodenbelag',()=>{
  const f=FAHLSTEG.feld!();
  for(const t of sitzspur){
    expect(t[4]+t[8]).toBeLessThan(.005);
    for(const [,r,e] of S.koerper)if(e===0)expect(trifft(grund(t),r)).toBe(false);
    const [x,n,X,N]=grund(t);
    /* Seit dem Raumplan steht drumherum Einrichtung: der Platz selbst bleibt frei */ for(let i=Math.max(x,81.6);i<=Math.min(X,82.4);i+=.25)for(let j=Math.max(n,120.6);j<=Math.min(N,121.4);j+=.25)expect(f.solid[f.idx(i,-j,0)]).toBe(0);
  }
});
