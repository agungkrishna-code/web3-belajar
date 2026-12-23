import { formatAmount, fromDigits } from '../shared/units.ts';

export function formatEth(wei: bigint, digits = 4) {
  const scale = Math.min(18, Math.max(0, digits));
  return formatAmount(wei / 10n ** BigInt(18 - scale), scale);
}

export function shortAddress(address: string) {
  return address.slice(0, 6) + '...' + address.slice(-4);
}

export function parseEthInput(value: string) {
  const text = String(value).trim().replace(',', '.');
  if (!/^\d{1,50}(\.\d{1,18})?$/.test(text)) return null;
  const [whole, fraction = ''] = text.split('.');
  return fromDigits(whole, fraction, 18);
}
