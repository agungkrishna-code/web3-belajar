import { $, $$, escapeHtml } from '../../lib/dom';
import { setStatus } from '../shared/status';

export function initStatusLab() {
  const host = $('#lab-status');
  if (!host) return;

  const timeline = $('#status-timeline');
  const detail = $('#status-detail');
  if (!timeline) return;

  const scenarios = {
    rejected: {
      detail: 'Wallet melaporkan penolakan (4001). Tunggu keputusan pengguna sebelum membuka wallet lagi.',
      steps: [
        ['Permintaan deposit', 'Pengguna meninjau nominal dan jaringan.', 'menunggu', 'wait'],
        ['Ditolak', 'Tidak ada hash, receipt atau biaya gas dari permintaan ini.', 'batal', 'bad'],
      ],
    },
    success: {
      detail:
        'Receipt berstatus success untuk hash yang diminta. Baca ulang saldo, total deposit dan log. Satu konfirmasi masih bisa terdampak reorg.',
      steps: [
        ['Wallet diminta', 'Pengguna melihat fungsi, nominal, dan biaya.', 'selesai', 'ok'],
        ['Dikirim', 'Wallet mengembalikan hash. Tunggu receipt.', 'pending', 'wait'],
        ['Masuk blok', 'Receipt berstatus success. Gas dibayar.', 'sukses', 'ok'],
        ['State diperbarui', 'Saldo, total deposit, dan event mengikuti.', 'selesai', 'ok'],
      ],
    },
    revert: {
      detail:
        'Wagmi dapat mengembalikan error saat menunggu receipt. Periksa dengan useTransactionReceipt. Dalam contoh ini receipt menunjukkan reverted.',
      steps: [
        [
          'Wallet diminta',
          'Simulasi bisa saja lolos; state dapat berubah sebelum transaksi masuk.',
          'selesai',
          'ok',
        ],
        ['Ditandatangani', 'Hash tersedia dan transaksi dikirim.', 'pending', 'wait'],
        ['Masuk blok', 'Receipt berstatus reverted.', 'revert', 'bad'],
        ['Saldo vault tetap', 'Pengguna tetap membayar gas.', 'selesai', 'bad'],
      ],
    },
    replaced: {
      detail:
        'onReplaced melaporkan hash baru. Periksa tujuan, fungsi dan nilai transaksi pengganti. Pembatalan yang berhasil tidak menambah saldo vault.',
      steps: [
        ['Ditandatangani', 'Hash lama tersedia dan masuk mempool.', 'pending', 'wait'],
        ['Pembatalan', 'Akun sama, nonce sama, tujuan berbeda.', 'cancelled', 'wait'],
        ['Receipt baru', 'Transaksi pembatalan berhasil.', 'sukses', 'ok'],
        ['Periksa vault', 'Deposit awal tidak terjadi.', 'batal', 'bad'],
      ],
    },
    dropped: {
      detail:
        'Timeout tidak membuktikan transaksi dropped. Node lain mungkin masih menyimpannya. Periksa hash, aktivitas wallet dan nonce sebelum memutuskan tindakan.',
      steps: [
        ['Ditandatangani', 'Hash tersedia, tetapi belum tentu diteruskan.', 'pending', 'wait'],
        ['Menunggu lama', 'Tidak ada receipt setelah waktu yang wajar.', 'menunggu', 'wait'],
        ['RPC tidak menemukan hash', 'Transaksi mungkin masih diproses oleh node lain.', 'timeout', 'wait'],
        ['Periksa lagi', 'Baca receipt lewat RPC lain tanpa mengirim ulang.', 'belum pasti', 'wait'],
      ],
    },
  };

  function render(key) {
    const scenario = scenarios[key] || scenarios.success;
    timeline.innerHTML = scenario.steps
      .map((step, index) => {
        return (
          '<li class="is-' +
          step[3] +
          '">' +
          '<span class="tl-dot" aria-hidden="true">' +
          (index + 1) +
          '</span>' +
          '<span class="tl-main"><strong>' +
          escapeHtml(step[0]) +
          '</strong><span>' +
          escapeHtml(step[1]) +
          '</span></span>' +
          '<span class="tl-state">' +
          escapeHtml(step[2]) +
          '</span>' +
          '</li>'
        );
      })
      .join('');

    setStatus(
      detail,
      scenario.detail,
      key === 'success' ? 'is-good' : key === 'revert' ? 'is-bad' : 'is-wait',
    );

    $$('[data-status-scenario]', host).forEach((button) => {
      const active = button.dataset.statusScenario === key;
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
      button.classList.toggle('btn-primary', active);
      button.classList.toggle('btn-quiet', !active);
    });
  }

  $$('[data-status-scenario]', host).forEach((button) => {
    button.addEventListener('click', () => render(button.dataset.statusScenario));
  });

  render('success');
}
