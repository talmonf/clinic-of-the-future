import {
  bigint,
  boolean,
  date,
  integer,
  smallint,
  pgEnum,
  pgTable,
  text,
  timestamp,
  index,
  primaryKey,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

export const documentKind = pgEnum("document_kind", ["master", "derivative"]);
export const documentStatus = pgEnum("document_status", [
  "draft",
  "in_progress",
  "pending_approval",
  "approved",
]);
export const taskStatus = pgEnum("task_status", ["open", "in_progress", "done"]);
export const taskPriority = pgEnum("task_priority", ["low", "medium", "high"]);
export const documentAction = pgEnum("document_action", ["write", "update"]);
export const contactCategory = pgEnum("contact_category", [
  "partner",
  "professional",
  "other",
  "referrer",
  "investor",
  "vendor",
  "stakeholder",
]);
export const contactSource = pgEnum("contact_source", ["manual", "inbound", "google"]);
export const contactChannelKind = pgEnum("contact_channel_kind", [
  "email",
  "phone",
  "url",
  "address",
  "organization",
  "event",
  "relation",
  "chat",
  "custom",
]);
export const contactStatus = pgEnum("contact_status", [
  "new",
  "in_conversation",
  "active",
  "paused",
]);
export const appointmentKind = pgEnum("appointment_kind", [
  "advisor",
  "site_visit",
  "vendor",
  "other",
]);
export const meetingKind = pgEnum("meeting_kind", ["work", "advisor", "site_visit", "vendor", "other"]);
export const aiTargetType = pgEnum("ai_target_type", ["document", "meeting"]);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  name: text("name"),
  image: text("image"),
  googleRefreshToken: text("google_refresh_token"),
  googleAccessToken: text("google_access_token"),
  googleTokenExpiresAt: timestamp("google_token_expires_at", { withTimezone: true }),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const documents = pgTable("documents", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  kind: documentKind("kind").notNull(),
  number: integer("number"),
  cluster: text("cluster"),
  title: text("title").notNull(),
  purpose: text("purpose").notNull().default(""),
  audience: text("audience").notNull().default(""),
  ownerName: text("owner_name").notNull().default(""),
  keyQuestion: text("key_question").notNull().default(""),
  sources: text("sources").notNull().default(""),
  priorDocuments: text("prior_documents").notNull().default(""),
  status: documentStatus("status").notNull().default("draft"),
  decisionNeeded: text("decision_needed").notNull().default(""),
  nextAction: text("next_action").notNull().default(""),
  body: text("body").notNull().default(""),
  version: integer("version").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const documentVersions = pgTable(
  "document_versions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    documentId: uuid("document_id")
      .notNull()
      .references(() => documents.id, { onDelete: "cascade" }),
    version: integer("version").notNull(),
    title: text("title").notNull(),
    body: text("body").notNull(),
    status: documentStatus("status").notNull(),
    purpose: text("purpose").notNull().default(""),
    audience: text("audience").notNull().default(""),
    ownerName: text("owner_name").notNull().default(""),
    keyQuestion: text("key_question").notNull().default(""),
    sources: text("sources").notNull().default(""),
    priorDocuments: text("prior_documents").notNull().default(""),
    decisionNeeded: text("decision_needed").notNull().default(""),
    nextAction: text("next_action").notNull().default(""),
    savedBy: text("saved_by"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique("document_versions_document_version").on(table.documentId, table.version)],
);

export const documentSources = pgTable("document_sources", {
  documentId: uuid("document_id")
    .notNull()
    .references(() => documents.id, { onDelete: "cascade" }),
  sourceDocumentId: uuid("source_document_id")
    .notNull()
    .references(() => documents.id, { onDelete: "cascade" }),
});

export const contacts = pgTable(
  "contacts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    givenNameHe: text("given_name_he").notNull().default(""),
    familyNameHe: text("family_name_he").notNull().default(""),
    givenNameEn: text("given_name_en").notNull().default(""),
    familyNameEn: text("family_name_en").notNull().default(""),
    email: text("email"),
    organization: text("organization").notNull().default(""),
    jobTitle: text("job_title").notNull().default(""),
    department: text("department").notNull().default(""),
    birthday: text("birthday").notNull().default(""),
    googleResourceName: text("google_resource_name"),
    category: contactCategory("category").notNull(),
    source: contactSource("source").notNull().default("manual"),
    contactStatus: contactStatus("contact_status").notNull().default("new"),
    contribution: text("contribution").notNull().default(""),
    mutualValue: text("mutual_value").notNull().default(""),
    nextAction: text("next_action").notNull().default(""),
    message: text("message").notNull().default(""),
    clinicConnection: text("clinic_connection").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique("contacts_google_resource_name_key").on(table.googleResourceName)],
);

export const contactChannels = pgTable(
  "contact_channels",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    contactId: uuid("contact_id")
      .notNull()
      .references(() => contacts.id, { onDelete: "cascade" }),
    kind: contactChannelKind("kind").notNull(),
    label: text("label").notNull().default(""),
    value: text("value").notNull(),
    position: integer("position").notNull().default(0),
  },
  (table) => [index("contact_channels_contact_id_idx").on(table.contactId)],
);

export const meetings = pgTable("meetings", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  startsAt: timestamp("starts_at", { withTimezone: true }),
  kind: meetingKind("kind"),
  documentId: uuid("document_id").references(() => documents.id, { onDelete: "set null" }),
  agenda: text("agenda").notNull().default(""),
  prepQuestions: text("prep_questions").notNull().default(""),
  discussion: text("discussion").notNull().default(""),
  clarifications: text("clarifications").notNull().default(""),
  gaps: text("gaps").notNull().default(""),
  summary: text("summary").notNull().default(""),
  detailedSummary: text("detailed_summary").notNull().default(""),
  attendeesOther: text("attendees_other").notNull().default(""),
  transcript: text("transcript").notNull().default(""),
  recordingKey: text("recording_key"),
  recordingName: text("recording_name"),
  recordingType: text("recording_type"),
  recordingBytes: bigint("recording_bytes", { mode: "number" }),
  reportedAt: timestamp("reported_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const meetingAttendees = pgTable(
  "meeting_attendees",
  {
    meetingId: uuid("meeting_id")
      .notNull()
      .references(() => meetings.id, { onDelete: "cascade" }),
    contactId: uuid("contact_id")
      .notNull()
      .references(() => contacts.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.meetingId, table.contactId] })],
);

export const meetingFiles = pgTable(
  "meeting_files",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    meetingId: uuid("meeting_id")
      .notNull()
      .references(() => meetings.id, { onDelete: "cascade" }),
    description: text("description").notNull().default(""),
    objectKey: text("object_key").notNull().unique(),
    fileName: text("file_name").notNull(),
    contentType: text("content_type").notNull(),
    byteSize: bigint("byte_size", { mode: "number" }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("meeting_files_meeting_id_idx").on(table.meetingId)],
);

export const appointments = pgTable("appointments", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  startsAt: timestamp("starts_at", { withTimezone: true }),
  endsAt: timestamp("ends_at", { withTimezone: true }),
  kind: appointmentKind("kind").notNull().default("other"),
  withWhom: text("with_whom").notNull().default(""),
  location: text("location").notNull().default(""),
  notes: text("notes").notNull().default(""),
  contactId: uuid("contact_id").references(() => contacts.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const decisions = pgTable("decisions", {
  id: uuid("id").primaryKey().defaultRandom(),
  decidedOn: date("decided_on"),
  subject: text("subject").notNull(),
  decision: text("decision").notNull(),
  rationale: text("rationale").notNull().default(""),
  implication: text("implication").notNull().default(""),
  ownerName: text("owner_name").notNull().default(""),
  meetingId: uuid("meeting_id").references(() => meetings.id, { onDelete: "set null" }),
  documentId: uuid("document_id").references(() => documents.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const assumptions = pgTable("assumptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  statement: text("statement").notNull(),
  importance: text("importance").notNull().default(""),
  certainty: text("certainty").notNull().default(""),
  howToTest: text("how_to_test").notNull().default(""),
  finding: text("finding").notNull().default(""),
  decisionText: text("decision_text").notNull().default(""),
  documentId: uuid("document_id").references(() => documents.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const risks = pgTable("risks", {
  id: uuid("id").primaryKey().defaultRandom(),
  risk: text("risk").notNull(),
  probability: text("probability").notNull().default(""),
  impact: text("impact").notNull().default(""),
  prevention: text("prevention").notNull().default(""),
  response: text("response").notNull().default(""),
  ownerName: text("owner_name").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const tasks = pgTable("tasks", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  details: text("details").notNull().default(""),
  status: taskStatus("status").notNull().default("open"),
  percentComplete: smallint("percent_complete"),
  position: integer("position").notNull(),
  ownerName: text("owner_name").notNull().default(""),
  assigneeContactId: uuid("assignee_contact_id").references(() => contacts.id, { onDelete: "set null" }),
  dueOn: date("due_on"),
  priority: taskPriority("priority"),
  documentAction: documentAction("document_action"),
  documentId: uuid("document_id").references(() => documents.id, { onDelete: "set null" }),
  meetingId: uuid("meeting_id").references(() => meetings.id, { onDelete: "set null" }),
  createdBy: text("created_by"),
  createdByName: text("created_by_name").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const notes = pgTable("notes", {
  id: uuid("id").primaryKey().defaultRandom(),
  body: text("body").notNull(),
  documentId: uuid("document_id").references(() => documents.id, { onDelete: "cascade" }),
  meetingId: uuid("meeting_id").references(() => meetings.id, { onDelete: "cascade" }),
  contactId: uuid("contact_id").references(() => contacts.id, { onDelete: "cascade" }),
  appointmentId: uuid("appointment_id").references(() => appointments.id, {
    onDelete: "cascade",
  }),
  createdBy: text("created_by"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const aiAgents = pgTable("ai_agents", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  purpose: text("purpose").notNull().default(""),
  systemPrompt: text("system_prompt").notNull(),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const aiRuns = pgTable("ai_runs", {
  id: uuid("id").primaryKey().defaultRandom(),
  agentId: uuid("agent_id")
    .notNull()
    .references(() => aiAgents.id, { onDelete: "cascade" }),
  actorEmail: text("actor_email"),
  targetType: aiTargetType("target_type").notNull(),
  targetId: uuid("target_id").notNull(),
  promptInput: text("prompt_input").notNull(),
  output: text("output").notNull(),
  model: text("model").notNull(),
  appliedAt: timestamp("applied_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const auditEvents = pgTable("audit_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  actorEmail: text("actor_email"),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: uuid("entity_id"),
  summary: text("summary").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
