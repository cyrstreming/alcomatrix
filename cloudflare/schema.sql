CREATE TABLE IF NOT EXISTS world (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  epoch_ms INTEGER NOT NULL
);

INSERT INTO world (id, epoch_ms)
SELECT 1, CAST(unixepoch() AS INTEGER) * 1000
WHERE NOT EXISTS (SELECT 1 FROM world WHERE id = 1);

CREATE TABLE IF NOT EXISTS players (
  telegram_id INTEGER PRIMARY KEY,
  display_name TEXT NOT NULL,
  location TEXT NOT NULL,
  spot TEXT NOT NULL DEFAULT '',
  energy INTEGER NOT NULL DEFAULT 100,
  energy_at INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);
