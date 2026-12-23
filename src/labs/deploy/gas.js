import { $, $$ } from '../../lib/dom';

export function initGasLab() {
  const limit = $('#gas-limit');
  const base = $('#gas-base');
  const priority = $('#gas-priority');
  const cap = $('#gas-cap');
  const used = $('#gas-used');
  const buffer = $('#gas-buffer');
  const maxFee = $('#gas-maxfee');
  const maxCost = $('#gas-maxcost');
  const effCost = $('#gas-effcost');
  const buffered = $('#gas-buffered');
  const refund = $('#gas-refund');
  const status = $('#gas-status');
  if (!limit || !base || !priority || !cap || !used || !buffer || !maxFee) return;

  const ethFmt = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 12 });
  const numFmt = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 });

  const calculate = () => {
    const gasLimit = Number(limit.value);
    const baseFee = base.valueAsNumber;
    const tip = priority.valueAsNumber;
    const max = cap.valueAsNumber;
    const gasUsed = Number(used.value);
    const factor = Number(buffer.value);

    const problems = [];
    if (!Number.isSafeInteger(gasLimit) || gasLimit < 21000)
      problems.push('gas limit harus bilangan bulat minimal 21.000');
    if (
      [base, priority, cap].some(
        (field) => !field.value || !field.validity.valid || field.valueAsNumber > 1e9,
      )
    ) {
      problems.push('isi setiap harga antara 0 dan 1 miliar gwei dengan kelipatan 0,1');
    }
    if (max < tip) problems.push('batas harga tidak boleh di bawah batas tip');
    if (max < baseFee) problems.push('base fee melebihi batas harga, transaksi belum bisa masuk blok ini');
    if (!Number.isSafeInteger(gasUsed) || gasUsed < 21000)
      problems.push('gas used harus bilangan bulat minimal 21.000');

    const limitBuffered = Math.ceil((gasLimit * Math.round(factor * 10)) / 10);
    if (!Number.isSafeInteger(limitBuffered)) problems.push('gas limit terlalu besar');
    if (Number.isFinite(gasUsed) && Number.isFinite(limitBuffered) && gasUsed > limitBuffered) {
      problems.push('gas used melebihi gas limit setelah buffer');
    }

    if (problems.length) {
      for (const field of [maxFee, maxCost, effCost, buffered, refund]) field.textContent = 'Belum tersedia';
      status.textContent = problems.join('; ') + '.';
      status.className = 'status is-bad';
      return;
    }

    const fee = Math.min(max, baseFee + tip);
    const maxCostEth = (limitBuffered * max) / 1e9;
    const effCostEth = (gasUsed * fee) / 1e9;
    const refundEth = maxCostEth - effCostEth;

    maxFee.textContent = fee.toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' gwei';
    maxCost.textContent = ethFmt.format(maxCostEth) + ' ETH';
    effCost.textContent = ethFmt.format(effCostEth) + ' ETH';
    buffered.textContent = numFmt.format(limitBuffered) + ' gas';
    refund.textContent = ethFmt.format(refundEth) + ' ETH';
    status.textContent = 'Dihitung dari asumsi input. Base fee jaringan bisa berubah setiap blok.';
    status.className = 'status';
  };

  [limit, base, priority, cap, used, buffer].forEach((el) => {
    el.addEventListener('input', () => {
      $$('[data-gas-preset]').forEach((button) => button.setAttribute('aria-pressed', 'false'));
      calculate();
    });
  });

  $$('[data-gas-preset]').forEach((button) => {
    button.addEventListener('click', () => {
      const preset = button.dataset.gasPreset;
      if (preset === 'slow') {
        base.value = '1.5';
        priority.value = '0.2';
        cap.value = '2';
      } else if (preset === 'standard') {
        base.value = '2';
        priority.value = '1';
        cap.value = '3';
      } else {
        base.value = '3';
        priority.value = '2';
        cap.value = '4';
      }
      $$('[data-gas-preset]').forEach((el) =>
        el.setAttribute('aria-pressed', el === button ? 'true' : 'false'),
      );
      calculate();
    });
  });

  calculate();
}
