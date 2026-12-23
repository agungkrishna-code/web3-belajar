import { $ } from '../../lib/dom';
import { calculator } from './calculators.js';
import { amount, fmt, status, text } from './inputs.js';

function invariant() {
  let seed = amount('inv-seed');
  function random(limit) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return Math.floor((seed / 4294967296) * limit);
  }
  const accounts = [0, 0, 0];
  let assets = $('#inv-mode').value === 'donation' ? 7 : 0;
  let owed = 0;
  let sum = 0;
  let operations = 0;
  let ok = true;
  while (operations < 600 && ok) {
    const user = random(accounts.length);
    const withdraw = accounts[user] > 0 && random(2) === 1;
    const delta = withdraw ? -(1 + random(Math.min(100, accounts[user]))) : 1 + random(100);
    accounts[user] += delta;
    assets += delta;
    owed += delta;
    sum = accounts.reduce((total, balance) => total + balance, 0);
    operations++;
    ok = sum === owed && assets >= owed;
  }
  text('inv-assets', fmt(assets));
  text('inv-owed', fmt(owed));
  text('inv-ops', fmt(operations));
  text('inv-verdict', ok ? 'Terpenuhi' : 'Tidak cocok');
  status(
    'inv-status',
    `Saldo akun: ${accounts.map(fmt).join(' + ')} = ${fmt(sum)} wei. Selisih ETH vault dan kewajiban: ${fmt(assets - owed)} wei.`,
    ok,
  );
}

export function initInvariant() {
  calculator('inv', invariant);
}
