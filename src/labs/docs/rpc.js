import { $, toast, copyText } from '../../lib/dom';
import { formatUnits, parseUnits } from './units.ts';

export function initRpcLab() {
  const method = $('#rpc-method');
  const params = $('#rpc-params');
  const request = $('#rpc-request');
  const response = $('#rpc-response');
  const run = $('#rpc-run');
  const copy = $('#rpc-copy');
  const status = $('#rpc-status');
  if (!method || !params || !request || !response || !run) return;

  const EXAMPLE_ADDRESS = '0x1111111111111111111111111111111111111111';
  const EXAMPLE_FROM = '0x2222222222222222222222222222222222222222';

  const EXAMPLE_HASH = '0x' + 'ab'.repeat(32);

  const buildRequest = () => {
    const selected = method.value;
    const body = { jsonrpc: '2.0', id: 1, method: '', params: [] };

    if (selected === 'chainId') {
      body.method = 'eth_chainId';
    } else if (selected === 'blockNumber') {
      body.method = 'eth_blockNumber';
    } else if (selected === 'getBalance') {
      const address = $('#rpc-address').value.trim();
      body.method = 'eth_getBalance';
      body.params = [address, $('#rpc-block').value];
    } else if (selected === 'receipt') {
      body.method = 'eth_getTransactionReceipt';
      body.params = [EXAMPLE_HASH];
    } else if (selected === 'sendTransaction') {
      const to = $('#rpc-to').value.trim();
      const value = parseUnits($('#rpc-value').value, 18);
      if (value === null) return null;
      body.method = 'eth_sendTransaction';
      body.params = [
        {
          from: EXAMPLE_FROM,
          to,
          value: '0x' + value.toString(16),
        },
      ];
    }

    return body;
  };

  const updateRequest = () => {
    const body = buildRequest();
    const address = $('#rpc-address') || $('#rpc-to');
    const invalidAddress = address && !/^0x[0-9a-fA-F]{40}$/.test(address.value.trim());
    run.disabled = !body || Boolean(invalidAddress);
    if (copy) copy.disabled = run.disabled;
    request.textContent = run.disabled ? '' : JSON.stringify(body, null, 2);
    response.textContent = '';
    if (run.disabled) {
      status.className = 'status is-bad';
      status.textContent = invalidAddress
        ? 'Isi alamat contoh dengan 0x dan 40 karakter heksadesimal. Lab hanya memeriksa format.'
        : 'Masukkan nilai ETH nol atau positif dengan maksimal 18 angka desimal. Gunakan koma atau titik tanpa pemisah ribuan.';
      return;
    }
    status.className = 'status';
    status.textContent = 'Request siap. Jalankan simulasi untuk melihat respons contoh.';
  };

  const renderParams = () => {
    const selected = method.value;
    if (selected === 'getBalance') {
      params.innerHTML =
        '<div class="field"><label for="rpc-address">Alamat</label>' +
        '<input id="rpc-address" type="text" value="' +
        EXAMPLE_ADDRESS +
        '" spellcheck="false">' +
        '<span class="hint">Alamat hanya mengubah request. Saldo contoh bergantung pada blok pilihan.</span></div>' +
        '<div class="field"><label for="rpc-block">Blok acuan</label>' +
        '<select class="select" id="rpc-block"><option value="latest">latest</option><option value="finalized">finalized</option></select></div>';
    } else if (selected === 'receipt') {
      params.innerHTML =
        '<div class="field"><label for="rpc-outcome">Tahap transaksi contoh</label>' +
        '<select class="select" id="rpc-outcome"><option value="pending">Menunggu</option><option value="success">Berhasil</option><option value="failed">Gagal</option></select>' +
        '<span class="hint">Respons hanya menampilkan sebagian field receipt. Pilih satu kemungkinan hasil untuk hash contoh yang sama.</span></div>';
    } else if (selected === 'sendTransaction') {
      params.innerHTML =
        '<div class="field"><label for="rpc-to">Alamat tujuan</label>' +
        '<input id="rpc-to" type="text" value="' +
        EXAMPLE_ADDRESS +
        '" spellcheck="false"></div>' +
        '<div class="field"><label for="rpc-value">Nilai (ETH)</label>' +
        '<input id="rpc-value" type="text" inputmode="decimal" value="0.1" maxlength="80"></div>' +
        '<p class="inst-note">eth_sendTransaction meminta penandatanganan. Node publik tidak memegang kunci privat, jadi permintaan ini biasanya ditolak.</p>';
    } else {
      params.innerHTML = '';
    }
    updateRequest();
  };

  method.addEventListener('change', renderParams);
  params.addEventListener('input', updateRequest);

  run.addEventListener('click', () => {
    const selected = method.value;
    let payload;

    if (selected === 'chainId') {
      payload = { jsonrpc: '2.0', id: 1, result: '0xaa36a7' };
    } else if (selected === 'blockNumber') {
      payload = { jsonrpc: '2.0', id: 1, result: '0x12a4b3' };
    } else if (selected === 'getBalance') {
      const latest = $('#rpc-block').value === 'latest';
      payload = { jsonrpc: '2.0', id: 1, result: latest ? '0x1bc16d674ec80000' : '0xde0b6b3a7640000' };
    } else if (selected === 'receipt') {
      const outcome = $('#rpc-outcome').value;
      const result =
        outcome === 'pending'
          ? null
          : {
              transactionHash: EXAMPLE_HASH,
              blockNumber: '0x12a4b3',
              status: outcome === 'success' ? '0x1' : '0x0',
              gasUsed: '0xc350',
              effectiveGasPrice: '0x77359400',
            };
      payload = { jsonrpc: '2.0', id: 1, result };
    } else {
      payload = {
        jsonrpc: '2.0',
        id: 1,
        error: {
          code: -32601,
          message:
            'eth_sendTransaction tidak tersedia di node publik ini. Tanda tangani transaksi di wallet lalu kirim eth_sendRawTransaction.',
        },
      };
    }

    response.textContent = JSON.stringify(payload, null, 2);

    if (selected === 'sendTransaction') {
      status.className = 'status is-wait';
      status.textContent =
        'Simulasi selesai. Node contoh menolak menandatangani. Itu perilaku yang umum untuk node publik.';
    } else if (selected === 'receipt') {
      const receipt = payload.result;
      if (!receipt) {
        status.className = 'status is-wait';
        status.textContent =
          'Hasil null: node belum menemukan receipt. Periksa jaringan dan hash sebelum mencoba lagi.';
        return;
      }
      const ok = receipt.status === '0x1';
      const fee = BigInt(receipt.gasUsed) * BigInt(receipt.effectiveGasPrice);
      status.className = ok ? 'status is-good' : 'status is-bad';
      status.textContent =
        (ok
          ? 'Eksekusi berhasil. Periksa penerima dan jumlah.'
          : 'Eksekusi gagal. Gas terpakai tetap dibayar.') +
        ' Biaya contoh: ' +
        formatUnits(fee, 18) +
        ' ETH.';
    } else {
      status.className = 'status is-good';
      if (selected === 'getBalance') {
        status.textContent =
          'Saldo contoh pada blok ' +
          $('#rpc-block').value +
          ': ' +
          formatUnits(BigInt(payload.result), 18) +
          ' ETH.';
      } else {
        status.textContent =
          (selected === 'chainId' ? 'ID Sepolia' : 'Nomor blok contoh') +
          ' dalam desimal: ' +
          Number(payload.result) +
          '.';
      }
    }
  });

  if (copy) {
    copy.addEventListener('click', async () => {
      const ok = await copyText(request.textContent, request);
      toast(ok ? 'Request JSON disalin.' : 'Salin JSON yang dipilih secara manual.');
    });
  }

  renderParams();
}
