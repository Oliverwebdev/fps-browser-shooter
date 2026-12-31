import {expect,it} from 'vitest'
import {funde,raetsel,auffindbar,type Ereignis} from '../src/data/stadt/funde'
import {spuren} from '../src/data/stadt/spuren'
import {stadt as S,type Rect} from '../src/data/stadt/plan'
import {FEST,FAHLSTEG,bezirkAt} from '../src/data/stadt/fahlsteg'
import {rayWorld,v3} from '../src/sim/core'

const innen=([a,b,c,d]:Rect,x:number,n:number)=>a<=x&&x<=c&&b<=n&&n<=d
it('Alle Häuser, deutsche und englische Texte, eindeutige Anker',()=>{
  expect(funde.length).toBeGreaterThanOrEqual(60)
  expect(new Set(funde.map(f=>f.id)).size).toBe(funde.length)
  expect(new Set(funde.map(f=>[f.x,f.n,f.etage,f.hoehe].join())).size).toBe(funde.length)
  expect(new Set(funde.map(f=>f.art)).size).toBe(7)
  for(const [haus] of S.haeuser)expect(funde.filter(f=>f.ort===haus).length,haus).toBeGreaterThanOrEqual(2)
  for(const [,motiv] of spuren)expect(funde.filter(f=>f.spur===motiv)).toHaveLength(1)
  for(const f of funde){
    for(const l of ['de','en'] as const){
      expect(f.titel[l].trim().length).toBeGreaterThan(2)
      expect(f.text[l].trim().length,f.id).toBeGreaterThan(40)
    }
    expect(f.text.de).not.toBe(f.text.en)
    expect(bezirkAt(f.x,f.n),f.id).toBe(f.bezirk)
    const h=S.haeuser.find(a=>a[0]===f.ort)
    if(h){
      expect(h[2],f.id).toContain(f.etage)
      expect(innen(h[1],f.x,f.n),f.id).toBe(true)
      if(f.traeger==='Wand')for(const [et,s,m] of [...h[4],...h[5]]){
        if(et!==f.etage||s!==({N:'S',S:'N',W:'O',O:'W'} as const)[f.blick])continue
        expect(Math.abs((s==='S'||s==='N'?f.x:f.n)-m),f.id).toBeGreaterThan(1)
      }
    }
  }
})

it('Träger und erreichbarer Blickpunkt im echten Wegfeld bei offenen Toren',()=>{
 const feld=FAHLSTEG.feld!()
 feld.update(64,-21,0)
 const fehler:string[]=[]
 for(const f of funde){
  const {x,n,etage:e,hoehe:y,blick,traeger:t,id}=f
  const [u,v]={N:[0,1],S:[0,-1],W:[-1,0],O:[1,0]}[blick]
  const [a,b,c]=t==='Wand'?[u,0,-v]:[0,1,0]
  const ziel=v3(x+a*.1,e*4+y+b*.1,-n+c*.1)
  const hit=rayWorld(FEST,ziel,v3(-a,-b,-c),.2)
  if(!hit||Math.abs(hit.t-.1)>.001)fehler.push(id+' Träger')
  if(S.treppen.some(([,q,k])=>(k===e||k+1===e)&&innen(q,x,n)))fehler.push(id+' Treppe')
  let ok=false
  for(let d=.75;d<=3.25&&!ok;d+=.25)for(const seit of [0,.5,-.5,1,-1]){
   if(Math.abs(seit)>d)continue
   const X=x+d*u+seit*v,N=n+d*v-seit*u
   if(feld.dist[feld.idx(X,-N,4*e)]===65535||bezirkAt(X,N)!==f.bezirk)continue
   if(S.treppen.some(([,q,k])=>(k===e||k+1===e)&&innen(q,X,N)))continue
   const o=v3(X,e*4+1.64,-N),dx=ziel.x-X,dy=ziel.y-o.y,dz=ziel.z+N,l=Math.hypot(dx,dy,dz)
   if(l<=3.5&&!rayWorld(FEST,o,v3(dx/l,dy/l,dz/l),l)){ok=true;break}
  }
  if(!ok)fehler.push(id+' Blick')
 }
 expect(fehler).toEqual([])
})

it('Keine zirkuläre Pflicht, jeder Hinweis führt zu einem echten Fund',()=>{
 const gesehen=new Set<string>()
 const ids=new Set(funde.map(f=>f.id))
 for(let i=0;i<funde.length;i++)for(const f of funde){
   const b=f.bedingung
   if(typeof b==='string'||('nachSchicht' in b?b.nachSchicht>0&&b.nachSchicht<=4:gesehen.has(b.nachFund)))gesehen.add(f.id)
 }
 expect(gesehen).toEqual(ids)
 for(const f of funde){
   const h=f.belohnung.hinweis
   if(h)expect(ids.has(h)&&h!==f.id).toBe(true)
   if(f.art==='Raetsel'){
     const r=raetsel[f.id as keyof typeof raetsel]
     expect(f.bedingung).toEqual({nachFund:r.beleg})
     expect(r.folge.every(i=>i<r.optionen.length)).toBe(true)
   }
 }
 expect(funde.reduce((s,f)=>s+f.belohnung.marken,0)).toBe(300)
})

import { besatz, kleinzeug, zonen, type Gebiet } from '../src/data/stadt/kleinzeug'
it('Besatz reproduzierbar, mit überprüfbarer Dichte und ohne direkte Wiederholung',()=>{
 for(const g of Object.keys(kleinzeug) as Gebiet[])for(const z of zonen){
  const [soll,max]=kleinzeug[g][z]
  const n=z==='Tür'?1:z==='Hof'?100:10
  expect(besatz(g,z,4,0)).toEqual([])
  expect(besatz(g,z,72,n)).toEqual(besatz(g,z,72,n))
  let summe=0
  for(let i=0;i<1024;i++){
   const a=besatz(g,z,i,n)
   if(a.length>max||a.some((m,k)=>!m||m===a[k-1]))throw Error(g+' '+z)
   summe+=a.length
  }
  expect(Math.abs(summe/1024-soll),g+' '+z).toBeLessThan(.08)
 }
})

it('Die Uhr, Spind und Knopf müssen wirklich bedient werden, alle Einträge sind erreichbar',()=>{
 const gefunden=new Set<string>(),ereignisse=new Set<Ereignis>()
 const s={gefunden,ereignisse,strom:false,abgeschlosseneSchicht:0}
 const offen=(id:string)=>auffindbar(funde.find(f=>f.id===id)!,s)
 expect(offen('A03')).toBe(false)
 expect(offen('A09')).toBe(false)
 expect(offen('F13')).toBe(false)
 s.strom=true;s.abgeschlosseneSchicht=2
 expect(offen('A03')).toBe(true)
 expect(offen('A09')).toBe(true)
 expect(offen('E11')).toBe(true)
 gefunden.add('E11')
 expect(offen('G01')).toBe(false)
 ereignisse.add('ersteFahrt');ereignisse.add('knopfMitgenommen')
 expect(offen('G01')).toBe(true)
 ereignisse.add('uhr01Geoeffnet')
 expect(offen('F13')).toBe(true)
 gefunden.add('F13')
 expect(offen('F14')).toBe(false)
 ereignisse.add('spind114Offen');s.abgeschlosseneSchicht=4
 for(let k=0;k<funde.length;k++)for(const f of funde)if(auffindbar(f,s))gefunden.add(f.id)
 expect(gefunden.size).toBe(funde.length)
 expect(funde.some(f=>auffindbar(f,s))).toBe(false)
})
