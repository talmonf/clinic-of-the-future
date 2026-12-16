-- Percent complete for a task that is in work. Empty when the task is not in work, or not yet set.
-- Run this yourself on Neon after 011. The app does not apply it.
-- Safe to run again.

ALTER TABLE tasks ADD COLUMN IF NOT EXISTS percent_complete smallint;

ALTER TABLE tasks DROP CONSTRAINT IF EXISTS tasks_percent_complete_range;
ALTER TABLE tasks ADD CONSTRAINT tasks_percent_complete_range
  CHECK (percent_complete IS NULL OR percent_complete BETWEEN 0 AND 100);
