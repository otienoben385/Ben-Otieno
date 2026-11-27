import assert from 'node:assert/strict';
import test from 'node:test';
import type { AgentWorkforceExecutionRecord } from '../server/safariAgentTypes';
import {
  buildCalendarCandidateFromRecord,
  buildSafariCalendarCandidates,
  extractScheduledSyncKeys,
  filterPendingCalendarCandidates,
  syncSafariEventsToGoogleCalendar,
} from './googleCalendarSync';

const DISPATCH_RECORD: AgentWorkforceExecutionRecord = {
  id: 'dispatch-1',
  role: 'ops-dispatch',
  agentName: 'Juma',
  kind: 'ops_dispatch',
  title: '4x4 Dispatch · Maasai Mara Safari',
  summary: 'Pickup 07:30 EAT at JKIA',
  channel: 'Calendar',
  createdAt: '2026-11-27T08:00:00.000Z',
  icsDispatch: {
    title: 'Safari Dispatch: Maasai Mara Classic Safari (Patel Party)',
    dateStr: '2026-12-20',
    pickupTime: '07:30',
    location: 'Nairobi JKIA Terminal 1A',
    driverOrGuide: 'Joseph Mwangi (KPSGA Gold)',
    description: '4 guests · 4x4 Land Cruiser · Flight KQ101',
    guestName: 'Amina Patel',
    travelers: 4,
    packageId: 'maasai-mara-safari',
    vehicleType: '4x4 Safari Land Cruiser',
    flightRef: 'KQ101',
    dispatchStatus: 'scheduled',
    sourceLeadRef: 'CTT-901',
  },
};

const CRM_BOOKING_RECORD: AgentWorkforceExecutionRecord = {
  id: 'booking-2',
  role: 'booking-followup',
  agentName: 'Zuri',
  kind: 'crm_log',
  title: 'Samuel Kamau · Serengeti Safari',
  summary: '2 guests · 2027-01-12',
  channel: 'Booking Form',
  createdAt: '2026-11-27T09:00:00.000Z',
  crmRecord: {
    ref: 'CTT-902',
    guestName: 'Samuel Kamau',
    contact: '+254712000999',
    email: 'samuel@example.com',
    packageId: 'serengeti-tanzania',
    packageTitle: 'Serengeti, Tanzania',
    appsScriptPackageKey: 'Serengeti - $1500',
    travelDate: '2027-01-12',
    travelers: 2,
    roomPreference: 'private',
    totalUsd: 3300,
    depositUsd: 990,
    stage: 'deposit_pending',
    departureCity: 'Mombasa',
    budgetLevel: 'luxury',
    notes: 'Vegetarian meals requested',
  },
};

test('buildCalendarCandidateFromRecord builds East Africa Time event payloads for dispatches and CRM bookings', () => {
  const dispatchCandidate = buildCalendarCandidateFromRecord(DISPATCH_RECORD);
  assert.ok(dispatchCandidate);
  assert.equal(dispatchCandidate.syncKey, 'CTT-901');
  assert.equal(dispatchCandidate.event.start.dateTime, '2026-12-20T07:30:00+03:00');
  assert.equal(dispatchCandidate.event.end.dateTime, '2026-12-20T09:30:00+03:00');
  assert.equal(dispatchCandidate.event.start.timeZone, 'Africa/Nairobi');
  assert.ok(dispatchCandidate.event.description.includes('[CradleSync:CTT-901]'));
  assert.ok(dispatchCandidate.event.description.includes('KQ101'));

  const crmCandidate = buildCalendarCandidateFromRecord(CRM_BOOKING_RECORD);
  assert.ok(crmCandidate);
  assert.equal(crmCandidate.syncKey, 'CTT-902');
  assert.equal(crmCandidate.event.attendees?.[0]?.email, 'samuel@example.com');
  assert.ok(crmCandidate.event.summary.includes('Samuel Kamau'));
});

test('buildSafariCalendarCandidates merges execution records and bookingHistory without duplicating refs', () => {
  const candidates = buildSafariCalendarCandidates(
    [DISPATCH_RECORD, CRM_BOOKING_RECORD],
    [
      {
        referenceId: 'CTT-901',
        packageId: 'maasai-mara-safari',
        packageTitle: 'Maasai Mara Classic Safari',
        travelDate: '2026-12-20',
        travelers: 4,
        totalUsd: 4800,
        createdAtIso: '2026-11-27T08:00:00.000Z',
        source: 'booking_form',
      },
      {
        referenceId: 'CTT-HIST-55',
        packageId: 'diani-beach-escape',
        packageTitle: 'Diani Beach Escape',
        travelDate: '2027-02-05',
        travelers: 2,
        totalUsd: 1600,
        createdAtIso: '2026-11-27T10:00:00.000Z',
        source: 'checkout_modal',
      },
    ],
    'USD'
  );

  assert.equal(candidates.length, 3);
  assert.deepEqual(
    candidates.map((c) => c.syncKey),
    ['CTT-901', 'CTT-902', 'CTT-HIST-55']
  );
});

test('extractScheduledSyncKeys and syncSafariEventsToGoogleCalendar skip already scheduled events', async () => {
  const scheduled = extractScheduledSyncKeys([
    {
      id: 'ev-existing',
      summary: 'Safari Dispatch',
      description: 'Notes...\n[CradleSync:CTT-901]',
    },
  ]);
  assert.equal(scheduled.has('CTT-901'), true);

  const candidates = buildSafariCalendarCandidates([DISPATCH_RECORD, CRM_BOOKING_RECORD], [], 'USD');
  const pending = filterPendingCalendarCandidates(candidates, scheduled);
  assert.equal(pending.length, 1);
  assert.equal(pending[0].syncKey, 'CTT-902');

  const originalFetch = globalThis.fetch;
  const postedSummaries: string[] = [];

  try {
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method ?? 'GET';
      if (method === 'GET' && url.includes('/events')) {
        return new Response(
          JSON.stringify({
            items: [
              {
                id: 'ev-existing',
                summary: 'Existing',
                description: '[CradleSync:CTT-901]',
              },
            ],
          }),
          { status: 200 }
        );
      }
      if (method === 'POST' && url.includes('/events')) {
        const body = JSON.parse(String(init?.body ?? '{}')) as { summary?: string };
        postedSummaries.push(body.summary ?? '');
        return new Response(
          JSON.stringify({ id: 'ev-new-1', summary: body.summary }),
          { status: 200 }
        );
      }
      return new Response(JSON.stringify({}), { status: 404 });
    }) as typeof fetch;

    const result = await syncSafariEventsToGoogleCalendar({
      accessToken: 'tok-cal',
      calendarId: 'primary',
      candidates,
    });

    assert.equal(result.createdCount, 1);
    assert.equal(result.skippedDuplicateCount, 1);
    assert.equal(postedSummaries.length, 1);
    assert.ok(postedSummaries[0].includes('Samuel Kamau'));
  } finally {
    globalThis.fetch = originalFetch;
  }
});
