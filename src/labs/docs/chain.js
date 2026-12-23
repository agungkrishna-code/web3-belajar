import { $, $$, escapeHtml } from '../../lib/dom';
import { wait } from '../shared/motion';
import { SHA256 } from './sha256.js';
import { formatNumber } from './units.ts';

export function initChainLab() {
  const container = $('#chain-blocks');
  const difficultySelect = $('#chain-difficulty');
  const mineButton = $('#chain-mine-all');
  const resetButton = $('#chain-reset');
  const status = $('#chain-status');
  const result = $('#chain-result');
  if (!container || !difficultySelect || !mineButton) return;

  const ZERO = '0'.repeat(64);
  const SAMPLE = ['Genesis: buku besar dimulai', 'Kirim 0,5 ETH ke 0x1111...', 'Kirim 0,1 ETH ke 0x2222...'];

  let chain = [];
  let mining = false;

  const difficulty = () => Number(difficultySelect.value) || 2;

  const payload = (block) => block.index + '|' + block.data + '|' + block.prevHash + '|' + block.nonce;

  const findNonce = (block) => {
    const target = '0'.repeat(difficulty());
    let nonce = 0;
    while (nonce < 3000000) {
      const hash = SHA256(block.index + '|' + block.data + '|' + block.prevHash + '|' + nonce);
      if (hash.startsWith(target)) return { nonce, hash };
      nonce += 1;
    }
    throw new Error('Batas percobaan habis. Coba kesulitan yang lebih rendah.');
  };

  const build = () => {
    chain = SAMPLE.map((data, index) => ({
      index: index + 1,
      data,
      prevHash: index === 0 ? ZERO : '',
      nonce: 0,
      hash: '',
    }));
  };

  const validity = (block, position) => {
    const expectedPrev = position === 0 ? ZERO : chain[position - 1].hash;
    const prevOk = block.prevHash === expectedPrev;
    const targetOk = block.hash.startsWith('0'.repeat(difficulty()));
    const hashOk = block.hash === SHA256(payload(block));
    return prevOk && targetOk && hashOk;
  };

  const paintValidity = () => {
    let prefixOk = true;
    chain.forEach((block, index) => {
      const ownOk = validity(block, index);
      const ok = ownOk && prefixOk;
      if (!ownOk) prefixOk = false;
      const card = container.querySelector('[data-block="' + index + '"]');
      if (!card) return;
      card.classList.toggle('is-valid', ok);
      card.classList.toggle('is-invalid', !ok);
      const label = $('.block-state', card);
      if (label) label.textContent = ok ? 'Sah' : 'Tidak sah';
    });
    return prefixOk;
  };

  const render = () => {
    container.innerHTML = chain
      .map((block, index) => {
        return (
          '<div class="block-card" data-block="' +
          index +
          '">' +
          '<div class="block-head"><span>Blok ' +
          block.index +
          '</span><span class="block-state">Sah</span></div>' +
          '<div class="block-body">' +
          '<div class="field"><label for="chain-data-' +
          index +
          '">Data blok</label>' +
          '<input id="chain-data-' +
          index +
          '" type="text" data-block-data="' +
          index +
          '" value="' +
          escapeHtml(block.data) +
          '" spellcheck="false">' +
          '</div>' +
          '<p class="block-hash"><strong>prev:</strong> ' +
          escapeHtml(block.prevHash) +
          '</p>' +
          '<p class="block-hash"><strong>nonce:</strong> ' +
          block.nonce +
          ' &nbsp; <strong>hash:</strong> ' +
          escapeHtml(block.hash) +
          '</p>' +
          '</div>' +
          '</div>'
        );
      })
      .join('');
    paintValidity();
  };

  const mineAll = async () => {
    if (mining) return;
    mining = true;
    mineButton.disabled = true;
    resetButton.disabled = true;
    difficultySelect.disabled = true;
    $$('[data-block-data]', container).forEach((input) => {
      input.disabled = true;
    });
    status.className = 'status is-wait';
    status.textContent = 'Menambang ulang seluruh rantai...';
    result.textContent = '';

    try {
      let attempts = 0;
      for (let index = 0; index < chain.length; index += 1) {
        chain[index].prevHash = index === 0 ? ZERO : chain[index - 1].hash;
        const found = findNonce(chain[index]);
        chain[index].nonce = found.nonce;
        chain[index].hash = found.hash;
        attempts += found.nonce + 1;
        status.textContent = 'Menambang blok ' + (index + 1) + ' dari ' + chain.length + '...';
        await wait(0);
      }

      render();
      status.className = 'status is-good';
      status.textContent =
        'Rantai valid: ' + chain.length + ' blok dengan ' + difficulty() + ' nol di depan.';
      result.textContent =
        'Total percobaan nonce: ' +
        formatNumber(attempts) +
        '\nHash blok terakhir: ' +
        chain[chain.length - 1].hash;
    } catch (error) {
      status.className = 'status is-bad';
      status.textContent = error.message || 'Gagal menambang.';
    } finally {
      mining = false;
      mineButton.disabled = false;
      resetButton.disabled = false;
      difficultySelect.disabled = false;
      $$('[data-block-data]', container).forEach((input) => {
        input.disabled = false;
      });
    }
  };

  container.addEventListener('input', (event) => {
    const input = event.target.closest('[data-block-data]');
    if (!input) return;
    const index = Number(input.dataset.blockData);
    chain[index].data = input.value;
    result.textContent = '';
    const allValid = paintValidity();
    status.className = 'status ' + (allValid ? 'is-good' : 'is-bad');
    status.textContent = allValid
      ? 'Rantai valid.'
      : 'Rantai tidak valid. Data berubah, hash tidak cocok lagi. Tambang ulang untuk memperbaiki.';
  });

  mineButton.addEventListener('click', mineAll);

  resetButton.addEventListener('click', () => {
    build();
    mineAll();
  });

  difficultySelect.addEventListener('change', () => {
    mineAll();
  });

  build();
  mineAll();
}
