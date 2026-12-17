-- The apps' anonymous usage count (src/worker/index.js): one row per app, install and UTC day.
-- id is the random UUID an install made for itself; no IP address or other detail is kept.
CREATE TABLE pings (
  day     TEXT NOT NULL,   -- YYYY-MM-DD, the server's UTC day
  app     TEXT NOT NULL,   -- pofuduk | ai-usage
  id      TEXT NOT NULL,
  version TEXT NOT NULL,
  os      TEXT NOT NULL,   -- linux | win32 | darwin
  arch    TEXT NOT NULL,   -- x64 | arm64 | ia32 | arm | other
  PRIMARY KEY (day, app, id)
) WITHOUT ROWID;

CREATE INDEX pings_install ON pings (app, id, day);
