import { toast } from '../lib/dom';

const covers = import.meta.glob('../labs/*/intro.js');
const activities = import.meta.glob('../labs/*/index.js');

export async function initLabs(shell: HTMLElement) {
  const directory = `../labs/${shell.dataset.series}`;
  const firstLab = shell.querySelector('.lab');
  const trigger = new AbortController();

  function failed(error: unknown) {
    trigger.abort();
    shell.dataset.labs = 'error';
    toast('Lab gagal dimuat. Periksa koneksi lalu muat ulang halaman.');
    console.error('Gagal memuat lab', shell.dataset.series, error);
  }

  const cover = covers[`${directory}/intro.js`]?.().catch(failed);
  async function start() {
    trigger.abort();
    shell.dataset.labs = 'loading';
    try {
      await Promise.all([cover, activities[`${directory}/index.js`]()]);
      if (shell.dataset.labs !== 'error') shell.dataset.labs = 'ready';
    } catch (error) {
      failed(error);
    }
  }

  // Direct links and restored scroll positions can open the reader inside a lab.
  if (
    location.hash ||
    window.scrollY ||
    !firstLab ||
    firstLab.getBoundingClientRect().top < innerHeight * 2
  ) {
    return start();
  }
  shell.dataset.labs = 'deferred';
  for (const type of ['scroll', 'keydown', 'pointerdown', 'hashchange']) {
    window.addEventListener(type, start, { signal: trigger.signal, passive: true, capture: true });
  }
  await cover;
}
