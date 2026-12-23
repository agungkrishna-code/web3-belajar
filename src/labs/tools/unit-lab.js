import { $ } from '../../lib/dom';
import { setStatus } from '../shared/status';

export function initUnitLab() {
  const run = $('#unit-run');
  if (!run) return;

  const fix = $('#unit-fix');
  const reset = $('#unit-reset');
  const lines = $('#unit-lines');
  const output = $('#unit-out');
  const status = $('#unit-status');

  const render = (result) => {
    if (!lines) return;
    const ok = result.failures === 0;
    lines.innerHTML = [
      '<li><span class="' +
        (result.increment ? 't-ok' : 't-bad') +
        '">' +
        (result.increment ? 'ok' : 'x') +
        '</span><span>test_Increment()</span><span class="t-why">' +
        (result.increment ? 'lulus' : 'assert 2 != 1') +
        '</span></li>',
      '<li><span class="t-ok">ok</span><span>test_SetCount()</span><span class="t-why">lulus</span></li>',
      '<li><span class="t-ok">ok</span><span>test_RevertWhen_NotOwner()</span><span class="t-why">lulus</span></li>',
    ].join('');

    if (ok) {
      if (output) {
        output.textContent =
          '$ forge test -vvv\n[PASS] test_Increment()\n[PASS] test_SetCount()\n[PASS] test_RevertWhen_NotOwner()\n\n3 passed, 0 failed';
      }
      setStatus(
        status,
        'Semua test lulus. Bug increment sudah hilang, tetapi test regresi tetap harus dipertahankan.',
        'is-good',
      );
    } else {
      if (output) {
        output.textContent =
          '$ forge test -vvv\n[FAIL: assertion failed: 2 != 1] test_Increment()\n  counter.increment()\n  assertEq(counter.count(), 1)\n\n2 passed, 1 failed';
      }
      setStatus(
        status,
        'Satu test gagal. increment menambah 2, padahal test mengharapkan 1. Perbaiki kontrak atau test, tetapi jelaskan mana yang benar.',
        'is-bad',
      );
    }
  };

  run.addEventListener('click', () => {
    const fixed = Boolean(fix?.checked);
    render({ increment: fixed, failures: fixed ? 0 : 1 });
  });

  if (fix) {
    fix.addEventListener('change', () => {
      setStatus(
        status,
        fix.checked
          ? 'Perbaikan siap diuji. Jalankan test lagi.'
          : 'Bug dikembalikan. Jalankan test untuk melihat kegagalan.',
        '',
      );
    });
  }

  if (reset) {
    reset.addEventListener('click', () => {
      if (fix) fix.checked = false;
      if (lines)
        lines.innerHTML =
          '<li><span class="t-ok">--</span><span>Belum dijalankan</span><span class="t-why">menunggu</span></li>';
      if (output) output.textContent = '$ forge test -vvv';
      setStatus(status, 'Jalankan test untuk melihat hasil.', '');
    });
  }
}
