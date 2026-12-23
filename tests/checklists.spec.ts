import { expect, test } from '@playwright/test';

for (const [url, list, count] of [
  ['./fundamentals/#lab-gate', '#gate-list', '#gate-text'],
  ['./nextjs/#lab-checklist', '#checklist', '#checklist-status'],
]) {
  test(`${list} menyatukan centang dan pembatalan dari dua tab`, async ({ page, context }) => {
    const other = await context.newPage();
    await Promise.all([page.goto(url), other.goto(url)]);
    const boxes = page.locator(`${list} input`);
    const peers = other.locator(`${list} input`);
    await Promise.all([boxes.nth(0).click(), peers.nth(1).click()]);
    await expect(page.locator(count)).toContainText('2 dari 8');
    await expect(other.locator(count)).toContainText('2 dari 8');
    await Promise.all([boxes.nth(0).click(), peers.nth(2).click()]);
    await expect(peers.nth(0)).toHaveJSProperty('checked', false);
    await expect(boxes.nth(2)).toHaveJSProperty('checked', true);
    await page.reload();
    await expect(boxes.nth(0)).toHaveJSProperty('checked', false);
    await expect(boxes.nth(1)).toHaveJSProperty('checked', true);
    await expect(boxes.nth(2)).toHaveJSProperty('checked', true);
  });
}

test('laporan deploy memakai label lab dan mengikuti perubahan serta reset di tab lain', async ({
  page,
  context,
}) => {
  const other = await context.newPage();
  await Promise.all([page.goto('./deploy/#lab-gate'), other.goto('./deploy/#lab-gate')]);
  const address = `0x${'1'.repeat(40)}`;
  await Promise.all([page.fill('#gate-name', 'MiniVault'), other.fill('#gate-address', address)]);
  await expect(page.locator('#gate-address')).toHaveValue(address);
  await expect(other.locator('#gate-name')).toHaveValue('MiniVault');
  await page.click('#gate-tests');
  await expect(other.locator('#gate-tests')).toHaveJSProperty('checked', true);
  await page.click('#gate-run');
  const report = page.locator('#gate-report');
  await expect(report).toContainText('Akun deployer benar');
  await expect(report).not.toContainText('constructor args');
  await other.click('#gate-owner');
  await expect(page.locator('#gate-owner')).toHaveJSProperty('checked', true);
  await expect(report).toContainText('Laporan akan muncul');
  await page.click('#gate-run');
  await expect(report).toContainText('2 dari 16');
  await other.click('#gate-reset');
  await expect(page.locator('#gate-name')).toHaveValue('minivault-sepolia-01');
  await expect(page.locator('#gate-address')).toHaveValue('');
  await expect(page.locator('#lab-gate input:checked')).toHaveCount(0);
  await expect(report).toContainText('Laporan akan muncul');
});

test('tab yang belum menerima revisi baru tidak bisa mencentang bukti untuk commit lain', async ({
  page,
  context,
}) => {
  const other = await context.newPage();
  await Promise.all([page.goto('./security/#lab-gate'), other.goto('./security/#lab-gate')]);
  await page.fill('#gate-commit', 'abc1234');
  await expect(other.locator('#gate-commit')).toHaveValue('abc1234');
  await Promise.all([page.click('#gate-test'), other.fill('#gate-name', 'Latihan')]);
  await expect(page.locator('#gate-name')).toHaveValue('Latihan');
  await expect(other.locator('#gate-test')).toHaveJSProperty('checked', true);
  await other.click('#gate-run');
  await expect(other.locator('#gate-report')).toContainText('[x] Hasil uji dasar');

  await page.fill('#gate-commit', 'abc1235');
  await page.click('#gate-access');
  await expect
    .poll(() =>
      page.evaluate(() => {
        const saved = JSON.parse(localStorage.getItem('benteng.gate.v2')!);
        return [saved.commit, saved.checks['gate-test'], saved.checks['gate-access']];
      }),
    )
    .toEqual(['abc1235', false, true]);
  await expect(other.locator('#gate-commit')).toHaveValue('abc1235');
  await expect(other.locator('#gate-access')).toBeChecked();
  // Simulate a stale view and its click in one task, before another storage event can run.
  await other.evaluate(() => {
    document.querySelector<HTMLInputElement>('#gate-commit')!.value = 'abc1234';
    document.querySelector<HTMLInputElement>('#gate-fuzz')!.click();
  });
  await expect(other.locator('#gate-status')).toContainText('Revisi berubah di tab lain');
  await expect(other.locator('#gate-commit')).toHaveValue('abc1235');
  await expect(other.locator('#gate-fuzz')).toHaveJSProperty('checked', false);
  await expect(other.locator('#gate-access')).toHaveJSProperty('checked', true);
  await expect(other.locator('#gate-report')).toHaveText('Belum ada laporan.');
  await page.reload();
  await expect(page.locator('#gate-fuzz')).toHaveJSProperty('checked', false);
  await expect(page.locator('#gate-access')).toHaveJSProperty('checked', true);
  await other.click('#gate-reset');
  await expect(page.locator('#gate-commit')).toHaveValue('');
  await expect(page.locator('#lab-gate input:checked')).toHaveCount(0);
});

test('data rusak diabaikan dan kegagalan simpan tidak menghapus tulisan lokal', async ({ page, context }) => {
  const other = await context.newPage();
  await other.goto('./security/#lab-gate');
  await other.evaluate(() => {
    localStorage.setItem('benteng.gate.v2', '{"name":42,"commit":{},"checks":{"gate-test":true}}');
    localStorage.setItem('pondasi.project.v1', '[["route"],null,"validate","validate"]');
  });
  await page.goto('./security/#lab-gate');
  await expect(page.locator('#gate-name')).toHaveValue('');
  await expect(page.locator('#gate-commit')).toHaveValue('');
  await expect(page.locator('#gate-test')).toHaveJSProperty('checked', false);
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    };
  });
  await page.fill('#gate-name', 'Catatan lokal');
  await expect(page.locator('#gate-status')).toContainText('Gagal menyimpan');
  await other.fill('#gate-commit', 'abcdef0');
  await expect(page.locator('#gate-commit')).toHaveValue('abcdef0');
  await expect(page.locator('#gate-name')).toHaveValue('Catatan lokal');

  await page.goto('./fundamentals/#lab-gate');
  await expect(page.locator('#gate-text')).toContainText('1 dari 8');
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    };
  });
  await page.click('#gate-list input[value=route]');
  await expect(page.locator('#gate-status')).toContainText('Gagal menyimpan');
  await expect(page.locator('#gate-list input[value=route]')).toHaveJSProperty('checked', false);
  await expect(page.locator('#gate-text')).toContainText('1 dari 8');
});
