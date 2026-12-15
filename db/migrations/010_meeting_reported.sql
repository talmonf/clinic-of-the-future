-- Marks a working meeting as past once its details are reported.
-- Meetings whose Jerusalem calendar day is before the day this script runs
-- are treated as already past. Today, the future, and meetings with no date stay planned.
-- Run this yourself on Neon after 009. The app does not apply it.
-- Safe to run again: only unreported rows are filled in.

ALTER TABLE meetings ADD COLUMN IF NOT EXISTS reported_at timestamptz;

UPDATE meetings
SET reported_at = starts_at
WHERE reported_at IS NULL
  AND starts_at IS NOT NULL
  AND (starts_at AT TIME ZONE 'Asia/Jerusalem')::date
      < (now() AT TIME ZONE 'Asia/Jerusalem')::date;
