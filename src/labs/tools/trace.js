import { $, $$ } from '../../lib/dom';
import { setStatus } from '../shared/status';

export function initTraceLab() {
  const list = $('#trace-list');
  if (!list) return;

  const detail = $('#trace-detail');
  const select = $('#trace-cause');
  const check = $('#trace-check');
  const status = $('#trace-status');

  const details = [
    'Test memanggil withdraw. Gas total 84.231. Ini frame terluar, bukan penyebab kegagalan.',
    'Kontrak test membaca saldo lewat balanceOf sebelum memanggil withdraw. Panggilan ini berhasil.',
    'withdraw menurunkan saldo dan total sebelum mengirim ETH. Karena pengiriman gagal, TransferFailed() membatalkan perubahan itu.',
    'Penerima memanggil kembali withdraw saat menerima ETH. Di simulasi ini ia meneruskan kegagalan panggilan tersebut.',
    'Panggilan ulang masuk lagi ke withdraw. Di sinilah guard mendeteksi reentry.',
    'Guard memicu ReentrancyGuardReentrantCall() pada panggilan dalam. Pemanggil luar melihat TransferFailed().',
  ];

  list.addEventListener('click', (event) => {
    const row = event.target.closest('[data-trace]');
    if (!row) return;
    $$('[data-trace]', list).forEach((item) =>
      item.setAttribute('aria-pressed', item === row ? 'true' : 'false'),
    );
    const index = Number(row.dataset.trace);
    if (detail) detail.textContent = details[index] || '';
  });

  if (detail) detail.textContent = details[0];

  if (check) {
    check.addEventListener('click', () => {
      if (!select?.value) {
        setStatus(status, 'Pilih penyebab terlebih dahulu.', 'is-wait');
        return;
      }
      if (select.value === 'guard') {
        setStatus(
          status,
          'Benar. Guard menolak pemanggilan ulang. Tanpa guard, CEI tetap membantu, tetapi guard memberi lapisan tambahan.',
          'is-good',
        );
      } else {
        setStatus(
          status,
          'Belum tepat. balanceOf hanya membaca, dan gas tidak habis sebelum guard. Lihat frame terdalam: ReentrancyGuardReentrantCall.',
          'is-bad',
        );
      }
    });
  }
}
