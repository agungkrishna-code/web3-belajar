import { $, $$ } from '../../lib/dom';
import { emptyLog, prependLog } from '../shared/log';
import { wholeAmount } from './units';

export function initTokenLab() {
  const wrap = $('#lab-erc20');
  if (!wrap) return;

  const action = $('#token-action');
  const fromWrap = $('#token-from-wrap');
  const from = $('#token-from');
  const to = $('#token-to');
  const amountInput = $('#token-amount');
  const run = $('#token-run');
  const status = $('#token-status');
  const log = $('#token-log');
  const toLabel = $('#token-to-label');
  const accountButtons = $$('[data-token-account]', wrap);

  const names = { alice: 'Alice', bob: 'Bob', carol: 'Carol' };
  let account = 'alice';
  const balances = { alice: 700, bob: 300, carol: 0 };
  const allowances = {};

  Object.keys(names).forEach((owner) => {
    allowances[owner] = { alice: 0, bob: 0, carol: 0 };
  });

  emptyLog(log, 'Belum ada event.');

  const renderBalances = () => {
    Object.keys(names).forEach((key) => {
      const el = $('#token-bal-' + key);
      if (el) el.textContent = String(balances[key]);
    });
    const supply = $('#token-supply');
    if (supply) supply.textContent = String(balances.alice + balances.bob + balances.carol);

    const order = Object.keys(names).filter((key) => key !== account);
    order.push(account);
    order.forEach((key, index) => {
      const label = $('#token-allow-label-' + index);
      const value = $('#token-allow-' + index);
      if (label) {
        label.textContent = 'allowance(' + names[account] + ' → ' + names[key] + ')';
        label.hidden = false;
      }
      if (value) {
        value.textContent = String(allowances[account][key] || 0);
        value.hidden = false;
      }
    });
  };

  accountButtons.forEach((button) => {
    button.addEventListener('click', () => {
      account = button.dataset.tokenAccount;
      accountButtons.forEach((item) => item.setAttribute('aria-pressed', item === button ? 'true' : 'false'));
      renderBalances();
      status.textContent = 'Akun aktif: ' + names[account] + '. Saldo ' + balances[account] + ' BLJ.';
      status.className = 'status';
    });
  });

  const setActionUi = () => {
    const isFrom = action.value === 'transferFrom';
    if (fromWrap) fromWrap.hidden = !isFrom;
    if (toLabel) toLabel.textContent = action.value === 'approve' ? 'Spender' : 'Penerima';
    run.textContent = 'Jalankan ' + action.value;
  };

  action.addEventListener('change', setActionUi);

  const fail = (message) => {
    status.textContent = 'revert: ' + message + '. State tidak berubah.';
    status.className = 'status is-bad';
    prependLog(log, 'bad', 'revert: ' + message);
  };

  run.addEventListener('click', () => {
    const amount = wholeAmount(amountInput.value);
    const target = to.value;

    if (amount === null) {
      status.textContent = 'Masukkan jumlah BLJ bulat dari 0 sampai 9.007.199.254.740.991.';
      status.className = 'status is-bad';
      return;
    }

    if (action.value === 'transfer') {
      if (balances[account] < amount)
        return fail(`ERC20InsufficientBalance(${names[account]}, ${balances[account]}, ${amount})`);
      balances[account] -= amount;
      balances[target] += amount;
      renderBalances();
      status.textContent =
        target === account || amount === 0
          ? 'Saldo tetap sama. Event Transfer tetap tercatat.'
          : 'Transfer berhasil. ' +
            amount +
            ' BLJ berpindah dari ' +
            names[account] +
            ' ke ' +
            names[target] +
            '.';
      status.className = 'status is-good';
      prependLog(log, 'ok', 'Transfer(' + names[account] + ' → ' + names[target] + ', ' + amount + ')');
      return;
    }

    if (action.value === 'approve') {
      allowances[account][target] = amount;
      renderBalances();
      status.textContent =
        amount === 0
          ? 'Izin untuk ' + names[target] + ' dicabut. Saldo tetap sama.'
          : 'Approve berhasil. ' +
            names[target] +
            ' boleh menarik ' +
            amount +
            ' BLJ dari ' +
            names[account] +
            '.';
      status.className = 'status is-good';
      prependLog(log, 'ok', 'Approval(' + names[account] + ' → ' + names[target] + ', ' + amount + ')');
      return;
    }

    const owner = from.value;
    if (!owner || !names[owner]) return fail('from tidak valid');
    if (allowances[owner][account] < amount)
      return fail(`ERC20InsufficientAllowance(${names[account]}, ${allowances[owner][account]}, ${amount})`);
    if (balances[owner] < amount)
      return fail(`ERC20InsufficientBalance(${names[owner]}, ${balances[owner]}, ${amount})`);

    allowances[owner][account] -= amount;
    balances[owner] -= amount;
    balances[target] += amount;
    renderBalances();
    status.textContent =
      'transferFrom berhasil. ' +
      names[account] +
      ' menarik ' +
      amount +
      ' BLJ milik ' +
      names[owner] +
      ' ke ' +
      names[target] +
      '.';
    status.className = 'status is-good';
    prependLog(
      log,
      'ok',
      'Transfer(' +
        names[owner] +
        ' → ' +
        names[target] +
        ', ' +
        amount +
        ') · allowance ' +
        allowances[owner][account],
    );
  });

  setActionUi();
  renderBalances();
}
