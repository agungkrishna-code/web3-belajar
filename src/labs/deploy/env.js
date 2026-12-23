import { $ } from '../../lib/dom';
import { compiler, evm } from '../shared/compiler';

export function initEnvLab() {
  const fields = {
    rpc: $('#env-rpc'),
    key: $('#env-key'),
    gitignore: $('#env-gitignore'),
    keystore: $('#env-keystore'),
    chain: $('#env-chain'),
    publicKey: $('#env-public'),
  };
  const preview = $('#env-preview');
  const status = $('#env-status');
  const reset = $('#env-reset');
  if (!preview || !status) return;

  const render = () => {
    const missing = [];
    if (!fields.rpc.checked) missing.push('RPC URL belum dibaca dari environment');
    if (!fields.key.checked) missing.push('API key verifikasi masih berisiko');
    if (!fields.gitignore.checked) missing.push('.env belum masuk .gitignore');
    if (!fields.keystore.checked) missing.push('akun deploy belum memakai keystore');
    if (!fields.chain.checked) missing.push('chain ID belum diperiksa');
    if (!fields.publicKey.checked) missing.push('secret di frontend belum diperiksa');

    const lines = [
      '# .env (contoh, jangan di-commit)',
      'SEPOLIA_RPC_URL=' + (fields.rpc.checked ? 'GANTI_DENGAN_URL_RPC' : ''),
      'ETHERSCAN_API_KEY=' + (fields.key.checked ? 'GANTI_DENGAN_KEY' : ''),
      'DEV_ADDRESS=GANTI_DENGAN_ALAMAT_DEPLOYER',
      '# PRIVATE_KEY tidak ditulis di file ini',
      '',
      '# foundry.toml',
      '[profile.default]',
      `solc = "${compiler}"`,
      `evm_version = "${evm}"`,
      'optimizer = true',
      'optimizer_runs = 200',
      'via_ir = false',
      '[rpc_endpoints]',
      'sepolia = ' + (fields.rpc.checked ? `"\${SEPOLIA_RPC_URL}"` : '"https://..."'),
      '',
      '[etherscan]',
      'sepolia = { key = ' +
        (fields.key.checked ? `"\${ETHERSCAN_API_KEY}"` : '"GANTI_DENGAN_KEY"') +
        ', chain = 11155111 }',
      '',
      '# catatan',
      '- deploy memakai: ' +
        (fields.keystore.checked ? 'cast wallet / --account' : 'private key mentah (tidak disarankan)'),
      '- chain check: ' + (fields.chain.checked ? 'cast chain-id == 11155111' : 'belum dijalankan'),
      '- .env di gitignore: ' + (fields.gitignore.checked ? 'ya' : 'tidak'),
    ];

    if (missing.length) {
      lines.push('');
      lines.push('# PERINGATAN');
      missing.forEach((item) => lines.push('- ' + item));
    }

    preview.textContent = lines.join('\n');
    if (missing.length) {
      status.textContent = missing.length + ' praktik belum aman: ' + missing[0] + '.';
      status.className = 'status is-bad';
    } else {
      status.textContent =
        'Checklist contoh lengkap. Periksa kembali file asli dan pastikan rahasia tidak masuk frontend.';
      status.className = 'status is-good';
    }
  };

  Object.values(fields).forEach((el) => {
    if (el) el.addEventListener('change', render);
  });

  if (reset) {
    reset.addEventListener('click', () => {
      Object.values(fields).forEach((el) => {
        if (el) el.checked = true;
      });
      render();
    });
  }

  render();
}
