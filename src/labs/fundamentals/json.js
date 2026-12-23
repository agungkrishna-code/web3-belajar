import { $ } from '../../lib/dom';

export function initJsonLab() {
  const input = $('#json-input');
  const output = $('#json-output');
  const format = $('#json-format');
  const minify = $('#json-minify');
  const validate = $('#json-validate');
  const broken = $('#json-broken');
  const reset = $('#json-reset');
  const status = $('#json-status');
  const meta = $('#json-meta');
  if (!input || !output) return;

  const sample = {
    token: 'Token Contoh',
    symbol: 'CTH',
    chainId: 11155111,
    decimals: 18,
    supplyWei: '1000000000000000000000000',
    verified: true,
    tags: ['erc20', 'testnet'],
    owner: null,
  };

  const describe = (value) => {
    if (Array.isArray(value)) return 'array (' + value.length + ' item)';
    if (value === null) return 'null';
    return typeof value;
  };

  const showError = (error, text) => {
    if (status) {
      status.className = 'status is-bad';
      let detail = error.message;
      const positionMatch = detail.match(/position (\d+)/);
      if (positionMatch && !/line \d+ column \d+/i.test(detail)) {
        const position = Number(positionMatch[1]);
        const before = text.slice(0, position);
        const line = before.split('\n').length;
        const column = position - before.lastIndexOf('\n');
        detail += ' (baris ' + line + ', kolom ' + column + ')';
      }
      status.textContent = 'JSON tidak valid: ' + detail;
    }
    output.textContent = 'Tidak ada output. Perbaiki teks JSON lalu periksa lagi.';
    if (meta) meta.textContent = '0 karakter';
  };

  const parse = () => JSON.parse(input.value);

  const renderParsed = (value) => {
    output.textContent = JSON.stringify(value, null, 2);
    const keys = value && typeof value === 'object' && !Array.isArray(value) ? Object.keys(value) : [];
    if (meta) {
      meta.textContent =
        describe(value) + ' · ' + keys.length + ' kunci · ' + new Blob([input.value]).size + ' byte';
    }
    if (status) {
      status.className = 'status is-good';
      status.textContent = 'Sintaks JSON valid. Pilih Periksa untuk menguji data token.';
    }
  };

  const action = (kind) => {
    const text = input.value;
    if (!text.trim()) {
      output.textContent = '';
      if (meta) meta.textContent = '0 karakter';
      if (status) {
        status.className = 'status is-bad';
        status.textContent = 'Editor masih kosong.';
      }
      return;
    }
    try {
      const value = parse();
      if (kind === 'minify') {
        output.textContent = JSON.stringify(value);
        if (status) {
          status.className = 'status is-good';
          status.textContent = 'Sintaks JSON valid. Hasil ditulis tanpa spasi tambahan.';
        }
        if (meta)
          meta.textContent = describe(value) + ' · ' + new Blob([JSON.stringify(value)]).size + ' byte';
      } else {
        renderParsed(value);
        if (kind === 'validate' && status) {
          let problem = '';
          if (!value || typeof value !== 'object' || Array.isArray(value)) {
            problem = 'Masukkan satu objek token.';
          } else if (typeof value.symbol !== 'string' || !value.symbol.trim()) {
            problem = 'symbol harus berupa teks berisi simbol aset.';
          } else if (!Number.isInteger(value.decimals) || value.decimals < 0 || value.decimals > 18) {
            problem = 'decimals harus berupa bilangan bulat dari 0 sampai 18.';
          } else if (typeof value.supplyWei !== 'string' || !/^\d{1,78}$/.test(value.supplyWei)) {
            problem = 'supplyWei harus berupa teks berisi 1 sampai 78 digit.';
          } else if (BigInt(value.supplyWei) >= 2n ** 256n) {
            problem = 'supplyWei melebihi batas uint256.';
          }
          status.className = 'status ' + (problem ? 'is-bad' : 'is-good');
          status.textContent = problem
            ? 'Sintaks JSON valid. ' + problem
            : 'symbol, decimals, dan supplyWei sesuai aturan latihan.';
        }
      }
    } catch (error) {
      showError(error, text);
    }
  };

  if (format) format.addEventListener('click', () => action('format'));
  if (minify) minify.addEventListener('click', () => action('minify'));
  if (validate) validate.addEventListener('click', () => action('validate'));

  if (broken) {
    broken.addEventListener('click', () => {
      input.value =
        '{\n  "symbol": "CTH",\n  "decimals": 18,\n  "supplyWei": 1000000000000000000000000n,\n  "verified": true\n}';
      action('format');
    });
  }

  if (reset) {
    reset.addEventListener('click', () => {
      input.value = JSON.stringify(sample, null, 2);
      action('format');
    });
  }

  input.addEventListener('input', () => {
    output.textContent = '';
    if (meta) meta.textContent = '';
    if (status) {
      status.className = 'status';
      status.textContent = 'Belum diperiksa. Tekan Rapikan atau Periksa.';
    }
  });

  input.value = JSON.stringify(sample, null, 2);
  action('format');
}
