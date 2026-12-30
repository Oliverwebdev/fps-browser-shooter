// CHROME=/path/to/chrome node tools/paket1.mjs nach npm run build
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { preview } from 'vite'
const server=await preview({preview:{port:4191,strictPort:true}})
const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
async function run(gore){
  const page=await browser.newPage({viewport:{width:480,height:270}})
  const errors=[]
  page.on('pageerror', e=>errors.push(e.message))
  await page.addInitScript(flag=>{
    localStorage.setItem('dd.settings',JSON.stringify({quality:'low',gore:flag,fullscreen:true}))
    Date.now=()=>1780000123456
    Element.prototype.requestPointerLock=()=>Promise.reject(new DOMException('verweigert','SecurityError'))
    Element.prototype.requestFullscreen=()=>Promise.reject(new TypeError('verweigert'))
  },gore)
  await page.goto('http://localhost:4191/?manual')
  await page.waitForFunction(()=>window.__dd?.marks.warm,null,{timeout:180000})
  await page.evaluate(()=>document.querySelector('.go').click())
  await page.waitForFunction(()=>__dd.ctl.free,null,{timeout:30000})
  const result=await page.evaluate(()=>{
    const {ctl,player:p,sim:s,tick,set}=__dd
    tick(6,100)
    const t=s.time
    document.documentElement.dispatchEvent(new MouseEvent('mouseleave'))
    tick(2,100)
    const frozen=s.time===t && !document.querySelector('.ice').hidden
    document.querySelector('.ice').click()
    tick(1,100)
    const resumed=s.time>t && p.shots===0
    p.pos.x=4.8
    p.pos.z=-1.2
    p.prev={...p.pos}
    const u=s.horde.spawn(4.8,-3.2,0,20)
    u.lean=0
    ctl.yaw=0
    ctl.pitch=Math.atan2(1.15-p.eyePos().y,2)
    const cv=document.querySelector('#c')
    cv.dispatchEvent(new MouseEvent('mousedown',{button:0}))
    tick(1,50)
    window.dispatchEvent(new MouseEvent('mouseup',{button:0}))
    tick(3,100)
    return {flag:set.gore,frozen,resumed,free:ctl.free,fullscreen:!!document.fullscreenElement,
      trace:[p.shots,s.kills,p.gun.mag,s.marks,u.hp,u.gib,u.dead,s.time,p.hp]}
  })
  console.log(result,errors)
  await page.close()
  assert.deepEqual(errors,[])
  assert.equal(result.flag,gore)
  assert.ok(result.free && result.frozen && result.resumed && !result.fullscreen)
  assert.deepEqual(result.trace.slice(0,3),[1,1,11])
  return result.trace
}
try{
  assert.deepEqual(await run(false),await run(true))
  console.log('Gleiche Simulation bei verweigertem Mausfang und Vollbild')
} finally { await browser.close(); await server.close() }
