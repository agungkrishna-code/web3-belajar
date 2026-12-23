import { $, $$ } from '../../lib/dom';

export function initVisibilityLab() {
  const wrap = $('#lab-visibility');
  if (!wrap) return;

  const status = $('#vis-status');
  const readout = $('#vis-readout');
  const callers = $$('[data-caller]', wrap);
  const calls = $$('[data-vis]', wrap);
  let caller = 'eoa';

  const matrix = {
    public: { eoa: true, kontrak: true, turunan: true, diri: true },
    external: { eoa: true, kontrak: true, turunan: 'this', diri: 'this' },
    internal: { eoa: false, kontrak: false, turunan: true, diri: true },
    private: { eoa: false, kontrak: false, turunan: false, diri: true },
  };

  const callerName = {
    eoa: 'EOA lain',
    kontrak: 'kontrak lain',
    turunan: 'kontrak turunan',
    diri: 'kontrak ini sendiri',
  };

  const reasons = {
    public: 'public bisa dipanggil dari mana saja, termasuk dari dalam kontrak dan kontrak turunan.',
    external:
      'external hanya bisa dipanggil dari luar. Dari dalam kontrak, harus lewat this.fungsi(), yang membuat panggilan eksternal baru.',
    internal: 'internal hanya terlihat oleh kontrak ini dan kontrak turunan. Tidak ada di ABI publik.',
    private: 'private hanya terlihat oleh kontrak ini. Bahkan kontrak turunan tidak bisa memanggilnya.',
  };

  callers.forEach((button) => {
    button.addEventListener('click', () => {
      caller = button.dataset.caller;
      callers.forEach((item) => item.setAttribute('aria-pressed', item === button ? 'true' : 'false'));
      status.textContent = 'Pemanggil: ' + callerName[caller] + '. Pilih fungsi.';
      status.className = 'status';
      readout.textContent = '';
    });
  });

  calls.forEach((button) => {
    button.addEventListener('click', () => {
      const fn = button.dataset.vis;
      const allowed = matrix[fn][caller];
      const yes = allowed === true || allowed === 'this';

      status.textContent =
        (yes ? 'Bisa dipanggil' : 'Tidak bisa dipanggil') +
        ': fungsi ' +
        fn +
        ' oleh ' +
        callerName[caller] +
        '.';
      status.className = 'status ' + (yes ? 'is-good' : 'is-bad');

      let note = reasons[fn];
      if (allowed === 'this') {
        note =
          'Gunakan this.f(). Ini panggilan eksternal baru. Di dalam f(), msg.sender menjadi alamat kontrak itu sendiri.';
      } else if (!yes && fn === 'internal' && caller === 'kontrak') {
        note =
          'Kontrak lain tidak bisa memanggil internal. Kamu perlu fungsi external atau public sebagai pintu masuk.';
      }

      readout.textContent = note;
    });
  });
}
