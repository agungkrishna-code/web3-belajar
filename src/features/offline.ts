function checkCache(worker: ServiceWorker, action: 'check' | 'repair') {
  return new Promise<boolean>((resolve, reject) => {
    const { port1, port2 } = new MessageChannel();
    const timeout = window.setTimeout(
      () => {
        port1.close();
        reject(new Error('Worker tidak merespons'));
      },
      action === 'check' ? 5000 : 90000,
    );
    port1.onmessage = (event) => {
      window.clearTimeout(timeout);
      port1.close();
      resolve(event.data === true);
    };
    try {
      worker.postMessage(action, [port2]);
    } catch (error) {
      window.clearTimeout(timeout);
      port1.close();
      port2.close();
      reject(error);
    }
  });
}

function installed(worker: ServiceWorker) {
  return new Promise<void>((resolve, reject) => {
    function onChange() {
      if (worker.state === 'installing') return;
      worker.removeEventListener('statechange', onChange);
      if (worker.state === 'redundant') reject(new Error('Unduhan gagal'));
      else resolve();
    }
    worker.addEventListener('statechange', onChange);
    onChange();
  });
}

export function initOffline(library: HTMLDialogElement) {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  const service = navigator.serviceWorker;
  const button = library.querySelector<HTMLButtonElement>('#offline')!;
  const status = library.querySelector<HTMLElement>('#download-status')!;
  const script = new URL('./sw.js', document.baseURI).href;
  const ready = 'Semua seri siap dibaca offline di browser ini.';
  const update = 'Pembaruan sudah diunduh. Tutup semua tab Buku Besar lalu buka kembali.';
  const retry = 'Unduhan belum lengkap. Periksa koneksi dan ruang penyimpanan, lalu coba lagi.';

  async function refresh(download: boolean) {
    if (button.disabled) return;
    button.disabled = true;
    status.textContent = download ? 'Mengunduh materi…' : 'Memeriksa unduhan…';
    try {
      const registration = download ? await service.register(script) : await service.getRegistration('./');
      const current = registration?.active;
      if (!registration || (!download && current?.scriptURL !== script)) {
        button.hidden = false;
        status.textContent = '';
        return;
      }
      if (registration.installing) await installed(registration.installing);
      if (registration.waiting) {
        button.hidden = true;
        status.textContent = update;
        return;
      }
      const active = registration.active ?? (await service.ready).active;
      if (!active || active.scriptURL !== script) throw new Error('Worker belum aktif');
      const complete = await checkCache(active, download ? 'repair' : 'check');
      button.hidden = complete;
      status.textContent = complete ? ready : retry;
    } catch {
      status.textContent = retry;
      button.hidden = false;
    } finally {
      button.disabled = false;
    }
  }

  button.addEventListener('click', () => refresh(true));
  service.addEventListener('controllerchange', () => refresh(false));
  return () => refresh(false);
}
