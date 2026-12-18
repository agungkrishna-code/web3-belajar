import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import series from '../src/lib/series.json' with { type: 'json' };
import type { Question } from '../src/lib/catalog';

test('beranda, pencarian, tema dan progres tersimpan', async ({page}) => {
  await page.goto('/');
  await expect(page.locator('.entry')).toHaveCount(7);
  await expect(page.locator('#overall')).toHaveAttribute('max', '128');
  await page.keyboard.press('/');
  await expect(page.locator('#search-input')).toBeFocused();
  await page.keyboard.type('Solidity');
  await expect(page.locator('#search-results a').first()).toBeVisible();
  await page.keyboard.press('Escape');
  await page.click('#theme-toggle');
  await page.click('#start');
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await page.locator('[data-complete]').first().click();
  await page.goto('/');
  await expect(page.locator('#overall')).toHaveJSProperty('value', 1);
  await expect(page.locator('#start')).toHaveText('Lanjut belajar');
  await page.click('#start');
  await expect(page).toHaveURL(/fundamentals\/#nilai$/);
});

for (const {dir, namespace} of series) {
  test(dir + ' navigasi, progres, kuis dan lab', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    const questions: Question[] = JSON.parse(readFileSync('src/quizzes/' + dir + '.json', 'utf8'));
    await page.goto('/' + dir + '/');
    await expect(page.locator('astro-island[ssr]')).toHaveCount(1);
    await page.locator('#quiz-form').scrollIntoViewIfNeeded();
    await page.waitForSelector('astro-island:not([ssr])', {state:'attached'});
    const ids = await page.locator('[id]').evaluateAll(nodes => nodes.map(n => n.id));
    expect(new Set(ids).size).toBe(ids.length);
    const broken = await page.locator('[data-copy-target], a[href^="#"]').evaluateAll(nodes =>
      nodes.map(n => n.getAttribute('data-copy-target') ?? n.getAttribute('href')!.slice(1))
        .filter(id => id && !document.getElementById(id))
    );
    expect(broken).toEqual([]);
    const chapters = page.locator('[data-track=true]');
    const total = await chapters.count();
    await expect(page.locator('[data-complete]')).toHaveCount(total);
    await page.locator('[data-complete]').evaluateAll(buttons => buttons.forEach(b => (b as HTMLButtonElement).click()));
    await expect(page.locator('#progress-text')).toHaveText(total + ' dari ' + total);
    await expect(page.locator('.quiz-q')).toHaveCount(questions.length);
    await page.locator('#quiz-submit').evaluate(b => (b as HTMLButtonElement).click());
    await expect(page.locator('#quiz-status')).toContainText('nomor 1');
    await page.locator('.quiz-q').evaluateAll((fields,answers) => {
      fields.forEach((field,i) => field.querySelectorAll('input')[answers[i]].click());
      document.querySelector('form#quiz-form')!.dispatchEvent(new Event('submit', { bubbles:true, cancelable:true }));
    }, questions.map(q => q.answer));
    await expect(page.locator('#quiz-result')).toContainText('Kamu lulus');
    await expect(page.locator('[data-nav=uji]')).toHaveClass(/is-done/);
    expect(await page.evaluate(key => localStorage.getItem(key),namespace+'.quiz.v1')).toBe(String(questions.length));
    await page.locator('#quiz-retry').evaluate(b => (b as HTMLButtonElement).click());
    await expect(page.locator('#quiz-form input:checked')).toHaveCount(0);
    await page.setViewportSize({width: 360, height:800});
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
    await page.setViewportSize({width:320,height:740});
    await page.evaluate(() => { document.documentElement.dataset.size = "xl"; document.documentElement.dataset.spacing = "roomy"; });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.locator('.lab button:enabled').evaluateAll(btns => btns.forEach(b => (b as HTMLButtonElement).click()));
    await page.waitForTimeout(200);
    expect(errors).toEqual([]);
  });
}

test('penanda, catatan, dan preferensi baca di ponsel',async ({page})=>{
  await page.setViewportSize({width:360,height:800});
  await page.goto('/fundamentals/#runtime');
  const tools = page.locator('#runtime .study-tools');
  await tools.getByText('Tandai bab').click();
  await tools.getByText('Tulis catatan').click();
  await page.fill('#study-note','Latihan <b>async</b>');
  await page.selectOption('#text-size','xl');
  await page.selectOption('#text-spacing','roomy');
  await page.getByText('Buka Belajarku').click();
  await expect(page.locator('#notebook p')).toHaveText('Latihan <b>async</b>');
  await page.locator('#notebook a').click();
  await expect(page.locator('html')).toHaveAttribute('data-size','xl');
  await expect(page.locator('html')).toHaveAttribute('data-spacing','roomy');
  await expect(tools.locator('[aria-pressed]')).toHaveAttribute('aria-pressed','true');
  await tools.getByText('Baca catatan').click();
  await expect(page.locator('#study-note')).toHaveValue('Latihan <b>async</b>');
  await page.fill('#study-note','');
  await page.keyboard.press('Escape');
  await tools.locator('[aria-pressed]').click();
  await page.goto('/');
  await page.click('#belajarku');
  await expect(page.locator('#notebook a')).toHaveCount(0);
});

test('materi dan kuis tersedia offline',async ({page,context,browserName})=>{
  test.skip(browserName !== 'chromium','Simulasi offline memakai Chromium');
  await page.goto('/');
  await page.click('#belajarku');
  await page.click('#offline');
  await expect(page.locator('#download-status')).toContainText('siap dibaca offline');
  await context.setOffline(true);
  for (const {dir} of series) {
    await page.goto('/'+dir+'/#uji');
    await expect(page.locator('#quiz-submit')).toBeEnabled();
    await expect(page.locator('.study-tools')).toHaveCount(await page.locator('[data-track=true]').count());
  }
  await page.goto('/');
  await expect(page.locator('.entry')).toHaveCount(7);
});
