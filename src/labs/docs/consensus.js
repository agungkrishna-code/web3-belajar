import { $ } from '../../lib/dom';
import { wait } from '../shared/motion';
import { SHA256 } from './sha256.js';
import { formatNumber } from './units.ts';

export function initConsensusLab() {
  const mineButton = $('#pow-mine');
  const powStatus = $('#pow-status');
  const powResult = $('#pow-result');
  const runPos = $('#pos-run');
  const meters = $('#pos-meters');
  const posStatus = $('#pos-status');
  const stakeInputs = [$('#stake-1'), $('#stake-2'), $('#stake-3')].filter(Boolean);
  if (!mineButton || !powStatus || !powResult) return;

  mineButton.addEventListener('click', async () => {
    mineButton.disabled = true;
    powStatus.className = 'status is-wait';
    powStatus.textContent = 'Mencari nonce dengan hash yang diawali 000...';
    await wait(0);

    try {
      const prefix = 'blok-demo|transaksi-set|';
      const target = '000';
      const start = performance.now();
      let nonce = 0;
      let hash = '';

      while (nonce < 3000000) {
        hash = SHA256(prefix + nonce);
        if (hash.startsWith(target)) break;
        nonce += 1;
      }

      const elapsed = Math.round(performance.now() - start);

      if (!hash.startsWith(target)) {
        powStatus.className = 'status is-bad';
        powStatus.textContent = 'Tidak ditemukan dalam batas percobaan. Coba lagi.';
      } else {
        powStatus.className = 'status is-good';
        powStatus.textContent =
          'Blok ditemukan setelah ' +
          formatNumber(nonce + 1) +
          ' percobaan dalam ' +
          elapsed +
          ' ms. Inilah kerja yang membuat penulisan blok mahal.';
        powResult.textContent = 'hash: ' + hash + '\nnonce: ' + nonce + '\nwaktu: ' + elapsed + ' ms';
      }
    } catch (error) {
      powStatus.className = 'status is-bad';
      powStatus.textContent = 'Gagal menambang: ' + (error.message || error);
    } finally {
      mineButton.disabled = false;
    }
  });

  if (!runPos || !meters || !posStatus) return;

  const labels = ['Validator A', 'Validator B', 'Validator C'];
  let counts = [0, 0, 0];

  const stakes = () =>
    stakeInputs.map((input) => {
      const value = input.valueAsNumber;
      return Number.isSafeInteger(value) && value >= 0 ? value : 0;
    });
  const totalStake = () => stakes().reduce((sum, value) => sum + value, 0);

  const renderMeters = () => {
    const invalid = stakeInputs.some(
      (input) => !Number.isSafeInteger(input.valueAsNumber) || input.valueAsNumber < 0,
    );
    runPos.disabled = invalid;
    if (invalid) {
      meters.textContent = '';
      posStatus.textContent = 'Isi tiap bobot dengan bilangan bulat nol atau lebih.';
      posStatus.className = 'status is-bad';
      return;
    }
    const values = stakes();
    const total = totalStake();
    meters.innerHTML = labels
      .map((label, index) => {
        const percent = total > 0 ? (values[index] / total) * 100 : 0;
        return (
          '<li>' +
          '<div class="meter-head"><span>' +
          label +
          '</span><strong>' +
          formatNumber(percent, 1) +
          '%' +
          (counts[index] ? ' · ' + counts[index] + ' slot' : '') +
          '</strong></div>' +
          '<div class="meter"><span style="width:' +
          percent +
          '%"></span></div>' +
          '</li>'
        );
      })
      .join('');
  };

  const randomUnit = () => {
    const buffer = new Uint32Array(1);
    window.crypto.getRandomValues(buffer);
    return buffer[0] / 4294967296;
  };

  runPos.addEventListener('click', () => {
    const values = stakes();
    const total = totalStake();
    if (total <= 0) {
      posStatus.className = 'status is-bad';
      posStatus.textContent =
        'Total stake harus lebih dari 0. Tanpa stake, tidak ada bobot untuk memilih validator.';
      return;
    }

    counts = [0, 0, 0];
    for (let slot = 0; slot < 20; slot += 1) {
      let pick = randomUnit() * total;
      let chosen = 0;
      for (let index = 0; index < values.length; index += 1) {
        pick -= values[index];
        if (pick < 0) {
          chosen = index;
          break;
        }
      }
      counts[chosen] += 1;
    }

    renderMeters();
    posStatus.className = 'status is-good';
    posStatus.textContent =
      '20 slot dipilih: ' +
      labels.map((label, index) => label + ' ' + counts[index]).join(', ') +
      '. Hasil 20 slot bisa berbeda dari peluang jangka panjang.';
  });

  stakeInputs.forEach((input) =>
    input.addEventListener('input', () => {
      counts = [0, 0, 0];
      posStatus.textContent = '';
      posStatus.className = 'status';
      renderMeters();
    }),
  );

  renderMeters();
}
