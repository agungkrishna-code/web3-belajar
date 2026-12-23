import { createEVM } from '@ethereumjs/evm';
import { bytesToBigInt, createAddressFromString, hexToBytes } from '@ethereumjs/util';
import { evm as target } from '../../labs/shared/compiler';
import { listen } from './runner';

interface Compilation {
  errors?: { severity: string; formattedMessage: string }[];
  contracts?: {
    'Counter.sol'?: Record<
      string,
      { evm: { bytecode: { object: string }; methodIdentifiers: Record<string, string> } }
    >;
  };
}

async function compileSource(source: string, url: string) {
  const { default: solc }: { default: typeof import('solc/soljson.js') } = await import(
    /* @vite-ignore */ url
  ).catch(() => {
    throw new Error('Compiler gagal dimuat. Periksa koneksi atau lengkapi unduhan offline di Belajarku.');
  });
  const compile = solc.cwrap('solidity_compile', 'string', ['string', 'number', 'number'], {});
  const input = JSON.stringify({
    language: 'Solidity',
    sources: { 'Counter.sol': { content: source } },
    settings: {
      evmVersion: target,
      outputSelection: { '*': { '*': ['evm.bytecode.object', 'evm.methodIdentifiers'] } },
    },
  });
  const result: Compilation = JSON.parse(compile(input, 0, 0));
  const errors = result.errors?.filter((e) => e.severity === 'error');
  if (errors?.length) throw new Error(errors.map((e) => e.formattedMessage).join('\n'));
  return result;
}

listen(async ({ source, compilerUrl, practice }) => {
  const result = await compileSource(source, compilerUrl);
  const contracts = result.contracts?.['Counter.sol'];
  if (!practice) {
    const compiled = Object.entries(contracts ?? {}).map(([name, artifact]) => {
      const bytes = artifact.evm.bytecode.object.length / 2;
      return `${name}: ${bytes} byte kode inisialisasi`;
    });
    if (!compiled.length) throw new Error('Tambahkan deklarasi kontrak Solidity.');
    const warnings = result.errors?.map((e) => e.formattedMessage) ?? [];
    return { checks: [], output: [...compiled, ...warnings].join('\n').slice(0, 4000) };
  }
  const contract = contracts?.Counter?.evm;
  if (!contract?.bytecode.object) throw new Error('Gunakan kontrak bernama Counter tanpa impor.');
  const { methodIdentifiers } = contract;
  for (const fn of ['count()', 'increment()', 'decrement()']) {
    if (!methodIdentifiers[fn]) throw new Error(`Fungsi ${fn} harus bisa dipanggil dari luar.`);
  }
  const evm = await createEVM();
  const owner = createAddressFromString('0x0000000000000000000000000000000000000100');
  const guest = createAddressFromString('0x0000000000000000000000000000000000000200');
  const deployed = await evm.runCall({
    caller: owner,
    data: hexToBytes(`0x${contract.bytecode.object}`),
    gasLimit: 2_000_000n,
  });
  const to = deployed.createdAddress;
  if (!to || deployed.execResult.exceptionError) throw new Error('Pembuatan Counter di EVM lokal gagal.');
  async function call(fn: string, caller = owner) {
    const data = hexToBytes(`0x${methodIdentifiers[fn]}`);
    return (await evm.runCall({ caller, to, data, gasLimit: 150_000n })).execResult;
  }
  async function count() {
    const result = await call('count()');
    if (result.exceptionError || result.returnValue.length !== 32) throw new Error('Periksa fungsi count().');
    return bytesToBigInt(result.returnValue);
  }
  const zero = await count();
  const atZero = await call('decrement()');
  const blockedZero = zero === 0n && atZero.exceptionError?.error === 'revert' && (await count()) === 0n;
  const increment = await call('increment()', guest);
  const afterIncrement = await count();
  const denied = await call('decrement()', guest);
  const afterGuest = await count();
  // Restore a positive count so the owner's test is independent of the guest's result.
  if (afterGuest === 0n) await call('increment()');
  const beforeOwner = await count();
  const allowed = await call('decrement()');
  const afterOwner = await count();
  return {
    checks: [
      {
        title: 'Pengguna biasa bisa menambah hitungan.',
        passed: !increment.exceptionError && afterIncrement === 1n,
      },
      {
        title: 'Pengurangan oleh pengguna biasa ditolak.',
        passed: afterIncrement === 1n && denied.exceptionError?.error === 'revert' && afterGuest === 1n,
        detail: `Hitungan sebelum dan sesudah: ${afterIncrement} dan ${afterGuest}.`,
      },
      {
        title: 'Pemilik bisa mengurangi hitungan.',
        passed: !allowed.exceptionError && beforeOwner === 1n && afterOwner === 0n,
        detail: `Hitungan sebelum dan sesudah: ${beforeOwner} dan ${afterOwner}.`,
      },
      { title: 'Pengurangan saat nol ditolak.', passed: blockedZero },
    ],
    output: `Counter.sol berhasil dikompilasi. Ukuran kode inisialisasi: ${contract.bytecode.object.length / 2} byte.`,
  };
});
