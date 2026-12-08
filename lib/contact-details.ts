export const contactChannelKinds = [
  "email",
  "phone",
  "url",
  "address",
  "organization",
  "event",
  "relation",
  "chat",
  "custom",
] as const;

export type ContactChannelKind = (typeof contactChannelKinds)[number];

export type ContactChannelInput = {
  kind: ContactChannelKind;
  label: string;
  value: string;
};

export type ContactFormValues = {
  id?: string;
  name: string;
  givenNameHe: string;
  familyNameHe: string;
  givenNameEn: string;
  familyNameEn: string;
  email: string | null;
  organization: string;
  jobTitle: string;
  department: string;
  birthday: string;
  googleResourceName: string | null;
  category: string;
  contactStatus: string;
  contribution: string;
  mutualValue: string;
  nextAction: string;
  message: string;
  clinicConnection: string;
  channels: ContactChannelInput[];
};

export const emailLabels = ["home", "work", "other"] as const;
export const phoneLabels = ["mobile", "home", "work", "other"] as const;
export const urlLabels = ["website", "profile", "blog", "work", "home", "other"] as const;
export const addressLabels = ["home", "work", "other"] as const;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isContactChannelKind(value: string): value is ContactChannelKind {
  return (contactChannelKinds as readonly string[]).includes(value);
}

export function isGoogleResourceName(value: string) {
  return /^people\/[A-Za-z0-9._-]+$/.test(value);
}

/** Stored YYYY-MM-DD or MM-DD, shown as dd/mm/yyyy or dd/mm. */
export function birthdayToDisplay(value: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split("-");
    return `${day}/${month}/${year}`;
  }
  if (/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(value)) {
    const [month, day] = value.split("-");
    return `${day}/${month}`;
  }
  return value;
}

/** Empty string when blank, stored form when valid, null when not a date. */
export function birthdayFromDisplay(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed) || /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(trimmed)) {
    return isBirthdayValue(trimmed) ? trimmed : null;
  }
  const full = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(trimmed);
  if (full) {
    const stored = `${full[3]}-${full[2]}-${full[1]}`;
    return isBirthdayValue(stored) ? stored : null;
  }
  const short = /^(\d{2})\/(\d{2})$/.exec(trimmed);
  if (!short) return null;
  const stored = `${short[2]}-${short[1]}`;
  return isBirthdayValue(stored) ? stored : null;
}

export function isBirthdayValue(value: string) {
  if (!value) return true;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }
  return /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(value);
}

export function isContactEmail(value: string) {
  return emailPattern.test(value);
}

export function channelsFromForm(formData: FormData): ContactChannelInput[] | null {
  const kinds = formData.getAll("channelKind").map(String);
  const labels = formData.getAll("channelLabel").map(String);
  const values = formData.getAll("channelValue").map(String);
  if (labels.length !== kinds.length || values.length !== kinds.length) return null;
  const channels: ContactChannelInput[] = [];
  for (let index = 0; index < kinds.length; index += 1) {
    const kind = kinds[index] ?? "";
    const value = (values[index] ?? "").trim();
    const label = (labels[index] ?? "").trim();
    if (!value) continue;
    if (!isContactChannelKind(kind)) return null;
    channels.push({
      kind,
      label,
      value: kind === "email" ? value.toLowerCase() : value,
    });
  }
  return channels;
}

export function contactFormValues(
  row: Omit<ContactFormValues, "channels"> & { id: string },
  channels: { kind: string; label: string; value: string }[],
): ContactFormValues {
  const parsed = channels.flatMap((channel) =>
    isContactChannelKind(channel.kind) ? [{ kind: channel.kind, label: channel.label, value: channel.value }] : [],
  );
  return { ...row, channels: withPrimaryEmail(parsed, row.email) };
}

export function withPrimaryEmail(channels: ContactChannelInput[], email: string | null) {
  if (!email || channels.some((channel) => channel.kind === "email")) return channels;
  return [{ kind: "email" as const, label: "other", value: email }, ...channels];
}

export function overlayGoogleContact(current: ContactFormValues, imported: ContactFormValues): ContactFormValues {
  const text = (next: string, previous: string) => next.trim() || previous;
  return {
    ...current,
    name: text(imported.name, current.name),
    givenNameHe: text(imported.givenNameHe, current.givenNameHe),
    familyNameHe: text(imported.familyNameHe, current.familyNameHe),
    givenNameEn: text(imported.givenNameEn, current.givenNameEn),
    familyNameEn: text(imported.familyNameEn, current.familyNameEn),
    email: imported.email || current.email,
    organization: text(imported.organization, current.organization),
    jobTitle: text(imported.jobTitle, current.jobTitle),
    department: text(imported.department, current.department),
    birthday: text(imported.birthday, current.birthday),
    message: text(imported.message, current.message),
    googleResourceName: imported.googleResourceName ?? current.googleResourceName,
    channels: imported.channels.length ? imported.channels : current.channels,
  };
}
