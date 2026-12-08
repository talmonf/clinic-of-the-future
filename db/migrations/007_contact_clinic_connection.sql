-- How a contact is connected to the clinic.
-- Run this yourself on Neon after 006. The app does not apply it.
-- Safe to run again.

ALTER TABLE contacts ADD COLUMN IF NOT EXISTS clinic_connection text NOT NULL DEFAULT '';
