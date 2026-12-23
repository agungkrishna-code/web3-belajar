import { expect, test, type Page } from '@playwright/test';
import bank from '../src/quizzes/fundamentals.json' with { type: 'json' };

test.use({ reducedMotion: 'reduce', colorScheme: 'light' });

async function grade(page: Page, questions: typeof bank, wrong: string[]) {
  const fields = page.locator('.quiz-q');
  await expect(fields).toHaveCount(questions.length);
  expect(
    await fields.evaluateAll((items) => items.map((item) => item.getAttribute('data-question'))),
  ).toEqual(questions.map(({ id }) => id));
  await fields.evaluateAll(
    (items, answers) => {
      items.forEach((item, i) => item.querySelectorAll('input')[answers[i]].click());
    },
    questions.map(({ id, answer, options }) => (wrong.includes(id) ? (answer + 1) % options.length : answer)),
  );
  await page.click('#quiz-submit');
  await expect(page.locator('#quiz-result')).toBeFocused();
  await expect(page.locator('.quiz-chapter')).toHaveCount(wrong.length);
}

test('latihan ulang bertahan setelah muat ulang dan hanya menyisakan soal yang masih salah', async ({
  page,
  context,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('./fundamentals/#uji');
  await expect(page.locator('#quiz-submit')).toBeEnabled();
  await expect(page.locator('#quiz-review')).toHaveCount(0);
  const missed = [bank[0], bank[3], bank[5], bank[12], bank[18]];
  const ids = missed.map(({ id }) => id);
  await grade(page, bank, ids);
  await expect(page.locator('#quiz-best')).toHaveText('15 dari 20');
  await expect(page.locator('#quiz-result')).toContainText('Kamu belum lulus.');
  await expect(page.locator('#quiz-review')).toHaveText('Ulangi 5 soal yang salah');
  expect(await page.evaluate(() => localStorage.getItem('pondasi.review.v1'))).toBe(JSON.stringify(ids));
  for (const { id, chapter } of missed) {
    const link = page.locator(`[data-question="${id}"] .quiz-chapter`);
    await expect(link).toHaveAttribute('href', `#${chapter}`);
    await expect(link).toHaveText(
      `Baca ulang: ${await page.locator(`#${chapter}`).getAttribute('data-title')}`,
    );
  }

  await page.reload();
  const retry = page.locator('#quiz-review');
  await expect(retry).toBeEnabled();
  await expect(page.locator('#quiz-form input:checked')).toHaveCount(0);
  await retry.press('Enter');
  await expect(page.locator('#quiz-form input').first()).toBeFocused();
  await expect(page.locator('#quiz-form input:checked')).toHaveCount(0);
  await page.click('#quiz-submit');
  await expect(page.locator('#quiz-status')).toContainText('nomor 1');
  await grade(page, missed, [bank[3].id]);
  await expect(page.locator('#quiz-result')).toContainText('4 dari 5 benar');
  await expect(retry).toHaveText('Ulangi 1 soal yang salah');
  await page.locator('.quiz-chapter').click();
  await expect(page).toHaveURL(/#bigint$/);
  expect(errors).toEqual([]);

  const next = await context.newPage();
  await next.setViewportSize({ width: 320, height: 740 });
  await next.goto('./fundamentals/#uji');
  await next.click('#theme-toggle');
  await expect(next.locator('html')).toHaveAttribute('data-theme', 'dark');
  await next.click('#quiz-review');
  await grade(next, [bank[3]], []);
  await expect(next.locator('#quiz-review')).toHaveCount(0);
  await expect(next.locator('#quiz-best')).toHaveText('15 dari 20');
  await expect(next.locator('[data-nav=uji]')).not.toHaveClass(/is-done/);
  await expect(next.locator('#quiz-result')).toContainText('1 dari 1 benar');
  expect(await next.evaluate(() => localStorage.getItem('pondasi.review.v1'))).toBe('[]');
  expect(await next.evaluate(() => localStorage.getItem('pondasi.progress.v1'))).toBeNull();
  expect(await next.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await expect(retry).toHaveCount(0);
  await next.click('#quiz-retry');
  await expect(next.locator('.quiz-q')).toHaveCount(bank.length);
  await expect(next.locator('#quiz-form input:checked')).toHaveCount(0);
});

test('Belajarku langsung membuka soal yang salah dan mengabaikan ID kedaluwarsa', async ({ page }) => {
  await page.goto('./');
  await page.evaluate((id) => {
    localStorage.setItem('pondasi.review.v1', JSON.stringify([id, 'id-lama', id]));
    localStorage.setItem('pondasi.quiz.v1', '19');
    localStorage.setItem('bukubesar.playground.v1', '["bigint"]');
  }, bank[3].id);
  await page.click('#belajarku');
  await expect(page.locator('[data-passed=bigint]')).toHaveText('Lulus');
  const link = page.locator('.review-link:visible');
  await expect(link).toHaveText('Ulangi 1 soal yang salah');
  await link.click();
  await expect(page.locator('#quiz-submit')).toBeEnabled({ timeout: 15000 });
  await expect(page.locator('.quiz-review-note')).toContainText('Latihan ulang: 1 soal');
  await grade(page, [bank[3]], []);
  await expect(page.locator('#quiz-best')).toHaveText('19 dari 20');
  await page.goto('./#belajarku');
  await expect(page.locator('#library')).toBeVisible();
  await expect(page.locator('.review-link:visible')).toHaveCount(0);
});

test('latihan dengan semua soal tidak memberi kelulusan meski semua jawaban benar', async ({ page }) => {
  await page.goto('./fundamentals/#uji');
  await page.evaluate(
    (ids) => {
      localStorage.setItem('pondasi.quiz.v1', '0');
      localStorage.setItem('pondasi.review.v1', JSON.stringify([...ids, ids[0], 'lama', null]));
    },
    bank.map(({ id }) => id),
  );
  await page.reload();
  await page.click('#quiz-review');
  await grade(page, bank, []);
  await expect(page.locator('#quiz-best')).toHaveText('0 dari 20');
  await expect(page.locator('[data-nav=uji]')).not.toHaveClass(/is-done/);
  expect(await page.evaluate(() => localStorage.getItem('pondasi.quiz.v1'))).toBe('0');
  expect(await page.evaluate(() => localStorage.getItem('pondasi.progress.v1'))).toBeNull();
  await page.reload();
  await expect(page.locator('#quiz-submit')).toBeEnabled();
  await expect(page.locator('#quiz-review')).toHaveCount(0);
});

test('gagal menyimpan daftar soal tetap memungkinkan latihan dan penyimpanan skor kuis', async ({ page }) => {
  await page.goto('./fundamentals/#uji');
  await expect(page.locator('#quiz-submit')).toBeEnabled();
  await page.evaluate(() => {
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'pondasi.review.v1') throw new DOMException('Penuh', 'QuotaExceededError');
      setItem.call(this, key, value);
    };
  });
  await grade(page, bank, [bank[2].id]);
  await expect(page.locator('#quiz-status')).toContainText('Gagal menyimpan daftar soal');
  await expect(page.locator('[data-nav=uji]')).toHaveClass(/is-done/);
  await page.click('#quiz-review');
  await grade(page, [bank[2]], []);
  await expect(page.locator('#quiz-best')).toHaveText('19 dari 20');
  await expect(page.locator('#quiz-review')).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('pondasi.review.v1'))).toBeNull();
});
