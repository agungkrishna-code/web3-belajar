import { $, $$, toast } from '../../lib/dom';
import { calculateGas } from './fees.ts';
import { formatNumber, formatUnits } from './units.ts';

export function initGasLab() {
  const limit = $('#gas-limit');
  const used = $('#gas-used');
  const base = $('#gas-base');
  const priority = $('#gas-priority');
  const cap = $('#gas-max');
  const output = $('#gas-output');
  const status = $('#gas-status');
  if (!limit || !used || !base || !priority || !cap || !output || !status) return;

  const presets = {
    transfer: { limit: 21000, used: 21000, base: 25, priority: 2 },
    token: { limit: 60000, used: 51000, base: 25, priority: 2 },
    swap: { limit: 180000, used: 150000, base: 25, priority: 2 },
  };

  const errors = {
    gas: 'Isi kedua jumlah gas dengan bilangan bulat minimal 21.000. Batas di bawah biaya awal membuat transaksi tidak valid.',
    limit: 'Gas limit melebihi batas 16.777.216 per transaksi pada mainnet setelah Fusaka.',
    price:
      'Isi harga dalam gwei tanpa pangkat, maksimal 9 angka desimal. Base fee harus positif. Batas tip dan max fee tidak boleh negatif.',
    tip: 'Max fee harus setidaknya sebesar batas tip. Perbaiki batas sebelum mengirim.',
  };

  const update = () => {
    const result = calculateGas({
      limit: limit.value,
      used: used.value,
      base: base.value,
      priority: priority.value,
      cap: cap.value,
    });
    if (result.state === 'invalid') {
      output.textContent = '';
      status.className = 'status is-bad';
      status.textContent = errors[result.reason];
      return;
    }

    output.textContent = 'Biaya maksimum: ' + formatUnits(result.maxCost, 18) + ' ETH';
    if (result.state === 'pending') {
      status.className = 'status is-wait';
      status.textContent =
        'Max fee di bawah base fee. Transaksi belum bisa masuk blok ini. Belum ada biaya eksekusi.';
      return;
    }

    const { tip, price, gasUsed, cost, difference, outOfGas, tipLimited } = result;
    output.textContent +=
      '\nTip efektif: ' +
      formatUnits(tip, 9) +
      ' gwei per gas' +
      '\nHarga efektif: ' +
      formatUnits(price, 9) +
      ' gwei per gas' +
      '\nGas terpakai: ' +
      formatNumber(gasUsed) +
      '\nBiaya eksekusi: ' +
      formatUnits(cost, 18) +
      ' ETH' +
      '\nSelisih dari batas: ' +
      formatUnits(difference, 18) +
      ' ETH';
    status.className = outOfGas ? 'status is-bad' : 'status is-good';
    status.textContent = outOfGas
      ? 'Simulasi gagal karena kehabisan gas saat eksekusi. Seluruh gas limit dibayar dengan harga efektif.'
      : tipLimited
        ? 'Max fee membatasi tip. Biaya dasar tetap dibayar penuh.'
        : 'Batas gas cukup untuk contoh ini. Selisih dari batas biaya tidak ditagihkan.';
  };

  [limit, used, base, priority, cap].forEach((input) => {
    input.addEventListener('input', update);
  });

  $$('[data-gas-preset]').forEach((button) => {
    button.addEventListener('click', () => {
      const preset = presets[button.dataset.gasPreset];
      if (!preset) return;
      limit.value = preset.limit;
      used.value = preset.used;
      base.value = preset.base;
      priority.value = preset.priority;
      cap.value = cap.defaultValue;
      update();
      toast('Contoh gas dimuat. Angka ini bukan tarif live.');
    });
  });

  update();
}
