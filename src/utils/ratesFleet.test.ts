import test from 'node:test';
import assert from 'node:assert/strict';
import { TOUR_PACKAGES } from '../data/tours';
import {
  DEFAULT_USD_TO_KES_RATE,
  OFFICIAL_COMPANY_NAME,
  applyRatesToPackages,
  buildCurrencyRatesFromKes,
  calculateRateFinancials,
  createDefaultRatesFleetConfig,
  formatUsdAndKes,
  getActiveDriverLabels,
  getActiveVehicleLabels,
  sanitizeRatesFleetConfig,
} from './ratesFleet';

test('createDefaultRatesFleetConfig seeds Cradle and Trails Tours Ltd official packages, 130.00 KES rate, drivers, and fleet', () => {
  const cfg = createDefaultRatesFleetConfig();
  assert.equal(cfg.companyName, OFFICIAL_COMPANY_NAME);
  assert.equal(cfg.usdToKesRate, DEFAULT_USD_TO_KES_RATE);
  assert.equal(cfg.depositPercent, 30);
  assert.equal(cfg.packageRates.length, TOUR_PACKAGES.length);
  assert.ok(cfg.drivers.length >= 4);
  assert.ok(cfg.vehicles.length >= 4);
  assert.ok(getActiveDriverLabels(cfg).some((d) => d.includes('Hassan Mwangi')));
  assert.ok(getActiveVehicleLabels(cfg).some((v) => v.includes('KDL 814G')));
});

test('calculateRateFinancials computes automatic USD and KES totals, deposits, balances due, and promo discounts', () => {
  const standard = calculateRateFinancials({
    unitPriceUsd: 950,
    privateUpgradePerGuestUsd: 240,
    travelers: 2,
    roomPreference: 'shared',
    usdToKesRate: 130,
    depositPercent: 30,
  });

  assert.equal(standard.totalUsd, 1900);
  assert.equal(standard.totalKes, 247000);
  assert.equal(standard.depositUsd, 570);
  assert.equal(standard.depositKes, 74100);
  assert.equal(standard.balanceDueUsd, 1330);
  assert.equal(standard.balanceDueKes, 172900);

  const fxUpdated = calculateRateFinancials({
    unitPriceUsd: 950,
    privateUpgradePerGuestUsd: 240,
    travelers: 2,
    roomPreference: 'private',
    promoCode: 'CRADLE10',
    usdToKesRate: 135,
    customDepositUsd: 800,
  });

  // (950 + 240) * 2 = 2380; -10% = 2142; totalKes = 2142 * 135 = 289170
  assert.equal(fxUpdated.totalUsd, 2142);
  assert.equal(fxUpdated.totalKes, 289170);
  assert.equal(fxUpdated.depositUsd, 800);
  assert.equal(fxUpdated.depositKes, 108000);
  assert.equal(fxUpdated.balanceDueUsd, 1342);
  assert.equal(fxUpdated.balanceDueKes, 181170);
  assert.equal(formatUsdAndKes(1900, 130), '$1,900 · KES 247,000');
});

test('sanitizeRatesFleetConfig, buildCurrencyRatesFromKes, and applyRatesToPackages sync edits safely', () => {
  const sanitized = sanitizeRatesFleetConfig({
    usdToKesRate: 134.5,
    depositPercent: 40,
    packageRates: [
      { id: 'bush-safari', priceUsd: 500, privateUpgradePerGuestUsd: 180, isActive: true },
    ],
    drivers: [
      { id: 'd1', name: 'Peter Njoroge', phone: '+254 700 111 222', languages: 'EN/SW', licenseBadge: 'KPSGA', isActive: true },
      { id: 'd2', name: 'Inactive Guide', isActive: false },
    ],
    vehicles: [
      { id: 'v1', label: 'Land Cruiser KDP 111Z', plate: 'KDP 111Z', capacity: 6, vehicleType: '4x4', isActive: true },
    ],
  });

  assert.equal(sanitized.usdToKesRate, 134.5);
  assert.equal(sanitized.depositPercent, 40);
  assert.equal(getActiveDriverLabels(sanitized).length, 1);
  assert.ok(getActiveDriverLabels(sanitized)[0].includes('Peter Njoroge'));
  assert.deepEqual(getActiveVehicleLabels(sanitized), ['Land Cruiser KDP 111Z']);

  const ratesMap = buildCurrencyRatesFromKes(sanitized.usdToKesRate);
  assert.equal(ratesMap.KES, 134.5);
  assert.equal(ratesMap.USD, 1);

  const syncedPackages = applyRatesToPackages(TOUR_PACKAGES, sanitized);
  const bush = syncedPackages.find((p) => p.id === 'bush-safari');
  assert.equal(bush?.priceUsd, 500);
  assert.equal(bush?.privateUpgradePerGuestUsd, 180);

  // Invalid FX bounds fall back to 130.00
  const invalidFx = sanitizeRatesFleetConfig({ usdToKesRate: -10 });
  assert.equal(invalidFx.usdToKesRate, DEFAULT_USD_TO_KES_RATE);
});
