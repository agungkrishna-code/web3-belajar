import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import {
  BackupError,
  backupRules,
  mergeRecords,
  notesMarkdown,
  parseBackup,
  readLocal,
  serialize,
  summarize,
} from '../../src/features/backup/model.ts';
import { restore } from '../../src/features/backup/restore.ts';

const rules = backupRules({
  series: [
    {
      namespace: 'pondasi',
      name: 'Fondasi',
      questions: ['pecahan-biner', 'saldo'],
      chapters: [
        { id: 'runtime', title: 'Cara JavaScript berjalan' },
        { id: 'nilai', title: 'Nilai' },
      ],
    },
  ],
  playground: ['token', 'error'],
});
const progress = 'pondasi.progress.v1';
const study = 'pondasi.study.runtime';
const quiz = 'pondasi.quiz.v1';
const last = 'bukubesar.last';
const other = 'pondasi.study.nilai';
const review = 'pondasi.review.v1';
const playground = 'bukubesar.playground.v1';
const project = 'pondasi.project.v1';
const checklist = 'jembatan.checklist.v1';
const snapshot = {
  format: 'bukubesar',
  version: 1,
  createdAt: '2026-12-23T09:06:52.000Z',
  records: [
    [progress, ['runtime', 'uji']],
    [quiz, 0],
    [study, { marked: true, note: 'Dua' }],
    [last, { module: 'pondasi', id: 'runtime' }],
    [review, ['pecahan-biner']],
    [playground, ['token']],
    [project, ['build']],
    [checklist, ['connect']],
  ] as const,
};
const incoming = parseBackup(JSON.stringify(snapshot), rules).records;
const db = new Map<string, string>();
const put = (key: string, value: unknown) => db.set(key, JSON.stringify(value));

beforeEach((t) => {
  assert.ok('after' in t);
  db.clear();
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key: string) => db.get(key) ?? null,
      setItem: (key: string, value: string) => db.set(key, value),
      removeItem: (key: string) => db.delete(key),
    },
  });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else Reflect.deleteProperty(globalThis, 'localStorage');
  });
});

test('JSON hanya mencakup progres, catatan dan centang yang dikenal', async () => {
  for (const [key, value] of snapshot.records) put(key, value);
  for (const key of [
    'privateKey',
    'pondasi.study.unknown',
    'benteng.gate.v2',
    'dermaga.gate.v1',
    'bukubesar.theme',
  ]) {
    put(key, 'rahasia');
  }
  const file = serialize(readLocal(rules).records);
  assert.doesNotMatch(file, /rahasia/);
  const backup = parseBackup(file, rules);
  assert.deepEqual(backup.records, incoming);
  const summary = summarize(backup.records, rules);
  assert.match(summary, /1 bab selesai, 1 skor kuis, 1 soal untuk diulang, 1 penanda, 1 catatan/);
  assert.match(summary, /2 centang proyek/);
  assert.match(summary, /Cara JavaScript berjalan/);
  db.clear();
  await restore(readLocal(rules), backup.records, 'merge');
  assert.deepEqual(readLocal(rules).records, incoming);
});

test('tolak berkas asing, versi salah, entri ganda dan nilai di luar katalog', () => {
  const badEntries = [
    ['__proto__', {}],
    ['pondasi.study.constructor', { marked: false, note: 'A' }],
    ['bukubesar.theme', 'dark'],
    [study, { note: 'A', marked: false, secret: 'B' }],
    [study, { note: 'X'.repeat(5001), marked: false }],
    [study, { marked: 0, note: 'B' }],
    [study, { marked: false, note: 42 }],
    [quiz, 3],
    [quiz, 1.5],
    [quiz, -1],
    [quiz, '1'],
    [last, { module: 'pondasi', id: 'javascript:alert(1)' }],
    [last, { module: 'asing', id: 'nilai' }],
    [progress, ['runtime', 'runtime']],
    [progress, ['asing']],
    [review, ['asing']],
    [playground, ['asing']],
    [project, ['asing']],
    [checklist, [true]],
  ];
  const invalid = [
    null,
    [],
    {},
    { ...snapshot, version: 2 },
    { ...snapshot, createdAt: 'kemarin' },
    { ...snapshot, token: 'secret' },
    { ...snapshot, format: 'other' },
    { ...snapshot, records: [] },
    { ...snapshot, records: [...snapshot.records, snapshot.records[0]] },
    ...badEntries.map((entry) => ({ ...snapshot, records: [entry] })),
  ];
  for (const value of invalid) assert.throws(() => parseBackup(JSON.stringify(value), rules), BackupError);
  assert.throws(() => parseBackup('{', rules), BackupError);
  assert.equal(db.size, 0);
});

test('gabungkan tanpa mengurangi skor, kehilangan catatan atau menggandakan hasil', async () => {
  put(progress, ['nilai']);
  put(quiz, 2);
  put(study, { marked: false, note: 'Satu' });
  put(other, { marked: true, note: 'Lain' });
  put(last, { module: 'pondasi', id: 'nilai' });
  put(playground, ['error']);
  put(review, ['saldo']);
  put(project, ['validate']);
  assert.deepEqual(mergeRecords(readLocal(rules).records, incoming).conflicts, [study]);
  await restore(readLocal(rules), incoming, 'merge');
  const { records } = readLocal(rules);
  assert.deepEqual(records.get(progress), ['nilai', 'runtime', 'uji']);
  assert.equal(records.get(quiz), 2);
  assert.deepEqual(records.get(study), { marked: true, note: 'Satu\n\nDari cadangan:\nDua' });
  assert.deepEqual(records.get(other), { marked: true, note: 'Lain' });
  assert.deepEqual(records.get(last), { module: 'pondasi', id: 'nilai' });
  assert.deepEqual(records.get(playground), ['error', 'token']);
  assert.deepEqual(records.get(review), ['saldo', 'pecahan-biner']);
  assert.deepEqual(records.get(project), ['validate', 'build']);
  await restore(readLocal(rules), incoming, 'merge');
  assert.deepEqual(readLocal(rules).records, records);
});

test('gabungan yang terlalu panjang perlu keputusan pembaca sebelum menulis', async () => {
  const note = 'A'.repeat(5000);
  put(study, { marked: false, note });
  await assert.rejects(restore(readLocal(rules), incoming, 'merge'), /5\.000/);
  assert.equal(db.size, 1);
  await restore(readLocal(rules), incoming, 'merge', true);
  assert.deepEqual(readLocal(rules).records.get(study), { marked: true, note });
});

test('ganti hanya menyentuh daftar kunci cadangan dan menghapus catatan yang tidak ada dalam berkas', async () => {
  put(other, { marked: true, note: 'Satu' });
  put(quiz, 2);
  put('bukubesar.theme', 'dark');
  await restore(readLocal(rules), incoming, 'replace');
  assert.equal(db.has(other), false);
  assert.deepEqual(readLocal(rules).records, incoming);
  assert.equal(db.get('bukubesar.theme'), '"dark"');
});

test('perubahan setelah pratinjau membatalkan impor', async () => {
  const preview = readLocal(rules);
  put(other, { marked: true, note: 'Baru' });
  await assert.rejects(restore(preview, incoming, 'replace'), /berubah/);
  assert.equal(db.size, 1);
});

test('jika tab lain sedang menulis, batalkan impor sebelum menyimpan apa pun', async (t) => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const locks = {
    request: async (key: string, options: LockOptions, grant: (lock: Lock | null) => Promise<void>) => {
      assert.equal(options.ifAvailable, true);
      return grant(key === study ? null : { name: key, mode: 'exclusive' });
    },
  };
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { locks } });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'navigator', original);
    else Reflect.deleteProperty(globalThis, 'navigator');
  });
  await assert.rejects(restore(readLocal(rules), incoming, 'merge'), /Tab lain/);
  assert.equal(db.size, 0);
});

test('kegagalan tulis memulihkan rekaman asli termasuk kunci yang dihapus', async () => {
  put(other, { marked: false, note: 'A' });
  db.set(quiz, ' 2 ');
  const original = new Map(db);
  const set = localStorage.setItem;
  localStorage.setItem = (key, value) => {
    if (key === last) throw new Error('Quota');
    set(key, value);
  };
  await assert.rejects(restore(readLocal(rules), incoming, 'replace'), /Data lama tetap/);
  assert.deepEqual(db, original);
  localStorage.removeItem = () => {
    throw new Error('Blocked');
  };
  await assert.rejects(restore(readLocal(rules), incoming, 'merge'), /Sebagian data/);
});

test('data rusak atau izin ditolak tidak menghasilkan cadangan kosong', () => {
  assert.throws(() => serialize(readLocal(rules).records), /Belum ada/);
  db.set(progress, '{');
  assert.throws(() => readLocal(rules), /tidak valid/);
  put(study, { marked: true, note: 'Tetap terbaca' });
  assert.match(notesMarkdown(readLocal(rules, true).records, rules), /Tetap terbaca/);
  localStorage.getItem = () => {
    throw new Error('Blocked');
  };
  assert.throws(() => readLocal(rules), /Blocked/);
});

test('Markdown mengikuti urutan katalog dan mengutip teks dengan aman', () => {
  put(other, { marked: true, note: '' });
  assert.throws(() => notesMarkdown(readLocal(rules).records, rules), /Belum ada catatan/);
  put(other, { marked: true, note: 'Baris akhir' });
  put(study, { marked: true, note: '<script>\r\n```\r![gambar](https://example.org)' });
  assert.equal(
    notesMarkdown(readLocal(rules).records, rules),
    '# Catatan Buku Besar\n\n## Fondasi\n\n### Cara JavaScript berjalan\n\n    <script>\n    ```\n    ![gambar](https://example.org)\n\n### Nilai\n\n    Baris akhir\n',
  );
});
