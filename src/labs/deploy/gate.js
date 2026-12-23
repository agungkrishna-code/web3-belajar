import { $, $$ } from '../../lib/dom';
import { bindRelease } from '../shared/checklist';

export function initGateLab() {
  const run = $('#gate-run');
  const reset = $('#gate-reset');
  const report = $('#gate-report');
  const status = $('#gate-status');
  const name = $('#gate-name');
  const address = $('#gate-address');
  if (!run || !reset || !report || !status || !name || !address) return;
  const boxes = $$('#lab-gate input[type="checkbox"]');
  const placeholder = report.textContent;

  const build = () => {
    const validAddress = /^0x(?!0{40}$)[a-fA-F0-9]{40}$/.test(address.value.trim());
    const checked = boxes.filter((box) => box.checked);
    const blockers = boxes
      .filter((box) => !box.checked)
      .map((box) => $('strong', box.closest('label')).textContent);
    if (!name.value.trim()) blockers.push('nama rilis belum diisi');
    if (!validAddress) blockers.push('alamat kontrak belum valid');

    const ready = blockers.length === 0;
    const lines = [
      'LAPORAN RILIS TESTNET',
      'Nama       : ' + (name.value.trim() || 'belum diisi'),
      'Kontrak    : ' + (validAddress ? address.value.trim() : 'belum valid'),
      'Dibuat     : ' + new Date().toLocaleString('id-ID'),
      'Checklist  : ' + checked.length + ' dari ' + boxes.length + ' butir',
      '',
    ];

    if (ready) {
      lines.push('Status     : checklist lokal lengkap, bukti perlu diperiksa');
      lines.push('');
      lines.push('Bukti yang harus dilampirkan:');
      lines.push('- alamat kontrak dan chain ID 11155111');
      lines.push('- hash transaksi deploy dan receipt');
      lines.push('- tautan verifikasi Etherscan atau Sourcify');
      lines.push('- URL frontend dan commit rilis');
      lines.push('- catatan smoke test baca, tulis, event, dan error');
      lines.push('- pemantauan blok, perubahan owner dan status pause');
    } else {
      lines.push('Status     : BELUM SIAP');
      lines.push('');
      lines.push('Blocker:');
      blockers.forEach((item) => lines.push('- ' + item));
      lines.push('');
      lines.push('Jangan menyebut rilis selesai sebelum semua blocker punya bukti.');
    }

    report.textContent = lines.join('\n');
    report.classList.toggle('is-ready', ready);
    report.classList.toggle('is-blocked', !ready);
    status.textContent = ready
      ? 'Gate lulus. Simpan laporan ini bersama manifest deploy.'
      : 'Gate belum lulus. Masih ada ' + blockers.length + ' blocker.';
    status.className = 'status ' + (ready ? 'is-good' : 'is-bad');
  };

  run.addEventListener('click', build);

  bindRelease({
    key: 'dermaga.gate.v1',
    name,
    field: 'address',
    detail: address,
    boxes,
    reset,
    status,
    onChange(reason) {
      if (reason === 'edit' && report.matches('.is-ready, .is-blocked')) return build();
      report.textContent = placeholder;
      report.classList.remove('is-ready', 'is-blocked');
      status.textContent = 'Belum ada laporan.';
      status.className = 'status';
    },
  });
}
