import { $ } from '../../lib/dom';

export function initHeroCounter() {
  const countEl = $('#hero-count');
  const slotEl = $('#hero-slot');
  const increment = $('#hero-increment');
  const reset = $('#hero-reset');
  if (!countEl || !slotEl) return;

  let count = 0;

  const render = () => {
    countEl.textContent = String(count);
    slotEl.textContent = 'slot 0: 0x' + BigInt(count).toString(16).padStart(64, '0');
  };

  if (increment)
    increment.addEventListener('click', () => {
      count += 1;
      render();
    });
  if (reset)
    reset.addEventListener('click', () => {
      count = 0;
      render();
    });

  render();
}
