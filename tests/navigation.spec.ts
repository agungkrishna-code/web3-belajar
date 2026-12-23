import { expect, test } from '@playwright/test';
import series from '../src/lib/series.json' with { type: 'json' };

test.use({ reducedMotion: 'reduce' });

test('izin clipboard ditolak: fokus tombol Salin bertahan dan teks kode dipilih', async ({ page }) => {
  await page.goto('./fundamentals/');
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined });
  });
  const button = page.locator('[data-copy-target]').first();
  const code = await button.getAttribute('data-copy-target');
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(button).toHaveText('Salin manual');
  await expect(button).toBeFocused();
  const selected = await page.evaluate(() => window.getSelection()?.toString());
  expect(selected?.replaceAll('\r\n', '\n')).toBe(await page.locator(`#${code}`).textContent());
});

test('daftar isi memfokuskan bab aktif dan Escape mengembalikan fokus ke tombol', async ({ page }) => {
  await page.goto('./fundamentals/#%72untime');
  await expect(page.locator('[data-nav=runtime]')).toHaveAttribute('aria-current', 'true');
  const toggle = page.locator('[data-quick=toc]');
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#quickbar-panel a[href="#runtime"]')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#quickbar-panel')).toBeHidden();
});

test('pencarian dengan papan ketik memindahkan fokus ke judul bab', async ({ page }) => {
  await page.goto('./fundamentals/');
  const input = page.locator('#search-input');
  const results = page.locator('#search-results');
  await page.keyboard.press('/');
  await expect(input).toBeFocused();
  await input.fill('Cara JavaScript berjalan');
  await page.keyboard.press('ArrowDown');
  await expect(results.locator('a[href="#runtime"]')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(results).toBeHidden();
  await expect(input).toBeFocused();

  await input.fill('Nilai, tipe, dan kesamaan');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/fundamentals\/#nilai$/);
  await expect(page.locator('#nilai h2')).toBeFocused();
  await expect(input).toHaveValue('');
  await expect(results).toBeHidden();
});

test('menu ponsel mengembalikan fokus saat ditutup dan memfokuskan bab yang dipilih', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('./');
  const menu = page.locator('#home-menu');
  await menu.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main-nav a').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');

  await page.goto('./fundamentals/');
  const toggle = page.locator('#menu-toggle');
  const close = page.locator('#sidebar-close');
  const sidebar = page.locator('#sidebar');
  await expect(sidebar).toHaveJSProperty('inert', true);
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(close).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(sidebar.locator('a').last()).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(close).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await expect(sidebar).toHaveJSProperty('inert', true);

  await page.keyboard.press('Enter');
  await expect(close).toBeFocused();
  await sidebar.locator('[data-nav=runtime]').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/fundamentals\/#runtime$/);
  await expect(page.locator('#runtime h2')).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(sidebar).toHaveJSProperty('inert', true);
});

for (const { dir } of series) {
  test(`${dir}: fragmen URL yang rusak tidak memutus navigasi ke kuis`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(`./${dir}/#%E0%A4%A`);
    await expect(page.locator('[data-complete]').first()).toBeEnabled();
    await page.locator('[data-nav=uji]').click();
    await expect(page).toHaveURL(/#uji$/);
    await expect(page.locator('#quiz-submit')).toBeEnabled();
    expect(errors).toEqual([]);
  });
}
