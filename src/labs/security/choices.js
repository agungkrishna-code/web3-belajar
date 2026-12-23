import { $, $$ } from '../../lib/dom';
import { status } from './inputs.js';

function choices(prefix, selector, hint, success) {
  const rows = $$(selector);
  if (!rows.length) return;
  const triage = prefix === 'triage';
  const clear = () => {
    for (const row of rows) {
      row.classList.remove('answer-ok', 'answer-bad', 'is-ok', 'is-bad');
      $('select', row).removeAttribute('aria-invalid');
    }
    status(`${prefix}-status`, 'Pilih jawaban untuk setiap baris, lalu periksa.');
  };
  for (const row of rows) $('select', row).addEventListener('change', clear);
  $(`#${prefix}-check`).addEventListener('click', () => {
    const missing = [];
    const wrong = [];
    rows.forEach((row, index) => {
      const select = $('select', row);
      const ok = select.value === row.dataset.answer;
      row.classList.toggle(triage ? 'answer-ok' : 'is-ok', ok);
      row.classList.toggle(triage ? 'answer-bad' : 'is-bad', !ok && !!select.value);
      select.setAttribute('aria-invalid', String(!ok));
      if (!ok) (select.value ? wrong : missing).push(index + 1);
    });
    const messages = [];
    if (missing.length) messages.push(`Belum diisi: baris ${missing.join(', ')}.`);
    if (wrong.length) messages.push(`Periksa lagi baris ${wrong.join(', ')}. ${hint}`);
    status(`${prefix}-status`, messages.join(' ') || success, !messages.length);
  });
  $(`#${prefix}-reset`).addEventListener('click', () => {
    for (const row of rows) $('select', row).selectedIndex = 0;
    clear();
  });
}

export function initChoices() {
  choices(
    'surface',
    '[data-surface]',
    'Bedakan membaca data, menambah kewajiban, dan mengatur akses atau mengirim ETH.',
    'Tepat. Penarikan, jeda, dan pembukaan akses mendapat prioritas tinggi.',
  );
  choices(
    'akses',
    '[data-access]',
    'Pemilik mengatur jeda. Setiap akun hanya berhak menarik saldonya sendiri.',
    'Tepat. Pemilik mengatur kedua fungsi jeda. Tidak ada fungsi untuk menarik donasi.',
  );
  choices(
    'triage',
    '[data-triage-item]',
    'Cocokkan tujuan utama kontrol dengan tabel OWASP edisi 2026.',
    'Tepat. Lengkapi setiap persyaratan dengan hasil uji untuk revisi yang ditinjau.',
  );
  choices(
    'insiden',
    '[data-incident]',
    'Utamakan jeda yang disetujui, bukti, dan komunikasi fakta. Hindari dugaan serta perubahan tanpa uji.',
    'Tepat. Simpan bukti dan umumkan dampak sekarang. Susun laporan akhir setelah keadaan stabil.',
  );
}
