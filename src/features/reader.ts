import { $$, copyText, toast } from '../lib/dom';

export function initReader() {
  const regions = new ResizeObserver((entries) => {
    for (const { target } of entries) {
      const horizontal = target.scrollWidth > target.clientWidth;
      if (horizontal || target.scrollHeight > target.clientHeight) {
        target.setAttribute('tabindex', '0');
      } else {
        target.removeAttribute('tabindex');
      }
      if (target.matches('.code-block pre')) {
        if (horizontal) target.setAttribute('aria-label', 'Blok kode, dapat digulir horizontal');
        else target.removeAttribute('aria-label');
      }
    }
  });
  for (const region of $$('.content :is(.table-wrap, .diagram, pre):not([tabindex])')) {
    regions.observe(region);
  }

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
