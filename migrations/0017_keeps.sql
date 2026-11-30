-- A Member keeping an Opening to come back to. Only that Member sees it.
-- opening_id is the Opening's id in clinic_openings. It is not a foreign key: rows of
--   clinic_openings are never deleted, and a kept Opening that has left the Clinic's list is still kept.
-- unkept_at is null while the Opening is kept. Un-keeping sets it and keeps the row; keeping again
--   clears it.
-- seen is how the Opening stood when the Member last looked at it (shared/kept.ts says how), so
--   that a change since can be named. Null when it was never saved.
CREATE TABLE keeps (
  member_id TEXT NOT NULL REFERENCES members(id),
  opening_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  unkept_at TEXT,
  seen TEXT,
  PRIMARY KEY (member_id, opening_id)
);
