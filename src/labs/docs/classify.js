import { $, $$, escapeHtml } from '../../lib/dom';

export function initClassifyLab() {
  const list = $('#classify-list');
  const score = $('#classify-score');
  if (!list || !score) return;

  const items = [
    {
      text: 'Alamat pemilik tiket NFT yang harus bisa diperiksa kontrak lain',
      answer: 'on',
      why: 'Kontrak lain bisa membaca alamat pemilik tiket dari kontrak NFT. Identitas pribadi pengunjung tetap disimpan terpisah.',
    },
    {
      text: 'Foto profil pengguna',
      answer: 'off',
      why: 'Ukuran besar, sering berubah, dan tidak perlu dipercaya bersama oleh jaringan.',
    },
    {
      text: 'Saldo stablecoin ERC-20 pada suatu alamat',
      answer: 'on',
      why: 'Saldo adalah state yang harus konsisten di seluruh jaringan dan bisa dipakai kontrak lain.',
    },
    {
      text: 'Dokumen identitas untuk menebus aset yang ditokenisasi',
      answer: 'off',
      why: 'Penerbit perlu membatasi akses ke dokumen pribadi dan mengikuti aturan penyimpanan data.',
    },
    {
      text: 'Batas belanja token yang diperiksa kontrak ERC-20',
      answer: 'on',
      why: 'Kontrak mencatat allowance untuk pemilik dan spender. Memutus koneksi situs tidak mengubah catatan ini.',
    },
    {
      text: 'Laporan asli dari penitip emas yang mendasari token',
      answer: 'off',
      why: 'Penitip menyimpan dokumen asli di luar blockchain. Hash dokumen bisa dicatat on-chain, tetapi tetap perlu pemeriksaan fisik atas emasnya.',
    },
  ];

  let answered = 0;
  let correct = 0;

  const resetButton = document.createElement('button');
  resetButton.type = 'button';
  resetButton.className = 'btn btn-quiet btn-small classify-reset';
  resetButton.textContent = 'Ulangi lab';
  resetButton.hidden = true;

  const render = () => {
    list.innerHTML = items
      .map((item, index) => {
        return (
          '<div class="classify-item" data-item="' +
          index +
          '">' +
          '<p class="classify-q">' +
          escapeHtml(item.text) +
          '</p>' +
          '<div class="classify-actions">' +
          '<button class="btn btn-quiet btn-small" type="button" data-classify="' +
          index +
          '" data-choice="on">On-chain</button>' +
          '<button class="btn btn-quiet btn-small" type="button" data-classify="' +
          index +
          '" data-choice="off">Off-chain</button>' +
          '</div>' +
          '<p class="classify-feedback" hidden></p>' +
          '</div>'
        );
      })
      .join('');
  };

  const updateScore = () => {
    score.textContent = answered + ' dari ' + items.length + ' dijawab, ' + correct + ' tepat.';
    score.className = 'status ' + (answered === items.length ? 'is-good' : '');
    resetButton.hidden = answered === 0;
  };

  list.addEventListener('click', (event) => {
    const button = event.target.closest('[data-classify]');
    if (!button) return;

    const itemIndex = Number(button.dataset.classify);
    const wrapper = button.closest('.classify-item');
    if (!wrapper || wrapper.dataset.answered === 'true') return;

    const choice = button.dataset.choice;
    const item = items[itemIndex];
    const isCorrect = choice === item.answer;
    const feedback = $('.classify-feedback', wrapper);

    wrapper.dataset.answered = 'true';
    $$('button', wrapper).forEach((btn) => {
      btn.disabled = true;
      if (btn === button) btn.setAttribute('aria-pressed', 'true');
    });

    if (feedback) {
      feedback.hidden = false;
      feedback.className = 'classify-feedback ' + (isCorrect ? 'is-good' : 'is-bad');
      const correctLabel = item.answer === 'on' ? 'On-chain' : 'Off-chain';
      feedback.textContent =
        (isCorrect ? 'Tepat. ' : 'Belum tepat. Jawaban yang lebih umum: ' + correctLabel + '. ') + item.why;
    }

    answered += 1;
    if (isCorrect) correct += 1;
    updateScore();
  });

  resetButton.addEventListener('click', () => {
    answered = 0;
    correct = 0;
    render();
    updateScore();
  });

  render();
  updateScore();
  score.insertAdjacentElement('afterend', resetButton);
}
