import { readFile, writeFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import sharp from 'sharp';

const icons = [];
const book = await readFile('public/assets/book.svg');
for (const size of [192, 512]) {
  const src = 'assets/book-' + size + '.png';
  const side = Math.round(size * 0.72);
  await sharp({ create: { width: size, height: size, channels: 3, background: '#ffffff' } })
    .composite([{ input: await sharp(book).resize(side).png().toBuffer() }])
    .png()
    .toFile(join('dist', src));
  icons.push({ src, sizes: size + 'x' + size, type: 'image/png' });
}
await writeFile(
  'dist/app.webmanifest',
  JSON.stringify({
    name: 'Buku Besar',
    short_name: 'Buku Besar',
    lang: 'id',
    start_url: './',
    scope: './',
    display: 'standalone',
    theme_color: '#2054ed',
    background_color: '#ffffff',
    icons,
  }),
);
const worker = await readFile('scripts/worker.js', 'utf8');
const hash = createHash('sha256').update(worker);
const urls = [];
for (const file of (await readdir('dist', { recursive: true })).sort()) {
  if (!/\.(html|css|js|woff2|svg|png|webmanifest|txt)$/.test(file) || file === 'sw.js') continue;
  const path = file.replaceAll('\\', '/');
  hash.update(path).update(await readFile(join('dist', file)));
  urls.push('./' + path.replace(/index\.html$/, ''));
}
await writeFile(
  'dist/sw.js',
  'const version = ' +
    JSON.stringify(hash.digest('hex')) +
    ';\nconst urls = ' +
    JSON.stringify(urls) +
    ';\n' +
    worker,
);

// Hosts that support precompressed files can serve these alongside the originals.
const { brotliCompressSync } = await import('node:zlib');
for (const file of await readdir('dist', { recursive: true })) {
  if (!/\.(html|css|js|svg|webmanifest)$/.test(file)) continue;
  const path = join('dist', file);
  await writeFile(path + '.br', brotliCompressSync(await readFile(path)));
}
