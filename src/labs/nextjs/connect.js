import { $, $$ } from '../../lib/dom';
import { wait } from '../shared/motion';
import { formatEth, shortAddress } from './format.ts';
import { setStatus } from '../shared/status';
import { CHAINS } from './simulation.ts';

export function initConnectLab(sim) {
  const host = $('#lab-connect');
  if (!host) return;

  const addressEl = $('#connect-address');
  const metaEl = $('#connect-meta');
  const connectBtn = $('#connect-btn');
  const picker = $('#connect-accounts');
  const provider = $('[data-connect-provider]', host);
  const rejectBtn = $('[data-connect-reject]', host);
  const disconnectBtn = $('#connect-disconnect');
  const accountBtn = $('#connect-account');
  const status = $('#connect-status');

  let busy = false;

  function render() {
    const account = sim.account;
    const chain = CHAINS[sim.chainId];

    addressEl.textContent = account ? shortAddress(account.address) : 'Belum terhubung';
    metaEl.textContent =
      'Wallet: ' +
      provider.value +
      ' (simulasi) \u00b7 Chain: ' +
      chain.name +
      (sim.chainId === 1 ? ' \u00b7 pilih Sepolia atau Anvil' : '');

    provider.disabled = busy || !!account || !picker.hidden;
    picker.style.display = picker.hidden ? 'none' : '';
    rejectBtn.hidden = picker.hidden;
    rejectBtn.style.display = picker.hidden ? 'none' : '';

    disconnectBtn.disabled = busy || !account;
    accountBtn.disabled = busy || !account || !picker.hidden;
    connectBtn.disabled = busy || Boolean(account) || !picker.hidden;
    connectBtn.textContent = busy ? 'Menunggu wallet...' : account ? 'Terhubung' : 'Hubungkan wallet';

    $$('[data-connect-chain]', host).forEach((button) => {
      button.setAttribute(
        'aria-pressed',
        Number(button.dataset.connectChain) === sim.chainId ? 'true' : 'false',
      );
    });

    $$('[data-account]', picker).forEach((button) => {
      const item = sim.accounts.find((candidate) => candidate.id === button.dataset.account);
      const label = button.querySelector('span');
      if (item && label) {
        label.textContent = shortAddress(item.address) + ' \u00b7 ' + formatEth(item.balanceWei, 3) + ' ETH';
      }
    });
  }

  function openPicker() {
    picker.hidden = false;
    render();
    setStatus(status, provider.value + ' (simulasi): pilih akun atau tolak permintaan.', 'is-wait');
    $('[data-account]', picker).focus();
  }

  provider.addEventListener('change', render);
  rejectBtn.addEventListener('click', () => {
    picker.hidden = true;
    render();
    setStatus(status, 'Permintaan dibatalkan di wallet (4001). Koneksi sebelumnya tidak berubah.', '');
    (sim.account ? accountBtn : connectBtn).focus();
  });

  connectBtn.addEventListener('click', () => {
    if (busy || sim.account) return;
    openPicker();
  });

  accountBtn.addEventListener('click', () => {
    if (busy || !sim.account) return;
    openPicker();
  });

  $$('[data-account]', picker).forEach((button) => {
    button.addEventListener('click', async () => {
      if (busy) return;
      busy = true;
      picker.hidden = true;
      setStatus(status, 'Menunggu persetujuan wallet (simulasi)...', 'is-wait');
      render();
      await wait(850);
      sim.connect(button.dataset.account);
      const account = sim.account;
      setStatus(
        status,
        'Terhubung ke ' +
          account.name +
          ' (' +
          shortAddress(account.address) +
          '). Lab lain memakai akun yang sama.',
        'is-good',
      );
      busy = false;
      render();
      accountBtn.focus();
    });
  });

  disconnectBtn.addEventListener('click', () => {
    sim.disconnect();
    picker.hidden = true;
    setStatus(
      status,
      'Koneksi diputuskan dari sisi aplikasi. Wallet tetap ada; aplikasi berhenti meminta data.',
      '',
    );
    render();
  });

  $$('[data-connect-chain]', host).forEach((button) => {
    button.addEventListener('click', () => {
      const chainId = Number(button.dataset.connectChain);
      sim.setChain(chainId);
      if (chainId === 1) {
        setStatus(
          status,
          'Wallet berpindah ke Ethereum mainnet. Aplikasi ini hanya mengizinkan Sepolia dan Anvil untuk transaksi.',
          'is-bad',
        );
      } else {
        setStatus(
          status,
          'Wallet berpindah ke ' + CHAINS[chainId].name + '. Saldo dan kontrak mengikuti chain yang sama.',
          'is-good',
        );
      }
      render();
    });
  });

  sim.on(render);
  render();
}
