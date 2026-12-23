import variant from '@jitl/quickjs-singlefile-mjs-release-sync';
import { newQuickJSWASMModuleFromVariant, shouldInterruptAfterDeadline } from 'quickjs-emscripten-core';
import { listen } from './runner';

const cases = [
  ['2', '3'],
  ['0', '0'],
  ['1000000000000000000', '1'],
] as const;

const consoleSetup = `
  const lines = [];
  const console = { log(...args) {
    if (lines.length < 10) lines.push(args.map(String).join(" ").slice(0, 200));
  }};
`;

listen(async ({ source, practice }) => {
  const engine = await newQuickJSWASMModuleFromVariant(variant);
  const options = {
    shouldInterrupt: shouldInterruptAfterDeadline(Date.now() + 1000),
    memoryLimitBytes: 8 * 1024 * 1024,
    maxStackSizeBytes: 256 * 1024,
  };
  if (!practice) {
    const log = engine.evalCode(`${consoleSetup}\n${source}\nlines.join("\\n");`, options);
    return {
      checks: [],
      output: log ? String(log).slice(0, 2000) : 'Tambahkan console.log() untuk menampilkan hasil.',
    };
  }
  const output: string[] = [];
  const checks = cases.map(([a, b]) => {
    const expected = BigInt(a) + BigInt(b);
    const result = engine.evalCode(
      `(() => {
       ${consoleSetup}
       const answer = (() => {
         ${source}
         return jumlahWei("${a}", "${b}");
       })();
       return [typeof answer, String(answer).slice(0, 100), lines.join("\\n")];
      })()`,
      options,
    );
    if (!Array.isArray(result)) throw new Error('Kembalikan hasil dari fungsi jumlahWei(a, b).');
    const [type, value, log] = result;
    if (log) output.push(String(log).slice(0, 2000));
    const passed = type === 'bigint' && value === String(expected);
    return {
      title: `${a} + ${b} = ${expected} wei`,
      passed,
      detail: passed ? undefined : `Hasilmu: ${value} (${type}). Target: ${expected}n.`,
    };
  });
  return { checks, output: output.join('\n') };
});
