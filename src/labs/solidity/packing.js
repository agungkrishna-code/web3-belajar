import { $, escapeHtml } from '../../lib/dom';

export function initPackingLab() {
  const list = $('#pack-list');
  if (!list) return;

  const slotsEl = $('#pack-slots');
  const status = $('#pack-status');
  const reset = $('#pack-reset');
  const preset = $('#pack-preset');

  const initial = [
    { key: 'saldoA', label: 'uint128 saldoA', type: 'uint128', size: 16 },
    { key: 'total', label: 'uint256 total', type: 'uint256', size: 32 },
    { key: 'saldoB', label: 'uint128 saldoB', type: 'uint128', size: 16 },
    { key: 'pemilik', label: 'address pemilik', type: 'address', size: 20 },
    { key: 'aktif', label: 'bool aktif', type: 'bool', size: 1 },
    { key: 'nonce', label: 'uint64 nonce', type: 'uint64', size: 8 },
    { key: 'level', label: 'uint8 level', type: 'uint8', size: 1 },
    { key: 'nama', label: 'string nama', type: 'string', size: 32 },
  ];

  const hemat = ['total', 'nama', 'saldoA', 'saldoB', 'pemilik', 'aktif', 'nonce', 'level'];

  let fields = initial.map((field) => ({ ...field }));

  const byKey = (key) => initial.find((field) => field.key === key);

  const renderList = () => {
    list.innerHTML = fields
      .map((field, index) => {
        return (
          '<li>' +
          '<span class="row-main">' +
          escapeHtml(field.label) +
          '<span class="row-meta">' +
          field.size +
          ' byte</span></span>' +
          '<span class="row-actions">' +
          '<button class="btn btn-quiet btn-small" type="button" data-pack-up="' +
          index +
          '" aria-label="Naikkan ' +
          escapeHtml(field.label) +
          '"' +
          (index === 0 ? ' disabled' : '') +
          '>↑</button> ' +
          '<button class="btn btn-quiet btn-small" type="button" data-pack-down="' +
          index +
          '" aria-label="Turunkan ' +
          escapeHtml(field.label) +
          '"' +
          (index === fields.length - 1 ? ' disabled' : '') +
          '>↓</button>' +
          '</span></li>'
        );
      })
      .join('');
  };

  const renderSlots = () => {
    const slots = [];
    let current = null;

    for (const field of fields) {
      if (field.size >= 32) {
        if (current) {
          slots.push(current);
          current = null;
        }
        slots.push({
          used: 32,
          parts: [{ label: field.label.replace(/^(u?int\d*|address|bool|string)\s+/, ''), size: 32, field }],
        });
        continue;
      }

      if (!current || current.used + field.size > 32) {
        if (current) slots.push(current);
        current = { used: 0, parts: [] };
      }

      current.parts.push({
        label: field.label.replace(/^(u?int\d*|address|bool|string)\s+/, ''),
        size: field.size,
        field,
      });
      current.used += field.size;

      if (current.used === 32) {
        slots.push(current);
        current = null;
      }
    }

    if (current) slots.push(current);

    slotsEl.innerHTML = slots
      .map((slot, index) => {
        const segments = slot.parts
          .map((part) => {
            const width = (part.size / 32) * 100;
            const text = part.size < 3 ? '' : part.label;
            return (
              '<span class="slot-seg" style="width:' +
              width.toFixed(3) +
              '%" title="' +
              escapeHtml(part.field.label) +
              ' (' +
              part.size +
              ' byte)">' +
              escapeHtml(text) +
              '</span>'
            );
          })
          .join('');
        const detail =
          slot.parts.map((part) => part.field.label + ' ' + part.size + ' B').join(' · ') +
          (slot.used < 32 ? ' · ' + (32 - slot.used) + ' B kosong' : '');
        return (
          '<li><span class="slot-label">slot ' +
          index +
          '<br>' +
          slot.used +
          '/32 B</span><div class="slot-bar-wrap"><div class="slot-bar" role="img" aria-label="slot ' +
          index +
          ', ' +
          slot.used +
          ' dari 32 byte terpakai">' +
          segments +
          '</div><span class="slot-detail">' +
          escapeHtml(detail) +
          '</span></div></li>'
        );
      })
      .join('');

    const totalBytes = fields.reduce((sum, field) => sum + field.size, 0);
    status.textContent =
      fields.length +
      ' field memakai ' +
      slots.length +
      ' slot (' +
      totalBytes +
      ' byte deklarasi). ' +
      'Field 32 byte selalu memulai slot baru. Urutan mengubah jumlah slot.';
    status.className = 'status is-good';
  };

  const render = () => {
    renderList();
    renderSlots();
  };

  list.addEventListener('click', (event) => {
    const button = event.target.closest('[data-pack-up], [data-pack-down]');
    if (!button || button.disabled) return;
    const up = button.hasAttribute('data-pack-up');
    const index = Number(button.dataset.packUp ?? button.dataset.packDown);
    const next = index + (up ? -1 : 1);
    if (next < 0 || next >= fields.length) return;
    [fields[index], fields[next]] = [fields[next], fields[index]];
    render();
    const row = list.children[next];
    const action = row.querySelector(up ? '[data-pack-up]' : '[data-pack-down]');
    (action.disabled ? row.querySelector('button:enabled') : action).focus();
  });

  if (reset) {
    reset.addEventListener('click', () => {
      fields = initial.map((field) => ({ ...field }));
      render();
    });
  }

  if (preset) {
    preset.addEventListener('click', () => {
      fields = hemat.map((key) => ({ ...byKey(key) }));
      render();
    });
  }

  render();
}
