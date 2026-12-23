import { $, $$ } from '../../lib/dom';

export function initEventLoopLab() {
  const rows = $$('#event-rows .event-row');
  const check = $('#event-check');
  const run = $('#event-run');
  const reset = $('#event-reset');
  const actual = $('#event-actual');
  const status = $('#event-status');
  if (!rows.length || !check || !run) return;

  check.addEventListener('click', () => {
    let correct = 0;
    const used = new Set();
    rows.forEach((row) => {
      const select = $('select', row);
      const value = select ? select.value : '';
      if (value) used.add(value);
      const ok = value === row.dataset.answer;
      row.classList.toggle('is-good', ok);
      row.classList.toggle('is-bad', !ok && value !== '');
      if (ok) correct += 1;
    });
    if (status) {
      const duplicate = used.size !== rows.filter((row) => $('select', row).value).length;
      status.textContent = duplicate
        ? 'Ada urutan yang dipakai dua kali. Setiap log hanya muncul sekali.'
        : correct +
          ' dari ' +
          rows.length +
          ' posisi tepat. Urutan sebenarnya ditentukan call stack, microtask, lalu timer.';
      status.className = 'status ' + (correct === rows.length && !duplicate ? 'is-good' : 'is-bad');
    }
  });

  run.addEventListener('click', () => {
    const events = [];
    const start = performance.now();
    const mark = (text) => events.push({ text, time: performance.now() - start });

    mark('console.log("A")');
    Promise.resolve().then(() => {
      mark('Promise.resolve().then(() => console.log("B"))');
    });
    window.setTimeout(() => {
      mark('setTimeout(() => console.log("C"), 0)');
    }, 0);
    mark('console.log("D")');

    if (actual) {
      actual.textContent = 'Menjalankan...';
      window.setTimeout(() => {
        actual.textContent = events
          .map((event, index) => {
            return index + 1 + '. ' + event.time.toFixed(2) + ' ms  ' + event.text;
          })
          .join('\n');
      }, 60);
    }
    if (status) {
      status.textContent = 'Di contoh ini, promise sudah terpenuhi sehingga microtask B mendahului timer C.';
      status.className = 'status is-good';
    }
  });

  if (reset) {
    reset.addEventListener('click', () => {
      rows.forEach((row) => {
        row.classList.remove('is-good', 'is-bad');
        const select = $('select', row);
        if (select) select.value = '';
      });
      if (actual) actual.textContent = 'Belum dijalankan.';
      if (status) {
        status.textContent = 'Belum ada jawaban yang diperiksa.';
        status.className = 'status';
      }
    });
  }
}
