import { toast } from '../../lib/dom.ts';
import { storageKeys, watchStorage } from '../../lib/storage.ts';
import { readChapters, readQuiz, setCompleted } from './model.ts';

type Chapter = { id: string; title: string };

function chapterLink(chapter: Chapter | undefined, direction: 'prev' | 'next') {
  if (!chapter) return document.createElement('span');
  const link = document.createElement('a');
  link.className = direction;
  link.href = '#' + chapter.id;
  const label = document.createElement('span');
  label.className = 'dir';
  label.textContent = direction === 'prev' ? 'Sebelumnya' : 'Berikutnya';
  const name = document.createElement('span');
  name.className = 'name';
  name.textContent = chapter.title;
  link.append(label, name);
  return link;
}

function chapterFooter(section: HTMLElement, order: Chapter[]) {
  const host = section.querySelector('[data-chapter-end]');
  if (!host) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'complete-btn';
  button.dataset.complete = section.dataset.chapter ?? section.id;
  const box = document.createElement('span');
  box.className = 'box';
  box.setAttribute('aria-hidden', 'true');
  const label = document.createElement('span');
  label.className = 'complete-text';
  button.append(box, label);

  const position = order.findIndex((item) => item.id === section.id);
  const links = document.createElement('div');
  links.className = 'chapter-links';
  links.append(
    chapterLink(order[position - 1], 'prev'),
    chapterLink(position >= 0 ? order[position + 1] : undefined, 'next'),
  );
  const foot = document.createElement('div');
  foot.className = 'chapter-foot';
  foot.append(button, links);
  host.replaceChildren(foot);
  return { button, label };
}

export function initProgress() {
  const sidebar = document.querySelector('#sidebar');
  if (!sidebar) return;
  const { module: namespace = 'web3', quizPass = '16' } = document.documentElement.dataset;
  const quizTotal = document.querySelectorAll('#quiz-form .quiz-q').length;
  const sections = Array.from(document.querySelectorAll<HTMLElement>('main section[data-track="true"]'));
  const ids = sections.map((section) => section.dataset.chapter ?? section.id);
  const nav = sidebar.querySelectorAll<HTMLAnchorElement>('.nav-link[data-nav]');
  const order: Chapter[] = [];
  for (const link of nav) {
    const el = document.getElementById(link.dataset.nav!);
    if (el) order.push({ id: el.id, title: el.dataset.title || link.textContent.trim() });
  }
  const text = sidebar.querySelector('#progress-text');
  const track = sidebar.querySelector<HTMLProgressElement>('#progress-track');
  const controls = sections.map((section) => chapterFooter(section, order));
  let done = new Set<string>();
  function render() {
    done = readChapters(namespace, ids);
    const count = done.size;
    const summary = `${count} dari ${ids.length}`;
    if (text) text.textContent = summary;
    if (track) {
      track.max = ids.length;
      track.value = count;
      track.textContent = summary;
      track.setAttribute('aria-valuetext', summary + ' bab selesai');
    }
    // Old progress arrays may contain "uji" even after the score was cleared.
    if ((readQuiz(namespace, quizTotal) ?? 0) >= Number(quizPass)) done.add('uji');
    for (const link of nav) link.classList.toggle('is-done', done.has(link.dataset.nav!));
    controls.forEach((control, index) => {
      if (!control) return;
      const complete = done.has(ids[index]);
      control.button.setAttribute('aria-pressed', String(complete));
      control.label.textContent = complete ? 'Batalkan tanda selesai' : 'Tandai bab selesai';
    });
  }

  controls.forEach((control, index) => {
    if (!control) return;
    control.button.onclick = async () => {
      const complete = !done.has(ids[index]);
      const result = await setCompleted(namespace, ids[index], complete);
      render();
      if (result !== 'saved') return toast('Gagal menyimpan progres. Periksa penyimpanan browser.');
      toast(complete ? 'Bab ditandai selesai.' : 'Tanda selesai dibatalkan.');
    };
  });
  render();
  watchStorage([storageKeys.progress(namespace), storageKeys.quiz(namespace)], render);
  document.addEventListener('quiz-passed', async () => {
    render();
    if (done.has('uji') && (await setCompleted(namespace, 'uji', true)) !== 'saved') {
      toast('Skor tersimpan, tetapi tanda lulus gagal disimpan.');
    }
  });
}
