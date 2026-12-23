import { $, escapeHtml } from '../../lib/dom';
import { setStatus } from '../shared/status';

export function initDeployLab() {
  const run = $('#deploy-run');
  if (!run) return;

  const mode = $('#deploy-mode');
  const failSelect = $('#deploy-fail');
  const resume = $('#deploy-resume');
  const reset = $('#deploy-reset');
  const list = $('#deploy-txs');
  const status = $('#deploy-status');
  const output = $('#deploy-out');

  const stepNames = ['Deploy MiniVault', 'deposit 1 ETH', 'transferOwnership(multisig)'];
  let state = [];

  const render = () => {
    if (!list) return;
    if (!state.length) {
      list.innerHTML =
        '<li><span class="tx-no">--</span><span class="tx-name">Belum ada transaksi</span><span class="tx-state">menunggu</span></li>';
      return;
    }
    list.innerHTML = state
      .map((item, index) => {
        const cls = item.status === 'ok' ? 'is-ok' : item.status === 'bad' ? 'is-bad' : 'is-wait';
        return (
          '<li class="' +
          cls +
          '"><span class="tx-no">' +
          String(index + 1).padStart(2, '0') +
          '</span>' +
          '<span class="tx-name">' +
          escapeHtml(item.name) +
          (item.hash ? '<br><span class="mono">' + item.hash + '</span>' : '') +
          '</span>' +
          '<span class="tx-state">' +
          item.label +
          '</span></li>'
        );
      })
      .join('');
  };

  const resetAll = () => {
    state = [];
    render();
    if (resume) resume.disabled = true;
    if (output) output.textContent = '$ forge script script/DeployMiniVault.s.sol';
    setStatus(status, 'Pilih mode lalu jalankan.', '');
  };

  run.addEventListener('click', () => {
    const isDry = mode.value === 'dry';
    const shouldFail = failSelect.value === 'fail';
    const hash1 = '0x7a3c...91b2';
    const hash3 = '0x2d81...c04e';

    state = stepNames.map((name) => ({
      name,
      status: 'wait',
      label: isDry ? 'simulasi' : 'menunggu',
      hash: '',
    }));

    if (isDry) {
      state[0].status = 'ok';
      state[0].label = 'simulasi';
      state[0].hash = '0x5FbD...0Aa3';
      if (shouldFail) {
        state[1].status = 'bad';
        state[1].label = 'RPC putus';
        state[2].status = 'wait';
        state[2].label = 'dilewati';
        setStatus(
          status,
          'Simulasi terputus. Pulihkan koneksi lalu jalankan simulasi dari awal. Belum ada transaksi.',
          'is-bad',
        );
        if (output)
          output.textContent = 'Simulasi: koneksi RPC putus sebelum langkah 2.\nTidak ada transaksi dikirim.';
      } else {
        state[1].status = 'ok';
        state[1].label = 'simulasi';
        state[2].status = 'ok';
        state[2].label = 'simulasi';
        setStatus(
          status,
          'Simulasi selesai. Tidak ada transaksi dikirim. Mode broadcast akan mengirim tiga transaksi.',
          'is-good',
        );
        if (output)
          output.textContent =
            '$ forge script script/DeployMiniVault.s.sol\n[simulasi] deploy MiniVault\n[simulasi] deposit 1 ETH\n[simulasi] transferOwnership\n\nTidak ada transaksi dikirim.';
      }
      if (resume) resume.disabled = true;
      render();
      return;
    }

    state[0].status = 'ok';
    state[0].label = 'sukses';
    state[0].hash = hash1;

    if (shouldFail) {
      state[1].status = 'bad';
      state[1].label = 'belum terkirim';
      state[2].status = 'wait';
      state[2].label = 'dilewati';
      if (resume) resume.disabled = false;
      setStatus(
        status,
        'RPC kembali aktif. Deploy terkonfirmasi, setoran belum terkirim dan nonce masih cocok. Tekan Resume.',
        'is-bad',
      );
      if (output)
        output.textContent =
          '$ forge script ... --broadcast\n[ok] deploy MiniVault ' +
          hash1 +
          '\n[RPC putus] sebelum deposit 1 ETH\n\nNonce berikutnya: 1. Nonce setoran: 1.';
    } else {
      state[1].status = 'ok';
      state[1].label = 'sukses';
      state[2].status = 'ok';
      state[2].label = 'sukses';
      state[2].hash = hash3;
      if (resume) resume.disabled = true;
      setStatus(
        status,
        'Broadcast selesai. Tiga transaksi berhasil. Deploy tidak diulang saat resume.',
        'is-good',
      );
      if (output)
        output.textContent =
          '$ forge script ... --broadcast\n[ok] deploy MiniVault ' +
          hash1 +
          '\n[ok] deposit 1 ETH\n[ok] transferOwnership ' +
          hash3 +
          '\n\nBroadcast complete.';
    }
    render();
  });

  if (resume) {
    resume.addEventListener('click', () => {
      if (!state.length || mode.value !== 'broadcast') return;
      const failedIndex = state.findIndex((item) => item.status === 'bad');
      if (failedIndex === -1) return;
      for (let i = failedIndex; i < state.length; i++) {
        state[i].status = 'ok';
        state[i].label = 'sukses';
        if (i === state.length - 1) state[i].hash = '0x2d81...c04e';
      }
      render();
      if (resume) resume.disabled = true;
      setStatus(
        status,
        'Resume menyelesaikan langkah 2 dan 3 tanpa mengulang deploy atau simulasi.',
        'is-good',
      );
      if (output)
        output.textContent =
          '$ forge script ... --broadcast --resume\n[skip] deploy MiniVault sudah tercatat\n[ok] deposit 1 ETH\n[ok] transferOwnership\n\nBroadcast complete.';
    });
  }

  mode.addEventListener('change', resetAll);
  failSelect.addEventListener('change', resetAll);
  if (reset) reset.addEventListener('click', resetAll);
  resetAll();
}
