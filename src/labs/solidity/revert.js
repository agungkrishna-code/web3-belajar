import { $ } from '../../lib/dom';
import { emptyLog, prependLog } from '../shared/log';
import { wholeAmount } from './units';

export function initRevertLab() {
  const run = $('#revert-run');
  if (!run) return;

  const amountInput = $('#revert-amount');
  const who = $('#revert-who');
  const status = $('#revert-status');
  const log = $('#revert-log');
  let ownerBalance = 100;

  emptyLog(log, 'Belum ada panggilan. Saldo kontrak: 100.');

  run.addEventListener('click', () => {
    const amount = wholeAmount(amountInput.value);
    const isOwner = who.value === 'owner';
    const available = isOwner ? ownerBalance : 0;

    if (amount === null) {
      status.textContent = 'Masukkan kredit bulat dari 0 sampai 9.007.199.254.740.991.';
      status.className = 'status is-bad';
      return;
    }

    if (amount === 0) {
      status.textContent = 'revert JumlahNol(). Saldo tetap ' + available + '.';
      status.className = 'status is-bad';
      prependLog(log, 'bad', 'revert JumlahNol()');
      return;
    }

    if (amount > available) {
      status.textContent =
        'revert SaldoKurang(' + amount + ', ' + available + '). State kembali, gas tetap dibayar.';
      status.className = 'status is-bad';
      prependLog(log, 'bad', 'revert SaldoKurang(' + amount + ', ' + available + ')');
      return;
    }

    ownerBalance -= amount;
    who.options[0].textContent = 'Pemilik saldo (' + ownerBalance + ')';
    status.textContent =
      'Berhasil menarik ' + amount + '. Sisa saldo pemilik: ' + ownerBalance + '. Event Withdrawn tercatat.';
    status.className = 'status is-good';
    prependLog(log, 'ok', 'Withdrawn(' + amount + ') · sisa ' + ownerBalance);
  });
}
