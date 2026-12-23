import { $, $$ } from '../../lib/dom';
import { setStatus } from '../shared/status';

export function initBoundaryLab() {
  const host = $('#lab-boundary');
  if (!host) return;

  const status = $('#boundary-status');
  const cards = $$('.boundary-card', host);

  cards.forEach((card) => {
    $$('[data-value]', card).forEach((button) => {
      button.addEventListener('click', () => {
        $$('[data-value]', card).forEach((item) => {
          item.setAttribute('aria-pressed', item === button ? 'true' : 'false');
        });
        card.classList.remove('is-ok', 'is-bad');
      });
    });
  });

  $('#boundary-check').addEventListener('click', () => {
    let correct = 0;
    let missing = 0;

    cards.forEach((card) => {
      const chosen = $('[data-value][aria-pressed="true"]', card);
      card.classList.remove('is-ok', 'is-bad');
      if (!chosen) {
        missing += 1;
        return;
      }
      if (chosen.dataset.value === card.dataset.answer) {
        correct += 1;
        card.classList.add('is-ok');
      } else {
        card.classList.add('is-bad');
      }
    });

    if (missing) {
      setStatus(
        status,
        'Masih ada ' + missing + ' file tanpa pilihan. Pilih server atau client untuk semuanya.',
        'is-bad',
      );
      return;
    }

    if (correct === cards.length) {
      setStatus(
        status,
        'Tepat. Provider dan komponen yang memakai hook harus client. Layout dan route API tetap server.',
        'is-good',
      );
    } else {
      setStatus(
        status,
        correct +
          ' dari ' +
          cards.length +
          ' tepat. Hook Wagmi dan handler klik memerlukan batas klien. ABI bisa dipakai di kedua sisi.',
        'is-bad',
      );
    }
  });

  $('#boundary-reset').addEventListener('click', () => {
    cards.forEach((card) => {
      card.classList.remove('is-ok', 'is-bad');
      $$('[data-value]', card).forEach((button) => button.setAttribute('aria-pressed', 'false'));
    });
    setStatus(status, 'Belum ada pilihan.', '');
  });
}
