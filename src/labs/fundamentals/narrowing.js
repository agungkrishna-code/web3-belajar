import { $, $$ } from '../../lib/dom';

export function initNarrowingLab() {
  const rows = $$('#narrow-list .check-row');
  const check = $('#narrow-check');
  const reset = $('#narrow-reset');
  const status = $('#narrow-status');
  if (!rows.length || !check || !status) return;

  check.addEventListener('click', () => {
    let correct = 0;
    rows.forEach((row) => {
      const select = $('select', row);
      const why = $('.why', row);
      const ok = select && select.value === row.dataset.answer;
      row.classList.toggle('is-good', ok);
      row.classList.toggle('is-bad', !ok && select && select.value !== '');
      if (why) why.hidden = !select || select.value === '';
      if (ok) correct += 1;
    });
    status.textContent =
      correct + ' dari ' + rows.length + ' tepat. Discriminant harus sempit, bukan string bebas.';
    status.className = 'status ' + (correct === rows.length ? 'is-good' : 'is-bad');
  });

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
