// The apps' anonymous usage count (src/worker/index.js), read from the D1 database:
//   npm run sayim               the live database (after `npx wrangler login`)
//   npm run sayim -- --local    the copy `wrangler dev` keeps on this computer
// Days are UTC; rows older than a year are deleted (src/worker/index.js). An install counts once it has sent one ping (a few minutes after it started,
// with the switch on); one that never got that far, or has the switch off, is not in here.
import { execFileSync } from 'node:child_process';

const where = process.argv.includes('--local') ? '--local' : '--remote';
const SQL = `
SELECT app, COUNT(DISTINCT id) AS total,
  COUNT(DISTINCT CASE WHEN day = date('now') THEN id END) AS today,
  COUNT(DISTINCT CASE WHEN day >= date('now', '-6 days') THEN id END) AS d7,
  COUNT(DISTINCT CASE WHEN day >= date('now', '-29 days') THEN id END) AS d30
FROM pings GROUP BY app;
SELECT app, COUNT(*) AS n FROM (SELECT app, id, MIN(day) AS first FROM pings GROUP BY app, id)
WHERE first >= date('now', '-6 days') GROUP BY app;
WITH last AS (SELECT app, id, MAX(day) AS day FROM pings WHERE day >= date('now', '-6 days') GROUP BY app, id)
SELECT p.app, p.version AS k, COUNT(*) AS n FROM pings p JOIN last l ON p.app = l.app AND p.id = l.id AND p.day = l.day
GROUP BY p.app, p.version ORDER BY n DESC;
WITH last AS (SELECT app, id, MAX(day) AS day FROM pings WHERE day >= date('now', '-6 days') GROUP BY app, id)
SELECT p.app, p.os || ' ' || p.arch AS k, COUNT(*) AS n FROM pings p JOIN last l ON p.app = l.app AND p.id = l.id AND p.day = l.day
GROUP BY p.app, p.os, p.arch ORDER BY n DESC;
SELECT day, app, COUNT(*) AS n FROM pings WHERE day >= date('now', '-13 days') GROUP BY day, app ORDER BY day;`;

const out = execFileSync('npx', ['wrangler', 'd1', 'execute', 'pofuduk-sayim', where, '--json', '--command', SQL],
  { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
const [summary, fresh, versions, systems, daily] = JSON.parse(out).map(r => r.results);

const NAMES = { pofuduk: 'Pofuduk', 'ai-usage': 'AI Usage' };
const OS = { win32: 'Windows', darwin: 'macOS', linux: 'Linux' };
const list = (rows, app, label = k => k) => rows.filter(r => r.app === app).map(r => `${label(r.k)} (${r.n})`).join(', ') || '-';

for (const app of Object.keys(NAMES)) {
  const s = summary.find(r => r.app === app) || { total: 0, today: 0, d7: 0, d30: 0 };
  console.log(`\n${NAMES[app]}`);
  console.log(`  Kurulum (son bir yılda en az bir kez sayılan): ${s.total}`);
  console.log(`  Kullanan: bugün ${s.today} · son 7 gün ${s.d7} · son 30 gün ${s.d30}`);
  console.log(`  Son 7 günde ilk kez görülen: ${fresh.find(r => r.app === app)?.n || 0}`);
  console.log(`  Son 7 gün, sürüm: ${list(versions, app)}`);
  console.log(`  Son 7 gün, sistem: ${list(systems, app, k => k.replace(/^\w+/, o => OS[o] || o))}`);
}

const days = [...new Set(daily.map(r => r.day))];
if (days.length) {
  console.log('\nGün (UTC)     Pofuduk  AI Usage');
  for (const day of days) {
    const n = app => String(daily.find(r => r.day === day && r.app === app)?.n || 0);
    console.log(`${day}  ${n('pofuduk').padStart(7)}  ${n('ai-usage').padStart(8)}`);
  }
}
