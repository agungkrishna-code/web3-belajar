import { $, $$ } from '../../lib/dom';
import { setStatus } from '../shared/status';

export function initStackLab() {
  const host = $('#lab-stack');
  if (!host) return;

  const status = $('#stack-status');
  const tasks = $$('.stack-task', host);

  $('#stack-check').addEventListener('click', () => {
    let correct = 0;
    let missing = 0;

    tasks.forEach((task) => {
      const select = $('select', task);
      const value = select.value;
      task.classList.remove('is-ok', 'is-bad');
      if (!value) {
        missing += 1;
        return;
      }
      if (value === task.dataset.answer) {
        correct += 1;
        task.classList.add('is-ok');
      } else {
        task.classList.add('is-bad');
      }
    });

    if (missing) {
      setStatus(status, 'Masih ada ' + missing + ' tugas tanpa pilihan. Lengkapi dulu.', 'is-bad');
      return;
    }

    if (correct === tasks.length) {
      setStatus(
        status,
        'Semua tepat. Kamu bisa membedakan lapisan React, wallet, encoding, aturan kontrak, dan cache.',
        'is-good',
      );
    } else {
      setStatus(
        status,
        correct +
          ' dari ' +
          tasks.length +
          ' tepat. Periksa tugas yang ditandai merah: di situlah sumber kebenaran seharusnya berada.',
        'is-bad',
      );
    }
  });

  $('#stack-reset').addEventListener('click', () => {
    tasks.forEach((task) => {
      task.classList.remove('is-ok', 'is-bad');
      $('select', task).value = '';
    });
    setStatus(status, 'Belum ada jawaban yang diperiksa.', '');
  });
}
