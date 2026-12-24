// The sound of a film as a WAV: node ses.mjs pofuduk OUT.wav [en]
import { chromium } from 'playwright-core'; import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { serve } from './server.mjs';
const [name, out, dil = 'tr'] = process.argv.slice(2), { srv, port } = await serve();
const b = await chromium.launch({ executablePath: process.env.CHROME || path.join(os.homedir(), '.cache/ms-playwright/chromium-1248/chrome-linux64/chrome'), args: ['--use-angle=vulkan', '--enable-gpu', '--ignore-gpu-blocklist'] });
try {
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, locale: 'tr-TR', timezoneId: 'Europe/Istanbul' }); p.on('pageerror', (e) => console.error('!', e.message));
  const go = async (u) => { await p.goto(`http://127.0.0.1:${port}/${u}`); await p.waitForFunction(() => document.title === 'hazir', null, { timeout: 60000 }); };
  await go(`film.html?film=${name}&dil=${dil}`);
  const { dur, events } = await p.evaluate(async () => { for (let f = 0; f < window.film.frames; f += 6) await window.film.seek(f); return { dur: window.film.dur, events: window.film.sounds() }; });
  const count = {}; for (const [, n] of events) count[n] = (count[n] || 0) + 1; console.log(name, dur, 'sn', JSON.stringify(count)); for (const [t, n, x] of events) if (n !== 'tus') console.log(' ', t.toFixed(2), n, x || '');
  await go('ses.html');
  const r = await p.evaluate(([n, d, e]) => window.mix(n, d, e), [name, dur, events]); console.log('tepe', r.peak.toFixed(2));
  const raw = Buffer.from(r.data, 'base64'), f = ['-y', '-v', 'error', '-f', 's16le', '-ar', '48000', '-ac', '2', '-i', '-'];
  // measure, then one gain and a peak limiter: -16 LUFS, peaks under -1.5 dB
  const m = spawnSync('ffmpeg', ['-hide_banner', ...f.slice(3), '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], { input: raw, maxBuffer: 1e9 }).stderr.toString();
  const j = JSON.parse(m.slice(m.lastIndexOf('{'), m.lastIndexOf('}') + 1));
  const e = spawnSync('ffmpeg', [...f, '-af', `volume=${(-16 - j.input_i).toFixed(2)}dB,aresample=192000,alimiter=limit=0.82:level=false:attack=4:release=80,aresample=48000`, '-ar', '48000', out], { input: raw, maxBuffer: 1e9 });
  if (e.status) throw new Error(e.stderr.toString()); console.log('ölçülen', j.input_i, 'LUFS →', out);
} finally { await b.close(); srv.close(); }
