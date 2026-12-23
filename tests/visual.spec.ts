import { expect, test } from '@playwright/test';
import series from '../src/lib/series.json' with { type: 'json' };

test.use({ reducedMotion: 'reduce', colorScheme: 'light' });

for (const width of [320, 360, 390, 768, 1024, 1440]) {
  test(`tata letak dan pergantian tema pada ${width}px`, async ({ page }) => {
    test.slow();
    await page.setViewportSize({ width, height: 900 });
    for (const route of ['', ...series.map((item) => `${item.dir}/`)]) {
      await page.goto(`./${route}`);
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      const title = page.getByRole('heading', { level: 1 });
      const toggle = page.locator('#theme-toggle');
      await expect(title).toBeVisible();
      await expect(toggle).toBeInViewport();
      const before = await title.boundingBox();
      for (const theme of ['dark', 'light']) {
        await toggle.click();
        await expect(page.locator('html')).toHaveCSS('color-scheme', theme);
        expect(await title.boundingBox(), route).toEqual(before);
        expect(await page.evaluate(() => document.documentElement.scrollWidth), route).toBe(width);
      }
      if (width === 320) {
        if (route) await expect(page.locator('[data-labs=ready]')).toBeAttached();
        const small = await page.locator('button:visible').evaluateAll((buttons) =>
          buttons
            .filter((button) => {
              const { width, height } = button.getBoundingClientRect();
              return width < 44 || height < 44;
            })
            .map((button) => button.outerHTML.slice(0, 120)),
        );
        expect(small, route).toEqual([]);
      }
    }
  });
}

test('tampilan katalog pulih setelah membuka dan menutup Belajarku', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Perbandingan piksel menggunakan Chromium');
  await page.goto('./');
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const catalog = page.locator('#kurikulum');
  await catalog.scrollIntoViewIfNeeded();
  const options = { animations: 'disabled' as const };
  const before = await catalog.screenshot(options);
  await page.click('#belajarku');
  await expect(page.locator('#library')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#belajarku')).toBeFocused();
  await page.mouse.click(1, 200);
  await page.mouse.move(0, 0);
  const after = await catalog.screenshot(options);
  expect(after.equals(before)).toBe(true);
});
