import { $ } from '../../lib/dom';
import { appendLog, resetLog } from '../shared/log';
import { setStatus } from '../shared/status';

export function initRemix() {
  const env = $('#remix-env');
  if (!env) return;

  const account = $('#remix-account');
  const deploy = $('#remix-deploy');
  const reset = $('#remix-reset');
  const inc = $('#remix-inc');
  const contract = $('#remix-contract');
  const count = $('#remix-count');
  const ownerLabel = $('#remix-owner');
  const chainLabel = $('#remix-chain');
  const status = $('#remix-status');
  const log = $('#remix-log');

  let deployed = false;
  let countValue = 0;
  let ownerAccount = '';

  const accountName = () => account.options[account.selectedIndex].text;

  const render = () => {
    if (contract) contract.hidden = !deployed;
    if (count) count.textContent = String(countValue);
    if (ownerLabel) ownerLabel.textContent = deployed ? 'owner: ' + ownerAccount : 'owner';
  };

  const resetVm = (message) => {
    deployed = false;
    countValue = 0;
    ownerAccount = '';
    render();
    resetLog(log, 'Belum ada transaksi.');
    setStatus(status, message || 'VM direset. Deploy ulang untuk mulai.', '');
  };

  env.addEventListener('change', () => {
    const isBrowser = env.value === 'browser';
    if (deploy) deploy.disabled = isBrowser;
    if (chainLabel) {
      chainLabel.textContent = isBrowser
        ? 'browser extension / wallet tidak tersedia di lab'
        : 'Remix VM / akun uji';
    }
    resetVm(
      isBrowser
        ? 'Environment Browser Extension butuh wallet. Lab ini tidak memilikinya, jadi deploy ditahan.'
        : 'Remix VM siap. Pilih akun lalu deploy.',
    );
  });

  if (deploy) {
    deploy.addEventListener('click', () => {
      if (env.value === 'browser') {
        setStatus(
          status,
          'Tidak ada wallet di lab ini. Ganti ke Remix VM atau hubungkan wallet sungguhan di Remix.',
          'is-bad',
        );
        return;
      }
      deployed = true;
      countValue = 0;
      ownerAccount = accountName();
      render();
      appendLog(log, 'ok', 'Deploy Counter dari ' + ownerAccount + ' (0x5FbD...0Aa3)');
      setStatus(
        status,
        'Counter ter-deploy di Remix VM. Panggil increment() dari akun yang sama.',
        'is-good',
      );
    });
  }

  if (inc) {
    inc.addEventListener('click', () => {
      if (!deployed) {
        setStatus(status, 'Deploy kontrak dulu.', 'is-bad');
        return;
      }
      if (accountName() !== ownerAccount) {
        appendLog(log, 'bad', 'increment() dari ' + accountName() + ' revert: BukanOwner');
        setStatus(
          status,
          'Hanya pemilik yang boleh memanggil increment(). Nilai count tetap ' + countValue + '.',
          'is-bad',
        );
        return;
      }
      countValue += 1;
      render();
      appendLog(log, 'ok', 'increment() dari ' + ownerAccount + ' -> count = ' + countValue);
      setStatus(status, 'count sekarang ' + countValue + '. Setiap klik adalah satu transaksi.', 'is-good');
    });
  }

  if (reset) reset.addEventListener('click', () => resetVm('VM direset. count kembali ke 0.'));
  resetVm('Pilih akun lalu deploy Counter di Remix VM.');
}
