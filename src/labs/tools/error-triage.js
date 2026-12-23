import { $, $$ } from '../../lib/dom';
import { setStatus } from '../shared/status';

export function initErrorLab() {
  const cases = $$('#error-cases .error-case');
  const check = $('#error-check');
  const reset = $('#error-reset');
  const status = $('#error-status');
  if (!cases.length || !check) return;

  const run = () => {
    let correct = 0;
    let answered = 0;

    cases.forEach((card) => {
      const select = $('select', card);
      card.classList.remove('answer-ok', 'answer-bad');
      if (!select?.value) return;
      answered++;
      if (select.value === card.dataset.answer) {
        correct++;
        card.classList.add('answer-ok');
      } else {
        card.classList.add('answer-bad');
      }
    });

    if (!answered) {
      setStatus(status, 'Pilih minimal satu jawaban.', 'is-wait');
      return;
    }

    if (correct === cases.length) {
      setStatus(status, 'Semua benar. Kamu memisahkan versi, import, stack, dan ukuran.', 'is-good');
    } else {
      setStatus(
        status,
        correct + ' dari ' + cases.length + ' benar. Baca ulang jenis error dan file yang ditunjuk.',
        'is-bad',
      );
    }
  };

  check.addEventListener('click', run);
  if (reset) {
    reset.addEventListener('click', () => {
      cases.forEach((card) => {
        card.classList.remove('answer-ok', 'answer-bad');
        const select = $('select', card);
        if (select) select.value = '';
      });
      setStatus(status, 'Belum ada jawaban.', '');
    });
  }
}
