import test from 'node:test';
import assert from 'node:assert/strict';
import { TOUR_PACKAGES } from '../data/tours';
import { MULTI_COUNTRY_CIRCUITS } from './multiCountry';
import {
  buildPackageBrochureData,
  generatePackageBrochurePdfBytes,
  getPackageExclusions,
  sanitizePdfText,
} from './packageBrochure';

test('every TourPackage builds complete brochure data with itinerary, inclusions, exclusions, and pricing breakdown', () => {
  for (const pkg of TOUR_PACKAGES) {
    const brochure = buildPackageBrochureData({
      target: { kind: 'standard', pkgId: pkg.id },
      language: 'en',
      currency: 'USD',
      travelers: 2,
      roomPreference: 'shared',
    });

    assert.ok(brochure.title.length > 0);
    assert.ok(brochure.filename.endsWith('.pdf'));
    assert.ok(brochure.itinerary.length >= 3, `${pkg.id} missing itinerary`);
    assert.ok(brochure.inclusions.length >= 3, `${pkg.id} missing inclusions`);
    assert.ok(brochure.exclusions.length >= 3, `${pkg.id} missing exclusions`);
    assert.equal(brochure.pricing.baseSubtotalUsd, pkg.priceUsd * 2);
    assert.equal(
      brochure.pricing.depositUsd,
      Math.round(brochure.pricing.estimatedTotalUsd * 0.3)
    );
  }
});

test('pricing breakdown applies private room upgrade, CRADLE10 promo discount, optional add-ons, and deposit/balance split', () => {
  const maraPkg = TOUR_PACKAGES.find((p) => p.id === 'bush-beach-combo')!;
  const brochure = buildPackageBrochureData({
    target: { kind: 'standard', pkgId: maraPkg.id },
    language: 'en',
    currency: 'KES',
    travelers: 3,
    roomPreference: 'private',
    promoCode: 'CRADLE10',
    selectedAddOnIds: ['kenya-balloon-mara', 'znz-safari-blue'],
    generatedDateIso: '2026-11-24',
  });

  // Base 3 * 1200 = 3600; private 3 * 250 = 750 => 4350 before promo
  // CRADLE10 -10% => discount 435, final base = 3915
  // Add-ons: balloon mara avg 515*3=1545, safari blue avg 92.5*3=277.5 => total midpoint = Math.round((480+75)*3 + (550+110)*3)/2 = Math.round((1665+1980)/2) = 1823
  assert.equal(brochure.pricing.baseSubtotalUsd, 3600);
  assert.equal(brochure.pricing.privateUpgradeTotalUsd, 750);
  assert.equal(brochure.pricing.promoApplied, true);
  assert.equal(brochure.pricing.promoDiscountUsd, 435);
  assert.equal(brochure.pricing.addOns.length, 2);
  assert.equal(brochure.pricing.addOnsMidpointTotalUsd, 1823);
  assert.equal(brochure.pricing.estimatedTotalUsd, 3915 + 1823);
  assert.equal(
    brochure.pricing.depositUsd + brochure.pricing.balanceUsd,
    brochure.pricing.estimatedTotalUsd
  );
});

test('multi-country brochures support mid-range and luxury tiers with border handover and visa advisories', () => {
  for (const circuit of MULTI_COUNTRY_CIRCUITS) {
    const mid = buildPackageBrochureData({
      target: { kind: 'multi-country', circuitId: circuit.id },
      language: 'en',
      currency: 'EUR',
      travelers: 2,
      roomPreference: 'shared',
      budgetTier: 'mid-range',
    });
    const lux = buildPackageBrochureData({
      target: { kind: 'multi-country', circuitId: circuit.id },
      language: 'fr',
      currency: 'USD',
      travelers: 2,
      roomPreference: 'shared',
      budgetTier: 'luxury',
    });

    assert.ok(lux.pricing.basePerGuestUsd > mid.pricing.basePerGuestUsd);
    assert.ok(mid.logisticsNote && mid.logisticsNote.length > 10);
    assert.ok(mid.visaNote && mid.visaNote.length > 10);
    assert.ok(mid.itinerary.length >= 4);
    assert.ok(mid.exclusions.length >= 4);
  }
});

test('sanitizePdfText normalizes arrows, dashes, and curly quotes for WinAnsi PDF fonts while preserving localized exclusions', () => {
  const sanitized = sanitizePdfText('Nairobi → Masai Mara — “Savannah’s Best” • 10–14 Days');
  assert.equal(sanitized, 'Nairobi -> Masai Mara - "Savannah\'s Best" * 10-14 Days');

  for (const lang of ['en', 'sw', 'fr', 'de'] as const) {
    const exclusions = getPackageExclusions('kenya-tanzania-combo', lang);
    assert.ok(exclusions.length >= 4);
  }
});

test('generatePackageBrochurePdfBytes produces valid multi-section %PDF binary output for standard and multi-country packages', () => {
  const standardBrochure = buildPackageBrochureData({
    target: { kind: 'standard', pkgId: 'serengeti-tanzania' },
    language: 'en',
    currency: 'USD',
    travelers: 2,
    roomPreference: 'private',
    promoCode: 'CRADLE10',
    selectedAddOnIds: ['tz-balloon-serengeti'],
    generatedDateIso: '2026-11-24',
  });
  const pdfBytes = generatePackageBrochurePdfBytes(standardBrochure, 'en');
  const asciiHeader = Buffer.from(pdfBytes.slice(0, 8)).toString('ascii');
  const asciiTail = Buffer.from(pdfBytes.slice(-32)).toString('ascii');

  assert.ok(asciiHeader.startsWith('%PDF-'), `Unexpected header: ${asciiHeader}`);
  assert.ok(asciiTail.includes('%%EOF'), 'PDF missing %%EOF marker');
  assert.ok(pdfBytes.byteLength > 2500, 'Expected substantial PDF content');

  const multiBrochure = buildPackageBrochureData({
    target: { kind: 'multi-country', circuitId: 'big-five-gorillas' },
    language: 'de',
    currency: 'EUR',
    travelers: 4,
    roomPreference: 'shared',
    budgetTier: 'luxury',
  });
  const multiBytes = generatePackageBrochurePdfBytes(multiBrochure, 'de');
  assert.ok(
    Buffer.from(multiBytes.slice(0, 8)).toString('ascii').startsWith('%PDF-')
  );
  assert.ok(multiBytes.byteLength > 2500);
});
