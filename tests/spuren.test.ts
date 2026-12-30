import { it,expect } from 'vitest'
import { stadt as S, type Rect } from '../src/data/stadt/plan'
import { spuren } from '../src/data/stadt/spuren'
import { FEST } from '../src/data/stadt/fahlsteg'
import { rayWorld,v3 } from '../src/sim/core'

it('Jedes Haus A–D hat 2–4 Spuren auf der richtigen Etage mit realem Träger',()=>{
 const inBox=(q:Rect,x:number,n:number)=>q[0]<=x&&x<=q[2]&&q[1]<=n&&n<=q[3]
 const hauser=S.haeuser.filter(h=>S.bezirke.some(([id,,q])=>'ABCD'.includes(id)&&inBox(q,h[1][0],h[1][1])))
 expect(hauser.length).toBe(18)
 for(const h of hauser)expect([2,3,4]).toContain(spuren.filter(a=>a[0]===h[0]).length)
 for(const [haus,motiv,x,n,e,y,seite,art,satz] of spuren){
  const [,r,etagen,,,fenster]=hauser.find(h=>h[0]===haus)!
  expect(etagen,motiv).toContain(e)
  expect(inBox(r,x,n),motiv).toBe(true)
  expect(satz.length).toBeGreaterThan(20)
  expect(S.treppen.some(([,q,u])=>(u===e||u+1===e)&&inBox(q,x,n)),motiv).toBe(false)
  const [dx,dn]=art==='Wand'?{N:[0,1],S:[0,-1],W:[-1,0],O:[1,0]}[seite]:[0,0]
  const dy=art==='Wand'?0:1
  const o=v3(x+dx*.1,e*4+y+dy*.1,-n-dn*.1)
  const hit=rayWorld(FEST,o,v3(-dx,-dy,dn),.2)
  expect(hit?.t,motiv).toBeCloseTo(.1,3)
  if(art==='Wand'){
   const wand={N:'S',S:'N',W:'O',O:'W'}[seite]
   expect(fenster.some(([et,s,m])=>et===e&&s===wand&&Math.abs((dx?n:x)-m)<1),motiv).toBe(false)
  }
 }
})
it('Mauer mit 612 Fenstern, freie Sicht auf die erste Stromspalte und Fenster 114',()=>{
 const M=S.mauer,[x,n]=S.start[0],o=v3(x,1.64,-n)
 expect(M.fenster[0]*M.fenster[1]).toBe(612)
 for(const [sp,re] of [[11,14],[16,17]]){
  const dx=M.erstes[0]+sp*M.abstand[0]-x,dy=M.erstes[2]+re*M.abstand[1]-o.y,dz=n-M.erstes[1]
  const l=Math.hypot(dx,dy,dz)
  expect(rayWorld(FEST,o,v3(dx/l,dy/l,dz/l),l)).toBeFalsy()
 }
})
