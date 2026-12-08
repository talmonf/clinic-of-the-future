-- The assignee of a task is a contact.
-- Run this yourself on Neon after 008. The app does not apply it.
-- Safe to run again.

ALTER TABLE tasks ADD COLUMN IF NOT EXISTS assignee_contact_id uuid REFERENCES contacts (id) ON DELETE SET NULL;

UPDATE tasks AS task
SET assignee_contact_id = contact.id
FROM contacts AS contact
WHERE task.assignee_contact_id IS NULL
  AND btrim(task.owner_name) <> ''
  AND lower(btrim(task.owner_name)) = lower(btrim(contact.name))
  AND NOT EXISTS (
    SELECT 1
    FROM contacts AS other
    WHERE other.id <> contact.id
      AND lower(btrim(other.name)) = lower(btrim(contact.name))
  );
