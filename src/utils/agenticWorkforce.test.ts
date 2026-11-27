import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AGENT_WORKFORCE_ROSTER,
  OFFICIAL_AGENT_SYSTEM_PROMPT,
  buildAgentKnowledgeBaseDocument,
  buildCrmLeadFromBookingRecord,
  buildDispatchBriefText,
  buildDispatchFromCrmLead,
  buildOwnerLeadAlertLinks,
  buildWorkforceCrmCsv,
  buildWorkforceIcsContent,
  buildWorkforceQuickCrmLead,
  buildWorkforceQuickDispatch,
  computeWorkforceMetrics,
  filterWorkforceRecords,
  getAgentNameForRole,
  removeWorkforceRecord,
  resolveAgentWorkforceRole,
  sanitizeWorkforceLog,
  updateDispatchRecordStatus,
  updateWorkforceRecordStage,
  upsertWorkforceRecords,
} from './agenticWorkforce';

test('AGENT_WORKFORCE_ROSTER covers all 4 specialized roles and defaults safely', () => {
  assert.equal(AGENT_WORKFORCE_ROSTER.length, 4);
  assert.equal(resolveAgentWorkforceRole('ops-dispatch'), 'ops-dispatch');
  assert.equal(resolveAgentWorkforceRole('unknown-role'), 'inquiry-quote');
  assert.equal(getAgentNameForRole('booking-followup'), 'Zuri');
  assert.equal(getAgentNameForRole('ops-dispatch'), 'Juma');
  assert.equal(getAgentNameForRole('marketing-content'), 'Amani');
});

test('buildWorkforceQuickCrmLead calculates promo totals, 30% deposit, departure city, budget level, and WhatsApp follow-up copy', () => {
  const rec = buildWorkforceQuickCrmLead({
    guestName: 'Sarah Jenkins',
    contact: '+44 7700 900123',
    email: 'sarah@example.com',
    packageId: 'bush-beach-combo',
    travelers: 2,
    roomPreference: 'private',
    travelDate: '2026-12-20',
    currency: 'USD',
    departureCity: 'Nairobi JKIA',
    budgetLevel: 'luxury',
    arrivalFlight: 'KQ101 JKIA 06:30',
    promoCode: 'CRADLE10',
  });

  // Base 2*1200=2400 + Private 2*250=500 => 2900 * 0.9 = 2610; deposit 30% = 783
  assert.equal(rec.crmRecord?.totalUsd, 2610);
  assert.equal(rec.crmRecord?.depositUsd, 783);
  assert.equal(rec.crmRecord?.departureCity, 'Nairobi JKIA');
  assert.equal(rec.crmRecord?.budgetLevel, 'luxury');
  assert.equal(rec.crmRecord?.appsScriptPackageKey, 'Bush + Beach Combo - $1200');
  assert.ok(rec.whatsappText?.includes('Sarah Jenkins'));
  assert.ok(rec.whatsappText?.includes('Nairobi JKIA'));
  assert.ok(rec.whatsappText?.includes('783'));

  const alerts = buildOwnerLeadAlertLinks(rec);
  assert.ok(alerts.mailtoUrl.startsWith('mailto:cradleandtrailstours@gmail.com'));
  assert.ok(alerts.mailtoUrl.includes('Nairobi%20JKIA'));
  assert.ok(alerts.whatsappUrl.startsWith('https://wa.me/254799558380'));
});

test('OFFICIAL_AGENT_SYSTEM_PROMPT and buildAgentKnowledgeBaseDocument stay grounded in verified catalog & rules', () => {
  assert.ok(OFFICIAL_AGENT_SYSTEM_PROMPT.includes('Maasai Mara, Amboseli, Nakuru'));
  assert.ok(OFFICIAL_AGENT_SYSTEM_PROMPT.includes('Kilimanjaro treks'));
  assert.ok(OFFICIAL_AGENT_SYSTEM_PROMPT.includes('Zanzibar beach packages'));
  assert.ok(OFFICIAL_AGENT_SYSTEM_PROMPT.includes('departure city'));
  assert.ok(OFFICIAL_AGENT_SYSTEM_PROMPT.includes('budget level (budget, mid-range, luxury)'));

  const kb = buildAgentKnowledgeBaseDocument();
  assert.ok(kb.includes('cradleandtrailstours@gmail.com'));
  assert.ok(kb.includes('$350 USD / KES 45,000'));
  assert.ok(kb.includes('Wasini Island'));
  assert.ok(kb.includes('Zanzibar 4-Day'));
  assert.ok(kb.includes('30% deposit'));
});

test('buildWorkforceQuickDispatch and buildWorkforceIcsContent generate valid RFC-5545 calendar events', () => {
  const dispatch = buildWorkforceQuickDispatch({
    packageId: 'kenya-tanzania-combo',
    travelDate: '2026-12-22',
    travelers: 4,
    pickupLocation: 'Nairobi JKIA, Terminal 1A',
    pickupTime: '07:15',
    driverName: 'Hassan Mwangi',
    guestName: 'Patel Family',
    vehicleType: '4x4 Safari Land Cruiser (Pop-Up Roof)',
    flightRef: 'KQ101',
    dispatchStatus: 'en_route',
  });

  assert.equal(dispatch.kind, 'ops_dispatch');
  assert.equal(dispatch.icsDispatch?.dispatchStatus, 'en_route');
  assert.equal(dispatch.icsDispatch?.flightRef, 'KQ101');
  assert.ok(dispatch.icsDispatch);

  const ics = buildWorkforceIcsContent(dispatch.icsDispatch);
  assert.ok(ics.includes('BEGIN:VCALENDAR'));
  assert.ok(ics.includes('BEGIN:VEVENT'));
  assert.ok(ics.includes('DTSTART:20261222T071500'));
  assert.ok(ics.includes('LOCATION:Nairobi JKIA\\, Terminal 1A'));
  assert.ok(ics.includes('Assigned Driver/Guide: Hassan Mwangi'));
  assert.ok(ics.includes('Flight / Train: KQ101'));
  assert.ok(ics.includes('END:VCALENDAR'));
});

test('buildWorkforceCrmCsv exports Google Sheets CSV and sanitizeWorkforceLog drops malformed entries', () => {
  const lead = buildWorkforceQuickCrmLead({
    guestName: 'Elena, Meyer',
    contact: '+49 170 4421',
    email: 'elena@example.com',
    packageId: 'serengeti-tanzania',
    travelers: 2,
    roomPreference: 'shared',
    travelDate: '2026-12-20',
    currency: 'USD',
    departureCity: 'Mombasa SGR',
    budgetLevel: 'mid-range',
  });

  const csv = buildWorkforceCrmCsv([lead]);
  assert.ok(csv.startsWith('Ref,CreatedAt,Agent,Role,Stage,GuestName'));
  assert.ok(csv.includes('DepartureCity,BudgetLevel'));
  assert.ok(csv.includes('DispatchStatus,PickupLocation'));
  assert.ok(csv.includes('"Elena, Meyer"'));
  assert.ok(csv.includes('Mombasa SGR'));
  assert.ok(csv.includes('Serengeti Tanzania - $950'));

  const sanitized = sanitizeWorkforceLog([
    lead,
    null,
    { id: 'broken-only-id' },
    { id: 'ok-1', role: 'invalid', title: 'Custom Event', summary: 'Done' },
  ]);
  assert.equal(sanitized.length, 2);
  assert.equal(sanitized[1].role, 'inquiry-quote');
  assert.equal(sanitized[1].agentName, 'Mara');
});

test('CRM & Dispatch Logger computes KPIs, filters, transitions stage/status, converts leads to dispatches, and logs bookings', () => {
  const lead = buildWorkforceQuickCrmLead({
    guestName: 'Amina Hassan',
    contact: '+254 722 001122',
    email: 'amina@example.com',
    packageId: 'bush-beach-combo',
    travelers: 2,
    roomPreference: 'shared',
    travelDate: '2026-12-21',
    currency: 'USD',
    departureCity: 'Mombasa SGR',
    budgetLevel: 'mid-range',
    stage: 'quote_sent',
  });

  const bookingLead = buildCrmLeadFromBookingRecord({
    referenceId: 'CT-SER-1001',
    packageId: 'serengeti-tanzania',
    packageTitle: 'Serengeti Tanzania',
    travelDate: '2026-12-24',
    travelers: 4,
    totalUsd: 3800,
    guestName: 'Peter Omondi',
    contact: '+254 711 223344',
    email: 'peter@example.com',
    source: 'booking_form',
    currency: 'USD',
  });
  assert.equal(bookingLead.crmRecord?.stage, 'deposit_pending');
  assert.equal(bookingLead.crmRecord?.depositUsd, 1140);

  const convertedDispatch = buildDispatchFromCrmLead(lead, {
    flightRef: 'SGR 08:00',
    pickupTime: '08:15',
  });
  assert.equal(convertedDispatch.kind, 'ops_dispatch');
  assert.equal(convertedDispatch.icsDispatch?.sourceLeadRef, lead.crmRecord?.ref);
  assert.equal(convertedDispatch.icsDispatch?.guestName, 'Amina Hassan');

  let list = upsertWorkforceRecords([], [lead, bookingLead, convertedDispatch]);
  assert.equal(list.length, 3);

  const metrics = computeWorkforceMetrics(list);
  assert.equal(metrics.crmCount, 2);
  assert.equal(metrics.dispatchCount, 1);
  // 2400 + 3800 = 6200
  assert.equal(metrics.pipelineUsd, 6200);
  // 720 + 1140 = 1860
  assert.equal(metrics.depositExpectedUsd, 1860);

  const crmOnly = filterWorkforceRecords(list, {
    category: 'crm',
    stage: 'deposit_pending',
    query: 'omondi',
  });
  assert.equal(crmOnly.length, 1);
  assert.equal(crmOnly[0].crmRecord?.ref, 'CT-SER-1001');

  const dispatchSearch = filterWorkforceRecords(list, {
    category: 'dispatch',
    stage: 'all',
    query: 'sgr 08:00',
  });
  assert.equal(dispatchSearch.length, 1);

  list = updateWorkforceRecordStage(list, lead.id, 'confirmed_dispatch');
  assert.equal(
    list.find((r) => r.id === lead.id)?.crmRecord?.stage,
    'confirmed_dispatch'
  );

  list = updateDispatchRecordStatus(list, convertedDispatch.id, 'picked_up', {
    driverOrGuide: 'Hassan Mwangi',
  });
  const updatedDispatch = list.find((r) => r.id === convertedDispatch.id);
  assert.equal(updatedDispatch?.icsDispatch?.dispatchStatus, 'picked_up');
  assert.ok(buildDispatchBriefText(updatedDispatch!).includes('PICKED_UP'));
  assert.ok(buildDispatchBriefText(updatedDispatch!).includes('Hassan Mwangi'));

  list = removeWorkforceRecord(list, bookingLead.id);
  assert.equal(list.length, 2);
});

