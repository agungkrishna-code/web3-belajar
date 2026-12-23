export function setStatus(
  el: HTMLElement | null,
  text: string,
  kind: '' | 'is-good' | 'is-bad' | 'is-wait' = '',
): void {
  if (!el) return;
  el.textContent = text;
  el.classList.remove('is-good', 'is-bad', 'is-wait');
  if (kind) el.classList.add(kind);
}
