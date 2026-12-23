import { $, $$ } from '../../lib/dom';
import { setStatus } from '../shared/status';

export function initCastLab() {
  const buttons = $$('[data-cast]');
  if (!buttons.length) return;

  const output = $('#cast-out');
  const status = $('#cast-status');
  let block = 1;
  let total = 0n;
  let lastTx = '';
  let sendCount = 0;

  const setActive = (button) => {
    buttons.forEach((item) => item.setAttribute('aria-pressed', item === button ? 'true' : 'false'));
  };

  const actions = {
    block: () => {
      if (output) output.textContent = '$ cast block-number --rpc-url localhost\n' + block;
      setStatus(status, 'Nomor blok terbaru di node lokal.', '');
    },
    balance: () => {
      if (output)
        output.textContent =
          '$ cast balance 0x5FbD...0Aa3 --ether --rpc-url localhost\n' + sendCount + '.000000000000000000';
      setStatus(status, 'Saldo ETH vault. Di simulasi ini semua ETH masuk lewat deposit().', '');
    },
    call: () => {
      if (output)
        output.textContent =
          '$ cast call 0x5FbD...0Aa3 "totalDeposits()(uint256)" --rpc-url localhost\n' + total.toString();
      setStatus(status, 'totalDeposits() dibaca tanpa transaksi. Nilainya dalam wei.', '');
    },
    storage: () => {
      const hex = '0x' + total.toString(16).padStart(64, '0');
      if (output) output.textContent = '$ cast storage 0x5FbD...0Aa3 2 --rpc-url localhost\n' + hex;
      setStatus(
        status,
        'Slot 2 menyimpan totalDeposits dalam heksadesimal. Periksa urutannya lewat forge inspect MiniVault storageLayout.',
        '',
      );
    },
    send: () => {
      total += 1000000000000000000n;
      block += 1;
      sendCount += 1;
      lastTx = '0x...' + String(sendCount).padStart(8, 'b');
      if (output) {
        output.textContent =
          '$ cast send 0x5FbD...0Aa3 "deposit()" --value 1ether \\\n  --unlocked --from 0xf39F...2266 --rpc-url localhost\n\n' +
          'blockNumber: ' +
          block +
          '\nstatus: 1 (success)\ntransactionHash: ' +
          lastTx;
      }
      setStatus(status, 'Deposit 1 ETH terkirim. totalDeposits naik dan blok bertambah.', 'is-good');
    },
    receipt: () => {
      if (!lastTx) {
        if (output) output.textContent = 'Belum ada hash transaksi. Jalankan cast send dulu.';
        setStatus(status, 'Belum ada transaksi untuk diperiksa.', 'is-bad');
        return;
      }
      if (output) output.textContent = '$ cast receipt ' + lastTx + ' status --rpc-url localhost\n1';
      setStatus(
        status,
        'Status 1 berarti transaksi berhasil. Status 0 berarti eksekusi gagal, misalnya karena revert atau kehabisan gas.',
        'is-good',
      );
    },
  };

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      setActive(button);
      const action = actions[button.dataset.cast];
      if (action) action();
    });
  });
}
