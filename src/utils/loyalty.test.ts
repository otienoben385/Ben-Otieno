import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LOYALTY_TIERS,
  appendBookingHistoryEntry,
  buildReferralShareUrl,
  calculateBookingLoyaltyPoints,
  extractReferralCodeFromSearch,
  generateTravelerReferralCode,
  normalizeReferralCode,
  resolveLoyaltyTier,
  sanitizeBookingHistory,
  summarizeLoyaltyPoints,
  type BookingHistoryEntry,
} from './loyalty';

test('resolveLoyaltyTier maps booking history counts to explorer, silver, gold, and platinum tiers', () => {
  assert.equal(LOYALTY_TIERS.length, 4);

  const zero = resolveLoyaltyTier(0);
  assert.equal(zero.tierId, 'explorer');
  assert.equal(zero.discountPct, 0);
  assert.equal(zero.nextTierId, 'silver');
  assert.equal(zero.bookingsToNextTier, 1);
  assert.equal(zero.isReturningCustomer, false);

  const one = resolveLoyaltyTier(1);
  assert.equal(one.tierId, 'silver');
  assert.equal(one.discountPct, 5);
  assert.equal(one.nextTierId, 'gold');
  assert.equal(one.bookingsToNextTier, 2);
  assert.equal(one.progressPercent, 20);
  assert.equal(one.isReturningCustomer, true);

  const two = resolveLoyaltyTier(2);
  assert.equal(two.tierId, 'silver');
  assert.equal(two.bookingsToNextTier, 1);
  assert.equal(two.progressPercent, 40);

  const three = resolveLoyaltyTier(3);
  assert.equal(three.tierId, 'gold');
  assert.equal(three.discountPct, 10);
  assert.equal(three.nextTierId, 'platinum');
  assert.equal(three.bookingsToNextTier, 2);
  assert.equal(three.progressPercent, 60);
  assert.equal(three.isReturningCustomer, true);

  const fivePlus = resolveLoyaltyTier(6);
  assert.equal(fivePlus.tierId, 'platinum');
  assert.equal(fivePlus.discountPct, 15);
  assert.equal(fivePlus.nextTierId, null);
  assert.equal(fivePlus.bookingsToNextTier, 0);
  assert.equal(fivePlus.progressPercent, 100);
  assert.equal(fivePlus.isReturningCustomer, true);

  assert.equal(resolveLoyaltyTier(-4).tierId, 'explorer');
  assert.equal(resolveLoyaltyTier(Number.NaN).tierId, 'explorer');
});

test('sanitizeBookingHistory validates, normalizes, and deduplicates persisted records', () => {
  const sanitized = sanitizeBookingHistory([
    null,
    { referenceId: '', packageId: 'pkg-serengeti', packageTitle: 'Serengeti' },
    {
      referenceId: 'CT-SER-1001',
      packageId: 'pkg-serengeti',
      packageTitle: 'Serengeti, Tanzania',
      travelDate: '2026-12-20',
      travelers: 2,
      totalUsd: 1900,
      createdAtIso: '2026-11-23T12:00:00.000Z',
      source: 'booking_form',
    },
    {
      referenceId: 'CT-SER-1001',
      packageId: 'pkg-serengeti',
      packageTitle: 'Duplicate Should Drop',
    },
    {
      referenceId: 'CT-MARA-1002',
      packageId: 'pkg-bush-beach',
      packageTitle: 'Bush & Beach Combo',
      travelers: 99,
      totalUsd: 2400.4,
      source: 'checkout_modal',
    },
  ]);

  assert.equal(sanitized.length, 2);
  assert.equal(sanitized[0].referenceId, 'CT-SER-1001');
  assert.equal(sanitized[1].referenceId, 'CT-MARA-1002');
  assert.equal(sanitized[1].travelers, 20);
  assert.equal(sanitized[1].totalUsd, 2400);
  assert.equal(sanitized[1].source, 'checkout_modal');
  assert.deepEqual(sanitizeBookingHistory('bad-json'), []);
});

test('appendBookingHistoryEntry prepends newest bookings and avoids duplicate references', () => {
  const first: BookingHistoryEntry = {
    referenceId: 'CT-101',
    packageId: 'pkg-serengeti',
    packageTitle: 'Serengeti, Tanzania',
    travelDate: '2026-12-15',
    travelers: 2,
    totalUsd: 1900,
    createdAtIso: '2026-11-20T09:00:00.000Z',
    source: 'booking_form',
  };
  const second: BookingHistoryEntry = {
    referenceId: 'CT-102',
    packageId: 'pkg-coastal',
    packageTitle: 'Coastal Explorer',
    travelDate: '2027-01-10',
    travelers: 3,
    totalUsd: 1440,
    createdAtIso: '2026-11-21T10:00:00.000Z',
    source: 'checkout_modal',
  };

  const withOne = appendBookingHistoryEntry([], first);
  assert.equal(withOne.length, 1);

  const withTwo = appendBookingHistoryEntry(withOne, second);
  assert.equal(withTwo.length, 2);
  assert.equal(withTwo[0].referenceId, 'CT-102');

  const withDuplicate = appendBookingHistoryEntry(withTwo, first);
  assert.equal(withDuplicate.length, 2);
  assert.equal(withDuplicate[0].referenceId, 'CT-101');
});

test('referral code generation, URL extraction, booking points calculation, and summary tracking work accurately', () => {
  const code = generateTravelerReferralCode('Amina Hassan', 420);
  assert.equal(code, 'CRADLE-AMIN520');
  assert.equal(normalizeReferralCode('  cradle-amin520! '), 'CRADLE-AMIN520');
  assert.equal(normalizeReferralCode('ab'), '');

  const url = buildReferralShareUrl('https://cradletrailstours.com/', code);
  assert.equal(url, 'https://cradletrailstours.com/?ref=CRADLE-AMIN520#book');
  assert.equal(extractReferralCodeFromSearch('?utm_source=wa&ref=CRADLE-AMIN520'), 'CRADLE-AMIN520');
  assert.equal(extractReferralCodeFromSearch(''), '');

  assert.equal(calculateBookingLoyaltyPoints({ totalUsd: 1200 }), 120);
  assert.equal(
    calculateBookingLoyaltyPoints({ totalUsd: 1200, referredByCode: 'CRADLE-TEST101' }),
    270
  );

  const history = appendBookingHistoryEntry([], {
    referenceId: 'CT-REF-9001',
    packageId: 'bush-beach-combo',
    packageTitle: 'Bush & Beach Combo',
    travelDate: '2026-12-20',
    travelers: 2,
    totalUsd: 2400,
    createdAtIso: '2026-11-26T00:00:00.000Z',
    source: 'checkout_modal',
    referralCode: code,
    referredByCode: 'CRADLE-FRIEND888',
  });
  assert.equal(history[0].loyaltyPoints, 390);
  assert.equal(history[0].referredByCode, 'CRADLE-FRIEND888');

  const summary = summarizeLoyaltyPoints(history);
  assert.equal(summary.totalPoints, 390);
  assert.equal(summary.bookingCount, 1);
  assert.equal(summary.referredBookingsCount, 1);
});
