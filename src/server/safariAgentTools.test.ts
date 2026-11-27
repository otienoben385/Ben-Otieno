import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSafariAgentSystemInstruction,
  executeAgentToolCall,
  validateAgentChatRequest,
} from './safariAgentTools.ts';
import type {
  AgentClientContext,
  AgentUiAction,
  AgentWorkforceExecutionRecord,
} from './safariAgentTypes.ts';

const SAMPLE_CONTEXT: AgentClientContext = {
  currency: 'USD',
  language: 'en',
  travelers: 2,
  travelDate: '2026-12-20',
  promoCode: 'CRADLE10',
  savedPackageIds: ['bush-beach-combo'],
  selectedAddOnIds: ['kenya-balloon-mara'],
  agentRole: 'inquiry-quote',
};

test('validateAgentChatRequest rejects invalid payloads and normalizes valid requests + agentRole', () => {
  assert.equal(validateAgentChatRequest(null).valid, false);
  assert.equal(validateAgentChatRequest({ messages: [] }).valid, false);
  assert.equal(
    validateAgentChatRequest({
      messages: [{ role: 'assistant', text: 'Hi' }],
    }).valid,
    false
  );

  const ok = validateAgentChatRequest({
    messages: [{ role: 'user', text: '  Plan 6 days Maasai Mara & Diani  ' }],
    context: {
      currency: 'kes',
      language: 'sw',
      travelers: 99,
      travelDate: '2026-12-24',
      agentRole: 'ops-dispatch',
    },
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.messages[0].text, 'Plan 6 days Maasai Mara & Diani');
  assert.equal(ok.context.currency, 'KES');
  assert.equal(ok.context.language, 'sw');
  assert.equal(ok.context.travelers, 20);
  assert.equal(ok.context.travelDate, '2026-12-24');
  assert.equal(ok.context.agentRole, 'ops-dispatch');
});

test('executeAgentToolCall searches packages, calculates multi-currency quotes, and queues validated UI actions', () => {
  const collectedActions: AgentUiAction[] = [];

  const searchRes = executeAgentToolCall(
    'search_safari_packages',
    { category: 'Coast & Beach', currency: 'USD' },
    SAMPLE_CONTEXT,
    collectedActions
  );
  assert.ok(Number(searchRes.count) >= 1);

  const quoteRes = executeAgentToolCall(
    'calculate_trip_quote',
    {
      packageId: 'bush-beach-combo',
      travelers: 2,
      roomPreference: 'private',
      promoCode: 'CRADLE10',
      addOnIds: ['kenya-balloon-mara'],
      currency: 'USD',
    },
    SAMPLE_CONTEXT,
    collectedActions
  );
  // Base 2*1200=2400 + Private 2*250=500 => 2900; CRADLE10 -10% (290) => 2610
  // Add-on kenya-balloon-mara avg 515*2=1030 => estimatedTotalUsd = 3640
  assert.equal(quoteRes.promoApplied, true);
  assert.equal(quoteRes.estimatedTotalUsd, 3640);
  assert.equal(quoteRes.deposit30Formatted, '$1,092');

  const circuitRes = executeAgentToolCall(
    'get_cross_border_circuits',
    { focus: 'primate-extension' },
    SAMPLE_CONTEXT,
    collectedActions
  );
  assert.ok(Array.isArray(circuitRes.circuits) && circuitRes.circuits.length === 2);

  const reqRes = executeAgentToolCall(
    'check_departure_and_requirements',
    { travelDate: '2026-12-24', scope: 'cross-border' },
    SAMPLE_CONTEXT,
    collectedActions
  );
  assert.equal(reqRes.dateStatus, 'booked');

  executeAgentToolCall(
    'recommend_ui_actions',
    {
      packageId: 'bush-beach-combo',
      travelers: 2,
      roomPreference: 'private',
      travelDate: '2026-12-20',
      actionTypes: ['prefill_booking', 'open_brochure'],
    },
    SAMPLE_CONTEXT,
    collectedActions
  );
  assert.equal(collectedActions.length, 2);
  assert.equal(collectedActions[0].packageId, 'bush-beach-combo');
  assert.equal(collectedActions[0].type, 'prefill_booking');
  assert.equal(collectedActions[1].type, 'open_brochure');

  const sysPrompt = buildSafariAgentSystemInstruction(SAMPLE_CONTEXT);
  assert.ok(sysPrompt.includes('Cradle and Trails Tours'));
  assert.ok(sysPrompt.includes('cradleandtrailstours@gmail.com'));
  assert.ok(sysPrompt.includes('departure city'));
  assert.ok(sysPrompt.includes('budget level (budget, mid-range, luxury)'));
  assert.ok(sysPrompt.includes('Kilimanjaro treks'));
  assert.ok(sysPrompt.includes('Zanzibar beach packages'));
  assert.ok(sysPrompt.includes('DO NOT make up prices'));
});

test('executeAgentToolCall runs Lead Follow-Up, Operations Dispatch, Marketing Campaign & CRM Sheet tools', () => {
  const actions: AgentUiAction[] = [];
  const executions: AgentWorkforceExecutionRecord[] = [];

  const followupRes = executeAgentToolCall(
    'create_lead_followup_plan',
    {
      guestName: 'Elena Meyer',
      contact: '+49 170 4421',
      email: 'elena@example.com',
      packageId: 'bush-beach-combo',
      travelers: 2,
      roomPreference: 'shared',
      travelDate: '2026-12-20',
      applyPromo: true,
    },
    { ...SAMPLE_CONTEXT, agentRole: 'booking-followup' },
    actions,
    executions
  );
  assert.equal(followupRes.totalFormatted, '$2,160');
  assert.equal(followupRes.deposit30Formatted, '$648');
  assert.equal(executions.length, 1);
  assert.equal(executions[0].kind, 'lead_followup');

  const dispatchRes = executeAgentToolCall(
    'dispatch_operations_brief',
    {
      packageId: 'kenya-tanzania-combo',
      travelDate: '2026-12-22',
      travelers: 4,
      pickupLocation: 'Nairobi JKIA',
      pickupTime: '07:00',
      driverName: 'Hassan Mwangi',
    },
    { ...SAMPLE_CONTEXT, agentRole: 'ops-dispatch' },
    actions,
    executions
  );
  assert.equal(dispatchRes.isCrossBorder, true);
  assert.equal(executions.length, 2);
  assert.equal(executions[1].kind, 'ops_dispatch');
  assert.ok(actions.some((a) => a.type === 'export_ics_dispatch'));

  const campaignRes = executeAgentToolCall(
    'draft_marketing_campaign',
    {
      channel: 'google_business',
      packageId: 'christmas-package',
      seasonalAngle: 'Festive Coastal & Wildlife Week',
      includePromoCode: true,
    },
    { ...SAMPLE_CONTEXT, agentRole: 'marketing-content' },
    actions,
    executions
  );
  assert.ok(String(campaignRes.draftText).includes('CRADLE10'));
  assert.equal(executions.length, 3);
  assert.equal(executions[2].kind, 'marketing_draft');

  const crmRes = executeAgentToolCall(
    'log_crm_sheet_record',
    {
      guestName: 'David Kamau',
      contact: '+254 712 889900',
      packageId: 'serengeti-tanzania',
      travelers: 4,
    },
    { ...SAMPLE_CONTEXT, agentRole: 'booking-followup' },
    actions,
    executions
  );
  assert.equal(crmRes.logged, true);
  assert.equal(crmRes.appsScriptPackageKey, 'Serengeti Tanzania - $950');
  assert.equal(executions.length, 4);

  const opsPrompt = buildSafariAgentSystemInstruction({
    ...SAMPLE_CONTEXT,
    agentRole: 'ops-dispatch',
  });
  assert.ok(opsPrompt.includes('You are Juma'));
});
