import { $, $$, toast } from '../../lib/dom';
import { wait } from '../shared/motion';
import { compiler, evm } from '../shared/compiler';

export function initDeployLab() {
  const run = $('#deploy-run');
  const reset = $('#deploy-reset');
  const term = $('#deploy-term');
  const pipeline = $('#deploy-pipeline');
  const status = $('#deploy-status');
  const address = $('#deploy-address');
  const hash = $('#deploy-hash');
  const block = $('#deploy-block');
  const tool = $('#deploy-tool');
  const owner = $('#deploy-owner');
  const checks = ['#deploy-chain', '#deploy-balance', '#deploy-dry', '#deploy-verify', '#deploy-clean'].map(
    (sel) => $(sel),
  );
  if (!run || !pipeline || !term) return;

  let token = 0;

  const step = (name, state, label) => {
    const el = $('[data-deploy-step="' + name + '"]', pipeline);
    if (!el) return;
    el.classList.remove('is-idle', 'is-active', 'is-ok', 'is-bad');
    el.classList.add(state);
    const stateEl = $('.pipe-state', el);
    if (stateEl && label) stateEl.textContent = label;
  };

  const resetSteps = () => {
    $$('[data-deploy-step]', pipeline).forEach((el) => {
      el.classList.remove('is-idle', 'is-active', 'is-ok', 'is-bad');
      el.classList.add('is-idle');
      const stateEl = $('.pipe-state', el);
      if (stateEl) stateEl.textContent = 'menunggu';
    });
    term.textContent = 'Menunggu perintah.';
    if (status) status.textContent = 'belum dijalankan';
    if (address) address.textContent = 'belum ada';
    if (hash) hash.textContent = 'belum ada';
    if (block) block.textContent = 'belum ada';
  };

  const fakeHex = (bytes) => {
    const arr = new Uint8Array(bytes);
    if (window.crypto?.getRandomValues) window.crypto.getRandomValues(arr);
    else for (let i = 0; i < arr.length; i += 1) arr[i] = Math.floor(Math.random() * 256);
    return Array.from(arr)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  };

  const append = (line) => {
    term.textContent = term.textContent === 'Menunggu perintah.' ? line : term.textContent + '\n' + line;
  };

  run.addEventListener('click', async () => {
    if (run.disabled) return;
    token += 1;
    const current = token;
    resetSteps();
    run.disabled = true;
    const method = {
      forge: 'Foundry: script dengan --account deployer-dev',
      create: 'forge create dengan --account deployer-dev',
      remix: 'Remix: Browser Extension dan akun latihan',
      hardhat: 'Hardhat Ignition: akun dari keystore Hardhat',
    }[tool.value];

    const missing = [];
    for (const check of checks) {
      if (!check.checked)
        missing.push('belum dikonfirmasi: ' + $('strong', check.closest('label')).textContent);
    }
    if (owner.value === 'zero') missing.push('owner tidak boleh alamat nol');
    if (owner.value === 'unknown') missing.push('owner belum ditentukan');

    step('check', 'is-active', 'memeriksa');
    append('Simulasi Ethereum Sepolia. ' + method);
    await wait(500);
    if (current !== token) return;

    if (missing.length) {
      step('check', 'is-bad', 'gagal');
      append('✗ ' + missing.join('; '));
      append('Deploy dibatalkan sebelum tanda tangan. Tidak ada transaksi.');
      if (status) status.textContent = 'dibatalkan: ' + missing.join('; ');
      run.disabled = false;
      return;
    }

    step('check', 'is-ok', 'lulus');
    append('✓ chain 11155111, saldo cukup, dry run lulus, verifikasi siap');

    step('sign', 'is-active', 'menunggu wallet');
    append('Pengirim transaksi akan menjadi owner awal.');
    await wait(550);
    if (current !== token) return;
    step('sign', 'is-ok', 'ditandatangani');
    append('✓ transaksi ditandatangani (simulasi)');

    step('send', 'is-active', 'mengirim');
    const txHash = '0x' + fakeHex(32);
    if (hash) hash.textContent = txHash;
    append('→ broadcast ke RPC Sepolia');
    await wait(650);
    if (current !== token) return;
    step('send', 'is-ok', 'terkirim');
    append('✓ tx ' + txHash.slice(0, 12) + '...');

    step('mine', 'is-active', 'menunggu blok');
    append('… menunggu receipt');
    await wait(750);
    if (current !== token) return;
    const contract = '0x' + fakeHex(20);
    const blockNumber = 7842000 + Math.floor(Math.random() * 20000);
    if (address) address.textContent = contract;
    if (block) block.textContent = String(blockNumber);
    if (status) status.textContent = 'mined, menunggu verifikasi';
    step('mine', 'is-ok', 'mined');
    append('✓ blok ' + blockNumber + ', status 0x1');
    append('✓ contract ' + contract);

    step('verify', 'is-active', 'mengirim source');
    append(`Verifikasi MiniVault: solc ${compiler}, ${evm}, optimizer 200, tanpa argumen constructor.`);
    await wait(700);
    if (current !== token) return;
    step('verify', 'is-ok', 'terverifikasi');
    if (status) status.textContent = 'sukses (simulasi)';
    append('✓ source cocok, kontrak terverifikasi');
    append('Bandingkan owner() dengan pengirim. Alamat simulasi tidak berlaku di jaringan.');
    run.disabled = false;
    toast('Deploy simulasi selesai.');
  });

  for (const field of [tool, owner, ...checks]) {
    field.addEventListener('change', () => {
      token += 1;
      resetSteps();
      run.disabled = false;
    });
  }

  if (reset) {
    reset.addEventListener('click', () => {
      token += 1;
      resetSteps();
      run.disabled = false;
      $$('input[type=checkbox]', $('#lab-deploy')).forEach((el) => {
        el.checked = true;
      });
      tool.value = 'forge';
      owner.value = 'dev';
    });
  }

  resetSteps();
}
