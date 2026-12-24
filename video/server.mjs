// Serves the films, and next to them the app's own renderer pages (read-only, straight from ../../pofuduk).
// The app loads itself from app://pofuduk/...; here that becomes /app/..., and every app page gets
// saat.js first: a virtual clock, so a frame only depends on its number.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const HERE = import.meta.dirname, POF = path.resolve(HERE, '../../pofuduk');
const MOUNTS = [
  ['/app/ui/', path.join(POF, 'src/renderer')],
  ['/app/assets/', path.join(POF, 'assets')],
  ['/app/data-icons/', path.join(POF, 'assets/icons')],
  ['/app/vendor/three/', path.join(POF, 'node_modules/three/build')],
  ['/app/vendor/three-jsm/', path.join(POF, 'node_modules/three/examples/jsm')],
  ['/app/vendor/fonts/', path.join(POF, 'node_modules/@fontsource-variable/nunito/files')],
  ['/kareler/', path.join(HERE, 'kareler')],
  ['/', path.join(HERE, 'film')],
];
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2' };

// the app's default settings, never the user's: the DEFAULTS literal out of settings.js
const src = fs.readFileSync(path.join(POF, 'src/main/settings.js'), 'utf8');
const DEFAULTS = vm.runInNewContext(`(${src.match(/const DEFAULTS = (\{[\s\S]*?\n\});/)[1]})`, { existingFolders: () => [] });
DEFAULTS.appearance.quality = 'smooth';
DEFAULTS.updates.check = false; DEFAULTS.usage.count = false;
DEFAULTS.model.active = 'claude-code';
DEFAULTS._meta = { secretBackend: '', home: '/home/ada', dataDir: '' };

export function serve(port = 0) {
  const srv = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p === '/app/defaults.json') { res.setHeader('content-type', 'application/json'); return res.end(JSON.stringify(DEFAULTS)); }
    const [prefix, dir] = MOUNTS.find(([m]) => p.startsWith(m));
    const file = path.resolve(dir, p.slice(prefix.length));
    if (!file.startsWith(dir) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.statusCode = 404; return res.end('yok: ' + p); }
    const ext = path.extname(file);
    res.setHeader('content-type', MIME[ext] || 'application/octet-stream');
    res.setHeader('cache-control', 'no-store');
    if (prefix.startsWith('/app/') && ['.js', '.html', '.css'].includes(ext)) {
      let s = fs.readFileSync(file, 'utf8').replaceAll('app://pofuduk/', '/app/');
      if (prefix.includes('three-jsm')) s = s.replace(/from\s+['"]three['"]/g, "from '/app/vendor/three/three.module.js'");
      if (ext === '.html') s = s.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, '').replace('<head>', '<head><script src="/saat.js"></script>');
      if (file.endsWith('pet/main.js')) {
        // drawing only: every film frame is drawn (the app saves power when idle), sharp when enlarged
        s = s.replace('smooth: [60, 30, 12, 15, 60]', 'smooth: [60, 60, 60, 60, 60]').replace("quality === 'smooth' ? 2 : 1.5", '8');
        // the app sets the bubble on whole pixels; enlarged for the film, those steps would show
        s = s.replace('bubbleEl.style.left = `${x}px`; bubbleEl.style.top = `${y}px`;', 'bubbleEl.style.translate = `${x}px ${y}px`;')
          .replace('const key = `${Math.round(head.x)},${Math.round(head.y)},', 'const key = `${head.x},${head.y},')
          .replace('const x = Math.round(clamp(head.x - w / 2, l, Math.max(l, r - w)));', 'const x = clamp(head.x - w / 2, l, Math.max(l, r - w));')
          .replace('const y = Math.round(Math.max(VP.t + 4, head.y - 14 - h));', 'const y = Math.max(VP.t + 4, head.y - 14 - h);')
          .replace('`${Math.round(clamp(head.x - x, 18, w - 18))}px`', '`${clamp(head.x - x, 18, w - 18)}px`');
        s = s.replace('window.__pofuduk = {', 'window.__pofuduk = { notice, dismissSign, W, happy, hopUp, mark, touch, sitOnLedge, endLedge, ');
      }
      if (file.endsWith('pet/model.js')) s = s.replace(/tex\.anisotropy = \d+/g, 'tex.anisotropy = 16');
      return res.end(s);
    }
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((ok) => srv.listen(port, '127.0.0.1', () => ok({ srv, port: srv.address().port })));
}
if (process.argv[1] === import.meta.filename) serve(+process.argv[2] || 8650).then(({ port }) => console.log(`http://127.0.0.1:${port}/film.html?film=pofuduk`));
