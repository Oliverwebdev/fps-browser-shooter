import {it,expect,vi,afterEach} from 'vitest'
import {Sound} from '../src/audio/audio'
import {synthAll} from '../src/audio/synth'

type Clip = {data:{name:string,data:Float32Array[]}}
let worker:{onmessage:(e:Clip)=>void,onerror:(e:{preventDefault:()=>void})=>void}
vi.mock('../src/audio/synth.worker?worker&inline',()=>({default:class {
  onmessage=(_e:Clip)=>{}
  onerror=(_e:{preventDefault:()=>void})=>{}
  constructor(){worker=this}
  terminate(){}
}}))
vi.mock('../src/audio/synth',()=>({synthAll:vi.fn()}))
afterEach(()=>{vi.useRealTimers();vi.unstubAllGlobals();vi.resetAllMocks()})
for(const fall of ['Stille','Fehler','vollständig'])it('Klang nach Teillieferung – '+fall,()=>{
  vi.useFakeTimers()
  vi.stubGlobal('AudioBuffer',class {copyToChannel(){}})
  const clip=()=>[new Float32Array(4)]
  vi.mocked(synthAll).mockImplementation(send=>{send('ersatz',clip());send('hum',clip())})
  const ready=vi.fn(), sound=new Sound(ready)
  vi.advanceTimersByTime(16000)
  worker.onmessage({data:{name:'shot_amts58',data:clip()}})
  vi.advanceTimersByTime(19000)
  expect(ready).not.toHaveBeenCalled()
  expect(synthAll).not.toHaveBeenCalled()
  if(fall==='Fehler')worker.onerror({preventDefault(){}})
  if(fall==='vollständig')worker.onmessage({data:{name:'hum',data:clip()}})
  vi.advanceTimersByTime(fall==='Fehler'?60:3200)
  expect(ready).toHaveBeenCalledTimes(1)
  expect(synthAll).toHaveBeenCalledTimes(fall==='vollständig'?0:1)
  if(fall!=='vollständig'){
    worker.onmessage({data:{name:'hum',data:clip()}})
    expect(sound.names).toContain('ersatz')
  }
  vi.advanceTimersByTime(30000)
  expect(ready).toHaveBeenCalledTimes(1)
})
