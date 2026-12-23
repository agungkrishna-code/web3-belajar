import { $, $$ } from '../../lib/dom';

export function initTypeCheckLab() {
  const rows = $$('#type-check-list .check-row');
  const button = $('#type-check');
  const reset = $('#type-reset');
  const status = $('#type-status');
  if (!rows.length || !button || !status) return;

  const check = () => {
    let correct = 0;
    rows.forEach((row) => {
      const select = $('select', row);
      const why = $('.why', row);
      const answer = row.dataset.answer;
      const value = select ? select.value : '';
      const ok = value === answer;
      row.classList.toggle('is-good', ok);
      row.classList.toggle('is-bad', !ok && value !== '');
      if (why) why.hidden = value === '';
      if (ok) correct += 1;
    });
    status.textContent =
      correct + ' dari ' + rows.length + ' tepat. Baca alasan di bawah baris yang belum tepat.';
    status.className = 'status ' + (correct === rows.length ? 'is-good' : 'is-bad');
  };

  button.addEventListener('click', check);
  if (reset) {
    reset.addEventListener('click', () => {
      rows.forEach((row) => {
        row.classList.remove('is-good', 'is-bad');
        const select = $('select', row);
        if (select) select.value = '';
        const why = $('.why', row);
        if (why) why.hidden = true;
      });
      status.textContent = 'Belum ada jawaban yang diperiksa.';
      status.className = 'status';
    });
  }
}
