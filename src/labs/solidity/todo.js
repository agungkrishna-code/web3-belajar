import { $, toast, escapeHtml } from '../../lib/dom';
import { emptyLog, prependLog } from '../shared/log';

export function initTodoLab() {
  const input = $('#todo-input');
  const add = $('#todo-add');
  if (!input || !add) return;

  const list = $('#todo-list');
  const log = $('#todo-log');
  const count = $('#todo-count');
  let nextId = 1;
  let todos = [];

  emptyLog(log, 'Belum ada event.');

  const render = () => {
    count.textContent = 'nextId: ' + nextId;

    if (!todos.length) {
      list.innerHTML =
        '<li><span class="row-main">Belum ada todo.</span><span class="row-meta">mapping kosong</span></li>';
      return;
    }

    list.innerHTML = todos
      .map((todo) => {
        return (
          '<li>' +
          '<span class="row-main">' +
          (todo.done ? '<s>' + escapeHtml(todo.text) + '</s>' : escapeHtml(todo.text)) +
          '<span class="row-meta">id ' +
          todo.id +
          (todo.done ? ' · selesai' : ' · aktif') +
          '</span></span>' +
          '<span class="row-actions">' +
          '<button class="btn btn-quiet btn-small" type="button" data-todo-toggle="' +
          todo.id +
          '">toggle</button> ' +
          '<button class="btn btn-quiet btn-small" type="button" data-todo-remove="' +
          todo.id +
          '">hapus</button>' +
          '</span></li>'
        );
      })
      .join('');
  };

  add.addEventListener('click', () => {
    const text = input.value.trim();
    if (!text) {
      toast('Teks todo tidak boleh kosong.');
      input.focus();
      return;
    }
    if (text.length > 80) {
      toast('Maksimal 80 karakter di lab ini.');
      return;
    }

    const id = nextId++;
    todos.unshift({ id, text, done: false });
    input.value = '';
    render();
    prependLog(log, 'ok', 'TodoCreated(' + id + ', "' + text + '")');
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') add.click();
  });

  list.addEventListener('click', (event) => {
    const toggle = event.target.closest('[data-todo-toggle]');
    const remove = event.target.closest('[data-todo-remove]');

    if (toggle) {
      const id = Number(toggle.dataset.todoToggle);
      const todo = todos.find((item) => item.id === id);
      if (!todo) return;
      todo.done = !todo.done;
      render();
      prependLog(log, 'ok', 'TodoToggled(' + id + ', ' + todo.done + ')');
    }

    if (remove) {
      const id = Number(remove.dataset.todoRemove);
      todos = todos.filter((item) => item.id !== id);
      render();
      prependLog(log, 'ok', 'TodoRemoved(' + id + ') · delete todos[id]');
    }
  });

  render();
}
