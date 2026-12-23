import { $ } from '../../lib/dom';
import { wait } from '../shared/motion';

export function initConfirmLab() {
  const outcome = $('#conf-outcome');
  const speed = $('#conf-speed');
  const track = $('#conf-track');
  const run = $('#conf-run');
  const reset = $('#conf-reset');
  const status = $('#conf-status');
  const hashEl = $('#conf-hash');
  const blockEl = $('#conf-block');
  const stateEl = $('#conf-state');
  const countEl = $('#conf-count');
  if (!outcome || !track || !run) return;

  let token = 0;

  const setStep = (name, state, label) => {
    const el = $('[data-conf-step="' + name + '"]', track);
    if (!el) return;
    el.classList.remove('is-ok', 'is-bad', 'is-wait');
    if (state) el.classList.add(state);
    const text = $('span:last-child', el);
    if (text && label) text.textContent = label;
  };

  const resetSteps = () => {
    ['sign', 'pending', 'mined', 'receipt', 'confirm', 'final'].forEach((name) => {
      const el = $('[data-conf-step="' + name + '"]', track);
      if (el) {
        el.classList.remove('is-ok', 'is-bad', 'is-wait');
        const text = $('span:last-child', el);
        if (text)
          text.textContent = {
            sign: 'Tanda tangan',
            pending: 'Pending',
            mined: 'Mined',
            receipt: 'Receipt',
            confirm: 'Konfirmasi',
            final: 'Final',
          }[name];
      }
    });
    if (hashEl) hashEl.textContent = 'belum ada';
    if (blockEl) blockEl.textContent = 'belum ada';
    if (stateEl) stateEl.textContent = 'idle';
    if (countEl) countEl.textContent = '0';
  };

  const fakeHash = () => {
    const arr = new Uint8Array(32);
    if (window.crypto?.getRandomValues) window.crypto.getRandomValues(arr);
    else for (let i = 0; i < arr.length; i += 1) arr[i] = Math.floor(Math.random() * 256);
    return (
      '0x' +
      Array.from(arr)
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('')
    );
  };

  const stepWait = () => (speed && speed.value === 'fast' ? 180 : 620);

  run.addEventListener('click', async () => {
    if (run.disabled) return;
    token += 1;
    const current = token;
    resetSteps();
    run.disabled = true;
    const type = outcome.value;
    const txHash = fakeHash();
    const blockNumber = 7842100 + Math.floor(Math.random() * 1000);

    setStep('sign', 'is-wait', 'Menunggu wallet');
    if (status) {
      status.textContent = 'Menunggu persetujuan di wallet...';
      status.className = 'status is-wait';
    }
    await wait(stepWait());
    if (current !== token) return;

    if (type === 'reject') {
      setStep('sign', 'is-bad', 'Ditolak');
      if (hashEl) hashEl.textContent = 'tidak ada';
      if (stateEl) stateEl.textContent = 'ditolak';
      if (status) {
        status.textContent = 'Wallet menolak. Tidak ada transaksi, tidak ada hash, dan tidak ada gas.';
        status.className = 'status is-bad';
      }
      run.disabled = false;
      return;
    }

    setStep('sign', 'is-ok', 'Ditandatangani');
    if (hashEl) hashEl.textContent = txHash;
    if (stateEl) stateEl.textContent = 'pending';
    if (status) {
      status.textContent = 'Transaksi terkirim. Hash ada, tetapi belum tentu masuk blok.';
      status.className = 'status is-wait';
    }

    setStep('pending', 'is-wait', 'Di mempool');
    await wait(stepWait());
    if (current !== token) return;

    if (type === 'drop') {
      setStep('pending', 'is-bad', 'Hilang');
      if (stateEl) stateEl.textContent = 'dropped';
      if (status) {
        status.textContent =
          'Node ini tidak lagi melihat transaksi. Simpan hash dan periksa nonce serta RPC lain sebelum mengulang.';
        status.className = 'status is-bad';
      }
      run.disabled = false;
      return;
    }

    setStep('pending', 'is-ok', 'Masuk antrean');
    setStep('mined', 'is-wait', 'Menunggu blok');
    await wait(stepWait());
    if (current !== token) return;

    if (type === 'replace') {
      setStep('mined', 'is-bad', 'Diganti');
      if (stateEl) stateEl.textContent = 'replaced';
      if (status) {
        status.textContent =
          'Hash awal diganti transaksi dari akun yang sama dengan nonce yang sama. Periksa tujuan dan receipt hash pengganti (simulasi): ' +
          fakeHash();
        status.className = 'status is-bad';
      }
      run.disabled = false;
      return;
    }

    if (blockEl) blockEl.textContent = String(blockNumber);
    setStep('mined', 'is-ok', 'Mined');
    setStep('receipt', 'is-wait', 'Membaca receipt');
    await wait(stepWait());
    if (current !== token) return;

    if (type === 'revert') {
      setStep('receipt', 'is-bad', 'Revert');
      if (stateEl) stateEl.textContent = 'reverted';
      if (countEl) countEl.textContent = '1';
      if (status) {
        status.textContent = 'Transaksi masuk blok tetapi revert. Gas tetap dibayar; state tidak berubah.';
        status.className = 'status is-bad';
      }
      run.disabled = false;
      return;
    }

    setStep('receipt', 'is-ok', 'Status 1');
    setStep('confirm', 'is-wait', 'Menambah konfirmasi');
    if (countEl) countEl.textContent = '1';
    if (stateEl) stateEl.textContent = 'mined';
    await wait(stepWait());
    if (current !== token) return;

    setStep('confirm', 'is-ok', '2 konfirmasi');
    if (countEl) countEl.textContent = '2';
    setStep('final', 'is-wait', 'Menunggu finality');
    await wait(stepWait());
    if (current !== token) return;

    setStep('final', 'is-ok', 'Final');
    if (countEl) countEl.textContent = '2+';
    if (stateEl) stateEl.textContent = 'final';
    if (status) {
      status.textContent =
        'Blok transaksi sudah final dalam simulasi. Dua konfirmasi saja belum membuktikan finality.';
      status.className = 'status is-good';
    }
    run.disabled = false;
  });

  if (reset) {
    reset.addEventListener('click', () => {
      token += 1;
      resetSteps();
      run.disabled = false;
      if (status) {
        status.textContent = 'Belum ada transaksi.';
        status.className = 'status';
      }
      outcome.value = 'success';
      speed.value = 'normal';
    });
  }

  resetSteps();
}
