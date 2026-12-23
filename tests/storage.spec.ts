import { expect, test } from '@playwright/test';

test('draf yang gagal disimpan bisa dibuka lagi dan dibuang dengan sengaja', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('./fundamentals/#runtime');
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'pondasi.study.runtime') throw new DOMException('Penuh', 'QuotaExceededError');
      original.call(this, key, value);
    };
  });
  const tools = page.locator('#runtime .study-tools');
  await tools.getByText('Tulis catatan').click();
  await page.fill('#study-note', 'Draf lokal');
  await expect(page.locator('#note-status')).toContainText('Gagal menyimpan');
  await page.keyboard.press('Escape');
  await tools.getByText('Buka draf').click();
  await expect(page.locator('#study-note')).toHaveValue('Draf lokal');
  await expect(page.locator('#note-recovery button')).toBeInViewport();
  await page.locator('#note-recovery button').click();
  await expect(page.locator('#study-note')).toHaveValue('');
  await expect(page.locator('#study-note')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(tools.getByText('Tulis catatan')).toBeVisible();
});

test('dua tab pembaca menyelaraskan progres dengan beranda tanpa memuat ulang', async ({ page, context }) => {
  await page.goto('./');
  await page.locator('#belajarku').click();
  await expect(page.locator('#library')).toBeVisible();
  const first = await context.newPage();
  const second = await context.newPage();
  await Promise.all([first.goto('./fundamentals/'), second.goto('./fundamentals/')]);
  const overall = page.locator('#overall');
  const runtime = first.locator('[data-complete=runtime]');
  const nilai = second.locator('[data-complete=nilai]');

  await expect(nilai).toHaveAttribute('aria-pressed', 'false');
  await runtime.click();
  await expect(second.locator('[data-complete=runtime]')).toHaveAttribute('aria-pressed', 'true');
  await expect(overall).toHaveJSProperty('value', 1);

  await nilai.click();
  await expect(first.locator('[data-nav=nilai]')).toHaveClass(/is-done/);
  await expect(first.locator('#progress-track')).toHaveJSProperty('value', 2);
  await expect(overall).toHaveJSProperty('value', 2);
  await expect(page.locator('.report progress').first()).toHaveJSProperty('value', 2);

  await runtime.click();
  await expect(second.locator('[data-complete=runtime]')).toHaveAttribute('aria-pressed', 'false');
  await expect(overall).toHaveJSProperty('value', 1);
  await first.reload();
  await expect(runtime).toHaveAttribute('aria-pressed', 'false');
  await expect(first.locator('[data-complete=nilai]')).toHaveAttribute('aria-pressed', 'true');
});

test('data lokal rusak tidak menghalangi pembacaan atau penyimpanan progres baru', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('./');
  await page.evaluate(() => {
    localStorage.setItem('pondasi.progress.v1', '["runtime"');
    localStorage.setItem('pondasi.quiz.v1', '{"score":999}');
    localStorage.setItem('pondasi.study.runtime', '{"marked":"false","note":42}');
    localStorage.setItem('bukubesar.progress.v1', '{"wallet":true}');
    localStorage.setItem('bukubesar.last', '{');
  });
  await page.reload();
  await expect(page.locator('#overall')).toHaveJSProperty('value', 0);
  await page.locator('#belajarku').click();
  await expect(page.locator('#library')).toBeVisible();
  await expect(page.locator('#notebook a')).toHaveCount(0);
  await expect(page.locator('.report small').first()).toContainText('Belum kuis');

  await page.goto('./fundamentals/#uji');
  await expect(page.locator('#quiz-submit')).toBeEnabled();
  await expect(page.locator('#quiz-best')).toHaveText(/^0 dari /);
  await expect(page.locator('#progress-track')).toHaveJSProperty('value', 0);
  await page.locator('[data-complete=runtime]').click();
  await expect(page.locator('#progress-track')).toHaveJSProperty('value', 1);
  await page.goto('./');
  await expect(page.locator('#overall')).toHaveJSProperty('value', 1);
  expect(errors).toEqual([]);
});

test('progres yang gagal disimpan tidak diumumkan sebagai berhasil', async ({ page }) => {
  await page.goto('./fundamentals/');
  await page.evaluate(() => {
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'pondasi.progress.v1') throw new DOMException('Quota exceeded', 'QuotaExceededError');
      setItem.call(this, key, value);
    };
  });
  const complete = page.locator('[data-complete=runtime]');
  const toast = page.locator('#toast');
  await complete.click();
  await expect(toast).toContainText('Gagal menyimpan progres');
  await expect(toast).not.toContainText('Bab ditandai selesai.');
  await expect(complete).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#progress-track')).toHaveJSProperty('value', 0);
  await page.reload();
  await expect(complete).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#progress-track')).toHaveJSProperty('value', 0);
});

test('pilihan tema terang tetap berlaku saat sistem memakai tema gelap', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('./');
  const root = page.locator('html');
  const toggle = page.locator('#theme-toggle');
  await expect(root).toHaveAttribute('data-theme', 'dark');
  await expect(toggle).toHaveAccessibleName(/mode terang/i);
  await toggle.click();
  await expect(root).not.toHaveAttribute('data-theme', 'dark');
  await page.locator('#start').click();
  await expect(page).toHaveURL(/fundamentals\/$/);
  await expect(toggle).toHaveAccessibleName(/mode gelap/i);
  await page.reload();
  await expect(root).not.toHaveAttribute('data-theme', 'dark');
  await expect(toggle).toHaveAccessibleName(/mode gelap/i);
});

test('tema seri lama tetap terbaca jika preferensi teks rusak', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('./');
  await page.evaluate(() => {
    localStorage.setItem('bukubesar.size', '{');
    localStorage.setItem('pondasi.theme', 'dark');
  });
  await page.goto('./fundamentals/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('#theme-toggle')).toHaveAccessibleName(/mode terang/i);
});
