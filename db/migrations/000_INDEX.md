# Database migration index

Run scripts **in numeric order** (001 → 002 → …), not in the order listed below. The checklist is **newest first** so the latest script is at the top.

**Do not edit scripts you have already run.** New schema changes belong in the **next numbered** script only.

Dates in brackets are the day you **applied** the script on Neon. Leave the box unchecked until then.

---

## Checklist (mark when run)

- [x] 013_task_position.sql
- [x] 012_task_percent_complete.sql
- [x] 011_planned_meeting_tasks.sql
- [x] 010_meeting_reported.sql
- [x] 009_task_assignee_contact.sql
- [x] 008_task_plan.sql
- [x] 007_contact_clinic_connection.sql
- [x] 006_contact_details.sql
- [x] 005_meeting_files.sql
- [x] 004_meeting_detailed_summary.sql
- [x] 003_meeting_attendees.sql
- [x] 002_meeting_recordings.sql
- [x] 001_initial_schema.sql

---

## Scripts (newest first)

| # | Script | Added | Summary |
|---|--------|-------|---------|
| 013 | `013_task_position.sql` | 2026-12-16 | Stored manual order for tasks. Existing tasks keep the newest-first order. |
| 012 | `012_task_percent_complete.sql` | 2026-12-16 | Optional percent complete for a task that is in work. Other statuses keep the column empty. |
| 011 | `011_planned_meeting_tasks.sql` | 2026-12-16 | An open task for each planned meeting: prepare for it and summarize it. The due date is the meeting day in Jerusalem. |
| 010 | `010_meeting_reported.sql` | 2026-12-15 | A meeting stays planned until its details are reported. Meetings dated before today in Jerusalem are marked past. |
| 009 | `009_task_assignee_contact.sql` | 2026-12-08 | Task assignee is a contact. A saved name is linked when it matches exactly one contact. |
| 008 | `008_task_plan.sql` | 2026-12-08 | Meeting type, who added a task, document write-or-update, task priority, and an in-progress status. Existing meetings keep an empty type until the next save. |
| 007 | `007_contact_clinic_connection.sql` | 2026-12-08 | Free-text description of how a contact is connected to the clinic. |
| 006 | `006_contact_details.sql` | 2026-12-08 | Contact names in Hebrew and English, role, department, birthday, Google contact id, repeatable emails, phones, URLs, and other contact details. Stores the Google contacts refresh token on the user. Copies each existing email into a contact channel. |
| 005 | `005_meeting_files.sql` | 2026-10-29 | Meeting document files in the private S3 bucket: file name, description, object key, content type, and byte size. |
| 004 | `004_meeting_detailed_summary.sql` | 2026-10-28 | Longer meeting summary, stored separately from the short summary. |
| 003 | `003_meeting_attendees.sql` | 2026-10-28 | Meeting attendees: a junction to contacts, plus a free-text column for names that are not contacts. |
| 002 | `002_meeting_recordings.sql` | 2026-10-18 | Meeting transcript text, plus nullable columns for the current private-S3 recording (object key, file name, content type, byte size). |
| 001 | `001_initial_schema.sql` | 2026-09-30 | Planning OS schema: users (Google allowlist), 14 master documents and derivatives, versions, decisions, assumptions, risks, meetings, appointments, contacts, notes, tasks, AI agents and runs, audit log. Seeds document shells, three Claude agents, and the English-language task. Replace the two founder emails before running. |
