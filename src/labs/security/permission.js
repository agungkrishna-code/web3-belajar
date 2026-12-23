import { $, $$ } from '../../lib/dom';
import { amount, fmt, resetInputs, status, text, validNumbers } from './inputs.js';

export function initPermission() {
  const root = $('#lab-signature');
  if (!root) return;
  const checks = $$('input[type="checkbox"]', root);
  const clear = () => {
    for (const box of checks) {
      box.checked = false;
      box.disabled = true;
    }
    for (const el of $$('[aria-invalid]', root)) el.removeAttribute('aria-invalid');
    text('sig-hash', 'Ringkasan belum dibuat.');
    status('sig-status', 'Buat ringkasan untuk memulai pemeriksaan.');
  };
  root.addEventListener('input', (event) => {
    if (event.target.type === 'checkbox')
      status('sig-status', 'Tekan Cocokkan izin setelah memeriksa semua bagian.');
    else clear();
  });
  $('#sig-sign').addEventListener('click', () => {
    clear();
    if (!validNumbers(root, 'sig-status')) return;
    text(
      'sig-hash',
      [
        `Token A, jaringan ${$('#sig-chain').selectedOptions[0].textContent} (${$('#sig-chain').value})`,
        `${$('#sig-owner').value} memberi izin kepada ${$('#sig-spender').value}`,
        `Batas: ${fmt(amount('sig-value'))} unit, nonce: ${amount('sig-nonce')}`,
        `Tenggat: ${amount('sig-deadline')} detik Unix`,
      ].join('\n'),
    );
    for (const box of checks) box.disabled = false;
    status('sig-status', 'Bandingkan dengan rencana, lalu tandai setiap bagian yang sudah diperiksa.');
  });
  $('#sig-use').addEventListener('click', () => {
    if (checks[0].disabled) return status('sig-status', 'Buat ringkasan terlebih dahulu.', false);
    if (!checks.every((box) => box.checked))
      return status('sig-status', 'Periksa dan tandai semua bagian ringkasan.', false);
    const errors = [];
    if ($('#sig-owner').value !== 'Akun A') errors.push('pemilik');
    if ($('#sig-spender').value !== 'Router A') errors.push('penerima izin');
    if (amount('sig-value') > 25) errors.push('jumlah');
    if (amount('sig-nonce') !== 0) errors.push('nonce');
    if ($('#sig-chain').value !== '11155111') errors.push('jaringan');
    if (amount('sig-deadline') < 1000 || amount('sig-deadline') > 1200) errors.push('tenggat');
    status(
      'sig-status',
      errors.length
        ? `Tolak permintaan. Bagian yang berbeda dari rencana: ${errors.join(', ')}.`
        : 'Permintaan sesuai rencana simulasi. Lab tidak memberikan izin apa pun.',
      !errors.length,
    );
  });
  $('#sig-reset').addEventListener('click', () => {
    resetInputs(root);
    clear();
  });
  clear();
}
