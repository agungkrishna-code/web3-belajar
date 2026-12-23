import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import series from '../src/lib/series.json' with { type: 'json' };
import edition from '../curriculum/edition.json' with { type: 'json' };
import examples from '../curriculum/package.json' with { type: 'json' };
import type { Question } from '../src/lib/catalog';

test('beranda, pencarian, tema dan progres tersimpan', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('.entry')).toHaveCount(7);
  await expect(page.locator('#overall')).toHaveAttribute('max', '128');
  await page.keyboard.press('/');
  await expect(page.locator('#search-input')).toBeFocused();
  await page.keyboard.type('Solidity');
  await expect(page.locator('#search-results a').first()).toBeVisible();
  await page.fill('#search-input', 'EIP-7702');
  await expect(page.locator('#search-results a[href="docs/#wallet"]')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.click('#theme-toggle');
  await page.click('#start');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.locator('[data-complete]').first().click();
  await expect(page.locator('[data-complete]').first()).toHaveAttribute('aria-pressed', 'true');
  await page.goto('./');
  await expect(page.locator('#overall')).toHaveJSProperty('value', 1);
  await expect(page.locator('#start')).toHaveText('Lanjut belajar');
  await page.click('#start');
  await expect(page).toHaveURL(/fundamentals\/#nilai$/);
});

test('progres, kuis dan catatan edisi sebelumnya tetap terbaca', async ({ page }) => {
  await page.goto('./fundamentals/');
  await page.evaluate(() => {
    for (const [key, id] of Object.entries({
      pondasi: 'runtime',
      bukubesar: 'wallet',
      kontrak: 'token',
      alat: 'proyek-akhir',
      jembatan: 'proyek',
      dermaga: 'proyek',
      benteng: 'proyek',
    })) {
      localStorage.setItem(key + '.progress.v1', JSON.stringify([id]));
    }
    localStorage.setItem('jembatan.quiz.v1', '17');
    localStorage.setItem(
      'jembatan.study.proyek',
      JSON.stringify({ marked: true, note: 'Cek ABI MiniVault' }),
    );
  });
  await page.goto('./#belajarku');
  await expect(page.locator('#overall')).toHaveJSProperty('value', 7);
  await expect(page.locator('#notebook p')).toHaveText('Cek ABI MiniVault');
  await page.locator('#notebook a').click();
  await expect(page).toHaveURL(/nextjs\/#proyek$/);
  await expect(page.locator('[data-nav=proyek]')).toHaveClass(/is-done/);
  await expect(page.locator('[data-nav=uji]')).toHaveClass(/is-done/);
  await page.locator('#proyek').getByText('Baca catatan').click();
  await expect(page.locator('#study-note')).toHaveValue('Cek ABI MiniVault');
});

const labChecks: Record<string, [button: string, output: string, expected: string | RegExp]> = {
  fundamentals: ['#event-run', '#event-actual', /log\("A"\).*log\("D"\).*log\("B"\).*log\("C"\)/s],
  docs: ['[data-gas-preset=token]', '#gas-output', '0,001377 ETH'],
  solidity: ['[data-vis=public]', '#vis-status', 'Bisa dipanggil: fungsi public'],
  tools: ['#pipeline-run', '#pipeline-status', 'Pipeline selesai'],
  nextjs: ['#stack-check', '#stack-status', 'tugas tanpa pilihan'],
  deploy: ['#verify-run', '#verify-status', 'Semua cocok'],
  security: ['#gate-run', '#gate-report', 'Revisi: belum valid'],
};

for (const { dir, namespace } of series) {
  test(dir + ' navigasi, progres, kuis dan lab', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const questions: Question[] = JSON.parse(readFileSync('src/quizzes/' + dir + '.json', 'utf8'));
    await page.goto(`./${dir}/`);
    await expect(page.locator('[data-series]')).toHaveAttribute('data-labs', 'deferred');
    await expect(page.locator('#sumber')).toContainText(`Kurikulum ${edition.edition}`);
    await expect(page.locator('astro-island[ssr]')).toHaveCount(1);
    await page.locator('#quiz-form').scrollIntoViewIfNeeded();
    await expect(page.locator('[data-series]')).toHaveAttribute('data-labs', 'ready');
    await expect(page.locator('astro-island:not([ssr])')).toBeAttached();
    await expect(page.locator('#quiz-submit')).toBeEnabled();
    const ids = await page.locator('[id]').evaluateAll((nodes) => nodes.map((n) => n.id));
    expect(new Set(ids).size).toBe(ids.length);
    const broken = await page
      .locator('[data-copy-target], a[href^="#"]')
      .evaluateAll((nodes) =>
        nodes
          .map((n) => n.getAttribute('data-copy-target') ?? n.getAttribute('href')!.slice(1))
          .filter((id) => id && !document.getElementById(id)),
      );
    expect(broken).toEqual([]);
    const chapters = page.locator('[data-track=true]');
    const total = await chapters.count();
    await expect(page.locator('[data-complete]')).toHaveCount(total);
    await page
      .locator('[data-complete]')
      .evaluateAll((buttons) => buttons.forEach((b) => (b as HTMLButtonElement).click()));
    await expect(page.locator('#progress-text')).toHaveText(total + ' dari ' + total);
    await expect(page.locator('.quiz-q')).toHaveCount(questions.length);
    await page.locator('#quiz-submit').evaluate((b) => (b as HTMLButtonElement).click());
    await expect(page.locator('#quiz-status')).toContainText('nomor 1');
    await expect(page.locator('#quiz-form input').first()).toBeFocused();
    await page.locator('.quiz-q').evaluateAll(
      (fields, answers) => {
        fields.forEach((field, i) => field.querySelectorAll('input')[answers[i]].click());
        document
          .querySelector('form#quiz-form')!
          .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      },
      questions.map((q) => q.answer),
    );
    await expect(page.locator('#quiz-result')).toContainText('Kamu lulus');
    await expect(page.locator('#quiz-result')).toBeFocused();
    await expect(page.locator('[data-nav=uji]')).toHaveClass(/is-done/);
    expect(await page.evaluate((key) => localStorage.getItem(key), namespace + '.quiz.v1')).toBe(
      String(questions.length),
    );
    await page.locator('#quiz-retry').evaluate((b) => (b as HTMLButtonElement).click());
    await expect(page.locator('#quiz-form input:checked')).toHaveCount(0);
    await page.setViewportSize({ width: 360, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
    await page.setViewportSize({ width: 320, height: 740 });
    await page.evaluate(() => {
      document.documentElement.dataset.size = 'xl';
      document.documentElement.dataset.spacing = 'roomy';
    });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page
      .locator('.lab button:enabled')
      .evaluateAll((btns) => btns.forEach((b) => (b as HTMLButtonElement).click()));
    const [button, output, expected] = labChecks[dir];
    await page.locator(button).click();
    await expect(page.locator(output)).toContainText(expected);
    expect(errors).toEqual([]);
  });
}

test('simulasi gas dan biaya batch sesuai contoh pelajaran', async ({ page }) => {
  await page.goto('./docs/#lab-gas');
  await expect(page.locator('#gas-output')).toContainText('0,000567 ETH');
  await page.fill('#gas-max', '26');
  await expect(page.locator('#gas-output')).toContainText('Tip efektif: 1 gwei');
  await expect(page.locator('#gas-output')).toContainText('Biaya eksekusi: 0,000546 ETH');
  await page.fill('#gas-max', '24');
  await expect(page.locator('#gas-status')).toContainText('Belum ada biaya eksekusi');
  await page.click('[data-gas-preset=transfer]');
  await page.fill('#gas-limit', '16777217');
  await expect(page.locator('#gas-status')).toContainText('16.777.216');
  await expect(page.locator('#l2-output')).toContainText('1 batch');
  await page.locator('#l2-count').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#l2-output')).toContainText('2 batch');
  await expect(page.locator('#l2-output')).toContainText('1,818 gwei');
});

test('pilih wallet, batalkan, lalu hubungkan akun simulasi', async ({ page }) => {
  await page.goto('./nextjs/#lab-connect');
  await page.selectOption('#connect-provider', 'Rabby');
  await page.click('#connect-btn');
  await expect(page.locator('#connect-meta')).toContainText('Rabby');
  await page.click('[data-connect-reject]');
  await expect(page.locator('#connect-status')).toContainText('4001');
  await page.click('#connect-btn');
  await page.click('#connect-accounts [data-account=acc1]');
  await expect(page.locator('#connect-btn')).toHaveText('Terhubung');
  await page.click('#connect-disconnect');
  await expect(page.locator('#connect-address')).toHaveText('Belum terhubung');
});

test('lab verifikasi MiniVault memakai compiler dan EVM acuan', async ({ page }) => {
  await page.goto('./deploy/#lab-verifikasi');
  await expect(page.locator('#verify-compiler')).toHaveValue(examples.devDependencies.solc);
  await expect(page.locator('#verify-evm')).toHaveValue(edition.targetEvm);
  await page.click('#verify-run');
  await expect(page.locator('#verify-status')).toContainText('Semua cocok');
  await page.selectOption('#verify-evm', 'cancun');
  await expect(page.locator('#verify-status')).toContainText('Ada perbedaan');
  await page.click('#verify-reset');
  await expect(page.locator('#verify-evm')).toHaveValue(edition.targetEvm);
});

test('bukti rilis MiniVault hanya berlaku pada revisi yang dipilih', async ({ page }) => {
  await page.goto('./security/#lab-gate');
  await page.fill('#gate-name', 'MiniVault');
  await page.fill('#gate-commit', 'abc1234');
  await page.click('#gate-test');
  await page.click('#gate-run');
  await expect(page.locator('#gate-report')).toContainText('[x] Hasil uji dasar');
  await page.fill('#gate-commit', 'abc1235');
  await expect(page.locator('#gate-test')).toHaveJSProperty('checked', false);
  await expect(page.locator('#gate-report')).toHaveText('Belum ada laporan.');
  await page.click('#gate-reset');
  await expect(page.locator('#gate-commit')).toHaveValue('');
});

test('penanda, catatan, dan preferensi baca di ponsel', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('./fundamentals/#runtime');
  const tools = page.locator('#runtime .study-tools');
  await tools.getByText('Tandai bab').click();
  await expect(tools.locator('[aria-pressed]')).toHaveAttribute('aria-pressed', 'true');
  await tools.getByText('Tulis catatan').click();
  await page.fill('#study-note', 'Latihan <b>async</b>');
  await expect(page.locator('#note-status')).toContainText('Tersimpan');
  await page.selectOption('#text-size', 'xl');
  await page.selectOption('#text-spacing', 'roomy');
  await page.getByText('Buka Belajarku').click();
  await expect(page.locator('#notebook p')).toHaveText('Latihan <b>async</b>');
  await page.locator('#notebook a').click();
  await expect(page.locator('html')).toHaveAttribute('data-size', 'xl');
  await expect(page.locator('html')).toHaveAttribute('data-spacing', 'roomy');
  await expect(tools.locator('[aria-pressed]')).toHaveAttribute('aria-pressed', 'true');
  await tools.getByText('Baca catatan').click();
  await expect(page.locator('#study-note')).toHaveValue('Latihan <b>async</b>');
  await page.fill('#study-note', '');
  await expect(page.locator('#note-status')).toContainText('Tersimpan');
  await page.keyboard.press('Escape');
  await tools.locator('[aria-pressed]').click();
  await expect(tools.locator('[aria-pressed]')).toHaveAttribute('aria-pressed', 'false');
  await page.goto('./');
  await page.click('#belajarku');
  await expect(page.locator('#notebook a')).toHaveCount(0);
});

test('materi dan kuis tersedia offline', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Simulasi offline memakai Chromium');
  await page.goto('./');
  await page.click('#belajarku');
  await page.click('#offline');
  await expect(page.locator('#download-status')).toContainText('siap dibaca offline');
  await context.setOffline(true);
  for (const { dir } of series) {
    await page.goto(`./${dir}/#uji`);
    await expect(page.locator('#quiz-submit')).toBeEnabled();
    await expect(page.locator('[data-series]')).toHaveAttribute('data-labs', 'ready');
    await expect(page.locator('.study-tools')).toHaveCount(await page.locator('[data-track=true]').count());
  }
  await page.goto('./');
  await expect(page.locator('.entry')).toHaveCount(7);
});
