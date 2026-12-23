import { $, $$ } from '../../lib/dom';
import { status } from './inputs.js';

export function initOrderSteps() {
  const list = $('#cei-list');
  if (!list) return;
  const initial = $$('[data-step]', list);
  const expected = ['check', 'effect', 'send', 'event'];
  const sync = () => {
    for (const item of initial) {
      $('[data-move="up"]', item).disabled = item === list.firstElementChild;
      $('[data-move="down"]', item).disabled = item === list.lastElementChild;
    }
  };
  list.addEventListener('click', (event) => {
    const button = event.target.closest('[data-move]');
    if (!button || button.disabled) return;
    const item = button.closest('li');
    const up = button.dataset.move === 'up';
    if (up) list.insertBefore(item, item.previousElementSibling);
    else list.insertBefore(item.nextElementSibling, item);
    sync();
    (button.disabled ? $('button:enabled', item) : button).focus();
    const position = Array.from(list.children).indexOf(item) + 1;
    status('cei-status', `${$('strong', item).textContent} sekarang di posisi ${position}.`);
  });
  $('#cei-check').addEventListener('click', () => {
    const firstWrong = expected.findIndex((step, index) => list.children[index].dataset.step !== step);
    const hints = [
      'Periksa jumlah dan saldo.',
      'Kurangi saldo akun dan total setoran.',
      'Kirim ETH dan periksa hasilnya.',
      'Catat Withdrawn.',
    ];
    status(
      'cei-status',
      firstWrong === -1
        ? 'Urutan sesuai MiniVault. Kontrak mencatat Withdrawn setelah pengiriman berhasil.'
        : `Periksa langkah ${firstWrong + 1}. ${hints[firstWrong]}`,
      firstWrong === -1,
    );
  });
  $('#cei-reset').addEventListener('click', () => {
    list.replaceChildren(...initial);
    sync();
    status('cei-status', 'Urutan awal dipulihkan.');
  });
  sync();
}
