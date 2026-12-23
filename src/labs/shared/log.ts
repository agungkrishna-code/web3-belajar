import { escapeHtml } from '../../lib/dom';

type LogKind = 'ok' | 'bad' | 'event';

function logEntry(list: HTMLElement, kind: LogKind, text: string): HTMLLIElement {
  list.querySelector('.event-log-empty')?.remove();
  const number = Number(list.dataset.count || 0) + 1;
  list.dataset.count = String(number);
  const li = document.createElement('li');
  const cls = kind === 'ok' ? 'log-ok' : kind === 'bad' ? 'log-bad' : 'log-event';
  li.innerHTML =
    '<span class="log-no">#' +
    String(number).padStart(2, '0') +
    '</span>' +
    '<span class="' +
    cls +
    '">' +
    escapeHtml(text) +
    '</span>';
  return li;
}

export function prependLog(list: HTMLElement | null, kind: LogKind, text: string): void {
  if (!list) return;
  list.prepend(logEntry(list, kind, text));
  while (list.children.length > 8) list.lastElementChild?.remove();
}

export function emptyLog(list: HTMLElement | null, text: string): void {
  if (!list) return;
  list.innerHTML = '<li class="event-log-empty">' + escapeHtml(text) + '</li>';
}

export function appendLog(list: HTMLElement | null, kind: LogKind, text: string): void {
  if (!list) return;
  list.appendChild(logEntry(list, kind, text));
  list.scrollTop = list.scrollHeight;
}

export function resetLog(list: HTMLElement | null, text: string): void {
  if (!list) return;
  list.dataset.count = '0';
  list.innerHTML =
    '<li class="event-log-empty"><span class="log-no">--</span><span>' + escapeHtml(text) + '</span></li>';
}
