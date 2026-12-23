import { $ } from '../../lib/dom';
import { wait } from '../shared/motion';
import { formatEth, shortAddress } from './format.ts';
import { setStatus } from '../shared/status';
import { CHAINS } from './simulation.ts';

export function initReadLab(sim) {
  const host = $('#lab-read');
  if (!host) return;

  const fnSelect = $('#read-function');
  const argInput = $('#read-arg');
  const callBtn = $('#read-call');
  const rawEl = $('#read-raw');
  const formattedEl = $('#read-formatted');
  const blockEl = $('#read-block');
  const status = $('#read-status');

  let lastAccount = null;
  let busy = false;

  function syncArg() {
    if (fnSelect.value === 'balanceOf') {
      const account = sim.account;
      argInput.disabled = false;
      argInput.value = account ? shortAddress(account.address) : 'hubungkan wallet dulu';
    } else {
      argInput.value = 'tidak perlu argumen';
      argInput.disabled = true;
    }
  }

  function render() {
    syncArg();
    if (lastAccount !== sim.context) {
      lastAccount = sim.context;
      setStatus(
        status,
        sim.chainId === 1
          ? 'Pilih Anvil atau Sepolia di Lab 04.'
          : 'Baca kontrak di ' + CHAINS[sim.chainId].name + '.',
        '',
      );
      rawEl.textContent = '--';
      formattedEl.textContent = '--';
      blockEl.textContent = '--';
    }
  }

  fnSelect.addEventListener('change', () => {
    rawEl.textContent = '--';
    formattedEl.textContent = '--';
    blockEl.textContent = '--';
    setStatus(status, 'Fungsi berubah. Jalankan panggilan baru.', '');
    syncArg();
  });

  callBtn.addEventListener('click', async () => {
    if (busy) return;
    const fn = fnSelect.value;
    const context = sim.context;
    if (sim.chainId === 1) {
      setStatus(status, 'MiniVault latihan hanya tersedia di Anvil dan Sepolia.', 'is-bad');
      return;
    }

    if (fn === 'balanceOf' && !sim.account) {
      setStatus(status, 'balanceOf membutuhkan address. Hubungkan wallet dulu di Lab 04.', 'is-bad');
      return;
    }

    busy = true;
    callBtn.disabled = true;
    setStatus(status, 'Memanggil ' + fn + ' lewat eth_call...', 'is-wait');
    await wait(650);

    busy = false;
    callBtn.disabled = false;
    if (context !== sim.context || fn !== fnSelect.value) return;
    const value =
      fn === 'balanceOf'
        ? sim.account.vaultWei
        : fn === 'owner'
          ? sim.accounts[0].address
          : fn === 'paused'
            ? false
            : sim.totalDepositsWei;
    rawEl.textContent = value.toString();
    formattedEl.textContent =
      fn === 'owner' ? shortAddress(value) : fn === 'paused' ? 'Vault aktif' : formatEth(value, 18) + ' ETH';
    blockEl.textContent = sim.block.toString();
    setStatus(
      status,
      fn +
        ' di ' +
        CHAINS[sim.chainId].name +
        ' selesai. Pembacaan ini tidak mengubah kontrak atau membebankan biaya gas.',
      'is-good',
    );
    sim.mark('read');
  });

  sim.on(render);
  render();
}
