import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { once } from 'node:events';

test('pembaruan offline menunggu tab lama dan hanya membersihkan cache situs ini', async ({
  page,
  context,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'Siklus pembaruan service worker di Chromium');
  const worker = readFileSync('scripts/worker.js', 'utf8');
  let edition = 1;
  const server = createServer((request, response) => {
    response.setHeader('Cache-Control', 'no-store');
    if (request.url === '/book/sw.js') {
      response.setHeader('Content-Type', 'text/javascript');
      response.end(`const version = '${edition}'; const urls = ['./'];\n${worker}`);
    } else {
      response.setHeader('Content-Type', 'text/plain');
      response.end(`Edisi ${edition}`);
    }
  });
  server.listen(0, '127.0.0.1');
  try {
    await once(server, 'listening');
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Server pengujian tidak aktif');
    const scope = `http://127.0.0.1:${address.port}/book/`;
    await page.goto(scope);
    await page.evaluate(async () => {
      await caches.open('bukubesar:other:1');
      await navigator.serviceWorker.register('./sw.js');
      await navigator.serviceWorker.ready;
    });
    await page.reload();
    edition = 2;
    await page.evaluate(async () => {
      const registration = await navigator.serviceWorker.ready;
      await registration.update();
    });
    await expect
      .poll(() => page.evaluate(async () => (await navigator.serviceWorker.ready).waiting?.state))
      .toBe('installed');
    await page.reload();
    await expect(page.locator('body')).toHaveText('Edisi 1');
    await page.close();
    const next = await context.newPage();
    await context.setOffline(true);
    await next.goto(scope);
    await expect(next.locator('body')).toHaveText('Edisi 2');
    await expect
      .poll(() => next.evaluate(() => caches.keys()))
      .toEqual(['bukubesar:other:1', `bukubesar:${scope}:2`]);
  } finally {
    server.close();
  }
});

test('pulihkan cache offline yang tidak lengkap tanpa menghapus progres', async ({
  page,
  context,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'Simulasi jaringan menggunakan Chromium');
  await page.goto('./');
  const status = page.locator('#download-status');
  await page.click('#belajarku');
  await page.click('#offline');
  await expect(status).toContainText('siap dibaca offline');
  await page.keyboard.press('Escape');
  const deleted = await page.evaluate(async () => {
    localStorage.setItem('pondasi.progress.v1', '["runtime"]');
    const prefix = `bukubesar:${document.baseURI}:`;
    const key = (await caches.keys()).find((name) => name.startsWith(prefix));
    if (!key) return false;
    const cache = await caches.open(key);
    return cache.delete('./fundamentals/');
  });
  expect(deleted).toBe(true);
  await page.click('#belajarku');
  await expect(status).toContainText('belum lengkap');
  await context.setOffline(true);
  await page.click('#offline');
  await expect(status).toContainText('belum lengkap');
  await expect(page.locator('#offline')).toBeEnabled();
  await context.setOffline(false);
  await page.click('#offline');
  await expect(status).toContainText('siap dibaca offline');
  await context.setOffline(true);
  await page.goto('./fundamentals/?ref=offline#runtime');
  await expect(page.locator('[data-nav=runtime]')).toHaveClass(/is-done/);
  await page.fill('#prec-a', '1');
  await expect(page.locator('#prec-bigint')).toContainText('1200000000000000000');
});
