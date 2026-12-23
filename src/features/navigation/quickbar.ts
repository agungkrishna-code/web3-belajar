import { toast } from '../../lib/dom';
import { focusChapter } from './fragments';
import type { Chapter } from './index';

const icons = {
  toc: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2 4h12M2 8h12M2 12h8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"></path></svg>',
  next: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 2v11M3.5 8.5L8 13l4.5-4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
  top: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 14V3M3.5 7.5L8 3l4.5 4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
};

function makeButton(key: keyof typeof icons, label: string): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = key === 'next' ? 'quickbar-btn is-primary' : 'quickbar-btn';
  button.dataset.quick = key;
  button.setAttribute('aria-label', label);
  button.title = label;
  button.innerHTML = icons[key];
  const text = document.createElement('span');
  text.className = 'quickbar-label';
  text.textContent = label;
  button.append(text);
  return button;
}

function makeItem({ link }: Chapter): HTMLAnchorElement {
  const item = document.createElement('a');
  item.href = link.hash;
  const number = document.createElement('span');
  number.className = 'quickbar-num';
  number.textContent = link.querySelector('.nav-num')?.textContent.trim() ?? '';
  const name = document.createElement('span');
  name.className = 'quickbar-name';
  name.textContent = (link.querySelector('.nav-label') ?? link).textContent.replace(/\s+/g, ' ').trim();
  item.append(number, name);
  return item;
}

export function initQuickBar(chapters: readonly Chapter[]) {
  if (document.querySelector('.quickbar')) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const behavior = () => (reduce.matches ? 'instant' : 'smooth');
  const bar = document.createElement('div');
  bar.className = 'quickbar';
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', 'Aksi cepat belajar');

  const panel = document.createElement('div');
  panel.className = 'quickbar-panel';
  panel.id = 'quickbar-panel';
  panel.hidden = true;
  const title = document.createElement('p');
  title.className = 'quickbar-title';
  title.textContent = 'Daftar isi';
  const list = document.createElement('nav');
  list.className = 'quickbar-list';
  list.setAttribute('aria-label', 'Daftar isi halaman');
  const items = chapters.map(makeItem);
  list.append(...items);
  panel.append(title, list);

  const actions = document.createElement('div');
  actions.className = 'quickbar-actions';
  const toc = makeButton('toc', 'Daftar isi');
  toc.setAttribute('aria-expanded', 'false');
  toc.setAttribute('aria-controls', panel.id);
  const next = makeButton('next', 'Lanjut');
  const top = makeButton('top', 'Ke atas');
  actions.append(toc, next, top);
  bar.append(panel, actions);
  document.body.append(bar);

  const playground = document.querySelector('.playground');
  if (playground) {
    const observer = new IntersectionObserver(([entry]) => {
      bar.classList.toggle('over-playground', entry.isIntersecting);
    });
    observer.observe(playground);
  }

  let current = -1;
  const setOpen = (open: boolean) => {
    panel.hidden = !open;
    toc.setAttribute('aria-expanded', String(open));
  };
  toc.addEventListener('click', (event) => {
    setOpen(panel.hidden);
    if (!panel.hidden && event.detail === 0) items[current]?.focus();
  });
  list.addEventListener('click', (event) => {
    const link = event.target instanceof Element && event.target.closest('a');
    if (!link) return;
    setOpen(false);
    focusChapter(link.hash);
  });
  next.addEventListener('click', () => {
    setOpen(false);
    const target = chapters[current + 1]?.section;
    if (target) target.scrollIntoView({ block: 'start', behavior: behavior() });
    else {
      window.scrollTo({ top: 0, behavior: behavior() });
      toast('Kamu sudah di akhir materi. Kembali ke awal.');
    }
  });
  top.addEventListener('click', () => {
    setOpen(false);
    window.scrollTo({ top: 0, behavior: behavior() });
  });
  document.addEventListener('click', (event) => {
    if (!panel.hidden && event.target instanceof Node && !bar.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || panel.hidden) return;
    setOpen(false);
    toc.focus();
  });

  return (index: number) => {
    items[current]?.classList.remove('is-current');
    items[current]?.removeAttribute('aria-current');
    items[index]?.classList.add('is-current');
    items[index]?.setAttribute('aria-current', 'location');
    current = index;
  };
}
