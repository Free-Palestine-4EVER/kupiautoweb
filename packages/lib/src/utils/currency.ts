import type { Currency } from '@kupi-auto/types';

export const CURRENCY_RATES: Record<Currency, number> = {
  BAM: 1,
  EUR: parseFloat(process.env.NEXT_PUBLIC_EUR_TO_BAM || '1.95583'),
  USD: parseFloat(process.env.NEXT_PUBLIC_USD_TO_BAM || '1.80'),
};

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  BAM: 'KM',
  EUR: '€',
  USD: '$',
};

export const CURRENCY_NAMES: Record<Currency, string> = {
  BAM: 'Konvertibilna marka',
  EUR: 'Euro',
  USD: 'US Dollar',
};

export function convertCurrency(amount: number, from: Currency, to: Currency): number {
  if (from === to) return amount;

  // Convert to BAM first, then to target currency
  const bamAmount = amount * CURRENCY_RATES[from];
  const targetAmount = bamAmount / CURRENCY_RATES[to];

  return Math.round(targetAmount * 100) / 100; // Round to 2 decimal places
}

export function formatCurrency(amount: number, currency: Currency = 'BAM'): string {
  const symbol = CURRENCY_SYMBOLS[currency];
  const formatter = new Intl.NumberFormat('bs-BA', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });

  return `${formatter.format(amount)} ${symbol}`;
}

export function formatCurrencyDetailed(amount: number, currency: Currency = 'BAM'): string {
  const symbol = CURRENCY_SYMBOLS[currency];
  const name = CURRENCY_NAMES[currency];
  const formatter = new Intl.NumberFormat('bs-BA', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });

  return `${formatter.format(amount)} ${symbol} (${name})`;
}

export function parseCurrencyString(value: string): { amount: number; currency: Currency } | null {
  // Remove spaces and normalize
  const normalized = value.replace(/\s/g, '').toLowerCase();

  // Extract number
  const numberMatch = normalized.match(/(\d{1,3}(?:[.,]\d{3})*(?:[.,]\d{2})?)/);
  if (!numberMatch) return null;

  const numberStr = numberMatch[1].replace(/[.,]/g, '');
  const amount = parseInt(numberStr);

  // Detect currency
  let currency: Currency = 'BAM';
  if (normalized.includes('€') || normalized.includes('eur')) {
    currency = 'EUR';
  } else if (normalized.includes('$') || normalized.includes('usd')) {
    currency = 'USD';
  } else if (normalized.includes('km') || normalized.includes('bam')) {
    currency = 'BAM';
  }

  return { amount, currency };
}

export function getCurrencyConversions(amount: number, fromCurrency: Currency): Partial<Record<Currency, string>> {
  const conversions: Partial<Record<Currency, string>> = {};

  for (const currency of Object.keys(CURRENCY_RATES) as Currency[]) {
    if (currency !== fromCurrency) {
      const converted = convertCurrency(amount, fromCurrency, currency);
      conversions[currency] = formatCurrency(converted, currency);
    }
  }

  return conversions;
}