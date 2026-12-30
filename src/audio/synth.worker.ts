import { synthAll } from './synth';
synthAll((name, data, rate, stereo) => (self as unknown as Worker).postMessage({ name, data, rate, stereo }, data.map((d) => d.buffer as ArrayBuffer)));
