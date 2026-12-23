import { $ } from '../../lib/dom';

export function initSafeIntegerLab() {
  const input = $('#safe-input');
  const numberOut = $('#safe-number');
  const bigOut = $('#safe-bigint');
  const checkOut = $('#safe-check');
  const diffOut = $('#safe-diff');
  const status = $('#safe-status');
  if (!input || !numberOut || !bigOut) return;

  const render = () => {
    const text = input.value.trim();
    try {
      if (!/^-?\d+$/.test(text)) throw new Error('Masukkan bilangan bulat, tanpa titik desimal.');
      if (text.length > 100) throw new Error('Gunakan paling banyak 100 karakter di lab ini.');
      const big = BigInt(text);
      const asNumber = Number(big);
      const exactText = big.toString();
      const numberText = String(asNumber);
      const safe = Number.isSafeInteger(asNumber) && numberText === exactText;
      const diff = BigInt(asNumber) - big;
      const absoluteDiff = diff < 0n ? -diff : diff;
      const direction = diff < 0n ? 'lebih kecil' : 'lebih besar';

      numberOut.textContent = numberText;
      bigOut.textContent = (big + 1n).toString();
      if (checkOut) {
        checkOut.textContent = safe ? 'aman' : 'tidak aman';
        const cell = checkOut.closest('.safe-cell');
        if (cell) cell.classList.toggle('is-bad', !safe);
      }
      if (diffOut) {
        diffOut.textContent = diff === 0n ? '0' : absoluteDiff.toString() + ' (' + direction + ')';
      }
      if (status) {
        status.className = 'status ' + (safe ? 'is-good' : 'is-bad');
        status.textContent = safe
          ? 'Nilai ini ada dalam rentang bilangan bulat aman Number.'
          : diff === 0n
            ? 'Nilai ini tepat, tetapi di luar rentang aman. Coba ubah satu digit terakhir.'
            : 'Hasil pembulatan Number ' + direction + ' ' + absoluteDiff.toString() + ' dari angka asli.';
      }
    } catch (error) {
      numberOut.textContent = '-';
      bigOut.textContent = '-';
      if (checkOut) {
        checkOut.textContent = '-';
        checkOut.closest('.safe-cell')?.classList.remove('is-bad');
      }
      if (diffOut) diffOut.textContent = '-';
      if (status) {
        status.className = 'status is-bad';
        status.textContent = error.message;
      }
    }
  };

  input.addEventListener('input', render);
  render();
}
