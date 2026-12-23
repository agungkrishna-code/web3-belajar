import { watchStorage } from '../../lib/storage';
import { type ExerciseId, finishExercise, playgroundKey, readExercises } from './progress';
import type { RunResult } from './runner';

export function initPlayground(root: HTMLElement) {
  const id = root.dataset.exercise as ExerciseId;
  const editor = root.querySelector('textarea')!;
  const run = root.querySelector<HTMLButtonElement>('[data-run]')!;
  const tryCode = root.querySelector<HTMLButtonElement>('[data-try]')!;
  const tryLabel = tryCode.textContent;
  const reset = root.querySelector<HTMLButtonElement>('[data-reset]')!;
  const completed = root.querySelector<HTMLElement>('[data-complete-label]')!;
  const results = root.querySelector<HTMLElement>('.results')!;
  let active: Worker | undefined;
  let timeout: number;

  function refresh() {
    completed.textContent = readExercises().includes(id) ? 'Pernah lulus' : '';
  }
  refresh();
  watchStorage([playgroundKey], refresh);

  function stop(message = '', error = false) {
    window.clearTimeout(timeout);
    active?.terminate();
    active = undefined;
    editor.readOnly = false;
    reset.disabled = editor.value === editor.defaultValue;
    run.textContent = 'Jalankan pengujian';
    run.disabled = false;
    tryCode.disabled = false;
    tryCode.textContent = tryLabel;
    results.toggleAttribute('data-error', error);
    results.textContent = message;
  }

  function render({ checks, output, error }: RunResult) {
    if (error !== undefined) {
      stop(
        error === 'interrupted'
          ? 'Waktu habis. Periksa perulangan di kodemu.'
          : `Periksa kode: ${error || 'Program berhenti tanpa pesan.'}`,
        true,
      );
      return;
    }
    const passed = checks.filter((check) => check.passed).length;
    stop();
    const summary = document.createElement('strong');
    summary.textContent = checks.length
      ? `${passed} dari ${checks.length} pengujian lulus.`
      : id === 'bigint'
        ? 'Kode selesai dijalankan.'
        : 'Kompilasi berhasil.';
    results.append(summary);
    for (const check of checks) {
      const line = document.createElement('div');
      line.toggleAttribute('data-failed', !check.passed);
      line.textContent = `${check.passed ? 'Lulus' : 'Gagal'}: ${check.title}`;
      if (!check.passed && check.detail) line.append(` ${check.detail}`);
      results.append(line);
    }
    if (output) {
      const sample = document.createElement('samp');
      sample.textContent = output;
      results.append(sample);
    }
    if (checks.length && passed === checks.length) {
      void finishExercise(id).then((saved) => {
        refresh();
        if (saved !== 'saved') summary.append(' Status lulus gagal disimpan. Periksa penyimpanan browser.');
      });
    }
  }

  const failed = 'Alat latihan gagal dimuat. Periksa koneksi atau lengkapi unduhan offline di Belajarku.';
  function start(practice: boolean) {
    if (active) return stop('Pengujian dihentikan.');
    if (!editor.value.trim()) {
      stop('Isi kode latihan atau pilih Pulihkan contoh.', true);
      editor.focus();
      return;
    }
    const js = id === 'bigint';
    try {
      const worker = js
        ? new Worker(new URL('./javascript.worker.ts', import.meta.url), { type: 'module' })
        : new Worker(new URL('./solidity.worker.ts', import.meta.url), { type: 'module' });
      active = worker;
      editor.readOnly = true;
      reset.disabled = true;
      run.disabled = !practice;
      tryCode.disabled = practice;
      (practice ? run : tryCode).textContent = 'Hentikan';
      results.removeAttribute('data-error');
      results.textContent = js ? 'Menjalankan JavaScript…' : 'Memuat compiler dan mengompilasi kode…';
      worker.onmessage = ({ data }: MessageEvent<RunResult>) => {
        if (active === worker) render(data);
      };
      worker.onerror = () => {
        if (active === worker) stop(failed, true);
      };
      timeout = window.setTimeout(
        () => stop('Waktu habis. Periksa koneksi dan kode latihan.', true),
        js ? 10000 : 45000,
      );
      const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
      worker.postMessage({
        source: editor.value,
        compilerUrl: new URL(`${base}solc.js`, location.origin).href,
        practice,
      });
    } catch {
      stop(failed, true);
    }
  }
  run.onclick = () => start(true);
  tryCode.onclick = () => start(false);
  reset.onclick = () => {
    editor.value = editor.defaultValue;
    stop('Kode contoh dipulihkan.');
    editor.focus();
  };
  editor.oninput = () => stop();
  window.addEventListener('pagehide', () => {
    if (active) stop('Pengujian dihentikan.');
  });
}
