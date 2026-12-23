import assert from 'node:assert/strict';
import test from 'node:test';
import { formatEth, parseWei, weiPerEth, wholeAmount } from '../../src/labs/solidity/units.ts';

test('parseWei accepts decimal commas, points and omitted zeroes', () => {
  assert.equal(parseWei(' 001,25 '), 1_250_000_000_000_000_000n);
  assert.equal(parseWei('.5'), 500_000_000_000_000_000n);
  assert.equal(parseWei('1.'), weiPerEth);
  assert.equal(parseWei('0'), 0n);
});

test('parseWei preserves the smallest unit even above the safe integer range', () => {
  assert.equal(parseWei('0.000000000000000001'), 1n);
  assert.equal(parseWei('9007199254740993,000000000000000001'), 9_007_199_254_740_993n * weiPerEth + 1n);
});

test('parseWei rejects malformed amounts and excess precision without rounding', () => {
  for (const raw of ['', ' ', '.', ',', '-1', '+1', '1e2', '1 2', '1,2.3', '1,,2', '0.0000000000000000001']) {
    assert.equal(parseWei(raw), null, raw);
  }
});

test('parseWei limits trimmed input to 80 characters and leaves uint range checks to the lab', () => {
  assert.equal(parseWei(` ${'9'.repeat(80)} `), (10n ** 80n - 1n) * weiPerEth);
  assert.equal(parseWei('9'.repeat(81)), null);
});

test("formatEth uses the vault's decimal comma and drops only trailing fractional zeroes", () => {
  assert.equal(formatEth(0n), '0');
  assert.equal(formatEth(10n * weiPerEth), '10');
  assert.equal(formatEth(1n), '0,000000000000000001');
  assert.equal(formatEth(1_050_000_000_000_000_000n), '1,05');
  for (const wei of [1n, weiPerEth - 1n, weiPerEth + 1n, (1n << 256n) - 1n]) {
    assert.equal(parseWei(formatEth(wei)), wei);
  }
});

test('wholeAmount accepts only nonnegative safe integers written as digits', () => {
  assert.equal(wholeAmount('0'), 0);
  assert.equal(wholeAmount('007'), 7);
  assert.equal(wholeAmount('9007199254740991'), Number.MAX_SAFE_INTEGER);
  for (const raw of ['', '-1', '1.0', '1e3', ' 1', '9007199254740992']) {
    assert.equal(wholeAmount(raw), null, raw);
  }
});
