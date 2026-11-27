import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MULTI_COUNTRY_CIRCUITS,
  buildChronologicalTimeline,
  buildMultiCountryBookingNote,
  buildMultiCountryWhatsAppMessage,
  filterMultiCountryCircuits,
  getCircuitTierPriceUsd,
  reorderRouteStops,
} from './multiCountry';

test('MULTI_COUNTRY_CIRCUITS covers all 4 core East African multi-country routes, durations, and tiered pricing', () => {
  assert.equal(MULTI_COUNTRY_CIRCUITS.length, 4);
  assert.deepEqual(
    MULTI_COUNTRY_CIRCUITS.map((c) => c.id),
    [
      'classic-safari-beach',
      'coastal-kilimanjaro-loop',
      'big-five-gorillas',
      'grand-east-africa-loop',
    ]
  );

  const classic = MULTI_COUNTRY_CIRCUITS[0]!;
  assert.equal(classic.countriesEn, 'Kenya + Tanzania');
  assert.equal(classic.idealDurationEn, '10–14 Days');
  assert.equal(getCircuitTierPriceUsd(classic, 'mid-range'), 2650);
  assert.equal(getCircuitTierPriceUsd(classic, 'luxury'), 4450);
  assert.deepEqual(classic.routeStopsEn, [
    'Nairobi',
    'Masai Mara',
    'Serengeti',
    'Ngorongoro Crater',
    'Zanzibar',
  ]);

  const gorilla = MULTI_COUNTRY_CIRCUITS[2]!;
  assert.equal(gorilla.countriesEn, 'Kenya + Uganda (or Rwanda)');
  assert.equal(gorilla.idealDurationEn, '9 Days / 8 Nights');
  assert.equal(gorilla.minDays, 9);
  assert.ok(gorilla.routeStopsEn.includes('Bwindi Impenetrable Forest (or Kigali → Volcanoes NP)'));

  const grand = MULTI_COUNTRY_CIRCUITS[3]!;
  assert.equal(grand.countriesEn, 'Kenya + Tanzania + Uganda/Rwanda');
  assert.equal(grand.idealDurationEn, '14–21 Days');
  assert.ok(grand.luxuryPriceUsd > grand.midRangePriceUsd);
});

test('filterMultiCountryCircuits filters Kenya + Tanzania vs Uganda/Rwanda primate extensions cleanly', () => {
  assert.equal(filterMultiCountryCircuits(MULTI_COUNTRY_CIRCUITS, 'all').length, 4);

  const kenyaTz = filterMultiCountryCircuits(MULTI_COUNTRY_CIRCUITS, 'kenya-tanzania');
  assert.equal(kenyaTz.length, 2);
  assert.deepEqual(
    kenyaTz.map((c) => c.id),
    ['classic-safari-beach', 'coastal-kilimanjaro-loop']
  );

  const primates = filterMultiCountryCircuits(MULTI_COUNTRY_CIRCUITS, 'primate-extension');
  assert.equal(primates.length, 2);
  assert.deepEqual(
    primates.map((c) => c.id),
    ['big-five-gorillas', 'grand-east-africa-loop']
  );
});

test('buildMultiCountryBookingNote and WhatsApp message builders include selected budget tier and border handover info', () => {
  const noteEn = buildMultiCountryBookingNote({
    theme: 'Classic Safari & Beach',
    countries: 'Kenya + Tanzania',
    duration: '10–14 Days',
    tierLabel: 'Luxury',
    tierPriceUsd: 4450,
    currency: 'USD',
    routeStops: ['Nairobi', 'Masai Mara', 'Serengeti', 'Ngorongoro Crater', 'Zanzibar'],
    borderHandover: 'Isebania border partner 4x4 handover.',
    language: 'en',
  });
  assert.ok(noteEn.includes('[Luxury · $4,450]'));
  assert.ok(noteEn.includes('Classic Safari & Beach'));
  assert.ok(noteEn.includes('Isebania border partner 4x4 handover.'));
  assert.ok(noteEn.includes('Nairobi -> Masai Mara -> Serengeti -> Ngorongoro Crater -> Zanzibar'));

  const waKes = buildMultiCountryWhatsAppMessage({
    theme: 'Coastal & Kilimanjaro Loop',
    countries: 'Kenya + Tanzania',
    duration: '7–10 Days',
    tierLabel: 'Mid-Range',
    routeStops: ['Mombasa / Diani', 'Tsavo West', 'Amboseli', 'Zanzibar'],
    startingPriceUsd: 1850,
    currency: 'KES',
    travelers: 2,
    travelDate: '2026-12-20',
    language: 'sw',
  });
  assert.ok(waKes.includes('Habari Cradle and Trails Tours!'));
  assert.ok(waKes.includes('(Mid-Range)'));
  assert.ok(waKes.includes('KES 240,500'));
  assert.ok(waKes.includes('Mombasa / Diani -> Tsavo West -> Amboseli -> Zanzibar'));
});

test('reorderRouteStops and buildChronologicalTimeline update stops, day ranges, stays, and transit segments dynamically', () => {
  const classic = MULTI_COUNTRY_CIRCUITS[0]!;
  const reordered = reorderRouteStops(classic.routeStopsEn, 1, 2);
  assert.deepEqual(reordered, [
    'Nairobi',
    'Serengeti',
    'Masai Mara',
    'Ngorongoro Crater',
    'Zanzibar',
  ]);

  // Out-of-bounds indices return identical copy without mutating
  assert.deepEqual(reorderRouteStops(classic.routeStopsEn, -1, 2), classic.routeStopsEn);

  const timeline = buildChronologicalTimeline({
    circuit: classic,
    orderedStops: classic.routeStopsEn,
    tier: 'luxury',
    language: 'en',
  });
  assert.equal(timeline.length, 5);
  assert.equal(timeline[0]!.dayStart, 1);
  assert.equal(timeline[0]!.transitToNext?.mode, 'road-4x4');
  assert.equal(timeline[1]!.stopName, 'Masai Mara');
  assert.equal(timeline[1]!.transitToNext?.borderCrossing, true);
  assert.equal(timeline[1]!.transitToNext?.mode, 'border-handover');
  assert.equal(timeline[3]!.transitToNext?.mode, 'bush-flight');
  assert.equal(timeline[4]!.transitToNext, null);
  assert.ok(timeline[0]!.stayTierLabel.includes('Luxury'));
});
