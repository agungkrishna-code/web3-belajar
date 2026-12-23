import { $, $$ } from '../../lib/dom';
import { emptyLog, prependLog } from '../shared/log';

export function initAccessLab() {
  const wrap = $('#lab-access');
  if (!wrap) return;

  const status = $('#mod-status');
  const log = $('#mod-log');
  const input = $('#mod-message');
  const setButton = $('#mod-set');
  const pauseButton = $('#mod-pause');
  const callers = $$('[data-mod-caller]', wrap);

  let caller = 'owner';
  let paused = false;

  emptyLog(log, 'Belum ada event.');

  const render = () => {
    status.textContent =
      'Kontrak ' +
      (paused ? 'pause' : 'aktif') +
      '. Pemanggil: ' +
      (caller === 'owner' ? 'owner' : 'akun lain') +
      '.';
    status.className = 'status ' + (paused ? 'is-bad' : 'is-good');
    if (pauseButton) pauseButton.textContent = paused ? 'unpause()' : 'pause()';
  };

  callers.forEach((button) => {
    button.addEventListener('click', () => {
      caller = button.dataset.modCaller;
      callers.forEach((item) => item.setAttribute('aria-pressed', item === button ? 'true' : 'false'));
      render();
    });
  });

  if (setButton && input) {
    setButton.addEventListener('click', () => {
      if (caller !== 'owner') {
        status.textContent = 'revert NotOwner(akun lain). State tidak berubah, tidak ada event.';
        status.className = 'status is-bad';
        prependLog(log, 'bad', 'revert NotOwner(akun lain)');
        return;
      }
      if (paused) {
        status.textContent = 'revert ContractPaused(). Owner tetap tidak bisa mengubah pesan saat pause.';
        status.className = 'status is-bad';
        prependLog(log, 'bad', 'revert ContractPaused()');
        return;
      }
      status.textContent = 'Berhasil. Pesan baru: "' + input.value + '". Event PesanBaru tercatat.';
      status.className = 'status is-good';
      prependLog(log, 'ok', 'PesanBaru("' + input.value + '", owner)');
    });
  }

  if (pauseButton) {
    pauseButton.addEventListener('click', () => {
      if (caller !== 'owner') {
        status.textContent = 'revert NotOwner(akun lain). Hanya pemilik yang bisa mengubah status jeda.';
        status.className = 'status is-bad';
        prependLog(log, 'bad', 'revert NotOwner(akun lain)');
        return;
      }
      paused = !paused;
      render();
      prependLog(log, 'ok', paused ? 'Paused(owner)' : 'Unpaused(owner)');
    });
  }

  render();
}
