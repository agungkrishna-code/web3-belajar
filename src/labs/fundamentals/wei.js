import { $, $$ } from '../../lib/dom';
import { formatUnits, groupDigits, parseUnits } from './units.ts';

export function initWeiLab() {
  const input = $('#wei-input');
  const decimals = $('#wei-decimals');
  const direction = $('#wei-dir');
  const weiOut = $('#wei-wei');
  const ethOut = $('#wei-eth');
  const numberOut = $('#wei-number');
  const status = $('#wei-status');
  if (!input || !decimals || !direction || !weiOut || !ethOut || !status) return;

  const samples = $$('[data-wei-sample]');

  const render = () => {
    const dec = Number(decimals.value);
    const raw = input.value.trim();
    const unit = dec === 18 ? ' wei' : ' unit terkecil';
    const asset = dec === 18 ? ' ETH' : ' token';
    weiOut.textContent = '-';
    ethOut.textContent = '-';
    if (numberOut) numberOut.textContent = '-';
    try {
      let wei;
      if (raw.length > 100) throw new Error('Gunakan paling banyak 100 karakter di lab ini.');
      if (direction.value === 'wei2eth') {
        if (!/^\d+$/.test(raw))
          throw new Error('Masukkan unit terkecil sebagai bilangan bulat tanpa pemisah.');
        wei = BigInt(raw);
      } else {
        wei = parseUnits(raw, dec);
      }
      if (wei >= 2n ** 256n) throw new Error('Jumlah melebihi batas uint256.');
      ethOut.textContent = formatUnits(wei, dec) + asset;
      weiOut.textContent = wei.toString() + unit;
      if (numberOut) {
        const asNumber = Number(wei);
        const exactAsNumber = BigInt(asNumber) === wei;
        numberOut.textContent = Number.isSafeInteger(asNumber)
          ? String(asNumber) + ' (masih aman)'
          : String(asNumber) +
            (exactAsNumber ? ' (di luar safe range, jangan dipakai)' : ' (dibulatkan, jangan dipakai)');
      }
      status.className = 'status is-good';
      status.textContent =
        groupDigits(wei.toString()) +
        unit +
        ' sama dengan ' +
        formatUnits(wei, dec).replace('.', ',') +
        asset +
        ' pada ' +
        dec +
        ' desimal.';
    } catch (error) {
      status.className = 'status is-bad';
      status.textContent = error.message;
    }
  };

  input.addEventListener('input', render);
  decimals.addEventListener('change', render);
  direction.addEventListener('change', render);

  samples.forEach((button) => {
    button.addEventListener('click', () => {
      direction.value = 'eth2wei';
      decimals.value = '18';
      input.value = button.dataset.weiSample;
      render();
    });
  });

  render();
}
