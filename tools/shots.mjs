// Bilder von allen Waffen und Zustaenden. Aufruf: node tools/shots.mjs [name,...]
import { chromium } from 'playwright-core'; import { preview } from 'vite'; import { existsSync } from 'node:fs';
const s = await preview({ preview: { port: 4179 } }); const exe = ['/opt/pw-browsers/chromium/chrome-linux64/chrome', '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', process.env.CHROME].find((p) => p && existsSync(p));
const b = await chromium.launch({ executablePath: exe, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const only = process.argv[2]?.split(','); const pg = await b.newPage({ viewport: { width: 1120, height: 630 } }); const errs = []; pg.on('pageerror', (e) => errs.push(e.message)); pg.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
await pg.goto('http://localhost:4179/#range'); await pg.waitForFunction(() => window.__dd?.marks.ready, null, { timeout: 60000 }); const shot = async (n) => { if (!only || only.includes(n)) await pg.screenshot({ path: `tmp/${n}.png` }); };
await shot('menu'); await pg.evaluate(() => { document.querySelector('.row.two button').click(); __dd.ctl.onPause = () => {}; }); await pg.waitForTimeout(1500);
for (let i = 0; i < 5; i++) { await pg.evaluate((k) => { __dd.ctl.swapTo = k; }, i); await pg.waitForTimeout(3500); await shot('hip' + i); if (!only || only.includes('ads' + i)) { await pg.evaluate(() => { __dd.set.toggleAds = true; __dd.ctl.adsOn = true; }); await pg.waitForTimeout(2500); await shot('ads' + i); await pg.evaluate(() => { __dd.ctl.adsOn = false; }); await pg.waitForTimeout(1200); } }
console.log(JSON.stringify(await pg.evaluate(() => __dd.stats())), errs); await b.close(); await s.close(); process.exit(0);
