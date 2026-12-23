import { AxeBuilder } from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import series from '../src/lib/series.json' with { type: 'json' };

test.use({ reducedMotion: 'reduce', colorScheme: 'light' });

async function checkPage(page: Page, state: string) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    // Give the reader's ResizeObserver a layout pass to mark scrollable diagrams.
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  });
  const { violations } = await new AxeBuilder({ page }).options({ resultTypes: ['violations'] }).analyze();
  const issues = violations.map(({ id, nodes }) => ({
    id,
    targets: nodes.map(({ target }) => target),
    reason: nodes[0]?.failureSummary,
  }));
  expect.soft(issues, `${page.url()} (${state})`).toEqual([]);
}

for (const route of ['', ...series.map(({ dir }) => `${dir}/`)]) {
  test(`aksesibilitas: ${route || 'beranda'} sebelum dan sesudah interaksi`, async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== 'chromium', 'Pemindaian axe dijalankan di Chromium.');
    test.slow();
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('response', (response) => {
      if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
    });
    page.on('requestfailed', (request) => errors.push(`${request.failure()?.errorText} ${request.url()}`));
    await page.goto(`./${route}`);
    await expect(page.getByRole('searchbox')).toBeVisible();
    if (route) await expect(page.locator('[data-series]')).toHaveAttribute('data-labs', 'deferred');
    await checkPage(page, 'desktop, terang');

    await page.setViewportSize({ width: 360, height: 780 });
    await page.locator('#theme-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    if (route) {
      await page.locator('#quiz-form').scrollIntoViewIfNeeded();
      await expect(page.locator('[data-series]')).toHaveAttribute('data-labs', 'ready');
      await expect(page.locator('#quiz-submit')).toBeEnabled();
    } else {
      await page.locator('#belajarku').click();
      await expect(page.locator('#library')).toBeVisible();
    }
    await checkPage(page, 'ponsel, gelap, setelah interaksi');
    expect(errors).toEqual([]);
  });
}

test('pencarian mengumumkan jumlah hasil, kondisi kosong dan penutupan', async ({ page }) => {
  await page.goto('./');
  const input = page.getByRole('searchbox');
  const status = page.locator('#search-status');
  await input.fill('Solidity');
  const links = page.locator('#search-results a');
  await expect(links.first()).toBeVisible();
  await expect(status).toContainText(`${await links.count()} hasil ditampilkan`);
  await input.press('ArrowDown');
  await expect(links.first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(input).toBeFocused();
  await expect(status).toBeEmpty();
  await input.press('ArrowDown');
  await expect(links.first()).toBeFocused();
  await input.fill('xyz-tidak-ditemukan');
  await expect(status).toContainText('Tidak ada hasil');
  await input.fill('');
  await expect(status).toBeEmpty();
  await expect(page.locator('#search-results')).toBeHidden();
});

test('urutan langkah dan field dapat diubah berulang kali dengan papan ketik', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('./security/#lab-cei');
  await expect(page.locator('[data-labs=ready]')).toBeAttached();
  const up = page.getByRole('button', { name: 'Naik: Periksa jumlah dan saldo' });
  await up.press('Enter');
  await expect(page.getByRole('button', { name: 'Turun: Periksa jumlah dan saldo' })).toBeFocused();
  await expect(page.locator('#cei-status')).toContainText('posisi 1');
  await page.goto('./solidity/#storage');
  const move = page.locator('[data-pack-up="2"]');
  await move.press('Enter');
  await expect(page.locator('[data-pack-up="1"]')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-pack-down="0"]')).toBeFocused();
  await expect(page.locator('#pack-list li').first()).toContainText('saldoB');
  await page.locator('#unit-eth').fill('x');
  await expect(page.locator('#lab-tipe dd [role=status]')).toContainText('Masukkan angka');
});
