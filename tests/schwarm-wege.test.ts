import {expect, it} from 'vitest'
import {Rng} from '../src/sim/core'
import {Player} from '../src/sim/player'
import {Schleuse} from '../src/sim/schleuse'

// Koordinaten wie in docs/schwarm-anschluss.md. Jede Linie in höchstens 5 cm Schritten.
// Prüft statische Geometrie, beide Türen und das echte Feld, keine dynamischen Körper.
type P = [number,number]
for(const [south,power,north] of [[false,false,false],[true,false,false],[true,true,false],[true,true,true]] as const){
  it('Wegnetz mit Süd/Strom/Nord '+[south,power,north].map(Number).join('/'),()=>{
    const s=new Schleuse(new Player(['amts58'],new Rng(1)),new Rng(2))
    Object.assign(s,{south,power,north})
    s['refresh']()
    const frei=([x,n]:P)=>s.horde.free(x,-n)&&!s.field.solid[s.field.idx(x,-n)]
    function weg(...punkte:P[]){
      for(let j=1;j<punkte.length;j++){
        const [x,n]=punkte[j-1]!,[a,b]=punkte[j]!
        const end=Math.ceil(Math.hypot(a-x,b-n)*20)||1
        for(let k=0;k<=end;k++){
          const p:P=[x+(a-x)*k/end,n+(b-n)*k/end]
          if(!frei(p)) throw Error('Blockiert bei '+p)
        }
      }
    }
    for(const [x,l,r,abstand] of [[2.7,1,4.7,1.5],[17.2,15,19.2,1.1]] as const){
      weg([l,3.2],[l,8.8],[r,8.8],[r,3.2],[l,3.2])
      for(const [n,d] of [[3.2,1],[8.8,-1]] as const){
        weg([x-.45,n],[x+.45,n],[x,n],[x,n+d*(x<6?.45:1.45)])
        for(const a of [l,r]){
          weg([a,n],[a,6+d*.3],[a,6+d*1.1])
          for(const dx of [-.85,.85])for(const dy of [-.55,.55])expect(frei([x+dx,n+dy])).toBe(true)
          weg([a,n],[a,n+d*abstand])
        }
      }
    }
    expect(frei([6.1,1])).toBe(south)
    expect(frei([6.1,11])).toBe(north)
    if(south) weg([4.7,3.2],[4.7,1],[8.7,1],[8.7,-.75],[11.3,-.75],[11.3,1],[15,1],[15,3.2])
    if(north) weg([4.7,8.8],[4.7,11],[15,11],[15,8.8])
  })
}
