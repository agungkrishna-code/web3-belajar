import { $, $$ } from '../../lib/dom';

export function initNetworkLab() {
  const tasks = $$('[data-pick]');
  const check = $('#network-check');
  const reset = $('#network-reset');
  const status = $('#network-status');
  if (!tasks.length || !check || !status) return;

  const evaluate = () => {
    let correct = 0;
    tasks.forEach((task) => {
      const select = $('select', task);
      const ok = select && select.value === task.dataset.answer;
      select.setAttribute('aria-invalid', String(!ok));
      task.classList.toggle('is-ok', Boolean(ok));
      task.classList.toggle('is-bad', Boolean(select?.value && !ok));
      if (ok) correct += 1;
    });
    return correct;
  };

  check.addEventListener('click', () => {
    const correct = evaluate();
    const filler = status.closest('.lab-body').querySelector('.lab-note');
    if (correct === tasks.length) {
      status.textContent = 'Semua tepat. Pilihan jaringan sesuai dengan tujuan pengujian.';
      status.className = 'status is-good';
    } else {
      const review = tasks.flatMap((task, i) =>
        $('select', task).value === task.dataset.answer ? [] : [i + 1],
      );
      status.textContent =
        correct + ' dari ' + tasks.length + ' tepat. Periksa pilihan nomor ' + review.join(', ') + '.';
      status.className = 'status is-bad';
    }
    if (filler) filler.classList.remove('is-hidden');
  });

  if (reset) {
    reset.addEventListener('click', () => {
      tasks.forEach((task) => {
        const select = $('select', task);
        if (select) select.value = '';
        select.removeAttribute('aria-invalid');
        task.classList.remove('is-ok', 'is-bad');
      });
      status.textContent = 'Belum ada pilihan.';
      status.className = 'status';
    });
  }
}
