import { $ } from '../../lib/dom';
import { compiler, evm } from '../shared/compiler';
import { setStatus } from '../shared/status';

export function initConfig() {
  const output = $('#cfg-out');
  if (!output) return;

  const solc = $('#cfg-solc');
  const runs = $('#cfg-runs');
  const depth = $('#cfg-depth');
  const opt = $('#cfg-opt');
  const viair = $('#cfg-viair');
  const runsVal = $('#cfg-runs-val');
  const depthVal = $('#cfg-depth-val');
  const status = $('#cfg-status');

  const render = () => {
    const lines = [
      '[profile.default]',
      'src = "src"',
      'test = "test"',
      'libs = ["lib"]',
      'solc = "' + solc.value + '"',
      `evm_version = "${evm}"`,
      'optimizer = ' + (opt.checked ? 'true' : 'false'),
    ];

    if (opt.checked) lines.push('optimizer_runs = 200');
    lines.push('via_ir = ' + viair.checked);

    lines.push('', '[profile.default.fuzz]', 'runs = ' + runs.value, 'max_test_rejects = 65536');
    lines.push(
      '',
      '[profile.default.invariant]',
      'runs = 256',
      'depth = ' + depth.value,
      'fail_on_revert = true',
    );

    output.textContent = lines.join('\n');
    runsVal.textContent = runs.value;
    depthVal.textContent = depth.value;

    const incompatible = solc.value !== compiler;
    const notes = [
      incompatible
        ? `Pilih compiler ${compiler} sebelum menyalin konfigurasi MiniVault.`
        : `solc ${compiler} dan ${evm} cocok untuk MiniVault.`,
    ];
    notes.push(`${runs.value} percobaan fuzz. Maksimal ${depth.value} panggilan per urutan invariant.`);
    if (viair.checked) notes.push('via_ir aktif. Ukur ulang gas dan ukuran kode.');
    setStatus(status, notes.join(' '), incompatible ? 'is-bad' : '');
  };

  [solc, runs, depth, opt, viair].forEach((el) => {
    if (!el) return;
    el.addEventListener('input', render);
    el.addEventListener('change', render);
  });

  render();
}
