import { expect, test } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

for (const [series, exercise] of [
  ['fundamentals', 'bigint'],
  ['solidity', 'counter'],
]) {
  test(`${exercise}: toolbar tidak menutup editor sebelum atau sesudah mendapat fokus`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto(`./${series}/#latihan-${exercise}`);
    const editor = page.locator(`#kode-${exercise}`);
    const toolbar = page.getByRole('region', { name: 'Aksi cepat belajar', includeHidden: true });
    await expect(page.locator('[data-labs=ready]')).toBeAttached();
    await editor.evaluate((node) => node.scrollIntoView({ block: 'end', behavior: 'instant' }));
    await expect(page.locator('.quickbar')).toBeAttached();
    await expect(page.locator('.quickbar')).toBeHidden();
    await editor.click();
    await expect(editor).toBeFocused();
    await page.setViewportSize({ width: 360, height: 440 });
    await expect(page.locator('.quickbar')).toBeHidden();
    await page.keyboard.press('Tab');
    await expect(page.locator('[data-run]')).toBeFocused();
    await expect(page.locator('.quickbar')).toBeHidden();
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await expect(toolbar).toBeVisible();
  });
}

test('BigInt: jalankan, perbaiki, hentikan dan pulihkan contoh di layar kecil', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('./fundamentals/#latihan-bigint');
  const editor = page.locator('#kode-bigint');
  const run = page.locator('[data-run]');
  const result = page.locator('.playground .results');
  const starter = await editor.inputValue();
  await page.locator('.playground summary').click();
  await expect(page.locator('.playground details p')).toBeVisible();
  await run.click();
  await expect(result).toContainText('0 dari 3');
  await editor.fill('console.log(10n ** 18n)');
  await page.locator('[data-try]').click();
  await expect(result.locator('samp')).toContainText('1000000000000000000');
  await expect(page.locator('[data-complete-label]')).toBeEmpty();
  await editor.fill('function jumlahWei(a,b){console.log(a); return BigInt(a)+BigInt(b)}');
  await run.click();
  await expect(result).toContainText('3 dari 3');
  await expect(result.locator('samp')).toContainText('1000000000000000000');
  await expect(page.locator('[data-complete-label]')).toContainText('Pernah lulus');
  await editor.fill('function jumlahWei(){ return typeof localStorage + typeof fetch }');
  await run.click();
  await expect(result).toContainText('undefinedundefined');
  await editor.fill('while (true) {}');
  await run.click();
  await run.click();
  await expect(result).toContainText('dihentikan');
  await run.click();
  await expect(result).toContainText('Waktu habis');
  await editor.fill('function jumlahWei( {');
  await run.click();
  await expect(result).toContainText('Periksa kode:');
  await page.locator('[data-reset]').click();
  await expect(editor).toHaveValue(starter);
  await expect(editor).toBeFocused();
  await expect(page.locator('[data-reset]')).toBeDisabled();
  await expect(page.locator('html')).toHaveJSProperty('scrollWidth', 320);
  await page.reload();
  await expect(page.locator('[data-complete-label]')).toHaveText('Pernah lulus');
  expect(errors).toEqual([]);
});

test('Counter: kompilasi dan pengujian menghasilkan putusan sesuai perilaku kontrak', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const compilerLoads: string[] = [];
  page.on('request', (req) => {
    if (req.url().endsWith('/solc.js')) compilerLoads.push(req.url());
  });
  await page.goto('./solidity/#latihan-counter');
  const editor = page.locator('#kode-counter');
  const run = page.locator('[data-run]');
  const result = page.locator('.playground .results');
  const starter = await editor.inputValue();
  expect(compilerLoads).toEqual([]);
  await run.click();
  await expect(result).toContainText('3 dari 4', { timeout: 15000 });
  await expect(result.locator('[data-failed]')).toContainText('pengguna biasa');
  await editor.fill('contract Saldo { uint256 public saldo = 42; }');
  await page.locator('[data-try]').click();
  await expect(result).toContainText('Saldo:', { timeout: 15000 });
  await expect(page.locator('[data-complete-label]')).toBeEmpty();
  await editor.fill(starter.replace('require(count', 'require(msg.sender == owner);\n        require(count'));
  await run.click();
  await expect(result).toContainText('4 dari 4', { timeout: 15000 });
  await expect(page.locator('[data-complete-label]')).toHaveText('Pernah lulus');
  await editor.fill('contract Counter {');
  await run.click();
  await expect(result).toContainText('ParserError', { timeout: 15000 });
  await page.setViewportSize({ width: 360, height: 800 });
  await page.locator('#theme-toggle').click();
  await expect(page.locator('html')).toHaveJSProperty('scrollWidth', 360);
  expect(errors).toEqual([]);
});

test('latihan kode bisa dijalankan offline pertama kali setelah unduhan', async ({
  page,
  context,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'Simulasi jaringan menggunakan Chromium');
  await page.goto('./#belajarku');
  await page.click('#offline');
  await expect(page.locator('#download-status')).toContainText('siap dibaca offline', { timeout: 15000 });
  await context.setOffline(true);
  await page.goto('./fundamentals/#latihan-bigint');
  await page.locator('[data-run]').click();
  await expect(page.locator('.playground .results')).toContainText('0 dari 3');
  await page.goto('./solidity/#latihan-counter');
  await page.locator('[data-run]').click();
  await expect(page.locator('.playground .results')).toContainText('3 dari 4', { timeout: 15000 });
});
