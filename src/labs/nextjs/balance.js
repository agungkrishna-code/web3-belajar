import { $ } from '../../lib/dom';
import { wait } from '../shared/motion';
import { formatEth, shortAddress } from './format.ts';
import { setStatus } from '../shared/status';
import { CHAINS } from './simulation.ts';

export function initBalanceLab(sim) {
  const host = $('#lab-balance');
  if (!host) return;

  const owner = $('#balance-owner');
  const meta = $('#balance-meta');
  const refresh = $('#balance-refresh');
  const ethEl = $('#balance-eth');
  const weiEl = $('#balance-wei');
  const blockEl = $('#balance-block');
  const status = $('#balance-status');

  let hasRead = false;
  let lastAccount = null;
  let busy = false;

  function render() {
    const account = sim.account;
    const chain = CHAINS[sim.chainId];

    owner.textContent = account
      ? account.name + ' \u00b7 ' + shortAddress(account.address)
      : 'Belum terhubung';
    meta.textContent = account
      ? 'Chain: ' + (chain ? chain.name : '?') + ' \u00b7 sumber: RPC simulasi'
      : 'Hubungkan wallet di Lab 04 untuk memulai.';

    if (lastAccount !== sim.context) {
      hasRead = false;
      lastAccount = sim.context;
      ethEl.textContent = '--';
      weiEl.textContent = '--';
      blockEl.textContent = '--';
      setStatus(
        status,
        account ? 'Akun atau jaringan berubah. Baca saldo untuk memperbarui.' : 'Hubungkan wallet di Lab 04.',
        '',
      );
    } else if (hasRead && account) {
      ethEl.textContent = formatEth(account.balanceWei, 6);
      weiEl.textContent = account.balanceWei.toString();
      blockEl.textContent = sim.block.toString();
    }
  }

  refresh.addEventListener('click', async () => {
    const account = sim.account;
    if (!account) {
      setStatus(status, 'Hubungkan wallet dulu. Tanpa address, tidak ada saldo yang bisa dibaca.', 'is-bad');
      return;
    }
    if (busy) return;

    busy = true;
    refresh.disabled = true;
    const context = sim.context;
    setStatus(status, 'Mengirim eth_getBalance ke RPC simulasi...', 'is-wait');
    await wait(600);

    if (sim.context !== context) {
      busy = false;
      refresh.disabled = false;
      return;
    }
    hasRead = true;
    ethEl.textContent = formatEth(account.balanceWei, 6);
    weiEl.textContent = account.balanceWei.toString();
    blockEl.textContent = sim.block.toString();
    setStatus(
      status,
      'Saldo dibaca dari state simulasi. Nilai wei dan ETH berasal dari angka yang sama.',
      'is-good',
    );
    sim.mark('balance');
    busy = false;
    refresh.disabled = false;
    render();
  });

  sim.on(render);
  render();
}
