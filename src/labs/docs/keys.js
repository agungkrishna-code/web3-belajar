import { $ } from '../../lib/dom';
import { SHA256 } from './sha256.js';

const demoCrypto = {
  pair: null,
  signature: null,
  onKeyChange: null,
};

export function initKeyLab() {
  const generate = $('#key-generate');
  const clear = $('#key-clear');
  const status = $('#key-status');
  const output = $('#key-output');
  const publicEl = $('#key-public');
  const fingerprintEl = $('#key-fingerprint');
  const privateToggle = $('#key-private-toggle');
  const privateEl = $('#key-private');
  if (!generate || !status || !output) return;

  const setStatus = (message, kind) => {
    status.textContent = message;
    status.className = 'status' + (kind ? ' ' + kind : '');
  };

  generate.addEventListener('click', async () => {
    if (!window.crypto?.subtle) {
      setStatus(
        'Web Crypto API tidak tersedia di browser ini. Coba browser modern lain atau akses lewat https.',
        'is-bad',
      );
      return;
    }

    generate.disabled = true;
    if (clear) clear.disabled = true;
    setStatus('Membuat pasangan kunci di memori tab ini...', 'is-wait');

    try {
      const pair = await window.crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, [
        'sign',
        'verify',
      ]);
      const publicJwk = await window.crypto.subtle.exportKey('jwk', pair.publicKey);
      const privateJwk = await window.crypto.subtle.exportKey('jwk', pair.privateKey);

      demoCrypto.pair = pair;
      demoCrypto.signature = null;

      if (publicEl) {
        publicEl.textContent =
          'Public key (P-256):\ncurve: ' + publicJwk.crv + '\nx: ' + publicJwk.x + '\ny: ' + publicJwk.y;
      }

      if (fingerprintEl) {
        const digest = SHA256(JSON.stringify(publicJwk));
        const grouped = digest.match(/.{1,4}/g).join(' ');
        fingerprintEl.textContent = 'Fingerprint SHA-256(public key):\n' + grouped;
      }

      if (privateEl) {
        privateEl.textContent =
          'd (private key demo, base64url):\n' +
          privateJwk.d +
          '\n\nHanya untuk latihan. Jangan pernah memakai kunci ini untuk dana.';
        privateEl.hidden = true;
      }

      if (privateToggle) {
        privateToggle.setAttribute('aria-expanded', 'false');
        privateToggle.textContent = 'Tampilkan private key demo';
      }

      output.hidden = false;

      if (typeof demoCrypto.onKeyChange === 'function') demoCrypto.onKeyChange();
      setStatus(
        'Pasangan kunci dibuat. Public key aman dibagikan, private key tidak. Kunci ini hanya hidup di memori tab.',
        'is-good',
      );
    } catch (error) {
      setStatus('Gagal membuat kunci: ' + (error.message || error), 'is-bad');
    } finally {
      generate.disabled = false;
      if (clear) clear.disabled = false;
    }
  });

  if (clear) {
    clear.addEventListener('click', () => {
      demoCrypto.pair = null;
      demoCrypto.signature = null;
      output.hidden = true;
      if (publicEl) publicEl.textContent = '';
      if (fingerprintEl) fingerprintEl.textContent = '';
      if (privateEl) {
        privateEl.hidden = true;
        privateEl.textContent = '';
      }
      if (privateToggle) {
        privateToggle.setAttribute('aria-expanded', 'false');
        privateToggle.textContent = 'Tampilkan private key demo';
      }
      if (typeof demoCrypto.onKeyChange === 'function') demoCrypto.onKeyChange();
      setStatus(
        'Kunci dan tanda tangan dihapus dari lab. Buat pasangan baru untuk mengulang latihan.',
        'is-wait',
      );
    });
  }

  if (privateToggle && privateEl) {
    privateToggle.addEventListener('click', () => {
      const show = privateEl.hidden;
      privateEl.hidden = !show;
      privateToggle.setAttribute('aria-expanded', show ? 'true' : 'false');
      privateToggle.textContent = show ? 'Sembunyikan private key demo' : 'Tampilkan private key demo';
    });
  }
}

export function initSignatureLab() {
  const signButton = $('#sig-sign');
  const verifyButton = $('#sig-verify');
  const tamperButton = $('#sig-tamper');
  const message = $('#sig-message');
  const status = $('#sig-status');
  const output = $('#sig-output');
  const verifyOutput = $('#sig-verify-output');
  if (!signButton || !message || !status) return;

  const setStatus = (text, kind) => {
    status.textContent = text;
    status.className = 'status' + (kind ? ' ' + kind : '');
  };

  const bytesToBase64 = (bytes) => {
    let binary = '';
    bytes.forEach((byte) => {
      binary += String.fromCharCode(byte);
    });
    return btoa(binary);
  };

  const reset = () => {
    demoCrypto.signature = null;
    output.textContent = '';
    verifyOutput.textContent = '';
  };

  demoCrypto.onKeyChange = () => {
    reset();
    if (demoCrypto.pair) {
      setStatus('Kunci demo baru siap. Tandatangani pesan untuk memulai.', 'is-wait');
    } else {
      setStatus('Belum ada kunci. Buat kunci di Lab 02.', 'is-bad');
    }
  };

  signButton.addEventListener('click', async () => {
    if (!demoCrypto.pair) {
      status.innerHTML = 'Belum ada kunci. Buat dulu di <a href="#lab-kunci">Lab 02</a>.';
      status.className = 'status is-bad';
      return;
    }

    const pair = demoCrypto.pair;
    const text = message.value;
    signButton.disabled = true;
    reset();
    try {
      setStatus('Menandatangani pesan...', 'is-wait');
      const data = new TextEncoder().encode(text);
      const signature = await window.crypto.subtle.sign(
        { name: 'ECDSA', hash: 'SHA-256' },
        pair.privateKey,
        data,
      );

      if (pair !== demoCrypto.pair || text !== message.value) return;
      demoCrypto.signature = signature;

      output.textContent =
        'Signature (base64):\n' +
        bytesToBase64(new Uint8Array(signature)) +
        '\n\nDibuat dengan private key demo. Private key tidak ditampilkan di sini.';
      verifyOutput.textContent = '';
      setStatus(
        'Pesan ditandatangani. Sekarang coba verifikasi, lalu ubah pesan dan verifikasi lagi.',
        'is-good',
      );
    } catch (error) {
      if (pair === demoCrypto.pair) setStatus('Gagal menandatangani: ' + (error.message || error), 'is-bad');
    } finally {
      signButton.disabled = false;
    }
  });

  verifyButton.addEventListener('click', async () => {
    if (!demoCrypto.pair) {
      status.innerHTML = 'Belum ada kunci. Buat dulu di <a href="#lab-kunci">Lab 02</a>.';
      status.className = 'status is-bad';
      return;
    }
    if (!demoCrypto.signature) {
      setStatus('Belum ada signature. Tekan Tandatangani pesan dulu.', 'is-bad');
      return;
    }

    const signature = demoCrypto.signature;
    const text = message.value;
    try {
      const data = new TextEncoder().encode(text);
      const valid = await window.crypto.subtle.verify(
        { name: 'ECDSA', hash: 'SHA-256' },
        demoCrypto.pair.publicKey,
        signature,
        data,
      );

      if (signature !== demoCrypto.signature || text !== message.value) return;
      if (valid) {
        verifyOutput.textContent =
          'Verifikasi berhasil: signature cocok dengan pesan saat ini dan public key demo.';
        setStatus('Signature valid.', 'is-good');
      } else {
        verifyOutput.textContent =
          'Verifikasi gagal. Pesan sudah berubah sejak ditandatangani, atau signature dibuat oleh kunci lain.';
        setStatus('Signature tidak valid untuk pesan ini.', 'is-bad');
      }
    } catch (error) {
      if (signature === demoCrypto.signature)
        setStatus('Gagal memverifikasi: ' + (error.message || error), 'is-bad');
    }
  });

  const messageChanged = () => {
    verifyOutput.textContent = '';
    if (!demoCrypto.pair) return;
    setStatus(
      demoCrypto.signature
        ? 'Pesan diubah. Verifikasi ulang dengan tanda tangan sebelumnya.'
        : 'Tandatangani pesan baru sebelum memeriksanya.',
      'is-wait',
    );
  };
  message.addEventListener('input', messageChanged);

  if (tamperButton) {
    tamperButton.addEventListener('click', () => {
      message.value = message.value + ' [diubah]';
      message.focus();
      messageChanged();
    });
  }

  if (!demoCrypto.pair) {
    setStatus('Belum ada kunci. Buat dulu di Lab 02, lalu kembali ke sini.', 'is-bad');
  }
}
