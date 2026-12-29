// Packt dist/ in eine einzige HTML-Datei. Direkt geoeffnet darf sie Maus einfangen und Vollbild, anders als eine eingebettete Seite.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const r = (f) => readFileSync('dist/' + f, 'utf8'), js = r('game.js').replaceAll('</script', '<\\/script').replaceAll('<!--', '<\\!--'), css = r('game.css').replaceAll('</style', '<\\/style');
let h = r('index.html').replace(/<link[^>]*game\.css[^>]*>/, () => `<style>${css}</style>`).replace(/<script[^>]*game\.js[^>]*><\/script>/, ''); h = h.replace('</body>', () => `<script type="module">${js}</script></body>`);
if (h.includes('game.js"') || !h.includes('type="module">')) throw new Error('Einbetten fehlgeschlagen'); mkdirSync('tmp', { recursive: true }); writeFileSync('tmp/dauerdienst.html', h); console.log(Math.round(h.length / 1024), 'KB');
