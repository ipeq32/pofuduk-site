// The Worker in front of the static site. Files under public/ are served before this code runs
// (wrangler.jsonc: assets); what reaches it is POST /api/ping, the apps' anonymous usage count,
// and paths with no file, which go back to the assets for their usual 404.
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

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(env.DB.prepare('DELETE FROM pings WHERE day < ?1').bind(cutoff(new Date(event.scheduledTime))).run());
  },
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/ping') {
      try { return await ping(request, env); } catch { return reply(500); }
    }
    return env.ASSETS.fetch(request);
  },
};
