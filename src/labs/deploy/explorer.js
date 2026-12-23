import { $$ } from '../../lib/dom';

export function initExplorerLab() {
  const buttons = $$('[data-exp-tab]');
  const panels = $$('[data-exp-panel]');
  if (!buttons.length || !panels.length) return;

  const show = (name) => {
    buttons.forEach((button) => {
      button.setAttribute('aria-pressed', button.dataset.expTab === name ? 'true' : 'false');
    });
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.expPanel !== name;
    });
  };

  buttons.forEach((button) => {
    button.addEventListener('click', () => show(button.dataset.expTab));
  });
}
