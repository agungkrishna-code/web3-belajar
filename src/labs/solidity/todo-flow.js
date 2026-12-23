import { $, escapeHtml } from '../../lib/dom';

export function initTodoFlowLab() {
  const input = $('#todo2-input');
  const add = $('#todo2-add');
  if (!input || !add) return;

  const list = $('#todo2-list');
  const status = $('#todo2-status');
  let nextId = 1;
  const todos = [];

  const render = () => {
    status.textContent = todos.length
      ? todos.length +
        ' tugas · id berikutnya ' +
        nextId +
        ' · ' +
        todos.filter((item) => item.done).length +
        ' selesai'
      : 'Daftar kosong. Id berikutnya: ' + nextId + '.';

    list.innerHTML = todos.length
      ? todos
          .map((todo) => {
            return (
              '<li><span class="row-main">' +
              (todo.done ? '<s>' + escapeHtml(todo.text) + '</s>' : escapeHtml(todo.text)) +
              '<span class="row-meta">id ' +
              todo.id +
              ' · ' +
              (todo.done ? 'selesai' : 'aktif') +
              ' · dibuat ' +
              todo.at +
              '</span></span>' +
              '<span class="row-actions">' +
              '<button class="btn btn-quiet btn-small" type="button" data-t2-toggle="' +
              todo.id +
              '">toggle</button> ' +
              '<button class="btn btn-quiet btn-small" type="button" data-t2-remove="' +
              todo.id +
              '">hapus</button>' +
              '</span></li>'
            );
          })
          .join('')
      : '<li><span class="row-main">Belum ada todo.</span><span class="row-meta">Todo[] memory kosong</span></li>';
  };

  add.addEventListener('click', () => {
    const text = input.value;
    const bytes = new TextEncoder().encode(text).length;
    if (bytes === 0 || bytes > 140 || todos.length >= 50) {
      status.textContent =
        bytes === 0
          ? 'TextKosong(). Tulis satu tugas.'
          : bytes > 140
            ? 'TextTerlaluPanjang(). Teks berisi ' + bytes + ' byte. Batasnya 140 byte.'
            : 'DaftarPenuh(). Hapus satu tugas sebelum menambah tugas baru.';
      input.focus();
      return;
    }
    todos.push({ id: nextId++, text, done: false, at: Math.floor(Date.now() / 1000) });
    input.value = '';
    render();
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') add.click();
  });

  list.addEventListener('click', (event) => {
    const toggle = event.target.closest('[data-t2-toggle]');
    const remove = event.target.closest('[data-t2-remove]');

    if (toggle) {
      const todo = todos.find((item) => item.id === Number(toggle.dataset.t2Toggle));
      if (todo) todo.done = !todo.done;
      render();
    }

    if (remove) {
      const index = todos.findIndex((item) => item.id === Number(remove.dataset.t2Remove));
      if (index === -1) return;
      todos[index] = todos[todos.length - 1];
      todos.pop();
      render();
    }
  });

  render();
}
