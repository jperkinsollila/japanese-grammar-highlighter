-- Grammar highlighter sync: one row per grammar point / particle pattern that was changed
-- by the user at least once. Only real (user-made) timestamps are ever stored.
CREATE TABLE IF NOT EXISTS grammar_state (
  id         TEXT PRIMARY KEY,      -- grammar point "#" ("156") or particle pattern id ("ni-wa")
  known      INTEGER NOT NULL,      -- 1 if the stage is Known
  updated_at INTEGER NOT NULL,      -- ms timestamp of the user's change
  stage      TEXT                   -- 'learn' | 'faint' | 'known' | 'none' (keeps Faint vs Learn)
);

-- Exposure counts: one row per device, holding that device's whole log (JSON). Only the
-- device itself writes its row, so the newer rev simply replaces the older one; the
-- highlighter sums the rows for display. Nothing is ever summed here.
CREATE TABLE IF NOT EXISTS exposure_log (
  device     TEXT PRIMARY KEY,      -- random id of one install
  rev        INTEGER NOT NULL,      -- +1 per local write; higher wins
  data       TEXT NOT NULL,         -- the device's log as JSON
  updated_at INTEGER NOT NULL       -- server time of the last accepted upload (ms)
);
