import { $, $$ } from '../../lib/dom';
import { emptyLog, prependLog } from '../shared/log';
import { wholeAmount } from './units';

export function initMultiTokenLab() {
  const wrap = $('#lab-erc1155');
  if (!wrap) return;

  const mint = $('#b1155-mint');
  const send = $('#b1155-send');
  const status = $('#b1155-status');
  const log = $('#b1155-log');
  const otherLabel = $('#b1155-other-label');
  const accountButtons = $$('[data-1155-account]', wrap);

  const inputs = {
    1: $('#b1155-gold-in'),
    2: $('#b1155-silver-in'),
    3: $('#b1155-pass-in'),
  };

  let account = 'alice';
  const balances = {
    alice: { 1: 0, 2: 0, 3: 0 },
    bob: { 1: 0, 2: 0, 3: 0 },
  };

  emptyLog(log, 'Belum ada TransferBatch.');

  const other = () => (account === 'alice' ? 'bob' : 'alice');

  const render = () => {
    for (const id of [1, 2, 3]) {
      const el = $('#b1155-' + (id === 1 ? 'gold' : id === 2 ? 'silver' : 'pass'));
      if (el) el.textContent = String(balances[account][id]);
    }
    const otherTotal = balances[other()][1] + balances[other()][2] + balances[other()][3];
    const el = $('#b1155-bob');
    if (el) el.textContent = String(otherTotal);
    if (otherLabel) otherLabel.textContent = other() === 'alice' ? 'Alice' : 'Bob';
  };

  accountButtons.forEach((button) => {
    button.addEventListener('click', () => {
      account = button.getAttribute('data-1155-account') || 'alice';
      accountButtons.forEach((item) => item.setAttribute('aria-pressed', item === button ? 'true' : 'false'));
      render();
      status.textContent =
        'Pengirim: ' +
        (account === 'alice' ? 'Alice' : 'Bob') +
        '. Penerima: ' +
        (other() === 'alice' ? 'Alice' : 'Bob') +
        '.';
      status.className = 'status';
    });
  });

  if (mint) {
    mint.addEventListener('click', () => {
      if (balances.alice[3] + balances.bob[3] + 10 > 100) {
        status.textContent = 'revert SupplyHabis(). Stok Gold dan Pass sudah mencapai batas penerbitan.';
        status.className = 'status is-bad';
        return;
      }
      balances[account][1] += 100;
      balances[account][2] += 250;
      balances[account][3] += 10;
      render();
      status.textContent =
        'Mint 100 Gold, 250 Silver, dan 10 Pass ke ' + (account === 'alice' ? 'Alice' : 'Bob') + '.';
      status.className = 'status is-good';
      prependLog(log, 'ok', 'TransferBatch(owner, alamat nol, ' + account + ', [1,2,3], [100,250,10])');
    });
  }

  if (send) {
    send.addEventListener('click', () => {
      const ids = [1, 2, 3];
      const values = ids.map((id) => wholeAmount(inputs[id].value));
      if (values.includes(null)) {
        status.textContent = 'Isi setiap jumlah dengan bilangan bulat mulai dari 0. Saldo tetap sama.';
        status.className = 'status is-bad';
        return;
      }
      const total = values.reduce((sum, value) => sum + value, 0);

      if (total <= 0) {
        status.textContent = 'Jumlah batch kosong. Isi setidaknya satu nilai.';
        status.className = 'status is-bad';
        return;
      }

      for (const id of ids) {
        if (values[id - 1] > balances[account][id]) {
          status.textContent = 'revert: saldo id ' + id + ' hanya ' + balances[account][id] + '.';
          status.className = 'status is-bad';
          return;
        }
      }

      ids.forEach((id, index) => {
        balances[account][id] -= values[index];
        balances[other()][id] += values[index];
      });

      render();
      status.textContent =
        'safeBatchTransferFrom berhasil. Satu event TransferBatch untuk ' + total + ' item.';
      status.className = 'status is-good';
      prependLog(
        log,
        'ok',
        'TransferBatch(' +
          (account === 'alice' ? 'Alice' : 'Bob') +
          ' → ' +
          (other() === 'alice' ? 'Alice' : 'Bob') +
          ', ids [1,2,3], values [' +
          values.join(',') +
          '])',
      );
    });
  }

  render();
}
