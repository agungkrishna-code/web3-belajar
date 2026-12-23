import { $, toast } from '../../lib/dom';

export function initHeroReport() {
  const run = $('#hero-run');
  const fix = $('#hero-fix');
  const row = $('#hero-fail-row');
  const seq = $('#hero-seq');
  const summary = $('#hero-summary');
  const note = $('#hero-note');
  if (!run || !fix || !row || !seq || !summary) return;

  const failSequence =
    '<span class="seq-dim">run 1, depth 50</span>\n' +
    'deposit(1 ETH) <span class="seq-dim">-&gt;</span> saldo 1, total 1\n' +
    'withdraw(1 ETH) <span class="seq-bad">-&gt; saldo 0, total 1</span>\n' +
    '<span class="seq-bad">invariant gagal: saldo &lt; totalDeposits</span>';

  const passSequence =
    '<span class="seq-dim">run 1, depth 50</span>\n' +
    'deposit(1 ETH) <span class="seq-dim">-&gt;</span> saldo 1, total 1\n' +
    'withdraw(1 ETH) <span class="seq-ok">-&gt; saldo 0, total 0</span>\n' +
    '<span class="seq-ok">invariant lulus: saldo &gt;= totalDeposits</span>';

  const setFail = () => {
    row.className = 'report-row is-bad';
    $('.r-mark', row).textContent = 'x';
    $('.r-mark', row).setAttribute('aria-label', 'gagal');
    $('.r-time', row).textContent = 'run 1';
    seq.innerHTML = failSequence;
    summary.innerHTML = '<strong>3 lulus, 1 gagal</strong> dari 4 test';
    if (note)
      note.textContent =
        'Dalam simulasi ini, vault sudah mengirim 1 ETH tetapi masih mencatat utang 1 ETH. Bandingkan hasilnya setelah perbaikan.';
    toast('Kampanye dijalankan ulang. Invariant kembali gagal.');
  };

  const setPass = () => {
    row.className = 'report-row is-ok';
    $('.r-mark', row).textContent = 'ok';
    $('.r-mark', row).setAttribute('aria-label', 'lulus');
    $('.r-time', row).textContent = 'run 1';
    seq.innerHTML = passSequence;
    summary.innerHTML = '<strong>4 lulus, 0 gagal</strong> dari 4 test';
    if (note)
      note.textContent =
        'Perbaikan mengurangi totalDeposits saat withdraw. Invariant solvensi bertahan setelah urutan yang sama.';
    toast('Perbaikan diterapkan. Invariant lulus.');
  };

  run.addEventListener('click', setFail);
  fix.addEventListener('click', setPass);
}
