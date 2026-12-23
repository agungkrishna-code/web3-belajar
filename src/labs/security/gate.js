import { $, $$ } from '../../lib/dom';
import { bindRelease } from '../shared/checklist';
import { status } from './inputs.js';

export function initRelease() {
  const root = $('#lab-gate');
  if (!root) return;
  const name = $('#gate-name');
  const commit = $('#gate-commit');
  const boxes = $$('input[type="checkbox"]', root);
  const report = $('#gate-report');
  bindRelease({
    key: 'benteng.gate.v2',
    name,
    field: 'commit',
    detail: commit,
    boxes,
    reset: $('#gate-reset'),
    status: $('#gate-status'),
    onChange(reason) {
      report.textContent = 'Belum ada laporan.';
      report.classList.remove('is-ready', 'is-blocked');
      commit.removeAttribute('aria-invalid');
      name.removeAttribute('aria-invalid');
      status(
        'gate-status',
        reason === 'reset'
          ? 'Isian latihan dikosongkan.'
          : reason === 'revision'
            ? 'Revisi berubah. Centang dikosongkan. Periksa bukti untuk revisi baru.'
            : 'Isian berubah. Susun laporan untuk melihat hasil terbaru.',
      );
    },
  });
  $('#gate-run').addEventListener('click', () => {
    const revision = commit.value.trim();
    const valid = /^[a-f0-9]{7,64}$/i.test(revision);
    const named = Boolean(name.value.trim());
    const missing = [];
    if (!named) missing.push('Nama latihan');
    if (!valid) missing.push('ID commit tetap (7 sampai 64 digit heksadesimal)');
    name.setAttribute('aria-invalid', String(!named));
    commit.setAttribute('aria-invalid', String(!valid));
    const lines = [
      `Latihan: ${name.value.trim() || 'belum diisi'}`,
      `Revisi: ${valid ? revision : 'belum valid'}`,
      `Tanggal: ${new Date().toLocaleDateString('id-ID')}`,
      '',
    ];
    for (const box of boxes) {
      const label = $('strong', box.closest('label')).textContent;
      lines.push(`${box.checked ? '[x]' : '[ ]'} ${label}`);
      if (!box.checked) missing.push(label);
    }
    const complete = !missing.length;
    const result = complete
      ? 'Daftar latihan lengkap. Serahkan bukti kepada peninjau.'
      : `Masih kurang ${missing.length} isian. Periksa daftar di laporan.`;
    lines.push('', result);
    if (!complete) lines.push(...missing.map((item) => `- ${item}`));
    lines.push('', 'Penilaian mandiri. Bukti belum diverifikasi. Hanya untuk latihan lokal.');
    report.textContent = lines.join('\n');
    report.classList.toggle('is-ready', complete);
    report.classList.toggle('is-blocked', !complete);
    status('gate-status', result, complete);
  });
}
