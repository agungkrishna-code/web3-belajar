import { $, escapeHtml, toast } from '../../lib/dom';

export function initChainLab() {
  const wallet = $('#wallet-chain');
  const app = $('#app-chain');
  const walletCard = $('#wallet-chain-card');
  const appCard = $('#app-chain-card');
  const check = $('#chain-check');
  const switchBtn = $('#chain-switch');
  const status = $('#chain-status');
  if (!wallet || !app || !walletCard || !appCard || !status) return;

  const info = {
    11155111: { name: 'Sepolia', note: 'Jaringan latihan yang diharapkan aplikasi ini.' },
    84532: { name: 'Base Sepolia', note: 'L2 dengan RPC, saldo dan deployment tersendiri.' },
    1: { name: 'Ethereum Mainnet', note: 'Dana nyata. Jangan dipakai untuk latihan.' },
    31337: { name: 'Anvil', note: 'Hanya ada di komputermu dan tidak sama dengan Sepolia.' },
  };

  const renderCards = () => {
    const w = info[wallet.value];
    const a = info[app.value];
    walletCard.innerHTML =
      '<strong>Wallet</strong><span>' +
      escapeHtml(w.name) +
      ', chain ' +
      wallet.value +
      '. ' +
      escapeHtml(w.note) +
      '</span>';
    appCard.innerHTML =
      '<strong>Aplikasi</strong><span>' +
      escapeHtml(a.name) +
      ', chain ' +
      app.value +
      '. ' +
      escapeHtml(a.note) +
      '</span>';
    const allowed = wallet.value === app.value && app.value !== '1';
    walletCard.classList.toggle('is-bad', !allowed);
    walletCard.classList.toggle('is-ok', allowed);
    appCard.classList.toggle('is-bad', app.value === '1');
    appCard.classList.toggle('is-ok', allowed);
    switchBtn.disabled = app.value === '1' || wallet.value === app.value;
  };

  const evaluate = (announce) => {
    const equal = wallet.value === app.value;
    renderCards();
    if (app.value === '1') {
      status.textContent =
        'Hentikan latihan. Ubah target aplikasi ke testnet atau Anvil, meski wallet juga berada di mainnet.';
      status.className = 'status is-bad';
    } else if (equal) {
      status.textContent =
        'Chain cocok. Periksa juga alamat, ABI dan saldo di ' + info[app.value].name + ' (simulasi).';
      status.className = 'status is-good';
    } else {
      status.textContent =
        'Chain tidak cocok. Jangan kirim transaksi. Minta wallet pindah ke ' +
        info[app.value].name +
        ' dan tangani penolakan.';
      status.className = 'status is-bad';
    }
    if (announce)
      toast(app.value === '1' ? 'Mainnet diblokir.' : equal ? 'Chain cocok.' : 'Chain tidak cocok.');
  };

  check.addEventListener('click', () => evaluate(true));

  [wallet, app].forEach((el) => {
    el.addEventListener('change', () => evaluate(false));
  });

  if (switchBtn) {
    switchBtn.addEventListener('click', () => {
      wallet.value = app.value;
      evaluate(false);
      status.textContent =
        'Chain cocok. Wallet dipindah ke ' +
        info[app.value].name +
        ' (simulasi). Di aplikasi nyata, wallet bisa menolak.';
      status.className = 'status is-good';
    });
  }

  renderCards();
}
