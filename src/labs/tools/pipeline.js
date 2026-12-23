import { $, $$ } from '../../lib/dom';
import { wait } from '../shared/motion';
import { setStatus } from '../shared/status';

export function initPipeline() {
  const pipeline = $('#pipeline');
  if (!pipeline) return;

  const steps = $$('.pipe-step', pipeline);
  const runBtn = $('#pipeline-run');
  const resetBtn = $('#pipeline-reset');
  const breakInput = $('#pipeline-break');
  const status = $('#pipeline-status');
  const log = $('#pipeline-log');
  let generation = 0;

  const setStep = (key, state, label) => {
    const step = steps.find((item) => item.dataset.pipe === key);
    if (!step) return;
    step.classList.remove('is-idle', 'is-active', 'is-ok', 'is-bad');
    step.classList.add('is-' + state);
    const stateEl = $('.pipe-state', step);
    if (stateEl) stateEl.textContent = label;
  };

  const reset = () => {
    generation++;
    if (breakInput) breakInput.disabled = false;
    steps.forEach((step) => {
      step.classList.remove('is-idle', 'is-active', 'is-ok', 'is-bad');
      step.classList.add('is-idle');
      const stateEl = $('.pipe-state', step);
      if (stateEl) stateEl.textContent = 'menunggu';
    });
    if (log) log.textContent = '$ menunggu perintah';
    setStatus(status, 'Belum dijalankan.', '');
    if (runBtn) runBtn.disabled = false;
  };

  const run = async () => {
    reset();
    const current = generation;
    if (runBtn) runBtn.disabled = true;
    if (breakInput) breakInput.disabled = true;
    const shouldFail = Boolean(breakInput?.checked);
    let logText = '';

    const sequence = [
      { key: 'build', ok: 'selesai', bad: 'gagal', text: '$ forge build\nCompiled 4 files successfully.' },
      {
        key: 'test',
        ok: 'lulus',
        bad: 'gagal',
        text:
          '$ forge test\n[PASS] test_DepositUpdatesAccounting()' +
          (shouldFail ? '' : '\n[PASS] test_IncrementUpdatesCount()'),
      },
      {
        key: 'deploy',
        ok: 'sukses',
        bad: 'gagal',
        text: '$ forge script script/DeployMiniVault.s.sol --rpc-url "$RPC" --sender "$AKUN" --unlocked --broadcast\nMiniVault: 0x5FbD...0Aa3',
      },
      {
        key: 'call',
        ok: 'sukses',
        bad: 'gagal',
        text: '$ cast send "$VAULT" "deposit()" --value 1ether --from "$AKUN" --unlocked --rpc-url "$RPC"\nTransaksi masuk blok 2',
      },
      {
        key: 'read',
        ok: 'selesai',
        bad: 'gagal',
        text: '$ cast call "$VAULT" "totalDeposits()(uint256)" --rpc-url "$RPC"\n1000000000000000000',
      },
    ];

    for (let i = 0; i < sequence.length; i++) {
      const item = sequence[i];
      setStep(item.key, 'active', 'jalan');
      setStatus(status, 'Menjalankan ' + item.key + '...', 'is-wait');
      logText += (logText ? '\n\n' : '') + item.text;
      if (log) log.textContent = logText;
      await wait(520);
      if (generation !== current) return;

      const failsHere = shouldFail && item.key === 'test';
      if (failsHere) {
        setStep(item.key, 'bad', 'gagal');
        logText +=
          '\n[FAIL] test_IncrementUpdatesCount()\n  assertEq(2, 1) gagal.\n\nPipeline berhenti. Deploy tidak dijalankan.';
        if (log) log.textContent = logText;
        setStatus(status, 'Pipeline berhenti di test. Deploy diblokir.', 'is-bad');
        if (breakInput) breakInput.disabled = false;
        if (runBtn) runBtn.disabled = false;
        return;
      }

      setStep(item.key, 'ok', item.ok);
    }

    setStatus(status, 'Pipeline selesai: build, test, deploy, panggil, dan baca state berhasil.', 'is-good');
    if (breakInput) breakInput.disabled = false;
    if (runBtn) runBtn.disabled = false;
  };

  if (runBtn) runBtn.addEventListener('click', run);
  if (resetBtn) resetBtn.addEventListener('click', reset);
  reset();
}
