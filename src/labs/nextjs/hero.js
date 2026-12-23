import { $ } from '../../lib/dom';
import { wait } from '../shared/motion';
import { formatEth, parseEthInput, shortAddress } from './format.ts';
import { CHAINS } from './simulation.ts';

export function initHero(sim) {
  const connectBtn = $('#hero-connect');
  const sendBtn = $('#hero-send');
  if (!connectBtn || !sendBtn) return;

  const els = {
    chip: $('#hero-chip'),
    avatar: $('#hero-avatar'),
    account: $('#hero-account'),
    address: $('#hero-address'),
    network: $('#hero-network'),
    eth: $('#hero-eth'),
    vault: $('#hero-vault'),
    note: $('#hero-note'),
  };

  let busy = false;
  let note = 'Simulasi. Tidak ada wallet nyata yang diminta.';

  const targets = {
    connect: $('#hero-target-connect'),
    address: $('#hero-target-address'),
    balance: $('#hero-target-balance'),
    read: $('#hero-target-read'),
    write: $('#hero-target-write'),
    sign: $('#hero-target-sign'),
    status: $('#hero-target-status'),
    event: $('#hero-target-event'),
  };

  function render() {
    const account = sim.account;
    const chain = CHAINS[sim.chainId];

    if (account) {
      els.chip.textContent = 'terhubung';
      els.chip.className = 'wallet-chip is-on';
      els.avatar.textContent = account.id === 'acc1' ? 'A1' : 'A2';
      els.account.textContent = account.name;
      els.address.textContent = shortAddress(account.address);
      els.eth.textContent = formatEth(account.balanceWei, 4);
      els.vault.textContent = sim.chainId === 1 ? '--' : formatEth(account.vaultWei, 4);
      connectBtn.textContent = 'Ganti akun';
    } else {
      els.chip.textContent = 'belum terhubung';
      els.chip.className = 'wallet-chip';
      els.avatar.textContent = '--';
      els.account.textContent = 'Belum ada akun';
      els.address.textContent = 'Klik hubungkan untuk memulai';
      els.eth.textContent = '0.0000';
      els.vault.textContent = '0.0000';
      connectBtn.textContent = 'Hubungkan';
    }

    els.network.textContent = chain ? chain.name : 'Chain ?';
    els.network.className = 'wallet-chip' + (sim.chainId === 1 ? ' is-warn' : ' is-on');

    for (const [key, el] of Object.entries(targets)) {
      if (el) el.classList.toggle('is-done', sim.milestones.has(key));
    }

    sendBtn.textContent = busy ? 'Menunggu...' : 'Kirim 0.01 ETH';
    sendBtn.disabled = busy || !account || sim.chainId === 1;
    connectBtn.disabled = busy;
    els.note.textContent =
      sim.chainId === 1 ? 'Mainnet hanya untuk simulasi salah jaringan. Pindah di Lab 04.' : note;
  }

  connectBtn.addEventListener('click', async () => {
    if (busy) return;
    busy = true;

    if (!sim.account) {
      note = 'Menunggu persetujuan wallet (simulasi)...';
      render();
      await wait(800);
      sim.connect('acc1');
      note = 'Akun uji 1 terhubung. Saldo dan saldo vault dibaca dari state simulasi.';
      busy = false;
      render();
      return;
    }

    const next = sim.connectedId === 'acc1' ? 'acc2' : 'acc1';
    const account = sim.accounts.find((item) => item.id === next);
    sim.connect(next);
    note = 'Akun berganti ke ' + account.name + '. Perhatikan semua angka ikut berubah.';
    busy = false;
    render();
  });

  sendBtn.addEventListener('click', async () => {
    if (busy) return;
    const account = sim.account;
    if (!account) {
      note = 'Hubungkan wallet dulu sebelum mengirim transaksi.';
      render();
      return;
    }
    if (sim.chainId === 1) {
      note = 'Wallet berada di Ethereum mainnet. Lab ini hanya mengizinkan Sepolia atau Anvil.';
      render();
      return;
    }

    const context = sim.context;
    busy = true;
    note = 'Menunggu wallet menandatangani deposit 0.01 ETH (simulasi)...';
    render();
    await wait(900);
    note = 'Transaksi dikirim. Menunggu receipt...';
    render();
    await wait(1100);

    try {
      if (sim.context !== context) throw new Error('Akun atau jaringan berubah. Simulasi dihentikan.');
      const result = sim.deposit(account.id, parseEthInput('0.01'));
      note =
        'Berhasil di blok ' +
        result.block.toString() +
        '. Hash ' +
        result.hash.slice(0, 18) +
        '... dan event baru ditambahkan.';
    } catch (error) {
      note = toSimMessage(error);
    }

    busy = false;
    render();
  });

  function toSimMessage(error) {
    if (error instanceof Error) return error.message;
    return String(error);
  }

  sim.on(render);
  render();
}
