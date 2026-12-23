import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  normalizeMistakes,
  readMistakes,
  reviewKey,
  saveMistakes,
} from '../../src/features/progress/review.ts';
import type { Question } from '../../src/lib/catalog.ts';
import series from '../../src/lib/series.json' with { type: 'json' };

test('setiap soal punya ID unik dan merujuk ke bab aktif dalam serinya', () => {
  for (const { dir } of series) {
    const questions: Question[] = JSON.parse(readFileSync(`src/quizzes/${dir}.json`, 'utf8'));
    const ids = questions.map(({ id }) => id);
    assert.deepEqual(normalizeMistakes(ids), ids, dir);
    for (const { id, chapter } of questions) {
      const source = readFileSync(`src/content/${dir}/${chapter}.mdx`, 'utf8');
      assert.doesNotMatch(source, /^tracked: false/m, `${dir}/${id}`);
      assert.match(source, /^title: .+/m, `${dir}/${id}`);
    }
  }
});

test('data lama, duplikat dan ID di luar bank soal tidak menambah jumlah latihan', () => {
  for (const value of [null, undefined, 15, 'lama', { wrong: ['a'] }]) {
    assert.deepEqual(normalizeMistakes(value), []);
  }
  const mixed = ['a', '', 'a', 1, {}, 'b', 'id lama', '<i>', 'c'];
  assert.deepEqual(normalizeMistakes(mixed), ['a', 'b', 'c']);
  assert.deepEqual(normalizeMistakes(mixed, ['c', 'a']), ['a', 'c']);
});

test('latihan memperbarui soal yang dijawab dan menjaga data seri lain serta perubahan dari tab lain', async (t) => {
  const key = reviewKey('pondasi');
  assert.equal(key, 'pondasi.review.v1');
  const records = new Map([
    ['pondasi.quiz.v1', '16'],
    ['pondasi.progress.v1', '["nilai","uji"]'],
    ['bukubesar.review.v1', '["b"]'],
  ]);
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (name: string) => records.get(name) ?? null,
      setItem: (name: string, raw: string) => records.set(name, raw),
    },
  });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else Reflect.deleteProperty(globalThis, 'localStorage');
  });
  const ids = ['a', 'b', 'c'];
  assert.deepEqual(readMistakes('pondasi'), []);
  records.set(key, '[');
  assert.deepEqual(readMistakes('pondasi'), []);
  assert.equal(await saveMistakes('pondasi', ids, ['a', 'c'], ids), 'saved');
  const attempted = readMistakes('pondasi');
  assert.deepEqual(attempted, ['a', 'c']);
  records.set(key, '["a","b","a","pensiun"]');
  assert.equal(await saveMistakes('pondasi', attempted, ['c'], ids), 'saved');
  assert.deepEqual(readMistakes('pondasi'), ['b', 'c']);
  assert.equal(await saveMistakes('pondasi', ids, [], ids), 'saved');
  assert.deepEqual(readMistakes('pondasi'), []);
  assert.deepEqual(readMistakes('bukubesar'), ['b']);
  assert.equal(records.get('pondasi.quiz.v1'), '16');
  assert.equal(records.get('pondasi.progress.v1'), '["nilai","uji"]');

  records.set(key, '["b"]');
  localStorage.getItem = () => {
    throw new Error('Akses ditolak');
  };
  assert.deepEqual(readMistakes('pondasi'), []);
  assert.equal(await saveMistakes('pondasi', ids, [], ids), 'failed');
  assert.equal(records.get(key), '["b"]');
});
