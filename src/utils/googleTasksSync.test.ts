import assert from 'node:assert/strict';
import test from 'node:test';
import type { AgentWorkforceExecutionRecord } from '../server/safariAgentTypes';
import {
  buildSafariTaskCandidates,
  buildTaskCandidateFromRecord,
  extractSyncedTaskKeys,
  filterPendingTaskCandidates,
  syncSafariFollowUpTasks,
} from './googleTasksSync';

const LEAD_RECORD: AgentWorkforceExecutionRecord = {
  id: 'lead-1',
  role: 'booking-followup',
  agentName: 'Zuri',
  kind: 'crm_log',
  title: 'Amina Patel · Bush & Beach Combo',
  summary: '2 guests · 2026-12-20',
  channel: 'Website',
  createdAt: '2026-11-27T08:00:00.000Z',
  crmRecord: {
    ref: 'CTT-901',
    guestName: 'Amina Patel',
    contact: '+254712345678',
    email: 'amina@example.com',
    packageId: 'bush-beach-combo',
    packageTitle: 'Bush & Beach Combo',
    appsScriptPackageKey: 'Bush + Beach Combo - $1200',
    travelDate: '2026-12-20',
    travelers: 2,
    roomPreference: 'shared',
    totalUsd: 2400,
    depositUsd: 720,
    stage: 'deposit_pending',
    departureCity: 'Mombasa',
    budgetLevel: 'mid-range',
    notes: 'Collect flight details',
  },
};

const DISPATCH_RECORD: AgentWorkforceExecutionRecord = {
  id: 'dispatch-2',
  role: 'ops-dispatch',
  agentName: 'Juma',
  kind: 'ops_dispatch',
  title: '4x4 Dispatch · Maasai Mara',
  summary: '07:30 JKIA pickup',
  channel: 'Calendar',
  createdAt: '2026-11-27T09:00:00.000Z',
  icsDispatch: {
    title: 'Maasai Mara Classic Safari',
    dateStr: '2027-01-08',
    pickupTime: '07:30',
    location: 'Nairobi JKIA',
    driverOrGuide: 'Joseph Mwangi',
    description: '15 kg soft duffel check',
    guestName: 'Samuel Kamau',
    travelers: 3,
    packageId: 'maasai-mara-safari',
    sourceLeadRef: 'CTT-902',
    dispatchStatus: 'scheduled',
  },
};

test('buildTaskCandidateFromRecord formats Google Tasks payloads with CradleTask tags and RFC3339 due dates', () => {
  const leadTask = buildTaskCandidateFromRecord(LEAD_RECORD);
  assert.ok(leadTask);
  assert.equal(leadTask.syncKey, 'CTT-901');
  assert.ok(leadTask.task.title.includes('Confirm 30% Deposit'));
  assert.equal(leadTask.task.due, '2026-12-20T00:00:00.000Z');
  assert.ok(leadTask.task.notes.includes('[CradleTask:CTT-901]'));

  const dispatchTask = buildTaskCandidateFromRecord(DISPATCH_RECORD);
  assert.ok(dispatchTask);
  assert.equal(dispatchTask.syncKey, 'CTT-902');
  assert.ok(dispatchTask.task.title.includes('4x4 Dispatch Prep'));
});

test('buildSafariTaskCandidates merges execution records and bookingHistory without duplicating refs', () => {
  const candidates = buildSafariTaskCandidates(
    [LEAD_RECORD, DISPATCH_RECORD],
    [
      {
        referenceId: 'CTT-901',
        packageId: 'bush-beach-combo',
        packageTitle: 'Bush & Beach Combo',
        travelDate: '2026-12-20',
        travelers: 2,
        totalUsd: 2400,
        createdAtIso: '2026-11-27T08:00:00.000Z',
        source: 'booking_form',
      },
      {
        referenceId: 'CTT-HIST-77',
        packageId: 'diani-beach-escape',
        packageTitle: 'Diani Beach Escape',
        travelDate: '2027-02-14',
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
    ['CTT-901', 'CTT-902', 'CTT-HIST-77']
  );
});

test('extractSyncedTaskKeys and syncSafariFollowUpTasks deduplicate existing tasks cleanly', async () => {
  const syncedKeys = extractSyncedTaskKeys([
    {
      id: 't1',
      title: 'Follow up',
      notes: 'Booking details\n[CradleTask:CTT-901]',
      status: 'needsAction',
    },
  ]);
  assert.equal(syncedKeys.has('CTT-901'), true);

  const candidates = buildSafariTaskCandidates([LEAD_RECORD, DISPATCH_RECORD], [], 'USD');
  const pending = filterPendingTaskCandidates(candidates, syncedKeys);
  assert.equal(pending.length, 1);
  assert.equal(pending[0].syncKey, 'CTT-902');

  const originalFetch = globalThis.fetch;
  const createdTitles: string[] = [];

  try {
    globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
      const method = init?.method ?? 'GET';
      if (method === 'GET') {
        return new Response(
          JSON.stringify({
            items: [
              {
                id: 't1',
                title: 'Confirm 30% Deposit: Amina Patel',
                notes: '[CradleTask:CTT-901]',
                status: 'needsAction',
              },
            ],
          }),
          { status: 200 }
        );
      }
      const body = JSON.parse(String(init?.body ?? '{}')) as { title?: string };
      createdTitles.push(body.title ?? '');
      return new Response(
        JSON.stringify({ id: 't2', title: body.title, status: 'needsAction' }),
        { status: 200 }
      );
    }) as typeof fetch;

    const result = await syncSafariFollowUpTasks({
      accessToken: 'tok-tasks',
      taskListId: '@default',
      candidates,
    });

    assert.equal(result.createdCount, 1);
    assert.equal(result.skippedDuplicateCount, 1);
    assert.equal(createdTitles.length, 1);
    assert.ok(createdTitles[0].includes('4x4 Dispatch Prep'));
  } finally {
    globalThis.fetch = originalFetch;
  }
});
