import { $, $$ } from '../../lib/dom';
import { amount, fmt, resetInputs, status, text, validNumbers } from './inputs.js';

export function calculator(prefix, calculate, runId = `${prefix}-run`, resetId = `${prefix}-reset`) {
  const run = document.getElementById(runId);
  if (!run) return;
  const root = run.closest('.lab');
  const clear = () => {
    for (const dd of $$('dd', root)) dd.textContent = '-';
    for (const el of $$('[aria-invalid]', root)) el.removeAttribute('aria-invalid');
    if (prefix === 'int') status('int-arith-status', 'Jumlah belum dihitung.');
    status(`${prefix}-status`, `Tekan ${run.textContent} untuk melihat hasil.`);
  };
  root.addEventListener('input', clear);
  run.addEventListener('click', () => {
    clear();
    if (validNumbers(root, `${prefix}-status`)) calculate();
  });
  document.getElementById(resetId).addEventListener('click', () => {
    resetInputs(root);
    clear();
  });
}

function rounding() {
  const a = amount('int-value');
  const b = amount('int-add');
  const sum = a + b;
  const overflow = sum > 255;
  const revert = overflow && $('#int-mode').value === 'checked';
  text('int-result', revert ? 'Revert' : String(sum % 256));
  text('int-verdict', !overflow ? 'Dalam batas' : revert ? 'Melebihi batas' : 'Kembali ke rentang 8 bit');
  status(
    'int-arith-status',
    `${a} + ${b} = ${sum}. ${overflow ? 'Nilai ini melebihi batas 255.' : 'Hasil muat dalam uint8.'}`,
    !overflow,
  );

  const total = amount('int-total');
  const shares = amount('int-shares');
  const deposit = amount('int-deposit');
  const minted = Math.floor((deposit * shares) / total);
  const value = Math.floor((minted * total) / shares);
  text('int-minted', fmt(minted));
  text('int-value-out', `${fmt(value)} unit`);
  status(
    'int-status',
    minted === 0
      ? 'Tahan setoran. Pengguna tidak akan menerima share pada rasio ini.'
      : `Selisih terhadap setoran pada rasio awal: ${fmt(deposit - value)} unit. Cocokkan dengan minimum pengguna.`,
    minted > 0,
  );
}

function oracle() {
  const reference = amount('or-pool-eth');
  const price = amount('or-pool-usd');
  const age = amount('or-trade');
  const delta = Math.abs(price - reference);
  const reasons = [];
  if (age > amount('or-window')) reasons.push('Usia feed melebihi batas.');
  if (delta * 1000 > reference * Math.round(amount('or-threshold') * 10))
    reasons.push('Selisih harga melebihi toleransi.');
  text('or-base', `${fmt(reference)} USD`);
  text('or-spot', `${fmt(price)} USD`);
  text('or-dev', `${fmt((delta * 100) / reference)}%`);
  text('or-twap', `${fmt(age)} menit`);
  text('or-cost', `${fmt(delta)} USD`);
  text('or-verdict', reasons.length ? 'Tunda' : 'Dalam batas');
  status(
    'or-status',
    reasons.length
      ? `${reasons.join(' ')} Tunda keputusan dan minta data baru.`
      : 'Usia dan selisih harga memenuhi kedua batas simulasi.',
    !reasons.length,
  );
}

function swap() {
  const quote = amount('fr-amount');
  const output = amount('fr-attack');
  const minimum = Math.ceil((quote * (10000 - amount('fr-slippage'))) / 10000);
  const ok = output >= minimum;
  text('fr-clean', fmt(quote));
  text('fr-hit', fmt(output));
  text('fr-min', fmt(minimum));
  text('fr-result', ok ? 'Memenuhi batas' : 'Batalkan');
  text('fr-profit', fmt(output - minimum));
  status(
    'fr-status',
    ok
      ? `Hasil ${fmt(output)} unit memenuhi minimum ${fmt(minimum)} unit.`
      : `Kurang ${fmt(minimum - output)} unit dari minimum. Minta perkiraan baru.`,
    ok,
  );
}

function repayment() {
  const principal = amount('fl-amount');
  const fee = Math.ceil((principal * amount('fl-fee')) / 10000);
  const due = principal + fee;
  const shortfall = Math.max(0, due - amount('fl-ltv'));
  const gasShortfall = Math.max(0, amount('fl-gas') - amount('fl-inflation'));
  text('fl-cost', fmt(fee));
  text('fl-borrow', fmt(due));
  text('fl-collateral', fmt(shortfall));
  text('fl-profit', gasShortfall ? 'Kurang' : 'Cukup');
  const tokens = shortfall ? `Pelunasan kurang ${fmt(shortfall)} unit token.` : 'Dana pelunasan cukup.';
  const gas = gasShortfall ? `Anggaran gas kurang ${fmt(gasShortfall)} gwei.` : 'Gas sesuai anggaran.';
  status('fl-status', `${tokens} ${gas}`, !shortfall && !gasShortfall);
}

export function initCalculators() {
  calculator('int', rounding);
  calculator('or', oracle);
  calculator('fr', swap, 'fr-public', 'fr-private');
  calculator('fl', repayment);
}
