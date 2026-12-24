// Writes the two language versions of the page from src/site/page.mjs: public/index.html (Turkish)
// and public/en/index.html (English). Run by `npm run build`; commit the output, the hosts serve
// public/ as it is.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from '../src/site/page.mjs';

const pub = path.join(path.dirname(path.dirname(fileURLToPath(import.meta.url))), 'public');
// videos are cached for a year, so their address changes with their content
const version = (file) => `video/${file}?v=${crypto.createHash('sha256').update(fs.readFileSync(path.join(pub, 'video', file))).digest('hex').slice(0, 8)}`;
const out = { tr: 'index.html', en: 'en/index.html' };
for (const [lang, file] of Object.entries(out)) {
  const target = path.join(pub, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, render(lang, version));
}
console.log(`pages: ${Object.values(out).join(', ')}`);
