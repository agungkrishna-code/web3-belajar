import { $, $$ } from '../../lib/dom';
import { emptyLog, prependLog } from '../shared/log';
import { formatEth as money, parseWei, weiPerEth } from './units';

export function initVaultLab() {
  const wrap = $('#lab-vault');
  if (!wrap) return;

  const amountInput = $('#vault-amount');
  const depositButton = $('#vault-deposit');
  const withdrawButton = $('#vault-withdraw');
  const checkButton = $('#vault-check');
  const mode = $('#vault-mode');
  const status = $('#vault-status');
  const balances = $('#vault-balances');
  const log = $('#vault-log');
  const accountButtons = $$('[data-vault-account]', wrap);

  const names = { alice: 'Alice', bob: 'Bob', carol: 'Carol' };
  let account = 'alice';
  const accounts = { alice: 10n * weiPerEth, bob: 10n * weiPerEth, carol: 10n * weiPerEth };
  const deposits = { alice: 0n, bob: 0n, carol: 0n };
  const total = () => deposits.alice + deposits.bob + deposits.carol;
  let vault = 0n;

  emptyLog(log, 'Vault kosong. Setor ETH untuk memulai.');

  const render = () => {
    balances.innerHTML =
      Object.keys(accounts)
        .map((key) => {
          return (
            '<li><span class="row-main">' +
            names[key] +
            '</span>' +
            '<span class="row-meta">wallet ' +
            money(accounts[key]) +
            ' ETH · deposit ' +
            money(deposits[key]) +
            ' ETH</span></li>'
          );
        })
        .join('') +
      '<li><span class="row-main">Vault</span><span class="row-meta">' +
      money(vault) +
      ' ETH · total setoran ' +
      money(total()) +
      ' ETH</span></li>';
  };

  accountButtons.forEach((button) => {
    button.addEventListener('click', () => {
      account = button.dataset.vaultAccount;
      accountButtons.forEach((item) => item.setAttribute('aria-pressed', item === button ? 'true' : 'false'));
      status.textContent = 'Akun: ' + names[account] + '. Saldo wallet ' + money(accounts[account]) + ' ETH.';
      status.className = 'status';
    });
  });

  const fail = (message) => {
    status.textContent = message;
    status.className = 'status is-bad';
    prependLog(log, 'bad', message);
  };

  function transact(deposit) {
    const amount = parseWei(amountInput.value);
    if (amount === null) return fail('Masukkan jumlah ETH dengan maksimal 18 angka di belakang koma.');
    if (amount === 0n) return fail('revert JumlahNol(). Masukkan jumlah positif.');
    if (deposit) {
      if (amount > accounts[account])
        return fail('Saldo wallet ' + names[account] + ' hanya ' + money(accounts[account]) + ' ETH.');
      accounts[account] -= amount;
      deposits[account] += amount;
      vault += amount;
      status.textContent =
        names[account] + ' menyetor ' + money(amount) + ' ETH. msg.value = ' + amount + ' wei.';
    } else {
      if (amount > deposits[account]) {
        return fail('revert SaldoKurang(' + amount + ', ' + deposits[account] + '). Nilai dalam wei.');
      }
      if (mode.value === 'reject') {
        return fail(
          'revert TransferGagal(). Saldo ' +
            names[account] +
            ' kembali ke ' +
            money(deposits[account]) +
            ' ETH. Tidak ada event Withdrawn.',
        );
      }
      deposits[account] -= amount;
      vault -= amount;
      accounts[account] += amount;
      status.textContent =
        'Penarikan berhasil. Sisa setoran ' + names[account] + ': ' + money(deposits[account]) + ' ETH.';
    }
    render();
    status.className = 'status is-good';
    prependLog(
      log,
      'ok',
      (deposit ? 'Deposited(' : 'Withdrawn(') + names[account] + ', ' + money(amount) + ' ETH)',
    );
  }

  depositButton.addEventListener('click', () => transact(true));
  withdrawButton.addEventListener('click', () => transact(false));
  checkButton.addEventListener('click', () => {
    const covered = vault >= total();
    status.textContent =
      (covered ? 'Setoran tercakup.' : 'Saldo tidak cukup.') +
      ' Vault: ' +
      money(vault) +
      ' ETH. Hak semua pengguna: ' +
      money(total()) +
      ' ETH.';
    status.className = 'status ' + (covered ? 'is-good' : 'is-bad');
  });

  render();
}
