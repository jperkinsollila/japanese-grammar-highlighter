-- Grammar highlighter sync: one row per grammar point / particle pattern that was changed
-- by the user at least once. Only real (user-made) timestamps are ever stored.
CREATE TABLE IF NOT EXISTS grammar_state (
  id         TEXT PRIMARY KEY,      -- grammar point "#" ("156") or particle pattern id ("ni-wa")
  known      INTEGER NOT NULL,      -- 1 if the stage is Known
  updated_at INTEGER NOT NULL,      -- ms timestamp of the user's change
  stage      TEXT                   -- 'learn' | 'faint' | 'known' | 'none' (keeps Faint vs Learn)
);
