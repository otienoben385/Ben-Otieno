import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOOKED_DATES_BY_MONTH,
  DESTINATIONS,
  ESSENTIAL_REQUIREMENTS,
  TOUR_PACKAGES,
} from '../data/tours';
import {
  applyPromoDiscount,
  buildAutoBookingPayload,
  buildCalendarMonth,
  buildConciergeDefaultMessage,
  buildConciergeWhatsAppUrl,
  buildRequirementsWhatsAppMessage,
  buildSavedTripsWhatsAppMessage,
  buildWhatsAppBookingUrl,
  buildWhatsAppPaymentUrl,
  calculateReadinessSummary,
  calculateSafariEstimate,
  filterAndSortPackages,
  filterDestinations,
  filterRequirements,
  formatCurrency,
  formatUsd,
  generateBookingRef,
  getConciergeQuickPrompts,
  getSavedPackages,
  getSectionDisplayName,
  resolveSavedPackageIds,
  submitAutoBooking,
  validateBooking,
} from './travelLogic';

test('filterAndSortPackages filters by category, maxDays, and search query', () => {
  const bushOnly = filterAndSortPackages(TOUR_PACKAGES, {
    category: 'Bush & Safari',
    maxDays: null,
    query: '',
    sortBy: 'recommended',
  });
  assert.equal(bushOnly.length, 2);
  assert.ok(bushOnly.every((p) => p.category === 'Bush & Safari'));

  const dianiMatch = filterAndSortPackages(TOUR_PACKAGES, {
    category: 'All',
    maxDays: null,
    query: 'diani',
    sortBy: 'price-asc',
  });
  assert.equal(dianiMatch.length, 2);
  assert.ok(dianiMatch[0]!.priceUsd <= dianiMatch[1]!.priceUsd);
});

test('filterDestinations separates Bush & Wildlife and Coast & Marine accurately', () => {
  assert.equal(filterDestinations(DESTINATIONS, 'All').length, 8);
  assert.equal(filterDestinations(DESTINATIONS, 'Bush & Wildlife').length, 4);
  assert.equal(filterDestinations(DESTINATIONS, 'Coast & Marine').length, 4);
});

test('calculateSafariEstimate computes totals and 30% deposit accurately', () => {
  const shared = calculateSafariEstimate({
    priceUsd: 1000,
    privateUpgradePerGuestUsd: 250,
    travelers: 2,
    roomPreference: 'shared',
  });
  assert.equal(shared.totalUsd, 2000);
  assert.equal(shared.depositUsd, 600);

  const privateUpgrade = calculateSafariEstimate({
    priceUsd: 1200,
    privateUpgradePerGuestUsd: 250,
    travelers: 2,
    roomPreference: 'private',
  });
  assert.equal(privateUpgrade.upgradeUsd, 500);
  assert.equal(privateUpgrade.totalUsd, 2900);
  assert.equal(privateUpgrade.depositUsd, 870);
});

test('validateBooking rejects invalid fields and accepts complete booking payload', () => {
  const invalid = validateBooking({
    fullName: 'A',
    phone: '123',
    email: 'bad-email',
    packageId: '',
    travelDate: '',
    travelers: 0,
    roomPreference: 'shared',
    message: '',
  });
  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.packageId);
  assert.ok(invalid.errors.travelDate);
  assert.ok(invalid.errors.travelers);

  const valid = validateBooking({
    fullName: 'Sarah Miller',
    phone: '+254799558380',
    email: 'sarah@example.com',
    packageId: 'bush-beach-combo',
    travelDate: '2026-12-20',
    travelers: 2,
    roomPreference: 'shared',
    message: 'Honeymoon trip to Mara and Diani.',
  });
  assert.equal(valid.isValid, true);
  assert.deepEqual(valid.errors, {});
});

test('WhatsApp booking and payment URL builders format accurately', () => {
  assert.equal(formatUsd(1650), '$1,650');
  const url = buildWhatsAppBookingUrl(
    {
      fullName: 'James Reid',
      phone: '0799558380',
      email: 'james@example.co.uk',
      packageId: 'bush-beach-combo',
      travelDate: '2026-12-22',
      travelers: 2,
      roomPreference: 'private',
      message: 'Window seats preferred',
    },
    'Bush & Beach Combo - $1,200'
  );
  assert.ok(url.startsWith('https://wa.me/254799558380?text='));
  assert.ok(decodeURIComponent(url).includes('Hello Cradle and Trails Tours! I want to book:'));
  assert.ok(decodeURIComponent(url).includes('james@example.co.uk'));

  const payUrl = buildWhatsAppPaymentUrl({
    guestName: 'Daniel Weber',
    phone: '+49170123456',
    packageLabel: 'Serengeti, Tanzania',
    amountUsd: 570,
    method: 'mpesa',
    plan: 'deposit',
    referenceId: 'CT-SER-DA1420',
  });
  assert.ok(decodeURIComponent(payUrl).includes('PAYMENT REQUEST:'));
  assert.ok(decodeURIComponent(payUrl).includes('$570'));
  assert.ok(decodeURIComponent(payUrl).includes('30% Deposit'));
  assert.equal(generateBookingRef('serengeti-tanzania', 'Sarah Miller', 420), 'CT-SER-SA1420');
});

test('Direct WhatsApp Concierge context message and prompts adapt to page section and shortlist', () => {
  assert.equal(getSectionDisplayName('destinations'), 'Destinations Directory');
  assert.equal(getSectionDisplayName('calendar'), 'Live Availability Calendar');
  assert.equal(getSectionDisplayName('maps'), 'Interactive Safari Route Maps');
  assert.equal(getSectionDisplayName('carbon'), 'Carbon Footprint & Eco-Offsets');

  const pkgCtx = {
    section: 'packages' as const,
    selectedPackageTitle: 'Bush & Beach Combo',
    selectedPackagePriceUsd: 1200,
    savedPackageTitles: ['Serengeti, Tanzania', 'Coastal Explorer'],
    activeFilterCategory: 'Combo & Seasonal',
    travelers: 3,
    travelDate: '2026-12-20',
  };

  const defaultMsg = buildConciergeDefaultMessage(pkgCtx);
  assert.ok(defaultMsg.includes('Bush & Beach Combo ($1,200)'));
  assert.ok(defaultMsg.includes('3 travelers'));
  assert.ok(defaultMsg.includes('Serengeti, Tanzania, Coastal Explorer'));

  const prompts = getConciergeQuickPrompts(pkgCtx);
  assert.equal(prompts.length, 3);
  assert.ok(prompts[0]!.label.includes('saved (2)'));

  const calMsg = buildConciergeDefaultMessage({
    ...pkgCtx,
    section: 'calendar',
    savedPackageTitles: [],
  });
  assert.ok(calMsg.includes('Live Availability Calendar'));
  assert.ok(calMsg.includes('2026-12-20'));

  const waUrl = buildConciergeWhatsAppUrl(defaultMsg);
  assert.ok(waUrl.startsWith('https://wa.me/254799558380?text='));
  assert.ok(decodeURIComponent(waUrl).includes('Bush & Beach Combo'));
});

test('Currency conversion, CRADLE10 promo code, and availability calendar builder work accurately', () => {
  assert.equal(formatCurrency(950, 'USD'), '$950');
  assert.equal(formatCurrency(950, 'KES'), 'KES 123,500');
  assert.equal(formatCurrency(950, 'EUR'), '€874');

  const applied = applyPromoDiscount(1000, 'cradle10');
  assert.equal(applied.isApplied, true);
  assert.equal(applied.discountUsd, 100);
  assert.equal(applied.finalUsd, 900);

  const rejected = applyPromoDiscount(1000, 'INVALID');
  assert.equal(rejected.isApplied, false);
  assert.equal(rejected.finalUsd, 1000);

  const decDays = buildCalendarMonth(2026, 12, BOOKED_DATES_BY_MONTH['2026-12']!);
  assert.equal(decDays.length, 31);
  assert.equal(decDays.find((d) => d.dateStr === '2026-12-25')?.status, 'booked');
  assert.equal(decDays.find((d) => d.dateStr === '2026-12-20')?.status, 'available');
});

test('validateBooking and Concierge helpers adapt cleanly across sw, fr, and de', () => {
  const emptyForm = {
    fullName: '',
    phone: '',
    email: 'invalid',
    packageId: '',
    travelDate: '',
    travelers: 0,
    roomPreference: 'shared' as const,
    message: '',
  };

  const swErrors = validateBooking(emptyForm, 'sw');
  assert.equal(swErrors.isValid, false);
  assert.ok(swErrors.errors.fullName?.includes('jina'));

  const frErrors = validateBooking(emptyForm, 'fr');
  assert.equal(frErrors.isValid, false);
  assert.ok(frErrors.errors.fullName?.includes('nom'));

  const deErrors = validateBooking(emptyForm, 'de');
  assert.equal(deErrors.isValid, false);
  assert.ok(deErrors.errors.fullName?.includes('Namen'));

  assert.equal(getSectionDisplayName('packages', 'sw'), 'Vifurushi vya Safari & Pwani');
  assert.equal(getSectionDisplayName('packages', 'fr'), 'Circuits Safari & Plage');
  assert.equal(getSectionDisplayName('packages', 'de'), 'Safari- & Küstenpakete');

  const swMsg = buildConciergeDefaultMessage({
    section: 'packages',
    selectedPackageTitle: 'Serengeti, Tanzania',
    selectedPackagePriceUsd: 950,
    savedPackageTitles: [],
    activeFilterCategory: 'All',
    travelers: 2,
    travelDate: '2026-12-18',
    language: 'sw',
  });
  assert.ok(swMsg.startsWith('Habari Cradle and Trails Tours!'));

  const frPrompts = getConciergeQuickPrompts({
    section: 'packages',
    savedPackageTitles: ['Coastal Explorer'],
    activeFilterCategory: 'All',
    travelers: 2,
    travelDate: '2026-12-18',
    language: 'fr',
  });
  assert.equal(frPrompts.length, 3);
  assert.ok(frPrompts[0]!.label.includes('sélection (1)'));
});

test('buildAutoBookingPayload produces exact Google Apps Script package keys and submitAutoBooking handles fallback cleanly', async () => {
  const expectedKeys = [
    'Serengeti Tanzania - $950',
    'Kenya + Tanzania Combo - $1650',
    'Coastal Explorer - $480',
    'Bush Safari - $450',
    'Bush + Beach Combo - $1200',
    'Christmas Package - $999',
    'New Year Package - $1099',
  ];

  assert.deepEqual(
    TOUR_PACKAGES.map((p) => p.appsScriptKey),
    expectedKeys
  );

  const pkg = TOUR_PACKAGES.find((p) => p.id === 'serengeti-tanzania')!;
  const payload = buildAutoBookingPayload(
    {
      fullName: '  Hannah Becker  ',
      phone: '+49170999888',
      email: 'hannah@example.de',
      packageId: pkg.id,
      travelDate: '2026-12-18',
      travelers: 4,
      roomPreference: 'private',
      message: 'Airport pickup please',
    },
    pkg
  );

  assert.deepEqual(payload, {
    name: 'Hannah Becker',
    phone: '+49170999888',
    email: 'hannah@example.de',
    package: 'Serengeti Tanzania - $950',
    date: '2026-12-18',
    travelers: '4',
    message: 'Airport pickup please (Private Rooming)',
  });

  const fallbackRes = await submitAutoBooking({
    webhookUrl: '',
    payload,
    fallbackBookingId: 'CT-SER-HA1234',
    fallbackTotalUsd: 4800,
    fallbackDepositUsd: 1440,
  });

  assert.deepEqual(fallbackRes, {
    syncedToSheet: false,
    bookingId: 'CT-SER-HA1234',
    totalUsd: 4800,
    depositUsd: 1440,
  });
});

test('Essential Requirements filtering, readiness tracking, and multilingual WhatsApp message work accurately', () => {
  assert.equal(filterRequirements(ESSENTIAL_REQUIREMENTS, 'all', 'all').length, 8);
  const kenyaReqs = filterRequirements(ESSENTIAL_REQUIREMENTS, 'kenya', 'all');
  assert.equal(kenyaReqs.length, 6);
  assert.ok(!kenyaReqs.some((r) => r.id === 'req-tanzania-visa'));
  assert.ok(!kenyaReqs.some((r) => r.id === 'req-yellow-fever'));

  const crossBorderHealth = filterRequirements(
    ESSENTIAL_REQUIREMENTS,
    'cross-border',
    'health'
  );
  assert.equal(crossBorderHealth.length, 2);

  const summary = calculateReadinessSummary(kenyaReqs, [
    'req-passport-eta',
    'req-travel-insurance',
    'req-luggage-plastic',
  ]);
  assert.equal(summary.completed, 3);
  assert.equal(summary.total, 6);
  assert.equal(summary.percent, 50);
  assert.equal(summary.remainingIds.length, 3);

  const waEn = buildRequirementsWhatsAppMessage({
    language: 'en',
    scope: 'cross-border',
    remainingTitles: ['Tanzania e-Visa & Border Permits', 'Yellow Fever Vaccination Certificate'],
    travelers: 2,
    travelDate: '2026-12-20',
  });
  assert.ok(waEn.includes('Kenya + Tanzania (Serengeti)'));
  assert.ok(waEn.includes('Tanzania e-Visa'));

  const waDe = buildRequirementsWhatsAppMessage({
    language: 'de',
    scope: 'kenya',
    remainingTitles: [],
    travelers: 4,
    travelDate: '2026-12-24',
  });
  assert.ok(waDe.includes('Hallo Cradle and Trails Tours!'));
  assert.ok(waDe.includes('alle Voraussetzungen geprüft'));

  const conciergeMsg = buildConciergeDefaultMessage({
    section: 'requirements',
    savedPackageTitles: [],
    activeFilterCategory: 'All',
    travelers: 2,
    travelDate: '2026-12-20',
    language: 'fr',
  });
  assert.ok(conciergeMsg.includes('eTA Kenya'));
});

test('Saved Trips resolution, deduplication, and multi-currency WhatsApp shortlist builder work accurately', () => {
  const resolved = resolveSavedPackageIds(
    ['serengeti-tanzania', 'unknown-id', 'serengeti-tanzania', 'coastal-explorer', 123],
    TOUR_PACKAGES
  );
  assert.deepEqual(resolved, ['serengeti-tanzania', 'coastal-explorer']);
  assert.deepEqual(resolveSavedPackageIds('not-an-array', TOUR_PACKAGES), []);

  const savedPkgs = getSavedPackages(TOUR_PACKAGES, resolved);
  assert.equal(savedPkgs.length, 2);
  assert.equal(savedPkgs[0]!.id, 'serengeti-tanzania');
  assert.equal(savedPkgs[1]!.id, 'coastal-explorer');

  const waTzs = buildSavedTripsWhatsAppMessage({
    packages: savedPkgs,
    currency: 'TZS',
    language: 'en',
    travelers: 2,
    travelDate: '2026-12-20',
  });
  assert.ok(waTzs.includes('TZS 2,517,500/guest'));
  assert.ok(waTzs.includes('Coastal Explorer (TZS 1,272,000/guest)'));

  const conciergeSaved = buildConciergeDefaultMessage({
    section: 'saved-trips',
    savedPackageTitles: ['Serengeti, Tanzania', 'Coastal Explorer'],
    activeFilterCategory: 'All',
    travelers: 2,
    travelDate: '2026-12-20',
    language: 'en',
  });
  assert.ok(conciergeSaved.includes('Saved Trips shortlist'));
  assert.ok(conciergeSaved.includes('Serengeti, Tanzania'));
});



