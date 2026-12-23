import { $, $$ } from '../../lib/dom';
import { setStatus } from '../shared/status';

export function initErrorLab() {
  const host = $('#lab-errors');
  if (!host) return;

  const status = $('#ux-status');
  const tasks = $$('[data-ux-task]', host);

  $('#ux-check').addEventListener('click', () => {
    let correct = 0;
    let missing = 0;

    tasks.forEach((task) => {
      const select = $('select', task);
      task.classList.remove('is-ok', 'is-bad');
      if (!select.value) {
        missing += 1;
        return;
      }
      if (select.value === task.dataset.answer) {
        correct += 1;
        task.classList.add('is-ok');
      } else {
        task.classList.add('is-bad');
      }
    });

    if (missing) {
      setStatus(status, 'Masih ada ' + missing + ' skenario tanpa pilihan.', 'is-bad');
      return;
    }

    if (correct === tasks.length) {
      setStatus(
        status,
        'Semua pesan tepat. Kamu membedakan penolakan, chain salah, revert kontrak, gas, dan RPC.',
        'is-good',
      );
    } else {
      setStatus(
        status,
        correct +
          ' dari ' +
          tasks.length +
          ' tepat. Pesan yang benar menyebut apa yang terjadi dan langkah berikutnya.',
        'is-bad',
      );
    }
  });

  $('#ux-reset').addEventListener('click', () => {
    tasks.forEach((task) => {
      task.classList.remove('is-ok', 'is-bad');
      $('select', task).value = '';
    });
    setStatus(status, 'Belum ada pilihan.', '');
  });
}
