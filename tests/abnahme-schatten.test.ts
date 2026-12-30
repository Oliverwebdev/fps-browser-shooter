import {expect, it} from 'vitest'
import {GIB} from '../src/data/impact'
import {HordeView} from '../src/render/undead'
import {CAST,LOW} from '../src/render/world'
import {REST} from '../src/render/skeleton'
import {Undead} from '../src/sim/horde'

// Abnahme auf 1deb4aa. BEFUNDE=1 zeigt die offenen Fälle rot.
// Nach jeder Korrektur den betreffenden Aufruf durch it(...) ersetzen.
const befund = process.env.BEFUNDE === '1' ? it : it.fails

// Echte Auswahl und Uniformen, ohne WebGL-Kontext. max=0 überspringt nur die Zeichenliste.
function auswahl(){
  const view=Object.assign(Object.create(HordeView.prototype),{
    eye:{x:0,z:0}, time:{}, im:{}, max:0, live:new Map(), corpses:[], pieces:[],
    sh:{instanceMatrix:{}}, o:{scale:{setScalar(){}}}, tex:{}
  })
  const list=[10,1,13,9,2,8,3,7,4,6,5].map(x=>{
    const u=new Undead(x)
    u.alive=true
    u.pos.x=x
    const o=view.make(u)
    o.body.p.set(REST.flat())
    o.body.p[0]=x
    o.body.p[2]=0
    view.live.set(u.id,o)
    return u
  })
  return {view,draw:()=>view.update({list},0,0,0,()=>{})}
}

it('Acht nächste in Entfernungsreihenfolge, auf Niedrig keine Kapseln',()=>{
  const {draw}=auswahl(), old=LOW.value
  try{
    LOW.value=false
    draw()
    expect(CAST.n.value).toBe(8)
    expect(CAST.p.value.filter((_,k)=>k%3===0).map(v=>v.x)).toEqual([1,2,3,4,5,6,7,8])
    LOW.value=true
    draw()
    expect(CAST.n.value).toBe(0)
  }finally{LOW.value=old}
})

befund('Ein fehlendes Bein darf bei identischer Pose keinen vollständigen Beinschatten werfen',()=>{
  const {view,draw}=auswahl(), old=LOW.value
  try{
    LOW.value=false
    const kapseln=()=>[...CAST.p.value.slice(0,3),...CAST.q.value.slice(0,3)].map(v=>v.toArray())
    draw()
    const ganz=kapseln()
    view.live.get(1).gib=GIB.legL|GIB.footL
    draw()
    expect(kapseln()).not.toEqual(ganz)
  }finally{LOW.value=old}
})
