import { $, $$, escapeHtml } from '../../lib/dom';

export function initNftLab() {
  const wrap = $('#lab-erc721');
  if (!wrap) return;

  const mint = $('#nft-mint');
  const status = $('#nft-status');
  const list = $('#nft-list');
  const transferWrap = $('#nft-transfer-wrap');
  const idInput = $('#nft-id');
  const action = $('#nft-action');
  const target = $('#nft-target');
  const run = $('#nft-run');
  const accountButtons = $$('[data-nft-account]', wrap);

  const names = { alice: 'Alice', bob: 'Bob', carol: 'Carol' };
  let account = 'alice';
  let nextId = 1;
  const tokens = [];

  const render = () => {
    if (!tokens.length) {
      list.innerHTML =
        '<li><span class="row-main">Belum ada token.</span><span class="row-meta">totalMinted 0</span></li>';
      if (transferWrap) transferWrap.hidden = true;
      return;
    }

    list.innerHTML = tokens
      .map((token) => {
        const approved = token.approved ? ' · approved ' + names[token.approved] : '';
        return (
          '<li><span class="row-main">#' +
          token.id +
          ' · ' +
          names[token.owner] +
          '</span>' +
          '<span class="row-meta">' +
          escapeHtml(token.uri) +
          approved +
          '</span></li>'
        );
      })
      .join('');

    if (transferWrap) transferWrap.hidden = false;
    if (idInput && !tokens.some((token) => token.id === Number(idInput.value))) {
      idInput.value = String(tokens[tokens.length - 1].id);
    }
  };

  accountButtons.forEach((button) => {
    button.addEventListener('click', () => {
      account = button.dataset.nftAccount;
      accountButtons.forEach((item) => item.setAttribute('aria-pressed', item === button ? 'true' : 'false'));
      status.textContent = 'Akun aktif: ' + names[account] + '. Mint akan mengirim token ke akun ini.';
      status.className = 'status';
    });
  });

  if (mint) {
    mint.addEventListener('click', () => {
      if (nextId > 5) {
        status.textContent = 'revert SoldOut(). Kelima token latihan sudah dicetak.';
        status.className = 'status is-bad';
        return;
      }
      const token = {
        id: nextId++,
        owner: account,
        uri: 'ipfs://koleksi-belajar/' + (nextId - 1) + '.json',
        approved: null,
      };
      tokens.push(token);
      render();
      status.textContent =
        '_safeMint(' +
        names[account] +
        ', ' +
        token.id +
        ') dan _setTokenURI berhasil. tokenURI: ' +
        token.uri;
      status.className = 'status is-good';
    });
  }

  if (run && idInput && action && target) {
    run.addEventListener('click', () => {
      const id = Number(idInput.value);
      const token = tokens.find((item) => item.id === id);
      const to = target.value;

      if (!token) {
        status.textContent = 'Pilih id token yang sudah dicetak.';
        status.className = 'status is-bad';
        return;
      }

      if (action.value === 'approve') {
        if (token.owner !== account) {
          status.textContent = 'Pilih pemilik token. Lab ini hanya menyimulasikan izin per token.';
          status.className = 'status is-bad';
          return;
        }
        token.approved = to;
        render();
        status.textContent =
          'approve(' + names[to] + ', ' + id + '). ' + names[to] + ' sekarang boleh memindahkan token ini.';
        status.className = 'status is-good';
        return;
      }

      if (token.owner !== account && token.approved !== account) {
        status.textContent = 'revert: pemanggil bukan owner atau approved operator.';
        status.className = 'status is-bad';
        return;
      }
      const before = token.owner;
      token.owner = to;
      token.approved = null;
      render();
      status.textContent =
        'safeTransferFrom(' + names[before] + ' → ' + names[to] + ', ' + id + '). Izin per token dihapus.';
      status.className = 'status is-good';
    });
  }

  render();
}
