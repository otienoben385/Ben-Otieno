export type CurrencyCode = 'USD' | 'EUR' | 'KES' | 'TZS';

export type CurrencyRateMap = Record<CurrencyCode, number>;

export interface CurrencyMetadata {
  code: CurrencyCode;
  label: string;
  shortLabel: string;
  symbol: string;
  name: string;
  fractionDigits: number;
}

export const CURRENCY_STORAGE_KEY = 'cradle_trails_currency';

export const DEFAULT_CURRENCY_RATES: CurrencyRateMap = {
  USD: 1,
  EUR: 0.92,
  KES: 130,
  TZS: 2650,
};

export const CURRENCY_OPTIONS: CurrencyMetadata[] = [
  {
    code: 'USD',
    label: 'USD ($)',
    shortLabel: 'USD',
    symbol: '$',
    name: 'US Dollar',
    fractionDigits: 0,
  },
  {
    code: 'EUR',
    label: 'EUR (€)',
    shortLabel: 'EUR',
    symbol: '€',
    name: 'Euro',
    fractionDigits: 0,
  },
  {
    code: 'KES',
    label: 'KES',
    shortLabel: 'KES',
    symbol: 'KES',
    name: 'Kenyan Shilling',
    fractionDigits: 0,
  },
  {
    code: 'TZS',
    label: 'TZS',
    shortLabel: 'TZS',
    symbol: 'TZS',
    name: 'Tanzanian Shilling',
    fractionDigits: 0,
  },
];

const CURRENCY_LOOKUP = new Set<string>(['USD', 'EUR', 'KES', 'TZS']);

export function resolveCurrencyCode(raw?: string | null): CurrencyCode {
  if (!raw) return 'USD';
  const normalized = raw.trim().toUpperCase();
  if (CURRENCY_LOOKUP.has(normalized)) {
    return normalized as CurrencyCode;
  }
  return 'USD';
}

export function convertCurrency(
  amount: number,
  from: CurrencyCode,
  to: CurrencyCode,
  rates: CurrencyRateMap = DEFAULT_CURRENCY_RATES
): number {
  if (!Number.isFinite(amount)) return 0;
  if (from === to) return Math.round(amount);

  const fromRate = rates[from];
  const toRate = rates[to];
  if (!fromRate || !toRate || fromRate <= 0 || toRate <= 0) {
    return Math.round(amount);
  }

  const amountInUsd = amount / fromRate;
  return Math.round(amountInUsd * toRate);
}

export function convertFromUsd(
  amountUsd: number,
  currency: CurrencyCode,
  rates: CurrencyRateMap = DEFAULT_CURRENCY_RATES
): number {
  return convertCurrency(amountUsd, 'USD', currency, rates);
}

export function formatConvertedAmount(
  amount: number,
  currency: CurrencyCode
): string {
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0;
  const formattedNumber = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(safeAmount);

  switch (currency) {
    case 'KES':
      return `KES ${formattedNumber}`;
    case 'TZS':
      return `TZS ${formattedNumber}`;
    case 'EUR':
      return `€${formattedNumber}`;
    case 'USD':
    default:
      return `$${formattedNumber}`;
  }
}

export function formatCurrency(
  amountUsd: number,
  currency: CurrencyCode,
  rates: CurrencyRateMap = DEFAULT_CURRENCY_RATES
): string {
  const converted = convertFromUsd(amountUsd, currency, rates);
  return formatConvertedAmount(converted, currency);
}

export function formatRateSummary(
  currency: CurrencyCode,
  rates: CurrencyRateMap = DEFAULT_CURRENCY_RATES
): string {
  const rate = rates[currency];
  switch (currency) {
    case 'EUR':
      return `1 USD = €${rate.toFixed(2)}`;
    case 'KES':
      return `1 USD = ${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(rate)} KES`;
    case 'TZS':
      return `1 USD = ${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(rate)} TZS`;
    case 'USD':
    default:
      return '1 USD = $1.00';
  }
}

export interface CurrencyConversionEntry {
  code: CurrencyCode;
  label: string;
  symbol: string;
  name: string;
  numericValue: number;
  formattedValue: string;
}

export function parseArbitraryAmount(rawInput: string): number {
  const cleaned = rawInput.replace(/[^0-9.]/g, '');
  if (!cleaned) return 0;
  const parsed = Number.parseFloat(cleaned);
  if (!Number.isFinite(parsed) || parsed < 0) return 0;
  return Math.min(1_000_000_000, parsed);
}

export function convertAcrossAllCurrencies(
  amount: number,
  from: CurrencyCode,
  rates: CurrencyRateMap = DEFAULT_CURRENCY_RATES
): CurrencyConversionEntry[] {
  const safeAmount = Number.isFinite(amount) && amount >= 0 ? amount : 0;
  return CURRENCY_OPTIONS.map((meta) => {
    const numericValue = convertCurrency(safeAmount, from, meta.code, rates);
    return {
      code: meta.code,
      label: meta.label,
      symbol: meta.symbol,
      name: meta.name,
      numericValue,
      formattedValue: formatConvertedAmount(numericValue, meta.code),
    };
  });
}
