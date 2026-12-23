import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { parse } from 'parse5';
import solc from 'solc';
import { parseAbi } from 'viem';
import edition from './edition.json' with { type: 'json' };
import examples from './package.json' with { type: 'json' };

process.chdir(import.meta.dirname);
const read = (file) => readFileSync(file, 'utf8');
const output = '.cache/projects';
rmSync(output, { recursive: true, force: true });
function write(path, source) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, source);
}

// Ambil teks yang diterima tombol Salin, termasuk karakter yang di-escape oleh MDX.
function snippets(series) {
  const code = new Map();
  const text = (node) => node.value ?? node.childNodes.map(text).join('');
  function visit(node) {
    if (node.tagName === 'code') {
      const id = node.attrs.find((a) => a.name === 'id')?.value;
      if (id) code.set(id, text(node));
    }
    node.childNodes?.forEach(visit);
  }
  visit(parse(read(`../dist/${series}/index.html`)));
  return (id) => {
    assert.ok(code.get(id)?.trim(), `Contoh hilang: ${series}/#${id}`);
    return code.get(id);
  };
}

const fundamentals = snippets('fundamentals');
const frontend = snippets('nextjs');
const solidity = snippets('solidity');
const tools = snippets('tools');
const deploy = snippets('deploy');
const project = JSON.parse(frontend('code-02-package'));
assert.equal(project.devDependencies.typescript, examples.devDependencies.typescript);
for (const [name, version] of Object.entries(examples.dependencies)) {
  if (name !== '@openzeppelin/contracts') assert.equal(project.dependencies[name], version, name);
}
const vault = read('../src/examples/MiniVault.sol').replaceAll('\r\n', '\n').trim();
assert.equal(tools('code-20-vault').trim(), vault);
assert.equal(frontend('code-17-contract').trim(), vault);
assert.equal(deploy('code-07-vault').trim(), vault);
assert.equal(snippets('security')('code-22-fix').trim(), vault);
const contracts = {
  'src/MiniVault.sol': vault,
  'src/Counter.sol': solidity('code-11a'),
  'src/TodoList.sol': solidity('code-12a'),
  'src/Voting.sol': solidity('code-13a'),
  'src/SimpleWallet.sol': solidity('code-14a'),
  'src/BasicToken.sol': solidity('code-15a'),
  'src/Token20.sol': solidity('code-16a'),
  'src/BacaVault.sol': solidity('code-16b'),
  'src/Token721.sol': solidity('code-17b'),
  'src/Token1155.sol': solidity('code-18b'),
};
const settings = {
  evmVersion: edition.targetEvm,
  optimizer: { enabled: true, runs: 200 },
  outputSelection: { '*': { '*': ['abi', 'evm.bytecode.object'] } },
};
const sources = Object.fromEntries(Object.entries(contracts).map(([name, content]) => [name, { content }]));
const result = JSON.parse(
  solc.compile(JSON.stringify({ language: 'Solidity', sources, settings }), {
    import(path) {
      if (!path.startsWith('@openzeppelin/contracts/') || path.includes('..'))
        return { error: `Import: ${path}` };
      return { contents: read(`node_modules/${path}`) };
    },
  }),
);
const errors = result.errors?.filter((e) => e.severity === 'error') ?? [];
assert.ok(!errors.length, errors.map((e) => e.formattedMessage).join('\n'));
for (const path of Object.keys(contracts)) {
  assert.ok(
    Object.values(result.contracts[path]).some((c) => c.evm.bytecode.object),
    path,
  );
}
const abi = result.contracts['src/MiniVault.sol'].MiniVault.abi;
const declarations = [...frontend('code-08-abi').matchAll(/^\s*"((?:function|event|error) [^"]+)"/gm)].map(
  (m) => m[1],
);
const clientAbi = parseAbi(declarations);
for (const name of [
  'owner',
  'paused',
  'balanceOf',
  'totalDeposits',
  'deposit',
  'withdraw',
  'pause',
  'unpause',
  'InsufficientBalance',
  'ZeroAmount',
  'TransferFailed',
  'EnforcedPause',
  'Deposited',
  'Withdrawn',
]) {
  assert.ok(
    clientAbi.some((item) => item.name === name),
    `ABI frontend: ${name} hilang`,
  );
}
for (const item of clientAbi) {
  const contract = abi.find((entry) => entry.name === item.name && entry.type === item.type);
  assert.ok(contract, `ABI kontrak: ${item.name} hilang`);
  const inputs = (entry) => entry.inputs.map((i) => [i.type, i.name ?? '', Boolean(i.indexed)]);
  assert.deepEqual(inputs(item), inputs(contract), item.name);
  assert.equal(item.stateMutability, contract.stateMutability, item.name);
  assert.deepEqual(
    item.outputs?.map((o) => o.type),
    contract.outputs?.map((o) => o.type),
    item.name,
  );
}
console.log(`${Object.keys(contracts).length} kontrak berhasil dikompilasi dengan solc ${solc.version()}.`);

function typecheck(project, get, files) {
  const dir = `${output}/${project}`;
  for (const [path, id] of Object.entries(files)) write(`${dir}/${path}`, get(id));
  const config =
    project === 'nextjs'
      ? JSON.parse(get('code-02-tsconfig'))
      : {
          compilerOptions: {
            strict: true,
            noEmit: true,
            skipLibCheck: true,
            target: 'ES2022',
            module: 'ESNext',
            moduleResolution: 'bundler',
            jsx: 'react-jsx',
            paths: { '@/*': ['./*'] },
            types: ['node', 'react'],
          },
        };
  write(`${dir}/tsconfig.json`, JSON.stringify(config));
  execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '--noEmit', '-p', dir], {
    stdio: 'inherit',
  });
  console.log(`${project}: ${Object.keys(files).length} berkas TypeScript lolos pemeriksaan tipe.`);
}
typecheck('fundamentals', fundamentals, {
  'types/token.ts': 'code-17-types',
  'lib/units.ts': 'code-17-units',
  'lib/tokens.ts': 'code-17-fetch',
  'app/api/tokens/route.ts': 'code-17-route',
  'components/token-board.tsx': 'code-17-board',
  'app/page.tsx': 'code-17-page',
});
typecheck('nextjs', frontend, {
  'app/providers.tsx': 'code-03-providers',
  'app/layout.tsx': 'code-03-layout',
  'lib/wagmi.ts': 'code-04-config',
  'components/network-guard.tsx': 'code-05-switch',
  'components/connect-button.tsx': 'code-06-connect',
  'components/account-card.tsx': 'code-07-account',
  'components/balance-card.tsx': 'code-07-balance',
  'contracts/mini-vault.abi.ts': 'code-08-abi',
  'components/vault-balance.tsx': 'code-08-read',
  'components/vault-panel.tsx': 'code-08-multi',
  'hooks/use-deposit-simulation.ts': 'code-09-simulate',
  'components/deposit-form.tsx': 'code-09-write',
  'components/sign-message.tsx': 'code-10-sign',
  'app/api/verify/route.ts': 'code-10-verify',
  'components/tx-status.tsx': 'code-11-receipt',
  'components/event-feed.tsx': 'code-12-watch',
  'lib/errors.ts': 'code-13-error',
  'lib/env.ts': 'code-14-env',
  'contracts/addresses.ts': 'code-14-addresses',
  'hooks/use-vault.ts': 'code-14-hook',
  'app/page.tsx': 'code-17-page',
});

const forge = `${output}/forge`;
const tests = {
  'test/Counter.t.sol': solidity('code-11b'),
  'test/TodoList.t.sol': solidity('code-12b'),
  'test/Voting.t.sol': solidity('code-13b'),
  'test/SimpleWallet.t.sol': solidity('code-14b'),
  'test/BasicToken.t.sol': solidity('code-15b'),
  'test/MiniVault.t.sol': tools('code-20-unit'),
  'test/handlers/VaultHandler.sol': tools('code-11-handler'),
  'test/MiniVaultInvariant.t.sol': tools('code-20-invariant'),
  'script/DeployMiniVault.s.sol': tools('code-20-script'),
  'script/Sepolia.s.sol': deploy('code-07-script'),
};
for (const [path, source] of Object.entries({ ...contracts, ...tests })) write(`${forge}/${path}`, source);
write(
  `${forge}/foundry.toml`,
  `[profile.default]
solc = "${examples.devDependencies.solc}"
evm_version = "${edition.targetEvm}"
optimizer = true
optimizer_runs = 200
remappings = ["@openzeppelin/contracts/=lib/openzeppelin-contracts/contracts/", "forge-std/=lib/forge-std/src/"]

[invariant]
runs = 32
depth = 32
`,
);
if (process.argv.includes('--forge')) {
  const std = '.cache/forge-std';
  if (!existsSync(std)) {
    execFileSync(
      'git',
      ['clone', '--depth', '1', '--branch', 'v1.18.0', 'https://github.com/foundry-rs/forge-std.git', std],
      { stdio: 'inherit' },
    );
  }
  assert.equal(
    execFileSync('git', ['-C', std, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
    '429be6ed31a005436cf769b5919680a53d3cefac',
    'Revisi forge-std berbeda dari v1.18.0',
  );
  cpSync(`${std}/src`, `${forge}/lib/forge-std/src`, { recursive: true });
  cpSync('node_modules/@openzeppelin/contracts', `${forge}/lib/openzeppelin-contracts/contracts`, {
    recursive: true,
    filter: (path) => !path.endsWith('build'),
  });
  const raw = execFileSync(
    process.execPath,
    [resolve('node_modules/@foundry-rs/forge/bin.mjs'), 'test', '--json'],
    { cwd: forge, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] },
  );
  assert.ok(raw.trim(), 'Forge tidak menghasilkan laporan. Periksa pesan compiler di atas.');
  const suites = Object.values(JSON.parse(raw));
  assert.ok(suites.length >= 7, 'Suite Forge belum lengkap');
  const results = suites.flatMap((suite) => Object.entries(suite.test_results));
  for (const [name, test] of results) assert.equal(test.status, 'Success', `${name}: ${test.reason}`);
  console.log(`${results.length} pengujian Forge lulus.`);
}
