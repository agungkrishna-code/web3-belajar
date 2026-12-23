import { $, escapeHtml } from '../../lib/dom';
import { compiler as compilerVersion, evm as targetEvm } from '../shared/compiler';

export function initVerifyLab() {
  const compiler = $('#verify-compiler');
  const evm = $('#verify-evm');
  const optimizer = $('#verify-optimizer');
  const args = $('#verify-args');
  const source = $('#verify-source');
  const run = $('#verify-run');
  const reset = $('#verify-reset');
  const list = $('#verify-list');
  const status = $('#verify-status');
  if (!compiler || !run || !list) return;

  const baseline = {
    compiler: compilerVersion,
    evm: targetEvm,
    optimizer: '200',
    args: 'none',
    source: 'same',
  };

  const evaluate = () => {
    const checks = [
      {
        name: 'Compiler',
        ok: compiler.value === baseline.compiler,
        detail:
          compiler.value === baseline.compiler
            ? baseline.compiler
            : compiler.value + ' tidak memenuhi pragma ^' + baseline.compiler,
      },
      {
        name: 'Target EVM',
        ok: evm.value === baseline.evm,
        detail: evm.value === baseline.evm ? evm.value : evm.value + ' berbeda dari ' + baseline.evm,
      },
      {
        name: 'Optimizer',
        ok: optimizer.value === baseline.optimizer,
        detail:
          optimizer.value === baseline.optimizer
            ? 'aktif, runs 200'
            : optimizer.value === 'off'
              ? 'optimizer nonaktif'
              : 'runs ' + optimizer.value + ' tidak cocok',
      },
      {
        name: 'Constructor args',
        ok: args.value === baseline.args,
        detail:
          args.value === baseline.args
            ? 'tanpa argumen'
            : 'kosongkan argumen, owner awal berasal dari msg.sender',
      },
      {
        name: 'Source',
        ok: source.value === baseline.source,
        detail:
          source.value === baseline.source
            ? 'file dan import sama'
            : source.value === 'edited'
              ? 'file diedit setelah deploy'
              : 'file kontrak lain',
      },
    ];

    list.innerHTML = checks
      .map((check) => {
        return (
          '<li class="' +
          (check.ok ? 'is-ok' : 'is-bad') +
          '"><span class="v-mark">' +
          (check.ok ? '✓' : '✗') +
          '</span><span><strong>' +
          check.name +
          '</strong><br>' +
          escapeHtml(check.detail) +
          '</span><span class="v-state">' +
          (check.ok ? 'cocok' : 'tidak cocok') +
          '</span></li>'
        );
      })
      .join('');

    const passed = checks.every((check) => check.ok);
    status.textContent = passed
      ? 'Semua cocok. Verifikasi bisa mencocokkan bytecode (simulasi).'
      : 'Ada perbedaan dengan artefak deploy. Perbaiki sebelum mengirim permintaan.';
    status.className = 'status ' + (passed ? 'is-good' : 'is-bad');
  };

  run.addEventListener('click', evaluate);
  for (const field of [compiler, evm, optimizer, args, source]) {
    field.addEventListener('change', () => {
      if (status.classList.contains('is-good') || status.classList.contains('is-bad')) evaluate();
    });
  }

  if (reset) {
    reset.addEventListener('click', () => {
      compiler.value = baseline.compiler;
      evm.value = baseline.evm;
      optimizer.value = baseline.optimizer;
      args.value = baseline.args;
      source.value = baseline.source;
      list.innerHTML =
        '<li><span class="v-mark">-</span><span>Tekan tombol untuk membandingkan.</span><span class="v-state">menunggu</span></li>';
      status.textContent = 'Belum ada pemeriksaan.';
      status.className = 'status';
    });
  }
}
