import { TOUR_PACKAGES } from '../data/tours';
import type { AgentWorkforceExecutionRecord } from '../server/safariAgentTypes';
import { GoogleWorkspaceApiError } from './googleSheetsSync';
import { buildCrmLeadFromBookingRecord } from './agenticWorkforce';
import type { BookingHistoryEntry } from './loyalty';
import type { CurrencyCode } from './travelLogic';

export const DEFAULT_SAFARI_TIMEZONE = 'Africa/Nairobi';

export interface GoogleCalendarListEntry {
  id: string;
  summary: string;
  description?: string;
  timeZone?: string;
  primary?: boolean;
  accessRole?: string;
}

export interface GoogleCalendarEventDateTime {
  dateTime?: string;
  date?: string;
  timeZone?: string;
}

export interface GoogleCalendarEventItem {
  id: string;
  summary?: string;
  description?: string;
  location?: string;
  htmlLink?: string;
  status?: string;
  start?: GoogleCalendarEventDateTime;
  end?: GoogleCalendarEventDateTime;
  attendees?: Array<{ email: string; displayName?: string }>;
}

export interface GoogleCalendarEventInput {
  summary: string;
  location?: string;
  description: string;
  start: { dateTime: string; timeZone: string };
  end: { dateTime: string; timeZone: string };
  attendees?: Array<{ email: string; displayName?: string }>;
  reminders?: {
    useDefault: boolean;
    overrides?: Array<{ method: 'email' | 'popup'; minutes: number }>;
  };
}

export interface SafariCalendarCandidate {
  syncKey: string;
  recordId: string;
  kind: 'ops_dispatch' | 'booking_departure';
  guestName: string;
  packageTitle: string;
  dateStr: string;
  pickupTime: string;
  location: string;
  event: GoogleCalendarEventInput;
}

export interface SyncCalendarEventsResult {
  calendarId: string;
  createdCount: number;
  skippedDuplicateCount: number;
  createdEvents: GoogleCalendarEventItem[];
}

function normalizeDateStr(raw: string | undefined): string {
  const clean = (raw ?? '').trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(clean) ? clean : '2026-12-20';
}

function normalizeTimeStr(raw: string | undefined): { hour: number; minute: number; label: string } {
  const match = /^(\d{1,2}):(\d{2})$/.exec((raw ?? '').trim());
  const hour = match ? Math.max(0, Math.min(23, Number.parseInt(match[1], 10))) : 7;
  const minute = match ? Math.max(0, Math.min(59, Number.parseInt(match[2], 10))) : 30;
  return {
    hour,
    minute,
    label: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
  };
}

function addHoursEastAfrica(dateStr: string, hour: number, minute: number, durationHours: number): {
  startIso: string;
  endIso: string;
} {
  const [y, m, d] = dateStr.split('-').map((n) => Number.parseInt(n, 10));
  const startUtcMs = Date.UTC(y, m - 1, d, hour, minute, 0);
  const endUtcMs = startUtcMs + durationHours * 60 * 60 * 1000;
  const startDt = new Date(startUtcMs);
  const endDt = new Date(endUtcMs);

  const fmt = (dt: Date) =>
    `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(
      dt.getUTCDate()
    ).padStart(2, '0')}T${String(dt.getUTCHours()).padStart(2, '0')}:${String(
      dt.getUTCMinutes()
    ).padStart(2, '0')}:00+03:00`;

  return {
    startIso: fmt(startDt),
    endIso: fmt(endDt),
  };
}

function isValidInviteEmail(raw?: string): boolean {
  if (!raw) return false;
  const clean = raw.trim().toLowerCase();
  if (!clean || clean.includes('pending@') || clean.includes('imported@')) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean);
}

export function buildCalendarCandidateFromRecord(
  record: AgentWorkforceExecutionRecord,
  timeZone = DEFAULT_SAFARI_TIMEZONE
): SafariCalendarCandidate | null {
  if (record.icsDispatch) {
    const ics = record.icsDispatch;
    const dateStr = normalizeDateStr(ics.dateStr);
    const time = normalizeTimeStr(ics.pickupTime);
    const { startIso, endIso } = addHoursEastAfrica(dateStr, time.hour, time.minute, 2);
    const syncKey = (ics.sourceLeadRef || record.id).trim().toUpperCase();
    const guestName = ics.guestName?.trim() || `${ics.travelers ?? 2} Safari Guests`;

    const descriptionLines = [
      ics.description,
      `Assigned Guide: ${ics.driverOrGuide}`,
      ics.vehicleType ? `Vehicle: ${ics.vehicleType}` : '',
      ics.flightRef ? `Flight / Train: ${ics.flightRef}` : '',
      `Dispatch Status: ${(ics.dispatchStatus ?? 'scheduled').toUpperCase()}`,
      `[CradleSync:${syncKey}]`,
    ].filter(Boolean);

    return {
      syncKey,
      recordId: record.id,
      kind: 'ops_dispatch',
      guestName,
      packageTitle: ics.title,
      dateStr,
      pickupTime: time.label,
      location: ics.location,
      event: {
        summary: ics.title,
        location: ics.location,
        description: descriptionLines.join('\n'),
        start: { dateTime: startIso, timeZone },
        end: { dateTime: endIso, timeZone },
        reminders: {
          useDefault: false,
          overrides: [
            { method: 'email', minutes: 24 * 60 },
            { method: 'popup', minutes: 60 },
          ],
        },
      },
    };
  }

  if (record.crmRecord) {
    const crm = record.crmRecord;
    const dateStr = normalizeDateStr(crm.travelDate);
    const time = normalizeTimeStr('07:30');
    const matchedPkg = TOUR_PACKAGES.find((p) => p.id === crm.packageId);
    const durationHours = matchedPkg ? Math.max(4, Math.min(12, matchedPkg.days * 2)) : 4;
    const { startIso, endIso } = addHoursEastAfrica(
      dateStr,
      time.hour,
      time.minute,
      durationHours
    );
    const syncKey = (crm.ref || record.id).trim().toUpperCase();

    const descriptionLines = [
      `Booking Ref: ${crm.ref}`,
      `Guest: ${crm.guestName} (${crm.contact})`,
      `Package: ${crm.packageTitle} · ${crm.travelers} traveler(s) · ${crm.roomPreference}`,
      `Stage: ${crm.stage} · Total $${crm.totalUsd} USD (30% deposit $${crm.depositUsd} USD)`,
      crm.notes ? `Notes: ${crm.notes}` : '',
      `[CradleSync:${syncKey}]`,
    ].filter(Boolean);

    return {
      syncKey,
      recordId: record.id,
      kind: 'booking_departure',
      guestName: crm.guestName,
      packageTitle: crm.packageTitle,
      dateStr,
      pickupTime: time.label,
      location: crm.departureCity || 'Mombasa / Nairobi Safari Hub',
      event: {
        summary: `Safari Departure: ${crm.packageTitle} · ${crm.guestName} (${crm.travelers} pax)`,
        location: crm.departureCity || 'Mombasa / Nairobi Safari Hub',
        description: descriptionLines.join('\n'),
        start: { dateTime: startIso, timeZone },
        end: { dateTime: endIso, timeZone },
        ...(isValidInviteEmail(crm.email)
          ? {
              attendees: [{ email: crm.email.trim(), displayName: crm.guestName }],
            }
          : {}),
        reminders: {
          useDefault: false,
          overrides: [
            { method: 'email', minutes: 48 * 60 },
            { method: 'popup', minutes: 120 },
          ],
        },
      },
    };
  }

  return null;
}

export function buildSafariCalendarCandidates(
  records: AgentWorkforceExecutionRecord[],
  bookingHistory: BookingHistoryEntry[] = [],
  currency: CurrencyCode = 'USD',
  timeZone = DEFAULT_SAFARI_TIMEZONE
): SafariCalendarCandidate[] {
  const candidates: SafariCalendarCandidate[] = [];
  const seenKeys = new Set<string>();

  for (const rec of records) {
    const candidate = buildCalendarCandidateFromRecord(rec, timeZone);
    if (!candidate || seenKeys.has(candidate.syncKey)) continue;
    seenKeys.add(candidate.syncKey);
    candidates.push(candidate);
  }

  for (const entry of bookingHistory) {
    const refKey = entry.referenceId.trim().toUpperCase();
    if (!refKey || seenKeys.has(refKey)) continue;
    const derivedRecord = buildCrmLeadFromBookingRecord({
      referenceId: entry.referenceId,
      packageId: entry.packageId,
      packageTitle: entry.packageTitle,
      travelDate: entry.travelDate,
      travelers: entry.travelers,
      totalUsd: entry.totalUsd,
      source: entry.source,
      currency,
    });
    const candidate = buildCalendarCandidateFromRecord(derivedRecord, timeZone);
    if (!candidate) continue;
    seenKeys.add(candidate.syncKey);
    candidates.push(candidate);
  }

  return candidates.sort((a, b) => a.dateStr.localeCompare(b.dateStr));
}

export function extractScheduledSyncKeys(
  events: GoogleCalendarEventItem[]
): Set<string> {
  const keys = new Set<string>();
  const syncRegex = /\[CradleSync:([^\]]+)\]/gi;
  const legacyRefRegex = /Booking Ref:\s*([A-Z0-9-]+)/gi;

  for (const ev of events) {
    const haystack = `${ev.description ?? ''}\n${ev.summary ?? ''}`;
    let match: RegExpExecArray | null;
    while ((match = syncRegex.exec(haystack)) !== null) {
      const clean = match[1].trim().toUpperCase();
      if (clean) keys.add(clean);
    }
    while ((match = legacyRefRegex.exec(haystack)) !== null) {
      const clean = match[1].trim().toUpperCase();
      if (clean) keys.add(clean);
    }
  }
  return keys;
}

export function filterPendingCalendarCandidates(
  candidates: SafariCalendarCandidate[],
  scheduledKeys: Set<string>
): SafariCalendarCandidate[] {
  const result: SafariCalendarCandidate[] = [];
  const batchSeen = new Set<string>();
  for (const candidate of candidates) {
    if (scheduledKeys.has(candidate.syncKey) || batchSeen.has(candidate.syncKey)) {
      continue;
    }
    batchSeen.add(candidate.syncKey);
    result.push(candidate);
  }
  return result;
}

async function parseCalendarResponse<T>(res: Response): Promise<T> {
  const payload = (await res.json().catch(() => null)) as
    | { error?: { message?: string } }
    | null;
  if (!res.ok) {
    const detail =
      payload?.error?.message ??
      `Google Calendar API request failed with HTTP ${res.status}.`;
    throw new GoogleWorkspaceApiError(detail, res.status);
  }
  return payload as T;
}

export async function listUserCalendars(
  accessToken: string
): Promise<GoogleCalendarListEntry[]> {
  const res = await fetch(
    'https://www.googleapis.com/calendar/v3/users/me/calendarList?minAccessRole=writer',
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  const data = await parseCalendarResponse<{ items?: GoogleCalendarListEntry[] }>(res);
  const items = Array.isArray(data.items) ? data.items : [];
  return items.sort((a, b) => Number(Boolean(b.primary)) - Number(Boolean(a.primary)));
}

export async function listCalendarEvents(
  accessToken: string,
  calendarId = 'primary',
  maxResults = 50
): Promise<GoogleCalendarEventItem[]> {
  const params = new URLSearchParams({
    singleEvents: 'true',
    orderBy: 'startTime',
    maxResults: String(maxResults),
    timeMin: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  });
  const res = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(
      calendarId
    )}/events?${params.toString()}`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  const data = await parseCalendarResponse<{ items?: GoogleCalendarEventItem[] }>(res);
  return Array.isArray(data.items) ? data.items : [];
}

export async function createSafariOperationsCalendar(
  accessToken: string,
  summary = 'Cradle & Trails Safari Dispatches'
): Promise<GoogleCalendarListEntry> {
  const res = await fetch('https://www.googleapis.com/calendar/v3/calendars', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      summary,
      timeZone: DEFAULT_SAFARI_TIMEZONE,
      description:
        '4x4 safari dispatches, guide rosters, and guest departures for Cradle and Trails Tours Ltd.',
    }),
  });
  return parseCalendarResponse<GoogleCalendarListEntry>(res);
}

export async function createGoogleCalendarEvent(
  accessToken: string,
  calendarId: string,
  event: GoogleCalendarEventInput
): Promise<GoogleCalendarEventItem> {
  const res = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(
      calendarId
    )}/events`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(event),
    }
  );
  return parseCalendarResponse<GoogleCalendarEventItem>(res);
}

export async function deleteGoogleCalendarEvent(
  accessToken: string,
  calendarId: string,
  eventId: string
): Promise<void> {
  const res = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(
      calendarId
    )}/events/${encodeURIComponent(eventId)}`,
    {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!res.ok && res.status !== 204) {
    await parseCalendarResponse<unknown>(res);
  }
}

export async function syncSafariEventsToGoogleCalendar(params: {
  accessToken: string;
  calendarId: string;
  candidates: SafariCalendarCandidate[];
}): Promise<SyncCalendarEventsResult> {
  const existingEvents = await listCalendarEvents(
    params.accessToken,
    params.calendarId,
    100
  );
  const existingKeys = extractScheduledSyncKeys(existingEvents);
  const pending = filterPendingCalendarCandidates(params.candidates, existingKeys);
  const skippedDuplicateCount = params.candidates.length - pending.length;

  const createdEvents: GoogleCalendarEventItem[] = [];
  for (const item of pending) {
    const created = await createGoogleCalendarEvent(
      params.accessToken,
      params.calendarId,
      item.event
    );
    createdEvents.push(created);
  }

  return {
    calendarId: params.calendarId,
    createdCount: createdEvents.length,
    skippedDuplicateCount,
    createdEvents,
  };
}
