import { $ } from '../../lib/dom';

export function initCallLab() {
  const fn = $('#call-function');
  const arg = $('#call-arg');
  const argHint = $('#call-arg-hint');
  const value = $('#call-value');
  const kind = $('#call-kind');
  const data = $('#call-data');
  const selector = $('#call-selector');
  const encoded = $('#call-encoded');
  const gas = $('#call-gas');
  const sign = $('#call-sign');
  const status = $('#call-status');
  if (!fn || !arg || !data || !status) return;

  const functions = {
    owner: { selector: '0x8da5cb5b', kind: 'read', arg: 'none' },
    balanceOf: { selector: '0x70a08231', kind: 'read', arg: 'address' },
    deposit: { selector: '0xd0e30db0', kind: 'write', arg: 'none', payable: true },
    withdraw: { selector: '0x2e1a7d4d', kind: 'write', arg: 'uint' },
    pause: { selector: '0x8456cb59', kind: 'write', arg: 'none', admin: true },
    unpause: { selector: '0x3f4ba83a', kind: 'write', arg: 'none', admin: true },
  };

  const update = () => {
    const item = functions[fn.value];
    const isRead = item.kind === 'read';
    data.textContent = item.selector;
    selector.textContent = item.selector;
    gas.textContent = isRead ? 'tanpa biaya gas' : 'estimasi lewat eth_estimateGas';
    sign.textContent = isRead ? 'tidak perlu' : item.admin ? 'wallet owner' : 'wallet pengirim';
    kind.innerHTML =
      '<strong>' +
      (isRead ? 'Read' : 'Write') +
      '</strong> ' +
      (isRead
        ? 'memakai eth_call, tanpa gas dan tanda tangan.'
        : 'memakai transaksi, gas, dan tanda tangan wallet.');
    arg.disabled = item.arg === 'none';
    arg.value = item.arg === 'none' ? '' : arg.value;
    argHint.textContent =
      item.arg === 'none'
        ? 'Fungsi ini tidak membutuhkan argumen.'
        : item.arg === 'address'
          ? 'Alamat 0x diikuti 40 karakter hex.'
          : 'Jumlah dalam wei, bilangan bulat.';
    encoded.textContent = '-';
    value.disabled = !item.payable;
    if (!item.payable) value.value = '0';

    if (item.payable) {
      const eth = value.value.trim().replace(',', '.');
      const valid = /^\d{1,50}(\.\d{1,18})?$/.test(eth);
      const [units, fraction = ''] = eth.split('.');
      const wei = valid ? BigInt(units + fraction.padEnd(18, '0')) : 0n;
      status.textContent = !valid
        ? 'Masukkan ETH positif dengan maksimal 18 digit pecahan.'
        : wei === 0n
          ? 'MiniVault menolak setoran nol dengan ZeroAmount().'
          : 'Value: ' + wei + ' wei. Nilai dikirim terpisah dari calldata deposit().';
      status.className = 'status ' + (wei > 0n ? 'is-good' : 'is-bad');
      return;
    }

    if (item.arg === 'none') {
      status.textContent = isRead
        ? 'Baca owner() tanpa argumen. Calldata hanya selector.'
        : 'Hanya owner yang boleh memanggil ' + fn.value + '(). Periksa paused() dahulu.';
      status.className = 'status';
      return;
    }

    const raw = arg.value.trim();
    let encodedArg = '';
    if (item.arg === 'address') {
      if (!/^0x[a-fA-F0-9]{40}$/.test(raw)) {
        data.textContent = item.selector + ' + argumen tidak valid';
        status.textContent = 'Alamat belum valid. Perlu 0x dan 40 karakter hex.';
        status.className = 'status is-bad';
        return;
      }
      encodedArg = raw.slice(2).toLowerCase().padStart(64, '0');
    } else {
      if (!/^\d{1,78}$/.test(raw)) {
        data.textContent = item.selector + ' + argumen tidak valid';
        status.textContent = 'Masukkan jumlah wei bulat, maksimal 78 digit untuk uint256.';
        status.className = 'status is-bad';
        return;
      }
      const amount = BigInt(raw);
      if (amount >= 2n ** 256n || amount === 0n) {
        data.textContent = item.selector + ' + argumen tidak valid';
        status.textContent =
          amount === 0n ? 'Penarikan nol ditolak dengan ZeroAmount().' : 'Jumlah melebihi batas uint256.';
        status.className = 'status is-bad';
        return;
      }
      encodedArg = amount.toString(16).padStart(64, '0');
    }

    data.textContent = item.selector + encodedArg;
    encoded.textContent = '0x' + encodedArg;
    status.textContent = isRead
      ? 'Baca saldo lewat eth_call tanpa membayar gas.'
      : 'Bandingkan jumlah dengan balanceOf(akun). Penarikan melebihi saldo memicu InsufficientBalance().';
    status.className = 'status ' + (isRead ? '' : 'is-wait');
  };

  [fn, arg, value].forEach((el) => {
    if (el) el.addEventListener('input', update);
    if (el) el.addEventListener('change', update);
  });

  update();
}
