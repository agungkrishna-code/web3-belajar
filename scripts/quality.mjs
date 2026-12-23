import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { chromium } from '@playwright/test';
import series from '../src/lib/series.json' with { type: 'json' };
import { startPreview } from './serve.mjs';

const run = promisify(execFile);
const cli = fileURLToPath(import.meta.resolve('lighthouse/cli/index.js'));
const routes = ['/', ...series.map(({ dir }) => `/${dir}/`)];
if (routes.length !== 8 || new Set(routes).size !== 8 || routes.some((r) => !/^\/(?:[\w-]+\/)?$/.test(r))) {
  throw new Error('Diperlukan delapan rute unik: beranda dan tujuh seri.');
}

function select(key, options) {
  const value = process.env[key];
  if (!value) return options;
  if (!options.includes(value)) throw new Error(`${key} harus salah satu dari ${options.join(', ')}`);
  return [value];
}

const profiles = select('QUALITY_PROFILE', ['mobile', 'desktop']);
const targets = select('QUALITY_ROUTE', routes);
const chrome = process.env.CHROMIUM_PATH || chromium.executablePath();
if (existsSync(chrome)) process.env.CHROME_PATH ||= chrome;
if (process.env.CHROME_PATH && !existsSync(process.env.CHROME_PATH)) {
  throw new Error(`Chrome tidak ditemukan: ${process.env.CHROME_PATH}`);
}
await mkdir('lighthouse-reports', { recursive: true });
const folder = await mkdtemp('lighthouse-reports/run-');
console.log(`Laporan Lighthouse: ${folder}`);

async function audit(url, profile, file) {
  await run(process.execPath, [
    cli,
    url,
    '--quiet',
    '--no-enable-error-reporting',
    '--chrome-flags=--headless',
    ...(profile === 'desktop' ? ['--preset=desktop'] : []),
    '--output=html',
    '--output=json',
    `--output-path=${file}`,
  ]);
  if (!(await stat(`${file}.report.html`)).size) throw new Error('Laporan HTML kosong');
  const report = JSON.parse(await readFile(`${file}.report.json`, 'utf8'));
  if (report.runtimeError) throw new Error(report.runtimeError.message);
  if (report.audits['http-status-code']?.score !== 1) throw new Error('Halaman gagal dimuat');
  for (const field of ['requestedUrl', 'mainDocumentUrl', 'finalDisplayedUrl']) {
    if (report[field] !== url) throw new Error(`${field}: ${report[field]}, seharusnya ${url}`);
  }
  if (report.configSettings.formFactor !== profile) throw new Error('Profil Lighthouse tidak sesuai');
  return report.categories;
}

async function check(profile, route) {
  const url = new URL(`.${route}`, base).href;
  const directory = `${folder}/${profile}${route}`;
  await mkdir(directory, { recursive: true });
  const scores = [];
  for (let attempt = 1; attempt <= 3; attempt++) {
    const label = `${profile} ${route} ${attempt}/3`;
    const file = `${directory}run-${attempt}`;
    try {
      const categories = await audit(url, profile, file);
      const summary = Object.entries(categories).map(
        ([id, { score }]) => `${id}=${Number.isFinite(score) ? Math.round(score * 100) : '-'}`,
      );
      console.log(label, summary.join(' '));
      const performance = categories.performance?.score;
      if (!Number.isFinite(performance) || performance < 0 || performance > 1) {
        throw new Error('Skor performa tidak valid');
      }
      scores.push(performance);
      for (const id of ['accessibility', 'seo', 'best-practices']) {
        if (categories[id]?.score !== 1) {
          console.error(`${label}: ${id} harus 100`);
          process.exitCode = 1;
        }
      }
    } catch (error) {
      if (error.message.includes('waiting for dynamic debugging port')) throw error;
      console.error(`${label}: ${error.message}`);
      process.exitCode = 1;
    }
  }
  if (scores.length !== 3) return;
  const median = scores.sort((a, b) => a - b)[1];
  console.log(`${profile} ${route} median performa: ${Math.round(median * 100)} (minimum 95)`);
  if (median < 0.95) process.exitCode = 1;
}

const { server, base } = await startPreview();
try {
  for (const profile of profiles) {
    for (const route of targets) await check(profile, route);
  }
} finally {
  server.close();
}
