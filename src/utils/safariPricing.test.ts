import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDetailedSafariPricing,
  getPricingLabels,
  resolveSeasonFromDate,
} from './safariPricing';

test('resolveSeasonFromDate maps migration, festive, green, and shoulder dates accurately', () => {
  assert.equal(resolveSeasonFromDate('2026-08-15'), 'peak');
  assert.equal(resolveSeasonFromDate('2026-12-20'), 'peak');
  assert.equal(resolveSeasonFromDate('2027-01-03'), 'peak');
  assert.equal(resolveSeasonFromDate('2026-05-10'), 'green');
  assert.equal(resolveSeasonFromDate('2026-11-12'), 'shoulder');
  assert.equal(resolveSeasonFromDate('2027-02-14'), 'shoulder');
  assert.equal(resolveSeasonFromDate('invalid'), 'shoulder');
});

test('calculateDetailedSafariPricing applies residency, child 60% rate, seasonal factor, and private rooming', () => {
  // Standard non-resident shoulder baseline
  const baseline = calculateDetailedSafariPricing({
    priceUsd: 1000,
    privateUpgradePerGuestUsd: 200,
    adults: 2,
    children: 0,
    residencyTier: 'non-resident',
    travelDate: '2026-11-12',
    roomPreference: 'shared',
  });
  assert.equal(baseline.seasonId, 'shoulder');
  assert.equal(baseline.effectiveAdultUnitUsd, 1000);
  assert.equal(baseline.totalUsd, 2000);
  assert.equal(baseline.depositUsd, 600);

  // Kenyan citizen (-28%) + 2 adults + 2 children (60% rate) in Green Season (-12%)
  const citizenFamilyGreen = calculateDetailedSafariPricing({
    priceUsd: 1000,
    privateUpgradePerGuestUsd: 200,
    adults: 2,
    children: 2,
    residencyTier: 'kenyan-citizen',
    travelDate: '2026-05-15',
    roomPreference: 'shared',
  });
  assert.equal(citizenFamilyGreen.seasonId, 'green');
  assert.equal(citizenFamilyGreen.residencyDiscountPercent, 28);
  assert.equal(citizenFamilyGreen.seasonAdjustmentPercent, -12);
  // 1000 * 0.72 * 0.88 = 633.6 -> 634 adult; 634 * 0.6 = 380.4 -> 380 child
  assert.equal(citizenFamilyGreen.effectiveAdultUnitUsd, 634);
  assert.equal(citizenFamilyGreen.effectiveChildUnitUsd, 380);
  assert.equal(citizenFamilyGreen.totalUsd, 634 * 2 + 380 * 2);
  assert.equal(citizenFamilyGreen.depositUsd, Math.round(citizenFamilyGreen.totalUsd * 0.3));

  // Peak season override (+15%) + EA Resident (-18%) + Private rooming
  const peakEaPrivate = calculateDetailedSafariPricing({
    priceUsd: 1000,
    privateUpgradePerGuestUsd: 200,
    adults: 2,
    children: 1,
    residencyTier: 'ea-resident',
    travelDate: '2026-02-10',
    seasonOverride: 'peak',
    roomPreference: 'private',
  });
  assert.equal(peakEaPrivate.seasonId, 'peak');
  assert.equal(peakEaPrivate.roomUpgradeUsd, Math.round(200 * (2 + 0.6)));
  assert.equal(
    peakEaPrivate.totalUsd,
    peakEaPrivate.adultSubtotalUsd +
      peakEaPrivate.childSubtotalUsd +
      peakEaPrivate.roomUpgradeUsd
  );
});

test('getPricingLabels returns complete localization across all 4 languages', () => {
  for (const lang of ['en', 'sw', 'fr', 'de'] as const) {
    const copy = getPricingLabels(lang);
    assert.ok(copy.sectionTitle.length > 0);
    assert.ok(copy.residencyOptions['kenyan-citizen'].label.length > 0);
    assert.ok(copy.seasonOptions.peak.badge.length > 0);
  }
});
