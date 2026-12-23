import { $, $$ } from '../../lib/dom';

export function initNetworkLab() {
  const list = $('#net-nodes');
  const access = $('#net-access');
  const status = $('#net-status');
  const result = $('#net-result');
  if (!list || !access || !status) return;

  const buttons = $$('[data-node]', list);

  const online = () => buttons.filter((button) => button.getAttribute('aria-pressed') === 'true');

  const update = () => {
    const active = online();
    if (active.length) {
      status.textContent =
        active.length + ' dari ' + buttons.length + ' node online. Salinan buku besar masih tersedia.';
      status.className = 'status is-good';
    } else {
      status.textContent =
        'Tidak ada node online. Tidak ada salinan yang bisa diakses di jaringan kecil ini.';
      status.className = 'status is-bad';
    }
    if (result) result.textContent = '';
  };

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const pressed = button.getAttribute('aria-pressed') === 'true';
      button.setAttribute('aria-pressed', pressed ? 'false' : 'true');
      update();
    });
  });

  access.addEventListener('click', () => {
    const active = online();
    if (!active.length) {
      result.textContent =
        'Permintaan gagal: tidak ada node yang bisa menjawab. Data tidak dapat diakses sampai ada node yang hidup kembali.';
      result.className = 'readout';
      return;
    }
    const chosen = active[Math.floor(Math.random() * active.length)];
    const label = chosen.textContent.trim();
    result.textContent =
      'Salinan diterima dari ' +
      label +
      '. Node ini menyimpan riwayat yang sama dengan ' +
      (active.length - 1) +
      ' node online lainnya.';
    result.className = 'readout';
  });

  update();
}
