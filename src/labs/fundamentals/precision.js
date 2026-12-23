import { $ } from '../../lib/dom';
import { formatUnits, parseUnits } from './units.ts';

export function initPrecisionHero() {
  const a = $('#prec-a');
  const b = $('#prec-b');
  const numberOut = $('#prec-number');
  const bigOut = $('#prec-bigint');
  const verdict = $('#prec-verdict');
  if (!a || !b || !numberOut || !bigOut || !verdict) return;

  const render = () => {
    try {
      const left = parseUnits(a.value, 18);
      const right = parseUnits(b.value, 18);
      const exact = left + right;
      const numberSum = Number(a.value.replace(',', '.')) + Number(b.value.replace(',', '.'));
      const exactText = formatUnits(exact, 18);

      numberOut.textContent = String(numberSum);
      const same =
        numberSum.toLocaleString('en-US', {
          useGrouping: false,
          maximumFractionDigits: 18,
        }) === exactText;
      verdict.textContent = same
        ? 'Tampilan kedua hasil sama hingga 18 desimal. Coba jumlahkan 0,1 dan 0,2 ETH.'
        : 'Hasil Number berbeda karena pembulatan. BigInt menjumlahkan wei sebagai bilangan bulat.';
      verdict.className = 'precision-verdict' + (same ? '' : ' precision-gap');
      bigOut.innerHTML =
        exact.toString() + ' wei' + '<span class="precision-gap"> = ' + exactText + ' ETH</span>';
    } catch (error) {
      numberOut.textContent = 'input tidak valid';
      bigOut.textContent = '-';
      verdict.textContent = error.message;
      verdict.className = 'precision-verdict';
    }
  };

  a.addEventListener('input', render);
  b.addEventListener('input', render);
  render();
}
