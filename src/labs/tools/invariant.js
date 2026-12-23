import { $ } from '../../lib/dom';
import { appendLog, resetLog } from '../shared/log';
import { wait } from '../shared/motion';
import { setStatus } from '../shared/status';

export function initInvariantLab() {
  const deposit = $('#inv-deposit');
  if (!deposit) return;

  const withdraw = $('#inv-withdraw');
  const campaign = $('#inv-campaign');
  const reset = $('#inv-reset');
  const fix = $('#inv-fix');
  const balanceEl = $('#inv-balance');
  const totalEl = $('#inv-total');
  const stateEl = $('#inv-state');
  const log = $('#inv-log');
  const status = $('#inv-status');

  let balance = 0;
  let total = 0;
  let running = false;

  const fmt = (value) => value + ' ETH';

  const check = () => {
    if (balance < total) {
      stateEl.textContent = 'gagal';
      stateEl.className = 'is-bad';
      return false;
    }
    stateEl.textContent = 'lulus';
    stateEl.className = 'is-ok';
    return true;
  };

  const render = () => {
    balanceEl.textContent = fmt(balance);
    totalEl.textContent = fmt(total);
    check();
  };

  const applyDeposit = (silent) => {
    balance++;
    total++;
    render();
    if (!silent) {
      appendLog(log, 'ok', 'deposit(1 ETH) -> saldo ' + fmt(balance) + ', total ' + fmt(total));
      if (balance < total)
        setStatus(
          status,
          'Setoran baru tidak menutup selisih sebelumnya. Aktifkan perbaikan lalu ulangi.',
          'is-bad',
        );
      else setStatus(status, 'Setoran menambah saldo kontrak dan kewajiban sebesar 1 ETH.', 'is-good');
    }
  };

  const applyWithdraw = (silent) => {
    if (balance < 1) {
      if (!silent) {
        appendLog(log, 'bad', 'withdraw(1 ETH) revert: saldo kontrak tidak cukup');
        setStatus(status, 'Tidak ada saldo untuk ditarik. Deposit dulu.', 'is-bad');
      }
      return false;
    }
    balance--;
    if (fix?.checked) total--;
    render();
    if (!silent) {
      appendLog(
        log,
        fix?.checked ? 'ok' : 'event',
        'withdraw(1 ETH) -> saldo ' + fmt(balance) + ', total ' + fmt(total),
      );
      if (balance < total) {
        setStatus(
          status,
          'Invariant gagal: saldo kontrak lebih kecil dari total kewajiban. Akuntansi totalDeposits tidak dikurangi.',
          'is-bad',
        );
      } else {
        setStatus(status, 'Withdraw selesai. Saldo dan total tetap konsisten.', 'is-good');
      }
    }
    return true;
  };

  const resetAll = (message) => {
    balance = 0;
    total = 0;
    render();
    stateEl.textContent = 'menunggu';
    stateEl.className = '';
    resetLog(log, 'Belum ada panggilan.');
    setStatus(status, message || 'Deposit dulu, lalu tarik. Perhatikan kedua angka.', '');
  };

  deposit.addEventListener('click', () => {
    if (running) return;
    applyDeposit(false);
  });

  withdraw.addEventListener('click', () => {
    if (running) return;
    applyWithdraw(false);
  });

  reset.addEventListener('click', () => {
    if (running) return;
    resetAll('Simulasi direset.');
  });

  if (fix) {
    fix.addEventListener('change', () => {
      if (running) return;
      resetAll(
        fix.checked
          ? 'Perbaikan diterapkan. Simulasi direset; jalankan kampanye untuk membandingkan.'
          : 'Perbaikan dimatikan. Simulasi direset.',
      );
    });
  }

  campaign.addEventListener('click', async () => {
    if (running) return;
    running = true;
    deposit.disabled = true;
    withdraw.disabled = true;
    campaign.disabled = true;
    reset.disabled = true;
    fix.disabled = true;
    resetAll('Kampanye berjalan...');
    appendLog(log, 'event', 'Kampanye dimulai: maksimal 5 panggilan.');

    const sequence = ['deposit', 'deposit', 'withdraw', 'deposit', 'withdraw'];
    for (const action of sequence) {
      await wait(420);
      if (action === 'deposit') applyDeposit(true);
      else applyWithdraw(true);
      appendLog(log, 'event', action + '(1 ETH) -> saldo ' + fmt(balance) + ', total ' + fmt(total));
      if (balance < total) break;
    }

    const ok = balance >= total;
    setStatus(
      status,
      ok
        ? 'Kampanye selesai. Invariant solvensi bertahan setelah urutan panggilan.'
        : 'Kampanye menemukan pelanggaran: saldo ' +
            fmt(balance) +
            ' lebih kecil dari total ' +
            fmt(total) +
            '. Perbaiki akuntansi, bukan invariant-nya.',
      ok ? 'is-good' : 'is-bad',
    );
    running = false;
    deposit.disabled = false;
    withdraw.disabled = false;
    campaign.disabled = false;
    reset.disabled = false;
    fix.disabled = false;
  });

  resetAll();
}
