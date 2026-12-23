import { formatAmount, fromDigits } from '../shared/units.ts';

export function formatNumber(value: number | bigint, maximumFractionDigits = 0): string {
  return new Intl.NumberFormat('id-ID', { maximumFractionDigits }).format(value);
}

export function parseUnits(text: string, decimals: number): bigint | null {
  const match = /^(\d+)(?:[.,](\d+))?$/.exec(text.trim());
  if (!match || match[1].length > 78) return null;
  const fraction = match[2] || '';
  if (fraction.length > decimals) return null;
  const value = fromDigits(match[1], fraction, decimals);
  return value < 2n ** 256n ? value : null;
}

export function formatUnits(value: bigint, decimals: number): string {
  return formatAmount(value, decimals, ',', true);
}
