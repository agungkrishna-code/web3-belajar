import { $ } from '../../lib/dom';
import { setStatus } from '../shared/status';

export function initCheatLab() {
  const scenario = $('#cheat-scenario');
  if (!scenario) return;

  const toggle = $('#cheat-on');
  const name = $('#cheat-name');
  const code = $('#cheat-code');
  const run = $('#cheat-run');
  const reset = $('#cheat-reset');
  const status = $('#cheat-status');
  const output = $('#cheat-out');

  const data = {
    akses: {
      cheat: 'vm.prank(alice)',
      code: 'function test_OnlyOwner() public {\n  vm.prank(alice);\n  vault.pause();\n  assertTrue(vault.paused());\n}',
      fail: 'revert: OwnableUnauthorizedAccount(test contract)',
      pass: 'lulus: msg.sender = alice, alice adalah owner',
      why: 'Di skenario ini Alice sudah menjadi pemilik. Tanpa prank, kontrak test yang memanggil pause().',
    },
    waktu: {
      cheat: 'vm.warp(deadline + 1)',
      code: 'function test_SetelahDeadline() public {\n  vm.warp(deadline + 1);\n  vesting.claim();\n}',
      fail: 'revert: TerlaluAwal(), waktu masih sebelum deadline',
      pass: 'lulus: block.timestamp sudah melewati deadline',
      why: 'Kontrak vesting di lab membuka klaim setelah deadline. Warp mengatur waktu di EVM test.',
    },
    saldo: {
      cheat: 'vm.deal(alice, 10 ether)',
      code: 'function test_DepositAlice() public {\n  vm.deal(alice, 10 ether);\n  vm.prank(alice);\n  vault.deposit{value: 1 ether}();\n}',
      fail: 'revert: saldo alice 0, tidak bisa mengirim 1 ETH',
      pass: 'lulus: alice punya 10 ETH dan deposit 1 ETH',
      why: 'deal memberi saldo ETH. Ia tidak mengubah aturan kontrak dan tidak memberi token secara otomatis.',
    },
  };

  const renderScenario = () => {
    const item = data[scenario.value];
    if (name) name.textContent = item.cheat;
    if (toggle) toggle.checked = false;
    showCode();
    if (output) output.textContent = '$ pilih cheatcode lalu jalankan';
    setStatus(status, 'Bandingkan test tanpa dan dengan cheatcode.', '');
  };

  const showCode = () => {
    const item = data[scenario.value];
    if (code)
      code.textContent = toggle.checked ? item.code : item.code.replace('  ' + item.cheat + ';\n', '');
  };
  toggle.addEventListener('change', () => {
    showCode();
    output.textContent = '$ forge test';
    setStatus(status, 'Kode berubah. Jalankan test lagi.', '');
  });
  scenario.addEventListener('change', renderScenario);

  if (run) {
    run.addEventListener('click', () => {
      const item = data[scenario.value];
      const active = Boolean(toggle?.checked);
      if (output) {
        output.textContent =
          '$ forge test --match-test ' +
          (scenario.value === 'akses'
            ? 'test_OnlyOwner'
            : scenario.value === 'waktu'
              ? 'test_SetelahDeadline'
              : 'test_DepositAlice') +
          ' -vv\n' +
          (active ? '[PASS] ' + item.pass : '[FAIL] ' + item.fail);
      }
      setStatus(
        status,
        active ? item.why : item.why + ' Karena cheatcode belum aktif, skenario belum siap.',
        active ? 'is-good' : 'is-bad',
      );
    });
  }

  if (reset) reset.addEventListener('click', renderScenario);
  renderScenario();
}
