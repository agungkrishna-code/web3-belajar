import test from 'node:test';
import assert from 'node:assert/strict';
import { createSearch, parseCatalog, snippet, type SearchEntry } from '../../src/features/search/match.ts';

const entry = (href: string, title: string, text: string): SearchEntry => ({
  href,
  title,
  text,
  mark: 'Materi',
});

test('pencarian mengabaikan huruf besar dan spasi berlebih, minimal dua karakter', () => {
  const search = createSearch([entry('#gas', 'Biaya', '  Cek   harga\ngas. ')], 'reader');
  for (const query of ['', ' ', ' g ', 'wallet']) assert.deepEqual(search(query), []);
  const [result] = search(' HARGA  gas ');
  assert.ok(result);
  assert.equal(result.position, 4);
  assert.equal(result.entry.text, 'Cek harga gas.');
  assert.deepEqual(snippet(result, 'HARGA gas'), ['Cek ', 'harga gas', '.']);
});

test('judul didahulukan dan urutan asli tiap kelompok dipertahankan', () => {
  const search = createSearch(
    [
      entry('#a', 'Transaksi', 'Cek wallet'),
      entry('#b', 'Wallet', 'Kunci'),
      entry('#c', 'Alamat', 'Wallet baru'),
      entry('#d', 'Buka wallet', 'Buka wallet'),
    ],
    'reader',
  );
  const results = search('wallet');
  assert.deepEqual(
    results.map((item) => item.entry.href),
    ['#b', '#d', '#a', '#c'],
  );
  assert.deepEqual(
    results.map((item) => item.position),
    [0, 5, 4, 0],
  );
});

test('batas delapan hasil hanya berlaku di halaman seri, sesudah pemeringkatan', () => {
  const entries = Array.from({ length: 10 }, (_, i) => entry(`#${i}`, 'Transaksi', 'Gas'));
  entries.push(entry('#akhir', 'Gas', 'Biaya'));
  const reader = createSearch(entries, 'reader')('gas');
  assert.deepEqual(
    reader.map((item) => item.entry.href),
    ['#akhir', '#0', '#1', '#2', '#3', '#4', '#5', '#6'],
  );
  assert.equal(createSearch(entries, 'catalog')('gas').length, 11);
});

test('cuplikan mempertahankan teks asli dan mencari tanda baca secara harfiah', () => {
  const text = '<b> A+B [0] & a+b </b>';
  const search = createSearch([entry('#kode', 'Kode', text)], 'reader');
  const [result] = search('a+b');
  assert.ok(result);
  assert.deepEqual(snippet(result, 'a+b'), ['<b> ', 'A+B', ' [0] & ', 'a+b', ' </b>']);
  assert.deepEqual(snippet(result, '[0]'), ['<b> A+B ', '[0]', ' & a+b </b>']);
  assert.deepEqual(search('.*'), []);
});

test('cuplikan mengapit kecocokan dengan konteks dan menandai bagian terpotong', () => {
  const text = 'x'.repeat(100) + 'Wallet' + 'y'.repeat(200);
  const [result] = createSearch([entry('#a', 'Alamat', text)], 'reader')('wallet');
  assert.ok(result);
  assert.deepEqual(snippet(result, 'wallet'), ['...' + 'x'.repeat(44), 'Wallet', 'y'.repeat(100) + '...']);
});

test('katalog menerima tautan seri dan bab lokal, menolak data rusak atau URL asing', () => {
  const series = entry('docs/', 'Blockchain', 'Ethereum');
  const chapter = entry('docs/#wallet', 'Wallet', 'EIP-7702');
  const rows = [
    series,
    chapter,
    null,
    {},
    { ...chapter, text: 1 },
    { ...chapter, href: 'javascript:alert(1)' },
    { ...chapter, href: '//example.com/' },
  ];
  const entries = parseCatalog(JSON.stringify(rows));
  assert.ok(entries);
  assert.deepEqual(entries, [series, chapter]);
  assert.equal(createSearch(entries, 'catalog')('eip-7702')[0]?.entry.href, 'docs/#wallet');
  assert.equal(parseCatalog('{'), null);
  assert.equal(parseCatalog('{}'), null);
  assert.equal(parseCatalog('[null]'), null);
  assert.deepEqual(parseCatalog('[]'), []);
});
