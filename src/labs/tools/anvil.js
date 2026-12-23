import { $ } from '../../lib/dom';
import { setStatus } from '../shared/status';

export function initAnvilLab() {
  const table = $('#anvil-accounts');
  if (!table) return;

  const from = $('#anvil-from');
  const to = $('#anvil-to');
  const send = $('#anvil-send');
  const mine = $('#anvil-mine');
  const reset = $('#anvil-reset');
  const blockEl = $('#anvil-block');
  const status = $('#anvil-status');
  const output = $('#anvil-out');

  const initial = [
    { label: 'account-0', addr: '0xf39F...2266', balance: 10000, nonce: 0 },
    { label: 'account-1', addr: '0x7099...79C8', balance: 10000, nonce: 0 },
    { label: 'account-2', addr: '0x3C44...93BC', balance: 10000, nonce: 0 },
  ];

  let accounts = initial.map((item) => ({ ...item }));
  let block = 0;
  let txCount = 0;

  const render = () => {
    table.innerHTML = accounts
      .map((item) => {
        return (
          '<tr><td>' +
          item.label +
          '</td><td><code>' +
          item.addr +
          '</code></td><td>' +
          item.balance.toFixed(2) +
          ' ETH</td><td>' +
          item.nonce +
          '</td></tr>'
        );
      })
      .join('');
    if (blockEl) blockEl.textContent = 'blok ' + block;
  };

  const resetNode = () => {
    accounts = initial.map((item) => ({ ...item }));
    block = 0;
    txCount = 0;
    render();
    if (output) output.textContent = '$ anvil\nListening on 127.0.0.1:8545\nChain ID: 31337';
    setStatus(status, 'Node direset. Saldo awal 10.000 ETH per akun.', '');
  };

  if (send) {
    send.addEventListener('click', () => {
      const fromIndex = Number(from.value);
      const toIndex = Number(to.value);
      if (fromIndex === toIndex) {
        setStatus(status, 'Pilih akun pengirim dan penerima yang berbeda.', 'is-bad');
        return;
      }
      const source = accounts[fromIndex];
      const target = accounts[toIndex];
      if (source.balance < 1) {
        setStatus(status, 'Saldo pengirim tidak cukup.', 'is-bad');
        return;
      }
      source.balance -= 1;
      target.balance += 1;
      source.nonce += 1;
      block += 1;
      txCount += 1;
      render();
      const hash = '0x' + String(txCount).padStart(64, 'a');
      if (output) {
        output.textContent =
          '$ cast send ' +
          target.addr +
          ' --value 1ether --unlocked --from ' +
          source.addr +
          ' --rpc-url http://127.0.0.1:8545\n' +
          'tx hash: 0x...' +
          hash.slice(-8) +
          '\n' +
          'block: ' +
          block +
          '\n' +
          'gas used: 21000\n' +
          'status: 1 (success)';
      }
      setStatus(
        status,
        '1 ETH berpindah dari ' +
          source.label +
          ' ke ' +
          target.label +
          '. Nonce pengirim menjadi ' +
          source.nonce +
          '.',
        'is-good',
      );
    });
  }

  if (mine) {
    mine.addEventListener('click', () => {
      block += 1;
      render();
      if (output) {
        output.textContent =
          '$ cast rpc anvil_mine\nblock: ' + block + '\n\nTidak ada transaksi, hanya blok baru.';
      }
      setStatus(status, 'Blok ' + block + ' ditambang tanpa transaksi.', '');
    });
  }

  if (reset) reset.addEventListener('click', resetNode);
  resetNode();
}
