-- One open task for each planned meeting: prepare for it and summarize it.
-- Title and details match lib/meeting-prep-task.ts. The due date is the meeting's
-- calendar day in Asia/Jerusalem, or empty when the meeting has no date.
-- Run this yourself on Neon after 010. The app does not apply it.
-- Safe to run again: a meeting is skipped when it already has a task with this title.

INSERT INTO tasks (title, details, status, meeting_id, due_on, created_by_name)
SELECT
  'הכנה וסיכום: ' || meetings.title,
  'להתכונן לפגישה, ואחרי שהיא מתקיימת לכתוב את הסיכום.',
  'open',
  meetings.id,
  (meetings.starts_at AT TIME ZONE 'Asia/Jerusalem')::date,
  ''
FROM meetings
WHERE meetings.reported_at IS NULL
  AND NOT EXISTS (
    SELECT 1
    FROM tasks
    WHERE tasks.meeting_id = meetings.id
      AND tasks.title = 'הכנה וסיכום: ' || meetings.title
  );
