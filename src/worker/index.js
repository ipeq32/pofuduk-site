// The Worker in front of the static site. Files under public/ are served before this code runs
// (wrangler.jsonc: assets); what reaches it is POST /api/ping, the apps' anonymous usage count,
// paths with no file, which go back to the assets for their usual 404, and /video/ (run_worker_first).
//
// Pofuduk and AI Usage send, at most once a day and only while their "Kullanım sayımı" switch is
// on: {"app", "id", "v", "os", "arch"}. id is a random UUID the app made for itself; nothing else
// goes with it. One row per app, install and UTC day (the server's day, not the sender's); a
// second ping on the same day only updates the version. The IP address, user agent and country
// are not written to the database. `npm run sayim` prints the figures.
//
// Rows older than a year are deleted once a day (the cron in wrangler.jsonc runs scheduled()).
// One address may send 20 pings a minute (wrangler.jsonc: ratelimits, PING_LIMIT); that counter
// is Cloudflare's, kept in memory for the minute, and nothing of it is written to the database.

const APPS = new Set(['pofuduk', 'ai-usage']);
const OSES = new Set(['linux', 'win32', 'darwin']);
const ARCHES = new Set(['x64', 'arm64', 'ia32', 'arm', 'other']);
const KEYS = ['app', 'id', 'v', 'os', 'arch'];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const VERSION = /^\d{1,3}\.\d{1,3}\.\d{1,4}$/;
const MAX_BODY = 512;
const KEEP_DAYS = 365;

const reply = (status, headers = {}) => new Response(null, { status, headers: { 'Cache-Control': 'no-store', ...headers } });

/** The ping as a row, or null when it is not exactly the five fields with allowed values. */
export function parsePing(text) {
  let p;
  try { p = JSON.parse(text); } catch { return null; }
  if (!p || typeof p !== 'object' || Array.isArray(p)) return null;
  const keys = Object.keys(p);
  if (keys.length !== KEYS.length || !KEYS.every(k => typeof p[k] === 'string')) return null;
  if (!APPS.has(p.app) || !UUID.test(p.id) || !VERSION.test(p.v) || !OSES.has(p.os) || !ARCHES.has(p.arch)) return null;
  return { app: p.app, id: p.id, version: p.v, os: p.os, arch: p.arch };
}

async function ping(request, env) {
  if (request.method !== 'POST') return reply(405, { Allow: 'POST' });
  if (env.PING_LIMIT) {
    const { success } = await env.PING_LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') || 'none' });
    if (!success) return reply(429);
  }
  if (Number(request.headers.get('Content-Length') || 0) > MAX_BODY) return reply(413);
  const text = await request.text();
  if (text.length > MAX_BODY) return reply(413);
  const row = parsePing(text);
  if (!row) return reply(400);
  const day = new Date().toISOString().slice(0, 10);
  await env.DB.prepare(
    `INSERT INTO pings (day, app, id, version, os, arch) VALUES (?1, ?2, ?3, ?4, ?5, ?6)
     ON CONFLICT (day, app, id) DO UPDATE SET version = excluded.version, os = excluded.os, arch = excluded.arch`,
  ).bind(day, row.app, row.id, row.version, row.os, row.arch).run();
  return reply(204);
}

/** The first day kept: rows of earlier days are deleted. */
export function cutoff(now = new Date()) {
  return new Date(now.getTime() - KEEP_DAYS * 86400_000).toISOString().slice(0, 10);
}

/** The bytes a Range header asks for: [first, last], null to send the whole file, false for a range outside it. */
export function parseRange(header, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(header || '');
  if (!m || (!m[1] && !m[2])) return null;                       // also several ranges at once
  const first = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
  const last = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  if (m[1] && m[2] && Number(m[2]) < first) return null;
  return first < size && last >= first ? [first, last] : false;
}

/** The part of a stream from byte first to byte last. */
function part(body, first, last) {
  const { readable, writable } = new FixedLengthStream(last - first + 1);
  (async () => {
    const reader = body.getReader(), writer = writable.getWriter();
    try {
      for (let at = 0; at <= last;) {
        const { done, value } = await reader.read();
        if (done) break;
        const from = Math.max(0, first - at), to = Math.min(value.length, last + 1 - at);
        if (to > from) await writer.write(value.subarray(from, to));
        at += value.length;
      }
      await writer.close();
    } catch (e) { await writer.abort(e).catch(() => {}); }        // the visitor closed the page or jumped elsewhere
    reader.cancel().catch(() => {});
  })();
  return readable;
}

// Static assets answer a Range request with the whole file (200). Safari only plays a video when it
// gets the part it asked for (206), and no browser can jump inside one without it. Cloudflare's cache
// cuts parts by itself without using the Worker's CPU time, so a file goes there on its first visit;
// `part` is for the moment the cache doesn't have it after all.
async function video(request, env, ctx) {
  const range = request.headers.get('Range');
  if (request.method !== 'GET' || !range) {
    const whole = await env.ASSETS.fetch(request), res = new Response(whole.body, whole);
    if (whole.ok) res.headers.set('Accept-Ranges', 'bytes'); else res.headers.set('Cache-Control', 'no-store');   // not the year of _headers
    return res;
  }
  const cache = caches.default, key = new Request(request.url);
  const cached = async () => { const res = await cache.match(new Request(request.url, { headers: { Range: range } })); return res?.status === 206 ? res : null; };
  const kept = await cached();
  if (kept) return kept;
  const whole = await env.ASSETS.fetch(key);
  if (whole.status !== 200) return video(new Request(request.url), env, ctx);
  const headers = new Headers(whole.headers); headers.set('Accept-Ranges', 'bytes');
  let body = whole.body, size = Number(headers.get('Content-Length'));
  if (!size) { const bytes = await whole.arrayBuffer(); size = bytes.byteLength; body = new Response(bytes).body; }
  const cut = parseRange(range, size);
  if (!cut) {
    await body.cancel();
    if (cut === null) return video(new Request(request.url), env, ctx);
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  }
  const keep = env.ASSETS.fetch(key).then((copy) => { const res = new Response(copy.body, copy); res.headers.set('Content-Length', String(size)); return cache.put(key, res); }).catch(() => {});
  const all = cut[1] - cut[0] + 1 === size;                      // bytes=0-, a browser's usual first request
  if (all) ctx.waitUntil(keep);
  else { await keep; const now = await cached(); if (now) { await body.cancel(); return now; } }
  headers.set('Content-Range', `bytes ${cut[0]}-${cut[1]}/${size}`);
  headers.set('Content-Length', String(cut[1] - cut[0] + 1));
  return new Response(all ? body : part(body, ...cut), { status: 206, headers });
}

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(env.DB.prepare('DELETE FROM pings WHERE day < ?1').bind(cutoff(new Date(event.scheduledTime))).run());
  },
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/api/ping') {
      try { return await ping(request, env); } catch { return reply(500); }
    }
    if (url.pathname.startsWith('/video/')) return video(request, env, ctx);
    return env.ASSETS.fetch(request);
  },
};
