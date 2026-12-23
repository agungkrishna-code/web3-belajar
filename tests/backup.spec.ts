import { readFile } from 'node:fs/promises';
import { expect, type Page, test } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

async function download(page: Page, id: string) {
  const [file] = await Promise.all([page.waitForEvent('download'), page.locator(id).click()]);
  return {
    name: file.suggestedFilename(),
    mimeType: 'application/json',
    buffer: await readFile(await file.path()),
  };
}

test('ekspor, pratinjau, gabungkan dan ganti progres tanpa jaringan', async ({ page, context }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('./');
  await page.evaluate(() => {
    localStorage.setItem('pondasi.progress.v1', '["runtime","uji"]');
    localStorage.setItem('pondasi.study.runtime', JSON.stringify({ marked: true, note: '<img src=x>' }));
    localStorage.setItem('pondasi.quiz.v1', '16');
    localStorage.setItem('pondasi.review.v1', '["pecahan-biner"]');
    localStorage.setItem('bukubesar.playground.v1', '["counter"]');
    localStorage.setItem('pondasi.project.v1', '["route"]');
    localStorage.setItem('bukubesar.last', '{"module":"pondasi","id":"runtime"}');
    localStorage.setItem('dermaga.gate.v1', '{"name":"rahasia"}');
    window.addEventListener('bukubesar:restored', () => {
      document.body.dataset.restored = String(Number(document.body.dataset.restored ?? 0) + 1);
    });
  });
  await page.locator('#belajarku').click();
  await expect(page.locator('#backup-export')).toBeVisible();
  await context.setOffline(true);
  const notes = await download(page, '#backup-notes');
  expect(notes.name).toMatch(/\.md$/);
  expect(notes.buffer.toString()).toContain('### Cara JavaScript berjalan\n\n    <img src=x>');
  const file = await download(page, '#backup-export');
  expect(file.name).toMatch(/\.json$/);
  expect(file.buffer.toString()).not.toContain('rahasia');
  await page.evaluate(() => {
    localStorage.setItem('pondasi.progress.v1', '["nilai"]');
    localStorage.setItem('pondasi.study.runtime', '{"marked":false,"note":"Lokal"}');
    localStorage.setItem('pondasi.study.nilai', '{"marked":true,"note":"Baru"}');
    localStorage.setItem('pondasi.quiz.v1', '19');
    localStorage.removeItem('bukubesar.playground.v1');
    localStorage.removeItem('pondasi.review.v1');
  });
  const pick = page.locator('#backup-import');
  const mode = page.locator('#backup-mode');
  const conflict = page.locator('#backup-conflict');
  const warning = page.locator('#backup-warning');
  const confirm = page.locator('#backup-confirm');
  const apply = page.locator('#backup-apply');
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), pick.click()]);
  await chooser.setFiles(file);
  await expect(page.locator('#backup-date')).toBeFocused();
  await expect(page.locator('#backup-summary')).toContainText('1 bab selesai');
  await expect(mode).toHaveValue('merge');
  await expect(warning).toBeHidden();
  await expect(conflict).toBeVisible();
  await expect(page.locator('#backup-differences')).toContainText('1 bab');
  await expect(page.locator('#backup img')).toHaveCount(0);
  await page.keyboard.press('Tab');
  await expect(mode).toBeFocused();
  await page.locator('#backup-keep').check();
  await page.locator('#backup-keep').uncheck();

  await mode.selectOption('replace');
  await expect(conflict).toBeHidden();
  await expect(warning).toBeVisible();
  await expect(apply).toBeDisabled();
  await confirm.check();
  await expect(apply).toBeEnabled();
  await mode.selectOption('merge');
  await expect(warning).toBeHidden();
  await expect(conflict).toBeVisible();
  await expect(apply).toBeEnabled();
  await mode.selectOption('replace');
  await expect(confirm).not.toBeChecked();
  await expect(apply).toBeDisabled();
  await page.locator('#backup-cancel').click();
  await expect(pick).toBeFocused();
  expect(await page.evaluate(() => localStorage.getItem('pondasi.progress.v1'))).toBe('["nilai"]');
  await page.locator('#backup-file').setInputFiles(file);
  await apply.click();
  await expect(page.locator('#backup-status')).toContainText('sudah digabung');
  await expect(page.locator('body')).toHaveAttribute('data-restored', '1');
  await expect(page.locator('#overall')).toHaveJSProperty('value', 2);
  await expect(page.locator('#notebook img')).toHaveCount(0);
  await expect(page.locator('#notebook')).toContainText('<img src=x>');
  expect(await page.evaluate(() => localStorage.getItem('pondasi.quiz.v1'))).toBe('19');
  expect(await page.evaluate(() => localStorage.getItem('pondasi.study.runtime'))).toContain(
    'Lokal\\n\\nDari cadangan:\\n<img src=x>',
  );
  expect(await page.evaluate(() => localStorage.getItem('pondasi.review.v1'))).toBe('["pecahan-biner"]');
  expect(await page.evaluate(() => localStorage.getItem('bukubesar.playground.v1'))).toBe('["counter"]');
  await page.locator('#backup-file').setInputFiles(file);
  await expect(mode).toBeVisible();
  await expect(mode).toHaveValue('merge');
  await expect(conflict).toBeHidden();
  await expect(warning).toBeHidden();
  await mode.selectOption('replace');
  await expect(warning).toBeVisible();
  await expect(apply).toBeDisabled();
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%';
  });
  expect(await page.locator('#backup').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '';
  });
  for (const theme of ['light', 'dark']) {
    await page.evaluate((value) => {
      document.documentElement.dataset.theme = value;
    }, theme);
    for (const width of [320, 360, 600, 820, 1440]) {
      await page.setViewportSize({ width, height: 740 });
      expect(await page.locator('#library').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
      for (const control of await page.locator('#backup :is(button, select, .backup-choice):visible').all()) {
        expect((await control.boundingBox())?.height).toBeGreaterThanOrEqual(44);
      }
    }
  }
  await confirm.check();
  await apply.press('Enter');
  await expect(page.locator('#backup-status')).toContainText('sudah diganti');
  await expect(page.locator('body')).toHaveAttribute('data-restored', '2');
  await expect(page.locator('#overall')).toHaveJSProperty('value', 1);
  expect(await page.evaluate(() => localStorage.getItem('pondasi.study.nilai'))).toBeNull();
  expect(await page.evaluate(() => localStorage.getItem('pondasi.quiz.v1'))).toBe('16');
  expect(await page.evaluate(() => localStorage.getItem('dermaga.gate.v1'))).toContain('rahasia');
  await page.keyboard.press('Escape');
  await expect(page.locator('#library')).toBeHidden();
  expect(errors).toEqual([]);
});

test('data kosong, berkas salah, versi asing dan kegagalan tulis tidak menghapus data', async ({ page }) => {
  await page.goto('./');
  await page.locator('#belajarku').click();
  const status = page.locator('#backup-status');
  await page.locator('#backup-notes').click();
  await expect(status).toContainText('Belum ada catatan');
  await page.locator('#backup-export').click();
  await expect(status).toContainText('Belum ada progres');
  await page.evaluate(() => {
    localStorage.setItem('pondasi.progress.v1', '["runtime"]');
    localStorage.setItem('pondasi.quiz.v1', '20');
  });
  const file = await download(page, '#backup-export');
  const input = page.locator('#backup-file');
  await input.setInputFiles({ ...file, buffer: Buffer.from('{') });
  await expect(status).toContainText('tidak cocok');
  await input.setInputFiles({ ...file, buffer: Buffer.alloc(4 * 1024 * 1024 + 1) });
  await expect(status).toContainText('terlalu besar');
  const invalid = { ...JSON.parse(file.buffer.toString()), version: 99 };
  await input.setInputFiles({ ...file, buffer: Buffer.from(JSON.stringify(invalid)) });
  await expect(status).toContainText('belum didukung');
  await expect(page.locator('#backup-preview')).toBeHidden();
  await page.evaluate(() => {
    localStorage.setItem('pondasi.progress.v1', '["nilai"]');
    localStorage.setItem('pondasi.quiz.v1', '3');
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'pondasi.quiz.v1') throw new DOMException('Penuh', 'QuotaExceededError');
      set.call(this, key, value);
    };
  });
  await input.setInputFiles(file);
  await page.locator('#backup-apply').click();
  await expect(status).toContainText('Impor gagal');
  expect(await page.evaluate(() => localStorage.getItem('pondasi.progress.v1'))).toBe('["nilai"]');
  expect(await page.evaluate(() => localStorage.getItem('pondasi.quiz.v1'))).toBe('3');
});
