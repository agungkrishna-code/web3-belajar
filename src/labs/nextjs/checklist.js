import { $, $$ } from '../../lib/dom';
import { bindChecklist } from '../shared/checklist';
import { setStatus } from '../shared/status';

export function initChecklist() {
  const list = $('#checklist');
  if (!list) return;

  const status = $('#checklist-status');
  const boxes = $$('input[data-check]', list);
  bindChecklist(
    'jembatan.checklist.v1',
    boxes,
    (box) => box.dataset.check,
    (count, error) => {
      if (error) return setStatus(status, error, 'is-bad');
      const complete = count === boxes.length;
      const hint = complete
        ? ' Semua target punya bukti di proyekmu.'
        : ' Lengkapi dengan mencoba di proyek sendiri.';
      setStatus(status, `${count} dari ${boxes.length} target dicentang.${hint}`, complete ? 'is-good' : '');
    },
  );
}
