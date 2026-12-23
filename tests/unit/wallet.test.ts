import assert from 'node:assert/strict';
import test from 'node:test';
import { formatEth, parseEthInput } from '../../src/labs/nextjs/format.ts';
import { createSimulation } from '../../src/labs/nextjs/simulation.ts';

test('saldo dan event setoran menggunakan wei yang sama pada jaringan aktif', () => {
  const wallet = createSimulation();
  wallet.connect('acc1');
  const before = wallet.account?.balanceWei;
  assert.ok(before);
  const total = wallet.totalDepositsWei;
  const deposit = parseEthInput('0,010000000000000001');
  assert.ok(deposit);
  const receipt = wallet.deposit('acc1', deposit);
  assert.equal(wallet.account?.balanceWei, before - deposit - wallet.feeWei);
  assert.equal(wallet.totalDepositsWei, total + deposit);
  assert.equal(wallet.events[0].hash, receipt.hash);
  assert.equal(wallet.events[0].jumlah, deposit);
  assert.equal(formatEth(wallet.events[0].jumlah, 18), '0.010000000000000001');
  assert.equal(formatEth(wallet.events[0].jumlah), '0.01');
  wallet.setChain(31337);
  assert.equal(wallet.totalDepositsWei, 0n);
  assert.equal(wallet.events.length, 0);
  wallet.setChain(11155111);
  assert.equal(wallet.block, receipt.block);
});

test('setoran ditolak tanpa mengubah saldo, blok, dan riwayat', () => {
  const wallet = createSimulation();
  wallet.connect('acc1');
  const balance = wallet.account?.balanceWei;
  assert.ok(balance);
  const block = wallet.block;
  const events = wallet.events.length;
  assert.throws(() => wallet.deposit('acc2', 1n), /akun aktif/);
  assert.throws(() => wallet.deposit('acc1', balance), /Insufficient/);
  assert.throws(() => wallet.deposit('acc1', 0n), /ZeroAmount/);
  assert.equal(wallet.block, block);
  assert.equal(wallet.events.length, events);
  assert.equal(wallet.account?.balanceWei, balance);
  wallet.setChain(1);
  assert.throws(() => wallet.deposit('acc1', 1n), /Chain/);
  assert.throws(() => wallet.externalDeposit(1n));
  assert.equal(wallet.events.length, 0);
});
