// Isolierte echte DOM-, Atlas- und Geometrieprobe, ohne Spielstart oder GPU.
import { createServer } from 'vite';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
const server = await createServer({configFile:false,server:{host:'127.0.0.1',port:0}});
let browser;
try {
  await server.listen();
  browser = await chromium.launch({executablePath:process.env.CHROME || '/usr/bin/chromium', args:['--no-sandbox']});
  const page = await browser.newPage();
  await page.route('**/probe.html', r => r.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}));
  await page.goto(server.resolvedUrls.local[0]+'probe.html');
  const result = await page.evaluate(async () => {
    const {Tagebuch} = await import('/src/ui/tagebuch.ts');
    const {FundBuch,STELLEN} = await import('/src/sim/funde.ts');
    const {fundBogen,fundeBauen} = await import('/src/render/fundeview.ts');
    const t = new Tagebuch(document.body,document.body,()=>{});
    const b = new FundBuch();
    t.frame(0,b,'de',false);
    t.zeige(STELLEN[0].f,'de',0);
    t.frame(0,null,'de',false);
    t.frame(.02,new FundBuch(),'de',false);
    const alt = !t.karte.hidden && t.karte.innerText.includes(STELLEN[0].f.titel.de);
    t.frame(13,null,'de',false);
    const k = fundBogen().map.image.getContext('2d');
    const geo = [];
    // Stadtgeometrie ohne ferne Mauer und Kabel. Nie den Fund
    // selbst als Auflage messen. Kein GPU- oder Assetbedarf.
    const {Sammler}=await import('/src/render/stadtview.ts');
    const {FahlstegView}=await import('/src/render/fahlstegview.ts');
    const v=Object.create(FahlstegView.prototype), S=new Sammler({});
    const folge=[];
    v.group={add(){}};
    v.mauer=v.kabel=()=>{};
    const ding=v.ding, add=S.add.bind(S), flaeche=S.flaeche.bind(S);
    let vorher;
    S.flaeche=l=>{
      folge.push('Auflagen');
      vorher=flaeche(l);
      S.add=()=>{};
      return vorher;
    };
    v.schleuse=()=>{S.add=add};
    v.ding=(_,d)=>{if(!folge.includes('ding'))folge.push('ding');ding.call(v,S,d)};
    v.bauen(S);
    const auf=STELLEN.filter(q=>q.f.traeger==='Auflage');
    const y=flaeche(auf.map(({p})=>[p.x,p.z,p.y-.7,p.y+.3]));
    const auflagen=Object.fromEntries(auf.map(({p,f},i)=>[f.id,[vorher[i]??p.y,y[i]?.toFixed(3)]]));
    fundeBauen({flaeche:q=>q.map(()=>undefined),add:(s,g)=>{
      const a=g.attributes.position.array;
      if(!a.every(Number.isFinite)) throw Error('NaN');
      geo.at(-1).push([s,a.length/3]);
    }},()=>geo.push([])-1);
    const motive = {};
    for(const id of ['A08','A12','C05','G15']){
      const i = STELLEN.findIndex(q=>q.f.id===id);
      const data=k.getImageData(i%10*204+20,Math.floor(i/10)*204+20,164,164).data;
      let frei=0, rot=0;
      for(let j=0;j<data.length;j+=4){
        if(data[j+3]<82) frei++;
        else if(data[j]>120 && data[j]>data[j+1]*1.6) rot++;
      }
      motive[id]={frei,rot,teile:geo[i]};
    }
    return {folge,auflagen,alt,abgelaufen:t.karte.hidden,gruppen:geo.filter(g=>g.length).length,motive};
  });
  console.log(JSON.stringify(result));
  assert.equal(result.gruppen,89);
  assert.ok(result.abgelaufen);
  if(process.argv.includes('--streng')) assert.equal(result.alt,false,'Alte Karte beim Buchwechsel');
} finally { await browser?.close(); await server.close(); }
