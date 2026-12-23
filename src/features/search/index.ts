import { focusChapter } from '../navigation/fragments';
import { compact, createSearch, parseCatalog, snippet, type SearchEntry, type SearchResult } from './match';

const catalog = document.getElementById('catalog-data');
export const topics = catalog ? parseCatalog(catalog.textContent ?? '') : null;

function readerEntries(): SearchEntry[] {
  const sections = document.querySelectorAll<HTMLElement>('main section[id][data-title]');
  return Array.from(sections, (section) => {
    const mark = section.querySelector('.chapter-mark');
    const label = mark
      ? Array.from(mark.childNodes)
          .filter((node) => !(node instanceof Element && node.matches('.chapter-type')))
          .map((node) => node.textContent)
          .join('')
      : '';
    return {
      href: '#' + section.id,
      title: section.dataset.title?.trim() || 'Materi',
      mark: compact(label) || 'Orientasi',
      text: section.textContent ?? '',
    };
  });
}

function span(className: string, text = ''): HTMLSpanElement {
  const element = document.createElement('span');
  element.className = className;
  element.textContent = text;
  return element;
}

function renderResults(panel: HTMLElement, results: SearchResult[], term: string, catalog: boolean) {
  const list = document.createElement('ul');
  const links = results.map((result) => {
    const { href, title, mark } = result.entry;
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = href;
    link.append(span('result-chapter', mark), span('result-title', title));
    if (!catalog) {
      const preview = span('result-snippet');
      snippet(result, term).forEach((text, i) => {
        if (i % 2 === 0) preview.append(text);
        else {
          const match = document.createElement('mark');
          match.textContent = text;
          preview.append(match);
        }
      });
      link.append(preview);
    }
    item.append(link);
    list.append(item);
    return link;
  });
  panel.replaceChildren(list);
  return links;
}

export function initSearch(): void {
  const input = document.querySelector<HTMLInputElement>('#search-input');
  const panel = document.getElementById('search-results');
  const status = document.getElementById('search-status');
  const wrapper = input?.closest<HTMLElement>('.search');
  if (!input || !panel || !status || !wrapper) return;

  let search: ReturnType<typeof createSearch> | undefined;
  const hint = input.dataset.hint || 'Coba kata lain.';
  let links: HTMLAnchorElement[] = [];
  let rendered = '';

  const close = () => {
    panel.hidden = true;
    status.textContent = '';
  };

  const render = () => {
    const term = compact(input.value);
    if (term.length < 2) return close();
    if (term === rendered && !panel.hidden) return;
    if (term !== rendered) {
      search ??= catalog ? createSearch(topics ?? [], 'catalog') : createSearch(readerEntries(), 'reader');
      const results = search(term);
      if (results.length) {
        links = renderResults(panel, results, term, !!catalog);
      } else {
        links = [];
        const message = document.createElement('p');
        message.className = 'search-empty';
        message.textContent =
          !catalog || topics
            ? `Tidak ada hasil untuk "${term}". ${hint}`
            : 'Daftar materi tidak terbaca. Muat ulang halaman.';
        panel.replaceChildren(message);
      }
      rendered = term;
    }
    panel.hidden = false;
    status.textContent = links.length
      ? `${links.length} hasil ditampilkan untuk "${term}". Gunakan tombol panah untuk memilih.`
      : panel.textContent;
  };

  input.addEventListener('input', render);
  input.addEventListener('focus', render);
  document.addEventListener('keydown', (event) => {
    if (
      event.defaultPrevented ||
      event.isComposing ||
      event.key !== '/' ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      document.body.dataset.navOpen === 'true' ||
      (event.target instanceof Element &&
        event.target.closest('input, textarea, select, [contenteditable], dialog[open]'))
    )
      return;
    event.preventDefault();
    input.focus();
  });
  wrapper.addEventListener('focusout', (event) => {
    if (!(event.relatedTarget instanceof Node && wrapper.contains(event.relatedTarget))) close();
  });
  document.addEventListener('click', (event) => {
    if (!panel.hidden && event.target instanceof Node && !wrapper.contains(event.target)) close();
  });
  wrapper.addEventListener('keydown', (event) => {
    if (event.isComposing) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      if (event.target === input) input.blur();
      else input.focus();
      close();
      return;
    }
    const fromInput = event.target === input;
    const arrow = event.key === 'ArrowUp' || event.key === 'ArrowDown';
    if (fromInput && arrow && panel.hidden) render();
    if (panel.hidden || !links.length) return;
    if (fromInput && event.key === 'Enter') {
      event.preventDefault();
      links[0]?.click();
    } else if (arrow) {
      event.preventDefault();
      const down = event.key === 'ArrowDown';
      const current = event.target instanceof HTMLAnchorElement ? links.indexOf(event.target) : -1;
      const next = current < 0 ? (down ? 0 : links.length - 1) : current + (down ? 1 : -1);
      links[(next + links.length) % links.length]?.focus();
    }
  });
  panel.addEventListener('click', (event) => {
    const link = event.target instanceof Element && event.target.closest('a');
    if (!link) return;
    close();
    input.value = '';
    if (!catalog) focusChapter(link.hash);
  });
}
