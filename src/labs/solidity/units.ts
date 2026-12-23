import { fromDigits, formatAmount } from '../shared/units.ts';

export const weiPerEth = 10n ** 18n;

export function parseWei(raw: string): bigint | null {
  const text = raw.trim().replace(',', '.');
  if (text.length > 80 || !/^(?:\d+(?:\.\d{0,18})?|\.\d{1,18})$/.test(text)) return null;
  const [whole, fraction = ''] = text.split('.');
  return fromDigits(whole, fraction, 18);
}

export function formatEth(value: bigint): string {
  return formatAmount(value, 18, ',');
}

export function wholeAmount(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const value = Number(raw);
  return Number.isSafeInteger(value) && value >= 0 ? value : null;
}
