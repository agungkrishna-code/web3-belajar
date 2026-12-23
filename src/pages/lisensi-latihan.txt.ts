import { readFile } from 'node:fs/promises';
import solc from 'solc';
import { compiler } from '../labs/shared/compiler';

export async function GET() {
  const packages = [
    'solc',
    '@jitl/quickjs-singlefile-mjs-release-sync',
    '@ethereumjs/evm',
    '@noble/curves',
    '@noble/hashes',
    'daisyui',
  ];
  const licenses = await Promise.all(
    packages.map(async (name) => `${name}\n${await readFile(`node_modules/${name}/LICENSE`, 'utf8')}`),
  );
  const text = [
    `Compiler Solidity ${compiler}\nKode sumber: https://github.com/ethereum/solidity/tree/v${compiler}`,
    'EthereumJS\nKode sumber: https://github.com/ethereumjs/ethereumjs-monorepo',
    solc.license(),
    ...licenses,
  ].join('\n\n');
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
