import { $ } from '../../lib/dom';
import { parseWei } from './units';

export function initUnitLab() {
  const input = $('#unit-eth');
  const type = $('#unit-type');
  if (!input || !type) return;

  const weiEl = $('#unit-wei');
  const gweiEl = $('#unit-gwei');
  const hexEl = $('#unit-hex');
  const rangeEl = $('#unit-range');
  const status = $('#unit-status');

  const group = (big) => big.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  const render = () => {
    const bits = Number(type.value);
    const max = (1n << BigInt(bits)) - 1n;
    rangeEl.textContent = '0 sampai ' + group(max) + ' (2^' + bits + ' - 1)';

    const wei = parseWei(input.value);
    if (wei === null) {
      weiEl.textContent = '-';
      gweiEl.textContent = '-';
      hexEl.textContent = '-';
      status.textContent = 'Masukkan angka desimal dengan maksimal 18 angka di belakang koma.';
      status.className = 'is-bad';
      return;
    }

    const gweiWhole = wei / 10n ** 9n;
    const gweiFraction = (wei % 10n ** 9n).toString().padStart(9, '0').replace(/0+$/, '');
    weiEl.textContent = group(wei);
    gweiEl.textContent = group(gweiWhole) + (gweiFraction ? ',' + gweiFraction : '');
    hexEl.textContent = '0x' + wei.toString(16);

    if (wei <= max) {
      status.textContent = 'Muat di uint' + bits + '. Nilai ini bisa disimpan tanpa terpotong.';
      status.className = 'is-good';
    } else {
      status.textContent =
        wei > (1n << 256n) - 1n
          ? 'Jumlah wei melebihi batas uint256. Kurangi nilai ETH.'
          : 'Tidak muat di uint' +
            bits +
            '. Konversi eksplisit dari variabel uint256 menyisakan ' +
            group(wei & max) +
            ' wei.';
      status.className = 'is-bad';
    }
  };

  input.addEventListener('input', render);
  type.addEventListener('change', render);
  render();
}
