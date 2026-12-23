import { expect, test } from '@playwright/test';
import series from '../src/lib/series.json' with { type: 'json' };

const root = (process.env.SITE_URL || 'https://agungkrishna-code.github.io/web3-belajar/').replace(
  /\/?$/,
  '/',
);
const routes = ['', ...series.map(({ dir }) => `${dir}/`)];

test('sitemap dan pratinjau sosial memakai URL publik tanpa parameter kuis', async ({ page, request }) => {
  const map = await request.get('./sitemap.xml');
  expect(map.ok()).toBe(true);
  const locations = await page.evaluate(
    (xml) => {
      const doc = new DOMParser().parseFromString(xml, 'application/xml');
      return Array.from(doc.querySelectorAll('urlset > url > loc'), (loc) => loc.textContent);
    },
    await map.text(),
  );
  expect(locations).toEqual(routes.map((route) => root + route));
  expect(new Set(locations).size).toBe(8);
  const image = await request.get('./assets/book-512.png');
  expect(image.ok()).toBe(true);
  expect(image.headers()['content-type']).toContain('image/png');
  for (const route of routes) {
    await page.goto(`./${route}index.html?latihan=ulang#uji`);
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', root + route);
    await expect(page.locator('link[rel=sitemap]')).toHaveAttribute('href', `${root}sitemap.xml`);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', root + route);
    const title = await page.title();
    const description = await page.locator('meta[name=description]').getAttribute('content');
    expect(description).toBeTruthy();
    for (const [attribute, prefix] of [
      ['property', 'og'],
      ['name', 'twitter'],
    ]) {
      const meta = (field: string) => page.locator(`meta[${attribute}="${prefix}:${field}"]`);
      await expect(meta('title')).toHaveAttribute('content', title);
      await expect(meta('description')).toHaveAttribute('content', description!);
      await expect(meta('image')).toHaveAttribute('content', `${root}assets/book-512.png`);
      await expect(meta('image:alt')).toHaveAttribute('content', /Buku Besar/);
    }
  }
});
