-- Expand-only change: the previous application version ignores the new column,
-- so a rollback of the application stays possible after this migration.
ALTER TABLE tickets
  ADD COLUMN priority VARCHAR(10) NOT NULL DEFAULT 'normal'
  CHECK (priority IN ('low', 'normal', 'high'));
