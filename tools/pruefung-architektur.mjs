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
  // Gleiche Tastendrücke wie im Stadttest, aber fest getaktet ohne WebGL.
  await page.evaluate(async()=>{
    const {Controls}=await import('/src/input/input.ts');
    const {load}=await import('/src/ui/settings.ts');
    const {Stadt}=await import('/src/sim/stadt.ts');
    const {Player}=await import('/src/sim/player.ts');
    const {Rng,v3}=await import('/src/sim/core.ts');
    const {ORT,KAUF}=await import('/src/data/stadt/fahlsteg.ts');
    const ctl=new Controls(document.createElement('canvas'),load(),()=>1,()=>0);
    const p=new Player(['amts58'],new Rng(3)),s=new Stadt(p,new Rng(5),ORT);
    const k=KAUF.find(q=>q.id==='tor:AB:0');
    s.pauseT=1e9;s.marks=k.price+100;
    p.pos=v3(k.x+1.1,0,k.z);p.prev={...p.pos};
    ctl.active=true;ctl.yaw=Math.PI/2;
    window.lauf=n=>{
      for(let i=0;i<n;i++)s.step(ctl.read(),[]);
      return {id:s.near?.id,marken:s.marks,offen:s.offen('tor:AB'),dx:p.pos.x-k.x};
    };
  });
  assert.equal((await page.evaluate(()=>window.lauf(1))).id,'tor:AB:0');
  await page.keyboard.press('KeyE');
  const kauf=await page.evaluate(()=>window.lauf(61));
  await page.keyboard.down('KeyW');
  const durch=await page.evaluate(()=>window.lauf(90));
  await page.keyboard.up('KeyW');
  console.log({kauf,durch});
  assert.ok(kauf.marken===100&&kauf.offen&&durch.dx< -1.5);
  if(!process.argv.includes('--nur-tor')){
  const result = await page.evaluate(async mitBrett => {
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
    const geo = {}, schrammen=[], ecken={}, brett={}; let ziel;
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
      if(mitBrett) S.box("wood",209,1.87,108.62,.60,.04,.60);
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
    v.prellbock({zyl(){},box:(stoff,x,y,n)=>{if(stoff==='glas')schrammen.push([x,n])}});
    fundeBauen({flaeche:()=>vorher,add:(s,g,col)=>{
      const a=g.attributes.position.array;
      if(!a.every(Number.isFinite)) throw Error('NaN');
      if((ziel==='G13'||ziel==='A05')&&!geo[ziel].length){
        const unten=g.attributes.position;
        const punkt=new Map();
        for(let i=0;i<unten.count;i++){
          const x=unten.getX(i), y=unten.getY(i), z=unten.getZ(i);
          if(Math.abs(y-auflagen[ziel][0])<.001)punkt.set([x,z].join(','),[x,z,y-.8,y+.4]);
        }
        if(ziel==='G13'){
          const punkte=[...punkt.values()];
          const raster=Array.from({length:31*31},(_,i)=>[208.7+.02*(i%31),-108.32-.02*Math.floor(i/31),1.2,2.1]);
          brett.max=Math.max(...flaeche(raster).filter(Number.isFinite));
          brett.passt=punkte.length===4&&punkte.every(([x,z])=>Math.abs(x-209)<.30&&Math.abs(z+108.62)<.30);
        }
        ecken[ziel]=flaeche([...punkt.values()]).map(h=>h==null?null:Math.round((auflagen[ziel][0]-h)*1000));
      }
      geo[ziel].push([s,a.length/3,col]);
    }},(x,z,y)=>{
      const q=STELLEN.filter(t=>t.p.x===x && t.p.z===z).sort((a,b)=>Math.abs(a.p.y-y+.1)-Math.abs(b.p.y-y+.1))[0];
      ziel=q.f.id;
      if(geo[ziel])throw Error(ziel);
      geo[ziel]=[];
      return 0;
    });
    const motive = {};
    for(const id of ['A08','C05','G15']){
      const i = STELLEN.findIndex(q=>q.f.id===id);
      const data=k.getImageData(i%10*204+20,Math.floor(i/10)*204+20,164,164).data;
      let frei=0, rot=0;
      for(let j=0;j<data.length;j+=4){
        if(data[j+3]<82) frei++;
        else if(data[j]>120 && data[j]>data[j+1]*1.6) rot++;
      }
      motive[id]={frei,rot,teile:geo[id]?.length};
    }
    return {brett,ecken,folge,auflagen,alt,abgelaufen:t.karte.hidden,gruppen:Object.keys(geo).length,motive,schrammen,fehlend:STELLEN.filter(t=>!geo[t.f.id]).map(t=>t.f.id),naht:geo.G15.filter(t=>t[2]===0xc01818).length,haeuser:(await import("/src/data/stadt/plan.ts")).stadt.haeuser.length};
  },process.argv.includes("--brett"));
  console.log(JSON.stringify(result));
  assert.ok(result.brett.passt && result.brett.max<1.901);
  assert.deepEqual(result.folge,['ding','Auflagen']);
  assert.deepEqual(result.fehlend,['A12']);
  assert.equal(result.schrammen.length,8);
  assert.equal(result.naht,40);
  assert.ok(result.motive.A08.frei>0 && result.motive.C05.teile>5);
  assert.equal(result.alt,false);
  assert.ok(result.abgelaufen);
  for(const id of ['A05','E07','G13']){
    const [y,top]=result.auflagen[id];
    assert.ok(Math.abs(y-Number(top))<.01,id);
  }
  if(process.argv.includes('--streng'))for(const [id,delta] of Object.entries(result.ecken))
    assert.ok(delta.length===4&&delta.every(d=>d!==null&&Math.abs(d)<=10),id+' Unterseite außerhalb ±10 mm');
  }
} finally { await browser?.close(); await server.close(); }
