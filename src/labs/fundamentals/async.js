import { $, $$ } from '../../lib/dom';

export function initAsyncLab() {
  const latency = $('#async-latency');
  const latencyOut = $('#async-latency-out');
  const fail = $('#async-fail');
  const mode = $('#async-mode');
  const run = $('#async-run');
  const abort = $('#async-abort');
  const log = $('#async-log');
  const data = $('#async-data');
  const status = $('#async-status');
  const pills = $$('.state-pill');
  if (!latency || !run || !log || !mode) return;

  let controller = null;
  let running = false;

  const setState = (state) => {
    pills.forEach((pill) => pill.classList.toggle('is-active', pill.dataset.state === state));
  };

  const append = (text, kind) => {
    const line = document.createElement('span');
    line.className = 'log-line' + (kind ? ' log-' + kind : '');
    line.textContent = text;
    log.appendChild(line);
    log.scrollTop = log.scrollHeight;
  };

  const stamp = () =>
    new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  const wait = (ms, signal, label) => {
    return new Promise((resolve, reject) => {
      if (signal?.aborted) {
        reject(new DOMException('Request dibatalkan.', 'AbortError'));
        return;
      }
      const timer = window.setTimeout(() => {
        if (signal) signal.removeEventListener('abort', onAbort);
        resolve();
      }, ms);
      const onAbort = () => {
        window.clearTimeout(timer);
        reject(new DOMException('Request dibatalkan.', 'AbortError'));
      };
      if (signal) signal.addEventListener('abort', onAbort, { once: true });
      if (label) append('  ' + label + ' menunggu ' + ms + ' ms...');
    });
  };

  const request = async (name, ms, signal) => {
    append('fetch(' + name + ') dimulai', '');
    await wait(ms, signal, name);
    if (fail?.checked) {
      throw new Error('HTTP 503 dari ' + name);
    }
    append('fetch(' + name + ') selesai', 'good');
    return { name, latencyMs: ms, ok: true };
  };

  const finish = () => {
    running = false;
    run.disabled = false;
    if (fail) fail.disabled = false;
    if (abort) abort.disabled = true;
    controller = null;
  };

  const execute = async () => {
    if (running) return;
    running = true;
    run.disabled = true;
    if (fail) fail.disabled = true;
    if (abort) abort.disabled = false;
    log.textContent = '';
    data.textContent = '';
    setState('loading');
    if (status) {
      status.textContent = 'Menunggu respons. Perhatikan urutan log dan tombol batalkan.';
      status.className = 'status is-wait';
    }

    controller = new AbortController();
    const signal = controller.signal;
    const base = Number(latency.value);
    const started = performance.now();
    append('[' + stamp() + '] mulai, mode ' + mode.value, '');

    try {
      let result;
      if (mode.value === 'parallel') {
        result = await Promise.all([
          request('/api/tokens', base, signal),
          request('/api/prices', Math.round(base * 1.35), signal),
          request('/api/gas', Math.round(base * 0.75), signal),
        ]);
        append('Promise.all selesai. Total mendekati request paling lambat.', 'good');
      } else if (mode.value === 'serial') {
        result = [];
        result.push(await request('/api/tokens', base, signal));
        result.push(await request('/api/prices', Math.round(base * 1.35), signal));
        result.push(await request('/api/gas', Math.round(base * 0.75), signal));
        append('Tiga await berurutan selesai. Total adalah jumlah semua latency.', 'good');
      } else {
        result = [await request('/api/tokens', base, signal)];
      }

      const elapsed = Math.round(performance.now() - started);
      append('[' + stamp() + '] selesai dalam ' + elapsed + ' ms', 'good');
      data.textContent = JSON.stringify(result, null, 2);
      setState('success');
      if (status) {
        status.textContent =
          'Sukses setelah ' + elapsed + ' ms. Bandingkan mode berurutan dan paralel untuk melihat bedanya.';
        status.className = 'status is-good';
      }
    } catch (error) {
      const aborted = error && error.name === 'AbortError';
      if (!aborted) controller.abort();
      append(
        '[' + stamp() + '] ' + (aborted ? 'dibatalkan oleh AbortController' : 'error: ' + error.message),
        'bad',
      );
      data.textContent = aborted
        ? 'Tidak ada data. finally tetap berjalan.'
        : JSON.stringify({ error: error.message }, null, 2);
      setState(aborted ? 'idle' : 'error');
      if (status) {
        status.textContent = aborted
          ? 'Request dibatalkan. finally membersihkan state dan mengaktifkan tombol lagi.'
          : 'Gagal. try/catch menangkap error, state error ditampilkan, dan percobaan ulang tetap mungkin.';
        status.className = 'status ' + (aborted ? 'is-wait' : 'is-bad');
      }
    } finally {
      append('finally: tombol Jalankan aktif kembali', '');
      finish();
    }
  };

  latency.addEventListener('input', () => {
    if (latencyOut) latencyOut.textContent = latency.value + ' ms';
  });

  run.addEventListener('click', execute);
  if (abort) {
    abort.addEventListener('click', () => {
      if (controller) controller.abort();
    });
  }

  if (latencyOut) latencyOut.textContent = latency.value + ' ms';
  setState('idle');
}
