import { $, escapeHtml } from '../../lib/dom';

export function initApiLab() {
  const method = $('#api-method');
  const statusSelect = $('#api-status');
  const run = $('#api-run');
  const response = $('#api-response');
  const verdict = $('#api-verdict');
  const badge = $('#api-badge');
  const checklist = $('#api-checklist');
  if (!method || !statusSelect || !run || !response) return;

  const scenarios = {
    200: {
      body: { data: [{ symbol: 'ETH', decimals: 18, supplyWei: '120000000000000000000000000' }] },
      title: 'OK. Request berhasil dan body berisi data.',
      actions: [
        'Periksa bentuk data sebelum dipakai.',
        'Validasi field di runtime, jangan hanya percaya tipe TypeScript.',
        'Simpan nilai besar sebagai string atau bigint, bukan number.',
      ],
    },
    201: {
      body: { id: 'tok_01', created: true },
      title: 'Created. Server membuat resource baru.',
      actions: [
        'Pembuatan data berhasil.',
        'Gunakan res.ok untuk menerima seluruh kelas 2xx.',
        'Baca header Location jika API menyediakannya.',
      ],
    },
    204: {
      body: null,
      title: 'No Content. Sukses tanpa body.',
      actions: [
        'Jangan memanggil response.json() tanpa memeriksa isi.',
        'res.ok tetap true karena 204 termasuk 2xx.',
        'Gunakan status untuk membedakan 200 dan 204.',
      ],
    },
    400: {
      body: { error: 'invalid_amount', message: 'amountWei harus bilangan bulat positif' },
      title: 'Bad Request. Input ditolak.',
      actions: [
        'fetch tidak reject untuk 4xx.',
        'Periksa res.ok dan body error.',
        'Perbaiki input, jangan retry otomatis.',
      ],
    },
    401: {
      body: { error: 'unauthorized' },
      title: 'Unauthorized. Kredensial tidak ada atau kedaluwarsa.',
      actions: [
        'Jangan retry berulang tanpa login ulang.',
        'Jangan menaruh token rahasia di kode client.',
        'Arahkan pengguna ke alur autentikasi.',
      ],
    },
    404: {
      body: { error: 'not_found' },
      title: 'Not Found. Resource tidak ada.',
      actions: [
        'Tampilkan empty state, bukan spinner tanpa akhir.',
        'Jangan retry kecuali resource memang baru dibuat.',
        'Periksa path dan query.',
      ],
    },
    429: {
      body: { error: 'rate_limited', retryAfter: 30 },
      title: 'Too Many Requests. Kuota terlampaui.',
      actions: [
        'Baca header Retry-After.',
        'Tunggu sebelum mencoba lagi.',
        'Kurangi frekuensi polling dan tambahkan cache.',
      ],
    },
    500: {
      body: { error: 'internal_error' },
      title: 'Internal Server Error. Kesalahan di server.',
      actions: [
        'Jangan tampilkan detail mentah ke pengguna.',
        'Ulangi hanya operasi yang aman diulang, dengan batas dan jeda.',
        'Catat ID permintaan bila tersedia.',
      ],
    },
    503: {
      body: { error: 'service_unavailable', retryAfter: 10 },
      title: 'Service Unavailable. Server sementara tidak siap.',
      actions: [
        'Perhatikan Retry-After.',
        'Batasi jumlah percobaan.',
        'Periksa hasil operasi sebelum mengulang permintaan.',
      ],
    },
    network: {
      body: null,
      title: 'Jaringan gagal. Promise fetch ditolak.',
      actions: [
        'Tangani kegagalan di catch.',
        'Browser belum tentu memberi tahu penyebab jaringan secara rinci.',
        'Bedakan batas waktu dari pembatalan pengguna.',
      ],
    },
  };

  const render = () => {
    const selected = statusSelect.value;
    const scenario = scenarios[selected];
    const isNetwork = selected === 'network';
    const code = isNetwork ? 0 : Number(selected);
    const ok = !isNetwork && code >= 200 && code < 300;
    const methodName = method.value;

    const start = methodName + ' /api/tokens\n\nHTTP/1.1 ' + code;
    if (isNetwork) {
      response.textContent = 'TypeError: fetch failed\n\nTidak ada status HTTP yang bisa dibaca.';
    } else if (scenario.body === null) {
      response.textContent = start + ' No Content\n\n(tanpa isi)';
    } else {
      const retry = scenario.body.retryAfter ? '\nRetry-After: ' + scenario.body.retryAfter : '';
      response.textContent =
        start +
        ' ' +
        scenario.title.split('.')[0] +
        retry +
        '\nContent-Type: application/json\n\n' +
        JSON.stringify(scenario.body, null, 2);
    }

    if (badge) {
      badge.textContent = isNetwork ? 'network error' : 'HTTP ' + code;
      badge.className = 'api-badge ' + (ok ? 'is-good' : 'is-bad');
    }
    if (verdict) {
      verdict.textContent = scenario.title + (isNetwork ? '' : ' res.ok = ' + ok + '.');
      verdict.className = 'status ' + (ok ? 'is-good' : 'is-bad');
    }
    if (checklist) {
      const actions = [...scenario.actions];
      if (code === 201 && methodName === 'GET')
        actions.unshift('201 biasanya mengikuti POST. GET seharusnya hanya membaca data.');
      if (methodName === 'POST' && !ok)
        actions.push('Jangan mengulang POST tanpa memastikan efeknya tidak ganda.');
      checklist.innerHTML = actions.map((item) => '<li>' + escapeHtml(item) + '</li>').join('');
    }
  };

  run.addEventListener('click', render);
  const pending = () => {
    response.textContent = 'Tekan Tampilkan respons untuk menjalankan simulasi.';
    if (badge) {
      badge.textContent = 'Belum dijalankan';
      badge.className = 'api-badge';
    }
    if (verdict) verdict.textContent = '';
    if (checklist) checklist.textContent = '';
  };
  statusSelect.addEventListener('change', pending);
  method.addEventListener('change', pending);
  render();
}
