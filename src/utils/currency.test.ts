import test from 'node:test';
import assert from 'node:assert/strict';
import { DESTINATIONS, TOUR_PACKAGES } from '../data/tours';
import {
  CURRENCY_OPTIONS,
  DEFAULT_CURRENCY_RATES,
  convertAcrossAllCurrencies,
  convertCurrency,
  convertFromUsd,
  formatConvertedAmount,
  formatCurrency,
  formatRateSummary,
  parseArbitraryAmount,
  resolveCurrencyCode,
} from './currency';
import { buildWhatsAppPaymentUrl } from './travelLogic';

test('resolveCurrencyCode normalizes valid codes and falls back to USD', () => {
  assert.equal(resolveCurrencyCode('USD'), 'USD');
  assert.equal(resolveCurrencyCode('eur'), 'EUR');
  assert.equal(resolveCurrencyCode(' kes '), 'KES');
  assert.equal(resolveCurrencyCode('tzs'), 'TZS');
  assert.equal(resolveCurrencyCode('GBP'), 'USD');
  assert.equal(resolveCurrencyCode(''), 'USD');
  assert.equal(resolveCurrencyCode(null), 'USD');
  assert.equal(resolveCurrencyCode(undefined), 'USD');
});

test('CURRENCY_OPTIONS includes USD, EUR, KES, and TZS in navbar order', () => {
  assert.deepEqual(
    CURRENCY_OPTIONS.map((c) => c.code),
    ['USD', 'EUR', 'KES', 'TZS']
  );
});

test('convertFromUsd and convertCurrency convert accurately across USD, EUR, KES, and TZS', () => {
  assert.equal(convertFromUsd(950, 'USD'), 950);
  assert.equal(convertFromUsd(950, 'EUR'), 874);
  assert.equal(convertFromUsd(950, 'KES'), 123500);
  assert.equal(convertFromUsd(950, 'TZS'), 2517500);

  // Bidirectional & cross-currency conversion
  assert.equal(convertCurrency(265000, 'TZS', 'USD'), 100);
  assert.equal(convertCurrency(13000, 'KES', 'TZS'), 265000);
  assert.equal(convertCurrency(92, 'EUR', 'KES'), 13000);

  // Non-finite inputs return 0 safely
  assert.equal(convertCurrency(Number.NaN, 'USD', 'KES'), 0);

  // Custom rates override works
  const customRates = { ...DEFAULT_CURRENCY_RATES, TZS: 2700 };
  assert.equal(convertFromUsd(100, 'TZS', customRates), 270000);
});

test('formatCurrency, formatConvertedAmount, and formatRateSummary format every supported currency cleanly', () => {
  assert.equal(formatCurrency(1200, 'USD'), '$1,200');
  assert.equal(formatCurrency(1200, 'EUR'), '€1,104');
  assert.equal(formatCurrency(1200, 'KES'), 'KES 156,000');
  assert.equal(formatCurrency(1200, 'TZS'), 'TZS 3,180,000');

  assert.equal(formatConvertedAmount(2517500, 'TZS'), 'TZS 2,517,500');

  assert.equal(formatRateSummary('USD'), '1 USD = $1.00');
  assert.equal(formatRateSummary('EUR'), '1 USD = €0.92');
  assert.equal(formatRateSummary('KES'), '1 USD = 130 KES');
  assert.equal(formatRateSummary('TZS'), '1 USD = 2,650 TZS');
});

test('all tour packages and destinations carry valid positive USD base prices for real-time conversion', () => {
  for (const pkg of TOUR_PACKAGES) {
    assert.ok(pkg.priceUsd > 0, `Package ${pkg.id} priceUsd should be positive`);
    assert.ok(formatCurrency(pkg.priceUsd, 'TZS').startsWith('TZS '));
  }
  for (const dest of DESTINATIONS) {
    assert.ok(dest.startingPriceUsd > 0, `Destination ${dest.id} startingPriceUsd should be positive`);
    assert.ok(formatCurrency(dest.startingPriceUsd, 'KES').startsWith('KES '));
  }
});

test('buildWhatsAppPaymentUrl formats converted currency plus base USD when non-USD currency is active', () => {
  const tzsUrl = decodeURIComponent(
    buildWhatsAppPaymentUrl({
      guestName: 'Amina Hassan',
      phone: '+255712345678',
      packageLabel: 'Serengeti, Tanzania',
      amountUsd: 285,
      method: 'mpesa',
      plan: 'deposit',
      referenceId: 'CT-SER-AM2026',
      currency: 'TZS',
    })
  );
  assert.ok(tzsUrl.includes('TZS 755,250 ($285 USD)'));
});

test('parseArbitraryAmount and convertAcrossAllCurrencies power interactive mini-converter popup', () => {
  assert.equal(parseArbitraryAmount('1,250'), 1250);
  assert.equal(parseArbitraryAmount('  500.50 USD '), 500.5);
  assert.equal(parseArbitraryAmount('invalid'), 0);

  const fromKes = convertAcrossAllCurrencies(13000, 'KES');
  assert.equal(fromKes.length, 4);
  assert.equal(fromKes.find((c) => c.code === 'USD')?.numericValue, 100);
  assert.equal(fromKes.find((c) => c.code === 'USD')?.formattedValue, '$100');
  assert.equal(fromKes.find((c) => c.code === 'EUR')?.formattedValue, '€92');
  assert.equal(fromKes.find((c) => c.code === 'KES')?.formattedValue, 'KES 13,000');
  assert.equal(fromKes.find((c) => c.code === 'TZS')?.formattedValue, 'TZS 265,000');
});
