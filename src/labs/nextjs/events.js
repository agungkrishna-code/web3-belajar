import { $, escapeHtml } from '../../lib/dom';
import { formatEth, parseEthInput, shortAddress } from './format.ts';
import { setStatus } from '../shared/status';
import { CHAINS } from './simulation.ts';

export function initEventLab(sim) {
  const host = $('#lab-events');
  if (!host) return;

  const feed = $('#events-feed');
  const filter = $('#events-filter');
  const toggle = $('#events-toggle');
  const emit = $('#events-emit');
  const watchState = $('#events-watch-state');
  const status = $('#events-status');
  if (!feed || !filter || !toggle || !emit) return;

  let paused = false;
  let pending = 0;
  let lastCount = sim.events.length;
  let lastChain = sim.chainId;

  function renderFeed(freshHash) {
    const selected = filter.value;
    const events = sim.events.filter((event) => selected === 'all' || event.name === selected);

    if (!events.length) {
      feed.innerHTML = '<li class="event-empty">Belum ada event yang cocok dengan filter ini.</li>';
      return;
    }

    feed.innerHTML = events
      .map((event) => {
        const fresh = event.hash === freshHash;
        return (
          '<li class="' +
          (fresh ? 'is-fresh' : '') +
          '">' +
          '<span class="ev-name">' +
          escapeHtml(event.name) +
          '</span>' +
          '<span class="ev-meta">blok <span class="ev-block">' +
          event.block.toString() +
          '</span><br>' +
          escapeHtml(event.hash.slice(0, 10)) +
          '...' +
          '</span>' +
          '<span class="ev-args">akun ' +
          escapeHtml(shortAddress(event.akun)) +
          ' \u00b7 jumlah ' +
          formatEth(event.jumlah, 18) +
          ' ETH</span>' +
          '</li>'
        );
      })
      .join('');
  }

  function renderWatchState() {
    toggle.textContent = paused ? 'Lanjutkan' : 'Jeda';
    toggle.setAttribute('aria-pressed', paused ? 'false' : 'true');
    watchState.textContent = paused
      ? 'Langganan dijeda. Event baru dihitung, tetapi belum ditampilkan.'
      : 'useWatchContractEvent aktif (simulasi).';
  }

  toggle.addEventListener('click', () => {
    paused = !paused;
    renderWatchState();
    if (!paused) {
      renderFeed();
      if (pending > 0) {
        setStatus(status, pending + ' event yang masuk saat jeda sekarang ditampilkan.', 'is-good');
        pending = 0;
      } else {
        setStatus(status, 'Langganan dilanjutkan. Menunggu event baru.', '');
      }
    } else {
      setStatus(status, 'Langganan dijeda. Event baru tidak akan muncul sampai dilanjutkan.', 'is-wait');
    }
  });

  filter.addEventListener('change', () => {
    if (!paused) renderFeed();
    setStatus(
      status,
      'Filter diubah. ' +
        (paused
          ? 'Feed akan diperbarui saat langganan dilanjutkan.'
          : 'Hanya event yang cocok yang ditampilkan.'),
      '',
    );
  });

  emit.addEventListener('click', () => {
    const event = sim.externalDeposit(parseEthInput('0.005'));
    if (!paused) {
      renderFeed(event.hash);
      setStatus(
        status,
        'Deposited diterima: ' +
          formatEth(event.jumlah, 4) +
          ' ETH dari ' +
          shortAddress(event.akun) +
          ' di blok ' +
          event.block.toString() +
          '.',
        'is-good',
      );
    } else {
      setStatus(status, 'Event baru masuk saat jeda. Lanjutkan langganan untuk menampilkannya.', 'is-wait');
    }
  });

  sim.on(() => {
    if (lastChain !== sim.chainId) {
      lastChain = sim.chainId;
      lastCount = sim.events.length;
      pending = 0;
      paused = false;
      emit.disabled = toggle.disabled = sim.chainId === 1;
      renderWatchState();
      renderFeed();
      if (sim.chainId === 1) watchState.textContent = 'Pilih Anvil atau Sepolia di Lab 04.';
      setStatus(status, 'Jaringan simulasi: ' + CHAINS[sim.chainId].name + '.', '');
      return;
    }
    if (paused) {
      if (sim.events.length > lastCount) {
        pending += sim.events.length - lastCount;
        lastCount = sim.events.length;
      }
      return;
    }

    if (sim.events.length > lastCount) {
      const fresh = sim.events[0];
      lastCount = sim.events.length;
      renderFeed(fresh ? fresh.hash : null);
      setStatus(
        status,
        'Event ' + fresh.name + ' diterima di blok ' + fresh.block.toString() + '.',
        'is-good',
      );
    }
  });

  renderWatchState();
  renderFeed();
}
