import { $ } from '../../lib/dom';
import { wait } from '../shared/motion';
import { shortAddress } from './format.ts';
import { setStatus } from '../shared/status';

export function initSignLab(sim) {
  const host = $('#lab-sign');
  if (!host) return;

  const messageInput = $('#sign-message');
  const preview = $('#sign-preview');
  const signBtn = $('#sign-btn');
  const verifyBtn = $('#sign-verify');
  const tamperBtn = $('#sign-tamper');
  const status = $('#sign-status');
  const output = $('#sign-output');
  const signedEl = $('#sign-signed-message');
  const digestEl = $('#sign-digest');
  const sigEl = $('#sign-signature');

  const state = {
    signedMessage: null,
    signature: null,
    digest: null,
    keyPair: null,
    signedAddress: null,
  };

  let lastContext = sim.context;
  let revision = 0;

  const encoder = new TextEncoder();

  function toHex(buffer) {
    return Array.from(new Uint8Array(buffer))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }

  function fromHex(hex) {
    const clean = hex.replace(/^0x/, '');
    const bytes = new Uint8Array(clean.length / 2);
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
    }
    return bytes;
  }

  async function getKey(account) {
    if (account._signKey) return account._signKey;
    if (!window.crypto?.subtle) throw new Error('Web Crypto memerlukan localhost atau HTTPS.');
    account._signKey = await window.crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, [
      'sign',
      'verify',
    ]);
    return account._signKey;
  }

  function updatePreview() {
    preview.textContent = messageInput.value.trim() ? messageInput.value : '(pesan kosong)';
  }

  function render() {
    updatePreview();
    if (lastContext !== sim.context) {
      lastContext = sim.context;
      revision += 1;
      state.signedMessage = null;
      state.signature = null;
      state.digest = null;
      state.signedAddress = null;
      state.keyPair = null;
      output.hidden = true;
      verifyBtn.disabled = true;
      tamperBtn.disabled = true;
      setStatus(
        status,
        sim.account
          ? 'Akun atau jaringan berubah. Tanda tangani pesan baru.'
          : 'Hubungkan wallet dulu untuk menandatangani.',
        '',
      );
    }
    output.style.display = output.hidden ? 'none' : '';
  }

  messageInput.addEventListener('input', () => {
    revision += 1;
    updatePreview();
    if (state.signature) {
      setStatus(status, 'Periksa kembali tanda tangan terhadap teks sekarang.', 'is-wait');
    } else {
      setStatus(status, 'Teks berubah. Tanda tangani untuk memeriksanya.', '');
    }
  });

  signBtn.addEventListener('click', async () => {
    const account = sim.account;
    if (!account) {
      setStatus(status, 'Hubungkan wallet dulu di Lab 04. Signature membutuhkan akun.', 'is-bad');
      return;
    }
    const message = messageInput.value;
    if (!message.trim()) {
      setStatus(status, 'Pesan kosong. Tulis sesuatu yang ingin ditandatangani.', 'is-bad');
      return;
    }

    const ticket = ++revision;
    signBtn.disabled = true;
    setStatus(status, 'Menunggu wallet menandatangani pesan (simulasi)...', 'is-wait');
    await wait(700);

    try {
      const key = await getKey(account);
      const data = encoder.encode(message);
      const digest = await window.crypto.subtle.digest('SHA-256', data);
      const signature = await window.crypto.subtle.sign(
        { name: 'ECDSA', hash: 'SHA-256' },
        key.privateKey,
        data,
      );
      if (ticket !== revision) return;
      state.digest = '0x' + toHex(digest);
      state.signature = '0x' + toHex(signature);
      state.keyPair = key;

      state.signedMessage = message;
      state.signedAddress = account.address;

      signedEl.textContent = message;
      digestEl.textContent = state.digest;
      sigEl.textContent = state.signature;
      output.hidden = false;
      output.style.display = '';
      verifyBtn.disabled = false;
      tamperBtn.disabled = false;
      setStatus(
        status,
        'Signature dibuat. Tidak ada transaksi dan tidak ada gas. Verifikasi untuk memeriksa kecocokan.',
        'is-good',
      );
      sim.mark('sign');
    } catch (error) {
      setStatus(
        status,
        'Signature gagal dibuat: ' + (error instanceof Error ? error.message : String(error)),
        'is-bad',
      );
    } finally {
      signBtn.disabled = false;
    }
  });

  verifyBtn.addEventListener('click', async () => {
    if (!state.signature || !state.signedAddress) {
      setStatus(status, 'Belum ada signature untuk diverifikasi.', 'is-bad');
      return;
    }

    const ticket = ++revision;
    setStatus(status, 'Memverifikasi signature terhadap isi pesan saat ini...', 'is-wait');
    await wait(350);
    if (ticket !== revision) return;

    let valid = false;
    try {
      valid = await window.crypto.subtle.verify(
        { name: 'ECDSA', hash: 'SHA-256' },
        state.keyPair.publicKey,
        fromHex(state.signature),
        encoder.encode(messageInput.value),
      );
    } catch {
      if (ticket === revision) setStatus(status, 'Web Crypto gagal memeriksa tanda tangan.', 'is-bad');
      return;
    }

    if (ticket !== revision) return;
    if (valid) {
      setStatus(
        status,
        'Valid untuk kunci P-256 sementara akun simulasi ' +
          shortAddress(state.signedAddress) +
          '. Tidak ada sesi login.',
        'is-good',
      );
    } else {
      setStatus(
        status,
        'Tidak valid. Isi pesan berubah setelah ditandatangani, jadi signature tidak lagi membuktikan persetujuan atas isi ini.',
        'is-bad',
      );
    }
  });

  tamperBtn.addEventListener('click', () => {
    if (!state.signedMessage) return;
    revision += 1;
    messageInput.value = state.signedMessage + '\nNominal transfer: 1 ETH';
    updatePreview();
    setStatus(
      status,
      'Pesan diubah setelah tanda tangan. Klik verifikasi: signature lama tidak akan valid untuk isi baru.',
      'is-wait',
    );
  });

  sim.on(render);
  render();
}
