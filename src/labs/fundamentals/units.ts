import { fromDigits } from '../shared/units.ts';
export { groupDigits, formatAmount as formatUnits } from '../shared/units.ts';

export function parseUnits(value: string, decimals: number): bigint {
  const text = String(value).trim().replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(text)) {
    throw new Error('Masukkan nol atau angka positif tanpa pemisah ribuan, misalnya 1,5.');
  }
  if (text.length > 100) throw new Error('Gunakan paling banyak 100 karakter di lab ini.');
  const parts = text.split('.');
  const whole = parts[0];
  const fraction = parts[1] || '';
  if (fraction.length > decimals) {
    throw new Error('Jumlah desimal melebihi ' + decimals + ' digit untuk satuan ini.');
  }
  return fromDigits(whole, fraction, decimals);
}
