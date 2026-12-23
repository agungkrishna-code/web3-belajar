export function fromDigits(whole: string, fraction: string, decimals: number): bigint {
  if (fraction.length > decimals) throw new RangeError('Terlalu banyak digit pecahan.');
  return BigInt((whole || '0') + fraction.padEnd(decimals, '0'));
}

export function formatAmount(value: bigint, decimals: number, separator = '.', grouped = false): string {
  const digits = (value < 0n ? -value : value).toString().padStart(decimals + 1, '0');
  const split = digits.length - decimals;
  const whole = digits.slice(0, split);
  const fraction = digits.slice(split).replace(/0+$/, '');
  return (
    (value < 0n ? '-' : '') + (grouped ? groupDigits(whole) : whole) + (fraction ? separator + fraction : '')
  );
}

export function groupDigits(text: string) {
  return text.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
