-- Manual task order. Existing tasks keep today's list order (newest first).
-- Run this yourself on Neon after 012. The app does not apply it.
-- Safe to run again: only rows without a position are numbered.

ALTER TABLE tasks ADD COLUMN IF NOT EXISTS position integer;

WITH ordered AS (
  SELECT id, row_number() OVER (ORDER BY created_at DESC, id) AS pos
  FROM tasks
  WHERE position IS NULL
)
UPDATE tasks AS task
SET position = ordered.pos + COALESCE((SELECT MAX(position) FROM tasks WHERE position IS NOT NULL), 0)
FROM ordered
WHERE task.id = ordered.id;

ALTER TABLE tasks ALTER COLUMN position SET NOT NULL;
