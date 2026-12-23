import { $$ } from '../../lib/dom';

const number = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 4 });
export const fmt = (value) => number.format(value);
export const text = (id, content) => {
  document.getElementById(id).textContent = content;
};
export const amount = (id) => document.getElementById(id).valueAsNumber;
export const checked = (id) => document.getElementById(id).checked;

export function status(id, message, ok) {
  const el = document.getElementById(id);
  el.textContent = message;
  el.className = ok == null ? 'status' : `status ${ok ? 'is-good' : 'is-bad'}`;
}

export function resetInputs(root) {
  for (const el of $$('input, select', root)) {
    if (el.type === 'checkbox') el.checked = el.defaultChecked;
    else if (el.tagName === 'SELECT') el.selectedIndex = 0;
    else el.value = el.defaultValue;
    el.removeAttribute('aria-invalid');
  }
}

export function validNumbers(root, statusId) {
  for (const el of $$('input[type="number"]', root)) {
    if (el.validity.valid && Number.isFinite(el.valueAsNumber)) continue;
    const step = el.step === '0.1' ? 'dengan kelipatan 0,1' : 'berupa bilangan bulat';
    status(
      statusId,
      `${el.labels[0].textContent} harus ${step}, dari ${fmt(el.min)} sampai ${fmt(el.max)}.`,
      false,
    );
    el.setAttribute('aria-invalid', 'true');
    el.focus();
    return false;
  }
  return true;
}
