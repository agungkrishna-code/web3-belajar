import { $, escapeHtml } from '../../lib/dom';
import { formatUnits } from './units.ts';

export function initPipelineLab() {
  const statusFilter = $('#pipe-status');
  const typeFilter = $('#pipe-type');
  const sortSelect = $('#pipe-sort');
  const addButton = $('#pipe-add');
  const resetButton = $('#pipe-reset');
  const list = $('#pipe-list');
  const output = $('#pipe-output');
  const code = $('#pipe-code');
  if (!statusFilter || !typeFilter || !list || !output) return;

  const base = [
    { id: 1, type: 'deposit', status: 'ok', amountWei: 1500000000000000000n },
    { id: 2, type: 'withdraw', status: 'ok', amountWei: 400000000000000000n },
    { id: 3, type: 'deposit', status: 'failed', amountWei: 900000000000000000n },
    { id: 4, type: 'deposit', status: 'ok', amountWei: 250000000000000000n },
  ];

  let transactions = base.slice();
  let nextId = 5;

  const render = () => {
    const status = statusFilter.value;
    const type = typeFilter.value;
    const sortMode = sortSelect ? sortSelect.value : 'newest';

    let filtered = transactions.filter((tx) => status === 'all' || tx.status === status);
    if (type !== 'all') filtered = filtered.filter((tx) => tx.type === type);
    if (sortMode === 'largest') {
      filtered.sort((left, right) => {
        const a = left.amountWei;
        const b = right.amountWei;
        return a === b ? 0 : a > b ? -1 : 1;
      });
    } else {
      filtered.sort((left, right) => right.id - left.id);
    }

    const total = filtered.reduce((sum, tx) => (tx.status === 'ok' ? sum + tx.amountWei : sum), 0n);

    list.innerHTML = filtered.length
      ? filtered
          .map((tx) => {
            return (
              '<li><span>' +
              escapeHtml(tx.type) +
              '<span class="tx-tag">' +
              escapeHtml(tx.status) +
              '</span></span>' +
              '<span class="tx-amount">' +
              formatUnits(tx.amountWei, 18) +
              ' ETH</span></li>'
            );
          })
          .join('')
      : '<li><span>Tidak ada transaksi yang lolos filter.</span><span></span></li>';

    output.innerHTML =
      'filtered.length = ' +
      filtered.length +
      '\n' +
      'reduce(BigInt)    = ' +
      total.toString() +
      ' wei\n' +
      '<span class="pipeline-total">total sukses = ' +
      formatUnits(total, 18) +
      ' ETH</span>';

    if (code) {
      const statusLine = status === 'all' ? '' : '  .filter((tx) => tx.status === "' + status + '")\n';
      const typeLine = type === 'all' ? '' : '  .filter((tx) => tx.type === "' + type + '")\n';

      const comparator =
        sortMode === 'largest'
          ? '(a, b) => a.amountWei === b.amountWei ? 0 : a.amountWei > b.amountWei ? -1 : 1'
          : '(a, b) => b.id - a.id';

      code.textContent =
        'const visible = transactions\n' +
        statusLine +
        typeLine +
        '  .toSorted(' +
        comparator +
        ');\n\n' +
        'const total = visible\n' +
        '  .filter((tx) => tx.status === "ok")\n' +
        '  .reduce((sum, tx) => sum + tx.amountWei, 0n);\n\n' +
        '// total: ' +
        total.toString() +
        'n';
    }
  };

  statusFilter.addEventListener('change', render);
  typeFilter.addEventListener('change', render);
  if (sortSelect) sortSelect.addEventListener('change', render);

  if (addButton) {
    addButton.addEventListener('click', () => {
      const isDeposit = Math.random() > 0.4;
      const ok = Math.random() > 0.2;
      const amount = BigInt(Math.floor(1 + Math.random() * 8)) * 10n ** 17n;
      transactions.push({
        id: nextId,
        type: isDeposit ? 'deposit' : 'withdraw',
        status: ok ? 'ok' : 'failed',
        amountWei: amount,
      });
      nextId += 1;
      render();
    });
  }

  if (resetButton) {
    resetButton.addEventListener('click', () => {
      transactions = base.slice();
      nextId = 5;
      statusFilter.value = 'ok';
      typeFilter.value = 'all';
      if (sortSelect) sortSelect.value = 'newest';
      render();
    });
  }

  render();
}
