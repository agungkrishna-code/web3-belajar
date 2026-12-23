import { expect, test } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

test('subjudul mendapat ID sebelum panel muncul dan baru diukur saat terlihat', async ({ page }) => {
  await page.setViewportSize({ width: 1240, height: 800 });
  await page.goto('./fundamentals/');
  await expect(page.locator('[data-nav=mulai]')).toHaveAttribute('aria-current', 'true');
  await expect(page.locator('#toc-nav')).toBeHidden();

  const heading = page.locator('#runtime h3').last();
  await heading.evaluate((element) => {
    element.removeAttribute('id');
    const bounds = element.getBoundingClientRect.bind(element);
    element.getBoundingClientRect = () => {
      element.getBoundingClientRect = bounds;
      element.setAttribute('data-measured', '');
      return bounds();
    };
    element.scrollIntoView({ block: 'start', behavior: 'instant' });
  });
  await expect(page.locator('[data-nav=runtime]')).toHaveAttribute('aria-current', 'true');
  await expect(heading).toHaveAttribute('id', /^runtime-/);
  await expect(heading).not.toHaveAttribute('data-measured');
  const id = await heading.getAttribute('id');

  await page.setViewportSize({ width: 1241, height: 800 });
  const link = page.locator(`#toc-nav a[href="#${id}"]`);
  await expect(link).toBeVisible();
  await expect(heading).toHaveAttribute('data-measured');
  await link.click();
  await expect(page).toHaveURL(new RegExp(`#${id}$`));
  await expect(link).toHaveClass(/is-active/);
});

test('blok kode bisa difokuskan dan diberi label hanya ketika perlu digulir', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('./solidity/#kontrak');
  const block = page.locator('#kontrak .code-block pre').first();
  await block.scrollIntoViewIfNeeded();
  await expect(block).toHaveAttribute('tabindex', '0');
  await expect(block).toHaveAttribute('aria-label', 'Blok kode, dapat digulir horizontal');
  await page.locator('#kontrak .copy-btn').first().focus();
  await page.keyboard.press('Tab');
  await expect(block).toBeFocused();

  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(block).not.toHaveAttribute('tabindex');
  await expect(block).not.toHaveAttribute('aria-label');
});
