import assert from 'node:assert/strict';
import { appendFileSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import series from '../src/lib/series.json' with { type: 'json' };
import edition from './edition.json' with { type: 'json' };
import examples from './package.json' with { type: 'json' };

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const read = (path) => readFileSync(path, 'utf8');
const versions = { ...examples.dependencies, ...examples.devDependencies, ...edition.external };
const site = JSON.parse(readFileSync('package.json', 'utf8'));
assert.equal(site.dependencies.solc, versions.solc, 'Versi compiler latihan dan kurikulum berbeda');
const links = new Map();
const due = [];
const files = new Map();
const today = Date.now();
const summary = [];
function report(line) {
  summary.push(line);
  console.log(line);
}

function collectLinks(path, source) {
  for (const [, href] of source.matchAll(/(?:href="|\]\()(https:\/\/[^\s"<>`)]+)/g)) {
    const url = new URL(href);
    url.hash = '';
    if (!links.has(url.href)) links.set(url.href, new Set());
    links.get(url.href).add(path);
  }
}

function checkVersions(path, text) {
  for (const match of text.matchAll(/\bpragma solidity \^([\d.]+);/g)) {
    assert.equal(match[1], versions.solc, `${path}: ${match[0]} berbeda dari solc ${versions.solc}`);
  }
  for (const [, name, version] of text.matchAll(/(?:^|\s)([@\w/-]+)@(latest|\d+\.\d+\.\d+)\b/gm)) {
    const expected = versions[name === 'create-next-app' ? 'next' : name];
    if (expected) assert.equal(version, expected, `${path}: ${name}@${version}, acuan ${expected}`);
  }
}

let count = 0;
let labsTotal = 0;
let chapters = 0;
let questions = 0;
assert.equal(new Set(series.map((item) => item.dir)).size, series.length, 'Direktori seri berulang');
assert.equal(
  new Set(series.map((item) => item.namespace)).size,
  series.length,
  'Kunci penyimpanan seri berulang',
);
for (const { dir, pass } of series) {
  assert.ok(edition.series[dir], `Versi seri ${dir} belum dicatat`);
  for (const pkg of edition.series[dir]) assert.ok(versions[pkg], `Versi ${pkg} belum dicatat`);
  const orders = new Set();
  const folder = `src/content/${dir}`;
  for (const file of readdirSync(folder).filter((name) => name.endsWith('.mdx'))) {
    const path = `${folder}/${file}`;
    const source = read(path);
    assert.doesNotMatch(
      source,
      /(?:href="|\]\()\/(?!\/)/,
      `${path}: gunakan tautan relatif untuk GitHub Pages`,
    );
    const header = source.split(/^---\s*$/m)[1];
    const order = header.match(/^order: (\d+)/m)?.[1];
    assert.ok(order && !orders.has(Number(order)), `${path}: urutan bab kosong atau berulang`);
    orders.add(Number(order));
    const labs = Number(header.match(/^labs: (\d+)/m)?.[1] ?? 0);
    assert.equal((source.match(/class="lab(?: |")/g) ?? []).length, labs, `${path}: jumlah lab`);
    labsTotal += labs;
    if (!/^tracked: false\s*$/m.test(header)) chapters++;
    const date = header.match(/^reviewed: ["']?([\d-]+)/m)?.[1] ?? edition.referenceDate;
    if (today - Date.parse(date) >= 30 * 86400000) due.push(`${dir}/${file}`);
    checkVersions(path, source);
    collectLinks(path, source);
    files.set(path, source);
    count++;
  }
  const quiz = `src/quizzes/${dir}.json`;
  files.set(quiz, read(quiz));
  const labDir = `src/labs/${dir}`;
  const modules = readdirSync(labDir, { recursive: true }).filter((name) => /\.[jt]s$/.test(name));
  assert.ok(modules.includes('index.js'), `${labDir}/index.js belum tersedia`);
  for (const module of modules) {
    const path = join(labDir, module);
    files.set(path, read(path));
  }
  const bank = JSON.parse(files.get(quiz));
  assert.equal(new Set(bank.map((item) => item.q)).size, bank.length, `${quiz}: soal berulang`);
  assert.ok(Number.isInteger(pass) && pass > 0 && pass <= bank.length, `${quiz}: ambang lulus`);
  for (const [i, { q, options, answer, explain }] of bank.entries()) {
    assert.ok(
      q.trim() &&
        explain.trim() &&
        Number.isInteger(answer) &&
        answer >= 0 &&
        answer < options.length &&
        options.length >= 2 &&
        options.every((s) => s.trim()) &&
        new Set(options).size === options.length,
      `${quiz}: periksa soal ${i + 1}`,
    );
  }
  questions += bank.length;
}
checkVersions('MiniVault.sol', read('src/examples/MiniVault.sol'));
report(
  `## Kurikulum ${edition.edition}: ${count} berkas MDX, ${chapters} bab, ${labsTotal} lab, ${questions} soal, ${links.size} URL`,
);

async function onlineReview() {
  report(`Acuan ${edition.referenceDate}. Perlu ditinjau setelah 30 hari: ${due.length} berkas.`);
  if (due.length) report(due.join(', '));
  report('### Rilis yang perlu dibandingkan dengan contoh');
  for (const name of new Set(Object.values(edition.series).flat())) {
    try {
      const response = await fetch(`https://registry.npmjs.org/${name}/latest`, {
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const { version } = await response.json();
      if (version === versions[name]) continue;
      const topics = {
        next: 'Next.js',
        solc: 'Solidity',
        '@foundry-rs/forge': 'forge',
        '@openzeppelin/contracts': 'OpenZeppelin',
        '@tanstack/react-query': 'TanStack',
      };
      const term = (topics[name] ?? name).toLowerCase();
      const affected = [...files]
        .filter(([, text]) => text.toLowerCase().includes(term))
        .map(([path]) => path);
      report(`- ${name}: ${versions[name]} → ${version}. Periksa: ${affected.join(', ')}`);
    } catch (error) {
      report(`- ${name}: versi terbaru belum diketahui (${error.message}).`);
    }
  }
  report('### Tautan yang perlu dicek manual');
  const queue = links.entries();
  let broken = 0;
  let uncertain = 0;
  async function checkLinks() {
    for (const [url, paths] of queue) {
      try {
        const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
        await response.body?.cancel();
        if (response.ok) continue;
        if ([404, 410].includes(response.status)) broken++;
        else uncertain++;
        report(`- HTTP ${response.status}: ${url} (${[...paths].join(', ')})`);
      } catch (error) {
        uncertain++;
        report(`- ${error.message}: ${url} (${[...paths].join(', ')})`);
      }
    }
  }
  await Promise.all(Array.from({ length: 5 }, checkLinks));
  report(`Tidak ditemukan: ${broken}. Belum bisa dipastikan: ${uncertain}.`);
  if (process.env.GITHUB_STEP_SUMMARY)
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary.join('\n') + '\n');
  if (broken) process.exitCode = 1;
}

if (process.argv.includes('--online')) await onlineReview();
