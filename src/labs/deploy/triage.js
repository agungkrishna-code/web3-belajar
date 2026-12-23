import { $, $$ } from '../../lib/dom';

export function initTriageLab() {
  const cases = $$('[data-triage]');
  const check = $('#triage-check');
  const reset = $('#triage-reset');
  const status = $('#triage-status');
  if (!cases.length || !check || !status) return;

  check.addEventListener('click', () => {
    let correct = 0;
    let answered = 0;
    cases.forEach((card) => {
      const select = $('select', card);
      const ok = select && select.value === card.dataset.answer;
      select.setAttribute('aria-invalid', String(!ok));
      if (select?.value) answered += 1;
      card.classList.remove('answer-ok', 'answer-bad');
      if (select?.value) card.classList.add(ok ? 'answer-ok' : 'answer-bad');
      if (ok) correct += 1;
    });

    if (answered < cases.length) {
      status.textContent = 'Masih ada ' + (cases.length - answered) + ' kartu tanpa jawaban. Lengkapi dulu.';
      status.className = 'status is-bad';
      return;
    }

    status.textContent =
      correct === cases.length
        ? 'Semua tepat. Kamu memisahkan lapisan error sebelum mengambil tindakan.'
        : correct +
          ' dari ' +
          cases.length +
          ' tepat. Cek kasus nomor ' +
          cases
            .flatMap((card, i) => ($('select', card).value === card.dataset.answer ? [] : [i + 1]))
            .join(', ') +
          '.';
    status.className = 'status ' + (correct === cases.length ? 'is-good' : 'is-bad');
  });

  if (reset) {
    reset.addEventListener('click', () => {
      cases.forEach((card) => {
        const select = $('select', card);
        if (select) select.value = '';
        select.removeAttribute('aria-invalid');
        card.classList.remove('answer-ok', 'answer-bad');
      });
      status.textContent = 'Belum ada jawaban.';
      status.className = 'status';
    });
  }
}
