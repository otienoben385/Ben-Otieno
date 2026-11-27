import assert from 'node:assert/strict';
import test from 'node:test';
import type { AgentWorkforceExecutionRecord } from '../server/safariAgentTypes';
import {
  sanitizeBookingLeadForBlueprint,
  sanitizeFirestoreDocId,
  sanitizeUserProfileForBlueprint,
} from './firestoreBookingSync';

test('sanitizeFirestoreDocId enforces alphanumeric/hyphen/underscore pattern and max 128 chars', () => {
  assert.equal(sanitizeFirestoreDocId('CTT 901/abc'), 'CTT-901-abc');
  assert.equal(sanitizeFirestoreDocId('a'.repeat(200)).length, 128);
  assert.equal(sanitizeFirestoreDocId('   '), 'doc');
});

test('sanitizeUserProfileForBlueprint enforces blueprint bounds and caps savedPackageIds at 15', () => {
  const saved = Array.from({ length: 20 }, (_, i) => `pkg-${i}`);
  const profile = sanitizeUserProfileForBlueprint({
    uid: 'user-uid-123',
    displayName: 'B'.repeat(200),
    preferredCurrency: 'KES',
    referralCode: 'CRADLE-TEST999',
    savedPackageIds: saved,
  });

  assert.equal(profile.uid, 'user-uid-123');
  assert.equal(profile.displayName.length, 120);
  assert.equal(profile.preferredCurrency, 'KES');
  assert.equal(profile.savedPackageIds.length, 15);
});

test('sanitizeBookingLeadForBlueprint truncates oversized fields and clamps numeric ranges', () => {
  const record: AgentWorkforceExecutionRecord = {
    id: 'rec-1',
    role: 'booking-followup',
    agentName: 'Zuri',
    kind: 'crm_log',
    title: 'Lead',
    summary: 'Summary',
    channel: 'Website',
    createdAt: '2026-11-27T08:00:00.000Z',
    crmRecord: {
      ref: 'CTT/901',
      guestName: 'G'.repeat(200),
      contact: '+254712345678',
      email: 'guest@example.com',
      packageId: 'bush-beach-combo',
      packageTitle: 'Bush & Beach Combo',
      appsScriptPackageKey: 'Bush + Beach Combo - $1200',
      travelDate: '2026-12-20',
      travelers: 99,
      roomPreference: 'private',
      totalUsd: 2400.6,
      depositUsd: 720.2,
      stage: 'deposit_pending',
      departureCity: 'Mombasa',
      budgetLevel: 'luxury',
      notes: 'N'.repeat(1500),
    },
  };

  const sanitized = sanitizeBookingLeadForBlueprint('owner-uid-1', record);
  assert.ok(sanitized);
  assert.equal(sanitized.ownerUid, 'owner-uid-1');
  assert.equal(sanitized.ref, 'CTT-901');
  assert.equal(sanitized.guestName.length, 120);
  assert.equal(sanitized.travelers, 20);
  assert.equal(sanitized.totalUsd, 2401);
  assert.equal(sanitized.notes?.length, 1000);
});
