-- Project plan fields: meeting type, who added a task, document action, priority, and in-progress status.
-- Run this yourself on Neon after 007. The app does not apply it.
-- Safe to run again.

DO $$ BEGIN
  CREATE TYPE meeting_kind AS ENUM ('work', 'advisor', 'site_visit', 'vendor', 'other');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE task_priority AS ENUM ('low', 'medium', 'high');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE document_action AS ENUM ('write', 'update');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TYPE task_status ADD VALUE IF NOT EXISTS 'in_progress';

ALTER TABLE meetings ADD COLUMN IF NOT EXISTS kind meeting_kind;

ALTER TABLE tasks ADD COLUMN IF NOT EXISTS priority task_priority;
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS document_action document_action;
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS created_by text;
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS created_by_name text NOT NULL DEFAULT '';
