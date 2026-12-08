import { eq, sql } from "drizzle-orm";
import {
  isBirthdayValue,
  isGoogleResourceName,
  type ContactChannelInput,
  type ContactFormValues,
} from "@/lib/contact-details";
import { getDb } from "@/lib/db";
import { users } from "@/lib/db/schema";

const listFields = "names,emailAddresses,organizations,phoneNumbers";
const personFields = [
  "names",
  "emailAddresses",
  "phoneNumbers",
  "organizations",
  "urls",
  "addresses",
  "biographies",
  "birthdays",
  "events",
  "relations",
  "userDefined",
  "imClients",
].join(",");

type GoogleDate = { year?: number; month?: number; day?: number };

type GooglePerson = {
  resourceName?: string;
  names?: {
    metadata?: { primary?: boolean };
    displayName?: string;
    givenName?: string;
    familyName?: string;
    unstructuredName?: string;
  }[];
  emailAddresses?: { value?: string; type?: string; formattedType?: string }[];
  phoneNumbers?: { value?: string; type?: string; formattedType?: string }[];
  organizations?: {
    metadata?: { primary?: boolean };
    current?: boolean;
    name?: string;
    title?: string;
    department?: string;
  }[];
  urls?: { value?: string; type?: string; formattedType?: string }[];
  addresses?: {
    formattedValue?: string;
    type?: string;
    formattedType?: string;
    streetAddress?: string;
    city?: string;
    region?: string;
    postalCode?: string;
    country?: string;
  }[];
  biographies?: { value?: string; metadata?: { primary?: boolean } }[];
  birthdays?: { date?: GoogleDate; text?: string; metadata?: { primary?: boolean } }[];
  events?: { date?: GoogleDate; type?: string; formattedType?: string }[];
  relations?: { person?: string; type?: string; formattedType?: string }[];
  userDefined?: { key?: string; value?: string }[];
  imClients?: { username?: string; protocol?: string; formattedProtocol?: string; formattedType?: string }[];
};

export type GoogleContactSummary = {
  resourceName: string;
  name: string;
  email: string;
  organization: string;
};

export type GoogleContactsResult<T> =
  | { status: "ok"; data: T }
  | { status: "reconnect" }
  | { status: "error" };

type GoogleGrant = {
  scope?: string | null;
  refresh_token?: string | null;
  access_token?: string | null;
  expires_at?: number | null;
};

function hasHebrew(value: string) {
  return /[\u0590-\u05FF]/.test(value);
}

function channelLabel(type?: string, formatted?: string, aliases: Record<string, string> = {}) {
  const mapped = type ? (aliases[type] ?? type) : "";
  if (mapped && mapped !== "custom") return mapped;
  return formatted?.trim() ?? "";
}

function formatGoogleDate(date?: GoogleDate) {
  if (!date?.month || !date.day) return "";
  const month = String(date.month).padStart(2, "0");
  const day = String(date.day).padStart(2, "0");
  if (date.year && date.year > 0) return `${date.year}-${month}-${day}`;
  return `${month}-${day}`;
}

function blankContact(): ContactFormValues {
  return {
    name: "",
    givenNameHe: "",
    familyNameHe: "",
    givenNameEn: "",
    familyNameEn: "",
    email: null,
    organization: "",
    jobTitle: "",
    department: "",
    birthday: "",
    googleResourceName: null,
    category: "stakeholder",
    contactStatus: "new",
    contribution: "",
    mutualValue: "",
    nextAction: "",
    message: "",
    clinicConnection: "",
    channels: [],
  };
}

function placeName(draft: ContactFormValues, given: string, family: string, whole: string) {
  const sample = `${given} ${family} ${whole}`;
  if (hasHebrew(sample)) {
    if (!draft.givenNameHe) draft.givenNameHe = given || whole;
    if (!draft.familyNameHe && family) draft.familyNameHe = family;
    return;
  }
  if (!draft.givenNameEn) draft.givenNameEn = given || whole;
  if (!draft.familyNameEn && family) draft.familyNameEn = family;
}

function displayName(person: GooglePerson) {
  const names = person.names ?? [];
  const primary = names.find((name) => name.metadata?.primary) ?? names[0];
  return (
    primary?.displayName?.trim() ||
    [primary?.givenName, primary?.familyName].filter(Boolean).join(" ").trim() ||
    ""
  );
}

export function mapGooglePerson(person: GooglePerson): ContactFormValues | null {
  if (!person.resourceName || !isGoogleResourceName(person.resourceName)) return null;
  const draft = blankContact();
  draft.googleResourceName = person.resourceName;
  for (const name of person.names ?? []) {
    const given = name.givenName?.trim() ?? "";
    const family = name.familyName?.trim() ?? "";
    const whole = name.displayName?.trim() || name.unstructuredName?.trim() || "";
    if (!given && !family && !whole) continue;
    placeName(draft, given, family, given || family ? "" : whole);
  }
  draft.name =
    displayName(person) ||
    [draft.givenNameHe, draft.familyNameHe].filter(Boolean).join(" ") ||
    [draft.givenNameEn, draft.familyNameEn].filter(Boolean).join(" ");

  const organizations = person.organizations ?? [];
  const primaryOrg =
    organizations.find((org) => org.metadata?.primary) ?? organizations.find((org) => org.current) ?? organizations[0];
  if (primaryOrg) {
    draft.organization = primaryOrg.name?.trim() ?? "";
    draft.jobTitle = primaryOrg.title?.trim() ?? "";
    draft.department = primaryOrg.department?.trim() ?? "";
  }
  for (const org of organizations) {
    if (org === primaryOrg) continue;
    const company = org.name?.trim() ?? "";
    const role = [org.title?.trim(), org.department?.trim()].filter(Boolean).join(" · ");
    if (!company && !role) continue;
    draft.channels.push({
      kind: "organization",
      label: company ? role : "",
      value: company || role,
    });
  }

  pushLabeled(draft.channels, "email", person.emailAddresses, (item) => item.value?.trim().toLowerCase() ?? "");
  pushLabeled(draft.channels, "phone", person.phoneNumbers, (item) => item.value?.trim() ?? "");
  pushLabeled(draft.channels, "url", person.urls, (item) => item.value?.trim() ?? "", { homePage: "website" });
  for (const address of person.addresses ?? []) {
    const value =
      address.formattedValue?.trim() ||
      [address.streetAddress, address.city, address.region, address.postalCode, address.country]
        .map((part) => part?.trim())
        .filter(Boolean)
        .join(", ");
    if (!value) continue;
    draft.channels.push({
      kind: "address",
      label: channelLabel(address.type, address.formattedType),
      value,
    });
  }

  const birthday = (person.birthdays ?? []).find((item) => item.metadata?.primary) ?? person.birthdays?.[0];
  const birthdayValue = formatGoogleDate(birthday?.date);
  if (isBirthdayValue(birthdayValue)) draft.birthday = birthdayValue;

  for (const event of person.events ?? []) {
    const value = formatGoogleDate(event.date);
    if (!value) continue;
    const label = channelLabel(event.type, event.formattedType);
    if (event.type === "birthday" || label.toLowerCase() === "birthday") {
      if (!draft.birthday) draft.birthday = value;
      continue;
    }
    draft.channels.push({ kind: "event", label, value });
  }

  for (const relation of person.relations ?? []) {
    const value = relation.person?.trim() ?? "";
    if (!value) continue;
    draft.channels.push({
      kind: "relation",
      label: channelLabel(relation.type, relation.formattedType),
      value,
    });
  }
  for (const field of person.userDefined ?? []) {
    const label = field.key?.trim() ?? "";
    const value = field.value?.trim() ?? "";
    if (!label && !value) continue;
    draft.channels.push({ kind: "custom", label, value: value || label });
  }
  for (const client of person.imClients ?? []) {
    const value = client.username?.trim() ?? "";
    if (!value) continue;
    draft.channels.push({
      kind: "chat",
      label: client.formattedProtocol?.trim() || client.protocol?.trim() || client.formattedType?.trim() || "",
      value,
    });
  }

  const notes = [...(person.biographies ?? [])].sort(
    (left, right) => Number(Boolean(right.metadata?.primary)) - Number(Boolean(left.metadata?.primary)),
  );
  draft.message = notes
    .map((note) => note.value?.trim() ?? "")
    .filter(Boolean)
    .join("\n\n");
  draft.email = draft.channels.find((channel) => channel.kind === "email")?.value ?? null;
  if (!draft.name) {
    draft.name =
      draft.email ||
      draft.channels.find((channel) => channel.kind === "phone")?.value ||
      draft.organization;
  }
  if (!draft.name) return null;
  return draft;
}

function pushLabeled<T extends { type?: string; formattedType?: string }>(
  channels: ContactChannelInput[],
  kind: ContactChannelInput["kind"],
  items: T[] | undefined,
  valueOf: (item: T) => string,
  aliases?: Record<string, string>,
) {
  for (const item of items ?? []) {
    const value = valueOf(item);
    if (!value) continue;
    channels.push({ kind, label: channelLabel(item.type, item.formattedType, aliases), value });
  }
}

function summarize(person: GooglePerson): GoogleContactSummary | null {
  if (!person.resourceName || !isGoogleResourceName(person.resourceName)) return null;
  const email = person.emailAddresses?.find((item) => item.value?.trim())?.value?.trim() ?? "";
  const phone = person.phoneNumbers?.find((item) => item.value?.trim())?.value?.trim() ?? "";
  const name = displayName(person) || email || phone;
  if (!name) return null;
  return {
    resourceName: person.resourceName,
    name,
    email,
    organization: person.organizations?.find((org) => org.name?.trim())?.name?.trim() ?? "",
  };
}

async function userToken(email: string) {
  const rows = await getDb()
    .select({
      id: users.id,
      googleRefreshToken: users.googleRefreshToken,
      googleAccessToken: users.googleAccessToken,
      googleTokenExpiresAt: users.googleTokenExpiresAt,
    })
    .from(users)
    .where(sql`lower(${users.email}) = ${email}`)
    .limit(1);
  return rows[0] ?? null;
}

async function clearGoogleContactsToken(email: string) {
  try {
    await getDb()
      .update(users)
      .set({
        googleRefreshToken: null,
        googleAccessToken: null,
        googleTokenExpiresAt: null,
        updatedAt: new Date(),
      })
      .where(sql`lower(${users.email}) = ${email}`);
  } catch {
    // Login still works when the token columns are not in the database yet.
  }
}

export async function rememberGoogleContactsGrant(email: string, account: GoogleGrant) {
  if (!account.scope?.includes("contacts.readonly")) return;
  const patch: {
    googleRefreshToken?: string;
    googleAccessToken?: string;
    googleTokenExpiresAt?: Date | null;
    updatedAt: Date;
  } = { updatedAt: new Date() };
  if (account.refresh_token) patch.googleRefreshToken = account.refresh_token;
  if (account.access_token) {
    patch.googleAccessToken = account.access_token;
    patch.googleTokenExpiresAt = account.expires_at ? new Date(account.expires_at * 1000) : null;
  }
  if (!patch.googleRefreshToken && !patch.googleAccessToken) return;
  try {
    await getDb()
      .update(users)
      .set(patch)
      .where(sql`lower(${users.email}) = ${email}`);
  } catch {
    // The contacts columns are added by 006. Sign-in should still succeed before that.
  }
}

export async function googleContactsAccessToken(email: string) {
  const row = await userToken(email).catch(() => null);
  if (!row) return null;
  const stillValid =
    row.googleAccessToken &&
    row.googleTokenExpiresAt &&
    row.googleTokenExpiresAt.getTime() > Date.now() + 60_000;
  if (stillValid && row.googleAccessToken) return row.googleAccessToken;
  if (!row.googleRefreshToken) return null;
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: row.googleRefreshToken,
      grant_type: "refresh_token",
    }),
    cache: "no-store",
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    if (body?.error === "invalid_grant") await clearGoogleContactsToken(email);
    return null;
  }
  const body = (await response.json()) as { access_token?: string; expires_in?: number };
  if (!body.access_token) return null;
  const expiresAt = new Date(Date.now() + (body.expires_in ?? 3600) * 1000);
  try {
    await getDb()
      .update(users)
      .set({
        googleAccessToken: body.access_token,
        googleTokenExpiresAt: expiresAt,
        updatedAt: new Date(),
      })
      .where(eq(users.id, row.id));
  } catch {
    // The token can still be used for this request if the columns are not there yet.
  }
  return body.access_token;
}

async function peopleJson(email: string, path: string): Promise<GoogleContactsResult<unknown>> {
  const token = await googleContactsAccessToken(email);
  if (!token) return { status: "reconnect" };
  try {
    const response = await fetch(`https://people.googleapis.com/v1/${path}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (response.status === 401) {
      await clearGoogleContactsToken(email);
      return { status: "reconnect" };
    }
    if (response.status === 403) return { status: "error" };
    if (!response.ok) return { status: "error" };
    return { status: "ok", data: await response.json() };
  } catch {
    return { status: "error" };
  }
}

function peopleFromSearch(body: unknown) {
  if (!body || typeof body !== "object" || !("results" in body)) return [];
  const results = (body as { results?: { person?: GooglePerson }[] }).results ?? [];
  return results.flatMap((result) => (result.person ? [result.person] : []));
}

function peopleFromConnections(body: unknown) {
  if (!body || typeof body !== "object" || !("connections" in body)) return [];
  const connections = (body as { connections?: GooglePerson[] }).connections;
  return Array.isArray(connections) ? connections : [];
}

function nextPageToken(body: unknown) {
  if (!body || typeof body !== "object" || !("nextPageToken" in body)) return "";
  const token = (body as { nextPageToken?: string }).nextPageToken;
  return token ?? "";
}

export async function listGoogleContacts(email: string, query: string): Promise<GoogleContactsResult<GoogleContactSummary[]>> {
  const people: GooglePerson[] = [];
  if (query.trim()) {
    const path = `people:searchContacts?query=${encodeURIComponent(query.trim())}&readMask=${listFields}&pageSize=30`;
    const result = await peopleJson(email, path);
    if (result.status !== "ok") return result;
    people.push(...peopleFromSearch(result.data));
  } else {
    let page = "";
    for (let index = 0; index < 2; index += 1) {
      const path = `people/me/connections?personFields=${listFields}&pageSize=100&sortOrder=LAST_NAME_ASCENDING${page ? `&pageToken=${encodeURIComponent(page)}` : ""}`;
      const result = await peopleJson(email, path);
      if (result.status !== "ok") return result;
      people.push(...peopleFromConnections(result.data));
      page = nextPageToken(result.data);
      if (!page) break;
    }
  }
  const summaries = people.flatMap((person) => {
    const summary = summarize(person);
    return summary ? [summary] : [];
  });
  return { status: "ok", data: summaries };
}

export async function readGoogleContact(email: string, resourceName: string): Promise<GoogleContactsResult<ContactFormValues>> {
  if (!isGoogleResourceName(resourceName)) return { status: "error" };
  const result = await peopleJson(email, `${resourceName}?personFields=${personFields}`);
  if (result.status !== "ok") return result;
  const contact = mapGooglePerson(result.data as GooglePerson);
  if (!contact) return { status: "error" };
  return { status: "ok", data: contact };
}
