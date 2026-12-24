// Draws a film. Splits it over a few browser pages and pipes their frames into ffmpeg.
//   node cek.mjs pofuduk --kare 2.5,8,14 --out DIR      single frames (seconds)
//   node cek.mjs pofuduk --out FILE.mp4 [--dsf 2] [--isci 6] [--from 0 --to 10] [--dil en]
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { serve } from './server.mjs';
const [name, ...rest] = process.argv.slice(2);
const opt = (k, d) => { const i = rest.indexOf(`--${k}`); return i < 0 ? d : rest[i + 1]; };
const dsf = +opt('dsf', 1), out = opt('out'), FPS = 60;
const CHROME = process.env.CHROME || path.join(os.homedir(), '.cache/ms-playwright/chromium-1248/chrome-linux64/chrome');
const { srv, port } = await serve();
const browsers = [];
async function page() {
  const b = await chromium.launch({ executablePath: CHROME, args: ['--use-angle=vulkan', '--enable-gpu', '--ignore-gpu-blocklist', '--force-color-profile=srgb',
    // at 4K some tiles showed old content in the picture: paint them on the CPU (WebGL stays on the GPU), wait for all of them
    ...(process.env.BAYRAK ?? '--disable-gpu-rasterization --run-all-compositor-stages-before-draw --force-gpu-mem-available-mb=6000').split(' ').filter(Boolean)] });
  browsers.push(b);
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: dsf, colorScheme: 'light', locale: 'tr-TR', timezoneId: 'Europe/Istanbul' });
  p.on('pageerror', (e) => console.error('! sayfa:', e.message));
  p.on('console', (m) => { if (m.type() === 'error' && !/404|favicon/.test(m.text())) console.error('! konsol:', m.text().slice(0, 300)); });
  await p.goto(`http://127.0.0.1:${port}/film.html?film=${name}&dil=${opt('dil', 'tr')}`);
  await p.waitForFunction(() => document.title === 'hazir', null, { timeout: 60000 });
  const cdp = await p.context().newCDPSession(p);
  // the scale belongs to the session that takes the picture
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: dsf, mobile: false });
  const shot = async () => Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true })).data, 'base64');
  return { p, shot };
}
try {
  if (opt('kare')) {
    fs.mkdirSync(out, { recursive: true });
    const times = opt('kare').split(',').map(Number).sort((a, b) => a - b), n = Math.min(+opt('isci', 4), times.length);
    const size = Math.ceil(times.length / n);
    await Promise.all(Array.from({ length: n }, async (_, w) => {
      const { p, shot } = await page();
      for (const t of times.slice(w * size, (w + 1) * size)) { await p.evaluate((f) => window.film.seek(f), Math.round(t * FPS)); fs.writeFileSync(path.join(out, `${t.toFixed(2).padStart(6, '0')}.png`), await shot()); }
    }));
  } else {
    const first = await page(), total = await first.p.evaluate(() => window.film.frames);
    const from = Math.round(+opt('from', 0) * FPS), to = Math.min(total, Math.round(+opt('to', 1e6) * FPS)), n = +opt('isci', 6);
    const cut = Array.from({ length: n + 1 }, (_, i) => from + Math.round((to - from) * i / n)), t0 = Date.now(); let done = 0;
    const parts = await Promise.all(Array.from({ length: n }, async (_, w) => {
      const { p, shot } = w ? await page() : first, file = `${out}.${w}.mkv`;
      const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'png', '-r', '60', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-threads', '3', '-qp', '10', '-pix_fmt', 'yuv444p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', file], { stdio: ['pipe', 'inherit', 'inherit'] });
      const end = new Promise((r) => ff.on('close', r));
      for (let f = cut[w]; f < cut[w + 1]; f++) {
        await p.evaluate((k) => window.film.seek(k), f);
        if (!ff.stdin.write(await shot())) await new Promise((r) => ff.stdin.once('drain', r));
        if (++done % 600 === 0) console.log(`${done}/${to - from} kare, ${((Date.now() - t0) / 1000).toFixed(0)} sn`);
      }
      ff.stdin.end(); if (await end) throw new Error('ffmpeg');
      return file;
    }));
    fs.writeFileSync(`${out}.txt`, parts.map((f) => `file '${path.resolve(f)}'`).join('\n'));
    await new Promise((ok, no) => spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', `${out}.txt`, '-c', 'copy', out], { stdio: 'inherit' }).on('close', (c) => (c ? no(new Error('birleştirme')) : ok())));
    for (const f of [...parts, `${out}.txt`]) fs.unlinkSync(f);
    console.log(`${to - from} kare, ${((Date.now() - t0) / 1000).toFixed(0)} sn → ${out}`);
  }
} finally { for (const b of browsers) await b.close(); srv.close(); }
