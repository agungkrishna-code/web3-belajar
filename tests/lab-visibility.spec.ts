import { expect, test } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

test('tombol ulangi klasifikasi tersedia setelah satu jawaban', async ({ page }) => {
  await page.goto('./docs/#web2-web3');
  await expect(page.locator('[data-labs=ready]')).toBeAttached();
  const reset = page.locator('.classify-reset');
  await expect(reset).toBeHidden();
  await page.locator('[data-classify]').first().click();
  await reset.click();
  await expect(reset).toBeHidden();
  await expect(page.locator('#classify-score')).toContainText('0 dari 6');
});

test('transfer ERC721 muncul setelah mint dan menghapus izin saat pemilik berganti', async ({ page }) => {
  await page.goto('./solidity/#lab-erc721');
  await expect(page.locator('[data-series]')).toHaveAttribute('data-labs', 'ready');
  const form = page.locator('#nft-transfer-wrap');
  const list = page.locator('#nft-list');
  const action = form.locator('#nft-action');
  const target = form.locator('#nft-target');
  const run = form.locator('#nft-run');

  await expect(list).toContainText('Belum ada token.');
  await expect(form).toBeHidden();
  await page.locator('#nft-mint').click();
  await expect(form).toBeVisible();
  await expect(form.locator('#nft-id')).toHaveValue('1');
  await expect(list.locator('.row-main')).toHaveText('#1 · Alice');

  await action.selectOption('approve');
  await target.selectOption('bob');
  await run.click();
  await expect(list).toContainText('approved Bob');
  await page.locator('[data-nft-account=bob]').click();
  await action.selectOption('transfer');
  await target.selectOption('carol');
  await run.click();
  await expect(list.locator('.row-main')).toHaveText('#1 · Carol');
  await expect(list).not.toContainText('approved');
  await expect(form).toBeVisible();
});

test('pemilih akun dan tombol Tolak hanya muncul saat wallet meminta pilihan', async ({ page }) => {
  await page.goto('./nextjs/');
  const series = page.locator('[data-series]');
  const lab = page.locator('#lab-connect');
  const picker = lab.locator('#connect-accounts');
  const reject = lab.locator('[data-connect-reject]');
  const connect = lab.locator('#connect-btn');
  const change = lab.locator('#connect-account');
  const first = picker.locator('[data-account=acc1]');
  const address = lab.locator('#connect-address');

  async function expectClosed() {
    await expect(picker).toBeHidden();
    await expect(reject).toBeHidden();
  }

  await expect(series).toHaveAttribute('data-labs', 'deferred');
  await expect(picker).toHaveCSS('display', 'none');
  await expect(reject).toHaveCSS('display', 'none');
  await lab.scrollIntoViewIfNeeded();
  await expect(series).toHaveAttribute('data-labs', 'ready');
  await expectClosed();

  await connect.click();
  await expect(picker).toBeVisible();
  await expect(reject).toBeVisible();
  await expect(first).toBeFocused();
  await reject.click();
  await expectClosed();
  await expect(connect).toBeFocused();
  await expect(address).toHaveText('Belum terhubung');

  await connect.click();
  await first.click();
  await expect(address).toHaveText('0x7a9f...4c21');
  await expectClosed();
  await expect(change).toBeFocused();
  await change.click();
  await expect(picker).toBeVisible();
  await expect(reject).toBeVisible();
  await reject.click();
  await expectClosed();
  await expect(change).toBeFocused();
  await expect(address).toHaveText('0x7a9f...4c21');

  await change.click();
  await expect(picker).toBeVisible();
  await lab.locator('#connect-disconnect').click();
  await expectClosed();
  await expect(address).toHaveText('Belum terhubung');
});
