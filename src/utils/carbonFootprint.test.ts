import test from 'node:test';
import assert from 'node:assert/strict';
import { TOUR_PACKAGES } from '../data/tours';
import {
  EAST_AFRICA_ECO_OFFSETS,
  PACKAGE_EMISSION_PROFILES,
  calculatePackageCarbonFootprint,
} from './carbonFootprint';

test('every published tour package has a verified carbon emission profile', () => {
  for (const pkg of TOUR_PACKAGES) {
    assert.ok(
      PACKAGE_EMISSION_PROFILES[pkg.id],
      `Expected carbon emission profile for ${pkg.id}`
    );
  }
  assert.equal(EAST_AFRICA_ECO_OFFSETS.length, 3);
});

test('calculatePackageCarbonFootprint computes SGR rail savings, group scaling, and eco-offsets accurately', () => {
  const standardCombo = calculatePackageCarbonFootprint({
    packageId: 'bush-beach-combo',
    travelers: 2,
    transportMode: 'standard',
  });
  const sgrCombo = calculatePackageCarbonFootprint({
    packageId: 'bush-beach-combo',
    travelers: 2,
    transportMode: 'sgr-eco',
  });

  assert.equal(standardCombo.sgrEligible, true);
  assert.equal(sgrCombo.transportMode, 'sgr-eco');
  assert.ok(sgrCombo.grossTotalKg < standardCombo.grossTotalKg);
  assert.ok(sgrCombo.sgrSavingsKg > 150);
  assert.equal(
    sgrCombo.grossTotalKg,
    sgrCombo.safariDriveKg + sgrCombo.transitKg + sgrCombo.lodgingKg
  );

  // Selected offset projects reduce netRemainingKg and compute USD cost per traveler
  const offsetEstimate = calculatePackageCarbonFootprint({
    packageId: 'bush-beach-combo',
    travelers: 2,
    transportMode: 'sgr-eco',
    selectedOffsetIds: ['mara-reforestation', 'wasini-mangrove-reef'],
  });
  assert.equal(offsetEstimate.selectedOffsetKg, (250 + 180) * 2);
  assert.equal(offsetEstimate.selectedOffsetCostUsd, (12 + 9) * 2);
  assert.equal(
    offsetEstimate.netRemainingKg,
    Math.max(0, offsetEstimate.grossTotalKg - offsetEstimate.selectedOffsetKg)
  );
});

test('non-SGR cross-border trips stay in standard mode cleanly', () => {
  const serengeti = calculatePackageCarbonFootprint({
    packageId: 'serengeti-tanzania',
    travelers: 1,
    transportMode: 'sgr-eco',
  });
  assert.equal(serengeti.sgrEligible, false);
  assert.equal(serengeti.transportMode, 'standard');
  assert.equal(serengeti.sgrSavingsKg, 0);
});
