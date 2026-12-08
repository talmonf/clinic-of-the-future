-- Contact names, repeatable details, and Google import.
-- Run this yourself on Neon after 005. The app does not apply it.
-- Safe to run again.

ALTER TYPE contact_source ADD VALUE IF NOT EXISTS 'google';

ALTER TABLE users ADD COLUMN IF NOT EXISTS google_refresh_token text;
ALTER TABLE users ADD COLUMN IF NOT EXISTS google_access_token text;
ALTER TABLE users ADD COLUMN IF NOT EXISTS google_token_expires_at timestamptz;

ALTER TABLE contacts ADD COLUMN IF NOT EXISTS given_name_he text NOT NULL DEFAULT '';
ALTER TABLE contacts ADD COLUMN IF NOT EXISTS family_name_he text NOT NULL DEFAULT '';
ALTER TABLE contacts ADD COLUMN IF NOT EXISTS given_name_en text NOT NULL DEFAULT '';
ALTER TABLE contacts ADD COLUMN IF NOT EXISTS family_name_en text NOT NULL DEFAULT '';
ALTER TABLE contacts ADD COLUMN IF NOT EXISTS job_title text NOT NULL DEFAULT '';
ALTER TABLE contacts ADD COLUMN IF NOT EXISTS department text NOT NULL DEFAULT '';
ALTER TABLE contacts ADD COLUMN IF NOT EXISTS birthday text NOT NULL DEFAULT '';
ALTER TABLE contacts ADD COLUMN IF NOT EXISTS google_resource_name text;

CREATE UNIQUE INDEX IF NOT EXISTS contacts_google_resource_name_key
  ON contacts (google_resource_name);

DO $$ BEGIN
  CREATE TYPE contact_channel_kind AS ENUM (
    'email',
    'phone',
    'url',
    'address',
    'organization',
    'event',
    'relation',
    'chat',
    'custom'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS contact_channels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id uuid NOT NULL REFERENCES contacts (id) ON DELETE CASCADE,
  kind contact_channel_kind NOT NULL,
  label text NOT NULL DEFAULT '',
  value text NOT NULL,
  position integer NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS contact_channels_contact_id_idx ON contact_channels (contact_id);

INSERT INTO contact_channels (contact_id, kind, label, value, position)
SELECT c.id, 'email', 'other', c.email, 0
FROM contacts c
WHERE c.email IS NOT NULL
  AND btrim(c.email) <> ''
  AND NOT EXISTS (
    SELECT 1 FROM contact_channels ch
    WHERE ch.contact_id = c.id AND ch.kind = 'email'
  );
