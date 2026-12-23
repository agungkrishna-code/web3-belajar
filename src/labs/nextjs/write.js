import { $, $$ } from '../../lib/dom';
import { wait } from '../shared/motion';
import { formatEth, parseEthInput, shortAddress } from './format.ts';
import { setStatus } from '../shared/status';
import { CHAINS } from './simulation.ts';

export function initWriteLab(sim) {
  const host = $('#lab-write');
  if (!host) return;

  const amountInput = $('#write-amount');
  const ownerEl = $('#write-owner');
  const calldataEl = $('#write-calldata');
  const gasRow = $('#write-gas');
  const simulateBtn = $('#write-simulate');
  const sendBtn = $('#write-send');
  const resetBtn = $('#write-reset');
  const status = $('#write-status');
  const hashEl = $('#write-hash');
  const txStatusEl = $('#write-txstatus');
  const blockEl = $('#write-block');

  let simulation = null;
  let busy = false;
  let lastContext = sim.context;
  let revision = 0;

  function resetResult() {
    hashEl.textContent = '--';
    hashEl.removeAttribute('title');
    txStatusEl.textContent = '--';
    blockEl.textContent = '--';
  }

  function showGas(estimated) {
    const [gas, fee, chain] = $$('strong', gasRow);
    gas.textContent = estimated ? sim.gasUsed.toString() : '--';
    fee.textContent = estimated ? formatEth(sim.feeWei, 18) + ' ETH' : '--';
    chain.textContent = CHAINS[sim.chainId].name;
  }

  function setBusy(value) {
    busy = value;
    amountInput.disabled = value;
    resetBtn.disabled = value;
    simulateBtn.disabled = value;
    sendBtn.disabled = value || !simulation;
  }

  function invalidate() {
    revision += 1;
    simulation = null;
    calldataEl.textContent = 'Pilih nominal lalu simulasikan.';
    showGas(false);
    setBusy(false);
    resetResult();
  }

  function resetAll() {
    amountInput.value = '0.01';
    invalidate();
    setStatus(status, 'Belum ada simulasi.', '');
    render();
  }

  amountInput.addEventListener('input', () => {
    invalidate();
    setStatus(status, 'Nominal berubah. Simulasikan ulang sebelum mengirim.', '');
  });

  function render() {
    const account = sim.account;
    ownerEl.textContent = account
      ? account.name + ' \u00b7 ' + shortAddress(account.address)
      : 'Belum terhubung';
    if (lastContext !== sim.context) {
      lastContext = sim.context;
      invalidate();
      if (sim.chainId === 1) {
        setStatus(
          status,
          'Wallet berada di Ethereum mainnet. Pindah ke Sepolia atau Anvil untuk mengirim transaksi latihan.',
          'is-bad',
        );
      } else {
        setStatus(
          status,
          account ? 'Akun atau jaringan berubah. Simulasikan ulang.' : 'Hubungkan wallet dulu di Lab 04.',
          '',
        );
      }
    }
  }

  function checkAmount() {
    if (!sim.account) return { error: 'Hubungkan wallet dulu. Tanpa akun, tidak ada pengirim.' };
    if (sim.chainId === 1)
      return { error: 'Pindah ke Sepolia atau Anvil. Lab tidak mengirim transaksi di mainnet.' };

    const amountWei = parseEthInput(amountInput.value);
    if (amountWei === null)
      return {
        error: 'Nominal tidak valid. Gunakan angka dengan titik desimal, maksimal 18 angka di belakang koma.',
      };
    if (amountWei === 0n) return { error: 'ZeroAmount: kontrak menolak deposit 0 ETH.' };
    if (amountWei + sim.feeWei > sim.account.balanceWei) {
      return {
        error:
          'Insufficient funds: saldo ' +
          formatEth(sim.account.balanceWei, 6) +
          ' ETH tidak menutup nominal dan gas.',
      };
    }
    return { amountWei };
  }

  simulateBtn.addEventListener('click', async () => {
    if (busy) return;
    invalidate();
    const ticket = revision;
    setBusy(true);
    calldataEl.textContent = '0xd0e30db0  \u2190 selector deposit()';
    setStatus(status, 'Menjalankan simulasi eth_call dan estimasi gas...', 'is-wait');
    await wait(500);

    if (ticket !== revision) return;
    const result = checkAmount();
    if (result.error) {
      setStatus(status, result.error, 'is-bad');
      setBusy(false);
      return;
    }

    simulation = { amountWei: result.amountWei };
    showGas(true);
    setBusy(false);
    setStatus(
      status,
      'Simulasi lolos. Kontrak tidak revert. Periksa nominal dan biaya sebelum menandatangani.',
      'is-good',
    );
  });

  sendBtn.addEventListener('click', async () => {
    if (busy) return;
    if (!simulation) {
      setStatus(status, 'Simulasikan dulu sebelum mengirim.', 'is-wait');
      return;
    }

    const account = sim.account;
    const amountWei = simulation.amountWei;
    const ticket = revision;
    simulation = null;
    setBusy(true);
    txStatusEl.textContent = 'Menunggu wallet';
    setStatus(status, 'Menunggu wallet menandatangani transaksi (simulasi)...', 'is-wait');
    await wait(900);

    if (ticket !== revision) return;
    const resultCheck = checkAmount();
    if (resultCheck.amountWei !== amountWei) {
      invalidate();
      setStatus(status, resultCheck.error || 'Nominal berubah. Simulasikan ulang.', 'is-bad');
      return;
    }
    const hash = sim.makeHash(account.address);
    hashEl.textContent = hash;
    hashEl.title = hash;
    txStatusEl.textContent = 'pending';
    setStatus(status, 'Transaksi dikirim. Menunggu konfirmasi di blok...', 'is-wait');
    await wait(1200);

    if (ticket !== revision) return;
    try {
      const result = sim.deposit(account.id, amountWei, hash);
      txStatusEl.textContent = 'success';
      blockEl.textContent = result.block.toString();
      setStatus(
        status,
        'Receipt sukses di blok ' +
          result.block.toString() +
          '. Gas ' +
          result.gasUsed.toString() +
          ' dipakai; saldo wallet turun, saldo vault naik, dan event Deposited dibuat.',
        'is-good',
      );
    } catch (error) {
      txStatusEl.textContent = 'Simulasi terhenti';
      setStatus(status, error instanceof Error ? error.message : String(error), 'is-bad');
    }

    setBusy(false);
    render();
  });

  resetBtn.addEventListener('click', resetAll);

  sim.on(render);
  render();
}
