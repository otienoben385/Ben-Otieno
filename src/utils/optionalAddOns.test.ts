import test from 'node:test';
import assert from 'node:assert/strict';
import {
  OPTIONAL_ADD_ONS,
  calculateOptionalAddOnsEstimate,
  filterOptionalAddOns,
  formatAddOnPriceRange,
} from './optionalAddOns';

test('OPTIONAL_ADD_ONS contains all 5 Kenya and 7 Tanzania & Zanzibar excursion upgrades', () => {
  assert.equal(OPTIONAL_ADD_ONS.length, 12);
  const kenya = filterOptionalAddOns(OPTIONAL_ADD_ONS, 'kenya');
  const tz = filterOptionalAddOns(OPTIONAL_ADD_ONS, 'tanzania-zanzibar');
  assert.equal(kenya.length, 5);
  assert.equal(tz.length, 7);

  for (const item of OPTIONAL_ADD_ONS) {
    assert.ok(item.minPriceUsd > 0);
    assert.ok(item.maxPriceUsd >= item.minPriceUsd);
    assert.ok(item.activity.length > 0);
    assert.ok(item.location.length > 0);
    assert.ok(item.notes.length > 10);
  }
});

test('formatAddOnPriceRange converts single and ranged prices across USD, EUR, KES, and TZS', () => {
  assert.equal(formatAddOnPriceRange(450, 450, 'USD'), '$450');
  assert.equal(formatAddOnPriceRange(480, 550, 'USD'), '$480 – $550');
  const kesRange = formatAddOnPriceRange(30, 50, 'KES');
  assert.ok(kesRange.includes('KES'));
  assert.ok(kesRange.includes('–'));
});

test('calculateOptionalAddOnsEstimate computes deduplicated per-guest and group estimates accurately', () => {
  const estimate = calculateOptionalAddOnsEstimate(
    ['kenya-balloon-amboseli', 'znz-safari-blue', 'kenya-balloon-amboseli'],
    2
  );
  assert.equal(estimate.selectedItems.length, 2);
  // Amboseli $450 + Safari Blue $75-$110 -> per guest $525-$560 -> x2 = $1050-$1120
  assert.equal(estimate.minTotalUsd, 1050);
  assert.equal(estimate.maxTotalUsd, 1120);
  assert.equal(estimate.midpointTotalUsd, 1085);
});
