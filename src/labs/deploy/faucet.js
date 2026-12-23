import { $ } from '../../lib/dom';

export function initFaucetLab() {
  const input = $('#faucet-address');
  const profile = $('#faucet-profile');
  const activity = $('#faucet-activity');
  const low = $('#faucet-low');
  const sepolia = $('#faucet-sepolia');
  const check = $('#faucet-check');
  const reset = $('#faucet-reset');
  const status = $('#faucet-status');
  const format = $('#faucet-format');
  const risk = $('#faucet-risk');
  const next = $('#faucet-next');
  if (!input || !check || !status) return;

  const zeros = /^0x0{40}$/i;

  const evaluate = () => {
    const value = input.value.trim();
    const valid = /^0x[a-fA-F0-9]{40}$/.test(value);
    const zero = zeros.test(value);
    const isDev = profile.value === 'dev';
    const conditions = [valid && !zero, isDev, activity.checked, low.checked, sepolia.checked];
    const missing = [];

    if (!valid) missing.push('format alamat belum valid');
    else if (zero) missing.push('ganti alamat nol dengan alamat akun latihan');

    if (!isDev)
      missing.push(profile.value === 'main' ? 'jangan memakai wallet utama' : 'status wallet belum jelas');
    if (!activity.checked) missing.push('periksa syarat akun di faucet pilihan');
    if (!low.checked) missing.push('periksa kuota dan masa tunggu');
    if (!sepolia.checked) missing.push('faucet belum dipastikan menargetkan Sepolia');

    format.textContent = valid ? (zero ? 'valid tetapi alamat nol' : 'valid, 42 karakter') : 'belum valid';
    risk.textContent = !valid || zero || !isDev ? 'periksa alamat dan akun' : 'akun latihan dipilih';
    next.textContent = conditions.every(Boolean)
      ? 'buka faucet resmi, tempel alamat, selesaikan verifikasi'
      : missing[0];

    if (conditions.every(Boolean)) {
      status.textContent =
        'Checklist lengkap (simulasi). Periksa alamat utuh di wallet. Faucet menentukan kelayakan akhir.';
      status.className = 'status is-good';
    } else {
      status.textContent = 'Belum siap: ' + missing.join('; ') + '.';
      status.className = 'status is-bad';
    }
  };

  check.addEventListener('click', evaluate);

  [activity, low, sepolia, profile].forEach((el) => {
    el.addEventListener('change', () => {
      if (status.textContent !== 'Belum ada pemeriksaan.') evaluate();
    });
  });

  input.addEventListener('input', () => {
    if (status.textContent !== 'Belum ada pemeriksaan.') evaluate();
  });

  if (reset) {
    reset.addEventListener('click', () => {
      input.value = '';
      profile.value = 'dev';
      activity.checked = false;
      low.checked = false;
      sepolia.checked = false;
      status.textContent = 'Belum ada pemeriksaan.';
      status.className = 'status';
      format.textContent = 'belum diperiksa';
      risk.textContent = 'belum diperiksa';
      next.textContent = 'isi data di atas';
      input.focus();
    });
  }
}
