import { $, escapeHtml } from '../../lib/dom';

export function initGitLab() {
  const board = $('#git-board');
  const consoleEl = $('#git-console');
  const message = $('#git-message');
  const addAll = $('#git-add-all');
  const commit = $('#git-commit');
  const statusButton = $('#git-status');
  const logButton = $('#git-log');
  const resetButton = $('#git-reset');
  if (!board || !consoleEl) return;

  const initial = [
    {
      path: 'app/page.tsx',
      state: 'modified',
      staged: false,
      committed: false,
      ignored: false,
      tracked: true,
    },
    {
      path: 'lib/units.ts',
      state: 'untracked',
      staged: false,
      committed: false,
      ignored: false,
      tracked: false,
    },
    { path: 'README.md', state: 'modified', staged: false, committed: false, ignored: false, tracked: true },
    {
      path: '.env.local',
      state: 'untracked',
      staged: false,
      committed: false,
      ignored: true,
      tracked: false,
    },
    { path: '.gitignore', state: 'clean', staged: false, committed: true, ignored: false, tracked: true },
  ];

  let files = initial.map((file) => ({ ...file }));
  let commits = [{ hash: 'a1b2c3d', message: 'chore: mulai proyek' }];
  let hashCounter = 1;

  const log = (text) => {
    consoleEl.textContent += (consoleEl.textContent ? '\n' : '') + text;
    consoleEl.scrollTop = consoleEl.scrollHeight;
  };

  const render = () => {
    const working = files.filter((file) => !file.staged && !file.committed && !file.ignored);
    const staged = files.filter((file) => file.staged && !file.committed);
    const ignored = files.filter((file) => file.ignored);
    const last = commits[commits.length - 1];

    const item = (file, column) => {
      let actions = '';
      if (column === 'working') {
        actions =
          '<div class="git-file-actions">' +
          '<button type="button" data-git="add" data-path="' +
          escapeHtml(file.path) +
          '">add</button>' +
          (file.tracked
            ? '<button type="button" data-git="restore" data-path="' +
              escapeHtml(file.path) +
              '">restore</button>'
            : '') +
          '</div>';
      } else if (column === 'staged') {
        actions =
          '<div class="git-file-actions"><button type="button" data-git="unstage" data-path="' +
          escapeHtml(file.path) +
          '">unstage</button></div>';
      }
      return (
        '<li>' +
        escapeHtml(file.path) +
        '<span class="git-state">' +
        escapeHtml(file.state) +
        '</span>' +
        actions +
        '</li>'
      );
    };

    board.innerHTML =
      '<div class="git-col"><h4>Working tree</h4><ul>' +
      (working.length ? working.map((file) => item(file, 'working')).join('') : '<li>bersih</li>') +
      ignored
        .map(
          (file) =>
            '<li class="is-ignored">' + escapeHtml(file.path) + '<span class="git-state">ignored</span></li>',
        )
        .join('') +
      '</ul></div>' +
      '<div class="git-col"><h4>Staging / index</h4><ul>' +
      (staged.length ? staged.map((file) => item(file, 'staged')).join('') : '<li>kosong</li>') +
      '</ul></div>' +
      '<div class="git-col"><h4>Commit terakhir</h4><ul>' +
      '<li>' +
      escapeHtml(last.hash) +
      ' ' +
      escapeHtml(last.message) +
      '<span class="git-state">' +
      commits.length +
      ' commit</span></li>' +
      files
        .filter((file) => file.committed)
        .map((file) => '<li>' + escapeHtml(file.path) + '<span class="git-state">committed</span></li>')
        .join('') +
      '</ul></div>';
  };

  const find = (path) => files.find((file) => file.path === path);

  board.addEventListener('click', (event) => {
    const button = event.target.closest('[data-git]');
    if (!button) return;
    const file = find(button.dataset.path);
    if (!file) return;
    const action = button.dataset.git;

    if (action === 'add') {
      file.staged = true;
      file.state = 'staged';
      log('$ git add ' + file.path);
    } else if (action === 'restore') {
      file.state = 'clean';
      file.committed = true;
      file.staged = false;
      log('$ git restore ' + file.path);
      log('Perubahan di working tree dibuang. Tidak ada yang berubah di commit.');
    } else if (action === 'unstage') {
      file.staged = false;
      file.state = file.tracked ? 'modified' : 'untracked';
      log('$ git restore --staged ' + file.path);
    }
    render();
  });

  if (addAll) {
    addAll.addEventListener('click', () => {
      log('$ git add .');
      files.forEach((file) => {
        if (file.ignored) {
          log('skip ' + file.path + ' (cocok dengan .gitignore)');
          return;
        }
        if (!file.committed) {
          file.staged = true;
          file.state = 'staged';
        }
      });
      render();
    });
  }

  if (commit) {
    commit.addEventListener('click', () => {
      const staged = files.filter((file) => file.staged && !file.committed);
      const text = message ? message.value.trim() : '';
      if (!staged.length) {
        log('$ git commit -m "' + (text || '...') + '"');
        log('Staging kosong. Periksa git status untuk melihat perubahan yang belum dipilih.');
        return;
      }
      if (!text) {
        log('$ git commit');
        log('Aborting commit due to empty commit message.');
        if (message) message.focus();
        return;
      }

      hashCounter += 1;
      const hash = (1600000 + hashCounter * 7919).toString(16).slice(0, 7);
      commits.push({ hash, message: text });
      staged.forEach((file) => {
        file.staged = false;
        file.tracked = true;
        file.committed = true;
        file.state = 'clean';
      });
      log('$ git commit -m "' + text + '"');
      log('[' + hash + '] ' + staged.length + ' file berubah');
      if (message) message.value = '';
      render();
    });
  }

  if (statusButton) {
    statusButton.addEventListener('click', () => {
      log('$ git status');
      const working = files.filter((file) => !file.staged && !file.committed && !file.ignored);
      const staged = files.filter((file) => file.staged && !file.committed);
      if (!working.length && !staged.length) log('nothing to commit, working tree clean');
      if (staged.length) log('Changes to be committed:');
      staged.forEach((file) => log('  staged: ' + file.path));
      if (working.some((file) => file.tracked)) log('Changes not staged for commit:');
      working.filter((file) => file.tracked).forEach((file) => log('  modified: ' + file.path));
      if (working.some((file) => !file.tracked)) log('Untracked files:');
      working.filter((file) => !file.tracked).forEach((file) => log('  ' + file.path));
    });
  }

  if (logButton) {
    logButton.addEventListener('click', () => {
      log('$ git log --oneline');
      commits
        .slice()
        .reverse()
        .forEach((entry) => log(entry.hash + ' ' + entry.message));
    });
  }

  if (resetButton) {
    resetButton.addEventListener('click', () => {
      files = initial.map((file) => ({ ...file }));
      commits = [{ hash: 'a1b2c3d', message: 'chore: mulai proyek' }];
      hashCounter = 1;
      if (message) message.value = '';
      consoleEl.textContent = '';
      log('Lab direset. Belum ada perintah dijalankan.');
      render();
    });
  }

  log('$ git status');
  log('Working tree bersih? Belum. Ada file yang belum di-stage.');
  render();
}
