import assert from 'node:assert/strict';
import { beforeEach, test, type TestContext } from 'node:test';
import { read, save, storageKeys, watchStorage } from '../../src/lib/storage.ts';
import {
  learningProgress,
  readChapters,
  readQuiz,
  readStudy,
  saveBookmark,
  saveNote,
  saveQuiz,
  setCompleted,
} from '../../src/features/progress/model.ts';

function replaceGlobal(t: TestContext, key: string, value: unknown) {
  const original = Object.getOwnPropertyDescriptor(globalThis, key);
  Object.defineProperty(globalThis, key, { configurable: true, value });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, key, original);
    else Reflect.deleteProperty(globalThis, key);
  });
}

const records = new Map<string, string>();
const browser: { locks?: { request: (key: string, commit: () => string) => Promise<string> } } = {};
const study = 'pondasi.study.runtime';
const chapters = ['runtime', 'nilai', 'fungsi'];
const entries = [
  { namespace: 'pondasi', ids: chapters, href: 'fundamentals/' },
  { namespace: 'bukubesar', ids: ['wallet', 'gas'], href: 'docs/' },
];

beforeEach((t) => {
  assert.ok('after' in t);
  records.clear();
  delete browser.locks;
  replaceGlobal(t, 'navigator', browser);
  replaceGlobal(t, 'localStorage', {
    getItem: (key: string) => records.get(key) ?? null,
    setItem: (key: string, raw: string) => records.set(key, raw),
  });
});

test('lab storage retains its JSON API and rejects unserializable writes', () => {
  assert.equal(save('lab', { step: 2 }), true);
  assert.deepEqual(read('lab', null), { step: 2 });
  assert.equal(save('lab', undefined), false);
  assert.equal(save('lab', 1n), false);
  assert.equal(records.get('lab'), '{"step":2}');
  assert.equal(read('missing', false), false);
});

test('invalid and duplicate chapter records do not inflate counts or grant a quiz pass', () => {
  records.set('pondasi.progress.v1', '["runtime","runtime","uji",null,3,{},"retired"]');
  records.set('bukubesar.progress.v1', '{"wallet":true}');
  records.set('bukubesar.last', '{"module":"bukubesar","id":["wallet"]}');
  assert.deepEqual(learningProgress(entries), {
    total: 5,
    count: 1,
    completed: [1, 0],
    resume: 'fundamentals/#nilai',
  });
  assert.equal(readQuiz('pondasi', 20), null);
  records.set('pondasi.progress.v1', '[');
  assert.deepEqual(learningProgress(entries), {
    total: 5,
    count: 0,
    completed: [0, 0],
    resume: '',
  });
});

test('resume follows the last valid chapter, wraps within a series and skips finished series', () => {
  save('pondasi.progress.v1', ['nilai']);
  save('bukubesar.last', { module: 'bukubesar', id: 'gas' });
  assert.equal(learningProgress(entries).resume, 'docs/#gas');
  save('bukubesar.progress.v1', ['gas']);
  assert.equal(learningProgress(entries).resume, 'docs/#wallet');
  save('bukubesar.progress.v1', ['gas', 'wallet']);
  assert.equal(learningProgress(entries).resume, 'fundamentals/#runtime');
  save('pondasi.progress.v1', chapters);
  assert.deepEqual(learningProgress(entries), { total: 5, count: 5, completed: [3, 2], resume: '' });
});

test('chapter edits merge the latest record without restoring a removal or discarding legacy IDs', async () => {
  save('pondasi.progress.v1', ['runtime']);
  const stale = readChapters('pondasi', chapters);
  save('pondasi.progress.v1', ['nilai', 'retired', 'uji']);
  assert.equal(await setCompleted('pondasi', 'fungsi', true), 'saved');
  assert.deepEqual([...stale], ['runtime']);
  assert.deepEqual([...readChapters('pondasi', chapters)], ['nilai', 'fungsi']);
  await setCompleted('pondasi', 'nilai', false);
  assert.deepEqual(read('pondasi.progress.v1', []), ['retired', 'uji', 'fungsi']);
});

test('simultaneous requests read inside the same per-record lock', async () => {
  const keys: string[] = [];
  const queue: (() => void)[] = [];
  browser.locks = {
    request: (key, commit) =>
      new Promise((resolve) => {
        keys.push(key);
        queue.push(() => resolve(commit()));
      }),
  };
  const pending = Promise.all([
    setCompleted('pondasi', 'nilai', true),
    setCompleted('pondasi', 'fungsi', true),
    saveQuiz('pondasi', 18, 20),
    saveQuiz('pondasi', 12, 20),
    saveBookmark(study, true),
    saveNote(study, 'Catatan', ''),
  ]);
  assert.deepEqual(keys, [
    'pondasi.progress.v1',
    'pondasi.progress.v1',
    'pondasi.quiz.v1',
    'pondasi.quiz.v1',
    study,
    study,
  ]);
  assert.equal(records.size, 0);
  save('pondasi.progress.v1', ['runtime']);
  for (const run of queue) run();
  assert.deepEqual(await pending, Array(6).fill('saved'));
  assert.deepEqual([...readChapters('pondasi', chapters)], chapters);
  assert.equal(readQuiz('pondasi', 20), 18);
  assert.deepEqual(readStudy(study), { marked: true, note: 'Catatan' });
});

test('quiz distinguishes zero from missing scores and ignores malformed or impossible values', async () => {
  for (const raw of ['bad', 'null', '"17"', 'true', '{}', '[19]', '-1', '1.5', '21', '1e400']) {
    records.set('pondasi.quiz.v1', raw);
    assert.equal(readQuiz('pondasi', 20), null, raw);
  }
  await saveQuiz('pondasi', 0, 20);
  assert.equal(readQuiz('pondasi', 20), 0);
  records.set('pondasi.quiz.v1', '17');
  await saveQuiz('pondasi', 14, 20);
  assert.equal(readQuiz('pondasi', 20), 17);
  records.delete('pondasi.quiz.v1');
  await saveQuiz('pondasi', 5, 20);
  assert.equal(readQuiz('pondasi', 20), 5);
});

test('bookmark edits preserve notes, stale note edits fail and explicit deletion preserves the bookmark', async () => {
  assert.equal(storageKeys.study('pondasi', 'runtime'), study);
  save(study, { marked: 'false', note: { text: 'oops' } });
  assert.deepEqual(readStudy(study), { marked: false, note: '' });
  save(study, { marked: false, note: 'Cek <b>ABI</b>' });
  await saveBookmark(study, true);
  assert.equal(await saveNote(study, 'Draf lama', ''), 'conflict');
  assert.deepEqual(readStudy(study), { marked: true, note: 'Cek <b>ABI</b>' });
  assert.equal(await saveNote(study, '', 'Cek <b>ABI</b>'), 'saved');
  assert.deepEqual(readStudy(study), { marked: true, note: '' });
});

test('blocked reads cannot erase unseen data and write or lock failures are reported', async () => {
  save(study, { marked: false, note: 'Simpan' });
  const get = localStorage.getItem;
  localStorage.getItem = () => {
    throw new Error('denied');
  };
  assert.equal(await saveBookmark(study, true), 'failed');
  localStorage.getItem = get;
  assert.deepEqual(readStudy(study), { marked: false, note: 'Simpan' });
  localStorage.setItem = () => {
    throw new Error('quota');
  };
  assert.equal(await saveQuiz('pondasi', 20, 20), 'failed');
  assert.equal(await setCompleted('pondasi', 'nilai', true), 'failed');
  assert.equal(readQuiz('pondasi', 20), null);
  browser.locks = {
    request: async () => {
      throw new Error('blocked lock');
    },
  };
  assert.equal(await saveNote(study, 'Baru', 'Simpan'), 'failed');
});

test('storage events filter unrelated keys, refresh on clear and pageshow, and unsubscribe', (t) => {
  const events = new EventTarget();
  replaceGlobal(t, 'window', events);
  const seen: (string | null)[] = [];
  const stop = watchStorage([study], (key) => seen.push(key));
  for (const key of ['another', study, null]) {
    events.dispatchEvent(Object.assign(new Event('storage'), { key }));
  }
  events.dispatchEvent(new Event('pageshow'));
  stop();
  events.dispatchEvent(new Event('pageshow'));
  events.dispatchEvent(Object.assign(new Event('storage'), { key: study }));
  assert.deepEqual(seen, [study, null, null]);
});
