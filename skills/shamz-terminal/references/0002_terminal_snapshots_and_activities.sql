DROP TABLE entries;
--> statement-breakpoint
CREATE TABLE snapshots (
  id INTEGER PRIMARY KEY,
  captured_at INTEGER NOT NULL,
  payload TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE activities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  dedupe_key TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL,
  lane TEXT NOT NULL,
  title TEXT NOT NULL,
  detail TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'info',
  source_path TEXT,
  media_blob_key TEXT,
  media_kind TEXT,
  media_mime TEXT,
  poster_blob_key TEXT,
  size_bytes INTEGER,
  event_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
