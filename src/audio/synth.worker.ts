import { synthAll } from './synth';
synthAll((name, data) => (self as unknown as Worker).postMessage({ name, data }, data.map((d) => d.buffer as ArrayBuffer)));
