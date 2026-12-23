import { $, toast, copyText } from '../../lib/dom';
import { SHA256 } from './sha256.js';

export function initHashLabs() {
  const heroInput = $('#hero-hash-input');
  const heroOutput = $('#hero-hash-output');
  const heroMutate = $('#hero-hash-mutate');
  const heroCopy = $('#hero-hash-copy');

  const renderHero = () => {
    if (!heroInput || !heroOutput) return;
    const hash = SHA256(heroInput.value);
    heroOutput.innerHTML = '<span class="hash-label">Hasil hash</span>' + hash;
  };

  if (heroInput) {
    heroInput.addEventListener('input', renderHero);
    renderHero();
  }

  if (heroMutate && heroInput) {
    heroMutate.addEventListener('click', () => {
      heroInput.value = heroInput.value.endsWith('!') ? heroInput.value.slice(0, -1) : heroInput.value + '!';
      renderHero();
    });
  }

  if (heroCopy && heroInput && heroOutput) {
    heroCopy.addEventListener('click', async () => {
      const ok = await copyText(SHA256(heroInput.value), heroOutput.lastChild);
      toast(ok ? 'Hash disalin.' : 'Salin hash yang dipilih secara manual.');
    });
  }

  const input = $('#hash-input');
  const output = $('#hash-output');
  const mutate = $('#hash-mutate');
  const reset = $('#hash-reset');
  const compare = $('#hash-compare');
  const beforeEl = $('#hash-before');
  const afterEl = $('#hash-after');
  const diffEl = $('#hash-diff');
  if (!input || !output) return;

  const EXAMPLE = 'Blockchain adalah buku besar bersama';

  const render = () => {
    const hash = SHA256(input.value);
    output.textContent = 'SHA-256:\n' + hash + '\n\n64 karakter heksadesimal, 256 bit.';
    return hash;
  };

  input.addEventListener('input', () => {
    render();
    if (compare) compare.hidden = true;
  });

  if (mutate) {
    mutate.addEventListener('click', () => {
      const original = input.value;
      const before = SHA256(original);
      const changed = original.endsWith('!') ? original.slice(0, -1) : original + '!';
      input.value = changed;
      const after = SHA256(changed);
      const different = before.split('').filter((char, index) => char !== after[index]).length;

      render();
      if (compare && beforeEl && afterEl && diffEl) {
        compare.hidden = false;
        beforeEl.textContent = 'Sebelum:\n' + before;
        afterEl.textContent = 'Sesudah:\n' + after;
        diffEl.textContent =
          different + ' dari 64 karakter heksadesimal berubah. Tiap karakter mewakili 4 bit.';
      }
    });
  }

  if (reset) {
    reset.addEventListener('click', () => {
      input.value = EXAMPLE;
      render();
      if (compare) compare.hidden = true;
    });
  }

  render();
}
