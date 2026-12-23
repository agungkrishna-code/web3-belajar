import { $ } from '../../lib/dom';
import { setStatus } from '../shared/status';

export function initFuzzLab() {
  const run = $('#fuzz-run');
  if (!run) return;

  const strategy = $('#fuzz-strategy');
  const runs = $('#fuzz-runs');
  const runsVal = $('#fuzz-runs-val');
  const bars = $('#fuzz-bars');
  const output = $('#fuzz-out');
  const status = $('#fuzz-status');
  const reset = $('#fuzz-reset');

  const base = [0, 3, 7, 12, 18, 25, 33, 41, 52, 64, 75, 88, 96, 100];

  const renderBars = (values, hitIndex) => {
    if (!bars) return;
    bars.innerHTML = values
      .map((value, index) => {
        const width = Math.max(2, Math.round((value / 100) * 100));
        return (
          '<li class="' +
          (index === hitIndex ? 'is-hit' : '') +
          '">' +
          '<span>#' +
          String(index + 1).padStart(2, '0') +
          '</span>' +
          '<span class="fb-track"><span class="fb-fill" style="width:' +
          width +
          '%"></span></span>' +
          '<span class="fb-val">' +
          value +
          '</span></li>'
        );
      })
      .join('');
  };

  const clear = () => {
    if (bars) bars.innerHTML = '';
    if (output) output.textContent = '$ menunggu';
    setStatus(status, 'Pilih strategi lalu jalankan.', '');
  };

  if (runs) {
    runs.addEventListener('input', () => {
      runsVal.textContent = runs.value;
      clear();
    });
  }

  if (strategy) {
    strategy.addEventListener('change', () => {
      clear();
      setStatus(status, 'Strategi diubah. Jalankan untuk melihat sampel baru.', '');
    });
  }

  run.addEventListener('click', () => {
    const target = Number(runs.value);
    const values = [];
    let rejects = 0;
    for (let i = 0; values.length < target; i++) {
      const amount = base[i % base.length];
      if (strategy.value === 'assume' && amount === 0) {
        rejects++;
        continue;
      }
      values.push(strategy.value === 'bound' ? Math.max(1, amount) : amount);
    }
    const hitIndex = values.indexOf(0);
    renderBars(values.slice(0, base.length), hitIndex);
    const command = `$ forge test --match-test testFuzz_Withdraw --fuzz-runs ${target} -vvv\n`;
    if (hitIndex >= 0) {
      output.textContent =
        command +
        '[FAIL: ZeroAmount()] testFuzz_Withdraw(uint256)\n  counterexample: amount = 0\n  vault.withdraw(0)';
      setStatus(
        status,
        'Sampel pertama, 0 wei, sudah gagal. Test mengharapkan sukses untuk nilai yang ditolak kontrak.',
        'is-bad',
      );
      return;
    }
    output.textContent =
      command + `[PASS] testFuzz_Withdraw(uint256) (runs: ${values.length})\nSampel dibuang: ${rejects}`;
    setStatus(
      status,
      rejects
        ? `vm.assume membuang ${rejects} sampel nol. Lab mengambil pengganti sampai ${target} percobaan selesai.`
        : 'bound memetakan 0 ke 1 wei. Semua nilai dalam rentang 1 sampai 100 wei.',
      'is-good',
    );
  });

  if (reset) reset.addEventListener('click', clear);
  clear();
}
