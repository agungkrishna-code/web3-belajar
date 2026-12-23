import { atom } from 'nanostores';
import { storageKeys, watchStorage } from './storage';
import { learningProgress, readQuiz, readStudy } from '../features/progress/model';
import { initOffline } from '../features/offline';
import { playgroundKey, readExercises } from '../features/playground/progress';
import { readMistakes, reviewKey } from '../features/progress/review';
import { topics as catalog } from '../features/search';

const entries = Array.from(document.querySelectorAll<HTMLAnchorElement>('.entry'), (link) => ({
  link,
  href: link.href,
  namespace: link.dataset.namespace!,
  ids: link.dataset.chapters!.split(','),
}));

const learning = atom(learningProgress(entries));
learning.subscribe(({ total, count, completed, resume }) => {
  entries.forEach(({ link, ids }, i) => {
    link.querySelector('.saved')!.textContent = completed[i]
      ? `${completed[i]} dari ${ids.length} bab selesai`
      : '';
  });
  const bar = document.querySelector<HTMLProgressElement>('#overall')!;
  bar.max = total;
  bar.value = count;
  bar.setAttribute('aria-valuetext', `${count} dari ${total} bab selesai`);
  document.querySelector('#percent')!.textContent = Math.round((100 * count) / total) + '%';
  const start = document.querySelector<HTMLAnchorElement>('#start')!;
  start.href = resume || (count === total ? '#kurikulum' : entries[0].link.href);
  start.querySelector('span')!.textContent = resume
    ? 'Lanjut belajar'
    : count === total
      ? 'Ulangi materi'
      : 'Mulai belajar';
});

const menuButton = document.querySelector<HTMLButtonElement>('#home-menu')!;
const mainNav = document.querySelector('#main-nav')!;
function setMenu(open: boolean) {
  menuButton.setAttribute('aria-expanded', String(open));
  mainNav.classList.toggle('open', open);
}
menuButton.addEventListener('click', () => {
  const open = !mainNav.classList.contains('open');
  setMenu(open);
  if (open) mainNav.querySelector('a')!.focus();
});
document.addEventListener('click', (event) => {
  if (!menuButton.contains(event.target as Node)) setMenu(false);
});
document.addEventListener('focusin', (event) => {
  if (!mainNav.contains(event.target as Node) && !menuButton.contains(event.target as Node)) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && mainNav.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();
  }
});

const navigation = Array.from(mainNav.querySelectorAll('a'));
const pathStart = document.querySelector('#kurikulum')!;
const guideStart = document.querySelector('#panduan')!;
function markSection() {
  const bottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  const active =
    bottom || guideStart.getBoundingClientRect().top <= 120
      ? 2
      : pathStart.getBoundingClientRect().top <= 120
        ? 1
        : 0;
  navigation.forEach((link, i) => {
    if (i === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', markSection, { passive: true });
window.addEventListener('pageshow', markSection);

const library = document.querySelector<HTMLDialogElement>('#library')!;
const notebook = library.querySelector('#notebook')!;
const checkOffline = initOffline(library);
const topics = new Map(catalog?.map((topic) => [topic.href, topic]));
function renderLibrary({ total, count, completed }: ReturnType<typeof learningProgress>) {
  library.querySelector('#learned')!.textContent = count + ' dari ' + total + ' bab selesai';
  const focused = notebook.contains(document.activeElement) ? document.activeElement : null;
  notebook.replaceChildren();
  const passed = readExercises();
  for (const item of library.querySelectorAll<HTMLElement>('[data-passed]')) {
    item.textContent = passed.some((id) => id === item.dataset.passed) ? 'Lulus' : '';
  }
  library.querySelectorAll('.report').forEach((row, i) => {
    const { namespace, ids, link } = entries[i];
    const bar = row.querySelector('progress')!;
    bar.max = ids.length;
    bar.value = completed[i];
    const label = row.querySelector('small')!;
    const best = readQuiz(namespace, Number(label.dataset.total));
    const review = row.querySelector<HTMLAnchorElement>('.review-link')!;
    const mistakes = readMistakes(namespace, review.dataset.questions!.split(',')).length;
    review.hidden = mistakes === 0;
    review.textContent = `Ulangi ${mistakes} soal yang salah`;
    review.setAttribute('aria-label', `${review.textContent} di ${link.querySelector('h3')!.textContent}`);
    label.textContent =
      completed[i] +
      '/' +
      ids.length +
      ' bab · ' +
      (best === null ? 'Belum kuis' : 'Kuis ' + best + '/' + label.dataset.total);
    for (const id of ids) {
      const item = readStudy(storageKeys.study(namespace, id));
      if (!item.marked && !item.note.trim()) continue;
      const href = link.getAttribute('href') + '#' + id;
      const topic = topics.get(href);
      const a = document.createElement('a');
      a.href = href;
      a.textContent = (item.marked ? '★ ' : '') + (topic?.mark || '') + ' · ' + (topic?.title || id);
      notebook.append(a);
      if (focused instanceof HTMLAnchorElement && focused.href === a.href) a.focus({ preventScroll: true });
      if (item.note) {
        const p = document.createElement('p');
        p.textContent = item.note;
        notebook.append(p);
      }
    }
  });
  if (!notebook.childElementCount)
    notebook.textContent = 'Buka sebuah bab untuk menandai atau menulis catatan.';
  if (focused && !notebook.contains(document.activeElement)) library.querySelector('button')?.focus();
}
const progressKeys = new Set([
  storageKeys.last,
  ...entries.map(({ namespace }) => storageKeys.progress(namespace)),
]);
const libraryKeys = entries.flatMap(({ namespace, ids }) => [
  storageKeys.quiz(namespace),
  reviewKey(namespace),
  ...ids.map((id) => storageKeys.study(namespace, id)),
]);
watchStorage([...progressKeys, ...libraryKeys, playgroundKey], (key) => {
  if (key === null || progressKeys.has(key)) learning.set(learningProgress(entries));
  if (library.open && key !== storageKeys.last) renderLibrary(learning.get());
});
window.addEventListener('bukubesar:restored', () => {
  learning.set(learningProgress(entries));
  if (library.open) renderLibrary(learning.get());
});
function showLibrary() {
  learning.set(learningProgress(entries));
  renderLibrary(learning.get());
  library.showModal();
  library.scrollTop = 0;
  void checkOffline?.();
}
document.querySelector<HTMLButtonElement>('#belajarku')!.onclick = showLibrary;
function fromReader() {
  if (location.hash !== '#belajarku') return;
  showLibrary();
  history.replaceState(null, '', '#kurikulum');
}
window.addEventListener('pageshow', fromReader);
window.addEventListener('hashchange', fromReader);
library.addEventListener('click', (e) => {
  if ((e.target as Element).closest('a')) library.close();
});
