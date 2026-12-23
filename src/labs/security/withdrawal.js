import { $ } from '../../lib/dom';
import { checked, resetInputs, status, text } from './inputs.js';

export function initWithdrawal() {
  const root = $('#lab-reentrancy');
  if (!root) return;
  const paint = (sent) => {
    text('re-vault', `${4 - sent} ETH`);
    text('re-attacker', `${sent} ETH`);
    text('re-deposit', `${1 - sent} ETH`);
    text('re-profit', `${4 - sent} ETH`);
  };
  const clear = () => {
    paint(0);
    text('re-log', 'Belum ada penarikan.');
    status('re-status', 'Jalankan simulasi untuk melihat hasil pilihan ini.');
  };
  root.addEventListener('change', clear);
  $('#re-run').addEventListener('click', () => {
    const paused = checked('re-guard');
    const failed = checked('re-cei');
    paint(paused || failed ? 0 : 1);
    if (paused) {
      text('re-log', 'EnforcedPause(): penarikan berhenti sebelum perubahan saldo.');
      status('re-status', 'Vault dijeda. Pengiriman belum dicoba dan semua saldo tetap.', false);
      return;
    }
    const steps = [
      'Vault aktif. Saldo akun cukup untuk menarik 1 ETH.',
      'Catatan sementara: saldo akun 0 ETH, total setoran 3 ETH.',
      failed
        ? 'TransferFailed(): perubahan dibatalkan.'
        : 'Transfer berhasil. Withdrawn mencatat akun dan 1 ETH dalam wei.',
    ];
    text('re-log', steps.join('\n'));
    status(
      're-status',
      failed
        ? 'Penerima menolak ETH. Saldo akun kembali ke 1 ETH dan total setoran kembali ke 4 ETH.'
        : 'Akun menerima 1 ETH. Saldo akun lain tetap berjumlah 3 ETH.',
      !failed,
    );
  });
  $('#re-reset').addEventListener('click', () => {
    resetInputs(root);
    clear();
  });
}
