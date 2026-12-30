import { generate } from './bodygen';
self.onmessage = (e: MessageEvent<{ cell: number }>) => { const r = generate(e.data.cell); (self as unknown as Worker).postMessage(r, Object.values(r).map((a) => a.buffer as ArrayBuffer)); };
