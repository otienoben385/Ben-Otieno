import assert from 'node:assert/strict';
import test from 'node:test';
import { TOUR_PACKAGES } from '../data/tours';
import type { AgentWorkforceExecutionRecord } from '../server/safariAgentTypes';
import {
  CRM_SHEET_HEADERS,
  PACKAGE_CATALOG_SHEET_HEADERS,
  buildCrmRecordsFromSheetRows,
  buildDriveSpreadsheetsListUrl,
  buildSalesLeadDigestEmail,
  encodeGmailRawMessage,
  encodeSheetRange,
  exportNewBookingLeadsToGoogleSheet,
  extractExistingLeadRefs,
  filterNewBookingLeads,
  formatPackagesToSheetRows,
  formatRecordsToSheetRows,
  mergeBookingLeadsWithHistory,
  parseSheetRowsToSummary,
  resolvePreferredLeadsTab,
  sanitizeSpreadsheetIdInput,
} from './googleSheetsSync';

const SAMPLE_RECORD: AgentWorkforceExecutionRecord = {
  id: 'rec-1',
  role: 'booking-followup',
  agentName: 'Zuri',
  kind: 'crm_log',
  title: 'Amina Patel · Bush & Beach Combo',
  summary: '2 guests · 2026-12-20',
  channel: 'Website Desk',
  createdAt: '2026-11-27T08:00:00.000Z',
  crmRecord: {
    ref: 'CTT-901',
    guestName: 'Amina Patel',
    contact: '+254 712 345 678',
    email: 'amina@example.com',
    packageId: 'bush-beach-combo',
    packageTitle: 'Bush & Beach Combo',
    appsScriptPackageKey: 'Bush + Beach Combo - $1200',
    travelDate: '2026-12-20',
    travelers: 2,
    roomPreference: 'shared',
    totalUsd: 2400,
    depositUsd: 720,
    stage: 'quote_sent',
    departureCity: 'Mombasa',
    budgetLevel: 'mid-range',
    notes: 'Honeymoon window seats',
  },
};

test('sanitizeSpreadsheetIdInput extracts IDs from full Google Sheets URLs and raw IDs', () => {
  assert.equal(
    sanitizeSpreadsheetIdInput(
      'https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit#gid=0'
    ),
    '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms'
  );
  assert.equal(
    sanitizeSpreadsheetIdInput('  1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms  '),
    '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms'
  );
  assert.equal(sanitizeSpreadsheetIdInput(''), '');
});

test('encodeSheetRange wraps sheet tab titles and escapes single quotes', () => {
  assert.equal(
    encodeSheetRange('Cradle & Trails Leads', 'A1:Q200'),
    "'Cradle & Trails Leads'!A1:Q200"
  );
  assert.equal(
    encodeSheetRange("Ben's Safari Sheet", 'A1'),
    "'Ben''s Safari Sheet'!A1"
  );
});

test('buildDriveSpreadsheetsListUrl filters by spreadsheet mimeType and search terms safely', () => {
  const base = new URL(buildDriveSpreadsheetsListUrl());
  assert.ok(
    base.searchParams
      .get('q')
      ?.includes("mimeType='application/vnd.google-apps.spreadsheet'")
  );
  assert.ok(base.searchParams.get('q')?.includes('trashed=false'));

  const filtered = new URL(buildDriveSpreadsheetsListUrl("Cradle's Leads"));
  assert.ok(filtered.searchParams.get('q')?.includes("name contains 'Cradles Leads'"));
});

test('formatRecordsToSheetRows and formatPackagesToSheetRows map domain data cleanly', () => {
  const crmMatrix = formatRecordsToSheetRows([SAMPLE_RECORD], true);
  assert.equal(crmMatrix.length, 2);
  assert.deepEqual(crmMatrix[0], [...CRM_SHEET_HEADERS]);
  assert.equal(crmMatrix[1][0], 'CTT-901');
  assert.equal(crmMatrix[1][4], 'Amina Patel');
  assert.equal(crmMatrix[1][13], '2400');
  assert.equal(crmMatrix[1][14], '720');

  const pkgMatrix = formatPackagesToSheetRows(TOUR_PACKAGES, true);
  assert.equal(pkgMatrix.length, TOUR_PACKAGES.length + 1);
  assert.deepEqual(pkgMatrix[0], [...PACKAGE_CATALOG_SHEET_HEADERS]);
  assert.equal(pkgMatrix[1][0], TOUR_PACKAGES[0].id);
});

test('parseSheetRowsToSummary and buildCrmRecordsFromSheetRows normalize ragged Google Sheet matrices', () => {
  const parsed = parseSheetRowsToSummary([
    ['Ref', 'Guest Name', 'Phone / WhatsApp', 'Package', 'Travelers', 'Total USD'],
    ['CTT-777', 'David Ochieng', '+254799000111', 'Serengeti, Tanzania', '4'],
    ['', '', ''],
  ]);

  assert.equal(parsed.headers.length, 6);
  assert.equal(parsed.totalRows, 2);
  assert.equal(parsed.rows[0][5], '');

  const imported = buildCrmRecordsFromSheetRows(parsed.headers, parsed.rows);
  assert.equal(imported.length, 1);
  assert.equal(imported[0].crmRecord?.ref, 'CTT-777');
  assert.equal(imported[0].crmRecord?.guestName, 'David Ochieng');
  assert.equal(imported[0].crmRecord?.packageId, 'serengeti-tanzania');
  assert.equal(imported[0].crmRecord?.travelers, 4);
});

test('resolvePreferredLeadsTab, extractExistingLeadRefs, and filterNewBookingLeads deduplicate safely', () => {
  assert.equal(
    resolvePreferredLeadsTab([
      { sheetId: 1, title: 'Safari Packages' },
      { sheetId: 2, title: 'Cradle & Trails Leads' },
    ]),
    'Cradle & Trails Leads'
  );

  const table = parseSheetRowsToSummary([
    ['Ref', 'Guest Name', 'Package'],
    ['ctt-901', 'Amina Patel', 'Bush & Beach Combo'],
  ]);
  const existingRefs = extractExistingLeadRefs(table);
  assert.equal(existingRefs.has('CTT-901'), true);

  const secondLead: AgentWorkforceExecutionRecord = {
    ...SAMPLE_RECORD,
    id: 'rec-2',
    crmRecord: {
      ...SAMPLE_RECORD.crmRecord!,
      ref: 'CTT-902',
      guestName: 'Samuel Kamau',
    },
  };
  const opsDispatchOnly: AgentWorkforceExecutionRecord = {
    id: 'dispatch-1',
    role: 'ops-dispatch',
    agentName: 'Juma',
    kind: 'ops_dispatch',
    title: '4x4 Dispatch',
    summary: 'Pickup at MBA',
    channel: 'Calendar',
    createdAt: '2026-11-27T09:00:00.000Z',
  };

  const filtered = filterNewBookingLeads(
    [SAMPLE_RECORD, secondLead, secondLead, opsDispatchOnly],
    existingRefs
  );
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].crmRecord?.ref, 'CTT-902');
});

test('mergeBookingLeadsWithHistory converts unlogged website bookings into exportable CRM leads', () => {
  const merged = mergeBookingLeadsWithHistory(
    [SAMPLE_RECORD],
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
        referenceId: 'CTT-NEW-88',
        packageId: 'maasai-mara-safari',
        packageTitle: 'Maasai Mara Classic Safari',
        travelDate: '2027-01-15',
        travelers: 3,
        totalUsd: 3600,
        createdAtIso: '2026-11-27T10:00:00.000Z',
        source: 'checkout_modal',
      },
    ],
    'USD'
  );

  assert.equal(merged.length, 2);
  assert.equal(merged[0].crmRecord?.ref, 'CTT-NEW-88');
  assert.equal(merged[1].crmRecord?.ref, 'CTT-901');
});

test('exportNewBookingLeadsToGoogleSheet handles empty tabs, deduplication, and no-op skips', async () => {
  const originalFetch = globalThis.fetch;
  const secondLead: AgentWorkforceExecutionRecord = {
    ...SAMPLE_RECORD,
    id: 'rec-2',
    crmRecord: {
      ...SAMPLE_RECORD.crmRecord!,
      ref: 'CTT-902',
      guestName: 'Samuel Kamau',
    },
  };

  const capturedCalls: Array<{ url: string; method: string; body?: unknown }> = [];

  try {
    // Case 1: Empty sheet tab -> auto-resolves tab via metadata, writes headers + 2 leads
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method ?? 'GET';
      const body = init?.body ? JSON.parse(String(init.body)) : undefined;
      capturedCalls.push({ url, method, body });

      if (url.includes('/values/') && method === 'GET') {
        return new Response(JSON.stringify({}), { status: 200 });
      }
      if (url.includes(':append') && method === 'POST') {
        return new Response(
          JSON.stringify({ updates: { updatedRows: 3 } }),
          { status: 200 }
        );
      }
      return new Response(
        JSON.stringify({
          spreadsheetId: 'sheet-abc',
          properties: { title: 'Sales Leads' },
          sheets: [
            { properties: { sheetId: 1, title: 'Overview' } },
            { properties: { sheetId: 2, title: 'Cradle & Trails Leads' } },
          ],
        }),
        { status: 200 }
      );
    }) as typeof fetch;

    const emptyTabResult = await exportNewBookingLeadsToGoogleSheet({
      accessToken: 'tok-123',
      spreadsheetId: 'https://docs.google.com/spreadsheets/d/sheet-abc/edit',
      records: [SAMPLE_RECORD, secondLead],
    });

    assert.equal(emptyTabResult.tabTitle, 'Cradle & Trails Leads');
    assert.equal(emptyTabResult.exportedCount, 2);
    assert.equal(emptyTabResult.wroteHeaderRow, true);
    const appendCall = capturedCalls.find((c) => c.method === 'POST');
    assert.ok(appendCall);
    const postedValues = (appendCall.body as { values: string[][] }).values;
    assert.equal(postedValues.length, 3);
    assert.deepEqual(postedValues[0], [...CRM_SHEET_HEADERS]);

    // Case 2: Sheet already has CTT-901 -> only appends CTT-902 without header
    capturedCalls.length = 0;
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method ?? 'GET';
      const body = init?.body ? JSON.parse(String(init.body)) : undefined;
      capturedCalls.push({ url, method, body });

      if (url.includes('/values/') && method === 'GET') {
        return new Response(
          JSON.stringify({
            values: [
              ['Ref', 'Guest Name'],
              ['CTT-901', 'Amina Patel'],
            ],
          }),
          { status: 200 }
        );
      }
      return new Response(
        JSON.stringify({ updates: { updatedRows: 1 } }),
        { status: 200 }
      );
    }) as typeof fetch;

    const dedupedResult = await exportNewBookingLeadsToGoogleSheet({
      accessToken: 'tok-123',
      spreadsheetId: 'sheet-abc',
      tabTitle: 'Cradle & Trails Leads',
      records: [SAMPLE_RECORD, secondLead],
    });

    assert.equal(dedupedResult.exportedCount, 1);
    assert.equal(dedupedResult.skippedDuplicateCount, 1);
    assert.deepEqual(dedupedResult.exportedRefs, ['CTT-902']);
    assert.equal(dedupedResult.wroteHeaderRow, false);

    // Case 3: Sheet already has both refs -> zero POST requests
    capturedCalls.length = 0;
    globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
      const method = init?.method ?? 'GET';
      capturedCalls.push({ url: String(_input), method });
      return new Response(
        JSON.stringify({
          values: [
            ['Ref', 'Guest Name'],
            ['CTT-901', 'Amina Patel'],
            ['CTT-902', 'Samuel Kamau'],
          ],
        }),
        { status: 200 }
      );
    }) as typeof fetch;

    const noopResult = await exportNewBookingLeadsToGoogleSheet({
      accessToken: 'tok-123',
      spreadsheetId: 'sheet-abc',
      tabTitle: 'Cradle & Trails Leads',
      records: [SAMPLE_RECORD, secondLead],
    });
    assert.equal(noopResult.exportedCount, 0);
    assert.equal(noopResult.skippedDuplicateCount, 2);
    assert.equal(
      capturedCalls.some((c) => c.method === 'POST'),
      false
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('buildSalesLeadDigestEmail and encodeGmailRawMessage produce valid URL-safe base64 MIME payloads', () => {
  const digest = buildSalesLeadDigestEmail({
    leads: [SAMPLE_RECORD],
    spreadsheetTitle: 'Cradle CRM',
    spreadsheetUrl: 'https://docs.google.com/spreadsheets/d/sheet-abc',
  });
  assert.ok(digest.subject.includes('1 New Booking Lead'));
  assert.ok(digest.body.includes('CTT-901'));
  assert.ok(digest.body.includes('Amina Patel'));

  const encoded = encodeGmailRawMessage({
    toEmail: 'sales@cradleandtrailstours.com',
    subject: digest.subject,
    body: digest.body,
  });
  assert.equal(/[+/=]/.test(encoded), false);
  const decoded = Buffer.from(encoded, 'base64url').toString('utf8');
  assert.ok(decoded.includes('To: sales@cradleandtrailstours.com'));
  assert.ok(decoded.includes('Amina Patel'));
});

