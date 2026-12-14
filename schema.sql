CREATE TABLE IF NOT EXISTS world (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  epoch_ms INTEGER NOT NULL
);

INSERT INTO world (id, epoch_ms)
SELECT 1, CAST(unixepoch() AS INTEGER) * 1000
WHERE NOT EXISTS (SELECT 1 FROM world WHERE id = 1);
