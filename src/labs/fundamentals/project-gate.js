import { $, $$ } from '../../lib/dom';
import { bindChecklist } from '../shared/checklist';

export function initProjectGate() {
  const checks = $$('#gate-list input[type=checkbox]');
  const text = $('#gate-text');
  const fill = $('#gate-fill');
  const status = $('#gate-status');
  if (!checks.length) return;

  bindChecklist(
    'pondasi.project.v1',
    checks,
    (check) => check.value,
    (count, error) => {
      if (text) text.textContent = count + ' dari ' + checks.length + ' kriteria';
      if (fill) fill.style.width = Math.round((count / checks.length) * 100) + '%';
      const bar = $('.gate-bar');
      if (bar) {
        bar.setAttribute('aria-valuenow', String(count));
        bar.setAttribute('aria-valuetext', count + ' dari ' + checks.length + ' kriteria selesai');
      }
      if (status) {
        status.className = 'status ' + (error ? 'is-bad' : count === checks.length ? 'is-good' : '');
        status.textContent =
          error ||
          (count === checks.length
            ? 'Semua kriteria sudah kamu centang. Hasil ini tersimpan di browser.'
            : 'Centang hanya kriteria yang benar-benar sudah kamu buktikan di proyekmu.');
      }
    },
  );
}
