import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPackingWhatsAppMessage,
  buildSmartPackingPlan,
  generateSmartPackingPdfBytes,
  resolveDestinationsProfile,
  sanitizeCheckedPackingIds,
  sanitizeCustomPackingItems,
} from './packingAssistant';

test('resolveDestinationsProfile tailors preview vs coastal-only vs cross-border Tanzania', () => {
  const emptyPreview = resolveDestinationsProfile({
    savedPackageIds: [],
    travelDate: '2026-12-20',
  });
  assert.equal(emptyPreview.isUsingDefaultPreview, true);
  assert.equal(emptyPreview.requiresCrossBorderYellowFever, true);
  assert.equal(emptyPreview.includesCoastalMarine, true);
  assert.equal(emptyPreview.requiresBushFlight15Kg, true);
  assert.equal(emptyPreview.malariaRiskLevel, 'high-coastal-lowland');

  const coastOnly = resolveDestinationsProfile({
    savedPackageIds: ['coastal-explorer'],
    travelDate: '2026-08-15',
  });
  assert.equal(coastOnly.isUsingDefaultPreview, false);
  assert.equal(coastOnly.includesCoastalMarine, true);
  assert.equal(coastOnly.requiresCrossBorderYellowFever, false);
  assert.equal(coastOnly.requiresBushFlight15Kg, false);
  assert.equal(coastOnly.includesColdDawnHighlands, false);
  assert.equal(coastOnly.malariaRiskLevel, 'high-coastal-lowland');

  const serengetiCombo = resolveDestinationsProfile({
    savedPackageIds: ['kenya-tanzania-combo'],
    travelDate: '2026-04-12',
  });
  assert.equal(serengetiCombo.isUsingDefaultPreview, false);
  assert.equal(serengetiCombo.requiresCrossBorderYellowFever, true);
  assert.equal(serengetiCombo.requiresBushFlight15Kg, true);
  assert.equal(serengetiCombo.includesColdDawnHighlands, true);
  assert.equal(serengetiCombo.includesCoastalMarine, false);
  assert.ok(serengetiCombo.traits.includes('rain-season'));
});

test('buildSmartPackingPlan filters region-specific items dynamically by saved trips and season', () => {
  const coastPlan = buildSmartPackingPlan({
    savedPackageIds: ['coastal-explorer'],
    travelDate: '2026-08-15',
    checkedIds: ['pack-malaria-prophylaxis', 'pack-type-g-adapter'],
    language: 'en',
  });

  const coastIds = new Set(coastPlan.items.map((item) => item.id));
  assert.ok(coastIds.has('pack-malaria-prophylaxis'));
  assert.ok(coastIds.has('pack-type-g-adapter'));
  assert.ok(coastIds.has('pack-reef-water-shoes'));
  assert.ok(coastIds.has('pack-waterproof-pouch'));
  assert.ok(!coastIds.has('pack-yellow-fever-card'));
  assert.ok(!coastIds.has('pack-warm-fleece'));
  assert.ok(!coastIds.has('pack-soft-duffel-15kg'));
  assert.ok(!coastIds.has('pack-rain-shell'));
  assert.equal(coastPlan.packedCount, 2);

  const crossBorderRainPlan = buildSmartPackingPlan({
    savedPackageIds: ['kenya-tanzania-combo'],
    travelDate: '2026-11-10',
    checkedIds: ['pack-yellow-fever-card', 'custom-1'],
    customItems: [
      {
        id: 'custom-1',
        title: 'Extra 200-400mm Telephoto Battery',
        category: 'power-adapters',
      },
    ],
    language: 'de',
  });

  const borderIds = new Set(crossBorderRainPlan.items.map((item) => item.id));
  assert.ok(borderIds.has('pack-yellow-fever-card'));
  assert.ok(borderIds.has('pack-soft-duffel-15kg'));
  assert.ok(borderIds.has('pack-warm-fleece'));
  assert.ok(borderIds.has('pack-rain-shell'));
  assert.ok(borderIds.has('custom-1'));
  assert.ok(!borderIds.has('pack-reef-water-shoes'));
  assert.equal(crossBorderRainPlan.packedCount, 2);

  const germanFleece = crossBorderRainPlan.items.find(
    (item) => item.id === 'pack-warm-fleece'
  );
  assert.ok(germanFleece?.title.includes('Fleece'));
});

test('sanitizeCheckedPackingIds and sanitizeCustomPackingItems guard malformed storage payloads', () => {
  assert.deepEqual(
    sanitizeCheckedPackingIds(['a', 'b', 'a', '', 42, null]),
    ['a', 'b']
  );
  assert.deepEqual(sanitizeCheckedPackingIds('not-an-array'), []);

  const custom = sanitizeCustomPackingItems([
    { id: 'c1', title: 'Prescription EpiPen', category: 'health-medical' },
    { id: 'c1', title: 'Duplicate ID', category: 'health-medical' },
    { id: 'c2', title: '   ', category: 'coast-gear' },
    { id: 'c3', title: 'Travel Pillow', category: 'invalid-cat' },
  ]);
  assert.equal(custom.length, 2);
  assert.equal(custom[0].category, 'health-medical');
  assert.equal(custom[1].category, 'safari-clothing');
});

test('buildPackingWhatsAppMessage and generateSmartPackingPdfBytes produce valid multi-lang outputs & PDF bytes', () => {
  const plan = buildSmartPackingPlan({
    savedPackageIds: ['bush-beach-combo', 'serengeti-tanzania'],
    travelDate: '2026-12-20',
    checkedIds: ['pack-malaria-prophylaxis'],
    language: 'en',
  });

  const wa = buildPackingWhatsAppMessage({
    language: 'en',
    plan,
    travelers: 3,
    travelDate: '2026-12-20',
  });
  assert.ok(wa.includes('Cradle and Trails Tours'));
  assert.ok(wa.includes('malaria prophylaxis'));
  assert.ok(wa.includes('3 travelers'));

  const swWa = buildPackingWhatsAppMessage({
    language: 'sw',
    plan,
    travelers: 2,
    travelDate: '2026-12-20',
  });
  assert.ok(swWa.includes('Habari Cradle and Trails Tours'));

  const bytes = generateSmartPackingPdfBytes({
    plan,
    language: 'en',
    travelers: 2,
    travelDate: '2026-12-20',
  });
  assert.ok(bytes.length > 2000, 'Expected substantial printable checklist PDF');
  const header = new TextDecoder().decode(bytes.slice(0, 5));
  assert.equal(header, '%PDF-');
});
