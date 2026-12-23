import { $$, copyText, toast } from '../lib/dom';

export function initReader() {
  const regions = new ResizeObserver((entries) => {
    const changes: { target: Element; name: string; value: string | null }[] = [];
    function queue(target: Element, name: string, value: string | null) {
      if (target.getAttribute(name) !== value) changes.push({ target, name, value });
    }

    for (const { target } of entries) {
      const horizontal = target.scrollWidth > target.clientWidth;
      const scrollable = horizontal || target.scrollHeight > target.clientHeight;
      queue(target, 'tabindex', scrollable ? '0' : null);
      if (target.matches('.code-block pre')) {
        queue(target, 'role', horizontal ? 'group' : null);
        queue(target, 'aria-label', horizontal ? 'Blok kode, dapat digulir horizontal' : null);
      }
    }

    for (const { target, name, value } of changes) {
      if (value === null) target.removeAttribute(name);
      else target.setAttribute(name, value);
    }
  });
  for (const region of $$('.content :is(.table-wrap, .diagram, pre):not([tabindex])')) {
    regions.observe(region);
  }
  // Reading scrollWidth on a distant snippet would force the browser to render it.
  const nearby = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) regions.observe(target);
        else regions.unobserve(target);
      }
    },
    { rootMargin: '600px 0px' },
  );
  for (const snippet of $$('.code-block pre.astro-code')) nearby.observe(snippet);

  document.addEventListener('click', async (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest<HTMLButtonElement>('[data-copy-target]');
    if (!button?.dataset.copyTarget || button.getAttribute('aria-busy') === 'true') return;
    const target = document.getElementById(button.dataset.copyTarget);
    if (!target) return;
    const original = button.textContent;
    button.setAttribute('aria-busy', 'true');
    const ok = await copyText(target.textContent ?? '', target);
    button.textContent = ok ? 'Tersalin' : 'Salin manual';
    toast(ok ? 'Kode disalin.' : 'Browser menolak akses. Salin teks yang dipilih secara manual.');
    window.setTimeout(() => {
      button.textContent = original;
      button.removeAttribute('aria-busy');
    }, 1600);
  });
}
