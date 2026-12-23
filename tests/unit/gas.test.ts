import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateBatch, calculateGas } from '../../src/labs/docs/fees.ts';
import { formatNumber, formatUnits, parseUnits } from '../../src/labs/docs/units.ts';
import * as fundamentals from '../../src/labs/fundamentals/units.ts';

const transfer = { limit: '21000', used: '21000', base: '25', priority: '2', cap: '40' };

test('format nilai tanpa desimal dan tanda negatif tetap utuh', () => {
  assert.equal(formatUnits(21000n, 0), '21.000');
  assert.equal(formatUnits(-1n, 9), '-0,000000001');
  assert.equal(fundamentals.formatUnits(21000n, 0), '21000');
});

test('biaya transfer dan token memakai gas terpakai, bukan gas limit', () => {
  const result = calculateGas(transfer);
  assert.equal(result.state, 'executed');
  assert.equal(result.price, 27_000_000_000n);
  assert.equal(result.cost, 567_000_000_000_000n);
  assert.equal(result.maxCost, 840_000_000_000_000n);
  assert.equal(result.difference, 273_000_000_000_000n);
  assert.equal(result.outOfGas, false);
  assert.equal(result.tipLimited, false);

  const token = calculateGas({ ...transfer, limit: '60000', used: '51000' });
  assert.equal(token.state, 'executed');
  assert.equal(token.gasUsed, 51_000n);
  assert.equal(formatUnits(token.cost, 18), '0,001377');
});

test('max fee membatasi tip hingga nol saat sama dengan base fee', () => {
  const capped = calculateGas({ ...transfer, cap: '26' });
  assert.equal(capped.state, 'executed');
  assert.equal(capped.tip, 1_000_000_000n);
  assert.equal(capped.tipLimited, true);
  assert.equal(formatUnits(capped.cost, 18), '0,000546');
  const exact = calculateGas({ ...transfer, cap: '25' });
  assert.equal(exact.state, 'executed');
  assert.equal(exact.tip, 0n);
  assert.equal(exact.difference, 0n);
});

test('max fee di bawah base fee hanya menghasilkan batas biaya', () => {
  assert.deepEqual(calculateGas({ ...transfer, cap: '24' }), {
    state: 'pending',
    maxCost: 504_000_000_000_000n,
  });
});

test('kehabisan gas menagih seluruh limit dengan harga efektif', () => {
  const result = calculateGas({ ...transfer, used: '21001' });
  assert.equal(result.state, 'executed');
  assert.equal(result.outOfGas, true);
  assert.equal(result.gasUsed, 21_000n);
  assert.equal(result.cost, 567_000_000_000_000n);
});

test('batas gas dan harga diperiksa sebelum simulasi', () => {
  assert.equal(calculateGas({ ...transfer, limit: '16777216' }).state, 'executed');
  for (const [fields, reason] of [
    [{ limit: '20999' }, 'gas'],
    [{ used: '20999' }, 'gas'],
    [{ used: '21000.0' }, 'gas'],
    [{ limit: '16777217' }, 'limit'],
    [{ base: '0' }, 'price'],
    [{ priority: '-1' }, 'price'],
    [{ cap: '1e3' }, 'price'],
    [{ base: '0.0000000001' }, 'price'],
    [{ cap: '1' }, 'tip'],
  ] as const) {
    assert.deepEqual(calculateGas({ ...transfer, ...fields }), { state: 'invalid', reason });
  }
});

test('harga pecahan gwei tetap presisi hingga satu wei', () => {
  const result = calculateGas({ ...transfer, base: '0,000000001', priority: '0', cap: '0.000000001' });
  assert.equal(result.state, 'executed');
  assert.equal(result.price, 1n);
  assert.equal(result.cost, 21_000n);
  assert.equal(formatUnits(result.cost, 18), '0,000000000000021');
  assert.equal(parseUnits(String(2n ** 256n - 1n), 0), 2n ** 256n - 1n);
  assert.equal(parseUnits(String(2n ** 256n), 0), null);
});

test('batch baru menambah biaya tetap setelah 1.000 transaksi', () => {
  assert.deepEqual(calculateBatch(1000), { batches: 1, fixedCost: 1000, lastBatch: 1000, average: 1 });
  const next = calculateBatch(1100);
  assert.equal(next.batches, 2);
  assert.equal(next.lastBatch, 100);
  assert.equal(next.fixedCost, 2000);
  assert.equal(formatNumber(next.average, 3), '1,818');
  assert.equal(calculateBatch(5000).lastBatch, 1000);
});

test('lab pondasi mempertahankan satu wei, titik desimal, dan pesan kesalahan', () => {
  const wei = fundamentals.parseUnits('1,000000000000000001', 18);
  assert.equal(wei, 1_000_000_000_000_000_001n);
  assert.equal(fundamentals.formatUnits(wei, 18), '1.000000000000000001');
  assert.equal(fundamentals.groupDigits(String(wei)), '1.000.000.000.000.000.001');
  assert.throws(() => fundamentals.parseUnits('1.001', 2), /melebihi 2 digit/);
});
