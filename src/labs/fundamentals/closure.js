import { $ } from '../../lib/dom';

export function initClosureLab() {
  const add = $('#counter-add');
  const list = $('#counter-list');
  const empty = $('#counter-empty');
  if (!add || !list) return;

  const createCounter = (start) => {
    let value = start;
    return {
      increment() {
        value += 1;
        return value;
      },
      reset() {
        value = start;
        return value;
      },
      read() {
        return value;
      },
    };
  };

  const addCard = () => {
    const start = 0;
    const counter = createCounter(start);
    const card = document.createElement('div');
    card.className = 'counter-card';
    card.innerHTML =
      '<h4>createCounter(' +
      start +
      ')</h4>' +
      '<span class="counter-value">0</span>' +
      '<div class="counter-actions">' +
      '<button class="btn btn-quiet btn-small" type="button" data-act="inc">+1</button>' +
      '<button class="btn btn-quiet btn-small" type="button" data-act="reset">Reset</button>' +
      '</div>';
    const valueEl = $('.counter-value', card);
    card.addEventListener('click', (event) => {
      const button = event.target.closest('[data-act]');
      if (!button) return;
      const value = button.dataset.act === 'inc' ? counter.increment() : counter.reset();
      valueEl.textContent = String(value);
    });
    list.appendChild(card);
    if (empty) empty.hidden = true;
  };

  add.addEventListener('click', addCard);
  addCard();
  addCard();
}
