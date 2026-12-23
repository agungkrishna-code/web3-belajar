import { parseUnits } from './units.ts';

interface GasInput {
  limit: string;
  used: string;
  base: string;
  priority: string;
  cap: string;
}

export function calculateGas(input: GasInput) {
  const gasLimit = parseUnits(input.limit, 0);
  const needed = parseUnits(input.used, 0);
  const baseFee = parseUnits(input.base, 9);
  const tipCap = parseUnits(input.priority, 9);
  const maxFee = parseUnits(input.cap, 9);
  if (gasLimit === null || needed === null || gasLimit < 21000n || needed < 21000n) {
    return { state: 'invalid', reason: 'gas' } as const;
  }
  if (gasLimit > 16777216n) return { state: 'invalid', reason: 'limit' } as const;
  if (!baseFee || tipCap === null || maxFee === null) {
    return { state: 'invalid', reason: 'price' } as const;
  }
  if (maxFee < tipCap) return { state: 'invalid', reason: 'tip' } as const;

  const maxCost = gasLimit * maxFee;
  if (maxFee < baseFee) return { state: 'pending', maxCost } as const;

  const tip = maxFee < baseFee + tipCap ? maxFee - baseFee : tipCap;
  const price = baseFee + tip;
  const outOfGas = needed > gasLimit;
  const gasUsed = outOfGas ? gasLimit : needed;
  const cost = gasUsed * price;
  return {
    state: 'executed',
    maxCost,
    tip,
    price,
    gasUsed,
    cost,
    difference: maxCost - cost,
    outOfGas,
    tipLimited: tip < tipCap,
  } as const;
}

export function calculateBatch(count: number) {
  const batchSize = 1000;
  const batches = Math.max(1, Math.ceil(count / batchSize));
  const fixedCost = 1000 * batches;
  return {
    batches,
    fixedCost,
    lastBatch: count - (batches - 1) * batchSize,
    average: fixedCost / count,
  };
}
