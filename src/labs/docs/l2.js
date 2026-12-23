import { $ } from '../../lib/dom';
import { calculateBatch } from './fees.ts';
import { formatNumber } from './units.ts';

export function initL2Lab() {
  const range = $('#l2-count');
  const countOut = $('#l2-count-out');
  const visual = $('#l2-visual');
  const output = $('#l2-output');
  const status = $('#l2-status');
  if (!range || !visual || !output) return;

  const update = () => {
    const count = Number(range.value) || 0;
    const { batches, fixedCost, lastBatch, average } = calculateBatch(count);
    const dots = Math.min(60, Math.max(1, Math.round(count / 100)));

    if (countOut) countOut.textContent = formatNumber(count);
    visual.innerHTML =
      Array.from({ length: dots }, () => '<span class="l2-dot"></span>').join('') +
      '<div class="l2-batches">' +
      Array.from(
        { length: batches },
        (_, index) => '<span class="l2-batch">batch ' + (index + 1) + '</span>',
      ).join('') +
      '</div>';

    output.textContent =
      formatNumber(count) +
      ' transaksi di L2\n' +
      batches +
      ' batch, masing-masing berbiaya tetap 1.000 gwei dalam simulasi\n' +
      'Isi batch terakhir: ' +
      formatNumber(lastBatch) +
      ' transaksi\n' +
      'Total biaya tetap: ' +
      formatNumber(fixedCost) +
      ' gwei\n' +
      'Rata-rata per transaksi: ' +
      formatNumber(average, 3) +
      ' gwei.';

    if (status) {
      status.textContent =
        'Simulasi hanya membagi biaya tetap. Jumlah batch tidak menentukan jumlah blob. Biaya eksekusi, ukuran data, dan harga blob belum dihitung.';
    }
  };

  range.addEventListener('input', update);
  update();
}
